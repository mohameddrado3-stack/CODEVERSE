# CODEVERSE — Phase 0 baseline

Capture date: 2026-12-21. This baseline separates measured values, historical references, and physical-device measurements that remain pending.

## Build environment

CI uses Node.js 22. Android CI uses Temurin Java 21 and Android platform/build-tools 35. The Gradle wrapper is pinned to 8.11.1 and the Android Gradle Plugin to 8.7.2. Capacitor runtime/plugins are pinned to the exact versions in package-lock.json. CI uses npm ci, and npm run env:check verifies these constraints.

## Storage baseline

The appStorage adapter hydrates synchronous in-memory reads from IndexedDB. Legacy localStorage keys are copied one at a time, read back and compared before the old value is removed. Failed writes remain readable in localStorage; malformed records are quarantined with their raw text.

- Database: codeverse-app
- Schema version: 1
- Object stores: kv, quarantine, meta
- Explicit metadata version key: codeverse-schema-version
- Copy checksum: FNV-1a over UTF-16 code units. It detects accidental corruption; it is not a cryptographic hash.

Migration tests cover empty, medium, large, partially corrupt and old profiles, interrupted migration, conflicts, failed writes, failed read-back and localStorage fallback.

## Historical performance and package references

The committed android-ci/cold-start-baseline.json records build 1.0.258 from workflow run 49820884590: API 23 = 932 ms; API 29 = 2,910 ms; API 34 = 3,105 ms; API 35 = 3,146 ms. The regression checker allows both 50% relative and 3,000 ms absolute margins. These are not current-branch measurements.

Release 1.0.262 was published 2026-12-16. The app-release.apk asset is 28,234,651 bytes (about 26.9 MiB). The APK workflow's ceiling is 60 MiB. This is not the size of a fresh Phase 0 APK.

## Existing automated evidence

At commit c7fbdd0b8e6bf18a66ed170e517e1264462f8da0, secret scanning checked 478 tracked files and found no credential patterns. The dependency audit reported zero high/critical vulnerabilities. AI Worker typecheck, request tests and non-deploying packaging passed.

The previous Android screenshot tour uploaded 52 files but failed completeness assertions for five screens: dark lesson duplicated dark course; dark exam duplicated dark baccalaureate; light home had the wrong theme; light academy duplicated light home; light exam duplicated light baccalaureate. This artifact is diagnostic, not a complete baseline.

## Pending measurements

- Cold start of the current branch APK after clean install.
- Memory use on a physical 2–3 GB Android device while using CodeStudio and running Pyodide.
- Final APK size of the current branch's signed build.
- Complete current-branch screenshots of all major sections and correct dark/light themes.

The emulator matrix can verify install, launch, crash state, navigation/back behaviour and emulator screenshots. It cannot replace memory measurement on the requested physical low-memory device.


## Current Phase 0 branch — emulator results

Measured on 2026-12-21 from the signed APK built by Android workflow run 50886218134 (commit 0fb5ecb07efb580f1e50aa2d1128c2d20f2d3677). Cold start is Android `am start -W` `TotalTime`, as captured by `android-ci/emulator-smoke.sh`.

| Android API | Historical reference | Current branch | Difference | Result |
| ---: | ---: | ---: | ---: | --- |
| 23 | 932 ms | 897 ms | -3.8% | PASS |
| 29 | 2,910 ms | 2,809 ms | -3.5% | PASS |
| 34 | 3,105 ms | 3,798 ms | +22.3% | PASS |
| 35 | 3,146 ms | 4,253 ms | +35.2% | PASS |

All four API emulator jobs passed installation, app launch, no-crash checks and the internal-screen back-navigation check. Every cold-start value stayed within the CI regression allowance (the larger of a 50% increase or an additional 3,000 ms).

The signed release APK from the same workflow measured **28,234,612 bytes (26.9 MB)**. The signing certificate matched the configured existing install certificate; debug mode, embedded key/secret patterns and the 60 MiB size ceiling checks all passed.

Workflow evidence: run 50886218134. Uploaded artifacts include the release APK and API 23/29/34/35 smoke screenshots and logs.
