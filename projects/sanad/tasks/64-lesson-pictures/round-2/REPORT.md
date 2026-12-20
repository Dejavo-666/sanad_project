# Report: 64-lesson-pictures, round 2 (by the reviewer of round 1)

The Opus fixer (or the reviewer) made this fix from the review below.

# Review: 64-lesson-pictures, round 1

## Result in one sentence
The picture lane's app side is mostly sound (file format and checks, brief-hash matching, merge in the loader, import through the app's own upload service and job runner, contact sheets, a lean queue, tap to zoom with the app's own `PhotoViewer`), but two real bugs found by the senior tester still fail their tests, the zoom viewer hides the bottom of every picture behind a caption strip, the "warning" safety rule can never fire, and several import-panel messages say the wrong thing or mix digit styles, so it goes to the Opus fixer.

## Checks I ran
Worktree `.wt/sanad-64/projects/sanad/product` at work commit `25722e2928fc44cdafedeb1c28ff060739cfb87b`, base main `a6ed83a`. `package-lock.json` unchanged from main (same md5), so the libraries were copied from an earlier install. Node 24.24.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed, 0 errors, 19 warnings, none in a file this task touched (all pre-existing) |
| Unit tests (full set, once) | `npx vitest run` | **FAILED: 2311 passed, 2 failed** (same as GitHub run 50645211968), both in `tests/unit/senior/64-lesson-pictures/fix-a2.test.ts` (see required changes 1 and 2) |
| Failing tests alone | `npx vitest run tests/unit/senior/64-lesson-pictures/fix-a2.test.ts` | 2 failed, 1 passed |
| Trial of fixes 1 and 2 (scratch, reverted, not pushed) | the edits in required changes 1 and 2, then `npx vitest run tests/unit/senior/64-lesson-pictures tests/unit/academy/picture-import.test.ts` | 43 of 43 passed, so the instructions below are exact |
| Browser tests | not run here (no browser on this machine) | passed on GitHub run 50645211968, all devices, including `lesson-pictures-import.spec.ts` |
| Picture queue on the real lessons | `npx tsx scripts/academy/picture-queue.ts --limit 30` | runs in about 1 s; `made 0, slots 135`, 29 entries from 14 whole lessons (the next lesson would pass 30); order: field automotive, level 1, lessons in syllabus order, slots in lesson order (step 0 before step 2); every `context` at most 164 characters; output 19.5 KB. First three: `auto-workshop-safety image:8` (wheel chocks, danger), `auto-workshop-safety image:9` (axle stand, danger), `auto-main-car-parts steps:4:0` (bonnet latch, danger). Each entry has only field, lesson, level, slot, file, brief, briefHash, alt, safety, context (+ redo): compact and right for the agent. 22 of 29 are `danger`, almost all because the brief mentions "safety glasses" or "gloved" (protective equipment, as the brief's rule asks). |
| Queue with my REDO.json fixture | one `tries: 1` redo, one `tries: 2`, one stale redo (`brief` 0000…) | the `tries: 1` redo comes first with its reason; the stale redo is dropped; the `tries: 2` slot never appears; whole lessons after it (1+3+2+2 = 8 at `--limit 8`) |
| Queue after 3 fixture pictures | same, with `ACADEMY_PICTURES_DIR=/tmp/r64pics` | `made 3`; `auto-workshop-safety` (both slots made) left out; the queue starts at `auto-main-car-parts` |
| Content check with fixtures | `ACADEMY_PICTURES_DIR=/tmp/r64pics npx tsx scripts/academy/check.ts automotive` | `pictures: 3 of 61 slots, 0 stale`, PASS |
| Contact sheet | 3 WebP fixtures (1024 x 768, made with sharp) for real slots, then `ACADEMY_PICTURES_DIR=/tmp/r64pics npx tsx scripts/academy/picture-sheets.ts --out /tmp/r64sheets --all`, and I looked at `sheet-01.webp` | 1 sheet, 1568 x 1208. Three tiles side by side in the first row, each with a white caption strip under it: lesson slug in bold, then `slot · file` in small monospace, then the English brief wrapped to 3 lines ending in "…". Captions in the same order as `index.md` (auto-fluid-level-checks steps:3:2, auto-workshop-safety image:8, image:9), all readable. `index.md` lists every picture with its full brief; `safety.md` lists all three as `[danger]`. Sheets sort lessons alphabetically, not in academy order (harmless). |
| Mistakes check | read `MISTAKES-CHECK.md`, spot-checked M2, M7, M12, M15, M18, M24, M25 against the code | M2, M7, M25 hold (insert guarded by `onConflictDoNothing` on `file_sha256` plus `deleteUpload` of the losing upload; NFKC, marks, alef/taa/yaa folding; `saveGeneratedImage`, `deleteUpload`, `PhotoViewer` unchanged). M15, M18 and M24 do not fully hold: see required changes 4, 7 and 8. M12: extra files are justified (below), but `PicturesWantedClient.tsx` also got unrelated reformatting. |
| Guard (PRECHECK) | read | nothing flagged |
| Log book vs CHANGES | compared | every product file of this attempt is in the log book |

Extra files outside the brief's "Files" list, judged:
- `src/modules/academy/jobs.ts`: was an empty `export {};` placeholder on main that `src/server/jobs-runner.ts` already imports; it is the right home for the job. Justified.
- `src/db/schema/index.ts`: one export line for the new table. Justified.
- `src/modules/lesson-editor/components/PicturesImportPanel.tsx`: the import panel split out of `PicturesWantedClient.tsx` to keep that file small. Justified.
- `tests/unit/senior/64-lesson-pictures/*`: the senior tester's tests. Justified.
- `PicturesWantedClient.tsx` also had its upload `fetch` call and one `Notice` squeezed onto fewer lines, and an empty `catch` given a log line. Not asked for, harmless; leave it.

Promises of the brief, checked in the code:
1. Owner pictures never overwritten: the loader still skips a lesson whose latest version is not `source = file`; the import counts such lessons as `ownerEdited` and saves nothing; `applyLessonPictures` never replaces an existing `uploadId`. Holds.
2. Brief-hash match: the checker fails a stale entry with the brief's exact message; the import compares against the English brief in the database; the loader only fills a slot whose current English brief hashes to the entry's `brief`. Holds.
3. Files keep flowing: the merge happens inside the loader's file-version loop before the compare, no `admin` or `ai_pictures` version is made; the unit test "imports once, fills both languages, … keeps pictures after reload and text edits" covers it. Holds.

Concurrency (M2): one upload per file, proven by "makes one upload per file when two imports run at once"; across processes the primary key plus delete of the loser keeps it to one row. Holds.

Browser test: it starts its own `next start` server on port 3102 with its own data folder per test (the same pattern task 63's `lesson-editor.spec.ts` uses on 3101, safe because `workers: 1`), so the brief's shared-database plan and the `playwright.config.ts` variable are not what it relies on. Acceptable; the 240 s `setTimeout` lines are for the server start, not to get past the app.

## Reviewer fixes
None (changes are required, so I pushed no fix commit).

## Required changes

1. **`src/modules/academy/jobs.ts`, `runImportPicturesJob`, the two `break` lines at the end of the loop (lines 91-92).** Problem: after a batch that imports exactly `limit` pictures, `countReadyPictures(db) === 0` stops the job before it walks the entries left after the last ready picture, so stale and owner-edited pictures there are never counted and the admin is told nothing about them. Test: `tests/unit/senior/64-lesson-pictures/fix-a2.test.ts` › "counts stale entries after the last imported picture when the job runs in limit-sized batches" fails with `expected stale: 1, received stale: 0`. Fix: replace both lines with `if (result.imported < limit) break;` (a batch that imported fewer than its limit has visited every remaining entry; `handledKeys` already stops recounting). I tried exactly this: the test passes.

2. **`src/modules/academy/picture-import.ts`, type `PictureImportFailure` and every `result.failed.push({ file: item.entry.file, … })` (4 places); `src/modules/academy/jobs.ts`, `appendFailure`.** Problem: the job removes duplicate failures by `file + reason`, but file names repeat in every lesson (`steps-3-2.webp`), so two broken pictures in two lessons become one failure, the audit count is too low, and the admin cannot tell which lesson's file failed. Test: `fix-a2.test.ts` › "keeps one failure for each lesson when two broken files share a name and reason" fails with `expected [ 'steps-3-2.webp' ] to deeply equal [ 'steps-3-2.webp', 'steps-3-2.webp' ]`. Fix: make the type `{ lesson?: string; file: string; reason: string }`; add `lesson: item.lessonSlug` to each entry failure push; in `jobs.ts` import the type, type `appendFailure`'s parameter as `PictureImportFailure` and use the key `` `${failure.lesson ?? ''}\u0000${failure.file}\u0000${failure.reason}` ``. I tried exactly this: the test passes. Then show the lesson to people: in `PicturesImportPanel.tsx` (type `PictureImportResult.failed` gets `lesson?: string`) pass `file: failure.lesson ? `${failure.lesson}/${failure.file}` : failure.file` to `picturesImport.fileFailed`, and render that path inside a `<bdi dir="ltr">` (or the app's `Tech` component, as `PicturesWantedClient` does for counts) so it does not scramble inside the Arabic sentence; in `scripts/academy/import-pictures.ts` print `Failed <lesson>/<file>: <reason>`.

3. **`src/modules/academy/picture-import.ts`, `importLessonPicturesInternal`, order of the checks in the loop.** Problem: the brief (step 5) says first "skip it if its file SHA-256 is already in `lesson_picture_files`", then owner-edited, then stale. The code checks owner-edited and stale first, so a picture that was imported and whose lesson the owner later edited is reported on every later import as "kept your own pictures" instead of "already imported". Fix: at the top of the loop, after the `handledKeys` skip, add: if `item.sha256 && context.importedBySha.has(item.sha256)` → `alreadyImported += 1`, mark handled, continue. Keep the later `actualSha256` check (the file can change between reads). Add a unit test to `tests/unit/academy/picture-import.test.ts`: import a picture, then publish an `admin` version of that lesson, import again → `alreadyImported: 1, ownerEdited: 0`.

4. **`src/modules/academy/components/LessonPicture.tsx`, the `overlay` passed to `PhotoViewer` (lines 181-204); `tests/e2e/lesson-pictures-import.spec.ts`, the `lesson-picture-viewer-credit` assertion (around line 443).** Problem: `PhotoViewer` draws `overlay` inside the zoomed stage, on top of the picture (`absolute inset-0` over the image, scaled with it), so the caption strip (`absolute inset-x-0 bottom-0 bg-card/90`) permanently hides the bottom part of every lesson picture, at zoom 1 and when zoomed (it scales and moves with the picture). The brief asks that "the picture fills the screen at zoom 1 with nothing cut off", and the hidden part is exactly what a learner zooms in to see. Fix: remove the `overlay` prop and the two `lesson-picture-viewer-*` elements; the caption and credit already reach the viewer's title through `lessonPictureViewerImage` (and both still show in full under the thumbnail on the lesson page). In the browser test delete only the `lesson-picture-viewer-credit` assertion and keep `await expect(viewer).toContainText(creditText)`. Say in REPORT.md that `PhotoViewer`'s title is one truncated line, so caption and credit show there on one line, and that `PhotoViewer` was not changed. Run `tests/unit/academy/lesson-picture-viewer.test.ts` and the browser spec on all three devices.

5. **`src/modules/academy/pictures.ts`, `pictureSafety` (line 345), and its test in `tests/unit/academy/pictures.test.ts` › "marks a slot inside a warning block and dangerous topics".** Problem: a `warning` block has no picture (`warningBlockSchema` is `{ type, body }`), so no real slot can be "inside a warning block" and `'warning'` is never returned for a real lesson; the test only passes because it asks about `image:0` on a content whose block 0 is a warning, a slot that cannot exist. In the real lessons 32 of 67 picture blocks sit right next to a warning block, and those are the pictures the brief wanted looked at in full size. Fix (my reading of the brief's intent): return `'warning'` when the block directly before or directly after the slot's block (`blockIndex - 1` or `blockIndex + 1`) is a `warning` block. Replace the first assertion of that test with real shapes: a `steps` block with a step picture followed by a `warning` block → `'warning'` for `steps:0:0`; an `image` block after a `warning` block → `'warning'`; an `image` block with no warning next to it and a plain brief → `'normal'`. Keep the dangerous-topic assertions. The sheets (`safety.md`) and the queue pick this up by themselves.

6. **`messages/en/lessonEditor.json` and `messages/ar/lessonEditor.json`, `picturesImport` keys (content).** Problems: `summaryKept` says "Kept your own pictures in <n> lessons" but `ownerEdited` counts pictures, not lessons (two pictures in one edited lesson read as "2 lessons"); English `summaryStale` has no plural ("1 no longer matched their slot and were left out"); the Arabic "فتُركت خارجًا" is a word-for-word "left outside"; `startFailed` "The pictures could not be started." does not make sense; `summaryAdded` "Added 0." / "أُضيفت ١٢." names no noun. Replace with exactly these (keep `{count}` as a raw number, see change 7):
   - en `summaryAdded`: `{count, plural, =0 {No new pictures were added.} one {Added # picture.} other {Added # pictures.}}`
   - ar `summaryAdded`: `{count, plural, =0 {لم تُضَف صور جديدة.} =1 {أُضيفت صورة واحدة.} =2 {أُضيفت صورتان.} few {أُضيفت # صور.} many {أُضيفت # صورة.} other {أُضيفت # صورة.}}`
   - en `summaryKept`: `{count, plural, one {# picture was left out because its lesson was changed in the lesson editor; that lesson keeps its own pictures.} other {# pictures were left out because their lessons were changed in the lesson editor; those lessons keep their own pictures.}}`
   - ar `summaryKept`: `{count, plural, =1 {صورة واحدة لم تُضَف لأن درسها عُدّل في محرر الدروس، فبقيت صور الدرس كما هي.} =2 {صورتان لم تُضافا لأنهما لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.} few {# صور لم تُضَف لأنها لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.} many {# صورة لم تُضَف لأنها لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.} other {# صورة لم تُضَف لأنها لدروس عُدّلت في محرر الدروس، فبقيت صور تلك الدروس كما هي.}}`
   - en `summaryStale`: `{count, plural, one {# picture no longer matched its slot and was not added.} other {# pictures no longer matched their slots and were not added.}}`
   - ar `summaryStale`: `{count, plural, =1 {صورة واحدة لم تعد تطابق خانتها، فلم تُضَف.} =2 {صورتان لم تعودا تطابقان خانتيهما، فلم تُضافا.} few {# صور لم تعد تطابق خاناتها، فلم تُضَف.} many {# صورة لم تعد تطابق خاناتها، فلم تُضَف.} other {# صورة لم تعد تطابق خاناتها، فلم تُضَف.}}`
   - en `startFailed`: `The import could not be started. Please try again.` (Arabic stays.)
   - en `fileFailed`: `{file} could not be added.`; ar `fileFailed`: `تعذّرت إضافة {file}.` (the `{file}` value is now `<lesson>/<file>`, change 2).
   In `PicturesImportPanel.tsx` pass `count` for `summaryAdded` as a number (it is a plural now) and keep showing every part only when its count is above 0, except `summaryAdded`, which always shows. Update the browser test's `'Added 2.'` to `'Added 2 pictures.'`. Run `tests/unit/messages.test.ts`.

7. **`src/modules/lesson-editor/components/PicturesImportPanel.tsx`, `formatCount` and every use of it.** Problem: the panel formats some numbers with `Intl.NumberFormat('ar-JO')` (Arabic-Indic digits: "أُضيف ١ من أصل ٢") while the `ready`, `summaryKept` and `summaryStale` messages and the page's own counts (`picturesWanted.counts`, raw numbers through next-intl) show Latin digits, so one Arabic panel mixes "١٢" and "3". The brief says to format numbers "as the rest of the page does". Fix: delete `formatCount` and pass the raw numbers to `t()` everywhere in the panel (progress, summary, and the size/width/height values in `localizedFailureReason`), as `PicturesWantedClient` does. Correct the M18 row of MISTAKES-CHECK.md.

8. **`src/modules/academy/pictures.ts` (M24, small files split by job).** Problem: the file stays under 400 lines only by packing several statements and long object literals onto single lines (lines 16-41, 56, 62, 153-201, 228-229, 273-279), and it mixes three jobs: the manifest format and its checks, merging pictures into lesson content, and the safety word rules. Fix: move the safety part (`invisibleChars` through `pictureSafety`, with `DANGER_CONFIG`, the word lists and the Arabic matchers, and the `PictureSafety`/`PictureSafetyLesson` types) into a new file `src/modules/academy/picture-safety.ts` and re-export `pictureSafety` and its types from `pictures.ts` so every import keeps working (Part B quotes `pictures.ts`). Format both files normally (one statement per line, as `picture-import.ts` is). While there, drop the guesses in `entryUploadId` (`raw.file_sha256`, `raw.sha`, `raw.hash`, `raw.fileHash`, and the lookup by `entry.file`): only `sha256`/`fileSha256` exist. Behaviour must not change; all picture tests must still pass.

After all changes: rerun only the affected tests while fixing, then the FULL checks once (typecheck, lint with no new warnings, every unit test, every browser test on phone, tablet and desktop).

## Suggestions
- `picture-queue.ts` prints pretty JSON (2-space indent). Printing one entry per line (`JSON.stringify` without indent per entry) would trim the agent's reading a little more, if Part B's instructions do not depend on the layout.
- `check.ts` prints `pictures: <made> of <slots> slots, <stale> stale` without the field's name, so with all fields the lines cannot be told apart. The brief's format is followed exactly; if Part B does not parse it, `pictures (automotive): …` would read better.
- `countReadyPictures` reads and hashes every committed picture and loads every published lesson on each page load and on every 2-second poll while a job runs. Fine at 135 slots; with thousands of pictures, skip the ready count in the GET route while a job is running, or cache hashes by file size and modified time.
- The Arabic danger word list holds very common words (`مواد` materials, `سطح` surface, `مفتاح` key/switch, `حمل` carry) that will mark many Arabic briefs as `danger` if Arabic briefs are ever checked. Today briefs are English, so it costs nothing yet.
- `readEffectiveCourses` in `picture-queue.ts` repeats a simple form of the loader's private `applySyllabusFiles`; if the loader ever exports it, use that one.

## New mistakes to avoid
- A caption or label passed as a zoomable viewer's `overlay` is drawn on top of the picture and scales with it, so it hides part of the picture at every zoom. Put text beside the picture, never on it. [64]
- A rule tested with an input that cannot exist in real data (a picture slot on a `warning` block, which has no picture) passes while the rule never fires. Build test content in the real shape and check the rule fires on the real lessons. [64]
- Removing duplicates by a key that repeats across lessons or folders (a bare file name such as `steps-3-2.webp`) merges different items: include the lesson or full path in the key and in what people see. [64]
- One screen that formats some numbers with `Intl.NumberFormat('ar-JO')` and passes others raw to next-intl shows Arabic-Indic and Latin digits side by side; format all numbers on a page the same way. [64]

Run usage: model=claude-opus-5-5 started=2026-12-20T16:43:19Z tokens_in=~380000 tokens_out=~30000 paid_by="Duet credit" minutes=26

VERDICT: CHANGES REQUIRED

## Fix commit message

[sanad/64-lesson-pictures] Opus fix 1: carry out the round 1 review

Required changes of round-1/REVIEW.md, one by one:

1. jobs.ts runImportPicturesJob: the two stop lines are now
   `if (result.imported < limit) break;`, so a batch that imports exactly
   `limit` pictures goes on and the stale and owner-edited entries after
   the last ready picture are counted (fix-a2 test passes).
2. picture-import.ts: PictureImportFailure is { lesson?, file, reason };
   all 4 entry failures carry `lesson: item.lessonSlug` (also in the log
   events). jobs.ts appendFailure takes PictureImportFailure and removes
   duplicates by lesson + file + reason. The import panel shows
   `<lesson>/<file>` inside <bdi dir="ltr"> (the sentence is translated
   with a placeholder and the path is put in its own bdi, so it does not
   scramble in Arabic); import-pictures.ts prints
   `Failed <lesson>/<file>: <reason>`. Manifest failures already hold
   `<field>/<lesson>/pictures.json` and have no lesson field.
3. picture-import.ts: the "already imported" check (file SHA-256 already
   in lesson_picture_files) now runs first in the loop, before the
   owner-edited and stale checks; the later actualSha256 check stays. New
   unit test: import, publish an `admin` version of the lesson, import
   again -> alreadyImported 2, ownerEdited 0 (fails without the fix).
4. LessonPicture.tsx: the `overlay` and the two lesson-picture-viewer-*
   elements are removed, so nothing covers the picture in the zoom
   viewer. Caption and credit reach the viewer through
   lessonPictureViewerImage, shown in PhotoViewer's title, which is one
   truncated line (caption and credit on one line); PhotoViewer is not
   changed. Both still show in full under the thumbnail. The browser
   test keeps `expect(viewer).toContainText(creditText)` and drops only
   the lesson-picture-viewer-credit assertion. (Note for REPORT.md: the
   fix may change product files only, so this note is here.)
5. pictureSafety returns 'warning' when the block directly before or
   after the slot's block is a warning block (a warning block has no
   picture). The test in tests/unit/academy/pictures.test.ts now uses
   real shapes: steps picture followed by a warning -> warning; image
   after a warning -> warning; image with the warning two blocks away
   -> normal. The tester's test in pictures-safety.test.ts used the same
   impossible slot (image:0 on a warning block), so it now uses an image
   after a warning too. On the real lessons the queue now marks 70 of
   135 slots `warning` (was 0), 53 danger, 12 normal.
6. messages en/ar lessonEditor.json picturesImport: summaryAdded,
   summaryKept, summaryStale (both languages), startFailed (English) and
   fileFailed (both) replaced with exactly the review's wording.
   summaryAdded gets the count as a number; kept and stale show only
   when above 0. Browser test: 'Added 2.' -> 'Added 2 pictures.'.
7. PicturesImportPanel.tsx: formatCount deleted; raw numbers go to t()
   for progress, summary and the size/width/height in the failure
   reasons, as PicturesWantedClient does. (MISTAKES-CHECK.md M18 row,
   for the records: numbers in the import panel are now passed raw to
   next-intl like the rest of the page, so Arabic shows one digit style;
   the earlier answer that ar-JO formatting was right was wrong.)
8. pictures.ts split by job and formatted one statement per line:
   - picture-safety.ts (new): invisibleChars through pictureSafety,
     DANGER_CONFIG, the word lists (same 156 English and 151 Arabic
     words, checked), Arabic matchers, PictureSafety/PictureSafetyLesson.
     It finds a slot's brief itself, so it does not import pictures.ts.
     pictures.ts re-exports pictureSafety and both types.
   - picture-merge.ts (new): loadPictureEntriesByLesson and
     applyLessonPictures. Formatted normally, pictures.ts alone came to
     472 lines, over the 400-line habit limit, so the merging job moved
     too. It imports briefHash and readPictureManifests from pictures.ts;
     re-exporting it from pictures.ts would make an import cycle, so
     loader.ts and the two tests that use applyLessonPictures import it
     from picture-merge.ts. Everything Part B quotes (briefHash, the
     manifest format, picturesRoot, pictureSafety) stays importable from
     pictures.ts.
   - checkPictureManifests split into small helpers, same messages in
     the same order.
   - entryUploadId uses only sha256/fileSha256; the guessed keys and the
     lookup by file name are gone (nothing used them).
   Sizes: pictures.ts 388, picture-safety.ts 250, picture-merge.ts 92.

Checks (local, Node 24): typecheck passed; lint 0 errors, 19 warnings,
same as before the fix, none in this task's files; unit tests 2314
passed (npx vitest run); build passed. Browser tests on phone, tablet and
desktop: GitHub "E2E (temporary)" run 50656408562 on the same tree:
habit checks, typecheck, lint, unit tests, build and e2e all passed.

Run usage: model=claude-opus-5-5 started=2026-12-20T17:01:08Z tokens_in=~900000 tokens_out=~45000 paid_by="Duet credit" minutes=45

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

