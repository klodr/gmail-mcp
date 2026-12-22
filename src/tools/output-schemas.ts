/**
 * Output schemas for the MCP `outputSchema` contract.
 *
 * The MCP protocol's `tools/list` exposes an optional `outputSchema`
 * field per tool — a JSON-Schema-compatible Zod shape that describes
 * the `structuredContent` an agent will receive on a successful
 * tool call. The SDK validates each `structuredContent` payload
 * against the schema before emitting, so a regression that drops a
 * field or returns the wrong type fails at the MCP boundary instead
 * of silently producing a malformed agent input.
 *
 * **Coverage policy.** Only tools that emit a JSON-shaped
 * `structuredContent` whose contract has been hand-audited carry an
 * outputSchema in this first wave. Tools that emit free-form text
 * (e.g., `send_email` → "Email sent successfully: <id>") have no
 * structured payload to validate; adding outputSchema to them would
 * require a behaviour change in the handler (emit JSON instead) and
 * is intentionally deferred to per-tool follow-up PRs to keep the
 * blast radius small.
 *
 * **First wave (this PR)**: `download_email` only. The other
 * JSON-output tools (`get_thread`, `list_inbox_threads`,
 * `get_inbox_with_threads`, `pair_recipient`) need their actual
 * emit shape pinned + a schema co-designed with the handler return
 * type — tracked under `docs/ROADMAP.md` for the next minor
 * release.
 *
 * Mirrors `klodr/mercury-invoicing-mcp` and `klodr/faxdrop-mcp`
 * once they adopt the same pattern.
 */

import { z, type ZodRawShape } from "zod";

/**
 * `download_email` writes a file inside `GMAIL_MCP_DOWNLOAD_DIR`
 * and returns metadata about the saved artifact + the message
 * headers that drove the filename. Emitted by every successful
 * `download_email` call (json/eml/txt/html — the format only
 * affects the file content, the JSON envelope is identical).
 *
 * The `attachments` array entries each carry the metadata an
 * agent needs to call `download_attachment` next: filename
 * (display), mimeType (content-type negotiation), size (bandwidth
 * planning), and attachmentId (the Gmail-side handle). All four
 * are optional because Gmail's `Schema$MessagePart` only
 * guarantees `body` — every other field can be absent on
 * pathological MIME shapes.
 */
export const downloadEmailOutputSchema = {
  status: z.literal("saved"),
  path: z.string(),
  size: z.number().int().nonnegative(),
  messageId: z.string(),
  subject: z.string(),
  from: z.string(),
  date: z.string(),
  attachments: z.array(
    z.object({
      filename: z.string().optional(),
      mimeType: z.string().optional(),
      // Byte counts: integer + non-negative. The previous
      // unconstrained `z.number().optional()` would accept
      // fractional bytes (`size: 1024.5`) and negative values
      // (`size: -1`), both physically meaningless and a sign
      // of upstream data corruption. Mirrors the top-level
      // `size` constraint at line 52.
      size: z.number().int().nonnegative().optional(),
      attachmentId: z.string().optional(),
    }),
  ),
} satisfies ZodRawShape;

/**
 * `download_all_attachments` writes every attachment of one message
 * inside `GMAIL_MCP_DOWNLOAD_DIR` — as separate files (`mode:
 * "files"`) or as one ZIP archive (`mode: "zip"`, with `zipPath` +
 * `zipSize`). `files[].filename` is the sanitized, de-duplicated name
 * on disk (files mode) or of the ZIP entry (zip mode); `files[].path`
 * is only set in files mode. `skipped` lists the inline parts left
 * out because `includeInline` was false.
 */
export const downloadAllAttachmentsOutputSchema = {
  missing: z.array(z.string()).optional(),
  retryAt: z.string().optional(),
  reason: z.string().optional(),
  status: z.literal("saved"),
  messageId: z.string(),
  mode: z.enum(["files", "zip"]),
  directory: z.string(),
  zipPath: z.string().optional(),
  zipSize: z.number().int().nonnegative().optional(),
  files: z.array(
    z.object({
      filename: z.string(),
      path: z.string().optional(),
      size: z.number().int().nonnegative(),
      mimeType: z.string(),
    }),
  ),
  skipped: z.array(
    z.object({
      filename: z.string(),
      mimeType: z.string(),
      size: z.number().int().nonnegative(),
      reason: z.literal("inline"),
    }),
  ),
} satisfies ZodRawShape;
