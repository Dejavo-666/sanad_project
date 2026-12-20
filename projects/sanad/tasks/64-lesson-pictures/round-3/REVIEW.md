# Review: 64-lesson-pictures, round 3

## Result in one sentence
Lean re-review of the merge `a7c39f2` (main with task 22 merged into task 64's approved tip `befa988`): no change from either side was lost, the one conflict was resolved by keeping both imports, the only other hand edits are the table count (58 → 59) and one task-22 test's timeout (assertions unchanged, a test-database cost, not an app problem), and the full checks with every browser test passed on this exact tree, so the task stays approved.

## Checks I ran
Read only `round-2/REVIEW.md`, the merge and its commit message, as the lean re-review rule says. I ran no checks myself: the commit message's summary covers this exact tree (see the first row).

| Check | Command | Result |
|---|---|---|
| Full checks on this exact tree | `gh run view 50662316137 --log`; `git diff a7c39f2 0cc27be --stat`; `git rev-parse a7c39f2^{tree} 89fe6b5^{tree}` | Run `success` on branch `cloud/sanad/64-lesson-pictures/r2mb/e2e` (branch since deleted), head `0cc27be` = `89fe6b5` + `.github/workflows/e2e-temp.yml` only. `89fe6b5` is a twin merge commit with the same parents and the **same tree** (`1f9fb55…`) as `a7c39f2`. The workflow runs `wf.sh ci-checks` with `WF_E2E=1`: habit checks, typecheck, lint, test, build and e2e (all browser tests) passed, `RESULT: PASSED`. Counts as the full checks on this commit. Commit message adds: unit 2480/2480, lint 0 errors (18 warnings, none in merged files). |
| Merge lost nothing | `git merge-tree --write-tree befa988 be0a872`, then `git diff <auto-merge tree> a7c39f2` | The merge equals Git's own automatic merge except for exactly three hand edits: the conflict in `learning.ts` imports, the table count in `schema.test.ts`, the timeout in `profile-achievements.edge.test.ts`. So every non-conflicting change of both sides is kept as Git merged it. |
| `src/db/schema/learning.ts` against both parents | `git diff be0a872 a7c39f2 -- …`, `git diff befa988 a7c39f2 -- …` | Against main: only `uploads` added to the `./shared` import and the whole `lessonPictureFiles` table (task 64) added. Against task 64: main's changes come in (`projects` import, `practicalReviews`, region tables moved out to `regions.ts`); `lessonPictureFiles` and the `uploads` import are kept. Conflict resolved as `import { projects } from './projects'; import { categories, uploads } from './shared';` — both sides kept. |
| `src/db/schema/index.ts` against both parents | same | Against main: only `lessonPictureFiles` added to the `./learning` exports. Against task 64: main's `practicalReviews`, `PracticalReviewDecision` and the move of `priceNotes`, `regionReports`, `supplierSearches`, `suppliers`, `PriceNoteStatus`, `SupplierStatus` to `./regions` come in; `lessonPictureFiles` stays. |
| `tests/unit/db/migrations.test.ts` against both parents | same | Against main: only `'0065_lesson_pictures.sql'` added at the end; against task 64: only `'0022_skills.sql'` added between `0021` and `0023`. File-name order kept, both migrations listed. |
| `tests/unit/db/schema.test.ts` | same, plus the count on the merge base | Base 57; each side added one table (58 each); merge 59 = 57 + `practical_reviews` (22) + `lesson_picture_files` (64). Right. |

### The one change beyond the merge: a 20 s timeout on one task-22 test
`tests/unit/senior/22-skills/profile-achievements.edge.test.ts`, "requires two distinct reviewers only when two reviewers other than the learner exist": the diff against main is the single line `});` → `}, 20_000); // builds two fresh databases …`. Every assertion is unchanged. The test calls `createTestDb()` twice inside its own body (lines 225 and 258); each call starts a new in-memory PGlite, runs every migration (one more now, `0065`) and seeds the database. That is the cost of the test's own set-up under a full parallel run, not a slow screen, a slow query or a race in the app, and the timeout does not retry, wait for or skip anything. Judged against MISTAKES-TO-AVOID item 26 ("Don't hide app bugs in tests … no reload, extra wait or retry"): it does not apply, since no app behaviour is being waited out. Accepted.

### Round 2's suggestion on the merge
Round 2 asked that the merge keep both sides' changes in `learning.ts`, `migrations.test.ts` and `schema.test.ts` and run the full checks once after it: done (above).

### Mistakes to avoid and content, in the changed lines
The changed lines hold no user-facing text, links, Arabic wording, safety rules, empty catches, `eslint-disable`, `.skip`, `.only` or `@ts-ignore`. Nothing to check for content quality.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
- For the final review: in the task-22 test, building the two extra databases in a `beforeAll` (counted against the hook timeout) would keep the test body's own time short without a per-test timeout; optional, the current one-line timeout is acceptable.
- Round 2's open note still stands for the orchestrator: copy the fixer's REPORT.md note (PhotoViewer title) and the corrected M18 row of MISTAKES-CHECK.md into the round-1 records, and update the brief's "`applyLessonPictures` in `pictures.ts`" line to `picture-merge.ts` if the brief is reused.
- Round 1's and round 2's other suggestions (let `danger` win over `warning`, one-line queue JSON, field name in `check.ts`'s count line, caching picture hashes, very common Arabic danger words) are for the final review.

Run usage: model=claude-opus-5-5 tokens_in=~120000 tokens_out=~6000 paid_by="Duet credit" minutes=4 started="2026-12-20 18:56 UTC"

VERDICT: APPROVED
