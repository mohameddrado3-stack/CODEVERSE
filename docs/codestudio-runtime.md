# CodeStudio runtime and safety contract

## Local project data

Projects, files, active project and revision snapshots are persisted through the app storage adapter. Each editor state change updates the project record; revision snapshots are kept separately and bounded to the latest 20 snapshots. The app-storage layer handles IndexedDB, the default local profile, and the localStorage fallback.

## JavaScript and HTML

- JavaScript runs in a dedicated Web Worker without DOM access and is terminated after 4 seconds or when the learner presses Stop.
- Runtime console output is capped at 60,000 characters and each incoming log/error item is capped before displaying.
- HTML previews run in a sandboxed iframe with `sandbox="allow-scripts"` and no `allow-same-origin`. Its CSP denies network access, nested frames, objects and form submissions.
- This is a local learning sandbox, not a hardened environment for running untrusted third-party projects with operating-system privileges. Do not add network or same-origin privileges casually.

## Python

- Pyodide is loaded from app-bundled local assets on the first Python run; the editor and initial app path do not instantiate the Python Worker before that first run.
- The application blocks external network APIs inside the Python runtime. A run is terminated after 4.5 seconds; the startup watchdog is 60 seconds because first-time local WASM initialization can be slower.
- Code size is capped at 50,000 characters and captured stdout/stderr at 20,000 characters.
- The current bundle provides the Python runtime itself, but it does not pre-install every Pyodide third-party package. An import for a missing package is now reported explicitly as unavailable in the offline package set; the runner will not silently fetch arbitrary packages from a CDN.
- To add a Python package, it must be reviewed, pinned and included in the application asset manifest / release bundle. A future online package-install flow would need a separate explicit consent and integrity policy.

## TypeScript

- The TypeScript compiler is dynamically imported only when a TypeScript file is run.
- Current run mode is a single-file `transpileModule` syntax/transpile pass followed by JavaScript Worker execution. It does not perform full TypeScript type-checking and does not support cross-file `import`/`export` execution.
- The UI says this limitation rather than presenting a successful compile as full type safety.

## Project ZIP

- ZIP export is uncompressed (method 0) and uses UTF-8 file names; the generated file is a standard ZIP readable by common archive tools.
- Before archive generation, paths are checked against absolute paths, traversal segments, Windows separators/reserved characters, duplicate case/Unicode-normalized names, invalid control characters, and path length.
- Export is limited to 50 entries, 1 MB per file and 10 MB total uncompressed project content.
- On Android the export uses Capacitor Filesystem and Share. Browser environments use the browser share/download path.

## Assistant sharing

The learner must press **اسأل المساعد**. Only the selected file (up to 4,000 characters) and the last console output (up to 1,500 characters) are placed into the assistant composer; no device data or other project files are added. The learner reviews the message before sending it.

## Known limitations

- Java, Kotlin, C++, C#, SQL, PHP, Go, Rust and Bash currently have editor support but no local execution runtime; the UI must not fabricate a result.
- A full multi-file TypeScript module runner and package manager are not part of this phase.
- A force-stop/relaunch test and low-RAM physical Android profiling remain device acceptance tasks.
