# CODEVERSE — Execution tracker

This tracker follows the approved comprehensive change plan, with one user-requested addition: a dedicated AI-service stage immediately before the original final security, privacy, and release stage.

## Decisions confirmed by the owner
- Primary brand: turquoise across dark and light themes.
- Learner-facing UI: simple Egyptian Arabic; lesson explanations, definitions, and exam questions: simplified formal Arabic.
- Curriculum: use CODEVERSE-authored learning content. Do not reproduce the scanned Ministry book pages; link to the official Ministry library instead.
- Local-first: learner profile, progress, study data, and backups remain on-device. Any operation that sends source code or files to the AI service must be reviewed in the AI stage.
- AI service: do not alter provider, Worker, prompt architecture, limits, or outbound-data behavior until the owner is reminded and the separate AI-stage discussion is completed.

## Execution rules
1. Work on `agent/codeverse-teal-egyptian-ui`; do not commit directly to `main`.
2. A stage is complete only after its required automated checks pass and the remaining manual/device checks are listed.
3. Keep the draft PR open for owner review. Do not merge, publish, or deploy without explicit approval.
4. Do not remove legacy book context that is still used by the AI citation flow until the dedicated AI stage is discussed and the replacement flow is verified.

## Stage status

| Stage | Scope | Status | Evidence / outstanding work |
|---|---|---|---|
| 0 | Critical fixes | In progress | Name-only local profile with optional any-provider email; Android backup disabled; DUMP permission removed and release APK gate added; web service worker excluded from native APK assets; release signing-key path and secret validation corrected. Signed release APK build passed, including signature, non-debuggable, no-secret, no-DUMP and 60 MB checks. Full emulator matrix on Android 23/29/34/35 passed on commit `97bd9c3`; repeat matrix is running for the newest commit. AI endpoint rate limiting, origin/device checks, and cost controls are intentionally deferred to the separate AI stage. |
| 1 | Identity and design | In progress | Turquoise roles now drive dark/light theme, browser metadata, launcher accent, share cards, and startup progress. Small tokenized type is at least 14px. Continue auditing native splash assets, contrast, component states, and all remaining accent usages. |
| 2 | Language and copy | In progress | Key home, navigation, profile, search, and curriculum-guide copy changed to Egyptian Arabic. Sidebar now shows the actual package version. Remaining UI strings need a systematic audit; lesson and exam content remains simplified formal Arabic. |
| 3 | Navigation and home | In progress | Sidebar and More menu grouped by task; home prioritizes Baccalaureate, learning, and challenges; existing resume and Due Today components remain visible; search now targets authored lessons and can open Baccalaureate lessons directly. Verify offline first-launch search and tighten the Today card hierarchy. |
| 4 | Feature-by-feature work | In progress | All 42 incomplete common-mistake sections are now written per lesson; validator reports 272/272 ready. Custom local flashcards are integrated with spaced repetition, due counts, study-plan marks and backup-merge tests; weak-topic exam feedback and lesson links are implemented; defensive incident/risk rules are extracted and tested. Pyodide is bundled under the verified nested asset path and runs in Chromium with external requests blocked. Code Studio and lesson JavaScript runners share a network-disabled Worker guard. Added explicit local-data deletion across app IndexedDB/quarantine and the separate assistant database (threads, consent, device ID), with confirmation and tests. The progress backup intentionally does not include assistant conversations; that behavior remains reserved for the AI-stage discussion. Remaining: systematic acceptance of every curriculum task, Baccalaureate part two, editor diagnostics, and physical-device backup/restore/delete checks. |
| 5 | Performance and package size | In progress | Actual signed APK measured at 26.9 MB (28,237,513 bytes) on the completed release run, below the 60 MB release gate. The earlier 15 MB target is not met because the offline Pyodide runtime is bundled; do not remove it or switch to a CDN without an owner-approved change. Production build separates the 3.57 MB TypeScript compiler into an on-demand chunk and lazily loads Code Studio. Next: measure first-open/startup and identify removable maps/docs or duplicate assets without weakening offline support. |
| 6 | Accessibility | In progress | CI axe checks pass in dark/light themes across the main screens; the latest CI also adds the Privacy deletion dialog to axe and checks its accessible title, description and actions. Icon-only button names, reduced-motion handling and exam announcements have unit checks. Android accessibility-tree tab-order assertion compares horizontal RTL positions (so wrapped labels do not cause false failures); Android 23/29/34/35 matrix passed on `cec2388`. Still check 48dp targets, 4.5:1 text contrast, TalkBack flows, 200% text scaling, and keyboard/focus behavior on physical devices. |
| 7 | AI service (added at owner request) | Not started — discussion required | Before any change, remind the owner and agree on the five-mode UX, streaming, local conversation history, daily limit visibility, clipboard behavior, upload/code consent, local-only boundaries, abuse controls, and how original curriculum replaces scanned-book context. Do not change the Worker/provider before this discussion. |
| 8 | Final security, privacy, and release (original final stage) | Not started | Arabic privacy policy; clear disclosure before outbound code/files; current Android target-SDK review; release artifact and signing verification; crash reporting only with consent; final permissions/data-safety review; device testing; release notes. Distribution target (APK vs AAB/Play) must be confirmed before release. |

## Current verified content inventory
- 14 programming/technology tracks and 238 authored language lessons.
- 14 authored Baccalaureate lessons and 20 cyber-security lessons.
- Content validator reports 388 assessment questions and 272 of 272 lesson/items ready; the 42 previously incomplete language lessons now include three lesson-specific common mistakes each.
- Validator still reports a coverage warning: 258 lessons have fewer than five questions (target is five per published lesson); the readiness score does not hide this assessment-coverage gap.
- The 95 scanned Ministry page images and extracted text are still present because the existing AI citation flow depends on page context. The Baccalaureate page tab and general search have been redirected to CODEVERSE-authored lessons and an official Ministry link; legacy AI citation assets are not yet removed.

## Latest verification checkpoint
- CI on commit `cec23884984432f4d0a547bfe0a20d7f9bc32be2` passed TypeScript, unit tests (including full-delete tests), web build, preview-frame execution, offline Python runtime execution in Chromium, axe in both themes, AI Worker request-handling tests, and Wrangler dry-run packaging. The AI Worker was not deployed or changed. The latest commit `f8fa1fbd8b20d822808520c90d362f620c0e3983` adds automated axe coverage for the privacy deletion dialog; that CI run is still in progress.
- Android signed Release build and all four emulator jobs passed on commit `cec23884984432f4d0a547bfe0a20d7f9bc32be2` (API 23, 29, 34 and 35). A repeat build/matrix is running for the latest accessibility-script commit.
- APK measured 26.9 MB (28,237,513 bytes) in that completed release run; certificate matched, `debuggable=false`, no DUMP permission, no packaged secrets, and under the 60 MB budget.
- No merge, production deployment, or release distribution has been performed.

## Current working location
- Branch: `agent/codeverse-teal-egyptian-ui`
- Draft PR: https://github.com/mohameddrado3-stack/CODEVERSE/pull/38
- Base: `main` (no merge or deployment performed).
