# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/accounts/components/ProfileView.tsx:1: grew from 730 to 759 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/documents/service.ts:1: grew from 1640 to 1717 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/expert/components/ExpertWorkspace.tsx:1: grew from 612 to 646 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/expert/service.ts:1: grew from 1884 to 1914 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/guides/service.ts:1: grew from 2502 to 2525 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/visuals/service.ts:1: grew from 2765 to 2856 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/server/jobs.ts:1: grew from 701 to 733 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: tests/unit/accounts/account-lifecycle.test.ts:1: grew from 782 to 825 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

RESULT: PASSED
