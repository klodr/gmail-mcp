import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const sendMail = vi.hoisted(() => vi.fn());

vi.mock("nodemailer", () => ({
  createTransport: () => ({ sendMail }),
}));

import { createEmailWithNodemailer, resetJailDirectoryCache } from "../src/utl.js";

describe("createEmailWithNodemailer recipient headers", () => {
  let dir: string;
  let attachments: string[];

  beforeEach(() => {
    sendMail.mockReset();
    sendMail.mockResolvedValue({ message: { toString: () => "raw" } });
    dir = mkdtempSync(path.join(tmpdir(), "gmail-recipient-headers-"));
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

  it("passes to, cc and bcc to nodemailer as comma-joined lists", async () => {
    const host = "example.com";
    await createEmailWithNodemailer({
      to: [`to1@${host}`, `to2@${host}`],
      cc: [`cc1@${host}`, `cc2@${host}`],
      bcc: [`bcc@${host}`],
      subject: "Recipient headers",
      body: "Body",
      attachments,
    });
    const options = sendMail.mock.calls[0][0] as { to: string; cc: string; bcc: string };
    expect(options.to).toBe(`to1@${host}, to2@${host}`);
    expect(options.cc).toBe(`cc1@${host}, cc2@${host}`);
    expect(options.bcc).toBe(`bcc@${host}`);
  });
});
