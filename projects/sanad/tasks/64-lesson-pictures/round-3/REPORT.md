# Report: 64-lesson-pictures, round 3 (by the reviewer of round 2)

The Opus fixer (or the reviewer) made this fix from the review below.

# Review: 64-lesson-pictures, round 2

## Result in one sentence
Lean re-review of Opus fix 1 (`befa988`): all eight required changes of round 1 are done, right and complete, nothing next to them broke, no test or safety rule was weakened, and the full checks (browser tests on phone, tablet and desktop included) passed on this exact tree, so the task is approved.

## Checks I ran
Read only `round-1/REVIEW.md`, `git diff 25722e2 HEAD` in the worktree and the fix commit's message, as the lean re-review rule says. Node 24, libraries copied from an earlier install (`package-lock.json` unchanged).

| Check | Command | Result |
|---|---|---|
| Full checks on this exact tree | GitHub run 50656408562 ("E2E (temporary)"), `gh run view 50656408562 --log`; `git diff befa988 2519d2e --stat` | run concluded `success`; typecheck, lint, test, build and e2e (all browser tests, phone, tablet, desktop) passed, `RESULT: PASSED`. Commit `2519d2e` differs from `befa988` only by `.github/workflows/e2e-temp.yml`, so this counts as the full checks on this commit. Fix commit also states typecheck, lint (19 warnings, none new), 2314/2314 unit tests and build passed locally. |
| Picture and message tests (spot run) | `npx vitest run tests/unit/academy/picture-import.test.ts tests/unit/academy/pictures.test.ts tests/unit/senior/64-lesson-pictures tests/unit/messages.test.ts tests/unit/academy/lesson-picture-viewer.test.ts` | 9 files, 67 of 67 passed (includes both `fix-a2` tests that failed in round 1) |
| The split changed no safety behaviour except the new warning rule | scratch script (not committed): old `pictureSafety` from `25722e2` against the new one, on every picture slot of every real lesson file (English and Arabic), with and without a dangerous module title | 540 comparisons, 0 differences other than `→ warning` (`normal→warning` 68, `danger→warning` 212); every other result identical, so the word lists and matchers moved unchanged |
| Arabic messages as shown | scratch script with next-intl `createTranslator('ar')` | `أُضيف 3 من أصل 12`; summaryAdded 0/1/2/3/11/100 → `لم تُضَف صور جديدة.` / `أُضيفت صورة واحدة.` / `أُضيفت صورتان.` / `أُضيفت 3 صور.` / `أُضيفت 11 صورة.` / `أُضيفت 100 صورة.`; one digit style (Latin) throughout the panel |

### Round 1 required changes, one by one
1. `jobs.ts`: both stop lines replaced by `if (result.imported < limit) break;`, exactly as asked; the `fix-a2` stale-count test passes. Done.
2. `PictureImportFailure` has `lesson?`; all four entry failures (and their log events) carry `lesson: item.lessonSlug`; `appendFailure` is typed and keys on lesson + file + reason; the panel shows `<lesson>/<file>` inside `<bdi dir="ltr">` (the sentence is translated with a word-joiner placeholder that is then swapped for the `bdi`, which isolates the path inside Arabic text); the CLI prints `Failed <lesson>/<file>: <reason>`. The `fix-a2` duplicate-failure test passes. Done.
3. The "already imported" check by SHA-256 now runs first in the loop, before owner-edited and stale; the later `actualSha256` check stays. New unit test (import, publish an `admin` version, import again → `alreadyImported: 2, ownerEdited: 0`, still 2 uploads) is real and in the real shape. Done.
4. `overlay` and both `lesson-picture-viewer-*` elements removed from `LessonPicture.tsx`; `PhotoViewer` untouched; caption and credit still reach the viewer through `lessonPictureViewerImage` and still show in full under the thumbnail. The browser test drops only the `lesson-picture-viewer-credit` assertion and keeps `toContainText(creditText)`. Nothing covers the picture now. Done.
5. `pictureSafety` returns `'warning'` when the block directly before or after the slot's block is a `warning` block. Tests now use real shapes (steps picture then warning; warning then image; warning two blocks away → normal), and the tester's test that used the same impossible slot was corrected the same way (made right, not weaker). Done.
6. Every new English and Arabic string in `messages/en|ar/lessonEditor.json` matches round 1's wording character for character (`summaryAdded`, `summaryKept`, `summaryStale` in both languages, English `startFailed`, `fileFailed` in both). Plurals are right in Arabic (=0, =1, =2, few, many, other) and English; the Arabic reads naturally. `summaryAdded` gets a number and always shows; kept and stale show only above 0. Browser test text updated to `Added 2 pictures.`. Done.
7. `formatCount` deleted; progress, summary and failure-reason numbers go raw to `t()`. Checked: Arabic now shows one digit style across the panel. Done (M18 row: see deviation b).
8. `pictures.ts` split by job and formatted one statement per line: safety rules in `picture-safety.ts` (re-exported from `pictures.ts`), guessed keys and the file-name lookup gone from `entryUploadId`. Behaviour unchanged (comparison above). Done.

### The fixer's two deviations
- (a) `loadPictureEntriesByLesson` and `applyLessonPictures` also moved, to `picture-merge.ts`. Accepted: formatted normally, `pictures.ts` alone would be 472 lines, over the 400-line habit; merging into lesson content is its own job (round 1 itself named it as one of the three mixed jobs); re-exporting from `pictures.ts` would make an import cycle. Only `loader.ts` and two tests use them, and all import the new file. Everything the picture agent's instructions (Part B) quote from `pictures.ts` (`briefHash`, the manifest format, `picturesRoot`, `pictureSafety`) is still exported there. The brief names `pictures.ts` as the home of `applyLessonPictures`; that line of the brief is now out of date, nothing else.
- (b) The fix could change product files only, so two record notes are in its commit message instead: the REPORT.md note of item 4 (PhotoViewer's title is one truncated line, so caption and credit show there on one line; PhotoViewer not changed) and the corrected M18 row of MISTAKES-CHECK.md (numbers in the import panel are now passed raw to next-intl like the rest of the page, so Arabic shows one digit style; the earlier answer that `ar-JO` formatting was right was wrong). **The orchestrator copies both into the round-1 records.** This does not block approval.

### Mistakes to avoid and content, in the changed lines
No empty catch, no new `eslint-disable`, `.skip`, `.only` or `@ts-ignore`, no retries or longer timeouts in the browser test; caught errors are logged with the lesson. No outside links in the changed lines. Wording checked above.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
- `pictureSafety` checks "next to a warning" before "danger", so a picture next to a warning that also shows a jack or a ladder is labelled `[warning]`, not `[danger]` (on the real lessons many former `danger` slots now read `warning`). Both still go to `safety.md` for a full-size look, so nothing is lost; if the picture agent's instructions treat `danger` more strictly than `warning`, let `danger` win.
- Merging with main: main has since merged task 22, which also edits `src/db/schema/learning.ts`, `tests/unit/db/migrations.test.ts` and `tests/unit/db/schema.test.ts`. The merge must keep both sides' changes in those files (and run the full checks once after it).
- Update the brief's line "`applyLessonPictures` in `pictures.ts`" to `picture-merge.ts` if the brief is reused.
- Round 1's suggestions (one-line queue JSON, field name in `check.ts`'s count line, caching picture hashes for the ready count, the very common Arabic danger words) still stand, for the final review.

Run usage: model=claude-opus-5-5 tokens_in=~150000 tokens_out=~9000 paid_by="Duet credit" minutes=8 started="2026-12-20 17:46 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/64-lesson-pictures] merge main (task 22) into the approved work

Conflict in src/db/schema/learning.ts imports: kept both (projects import from 22,
uploads import from 64). Table count in tests/unit/db/schema.test.ts set to 59
(main 58 + lesson_picture_files). Migrations list keeps 0022_skills.sql and
0065_lesson_pictures.sql in file-name order. Task 22's test 'requires two distinct
reviewers...' builds two fresh databases and timed out at 5 s under a full parallel
run (passes alone in ~4 s); gave that one test a 20 s timeout.

Tests: typecheck passed; lint 0 errors (18 warnings, none in merged files); unit
2480/2480; build passed; e2e run 50662316137 PASSED (full checks with every
browser test, RESULT: PASSED).

Run usage: model=claude-opus-5-5 started=2026-12-20T17:51:08Z tokens_in=~600000 tokens_out=~15000 paid_by="Duet credit" minutes=63

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

