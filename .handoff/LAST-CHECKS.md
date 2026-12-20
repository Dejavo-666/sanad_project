# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
{"ts":"2026-12-20T15:00:01.287Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

 ✓ tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts (7 tests) 34ms
 ✓ tests/unit/uploads/sniff.test.ts (3 tests) 28ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm2 in the value
{"ts":"2026-12-20T15:00:05.075Z","level":"info","event":"identification.measurement_added","projectId":"5f9cf8f3-4179-442e-befe-efaf8aecaa71","measurementId":"c08e7bab-dfd2-4d33-ad8b-40f049bdd318","source":"user"}

 ✓ tests/unit/assistant/emergency-false-alarms.test.ts (4 tests) 394ms
 ✓ tests/unit/senior/62-lesson-media/starter-lessons.test.ts (3 tests) 218ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-20T15:00:06.300Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-20T15:00:06.311Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-20T15:00:06.315Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

 ✓ tests/unit/senior/20-five-industries/fix-a2.test.ts (3 tests) 132ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 39ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the square millimetre unit written as mm² with a decimal comma
{"ts":"2026-12-20T15:00:09.186Z","level":"info","event":"identification.measurement_added","projectId":"976db48d-424a-4085-abce-1f6dc1ea5c77","measurementId":"3fcd0b37-abd1-4537-9985-e2a110db2182","source":"user"}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T15:00:10.981Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T15:00:10.993Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-20T15:00:11.001Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers cubic metres per hour written as m³/h in the value
{"ts":"2026-12-20T15:00:14.397Z","level":"info","event":"identification.measurement_added","projectId":"747e2d2b-1fb2-442b-bd40-b5c79a5f21c8","measurementId":"b8870e55-b336-4d1e-872e-4e3bfa8de68c","source":"user"}

 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 15343ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 6032ms
     ✓ keeps a fix and another project use when the source project is deleted 4511ms
     ✓ lets another user read the fix but not the source project 4798ms
 ✓ tests/unit/senior/19-irrigation/fix-a3.test.ts (4 tests) 59ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T15:00:15.631Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T15:00:15.658Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-20T15:00:15.668Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 26857ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 7210ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 5245ms
     ✓ removes a two-word quote written with extra spaces or a line break 5026ms
     ✓ removes a quote across a line break 4692ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 4681ms
 ✓ tests/unit/senior/19-irrigation/fix-a4.test.ts (4 tests) 71ms
 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 344ms
stdout | tests/unit/senior/22-skills/profile-links.edge.test.ts > senior practical next-step links and approved profile facts > keeps the profile approved task and withdrawal facts consistent
{"ts":"2026-12-20T15:00:17.253Z","level":"info","event":"skills.practical_withdrawn","submissionId":"58e2ddf0-e469-47f5-8971-7d568442e517","taskId":"auto-l1-basics-tyre-sidewall-record"}

 ✓ tests/unit/senior/22-skills/profile-links.edge.test.ts (2 tests) 6799ms
   ✓ senior practical next-step links and approved profile facts (2)
     ✓ keeps the profile approved task and withdrawal facts consistent 512ms
 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 77ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 84ms
stdout | tests/unit/senior/10-identification/service.round2.test.ts > identification measurement extraction round 2 edge cases > infers the torque unit written as Nm in the value
{"ts":"2026-12-20T15:00:18.440Z","level":"info","event":"identification.measurement_added","projectId":"bac79949-8cde-4a06-b518-92af08a5dbf3","measurementId":"8b6aaad6-36c4-41eb-b6ec-9e4393c0f778","source":"user"}

 ✓ tests/unit/senior/10-identification/service.round2.test.ts (7 tests) 34543ms
   ✓ identification measurement extraction round 2 edge cases (7)
     ✓ stores the metre unit as lowercase m, not the nominal M unit 6303ms
     ✓ infers the metre unit from a value ending in m 5548ms
     ✓ keeps the kilo prefix for a value written with an Arabic kilovolt unit 4239ms
     ✓ infers the square millimetre unit written as mm2 in the value 5085ms
     ✓ infers the square millimetre unit written as mm² with a decimal comma 4110ms
     ✓ infers cubic metres per hour written as m³/h in the value 5211ms
     ✓ infers the torque unit written as Nm in the value 4043ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 22ms
 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 37ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 122ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 27ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 39ms
 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 54ms
 ✓ tests/unit/fixes/negation.test.ts (6 tests) 23ms
stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T15:00:23.547Z","level":"info","event":"job.enqueued","jobId":"8ce5bff9-f8da-48de-b2f4-b19a51cb80bb","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T15:00:23.549Z","level":"info","event":"skills.practical_submitted","submissionId":"980c7ad9-5dbe-4c2a-8b96-765723fd3a66","taskId":"auto-l1-basics-tyre-sidewall-record","fileCount":2}

stderr | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T15:00:23.560Z","level":"warn","event":"skills.precheck_failed","submissionId":"980c7ad9-5dbe-4c2a-8b96-765723fd3a66","reason":"not_found"}

stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-20T15:00:23.639Z","level":"info","event":"skills.practical_decided","submissionId":"980c7ad9-5dbe-4c2a-8b96-765723fd3a66","decision":"approved","markingCount":4}

stderr | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > returns unavailable without throwing when the pre-check job names a missing submission
{"ts":"2026-12-20T15:00:23.648Z","level":"warn","event":"skills.precheck_submission_missing","submissionId":"missing-submission"}

 ✓ tests/unit/senior/22-skills/fresh-precheck-storage.test.ts (2 tests) 6685ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 171ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 9ms
 ✓ tests/unit/regions/arabic-plurals.test.ts (1 test) 38ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 20ms
stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-20T15:00:25.133Z","level":"warn","event":"farm.safety_assess_failed","projectId":"dad43854-0376-4ace-8369-bdd75ff39136","reason":"unknown"}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 6513ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 6510ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 146ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 33ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 20ms
 ✓ tests/unit/senior/23-regional/fix-a2.test.ts (2 tests) 12ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 17ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 3195ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 3193ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/22-skills/fresh-record-document.test.ts > senior fresh learning record dates and statement > shows the withdrawal date, not the approval date, for a withdrawn practical task
AssertionError: expected '<div class="mx-auto flex w-full max-w…' to contain 'Withdrawn on January 21, 2026'

Expected: "Withdrawn on January 21, 2026"
Received: "<div class="mx-auto flex w-full max-w-4xl flex-col gap-6 print:max-w-none" data-testid="learning-record" data-print-document="true"><div class="rounded-card border border-line bg-card text-start text-ink p-6 print:border-0 print:p-0"><div class="mt-3 mt-0 flex flex-col gap-5 text-base text-ink print:text-[12pt]"><div class="flex flex-col gap-1"><p class="text-sm font-medium text-primary">Learning record</p><h2 class="text-2xl font-semibold text-ink print:text-[18pt]">Full learning record</h2><p class="text-sm text-muted">Holder: <span dir="auto" class="font-medium text-ink">Layla Ma

 ❯ tests/unit/senior/22-skills/fresh-record-document.test.ts:133:20
    131|       await RecordDocument({ record: baseRecord, locale: 'en' }),
    132|     );
    133|     expect(htmlEn).toContain(
       |                    ^
    134|       `Withdrawn on ${formatSkillDate(withdrawnDate, 'en')}`,
    135|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 252 passed (253)
      Tests  1 failed | 2381 passed (2382)
   Start at  14:43:35
   Duration  1012.88s (tests 92%, import 8%)

    Isolate  253 workers spawned · ~240ms startup each (spawn + environment, per file)
             at least ~14.93s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/22-skills/fresh-record-document.test.ts,title=tests/unit/senior/22-skills/fresh-record-document.test.ts > senior fresh learning record dates and statement > shows the withdrawal date%2C not the approval date%2C for a withdrawn practical task,line=133,column=20::AssertionError: expected '<div class="mx-auto flex w-full max-w…' to contain 'Withdrawn on January 21, 2026'%0A%0AExpected: "Withdrawn on January 21, 2026"%0AReceived: "<div class="mx-auto flex w-full max-w-4xl flex-col gap-6 print:max-w-none" data-testid="learning-record" data-print
````

- `npm run build`: passed
- `npm run e2e`: passed

## Every failure, one per line

F1. test: tests/unit/senior/22-skills/fresh-record-document.test.ts > senior fresh learning record dates and statement > shows the withdrawal date, not the approval date, for a withdrawn practical task (at tests/unit/senior/22-skills/fresh-record-document.test.ts:133:20): AssertionError: expected '<div class="mx-auto flex w-full max-w…' to contain 'Withdrawn on January 21, 2026'

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
