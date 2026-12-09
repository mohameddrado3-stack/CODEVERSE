# CODEVERSE

CODEVERSE is an Arabic-first, local-first developer learning and workspace application built with React, TypeScript, Vite, and Capacitor.

## Implemented in the current foundation

- Responsive Arabic RTL dashboard with navigation between dedicated section pages.
- A searchable academy with 14 structured language/technology paths: HTML, CSS, JavaScript, TypeScript, Python, Java, Kotlin, C++, C#, SQL, PHP, Go, Rust, and Bash. Each currently has one complete foundation lesson with explanations, code, key points, an exercise, and a knowledge check.
- Local learning progress tracking, included in version 4 workspace backups.
- Defensive cybersecurity learning categories and safe practice direction.
- A working JSON formatter and compact mode that run locally in the browser.
- A short interactive programming quiz with answer explanations and scoring.
- A searchable starter technical glossary.
- A personal workspace with local notes, code snippets in multiple languages, and a project organizer with status tracking.
- Versioned JSON backup export/import for notes, snippets, projects, and completed lessons, with compatibility for backup versions 1–4.
- Original geometric CODEVERSE SVG browser/app brand mark, plus native Android adaptive launcher icon generated during the APK workflow.
- GitHub Actions checks for TypeScript and the web production build.
- A separate GitHub Actions workflow that generates and uploads a debug Android APK.

## Important scope notes

- The AI area is a preparation screen. No AI provider is connected.
- The academy currently contains one complete introductory lesson per listed language/technology. The remaining roadmap topics are outlines until their full lesson content and exercises are implemented and verified.
- Cybersecurity labs are not yet implemented. The planned labs are for owned or explicitly authorized environments.
- Workspace notes, snippets, and projects are stored on the current device/browser only. Manual JSON export/import is available, but there is no remote database, account system, cloud sync, or automatic backup. Keep exported backup files somewhere safe.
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
