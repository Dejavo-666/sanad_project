# Tester fix guard, sanad/28-hardening, round 2

The build failed its checks, so the senior tester fixed the code itself (the owner's rule, 20 December 2026). Its earlier tests were locked: whatever the run did to them was put back before anything was kept.

## Locked tests (each must have the same id in the round's commit: git rev-parse HEAD:<path>)

- `projects/sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts` ef8446afc98ed061ad15c411a64b08ed3ff06409
- `projects/sanad/product/tests/unit/senior/28-hardening/backup-hardening.test.ts` 5ccc83bc1cbed8eb915ae6fbd2466c1bf4349a5e
- `projects/sanad/product/tests/unit/senior/28-hardening/backup-signin.test.ts` e120c3cd5004f44167b2df46501cbe612d18748d
- `projects/sanad/product/tests/unit/senior/28-hardening/docs-security.test.ts` 448a2805e95e8c26f31737d740f0e6874ac9cf61
- `projects/sanad/product/tests/unit/senior/28-hardening/headers-and-matcher.test.ts` 6ceb14e7f32965f9a42504b6143f648496525afd
- `projects/sanad/product/tests/unit/senior/28-hardening/helpers.ts` 18b121ebb72adbab1e1610f46f5da6215fad7f7f
- `projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts` 6c20493115d81037452195da2dfac9ce4aeea23d
- `projects/sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts` 2c8918276e8685fac2a9966bc3b639cc8c47e310

## Earlier tests the run changed or deleted, put back by the guard

None.

## Check settings and package files the run changed, put back by the guard

None.

## Changes outside the product, thrown away

None.

## The worker's tests the tester changed (the review judges each: a correction, never a loosened test)

None.

## New tests by the tester

None.

## Code files the tester changed

- projects/sanad/product/docs/SECURITY.md
- projects/sanad/product/scripts/lib/start-steps.ts
- projects/sanad/product/src/modules/documents/search.ts
- projects/sanad/product/src/modules/documents/user-data.ts
- projects/sanad/product/src/modules/manual-search/service.ts
- projects/sanad/product/src/modules/manual-search/types.ts
- projects/sanad/product/src/modules/projects/service.ts
- projects/sanad/product/src/modules/projects/types.ts
- projects/sanad/product/src/modules/projects/user-data.ts
- projects/sanad/product/src/modules/records/similar.ts
- projects/sanad/product/src/modules/records/user-data.ts
- projects/sanad/product/src/modules/safety/service.ts
- projects/sanad/product/src/modules/search/rate-limit.ts
- projects/sanad/product/src/modules/search/service.ts
- projects/sanad/product/src/modules/search/types.ts
- projects/sanad/product/src/modules/search/user-data.ts
- projects/sanad/product/src/proxy.ts
