# Contributing to CODEVERSE

## Workflow

1. Read the project plan and CHANGES.md before changing behavior.
2. Work in a dedicated branch for one stage or one narrowly scoped repair. Keep staged pull requests based on their preceding stage.
3. Open a pull request with the reason, files changed, migration impact, test results, deferred items and residual risks.
4. Do not merge, deploy the Worker or publish an app release without the project owner's explicit approval.
5. Never place keystores, passwords, provider API keys, personal data or real learner records in source, logs, screenshots or artifacts.

## Local checks

Use Node.js 22 and the committed lock file:

    npm ci
    npm run env:check
    npm run android:config:check
    npm run content:validate
    npm run content:check
    npm run typecheck
    npm test
    npm run test:coverage
    npm run a11y:contrast:check
    npm run a11y:contract:check
    npm run studio:safety:check
    npm run build

Worker checks:

    cd workers/ai-proxy
    npm install
    npm run typecheck
    npm test
    npm run build

Browser and Android checks are documented in the workflows and phase reports. Physical-device results must be recorded separately.

## Content rules

- Keep curriculum data under content/; do not duplicate question or lesson sources inside UI components.
- Preserve stable IDs and run the content validator after edits.
- Mark a lesson ready only when its required content and assessment criteria are met.
- Do not present unreviewed model output as approved educational material.
- Keep scanned ministry-book pages and extracted text out of public builds until written reuse permission is recorded.
- Cybersecurity lessons and labs must remain defensive and use synthetic data, never real external targets.

## Privacy and storage

- Preserve local-first behavior unless the owner explicitly approves a remote feature.
- Any storage-schema change needs a migration and tests proving existing user data survives.
- Keep assistant content out of diagnostic logs. Explain exactly what user context is sent before it leaves the device.
- The present Android backup includes all WebView IndexedDB data, including assistant conversations; do not claim selective progress-only backup.
