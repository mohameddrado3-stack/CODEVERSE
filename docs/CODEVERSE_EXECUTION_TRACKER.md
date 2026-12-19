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
| 0 | Critical fixes | In progress | Name-only local profile with optional any-provider email; Android backup disabled; DUMP permission removed and release APK gate added; web service worker excluded from native APK assets; release signing-key path and secret validation corrected. Still verify signed APK workflow end-to-end. AI endpoint rate limiting, origin/device checks, and cost controls are intentionally deferred to the separate AI stage. |
| 1 | Identity and design | In progress | Turquoise roles now drive dark/light theme, browser metadata, launcher accent, share cards, and startup progress. Small tokenized type is at least 14px. Continue auditing native splash assets, contrast, component states, and all remaining accent usages. |
| 2 | Language and copy | In progress | Key home, navigation, profile, search, and curriculum-guide copy changed to Egyptian Arabic. Sidebar now shows the actual package version. Remaining UI strings need a systematic audit; lesson and exam content remains simplified formal Arabic. |
| 3 | Navigation and home | In progress | Sidebar and More menu grouped by task; home prioritizes Baccalaureate, learning, and challenges; existing resume and Due Today components remain visible; search now targets authored lessons and can open Baccalaureate lessons directly. Verify offline first-launch search and tighten the Today card hierarchy. |
| 4 | Feature-by-feature work | Not started as a full stage | Existing modules must be audited against the plan: lesson template/automatic exercise checks; spaced-repetition due queue and custom terms; editor parser, mobile symbols, ZIP transfer and storage; defensive cyber labs; exam weakness feedback; Baccalaureate part two; study-plan notifications; achievements; full local backup/restore and delete-all. Do not claim these complete from their presence alone. |
| 5 | Performance and package size | Not started | Measure production APK/AAB and web bundle. Target first install under 15 MB and measure startup/open times. Evaluate on-demand Python/TypeScript assets and remove unnecessary language grammars only after coverage checks. |
| 6 | Accessibility | In progress / not verified on devices | Existing CI checks icon-only button names, reduced-motion handling, and exam announcements. Still check 48dp targets, 4.5:1 text contrast in both themes, TalkBack flows, 200% text scaling, and keyboard/focus behavior on real devices. |
| 7 | AI service (added at owner request) | Not started — discussion required | Before any change, remind the owner and agree on the five-mode UX, streaming, local conversation history, daily limit visibility, clipboard behavior, upload/code consent, local-only boundaries, abuse controls, and how original curriculum replaces scanned-book context. Do not change the Worker/provider before this discussion. |
| 8 | Final security, privacy, and release (original final stage) | Not started | Arabic privacy policy; clear disclosure before outbound code/files; current Android target-SDK review; release artifact and signing verification; crash reporting only with consent; final permissions/data-safety review; device testing; release notes. Distribution target (APK vs AAB/Play) must be confirmed before release. |

## Current verified content inventory
- 14 programming/technology tracks and 238 authored language lessons.
- 14 authored Baccalaureate lessons and 20 cyber-security lessons.
- Content validator reports 388 questions; 230 of 272 lessons/items are marked ready, with 42 incomplete.
- Validator reports a coverage warning: 258 lessons have fewer than five questions.
- The 95 scanned Ministry page images and extracted text are still present because the existing AI citation flow depends on page context. The Baccalaureate page tab and general search have been redirected to CODEVERSE-authored lessons and an official Ministry link; legacy AI citation assets are not yet removed.

## Current working location
- Branch: `agent/codeverse-teal-egyptian-ui`
- Draft PR: https://github.com/mohameddrado3-stack/CODEVERSE/pull/38
- Base: `main` (no merge or deployment performed).
