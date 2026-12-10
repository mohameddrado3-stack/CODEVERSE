# CODEVERSE

CODEVERSE is an Arabic-first, local-first developer learning and workspace application built with React, TypeScript, Vite, and Capacitor.

## Implemented in the current foundation

- Responsive Arabic RTL dashboard with navigation between dedicated section pages.
- A searchable academy with 14 language/technology paths, a source-linked syllabus map for each, and fifteen authored lessons per path (210 lessons total in the current curriculum batch). Each authored lesson includes explanations, a worked code example, key points, an exercise, and a knowledge check. The full module maps are not misrepresented as finished lessons.
- Local learning progress tracking, included in version 4 workspace backups.
- Authored lessons are linked from their matching syllabus modules, and each phase-one, phase-two, phase-three, phase-four, phase-five, and phase-seven lesson shows practical tasks, acceptance criteria, and common mistakes.
- Defensive cybersecurity learning categories and safe practice direction.
- A working JSON formatter and compact mode that run locally in the browser.
- A randomized assessment bank with 252 language-specific questions, per-language or mixed exams, scoring, and answer explanations.
- A searchable starter technical glossary.
- A personal workspace with local notes, saved code snippets, and a project organizer.
- A multi-file Code Studio powered by CodeMirror, with language-aware editing, local autosave, project import/export, file tabs, and isolated HTML/CSS/JavaScript preview. Other language editors are available, but their execution runtimes are not connected yet.
- Versioned JSON backup export/import for notes, snippets, projects, and completed lessons, with compatibility for backup versions 1–4.
- Original geometric CODEVERSE SVG browser/app brand mark, plus native Android adaptive launcher icon generated during the APK workflow.
- GitHub Actions checks for TypeScript and the web production build.
- A separate GitHub Actions workflow that generates and uploads a debug Android APK.

## Important scope notes

- The AI tutor now has a real chat client and a server-side Cloudflare Workers AI proxy implementation under `workers/ai-proxy`. It is not live until the Worker is deployed, the AI binding is enabled, allowed origins are configured, and `VITE_AI_PROXY_URL` is set at build time. Workers AI inference runs remotely and may incur usage charges; review account billing and add rate limits before enabling it publicly.
- The academy currently contains fifteen authored lessons per listed language/technology: one foundation lesson, one additional lesson, one advanced lesson, two phase-one lessons, two phase-two lessons, two phase-three lessons, two phase-four lessons, two phase-five lessons and two phase-seven lessons. The expanded module maps and references define the larger intended scope, but are not substitutes for the remaining authored lessons, worked examples, exercises, and assessments. The next curriculum batches must expand each track toward the 25-lesson minimum, with module coverage and practical assessments reviewed before release.
- Cybersecurity labs are not yet implemented. The planned labs are for owned or explicitly authorized environments.
- Workspace notes, snippets, projects, and Code Studio projects are stored on the current device/browser only. Manual JSON export/import is available, but there is no remote database, account system, cloud sync, or automatic backup. Keep exported backup files somewhere safe.
- The Android workflow produces a debug APK for testing. It is not a signed release build for store distribution.

## Development

```bash
npm install
npm run dev
```

## Validation

```bash
npm run typecheck
npm run build
```

## Android APK

The Android project is generated in GitHub Actions so the Android SDK and Gradle build do not need to run on the development phone.

The workflow is located at `.github/workflows/android-apk.yml`. It runs when relevant application files are pushed to `main`, or can be started manually from the GitHub Actions tab. After a successful run, download the `CODEVERSE-debug-apk` artifact from that run.

## Project direction

CODEVERSE is being developed in small, testable stages. Features should be marked as implemented only after their behavior and build are verified. Personal data stays local-first unless a future feature explicitly requires a remote service.


## AI proxy setup

The browser app never stores a model API key. The Worker uses a server-side Workers AI binding and accepts only configured origins. Before deploying it, the account owner should review current Workers AI pricing and configure request rate limits. Set `APP_ORIGINS` in `workers/ai-proxy/wrangler.toml` to the exact web origin and the Capacitor origin used by the installed app. Set `VITE_AI_PROXY_URL` to the deployed Worker URL in the build environment. Do not publish the endpoint until origin restrictions and rate limits are configured.



## Curriculum structure

CODEVERSE currently contains **210 authored lessons across 14 language tracks** (15 lessons per track) and **252 assessment questions** (18 questions per track). The phase-one, phase-two, phase-three, phase-four, phase-five, and phase-seven lessons are mapped to module IDs and lesson stages, and include multi-paragraph explanations, code examples, key points, practical exercises, a scored question with explanation, practice tasks with acceptance criteria, and common mistakes to review.

Each track is organized around a progressive path: fundamentals, application, advanced concepts, and a project-oriented checkpoint. The module map provides the broader subject scope and links to its published lessons. This is an actively expanding curriculum, not a claim that every ecosystem, framework, version, or specialization in each language has already been exhaustively documented.

The Code Studio stores projects locally in the browser/app storage and supports syntax-aware editing for the available languages. Browser execution and preview are currently available for HTML, CSS, and JavaScript. Other language tracks can be edited, but do not yet have an in-app compiler/runtime connected.

The AI tutor interface and its server-side Cloudflare Worker source are included, but the Worker is not deployed or configured in a live environment. No AI provider key is embedded in the client.


### Curriculum expansion

The authored curriculum now contains 15 structured lessons per language track. Lesson entries are connected to the module map and include explanations, code samples, practical exercises, knowledge checks with explanations, practice tasks, acceptance criteria, and common pitfalls. The comprehensive assessment pool draws from the lesson-level checks as well as the original question bank; per-lesson practice exams use a separate 50-question bank.

The module maps and official references provide a broader route for further study. Language ecosystems evolve, so framework-specific paths, version updates, and specialist topics remain subject to continuing review.
