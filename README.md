# CODEVERSE

CODEVERSE is an Arabic-first, local-first developer learning and workspace application built with React, TypeScript, Vite, and Capacitor.

## Implemented in the current foundation

- Responsive Arabic RTL dashboard with navigation between dedicated section pages.
- A searchable academy with 14 language/technology paths, a source-linked syllabus map for each, and seventeen authored lessons per path (238 lessons total in the current curriculum batch). Each authored lesson includes explanations, a worked code example, key points, an exercise, and a knowledge check. The full module maps are not misrepresented as finished lessons.
- Local learning progress tracking, included in version 5 workspace backups.
- Android/iOS builds include a device-local profile. A name is required; email is optional and accepts any valid provider. It does not create a server account or verify email ownership.
- Persistent dark/light theme preference with a refreshed shared color system and updated app icon.
- Authored lessons are linked from their matching syllabus modules, and each phase-one, phase-two, phase-three, phase-four, phase-five, phase-six, and phase-seven lesson shows practical tasks, acceptance criteria, and common mistakes.
- Defensive cybersecurity learning categories and safe practice direction.
- A working JSON formatter and compact mode that run locally in the browser.
- A randomized assessment bank with 280 language-specific questions, per-language or mixed exams, scoring, and answer explanations.
- A searchable starter technical glossary.
- A personal workspace with local notes, saved code snippets, and a project organizer.
- A multi-file Code Studio powered by CodeMirror, with language-aware editing, local autosave, project import/export, file tabs, and isolated HTML/CSS/JavaScript preview. Other language editors are available, but their execution runtimes are not connected yet.
- Versioned JSON backup export/import for notes, snippets, projects, completed lessons, exam history, and activity days, with compatibility for backup versions 1–5.
- Original geometric CODEVERSE SVG browser/app brand mark, plus native Android adaptive launcher icon generated during the APK workflow.
- A GitHub Actions gate on every push: content validation, TypeScript, the unit suite, the production build, the preview frame actually running the learner's script, axe in both themes, a dependency audit that fails on high or critical findings, a credential-pattern scan of every tracked file, and a dry-run of the AI Worker.
- A second workflow that builds the signed release APK and installs it on four emulators (Android 23, 29, 34, 35) before uploading it.

## Important scope notes

- The AI tutor uses a Cloudflare Workers AI proxy at `https://codeverse-ai-proxy.mohameddrado3.workers.dev`. The app defaults to this Worker URL. The supported origins in the Worker configuration are the Capacitor origins (`https://localhost`, `capacitor://localhost`) and local development origins; add the exact production web origin before enabling the web deployment. The Worker enforces request-size/content-type validation and an approximate 20-request / 60-second per-client rate limit. Workers AI inference runs remotely and may be subject to account usage limits or charges; review account billing before broad public use.
- The academy currently contains seventeen authored lessons per listed language/technology: one foundation lesson, one additional lesson, one advanced lesson, two phase-one lessons, two phase-two lessons, two phase-three lessons, two phase-four lessons, two phase-five lessons, two phase-six lessons, and two phase-seven lessons. The expanded module maps and references define the larger intended scope, but are not substitutes for the remaining authored lessons, worked examples, exercises, and assessments. The next curriculum batches must expand each track toward the 25-lesson minimum, with module coverage and practical assessments reviewed before release.
- The review branch adds four local-only defensive cybersecurity scenarios using synthetic training data (login-event triage, input validation, session hardening, and incident response). These scenarios do not scan external targets or run attacks.
- Workspace notes, snippets, projects, and Code Studio projects are stored on the current device/browser only. Manual JSON export/import is available, but there is no remote database, account system, cloud sync, or automatic backup. Keep exported backup files somewhere safe.
- The Android workflow builds the release variant with code/resource shrinking enabled and checks that the APK is not debuggable. It is signed with the same certificate as the build already installed on the phone, so it can install as an update. The keystore and passwords live only in repository secrets; no key material is committed. The actual release artifact must pass the current APK workflow before it is considered verified.
- The review branch adds a progressive web app manifest and a bounded service-worker cache for previously loaded app resources and offline navigation fallback. First-use offline availability is not guaranteed; visit the app online before relying on offline access.
- The review branch adds a lesson-derived skill roadmap, XP/levels, activity streaks, badges, a step-by-step sorting visualizer, and local Regex, Base64/UTF-8, and UUID utilities.

## Development

```bash
npm install
npm run dev
```

## Validation

```bash
npm run typecheck
npm test
npm run build
npm run content:validate
node scripts/scan-secrets.mjs
node scripts/verify-a11y.mjs http://localhost:4173/   # needs a running preview server
```

All of these run in CI. The Android side is proven by the APK workflow, which installs the built
APK on four emulator images and asserts, on the device, that no tappable control lacks a name.

## Android APK

The Android project is committed under `android/`. GitHub Actions builds the web assets, syncs them into the native project, removes the web-only service worker from the APK assets, and runs the Android SDK/Gradle build in CI so the development phone does not need to compile it.

The workflow is located at `.github/workflows/android-apk.yml`. It runs when relevant application files are pushed to `main`, or can be started manually from the GitHub Actions tab. After a successful run, download the `CODEVERSE-release-apk` artifact from that run: it contains `app-release.apk`, signed and ready to install.

The build number is the CI run number, and the version name is `<major>.<minor>.<run number>`, with the major and minor read from `package.json`. Two builds can never share a version code.

## Project direction

CODEVERSE is being developed in small, testable stages. Features should be marked as implemented only after their behavior and build are verified. Personal data stays local-first unless a future feature explicitly requires a remote service.


## AI proxy setup

The browser app never stores a model API key. The Worker uses a server-side Workers AI binding and accepts only configured origins. Before deploying it, the account owner should review current Workers AI pricing and configure request rate limits. Set `APP_ORIGINS` in `workers/ai-proxy/wrangler.toml` to the exact web origin and the Capacitor origin used by the installed app. Set `VITE_AI_PROXY_URL` to the deployed Worker URL in the build environment. Do not publish the endpoint until origin restrictions and rate limits are configured.



## Curriculum structure

CODEVERSE currently contains **238 authored lessons across 14 language tracks** (17 lessons per track), **14 Baccalaureate lessons**, and **20 cybersecurity lessons**. The 14 language tracks contribute **280 track-bank questions** (20 per track); the content validator reports **388 assessment questions overall**, including the other curriculum paths. The phase-one, phase-two, phase-three, phase-four, phase-five, phase-six, and phase-seven lessons are mapped to module IDs and lesson stages, and include multi-paragraph explanations, code examples, key points, practical exercises, a scored question with explanation, practice tasks with acceptance criteria, and common mistakes to review.

Each track is organized around a progressive path: fundamentals, application, advanced concepts, and a project-oriented checkpoint. The module map provides the broader subject scope and links to its published lessons. This is an actively expanding curriculum, not a claim that every ecosystem, framework, version, or specialization in each language has already been exhaustively documented.

The Code Studio stores projects locally in the browser/app storage and supports syntax-aware editing for the available languages. Browser execution and preview are currently available for HTML, CSS, and JavaScript. Other language tracks can be edited, but do not yet have an in-app compiler/runtime connected.

The AI tutor interface and server-side Cloudflare Worker are deployed. The application contains no AI provider key. The live origin allowlist and AI health/chat flow should be verified against the actual production site and Android app before public rollout.


### Curriculum expansion

The authored curriculum now contains 17 structured lessons per language track. Lesson entries are connected to the module map and include explanations, code samples, practical exercises, knowledge checks with explanations, practice tasks, acceptance criteria, and common pitfalls. The assessment pool draws from the lesson-level checks as well as the original question bank.

The module maps and official references provide a broader route for further study. The content readiness checker now reports **272 of 272 lesson items ready**. The 42 formerly incomplete language lessons now include three topic-specific common mistakes each. This readiness measure verifies the required lesson structure; it does not claim exhaustive coverage of every framework or specialization, and the question bank still needs broader coverage. Language ecosystems evolve, so framework-specific paths, version updates, and specialist topics remain subject to continuing review.

## What the checks prove, and what they do not

The automated gate proves: the app builds, the unit suite passes, every screen passes axe at the
WCAG A/AA tags in both themes, the assistant's layout holds at 100% and 200% system text size
(no header/message overlap, no title/controls overlap, the composer visible with the newest
message above it, bubbles inside the shell), the tab bar exposes its four names in right-to-left
order, no tappable control on the emulators is nameless, the built APK is signed with the expected
certificate and is not debuggable, and the release APK stays under the 60 MB budget.

It does not prove the manual screen-reader pass. Walking five paths with TalkBack on a real phone
(Home, the Baccalaureate section, the editor, the assistant, and a lesson) is an acceptance line
that has to be done by hand on a device, and it is still open.
