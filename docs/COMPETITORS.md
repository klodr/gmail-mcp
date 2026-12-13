# Competitors & ecosystem snapshot

Snapshot taken on **2026-04-27**. Refreshed on **2026-12-13**: the official offerings, the direct lineage, the stars, forks and last-push dates of the named repositories, and the fork count. Rows and lists that are not mentioned in this paragraph still reflect 2026-04-27.

## Why this page exists

Before adding a tool, we look at what the community has already built. This page is the record of that exercise: who else ships a Gmail MCP server, what they do well, what we borrow, and what we chose not to borrow.

We maintain it honestly. If a repo here has evolved or we got something wrong, open an issue or a PR.

## Official offerings

Both postdate the April snapshot of this page and are the first thing to consider for supervised, everyday use. Checked on 2026-12-13.

- **Google official Gmail MCP server** — remote, hosted by Google, endpoint `https://gmailmcp.googleapis.com/mcp/v1` (answers `405` to a plain `GET`, as a streamable-HTTP MCP endpoint does). Two tool sets per [Google's reference](https://developers.google.com/workspace/gmail/api/reference/mcp) (last updated 2026-11-26): `/mcp/v1` with 30 tools and `/mcp/v1self` with 25 (no `send_message`, `reply` or `forward`, no sensitive-label tools). Covers drafts, send, reply, forward, search, threads, labels, filters (create, list), spam and untrash. OAuth 2.0 with your own Google Cloud project and a client flagged "Use this client for an AI-powered agent" ([setup guide](https://developers.google.com/workspace/gmail/api/guides/configure-mcp-server)). Google notes that some Workspace MCP tools are still rolling out. No permanent delete, batch operation, delete of a draft, label or filter, or download to disk appears in the tool list; no server-side recipient allowlist, write cap or path jail is documented. Google documents audit logging only as a Workspace administrator control for agents connected to its MCP servers, and approval prompts as server-side form elicitation where the client supports it. Proprietary hosted service; no self-hosting.
- **Claude Gmail connector** — built into the Claude apps ([Help Center](https://support.claude.com/en/articles/10166901)): search and read, draft, send, reply, forward, labels and threads, list drafts, open attachments (about 12 MB each). By default, outside Auto mode, Claude asks for approval before each send; on Team and Enterprise plans, owners can let members allow these actions without asking each time. No published tool list or source.

Where `klodr/gmail-mcp` stands relative to them: a local, MIT-licensed complement for autonomous agents (see the [README](../README.md#-why-this-mcp)). For simple supervised use, the official offerings are the simpler choice. The official tool list is worth re-reading every quarter.

## Method

- GitHub search for `gmail mcp` across public repositories
- [Glama.ai MCP connector directory](https://glama.ai/mcp/connectors?query=gmail)
- All forks of [GongRzhe/Gmail-MCP-Server](https://github.com/GongRzhe/Gmail-MCP-Server) (the original, and still the most-starred Gmail MCP server at 1,171★ on 2026-12-13)
- For each repo: language, stars, forks, last push, license, tool count, tests, CI, release discipline, unique features

Scope: 29 standalone Gmail-MCP repositories (April 2026) + the forks of the GongRzhe upstream (349 in April 2026, 424 on 2026-12-13).

## Fork lineage of klodr/gmail-mcp

The comparison table in the [README](../README.md#-why-this-mcp) already covers the direct lineage:

- [GongRzhe/Gmail-MCP-Server](https://github.com/GongRzhe/Gmail-MCP-Server) — 1,171★, original server, **ARCHIVED** (archived 2026-03-03; last push August 2025; 32 PRs still open). Still on npm as `@gongrzhe/server-gmail-autoauth-mcp` 1.1.11 (published 2025-08-06).
- [ArtyMcLabin/Gmail-MCP-Server](https://github.com/ArtyMcLabin/Gmail-MCP-Server) — 258★, active TypeScript port, merged long-pending community fixes. Published on npm as `@artymclabin/gmail-mcp` (1.2.4, 2026-11-01; last push 2026-12-11).
- **[klodr/gmail-mcp](https://github.com/klodr/gmail-mcp)** — 20★, this repo. Adds the supply-chain / path-jail / review-policy layer.

The rest of this page covers the wider landscape.

## Standalone repositories

Sorted by stars; stars, forks and last push refreshed on `2026-12-13` for the repositories in the tables below that still exist, other columns as of `2026-04-27`.

### Serious contenders

| Repo | Stars | Forks | Last push | Language | License | What they do well |
|---|---:|---:|---|---|---|---|
| [shinzo-labs/gmail-mcp](https://github.com/shinzo-labs/gmail-mcp) | 65 | 51 | 2025-11-25 | JavaScript | MIT | The widest Gmail API coverage in the landscape — vacation responder, delegates, S/MIME, IMAP/POP, forwarding, language, `users.watch` push notifications, full settings CRUD. ~50 tools. Changesets-based version flow. |
| [Quantum-369/Gmail-mcp-server](https://github.com/Quantum-369/Gmail-mcp-server) | 19 | 7 | 2025-07-08 | Python | Apache-2.0 | Multi-account keystore: one Gmail MCP instance handling several mailboxes with per-request `account_id` selector. |
| [Sallytion/Gmail-MCP](https://github.com/Sallytion/Gmail-MCP) | 14 | 9 | 2025-09-17 | TypeScript | — | Separate upstream root (not a fork of GongRzhe). Source of [GodotH/Easy-Gmail-MCP](https://github.com/GodotH/Easy-Gmail-MCP). IMAP/SMTP app-password auth rather than OAuth — simpler install, narrower security model. |
| [muammar-yacoob/GMail-Manager-MCP](https://github.com/muammar-yacoob/GMail-Manager-MCP) | 10 | 5 | 2026-12-01 | TypeScript | MIT | Release discipline (33 releases on npm), inbox analytics tools, AI-drafted reply suggestions, dedicated batch-label wrappers. |

### Notable POCs and experiments

| Repo | Stars | Language | Notable idea |
|---|---:|---|---|
| [vinayak-mehta/gmail-mcp](https://github.com/vinayak-mehta/gmail-mcp) | 6 | Python | Clean minimal read-only POC (3 tools). |
| [bastienchabal/gmail-mcp](https://github.com/bastienchabal/gmail-mcp) | 0 (6 forks) | Python | Ambitious feature surface: thread-aware `draft_reply` with full sender history, named-entity recognition on message bodies, calendar integration. Infra is thin. |
| `ustikya/mcp-gmail` (no longer available at this URL on 2026-12-13) | 2 | TypeScript | First-class `reply_to_email` and `forward_email` tools (instead of reconstructing threading from `send_email`). |
| `cablate/mcp-google-gmail` (no longer available at this URL on 2026-12-13) | 1 | TypeScript | Published on npm; minimal tool surface. |
| [murphy360/mcp_gmail](https://github.com/murphy360/mcp_gmail) | 0 | Python | Server-side aggregation: `daily_summary`, `category_summary`, `inbox_stats` tools built for agent briefings. Home Assistant integration. |
| `meyannis/mcpgmail` (no longer available at this URL on 2026-12-13) | 0 | Python | Server-side filter enforcement via `filters.yaml` — tools are capped at the config level rather than by OAuth scope, a privacy-first angle. |
| [dhagash2310/gmail-mcp](https://github.com/dhagash2310/gmail-mcp) | 0 | Python | 23 tools including a `summarize_recent_emails` digest tool. SSE transport option alongside stdio. |
| [Mr-Godot/Easy-Gmail-MCP](https://github.com/Mr-Godot/Easy-Gmail-MCP) (formerly `GodotH/`) | 1 | TypeScript | Fork of Sallytion with tightened docs and Docker packaging. |

### The long tail

15 repositories with 0 or 1 stars, typically single-commit prototypes, framework demos, or class assignments. None compete on infrastructure; a few are interesting snapshots of what a given platform thought a "Gmail MCP" should look like.

<details>
<summary>Long-tail list (click to expand)</summary>

| Repo | Stars | Last push | Language | Note |
|---|---:|---|---|---|
| [HitmanLy007/gmail-mcp](https://github.com/HitmanLy007/gmail-mcp) | 1 | 2025-05-16 | JavaScript | Stale fork of shinzo-labs, no divergence visible. |
| [windsornguyen/gmail-mcp](https://github.com/windsornguyen/gmail-mcp) | 1 | 2026-01-28 | Python | Dedalus framework demo. |
| [CaptainCrouton89/maps-mcp](https://github.com/CaptainCrouton89/maps-mcp) | 1 | 2025-08-20 | TypeScript | Boilerplate covering several Google services; Gmail is one module of five. |
| [annyzhou/gmail-mcp](https://github.com/annyzhou/gmail-mcp) | 1 | 2026-01-21 | Python | Dedalus framework demo. |
| [faithk7/gmail-mcp](https://github.com/faithk7/gmail-mcp) | 0 (1 fork) | 2025-09-14 | JavaScript | Quiet fork of shinzo-labs, no published release. |
| [0x8687/mcp-gmail-v1](https://github.com/0x8687/mcp-gmail-v1) | 0 (1 fork) | 2025-07-17 | TypeScript | Wraps Composio SaaS rather than calling the Gmail API directly. |
| [XiangWanggithub/Gmail-mcp](https://github.com/XiangWanggithub/Gmail-mcp) | 0 | 2026-02-18 | Python | — |
| [victormasson21/foundation-project-mcp](https://github.com/victormasson21/foundation-project-mcp) | 0 | 2025-12-07 | TypeScript | Personal agent with Notion style guide. |
| [SolonaBot/gmail-mcp](https://github.com/SolonaBot/gmail-mcp) | 0 | 2026-02-09 | TypeScript | Single-commit start, drafts/reply marked "coming soon". |
| [RichardFelix999/Google-Service-MCP](https://github.com/RichardFelix999/Google-Service-MCP) | 0 | 2025-10-02 | TypeScript | Unattributed copy of `CaptainCrouton89/maps-mcp`. |
| [PranavMishra28/gmail-mcp](https://github.com/PranavMishra28/gmail-mcp) | 0 | 2025-10-12 | JavaScript | Mono-tool demo (`send_email` via app password). |
| [nk900600/gmail-mcp](https://github.com/nk900600/gmail-mcp) | 0 | 2025-07-24 | JavaScript | Shinzo-labs derivative. |
| [martingaston/mcp-gmail](https://github.com/martingaston/mcp-gmail) | 0 | 2026-01-09 | Python | Experimental, 3 tools. |
| [fred-drake/gmail-mcp](https://github.com/fred-drake/gmail-mcp) | 0 | 2026-01-07 | Python | FastMCP scaffold, 5 tools. |
| [fernandezdiegoh/gmail-mcp](https://github.com/fernandezdiegoh/gmail-mcp) | 0 | 2026-03-25 | Python | Minimalist, multi-account via environment variables. |
| [dedalus-labs/gmail-mcp](https://github.com/dedalus-labs/gmail-mcp) | 0 | 2026-02-28 | Python | Dedalus framework demo. |

</details>

## GongRzhe forks

424 forks in total on 2026-12-13 (349 in April), the vast majority dormant. Beyond **ArtyMcLabin** (which is our own intermediate), only three forks have any meaningful code divergence from upstream:

| Fork | Stars | Commits ahead | What they changed |
|---|---:|---:|---|
| [oO/Gmail-MCP-Server](https://github.com/oO/Gmail-MCP-Server) | 1 | 1 | Refactor to a "Gateway + Skills" pattern — collapses the 24 atomic tools into 3 polymorphic ones (`google_mail`, `google_settings`, `google_calendar`) with an `action` parameter. Reduces the `ListTools` catalog size by ~87%. |
| [alexknowshtml/Gmail-MCP-Server](https://github.com/alexknowshtml/Gmail-MCP-Server) | 1 | 4 | Fixes a `list_filters` bug: the Gmail API returns `response.data.filter` (singular), not `.filters`. This fix is already carried in `klodr/gmail-mcp` via the ArtyMcLabin chain. |
| [Abdullah-MotiWala/Gmail-MCP-Server](https://github.com/Abdullah-MotiWala/Gmail-MCP-Server) | 1 | 2 | Personal adaptation for TypingMind — narrow-purpose. |

In April 2026, 310+ forks showed `ahead_by=0`: default clones never modified. Nothing to harvest there. The commit counts in the table above were re-checked on 2026-12-13.

## Ideas we borrowed

All of these end up tracked in [ROADMAP.md](./ROADMAP.md) with attribution to their source.

- **Gmail Settings API completeness** — vacation responder, IMAP/POP settings, delegates, S/MIME, language. Inspired by [shinzo-labs/gmail-mcp](https://github.com/shinzo-labs/gmail-mcp). Forwarding (forwarding addresses, auto-forwarding, forwarding filters) is deliberately left out: it is a permanent exfiltration channel a prompt-injected agent must not be able to open.
- **`users.watch` / `users.stop` push notifications** — lets an agent wait on Gmail Pub/Sub events instead of polling. Inspired by [shinzo-labs/gmail-mcp](https://github.com/shinzo-labs/gmail-mcp).
- **First-class `reply_to_email` / `forward_email` tools** — rather than asking the agent to reconstruct `In-Reply-To` and `References` headers via `send_email`. Inspired by [ustikya/mcp-gmail](https://github.com/ustikya/mcp-gmail) and [fernandezdiegoh/gmail-mcp](https://github.com/fernandezdiegoh/gmail-mcp).

## Ideas we looked at and chose not to adopt

Not value judgments — scope decisions.

- **"Gateway + Skills" tool collapse** ([oO/Gmail-MCP-Server](https://github.com/oO/Gmail-MCP-Server)). Smaller `ListTools` payload, but it violates MCP's self-describing tools principle: the LLM loses semantic autocomplete on sub-actions and has to be told which `action: ...` strings exist via external documentation. Modern LLMs handle 25–30 tools without degradation, so the catalog size isn't our bottleneck.
- **Multi-account keystore with per-request selection** ([Quantum-369/Gmail-mcp-server](https://github.com/Quantum-369/Gmail-mcp-server), [fernandezdiegoh/gmail-mcp](https://github.com/fernandezdiegoh/gmail-mcp)). A single-tenant OAuth store keeps the blast radius of a prompt injection narrow. Users who need several accounts can run the server twice with different config paths.
- **Server-side digest tools** (`summarize_inbox`, `daily_summary`, `category_summary` — [murphy360/mcp_gmail](https://github.com/murphy360/mcp_gmail), [dhagash2310/gmail-mcp](https://github.com/dhagash2310/gmail-mcp)). LLMs already summarize raw headers well. An opinionated server-side digest couples us to a specific use-case and shifts logic away from the place it's easiest to iterate on.
- **Filter enforcement via `filters.yaml`** ([meyannis/mcpgmail](https://github.com/meyannis/mcpgmail)). Overlaps with our OAuth-scope filter (the tool list is already filtered at startup based on granted scopes) and our recipient pairing gate (shipped). Revisit if a concrete policy use-case emerges that neither of those addresses.
- **HTTP / SSE transport alongside stdio** ([dhagash2310/gmail-mcp](https://github.com/dhagash2310/gmail-mcp)). The MCP spec is converging on streamable-HTTP; we'll revisit when the SDK makes it idiomatic.
- **Inbox analytics tools** (`inbox_stats`, top-senders distribution — [muammar-yacoob/GMail-Manager-MCP](https://github.com/muammar-yacoob/GMail-Manager-MCP)). Same reasoning as digest tools: the LLM composes this from `search_emails` when it actually needs it.
- **Dedicated batch-label wrappers** (`batch_apply_labels`, `batch_remove_labels` — [muammar-yacoob/GMail-Manager-MCP](https://github.com/muammar-yacoob/GMail-Manager-MCP)). Covered by the generic `batch_modify_emails`. Syntactic sugar with no semantic gain.

## Where klodr/gmail-mcp sits

- **Not the largest catalog** — shinzo-labs covers more Gmail Settings endpoints; we're closing that gap (see ROADMAP).
- **Not the most stars** — GongRzhe has 1,171 (archived). First tagged version April 2026.
- **Not the hosted option** — Google's official server and the Claude connector need nothing installed; this server is for the cases they do not list (permanent delete, batch operations, local downloads, in-server guard rails for autonomous agents).
- **The only implementation in the landscape** combining:
  - CodeQL Advanced + Socket Security + OpenSSF Scorecard + Snyk on every PR
  - Sigstore keyless signing + SLSA in-toto attestations + SPDX/CycloneDX SBOMs on every release
  - npm provenance statements
  - 1,024 vitest tests + fast-check property-based fuzz suite + hardening-specific test file
  - Path-jail defenses (`GMAIL_MCP_ATTACHMENT_DIR`, `GMAIL_MCP_DOWNLOAD_DIR` with `O_NOFOLLOW` + post-`mkdir` realpath re-verification)
  - OAuth scope filtering at startup — tool list is filtered before the LLM ever sees it
  - Cryptographic MIME boundaries, CRLF sanitization on both email-assembly paths
  - Outbound guard rails: an optional recipient allowlist the model cannot extend through gmail-mcp (human confirmation by MCP elicitation, or a CLI command), forwarding filters refused, write caps that count every message of a batch
  - Downloaded files marked as coming from the internet (macOS quarantine, Windows Mark of the Web); exported HTML with scripts blocked and remote content blocked by default (opt-in per call with `allowRemoteImages`, or `GMAIL_MCP_EXPORT_REMOTE_IMAGES=true`)
  - OAuth loopback flow with `state` and PKCE
  - `.coderabbit.yaml` assertive-profile gate that every PR must pass

The bet: agent-platform operators care more about what an MCP can't be coerced into doing than about how many Gmail endpoints it wraps. Coverage gaps close in a release cycle; a hardening backbone takes longer to build.

## Help keep this page honest

- Missing a repository? Open a PR against `docs/COMPETITORS.md`.
- Disagree with a verdict or think we mischaracterized your project? Open an issue — we'll fix it or reply in-thread.
- If your work is cited here and you'd like the attribution adjusted (or the link to your repo swapped for a personal page), ping [@klodr](https://github.com/klodr) directly.

This page reflects the state of the ecosystem on `2026-04-27`, with the refreshed items listed at the top (`2026-12-13`). Stars, last-push dates, and forks move; the tradeoffs usually don't.
