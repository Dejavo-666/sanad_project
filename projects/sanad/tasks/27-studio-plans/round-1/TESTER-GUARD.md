# Tester fix guard, sanad/27-studio-plans, round 1

The build failed its checks, so the senior tester fixed the code itself (the owner's rule, 20 December 2026). Its earlier tests were locked: whatever the run did to them was put back before anything was kept.

## Locked tests (each must have the same id in the round's commit: git rev-parse HEAD:<path>)

- `projects/sanad/product/tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts` d7d441d99a9559a29e5e83b1174212077ab384a4
- `projects/sanad/product/tests/unit/senior/27-studio-plans/admin-services.edge.test.ts` 03861af67edb2cb3e7054b1a17cbfc6495324f3e
- `projects/sanad/product/tests/unit/senior/27-studio-plans/groups-invites.edge.test.ts` 97670615ee7a1fda1b6f80c8df80ba7d05add04c
- `projects/sanad/product/tests/unit/senior/27-studio-plans/helpers.ts` f9f18d8b9f7a9d359dffe4d21321556253504142
- `projects/sanad/product/tests/unit/senior/27-studio-plans/plans-limits.edge.test.ts` b1dfff9d874ca4bab6da00a5086eddd7b93ae90b
- `projects/sanad/product/tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts` 934621a9a9d784cdea850f33999e21f1b9c8b7b3
- `projects/sanad/product/tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts` acc4da1fba22697cbe736ff937aea90d295fd504
- `projects/sanad/product/tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts` 3e1cefedd6d7f57ded0c1b64e2128ad5e9d3921f
- `projects/sanad/product/tests/unit/senior/27-studio-plans/ui.edge.test.ts` d0b341369adffed84547baa51d98be733b867b82

## Earlier tests the run changed or deleted, put back by the guard

None.

## Check settings and package files the run changed, put back by the guard

None.

## Changes outside the product, thrown away

None.

## The worker's tests the tester changed (the review judges each: a correction, never a loosened test)

- projects/sanad/product/tests/e2e/journeys.spec.ts: 0 assertion line(s) and 0 test(s) removed, 4 line(s) added
- projects/sanad/product/tests/unit/studio/publishing.test.ts: 0 assertion line(s) and 0 test(s) removed, 9 line(s) added

## New tests by the tester

None.

## Code files the tester changed

- projects/sanad/product/db/migrations/0027_studio_plans.sql
- projects/sanad/product/messages/ar/plans.json
- projects/sanad/product/messages/en/plans.json
- projects/sanad/product/src/app/api/admin/content/[id]/reports/[reportId]/route.ts
- projects/sanad/product/src/app/api/admin/content/[id]/route.ts
- projects/sanad/product/src/db/schema/studio.ts
- projects/sanad/product/src/modules/academy/content-check-lesson.ts
- projects/sanad/product/src/modules/academy/content-check-syllabus.ts
- projects/sanad/product/src/modules/plans/components/GroupPanel.tsx
- projects/sanad/product/src/modules/studio/checks.ts
- projects/sanad/product/src/modules/studio/fixes-admin.ts
- projects/sanad/product/src/modules/studio/fixes-checks.ts
- projects/sanad/product/src/modules/studio/fixes-versions.ts
- projects/sanad/product/src/modules/studio/generation-persist.ts
- projects/sanad/product/src/modules/studio/list-pieces.ts
- projects/sanad/product/src/modules/studio/reader.ts
- projects/sanad/product/src/modules/studio/reports.ts
- projects/sanad/product/src/modules/studio/review-actions.ts
- projects/sanad/product/src/modules/studio/reviews.ts
- projects/sanad/product/src/modules/studio/versions.ts
