import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createEmailWithNodemailer, resetJailDirectoryCache } from "../src/utl.js";

// RFC 5322 section 2.3 requires CRLF line endings on the wire. The Gmail API
// accepts bare LF, but strict downstream parsers and DKIM canonicalisation
// do not, so the attachment path must emit the same line endings as the
// attachment-less path (createEmailMessage).
describe("createEmailWithNodemailer line endings", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), "gmail-mcp-crlf-"));
    vi.stubEnv("GMAIL_MCP_ATTACHMENT_DIR", dir);
    resetJailDirectoryCache();
  });
  afterEach(() => {
    resetJailDirectoryCache();
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  });

  it("uses CRLF only, never a bare LF, in a message with an attachment", async () => {
    const file = path.join(dir, "fixture.txt");
    writeFileSync(file, "Attachment content");
    const raw = await createEmailWithNodemailer({
      to: [`recipient@${"example.com"}`],
      subject: "Line endings",
      body: "Plain version",
      htmlBody: "<p>HTML version</p>",
      attachments: [file],
    });
    const crlf = (raw.match(/\r\n/g) ?? []).length;
    const bareLf = (raw.match(/(?<!\r)\n/g) ?? []).length;
    expect(crlf).toBeGreaterThan(0);
    expect(bareLf).toBe(0);
  });
});
