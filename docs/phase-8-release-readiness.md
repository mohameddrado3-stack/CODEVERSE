# Phase 8 — release readiness and launch gates

**Status: NOT READY FOR PUBLIC RELEASE.** This phase prepares the release decision and its evidence. It does not upload an artifact, publish a listing, deploy a Worker, or enable telemetry.

## Distribution decision

The existing repository configuration produces a signed Android APK for installation from a CI artifact. The APK workflow uploads an artifact retained for 14 days; that is not a permanent public download page and is not a Google Play release.

The project plan names Google Play, while the existing release notes describe APK-link distribution. The owner must confirm the intended first channel before a production release:
- Direct APK distribution: keep the same signing certificate for updates, establish a permanent and controlled download/release page, publish the public privacy policy, and provide a verifiable SHA-256 checksum and version history.
- Google Play: create/confirm the Play developer account, decide the upload/app-signing-key arrangement, build and verify a signed AAB, complete the Play listing, Data safety and content-rating declarations, then use internal and closed testing before production.

Do not submit the current APK artifact as if it were a Play-ready AAB. No Play Console credentials or owner authorization are available in this repository workflow.

## Confirmed technical facts to disclose

- The app has no server-side user account or sign-in. The optional profile name/email is stored locally; the email is not verified.
- Learning progress, exam history, activity, flashcards, mistakes, notes and CodeStudio projects are stored locally.
- Android backup currently includes WebView Local Storage and the complete IndexedDB directory. Because the progress database and assistant database share that directory, assistant conversations are included in the OS backup along with learning data. Do not claim that backup contains progress only.
- When a learner sends a message to the assistant, the request goes to the Cloudflare Worker and then to the model provider configured for that deployment. The request can include conversation history and relevant lesson/page context; code or error output is included only when the learner explicitly asks the assistant to inspect it. The Worker uses the connecting client IP for rate limiting. Confirm current provider, provider terms/retention, Cloudflare logging and regional processing before completing a store declaration.
- The app does not contain an advertising SDK or advertising-ID flow in the current source reviewed for this phase. Recheck the final dependency tree before submission.
- Clearing app data or uninstalling deletes the app's local data. It does not prove deletion of copies processed or retained under a third-party AI provider's policy.
- The ministry textbook's scanned pages and extracted book text are excluded from the production build while written reuse permission is pending. The user interface points to the official ministry portal. Do not enable VITE_CODEVERSE_BOOK_ENABLED=true in a public build until authorization is recorded.

## Mandatory owner decisions

| Decision | Status | Required evidence |
|---|---|---|
| First release channel: APK download or Google Play | OPEN | Owner confirmation and a permanent distribution destination |
| Intended audience, including whether under-18 learners are included | OPEN | Owner-confirmed audience and a policy/content-rating review for that audience |
| Monetization: free, subscription, or other | OPEN | Owner decision; no ads or purchases are assumed |
| AI provider, data-processing region and retention terms | VERIFY BEFORE RELEASE | Active Worker configuration and provider terms recorded for the deployed environment |
| Android OS backup: keep current full WebView backup or implement selective backup | OPEN | Explicit decision; selective progress-only backup is not currently implemented |
| Ministry textbook reuse permission | BLOCKED | Written permission or a release build that keeps the book feature disabled |
| Public privacy-policy URL and valid contact address | BLOCKED | Published Arabic and English policy matching actual app and provider behavior |
| Store account, upload key and Play App Signing | BLOCKED FOR PLAY | Account owner setup and verified signing arrangement |

## Privacy and store declarations

Before submission, reconcile the public policy, in-app policy and Data safety answers with the final binary and deployed Worker. Specifically review:
1. Message text, conversation history and contextual lesson/page text sent to the AI service.
2. The optional code/error context sent only after the learner chooses “ask assistant”.
3. Client IP processing for Worker rate limiting, Cloudflare platform logging, model-provider processing and retention.
4. Assistant conversations being included in Android WebView backup.
5. Local profile fields, local learning records, and the clear-data/uninstall behavior.
6. Whether the audience includes minors and whether any education/family policy declarations apply.

Do not classify data as “not collected” merely because CODEVERSE does not store it on its own application server. Complete the live Play Console questionnaire against the actual data flows and the current store definitions. Do not make a blanket claim that provider data is deleted when the app is uninstalled.

## Build and distribution gates

- The current CI workflow builds and tests a signed release APK. It does not produce or upload an AAB.
- No Google Play upload, internal testing track, closed test, or public listing is configured.
- bundleRelease and an AAB signing/verification workflow must be added and run if the owner chooses Google Play. The upload key must be selected with Play App Signing in mind; do not assume that the existing direct-install APK certificate is automatically the correct Play arrangement.
- Confirm the current target API, account-specific closed-testing rules and all current Play Console requirements at the time of submission; do not rely on a static SDK threshold in this document.
- The Play in-app update flow is not implemented.
- A successful emulator matrix is not a substitute for physical-device validation: 2 GB RAM with CodeStudio/Pyodide, force-stop/relaunch, TalkBack, large text, 320 dp, tablet and landscape rotation remain device gates.
- Recheck the latest Phase 7 CI run, including browser E2E, coverage threshold, dependency audit, secret scan, accessibility, Worker tests and local load test. No release is accepted on a pending or failed run.

## Staged rollout and rollback

For Google Play, use the plan's staged sequence: 5%, 20%, 50%, then 100%. Pause between stages and review crash/ANR rate, user-reported blockers and assistant availability before increasing exposure. Stop the rollout immediately on a critical regression. Keep the last known-good signed release and its build metadata; document how to stop the rollout and how to restore the previous supported version. Keep the Worker assistant kill switch available independently of an Android update.

For direct APK distribution, publish only a verified signed artifact, its SHA-256 checksum, version code/name, release notes and known limitations. Maintain an immutable previous release and a clear rollback/download path.

## Release decision

The current state remains **BLOCKED** until the owner decisions above are resolved, written rights are secured or the book remains disabled, the public policy and declarations are published and reviewed, Phase 7 is green, and the physical-device acceptance record is attached. This document is a checklist, not evidence that those external actions have happened.
