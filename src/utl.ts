import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import emailAddresses from "email-addresses";
import { createTransport } from "nodemailer";
import { assertNotDefaultStateUnderTest } from "./state-guard.js";

// Env-var names for the two jails. Hoisted to constants so a future
// rename is a single-line change and the names cannot drift between
// the resolver, the error messages, and the tests.
const ENV_ATTACHMENT_DIR = "GMAIL_MCP_ATTACHMENT_DIR";
const ENV_DOWNLOAD_DIR = "GMAIL_MCP_DOWNLOAD_DIR";

/**
 * Resolve a jail root from an env var (or fall back to `~/<defaultName>/`),
 * materialize it at mode `0o700` on first use, canonicalize via realpath,
 * and cache the result for the life of the process.
 *
 * The returned path is always absolute and realpath-resolved, so a caller's
 * `startsWith` check against a realpath-resolved candidate is sound.
 *
 * Shared by the attachment jail (source files we're willing to read for
 * outgoing email) and the download jail (destinations we're willing to
 * write to for incoming messages/attachments).
 */
const jailDirectoryCache = new Map<string, string>();
function resolveJailDirectory(envVariable: string, defaultName: string): string {
  const cached = jailDirectoryCache.get(envVariable);
  if (cached) return cached;
  const envPath = process.env[envVariable];
  const target =
    envPath && envPath.trim() !== "" ? path.resolve(envPath) : path.join(os.homedir(), defaultName);
  // Under vitest, never materialise `~/GmailDownloads` / `~/GmailAttachments`
  // in the developer's real home. No-op in production.
  assertNotDefaultStateUnderTest(target, envVariable);
  // `recursive: true` is idempotent on an existing dir, so no existsSync
  // gate — one syscall instead of two, no TOCTOU between the stat and
  // the create.
  fs.mkdirSync(target, { recursive: true, mode: 0o700 });
  const resolved = fs.realpathSync(target);
  jailDirectoryCache.set(envVariable, resolved);
  return resolved;
}

function getAttachmentDirectory(): string {
  return resolveJailDirectory(ENV_ATTACHMENT_DIR, "GmailAttachments");
}

export function getDownloadDirectory(): string {
  return resolveJailDirectory(ENV_DOWNLOAD_DIR, "GmailDownloads");
}

/**
 * Exposed for tests. Clears the in-process jail-root cache so a test
 * can flip `GMAIL_MCP_ATTACHMENT_DIR` / `GMAIL_MCP_DOWNLOAD_DIR`
 * between cases and see the new root take effect.
 */
export function resetJailDirectoryCache(): void {
  jailDirectoryCache.clear();
}

/**
 * Verify that `resolved` (an already realpath-canonicalized absolute
 * path) sits inside `jail` (itself realpath-canonicalized). Throws
 * with a message that names the env var to override if the caller
 * wants a different root. `kind` distinguishes the attachment side
 * ("attachment") from the download side ("savePath") in the error.
 */
function assertInsideJail(
  resolved: string,
  jail: string,
  opts: { envVar: string; kind: "attachment" | "savePath"; original: string },
): void {
  if (resolved === jail || resolved.startsWith(jail + path.sep)) return;
  const label = opts.kind === "attachment" ? "Attachment path" : "savePath";
  const jailLabel = opts.kind === "attachment" ? "directory" : "download directory";
  throw new Error(
    `${label} is outside the allowed ${jailLabel}. ` +
      `Got: ${resolved} (resolved from ${opts.original}). ` +
      `Allowed: ${jail}. ` +
      `Override with ${opts.envVar}=/abs/path if you need a different jail.`,
  );
}

/**
 * Write a file without following symlinks on the final component.
 *
 * The caller is expected to have validated that `dirPath` (the parent
 * of `fullPath`) already resolves inside the download jail — typically
 * by passing it through resolveDownloadSavePath first. This helper
 * closes the remaining attack window: if `fullPath` itself pre-exists
 * as a symlink pointing outside the jail, a naive fs.writeFileSync()
 * would follow it and write outside. O_NOFOLLOW on the leaf makes the
 * open fail with ELOOP instead.
 *
 * Mode 0o600 on create. Uses O_EXCL so a pre-existing regular file is
 * never silently overwritten — that would let a prompt-injected agent
 * clobber a user file that happens to share a name with an incoming
 * Gmail attachment or export (e.g. `./report.pdf`). If `onCollision:
 * "suffix"` is set, the name is suffixed ` (1)`, ` (2)`, … until a free
 * slot is found (max 100 attempts, then throws). Returns the actual
 * path written, so callers can report it back accurately.
 */
export function safeWriteFile(
  fullPath: string,
  content: string | Buffer,
  options: { onCollision?: "error" | "suffix" } = {},
): string {
  assertNotDefaultStateUnderTest(fullPath, ENV_DOWNLOAD_DIR);
  const onCollision = options.onCollision ?? "error";
  const flags =
    fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | fs.constants.O_NOFOLLOW;
  const buffer = typeof content === "string" ? Buffer.from(content, "utf8") : content;

  const ext = path.extname(fullPath);
  const base = fullPath.slice(0, fullPath.length - ext.length);
  let target = fullPath;

  for (let attempt = 0; attempt < 100; attempt++) {
    let fd: number;
    try {
      fd = fs.openSync(target, flags, 0o600);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "EEXIST" && onCollision === "suffix") {
        target = `${base} (${attempt + 1})${ext}`;
        continue;
      }
      throw error;
    }
    try {
      // fs.writeSync returns the byte count actually written, which may
      // be less than the buffer length on short writes (large payloads,
      // slow storage). Loop until the whole buffer has been flushed or
      // a zero write signals we cannot make progress.
      let offset = 0;
      while (offset < buffer.length) {
        const written = fs.writeSync(fd, buffer, offset, buffer.length - offset);
        if (written === 0) {
          throw new Error(
            `safeWriteFile: zero-byte write at offset ${offset}/${buffer.length} for ${target}`,
          );
        }
        offset += written;
      }
      return target;
    } finally {
      fs.closeSync(fd);
    }
  }
  throw new Error(`safeWriteFile: too many collisions for ${fullPath} (100 attempts)`);
}

/**
 * Validate and canonicalize a user-supplied savePath for downloads.
 * Creates the directory (mode 0o700) if it does not exist yet, then
 * enforces that it resolves inside the download jail. Returns the
 * realpath-canonicalized savePath for the caller to use.
 */
export function resolveDownloadSavePath(savePath: string): string {
  if (!path.isAbsolute(savePath)) {
    throw new Error(
      `savePath must be absolute: "${savePath}". ` +
        `Place the download under ${getDownloadDirectory()} and use the absolute path, ` +
        `or set ${ENV_DOWNLOAD_DIR} to change the allowed root.`,
    );
  }
  // Validate containment BEFORE creating the directory, otherwise a
  // path like /etc/rogue would be materialised on disk at 0o700 and
  // only then rejected — a side-effect on invalid input. Walk up to
  // the first existing ancestor, realpath it (that blocks symlink
  // escape on an existing parent), compose the still-missing tail,
  // then check.
  const jail = getDownloadDirectory();
  const resolvedTarget = path.resolve(savePath);
  let probe = resolvedTarget;
  while (!fs.existsSync(probe) && path.dirname(probe) !== probe) {
    probe = path.dirname(probe);
  }
  const probeReal = fs.realpathSync(probe);
  // Diff computed against the *non-realpathed* probe so the
  // still-missing leaf is preserved verbatim. On macOS /var/folders/…
  // is a symlink to /private/var/folders/…; computing relative from
  // probeReal would produce `../../../var/folders/…` and falsely
  // escape the jail.
  const relative = path.relative(probe, resolvedTarget);
  const effectivePath = relative === "" ? probeReal : path.resolve(probeReal, relative);
  assertInsideJail(effectivePath, jail, {
    envVar: ENV_DOWNLOAD_DIR,
    kind: "savePath",
    original: savePath,
  });
  // `recursive: true` is idempotent on existing dirs.
  fs.mkdirSync(resolvedTarget, { recursive: true, mode: 0o700 });
  // Re-realpath after mkdir. If a missing component was swapped to a
  // symlink between the pre-check and the mkdir, the materialised leaf
  // lives outside the jail — catch that here.
  const finalPath = fs.realpathSync(resolvedTarget);
  assertInsideJail(finalPath, jail, {
    envVar: ENV_DOWNLOAD_DIR,
    kind: "savePath",
    original: savePath,
  });
  return finalPath;
}

/**
 * Validate that a user-supplied attachment path is inside the attachment
 * jail after realpath canonicalization. Returns the realpath-resolved
 * path so the caller can pass the canonical target (not the original
 * possibly-symlink string) to nodemailer — eliminating a TOCTOU where
 * the symlink could be repointed at a secret file between validation
 * and the actual read at send time.
 */
function assertAttachmentPathAllowed(filePath: string): string {
  if (!path.isAbsolute(filePath)) {
    throw new Error(
      `Attachment path must be absolute: "${filePath}". ` +
        `Place files inside ${getAttachmentDirectory()} (or set ${ENV_ATTACHMENT_DIR}) and use the absolute path.`,
    );
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`File does not exist: ${filePath}`);
  }
  const resolved = fs.realpathSync(filePath);
  assertInsideJail(resolved, getAttachmentDirectory(), {
    envVar: ENV_ATTACHMENT_DIR,
    kind: "attachment",
    original: filePath,
  });
  return resolved;
}

/**
 * Helper function to encode email headers containing non-ASCII characters
 * according to RFC 2047 MIME specification
 */
function encodeEmailHeader(text: string): string {
  // Only encode if the text contains non-ASCII characters.
  // The range [^\x00-\x7F] is the canonical test for non-ASCII and is
  // the intended use of \x00 here — not a control-char regex smell.
  // eslint-disable-next-line no-control-regex -- intentional: detect non-ASCII range
  if (/[^\u0000-\u007F]/.test(text)) {
    // Use MIME Words encoding (RFC 2047)
    return "=?UTF-8?B?" + Buffer.from(text).toString("base64") + "?=";
  }
  return text;
}

/**
 * Validate that `email` is a parseable RFC 5322 single address.
 *
 * Delegates to `email-addresses.parseOneAddress`, which is the same
 * source-of-truth used by `email-export.ts` and `reply-all-helpers.ts`
 * — keeping a single validator avoids drift where one layer accepted a
 * shape the next rejected (and where the rejected shape would have
 * thrown later, after the recipient-pairing gate or the attachment
 * jail).
 *
 * `parseOneAddress` returns nodes whose `.type` may be `"mailbox"` (a
 * single recipient like `"foo@bar.com"`), `"group"` (an RFC 5322
 * group: `"team: a@b, c@d;"`), or `"address"`. A group parses fine
 * but is NOT a single mailbox — accepting it here would let a caller
 * pass `"team: a@b.com, c@d.com;"` past every recipient-level guard
 * (pairing gate, audit log, scope check) since the downstream code
 * assumes a single deliverable address. Restrict to `type === "mailbox"`.
 * (Caught by CodeRabbit on PR #81.)
 */
export const validateEmail = (email: string): boolean => {
  if (typeof email !== "string" || email.length === 0) return false;
  const parsed = emailAddresses.parseOneAddress(email);
  return parsed !== null && parsed.type === "mailbox";
};

/**
 * Sanitize a value destined for an email header to prevent CRLF injection.
 * Strips ASCII control characters (\r, \n, \0) plus the Unicode line and
 * paragraph separators (U+2028, U+2029) that some downstream parsers
 * treat as line breaks. Belt-and-suspenders: Gmail itself accepts the
 * Unicode separators in headers, but mail clients and forwarding hops
 * may not.
 *
 * Exported so test/fuzz.test.ts can fuzz the real implementation instead
 * of a drift-prone mirror.
 */
export function sanitizeHeaderValue(value: string): string {
  return value.replaceAll(/[\r\n\0\u2028\u2029]/g, "");
}

/**
 * Normalise an email-supplied attachment filename into something safe
 * to write to disk.
 *
 * `part.filename` in a Gmail MIME tree is attacker-controlled (the
 * sending MTA decides the string, no validation upstream). `path.basename`
 * on its own only strips `/`-delimited prefixes; it leaves `\` (Windows
 * separator), NUL bytes, and reserved Windows characters (`: * ? " < > |`)
 * as-is, all of which are hostile once the filename is passed to
 * `path.resolve` or the filesystem.
 *
 * Policy (matches the `ATTACHMENT_HOSTILE_CHARS` regex below):
 * - Replace each hostile character (POSIX separator `/`, Windows
 *   separator `\`, NUL / C0 / DEL / C1 control chars, Windows reserved
 *   `: * ? " < > |`) with `_`. The substitution is 1:1 — repeated
 *   hostile chars are NOT collapsed, so `//` becomes `__` (two
 *   underscores), not a single `_`.
 * - Strip only leading dots (`^\.+`). Dots in the middle of the name
 *   are preserved, so `foo.bar.pdf` stays as-is.
 * - Fallback to `"attachment"` when the normalised result is either
 *   empty OR consists entirely of `_` characters — the latter covers
 *   inputs that were nothing but hostile chars (e.g. `////` → `____`).
 *
 * Worked example: `..\..\etc\passwd` → replace-hostile →
 * `.._.._etc_passwd` → strip-leading-dots → `_.._etc_passwd`. Repeated
 * separators are NOT collapsed; the only removal is the leading `..`.
 *
 * This helper shapes the leaf filename only — it is NOT the
 * anti-path-traversal gate. The gate is downstream in `src/index.ts`:
 * `path.resolve(savePath, filename)` followed by a
 * `startsWith(savePath + path.sep)` containment check, plus the
 * `safeWriteFile` open-with-O_NOFOLLOW/O_EXCL pattern.
 *
 * Display-spoofing and length hardening (the sender also controls
 * how the name LOOKS in Finder / Explorer):
 * - NFC-normalise (after the step below), consistent with
 *   `filenameKey`, so `é` written as `e` + combining acute and as the
 *   precomposed code point give the same on-disk name.
 * - Strip every invisible format character (`\p{Cf}`): bidi controls
 *   such as U+202E (which renders `invoice_<U+202E>fdp.app` as
 *   `invoice_ppa.pdf`), zero-width spaces/joiners, soft hyphen, BOM,
 *   and the U+E0000–E007F tag block.
 * - Strip trailing dots and spaces, which Windows drops silently and
 *   which hide the real extension (`report.pdf. `).
 * - Cap the name at `ATTACHMENT_FILENAME_MAX_BYTES` UTF-8 bytes,
 *   cutting the stem on a code-point boundary and keeping the
 *   extension, so the write never fails with ENAMETOOLONG (255 bytes on
 *   APFS / ext4) even after a collision suffix such as ` (12)`.
 *
 * Idempotent. Other Unicode characters (accents, emojis, CJK) pass
 * through untouched — intentional so a user downloading `résumé.pdf`
 * sees `résumé.pdf` on disk, not `r_sum_.pdf`.
 */
const ATTACHMENT_HOSTILE_CHARS = new RegExp(
  "[" + String.raw`\u0000-\u001F` + String.raw`\u007F-\u009F` + String.raw`/\\:*?"<>|` + "]",
  "g",
);

const ATTACHMENT_FORMAT_CHARS = /\p{Cf}/gu;

/**
 * Byte budget for a sanitised attachment name: 255 (the APFS / ext4 /
 * NTFS leaf limit) minus headroom for the ` (N)` suffix that
 * `safeWriteFile` / `claimUniqueFilename` append on a collision.
 */
export const ATTACHMENT_FILENAME_MAX_BYTES = 240;

// An "extension" longer than this is treated as part of the stem, so a
// hostile `a.<300 bytes>` name cannot keep an oversized tail.
const ATTACHMENT_EXTENSION_MAX_BYTES = 32;

// Linear scan from the end: an anchored `/[. ]+$/` regex is quadratic on
// a long run of dots/spaces followed by another character, and the input
// here is the raw, sender-controlled name.
function trimTrailingDotsAndSpaces(name: string): string {
  let end = name.length;
  while (end > 0 && (name[end - 1] === "." || name[end - 1] === " ")) end--;
  return name.slice(0, end);
}

function truncateFilenameToBytes(name: string, maxBytes: number): string {
  if (Buffer.byteLength(name, "utf8") <= maxBytes) return name;
  let extension = path.extname(name);
  if (Buffer.byteLength(extension, "utf8") > ATTACHMENT_EXTENSION_MAX_BYTES) extension = "";
  const stemBudget = maxBytes - Buffer.byteLength(extension, "utf8");
  let stem = "";
  let used = 0;
  // Iterate by code point so a surrogate pair (emoji) is never split.
  for (const char of name.slice(0, name.length - extension.length)) {
    const size = Buffer.byteLength(char, "utf8");
    if (used + size > stemBudget) break;
    stem += char;
    used += size;
  }
  return stem + extension;
}

export function sanitizeAttachmentFilename(filename: string): string {
  const cleaned = trimTrailingDotsAndSpaces(
    truncateFilenameToBytes(
      trimTrailingDotsAndSpaces(
        filename
          // Strip format characters BEFORE normalising: a zero-width
          // character between a base letter and its combining mark would
          // otherwise block composition until a second pass (idempotence).
          .replaceAll(ATTACHMENT_FORMAT_CHARS, "")
          .normalize("NFC")
          .replaceAll(ATTACHMENT_HOSTILE_CHARS, "_")
          .replace(/^\.+/, ""),
      ),
      ATTACHMENT_FILENAME_MAX_BYTES,
    ),
  );
  if (cleaned === "" || /^_+$/.test(cleaned)) return "attachment";
  return cleaned;
}

/**
 * Turn an attachment filename (attacker-controlled MIME `filename`, or
 * a caller-supplied override) into a safe leaf name for the download
 * jail: `sanitizeAttachmentFilename` first so backslash-separated
 * segments survive for `path.basename` to strip, then `basename` as
 * belt-and-braces. Falls back to `fallback` (run through the same
 * pipeline) when `filename` is empty or missing.
 *
 * Shared by `download_attachment` and `download_all_attachments` so
 * both tools apply exactly the same naming policy.
 */
export function toSafeAttachmentFilename(
  filename: string | null | undefined,
  fallback: string,
): string {
  const safe = path.basename(sanitizeAttachmentFilename(filename || fallback));
  /* v8 ignore start -- defence-in-depth fallback that's unreachable
     through the public surface today: sanitizeAttachmentFilename
     collapses empty/NUL/control inputs to the literal "attachment",
     so path.basename never returns "" or "." here. Kept as a guard
     against a future sanitize change that returns "" or "." instead
     of "attachment". */
  if (safe === "" || safe === ".") {
    return path.basename(sanitizeAttachmentFilename(fallback));
  }
  /* v8 ignore stop */
  return safe;
}

function filenameKey(name: string): string {
  return name.normalize("NFC").toLowerCase();
}

/**
 * Reserve a filename inside a set of names already handed out, suffixing
 * ` (2)`, ` (3)`, … before the extension on a clash (`report.pdf`,
 * `report (2).pdf`, …). The comparison is case-insensitive and
 * Unicode-NFC-normalised so the names stay distinct on case-insensitive
 * filesystems (macOS APFS default, Windows) and when a ZIP built from
 * them is extracted there. `taken` is mutated.
 */
export function claimUniqueFilename(filename: string, taken: Set<string>): string {
  let candidate = filename;
  const extension = path.extname(filename);
  const stem = filename.slice(0, filename.length - extension.length);
  for (let counter = 2; taken.has(filenameKey(candidate)); counter++) {
    candidate = `${stem} (${counter})${extension}`;
  }
  taken.add(filenameKey(candidate));
  return candidate;
}

// "View this email in your browser" / "Please enable HTML" / similar
// one-liners that many senders stuff into the text/plain part when the
// real message is in text/html. Matching is conservative — we only flag
// a body *shorter than 500 chars* and containing one of these markers.
const PLACEHOLDER_PATTERNS = [
  /view\s+(?:this|the)\s+(?:email|message|newsletter)\s+in\s+(?:your|a|the)\s+browser/i,
  /having\s+trouble\s+(?:viewing|reading)\s+(?:this\s+)?(?:email|message)/i,
  /can(?:no|['’])t\s+see\s+(?:this\s+)?(?:email|message)/i,
  /please\s+enable\s+html/i,
  /click\s+here\s+to\s+view/i,
  /trouble\s+viewing\s+this\s+email/i,
];

function looksLikePlaceholder(text: string): boolean {
  // Use trimmed length so 501 chars of padding whitespace around a
  // `view in browser` stub still trips the check. The 500-char cap is
  // about the substantive body, not the outer whitespace (Qodo #41).
  if (text.trim().length > 500) return false;
  return PLACEHOLDER_PATTERNS.some((re) => re.test(text));
}

/**
 * Choose which body to present to the caller / LLM when Gmail returns
 * both a text/plain and a text/html alternative.
 *
 * Default preference is plain text — smaller token footprint, cleaner
 * for an LLM to parse. But many senders ship a placeholder stub in the
 * plain part ("view this email in your browser…") and put the actual
 * content in HTML; picking text blindly in that case strips the message
 * down to a single link. Two fall-through rules catch that:
 *
 *   - If the text body matches one of the known placeholder patterns
 *     (short + contains a browser-redirect phrase), fall back to html.
 *   - If the text body is very short (< 150 chars trimmed) AND the html
 *     body is at least 3× longer, assume text is a stub and fall back
 *     to html.
 *
 * Returns `{ body, source }` so the caller can annotate the output
 * with a "[Note: email was HTML-formatted…]" header when we didn't
 * pick text. Upstream reports this as GongRzhe/Gmail-MCP-Server#87.
 */
export function pickBody(
  text: string,
  html: string,
): { body: string; source: "text" | "html" | "empty" } {
  if (!text && !html) return { body: "", source: "empty" };
  if (!text) return { body: html, source: "html" };
  if (!html) return { body: text, source: "text" };

  const trimmedTextLength = text.trim().length;
  if (looksLikePlaceholder(text)) {
    return { body: html, source: "html" };
  }
  // Tightened from 3× to 5× so a normal short reply with a branded HTML
  // signature (plain 20 chars + HTML 200 chars) isn't misrouted to HTML.
  // The genuine stubs this catches are viewer-redirects that embed a
  // tiny text blurb while the whole marketing body lives in HTML — those
  // consistently exceed a 5× ratio (Qodo #41).
  if (trimmedTextLength < 150 && html.length > trimmedTextLength * 5) {
    return { body: html, source: "html" };
  }
  return { body: text, source: "text" };
}

/**
 * Prefix string prepended to a body when pickBody fell back to the HTML
 * part. Shared across read_email, get_thread, and get_inbox_with_threads
 * so the three surfaces annotate HTML-fallback bodies identically — an
 * LLM reading any of them sees the same marker and can calibrate its
 * parsing accordingly.
 */
export const HTML_FALLBACK_NOTE =
  "[Note: This email is HTML-formatted. Rendering the HTML body because the plain-text part was empty or a placeholder stub.]\n\n";

/**
 * Pick a body and annotate it if HTML was chosen. Convenience wrapper
 * over `pickBody` for the handlers that return the body inlined (rather
 * than split into body + contentTypeNote, like read_email does).
 */
export function pickBodyAnnotated(
  text: string,
  html: string,
): { body: string; source: "text" | "html" | "empty" } {
  const picked = pickBody(text, html);
  return {
    body: picked.source === "html" ? HTML_FALLBACK_NOTE + picked.body : picked.body,
    source: picked.source,
  };
}

/**
 * Shape of every validated tool-input that reaches the MIME builders.
 * Matches the subset of fields from SendEmailSchema / ReplyAllSchema /
 * DraftEmailSchema that createEmailMessage + createEmailWithNodemailer
 * both touch.
 */
export interface ValidatedEmailArgs {
  subject: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  from?: string;
  body: string;
  htmlBody?: string;
  mimeType?: string;
  attachments?: string[];
  inReplyTo?: string;
  references?: string;
  threadId?: string;
}

/**
 * RFC 2045 §2.7: `7bit` promises ASCII-only lines of at most 998 octets.
 * A body that does not keep that promise (any accent, emoji, CJK, or a
 * very long line) is sent as base64 wrapped at 76 characters instead,
 * the encoding nodemailer already uses for the attachment path. Pure
 * ASCII bodies stay readable `7bit`. Line breaks are canonicalised to
 * CRLF first in both cases.
 */
const MAX_7BIT_LINE_OCTETS = 998;
const BASE64_LINE_CHARS = 76;

export function encodeBodyPart(content: string): { encoding: "7bit" | "base64"; text: string } {
  // RFC 2045 §6.8 / RFC 5322 §2.3: text line breaks are CRLF in canonical
  // form, before any transfer encoding. Bare LF and lone CR become CRLF.
  const canonical = content.replaceAll(/\r\n|\r|\n/g, "\r\n");
  // UTF-8 byte length equals the UTF-16 length only when every code unit
  // is ASCII (any other code point needs 2-4 bytes for 1-2 code units).
  const isAscii = Buffer.byteLength(canonical, "utf8") === canonical.length;
  if (isAscii && canonical.split("\r\n").every((line) => line.length <= MAX_7BIT_LINE_OCTETS)) {
    return { encoding: "7bit", text: canonical };
  }
  const encoded = Buffer.from(canonical, "utf8").toString("base64");
  const lines: string[] = [];
  for (let at = 0; at < encoded.length; at += BASE64_LINE_CHARS) {
    lines.push(encoded.slice(at, at + BASE64_LINE_CHARS));
  }
  return { encoding: "base64", text: lines.join("\r\n") };
}

function bodyPartLines(contentType: string, content: string): string[] {
  const { encoding, text } = encodeBodyPart(content);
  return [
    `Content-Type: ${contentType}; charset=UTF-8`,
    `Content-Transfer-Encoding: ${encoding}`,
    "",
    text,
  ];
}

// Preserve an explicit text/plain choice; otherwise a supplied HTML version
// selects both body alternatives, including when mimeType was omitted.
function resolveBodyMimeType(args: ValidatedEmailArgs): string {
  if (args.mimeType === "text/plain") return "text/plain";
  if (args.htmlBody) return "multipart/alternative";
  return args.mimeType ?? "text/plain";
}

export function createEmailMessage(validatedArgs: ValidatedEmailArgs): string {
  const encodedSubject = encodeEmailHeader(sanitizeHeaderValue(validatedArgs.subject));
  const mimeType = resolveBodyMimeType(validatedArgs);

  // Generate a cryptographically random boundary string for multipart
  // messages. Math.random() is predictable enough that a crafted body
  // could in theory collide with the boundary and inject headers.
  const boundary = `----=_NextPart_${randomBytes(16).toString("hex")}`;

  // Validate email addresses
  for (const email of validatedArgs.to) {
    if (!validateEmail(email)) {
      throw new Error(`Recipient email address is invalid: ${email}`);
    }
  }

  // Sanitize all user-supplied header values to prevent CRLF injection
  const from = sanitizeHeaderValue(validatedArgs.from || "me");
  const to = validatedArgs.to.map((v: string) => sanitizeHeaderValue(v)).join(", ");
  const cc = validatedArgs.cc
    ? validatedArgs.cc.map((v: string) => sanitizeHeaderValue(v)).join(", ")
    : "";
  const bcc = validatedArgs.bcc
    ? validatedArgs.bcc.map((v: string) => sanitizeHeaderValue(v)).join(", ")
    : "";
  const inReplyTo = validatedArgs.inReplyTo ? sanitizeHeaderValue(validatedArgs.inReplyTo) : "";
  const references = validatedArgs.references
    ? sanitizeHeaderValue(validatedArgs.references)
    : validatedArgs.inReplyTo
      ? sanitizeHeaderValue(validatedArgs.inReplyTo)
      : "";

  // Common email headers
  const emailParts = [
    `From: ${from}`,
    `To: ${to}`,
    cc ? `Cc: ${cc}` : "",
    bcc ? `Bcc: ${bcc}` : "",
    `Subject: ${encodedSubject}`,
    inReplyTo ? `In-Reply-To: ${inReplyTo}` : "",
    references ? `References: ${references}` : "",
    "MIME-Version: 1.0",
  ].filter(Boolean);

  // Construct the email based on the content type
  if (mimeType === "multipart/alternative") {
    // Multipart email with both plain text and HTML
    emailParts.push(
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      ...bodyPartLines("text/plain", validatedArgs.body),
      "",
      `--${boundary}`,
      ...bodyPartLines("text/html", validatedArgs.htmlBody || validatedArgs.body),
      "",
      `--${boundary}--`,
    );
  } else if (mimeType === "text/html") {
    // HTML-only email
    emailParts.push(...bodyPartLines("text/html", validatedArgs.htmlBody || validatedArgs.body));
  } else {
    // Plain text email (default)
    emailParts.push(...bodyPartLines("text/plain", validatedArgs.body));
  }

  return emailParts.join("\r\n");
}

export async function createEmailWithNodemailer(
  validatedArgs: ValidatedEmailArgs,
): Promise<string> {
  // Validate email addresses
  for (const email of validatedArgs.to) {
    if (!validateEmail(email)) {
      throw new Error(`Recipient email address is invalid: ${email}`);
    }
  }

  // Create a nodemailer transporter (we won't actually send, just generate the message)
  const transporter = createTransport({
    streamTransport: true,
    newline: "unix",
    buffer: true,
  });

  // Validate each attachment against the jail and push the
  // realpath-resolved target to nodemailer (not the possibly-symlink
  // original). Closes a TOCTOU where the link could be repointed at a
  // secret file between validation and the actual read at send time.
  const attachments: Array<{ filename: string; path: string }> = [];
  for (const filePath of validatedArgs.attachments ?? []) {
    const resolvedPath = assertAttachmentPathAllowed(filePath);
    attachments.push({
      filename: path.basename(filePath),
      path: resolvedPath,
    });
  }

  // Belt-and-suspenders: nodemailer itself strips CRLF from header values
  // since CVE-2019-19947, but we don't want to externalise that guarantee.
  // Sanitize every user-supplied header value here so the invariant is
  // enforced in-tree and covered by the same test matrix as the
  // attachment-less path (createEmailMessage).
  const mimeType = resolveBodyMimeType(validatedArgs);
  const mailOptions = {
    from: sanitizeHeaderValue(validatedArgs.from || "me"),
    to: validatedArgs.to.map((v: string) => sanitizeHeaderValue(v)).join(", "),
    cc: validatedArgs.cc?.map((v: string) => sanitizeHeaderValue(v)).join(", "),
    bcc: validatedArgs.bcc?.map((v: string) => sanitizeHeaderValue(v)).join(", "),
    subject: sanitizeHeaderValue(validatedArgs.subject),
    text: validatedArgs.body,
    html: mimeType === "text/plain" ? undefined : validatedArgs.htmlBody || validatedArgs.body,
    attachments: attachments,
    inReplyTo: validatedArgs.inReplyTo ? sanitizeHeaderValue(validatedArgs.inReplyTo) : undefined,
    references: (() => {
      const reference = validatedArgs.references || validatedArgs.inReplyTo;
      return reference ? sanitizeHeaderValue(reference) : undefined;
    })(),
  };

  // Generate the raw message. `info.message` is typed as `any` in
  // @types/nodemailer but in practice is a MessageStream whose toString
  // is meaningful; explicitly widen to an object with the method we use.
  const info = (await transporter.sendMail(mailOptions)) as unknown as {
    message: { toString: () => string };
  };
  return info.message.toString();
}
