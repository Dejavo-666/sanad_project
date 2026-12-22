# Tester fix guard, sanad/26-moderation, round 1

The build failed its checks, so the senior tester fixed the code itself (the owner's rule, 20 December 2026). Its earlier tests were locked: whatever the run did to them was put back before anything was kept.

## Locked tests (each must have the same id in the round's commit: git rev-parse HEAD:<path>)

- `projects/sanad/product/tests/unit/senior/26-moderation/author-controls.edge.test.ts` 9b153558a2e41dce65f49d65de853f00f50abdee
- `projects/sanad/product/tests/unit/senior/26-moderation/edits.edge.test.ts` 1a2b5fdb1208a653a76507e621de8a8fc0b38fd6
- `projects/sanad/product/tests/unit/senior/26-moderation/helpers.ts` 19d28b138b359c5149c0b39f3db488424992449d
- `projects/sanad/product/tests/unit/senior/26-moderation/job-and-edits.edge.test.ts` 5fcbab87bd928686bd18f8e0ea6438d2c0e7f98b
- `projects/sanad/product/tests/unit/senior/26-moderation/policy-decisions.edge.test.ts` 59e878cb85434f3dd03e5e10e7022cf6226f2edc
- `projects/sanad/product/tests/unit/senior/26-moderation/quick-rules.edge.test.ts` 7d6d22cf2f8809fbbc734ba815eacd3bc8ae3ce5
- `projects/sanad/product/tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts` 5ab53340adbbc34f93026d84a9771d716ab3e4bc
- `projects/sanad/product/tests/unit/senior/26-moderation/reports-route.edge.test.ts` 90bd2c69889230aea6fe7af3f224890a23a1a876
- `projects/sanad/product/tests/unit/senior/26-moderation/ui.edge.test.ts` 6e415d5ffe5479b46eac172f93e92f7d23183aa7
- `projects/sanad/product/tests/unit/senior/26-moderation/verified-community.test.ts` 575d1718fbbea6d4ef7b272270e2d05fcbbd7d14

## Earlier tests the run changed or deleted, put back by the guard

None.

## Check settings and package files the run changed, put back by the guard

None.

## Changes outside the product, thrown away

None.

## The worker's tests the tester changed (the review judges each: a correction, never a loosened test)

- projects/sanad/product/tests/e2e/moderation.spec.ts: 0 assertion line(s) and 0 test(s) removed, 1 line(s) added

## New tests by the tester

- projects/sanad/product/tests/unit/senior/26-moderation/fix-1.test.ts

## Code files the tester changed

- projects/sanad/product/src/app/api/reports/route.ts
- projects/sanad/product/src/modules/community/similar-provider.ts
- projects/sanad/product/src/modules/moderation/components/AuthorModerationPanel.tsx
- projects/sanad/product/src/modules/moderation/components/ModerationQueueClient.tsx
- projects/sanad/product/src/modules/moderation/components/ModerationQueueParts.tsx
- projects/sanad/product/src/modules/moderation/decision-direct.ts
- projects/sanad/product/src/modules/moderation/format.ts
- projects/sanad/product/src/modules/moderation/queue-view.ts
- projects/sanad/product/src/modules/safety/rules.ts
