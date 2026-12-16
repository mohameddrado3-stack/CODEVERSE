# Optional sync: design only

Status: design. Nothing here is built. The app stays local-first: every feature works with no account and no network, and sync, if it ever ships, is an addition the learner turns on.

## Principles
- The device is the source of truth for what the learner did. A server only carries copies between his devices.
- No account is required to use the app. An account exists only to link devices.
- The server stores nothing it can read: the payload is encrypted on the device with a key derived from a passphrase the learner chooses (or a recovery code shown once). The server sees encrypted change records and timestamps.
- Losing the network, the account or the server loses nothing on the device.

## What syncs
The same keys the export file carries (see `src/lib/progress-backup.ts`): lessons completed, exam history, activity days, spaced-repetition cards, flashcard marks, completion signals, mistakes, projects. Assistant conversations do not sync unless he turns that on separately.

## Change-based, not whole-file
Each device keeps a log of changes since the last sync: `{ key, itemId, op, value, at, device }`. A sync exchanges only the changes the other side has not seen, identified by a per-device counter. This keeps a sync small on a bad connection and lets it resume after being cut off.

## Conflicts
The merge rules are the ones the import already uses, so there is one definition of "the same progress":
- sets (lessons done, activity days, mastered knowledge): union. A completion is never undone by another device.
- lists of records with an id (exam attempts, mistakes, projects): union by id; for the same id the newer timestamp wins.
- spaced-repetition cards: the card with the more recent review wins; reviews and lapses are never decreased by a merge.
- items with no timestamp (flashcard marks): the existing value stays and the conflict is shown once.
- completion signals: earliest first open, union of answered questions.
Merging is idempotent and commutative for sets and by-id lists, so devices converge whatever order they sync in.

## Deletions
A delete is a change record (a tombstone with a time), kept for 90 days, so a deleted item does not come back from a device that was offline. Deleting everything is a separate, explicit action.

## Transport and accounts
- Sign-in by email link or a passkey; no password stored by us.
- HTTPS to one endpoint; requests carry a device id and a signed token. Rate limits per device.
- A new device pairs by scanning a code from an already-signed-in device, so a lost phone can be revoked from another.

## Safety nets that already exist and stay
- Verified migration with quarantine (`src/lib/appStorage.ts`): a bad key is isolated, never deleted.
- Manual export and import with a preview.
- A restore from sync goes through the same preview as an import. It never silently replaces local progress.

## Open questions for the owner
- Is an account acceptable at all, given under-18 learners? It changes the privacy policy and the store's data-safety form.
- Who hosts it, and who pays? It needs a database and an auth service, which is an account and a bill.
- Should the learner be able to share progress with a teacher? That is a different, read-only feature with its own consent.
