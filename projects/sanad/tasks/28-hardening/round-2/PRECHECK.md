# Automatic checks, round 2

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/visuals/service.ts:1: grew from 2856 to 2894 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: tests/unit/accounts/account-lifecycle.test.ts:1: grew from 825 to 859 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
 ✓ tests/unit/senior/62-lesson-media/starter-lessons.test.ts (3 tests) 692ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-24T17:50:35.488Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":4}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-24T17:50:35.499Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a two-word quote written with extra spaces or a line break
{"ts":"2026-12-24T17:50:35.503Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/senior/22-skills/profile-links.edge.test.ts > senior practical next-step links and approved profile facts > keeps the profile approved task and withdrawal facts consistent
{"ts":"2026-12-24T17:50:40.235Z","level":"info","event":"skills.practical_withdrawn","submissionId":"f2bf376b-f256-4ea7-8a72-8c092ef5d308","taskId":"auto-l1-basics-tyre-sidewall-record"}

 ✓ tests/unit/community/search.test.ts (1 test) 10661ms
   ✓ community search provider (1)
     ✓ finds visible word matches and hides followers-only, blocked and pending posts 10658ms
 ✓ tests/unit/senior/22-skills/profile-links.edge.test.ts (2 tests) 11741ms
   ✓ senior practical next-step links and approved profile facts (2)
     ✓ keeps the profile approved task and withdrawal facts consistent 1169ms
 ✓ tests/unit/senior/29-fix-library/fresh-service.test.ts (3 tests) 27815ms
   ✓ senior fix library fresh data lifecycle checks (3)
     ✓ deletes a user fix and its use rows when the account row is deleted 10775ms
     ✓ keeps a fix and another project use when the source project is deleted 8218ms
     ✓ lets another user read the fix but not the source project 8820ms
 ✓ tests/unit/client-messages.test.ts (1 test) 204ms
 ✓ tests/unit/uploads/storage.test.ts (3 tests) 33ms
 ✓ tests/unit/senior/25-community/ui-shell-digits.test.ts (1 test) 120ms
 ✓ tests/unit/senior/19-irrigation/fix-a3.test.ts (4 tests) 77ms
 ✓ tests/unit/senior/19-irrigation/fix-a4.test.ts (4 tests) 44ms
 ✓ tests/unit/senior/20-five-industries/fix-a2.test.ts (3 tests) 110ms
 ✓ tests/unit/senior/13-safety-claims/rules-round2.test.ts (9 tests) 245ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-24T17:50:43.022Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-24T17:50:43.038Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":0}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes a quote across a line break
{"ts":"2026-12-24T17:50:43.042Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/senior/16-visuals/fix-a2.test.ts (5 tests) 36ms
 ✓ tests/unit/accounts/regions.test.ts (2 tests) 92ms
 ✓ tests/unit/senior/10-identification/prompts.round2.test.ts (4 tests) 23ms
 ✓ tests/unit/senior/19-irrigation/fix-a2.test.ts (4 tests) 45ms
 ✓ tests/unit/job-limits.test.ts (1 test) 1913ms
 ❯ tests/unit/senior/28-hardening/leftovers.test.ts (3 tests | 1 failed) 366ms
   ❯ hardening cleanup and documentation claims (3)
     ✓ enforces every exported rate-limit key helper through rateLimit or enforceRateLimit 240ms
     ✓ does not claim a manual-search rate limit in the job table when no code enforces it 54ms
     × leaves no placeholder-only source module in src 66ms
 ✓ tests/unit/academy/lesson-picture-viewer.test.ts (3 tests) 8ms
stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-24T17:50:51.643Z","level":"info","event":"ai.call","purpose":"fixes.privacy","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-24T17:50:51.653Z","level":"info","event":"ai.call","purpose":"fixes.key","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/fixes/quotes.test.ts > fix library removes quoted spans without cutting other words > removes an Arabic name joined to و and keeps a longer word that holds it
{"ts":"2026-12-24T17:50:51.657Z","level":"info","event":"ai.call","purpose":"fixes.embed","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

 ✓ tests/unit/fixes/quotes.test.ts (5 tests) 45245ms
   ✓ fix library removes quoted spans without cutting other words (5)
     ✓ removes a short quote but keeps a longer word that holds it 10439ms
     ✓ removes a four-letter quote but keeps a longer word that starts with it 8715ms
     ✓ removes a two-word quote written with extra spaces or a line break 9935ms
     ✓ removes a quote across a line break 7540ms
     ✓ removes an Arabic name joined to و and keeps a longer word that holds it 8613ms
 ✓ tests/unit/senior/14-guide-engine/normalization.round2.test.ts (6 tests) 61ms
 ✓ tests/unit/senior/10-identification/prompts.round3.test.ts (5 tests) 17ms
stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-24T17:50:53.125Z","level":"info","event":"job.enqueued","jobId":"a89a2741-52d5-45fc-9475-f051bb8f579e","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-24T17:50:53.127Z","level":"info","event":"skills.practical_submitted","submissionId":"1a5f5163-87b2-4bd2-a02e-635cc06d8509","taskId":"auto-l1-basics-tyre-sidewall-record","fileCount":2}

stderr | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-24T17:50:53.139Z","level":"warn","event":"skills.precheck_failed","submissionId":"1a5f5163-87b2-4bd2-a02e-635cc06d8509","reason":"not_found"}

stdout | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > falls back to no pre-check when an evidence file is missing and still lets the reviewer decide
{"ts":"2026-12-24T17:50:53.399Z","level":"info","event":"skills.practical_decided","submissionId":"1a5f5163-87b2-4bd2-a02e-635cc06d8509","decision":"approved","markingCount":4}

stderr | tests/unit/senior/22-skills/fresh-precheck-storage.test.ts > senior fresh pre-check job error paths > returns unavailable without throwing when the pre-check job names a missing submission
{"ts":"2026-12-24T17:50:53.407Z","level":"warn","event":"skills.precheck_submission_missing","submissionId":"missing-submission"}

 ✓ tests/unit/senior/22-skills/fresh-precheck-storage.test.ts (2 tests) 10086ms
   ✓ senior fresh pre-check job error paths (2)
     ✓ falls back to no pre-check when an evidence file is missing and still lets the reviewer decide 450ms
 ✓ tests/unit/expert/emergency.test.ts (4 tests) 83ms
 ✓ tests/unit/farm/planner-sources.test.ts (3 tests) 32ms
 ✓ tests/unit/senior/16-visuals/fix-a4.test.ts (3 tests) 36ms
 ✓ tests/unit/senior/28-hardening/start-env-parsing.test.ts (5 tests) 8ms
 ✓ tests/unit/moderation/policy-content.test.ts (2 tests) 13ms
stderr | tests/unit/farm/save-safety.test.ts > saving a farm design and the safety assessment > keeps the saved design when the safety assessment fails, and assesses only after saving
{"ts":"2026-12-24T17:50:54.792Z","level":"warn","event":"farm.safety_assess_failed","projectId":"b2194050-a784-497f-8b2a-f04d0d5ffa6e","reason":"unknown"}

 ✓ tests/unit/farm/save-safety.test.ts (1 test) 9992ms
   ✓ saving a farm design and the safety assessment (1)
     ✓ keeps the saved design when the safety assessment fails, and assesses only after saving 9988ms
 ✓ tests/unit/fixes/negation.test.ts (6 tests) 23ms
 ✓ tests/unit/senior/17-live-assistant/fix-a4.test.ts (4 tests) 152ms
 ✓ tests/unit/preferences/fonts.test.ts (3 tests) 9ms
 ✓ tests/unit/senior/28-hardening/docs-security.test.ts (2 tests) 19ms
 ✓ tests/unit/regions/arabic-plurals.test.ts (1 test) 43ms
 ✓ tests/unit/senior/17-live-assistant/fix-a3.test.ts (3 tests) 130ms
 ✓ tests/unit/senior/14-guide-engine/repair.regression.test.ts (1 test) 22ms
 ✓ tests/unit/senior/16-visuals/fix-a3.test.ts (1 test) 64ms
 ✓ tests/unit/senior/14-guide-engine/repair.round2.test.ts (1 test) 11ms
 ✓ tests/unit/senior/23-regional/fix-a2.test.ts (2 tests) 9ms
 ✓ tests/unit/senior/13-safety-claims/public-exports.test.ts (1 test) 19ms
 ✓ tests/unit/senior/22-skills/schema-indexes.edge.test.ts (1 test) 4548ms
   ✓ schema indexes match the migrations (1)
     ✓ creates practical_submissions_project_id_idx and every other declared index 4545ms
 ✓ tests/unit/senior/16-visuals/db.edge.test.ts (1 test) 6127ms
   ✓ senior visuals migration edge cases (1)
     ✓ allows shared tool pictures with null project_id and enforces a unique non-null name_key 6125ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src
AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "src/modules/search/components/SearchBoxSuspense.tsx",
+ ]

 ❯ tests/unit/senior/28-hardening/leftovers.test.ts:66:65
     64|       })
     65|       .map((file) => file.relativePath);
     66|     expect(offenders, 'unused placeholder source files remain').toEqua…
       |                                                                 ^
     67|   });
     68| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 367 passed (368)
      Tests  1 failed | 3198 passed (3199)
   Start at  17:12:27
   Duration  2315.62s (tests 95%, import 5%)

    Isolate  368 workers spawned · ~226ms startup each (spawn + environment, per file)
             at least ~20.57s faster with isolate: false — reuses workers across files instead of one per file


::error file=projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts,title=tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src,line=66,column=65::AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "src/modules/search/components/SearchBoxSuspense.tsx",%0A+ ]%0A%0A ❯ tests/unit/senior/28-hardening/leftovers.test.ts:66:65%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 124). End of its output:

````
{"ts":"2026-12-24T18:14:13.485Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  138 [tablet] › tests/e2e/lesson-pictures-import.spec.ts:347:1 › a learner sees imported pictures with AI illustration and can tap to zoom (24.6s)
  -  139 [tablet] › tests/e2e/manual-search.spec.ts:103:1 › English manual search flow: search, open direct links, add with checks, wrong-model warning
  -  140 [tablet] › tests/e2e/manual-search.spec.ts:254:1 › Arabic manual search shows the nothing-found path plainly with upload and general guidance
{"ts":"2026-12-24T18:14:36.026Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  141 [tablet] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in en (33.0s)
{"ts":"2026-12-24T18:15:09.083Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  142 [tablet] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in ar (33.9s)
  -  143 [tablet] › tests/e2e/projects.spec.ts:264:3 › English projects flow: home, photo, create, history, rename, pause, delete
  -  144 [tablet] › tests/e2e/projects.spec.ts:264:3 › Arabic projects flow: home, photo, create, history, rename, pause, delete
  ✓  145 [tablet] › tests/e2e/regions.spec.ts:142:1 › English guide: switch to Arabic at step 4, finish, keep progress, switch back (7.5s)
  ✓  146 [tablet] › tests/e2e/regions.spec.ts:216:1 › Arabic region page: unknown country, Jordan facts, adding a shop, privacy, accessibility (6.2s)
  -  147 [tablet] › tests/e2e/safety.spec.ts:121:3 › English safety flow: gas professional-only view and brake checklist confirmation
  -  148 [tablet] › tests/e2e/safety.spec.ts:121:3 › Arabic safety flow: gas professional-only view and brake checklist confirmation
  -  149 [tablet] › tests/e2e/safety.spec.ts:135:3 › English emergency box in Canada notes places without 9-1-1
  -  150 [tablet] › tests/e2e/safety.spec.ts:135:3 › Arabic emergency box in Canada notes places without 9-1-1
  ✓  151 [tablet] › tests/e2e/search.spec.ts:217:3 › English search: keyboard result, photo search and no-results path (11.8s)
  ✓  152 [tablet] › tests/e2e/search.spec.ts:217:3 › Arabic search: keyboard result, photo search and no-results path (12.3s)
{"ts":"2026-12-24T18:16:21.376Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  153 [tablet] › tests/e2e/security.spec.ts:70:1 › security headers, redirects and file responses are correct (10.8s)
  ✓  154 [tablet] › tests/e2e/security.spec.ts:201:1 › every page opens in both languages with no CSP error (45.1s)
  ✓  155 [tablet] › tests/e2e/security.spec.ts:249:1 › unknown addresses with a dot show their not-found page without a CSP error (864ms)
  ✓  156 [tablet] › tests/e2e/security.spec.ts:280:1 › untrusted script text is shown as text, not run (1.4s)
  ✓  157 [tablet] › tests/e2e/security.spec.ts:310:1 › PDF viewer, photo preview, audio playback and the suggestion frame work (1.8s)
First-load home scripts (14, 192507 bytes): 0t-c17rp4st7p.js: 642, 44xptbmbaktmi.js: 7945, 26xncwwzw0tfy.js: 48081, turbopack-27u243h3tbor7.js: 4911, 0ivz0sqwdnen0.js: 74109, 0ur1gf9pj4r1b.js: 3836, 3bfz9mctppl9n.js: 1249, 2riue02v8rmhy.js: 4508, 0m81onptvjs9k.js: 13097, 3flmatlh033f6.js: 6068, 1764llbb1kbhw.js: 10171, 0o0ay9wrtqfz3.js: 7622, 1bzj7mrvm8dpr.js: 3439, 1c39tr91r9udh.js: 6829
Home HTML: 320919 bytes uncompressed, 78057 bytes gzip
  ✓  158 [tablet] › tests/e2e/security.spec.ts:415:1 › home page first load sends under 250 KB of scripts (1.8s)
  ✓  159 [tablet] › tests/e2e/security.spec.ts:482:1 › manifest and icons are served with static headers and no language redirect (133ms)
  ✓  160 [tablet] › tests/e2e/security.spec.ts:521:1 › answers on localhost and not on any network address (15ms)
{"ts":"2026-12-24T18:17:29.968Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:17:45.299Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  161 [tablet] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in en (39.7s)
{"ts":"2026-12-24T18:18:09.587Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:18:24.429Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  162 [tablet] › tests/e2e/skills.spec.ts:63:3 › skills practical assessment flow in ar (39.3s)
  ✓  163 [tablet] › tests/e2e/smoke.spec.ts:7:1 › redirects / to /en/sign-in (499ms)
  ✓  164 [tablet] › tests/e2e/smoke.spec.ts:16:1 › renders /ar with rtl direction and Arabic text (596ms)
  ✓  165 [tablet] › tests/e2e/smoke.spec.ts:28:1 › switches language from /en/sign-in to /ar/sign-in and back (685ms)
  ✓  166 [tablet] › tests/e2e/smoke.spec.ts:47:1 › returns 404 for unknown locale /fr (443ms)
  ✓  167 [tablet] › tests/e2e/smoke.spec.ts:54:1 › returns ok from /api/health (13ms)
  ✓  168 [tablet] › tests/e2e/smoke.spec.ts:61:1 › applies 1.6 line height on /en and 1.8 on /ar (721ms)
  ✓  169 [tablet] › tests/e2e/smoke.spec.ts:83:1 › a broken .env value stops startup with one plain line and exit code 1 (447ms)
  -  170 [tablet] › tests/e2e/uploads.spec.ts:26:1 › Arabic phone flow: add two photos and a PDF, open viewer, zoom, navigate, and remove one
  -  171 [tablet] › tests/e2e/uploads.spec.ts:118:1 › API isolation: user B gets 404 for user A upload/thumb, and /api/ai/status & /api/jobs/[id] enforce auth
  -  172 [tablet] › tests/e2e/visuals.spec.ts:106:1 › English desktop: a step shows its diagram, label and the make-all-pictures action
  -  173 [tablet] › tests/e2e/visuals.spec.ts:136:1 › Arabic phone: an annotated photo fits 375px and a wrong mark can be hidden
  ✓  174 [tablet] › tests/e2e/workspace.spec.ts:180:1 › Arabic phone: complete a project from the first tool to the last step @workspace-phone (7.1s)
(node:23160) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  175 [desktop] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in en (8.1s)
  ✓  176 [desktop] › tests/e2e/academy-full.spec.ts:131:3 › academy full flow: interactive lesson, quiz, and module test out in ar (8.2s)
  ✓  177 [desktop] › tests/e2e/academy.spec.ts:52:1 › Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick (7.7s)
  ✓  178 [desktop] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in en (2.2s)
  ✓  179 [desktop] › tests/e2e/academy.spec.ts:189:3 › starter lesson format renders recap, order, and diagram list in ar (2.3s)
{"ts":"2026-12-24T18:19:30.959Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  180 [desktop] › tests/e2e/accessibility.spec.ts:55:1 › every page passes axe in both languages at this size (2.3m)
  ✓  181 [desktop] › tests/e2e/accessibility.spec.ts:102:1 › axe finds no serious violation in parts that appear after a press (16.6s)
  ✓  182 [desktop] › tests/e2e/accessibility.spec.ts:244:1 › keyboard path: sign in, describe a problem, open guide, finish a step, dialog, share post and quiz (12.3s)
  ✓  183 [desktop] › tests/e2e/accessibility.spec.ts:263:1 › 200% text size on a phone does not cause sideways page scrolling (5.7s)
  ✓  184 [desktop] › tests/e2e/accessibility.spec.ts:358:1 › reduced motion turns off transitions, animations and smooth scrolling (2.7s)
[WebServer] 2026-12-24T18:22:42.649Z WARN [Better Auth]: User not found
  ✓  185 [desktop] › tests/e2e/accounts.spec.ts:22:1 › English sign-up, onboarding, sign-out, sign-in, language preference memory, export, and deletion (11.6s)
  ✓  186 [desktop] › tests/e2e/accounts.spec.ts:174:1 › Arabic sign-up helper, sign-out, sign-in, and password change (7.0s)
[WebServer] 2026-12-24T18:22:50.004Z WARN [Better Auth]: Invalid password
[WebServer] 2026-12-24T18:22:50.097Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.193Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.285Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.378Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.470Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.563Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.655Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.768Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.862Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:50.955Z WARN [Better Auth]: User not found
[WebServer] 2026-12-24T18:22:51.049Z WARN [Better Auth]: User not found
  ✓  187 [desktop] › tests/e2e/accounts.spec.ts:205:1 › direct API checks: age gate, identical sign-in errors, rate limiting, and Origin protection (1.3s)
{"ts":"2026-12-24T18:22:55.625Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:22:58.106Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  188 [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in en (21.9s)
{"ts":"2026-12-24T18:23:17.559Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:23:19.975Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  189 [desktop] › tests/e2e/admin.spec.ts:41:3 › administrator creates, reviews, publishes and a user reads a lesson in ar (22.0s)
{"ts":"2026-12-24T18:23:39.366Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:23:41.678Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  190 [desktop] › tests/e2e/admin.spec.ts:187:1 › Arabic limit notice, plans page and free safety features at the limit (19.9s)
{"ts":"2026-12-24T18:23:59.455Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:24:01.850Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  191 [desktop] › tests/e2e/admin.spec.ts:365:3 › group owner invites, member joins and agrees, then leaves in en (21.8s)
{"ts":"2026-12-24T18:24:21.222Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:24:23.622Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  192 [desktop] › tests/e2e/admin.spec.ts:365:3 › group owner invites, member joins and agrees, then leaves in ar (22.1s)
  ✓  193 [desktop] › tests/e2e/assistant.spec.ts:320:1 › English: ask, send progress photos, get check first, fix, go on and finish the step (5.1s)
  ✓  194 [desktop] › tests/e2e/assistant.spec.ts:326:1 › Arabic: ask, send progress photos, get check first, fix, go on and finish the step (4.9s)
{"ts":"2026-12-24T18:24:53.228Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  195 [desktop] › tests/e2e/community.spec.ts:137:3 › community sharing journey in en (29.6s)
{"ts":"2026-12-24T18:25:22.768Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  196 [desktop] › tests/e2e/community.spec.ts:137:3 › community sharing journey in ar (29.6s)
  ✓  197 [desktop] › tests/e2e/design.spec.ts:8:5 › design page (en) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (2.1s)
  ✓  198 [desktop] › tests/e2e/design.spec.ts:59:5 › design page (en) › dialog traps focus, closes with Escape, and returns focus to opener (760ms)
  ✓  199 [desktop] › tests/e2e/design.spec.ts:98:5 › design page (en) › tabs respond to arrow keys in the active reading direction (669ms)
  ✓  200 [desktop] › tests/e2e/design.spec.ts:8:5 › design page (ar) › has no serious or critical axe violations, no horizontal overflow, and 44px+ buttons (2.1s)
  ✓  201 [desktop] › tests/e2e/design.spec.ts:59:5 › design page (ar) › dialog traps focus, closes with Escape, and returns focus to opener (791ms)
  ✓  202 [desktop] › tests/e2e/design.spec.ts:98:5 › design page (ar) › tabs respond to arrow keys in the active reading direction (764ms)
  ✓  203 [desktop] › tests/e2e/design.spec.ts:143:1 › language switch preserves query string ?a=1 (1.0s)
  ✓  204 [desktop] › tests/e2e/design.spec.ts:156:1 › favicon icon.svg loads with svg content type (559ms)
  ✓  205 [desktop] › tests/e2e/documents.spec.ts:189:3 › English documents flow: upload PDF, ingest stages, search, open cited page, and Saved library (5.0s)
  ✓  206 [desktop] › tests/e2e/documents.spec.ts:189:3 › Arabic documents flow: upload PDF, ingest stages, search, open cited page, and Saved library (5.1s)
  ✓  207 [desktop] › tests/e2e/expert.spec.ts:158:3 › English AI expert flow: photo, reload during wait, answer, make project (5.7s)
  ✓  208 [desktop] › tests/e2e/expert.spec.ts:158:3 › Arabic AI expert flow: photo, reload during wait, answer, make project (5.7s)
  ✓  209 [desktop] › tests/e2e/farm.spec.ts:4:1 › Arabic phone: 50 x 100 m olive field from a well through the wizard to the drawing, materials and guide @workspace-phone (3.3s)
  ✓  210 [desktop] › tests/e2e/fixes.spec.ts:46:1 › user B reuses a shared fix, asks for a fresh guide and reports the fix (5.6s)
  ✓  211 [desktop] › tests/e2e/font-choice.spec.ts:4:1 › a signed-in user picks Tajawal and the choice persists after reload (3.0s)
  ✓  212 [desktop] › tests/e2e/full.spec.ts:53:1 › journey 1 repair: photo, two questions, identification, manual, safety, guide, workspace, live help, final tests and record (10.4s)
  ✓  213 [desktop] › tests/e2e/full.spec.ts:67:1 › journey 1 repair in Arabic: photo, two questions, identification, manual, safety, guide, workspace, live help, final tests and record (10.4s)
  -  214 [desktop] › tests/e2e/full.spec.ts:81:1 › journey 2 irrigation: plan, drawing, bill of materials, materials and guide
  -  215 [desktop] › tests/e2e/full.spec.ts:164:1 › journey 3 the same fault again starts from the old record
{"ts":"2026-12-24T18:26:55.689Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:27:09.861Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  216 [desktop] › tests/e2e/full.spec.ts:205:1 › journey 4 learn: lesson, practical task, reviewer approval and skill profile (31.2s)
  -  217 [desktop] › tests/e2e/full.spec.ts:216:1 › journey 5 share: automatic check, another person sees it and saves it
  -  218 [desktop] › tests/e2e/full.spec.ts:322:3 › journey 6 unsafe (English): the app stops, shows emergency information and writes no guide
  -  219 [desktop] › tests/e2e/full.spec.ts:322:3 › journey 6 unsafe (Arabic): the app stops, shows emergency information and writes no guide
  ✓  220 [desktop] › tests/e2e/identification.spec.ts:122:3 › English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms (4.8s)
  ✓  221 [desktop] › tests/e2e/identification.spec.ts:122:3 › Arabic identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms (4.9s)
  ✓  222 [desktop] › tests/e2e/journeys.spec.ts:54:1 › with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic (44.0s)
{"ts":"2026-12-24T18:28:20.950Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:28:23.365Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  223 [desktop] › tests/e2e/lesson-editor.spec.ts:120:1 › an administrator edits, adds a step picture, publishes, and restores an earlier version (23.4s)
{"ts":"2026-12-24T18:28:44.427Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  224 [desktop] › tests/e2e/lesson-pictures-import.spec.ts:280:1 › an administrator imports pictures from the lesson files (21.6s)
{"ts":"2026-12-24T18:29:06.317Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
{"ts":"2026-12-24T18:29:08.684Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  225 [desktop] › tests/e2e/lesson-pictures-import.spec.ts:347:1 › a learner sees imported pictures with AI illustration and can tap to zoom (24.6s)
  ✓  226 [desktop] › tests/e2e/manual-search.spec.ts:103:1 › English manual search flow: search, open direct links, add with checks, wrong-model warning (4.2s)
  ✓  227 [desktop] › tests/e2e/manual-search.spec.ts:254:1 › Arabic manual search shows the nothing-found path plainly with upload and general guidance (3.7s)
{"ts":"2026-12-24T18:29:38.506Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  228 [desktop] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in en (32.7s)
{"ts":"2026-12-24T18:30:11.223Z","level":"warn","event":"academy.search_index_enqueue_failed","reason":"[REDACTED_TEXT]"}
  ✓  229 [desktop] › tests/e2e/moderation.spec.ts:223:3 › moderation journey in ar (33.7s)
  ✓  230 [desktop] › tests/e2e/projects.spec.ts:264:3 › English projects flow: home, photo, create, history, rename, pause, delete (8.7s)
  ✓  231 [desktop] › tests/e2e/projects.spec.ts:264:3 › Arabic projects flow: home, photo, create, history, rename, pause, delete (8.5s)
  ✓  232 [desktop] › tests/e2e/records.spec.ts:109:1 › English desktop: finish a project, see the earlier repair on a new project, and start from it @workspace-desktop (9.3s)
  ✓  233 [desktop] › tests/e2e/regions.spec.ts:142:1 › English guide: switch to Arabic at step 4, finish, keep progress, switch back (7.0s)
  ✓  234 [desktop] › tests/e2e/regions.spec.ts:216:1 › Arabic region page: unknown country, Jordan facts, adding a shop, privacy, accessibility (6.4s)
  ✓  235 [desktop] › tests/e2e/safety.spec.ts:121:3 › English safety flow: gas professional-only view and brake checklist confirmation (3.0s)
  ✓  236 [desktop] › tests/e2e/safety.spec.ts:121:3 › Arabic safety flow: gas professional-only view and brake checklist confirmation (3.1s)
  ✓  237 [desktop] › tests/e2e/safety.spec.ts:135:3 › English emergency box in Canada notes places without 9-1-1 (2.1s)
  ✓  238 [desktop] › tests/e2e/safety.spec.ts:135:3 › Arabic emergency box in Canada notes places without 9-1-1 (2.2s)
  ✓  239 [desktop] › tests/e2e/search.spec.ts:217:3 › English search: keyboard result, photo search and no-results path (11.9s)
  ✓  240 [desktop] › tests/e2e/search.spec.ts:217:3 › Arabic search: keyboard result, photo search and no-results path (12.0s)
````

- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

## Every failure, one per line

F1. test: tests/unit/senior/28-hardening/leftovers.test.ts > hardening cleanup and documentation claims > leaves no placeholder-only source module in src (at tests/unit/senior/28-hardening/leftovers.test.ts:66:65): AssertionError: unused placeholder source files remain: expected [ Array(1) ] to deeply equal []

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
