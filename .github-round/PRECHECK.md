# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/assistant/context.ts:1: grew from 1244 to 1313 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/server/ai/scripted.ts:1: grew from 835 to 868 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed
- lint warnings compared with main: no new warnings

RESULT: PASSED

## Guard: changes that can make the checks prove less

Nothing flagged.
