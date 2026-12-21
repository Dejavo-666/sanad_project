# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 124). End of its output:

````
{"ts":"2026-12-21T17:04:17.322Z","level":"info","event":"ai.call","purpose":"records.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":1}

stdout | tests/unit/senior/18-records-memory/fix-a3.test.ts > senior records memory fix checks, attempt 3 > replaces an Arabic refusal that uses an attached pronoun on تقديم
{"ts":"2026-12-21T17:04:17.330Z","level":"info","event":"job.done","jobId":"dd147190-f174-4340-8913-c0d1dc753d19","type":"records.summarise","attempts":1,"ms":30}

 ✓ tests/unit/senior/18-records-memory/fix-a3.test.ts (4 tests) 8509ms
 ✓ tests/unit/hydraulics/hydraulics.test.ts (9 tests) 45ms
 ✓ tests/unit/senior/64-lesson-pictures/fix-a2.test.ts (3 tests) 25530ms
   ✓ fix attempt 2 job summary and sheet edges (3)
     ✓ keeps one failure for each lesson when two broken files share a name and reason 9610ms
     ✓ counts stale entries after the last imported picture when the job runs in limit-sized batches 9989ms
     ✓ fails picture sheets when --all finds an invalid manifest and names its path 5925ms
stdout | tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > deletes the expired upload file, upload row and search_photos row
{"ts":"2026-12-21T17:04:26.936Z","level":"info","event":"upload.created","uploadId":"fb5f9eee-8118-4b12-b7fa-aa41e2173bfa","kind":"image","mime":"image/jpeg","size":298,"hasThumb":true,"pages":null}

stdout | tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > deletes the expired upload file, upload row and search_photos row
{"ts":"2026-12-21T17:04:26.991Z","level":"info","event":"upload.deleted","uploadId":"fb5f9eee-8118-4b12-b7fa-aa41e2173bfa","kind":"image"}

stdout | tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > does not store a foreign document link or page for a short quote
{"ts":"2026-12-21T17:04:28.086Z","level":"info","event":"ai.call","purpose":"documents.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

stdout | tests/unit/senior/13-safety-claims/facts-round2.test.ts > senior claims fact verification round 2 edge cases > does not store a foreign document link or page for a short quote
{"ts":"2026-12-21T17:04:28.108Z","level":"info","event":"ai.call","purpose":"facts.extract","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":3}

 ✓ tests/unit/senior/13-safety-claims/facts-round2.test.ts (6 tests) 37484ms
   ✓ senior claims fact verification round 2 edge cases (6)
     ✓ refuses a negative value that only appears as the second bound of a range 7715ms
     ✓ accepts a curly apostrophe in the quote when the page uses a straight apostrophe 5021ms
     ✓ accepts the inch unit when the quote uses a curly inch mark 5594ms
     ✓ does not take the unit from an earlier table separated by a blank line 5832ms
     ✓ does not return another user document id for a quote that is too short 5923ms
     ✓ does not store a foreign document link or page for a short quote 7395ms
stdout | tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > cleans an uploaded photo whose photo search job failed before recording a search_photos row
{"ts":"2026-12-21T17:04:33.118Z","level":"info","event":"upload.created","uploadId":"67512b96-aebc-458a-946b-282b2196823b","kind":"image","mime":"image/jpeg","size":313,"hasThumb":true,"pages":null}

stdout | tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > cleans an uploaded photo whose photo search job failed before recording a search_photos row
{"ts":"2026-12-21T17:04:33.187Z","level":"info","event":"upload.deleted","uploadId":"67512b96-aebc-458a-946b-282b2196823b","kind":"image"}

 ✓ tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts (2 tests) 3695ms
   ✓ senior workspace round 3 guide page edge cases (2)
     ✓ resolves fact tokens in the overview tools instead of showing raw markup 3660ms
 ✓ tests/unit/senior/16-visuals/fresh-types.test.ts (9 tests) 75ms
stdout | tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > exports only the caller own photo search rows
{"ts":"2026-12-21T17:04:39.234Z","level":"info","event":"upload.created","uploadId":"1f28331c-88a1-4e78-8cd7-09aaef091d54","kind":"image","mime":"image/jpeg","size":292,"hasThumb":true,"pages":null}

stdout | tests/unit/senior/24-global-search/photo-edge.test.ts > senior photo search cleanup and data edges > exports only the caller own photo search rows
{"ts":"2026-12-21T17:04:39.347Z","level":"info","event":"upload.created","uploadId":"c608fbf6-9f39-481e-a138-1dd8bdbf1895","kind":"image","mime":"image/jpeg","size":292,"hasThumb":true,"pages":null}

 ✓ tests/unit/senior/24-global-search/photo-edge.test.ts (3 tests) 19868ms
   ✓ senior photo search cleanup and data edges (3)
     ✓ deletes the expired upload file, upload row and search_photos row 7489ms
     ✓ cleans an uploaded photo whose photo search job failed before recording a search_photos row 6195ms
     ✓ exports only the caller own photo search rows 6180ms
 ✓ tests/unit/visuals/types.test.ts (6 tests) 82ms
stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lets only reviewers and admins read evidence from submitted, approved or withdrawn work
{"ts":"2026-12-21T17:04:43.124Z","level":"info","event":"job.enqueued","jobId":"1e68a446-954e-4f91-a37b-d4b47f83d6a4","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lets only reviewers and admins read evidence from submitted, approved or withdrawn work
{"ts":"2026-12-21T17:04:43.126Z","level":"info","event":"skills.practical_submitted","submissionId":"5cbf988a-a867-4a58-9fbd-3cb476cd0991","taskId":"auto-l1-basics-tyre-sidewall-record","fileCount":2}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lets only reviewers and admins read evidence from submitted, approved or withdrawn work
{"ts":"2026-12-21T17:04:43.132Z","level":"info","event":"job.enqueued","jobId":"c607cd09-32f7-4b3a-881f-9a18c28b1540","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lets only reviewers and admins read evidence from submitted, approved or withdrawn work
{"ts":"2026-12-21T17:04:43.132Z","level":"info","event":"skills.practical_submitted","submissionId":"098aef98-ea59-4dd5-a1f0-629bb0a1d62a","taskId":"auto-l1-basics-tyre-sidewall-record","fileCount":2}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lets only reviewers and admins read evidence from submitted, approved or withdrawn work
{"ts":"2026-12-21T17:04:46.648Z","level":"info","event":"skills.practical_decided","submissionId":"098aef98-ea59-4dd5-a1f0-629bb0a1d62a","decision":"returned","markingCount":0}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lets only reviewers and admins read evidence from submitted, approved or withdrawn work
{"ts":"2026-12-21T17:04:46.836Z","level":"info","event":"skills.practical_decided","submissionId":"5cbf988a-a867-4a58-9fbd-3cb476cd0991","decision":"approved","markingCount":4}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lets only reviewers and admins read evidence from submitted, approved or withdrawn work
{"ts":"2026-12-21T17:04:47.023Z","level":"info","event":"skills.practical_withdrawn","submissionId":"5cbf988a-a867-4a58-9fbd-3cb476cd0991","taskId":"auto-l1-basics-tyre-sidewall-record"}

stdout | tests/unit/community/account-delete.test.ts > community account deletion and export > exports community data and leaves no community rows, comments or files after deletion
{"ts":"2026-12-21T17:04:50.160Z","level":"info","event":"upload.created","uploadId":"f1db22d4-6ff4-4b18-8c79-7b6376acfe67","kind":"image","mime":"image/jpeg","size":298,"hasThumb":true,"pages":null}

stdout | tests/unit/community/account-delete.test.ts > community account deletion and export > exports community data and leaves no community rows, comments or files after deletion
{"ts":"2026-12-21T17:04:50.172Z","level":"info","event":"upload.created","uploadId":"ca3e37b8-27c8-4a05-9a99-f07243cd4fb1","kind":"image","mime":"image/jpeg","size":298,"hasThumb":true,"pages":null}

stdout | tests/unit/community/account-delete.test.ts > community account deletion and export > exports community data and leaves no community rows, comments or files after deletion
{"ts":"2026-12-21T17:04:50.185Z","level":"info","event":"upload.created","uploadId":"d2c0157b-b086-414e-813f-d16ab308f652","kind":"image","mime":"image/jpeg","size":298,"hasThumb":true,"pages":null}

stdout | tests/unit/community/account-delete.test.ts > community account deletion and export > exports community data and leaves no community rows, comments or files after deletion
{"ts":"2026-12-21T17:04:50.255Z","level":"info","event":"upload.created","uploadId":"6976eea4-b2fe-4516-8b11-9c5dd8f274a2","kind":"image","mime":"image/jpeg","size":298,"hasThumb":true,"pages":null}

stdout | tests/unit/community/account-delete.test.ts > community account deletion and export > exports community data and leaves no community rows, comments or files after deletion
{"ts":"2026-12-21T17:04:50.631Z","level":"info","event":"community.post_deleted","postId":"3d6817d2-a26e-44cf-8089-9c5407f34588","postCount":1,"mediaCount":0}

 ✓ tests/unit/community/account-delete.test.ts (1 test) 7672ms
   ✓ community account deletion and export (1)
     ✓ exports community data and leaves no community rows, comments or files after deletion 7657ms
stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lists only waiting submissions oldest first and keeps decided items out of the queue
{"ts":"2026-12-21T17:04:52.805Z","level":"info","event":"job.enqueued","jobId":"553e0de3-347c-4e61-b9ff-6ed76e2519d0","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lists only waiting submissions oldest first and keeps decided items out of the queue
{"ts":"2026-12-21T17:04:52.806Z","level":"info","event":"skills.practical_submitted","submissionId":"f3ee3523-510e-4f47-ac34-662e4dca69bc","taskId":"auto-l1-basics-tyre-sidewall-record","fileCount":2}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lists only waiting submissions oldest first and keeps decided items out of the queue
{"ts":"2026-12-21T17:04:52.815Z","level":"info","event":"job.enqueued","jobId":"b7f9fb0c-7c26-4765-9065-c8c805df2dc2","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lists only waiting submissions oldest first and keeps decided items out of the queue
{"ts":"2026-12-21T17:04:52.815Z","level":"info","event":"skills.practical_submitted","submissionId":"8db4b3f2-846c-4e9f-83f5-b300a9c8d3ae","taskId":"auto-l1-basics-dashboard-warning-survey","fileCount":2}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lists only waiting submissions oldest first and keeps decided items out of the queue
{"ts":"2026-12-21T17:04:52.823Z","level":"info","event":"job.enqueued","jobId":"8890424c-98ca-4892-8e8b-8bb1d19f13e4","type":"skills.precheck","hasDedupeKey":true}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lists only waiting submissions oldest first and keeps decided items out of the queue
{"ts":"2026-12-21T17:04:52.823Z","level":"info","event":"skills.practical_submitted","submissionId":"9874dd6b-ab09-49e7-a95c-71b3fb52c468","taskId":"auto-l1-routine-tyre-condition-walkaround","fileCount":2}

stdout | tests/unit/senior/22-skills/review-access-queue.edge.test.ts > senior review evidence access and queue edges > lists only waiting submissions oldest first and keeps decided items out of the queue
{"ts":"2026-12-21T17:04:52.929Z","level":"info","event":"skills.practical_decided","submissionId":"8db4b3f2-846c-4e9f-83f5-b300a9c8d3ae","decision":"returned","markingCount":0}

 ✓ tests/unit/senior/22-skills/review-access-queue.edge.test.ts (2 tests) 16287ms
   ✓ senior review evidence access and queue edges (2)
     ✓ lets only reviewers and admins read evidence from submitted, approved or withdrawn work 4159ms
     ✓ lists only waiting submissions oldest first and keeps decided items out of the queue 5775ms
 ✓ tests/unit/senior/16-visuals/fresh-lesson-diagram.test.ts (3 tests) 156ms
 ✓ tests/unit/senior/24-global-search/query-edge.test.ts (26 tests) 170ms
stderr | tests/unit/claims/facts-review.test.ts > fact ownership fixes from the final review > extracts nothing for a caller who does not own the project, even with the owner document
{"ts":"2026-12-21T17:04:54.944Z","level":"warn","event":"facts.extract_wrong_owner","projectId":"6bb2ffb4-a63a-47fb-ae54-9499d02dd153"}

 ✓ tests/unit/senior/13-safety-claims/rules-round3.test.ts (22 tests) 549ms
 ✓ tests/unit/senior/63-lesson-editor/pictures.edge.test.ts (6 tests) 38335ms
   ✓ senior Pictures wanted listing (6)
     ✓ lists both image-block and step-picture slots and keeps added plus missing equal to total 8816ms
     ✓ defaults to 50 items per page and clamps a page beyond the last one 6376ms
     ✓ filters by field and keeps grouping aligned with the returned items 5363ms
     ✓ shows the Arabic brief and alt text when Arabic is requested 5736ms
     ✓ ignores picture slots added only in a draft 6171ms
     ✓ removes a filled slot from the list and increments the added count 5865ms
stdout | tests/unit/claims/facts-review.test.ts > fact ownership fixes from the final review > still extracts and verifies facts for the project owner
{"ts":"2026-12-21T17:05:06.931Z","level":"info","event":"ai.call","purpose":"documents.search","model":"scripted:gemini-embedding-2","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":2}

stdout | tests/unit/claims/facts-review.test.ts > fact ownership fixes from the final review > still extracts and verifies facts for the project owner
{"ts":"2026-12-21T17:05:06.967Z","level":"info","event":"ai.call","purpose":"facts.extract","model":"scripted:gemini-3.5-flash-lite","ok":true,"error":null,"inputTokens":0,"outputTokens":0,"thoughtTokens":0,"images":0,"searches":0,"costMicros":0,"ms":3}

 ✓ tests/unit/claims/facts-review.test.ts (9 tests) 43721ms
   ✓ fact ownership fixes from the final review (7)
     ✓ refuses a foreign document when only the project is named 7469ms
     ✓ refuses a document when the named project does not exist 6296ms
     ✓ still verifies the project owner document 6610ms
     ✓ refuses the owner document when the caller is another user 5989ms
     ✓ extracts nothing for a caller who does not own the project, even with the owner document 5304ms
     ✓ extracts nothing for a project that does not exist 5608ms
     ✓ still extracts and verifies facts for the project owner 6435ms
 ✓ tests/unit/search/performance.test.ts (1 test) 10174ms
   ✓ global search speed without AI (1)
     ✓ returns in under 800 ms with 300 projects and 3,000 passages per user 10171ms
````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 1). End of its output:

````
[WebServer]     ./src/app/api/regions/[country]/route.ts
[WebServer] 
[WebServer]   Instrumentation:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer]   Server Component:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/identification/prompts.ts
[WebServer]     ./src/modules/identification/service.ts
[WebServer]     ./src/modules/community/share-data.ts
[WebServer]     ./src/modules/community/service.ts
[WebServer]     ./src/app/[locale]/(app)/layout.tsx
[WebServer] 
[WebServer] 
[WebServer] ./src/modules/regions/packs.ts:62:10
[WebServer] Warning: Dynamic filesystem access causes tracing of the whole project
[WebServer]   60 | export function listRegionPackFiles(): string[] {
[WebServer]   61 |   const dir = resolvePacksDir();
[WebServer] > 62 |   return fs
[WebServer]      |          ^
[WebServer] > 63 |     .readdirSync(dir, { withFileTypes: true })
[WebServer]      | ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
[WebServer]   64 |     .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
[WebServer]   65 |     .map((entry) => entry.name)
[WebServer]   66 |     .sort();
[WebServer] 
[WebServer] Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
[WebServer] This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
[WebServer] This can slow down deployments or lead to failures when size limits are exceeded.
[WebServer] To resolve this, you can
[WebServer] - make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
[WebServer] - only use them in development, or
[WebServer] - opt out by adding an ignore comment to the highlighted call: fs.readdir(/*turbopackIgnore: true*/ ...), or
[WebServer] - remove them.
[WebServer] 
[WebServer] Import traces:
[WebServer]   App Route:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/app/api/regions/[country]/route.ts
[WebServer] 
[WebServer]   Instrumentation:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer]   Server Component:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/identification/prompts.ts
[WebServer]     ./src/modules/identification/service.ts
[WebServer]     ./src/modules/community/share-data.ts
[WebServer]     ./src/modules/community/service.ts
[WebServer]     ./src/app/[locale]/(app)/layout.tsx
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
[WebServer]   Instrumentation:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer]   Server Component:
[WebServer]     ./src/modules/regions/packs.ts
[WebServer]     ./src/modules/identification/prompts.ts
[WebServer]     ./src/modules/identification/service.ts
[WebServer]     ./src/modules/community/share-data.ts
[WebServer]     ./src/modules/community/service.ts
[WebServer]     ./src/app/[locale]/(app)/layout.tsx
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
[WebServer]   #2 [App Route]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/uploads/http.ts
[WebServer]     ./src/app/api/jobs/[id]/route.ts
[WebServer] 
[WebServer]   #3 [Server Component]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/skills/service-precheck.ts
[WebServer]     ./src/modules/skills/service.ts
[WebServer]     ./src/app/[locale]/(app)/review/page.tsx
[WebServer] 
[WebServer]   #4 [Instrumentation]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/modules/regions/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer] 
TypeError: Module "file://projects/sanad/product/messages/ar/uploads.json" needs an import attribute of "type: json"
    at eval (<anonymous>:1:1)

````

- lint warnings compared with main: no new warnings

RESULT: FAILED

## Guard: changes that can make the checks prove less

Nothing flagged.
