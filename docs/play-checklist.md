# Google Play readiness — owner checklist

**Current status: NOT SUBMITTED.** The repository currently builds a signed APK CI artifact. It does not create an AAB, publish a store listing, or upload to Play.

## 1. Account and signing

- [ ] Owner confirms that Google Play is the intended distribution channel.
- [ ] Play developer account is active and the legal/account profile is complete.
- [ ] Choose the upload key and Play App Signing arrangement. Do not assume the existing direct-install APK certificate is automatically the right upload/app-signing setup.
- [ ] Add a dedicated, manually approved AAB build workflow. Verify the AAB signature and package/version metadata. Do not publish from CI.
- [ ] Verify the current Play target API requirement and any account-specific closed-testing requirement in Play Console immediately before planning submission.

## 2. Listing

- [ ] Confirm the app name, category, target audience, contact email and monetization model with the owner.
- [ ] Confirm whether the audience includes learners under 18. Complete the relevant content-rating and education/family-policy decisions from the actual audience; do not assume an Everyone/3+ rating.
- [ ] Prepare Arabic app description, screenshots from the current production build in both themes, feature graphic, and 512×512 store icon.
- [ ] Publish the Arabic and English privacy policy at a public HTTPS URL. The existing in-app policy is not a substitute for a public URL. Add a real contact address; the current screen refers to contact details published with the downloaded copy but does not show a concrete address.

## 3. Data safety and privacy

Complete the Play Console Data safety answers against the final binary, the actual Worker deployment and the current provider terms.

- [ ] Disclose the message text and context sent when the learner explicitly uses the assistant. Depending on the active screen, this may include conversation history, lesson/page context, and code/error content the learner specifically chooses to share.
- [ ] Review Cloudflare processing/logging and the model provider's region, retention and training terms. The active provider is a deployment setting; source configuration alone is not proof of production configuration.
- [ ] Review the Worker use of client IP for rate limiting and all relevant infrastructure processing.
- [ ] Disclose that progress, exam records, mistakes, projects, profile and assistant conversations are held locally.
- [ ] Do not claim Android backup is progress-only. Current backup rules include the entire WebView IndexedDB directory, so assistant conversations are included with learning data.
- [ ] Distinguish local deletion from deletion of data processed by third-party infrastructure. Clearing app data/uninstalling removes local app data, but does not prove deletion at the provider.
- [ ] Recheck the final dependency tree for analytics, ads, advertising identifiers and other data collection before submission. No advertising SDK or advertising-ID flow was found in the source reviewed for this phase.
- [ ] Make the privacy policy, Data safety form, age/content rating and actual behavior consistent before submission.

## 4. Educational content and rights

- [ ] Keep ministry textbook scans and extracted text out of the production build until written reuse permission is recorded.
- [ ] Current production UI displays the rights notice and the official ministry portal. Do not switch on the book feature for a public build without permission.
- [ ] Complete human review of curriculum and assessment accuracy. Do not treat unreviewed AI-generated output as approved educational content.

## 5. Internal and closed testing

- [ ] Upload the signed AAB to the internal track only after account and signing setup.
- [ ] Install through Play and verify upgrade behavior, backup/restore expectations, assistant origin access and notification behavior.
- [ ] Complete any closed-test duration/participant rule that Play Console displays for this account.
- [ ] Attach a physical-device acceptance record: 2 GB memory with CodeStudio/Python, force-stop/relaunch durability, TalkBack, 320 dp, tablet, landscape and supported WebView/API matrix.
- [ ] Review the Play pre-launch report and fix all critical issues before production.

## 6. Production rollout and rollback

Use the approved plan sequence: 5%, 20%, 50%, then 100%. Pause between stages and review crash/ANR rate, feedback and assistant availability. Stop the rollout on a critical regression. Retain the previous known-good release and document the stop/rollback steps. Keep the Worker assistant kill switch available independently of app updates.

## 7. Features not yet implemented

- A signed AAB artifact and Play upload workflow.
- Play internal/closed testing.
- Play in-app updates.
- A public privacy-policy page and verified contact address.
- A Play listing and production rollout.
