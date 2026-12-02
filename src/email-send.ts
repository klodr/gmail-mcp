/**
 * Send-or-draft pipeline for `send_email`, `draft_email`, and `reply_all`.
 *
 * Extracted from the legacy `CallToolRequestSchema` switch in
 * `src/index.ts` so the same code path can be exercised by unit tests
 * without spinning the whole MCP dispatcher (which calls main() on
 * module load and depends on environment-driven OAuth state).
 *
 * Three call sites consume `sendOrDraftEmail`:
 *   - `send_email` tool    → action: "send"
 *   - `draft_email` tool   → action: "draft"
 *   - `reply_all` tool     → action: "send" (after rebuilding To/Cc and
 *                            attaching In-Reply-To / References)
 *
 * The `gmail` client is passed in (rather than closed over) so the
 * function is reusable across multiple OAuth identities and trivially
 * mockable in tests.
 */

import type { gmail_v1 } from "@googleapis/gmail";
import { ValidatedEmailArgs, createEmailMessage, createEmailWithNodemailer } from "./utl.js";
import { resolveSender, type ConversationHeaders } from "./sender-resolver.js";
import { requirePairedRecipients } from "./recipient-pairing.js";
import { asGmailApiError } from "./gmail-errors.js";

export type EmailAction = "send" | "draft";

export interface EmailSendArgs extends ValidatedEmailArgs {
  threadId?: string;
  inReplyTo?: string;
  /**
   * Internal, never part of a tool schema: the headers of the message a
   * reply or forward answers, so the sender resolver can reuse the
   * alias that message was addressed to.
   */
  senderSource?: ConversationHeaders;
}

export interface EmailSendResult {
  content: Array<{ type: "text"; text: string }>;
}

interface GmailMessageRequest {
  raw: string;
  threadId?: string;
}

/**
 * Assemble + base64url-encode the RFC 822 representation of a
 * message. Picks the Nodemailer pipeline when the message carries
 * attachments (multipart MIME assembly is non-trivial) and the
 * lighter `createEmailMessage` path otherwise. Extracted so the
 * `update_draft` handler can produce the exact same encoded payload
 * `sendOrDraftEmail` would have produced — Gmail's
 * `users.drafts.update` takes the same `{ raw, threadId? }` shape as
 * `users.messages.send` / `users.drafts.create`.
 */
export async function buildEncodedRawMessage(args: EmailSendArgs): Promise<string> {
  const message =
    args.attachments && args.attachments.length > 0
      ? await createEmailWithNodemailer(args)
      : createEmailMessage(args);
  return Buffer.from(message)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

/**
 * The thread messages a reply can hang off, oldest first. Drafts are
 * dropped: `threads.get` returns pending drafts too, and a draft newer
 * than the last received message would otherwise become the
 * `In-Reply-To` parent (and enter `References`) although it was never
 * delivered, which breaks the thread for the recipient. When every
 * message carries an `internalDate` the list is ordered by it, original
 * order breaking ties; otherwise the API order is kept.
 */
export function threadMessagesForReply(
  messages: gmail_v1.Schema$Message[],
): gmail_v1.Schema$Message[] {
  const delivered = messages
    .filter((message) => !(message.labelIds ?? []).includes("DRAFT"))
    .map((message, index) => ({ message, index, date: Number(message.internalDate) }));
  const allDated = delivered.every(
    ({ message, date }) => Boolean(message.internalDate) && Number.isFinite(date),
  );
  if (allDated) delivered.sort((a, b) => a.date - b.date || a.index - b.index);
  return delivered.map(({ message }) => message);
}

/**
 * Send a Gmail message or save it as a draft.
 *
 * Mutates `validatedArgs` in place when:
 *   - `from` is empty/missing → resolved via `resolveSender(gmail, …)`:
 *     the alias the conversation already uses (`senderSource`, then the
 *     thread), else the account's default send-as address
 *   - `from` is set → checked against the account's send-as aliases
 *     (throws on an address that is not one of them)
 *   - `threadId` is set but `inReplyTo` is not → both `inReplyTo` and
 *     `references` are populated from the thread's existing messages
 *
 * Throws on:
 *   - recipient-pairing gate violation (when `GMAIL_MCP_RECIPIENT_PAIRING=true`
 *     and any To/Cc/Bcc address is not in `~/.gmail-mcp/paired.json`)
 *   - any Gmail API error from `messages.send` / `drafts.create`
 *
 * Thread-header resolution failures are logged to stderr and the send
 * continues without `In-Reply-To` / `References` (degraded but not broken).
 */
export async function sendOrDraftEmail(
  gmail: gmail_v1.Gmail,
  action: EmailAction,
  validatedArgs: EmailSendArgs,
): Promise<EmailSendResult> {
  try {
    // Recipient pairing gate — no-op unless
    // GMAIL_MCP_RECIPIENT_PAIRING=true. When enabled, every
    // To/Cc/Bcc address must appear in ~/.gmail-mcp/paired.json
    // (manage via the `pair_recipient` tool). Caps the blast
    // radius of a prompt-injection-driven send.
    requirePairedRecipients([
      // Zod's parsed shape narrows `to` to `string[]` once optional()
      // sees a value, but at runtime the field is still elided when
      // the caller omits it. Keep the `?? []` for the runtime path.
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      ...(validatedArgs.to ?? []),
      ...(validatedArgs.cc ?? []),
      ...(validatedArgs.bcc ?? []),
    ]);

    // Resolve `from` (with displayName): an explicit value must be one
    // of the account's send-as aliases, Gmail would otherwise rewrite
    // it to the default address without a word; without one, a reply
    // reuses the alias its conversation already uses, and a fresh
    // message gets the default send-as address. Using the literal
    // "me" works for the envelope but renders a bare email address in
    // the recipient's `From:` header — see GongRzhe/Gmail-MCP-Server#77.
    // Scope-degraded: on `gmail.send`-only tokens the sendAs/getProfile
    // calls fail, an explicit `from` passes through unchecked and the
    // default falls back to "me" (original behaviour).
    validatedArgs.from = await resolveSender(gmail, {
      from: validatedArgs.from,
      source: validatedArgs.senderSource,
      threadId: validatedArgs.threadId,
    });

    // Auto-resolve threading headers when threadId is provided but inReplyTo is missing
    if (validatedArgs.threadId && !validatedArgs.inReplyTo) {
      try {
        const threadResponse = await gmail.users.threads.get({
          userId: "me",
          id: validatedArgs.threadId,
          format: "metadata",
          metadataHeaders: ["Message-ID"],
        });

        const threadMessages = threadMessagesForReply(threadResponse.data.messages || []);
        if (threadMessages.length > 0) {
          // Collect all Message-ID values for the References chain
          const allMessageIds: string[] = [];
          for (const msg of threadMessages) {
            const msgHeaders = msg.payload?.headers || [];
            const messageIdHeader = msgHeaders.find((h) => h.name?.toLowerCase() === "message-id");
            if (messageIdHeader?.value) {
              allMessageIds.push(messageIdHeader.value);
            }
          }

          // Latest delivered message's Message-ID becomes In-Reply-To.
          // threadMessages.length > 0 is guaranteed by the outer if;
          // the `?.` keeps the compiler happy under noUncheckedIndexedAccess.
          const lastMessage = threadMessages.at(-1);
          const lastHeaders = lastMessage?.payload?.headers || [];
          const lastMessageId = lastHeaders.find(
            (h) => h.name?.toLowerCase() === "message-id",
          )?.value;

          if (lastMessageId) {
            validatedArgs.inReplyTo = lastMessageId;
          }
          if (allMessageIds.length > 0) {
            validatedArgs.references = allMessageIds.join(" ");
          }
        }
      } catch (threadError: unknown) {
        const msg = threadError instanceof Error ? threadError.message : String(threadError);
        console.warn(
          `Warning: Could not fetch thread ${validatedArgs.threadId} for header resolution: ${msg}`,
        );
        // Continue without threading headers - degraded but not broken
      }
    }

    // CR finding (PR #100): single-source the RFC 822 + base64url
    // assembly via `buildEncodedRawMessage` so the create / send /
    // update paths cannot drift apart over future edits. The helper
    // routes attachments through Nodemailer and the no-attachment
    // path through the lighter `createEmailMessage` builder, then
    // applies the same base64url encoding either way. Previously
    // the four `Buffer.from(message).toString("base64").replace(...)`
    // call sites were copy-pasted across the send-with-attachments,
    // draft-with-attachments, send-without, draft-without branches.
    const encodedMessage = await buildEncodedRawMessage(validatedArgs);

    const messageRequest: GmailMessageRequest = { raw: encodedMessage };
    if (validatedArgs.threadId) {
      messageRequest.threadId = validatedArgs.threadId;
    }

    if (action === "send") {
      const response = await gmail.users.messages.send({
        userId: "me",
        requestBody: messageRequest,
      });
      return {
        content: [
          {
            type: "text",
            text: `Email sent successfully with ID: ${response.data.id}`,
          },
        ],
      };
    }

    const response = await gmail.users.drafts.create({
      userId: "me",
      requestBody: { message: messageRequest },
    });
    return {
      content: [
        {
          type: "text",
          text: `Email draft created successfully with ID: ${response.data.id}`,
        },
      ],
    };
  } catch (error: unknown) {
    // Log attachment-related errors for debugging
    if (validatedArgs.attachments && validatedArgs.attachments.length > 0) {
      const { code, message } = asGmailApiError(error);
      const codeTag = code === undefined ? "" : ` (HTTP ${code})`;
      console.error(
        `Failed to send email with ${validatedArgs.attachments.length} attachments${codeTag}:`,
        message,
      );
    }
    throw error;
  }
}
