# Report — task 22 skills, fix attempt 3

## Summary

I fixed the learning record so a withdrawn practical task shows the date its approval was withdrawn (`revokedAt`) instead of its original approval date (`data.earnedAt`). The change is in the shared `RecordDocument` component, used by the learning record page. The quick check and the full `wf-check` run both passed.

## Steps

1. **F1 / T1 — withdrawn practical date in the learning record.**
   - Read `src/modules/skills/components/RecordDocument.tsx` and the failing senior test `tests/unit/senior/22-skills/fresh-record-document.test.ts`.
   - Searched the whole product for `withdrawnOn`, `practicalsWithdrawn`, and `revokedAt`. The only place that renders the withdrawal date is `renderAchievement` in `src/modules/skills/components/RecordDocument.tsx`; `src/modules/skills/service-certificates.ts` only groups already-filtered entries and uses `data.earnedAt` for active certificates, not withdrawal lines.
   - Changed `renderAchievement` in `src/modules/skills/components/RecordDocument.tsx` so the `withdrawnOn` date key uses `entry.revokedAt ?? entry.createdAt`, while the completed, tested-out, level and approved date lines keep using `entry.data.earnedAt` with the `entry.createdAt` fallback.
   - Result: a withdrawn practical shows the revocation date in English and Arabic, and the existing date rules for every other entry are unchanged.

## Checks

Quick check (`.handoff/QUICK-TESTS.txt` listed `tests/unit/senior/22-skills/fresh-record-document.test.ts`, `tests/unit/senior/22-skills/ui-and-messages.edge.test.ts`, `tests/unit/senior/22-skills/fresh-record-page.test.ts`):

Command: `wf-check`

Result lines from the quick run:

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- RESULT: PASSED

Final full check (after emptying `.handoff/QUICK-TESTS.txt`):

Command: `wf-check`

Result lines from the last full run (run 2, product folder as of 2026-12-20 15:16:09 UTC):

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed
- RESULT: PASSED

No failures remain.

## Checks not run

None; only `wf-check` was used.

## Unfinished or uncertain

Nothing unfinished. If a malformed withdrawn achievement has no `revokedAt`, the component falls back to `entry.createdAt`; normal withdrawn achievements always have `revokedAt` set by `service-reviews.ts`.
