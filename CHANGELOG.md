# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

SemVer 2.0.0 applies as of 4.0.13; numbering corrected (the versions 3.0.7 and
earlier, published on npm, keep their numbers and are superseded by 4.0.13). For this MCP server, a breaking change,
which calls for a new major version, is a tool removed or renamed, a parameter
that becomes required, or an output format or configuration that is no longer
compatible.

## [4.1.4](https://github.com/klodr/gmail-mcp/compare/v4.1.3...v4.1.4) (2027-01-02)


### Changed

* **deps:** bump eslint-config-prettier to 10.3.0 ([#420](https://github.com/klodr/gmail-mcp/issues/420)) ([ec6d9f6](https://github.com/klodr/gmail-mcp/commit/ec6d9f681f23fa00cce0903cbdfbb18d5496d6d3))

## [4.1.3](https://github.com/klodr/gmail-mcp/compare/v4.1.2...v4.1.3) (2026-12-31)


### Changed

* **deps:** bump minimatch and dev tooling, fix new lint rules ([#418](https://github.com/klodr/gmail-mcp/issues/418)) ([d77169b](https://github.com/klodr/gmail-mcp/commit/d77169b4fb43e45300e8ef0baf68c41af0324369))

## [4.1.2](https://github.com/klodr/gmail-mcp/compare/v4.1.1...v4.1.2) (2026-12-29)


### Changed

* bump the github-actions group with 5 updates ([#415](https://github.com/klodr/gmail-mcp/issues/415)) ([a340e1c](https://github.com/klodr/gmail-mcp/commit/a340e1cf6a25a740bf783c62f5f4443d799c1504))
* **deps:** bump eslint-plugin-unicorn to 81.0.2 ([059c64f](https://github.com/klodr/gmail-mcp/commit/059c64fc1f0b31ab2b6da50c712d4533e8eacfb6))
* **deps:** bump fast-check to 5.0.1 ([0dfdf30](https://github.com/klodr/gmail-mcp/commit/0dfdf3034879925f0db040a916c0a94147bbe375))

## [4.1.1](https://github.com/klodr/gmail-mcp/compare/v4.1.0...v4.1.1) (2026-12-24)


### Changed

* **deps:** bump nodemailer to 10.6.11 ([7d00534](https://github.com/klodr/gmail-mcp/commit/7d005340c52805d7f916b7308f346e5678088118))

## [4.1.0](https://github.com/klodr/gmail-mcp/compare/v4.0.17...v4.1.0) (2026-12-22)


### Added

* handle a hypothetical Gmail quota refusal ([#409](https://github.com/klodr/gmail-mcp/issues/409)) ([8b4b289](https://github.com/klodr/gmail-mcp/commit/8b4b289d5a3abf24c1add207fdae25bb0e10163a))

## [4.0.17](https://github.com/klodr/gmail-mcp/compare/v4.0.16...v4.0.17) (2026-12-22)


### Changed

* bump the github-actions group with 4 updates ([#406](https://github.com/klodr/gmail-mcp/issues/406)) ([8681f0a](https://github.com/klodr/gmail-mcp/commit/8681f0a18319e3d1dc7c904d595b6470dd34e64e))
* **deps:** update lockfile to latest minor and patch versions ([#407](https://github.com/klodr/gmail-mcp/issues/407)) ([df31757](https://github.com/klodr/gmail-mcp/commit/df317574f619114bb387b88a4b255dd7cac305cb))

## [4.0.16](https://github.com/klodr/gmail-mcp/compare/v4.0.15...v4.0.16) (2026-12-19)


### Changed

* **deps:** bump eslint-plugin-import-x to 4.20.3 (lockfile) ([149b2d8](https://github.com/klodr/gmail-mcp/commit/149b2d86acb4b0c32fc595fcfa21fd68edcdb1bc))
* **deps:** bump mcp sdk and dev tooling ([#405](https://github.com/klodr/gmail-mcp/issues/405)) ([32a16af](https://github.com/klodr/gmail-mcp/commit/32a16afea6aa2e5b16eba8008955da4ae189b55a))

## [4.0.15](https://github.com/klodr/gmail-mcp/compare/v4.0.14...v4.0.15) (2026-12-15)


### Changed

* bump actions/setup-node from 7.1.0 to 7.2.0 in the github-actions group ([#399](https://github.com/klodr/gmail-mcp/issues/399)) ([e988f4b](https://github.com/klodr/gmail-mcp/commit/e988f4b4dfafdc2cb4b712ec90b63966dd518c35))
* **deps:** bump minor and patch dependencies ([#400](https://github.com/klodr/gmail-mcp/issues/400)) ([7addb2c](https://github.com/klodr/gmail-mcp/commit/7addb2cff752785107edde373d4374fba5636774))


### Documentation

* compare with Google's official Gmail MCP and refresh figures ([#398](https://github.com/klodr/gmail-mcp/issues/398)) ([24294cf](https://github.com/klodr/gmail-mcp/commit/24294cfaf3abcd77a65e1ff392c85549ae82951a))

## [4.0.14](https://github.com/klodr/gmail-mcp/compare/v4.0.13...v4.0.14) (2026-12-12)


### Fixed

* emit CRLF line endings in messages with attachments ([#396](https://github.com/klodr/gmail-mcp/issues/396)) ([dabf6fa](https://github.com/klodr/gmail-mcp/commit/dabf6fad6481d8267971e8c83568bc26d98169f0))


### Documentation

* add versioning and language rules to AGENTS.md ([#395](https://github.com/klodr/gmail-mcp/issues/395)) ([3f6d8e2](https://github.com/klodr/gmail-mcp/commit/3f6d8e2569781bb0446feab2b9053fdc47c11e8e))

## [4.0.13](https://github.com/klodr/gmail-mcp/compare/v3.0.8...v4.0.13) (2026-12-12)


### Changed

* **deps:** resolve npm audit high advisory on dev-only zod 3 ([#392](https://github.com/klodr/gmail-mcp/issues/392)) ([d07e8e9](https://github.com/klodr/gmail-mcp/commit/d07e8e9f73e724d2a8e1cd1ea226079da0d7c846))


### Documentation

* apply SemVer 2.0.0 from 4.0.13 and fix version numbering ([#394](https://github.com/klodr/gmail-mcp/issues/394)) ([059215a](https://github.com/klodr/gmail-mcp/commit/059215a39632c0c68151b01d48d199ef0bad27a1))

## [3.0.8](https://github.com/klodr/gmail-mcp/compare/v3.0.7...v3.0.8) (2026-12-12)


### Changed

* **deps:** bump @googleapis/gmail, eslint and type packages ([#391](https://github.com/klodr/gmail-mcp/issues/391)) ([7c43b58](https://github.com/klodr/gmail-mcp/commit/7c43b585d944a1be346f6f9fc2bd2e74f7a08f91))


### Documentation

* state that SemVer 2.0.0 applies as of 3.0.7 ([#389](https://github.com/klodr/gmail-mcp/issues/389)) ([1667666](https://github.com/klodr/gmail-mcp/commit/1667666475ba0e17e452d55d53266da3d826a93c))

## [3.0.7](https://github.com/klodr/gmail-mcp/compare/v3.0.6...v3.0.7) (2026-12-10)


### Changed

* **deps:** bump dependencies (lockfile) ([#387](https://github.com/klodr/gmail-mcp/issues/387)) ([7e5131a](https://github.com/klodr/gmail-mcp/commit/7e5131ad3798be8eb2ee9bd31d5ce7e10ee758de))

## [3.0.6](https://github.com/klodr/gmail-mcp/compare/v3.0.5...v3.0.6) (2026-12-07)


### Changed

* **deps:** bump dev-dependencies (lockfile) ([#384](https://github.com/klodr/gmail-mcp/issues/384)) ([d7e6bec](https://github.com/klodr/gmail-mcp/commit/d7e6becafb1433b1fe32ee64ffe72126a97ea57b))

## [3.0.5](https://github.com/klodr/gmail-mcp/compare/v3.0.4...v3.0.5) (2026-12-03)


### Fixed

* **email:** send multipart/alternative for html without mimeType ([#382](https://github.com/klodr/gmail-mcp/issues/382)) ([8a0354d](https://github.com/klodr/gmail-mcp/commit/8a0354dc6b70e7c8a1c8b3ba59e7e68ad94dadfa))

## [3.0.4](https://github.com/klodr/gmail-mcp/compare/v3.0.3...v3.0.4) (2026-12-03)


### Changed

* **deps:** bump nodemailer and dev-dependencies (lockfile) ([#380](https://github.com/klodr/gmail-mcp/issues/380)) ([759857c](https://github.com/klodr/gmail-mcp/commit/759857cd11df5b3732d1f657d23a9b0e0200698d))

## [3.0.3](https://github.com/klodr/gmail-mcp/compare/v3.0.2...v3.0.3) (2026-12-02)


### Changed

* **deps:** replace googleapis with @googleapis/gmail ([4a9dd4e](https://github.com/klodr/gmail-mcp/commit/4a9dd4e7f431b50bf4e47400448767289a219e64))
* wait up to 10 min for npm in verify-release ([#377](https://github.com/klodr/gmail-mcp/issues/377)) ([46cbf8c](https://github.com/klodr/gmail-mcp/commit/46cbf8c62d3cf3b7e61ce7820f4814df93ebd86a))

## [3.0.2](https://github.com/klodr/gmail-mcp/compare/v3.0.1...v3.0.2) (2026-12-02)


### Changed

* bump the github-actions group with 5 updates ([26dc5d4](https://github.com/klodr/gmail-mcp/commit/26dc5d4039300d5f13c8f4f56414d248f279a708))
* **deps-dev:** bump dev-dependencies, use zod error param ([1c2f083](https://github.com/klodr/gmail-mcp/commit/1c2f0832a4f0bbb3c0587ed09a1211e32bbe15cb))
* **deps-dev:** bump the dev-dependencies group across 1 directory with 9 updates ([#365](https://github.com/klodr/gmail-mcp/issues/365)) ([8636099](https://github.com/klodr/gmail-mcp/commit/8636099713c89627c2199c0fab2c366d6a11b104))
* **deps:** bump cross-spawn, nodemailer and google libs ([8a64d6d](https://github.com/klodr/gmail-mcp/commit/8a64d6dd43f29cb3fe7ab9a2105bff9edfb361e0))
* **deps:** bump googleapis from 189.0.0 to 190.0.0 ([f6af9f0](https://github.com/klodr/gmail-mcp/commit/f6af9f0f857df9320ecef8539c6205d58d48df1f))

## [3.0.1](https://github.com/klodr/gmail-mcp/compare/v3.0.0...v3.0.1) (2026-11-16)


### Fixed

* **deps:** clear the OSV findings published since 2026-10-23 ([#349](https://github.com/klodr/gmail-mcp/issues/349)) ([ee12b5f](https://github.com/klodr/gmail-mcp/commit/ee12b5fd2cff4449fa3f05c7b2842c38246f25dc))
* **search:** state zero matches instead of returning an empty text ([#357](https://github.com/klodr/gmail-mcp/issues/357)) ([ed1e778](https://github.com/klodr/gmail-mcp/commit/ed1e7785c3cbc285e6b8904901e187b97d729da2)), closes [#345](https://github.com/klodr/gmail-mcp/issues/345)


### Changed

* bump the github-actions group across 1 directory with 5 updates ([#364](https://github.com/klodr/gmail-mcp/issues/364)) ([9e0b25e](https://github.com/klodr/gmail-mcp/commit/9e0b25e5174302dd4da4699925512119d4bd5ef4))
* **bundle:** skip the Codecov upload on PRs from forks ([#356](https://github.com/klodr/gmail-mcp/issues/356)) ([feb557d](https://github.com/klodr/gmail-mcp/commit/feb557dd9b1419b0c37cc0e17c60d61e9bc706f4))
* **deps-dev:** bump tsup from 8.5.1 to 9.0.0 ([#353](https://github.com/klodr/gmail-mcp/issues/353)) ([5b158ef](https://github.com/klodr/gmail-mcp/commit/5b158effaee87926dada833e3669339a6730258a))
* **deps:** bump @hono/node-server, hono, minimatch for OSV ([#363](https://github.com/klodr/gmail-mcp/issues/363)) ([3e059bb](https://github.com/klodr/gmail-mcp/commit/3e059bb358d17ced1662f9c95b63423444c0c836))
* **deps:** bump googleapis from 185.0.0 to 189.0.0 ([#366](https://github.com/klodr/gmail-mcp/issues/366)) ([eb8b595](https://github.com/klodr/gmail-mcp/commit/eb8b59575f219a2aa50c5f8f9f10d9da45ec11cb))
* **deps:** bump the production-dependencies group across 1 directory with 4 updates ([#360](https://github.com/klodr/gmail-mcp/issues/360)) ([81b8068](https://github.com/klodr/gmail-mcp/commit/81b8068d070fb91965d2ec076932980434e10d81))
* **deps:** pin re2js to ^2.8.7 (GHSA-gg6h-894w-4m9c) ([#367](https://github.com/klodr/gmail-mcp/issues/367)) ([d91c677](https://github.com/klodr/gmail-mcp/commit/d91c677a9c53c1cd982ea51ccb43ef539817cdcb))

## [3.0.0](https://github.com/klodr/gmail-mcp/compare/v2.0.3...v3.0.0) (2026-10-23)


### Fixed

* stop the test suite from writing to the real ~/.gmail-mcp ([#344](https://github.com/klodr/gmail-mcp/issues/344)) ([99fd893](https://github.com/klodr/gmail-mcp/commit/99fd8936a112c50c633979c85e248d70150ee099))


### Changed

* release 3.0.0 ([#347](https://github.com/klodr/gmail-mcp/issues/347)) ([98a8001](https://github.com/klodr/gmail-mcp/commit/98a8001c1ac3561ce535e332ed86fb320dc11eca))

## [2.0.3](https://github.com/klodr/gmail-mcp/compare/v2.0.2...v2.0.3) (2026-10-21)


### Fixed

* **deps:** clear the hono, vite and markdown-it OSV findings ([#342](https://github.com/klodr/gmail-mcp/issues/342)) ([882c69e](https://github.com/klodr/gmail-mcp/commit/882c69eac9156ef6b0a0af2bbaf437fb74bbe47f))

## [2.0.2](https://github.com/klodr/gmail-mcp/compare/v2.0.1...v2.0.2) (2026-10-20)


### Fixed

* **reply:** send replies from the alias the conversation uses ([#337](https://github.com/klodr/gmail-mcp/issues/337)) ([49f2f54](https://github.com/klodr/gmail-mcp/commit/49f2f549b18f64417c027683968cedaec14c04f6))

## [2.0.1](https://github.com/klodr/gmail-mcp/compare/v2.0.0...v2.0.1) (2026-10-19)


### Changed

* **deps-dev:** bump the dev-dependencies group across 1 directory with 3 updates ([#333](https://github.com/klodr/gmail-mcp/issues/333)) ([2374f42](https://github.com/klodr/gmail-mcp/commit/2374f429cfbacc076898f4bbffb72b9dc4f415cc))
* **deps:** bump zod from 4.6.5 to 4.6.6 in the production-dependencies group across 1 directory ([#329](https://github.com/klodr/gmail-mcp/issues/329)) ([c0ec61d](https://github.com/klodr/gmail-mcp/commit/c0ec61d96ac96517b9e0983d8a33f360fcf3edc4))

## [2.0.0](https://github.com/klodr/gmail-mcp/compare/v1.5.0...v2.0.0) (2026-10-19)


### ⚠ BREAKING CHANGES

* Node 22 is no longer supported; Node >= 24.18.1 is required.

### Added

* require node 24.18.1 and test on node 24 and 26 ([#332](https://github.com/klodr/gmail-mcp/issues/332)) ([ff40464](https://github.com/klodr/gmail-mcp/commit/ff404640825ff4b01a8b4d694d7e8bc8dbee1f59))

## [1.5.0](https://github.com/klodr/gmail-mcp/compare/v1.4.5...v1.5.0) (2026-10-19)


### Added

* harden recipient pairing, downloads and oauth ([#328](https://github.com/klodr/gmail-mcp/issues/328)) ([cc5fe63](https://github.com/klodr/gmail-mcp/commit/cc5fe6306168a905e7a0ab32bf3b410a3e408603))

## [1.4.5](https://github.com/klodr/gmail-mcp/compare/v1.4.4...v1.4.5) (2026-10-19)


### Documentation

* fix AGENTS.md test paths and the local lint:md globs ([#326](https://github.com/klodr/gmail-mcp/issues/326)) ([2159bef](https://github.com/klodr/gmail-mcp/commit/2159bef136706e71230d0cc6cce37be901979f47))

## [1.4.4](https://github.com/klodr/gmail-mcp/compare/v1.4.3...v1.4.4) (2026-10-18)


### Fixed

* hardening pass and upstream ports from the 1.4.3 audit ([#324](https://github.com/klodr/gmail-mcp/issues/324)) ([10e11b3](https://github.com/klodr/gmail-mcp/commit/10e11b330b0641d169572d6b00751c644d7da17a))


### Changed

* bump the github-actions group across 1 directory with 7 updates ([#323](https://github.com/klodr/gmail-mcp/issues/323)) ([abe514c](https://github.com/klodr/gmail-mcp/commit/abe514cb8aee399e8af5a2f6cb9160669caa171c))

## [1.4.3](https://github.com/klodr/gmail-mcp/compare/v1.4.2...v1.4.3) (2026-10-18)


### Fixed

* **deps:** clear every OSV finding blocking the required scan ([#319](https://github.com/klodr/gmail-mcp/issues/319)) ([96a9dd3](https://github.com/klodr/gmail-mcp/commit/96a9dd3984e1f50afdfa30b93520f6e9b597afd9))


### Changed

* **deps-dev:** bump the dev-dependencies group across 1 directory with 8 updates ([#322](https://github.com/klodr/gmail-mcp/issues/322)) ([ffc2b03](https://github.com/klodr/gmail-mcp/commit/ffc2b032d5741caeea1dbfe1b2b75c1302cb3775))
* **deps:** bump googleapis from 181.0.0 to 185.0.0 ([#313](https://github.com/klodr/gmail-mcp/issues/313)) ([254491f](https://github.com/klodr/gmail-mcp/commit/254491f8dd51493d44709ccb142cf0446af2d738))
* **deps:** bump the production-dependencies group across 1 directory with 2 updates ([#321](https://github.com/klodr/gmail-mcp/issues/321)) ([3b5ba75](https://github.com/klodr/gmail-mcp/commit/3b5ba751a470bb5af8befab1401d713a77a971f5))

## [1.4.2](https://github.com/klodr/gmail-mcp/compare/v1.4.1...v1.4.2) (2026-09-25)


### Changed

* bump the github-actions group with 7 updates ([#309](https://github.com/klodr/gmail-mcp/issues/309)) ([c5d5099](https://github.com/klodr/gmail-mcp/commit/c5d5099c77a7b570e5c441f46a3a32bbf864e7f7))

## [1.4.1](https://github.com/klodr/gmail-mcp/compare/v1.4.0...v1.4.1) (2026-09-25)


### Fixed

* **deps:** bump nodemailer to 10.0.10, googleapis to 181 and google-auth-library to 11 ([fce49a1](https://github.com/klodr/gmail-mcp/commit/fce49a11cda7f6a0a8b60d4d0f1e96b01d657ae0))


### Changed

* auto-approve dependabot minor and patch updates ([#308](https://github.com/klodr/gmail-mcp/issues/308)) ([47c66e0](https://github.com/klodr/gmail-mcp/commit/47c66e0aab84750db9b9265ed8930e8f7632f658))
* bump actions/attest from 4.2.0 to 4.2.2 ([#272](https://github.com/klodr/gmail-mcp/issues/272)) ([7ee0833](https://github.com/klodr/gmail-mcp/commit/7ee083368434260d5518cc8193e3652008d52324))
* bump actions/checkout from 7.0.0 to 7.0.1 ([#264](https://github.com/klodr/gmail-mcp/issues/264)) ([a339f01](https://github.com/klodr/gmail-mcp/commit/a339f01da4212e77d9bdb5a12256a30c2ff25605))
* bump github/codeql-action/upload-sarif from 4.37.1 to 4.38.1 ([#274](https://github.com/klodr/gmail-mcp/issues/274)) ([899a430](https://github.com/klodr/gmail-mcp/commit/899a430e7362af7650ecefe3034712acfe1e67a4))
* bump ossf/scorecard-action from 2.4.3 to 2.4.4 ([#267](https://github.com/klodr/gmail-mcp/issues/267)) ([3ad2682](https://github.com/klodr/gmail-mcp/commit/3ad26825ec00a26813a22a7c32c884ffd2a86359))
* **deps-dev:** bump the dev-dependencies group across 1 directory with 17 updates ([#306](https://github.com/klodr/gmail-mcp/issues/306)) ([3adb230](https://github.com/klodr/gmail-mcp/commit/3adb230451557a129833c22db78e493502b9492c))

## [1.4.0](https://github.com/klodr/gmail-mcp/compare/v1.3.3...v1.4.0) (2026-09-25)


### Added

* **downloads:** add download_all_attachments with optional ZIP bundle ([2fa333b](https://github.com/klodr/gmail-mcp/commit/2fa333bd80c6c44990a59b1db9545732469543b3))


### Fixed

* **deps:** débloquer OSV-Scanner et EditorConfig ([#298](https://github.com/klodr/gmail-mcp/issues/298)) ([afe73ee](https://github.com/klodr/gmail-mcp/commit/afe73eebef039d3eae94653755815e0740cc90a3))
* **downloads:** keep original filename across re-issued attachment ids ([2fa333b](https://github.com/klodr/gmail-mcp/commit/2fa333bd80c6c44990a59b1db9545732469543b3))

## [1.3.3](https://github.com/klodr/gmail-mcp/compare/v1.3.2...v1.3.3) (2026-07-27)


### Changed

* **deps:** bump google-auth-library from 10.9.0 to 10.9.1 in the production-dependencies group across 1 directory ([#266](https://github.com/klodr/gmail-mcp/issues/266)) ([80e9029](https://github.com/klodr/gmail-mcp/commit/80e9029a9acc3bc0c33023f94ae96f2f8ee559eb))

## [1.3.2](https://github.com/klodr/gmail-mcp/compare/v1.3.1...v1.3.2) (2026-07-27)


### Fixed

* **deps:** clear all open Dependabot security alerts ([#262](https://github.com/klodr/gmail-mcp/issues/262)) ([5fec63b](https://github.com/klodr/gmail-mcp/commit/5fec63ba1a3d2c2b900ff3bd4ba1dfc6823b162b))


### Changed

* bump actions/attest from 4.1.0 to 4.2.0 ([#257](https://github.com/klodr/gmail-mcp/issues/257)) ([4c31b58](https://github.com/klodr/gmail-mcp/commit/4c31b58c265a6d868bdc6c178332196f2912ed15))
* bump actions/setup-node from 6.4.0 to 7.0.0 ([#255](https://github.com/klodr/gmail-mcp/issues/255)) ([f83dfa7](https://github.com/klodr/gmail-mcp/commit/f83dfa706ca5e4e31326211da7d74a5486c239f0))
* bump github/codeql-action/analyze from 4.36.0 to 4.37.1 ([#256](https://github.com/klodr/gmail-mcp/issues/256)) ([9ee08cc](https://github.com/klodr/gmail-mcp/commit/9ee08ccbdfe69a02934a6b38d2209bb707c85798))
* **release:** run publish on Node 24 (bundled npm 11.16, OIDC-ready) ([#247](https://github.com/klodr/gmail-mcp/issues/247)) ([1e64f1f](https://github.com/klodr/gmail-mcp/commit/1e64f1fbda707272762aefaa144a201632f1d5c4))

## [1.3.1](https://github.com/klodr/gmail-mcp/compare/v1.3.0...v1.3.1) (2026-07-08)


### Changed

* **release:** document OIDC trusted publishing ([#245](https://github.com/klodr/gmail-mcp/issues/245)) ([21a28d9](https://github.com/klodr/gmail-mcp/commit/21a28d9e31ae57e3c0120f6f5152fd73b6c024ce))
* **release:** publish to npm via OIDC trusted publishing ([#244](https://github.com/klodr/gmail-mcp/issues/244)) ([64d4d0f](https://github.com/klodr/gmail-mcp/commit/64d4d0f892aaf9c1c204a49a1cbaabbeb885c00a))

## [1.3.0](https://github.com/klodr/gmail-mcp/compare/v1.2.1...v1.3.0) (2026-07-08)


### Added

* **messages:** move_to_spam tools + DD-001 design decision ([#197](https://github.com/klodr/gmail-mcp/issues/197)) ([c2bf52b](https://github.com/klodr/gmail-mcp/commit/c2bf52b8d8146cfa4af69e05c4ce00275d130d34))


### Fixed

* **downloads:** accept long Gmail attachment IDs ([#242](https://github.com/klodr/gmail-mcp/issues/242)) ([02190aa](https://github.com/klodr/gmail-mcp/commit/02190aafceb78075c637df29c7e3f8f38c0d4283))


### Changed

* bump actions/attest-build-provenance from 4.1.0 to 4.1.1 ([#240](https://github.com/klodr/gmail-mcp/issues/240)) ([2644228](https://github.com/klodr/gmail-mcp/commit/2644228cf5e6fa5581e0bc73b5d52c0e55b5428e))
* bump actions/checkout from 4.2.2 to 6.0.2 ([#200](https://github.com/klodr/gmail-mcp/issues/200)) ([36fabac](https://github.com/klodr/gmail-mcp/commit/36fabace15a8ff3d626707d943ba3a25b85b2332))
* bump actions/checkout from 6.0.2 to 7.0.0 ([#225](https://github.com/klodr/gmail-mcp/issues/225)) ([deb0c42](https://github.com/klodr/gmail-mcp/commit/deb0c42b4e398a9112b099f1e98447d23241fd67))
* bump actions/create-github-app-token from 3.1.1 to 3.2.0 ([#199](https://github.com/klodr/gmail-mcp/issues/199)) ([a5a4a0e](https://github.com/klodr/gmail-mcp/commit/a5a4a0e7044a149853aecbc558da435510572a92))
* bump docker/build-push-action from 7.1.0 to 7.2.0 ([#205](https://github.com/klodr/gmail-mcp/issues/205)) ([b028c1c](https://github.com/klodr/gmail-mcp/commit/b028c1cf458e853401d6fe4ca0edfe798dfd95c6))
* bump docker/build-push-action from 7.2.0 to 7.3.0 ([#239](https://github.com/klodr/gmail-mcp/issues/239)) ([9a0b6e5](https://github.com/klodr/gmail-mcp/commit/9a0b6e50b576213309b98cd22faa8d594e616c6d))
* bump docker/setup-buildx-action from 4.0.0 to 4.1.0 ([#204](https://github.com/klodr/gmail-mcp/issues/204)) ([1e76204](https://github.com/klodr/gmail-mcp/commit/1e762043eeda11b7297a27d9bac4862152517f00))
* bump docker/setup-buildx-action from 4.1.0 to 4.2.0 ([#238](https://github.com/klodr/gmail-mcp/issues/238)) ([6d997c6](https://github.com/klodr/gmail-mcp/commit/6d997c61c63ad212d1830436bc39ac96d9f00e0d))
* bump github/codeql-action from 4.35.4 to 4.35.5 ([#201](https://github.com/klodr/gmail-mcp/issues/201)) ([c110686](https://github.com/klodr/gmail-mcp/commit/c110686c8bd1b60304d7902330d4424f1a7b84fb))
* bump github/codeql-action from 4.35.5 to 4.36.0 ([#206](https://github.com/klodr/gmail-mcp/issues/206)) ([1a42785](https://github.com/klodr/gmail-mcp/commit/1a427852bc8074aefd6f851076fa7943f78d9773))
* bump github/codeql-action/analyze from 4.36.0 to 4.36.3 ([#236](https://github.com/klodr/gmail-mcp/issues/236)) ([a02414d](https://github.com/klodr/gmail-mcp/commit/a02414df943aa4c20dc870ce0939f8e7807b55bb))
* bump github/codeql-action/upload-sarif from 4.36.0 to 4.36.3 ([#229](https://github.com/klodr/gmail-mcp/issues/229)) ([4f7cd46](https://github.com/klodr/gmail-mcp/commit/4f7cd467ab395b92178e206f252e282b649b4977))
* bump gitleaks/gitleaks-action from 2.3.9 to 3.0.0 ([#212](https://github.com/klodr/gmail-mcp/issues/212)) ([6adc625](https://github.com/klodr/gmail-mcp/commit/6adc625f82be82baa2a45956128d30f1f042790b))
* bump pinned Node 22.x to 22.23.1 ([#235](https://github.com/klodr/gmail-mcp/issues/235)) ([9c8c90e](https://github.com/klodr/gmail-mcp/commit/9c8c90efdbc348f7fb69b905f8b35e629b293d2f))
* bump suzuki-shunsuke/pinact-action from 2.0.0 to 3.0.0 ([#211](https://github.com/klodr/gmail-mcp/issues/211)) ([0695d4c](https://github.com/klodr/gmail-mcp/commit/0695d4c674ce24280e3d350e771565d020ae9d27))
* **ci,deps:** codecov-action v7 pin + clear OSV vulnerabilities ([#231](https://github.com/klodr/gmail-mcp/issues/231)) ([f74511c](https://github.com/klodr/gmail-mcp/commit/f74511c4c212bc4e49f6f94ea4eb5600deea88ea))
* **deps-dev:** bump the dev-dependencies group across 1 directory with 13 updates ([#241](https://github.com/klodr/gmail-mcp/issues/241)) ([d5a106f](https://github.com/klodr/gmail-mcp/commit/d5a106fd39de5e41005ad5f6d097add10728b682))
* **deps:** bump the production-dependencies group across 1 directory with 2 updates ([#232](https://github.com/klodr/gmail-mcp/issues/232)) ([8006aef](https://github.com/klodr/gmail-mcp/commit/8006aef2ca368bc3aae42db974fa874934966f0a))
* **leak-detect:** bump reusable to skip bot-authored PRs ([#203](https://github.com/klodr/gmail-mcp/issues/203)) ([4ad6d34](https://github.com/klodr/gmail-mcp/commit/4ad6d34280b4669f7514d96abf91f559144f55d2))
* **leak-detect:** bump to inline-JWT reusable + drop client-id ([#196](https://github.com/klodr/gmail-mcp/issues/196)) ([69498d8](https://github.com/klodr/gmail-mcp/commit/69498d89085090ee3d7caf40830c30513c1c3e4e))
* **lint:** tighten gmail unicorn policy to match faxdrop ([#190](https://github.com/klodr/gmail-mcp/issues/190)) ([13ec2b8](https://github.com/klodr/gmail-mcp/commit/13ec2b834343710d8eeda703bd07d1882a7ee0a9))
* **spell:** add cspell on Markdown with en-US only ([#202](https://github.com/klodr/gmail-mcp/issues/202)) ([8b576cf](https://github.com/klodr/gmail-mcp/commit/8b576cf6aab69eb415cd2d571ffd21824d51acbb))


### Documentation

* **readme:** refresh positioning, stats, Arty PR list ([#198](https://github.com/klodr/gmail-mcp/issues/198)) ([24a463b](https://github.com/klodr/gmail-mcp/commit/24a463b5f0f8f3fb6cf6dd1b6a6325f46a46df52))

## [1.2.1](https://github.com/klodr/gmail-mcp/compare/v1.2.0...v1.2.1) (2026-05-18)


### Changed

* bump reusable SHAs to current klodr/.github main (orphan fix) ([#194](https://github.com/klodr/gmail-mcp/issues/194)) ([ac3a263](https://github.com/klodr/gmail-mcp/commit/ac3a26399e90ba1ba6d9aff252b07559dbae5448))
* **ci:** reduce release-please trigger to 1 workflow_run ([#191](https://github.com/klodr/gmail-mcp/issues/191)) ([ce833e0](https://github.com/klodr/gmail-mcp/commit/ce833e0fcb69953dfc8ee9e38833b99bf8ddd61b))
* **deps:** relock to pull qs 6.15.2 fix for CVE-2026-8723 ([#193](https://github.com/klodr/gmail-mcp/issues/193)) ([e3b045c](https://github.com/klodr/gmail-mcp/commit/e3b045cc345ddb414b13e111739a34de9faccc66))
* **lint:** adopt eslint-plugin-unicorn (pass 1) ([#188](https://github.com/klodr/gmail-mcp/issues/188)) ([fee25e0](https://github.com/klodr/gmail-mcp/commit/fee25e0c36edb7fbaea219c4798b147b448a4e44))

## [1.2.0](https://github.com/klodr/gmail-mcp/compare/v1.1.8...v1.2.0) (2026-05-13)


### Added

* **tools:** declare openWorldHint:true on every tool ([#185](https://github.com/klodr/gmail-mcp/issues/185)) ([c6b41b8](https://github.com/klodr/gmail-mcp/commit/c6b41b80129e813f23919d6ca28922c22499b343))


### Fixed

* **ci:** add top-level permissions: contents: read to auto-merge ([#186](https://github.com/klodr/gmail-mcp/issues/186)) ([e88fec2](https://github.com/klodr/gmail-mcp/commit/e88fec2aa32fa156df3cb35cbe0e0999df2034f3))
* **ci:** align auto-merge filter on klodr-release-please[bot] ([#169](https://github.com/klodr/gmail-mcp/issues/169)) ([d05cb2b](https://github.com/klodr/gmail-mcp/commit/d05cb2b715fa0907caf137b7998365dae4f24db8))
* **ci:** drop paths filter on actions-pinned ([#168](https://github.com/klodr/gmail-mcp/issues/168)) ([7aec6f9](https://github.com/klodr/gmail-mcp/commit/7aec6f9851b874950bbbba38c6470c57ec4e4cf7))
* **ci:** gate auto-merge caller on bot login before passing secrets ([#161](https://github.com/klodr/gmail-mcp/issues/161)) ([783bf24](https://github.com/klodr/gmail-mcp/commit/783bf249bca8d5565b131f8b76639acdf51ef6e2))
* **ci:** repin reusable auto-merge to a reachable SHA ([#170](https://github.com/klodr/gmail-mcp/issues/170)) ([2ca78ac](https://github.com/klodr/gmail-mcp/commit/2ca78ac8519227c52b33bb53eae80a593572c719))
* **lint:** drain CR findings + valid globs syntax ([#165](https://github.com/klodr/gmail-mcp/issues/165)) ([fe94e93](https://github.com/klodr/gmail-mcp/commit/fe94e93f0603c6963ac61b7dd6f97ead15d09c5e))
* **pinact:** dot-prefix config + recursive action globs ([#166](https://github.com/klodr/gmail-mcp/issues/166)) ([3ca1d3a](https://github.com/klodr/gmail-mcp/commit/3ca1d3ab631c5530bb3a8f4c3fff6a8cdd6b6c8c))
* **pre-commit:** call ./node_modules/.bin/lint-staged directly ([#176](https://github.com/klodr/gmail-mcp/issues/176)) ([ed51f6f](https://github.com/klodr/gmail-mcp/commit/ed51f6fb6382e4f419dfe4e7633c680f758dad13))
* **scripts:** tolerate trailing release-please marker on VERSION line ([#180](https://github.com/klodr/gmail-mcp/issues/180)) ([0504299](https://github.com/klodr/gmail-mcp/commit/050429930af941506d30b5945b2e143e2e29cc68))
* **verify-release:** pin cosign predicate to SLSA Provenance v1 ([#184](https://github.com/klodr/gmail-mcp/issues/184)) ([9d74677](https://github.com/klodr/gmail-mcp/commit/9d746776ba5075b1a413e490d1d4b26fd0fb80a7))


### Changed

* add auto-merge caller for release-please PRs ([#154](https://github.com/klodr/gmail-mcp/issues/154)) ([c5f13ec](https://github.com/klodr/gmail-mcp/commit/c5f13ec78d1fef90407643d53fdf52c7ddb50f64))
* add leak-detect caller workflow ([#177](https://github.com/klodr/gmail-mcp/issues/177)) ([70d3208](https://github.com/klodr/gmail-mcp/commit/70d3208296cb39c69b26cc66a18ffff8f5b7110c))
* add pinact config + actions-pinned CI gate ([#163](https://github.com/klodr/gmail-mcp/issues/163)) ([e121bd8](https://github.com/klodr/gmail-mcp/commit/e121bd8cc74e17a2c0c8d4ee8e2629670bb44e74))
* add yamllint+markdownlint+commitlint+lint-staged pack ([#162](https://github.com/klodr/gmail-mcp/issues/162)) ([77ef7b0](https://github.com/klodr/gmail-mcp/commit/77ef7b02230eeaef51062d6891633b192ac4636b))
* bump actions/checkout from 4.2.2 to 6.0.2 ([#167](https://github.com/klodr/gmail-mcp/issues/167)) ([1f4595d](https://github.com/klodr/gmail-mcp/commit/1f4595d5cc58606d730835d6be8d97f2484b53c5))
* bump actions/github-script from d746ffe35508b1917358783b479e04febd2b8f71 to 3a2844b7e9c422d3c10d287c895573f7108da1b3 ([#158](https://github.com/klodr/gmail-mcp/issues/158)) ([ce74391](https://github.com/klodr/gmail-mcp/commit/ce743919a976870b0eb2757146a38fbe0d4d38b6))
* bump github/codeql-action from 4.35.3 to 4.35.4 ([#156](https://github.com/klodr/gmail-mcp/issues/156)) ([94a290c](https://github.com/klodr/gmail-mcp/commit/94a290c88ef689725ac5fdb8d74ec927ffec0d02))
* bump sigstore/cosign-installer from 4.1.1 to 4.1.2 ([#157](https://github.com/klodr/gmail-mcp/issues/157)) ([6bbbcc4](https://github.com/klodr/gmail-mcp/commit/6bbbcc41aafa42899e94ca649053fb99b5be17b5))
* **bundle-analysis:** run on Dependabot PRs to satisfy required check ([#160](https://github.com/klodr/gmail-mcp/issues/160)) ([52b670a](https://github.com/klodr/gmail-mcp/commit/52b670a655fca2586aa7e26d595d1283118af6f9))
* **dependabot:** use chore(deps) prefix for Conventional Commits ([#155](https://github.com/klodr/gmail-mcp/issues/155)) ([f7e9393](https://github.com/klodr/gmail-mcp/commit/f7e9393972e65b755d7a4753d42d533e1e3844a5))
* **deps-dev:** bump the dev-dependencies group with 2 updates ([#159](https://github.com/klodr/gmail-mcp/issues/159)) ([f9b0243](https://github.com/klodr/gmail-mcp/commit/f9b02430ea4771d38f47d5feb4f0f4dec525c60b))
* fix four workflow errors (pinact, gitleaks, auto-merge, coderabbit) ([#182](https://github.com/klodr/gmail-mcp/issues/182)) ([addfffd](https://github.com/klodr/gmail-mcp/commit/addfffdd7ae3cc5e9baea2c2a3affd54a353c022))
* **husky:** adopt shared pre-push template ([#164](https://github.com/klodr/gmail-mcp/issues/164)) ([7cec70c](https://github.com/klodr/gmail-mcp/commit/7cec70ce32e7d23840bb9fca3f3459c3952ee09b))
* **leak-detect:** re-pin reusable workflow to fix yq checksum SHA ([#181](https://github.com/klodr/gmail-mcp/issues/181)) ([1e42398](https://github.com/klodr/gmail-mcp/commit/1e42398c7571b96b41cf8e967cf5796bc759d291))
* **lint-staged:** add prettier --write to all globs ([#172](https://github.com/klodr/gmail-mcp/issues/172)) ([eebb888](https://github.com/klodr/gmail-mcp/commit/eebb8882c4f54ad020a786d366eb0fd6a2a8de01))
* **lint:** reactivate 6 markdownlint rules previously disabled ([#183](https://github.com/klodr/gmail-mcp/issues/183)) ([d8ce9c3](https://github.com/klodr/gmail-mcp/commit/d8ce9c39c7ec87b3b8f65b35249e51478a5ff465))
* migrate ci.yml to reusable-node-ci ([#171](https://github.com/klodr/gmail-mcp/issues/171)) ([8d9e13a](https://github.com/klodr/gmail-mcp/commit/8d9e13a8edaf0984f4eeccb1e3b6c2e450d4ef48))
* **node:** align .npmrc rationale + bump .nvmrc to 22.22.2 (CVE floor) ([#175](https://github.com/klodr/gmail-mcp/issues/175)) ([cbb3096](https://github.com/klodr/gmail-mcp/commit/cbb3096258240d009d8572e50394997f1f801e88))
* **pre-commit:** warn on missing system tooling (yamllint) ([#173](https://github.com/klodr/gmail-mcp/issues/173)) ([a2c41f7](https://github.com/klodr/gmail-mcp/commit/a2c41f7c9df46e58da3f7ad670ff2211b9139393))
* **pre-push:** sync with canonical template (SC2034 + drop npm audit) ([#174](https://github.com/klodr/gmail-mcp/issues/174)) ([7f7c54a](https://github.com/klodr/gmail-mcp/commit/7f7c54a74f73589a071379023c53ea67467f4f9d))
* **test:** harmonise vitest coverage config with klodr/* ecosystem ([#178](https://github.com/klodr/gmail-mcp/issues/178)) ([0220137](https://github.com/klodr/gmail-mcp/commit/0220137f56bcdcf387b01342e246e7a24390f0d4))

## [1.1.8](https://github.com/klodr/gmail-mcp/compare/v1.1.7...v1.1.8) (2026-05-10)


### Fixed

* use named import for nodemailer createTransport ([#151](https://github.com/klodr/gmail-mcp/issues/151)) ([6382e81](https://github.com/klodr/gmail-mcp/commit/6382e815c5a085f39ce3c8732db764053cd02a05))

## [1.1.7](https://github.com/klodr/gmail-mcp/compare/v1.1.6...v1.1.7) (2026-05-10)


### Changed

* add eslint-plugin-jsonc for JSON file linting ([#149](https://github.com/klodr/gmail-mcp/issues/149)) ([b210703](https://github.com/klodr/gmail-mcp/commit/b210703ccfe74e7b1e47e887534631cef5b4ac67))

## [1.1.6](https://github.com/klodr/gmail-mcp/compare/v1.1.5...v1.1.6) (2026-05-10)


### Changed

* **codecov:** silence GPG trust + multi-language search warnings ([#144](https://github.com/klodr/gmail-mcp/issues/144)) ([088fd9f](https://github.com/klodr/gmail-mcp/commit/088fd9f944042c396c07b0e581951a93d4c7e997))

## [1.1.5](https://github.com/klodr/gmail-mcp/compare/v1.1.4...v1.1.5) (2026-05-09)


### Changed

* **release-please:** chain on workflow_run instead of racing CI ([#139](https://github.com/klodr/gmail-mcp/issues/139)) ([d622b1b](https://github.com/klodr/gmail-mcp/commit/d622b1bfa04c62915a9b3b40209181e91e77fe91))
* **release:** re-publish 1.1.5 after husky strip-prepare fix ([#141](https://github.com/klodr/gmail-mcp/issues/141)) ([f1bca07](https://github.com/klodr/gmail-mcp/commit/f1bca07506cd2393daf3b40d4491eb74fa043a2d))
* **release:** strip prepare + prepublishOnly before npm publish ([#140](https://github.com/klodr/gmail-mcp/issues/140)) ([53335ce](https://github.com/klodr/gmail-mcp/commit/53335cee64370d8942f8d9c520edf8c83ce5b705))

## [1.1.4](https://github.com/klodr/gmail-mcp/compare/v1.1.3...v1.1.4) (2026-05-09)


### Fixed

* **husky:** node codepoint count instead of locale-dependent wc -m ([#136](https://github.com/klodr/gmail-mcp/issues/136)) ([8b75d6d](https://github.com/klodr/gmail-mcp/commit/8b75d6dc647c99efa4e32f82b7d4693370b20104))


### Changed

* **eslint:** add eslint-plugin-import-x (flat/recommended) ([#135](https://github.com/klodr/gmail-mcp/issues/135)) ([674937c](https://github.com/klodr/gmail-mcp/commit/674937cc1ee0a05c1979c968c8d39ce3fead9df8))
* **eslint:** add eslint-plugin-promise (flat/recommended) ([#132](https://github.com/klodr/gmail-mcp/issues/132)) ([bb50202](https://github.com/klodr/gmail-mcp/commit/bb50202d7f70c755b77a65af6e1d15b405906d98))
* **eslint:** switch to tseslint.configs.strict ([#133](https://github.com/klodr/gmail-mcp/issues/133)) ([90ea15a](https://github.com/klodr/gmail-mcp/commit/90ea15a8d83d02eaf9fb9e3f297e1957f49c7e76))
* **eslint:** switch to tseslint.configs.strictTypeChecked ([#134](https://github.com/klodr/gmail-mcp/issues/134)) ([221e729](https://github.com/klodr/gmail-mcp/commit/221e729d6666dddf91bcd36ab1efb21a0ef53404))
* **husky:** pre-push gate format+lint+typecheck+test+audit ([#131](https://github.com/klodr/gmail-mcp/issues/131)) ([0dfbe55](https://github.com/klodr/gmail-mcp/commit/0dfbe55ff54b3ac526d26d6e4de75bfa01d2fddc))
* **lockfile-lint:** fail-fast on unsupported lockfile shape ([#130](https://github.com/klodr/gmail-mcp/issues/130)) ([0857041](https://github.com/klodr/gmail-mcp/commit/085704166932daf317c9ca501ea3daf552f1a694))
* **lockfile-lint:** use npm ci + npx instead of pinned tarball ([#127](https://github.com/klodr/gmail-mcp/issues/127)) ([b5ea36b](https://github.com/klodr/gmail-mcp/commit/b5ea36ba9498efadec673cc51509d9e85ebab9d3))
* **release-please:** expose chore + ci in CHANGELOG sections ([#138](https://github.com/klodr/gmail-mcp/issues/138)) ([41e403f](https://github.com/klodr/gmail-mcp/commit/41e403f5594e65410c121809d2d5284a5f7bea2a))
* **release-please:** mint App token instead of GITHUB_TOKEN ([#128](https://github.com/klodr/gmail-mcp/issues/128)) ([5c47c0e](https://github.com/klodr/gmail-mcp/commit/5c47c0e0c7bf465ba57bab71257fe42b9a318574))

## [1.1.3](https://github.com/klodr/gmail-mcp/compare/v1.1.2...v1.1.3) (2026-05-08)


### Fixed

* **security:** aggregate supply-chain hardenings into a release ([#125](https://github.com/klodr/gmail-mcp/issues/125)) ([7acdc38](https://github.com/klodr/gmail-mcp/commit/7acdc387da8b85c0db552c055c0303c1aa4ff838))

## [1.1.2](https://github.com/klodr/gmail-mcp/compare/v1.1.1...v1.1.2) (2026-05-07)


### Changed

* bump ip-address and express-rate-limit ([#111](https://github.com/klodr/gmail-mcp/issues/111)) ([4d0c92b](https://github.com/klodr/gmail-mcp/commit/4d0c92b33bc736dfd92f0821f5a41d730c761fc3))

## [1.1.1](https://github.com/klodr/gmail-mcp/compare/v1.1.0...v1.1.1) (2026-05-07)


### Changed

* bump hono from 4.12.14 to 4.12.18 ([#113](https://github.com/klodr/gmail-mcp/issues/113)) ([e397c28](https://github.com/klodr/gmail-mcp/commit/e397c287bfc84a49178c21d2b06f81273080e18d))
* bump zod from 4.4.2 to 4.4.3 in the production-dependencies group ([#110](https://github.com/klodr/gmail-mcp/issues/110)) ([c25ceb7](https://github.com/klodr/gmail-mcp/commit/c25ceb73a882bc31ea68b565b99956a3ed98438e))

## [Unreleased]

## [1.1.0] - 2026-05-03 — Dependency refresh

### Changed

- **`zod`** 4.3.6 → 4.4.2 (production). Schemas drive every tool input/output in this repo; bumped on its own PR (#107) for independent triage. Tests 675/675 pass against the new minor.
- **`nodemailer`** 8.0.6 → 8.0.7 (production, patch).
- **`eslint`** 10.2.1 → 10.3.0 (dev, minor).
- **`typescript-eslint`** 8.59.0 → 8.59.1 (dev, patch).

Pre-empts the weekly dependabot run rather than letting it open the bumps over multiple cycles. Two PRs: dev-deps (#106) and prod-deps (#107).

## [1.0.0] - 2026-04-28 — Drafts CRUD + ergonomic wrappers (API stability cut)

The `1.0.0` cut is a **maturity / API-stability signal**, not a supply-chain step
change: every `0.x` release on npm already shipped Sigstore keyless signing
(GitHub OIDC), an SLSA in-toto attestation, and npm provenance — `1.0.0` carries
the same posture. What changes at `1.0.0` is the surface contract: the tool
catalog (Drafts CRUD complete + ergonomic `reply_to_email` / `forward_email`
wrappers + the prior security-hardening floor) is now considered the stable
v1 API, and breaking changes will move the major version going forward.

### Added

- **Drafts CRUD complete** — `list_drafts`, `get_draft`, `update_draft`, `delete_draft`, `send_draft` cover the full `users.drafts.*` surface alongside the existing `draft_email` (create). New `src/tools/drafts.ts` registrar; `update_draft` shares the RFC 822 assembly with `sendOrDraftEmail` via the new `buildEncodedRawMessage` helper in `src/email-send.ts` so the draft pipeline emits the exact same MIME bytes the create / send pipeline does. `UpdateDraftSchema` derives from `SendEmailSchema` via `.extend({ id, threadId })` so the two schemas stay in lock-step by construction (no drift). Both `update_draft` and `send_draft` run through the `requirePairedRecipients` allowlist when `GMAIL_MCP_RECIPIENT_PAIRING=true`, so an attacker cannot escape the create gate by laundering through update + `send_draft`. The `send_draft` pairing gate is **lazy**: when pairing is disabled (the default), no pre-flight `drafts.get` round-trip is paid — only the `drafts.send` call fires. Scope mapping: list/get accept `gmail.readonly` / `gmail.modify` / `gmail.compose`; update / delete require `gmail.modify`; send accepts `gmail.modify` / `gmail.compose` (per Gmail API — `gmail.send` covers `users.messages.send` but not `users.drafts.send`). `list_drafts` returns `structuredContent` with `drafts[]` + `count` + `nextPageToken` + `resultSizeEstimate`. **Rate-limit + dry-run coverage**: `update_draft` and `delete_draft` are added to the `drafts` bucket in `src/rate-limit.ts`, while `send_draft` is routed to the stricter `send` bucket alongside `send_email` / `reply_all` (a pre-staged draft must share the same anti-spam ceiling as a freshly-composed send), so the daily / monthly write quotas span the full mutation surface. All three are also added to the `WRITE_TOOLS` set in `src/middleware.ts` so they short-circuit before reaching Gmail under `GMAIL_MCP_DRY_RUN=true`. **Pairing-gate Bcc safety**: the `send_draft` pre-flight `drafts.get` uses `format: "full"` (not `metadata`) — Gmail's metadata projection can omit the `Bcc:` header, which would let an attacker stage a draft with an unpaired Bcc recipient and slip past the allowlist. `format: "full"` preserves every original header so all three of `To` / `Cc` / `Bcc` reach the `requirePairedRecipients` check. **Pairing-gate multi-header safety**: the gate now collects every repeated `To` / `Cc` / `Bcc` header instance (RFC 5322 allows duplicates and Gmail merges them when sending), so an attacker cannot stage `To: alice@allowed` + `To: mallory@evil` and have the gate inspect only the first instance. 20 new E2E tests in `src/tools/registrars.test.ts` cover each verb plus error / scope-filter / pairing-gate (both branches: enabled + disabled) / Bcc bypass / multi-header bypass / thread-header backfill paths.
- **`buildEncodedRawMessage(args)` helper** in `src/email-send.ts` — extracts the RFC 822 + base64url assembly from the body of `sendOrDraftEmail` so the `update_draft` handler can produce the exact same encoded payload the create / send paths produce. Picks the Nodemailer pipeline when `args.attachments` is non-empty, the lighter `createEmailMessage` path otherwise. `sendOrDraftEmail` itself now routes through this helper too — single-source the encoder so create / send / update remain byte-identical over future edits.
- **`reply_to_email` tool** — first-class sender-only reply. The handler fetches the source message and resolves the reply destination per RFC 5322 §3.6.2 precedence, requiring **exactly one mailbox** at each level: **`Reply-To:`** (the mailing-list pattern: From=list, Reply-To=author — replying to From would broadcast a private reply to the whole list), otherwise **`Sender:`** when the source has exactly one Sender mailbox without Reply-To, otherwise **`From:`** when no Reply-To/Sender is present and From has exactly one mailbox. Any multi-mailbox header (Reply-To, Sender, or From) without a downstream single-mailbox disambiguator → `isError` so the agent chooses explicitly. Preserves `Subject:` with a `Re:` prefix and sets `In-Reply-To` / `References` automatically before routing through `sendOrDraftEmail`. Inherits the `GMAIL_MCP_RECIPIENT_PAIRING` gate, audit-log elision, dry-run, and 60-second timeout from the existing send pipeline. Closes the gap between the broadcast-y `reply_all` and the manual `send_email` + `In-Reply-To` recipe documented in the ROADMAP.
- **`forward_email` tool** — one-call forward to a fresh recipient list. The handler fetches the source, walks its MIME tree via `extractEmailContent`, builds a Gmail-style quoted body (`---------- Forwarded message ---------` separator + From/Date/Subject/To headers + original text), prepends the optional `body` preface, and sends in a NEW thread (no `threadId` carry-over). Source-message attachments are NOT re-attached automatically — chain `download_attachment` + pass paths via `attachments` if carry-over is needed. Same gate / audit / timeout inheritance as `reply_to_email`.
- **Helpers `addFwdPrefix` + `buildForwardQuotedBody`** in `src/reply-all-helpers.ts`. `addFwdPrefix` is case-insensitive on both `Fwd:` and the Outlook `Fw:` variant; `buildForwardQuotedBody` keeps the quoted-body assembly out of the registrar so it stays unit-testable. 11 new unit tests in `src/reply-all-helpers.test.ts` plus 9 E2E tests in `src/tools/registrars.test.ts` (sender-only To, no Cc broadcast, threading headers wired, Fwd: subject, Gmail-style separator, cc/bcc on forward, no preface = no leading gap, isError on empty / multi-From, prefers Sender, prefers Reply-To over From, isError on multi-Reply-To).

## [0.30.1] - 2026-04-27 — Server → McpServer migration + tool extraction

A minor release that ships the full architectural cut-over from the
legacy `Server` + monolithic `CallToolRequestSchema` switch dispatcher
(inherited from the GongRzhe → ArtyMcLabin fork chain) to the modern
`McpServer` + per-domain `defineTool()` pattern already used by
`klodr/mercury-invoicing-mcp` and `klodr/faxdrop-mcp`. The 1300-line
switch is gone; every tool now lives in its own module under
`src/tools/*.ts`, registered through a thin `defineTool()` wrapper
that applies the OAuth scope filter at registration time so
`tools/list` is auto-emitted by the SDK without a custom handler.

This release deliberately stays on the `0.x` line — version `1.0.0`
is the very next cut, conditioned on the ergonomic wrappers
(`reply_to_email`, `forward_email`) and the Drafts CRUD landing on
main first. The `0.21 → 0.30` jump signals the size of the internal
refactor; on-the-wire tool surface, schemas, audit-log states, and
rate-limit semantics are all preserved.

The patch-level bump `0.30.0 → 0.30.1` (no `0.30.0` was ever
published to npm) absorbs a CI workflow fix that unblocked the
release: the doc-pass merge to `main` did not touch any
Docker-workflow path, so the required "Build Docker image" status
check never ran on `main` HEAD and indefinitely blocked the tag
push. Adding `workflow_dispatch` to `.github/workflows/docker.yml`
lets the same scenario be unblocked on demand on future doc-only
releases via `gh workflow run docker.yml --ref main`.

### Changed

- **`src/index.ts` rewritten from 2124 LOC to ~370 LOC** — only OAuth
  bootstrap (`loadCredentials`, `authenticate`) and the CLI entry
  point remain; everything tool-related delegates to the new
  `createServer({ gmail, authorizedScopes })` factory in
  `src/server.ts`.
- **`McpServer` replaces `Server`** as the underlying SDK type;
  `tools/list` is now auto-emitted by the SDK from the per-domain
  registrar declarations rather than served by a manual
  `ListToolsRequestSchema` handler. The scope-aware filter that
  previously gated `tools/list` is now applied at registration time
  inside `defineTool()` (ANY-of-required match — preserves the
  legacy semantics where `["gmail.readonly", "gmail.modify"]` means
  "either scope grants access").
- **Codecov thresholds restored** — `project.target: auto` /
  `patch.target: 95%` (was relaxed to `35%` / `75%` during the
  bridge while `src/index.ts` sat at 0% coverage). Global statement
  coverage is now **~98%**; `src/index.ts` stays in `ignore` because
  the remaining surface is the OAuth callback flow + the
  `getAccessToken` startup probe, which require integration runs.
- **README cleanup** — replaced the long "no third-party audit" NOTE
  block with a concise positive summary that names the divergence
  delta from upstream (130+ commits + extensive rewrite vs
  `GongRzhe/Gmail-MCP-Server`, archived 2026-03-03) and the in-tree
  review chain (CodeRabbit + dual-model Qodo Merge). The detailed
  list of hardening controls moved out of the README and stays in
  [SECURITY.md](.github/SECURITY.md) where it belongs.
- **README comparison table** — simplified: dropped the duplicate
  `GitHub repo` row (already in the column headers), the
  `CONTRIBUTING.md` and `.github/FUNDING.yml` rows (low signal — both
  visible from the repo root), and the parenthetical clutter
  (`(outdated)`, `(multi-file tsc)`, `(target node22, ES2024)`).
  Updated `Active maintenance` to reflect that the upstream is
  archived. Test count and coverage floor bumped to `631 tests` /
  `>97%` to match the post-coverage-backfill state.
- **`docs/COMPETITORS.md` snapshot refreshed (2026-04-27)** — re-ran
  the GitHub stars + forks + pushed-at sweep across the listed
  competitors. Star deltas: GongRzhe 1098 → 1097, ArtyMcLabin 118 →
  123, shinzo-labs 51 → 53, klodr/gmail-mcp now lists at 4★. Forks
  on GongRzhe upstream: 323 → 349. The "GongRzhe is dormant" line is
  reworded to "**ARCHIVED**". No new "Serious contender" emerged in
  the 4-day window; classification is unchanged. Footer
  `klodr/gmail-mcp` line updated to "First tagged version April 2026"
  (stable across future releases — no per-cut edit needed).

### Added

- **`src/server.ts` — `createServer()` factory** mirroring the
  mercury / faxdrop convention. Exports `VERSION` (hand-synced with
  `package.json` by `scripts/sync-version.mjs`).
- **`src/tools/_shared.ts` — `defineTool()` + `pullToolMeta()`** —
  the wrapping that every per-domain registrar uses. `defineTool`
  validates input args via `z.object(shape).strict()` (rejects
  unknown keys at parse time, defending against prompt-injection
  payloads that smuggle extra fields), wraps the handler in
  `wrapToolHandler` (rate-limit, audit log, dry-run,
  `<untrusted-tool-output>` sanitize fence, `structuredContent`
  lifting), and applies the OAuth scope filter at registration.
- **`src/tools/{messages,labels,filters,threads,downloads,messaging}.ts`** —
  one registrar per domain, each calling `defineTool()` per tool.
  All 26 tools migrated.
- **`src/tools/index.ts` — `registerAllTools()` barrel** wiring every
  per-domain registrar in one call from `createServer`.
- **`src/email-send.ts` — `sendOrDraftEmail(gmail, action, args)`**
  extracted from the legacy dispatcher closure. Used by `send_email`,
  `draft_email`, and `reply_all`.
- **`src/batch.ts` — `processBatches(items, size, fn)`** generic
  helper extracted from the legacy dispatcher. Used by
  `batch_modify_emails` and `batch_delete_emails`.
- **`src/gmail-headers.ts` — `extractHeaders(payload)`** moved out of
  `src/index.ts` next to its sibling `makeHeaderGetter`.
- **Test coverage backfill** — 18 new tests across
  `src/tools/messaging.ts`, `src/tools/filters.ts`,
  `src/tools/downloads.ts`, and the prompts surface. Branch coverage
  on the four registrar files went up substantially (filters.ts 67%
  → 81%, messages.ts 64% → 67%, downloads.ts 61% → 63%). Mock
  helpers gained `messageGetHttpError` / `attachmentGetHttpError` /
  `failOnIds` options to make HTTP-error and per-item-batch-failure
  branches reachable from tests. A second backfill wave covered
  `src/audit-log.ts`, `src/middleware.ts`, the registrars, and the
  recipient-pairing module; `scripts/sync-version.mjs` gained an
  18-test suite (anchored regex, partial-OAuth-keys rejection,
  non-object pkg rejection). Coverage rose from ~81 % to **~98 %
  statements / ~85 % branches** with **631 tests** total.
- **MCP `outputSchema` per tool — infrastructure** — `defineTool()`
  now accepts an optional 9th argument `outputSchema?: ZodRawShape`,
  threaded through to the SDK's `registerTool` config. `tools/list`
  advertises the schema in its `outputSchema` field so an agent can
  introspect the structured-content contract without parsing the
  textual `RETURNS:` block. The SDK validates each
  `structuredContent` payload against the schema before emitting, so
  a regression that drops a field or returns the wrong type fails at
  the MCP boundary instead of silently producing a malformed agent
  input. First-wave wiring: `download_email` (1 of 26 tools);
  `src/tools/output-schemas.ts` houses the schemas with a documented
  coverage policy. The remaining 25 tools roll out per-tool in
  follow-up PRs (each needs its actual emit shape pinned + a schema
  co-designed with the handler return type).
- **`download_email` emits explicit `structuredContent`** in addition
  to the JSON text channel — typing the result object as `as const`
  and lifting it explicitly guarantees the SDK validator sees the
  declared `downloadEmailOutputSchema` shape on every emit,
  decoupling correctness from the auto-attach best-effort heuristic.

### Fixed

- **`.github/workflows/docker.yml`** — added `workflow_dispatch` as
  a third trigger so the required "Build Docker image" status check
  can be re-run on demand against a `main` HEAD whose paths-filter
  excluded the Docker workflow (e.g. doc-only PR merges). Without
  this, a doc-only merge to `main` indefinitely blocks tag pushes
  because branch protection sees the required check as 'expected
  but absent'. Same convention as the standard CI workflows in the
  sibling klodr repos.
- **`getOrCreateLabel` returns `{ label, found }`** instead of a bare
  `GmailLabel`. The previous `result.type === "user" && result.name
  === args.name` heuristic the call site used to distinguish "found
  existing" vs "created new" was unreliable: both `findLabelByName`
  and `createLabel` return identical `Schema$Label` shapes, so every
  successful call ended up labelled "found existing". `found = true`
  on both the find-hit path AND the TOCTOU-recovery rescan after
  `DuplicateLabelError`; `found = false` only when `createLabel`
  actually ran to completion.
- **`modify_email` merges `labelIds` and `addLabelIds`** into a
  deduplicated set instead of letting the second silently overwrite
  the first. Both schema fields map onto the same Gmail-API request
  key (`addLabelIds`); a caller passing both clearly meant "all of
  these", not "use only one and discard the other".
- **`download_attachment` falls back to `attachment-${attachmentId}`**
  when the sanitized filename collapses to `""` (e.g. a hostile
  sender's `filename` attribute made entirely of NUL / control
  chars). Without this, `path.resolve(savePath, "")` would equal
  `savePath` itself and `safeWriteFile` either errors obscurely or
  attempts to clobber the jail root.

### Coverage

- 10+ new unit-test files under `src/{tools/,}*.test.ts` (server,
  defineTool, batch, email-send, gmail-headers, registrars,
  sync-version).
- **631 tests total** (was 412 on `0.21.0`).
- Global statement coverage: ~39 % → **~98 %**; branch coverage:
  baseline → **~85 %**.
- The `read_email` truncation logic (multi-byte UTF-8 safe via
  TextDecoder + trailing-FFFD trim) is now pinned by 6 dedicated
  tests including a U+FFFD-never-appears assertion.
- Codecov ignores narrowed to non-code patterns (`**/*.md`,
  `**/*.yaml`, `**/*.yml`, `**/*.json`, `.github/**`); `scripts/**`
  is now in coverage scope (gained `sync-version.test.mjs` with 18
  tests for the version-sync regex contract).

## [0.21.1] - 2026-04-26 — Security review LOW/INFO findings

A patch release closing the six LOW/INFO findings raised by the
`docker/mcp-registry` security-reviewer audit on `0.21.0`. Two findings
target the lazy-auth boot path (now ships an empty tool surface and a
clearer error class for unauthenticated calls), three close down email
input validation (RFC 5322 parser as the single source of truth across
`validateEmail`, the Zod `pair_recipient.email` schema, and the
sanitization layer extended to U+2028/U+2029), and one hardens the
OAuth callback's port handling. No breaking change. No new
dependencies. The on-the-wire `tools/list` shape only changes when
`gcp-oauth.keys.json` is missing (now `[]` instead of 26 unauthable
tools) — clients with credentials see the identical 26-tool surface
they had on `0.21.0`.

### Changed

- **Lazy-auth boot now advertises an empty tool surface on `tools/list`** — when `gcp-oauth.keys.json` is missing, `loadCredentials` creates a stub `OAuth2Client` and now also resets `authorizedScopes` to `[]`. Previously `tools/list` returned all 26 tools, none of which could authenticate — misleading to agent operators inspecting capabilities pre-auth. `src/index.ts:203`. Closes the LOW finding in the v0.21.0 security review.
- **MIME-tree walkers depth-bounded at `MAX_MIME_DEPTH = 32`** — `extractEmailContent`, `extractAttachments`, and the inline thread/list walkers in the dispatcher are now extracted to `src/mime-walkers.ts` and pass an explicit `depth` parameter. Beyond the cap, sub-parts are dropped and a structured `mime_depth_exceeded` warning is logged to stderr. Defends against pathologically nested attacker-crafted messages that would otherwise blow the V8 stack. Closes the LOW finding in the v0.21.0 security review.
- **`validateEmail` delegates to `email-addresses.parseOneAddress`** — replaces the local regex (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) with the same RFC 5322 parser used by `reply-all-helpers` and `email-export`. Single source of truth for email shape across the codebase; no more drift where one layer accepted a shape the next rejected. `src/utl.ts:255`. Closes the LOW finding in the v0.21.0 security review.
- **`sanitizeHeaderValue` strip-set extended to U+2028 / U+2029** — Unicode LINE SEPARATOR and PARAGRAPH SEPARATOR are now stripped alongside `\r\n\0`. Some downstream MIME parsers and JS string-eval contexts treat them as line breaks. `src/utl.ts:273`. Closes the INFO finding in the v0.21.0 security review.
- **OAuth callback port range-checked + `error` listener attached to `server.listen`** — the auth flow now rejects ports outside `1024-65535` up-front (privileged + invalid TCP) and surfaces `EADDRINUSE` / `EACCES` in clear via a dedicated `error` listener on the HTTP server, instead of crashing through `uncaughtException`. `src/index.ts:283`. Closes the INFO finding in the v0.21.0 security review.
- **`pair_recipient.email` schema enforces RFC 5322 shape at the Zod layer** — adds a `.refine()` that calls `email-addresses.parseOneAddress`, so malformed addresses are rejected pre-dispatch instead of bubbling out of `addPairedAddress` at runtime. Agents see a structured Zod validation error rather than a generic Error. `src/tools.ts:432`. Closes the INFO finding in the v0.21.0 security review.

## [0.21.0] - 2026-04-25 — Tool descriptions polish

A documentation-quality release. Every one of the 26 tool definitions in `src/tools.ts` is rewritten in a structured TDQS form (USE WHEN / DO NOT USE / SIDE EFFECTS / RETURNS), driven by an LLM-agent-orientation review of the Mercury runbook from Glama and cross-validated against [Anthropic — Writing Tools for Agents](https://www.anthropic.com/engineering/writing-tools-for-agents), the [MCP Tools Specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), and [SEP-1382](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1382). Two small dependency-hygiene fixes ride along (gaxios moved to devDependencies; `packageManager` and `pnpm.onlyBuiltDependencies` pinned for reproducibility on pnpm-based registries). No runtime change. No schema change.

### Changed

- **Tool descriptions adopt the TDQS pattern** — every one of the 26 tool definitions in `src/tools.ts` is restructured into explicit USE WHEN / DO NOT USE / SIDE EFFECTS / RETURNS sections. Read-only tools (10) drop the trivial `SIDE EFFECTS` line — the `read_/list_/get_/download_` prefix and the `readOnlyHint: true` annotation already encode the property machine-readably. Non-destructive write tools (8) surface persistence, idempotency, and the recipient-pairing gate. Destructive tools (8) carry explicit `PERMANENT` / `irrecoverable` / `ALWAYS confirm with user` warnings on `delete_email`, `batch_delete_emails`, `delete_label`, and `delete_filter`; modify-class tools are flagged reversible.
- **Disambiguation of overlapping read paths** — `read_email` vs `search_emails` vs `list_inbox_threads` vs `get_thread` vs `get_inbox_with_threads` vs `download_email` (six distinct read entry points) cross-referenced in the `DO NOT USE` of each. Same for `send_email` vs `reply_all` vs `draft_email`, `modify_email` vs `modify_thread` vs `batch_modify_emails`, `delete_email` vs `modify_email`-to-Trash, `create_label` vs `get_or_create_label`.
- **`gaxios` moved from `dependencies` to `devDependencies`** — `src/gmail-errors.ts:12` only uses `gaxios` as `import type { GaxiosError }`, and `tsup.config.ts` has `dts: false`, so no runtime require nor `.d.ts` is shipped to consumers. Glama / pnpm strict builds still resolve at build time (devDependencies are installed during build).
- **`packageManager` field pinned to `npm@10.9.7`** — matches the npm version bundled with Node 22.22.2 (our `engines.node` floor), so Corepack stays a no-op for default Node 22 installs and a no-cost pin elsewhere. Stops a contributor or CI runner with an older npm from regenerating a lockfileVersion 2 lockfile.
- **`pnpm.onlyBuiltDependencies: ["esbuild"]`** — pnpm-based registries (Glama, Smithery, etc.) can now build cleanly without operator-prompt for esbuild's post-install hook. Other transitive post-install scripts stay blocked.
- **README MIT badge dropped** — license is already surfaced by GitHub (sidebar, auto-detected from `LICENSE`) and npm (right rail, parsed from `package.json` `license`). The third copy in the README was noise without information.

### Added

- **`docs/ROADMAP.md` — MCP `outputSchema` per tool item** — once the `Server` → `McpServer` migration lands and a `defineTool()` wrapper replaces today's monolithic `CallToolRequestSchema` switch, extend it with an optional `outputSchema?: ZodRawShape` and write a Zod schema for each of the 26 tools (MCP spec 2025-06-18+). Lets us drop the textual `RETURNS:` block from tool descriptions and rely on a machine-readable contract instead.

## [0.20.0] - 2026-04-25 — Security release

A minor-version jump from `0.10.0` (skipping `0.11`–`0.19`) signals the
weight of hardening packed into this release: the headline is the **opt-in
recipient-pairing gate** that caps the blast radius of a prompt-injection
on `send_email` / `reply_all` / `draft_email`, joined by community-health
infrastructure, repo-root cleanup, and the npm-tarball discoverability
fixes that landed since `0.10.0`. No breaking change for legacy users
(every safety gate is opt-in via env var). `1.0.0` is reserved for the
`Server` → `McpServer` SDK migration tracked in `docs/ROADMAP.md`.

### Added

- **Recipient pairing gate** — opt-in allowlist that caps the blast radius of a prompt-injection-driven `send_email` / `reply_all` / `draft_email` call. When `GMAIL_MCP_RECIPIENT_PAIRING=true`, every `To` / `Cc` / `Bcc` address must appear in `~/.gmail-mcp/paired.json` (mode `0o600`, override via `GMAIL_MCP_PAIRED_PATH`). Manage the list via the new `pair_recipient` tool (`action: "add" | "remove" | "list"`). Feature is OFF by default; legacy users see no change. Tracked in `docs/ROADMAP.md` → v1.0.0 block.
- **Community-health files** — `.github/FUNDING.yml` (Sponsor button on the repo page, aligned with `klodr/faxdrop-mcp` and `klodr/mercury-invoicing-mcp`), `.github/SUPPORT.md` (issue-redirection page surfaced by GitHub on issue creation, with best-effort response SLOs), and `CITATION.cff` (Citation File Format metadata enabling the GitHub "Cite this repository" button). `.github/PULL_REQUEST_TEMPLATE.md` renamed to the GitHub canonical uppercase form (was `pull_request_template.md`).
- **`package.json` discoverability** — `funding` field now points at `https://github.com/sponsors/klodr` (renders as the ❤️ Sponsor button on `npmjs.com`). `CHANGELOG.md` added to the `files` allowlist so it stays in the published tarball — npm v11 dropped `CHANGELOG.md` from the always-included list, so consumers who read changelog from `node_modules/` (or auditors who don't fetch the repo) would otherwise see it disappear silently.

### Changed

- **`download_email` parallelises the Gmail metadata + raw-EML fetches** when `format: "eml"` is requested. The prior implementation awaited `format: "full"` first, then awaited `format: "raw"` serially — two sequential round-trips to Gmail for every EML download. `Promise.all` now issues both in parallel, halving the user-visible latency on EML saves. `json` / `txt` / `html` paths are unchanged — they never needed the second fetch.
- **`attachStructuredContent` pre-filters non-JSON text before `JSON.parse`** — the middleware hot-path now checks the first non-whitespace character against `{` / `[` and short-circuits when it is neither, instead of relying on `try/catch` to reject plain-prose tool responses. Equivalent semantics; cheaper on tools that do not emit JSON (read_email text, summary-style outputs). `src/middleware.test.ts` contract unchanged.
- **Three error-surface catches in `src/index.ts`** (`send_email` attachments logging, `download_email`, `download_attachment`) now consume `asGmailApiError` from `src/gmail-errors.ts` instead of open-coding `error instanceof Error ? error.message : String(error)`. User-facing failure messages now include the Gmail HTTP status when available (`"Failed to download email (HTTP 404): Message not found"`), matching the pattern already in `src/label-manager.ts` and `src/filter-manager.ts`.
- **Dotfile alignment with sibling klodr/* repos** — adds `.env.example` documenting all environment variables (`GMAIL_OAUTH_PATH`, `GMAIL_CREDENTIALS_PATH`, `GMAIL_MCP_AUDIT_LOG`, `GMAIL_MCP_AUDIT_LOG_VERBOSE`, `GMAIL_MCP_PAIRED_PATH`, `GMAIL_MCP_RECIPIENT_PAIRING`). Removes `.npmignore` — `package.json` `files` is in whitelist mode (`["dist","README.md","LICENSE","CHANGELOG.md"]`), which makes `.npmignore` ignored by npm; the file was misleading since changes to it had no effect on the published tarball.
- **Repository structure cleanup** — community-health files (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`) moved to `.github/`, and general documentation (`ROADMAP.md`, `ASSURANCE_CASE.md`, `CONTINUITY.md`) moved to `docs/`. Internal links updated across `README.md`, `socket.yml`, `codecov.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/feature_request.yml`, `.github/workflows/verify-release.yml`, `docs/COMPETITORS.md`, `docs/ASSURANCE_CASE.md`, `docs/CONTINUITY.md`, and `src/{index,sanitize,gmail-errors}.ts`. The repository root now keeps only `README.md`, `LICENSE`, `CHANGELOG.md`, `llms-install.md`, `CITATION.cff`, and project-config files. No behaviour change; GitHub still resolves the community files at their new canonical locations.

## [0.10.0] - 2026-04-23

### Fixed

- **CodeQL Code Scanning alert #28** (`src/sanitize.ts`) — the control-character stripping regex now compiles via `new RegExp(<string>)` with explicit `\uXXXX` escapes, rather than a literal regex with raw high-bit codepoints. Functionally identical, but the literal form tripped `js/overly-large-range` on CodeQL's scanner because the UTF-8 sequences read as an unbounded range byte-for-byte. No runtime behaviour change; same control/zero-width/BiDi set covered. Mirrors the fix landed on `klodr/mercury-invoicing-mcp` PR #75.

### Changed

- **Node.js floor pinned to exact `>=22.22.2`** (was `>=22.22`, originally `>=22.11`). The previous `>=22.22` range accepted `22.22.0` and `22.22.1`, which predate the seven CVEs fixed in `22.22.2` (two high-severity: TLS/SNI callback handling and HTTP header validation; three medium, two low). Pinning to the exact patch closes the gap so a fresh `npm install` cannot land on a pre-CVE runtime. Aligned with `klodr/faxdrop-mcp` (shipped in PR #71), `klodr/mercury-invoicing-mcp`, and a private MCP server. Also updates `SECURITY.md` "Supported runtimes", `llms-install.md` prerequisite, and `.github/dependabot.yml` `@types/node` major-clamp comment.

### Fixed

- **60-second hard timeout on every Gmail API call** — `google.options({ timeout: 60_000 })` is now applied before the `gmail` client is constructed, so every `gmail.users.*` call inherits the cap via gaxios. Without this, a slow Gmail response would hang the MCP stdio session with no way for the client to recover short of killing the process (v0.10.0 parity item — mercury has a 30 s cap at `src/client.ts:72`, faxdrop relies on upstream response headers). **60 s rather than 30 s** because gmail has two slow-path surfaces mercury lacks: a 25 MB attachment upload on `send_email` (base64-encoded + single POST) routinely pushes past 30 s on a mid-tier mobile uplink, and non-US clients add 200–500 ms per round-trip compounded across gaxios's internal redirects. The ceiling is tunable further via the `GMAIL_MCP_TIMEOUT_MS` env var for mailboxes where a single `messages.list` with a heavy `q:` legitimately runs long.

### Added

- **Codecov Test Analytics wiring** — vitest emits a `test-results.junit.xml` alongside its default human reporter, and CI uploads it via `codecov/codecov-action@v6.0.0` (pinned by SHA) invoked with `report_type: test_results`. Gives us the "Tests" dashboard on codecov.io: per-suite flaky-test detection, slowest tests, per-test failure history. Upload runs only on the Node 22 matrix leg with `if: ${{ always() && matrix.node == '22' && !cancelled() }}` so failed test runs still surface the report (where flaky-test data is most useful) while cancelled workflows don't push phantom results. XML file is in `.gitignore` and absent from `package.json#files` — it never ships to npm. Mirrors the wiring already shipped in sibling repos `klodr/mercury-invoicing-mcp` (v0.9.2) and `klodr/faxdrop-mcp` (v0.3.8).
- **`src/middleware.ts` — extracted rate-limit + audit-log helper** (`wrapToolHandler`). Mirrors the design already shipped in `mercury-invoicing-mcp/src/middleware.ts:359` and `faxdrop-mcp/src/middleware.ts:203`. The helper preserves the observable audit trail of the current inline wiring in `src/index.ts` (three terminal states: `ok`, `error`, `rate_limited`) and the `mcp_safeguard` / `mcp_rate_limit_*_exceeded` error-payload shape, so the wire-up PR can be reviewed as a pure structural refactor on top of an already-merged and tested helper. Unblocks the v0.10.0 parity layers (`AbortSignal.timeout`, `sanitizeForLlm` fence, dry-run, `structuredContent`) without having to duplicate glue code in every switch case. Covered by 6 unit tests in `src/middleware.test.ts`.

## [0.9.2] - 2026-04-23

### Changed

- **Node.js floor tightened to `>=22.11`** (was `>=22`). `22.11.0` is the LTS-tagged entry point for the Node 22 "Jod" line (October 2024); the previous `>=22` would have accepted the pre-LTS `22.0`–`22.10` releases which predate the LTS designation. Aligned with the sibling repos `klodr/faxdrop-mcp` and `klodr/mercury-invoicing-mcp`, all moving to the same floor.
- `.github/dependabot.yml` `@types/node` major-version-clamp comment aligned to the new `>=22.11` floor.
- `llms-install.md` prerequisite updated to **Node.js ≥ 22.11**.
- `SECURITY.md` "Supported runtimes" section updated to state `Node.js ≥ 22.11` with the LTS-tag rationale.

### Added

- **`.npmrc` with `engine-strict=true`** — aligns with sibling repos `klodr/faxdrop-mcp` and `klodr/mercury-invoicing-mcp`. The manifest's `engines.node: >=22.11` is enforced as a hard `npm install` failure rather than a soft warning, so someone trying to install under Node 20 sees a blocking error instead of the package installing silently and crashing at runtime on an ES2024 intrinsic. No effect on consumers who already run Node 22+.
- **`read_email` now respects Gmail's 102 KB clip threshold** (upstream GongRzhe#33). Previously a multi-MB newsletter body was returned verbatim and blew past the 25k-token MCP response cap, making the tool unusable on Gmail content of that size. The handler now clips the body at 102 KB (104 448 bytes, matching Gmail's own web-UI threshold) and emits the `[Message clipped — N KB more. Gmail clips at 102 KB in its own UI. Call download_email(…) for the full payload …]` marker so an agent has a concrete next step.

  Three new optional parameters on `ReadEmailSchema`:
  - `format`: `"full"` (default) / `"summary"` (500-byte cap, no attachments) / `"headers_only"` (no body, no attachments).
  - `maxBodyLength`: byte cap, default `104448` (102 KB), max `1048576` (1 MB), set to `0` to disable. Coerces from stringified digits for strict-JSON clients.
  - `includeAttachments`: `true` by default; drop the metadata list when you know the message has many attachments and you don't want them in the response.

  Truncation slices on a UTF-8 byte boundary and drops any trailing replacement character so a truncated emoji or accent doesn't leave a stray U+FFFD.

### Fixed

- **`delete_email` / `batch_delete_emails` required scope corrected to `mail.google.com`** (upstream GongRzhe#47). The two tools were gated on `gmail.modify`, but the Google API `users.messages.delete` endpoint specifically rejects `gmail.modify` with HTTP 403 "Insufficient Permission" — only the legacy `mail.google.com` scope authorizes permanent delete (`gmail.modify` stops at moving to Trash). The bug was silently carried from upstream: the tool was advertised to LLMs but every invocation failed at Google. Users who need permanent delete now authenticate with `--scopes=mail.google.com,gmail.settings.basic` (or add `mail.google.com` to their existing scopes). Users who don't need it keep the default `gmail.modify` floor and the two delete tools are correctly filtered out of the registered tool list at startup.
- **`SCOPE_MAP` gained `mail.google.com`** pointing to the legacy bare URL `https://mail.google.com/` (the only Google scope not served under `https://www.googleapis.com/auth/…`).
- **Outgoing `From:` header now carries the display name** (upstream GongRzhe#77). When the caller doesn't pass an explicit `from`, `send_email` / `draft_email` / `reply_all` resolved it to the literal string `"me"` which Gmail accepts on the envelope side but renders as a bare email address in the recipient's inbox — `bob@example.com` instead of `Bob Smith <bob@example.com>`.

  The new `src/sender-resolver.ts` module resolves a proper `"DisplayName <email>"` once per gmail-client instance via `users.settings.sendAs.list` (falls back to `users.getProfile` on `gmail.send`-only scope, then to the old `"me"` sentinel as a last resort). Result is cached in a WeakMap keyed by the client, so two gmail clients signed in to different accounts in the same process never cross-contaminate (Qodo flagged the original module-level cache on PR #42 as multi-account unsafe). A second WeakMap dedups concurrent cold-cache calls so three parallel sends on a fresh client share one `sendAs.list` round-trip instead of each firing their own. The `"me"` sentinel is intentionally NOT cached so a process that re-auths that client to a broader scope picks up the display name on the next send without a restart.
- **Tool arguments now tolerate JSON-stringified values from strict-JSON MCP clients** (upstream GongRzhe#95 / #96). Some MCP clients — the Claude Code SDK is the one the upstream issues are written against — serialize tool parameters strictly as JSON, so an `array` field arrives as the literal string `'["a","b"]'` and a `number` field as the digit string `"10"`. Bare `z.array(...)` / `z.number()` schemas then reject the call with "Expected array, received string" and the tool becomes unusable from that client.

  Every array-typed field (`to` / `cc` / `bcc` / `attachments` / `labelIds` / `addLabelIds` / `removeLabelIds` / `messageIds` across send, modify, batch-modify, batch-delete) now accepts either a native array or a JSON-stringified array literal (the string must start with `[` to trigger the `JSON.parse` fast-path — a plain comma-separated list like `"foo,bar"` still surfaces Zod's "expected: array" error, which is more useful to the caller than an opaque "Unexpected token" from a parse attempt). Every numeric field (`maxResults`, `batchSize`, `maxBodyLength`) now uses a scoped `coerceInt(…)` helper that rescues stringified digits (`"10"` → `10`) but — unlike `z.coerce.number()` — does NOT silently widen `true`/`false`/`null`/`[]` into `1`/`0`/`0`/`0`. Non-string non-number inputs fall through to `z.number().int()` and surface the expected "Expected number" error (Qodo finding on PR #40).

  **Tightening notes on byte-size fields (Qodo re-raise + CR re-raise)**: `CreateFilterSchema.criteria.size` and `CreateFilterFromTemplateSchema.parameters.sizeInBytes` now use `coerceInt({ min: 0 })` instead of the prior `z.coerce.number()`, so they reject non-integer and negative inputs (e.g., `1024.5`, `-1`). Gmail filter byte counts are always non-negative integers — a caller sending a float or negative was already shipping garbage to the Gmail API — but the schema surface is technically stricter now. Regression tests added in `src/tools-coercion.test.ts`.

  **Intentional limits of `coerceInt`** (not deemed regressions): `"1e3"` (scientific notation) and `"0xA"` (hex) are rejected by the stricter `^-?\d+$` preprocess regex. A strict-JSON client serialising a number always emits its decimal form (`1000`, not `"1e3"`), so the coercion surface is narrowed deliberately to decimal-digit strings. Malformed JSON array strings that start with `[` (e.g., `"[invalid"`) fall through to Zod's "expected array" error rather than surfacing the `JSON.parse` exception — this keeps the error shape consistent with the non-stringified case and avoids an "Unexpected token" that would confuse a caller who never intended JSON encoding.

  Regression tests in `src/tools-coercion.test.ts` pin the new behaviour so a future refactor dropping the helpers back to `z.array(...)` / `z.number()` fails immediately.
- **HTML-fallback marker is now consistent across all three reading surfaces** (Qodo finding on PR #41). When `pickBody` falls back to the HTML part (empty text, placeholder stub, or text-much-shorter-than-html heuristic), `read_email` prepends a `[Note: This email is HTML-formatted. Rendering the HTML body because the plain-text part was empty or a placeholder stub.]` marker so the LLM can calibrate its parsing. Before this fix, `get_thread` and `get_inbox_with_threads` used the same `pickBody` heuristic but silently returned the HTML body with no marker — an agent reading a thread saw different output shape for the same underlying message depending on which tool it called. Both handlers now use the new `pickBodyAnnotated` helper from `src/utl.ts` which bakes the marker in; the marker string itself is exported as `HTML_FALLBACK_NOTE` so a future change is a single-line edit. The placeholder-detection regex also accepts smart-apostrophe `can’t` (U+2019) alongside the straight `can't` (U+0027) form (CR nitpick on PR #41).

## [0.9.1] - 2026-04-22

Single focus: move the whole toolchain off Node 20 ahead of its 2026-04-30 end-of-life. Not a feature release — the `dist/index.js` behaviour is unchanged versus 0.9.0.

### Changed (BREAKING)

- **Node.js floor: `>=22`** (was `>=20.11`). Node 20 reaches end-of-life on 2026-04-30; keeping the floor there would ship 0.9.0-era packages on an unmaintained runtime the day after. Node 22 is in Maintenance LTS through 2027-04-30, which gives a year of headroom before the next cadence bump.
- **Compile target: `ES2024`** (was `ES2022`). Node 22 implements the full ES2024 surface (`Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, iterator helpers, etc.) — the TypeScript `target` and `lib` now match, so stdlib additions don't need polyfills.
- **Bundle target: `tsup target: node22`** (was `node20`). Without this the bundler was still down-levelling Node 22 intrinsics (WebCrypto globals, `AbortSignal.any`) and the shipped `dist/index.js` wasn't actually taking advantage of the higher floor we just set.

### Changed

- `@types/node` bumped from `^20.19.39` to `^22.19.17` so the TypeScript definitions line up with the runtime floor.
- CI matrix dropped Node 20 — builds now run on Node 22 + 24. The coverage-upload step (Codecov) moved from Node 20 to Node 22.
- Release and verify-release workflows set up Node 22 (`setup-node node-version: "22"`).
- Dockerfile base image pinned to `node:22-alpine@sha256:8ea2348b068a9544dae7317b4f3aafcdc032df1647bb7d768a05a5cad1a7683f` (digest resolved via Docker Hub API at release time).
- `package-lock.json` refreshed via `npm update` — minor bumps within existing carets (`typescript-eslint` 8.58 → 8.59, etc.), no semver-major shifts.

### Added

- `.nvmrc` with `22` so `nvm use` in a fresh checkout matches `engines.node` and the CI matrix without guessing.
- `SECURITY.md` gained a **Supported runtimes** section stating the Node 22 floor and the LTS window. Existing "Verifying releases (once v1 is out)" section retitled to "Verifying releases" — v0.9.0 being already on npm, the future tense no longer applies.
- `ROADMAP.md` item **Node.js 22 migration** ticked off; **Optional audit log** also removed (shipped in 0.9.0 as `GMAIL_MCP_AUDIT_LOG`).
- README comparison-table tweaks: Node-floor cells marked ❌/❌/✅ for readability, published-on-npm cells deduplicated (package names were already in the GitHub-repo row), statement coverage refreshed to `>45%` (was `>42%`), `tsup` ESM-bundle cell now notes the `node22` + `ES2024` target.
- Issue-template `bug_report.yml` / `dependabot.yml` / `CONTINUITY.md` / `ASSURANCE_CASE.md` scrubbed of stray Node 20 / `20.11` references.

## [0.9.0] - 2026-04-22

First tagged release of `klodr/gmail-mcp`. Sets a high version floor to reflect
the hardening and test maturity accumulated post-fork; 1.0.0 is reserved for
the pending `src/index.ts` handler extraction that unblocks real coverage on
the 25-tool dispatcher (tracked in `ROADMAP.md`).

### Added

#### Security boundaries

- **Attachment jail** (`GMAIL_MCP_ATTACHMENT_DIR`, default `~/GmailAttachments/`, mode `0o700`). Every attachment path passed to `send_email` / `draft_email` / `reply_all` is `realpath`-canonicalized and rejected if it escapes the jail. Symlink-to-outside is rejected. Closes the headline prompt-injection exfiltration vector (a crafted inbound email instructing the agent to attach `~/.ssh/id_rsa` etc.).
- **Download jail** (`GMAIL_MCP_DOWNLOAD_DIR`, default `~/GmailDownloads/`, mode `0o700`). `download_email` and `download_attachment` write exclusively inside this directory. The leaf is opened with `O_NOFOLLOW` so a pre-existing symlink at the destination cannot be used to escape. Post-`mkdir` the resolved path is re-verified against the jail root (TOCTOU defense).
- **Outbound email cap** — `send_email` (and the `reply_all` variant) is now hard-limited to **400 emails/day and 6000/month per install**. An attempt beyond the cap is rejected locally with a `retry_after` hint rather than ever reaching Gmail, so a prompt-injected agent cannot quietly burn the account's Gmail send quota (2000/day for standard accounts, 500/day for trial) before the operator notices.
- **Per-bucket write rate limiter** (`GMAIL_MCP_RATE_LIMIT_<bucket>=D/day,M/month`, kill-switch `GMAIL_MCP_RATE_LIMIT_DISABLE=true`). The send cap above is the headline case; the full default matrix is `send` 400/6000, `delete` 200/2000, `modify` 500/5000, `drafts` 300/3000, `labels` 50/500, `filters` 20/200 — every write verb has its own bucket so a loop on one doesn't eat the budget of another. State persisted in `GMAIL_MCP_STATE_DIR/ratelimit.json` (mode `0o600`). The retry-after value is computed via `Math.min` over the window to stay correct across concurrent processes.
- **Opt-in redacted JSONL audit log** (`GMAIL_MCP_AUDIT_LOG=/abs/path/audit.jsonl`, mode `0o600`). Every tool call is appended with redacted args; keys on an allowlist pass through, everything else is elided with a length marker, credentials are replaced with `[REDACTED]`. Off by default.
- **Zod schema bounds**: `SearchEmailsSchema.maxResults` ≤ 500, `ListInboxThreadsSchema.maxResults` ≤ 500, `GetInboxWithThreadsSchema.maxResults` ≤ 500 (≤ 100 when `expandThreads=true`), `Batch*EmailsSchema.messageIds` ≤ 1000, `Batch*EmailsSchema.batchSize` ≤ 100. Blocks resource-exhaustion requests.
- **`GmailIdSchema = z.string().min(1).max(256).regex(/^[A-Za-z0-9_-]+$/)`** applied to every Gmail ID field (`messageId`, `threadId`, `labelId`, `attachmentId`, `filterId`, array variants) in `src/tools.ts`. Blocks megabyte-sized IDs that would burn a round-trip and leak their prefix through the batch-error logger.
- **Cryptographic MIME boundary**: `createEmailMessage` uses `crypto.randomBytes(16).toString('hex')` instead of `Math.random().toString(36)`. A crafted body cannot collide with the boundary and inject synthetic headers.
- **`safeWriteFile`** switched from `O_CREAT | O_TRUNC` to `O_CREAT | O_EXCL`, preventing a silent overwrite of a user file sharing a name with an incoming attachment. New `onCollision: "error" | "suffix"` option; `download_email` / `download_attachment` handlers opt into `"suffix"` which appends ` (1)`, ` (2)`, … like browsers do.
- **`createEmailWithNodemailer`** now runs every user-supplied header value through `sanitizeHeaderValue` (from/to/cc/bcc/subject/inReplyTo/references). Previously the attachment path delegated CRLF sanitization to nodemailer; in-tree enforcement means a nodemailer regression cannot silently reopen the injection vector.

#### Protocol surface

- **6 user-facing slash commands / prompts** for common inbox flows (`unread-emails`, `unread-stale`, `inbox-reclass`, `detect-phishing`, `detect-spam`, `unread-triage`). Registered via `server.registerPrompt` with Zod-validated argument schemas.
- **MCP Registry manifest** (`server.json`) so the server is discoverable via the MCP Registry index. `scripts/sync-version.mjs` keeps `server.json`, `package.json`, and the `Server(...)` literal in `src/index.ts` in lock-step.
- **`llms-install.md`** — generic, client-agnostic install guide meant to be read by an AI assistant installing this MCP on a user's behalf.

#### Supply-chain & release

- **Sigstore-signed `dist/index.js` + SLSA in-toto attestation** on every release tag; npm publishes with provenance.
- **SBOMs on every release**: SPDX 2.3 and CycloneDX 1.5, each uploaded as a Sigstore bundle so auditors can verify the bill-of-materials came from this repo's release workflow and nothing else.
- **Single-file `tsup` ESM bundle** — smaller tarball, easier Sigstore verification than a `tsc` tree.
- **OpenSSF Scorecard** weekly scan + badge.
- **Socket Security** supply-chain alerts on every PR.
- **CodeRabbit** assertive reviews on every PR.
- **Qodo Merge dual reviewer** workflow — `qodo-ai/pr-agent@v0.34` pinned by SHA, two parallel jobs running DeepSeek R1 (reasoner) + Gemini 3.1 Pro Preview (thinking). Triangulates CR's GPT lineage with two independent model families. Skips drafts and fork PRs; 15-min timeout; `persistent_comment=false` so each model's review lands in its own comment.
- **CodeQL Advanced** (`javascript-typescript` + `actions` categories).
- **Dependabot** watching `npm` and `github-actions` ecosystems.
- **Shell-injection-safe GitHub Actions workflows** across the board.
- **Docker build workflow** (`docker.yml`) — `Dockerfile` kept in-tree alongside the `npx` install path; the ROADMAP's Node-22 migration step pins a Dockerfile digest as part of its scope.
- `CODEOWNERS`, issue and pull-request templates, `.github/FUNDING.yml` (GitHub Sponsors, Patreon, Ko-fi), matching README badges.

#### Test surface

- **Statement coverage more than doubled vs. the parent fork**: 16.14% on `ArtyMcLabin/Gmail-MCP-Server` (97 tests) → **>42%** here (260+ tests), and the absolute number moves in lock-step — `vitest.config.ts` now forces `coverage.include: ["src/**/*.ts"]` so untested files register as 0% instead of being silently excluded by v8 and inflating the headline number.
- Unit and property tests added for `gmail-errors.ts`, `scopes.ts`, `label-manager.ts`, `filter-manager.ts`, `rate-limit.ts`, `audit-log.ts`, `prompts.ts`.
- **Fast-check property-based fuzz suite** on the redaction / sanitizer paths.
- **Hardening-specific test file** covering jails, CRLF, `O_EXCL` / `O_NOFOLLOW`, boundary crypto.
- TOCTOU-safe file reads in rate-limit + audit-log tests via `openSync + fstatSync + readSync` on a single fd (closes a CodeQL class).

#### Documentation

- **`SECURITY.md`** — detailed threat model, OAuth-keys `0o600` guarantee, `safeWriteFile` no-silent-overwrite behaviour.
- **`CONTRIBUTING.md`**, **`CONTINUITY.md`**, **`ASSURANCE_CASE.md`**, **`ROADMAP.md`**.
- README rewritten: concise intro, 3-way comparison table against the upstream forks with explicit security-feature ticks, `Safeguards` table documenting every env var, upstream fork history moved to a trailing `## History` section. Now annotates each Node.js floor with LTS/EOL status and surfaces statement coverage.

### Changed (BREAKING)

- **Node.js floor: `>=20.11`** (was `>=14`). Node 18 is past EOL; the 20.11 floor is required by `import.meta.dirname` in the ESLint config. Bump to Node 22 tracked in `ROADMAP.md` (Node 20 EOL 2026-04-30).
- **Build tool**: `tsc` → `tsup` (single-file ESM bundle to `dist/index.js`).
- **Linting**: ESLint flat config (`eslint.config.js`) with `typescript-eslint`'s `recommendedTypeChecked` preset. Prettier for formatting.
- `console.log` on the stdio transport path replaced with `console.error` (JSON-RPC framing runs over stdout; any stdout write corrupts the transport).

### Removed

- Inherited `CLAUDE.md` + `.claude/skills/` (ArtyMcLabin's internal SOP, not applicable to `klodr/`).
- `setup.js`, `Gmail-MCP-Server_Claude.ico`, `Gmail-MCP-Server_Claude.ps1` (Claude-Desktop-specific installer scaffolding from the original upstream, not used by this fork).
- `filter-examples.md` (examples absorbed into README Tools section).
- `.github/workflows/close-stale-pr-19.yml` (dead workflow from the ArtyMcLabin chain).

### Security

- Closes `@ArtyMcLabin#28` class of concern: attachment exfiltration via prompt injection on write tools.
- Mitigates a minor header-injection vector via `Math.random` boundary collision (theoretical, not exploited in the wild).
- Addresses a credential-leak path in `loadCredentials`: previously logged the full `Error` object, whose `JSON.parse` failure message could carry a snippet of a partially-corrupted OAuth file including `client_secret`. Now logs `error.message` only.
- Adds a copy-mode enforcement for OAuth keys: `fs.copyFileSync(localOAuthPath, OAUTH_PATH)` is now followed by `chmodSync(OAUTH_PATH, 0o600)`. `copyFileSync` preserves the source mode, so a user-provided `gcp-oauth.keys.json` with `0o644` would have kept that mode in `~/.gmail-mcp/`. Aligns with the `0o600` guarantee already held for `credentials.json`.
- Bumps the Node floor away from the EOL Node 18 line.

---

This repository is a fork of [GongRzhe/Gmail-MCP-Server](https://github.com/GongRzhe/Gmail-MCP-Server) via [ArtyMcLabin/Gmail-MCP-Server](https://github.com/ArtyMcLabin/Gmail-MCP-Server). Pre-fork changelog is not reproduced here — see the upstream history and the acknowledgments in the README.

[Unreleased]: https://github.com/klodr/gmail-mcp/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/klodr/gmail-mcp/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/klodr/gmail-mcp/compare/v0.30.1...v1.0.0
[0.30.1]: https://github.com/klodr/gmail-mcp/compare/v0.21.1...v0.30.1
[0.21.1]: https://github.com/klodr/gmail-mcp/compare/v0.21.0...v0.21.1
[0.21.0]: https://github.com/klodr/gmail-mcp/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/klodr/gmail-mcp/compare/v0.10.0...v0.20.0
[0.10.0]: https://github.com/klodr/gmail-mcp/compare/v0.9.2...v0.10.0
[0.9.2]: https://github.com/klodr/gmail-mcp/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/klodr/gmail-mcp/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/klodr/gmail-mcp/releases/tag/v0.9.0
