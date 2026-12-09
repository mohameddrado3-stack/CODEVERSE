# CODEVERSE

CODEVERSE is an Arabic-first, local-first developer learning and workspace application built with React, TypeScript, Vite, and Capacitor.

## Implemented in the current foundation

- Responsive Arabic RTL dashboard with navigation between dedicated section pages.
- A searchable academy with 14 language/technology paths and a detailed, source-linked syllabus map for each. The current authored lesson library still has one complete foundation lesson per path; the syllabus topics are not misrepresented as finished lessons.
- Local learning progress tracking, included in version 4 workspace backups.
- Defensive cybersecurity learning categories and safe practice direction.
- A working JSON formatter and compact mode that run locally in the browser.
- A short interactive programming quiz with answer explanations and scoring.
- A searchable starter technical glossary.
- A personal workspace with local notes, saved code snippets, and a project organizer.
- A multi-file Code Studio powered by CodeMirror, with language-aware editing, local autosave, project import/export, file tabs, and isolated HTML/CSS/JavaScript preview. Other language editors are available, but their execution runtimes are not connected yet.
- Versioned JSON backup export/import for notes, snippets, projects, and completed lessons, with compatibility for backup versions 1–4.
- Original geometric CODEVERSE SVG browser/app brand mark, plus native Android adaptive launcher icon generated during the APK workflow.
- GitHub Actions checks for TypeScript and the web production build.
- A separate GitHub Actions workflow that generates and uploads a debug Android APK.

## Important scope notes

- No AI provider is connected yet. The AI screen remains a non-functional preparation screen until a server-side provider proxy and secret are configured.
- The academy currently contains one complete introductory lesson per listed language/technology. The expanded module maps and references define the intended scope, but are not substitutes for authored lessons, worked examples, exercises, and assessments. Those lesson packs must be added and verified in batches.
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
