# CODEVERSE — Master Development Specification

**Baseline:** `main` at `65961ceb9a1199b3e66c5ed3020a7ef3fb6fab18`  
**Working branch:** `agent/codeverse-foundation-15-workstreams`  
**Rule:** A feature is not complete because its screen exists. Completion requires implementation, verification, and an explicit acceptance result.

## Verified baseline

- React 19 + TypeScript + Vite + Capacitor 7.
- 14 learning tracks, 238 authored lessons, and 280 assessment questions.
- CodeMirror multi-file editor, local autosave, import/export, and HTML/CSS/JavaScript preview.
- AI chat UI with a deployed Cloudflare Workers AI proxy and confirmed AI binding. The currently deployed allowlist includes floot.com, Capacitor localhost, and local development origins; end-to-end health/chat testing from the actual production app origin remains required.
- Local notes, snippets, projects, and learning progress with JSON backup; no account service or cloud sync.
- Defensive cybersecurity overview only; no hands-on labs on the baseline branch.
- CI and debug Android APK workflows. A successful CI run and debug APK workflow were observed for the baseline commit on 2026-12-10.

## Fifteen workstreams

| # | Workstream | Baseline status | Acceptance criteria |
|---|---|---|---|
| 1 | Education and curriculum | Partial | Every published lesson has an objective, explanation, worked example, exercise, knowledge check, and reviewed prerequisite chain. The 14 tracks reach the agreed depth without counting syllabus headings as authored lessons. |
| 2 | Code Studio / IDE | Partial | Multi-file editing, diagnostics, export/import, autosave, and isolated web preview work. Each additional language runtime is individually integrated, bounded, tested, and clearly labeled; no fake execution output. |
| 3 | AI tutor | Worker deployed; end-to-end verification pending | Proxy deployed, exact origins configured, model binding enabled, abuse controls/rate limits active, health check passing, and privacy notice verified. No browser-side secret. |
| 4 | Cyber Lab | In progress on this branch | Local synthetic scenarios teach defensive triage, secure development, and incident response. No external target scanning or unauthorized activity. |
| 5 | Challenges and achievements | Partial | Question bank is validated, score history is persistent, challenge rotation avoids immediate repeats, and XP/badges derive from verifiable completions. |
| 6 | Technical Library | In progress on this branch | Searchable glossary is deduplicated, definitions are reviewed, references are attached to deeper guides, and stale material can be revised. |
| 7 | Community | Not started | Accounts, moderation, reporting, block controls, abuse prevention, and data deletion are implemented before public posting or messaging is enabled. |
| 8 | UI/UX and accessibility | Design-system refresh in progress | Shared dark/light visual tokens, improved mobile navigation controls, focus visibility, reduced motion, and persistent theme preference are implemented; device-level accessibility acceptance remains pending. |
| 9 | Accounts, storage, sync | Local-only mobile profile | Android/iOS profile stores a personal name and Gmail address locally in the app WebView; no remote account database or cloud sync is used. The current profile form does not verify Gmail ownership; verified Google Sign-In requires OAuth client configuration and a separate implementation step. |
| 10 | Security and privacy | Partial | Sandbox boundaries, strict input validation, upload limits, secure session design, rate limits, privacy disclosures, and dependency audits are verified. |
| 11 | Technical architecture | Partial | UI, domain logic, storage, and external services have explicit boundaries; runtime execution is isolated from the app shell. |
| 12 | Performance and monitoring | Partial | CI reports build/type errors; app performance, errors, and service health have privacy-safe diagnostics and documented retention. |
| 13 | Admin console | Not started | Admin access is role-checked server-side; content moderation, curriculum publishing, and audit logs cannot rely on client-side flags. |
| 14 | Developer utilities | In progress on this branch | JSON, regex, Base64/UTF-8, UUID, and other local tools validate inputs and process data in the browser. |
| 15 | Release and delivery governance | Partial | Every release has a passing CI build, device smoke tests, backup/restore test, security review, release notes, and a signed release artifact when requested. |

## Branch implementation in this change set

- Add four interactive, local-only defensive cybersecurity scenarios with synthetic data and saved completion state.
- Add an in-app skill-progress map derived from real completed lessons.
- Expand the searchable technical glossary.
- Add local Regex Tester, UTF-8-aware Base64 encoder/decoder, and UUID generator.
- Enforce the AI proxy's body-size limit against the actual request bytes and reject malformed/non-JSON requests cleanly.
- Add a Worker-side 20 requests / 60 seconds per client-IP rate-limit binding for chat. Cloudflare documents this limiter as approximate per data-center location, not a strict global cap.
- Add a dedicated AI Worker CI job that typechecks the Worker TypeScript, runs Node runtime tests for CORS/allowlist, request validation, streaming body limits, rate-limit behavior, and AI results, then runs Wrangler dry-run packaging without deploying.
- Add a mobile-only local profile form for name and Gmail without a remote database; make the lack of Google identity verification explicit. Keep cloud accounts, sync, public community, admin privileges, production AI configuration changes, and signed release builds gated on their required infrastructure and owner settings. The AI Worker is already deployed; the remaining gate is verifying the app's real production origin and deploying the reviewed update.

## Required owner-side work before public release

1. The Worker is already deployed and its Workers AI binding is active. Verify the live health/chat flow from the real production site and Capacitor app origins, confirm the allowlist, then deploy the reviewed Worker update with the new rate-limit binding. Do not expose the endpoint publicly without an origin check and rate control.
2. Choose an account/database provider before implementing remote accounts or syncing. Do not put credentials in the frontend or commit secrets.
3. Decide whether the first release remains local-first and unsigned/debug-only, or whether a signed release pipeline is required. Signing secrets must be configured in GitHub Actions secrets, never committed.
4. Configure a Google OAuth Android client (package name and SHA-1 signing fingerprints) before representing the local Gmail profile as verified Google Sign-In. Until then, the app labels it as a local profile and performs no email ownership check.\n5. Run manual Android smoke tests on a real device, including profile persistence, theme changes, import/export, editor preview, keyboard behavior, and offline startup.

## Release gate

A workstream moves to **Done** only after code review, automated typecheck/build, relevant unit or integration tests, and manual acceptance on the target device where applicable. The current branch is a feature increment, not a claim that all fifteen workstreams are finished.
