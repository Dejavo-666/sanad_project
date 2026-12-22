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
- `npm run test`: FAILED (exit code 1). End of its output:

````
Expected: "professional_only"
Received: "caution"

 ❯ tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:127:32
    125|     }
    126|     const checks = runStudioChecks(currentPiece({ content: pair }));
    127|     expect(checks.safetyLevel).toBe('professional_only');
       |                                ^
    128|   });
    129|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯

 FAIL  tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > allows a critical value in a lesson when a chosen source document states it
AssertionError: expected [ { severity: 'error', …(4) } ] to deeply equal []

- Expected
+ Received

- []
+ [
+   {
+     "code": "academy_check",
+     "locale": "en",
+     "message": "Unsupported numeric claim at intro: 230 V.",
+     "path": "studio.lesson.en",
+     "severity": "error",
+   },
+ ]

 ❯ tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:152:7
    150|         (issue) => issue.message.includes('230') || issue.code === 'un…
    151|       ),
    152|     ).toEqual([]);
       |       ^
    153|   });
    154|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯

 FAIL  tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > allows editing a fix that keeps a link to a manufacturer domain
AppError: bad_request
 ❯ src/modules/studio/fixes-versions.ts:47:13
     45|       : [];
     46|     if (issues.length > 0) {
     47|       throw new AppError('bad_request', 400, { detail: 'fix_check_fail…
       |             ^
     48|     }
     49|     await txDb
 ❯ node_modules/@electric-sql/pglite/src/base.ts:524:24

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯

 FAIL  tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > changes fix status and trust, and lists reports without reporter names
AssertionError: expected { …(15) } to match object { …(3) }
(12 matching properties omitted from actual)

- Expected
+ Received

  {
    "id": "c5cd6349-eeb1-4d93-aa1b-e0fe3cf12df2",
-   "reportCount": 3,
+   "reportCount": 0,
    "status": "hidden",
  }

 ❯ tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts:171:27
    169|     const list = await listAdminFixes({ reportedOnly: true, status: 'h…
    170|     expect(list.items).toHaveLength(1);
    171|     expect(list.items[0]).toMatchObject({ id: fixId, reportCount: 3, s…
       |                           ^
    172|     const detail = await getAdminFix(fixId, { db });
    173|     expect(detail?.reports).toHaveLength(3);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯

 FAIL  tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing, versions and reports > keeps showing the published version while a new round is draft or checking
AssertionError: expected null not to be null
 ❯ tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:85:28
     83|     await retryPiece({ pieceId: piece.id, actorId: reviewer, options: …
     84|     const afterRetry = await getPublishedPieceBySlug(piece.slug, 'en',…
     85|     expect(afterRetry).not.toBeNull();
       |                            ^
     86|     expect(afterRetry?.content.intro).toBe(firstPair.en.intro);
     87|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯

 FAIL  tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing, versions and reports > does not un-hide a piece that an administrator hid when a report is looked at
AssertionError: expected 'published' to be 'hidden' // Object.is equality

Expected: "hidden"
Received: "published"

 ❯ tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:169:25
    167|       .from(schema.studioPieces)
    168|       .where(eq(schema.studioPieces.id, piece.id));
    169|     expect(row?.status).toBe('hidden');
       |                         ^
    170|   });
    171|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯

 FAIL  tests/unit/senior/27-studio-plans/ui.edge.test.ts > senior plans and group screens > shows the completion and approval dates for members to the owner
AssertionError: expected '   Your group  People you invite use …' to contain '2026'

Expected: "2026"
Received: "   Your group  People you invite use this plan&#x27;s amounts, each for themselves.      Group name      Rename     Members  {count, plural, =0 {# of 10 people} one {# of 10 person} other {# of 10 people}}     Layla Mansour   Remove      Finished courses   Kitchen tap repair     Approved practical tasks   Tap cartridge practical         Invite somebody     Their email address    Use the address they sign in to Sanad with.    Make a code       Delete group    "

 ❯ tests/unit/senior/27-studio-plans/ui.edge.test.ts:126:18
    124|     expect(text).toContain('Kitchen tap repair');
    125|     expect(text).toContain('Tap cartridge practical');
    126|     expect(text).toContain('2026');
       |                  ^
    127|     expect(text).toContain('2027');
    128|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯


 Test Files  5 failed | 335 passed (340)
      Tests  10 failed | 3023 passed (3033)
   Start at  18:42:34
   Duration  1544.05s (tests 94%, import 6%)

    Isolate  340 workers spawned · ~198ms startup each (spawn + environment, per file)
             at least ~16.59s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts,title=tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts > senior studio and admin route guards > rejects a stale piece edit instead of creating another version,line=141,column=29::AssertionError: expected 200 to be 409 // Object.is equality%0A%0A- Expected%0A+ Received%0A%0A- 409%0A+ 200%0A%0A ❯ tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts:141:29%0A%0A

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts,title=tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts > senior studio and admin route guards > does not resolve another piece report before returning 404 for a mismatched id,line=196,column=25::AssertionError: expected 'resolved' to be 'open' // Object.is equality%0A%0AExpected: "open"%0AReceived: "resolved"%0A%0A ❯ tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts:196:25%0A%0A

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts,title=tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > raises the risk from a dangerous title even when the body is neutral,line=116,column=32::AssertionError: expected 'low' to be 'professional_only' // Object.is equality%0A%0AExpected: "professional_only"%0AReceived: "low"%0A%0A ❯ tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:116:32%0A%0A

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts,title=tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > reads safety rules over the whole content%2C not one string at a time,line=127,column=32::AssertionError: expected 'caution' to be 'professional_only' // Object.is equality%0A%0AExpected: "professional_only"%0AReceived: "caution"%0A%0A ❯ tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:127:32%0A%0A

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts,title=tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > allows a critical value in a lesson when a chosen source document states it,line=152,column=7::AssertionError: expected [ { severity: 'error', …(4) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "code": "academy_check",%0A+     "locale": "en",%0A+     "message": "Unsupported numeric claim at intro: 230 V.",%0A+     "path": "studio.lesson.en",%0A+     "severity":

::error file=projects/sanad/product/src/modules/studio/fixes-versions.ts,title=tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > allows editing a fix that keeps a link to a manufacturer domain,line=47,column=13::AppError: bad_request%0A ❯ src/modules/studio/fixes-versions.ts:47:13%0A ❯ node_modules/@electric-sql/pglite/src/base.ts:524:24%0A%0A⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯%0ASerialized Error: { code: 'bad_request', status: 400, details: { detail: 'fix_check_failed', issues: [ { code: 'privacy', path: 'overview.goal', message: 'Contac

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts,title=tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > changes fix status and trust%2C and lists reports without reporter names,line=171,column=27::AssertionError: expected { …(15) } to match object { …(3) }%0A(12 matching properties omitted from actual)%0A%0A- Expected%0A+ Received%0A%0A  {%0A    "id": "c5cd6349-eeb1-4d93-aa1b-e0fe3cf12df2",%0A-   "reportCount": 3,%0A+   "reportCount": 0,%0A    "status": "hidden",%0A  }%0A%0A ❯ t

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts,title=tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing%2C versions and reports > keeps showing the published version while a new round is draft or checking,line=85,column=28::AssertionError: expected null not to be null%0A ❯ tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:85:28%0A%0A

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts,title=tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing%2C versions and reports > does not un-hide a piece that an administrator hid when a report is looked at,line=169,column=25::AssertionError: expected 'published' to be 'hidden' // Object.is equality%0A%0AExpected: "hidden"%0AReceived: "published"%0A%0A ❯ tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:169:25%0A%0A

::error file=projects/sanad/product/tests/unit/senior/27-studio-plans/ui.edge.test.ts,title=tests/unit/senior/27-studio-plans/ui.edge.test.ts > senior plans and group screens > shows the completion and approval dates for members to the owner,line=126,column=18::AssertionError: expected '   Your group  People you invite use …' to contain '2026'%0A%0AExpected: "2026"%0AReceived: "   Your group  People you invite use this plan&#x27;s amounts, each for themselves.      Group name      Rename     Members  {count, plural, =0 {# of 10 people} one {# of 10 person} other {# of 10 people}}     Layla Man
````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 124). End of its output:

````
  ✓   72 [phone] › tests/e2e/visuals.spec.ts:136:1 › Arabic phone: an annotated photo fits 375px and a wrong mark can be hidden (3.8s)
  ✓   73 [phone] › tests/e2e/workspace.spec.ts:180:1 › Arabic phone: complete a project from the first tool to the last step @workspace-phone (5.4s)
(node:14903) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   74 [tablet] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in en (6.0s)
  ✓   75 [tablet] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in ar (5.8s)
  ✓   76 [tablet] › tests/e2e/academy.spec.ts:52:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick (5.5s)
  ✓   77 [tablet] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in en (1.5s)
  ✓   78 [tablet] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in ar (1.6s)
[WebServer] 2026-12-22T19:31:04.926Z WARN [Better Auth]: User not found
  ✓   79 [tablet] › tests/e2e/accounts.spec.ts:22:1 › English sign-up, onboarding, sign-out, sign-in, language preference memory, export, and deletion (8.3s)
  ✓   80 [tablet] › tests/e2e/accounts.spec.ts:174:1 › Arabic sign-up helper, sign-out, sign-in, and password change (5.2s)
  -   81 [tablet] › tests/e2e/accounts.spec.ts:205:1 › direct API checks: age gate, identical sign-in errors, rate limiting, and Origin protection
  -   82 [tablet] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in en
  -   83 [tablet] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in ar
{"ts":"2026-12-22T19:31:14.410Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:31:15.862Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   84 [tablet] › tests/e2e/admin.spec.ts:185:1 › Arabic limit notice, plans page and free safety features at the limit (17.9s)
(node:15547) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-22T19:31:33.631Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:31:35.048Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   85 [tablet] › tests/e2e/admin.spec.ts:185:1 › Arabic limit notice, plans page and free safety features at the limit (retry #1) (18.1s)
(node:15707) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-22T19:31:52.883Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:31:54.316Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘   86 [tablet] › tests/e2e/admin.spec.ts:185:1 › Arabic limit notice, plans page and free safety features at the limit (retry #2) (18.1s)
(node:15866) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  -   87 [tablet] › tests/e2e/admin.spec.ts:357:3 › group owner invites, member joins and agrees, then leaves in en
  -   88 [tablet] › tests/e2e/admin.spec.ts:357:3 › group owner invites, member joins and agrees, then leaves in ar
  ✓   89 [tablet] › tests/e2e/assistant.spec.ts:320:1 › English: ask, send progress photos, get check first, fix, go on and finish the step (3.6s)
  ✓   90 [tablet] › tests/e2e/assistant.spec.ts:326:1 › Arabic: ask, send progress photos, get check first, fix, go on and finish the step (3.4s)
{"ts":"2026-12-22T19:32:19.189Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓   91 [tablet] › tests/e2e/community.spec.ts:137:3 › community sharing journey in en (20.1s)
{"ts":"2026-12-22T19:32:38.638Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓   92 [tablet] › tests/e2e/community.spec.ts:137:3 › community sharing journey in ar (19.5s)
  ✓   93 [tablet] › tests/e2e/design.spec.ts:8:5 › design page (en) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (1.6s)
  ✓   94 [tablet] › tests/e2e/design.spec.ts:59:5 › design page (en) › dialog traps focus, closes with Escape, and returns focus to opener (571ms)
  ✓   95 [tablet] › tests/e2e/design.spec.ts:98:5 › design page (en) › tabs respond to arrow keys in the active reading direction (521ms)
  ✓   96 [tablet] › tests/e2e/design.spec.ts:8:5 › design page (ar) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (1.6s)
  ✓   97 [tablet] › tests/e2e/design.spec.ts:59:5 › design page (ar) › dialog traps focus, closes with Escape, and returns focus to opener (599ms)
  ✓   98 [tablet] › tests/e2e/design.spec.ts:98:5 › design page (ar) › tabs respond to arrow keys in the active reading direction (548ms)
  ✓   99 [tablet] › tests/e2e/design.spec.ts:143:1 › language switch preserves query string ?a=1 (760ms)
  ✓  100 [tablet] › tests/e2e/design.spec.ts:156:1 › favicon icon.svg loads with svg content type (434ms)
  -  101 [tablet] › tests/e2e/documents.spec.ts:189:3 › English documents flow: upload PDF, ingest stages, search, open cited page, and Saved library
  -  102 [tablet] › tests/e2e/documents.spec.ts:189:3 › Arabic documents flow: upload PDF, ingest stages, search, open cited page, and Saved library
  -  103 [tablet] › tests/e2e/expert.spec.ts:158:3 › English AI expert flow: photo, reload during wait, answer, make project
  -  104 [tablet] › tests/e2e/expert.spec.ts:158:3 › Arabic AI expert flow: photo, reload during wait, answer, make project
  ✓  105 [tablet] › tests/e2e/fixes.spec.ts:46:1 › user B reuses a shared fix, asks for a fresh guide and reports the fix (4.0s)
  ✓  106 [tablet] › tests/e2e/font-choice.spec.ts:4:1 › a signed-in user picks Tajawal and the choice persists after reload (2.1s)
  -  107 [tablet] › tests/e2e/identification.spec.ts:122:3 › English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms
  -  108 [tablet] › tests/e2e/identification.spec.ts:122:3 › Arabic identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms
  ✘  109 [tablet] › tests/e2e/journeys.spec.ts:421:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic (1.3m)
(node:16955) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  110 [tablet] › tests/e2e/journeys.spec.ts:421:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic (retry #1) (1.3m)
(node:17246) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  111 [tablet] › tests/e2e/journeys.spec.ts:421:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic (retry #2) (1.3m)
(node:17541) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  -  112 [tablet] › tests/e2e/lesson-editor.spec.ts:117:1 › an administrator edits, adds a step picture, publishes, and restores an earlier version
  -  113 [tablet] › tests/e2e/lesson-pictures-import.spec.ts:277:1 › an administrator imports pictures from the lesson files
{"ts":"2026-12-22T19:37:16.269Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:37:17.700Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓  114 [tablet] › tests/e2e/lesson-pictures-import.spec.ts:344:1 › a learner sees imported pictures with AI illustration and can tap to zoom (15.9s)
  -  115 [tablet] › tests/e2e/manual-search.spec.ts:103:1 › English manual search flow: search, open direct links, add with checks, wrong-model warning
  -  116 [tablet] › tests/e2e/manual-search.spec.ts:254:1 › Arabic manual search shows the nothing-found path plainly with upload and general guidance
{"ts":"2026-12-22T19:37:31.474Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓  117 [tablet] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in en (22.7s)
{"ts":"2026-12-22T19:37:54.183Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓  118 [tablet] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in ar (23.3s)
  -  119 [tablet] › tests/e2e/projects.spec.ts:264:3 › English projects flow: home, photo, create, history, rename, pause, delete
  -  120 [tablet] › tests/e2e/projects.spec.ts:264:3 › Arabic projects flow: home, photo, create, history, rename, pause, delete
  ✓  121 [tablet] › tests/e2e/regions.spec.ts:142:1 › English guide: switch to Arabic at step 4, finish, keep progress, switch back (5.7s)
  ✓  122 [tablet] › tests/e2e/regions.spec.ts:216:1 › Arabic region page: unknown country, Jordan facts, adding a shop, privacy, accessibility (4.4s)
  -  123 [tablet] › tests/e2e/safety.spec.ts:121:3 › English safety flow: gas professional-only view and brake checklist confirmation
  -  124 [tablet] › tests/e2e/safety.spec.ts:121:3 › Arabic safety flow: gas professional-only view and brake checklist confirmation
  -  125 [tablet] › tests/e2e/safety.spec.ts:135:3 › English emergency box in Canada notes places without 9-1-1
  -  126 [tablet] › tests/e2e/safety.spec.ts:135:3 › Arabic emergency box in Canada notes places without 9-1-1
  ✓  127 [tablet] › tests/e2e/search.spec.ts:217:3 › English search: keyboard result, photo search and no-results path (6.9s)
  ✓  128 [tablet] › tests/e2e/search.spec.ts:217:3 › Arabic search: keyboard result, photo search and no-results path (6.9s)
{"ts":"2026-12-22T19:38:41.883Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:38:50.394Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓  129 [tablet] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in en (25.5s)
{"ts":"2026-12-22T19:39:07.335Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:39:15.986Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✓  130 [tablet] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in ar (25.8s)
  ✓  131 [tablet] › tests/e2e/smoke.spec.ts:3:1 › redirects / to /en/sign-in (367ms)
  ✓  132 [tablet] › tests/e2e/smoke.spec.ts:12:1 › renders /ar with rtl direction and Arabic text (446ms)
  ✓  133 [tablet] › tests/e2e/smoke.spec.ts:24:1 › switches language from /en/sign-in to /ar/sign-in and back (507ms)
  ✓  134 [tablet] › tests/e2e/smoke.spec.ts:43:1 › returns 404 for unknown locale /fr (349ms)
  ✓  135 [tablet] › tests/e2e/smoke.spec.ts:50:1 › returns ok from /api/health (19ms)
  ✓  136 [tablet] › tests/e2e/smoke.spec.ts:57:1 › applies 1.6 line height on /en and 1.8 on /ar (469ms)
  -  137 [tablet] › tests/e2e/uploads.spec.ts:26:1 › Arabic phone flow: add two photos and a PDF, open viewer, zoom, navigate, and remove one
  -  138 [tablet] › tests/e2e/uploads.spec.ts:118:1 › API isolation: user B gets 404 for user A upload/thumb, and /api/ai/status & /api/jobs/[id] enforce auth
  -  139 [tablet] › tests/e2e/visuals.spec.ts:106:1 › English desktop: a step shows its diagram, label and the make-all-pictures action
  -  140 [tablet] › tests/e2e/visuals.spec.ts:136:1 › Arabic phone: an annotated photo fits 375px and a wrong mark can be hidden
(node:19536) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  141 [desktop] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in en (6.1s)
  ✓  142 [desktop] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in ar (5.9s)
  ✓  143 [desktop] › tests/e2e/academy.spec.ts:52:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick (5.8s)
  ✓  144 [desktop] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in en (1.6s)
  ✓  145 [desktop] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in ar (1.6s)
[WebServer] 2026-12-22T19:40:03.322Z WARN [Better Auth]: User not found
  ✓  146 [desktop] › tests/e2e/accounts.spec.ts:22:1 › English sign-up, onboarding, sign-out, sign-in, language preference memory, export, and deletion (8.7s)
  ✓  147 [desktop] › tests/e2e/accounts.spec.ts:174:1 › Arabic sign-up helper, sign-out, sign-in, and password change (5.6s)
[WebServer] 2026-12-22T19:40:09.260Z WARN [Better Auth]: Invalid password
[WebServer] 2026-12-22T19:40:09.343Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:09.426Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:09.509Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:09.591Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:09.674Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:09.756Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:09.843Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:09.926Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:10.009Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:10.092Z WARN [Better Auth]: User not found
[WebServer] 2026-12-22T19:40:10.174Z WARN [Better Auth]: User not found
  ✓  148 [desktop] › tests/e2e/accounts.spec.ts:205:1 › direct API checks: age gate, identical sign-in errors, rate limiting, and Origin protection (1.1s)
{"ts":"2026-12-22T19:40:14.700Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:40:16.256Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘  149 [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in en (1.7m)
(node:20255) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-22T19:41:59.616Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:42:01.127Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘  150 [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in en (retry #1) (1.7m)
(node:20627) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-22T19:43:44.394Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:43:45.935Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘  151 [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in en (retry #2) (1.7m)
(node:21000) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-22T19:45:28.972Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:45:30.479Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘  152 [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in ar (1.7m)
(node:21396) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-22T19:47:13.804Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:47:15.353Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
  ✘  153 [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in ar (retry #1) (1.7m)
(node:21763) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
{"ts":"2026-12-22T19:48:58.985Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
{"ts":"2026-12-22T19:49:00.492Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"This module cannot be imported from a Client Component module. It should only be used from a Server Component."}
````

- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

## Every failure, one per line

F1. test: tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts > senior studio and admin route guards > rejects a stale piece edit instead of creating another version (at tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts:141:29): AssertionError: expected 200 to be 409 // Object.is equality
F2. test: tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts > senior studio and admin route guards > does not resolve another piece report before returning 404 for a mismatched id (at tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts:196:25): AssertionError: expected 'resolved' to be 'open' // Object.is equality
F3. test: tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > raises the risk from a dangerous title even when the body is neutral (at tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:116:32): AssertionError: expected 'low' to be 'professional_only' // Object.is equality
F4. test: tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > reads safety rules over the whole content, not one string at a time (at tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:127:32): AssertionError: expected 'caution' to be 'professional_only' // Object.is equality
F5. test: tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts > senior studio automatic checks > allows a critical value in a lesson when a chosen source document states it (at tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts:152:7): AssertionError: expected [ { severity: 'error', …(4) } ] to deeply equal []
F6. test: tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > allows editing a fix that keeps a link to a manufacturer domain (at src/modules/studio/fixes-versions.ts:47:13): AppError: bad_request
F7. test: tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts > senior shared fixes and lesson actions > changes fix status and trust, and lists reports without reporter names (at tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts:171:27): AssertionError: expected { …(15) } to match object { …(3) }
F8. test: tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing, versions and reports > keeps showing the published version while a new round is draft or checking (at tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:85:28): AssertionError: expected null not to be null
F9. test: tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts > senior studio publishing, versions and reports > does not un-hide a piece that an administrator hid when a report is looked at (at tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts:169:25): AssertionError: expected 'published' to be 'hidden' // Object.is equality
F10. test: tests/unit/senior/27-studio-plans/ui.edge.test.ts > senior plans and group screens > shows the completion and approval dates for members to the owner (at tests/unit/senior/27-studio-plans/ui.edge.test.ts:126:18): AssertionError: expected '   Your group  People you invite use …' to contain '2026'

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
