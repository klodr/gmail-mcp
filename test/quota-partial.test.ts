import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import type { gmail_v1 } from "@googleapis/gmail";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.js";
import { QuotaError } from "../src/quota.js";

const retryAt = "2026-12-22T10:00:00.000Z";
describe("quota partial results", () => {
  it("writes available attachments with their original filename after a refusal", async () => {
    const gmail = {
      users: {
        messages: {
          get: vi.fn(async () => ({
            data: {
              payload: {
                parts: ["ok", "missing"].map((id) => ({
                  filename: `${id}.txt`,
                  mimeType: "text/plain",
                  body: { attachmentId: id, size: 5 },
                })),
              },
            },
          })),
          attachments: {
            get: vi.fn(async ({ id }: { id: string }) => {
              if (id === "missing") throw new QuotaError("rateLimitExceeded", retryAt);
              return { data: { data: Buffer.from("hello").toString("base64url") } };
            }),
          },
        },
      },
    } as unknown as gmail_v1.Gmail;
    const server = createServer({ gmail, authorizedScopes: ["gmail.modify"] });
    const client = new Client({ name: "downloads-partial", version: "1" });
    const [a, b] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(a), client.connect(b)]);
    try {
      const result = await client.callTool({
        name: "download_all_attachments",
        arguments: { messageId: "msg" },
      });
      expect(result.isError).not.toBe(true);
      expect(result.structuredContent).toMatchObject({
        missing: ["missing.txt"],
        retryAt,
        reason: "rateLimitExceeded",
      });
      expect(
        fs.readFileSync(path.join(process.env.GMAIL_MCP_DOWNLOAD_DIR!, "ok.txt"), "utf8"),
      ).toBe("hello");
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });
  it.each([
    ["search_emails", { query: "in:inbox" }],
    ["list_inbox_threads", {}],
    ["get_inbox_with_threads", { expandThreads: false }],
    ["get_inbox_with_threads", { expandThreads: true }],
  ])("%s preserves results and missing ids", async (name, args) => {
    const list = vi.fn(async () => ({
      data: {
        messages: [{ id: "ok" }, { id: "missing" }],
        threads: [{ id: "ok" }, { id: "missing" }],
      },
    }));
    const get = vi.fn(async ({ id }: { id: string }) => {
      if (id === "missing") throw new QuotaError("rateLimitExceeded", retryAt);
      return { data: { id, payload: { headers: [] }, messages: [] } };
    });
    const gmail = {
      users: { messages: { list, get }, threads: { list, get } },
    } as unknown as gmail_v1.Gmail;
    const server = createServer({ gmail, authorizedScopes: ["gmail.modify"] });
    const client = new Client({ name: "partial-test", version: "1" });
    const [a, b] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(a), client.connect(b)]);
    try {
      const result = await client.callTool({ name, arguments: args });
      expect(result.isError).not.toBe(true);
      expect(result.structuredContent).toMatchObject({
        missing: ["missing"],
        retryAt,
        reason: "rateLimitExceeded",
      });
      if (name === "search_emails")
        expect(result.structuredContent).toMatchObject({ results: [{ id: "ok" }] });
      else
        expect(result.structuredContent).toMatchObject({
          resultCount: 1,
          threads: [{ threadId: "ok" }],
        });
      expect(get).toHaveBeenCalledTimes(2);
    } finally {
      await Promise.all([client.close(), server.close()]);
    }
  });
});
