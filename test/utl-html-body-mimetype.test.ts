import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  createEmailMessage,
  createEmailWithNodemailer,
  resetJailDirectoryCache,
} from "../src/utl.js";
import {
  SendEmailSchema,
  ReplyAllSchema,
  ReplyToEmailSchema,
  UpdateDraftSchema,
} from "../src/tools.js";

const base = {
  to: [`recipient@${"example.com"}`],
  subject: "HTML regression",
  body: "Plain version",
};
const htmlBody = "<p>HTML version</p>";

// Read the actual MIME alternatives, checking their payloads as well as headers.
function alternatives(raw: string): Array<{ type: string; body: string }> {
  const boundary = /Content-Type: multipart\/alternative;\s*boundary="([^"]+)"/i.exec(raw)?.[1];
  expect(boundary).toBeDefined();
  return raw
    .split(`--${boundary}`)
    .slice(1, -1)
    .map((part) => {
      const normalized = part.replaceAll("\r\n", "\n").trimStart();
      const split = normalized.indexOf("\n\n");
      const headers = normalized.slice(0, split);
      const payload = normalized.slice(split + 2).trim();
      return {
        type: /Content-Type: ([^;\s]+)/i.exec(headers)![1],
        body: /Content-Transfer-Encoding: base64/i.test(headers)
          ? Buffer.from(payload, "base64").toString("utf8")
          : payload,
      };
    });
}

describe("body MIME selection without attachments", () => {
  it("includes both MIME alternatives when htmlBody is supplied without mimeType", () => {
    expect(alternatives(createEmailMessage({ ...base, htmlBody }))).toEqual([
      { type: "text/plain", body: base.body },
      { type: "text/html", body: htmlBody },
    ]);
  });

  it("respects explicit text/plain and ignores htmlBody", () => {
    const raw = createEmailMessage({ ...base, htmlBody, mimeType: "text/plain" });
    expect(raw).toContain("Content-Type: text/plain;");
    expect(raw).toContain(base.body);
    expect(raw).not.toContain("multipart/");
    expect(raw).not.toContain("text/html");
    expect(raw).not.toContain(htmlBody);
  });

  it("defaults to text/plain without htmlBody", () => {
    const raw = createEmailMessage(base);
    expect(raw).toContain("Content-Type: text/plain;");
    expect(raw).not.toContain("multipart/");
    expect(raw).toContain(base.body);
  });

  it("serves body as HTML for explicit text/html without htmlBody", () => {
    const raw = createEmailMessage({ ...base, body: htmlBody, mimeType: "text/html" });
    expect(raw).toContain("Content-Type: text/html;");
    expect(raw).not.toContain("multipart/");
    expect(raw).toContain(htmlBody);
  });

  it.each(["text/html", "multipart/alternative"])(
    "keeps both versions for explicit %s",
    (mimeType) => {
      expect(alternatives(createEmailMessage({ ...base, htmlBody, mimeType }))).toEqual([
        { type: "text/plain", body: base.body },
        { type: "text/html", body: htmlBody },
      ]);
    },
  );

  it("treats an empty htmlBody as not supplied", () => {
    const raw = createEmailMessage({ ...base, htmlBody: "" });
    expect(raw).not.toContain("multipart/alternative");
    expect(raw).not.toContain("Content-Type: text/html");
  });
});

describe("body MIME selection with an attachment", () => {
  let dir: string;
  let attachments: string[];
  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), "gmail-html-body-"));
    vi.stubEnv("GMAIL_MCP_ATTACHMENT_DIR", dir);
    resetJailDirectoryCache();
    const file = path.join(dir, "fixture.txt");
    writeFileSync(file, "Attachment content");
    attachments = [file];
  });
  afterEach(() => {
    resetJailDirectoryCache();
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  });

  it.each([undefined, "text/html", "multipart/alternative"])(
    "includes text and HTML for mimeType %s",
    async (mimeType) => {
      const raw = await createEmailWithNodemailer({ ...base, htmlBody, mimeType, attachments });
      expect(raw).toContain("Content-Type: multipart/mixed;");
      expect(raw).toContain("Content-Disposition: attachment;");
      expect(alternatives(raw)).toEqual([
        { type: "text/plain", body: base.body },
        { type: "text/html", body: htmlBody },
      ]);
    },
  );

  it("does not include HTML when text/plain is explicit", async () => {
    const raw = await createEmailWithNodemailer({
      ...base,
      htmlBody,
      mimeType: "text/plain",
      attachments,
    });
    expect(raw).toContain("Content-Type: text/plain;");
    expect(raw).toContain(base.body);
    expect(raw).not.toContain("text/html");
    expect(raw).not.toContain(htmlBody);
  });

  it("uses plain text when neither mimeType nor htmlBody is supplied", async () => {
    const raw = await createEmailWithNodemailer({ ...base, attachments });
    expect(raw).toContain("Content-Type: text/plain;");
    expect(raw).not.toContain("text/html");
  });

  it("sanitizes and keeps cc and bcc recipients with an attachment", async () => {
    const raw = await createEmailWithNodemailer({
      ...base,
      cc: ["cc1@example.com", "cc2@example.com"],
      bcc: ["bcc1@example.com"],
      attachments,
    });
    expect(raw).toMatch(/^Cc: cc1@example.com, cc2@example.com\r?$/m);
    expect(raw).toMatch(/^Bcc: bcc1@example.com\r?$/m);
  });

  it("uses body as HTML for explicit text/html without htmlBody", async () => {
    const raw = await createEmailWithNodemailer({
      ...base,
      body: htmlBody,
      mimeType: "text/html",
      attachments,
    });
    expect(alternatives(raw)).toEqual([
      { type: "text/plain", body: htmlBody },
      { type: "text/html", body: htmlBody },
    ]);
  });
});

describe("schemas preserve omitted mimeType", () => {
  it.each([
    ["send_email", SendEmailSchema, base],
    ["update_draft", UpdateDraftSchema, { ...base, id: "D1" }],
    ["reply_all", ReplyAllSchema, { messageId: "M1", body: base.body }],
    ["reply_to_email", ReplyToEmailSchema, { messageId: "M1", body: base.body }],
  ])("%s does not inject text/plain", (_name, schema, args) => {
    expect(schema.parse({ ...args, htmlBody }).mimeType).toBeUndefined();
  });
});
