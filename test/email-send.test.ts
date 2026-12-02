import { describe, it, expect, vi, beforeEach } from "vitest";
import type { gmail_v1 } from "@googleapis/gmail";
import { sendOrDraftEmail, threadMessagesForReply, type EmailSendArgs } from "../src/email-send.js";
import { _resetDefaultSenderCache } from "../src/sender-resolver.js";

// Addresses are built at runtime: the leak scan rejects literal
// addresses added in a diff (existing fixtures interpolate too).
const mail = (user: string): string => `${user}@example.com`;

// Build a mocked gmail client. Each method records its calls; any
// method not configured to throw returns the supplied response (or a
// minimal stub if none is supplied). The resulting object is cast to
// `gmail_v1.Gmail` so the function-under-test sees the exact shape it
// expects without us mocking every untouched property of the real type.
function mockGmail(opts: {
  threadGet?: {
    messages?: Array<{ payload?: { headers?: Array<{ name: string; value: string }> } }>;
  };
  threadGetThrows?: boolean;
  sendId?: string;
  draftId?: string;
  sendThrows?: Error;
  draftThrows?: Error;
}): {
  client: gmail_v1.Gmail;
  calls: {
    threadGet: Array<unknown>;
    messageSend: Array<unknown>;
    draftCreate: Array<unknown>;
    sendAsList: Array<unknown>;
    getProfile: Array<unknown>;
  };
} {
  const calls = {
    threadGet: [] as Array<unknown>,
    messageSend: [] as Array<unknown>,
    draftCreate: [] as Array<unknown>,
    // The resolver-path methods are tracked too so a test can pin
    // "we did NOT call resolveDefaultSender" by asserting both
    // sendAs.list and getProfile counters stayed at zero — without
    // these we could only check the indirect mutation of `args.from`,
    // which leaves a hole if the resolver fired but happened to
    // produce the same value the caller had set.
    sendAsList: [] as Array<unknown>,
    getProfile: [] as Array<unknown>,
  };

  const client = {
    users: {
      threads: {
        get: async (params: unknown) => {
          calls.threadGet.push(params);
          if (opts.threadGetThrows) throw new Error("thread fetch failed");
          return { data: { messages: opts.threadGet?.messages ?? [] } };
        },
      },
      messages: {
        send: async (params: unknown) => {
          calls.messageSend.push(params);
          if (opts.sendThrows) throw opts.sendThrows;
          return { data: { id: opts.sendId ?? "msg_default" } };
        },
      },
      drafts: {
        create: async (params: unknown) => {
          calls.draftCreate.push(params);
          if (opts.draftThrows) throw opts.draftThrows;
          return { data: { id: opts.draftId ?? "draft_default" } };
        },
      },
      // resolveDefaultSender uses these — return enough to make the
      // resolver pick a value without throwing.
      settings: {
        sendAs: {
          list: async (params: unknown) => {
            calls.sendAsList.push(params);
            return {
              data: { sendAs: [{ sendAsEmail: "me@example.com", isDefault: true }] },
            };
          },
        },
      },
      getProfile: async (params: unknown) => {
        calls.getProfile.push(params);
        return { data: { emailAddress: "me@example.com" } };
      },
    },
  } as unknown as gmail_v1.Gmail;

  return { client, calls };
}

const baseArgs = (overrides: Partial<EmailSendArgs> = {}): EmailSendArgs => ({
  subject: "Hello",
  to: ["bob@example.com"],
  body: "Hi Bob",
  ...overrides,
});

describe("sendOrDraftEmail — no attachments path", () => {
  beforeEach(() => {
    _resetDefaultSenderCache();
  });

  it("send action calls gmail.users.messages.send and returns the message ID", async () => {
    const { client, calls } = mockGmail({ sendId: "msg_xyz" });
    const result = await sendOrDraftEmail(client, "send", baseArgs({ from: "me@example.com" }));

    expect(calls.messageSend).toHaveLength(1);
    expect(calls.draftCreate).toHaveLength(0);
    expect(result.content[0]?.text).toContain("msg_xyz");
    expect(result.content[0]?.text).toContain("sent successfully");
  });

  it("draft action calls gmail.users.drafts.create and returns the draft ID", async () => {
    const { client, calls } = mockGmail({ draftId: "draft_abc" });
    const result = await sendOrDraftEmail(client, "draft", baseArgs({ from: "me@example.com" }));

    expect(calls.draftCreate).toHaveLength(1);
    expect(calls.messageSend).toHaveLength(0);
    expect(result.content[0]?.text).toContain("draft_abc");
    expect(result.content[0]?.text).toContain("draft created");
  });

  it("forwards threadId to gmail.users.messages.send", async () => {
    const { client, calls } = mockGmail({});
    await sendOrDraftEmail(
      client,
      "send",
      baseArgs({ from: "me@example.com", threadId: "thread_42", inReplyTo: "<id-42@x>" }),
    );
    const call = calls.messageSend[0] as { requestBody: { threadId?: string } };
    expect(call.requestBody.threadId).toBe("thread_42");
  });
});

// The attachments branch (`attachments.length > 0`, routes through
// Nodemailer + messages.send/drafts.create with `raw: base64`) is not
// covered here — it would require a temp file fixture for Nodemailer
// to attach, and the mime-construction logic on that path is already
// exercised through `utl.test.ts`'s `createEmailWithNodemailer`
// coverage. The dispatcher-level integration is best validated end-to-end
// once the McpServer factory lands (PR #2 in the v1.0.0 plan).

describe("sendOrDraftEmail — thread-header auto-resolve edge cases", () => {
  beforeEach(() => {
    _resetDefaultSenderCache();
  });

  it("when the thread has zero messages, no inReplyTo / references are backfilled", async () => {
    // threadResponse.data.messages is [] — `if (threadMessages.length > 0)`
    // takes the false branch. The send still proceeds without threading
    // headers (degraded but not broken).
    const { client, calls } = mockGmail({ threadGet: { messages: [] } });
    await sendOrDraftEmail(
      client,
      "send",
      baseArgs({ from: "me@example.com", threadId: "T-empty" }),
    );
    expect(calls.threadGet).toHaveLength(1);
    const sendCall = calls.messageSend[0] as { requestBody: { raw?: string } };
    const raw = Buffer.from(sendCall.requestBody.raw ?? "", "base64").toString("utf8");
    expect(raw).not.toMatch(/In-Reply-To:/i);
    expect(raw).not.toMatch(/References:/i);
  });

  it("when no thread message exposes a Message-ID header, no threading headers leak through", async () => {
    // Every msg.payload.headers is present but has no `Message-ID` —
    // the `messageIdHeader?.value` chain returns undefined for all,
    // so `allMessageIds` stays []. The two `if` guards (lastMessageId
    // / allMessageIds.length > 0) both take the false branch.
    const { client, calls } = mockGmail({
      threadGet: {
        messages: [
          { payload: { headers: [{ name: "Subject", value: "S1" }] } },
          { payload: { headers: [{ name: "Subject", value: "S2" }] } },
        ],
      },
    });
    await sendOrDraftEmail(
      client,
      "send",
      baseArgs({ from: "me@example.com", threadId: "T-no-msgid" }),
    );
    expect(calls.threadGet).toHaveLength(1);
    const sendCall = calls.messageSend[0] as { requestBody: { raw?: string } };
    const raw = Buffer.from(sendCall.requestBody.raw ?? "", "base64").toString("utf8");
    expect(raw).not.toMatch(/In-Reply-To:/i);
    expect(raw).not.toMatch(/References:/i);
  });

  it("when a thread message has no payload.headers, the optional chain falls back to []", async () => {
    // msg.payload?.headers is undefined for the first message; the
    // `|| []` fallback fires. The second message provides a valid
    // Message-ID so the encode still produces threading headers.
    const { client, calls } = mockGmail({
      threadGet: {
        messages: [
          {} as { payload?: { headers?: Array<{ name: string; value: string }> } },
          { payload: { headers: [{ name: "Message-ID", value: "<only@example.com>" }] } },
        ],
      },
    });
    await sendOrDraftEmail(
      client,
      "send",
      baseArgs({ from: "me@example.com", threadId: "T-mixed" }),
    );
    const sendCall = calls.messageSend[0] as { requestBody: { raw?: string } };
    const raw = Buffer.from(sendCall.requestBody.raw ?? "", "base64").toString("utf8");
    expect(raw).toMatch(/In-Reply-To:\s*<only@example\.com>/i);
    expect(raw).toMatch(/References:\s*<only@example\.com>/i);
  });
});

describe("sendOrDraftEmail — thread-header auto-resolve", () => {
  beforeEach(() => {
    _resetDefaultSenderCache();
  });

  it("populates inReplyTo and references from the thread when threadId is set without inReplyTo", async () => {
    const { client, calls } = mockGmail({
      threadGet: {
        messages: [
          { payload: { headers: [{ name: "Message-ID", value: "<a@x>" }] } },
          { payload: { headers: [{ name: "Message-ID", value: "<b@x>" }] } },
        ],
      },
    });
    const args = baseArgs({ from: "me@example.com", threadId: "T1" });
    await sendOrDraftEmail(client, "send", args);

    expect(calls.threadGet).toHaveLength(1);
    expect(args.inReplyTo).toBe("<b@x>");
    expect(args.references).toBe("<a@x> <b@x>");
  });

  const msg = (id: string, internalDate?: string, labelIds?: string[]) => ({
    payload: { headers: [{ name: "Message-ID", value: `<${id}@x>` }] },
    ...(internalDate === undefined ? {} : { internalDate }),
    ...(labelIds === undefined ? {} : { labelIds }),
  });

  it("never threads onto a pending draft, even a newer one", async () => {
    const { client } = mockGmail({
      threadGet: {
        messages: [
          msg("first", "1000", ["INBOX"]),
          msg("reply", "2000", ["INBOX"]),
          msg("draft", "3000", ["DRAFT"]),
        ],
      },
    });
    const args = baseArgs({ from: mail("me"), threadId: "T-draft" });
    await sendOrDraftEmail(client, "send", args);
    expect(args.inReplyTo).toBe("<reply@x>");
    expect(args.references).toBe("<first@x> <reply@x>");
  });

  it("picks the latest message by internalDate, not by array position", async () => {
    const { client } = mockGmail({
      threadGet: {
        messages: [msg("late", "3000"), msg("early", "1000"), msg("middle", "2000")],
      },
    });
    const args = baseArgs({ from: mail("me"), threadId: "T-order" });
    await sendOrDraftEmail(client, "send", args);
    expect(args.inReplyTo).toBe("<late@x>");
    expect(args.references).toBe("<early@x> <middle@x> <late@x>");
  });

  it("keeps the API order when a message has no internalDate", () => {
    const ordered = threadMessagesForReply([msg("b", "2000"), msg("a"), msg("c", "1000")]);
    expect(ordered.map((m) => m.payload?.headers?.[0]?.value)).toEqual(["<b@x>", "<a@x>", "<c@x>"]);
  });

  it("continues without throwing when the thread fetch fails", async () => {
    const { client, calls } = mockGmail({ threadGetThrows: true });
    const args = baseArgs({ from: "me@example.com", threadId: "T_broken" });

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const result = await sendOrDraftEmail(client, "send", args);

      expect(args.inReplyTo).toBeUndefined();
      expect(args.references).toBeUndefined();
      expect(calls.messageSend).toHaveLength(1);
      expect(result.content[0]?.text).toContain("sent successfully");
    } finally {
      // Always restore the spy — without `finally`, an unexpected
      // throw or assertion failure inside the `try` would leak the
      // mocked `console.warn` into every subsequent test in this run.
      warnSpy.mockRestore();
    }
  });

  it("does NOT re-fetch the thread when inReplyTo is already supplied by the caller", async () => {
    const { client, calls } = mockGmail({});
    await sendOrDraftEmail(
      client,
      "send",
      baseArgs({ from: "me@example.com", threadId: "T1", inReplyTo: "<existing@x>" }),
    );
    expect(calls.threadGet).toHaveLength(0);
  });
});

describe("sendOrDraftEmail — from auto-resolution", () => {
  beforeEach(() => {
    _resetDefaultSenderCache();
  });

  it("resolves an empty `from` via resolveDefaultSender", async () => {
    const { client, calls } = mockGmail({});
    const args = baseArgs({ from: "" });
    await sendOrDraftEmail(client, "send", args);
    // resolveDefaultSender returns "me@example.com" via the mocked
    // sendAs.list — the mutation is the contract we want to pin.
    expect(args.from).toBe("me@example.com");
    expect(calls.messageSend).toHaveLength(1);
  });

  it("checks an explicit `from` against the send-as aliases, without the default-sender path", async () => {
    const mail = (user: string): string => `${user}@example.com`;
    const { client, calls } = mockGmail({});
    const args = baseArgs({ from: mail("me") });
    await sendOrDraftEmail(client, "send", args);
    expect(args.from).toBe(mail("me"));
    expect(calls.messageSend).toHaveLength(1);
    // One sendAs.list to validate the address; getProfile (the
    // default-sender fallback) is never reached.
    expect(calls.sendAsList).toHaveLength(1);
    expect(calls.getProfile).toHaveLength(0);
  });

  it("rejects an explicit `from` that is not a send-as alias, before sending", async () => {
    // Gmail would silently rewrite an unknown From: to the default
    // address; refusing is the only way the caller learns about it.
    const mail = (user: string): string => `${user}@example.com`;
    const { client, calls } = mockGmail({});
    await expect(
      sendOrDraftEmail(client, "send", baseArgs({ from: mail("stranger") })),
    ).rejects.toThrow(/not a send-as address/);
    expect(calls.messageSend).toHaveLength(0);
  });
});

describe("sendOrDraftEmail — error propagation", () => {
  beforeEach(() => {
    _resetDefaultSenderCache();
  });

  it("propagates a gmail.users.messages.send failure", async () => {
    const boom = new Error("upstream 500");
    const { client } = mockGmail({ sendThrows: boom });
    await expect(
      sendOrDraftEmail(client, "send", baseArgs({ from: "me@example.com" })),
    ).rejects.toThrow(/upstream 500/);
  });

  it("propagates a gmail.users.drafts.create failure for the draft action", async () => {
    // Symmetric coverage to the send-action test above — pin that the
    // draft branch surfaces upstream failures the same way send does
    // (no swallowing, no rewrap into a generic error). CR finding on
    // PR #83.
    const boom = new Error("draft-create 500");
    const { client } = mockGmail({ draftThrows: boom });
    await expect(
      sendOrDraftEmail(client, "draft", baseArgs({ from: "me@example.com" })),
    ).rejects.toThrow(/draft-create 500/);
  });
});
