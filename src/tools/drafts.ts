/**
 * Drafts-domain tool registrars: `list_drafts`, `get_draft`,
 * `update_draft`, `delete_draft`, `send_draft`. Extends the existing
 * `draft_email` (create) registered in `messaging.ts` so the full
 * surface is now covered.
 *
 * Each tool maps 1:1 to a `gmail.users.drafts.*` endpoint.
 * `update_draft` reuses `buildEncodedRawMessage` from `email-send.ts`
 * to assemble the same RFC 822 payload the create path produces, then
 * routes the recipient-pairing gate through `requirePairedRecipients`
 * so the same allowlist guards both create and update.
 */

import type { gmail_v1 } from "@googleapis/gmail";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { defineTool, pullToolMeta as pull } from "./_shared.js";
import {
  ListDraftsSchema,
  GetDraftSchema,
  UpdateDraftSchema,
  DeleteDraftSchema,
  SendDraftSchema,
} from "../tools.js";
import { buildEncodedRawMessage, type EmailSendArgs } from "../email-send.js";
import { isPairingEnabled, requirePairedRecipients } from "../recipient-pairing.js";
import { resolveSender } from "../sender-resolver.js";
import { asGmailApiError } from "../gmail-errors.js";
import emailAddresses from "email-addresses";
import { parseEmailAddresses } from "../reply-all-helpers.js";

/**
 * Single error-formatting site for every `gmail.users.drafts.*` catch
 * arm in this registrar. Folds `asGmailApiError` + the `Failed to ${op}
 * (HTTP ${code})` prefix + the `{ content, isError }` envelope into one
 * call site so a future change (e.g. structured-content errors,
 * different prefix scheme) flips for all five draft tools at once.
 */
function gmailDraftToolError(
  op: string,
  error: unknown,
): { content: Array<{ type: "text"; text: string }>; isError: true } {
  const { code, message } = asGmailApiError(error);
  const prefix = code === undefined ? `Failed to ${op}` : `Failed to ${op} (HTTP ${code})`;
  return {
    content: [{ type: "text", text: `${prefix}: ${message}` }],
    isError: true,
  };
}

export function registerDraftTools(
  server: McpServer,
  gmail: gmail_v1.Gmail,
  authorizedScopes: readonly string[],
): void {
  // list_drafts
  const listDrafts = pull("list_drafts");
  defineTool(
    server,
    "list_drafts",
    listDrafts.description,
    ListDraftsSchema.shape,
    async (args) => {
      try {
        const response = await gmail.users.drafts.list({
          userId: "me",
          maxResults: args.maxResults,
          ...(args.pageToken !== undefined && { pageToken: args.pageToken }),
          ...(args.q !== undefined && { q: args.q }),
          includeSpamTrash: args.includeSpamTrash,
        });
        const drafts = (response.data.drafts ?? []).map((d) => ({
          id: d.id ?? "",
          messageId: d.message?.id ?? "",
          threadId: d.message?.threadId ?? "",
        }));
        const result = {
          drafts,
          count: drafts.length,
          nextPageToken: response.data.nextPageToken ?? undefined,
          resultSizeEstimate: response.data.resultSizeEstimate ?? 0,
        };
        const lines = [
          `Drafts (${drafts.length}${result.nextPageToken ? "+" : ""}):`,
          ...drafts.map((d) => `  - ${d.id} (messageId=${d.messageId}, threadId=${d.threadId})`),
          ...(result.nextPageToken ? [`\nNext page token: ${result.nextPageToken}`] : []),
        ];
        return {
          content: [{ type: "text", text: lines.join("\n") }],
          structuredContent: result,
        };
      } catch (error: unknown) {
        return gmailDraftToolError("list drafts", error);
      }
    },
    listDrafts.annotations,
    listDrafts.scopes,
    authorizedScopes,
  );

  // get_draft
  const getDraft = pull("get_draft");
  defineTool(
    server,
    "get_draft",
    getDraft.description,
    GetDraftSchema.shape,
    async (args) => {
      try {
        const response = await gmail.users.drafts.get({
          userId: "me",
          id: args.id,
          format: args.format,
        });
        const draft = response.data;
        const message = draft.message;
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  id: draft.id,
                  message,
                },
                null,
                2,
              ),
            },
          ],
        };
      } catch (error: unknown) {
        return gmailDraftToolError("get draft", error);
      }
    },
    getDraft.annotations,
    getDraft.scopes,
    authorizedScopes,
  );

  // update_draft
  const updateDraft = pull("update_draft");
  defineTool(
    server,
    "update_draft",
    updateDraft.description,
    UpdateDraftSchema.shape,
    async (args) => {
      try {
        // Recipient-pairing gate, same as `send_email` / `draft_email`
        // / `reply_all`. Update is a write surface and an attacker
        // who escapes the create gate could otherwise launder a send
        // through update + send_draft. Pin the gate at update time.
        // Zod's parsed shape narrows the recipient lists once they
        // appear, but at runtime the optional() field is elided.
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        requirePairedRecipients([...(args.to ?? []), ...(args.cc ?? []), ...(args.bcc ?? [])]);

        // Mirror sendOrDraftEmail's `from` resolution path so an agent
        // that already calls draft_email without `from` keeps the
        // exact same outbound sender when it later updates: an explicit
        // `from` must be a send-as alias, a threaded draft reuses the
        // thread's alias, anything else gets the default address.
        const validatedArgs: EmailSendArgs = { ...args };
        validatedArgs.from = await resolveSender(gmail, {
          from: validatedArgs.from,
          threadId: validatedArgs.threadId,
        });

        // CR finding (PR #100): if the caller supplies `threadId`
        // without explicit `inReplyTo` / `references`, mirror the
        // sendOrDraftEmail behaviour and backfill those headers
        // from the thread's existing messages BEFORE encoding.
        // Without this, updating a threaded draft strips the
        // `In-Reply-To` / `References` headers from the regenerated
        // raw message — when the draft is later sent, the recipient
        // sees an orphaned reply detached from its conversation. The
        // try/catch + console.warn pattern matches sendOrDraftEmail
        // so a thread-fetch failure is logged and the encode
        // continues degraded (no threading) rather than failing the
        // whole update.
        if (validatedArgs.threadId && !validatedArgs.inReplyTo) {
          try {
            const threadResponse = await gmail.users.threads.get({
              userId: "me",
              id: validatedArgs.threadId,
              format: "metadata",
              metadataHeaders: ["Message-ID"],
            });
            const threadMessages = threadResponse.data.messages || [];
            if (threadMessages.length > 0) {
              const allMessageIds: string[] = [];
              for (const msg of threadMessages) {
                const msgHeaders = msg.payload?.headers || [];
                const messageIdHeader = msgHeaders.find(
                  (h) => h.name?.toLowerCase() === "message-id",
                );
                if (messageIdHeader?.value) {
                  allMessageIds.push(messageIdHeader.value);
                }
              }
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
            // Degraded: encode without threading headers.
          }
        }

        const encodedMessage = await buildEncodedRawMessage(validatedArgs);

        const response = await gmail.users.drafts.update({
          userId: "me",
          id: args.id,
          requestBody: {
            id: args.id,
            message: {
              raw: encodedMessage,
              ...(validatedArgs.threadId && { threadId: validatedArgs.threadId }),
            },
          },
        });

        return {
          content: [
            {
              type: "text",
              text: `Draft ${response.data.id ?? args.id} updated successfully (new messageId: ${response.data.message?.id ?? "unknown"}).`,
            },
          ],
        };
      } catch (error: unknown) {
        return gmailDraftToolError("update draft", error);
      }
    },
    updateDraft.annotations,
    updateDraft.scopes,
    authorizedScopes,
  );

  // delete_draft
  const deleteDraft = pull("delete_draft");
  defineTool(
    server,
    "delete_draft",
    deleteDraft.description,
    DeleteDraftSchema.shape,
    async (args) => {
      try {
        await gmail.users.drafts.delete({
          userId: "me",
          id: args.id,
        });
        return {
          content: [
            {
              type: "text",
              text: `Draft ${args.id} deleted permanently.`,
            },
          ],
        };
      } catch (error: unknown) {
        return gmailDraftToolError("delete draft", error);
      }
    },
    deleteDraft.annotations,
    deleteDraft.scopes,
    authorizedScopes,
  );

  // send_draft
  const sendDraft = pull("send_draft");
  defineTool(
    server,
    "send_draft",
    sendDraft.description,
    SendDraftSchema.shape,
    async (args) => {
      try {
        // Recipient-pairing gate at send time. CR finding (PR #100):
        // without this, an attacker who has the create or update
        // capability can stage a draft addressed to an unpaired
        // recipient, then call `send_draft` to bypass the allowlist
        // entirely (the create / update gate runs against
        // attacker-supplied args; send_draft consumes a
        // server-resident draft that may have been addressed
        // off-allowlist via the Gmail UI or a separate session).
        //
        // Pre-flight read of the staged draft, on EVERY send (this used
        // to run only with pairing on — PR #100 — to save the round
        // trip). Two checks need the server-resident headers:
        //
        // 1. Unreadable recipients, regardless of pairing. A To / Cc /
        //    Bcc header that does not parse as an address list (e.g.
        //    a trailing `;`, two addresses separated only by a space, or
        //    a valid address next to junk) means nobody can tell where the message will go.
        //    The lenient `parseEmailAddresses` would silently keep the
        //    readable part, so the strict `parseAddressList` decides:
        //    refuse and let the user fix the draft.
        //
        // 2. The pairing gate (only when GMAIL_MCP_RECIPIENT_PAIRING is
        //    on), against every address of every header.
        //
        // `format: "full"` rather than `metadata`: the metadata
        // projection can omit `Bcc`, which is exactly the header an
        // attacker would stage an unpaired recipient in (CR security
        // follow-up, PR #100).
        const draftResponse = await gmail.users.drafts.get({
          userId: "me",
          id: args.id,
          format: "full",
        });
        const headers = draftResponse.data.message?.payload?.headers ?? [];
        // RFC 5322 allows repeated `To` / `Cc` / `Bcc` headers and Gmail
        // merges them when sending. `headers.find` would only see the
        // first instance, letting an attacker stage `To: alice@allowed`
        // + `To: mallory@evil` and slip past the allowlist on `mallory`.
        // Collect every matching header and concat into the parser.
        const headerValue = (name: string): string =>
          headers
            .filter((h) => h.name?.toLowerCase() === name.toLowerCase())
            .map((h) => h.value ?? "")
            .filter((v) => v.trim() !== "")
            .join(", ");
        const recipientHeaders = ["To", "Cc", "Bcc"] as const;
        const unreadable = recipientHeaders.filter((name) => {
          const value = headerValue(name);
          return value !== "" && emailAddresses.parseAddressList(value) === null;
        });
        if (unreadable.length > 0) {
          return {
            content: [
              {
                type: "text",
                text:
                  `Draft ${args.id} was not sent: its ${unreadable.join(" / ")} header does not parse as a list of email addresses, so its recipients cannot be verified. ` +
                  "Fix the recipients in the draft (one address per entry, separated by commas) and retry.",
              },
            ],
            isError: true,
          };
        }
        if (isPairingEnabled()) {
          const recipients = recipientHeaders.flatMap((name) =>
            parseEmailAddresses(headerValue(name)),
          );
          requirePairedRecipients(recipients);
        }

        const response = await gmail.users.drafts.send({
          userId: "me",
          requestBody: { id: args.id },
        });
        return {
          content: [
            {
              type: "text",
              text: `Draft ${args.id} sent successfully (messageId: ${response.data.id ?? "unknown"}, threadId: ${response.data.threadId ?? "unknown"}).`,
            },
          ],
        };
      } catch (error: unknown) {
        return gmailDraftToolError("send draft", error);
      }
    },
    sendDraft.annotations,
    sendDraft.scopes,
    authorizedScopes,
  );
}
