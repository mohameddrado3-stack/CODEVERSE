# CODEVERSE — release-candidate notes (not a public release)

**Release state: staged candidate only.** A green CI run creates a signed APK artifact for technical verification. It does not mean the app has been published to Google Play or made available through a permanent download page.

## Current build path

1. Open a successful run of the CODEVERSE Android APK workflow.
2. Download the CODEVERSE-release-apk artifact. The workflow artifact contains app-release.apk and is retained for 14 days.
3. Verify the reported package, version name/code, signing certificate and SHA-256 checksum before sharing any build.
4. Keep the signing key and all passwords in repository secrets only. Do not commit key material.
5. Confirm that a target device already has the matching signing certificate before attempting an in-place update. Uninstalling an app can erase local data; export a backup first.

The workflow uses the CI run number as version code and builds the version name from package.json metadata. Verify the actual values in each run; do not infer them from this document.

## Included application capabilities

- Arabic RTL learning dashboard and curriculum sections.
- Local learning progress, exam history, activity and study records.
- Baccalaureate lessons and cumulative exam builder.
- CodeStudio with multi-file editing, local project storage, Python/JavaScript worker execution and isolated web preview.
- Optional AI assistant. Requests require network access and are sent to the configured Cloudflare Worker and its active model provider.
- Local JSON export/import for supported workspace and learning data.
- In-app privacy information in Arabic and English.

## Book and copyright gate

The scanned ministry textbook pages and extracted text are **not included in the production build while written reuse permission is pending**. The production interface shows the rights notice and official ministry portal. Do not set VITE_CODEVERSE_BOOK_ENABLED=true in a public build before the authorization is documented.

## Known release blockers

- No Google Play AAB build or upload workflow is configured.
- No public Play listing, internal track, closed test or production listing exists.
- The public privacy-policy URL and verified contact details are not set.
- Play Data safety and target-audience declarations need owner review against the deployed Worker/provider behavior, including Android backup of all WebView IndexedDB data.
- Manual TalkBack and physical-device 2 GB memory, force-stop/relaunch, landscape/tablet and 320 dp acceptance remain open.
- The model-backed baccalaureate flow requires a staging Worker test before public release.
- AI provider availability, costs, retention terms and rate-limit behavior must be rechecked for the deployed environment.

A successful APK artifact or emulator run is not, by itself, approval for public release.
