# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/assistant/service.ts:1: grew from 4479 to 4502 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/guides/service.ts:1: grew from 2525 to 2587 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/records/service.ts:1: grew from 3368 to 3399 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/visuals/service.ts:1: grew from 2856 to 2907 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: tests/unit/accounts/account-lifecycle.test.ts:1: grew from 825 to 875 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: tests/unit/records/service.test.ts:1: grew from 723 to 767 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

RESULT: PASSED
