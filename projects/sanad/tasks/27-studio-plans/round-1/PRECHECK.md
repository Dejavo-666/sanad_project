# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/accounts/components/ProfileView.tsx:1: grew from 730 to 759 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/documents/service.ts:1: grew from 1640 to 1726 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/modules/expert/components/ExpertWorkspace.tsx:1: grew from 612 to 636 lines (over the limit of 400); the review judges whether a part should move to its own file.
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
- `npm run e2e`: FAILED (exit code 1). End of its output:

````
    Expected: 1
    Received: 0

    Call Log:
    - Timeout 90000ms exceeded while waiting on the predicate

      141 |           { timeout: 90_000 },
      142 |         )
    > 143 |         .toBe(1);
          |          ^
      144 |
      145 |       await adminPage.goto(`/${locale}/admin/content/${pieceId}`);
      146 |       await expect(adminPage.getByTestId('studio-piece-detail')).toBeVisible();
        at projects/sanad/product/tests/e2e/admin.spec.ts:143:10

    Error Context: test-results/admin-administrator-create-8175a-a-user-reads-a-lesson-in-ar-desktop/error-context.md

    Retry #1 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 1
    Received: 0

    Call Log:
    - Timeout 90000ms exceeded while waiting on the predicate

      141 |           { timeout: 90_000 },
      142 |         )
    > 143 |         .toBe(1);
          |          ^
      144 |
      145 |       await adminPage.goto(`/${locale}/admin/content/${pieceId}`);
      146 |       await expect(adminPage.getByTestId('studio-piece-detail')).toBeVisible();
        at projects/sanad/product/tests/e2e/admin.spec.ts:143:10

    Error Context: test-results/admin-administrator-create-8175a-a-user-reads-a-lesson-in-ar-desktop-retry1/error-context.md

    Retry #2 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 1
    Received: 0

    Call Log:
    - Timeout 90000ms exceeded while waiting on the predicate

      141 |           { timeout: 90_000 },
      142 |         )
    > 143 |         .toBe(1);
          |          ^
      144 |
      145 |       await adminPage.goto(`/${locale}/admin/content/${pieceId}`);
      146 |       await expect(adminPage.getByTestId('studio-piece-detail')).toBeVisible();
        at projects/sanad/product/tests/e2e/admin.spec.ts:143:10

    Error Context: test-results/admin-administrator-create-8175a-a-user-reads-a-lesson-in-ar-desktop-retry2/error-context.md

  7) [desktop] › tests/e2e/admin.spec.ts:185:1 › Arabic limit notice, plans page and free safety features at the limit 

    Error: expect(locator).toBeVisible() failed

    Locator:  getByTestId('emergency-box').first()
    Expected: visible
    Received: hidden
    Timeout:  5000ms

    Call log:
      - Expect "toBeVisible" getByTestId('emergency-box').first() with timeout 5000ms
      - waiting for getByTestId('emergency-box').first()
        14 × locator resolved to <div data-country="JO" data-testid="emergency-box" class="flex flex-col gap-4 rounded-card border border-danger/30 border-s-4 border-s-danger bg-danger-soft/50 p-4 text-start">…</div>
           - unexpected value "hidden"


      346 |
      347 |     await userPage.goto(`/ar/projects/${projectId}`);
    > 348 |     await expect(userPage.getByTestId('emergency-box').first()).toBeVisible();
          |                                                                 ^
      349 |   } finally {
      350 |     if (server) await stopSkillsServer(server);
      351 |     for (const context of contexts) await context.close();
        at projects/sanad/product/tests/e2e/admin.spec.ts:348:65

    Error Context: test-results/admin-Arabic-limit-notice--605bb-afety-features-at-the-limit-desktop/error-context.md

    Retry #1 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toBeVisible() failed

    Locator:  getByTestId('emergency-box').first()
    Expected: visible
    Received: hidden
    Timeout:  5000ms

    Call log:
      - Expect "toBeVisible" getByTestId('emergency-box').first() with timeout 5000ms
      - waiting for getByTestId('emergency-box').first()
        14 × locator resolved to <div data-country="JO" data-testid="emergency-box" class="flex flex-col gap-4 rounded-card border border-danger/30 border-s-4 border-s-danger bg-danger-soft/50 p-4 text-start">…</div>
           - unexpected value "hidden"


      346 |
      347 |     await userPage.goto(`/ar/projects/${projectId}`);
    > 348 |     await expect(userPage.getByTestId('emergency-box').first()).toBeVisible();
          |                                                                 ^
      349 |   } finally {
      350 |     if (server) await stopSkillsServer(server);
      351 |     for (const context of contexts) await context.close();
        at projects/sanad/product/tests/e2e/admin.spec.ts:348:65

    Error Context: test-results/admin-Arabic-limit-notice--605bb-afety-features-at-the-limit-desktop-retry1/error-context.md

    Retry #2 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toBeVisible() failed

    Locator:  getByTestId('emergency-box').first()
    Expected: visible
    Received: hidden
    Timeout:  5000ms

    Call log:
      - Expect "toBeVisible" getByTestId('emergency-box').first() with timeout 5000ms
      - waiting for getByTestId('emergency-box').first()
        14 × locator resolved to <div data-country="JO" data-testid="emergency-box" class="flex flex-col gap-4 rounded-card border border-danger/30 border-s-4 border-s-danger bg-danger-soft/50 p-4 text-start">…</div>
           - unexpected value "hidden"


      346 |
      347 |     await userPage.goto(`/ar/projects/${projectId}`);
    > 348 |     await expect(userPage.getByTestId('emergency-box').first()).toBeVisible();
          |                                                                 ^
      349 |   } finally {
      350 |     if (server) await stopSkillsServer(server);
      351 |     for (const context of contexts) await context.close();
        at projects/sanad/product/tests/e2e/admin.spec.ts:348:65

    Error Context: test-results/admin-Arabic-limit-notice--605bb-afety-features-at-the-limit-desktop-retry2/error-context.md

  7 failed
    [phone] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in en 
    [phone] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in ar 
    [phone] › tests/e2e/admin.spec.ts:185:1 › Arabic limit notice, plans page and free safety features at the limit 
    [tablet] › tests/e2e/admin.spec.ts:185:1 › Arabic limit notice, plans page and free safety features at the limit 
    [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in en 
    [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in ar 
    [desktop] › tests/e2e/admin.spec.ts:185:1 › Arabic limit notice, plans page and free safety features at the limit 
  32 skipped
  158 passed (38.7m)
````

- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

## Every failure, one per line

F1. browser test: tests/e2e/admin.spec.ts > Arabic limit notice, plans page and free safety features at the limit
F2. browser test: tests/e2e/admin.spec.ts > administrator creates, reviews, publishes and a user reads a lesson in ar
F3. browser test: tests/e2e/admin.spec.ts > administrator creates, reviews, publishes and a user reads a lesson in en

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
