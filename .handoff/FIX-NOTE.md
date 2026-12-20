Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
Lessons hold picture slots (task 62): a brief and alt text, never the picture itself. The owner decided (20 December 2026) that the pictures are made by Gemini in Google Antigravity on the owner's Google AI plan, with no charge per picture, instead of the paid image API this task first planned (that design is kept in `PAID-FALLBACK.md`, not built).
The Antigravity agent works in a fork with no access to Sanad's secrets, database or storage, and the app has no hosted storage yet (a local folder, PLAN.md "Files"). So the pictures travel the way lessons do: **as files in the repository**. The agent commits each picture as a small WebP file with a manifest that names its slot; GitHub checks it; an Opus review approves it; then, wherever the app runs, an administrator presses one button (or runs one script) that imports the pictures through the app's own upload service and shows them in the lessons. This task builds the app side: the file format and its checks, the import, the loader change that shows imported pictures, and a contact-sheet tool for the review. The agent's picture lane and the review steps are **Part B** in `LANE-SETUP.md`, done by an Opus helper after this task merges: **not yours; change nothing outside "Files"**.
Three promises the design keeps:
1. A picture the owner uploaded, replaced or removed in task 63's editor is never overwritten: the loader already keeps any lesson version whose source is not `file`, and the import never touches such a lesson.
2. A picture only shows in the slot it was made for: each manifest entry carries a hash of the slot's English brief. If a later lesson edit changes that brief, the picture stops matching, the checks fail, and the stale picture must be deleted in the same change.
3. Lesson files keep flowing: imported pictures are merged into each file version when the loader writes it, so a later fix to a lesson file still reaches the app with its pictures (no frozen `admin` or `ai_pictures` version is created).
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/.gitignore
- projects/sanad/product/content/academy/pictures/README.md
- projects/sanad/product/content/academy/pictures/REDO.json
- projects/sanad/product/db/migrations/0065_lesson_pictures.sql
- projects/sanad/product/messages/ar/lessonEditor.json
- projects/sanad/product/messages/en/lessonEditor.json
- projects/sanad/product/playwright.config.ts
- projects/sanad/product/scripts/academy/check.ts
- projects/sanad/product/scripts/academy/import-pictures.ts
- projects/sanad/product/scripts/academy/picture-queue.ts
- projects/sanad/product/scripts/academy/picture-sheets.ts
- projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx
- projects/sanad/product/src/app/api/admin/lesson-pictures/import/route.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/learning.ts
- projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
- projects/sanad/product/src/modules/academy/jobs.ts
- projects/sanad/product/src/modules/academy/lesson-picture-viewer.ts
- projects/sanad/product/src/modules/academy/loader.ts
- projects/sanad/product/src/modules/academy/picture-import.ts
- projects/sanad/product/src/modules/academy/pictures.ts
- projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
- projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx
- projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts
- projects/sanad/product/tests/unit/academy/lesson-picture-viewer.test.ts
- projects/sanad/product/tests/unit/academy/picture-import.test.ts
- projects/sanad/product/tests/unit/academy/pictures.test.ts
- projects/sanad/product/tests/unit/db/migrations.test.ts
- projects/sanad/product/tests/unit/db/schema.test.ts
- projects/sanad/product/tests/unit/senior/64-lesson-pictures/picture-import.test.ts
- projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts
- projects/sanad/product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts
- projects/sanad/product/tests/unit/senior/64-lesson-pictures/viewer-and-scripts.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > stores the hash of the bytes it saves when a picture changes during the import (at tests/unit/senior/64-lesson-pictures/picture-import.test.ts:228:32): AssertionError: expected 'cf155d40b55181a3752a232ca9ed2269c9ce4…' to be 'c3cec01bc8e7951509cca06460162a6c7d6f3…' // Object.is equality
F2. test: tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > returns one combined job summary without recounting earlier batches or duplicate failures (at tests/unit/senior/64-lesson-pictures/picture-import.test.ts:271:8): AssertionError: expected { imported: 2, …(2) } to deeply equal { imported: 2, …(2) }
F3. test: tests/unit/senior/64-lesson-pictures/picture-import.test.ts > senior picture import edges > deduplicates two administrators requesting an import at the same moment (at tests/unit/senior/64-lesson-pictures/picture-import.test.ts:336:55): AssertionError: expected [ 'fulfilled', 'rejected' ] to deeply equal [ 'fulfilled', 'fulfilled' ]
F4. test: tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts > picture queue edge cases > orders step picture slots by step number inside a lesson (at tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts:455:55): AssertionError: expected [ 'steps:0:2', 'steps:0:0' ] to deeply equal [ 'steps:0:0', 'steps:0:2' ]
F5. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies singular protective equipment words as danger (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:97:9): AssertionError: expected 'normal' to be 'danger' // Object.is equality
F6. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > classifies the common Arabic plural for chemicals as danger (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:106:7): AssertionError: expected 'normal' to be 'danger' // Object.is equality
F7. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > matches a dangerous topic title written with an Arabic alef without hamza (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:120:7): AssertionError: expected 'normal' to be 'danger' // Object.is equality
F8. test: tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts > pictureSafety word and topic matching > ignores zero-width marks inside a dangerous topic title (at tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts:134:7): AssertionError: expected 'normal' to be 'danger' // Object.is equality

From the senior tester (T = tester finding; its tests are in its folder):
T1. | medium | `importLessonPictures` computes `file_sha256` before the file is re-read and rechecked, then saves the new bytes under the old hash. The lesson picture is not applied by the loader (`countReadyPictures` stays 1 and a later import duplicates uploads). | Valid manifest for `auto-fluid-level-checks` slots `steps:3:2` and `steps:3:3`; during `onProgress` after picture 1, overwrite `steps-3-3.webp` with a different valid 1024x768 WebP (SHA-256 `c3cec01b…`). | Stored `file_sha256` equals the SHA-256 of the bytes actually saved (`c3cec01b…`), `lesson_picture_files` row and upload agree with the file, the English/Arabic lesson gets the `uploadId`, and `countReadyPictures` is 0 (brief step 3: `file_sha256` is the SHA-256 of the committed file's bytes; step 5: a file can change between check and import). | `tests/unit/senior/64-lesson-pictures/picture-import.test.ts`: "stores the hash of the bytes it saves when a picture changes during the import" |
T2. | medium | `runImportPicturesJob` adds each batch's result separately, so files imported by an earlier batch are counted as `alreadyImported` in later batches, skipped entries are recounted, and the same failed file is appended once per batch. Audit counts and the panel failure list are wrong. | Invalid 512x384 WebP for `auto-workshop-safety` slot `image:8`, two valid pictures for `auto-main-car-parts`, job payload `{ limit: 1 }`. | One combined summary `{ imported: 2, alreadyImported: 0, failed: ["image-8.webp"] }`; each failure appears once and work done earlier in the same job is not "already imported" (brief step 5 result counts; step 6 error list and audit counts). Actual: `imported: 2, alreadyImported: 3, failed: ["image-8.webp", "image-8.webp", "image-8.webp"]`. | `tests/unit/senior/64-lesson-pictures/picture-import.test.ts`: "returns one combined job summary without recounting earlier batches or duplicate failures" |
T3. | medium | Two administrators requesting an import at the same moment produce one fulfilled and one rejected promise (conflict from global `jobs_dedupe_key_active_uidx` because `enqueueJob`'s dedupe lookup filters by `userId`, while the task's dedupe key is global). The second admin sees a start error even though a job was created. | `Promise.allSettled([enqueuePictureImportJob(db, adminId), enqueuePictureImportJob(db, secondAdminId)])` with no active job. | Both calls resolve to the same job id and only one `jobs` row exists (brief step 5: `dedupeKey: 'academy.import-pictures'` so only one runs at a time; edge list: two requests at once). Actual statuses: `["fulfilled", "rejected"]`. | `tests/unit/senior/64-lesson-pictures/picture-import.test.ts`: "deduplicates two administrators requesting an import at the same moment" |
T4. | medium | `pictureSafety` returns `normal` for singular protective-equipment words. The English list has only plurals for `boots`, `earplugs`, `earmuffs` and has no `vest`, so natural briefs can miss the safety review list. | Briefs: `"A close view of a steel-toe boot beside a parked car."`, `"A foam earplug resting on a clean cloth beside the toolbox."`, `"A yellow foam earmuff lying on the bench."`, `"A high-visibility vest hanging on a hook by the workshop door."` | `danger` for each because they mention protective equipment (brief step 7 fixed list of protective equipment; edge list/M25: plural and natural wordings must both be accepted; both directions tested). | `tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts`: "classifies singular protective equipment words as danger" |
T5. | medium | `pictureSafety` misses the common Arabic plural `كيماويات` (chemicals); the Arabic list only has كيمياء/كيميائي forms. | Brief: `"لقطة قريبة لبراميل كيماويات مخزنة في مستودع جيد التهوية."`, field `gardening`. | `danger` for a brief mentioning chemicals (brief step 7 fixed list of chemicals; M7/R25 Arabic natural plural forms). Actual: `normal`. | `tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts`: "classifies the common Arabic plural for chemicals as danger" |
T6. | medium | Dangerous-topic module-title matching does not normalize Arabic alef forms; the title is compared through `containsPhrase`, which keeps `أ` distinct from `ا`. | `moduleTitle: { en: "Workshop cleanup", ar: "العمل على الاسطح" }` (without hamza), field `gardening`, safe brief. | `danger` because the topic is `العمل على الأسطح` in `content/academy/dangerous-topics.json` (brief step 7 dangerous topic; M7/M8 alef forms). Actual: `normal`. | `tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts`: "matches a dangerous topic title written with an Arabic alef without hamza" |
T7. | low | Dangerous-topic module-title matching does not strip zero-width characters; a ZWNJ splits the word and the topic is missed. | `moduleTitle: { en: "Heater care", ar: "أجه\u200cزة الاحتراق" }` (U+200C between ج and ز), field `gardening`, safe brief. | `danger` because the topic is `أجهزة الاحتراق` (brief step 7; M8 strip zero-width/bidi marks before matching). Actual: `normal`. | `tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts`: "ignores zero-width marks inside a dangerous topic title" |
T8. | low | `buildPictureQueue` lists step pictures in the order of the `pictures` array in the file instead of by step number, so a later step can come before an earlier step in the agent's queue. | Steps block with items `["First step.", "Second step.", "Third step."]` and `pictures: [{ step: 2, … }, { step: 0, … }]`. | Queue slots in lesson order: `["steps:0:0", "steps:0:2"]` (brief step 9: slots in lesson order; step ids are ordered by step index). Actual: `["steps:0:2", "steps:0:0"]`. | `tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts`: "orders step picture slots by step number inside a lesson" |
T9. | low | The import panel displays server error reasons as raw English in both locales; Arabic learners/admins see e.g. `must be exactly 1024 x 768 pixels (found 512 x 384)` inside the Arabic panel. | Arabic page, import a 512x384 WebP so `failed[0].reason` is the English `checkPictureFile` message. | Localized plain words in Arabic through the message files, per brief step 6 "Errors in plain words" / "Arabic in natural words" and M4 (every visible string through messages in both languages). Not covered by a failing unit test; source: `src/modules/lesson-editor/components/PicturesImportPanel.tsx:241-250`, `src/modules/academy/pictures.ts:128-142`. | no automated test (requires browser/state interaction); source inspection |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests.
   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says "Still running"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
6. Your MISTAKES-CHECK.md from the earlier attempt is in .handoff/. Check every fix against the whole mistakes list, update the rows your fixes touch (new proof, new file names), and keep one row for every item: the gate checks it again before the tester.
