# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): FAILED:

  - src/modules/guides/components/GuideSectionClient.tsx:1: 414 lines, over the limit of 400. Split it into smaller files, each with one job.
  - src/modules/safety/service.ts:1: 1375 lines; it already had 1122 (over the limit of 400) and grew by more than 100. Move the new part, with its one job, into a new file.
  - tests/unit/safety/risk-follows-job.test.ts:1: 701 lines, over the limit of 600. Split it into smaller files, each with one job.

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

## Every failure, one per line

F1. habit: src/modules/guides/components/GuideSectionClient.tsx:1: 414 lines, over the limit of 400. Split it into smaller files, each with one job.
F2. habit: src/modules/safety/service.ts:1: 1375 lines; it already had 1122 (over the limit of 400) and grew by more than 100. Move the new part, with its one job, into a new file.
F3. habit: tests/unit/safety/risk-follows-job.test.ts:1: 701 lines, over the limit of 600. Split it into smaller files, each with one job.

RESULT: FAILED
