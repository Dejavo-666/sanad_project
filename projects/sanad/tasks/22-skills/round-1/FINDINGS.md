# Senior tester findings, sanad/22-skills, round 1, attempt 3

## Summary
The earlier problem F1/T1 is fixed: a withdrawn practical task in the learning record now shows its revocation date (`revokedAt`) in English and Arabic, not its approval date. No new problems found.

## Earlier problems
| # | Fixed? | Evidence (test file and name, and its result or error) |
|---|---|---|
| F1 / T1 | yes | `tests/unit/senior/22-skills/fresh-record-document.test.ts` > "shows the withdrawal date, not the approval date, for a withdrawn practical task" passed in wf-check run 1. `RecordDocument.tsx` now uses `entry.revokedAt ?? entry.createdAt` for the `withdrawnOn` date line, while the other date lines still use `entry.data.earnedAt` with the `entry.createdAt` fallback. |

## New problems caused by the fix
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| — | — | None found. | — | — | — |

## Tests changed or added
- `tests/unit/senior/22-skills/fix-a3.test.ts`: added two tests for the cases the fix opened: (1) a withdrawn practical with no `data.earnedAt` still shows its `revokedAt` date in English and Arabic instead of `createdAt`; (2) a withdrawn entry without `revokedAt` falls back to `createdAt`, not the approval date. No existing tests were changed.

## Check results
wf-check run 1 (quick check, 2026-12-20 15:48:29 UTC):

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: Outside links not checked in a quick check (they are checked in every full run).
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

RESULT: PASSED
