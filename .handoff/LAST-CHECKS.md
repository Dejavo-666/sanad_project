# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
{"ts":"2026-12-20T10:12:51.227Z","level":"info","event":"identification.measurement_added","projectId":"087f31be-96dd-478c-a5cc-89d654874894","measurementId":"2bf7a72a-366c-4927-9fd9-e6b0dcc6d3d1","source":"user"}

 ✓ tests/unit/senior/20-five-industries/fix-a2.test.ts (3 tests) 138ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 31ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T10:12:53.669Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T10:12:53.681Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T10:12:53.684Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-20T10:12:55.831Z","level":"info","event":"identification.measurement_added","projectId":"b44d0918-0bd5-4ccf-8ab4-7346ec8185a6","measurementId":"670d2995-05e5-40ee-9835-a3f1db0a916f","source":"user"}

 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 15341ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 5984ms
     ✓ keeps a fix and another project use when the source project is deleted 4413ms
     ✓ lets another user read the fix but not the source project 4942ms
 ✓ tests/unit/senior/19-irrigation/fix-a3.test.ts (4 tests) 41ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T10:12:58.392Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T10:12:58.404Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T10:12:58.406Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/senior/19-irrigation/fix-a4.test.ts (4 tests) 85ms
 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 25922ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 6758ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 4970ms
     ✓ removes a two-word quote written with extra spaces or a line break 5129ms
     ✓ removes a quote across a line break 4344ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 4717ms
 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 244ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 56ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 76ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 23ms
 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 33ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-20T10:13:01.212Z","level":"info","event":"identification.measurement_added","projectId":"12e09f6c-ca9e-4f48-ba0e-d95b011032ce","measurementId":"f6ec98d2-89ca-4152-aca6-dc37ef1f091d","source":"user"}

stdout | tests/unit/senior/22-skills/profile-links.edge.test.ts > senior practical next-step links and approved profile facts > keeps the profile approved task and withdrawal facts consistent
{"ts":"2026-12-20T10:13:01.409Z","level":"info","event":"skills.practical_withdrawn","submissionId":"a2b2b9ce-08b4-4995-8eee-e2b9afa76b1c","taskId":"auto-l1-basics-tyre-sidewall-record"}

 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 120ms
 ✓ tests/unit/senior/22-skills/profile-links.edge.test.ts (2 tests) 6209ms
   ✓ senior practical next-step links and approved profile facts (2)
     ✓ keeps the profile approved task and withdrawal facts consistent 375ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 134ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 103ms
 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 45ms
 ✓ tests/unit/fixes/negation.test.ts (6 tests) 24ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 152ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-20T10:13:06.216Z","level":"info","event":"identification.measurement_added","projectId":"9cd07094-0f5c-4bdd-999e-f9cc66af7f49","measurementId":"7f4ec4ff-4944-4b74-a7bf-c333b7dcad7d","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 37365ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 7824ms
     ✓ infers the metre unit from a value ending in m 5009ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 5007ms
     ✓ infers the square millimetre unit written as mm2 in the value 4534ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 4606ms
     ✓ infers cubic metres per hour written as m³/h in the value 5381ms
     ✓ infers the torque unit written as Nm in the value 5001ms
stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-20T10:13:06.320Z","level":"warn","event":"farm.safety_assess_failed","projectId":"0b539e82-0a3f-4be9-a59e-588c312af15f","reason":"unknown"}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 6022ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 6020ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 19ms
 ✓ tests/unit/regions/arabic-plurals.test.ts (1 test) 34ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 20ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 35ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 20ms
 ✓ tests/unit/senior/23-regional/fix-a2.test.ts (2 tests) 9ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 106ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 17ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 2832ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 2830ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > dates a module certificate from when the module was completed, not from when it was first synchronised
AssertionError: expected '2026-12-20' to be '2026-03-10' // Object.is equality

Expected: "2026-03-10"
Received: "2026-12-20"

 ❯ tests/unit/senior/22-skills/profile-achievements.edge.test.ts:331:44
    329|     );
    330|     expect(certificate).not.toBeNull();
    331|     expect(certificate!.date.slice(0, 10)).toBe('2026-03-10');
       |                                            ^
    332|   });
    333|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > records a module tested out and later finished as finished in the learning record
AssertionError: expected 0 to be greater than 0
 ❯ tests/unit/senior/22-skills/profile-achievements.edge.test.ts:351:51
    349|     await syncAchievements(user.id, { db });
    350|     const finishedRecord = await getLearningRecord(user.id, 'en', { db…
    351|     expect(finishedRecord.modulesFinished.length).toBeGreaterThan(0);
       |                                                   ^
    352|     expect(finishedRecord.modulesTestedOut).toHaveLength(0);
    353|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/unit/senior/22-skills/ui-and-messages.edge.test.ts > senior skills print documents > shows certificate codes in groups of four on the skills page
AssertionError: expected '<article class="rounded-card border b…' to contain 'K7M2-PQ9X-4RTZ'

Expected: "K7M2-PQ9X-4RTZ"
Received: "<article class="rounded-card border border-line bg-card text-start text-ink p-6 flex min-w-0 flex-col gap-5" data-testid="skill-category-automotive" data-skill-level="beginner"><div class="flex flex-col gap-1"><div class="flex flex-wrap items-start justify-between gap-3"><div class="min-w-0 flex-1"><h3 dir="auto" class="text-lg font-semibold text-ink">Automotive</h3><p dir="auto" class="mt-1 max-w-[68ch] text-sm text-muted">Car care</p></div><div class="flex flex-wrap items-center gap-2"><span data-testid="skill-level" data-level="beginner"><span class="inline-flex items-center gap-

 ❯ tests/unit/senior/22-skills/ui-and-messages.edge.test.ts:362:18
    360|     const html = renderToStaticMarkup(element);
    361|     expect(html).toContain('/skills/certificate/K7M2PQ9X4RTZ');
    362|     expect(html).toContain('K7M2-PQ9X-4RTZ');
       |                  ^
    363|     expect(html).toMatch(
    364|       /<bdi[^>]*dir="ltr"[^>]*>K7M2-PQ9X-4RTZ<//bdi>/,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  2 failed | 241 passed (243)
      Tests  3 failed | 2350 passed (2353)
   Start at  09:56:19
   Duration  1011.12s (tests 92%, import 8%)

    Isolate  243 workers spawned · ~247ms startup each (spawn + environment, per file)
             at least ~14.74s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/22-skills/profile-achievements.edge.test.ts,title=tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > dates a module certificate from when the module was completed%2C not from when it was first synchronised,line=331,column=44::AssertionError: expected '2026-12-20' to be '2026-03-10' // Object.is equality%0A%0AExpected: "2026-03-10"%0AReceived: "2026-12-20"%0A%0A ❯ tests/unit/senior/22-skills/profile-achievements.edge.test.ts:331:44%0A%0A

::error file=projects/sanad/product/tests/unit/senior/22-skills/profile-achievements.edge.test.ts,title=tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > records a module tested out and later finished as finished in the learning record,line=351,column=51::AssertionError: expected 0 to be greater than 0%0A ❯ tests/unit/senior/22-skills/profile-achievements.edge.test.ts:351:51%0A%0A

::error file=projects/sanad/product/tests/unit/senior/22-skills/ui-and-messages.edge.test.ts,title=tests/unit/senior/22-skills/ui-and-messages.edge.test.ts > senior skills print documents > shows certificate codes in groups of four on the skills page,line=362,column=18::AssertionError: expected '<article class="rounded-card border b…' to contain 'K7M2-PQ9X-4RTZ'%0A%0AExpected: "K7M2-PQ9X-4RTZ"%0AReceived: "<article class="rounded-card border border-line bg-card text-start text-ink p-6 flex min-w-0 flex-col gap-5" data-testid="skill-category-automotive" data-skill-level="beginner"><div class="f
````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 124). End of its output:

````
[WebServer] 
[WebServer]   Instrumentation:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer] 
[WebServer] ./src/modules/regions/packs.ts:73:20
[WebServer] Warning: Dynamic filesystem access causes tracing of the whole project
[WebServer]   71 | function readPackFile(fileName: string): RegionPackFile | null {
[WebServer]   72 |   const dir = resolvePacksDir();
[WebServer] > 73 |   const filePath = path.join(dir, fileName);
[WebServer]      |                    ^^^^^^^^^^^^^^^^^^^^^^^^
[WebServer]   74 |   if (!fs.existsSync(filePath)) {
[WebServer]   75 |     return null;
[WebServer]   76 |   }
[WebServer] 
[WebServer] Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
[WebServer] This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
[WebServer] This can slow down deployments or lead to failures when size limits are exceeded.
[WebServer] To resolve this, you can
[WebServer] - make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
[WebServer] - only use them in development, or
[WebServer] - opt out by adding an ignore comment to the highlighted call: path.join(/*turbopackIgnore: true*/ ...), or
[WebServer] - remove them.
[WebServer] 
[WebServer] Import traces:
[WebServer]   App Route:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/app/api/regions/[country]/route.ts
[WebServer] 
[WebServer]   Server Component:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/app/[locale]/(app)/region/page.tsx
[WebServer] 
[WebServer]   Instrumentation:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer] 
[WebServer] ./src/server/ai/scripted.ts:108:15
[WebServer] Warning: Dynamic filesystem access causes tracing of the whole project
[WebServer]   106 |     return { found: false };
[WebServer]   107 |   }
[WebServer] > 108 |   const dir = path.resolve(getFixturesDir());
[WebServer]       |               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
[WebServer]   109 |   const filePath = path.resolve(dir, `${purpose}.json`);
[WebServer]   110 |   if (!filePath.startsWith(`${dir}${path.sep}`)) {
[WebServer]   111 |     return { found: false };
[WebServer] 
[WebServer] Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
[WebServer] This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
[WebServer] This can slow down deployments or lead to failures when size limits are exceeded.
[WebServer] To resolve this, you can
[WebServer] - make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
[WebServer] - only use them in development, or
[WebServer] - opt out by adding an ignore comment to the highlighted call: path.resolve(/*turbopackIgnore: true*/ ...), or
[WebServer] - remove them.
[WebServer] 
[WebServer] Import traces:
[WebServer]   #1 [App Route]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/app/api/regions/[country]/route.ts
[WebServer] 
[WebServer]   #2 [Server Component]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/app/[locale]/(app)/expert/[id]/page.tsx
[WebServer] 
[WebServer]   #3 [App Route]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/uploads/http.ts
[WebServer]     ./src/app/api/uploads/[id]/route.ts
[WebServer] 
[WebServer]   #4 [Instrumentation]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/guides/service.ts
[WebServer]     ./src/modules/guides/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer] 

Running 158 tests using 1 worker

(node:6315) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓    1 [phone] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in en (23.4s)
  ✓    2 [phone] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in ar (7.1s)
  ✓    3 [phone] › tests/e2e/academy.spec.ts:52:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick (6.4s)
  ✓    4 [phone] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in en (1.8s)
  ✓    5 [phone] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in ar (1.8s)
[WebServer] 2026-12-20T10:15:35.379Z WARN [Better Auth]: User not found
  ✓    6 [phone] › tests/e2e/accounts.spec.ts:22:1 › English sign-up, onboarding, sign-out, sign-in, language preference memory, export, and deletion (10.0s)
  ✓    7 [phone] › tests/e2e/accounts.spec.ts:174:1 › Arabic sign-up helper, sign-out, sign-in, and password change (6.4s)
  -    8 [phone] › tests/e2e/accounts.spec.ts:205:1 › direct API checks: age gate, identical sign-in errors, rate limiting, and Origin protection
  ✓    9 [phone] › tests/e2e/assistant.spec.ts:320:1 › English: ask, send progress photos, get check first, fix, go on and finish the step (4.0s)
  ✓   10 [phone] › tests/e2e/assistant.spec.ts:326:1 › Arabic: ask, send progress photos, get check first, fix, go on and finish the step (4.0s)
  ✓   11 [phone] › tests/e2e/design.spec.ts:8:5 › design page (en) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (1.9s)
  ✓   12 [phone] › tests/e2e/design.spec.ts:59:5 › design page (en) › dialog traps focus, closes with Escape, and returns focus to opener (676ms)
  ✓   13 [phone] › tests/e2e/design.spec.ts:98:5 › design page (en) › tabs respond to arrow keys in the active reading direction (612ms)
  ✓   14 [phone] › tests/e2e/design.spec.ts:8:5 › design page (ar) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (1.9s)
  ✓   15 [phone] › tests/e2e/design.spec.ts:59:5 › design page (ar) › dialog traps focus, closes with Escape, and returns focus to opener (741ms)
  ✓   16 [phone] › tests/e2e/design.spec.ts:98:5 › design page (ar) › tabs respond to arrow keys in the active reading direction (667ms)
  ✓   17 [phone] › tests/e2e/design.spec.ts:143:1 › language switch preserves query string ?a=1 (872ms)
  ✓   18 [phone] › tests/e2e/design.spec.ts:156:1 › favicon icon.svg loads with svg content type (473ms)
  ✓   19 [phone] › tests/e2e/documents.spec.ts:189:3 › English documents flow: upload PDF, ingest stages, search, open cited page, and Saved library (4.6s)
  ✓   20 [phone] › tests/e2e/documents.spec.ts:189:3 › Arabic documents flow: upload PDF, ingest stages, search, open cited page, and Saved library (4.5s)
  ✓   21 [phone] › tests/e2e/expert.spec.ts:158:3 › English AI expert flow: photo, reload during wait, answer, make project (4.7s)
  ✓   22 [phone] › tests/e2e/expert.spec.ts:158:3 › Arabic AI expert flow: photo, reload during wait, answer, make project (4.8s)
  ✓   23 [phone] › tests/e2e/farm.spec.ts:4:1 › Arabic phone: 50 x 100 m olive field from a well through the wizard to the drawing, materials and guide @workspace-phone (2.9s)
  ✓   24 [phone] › tests/e2e/fixes.spec.ts:46:1 › user B reuses a shared fix, asks for a fresh guide and reports the fix (4.7s)
  ✓   25 [phone] › tests/e2e/font-choice.spec.ts:4:1 › a signed-in user picks Tajawal and the choice persists after reload (2.6s)
  ✓   26 [phone] › tests/e2e/identification.spec.ts:122:3 › English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms (4.0s)
  ✓   27 [phone] › tests/e2e/identification.spec.ts:122:3 › Arabic identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms (4.2s)
  ✓   28 [phone] › tests/e2e/journeys.spec.ts:421:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic (32.6s)
  -   29 [phone] › tests/e2e/lesson-editor.spec.ts:117:1 › an administrator edits, adds a step picture, publishes, and restores an earlier version
  ✓   30 [phone] › tests/e2e/manual-search.spec.ts:103:1 › English manual search flow: search, open direct links, add with checks, wrong-model warning (3.2s)
  ✓   31 [phone] › tests/e2e/manual-search.spec.ts:254:1 › Arabic manual search shows the nothing-found path plainly with upload and general guidance (3.1s)
  ✓   32 [phone] › tests/e2e/projects.spec.ts:264:3 › English projects flow: home, photo, create, history, rename, pause, delete (7.1s)
  ✓   33 [phone] › tests/e2e/projects.spec.ts:264:3 › Arabic projects flow: home, photo, create, history, rename, pause, delete (7.4s)
  ✓   34 [phone] › tests/e2e/regions.spec.ts:142:1 › English guide: switch to Arabic at step 4, finish, keep progress, switch back (6.2s)
  ✓   35 [phone] › tests/e2e/regions.spec.ts:216:1 › Arabic region page: unknown country, Jordan facts, adding a shop, privacy, accessibility (5.1s)
  ✓   36 [phone] › tests/e2e/safety.spec.ts:121:3 › English safety flow: gas professional-only view and brake checklist confirmation (2.2s)
  ✓   37 [phone] › tests/e2e/safety.spec.ts:121:3 › Arabic safety flow: gas professional-only view and brake checklist confirmation (2.4s)
  ✓   38 [phone] › tests/e2e/safety.spec.ts:135:3 › English emergency box in Canada notes places without 9-1-1 (1.7s)
  ✓   39 [phone] › tests/e2e/safety.spec.ts:135:3 › Arabic emergency box in Canada notes places without 9-1-1 (1.7s)
  ✘   40 [phone] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in en (6.0m)
(node:8264) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘   41 [phone] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in en (retry #1) (6.0m)
(node:8697) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘   42 [phone] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in en (retry #2) (6.0m)
(node:9137) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘   43 [phone] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in ar (6.0m)
(node:9642) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘   44 [phone] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in ar (retry #1) (6.0m)
(node:10072) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
````


## Every failure, one per line

F1. test: tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > dates a module certificate from when the module was completed, not from when it was first synchronised (at tests/unit/senior/22-skills/profile-achievements.edge.test.ts:331:44): AssertionError: expected '2026-12-20' to be '2026-03-10' // Object.is equality
F2. test: tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > records a module tested out and later finished as finished in the learning record (at tests/unit/senior/22-skills/profile-achievements.edge.test.ts:351:51): AssertionError: expected 0 to be greater than 0
F3. test: tests/unit/senior/22-skills/ui-and-messages.edge.test.ts > senior skills print documents > shows certificate codes in groups of four on the skills page (at tests/unit/senior/22-skills/ui-and-messages.edge.test.ts:362:18): AssertionError: expected '<article class="rounded-card border b…' to contain 'K7M2-PQ9X-4RTZ'

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
