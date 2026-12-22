# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/assistant/context.ts:1: grew from 1244 to 1313 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/server/ai/scripted.ts:1: grew from 835 to 868 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````

 ❯ tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts:206:41
    204|       );
    205|       expect(item).toBeDefined();
    206|       expect(item?.allowedHumanActions).toEqual(['limit', 'reject', 'r…
       |                                         ^
    207|     } finally {
    208|       await cleanup();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/7]⎯

 FAIL  tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts > senior moderation reports, queue and decisions > refuses to publish a limited professional-only post again
AssertionError: promise resolved "{ …(25) }" instead of rejecting

- Expected
+ Received

- Error {
-   "message": "rejected promise",
+ {
+   "audience": "everyone",
+   "body": "I opened the gas water heater and cleaned the burner myself.",
+   "categorySlug": null,
+   "createdAt": 2026-12-22T03:40:04.385Z,
+   "heldAt": null,
+   "id": "9f2c31ce-0f12-450a-9bc2-846931fd607a",
+   "kind": "tip",
+   "locale": "en",
+   "media": [],
+   "moderationReason": null,
+   "parentPostId": null,
+   "projectId": null,
+   "publishedAt": 2026-12-22T03:40:04.474Z,
+   "reviewRequestedAt": null,
+   "share": {
+     "description": "I opened the gas water heater and cleaned the burner myself.",
+     "outcome": "running",
+     "title": "Gas water heater cleaning",
+   },
+   "status": "published",
+   "title": "Gas water heater cleaning",
+   "trust": "community",
+   "updatedAt": 2026-12-22T03:40:04.483Z,
+   "userId": "259579d9-47ca-408b-b50d-bb4d5a83ee4c",
+   "verifiedAt": null,
+   "verifiedBy": null,
+   "verifiedHash": null,
+   "version": 1,
+   "videoDescription": null,
  }

 ❯ tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts:454:8
    452|       await expect(
    453|         moderatePostDirect(huda.id, post.id, 'published', { db }),
    454|       ).rejects.toMatchObject({ code: 'forbidden' });
       |        ^
    455|     } finally {
    456|       await cleanup();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/7]⎯

 FAIL  tests/unit/senior/26-moderation/reports-route.edge.test.ts > senior reports API route > answers 404 for a missing or non-active fix report and stores no orphan report
AssertionError: expected 201 to be 404 // Object.is equality

- Expected
+ Received

- 404
+ 201

 ❯ tests/unit/senior/26-moderation/reports-route.edge.test.ts:160:28
    158|       jsonRequest({ targetType: 'fix', targetId: missingId, reason: 'w…
    159|     );
    160|     expect(missing.status).toBe(404);
       |                            ^
    161|     const reviewId = await insertFix(db, author.id, 'review');
    162|     const inactive = await reportsRoute.POST(

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/7]⎯

 FAIL  tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > uses one digit system across the Arabic queue evidence
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/senior/26-moderation/ui.edge.test.ts:139:58
    137|     const latin = text.match(/[0-9]/g) ?? [];
    138|     expect(localized.length + latin.length).toBeGreaterThan(0);
    139|     expect(localized.length === 0 || latin.length === 0).toBe(true);
       |                                                          ^
    140|   });
    141|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/7]⎯

 FAIL  tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > shows the reason for a removed post to its author
AssertionError: expected '<section class="flex flex-col gap-4 r…' to contain 'Repeated advertising in comments.'

Expected: "Repeated advertising in comments."
Received: "<section class="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start" data-testid="author-moderation-panel"><div class="flex flex-wrap items-center gap-2"><span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium border-danger/25 bg-danger-soft text-danger"><span><span data-testid="moderation-author-status">Removed</span></span></span></div><div class="flex flex-wrap items-center gap-2"></div></section>"

 ❯ tests/unit/senior/26-moderation/ui.edge.test.ts:162:18
    160|       'en',
    161|     );
    162|     expect(html).toContain('Repeated advertising in comments.');
       |                  ^
    163|     expect(html).toContain(messageText('en', 'moderation', 'reasons.sp…
    164|     expect(html).toContain(messageText('en', 'moderation', 'author.rea…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/7]⎯

 FAIL  tests/unit/senior/26-moderation/verified-community.test.ts > senior verified community solutions > finds Arabic verified solutions when query and post both use the definite article
AssertionError: expected [] to include 'post:f5a573c0-f6fb-4ff5-b80b-5ad26454…'
 ❯ tests/unit/senior/26-moderation/verified-community.test.ts:174:50
    172|         { db },
    173|       );
    174|       expect(results.map((result) => result.id)).toContain(`post:${pos…
       |                                                  ^
    175|     } finally {
    176|       await cleanup();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/7]⎯


 Test Files  5 failed | 314 passed (319)
      Tests  7 failed | 2870 passed (2877)
   Start at  03:32:02
   Duration  1188.52s (tests 93%, import 7%)

    Isolate  319 workers spawned · ~198ms startup each (spawn + environment, per file)
             at least ~15.61s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/26-moderation/quick-rules.edge.test.ts,title=tests/unit/senior/26-moderation/quick-rules.edge.test.ts > senior moderation quick-rule edges > flags insults even when an invisible mark splits the word,line=76,column=71::AssertionError: expected [] to not deeply equal []%0A%0ACompared values have no visual difference.%0A%0A ❯ tests/unit/senior/26-moderation/quick-rules.edge.test.ts:76:71%0A%0A

::error file=projects/sanad/product/tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts,title=tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts > senior moderation reports%2C queue and decisions > offers only limit%2C reject and remove for a professional-only post after review is requested,line=206,column=41::AssertionError: expected [ 'publish', 'limit', 'reject', …(5) ] to deeply equal [ 'limit', 'reject', 'remove' ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A+   "publish",%0A    "limit",%0A    "reject",%0A    "remove",%0A+   "warn",%0A+   "suspend",%0A+   "dismiss",%0A+

::error file=projects/sanad/product/tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts,title=tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts > senior moderation reports%2C queue and decisions > refuses to publish a limited professional-only post again,line=454,column=8::AssertionError: promise resolved "{ …(25) }" instead of rejecting%0A%0A- Expected%0A+ Received%0A%0A- Error {%0A-   "message": "rejected promise",%0A+ {%0A+   "audience": "everyone",%0A+   "body": "I opened the gas water heater and cleaned the burner myself.",%0A+   "categorySlug": null,%0A+   "create

::error file=projects/sanad/product/tests/unit/senior/26-moderation/reports-route.edge.test.ts,title=tests/unit/senior/26-moderation/reports-route.edge.test.ts > senior reports API route > answers 404 for a missing or non-active fix report and stores no orphan report,line=160,column=28::AssertionError: expected 201 to be 404 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 404%0A+ 201%0A%0A ❯ tests/unit/senior/26-moderation/reports-route.edge.test.ts:160:28%0A%0A

::error file=projects/sanad/product/tests/unit/senior/26-moderation/ui.edge.test.ts,title=tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > uses one digit system across the Arabic queue evidence,line=139,column=58::AssertionError: expected false to be true // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- true%0A+ false%0A%0A ❯ tests/unit/senior/26-moderation/ui.edge.test.ts:139:58%0A%0A

::error file=projects/sanad/product/tests/unit/senior/26-moderation/ui.edge.test.ts,title=tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > shows the reason for a removed post to its author,line=162,column=18::AssertionError: expected '<section class="flex flex-col gap-4 r…' to contain 'Repeated advertising in comments.'%0A%0AExpected: "Repeated advertising in comments."%0AReceived: "<section class="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start" data-testid="author-moderation-panel"><div class="flex flex-wrap items-center gap-2">

::error file=projects/sanad/product/tests/unit/senior/26-moderation/verified-community.test.ts,title=tests/unit/senior/26-moderation/verified-community.test.ts > senior verified community solutions > finds Arabic verified solutions when query and post both use the definite article,line=174,column=50::AssertionError: expected [] to include 'post:f5a573c0-f6fb-4ff5-b80b-5ad26454…'%0A ❯ tests/unit/senior/26-moderation/verified-community.test.ts:174:50%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 1). End of its output:

````
      - waiting for getByTestId('moderation-author-status')
        2 × locator resolved to <span data-testid="moderation-author-status">غير منشور</span>
          - unexpected value "غير منشور"
        4 × locator resolved to <span data-testid="moderation-author-status">جارٍ فحص منشورك</span>
          - unexpected value "جارٍ فحص منشورك"
        8 × locator resolved to <span data-testid="moderation-author-status">بانتظار مراجعة بشريّة</span>
          - unexpected value "بانتظار مراجعة بشريّة"


      311 |       await ranaPage.getByTestId('post-edit-submit').click();
      312 |       expect((await editedResponse).status()).toBe(200);
    > 313 |       await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
          |                                                                      ^
      314 |         message(locale, 'status.published', 'moderation'),
      315 |       );
      316 |
        at projects/sanad/product/tests/e2e/moderation.spec.ts:313:70

    Error Context: test-results/moderation-moderation-journey-in-ar-tablet-retry1/error-context.md

    Retry #2 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('moderation-author-status')
    Expected: "منشور"
    Received: "بانتظار مراجعة بشريّة"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByTestId('moderation-author-status') with timeout 5000ms
      - waiting for getByTestId('moderation-author-status')
        2 × locator resolved to <span data-testid="moderation-author-status">غير منشور</span>
          - unexpected value "غير منشور"
        4 × locator resolved to <span data-testid="moderation-author-status">جارٍ فحص منشورك</span>
          - unexpected value "جارٍ فحص منشورك"
        8 × locator resolved to <span data-testid="moderation-author-status">بانتظار مراجعة بشريّة</span>
          - unexpected value "بانتظار مراجعة بشريّة"


      311 |       await ranaPage.getByTestId('post-edit-submit').click();
      312 |       expect((await editedResponse).status()).toBe(200);
    > 313 |       await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
          |                                                                      ^
      314 |         message(locale, 'status.published', 'moderation'),
      315 |       );
      316 |
        at projects/sanad/product/tests/e2e/moderation.spec.ts:313:70

    Error Context: test-results/moderation-moderation-journey-in-ar-tablet-retry2/error-context.md

  3) [desktop] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in ar ─────────────────────

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('moderation-author-status')
    Expected: "منشور"
    Received: "بانتظار مراجعة بشريّة"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByTestId('moderation-author-status') with timeout 5000ms
      - waiting for getByTestId('moderation-author-status')
        2 × locator resolved to <span data-testid="moderation-author-status">غير منشور</span>
          - unexpected value "غير منشور"
        4 × locator resolved to <span data-testid="moderation-author-status">جارٍ فحص منشورك</span>
          - unexpected value "جارٍ فحص منشورك"
        8 × locator resolved to <span data-testid="moderation-author-status">بانتظار مراجعة بشريّة</span>
          - unexpected value "بانتظار مراجعة بشريّة"


      311 |       await ranaPage.getByTestId('post-edit-submit').click();
      312 |       expect((await editedResponse).status()).toBe(200);
    > 313 |       await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
          |                                                                      ^
      314 |         message(locale, 'status.published', 'moderation'),
      315 |       );
      316 |
        at projects/sanad/product/tests/e2e/moderation.spec.ts:313:70

    Error Context: test-results/moderation-moderation-journey-in-ar-desktop/error-context.md

    Retry #1 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('moderation-author-status')
    Expected: "منشور"
    Received: "بانتظار مراجعة بشريّة"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByTestId('moderation-author-status') with timeout 5000ms
      - waiting for getByTestId('moderation-author-status')
        2 × locator resolved to <span data-testid="moderation-author-status">غير منشور</span>
          - unexpected value "غير منشور"
        4 × locator resolved to <span data-testid="moderation-author-status">جارٍ فحص منشورك</span>
          - unexpected value "جارٍ فحص منشورك"
        8 × locator resolved to <span data-testid="moderation-author-status">بانتظار مراجعة بشريّة</span>
          - unexpected value "بانتظار مراجعة بشريّة"


      311 |       await ranaPage.getByTestId('post-edit-submit').click();
      312 |       expect((await editedResponse).status()).toBe(200);
    > 313 |       await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
          |                                                                      ^
      314 |         message(locale, 'status.published', 'moderation'),
      315 |       );
      316 |
        at projects/sanad/product/tests/e2e/moderation.spec.ts:313:70

    Error Context: test-results/moderation-moderation-journey-in-ar-desktop-retry1/error-context.md

    Retry #2 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('moderation-author-status')
    Expected: "منشور"
    Received: "بانتظار مراجعة بشريّة"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByTestId('moderation-author-status') with timeout 5000ms
      - waiting for getByTestId('moderation-author-status')
        2 × locator resolved to <span data-testid="moderation-author-status">غير منشور</span>
          - unexpected value "غير منشور"
        4 × locator resolved to <span data-testid="moderation-author-status">جارٍ فحص منشورك</span>
          - unexpected value "جارٍ فحص منشورك"
        8 × locator resolved to <span data-testid="moderation-author-status">بانتظار مراجعة بشريّة</span>
          - unexpected value "بانتظار مراجعة بشريّة"


      311 |       await ranaPage.getByTestId('post-edit-submit').click();
      312 |       expect((await editedResponse).status()).toBe(200);
    > 313 |       await expect(ranaPage.getByTestId('moderation-author-status')).toHaveText(
          |                                                                      ^
      314 |         message(locale, 'status.published', 'moderation'),
      315 |       );
      316 |
        at projects/sanad/product/tests/e2e/moderation.spec.ts:313:70

    Error Context: test-results/moderation-moderation-journey-in-ar-desktop-retry2/error-context.md

  3 failed
    [phone] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in ar ────────────────────────
    [tablet] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in ar ───────────────────────
    [desktop] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in ar ──────────────────────
  28 skipped
  151 passed (18.6m)
````

- lint warnings compared with main: no new warnings

## Every failure, one per line

F1. test: tests/unit/senior/26-moderation/quick-rules.edge.test.ts > senior moderation quick-rule edges > flags insults even when an invisible mark splits the word (at tests/unit/senior/26-moderation/quick-rules.edge.test.ts:76:71): AssertionError: expected [] to not deeply equal []
F2. test: tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts > senior moderation reports, queue and decisions > offers only limit, reject and remove for a professional-only post after review is requested (at tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts:206:41): AssertionError: expected [ 'publish', 'limit', 'reject', …(5) ] to deeply equal [ 'limit', 'reject', 'remove' ]
F3. test: tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts > senior moderation reports, queue and decisions > refuses to publish a limited professional-only post again (at tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts:454:8): AssertionError: promise resolved "{ …(25) }" instead of rejecting
F4. test: tests/unit/senior/26-moderation/reports-route.edge.test.ts > senior reports API route > answers 404 for a missing or non-active fix report and stores no orphan report (at tests/unit/senior/26-moderation/reports-route.edge.test.ts:160:28): AssertionError: expected 201 to be 404 // Object.is equality
F5. test: tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > uses one digit system across the Arabic queue evidence (at tests/unit/senior/26-moderation/ui.edge.test.ts:139:58): AssertionError: expected false to be true // Object.is equality
F6. test: tests/unit/senior/26-moderation/ui.edge.test.ts > senior moderation UI and messages > shows the reason for a removed post to its author (at tests/unit/senior/26-moderation/ui.edge.test.ts:162:18): AssertionError: expected '<section class="flex flex-col gap-4 r…' to contain 'Repeated advertising in comments.'
F7. test: tests/unit/senior/26-moderation/verified-community.test.ts > senior verified community solutions > finds Arabic verified solutions when query and post both use the definite article (at tests/unit/senior/26-moderation/verified-community.test.ts:174:50): AssertionError: expected [] to include 'post:f5a573c0-f6fb-4ff5-b80b-5ad26454…'
F8. browser test: tests/e2e/moderation.spec.ts > moderation journey in ar ──────────────────────
F9. browser test: tests/e2e/moderation.spec.ts > moderation journey in ar ───────────────────────
F10. browser test: tests/e2e/moderation.spec.ts > moderation journey in ar ────────────────────────

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
