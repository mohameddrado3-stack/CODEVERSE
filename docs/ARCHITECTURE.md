# CODEVERSE architecture

## Application shell

- React + TypeScript application built with Vite.
- Capacitor wraps the web application for Android.
- The interface is Arabic-first and right-to-left. Code editor content and code output remain left-to-right.
- Route-level and feature-level components are lazy-loaded where the application requires them.

## Content

- Authored curriculum and question data live under content/, separate from UI components.
- JSON schemas and validation scripts check IDs, lesson/question links, readiness and generated search artifacts.
- Production builds run the book release gate. Scanned ministry-book assets and extracted text must stay excluded while written reuse permission is pending.
- Human review is still required for factual and language accuracy; a generated answer is not automatically approved curriculum.

## Local data

- src/lib/appStorage.ts is the primary synchronous facade over a versioned IndexedDB store, with a localStorage fallback and migration/quarantine behavior.
- Profiles are local namespaces, not server accounts or authentication.
- Assistant conversations are stored in their own IndexedDB database by src/lib/assistantStore.ts.
- Android path-based backup rules currently include both WebView Local Storage and all IndexedDB databases. That includes assistant conversations as well as learning progress.
- JSON backup export/import is separate from Android OS backup. Neither should be described as encrypted cloud sync.

## AI service

- The browser app calls the Cloudflare Worker configured in src/lib/assistantConfig.ts; the client does not contain a model API key.
- Worker routes include health, chat, exam and a separately gated book route. Allowed origins, request validation, context limits, rate limiting and the active model provider are configured in the Worker.
- The deployed model provider and its retention terms are deployment configuration, not guaranteed by the frontend source. Verify workers/ai-proxy/wrangler.toml, secrets and Cloudflare settings for each environment before release.

## CodeStudio

- CodeMirror provides editing.
- Python runs in a Web Worker with a timeout and output limits.
- JavaScript runs in a Web Worker with a timeout and output limits.
- HTML preview runs inside an iframe sandboxed with allow-scripts and without allow-same-origin.
- Project import/export is local. Do not remove the preview sandbox boundary to make a test pass.

## Quality gates

- Root app checks: environment, Android configuration, content, TypeScript, unit tests, coverage, accessibility contract/contrast, CodeStudio safety, web build, preview-frame verification, browser E2E and screenshot capture.
- Worker checks: TypeScript, request/runtime tests and dry-run packaging.
- Android workflow: signed APK build and emulator smoke tests on its configured API matrix.
- A green desktop or emulator run is not proof of physical-device memory behavior or manual screen-reader accessibility.
