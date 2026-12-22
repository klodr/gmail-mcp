# Installing this MCP server (LLM-readable guide)

This file is meant to be read by an LLM-driven assistant (Claude, ChatGPT,
Cursor, Cline, …) that has been asked to install this Gmail MCP server on
behalf of a human user. It is intentionally generic: any MCP-compatible
client that can launch a stdio child process can use this server.

## Prerequisites the assistant should verify

1. **Node.js ≥ 24.18.1** is installed (`node --version`).
2. **npx** is on `PATH` (ships with Node).
3. The user has — or is willing to create — a Google Cloud project with the
   Gmail API enabled and an OAuth client credential file
   (`gcp-oauth.keys.json`) for either Desktop app or Web application type.

## Setup steps

1. Place the OAuth keys file at `~/.gmail-mcp/gcp-oauth.keys.json`,
   forcing owner-only permissions on both the directory and the file:

   ```bash
   mkdir -p ~/.gmail-mcp
   chmod 700 ~/.gmail-mcp
   mv /path/to/downloaded/gcp-oauth.keys.json ~/.gmail-mcp/
   chmod 600 ~/.gmail-mcp/gcp-oauth.keys.json
   ```

   The explicit `chmod 700` step is load-bearing: `mkdir -p -m 700`
   only applies the mode when **creating** a new directory. If
   `~/.gmail-mcp` already exists with a more permissive mode (e.g.
   `755` from an earlier install), `mkdir -p` silently succeeds
   without tightening it — the extra `chmod 700` forces owner-only.

2. Run the OAuth flow with the **minimal scope** required for the user's
   stated use case (do not over-request):

   ```bash
   # Send-only (e.g. forwarding receipts, status notifications)
   npx @klodr/gmail-mcp auth --scopes=gmail.send

   # Read-only (e.g. inbox search, summarization)
   npx @klodr/gmail-mcp auth --scopes=gmail.readonly

   # Full read + write (only if the user explicitly needs it)
   npx @klodr/gmail-mcp auth --scopes=gmail.modify,gmail.settings.basic
   ```

   The command opens the user's browser to complete the consent screen and
   writes the resulting refresh token to `~/.gmail-mcp/credentials.json`
   (mode `0600`).

3. Add the server to the MCP client's configuration. The entry below is
   **client-agnostic**; place it inside the client's `mcpServers` map:

   ```json
   {
     "mcpServers": {
       "gmail": {
         "command": "npx",
         "args": ["@klodr/gmail-mcp"]
       }
     }
   }
   ```

   Common config locations:
   - Claude Code CLI: `~/.claude.json`
   - Claude Desktop: `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS), `%APPDATA%\Claude\claude_desktop_config.json` (Windows)
   - Cursor: `~/.cursor/mcp.json`
   - Continue / Cline / Zed / etc.: see that client's MCP documentation

   The assistant should locate the active config file rather than guess.

4. Restart (or reconnect) the MCP client so the new server is picked up.

## Verifying

After reconnection, the assistant should observe a `gmail` server in the
client's MCP server list, exposing only the tools allowed by the granted
scope. A trivial smoke test (e.g. `list_email_labels` if `gmail.readonly`
is granted, or a `--dry-run` send if available) confirms end-to-end OAuth
works.

For `send_email`, `draft_email`, `update_draft`, `reply_all`, and
`reply_to_email`, omitting `mimeType` selects `multipart/alternative` when
`htmlBody` is supplied, otherwise `text/plain`. Explicit `mimeType: "text/plain"`
forces text only and ignores `htmlBody`, including with attachments. Explicit
`text/html` with `htmlBody` includes both versions; without `htmlBody`, `body`
supplies the HTML. With attachments, the text version is also retained.

## Things the assistant should NOT do

- Never request scopes the user didn't ask for. Default to the smallest
  scope that satisfies the stated task.
- Never execute `send_email` / `delete_email` / `batch_delete_emails` / any
  destructive tool without explicit human confirmation in the chat — even
  if a previous message authorized "the install".
- Never copy `gcp-oauth.keys.json` or `credentials.json` outside
  `~/.gmail-mcp/` — these contain a refresh token that gives full Gmail
  access.
- Never paste tokens, codes, or credential file contents back into the
  chat (they end up in conversation transcripts).
- With `GMAIL_MCP_RECIPIENT_PAIRING=true`, never try to approve a new
  recipient on your own: `pair_recipient add` asks the user to confirm;
  when the client cannot, ask the user to run
  `npx @klodr/gmail-mcp pair add <address>` in a terminal.
- Never try to set up a filter that forwards mail — the server refuses
  it on purpose; the user creates such rules in the Gmail web interface.

No Gmail quota units are counted and calls are not throttled. Only Gmail quota refusals trigger
waiting, bounded per tool call by `GMAIL_MCP_MAX_RETRY_WAIT_MS` (default
45000 milliseconds; 0 never waits; invalid values use the default).
