# Report: 08-ai-expert (Merge Conflict Resolution)

## Summary
Resolved the git merge conflict in `projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts` between task `08-ai-expert` and the already-approved task `11-documents`. Both tasks' account-deletion file-cleanup assertions are preserved and all conflict markers have been removed. Round 4 review was already approved with no required changes, so no other product files were modified.

## Steps
1. **Inspected the merge conflict and related modules**
   - **What:** Read `projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts` in full, and verified `src/modules/accounts/export-registry.ts`, `src/modules/accounts/service.ts`, `src/modules/expert/user-data.ts`, and `src/modules/documents/user-data.ts` (plus `src/modules/documents/service.ts`).
   - **Why:** To confirm there was only one conflicted section and verify that both the `expert` and `documents` user-data export/delete hooks work cleanly together with the test database and temporary storage.
   - **Result:** Found a single conflict block at lines 477–488 asserting that files deleted on `deleteAccount` no longer exist on disk (`storedTtsKey` and `storedTtsManifestKey` from `08-ai-expert` vs. `storedDocKey` from `11-documents`). Both modules' `user-data.ts` handlers accept `(userId, db)` and use `getStorage()`, matching the test setup.

2. **Resolved the conflict in `account-lifecycle.test.ts`**
   - **What:** Replaced the conflict block in `projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts` with a merged block asserting deletion of `storedUploadKey`, `storedThumbKey`, `storedDocKey`, `storedTtsKey`, and `storedTtsManifestKey`, and updated the inline comment accordingly.
   - **Why:** To keep both `08-ai-expert` and `11-documents` assertions intact and remove all git conflict markers.
   - **Result:** Re-read the modified region and confirmed all conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) are gone and formatting/types remain consistent.

## Review items from Round 4
- **Required changes:** None (`VERDICT: APPROVED`).

## Checks not run
Shell commands cannot be executed in this run, so the following checks were not run and should be run by the supervisor in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check` (typecheck, lint, unit tests including `tests/unit/accounts/account-lifecycle.test.ts`)
- `npm run build`
- `npm run e2e`
- Live Arabic photo check (only if `.env` contains `GEMINI_API_KEY`, within $0.10)

## Anything unfinished, uncertain, or different from the brief
- None. Only the merge conflict listed in the prompt was resolved; the rest of the approved `08-ai-expert` implementation was left unchanged.
