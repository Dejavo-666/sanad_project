# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
-   "alreadyImported": 0,
+   "alreadyImported": 3,
    "failed": [
+     "image-8.webp",
+     "image-8.webp",
      "image-8.webp",
    ],
    "imported": 2,
  }

 ❯ tests/unit/senior/64-lesson-pictures/picture-import.test.ts:271:8
    269|       alreadyImported: result.alreadyImported,
    270|       failed: result.failed.map((failure) => failure.file),
    271|     }).toEqual({
       |        ^
    272|       imported: 2,
    273|       alreadyImported: 0,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/8]⎯

 FAIL  tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > deduplicates two administrators requesting an import at the same moment
AssertionError: expected [ 'fulfilled', 'rejected' ] to deeply equal [ 'fulfilled', 'fulfilled' ]

- Expected
+ Received

  [
    "fulfilled",
-   "fulfilled",
+   "rejected",
  ]

 ❯ tests/unit/senior/64-lesson-pictures/picture-import.test.ts:336:55
    334|       enqueuePictureImportJob(db, secondAdminId),
    335|     ]);
    336|     expect(outcomes.map((outcome) => outcome.status)).toEqual([
       |                                                       ^
    337|       'fulfilled',
    338|       'fulfilled',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/8]⎯

 FAIL  tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts > picture queue edge cases > orders step picture slots by step number inside a lesson
AssertionError: expected [ 'steps:0:2', 'steps:0:0' ] to deeply equal [ 'steps:0:0', 'steps:0:2' ]

- Expected
+ Received

  [
-   "steps:0:0",
    "steps:0:2",
+   "steps:0:0",
  ]

 ❯ tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts:455:55
    453|         limit: 10,
    454|       });
    455|       expect(output.queue.map((entry) => entry.slot)).toEqual([
       |                                                       ^
    456|         'steps:0:0',
    457|         'steps:0:2',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/8]⎯

 FAIL  tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies singular protective equipment words as danger
AssertionError: expected 'normal' to be 'danger' // Object.is equality

Expected: "danger"
Received: "normal"

 ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:97:9
     95|       expect(
     96|         pictureSafety({ field: 'plumbing', content: contentWithBrief(b…
     97|       ).toBe('danger');
       |         ^
     98|     }
     99|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/8]⎯

 FAIL  tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies the common Arabic plural for chemicals as danger
AssertionError: expected 'normal' to be 'danger' // Object.is equality

Expected: "danger"
Received: "normal"

 ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:106:7
    104|     expect(
    105|       pictureSafety({ field: 'gardening', content: contentWithBrief(br…
    106|     ).toBe('danger');
       |       ^
    107|   });
    108|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/8]⎯

 FAIL  tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > matches a dangerous topic title written with an Arabic alef without hamza
AssertionError: expected 'normal' to be 'danger' // Object.is equality

Expected: "danger"
Received: "normal"

 ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:120:7
    118|         'image:0',
    119|       ),
    120|     ).toBe('danger');
       |       ^
    121|   });
    122|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/8]⎯

 FAIL  tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > ignores zero-width marks inside a dangerous topic title
AssertionError: expected 'normal' to be 'danger' // Object.is equality

Expected: "danger"
Received: "normal"

 ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:134:7
    132|         'image:0',
    133|       ),
    134|     ).toBe('danger');
       |       ^
    135|   });
    136| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/8]⎯


 Test Files  3 failed | 231 passed (234)
      Tests  8 failed | 2302 passed (2310)
   Start at  15:29:13
   Duration  601.42s (tests 91%, import 8%, transform 1%)


::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/picture-import.test.ts,title=tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > stores the hash of the bytes it saves when a picture changes during the import,line=228,column=32::AssertionError: expected 'cf155d40b55181a3752a232ca9ed2269c9ce4…' to be 'c3cec01bc8e7951509cca06460162a6c7d6f3…' // Object.is equality%0A%0AExpected: "c3cec01bc8e7951509cca06460162a6c7d6f3fdc5c2f9dc1749b1e020e40ebf5"%0AReceived: "cf155d40b55181a3752a232ca9ed2269c9ce4e612bed04b942a7f313d5edd4bf"%0A%0A ❯ tes

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/picture-import.test.ts,title=tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > returns one combined job summary without recounting earlier batches or duplicate failures,line=271,column=8::AssertionError: expected { imported: 2, …(2) } to deeply equal { imported: 2, …(2) }%0A%0A- Expected%0A+ Received%0A%0A  {%0A-   "alreadyImported": 0,%0A+   "alreadyImported": 3,%0A    "failed": [%0A+     "image-8.webp",%0A+     "image-8.webp",%0A      "image-8.webp",%0A    ],%0A    "imported": 2

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/picture-import.test.ts,title=tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > deduplicates two administrators requesting an import at the same moment,line=336,column=55::AssertionError: expected [ 'fulfilled', 'rejected' ] to deeply equal [ 'fulfilled', 'fulfilled' ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A    "fulfilled",%0A-   "fulfilled",%0A+   "rejected",%0A  ]%0A%0A ❯ tests/unit/senior/64-lesson-pictures/picture-import.test.ts:336:55%0A%0A

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts,title=tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts > picture queue edge cases > orders step picture slots by step number inside a lesson,line=455,column=55::AssertionError: expected [ 'steps:0:2', 'steps:0:0' ] to deeply equal [ 'steps:0:0', 'steps:0:2' ]%0A%0A- Expected%0A+ Received%0A%0A  [%0A-   "steps:0:0",%0A    "steps:0:2",%0A+   "steps:0:0",%0A  ]%0A%0A ❯ tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts:455:55%0A%0A

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts,title=tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies singular protective equipment words as danger,line=97,column=9::AssertionError: expected 'normal' to be 'danger' // Object.is equality%0A%0AExpected: "danger"%0AReceived: "normal"%0A%0A ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:97:9%0A%0A

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts,title=tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies the common Arabic plural for chemicals as danger,line=106,column=7::AssertionError: expected 'normal' to be 'danger' // Object.is equality%0A%0AExpected: "danger"%0AReceived: "normal"%0A%0A ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:106:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts,title=tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > matches a dangerous topic title written with an Arabic alef without hamza,line=120,column=7::AssertionError: expected 'normal' to be 'danger' // Object.is equality%0A%0AExpected: "danger"%0AReceived: "normal"%0A%0A ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:120:7%0A%0A

::error file=projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts,title=tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > ignores zero-width marks inside a dangerous topic title,line=134,column=7::AssertionError: expected 'normal' to be 'danger' // Object.is equality%0A%0AExpected: "danger"%0AReceived: "normal"%0A%0A ❯ tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:134:7%0A%0A
````

- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 1). End of its output:

````
[WebServer] This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
[WebServer] This can slow down deployments or lead to failures when size limits are exceeded.
[WebServer] To resolve this, you can
[WebServer] - make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
[WebServer] - only use them in development, or
[WebServer] - opt out by adding an ignore comment to the highlighted call: fs.readFileSync(/*turbopackIgnore: true*/ ...), or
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
[WebServer]   #2 [App Route]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/regions/supplier-search.ts
[WebServer]     ./src/app/api/suppliers/search/route.ts
[WebServer] 
[WebServer]   #3 [Server Component]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/guides/service.ts
[WebServer]     ./src/app/[locale]/(app)/projects/[id]/farm/page.tsx
[WebServer] 
[WebServer]   #4 [Instrumentation]:
[WebServer]     ./src/server/ai/scripted.ts
[WebServer]     ./src/server/ai/index.ts
[WebServer]     ./src/modules/farm/service.ts
[WebServer]     ./src/modules/farm/jobs.ts
[WebServer]     ./src/server/jobs-runner.ts
[WebServer]     ./src/instrumentation.ts
[WebServer] 
[WebServer] 
TypeError: Module "file://projects/sanad/product/content/academy/dangerous-topics.json" needs an import attribute of "type: json"
    at eval (<anonymous>:1:1)
TypeError: Module "file://projects/sanad/product/content/academy/dangerous-topics.json" needs an import attribute of "type: json"
    at eval (<anonymous>:1:1)

````


## Every failure, one per line

F1. test: tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > stores the hash of the bytes it saves when a picture changes during the import (at tests/unit/senior/64-lesson-pictures/picture-import.test.ts:228:32): AssertionError: expected 'cf155d40b55181a3752a232ca9ed2269c9ce4…' to be 'c3cec01bc8e7951509cca06460162a6c7d6f3…' // Object.is equality
F2. test: tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > returns one combined job summary without recounting earlier batches or duplicate failures (at tests/unit/senior/64-lesson-pictures/picture-import.test.ts:271:8): AssertionError: expected { imported: 2, …(2) } to deeply equal { imported: 2, …(2) }
F3. test: tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > deduplicates two administrators requesting an import at the same moment (at tests/unit/senior/64-lesson-pictures/picture-import.test.ts:336:55): AssertionError: expected [ 'fulfilled', 'rejected' ] to deeply equal [ 'fulfilled', 'fulfilled' ]
F4. test: tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts > picture queue edge cases > orders step picture slots by step number inside a lesson (at tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts:455:55): AssertionError: expected [ 'steps:0:2', 'steps:0:0' ] to deeply equal [ 'steps:0:0', 'steps:0:2' ]
F5. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies singular protective equipment words as danger (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:97:9): AssertionError: expected 'normal' to be 'danger' // Object.is equality
F6. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies the common Arabic plural for chemicals as danger (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:106:7): AssertionError: expected 'normal' to be 'danger' // Object.is equality
F7. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > matches a dangerous topic title written with an Arabic alef without hamza (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:120:7): AssertionError: expected 'normal' to be 'danger' // Object.is equality
F8. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > ignores zero-width marks inside a dangerous topic title (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:134:7): AssertionError: expected 'normal' to be 'danger' // Object.is equality

RESULT: FAILED

## Guard: changes that can make the checks prove less

Flagged for the review, not errors by themselves. For each one, the review must say why it is right or require it undone:

- Guard: a check settings file changed: projects/sanad/product/playwright.config.ts
- Guard: 3 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error, wf-ok: an error handler left empty on purpose) in projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts
