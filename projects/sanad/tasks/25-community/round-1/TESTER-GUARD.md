# Tester fix guard, sanad/25-community, round 1

The build failed its checks, so the senior tester fixed the code itself (the owner's rule, 20 December 2026). Its earlier tests were locked: whatever the run did to them was put back before anything was kept.

## Locked tests (each must have the same id in the round's commit: git rev-parse HEAD:<path>)

- `projects/sanad/product/tests/unit/senior/25-community/feed-search.test.ts` a471a2f0ff978ecdca71767d03afeeb618ff4610
- `projects/sanad/product/tests/unit/senior/25-community/helpers.ts` 1e3b676e1771276aad2f44639554e5d440e65c97
- `projects/sanad/product/tests/unit/senior/25-community/messages-and-nav.test.ts` 0ccd07f18a55786da388660ef709f4c18b88329c
- `projects/sanad/product/tests/unit/senior/25-community/moderation-hooks.test.ts` faf64e185cda81523e4b73d7e2a908a84500e30f
- `projects/sanad/product/tests/unit/senior/25-community/profile-social.test.ts` 1445c4f6ce5317df8a9a27eda9cbb37ea6ff5281
- `projects/sanad/product/tests/unit/senior/25-community/route-access.test.ts` be751d3308e6187b7a656b3633bf683b59598a05
- `projects/sanad/product/tests/unit/senior/25-community/share-privacy.test.ts` b91edc89f77cccb6873dda47a62bff8199b1587d
- `projects/sanad/product/tests/unit/senior/25-community/ui-post-content.test.ts` 81de0fdaeb9262c3010f1bb50d1374b731d04328
- `projects/sanad/product/tests/unit/senior/25-community/ui-profile-page.test.ts` 43688a6831689bd50efb526d51accaf5d4c6b156
- `projects/sanad/product/tests/unit/senior/25-community/ui-shell-digits.test.ts` 6dc8cb5aaf2732c04a528e63d2200da61642b02c
- `projects/sanad/product/tests/unit/senior/25-community/video.test.ts` 8e229cf49e95f62ddc672c7db976480fc6559212

## Earlier tests the run changed or deleted, put back by the guard

None.

## Check settings and package files the run changed, put back by the guard

None.

## Changes outside the product, thrown away

- projects/sanad/product/src/app/api/auth/[...all]/route.ts

## The worker's tests the tester changed (the review judges each: a correction, never a loosened test)

- projects/sanad/product/tests/e2e/community.spec.ts: 0 assertion line(s) and 0 test(s) removed, 38 line(s) added
- projects/sanad/product/tests/e2e/community-seed.ts: 0 assertion line(s) and 0 test(s) removed, 0 line(s) added

## New tests by the tester

- projects/sanad/product/tests/unit/senior/25-community/fix-1.test.ts

## Code files the tester changed

- projects/sanad/product/messages/ar/community.json
- projects/sanad/product/messages/en/community.json
- projects/sanad/product/src/app/[locale]/(app)/u/[handle]/page.tsx
- projects/sanad/product/src/app/global-error.tsx
- projects/sanad/product/src/lib/hydraulics/pipes.ts
- projects/sanad/product/src/lib/units.ts
- projects/sanad/product/src/modules/academy/service-practicals.ts
- projects/sanad/product/src/modules/accounts/types.ts
- projects/sanad/product/src/modules/assistant/context.ts
- projects/sanad/product/src/modules/assistant/service.ts
- projects/sanad/product/src/modules/community/components/PostContent.tsx
- projects/sanad/product/src/modules/community/post-create.ts
- projects/sanad/product/src/modules/community/post-helpers.ts
- projects/sanad/product/src/modules/community/post-read.ts
- projects/sanad/product/src/modules/community/search-provider.ts
- projects/sanad/product/src/modules/documents/service.ts
- projects/sanad/product/src/modules/examples/service.ts
- projects/sanad/product/src/modules/farm/design.ts
- projects/sanad/product/src/modules/fixes/adapt.ts
- projects/sanad/product/src/modules/fixes/service.ts
- projects/sanad/product/src/modules/guides/checks.ts
- projects/sanad/product/src/modules/lesson-editor/service.ts
- projects/sanad/product/src/modules/records/export.ts
- projects/sanad/product/src/modules/regions/packs.ts
- projects/sanad/product/src/modules/safety/rules.ts
- projects/sanad/product/src/modules/safety/service.ts
- projects/sanad/product/src/modules/search/display.ts
- projects/sanad/product/src/modules/skills/practical-definitions.ts
- projects/sanad/product/src/modules/skills/skills-copy.ts
- projects/sanad/product/src/modules/uploads/service.ts
- projects/sanad/product/src/server/http.ts
