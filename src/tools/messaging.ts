/**
 * Messaging-domain tool registrars: `send_email`, `draft_email`,
 * `pair_recipient`, `reply_all`. Lands in PR #7 — the final
 * extraction batch before the legacy dispatcher in `src/index.ts`
 * goes away.
 *
 * `send_email` / `draft_email` / `reply_all` all route through
 * `sendOrDraftEmail` (PR #1's `src/email-send.ts`); `reply_all`
 * additionally walks the original message's headers to build the
 * To/Cc/References chain before calling into `sendOrDraftEmail`.
 *
 * `pair_recipient` is a thin wrapper over the
 * `addPairedAddress` / `removePairedAddress` / `readPairedList`
 * functions in `src/recipient-pairing.ts`.
 */

import type { gmail_v1 } from "@googleapis/gmail";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { defineTool, pullToolMeta as pull } from "./_shared.js";
import {
  SendEmailSchema,
  PairRecipientSchema,
  ReplyAllSchema,
  ReplyToEmailSchema,
  ForwardEmailSchema,
} from "../tools.js";
import { sendOrDraftEmail, type EmailSendArgs } from "../email-send.js";
import { makeHeaderGetter } from "../gmail-headers.js";
import { conversationHeadersOf, listSendAsAliases } from "../sender-resolver.js";
import {
  addPairedAddress,
  isPairingEnabled,
  normalisePairedAddress,
  pairCommandHint,
  readPairedList,
  removePairedAddress,
} from "../recipient-pairing.js";
import {
  addFwdPrefix,
  addRePrefix,
  buildForwardQuotedBody,
  buildReferencesHeader,
  buildReplyAllRecipients,
  parseEmailAddresses,
} from "../reply-all-helpers.js";
import { extractEmailContent } from "../mime-walkers.js";

/** Default wait for the pairing confirmation form: 10 minutes. */
export const PAIRING_CONFIRM_TIMEOUT_MS_DEFAULT = 10 * 60_000;

/**
 * How long `pair_recipient add` waits for the human to answer the
 * confirmation form. The SDK's default request timeout is 60 s, too
 * short for someone who is away from the screen; the default here is
 * 10 minutes, overridable with `GMAIL_MCP_PAIRING_CONFIRM_TIMEOUT_MS`
 * (a positive integer, in milliseconds; anything else falls back to
 * the default). The MCP client also applies its own timeout to the
 * tool call, which may end the wait sooner.
 */
function pairingConfirmTimeoutMs(): number {
  const raw = process.env["GMAIL_MCP_PAIRING_CONFIRM_TIMEOUT_MS"];
  const parsed = raw === undefined ? Number.NaN : Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : PAIRING_CONFIRM_TIMEOUT_MS_DEFAULT;
}

export function registerMessagingTools(
  server: McpServer,
  gmail: gmail_v1.Gmail,
  authorizedScopes: readonly string[],
): void {
  // send_email — PR #7
  const sendEmail = pull("send_email");
  defineTool(
    server,
    "send_email",
    sendEmail.description,
    SendEmailSchema.shape,
    (args) => sendOrDraftEmail(gmail, "send", args as EmailSendArgs),
    sendEmail.annotations,
    sendEmail.scopes,
    authorizedScopes,
  );

  // draft_email — PR #7 (same schema as send_email, action=draft)
  const draftEmail = pull("draft_email");
  defineTool(
    server,
    "draft_email",
    draftEmail.description,
    SendEmailSchema.shape,
    (args) => sendOrDraftEmail(gmail, "draft", args as EmailSendArgs),
    draftEmail.annotations,
    draftEmail.scopes,
    authorizedScopes,
  );

  // pair_recipient — PR #7.
  //
  // With the pairing gate ON, `add` is the one call that widens what
  // the agent may send to, so the model cannot complete it alone: a
  // prompt-injected email could otherwise say "pair x@evil, then mail
  // it the statement". The human confirms through MCP elicitation when
  // the client supports it; otherwise the call is refused and points
  // to the CLI (`npx @klodr/gmail-mcp pair add …`). `list` and `remove`
  // only read or narrow the allowlist and stay available. With the gate
  // OFF, the allowlist has no effect and `add` is unchanged.
  const pairRecipient = pull("pair_recipient");

  /**
   * Ask the human, through the MCP client, to confirm pairing
   * `address`. Resolves to `null` when confirmed, or to the reason the
   * address was NOT paired (no elicitation support, declined,
   * cancelled, or the client failed to answer). Only an explicit
   * `confirm: true` counts as a yes.
   */
  async function confirmPairing(address: string): Promise<string | null> {
    const cli = pairCommandHint(address);
    // `elicitInput({ mode: "form" })` needs the `form` sub-capability:
    // a client that only declares URL elicitation cannot show the box.
    if (!server.server.getClientCapabilities()?.elicitation?.form) {
      return (
        `Recipient pairing is enabled, so "${address}" cannot be paired on the model's request alone, ` +
        `and this MCP client cannot ask you to confirm (no elicitation support for forms). Pair it yourself from a terminal: ${cli}`
      );
    }
    try {
      const answer = await server.server.elicitInput(
        {
          mode: "form",
          message:
            `gmail-mcp: the assistant asks to add "${address}" to the paired recipients. ` +
            "Once paired, it can send, reply and forward to this address without asking again.",
          requestedSchema: {
            type: "object",
            properties: {
              confirm: {
                type: "boolean",
                title: `Pair ${address}`,
                description: "Tick to allow emails to this address.",
                default: false,
              },
            },
            required: ["confirm"],
          },
        },
        { timeout: pairingConfirmTimeoutMs() },
      );
      if (answer.action === "accept" && answer.content?.["confirm"] === true) return null;
      return answer.action === "accept"
        ? `"${address}" was not paired: the confirmation was left unticked.`
        : `"${address}" was not paired: the request was ${answer.action === "decline" ? "declined" : "cancelled"}.`;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      return `"${address}" was not paired: the confirmation request failed (${msg}). Pair it from a terminal instead: ${cli}`;
    }
  }

  async function handlePairRecipient(
    args: import("zod").infer<typeof PairRecipientSchema>,
  ): Promise<import("./_shared.js").ToolResult> {
    const { action, email } = args;
    if (action === "list") {
      const addresses = readPairedList();
      return {
        content: [
          {
            type: "text",
            text: `Paired recipients (${addresses.length}):\n${
              addresses.length > 0 ? addresses.map((a) => `  - ${a}`).join("\n") : "  (none)"
            }`,
          },
        ],
        structuredContent: { addresses, count: addresses.length },
      };
    }
    if (!email || email.trim() === "") {
      return {
        content: [
          {
            type: "text",
            text: `pair_recipient action "${action}" requires an \`email\` argument.`,
          },
        ],
        isError: true,
      };
    }
    if (action === "add") {
      if (isPairingEnabled()) {
        const refusal = await confirmPairing(normalisePairedAddress(email));
        if (refusal !== null) {
          return { content: [{ type: "text", text: refusal }], isError: true };
        }
      }
      const res = addPairedAddress(email);
      return {
        content: [
          {
            type: "text",
            text: res.added
              ? `Added "${res.address}" to the paired allowlist.`
              : `"${res.address}" was already paired; no change.`,
          },
        ],
        structuredContent: res,
      };
    }
    // action === "remove"
    const res = removePairedAddress(email);
    return {
      content: [
        {
          type: "text",
          text: res.removed
            ? `Removed "${res.address}" from the paired allowlist.`
            : `"${res.address}" was not in the paired allowlist; no change.`,
        },
      ],
      structuredContent: res,
    };
  }
  defineTool(
    server,
    "pair_recipient",
    pairRecipient.description,
    PairRecipientSchema.shape,
    (args) => handlePairRecipient(args),
    pairRecipient.annotations,
    pairRecipient.scopes,
    authorizedScopes,
  );

  // reply_all — PR #7
  const replyAll = pull("reply_all");
  defineTool(
    server,
    "reply_all",
    replyAll.description,
    ReplyAllSchema.shape,
    async (args) => {
      // Fetch the original email to get headers
      const originalEmail = await gmail.users.messages.get({
        userId: "me",
        id: args.messageId,
        format: "full",
      });
      const headers = originalEmail.data.payload?.headers || [];
      const threadId = originalEmail.data.threadId || "";

      const get = makeHeaderGetter(headers);
      const originalFrom = get("from");
      const originalTo = get("to");
      const originalCc = get("cc");
      const originalSubject = get("subject");
      const originalMessageId = get("message-id");
      const originalReferences = get("references");

      const profile = await gmail.users.getProfile({ userId: "me" });
      const myEmail = profile.data.emailAddress?.toLowerCase() || "";
      // Every send-as alias is "me": a mailbox reached through an alias
      // must not copy itself on its own reply.
      const aliases = await listSendAsAliases(gmail);
      const myEmails = [myEmail, ...aliases.map((alias) => alias.email)].filter(Boolean);

      const { to: replyTo, cc: replyCc } = buildReplyAllRecipients(
        originalFrom,
        originalTo,
        originalCc,
        myEmails,
      );

      if (replyTo.length === 0) {
        throw new Error("Could not determine recipient for reply");
      }

      const replySubject = addRePrefix(originalSubject);
      const references = buildReferencesHeader(originalReferences, originalMessageId);

      const emailArgs: EmailSendArgs = {
        to: replyTo,
        cc: replyCc.length > 0 ? replyCc : undefined,
        subject: replySubject,
        body: args.body,
        htmlBody: args.htmlBody,
        mimeType: args.mimeType,
        threadId,
        inReplyTo: originalMessageId,
        references,
        attachments: args.attachments,
        from: args.from,
        senderSource: conversationHeadersOf(headers),
      };

      await sendOrDraftEmail(gmail, "send", emailArgs);

      return {
        content: [
          {
            type: "text",
            text: `Reply-all sent successfully!\nFrom: ${emailArgs.from ?? ""}\nTo: ${replyTo.join(", ")}${
              replyCc.length > 0 ? `\nCC: ${replyCc.join(", ")}` : ""
            }\nSubject: ${replySubject}\nThread ID: ${threadId}`,
          },
        ],
      };
    },
    replyAll.annotations,
    replyAll.scopes,
    authorizedScopes,
  );

  // reply_to_email — sender-only reply (no Cc broadcast). Resolves
  // the reply destination per RFC 5322 §3.6.2: `Reply-To:` when
  // present, otherwise `From:`, accepting **exactly one mailbox**.
  // `Sender:` names the transmitting agent (a list server, a
  // secretary) and is never a reply target, so a mailing-list message
  // is answered to its author, not to the list's bounce address.
  // Multi-mailbox or empty headers → bail with isError so the agent
  // chooses explicitly (a sender-only tool cannot guess which of N
  // co-authors / N reply targets is the intended single recipient).
  // Threading headers (In-Reply-To / References / Subject Re:
  // prefix) are wired the same way `reply_all` does.
  const replyToEmail = pull("reply_to_email");
  defineTool(
    server,
    "reply_to_email",
    replyToEmail.description,
    ReplyToEmailSchema.shape,
    async (args) => {
      const originalEmail = await gmail.users.messages.get({
        userId: "me",
        id: args.messageId,
        format: "full",
      });
      const headers = originalEmail.data.payload?.headers || [];
      const threadId = originalEmail.data.threadId || "";

      const get = makeHeaderGetter(headers);
      const originalReplyTo = get("reply-to");
      const originalFrom = get("from");
      const originalSubject = get("subject");
      const originalMessageId = get("message-id");
      const originalReferences = get("references");

      // Resolver invariant (RFC 5322 §3.6.2): the destination is
      // `Reply-To:` when the source sets it, otherwise `From:`, and
      // the picked header MUST contain exactly one parsed mailbox.
      // Zero or multiple at the chosen level → fail closed; a
      // sender-only tool cannot guess which of N targets was
      // intended without risking a misrouted private reply.
      const replyToAddresses = parseEmailAddresses(originalReplyTo);
      const fromAddresses = parseEmailAddresses(originalFrom);
      let replyToAddress: string | undefined;
      if (replyToAddresses.length === 1) {
        replyToAddress = replyToAddresses[0];
      } else if (replyToAddresses.length === 0 && fromAddresses.length === 1) {
        replyToAddress = fromAddresses[0];
      }
      if (!replyToAddress) {
        const reason =
          replyToAddresses.length > 1
            ? "source message has multiple Reply-To: mailboxes (a sender-only reply cannot pick one arbitrarily)"
            : fromAddresses.length === 0
              ? "source message has no From: / Reply-To: header"
              : "source message has multiple From: mailboxes and no single Reply-To: disambiguator";
        throw new Error(`Could not determine a unique recipient for reply (${reason})`);
      }
      const replyTo = [replyToAddress];

      const replySubject = addRePrefix(originalSubject);
      const references = buildReferencesHeader(originalReferences, originalMessageId);

      const emailArgs: EmailSendArgs = {
        to: replyTo,
        subject: replySubject,
        body: args.body,
        htmlBody: args.htmlBody,
        mimeType: args.mimeType,
        threadId,
        inReplyTo: originalMessageId,
        references,
        attachments: args.attachments,
        from: args.from,
        senderSource: conversationHeadersOf(headers),
      };

      await sendOrDraftEmail(gmail, "send", emailArgs);

      return {
        content: [
          {
            type: "text",
            text: `Reply sent successfully!\nFrom: ${emailArgs.from ?? ""}\nTo: ${replyTo.join(", ")}\nSubject: ${replySubject}\nThread ID: ${threadId}`,
          },
        ],
      };
    },
    replyToEmail.annotations,
    replyToEmail.scopes,
    authorizedScopes,
  );

  // forward_email — relay an existing message to a new recipient
  // list. Builds a Gmail-style quoted body (`---------- Forwarded
  // message ---------` separator + From/Date/Subject/To headers +
  // original text) and prepends the optional `body` preface. New
  // thread (no threadId carry-over). Attachments from the source
  // are NOT re-attached — the caller chains download_attachment +
  // passes paths via `attachments` if carry-over is wanted.
  const forwardEmail = pull("forward_email");
  defineTool(
    server,
    "forward_email",
    forwardEmail.description,
    ForwardEmailSchema.shape,
    async (args) => {
      const originalEmail = await gmail.users.messages.get({
        userId: "me",
        id: args.messageId,
        format: "full",
      });
      const headers = originalEmail.data.payload?.headers || [];
      const get = makeHeaderGetter(headers);
      const originalFrom = get("from");
      const originalDate = get("date");
      const originalSubject = get("subject");
      const originalTo = get("to");

      const emailContent = extractEmailContent(originalEmail.data.payload || {});
      const originalText = emailContent.text || "";

      const forwardSubject = addFwdPrefix(originalSubject);
      const forwardBody = buildForwardQuotedBody(
        {
          from: originalFrom,
          date: originalDate,
          subject: originalSubject,
          to: originalTo,
        },
        originalText,
        args.body,
      );

      const emailArgs: EmailSendArgs = {
        to: args.to,
        cc: args.cc,
        bcc: args.bcc,
        subject: forwardSubject,
        body: forwardBody,
        attachments: args.attachments,
        from: args.from,
        senderSource: conversationHeadersOf(headers),
      };

      await sendOrDraftEmail(gmail, "send", emailArgs);

      return {
        content: [
          {
            type: "text",
            text: `Forward sent successfully!\nFrom: ${emailArgs.from ?? ""}\nTo: ${args.to.join(", ")}${
              args.cc && args.cc.length > 0 ? `\nCC: ${args.cc.join(", ")}` : ""
            }${
              args.bcc && args.bcc.length > 0 ? `\nBCC: ${args.bcc.join(", ")}` : ""
            }\nSubject: ${forwardSubject}`,
          },
        ],
      };
    },
    forwardEmail.annotations,
    forwardEmail.scopes,
    authorizedScopes,
  );
}
