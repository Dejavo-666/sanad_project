# Senior tester findings, sanad/62-lesson-media, round 1

## Summary
The core picture schema, media-access query and display components are mostly solid: 50 new tests were written, 44 passed and 6 failed across 5 distinct problems. The remaining gaps are hidden image blocks still leaking into LessonReader's table of contents and progress total, word count including picture metadata, the Arabic definite form "النص" not triggering the brief warning, and a video block's uploadId being accepted in lesson files.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | high | A learner still sees the heading of an image block without an uploadId in the lesson table of contents (and its anchor points at a section that LessonBody hides). Fails in run 1. | `LessonReader` with learner (`isAdmin` false) and blocks: text "Visible opening", image without `uploadId` heading "Secret picture place", text "Visible closing". | From the brief: "Image block without uploadId for learners: the whole block is hidden." The heading must not appear anywhere on the learner page. | `tests/unit/senior/62-lesson-media/rendering.edge.test.ts`: "hides an empty image block heading from the learner's table of contents" |
| 2 | medium | The learner reading-progress total counts hidden image blocks, so it reports 3 sections instead of 2 and a hidden block can never be reached by scrolling. Fails in run 1. | Same learner `LessonReader` content with one hidden image block between two text blocks. | From the brief, the whole hidden image block is not a learner section; the summary must read "0 of 2 sections reached". | `tests/unit/senior/62-lesson-media/rendering.edge.test.ts`: "does not count a hidden image block in the learner's reading progress total" |
| 3 | medium | Lesson word count includes non-reader picture metadata: appending 15 words to a picture `brief` raises the count from 1246 to 1261, and setting `credit: 'photo'` raises it from 1246 to 1247. Fails in run 1. | Fixture English lesson with `order.pictures[0].picture.brief` extended by 15 words; separately, `credit = 'photo'` on that picture. | From the brief's "Keep the existing behaviour" and the existing reader-visible word count rule: picture briefs (for the picture maker/admin) and the credit enum are not learner-visible lesson text and must not change the count. | `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: "does not count a picture brief as learner-visible lesson words"; "does not count a picture credit as a lesson word" |
| 4 | medium | The Arabic brief warning misses the word "نص" when written with the definite article ("النص"): no warning is emitted. Fails in run 1. | Arabic picture brief: `لقطة قريبة للوحة معدنية يظهر عليها النص المحفور بوضوح مع إضاءة جانبية هادئة.` | From the brief, the check looks for the Arabic word "نص" and warns; "النص" is the same word with the definite article and should warn. | `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: "warns when an Arabic brief asks for the text with the definite article" |
| 5 | medium | A lesson file containing a video block with an `uploadId` passes content checks without the `allowUploads` option and without an uploadId error. Fails in run 1. | Both fixture language files get `{ "type": "video", "uploadId": "lesson-video-upload", "caption": "Watch the valve check." }`. | From the brief: "lesson files never contain `uploadId` or `credit` ... a lesson file with either is an error." The check must report an uploadId error. | `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: "rejects a video block uploadId in a lesson file" |

## Brief items not covered by the code
- "lesson files never contain `uploadId` or `credit` ... a lesson file with either is an error" : video block `uploadId` is not rejected in lesson files.
- "Image block without uploadId for learners: the whole block is hidden." : the block is hidden in LessonBody, but its heading remains in LessonReader's table of contents and its index remains in the reading-progress total.
- "look for the words ... 'نص' ... in Arabic: warning only" : the definite form "النص" (and other prefixed forms of this two-letter word) does not trigger the warning.
- "Keep the existing behaviour" : `countLessonWords` now includes picture `brief` and `credit` metadata in the 800-1400 word count.

## Report claims that do not hold
- "warns when a brief asks for text/numbers/brands/logos in English or Arabic" : the Arabic word "نص" is missed when written as "النص".
- "rejects `uploadId`/`credit` in lesson files" : a video block's `uploadId` is accepted in lesson files.
- "image blocks without uploads are hidden for learners" : LessonReader still shows the heading in the table of contents and counts the block in progress.

## Questions for the supervisor
- Should picture `alt` text and image `caption` count toward the English 800-1400 word count? The tests only require `brief` and `credit` to be excluded.
- Should the lesson media access rule receive the `db` passed in upload service options instead of always calling global `getDb()`? With an injected/alternate database, a published lesson row in that database is not seen by the rule.
- Should a video block whose upload is missing, is not a video, or is not readable render the "video unavailable" card on the first server render, or is the current client-side `onError` fallback acceptable?
- Should deleting an upload that is used by a published lesson be blocked with `upload_in_use`? Currently the owner can still delete it because `findUploadReferences` does not check `lesson_contents` (the brief only says the new rule grants read, never delete).

## Tests written
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts`: 27 tests, covering uploadId/credit rules with and without `allowUploads`, image-block and step-picture cases, 2-6 picture count boundaries, step bounds/fractions/duplicates, bilingual picture places, brief/alt/caption length limits, English and Arabic forbidden-word warnings, 3+ item block warnings, claim scanning on brief/alt/caption, video block uploadId, and word count excluding picture metadata.
- `tests/unit/senior/62-lesson-media/media-access.edge.test.ts`: 8 tests, covering `collectLessonUploadIds`, `isLessonMediaUpload` for published/draft/rejected and non-media shapes, read access for another signed-in user, owner-only services, empty user id, and status changes.
- `tests/unit/senior/62-lesson-media/rendering.edge.test.ts`: 12 tests, covering step picture placement in the list item, learner/admin rendering, credit labels, video playback and fallback, HTML escaping, LessonReader hidden-block TOC/progress/admin forwarding, and English/Arabic message labels.
- `tests/unit/senior/62-lesson-media/starter-lessons.test.ts`: 3 tests, covering 2-4 picture slots in all 20 starter files, identical English/Arabic picture places, and no uploadId/credit in starter files.

## Check results
wf-check run 1, product snapshot 2026-12-15 14:34:40 UTC:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
- `npm run build`: passed
RESULT: FAILED

Test run summary: 7 failed files | 42 passed files (49); 29 failed tests | 480 passed tests (509).

My failing tests (all shown failing in run 1):
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "warns when an Arabic brief asks for the text with the definite article": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "rejects a video block uploadId in a lesson file": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "does not count a picture brief as learner-visible lesson words": `AssertionError: expected 1261 to be 1246 // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.edge.test.ts` > "does not count a picture credit as a lesson word": `AssertionError: expected 1247 to be 1246 // Object.is equality`
- `tests/unit/senior/62-lesson-media/rendering.edge.test.ts` > "hides an empty image block heading from the learner's table of contents": `AssertionError: expected '<div class="flex flex-col gap-6"><div…' not to contain 'Secret picture place'`
- `tests/unit/senior/62-lesson-media/rendering.edge.test.ts` > "does not count a hidden image block in the learner's reading progress total": `AssertionError: expected '<div class="flex flex-col gap-6"><div…' to contain '0 of 2 sections reached'`

Failures outside my tests: 23 tests in 5 failed files under `tests/unit/senior/10-identification/` (the unrelated pre-existing task-10 failures, e.g. `prompts.round2.test.ts` Arabic injection and `service.round2.test.ts` unit cases m³/h and Nm).
