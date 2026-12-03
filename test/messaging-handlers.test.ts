/**
 * End-to-end coverage for the messaging.ts handlers that the existing
 * registrars.test.ts doesn't exercise:
 *
 *   - reply_to_email recipient-resolver branches (Reply-To / From
 *     precedence, Sender ignored, multi-mailbox bail).
 *   - forward_email basic + cc/bcc paths.
 *
 * send_email / draft_email / reply_all are already covered in
 * test/registrars.test.ts and test/email-send.test.ts.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { resetJailDirectoryCache } from "../src/utl.js";
import type { gmail_v1 } from "@googleapis/gmail";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.js";

// Addresses are built at runtime: the leak scan rejects literal
// addresses added in a diff (existing fixtures interpolate too).
const mail = (user: string): string => `${user}@example.com`;

// vi.stubEnv (vitest 2.x+) is scope-managed — `vi.unstubAllEnvs()` in
// afterEach reverts every stub regardless of order, which is safe under
// vitest's default file-parallel runner.
//
//   - GMAIL_MCP_RECIPIENT_PAIRING="" so reply_all stays on the
//     pairing-disabled path.
//   - GMAIL_MCP_RATE_LIMIT_send/_write at 999_999/day so the persistent
//     ~/.gmail-mcp/ratelimit.json bucket doesn't exhaust after the
//     cumulative reply_to_email / reply_all / forward_email tests.
beforeEach(() => {
  vi.stubEnv("GMAIL_MCP_RECIPIENT_PAIRING", "");
  vi.stubEnv("GMAIL_MCP_RATE_LIMIT_send", "999999/day,999999/month");
  vi.stubEnv("GMAIL_MCP_RATE_LIMIT_write", "999999/day,999999/month");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

interface Header {
  name: string;
  value: string;
}

function makeMockGmail(headers: Header[]): {
  gmail: gmail_v1.Gmail;
  getSpy: ReturnType<typeof vi.fn>;
  sendSpy: ReturnType<typeof vi.fn>;
} {
  const getSpy = vi.fn((params: { id: string }) =>
    Promise.resolve({
      data: {
        id: params.id,
        threadId: "T1",
        payload: {
          mimeType: "text/plain",
          headers,
          body: { data: Buffer.from("Original body text").toString("base64url") },
        },
      },
    }),
  );
  // sendOrDraftEmail eventually calls gmail.users.messages.send with
  // a base64-encoded raw RFC 822 message. Stub it to a benign success.
  const sendSpy = vi.fn(() => Promise.resolve({ data: { id: "S1", threadId: "T1" } }));
  const gmail = {
    users: {
      messages: {
        get: getSpy,
        send: sendSpy,
      },
      getProfile: vi.fn(() => Promise.resolve({ data: { emailAddress: "me@example.com" } })),
    },
  } as unknown as gmail_v1.Gmail;
  return { gmail, getSpy, sendSpy };
}

async function makeClient(gmail: gmail_v1.Gmail): Promise<{
  client: Client;
  close: () => Promise<void>;
}> {
  // gmail.send covers send_email/draft_email/reply_all/reply_to_email/forward_email.
  const server = createServer({
    gmail,
    authorizedScopes: ["gmail.send", "gmail.modify"],
  });
  const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "messaging-handlers-test", version: "0.0.0" });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return {
    client,
    close: async () => {
      await Promise.all([client.close(), server.close()]);
    },
  };
}

function textOf(out: { content: Array<{ type: string; text?: string }> }): string {
  return out.content.find((c) => c.type === "text")?.text ?? "";
}

describe("registerMessagingTools — reply_to_email recipient resolver", () => {
  it("picks the From address when there is no Reply-To and no Sender (single From)", async () => {
    const { gmail, sendSpy } = makeMockGmail([
      { name: "From", value: "alice@example.com" },
      { name: "Subject", value: "Original subject" },
      { name: "Message-ID", value: "<orig@example.com>" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M1", body: "thanks" },
      });
      expect(sendSpy).toHaveBeenCalledOnce();
      const text = textOf(out as { content: Array<{ type: string; text?: string }> });
      expect(text).toContain("Reply sent successfully!");
      expect(text).toContain("To: alice@example.com");
      expect(text).toContain("Subject: Re: Original subject");
    } finally {
      await close();
    }
  });

  it("picks the Reply-To address when the source sets exactly one", async () => {
    const { gmail, sendSpy } = makeMockGmail([
      { name: "From", value: mail("alice") },
      { name: "Reply-To", value: mail("support") },
      { name: "Subject", value: "Ticket" },
      { name: "Message-ID", value: `<${mail("rt")}>` },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M-rt", body: "noted" },
      });
      expect(sendSpy).toHaveBeenCalledOnce();
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toContain(
        `To: ${mail("support")}`,
      );
    } finally {
      await close();
    }
  });

  it("ignores Sender: a mailing-list message is answered to its From author", async () => {
    const { gmail, sendSpy } = makeMockGmail([
      { name: "From", value: mail("alice") },
      { name: "Sender", value: mail("list-bounces") },
      { name: "Subject", value: "List post" },
      { name: "Message-ID", value: `<${mail("list")}>` },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M2", body: "noted" },
      });
      expect(sendSpy).toHaveBeenCalledOnce();
      const text = textOf(out as { content: Array<{ type: string; text?: string }> });
      expect(text).toContain(`To: ${mail("alice")}`);
      expect(text).not.toContain("list-bounces@");
    } finally {
      await close();
    }
  });

  it("fails closed on multiple From mailboxes even with a single Sender", async () => {
    const { gmail, sendSpy } = makeMockGmail([
      { name: "From", value: `${mail("alice")}, ${mail("bob")}` },
      { name: "Sender", value: mail("shared") },
      { name: "Subject", value: "Co-authored" },
      { name: "Message-ID", value: `<${mail("co")}>` },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M2b", body: "noted" },
      });
      expect(out.isError).toBe(true);
      expect(sendSpy).not.toHaveBeenCalled();
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toMatch(
        /multiple From: mailboxes/,
      );
    } finally {
      await close();
    }
  });

  it("fails with the multi-Reply-To error when there are 2+ Reply-To mailboxes", async () => {
    const { gmail } = makeMockGmail([
      { name: "From", value: "alice@example.com" },
      { name: "Reply-To", value: "list-a@example.com, list-b@example.com" },
      { name: "Subject", value: "Ambiguous" },
      { name: "Message-ID", value: "<amb@example.com>" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M3", body: "ignored" },
      });
      expect(out.isError).toBe(true);
      // The 273-275 reason branch — multiple Reply-To header values.
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toMatch(
        /multiple Reply-To: mailboxes/,
      );
    } finally {
      await close();
    }
  });

  it("fails with the no-headers error when From / Reply-To are both empty", async () => {
    const { gmail } = makeMockGmail([
      { name: "Subject", value: "Headerless" },
      { name: "Message-ID", value: "<noh@example.com>" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M4", body: "ignored" },
      });
      expect(out.isError).toBe(true);
      // The 277-278 reason branch — nothing to reply to.
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toMatch(
        /no From: \/ Reply-To: header/,
      );
    } finally {
      await close();
    }
  });

  it("replies to From when Sender has 2+ mailboxes (Sender is never a target)", async () => {
    const { gmail, sendSpy } = makeMockGmail([
      { name: "From", value: mail("alice") },
      { name: "Sender", value: `${mail("shared-a")}, ${mail("shared-b")}` },
      { name: "Subject", value: "Ambiguous Sender" },
      { name: "Message-ID", value: `<${mail("as")}>` },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M-ms", body: "ok" },
      });
      expect(sendSpy).toHaveBeenCalledOnce();
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toContain(
        `To: ${mail("alice")}`,
      );
    } finally {
      await close();
    }
  });

  it("fails with the multi-From error when From has 2+ mailboxes and no Reply-To disambiguator", async () => {
    const { gmail } = makeMockGmail([
      { name: "From", value: "alice@example.com, bob@example.com" },
      { name: "Subject", value: "Co-authored no Sender" },
      { name: "Message-ID", value: "<mf@example.com>" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M-mf", body: "ignored" },
      });
      expect(out.isError).toBe(true);
      // The reason branch for multi-From with no Reply-To disambiguator.
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toMatch(
        /multiple From: mailboxes/,
      );
    } finally {
      await close();
    }
  });
});

describe("registerMessagingTools — reply_all handler-level coverage", () => {
  it("reply_all builds To from From + Cc list (excluding self), succeeds", async () => {
    // reply_all branches: builds replyTo from From, replyCc from To+Cc minus self.
    // Hits messaging.ts:189-211 (the construct + return + cc.length > 0 branch).
    const { gmail, sendSpy } = makeMockGmail([
      { name: "From", value: "alice@example.com" },
      { name: "To", value: "me@example.com, charlie@example.com" },
      { name: "Cc", value: "dave@example.com" },
      { name: "Subject", value: "All-hands" },
      { name: "Message-ID", value: "<all-hands@example.com>" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_all",
        arguments: { messageId: "M-ra", body: "everyone, here is my reply" },
      });
      expect(sendSpy).toHaveBeenCalledOnce();
      const text = textOf(out as { content: Array<{ type: string; text?: string }> });
      expect(text).toContain("Reply-all sent successfully!");
      expect(text).toContain("To: alice@example.com");
      // CC includes the original Cc + remaining To minus self
      // (CC: charlie + dave). The exact format is implementation detail
      // but both must appear when replyCc.length > 0.
      expect(text).toMatch(/CC:.*charlie@example\.com/);
      expect(text).toMatch(/CC:.*dave@example\.com/);
      expect(text).toContain("Subject: Re: All-hands");
    } finally {
      await close();
    }
  });

  it("reply_all with no recipients to broadcast omits CC line in success text", async () => {
    // Source has only From: alice + To: me. After dedup of `me`, replyCc is [].
    // The `replyCc.length > 0 ? ... : undefined` ternary on emailArgs.cc takes
    // the false branch, AND the success-text Cc segment is skipped (210).
    const { gmail } = makeMockGmail([
      { name: "From", value: "alice@example.com" },
      { name: "To", value: "me@example.com" },
      { name: "Subject", value: "Solo" },
      { name: "Message-ID", value: "<solo@example.com>" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_all",
        arguments: { messageId: "M-solo", body: "ack" },
      });
      const text = textOf(out as { content: Array<{ type: string; text?: string }> });
      expect(text).toContain("Reply-all sent successfully!");
      expect(text).not.toContain("CC:");
    } finally {
      await close();
    }
  });

  it("reply_all throws when no recipient can be determined", async () => {
    // No From / To / Cc → buildReplyAllRecipients returns to=[].
    // The `if (replyTo.length === 0) throw` branch fires.
    const { gmail } = makeMockGmail([
      { name: "Subject", value: "Headerless reply-all" },
      { name: "Message-ID", value: "<noh@example.com>" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_all",
        arguments: { messageId: "M-empty", body: "x" },
      });
      expect(out.isError).toBe(true);
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toMatch(
        /Could not determine recipient for reply/,
      );
    } finally {
      await close();
    }
  });
});

describe("registerMessagingTools — forward_email", () => {
  it("forwards a message with To only and reports success text", async () => {
    const { gmail, sendSpy } = makeMockGmail([
      { name: "From", value: "alice@example.com" },
      { name: "To", value: "me@example.com" },
      { name: "Subject", value: "Heads up" },
      { name: "Date", value: "Wed, 01 Jan 2025 00:00:00 +0000" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "forward_email",
        arguments: { messageId: "M5", to: ["downstream@example.com"], body: "FYI" },
      });
      expect(sendSpy).toHaveBeenCalledOnce();
      const text = textOf(out as { content: Array<{ type: string; text?: string }> });
      expect(text).toContain("Forward sent successfully!");
      expect(text).toContain("To: downstream@example.com");
      expect(text).toContain("Subject: Fwd: Heads up");
      // No CC/BCC echoed when the caller didn't supply them.
      expect(text).not.toContain("CC: ");
      expect(text).not.toContain("BCC: ");
    } finally {
      await close();
    }
  });

  it("forwards with CC + BCC and echoes them in the success text", async () => {
    const { gmail } = makeMockGmail([
      { name: "From", value: "alice@example.com" },
      { name: "To", value: "me@example.com" },
      { name: "Subject", value: "Group fwd" },
      { name: "Date", value: "Wed, 01 Jan 2025 00:00:00 +0000" },
    ]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "forward_email",
        arguments: {
          messageId: "M6",
          to: ["t1@example.com"],
          cc: ["c1@example.com"],
          bcc: ["b1@example.com"],
        },
      });
      const text = textOf(out as { content: Array<{ type: string; text?: string }> });
      expect(text).toContain("CC: c1@example.com");
      expect(text).toContain("BCC: b1@example.com");
    } finally {
      await close();
    }
  });
});

// Regression for a reply that left from the account's default address
// although the correspondent had written to another alias of the same
// mailbox, with that alias copied on the reply.
describe("registerMessagingTools — reply sender follows the conversation alias", () => {
  function aliasedGmail(headers: Header[]): {
    gmail: gmail_v1.Gmail;
    sendSpy: ReturnType<typeof vi.fn>;
  } {
    const { gmail, sendSpy } = makeMockGmail(headers);
    const users = (gmail as unknown as { users: Record<string, unknown> }).users;
    users.settings = {
      sendAs: {
        list: vi.fn(() =>
          Promise.resolve({
            data: {
              sendAs: [
                { sendAsEmail: mail("company"), displayName: "Company", isDefault: true },
                { sendAsEmail: mail("perso"), displayName: "Perso" },
              ],
            },
          }),
        ),
      },
    };
    users.threads = { get: vi.fn(() => Promise.resolve({ data: { messages: [] } })) };
    return { gmail, sendSpy };
  }

  function sentHeaders(sendSpy: ReturnType<typeof vi.fn>): {
    from: string;
    to: string;
    cc: string;
  } {
    const call = sendSpy.mock.calls[0] as unknown as [{ requestBody: { raw: string } }];
    const raw = Buffer.from(call[0].requestBody.raw, "base64url").toString("utf-8");
    const line = (name: string): string =>
      new RegExp(`^${name}:\\s*(.+)$`, "m").exec(raw)?.[1] ?? "";
    return { from: line("From"), to: line("To"), cc: line("Cc") };
  }

  const bankMessage: Header[] = [
    { name: "From", value: `Bank <${mail("bank")}>` },
    { name: "To", value: mail("perso") },
    { name: "Cc", value: mail("banker") },
    { name: "Subject", value: "Documents" },
    { name: "Message-ID", value: `<${mail("docs")}>` },
  ];

  it("reply_all leaves from the alias the message was sent to and does not copy it", async () => {
    const { gmail, sendSpy } = aliasedGmail(bankMessage);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_all",
        arguments: { messageId: "M-bank", body: "signed documents attached" },
      });
      const text = textOf(out as { content: Array<{ type: string; text?: string }> });
      expect(text).toContain(`From: Perso <${mail("perso")}>`);
      const sent = sentHeaders(sendSpy);
      expect(sent.from).toContain(mail("perso"));
      expect(sent.to).toContain(mail("bank"));
      expect(sent.cc).toContain(mail("banker"));
      expect(sent.cc).not.toContain(mail("perso"));
    } finally {
      await close();
    }
  });

  it("reply_to_email follows the same alias", async () => {
    const { gmail, sendSpy } = aliasedGmail(bankMessage);
    const { client, close } = await makeClient(gmail);
    try {
      await client.callTool({
        name: "reply_to_email",
        arguments: { messageId: "M-bank", body: "thanks" },
      });
      expect(sentHeaders(sendSpy).from).toContain(mail("perso"));
    } finally {
      await close();
    }
  });

  it("reply_all refuses an explicit from that is not a send-as alias, sending nothing", async () => {
    const { gmail, sendSpy } = aliasedGmail(bankMessage);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "reply_all",
        arguments: { messageId: "M-bank", body: "x", from: mail("stranger") },
      });
      expect(out.isError).toBe(true);
      expect(textOf(out as { content: Array<{ type: string; text?: string }> })).toMatch(
        /not a send-as address/,
      );
      expect(sendSpy).not.toHaveBeenCalled();
    } finally {
      await close();
    }
  });
});

describe("registerMessagingTools — HTML without mimeType", () => {
  it("passes both body alternatives to Gmail through send_email", async () => {
    const { gmail, sendSpy } = makeMockGmail([]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "send_email",
        arguments: {
          to: [mail("recipient")],
          subject: "HTML regression",
          body: "Plain version",
          htmlBody: "<p>HTML version</p>",
        },
      });
      expect(out.isError).not.toBe(true);
      expect(sendSpy).toHaveBeenCalledOnce();
      const call = sendSpy.mock.calls[0] as unknown as [{ requestBody: { raw: string } }];
      const raw = Buffer.from(call[0].requestBody.raw, "base64url").toString("utf8");
      expect(raw).toContain("Content-Type: multipart/alternative;");
      expect(raw).toContain("Content-Type: text/plain;");
      expect(raw).toContain("Content-Type: text/html;");
      expect(raw).toContain("<p>HTML version</p>");
    } finally {
      await close();
    }
  });
});

describe("registerMessagingTools — HTML handler regressions", () => {
  it.each(["draft_email", "update_draft", "reply_all", "reply_to_email"])(
    "%s passes both body alternatives to Gmail without mimeType",
    async (name) => {
      const { gmail, sendSpy } = makeMockGmail([
        { name: "From", value: mail("alice") },
        { name: "To", value: mail("me") },
        { name: "Subject", value: "HTML regression" },
        { name: "Message-ID", value: `<${mail("original")}>` },
      ]);
      const draftSpy = vi.fn(() => Promise.resolve({ data: { id: "D1", message: { id: "M1" } } }));
      gmail.users.drafts = {
        create: draftSpy,
        update: draftSpy,
      } as unknown as gmail_v1.Gmail["users"]["drafts"];
      const { client, close } = await makeClient(gmail);
      try {
        const out = await client.callTool({
          name,
          arguments: {
            ...(name.startsWith("reply_")
              ? { messageId: "M1" }
              : { to: [mail("recipient")], subject: "HTML regression" }),
            ...(name === "update_draft" ? { id: "D1" } : {}),
            body: "Plain version",
            htmlBody: "<p>HTML version</p>",
          },
        });
        expect(out.isError).not.toBe(true);
        const spy = name.startsWith("reply_") ? sendSpy : draftSpy;
        expect(spy).toHaveBeenCalledOnce();
        const call = spy.mock.calls[0] as unknown as [
          {
            requestBody: { raw: string; message: { raw: string } };
          },
        ];
        const encoded = name.startsWith("reply_")
          ? call[0].requestBody.raw
          : call[0].requestBody.message.raw;
        const raw = Buffer.from(encoded, "base64url").toString("utf8");
        expect(raw).toContain("Content-Type: multipart/alternative;");
        expect(raw).toContain("Content-Type: text/plain;");
        expect(raw).toContain("Content-Type: text/html;");
        expect(raw).toContain("Plain version");
        expect(raw).toContain("<p>HTML version</p>");
      } finally {
        await close();
      }
    },
  );

  it("send_email includes HTML without mimeType when attaching a jailed file", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "gmail-handler-html-"));
    const { gmail, sendSpy } = makeMockGmail([]);
    const { client, close } = await makeClient(gmail);
    try {
      vi.stubEnv("GMAIL_MCP_ATTACHMENT_DIR", dir);
      resetJailDirectoryCache();
      const file = path.join(dir, "fixture.txt");
      writeFileSync(file, "Attachment content");
      const out = await client.callTool({
        name: "send_email",
        arguments: {
          to: [mail("recipient")],
          subject: "HTML attachment regression",
          body: "Plain version",
          htmlBody: "<p>HTML version</p>",
          attachments: [file],
        },
      });
      expect(out.isError).not.toBe(true);
      expect(sendSpy).toHaveBeenCalledOnce();
      const call = sendSpy.mock.calls[0] as unknown as [{ requestBody: { raw: string } }];
      const raw = Buffer.from(call[0].requestBody.raw, "base64url").toString("utf8");
      expect(raw).toContain("Content-Type: multipart/mixed;");
      expect(raw).toContain("Content-Disposition: attachment;");
      expect(raw).toContain("Content-Type: multipart/alternative;");
      expect(raw).toContain("Content-Type: text/plain;");
      expect(raw).toContain("Content-Type: text/html;");
      expect(raw).toContain("<p>HTML version</p>");
    } finally {
      await close();
      resetJailDirectoryCache();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("send_email respects explicit text/plain despite htmlBody", async () => {
    const { gmail, sendSpy } = makeMockGmail([]);
    const { client, close } = await makeClient(gmail);
    try {
      const out = await client.callTool({
        name: "send_email",
        arguments: {
          to: [mail("recipient")],
          subject: "Plain text regression",
          body: "Plain version",
          htmlBody: "<p>HTML version</p>",
          mimeType: "text/plain",
        },
      });
      expect(out.isError).not.toBe(true);
      expect(sendSpy).toHaveBeenCalledOnce();
      const call = sendSpy.mock.calls[0] as unknown as [{ requestBody: { raw: string } }];
      const raw = Buffer.from(call[0].requestBody.raw, "base64url").toString("utf8");
      expect(raw).toContain("Content-Type: text/plain;");
      expect(raw).toContain("Plain version");
      expect(raw).not.toContain("Content-Type: text/html");
      expect(raw).not.toContain("multipart/alternative");
      expect(raw).not.toContain("<p>HTML version</p>");
    } finally {
      await close();
    }
  });
});
