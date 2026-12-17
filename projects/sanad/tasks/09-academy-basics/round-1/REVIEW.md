# Review: 09-academy-basics, round 1

## Result in one sentence

The academy works and every "Done when" check passes, and the ten starter lessons are sound in both languages, but saving reading progress loses data when two saves overlap: blocks the learner reached disappear, and a passed lesson can go back to "in progress".

## Checks I ran

All checks ran in `.wt/sanad-09-academy-basics/projects/sanad/product` with Node 24.24.0 on Linux.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed, 0 vulnerabilities |
| Standard check | `npm run check` | Passed. Typecheck clean. Lint: 0 errors and 7 warnings, all in older accounts files this task did not touch. Vitest: 19 files, 91 tests passed |
| Build | `npm run build` | Passed. One Turbopack warning about `resolveProductPath` in `src/db/migrate.ts`, which an earlier task added |
| Browser tests, all viewports | `npx playwright test -c <temporary config>` (the same as `playwright.config.ts`, except it uses local Chromium 1243 through `executablePath` instead of `channel: 'msedge'`) | 52 passed, 2 skipped (the existing `test.skip` in `accounts.spec.ts:208`). The academy test passed on phone, tablet and desktop. **Chromium was used, not Edge.** My first run failed only because Playwright 1.66 looked for a headless-shell build that is not installed. That is an environment problem, not a product problem |
| Log book against the commit | compared the file list in `git show HEAD --stat` with `LOGBOOK.md` | All 50 changed files are in the log book. Nothing is missing |
| Starter lesson files | listed `content/academy/lessons/<field>/<slug>.{en,ar}.json` | 20 files in the right folders, 2 per field, all level 1, slugs as in `courses.json` |
| Numbers in lessons | a script that searched every lesson string for any digit (Latin or Arabic) | None found, so there are no unit values at all |
| English word counts | a script that counted words outside the quiz | 747 to 880 words per lesson, a little over "about 500-800". Acceptable |
| Lesson reading | read all 10 English lessons in full, and 4 Arabic ones (`elec-hazards-and-limits`, `elec-breaker-panel-basics`, `appl-safe-isolation`, `agri-drip-irrigation-basics`) | No wrong or dangerous statements. The electrical lessons stay at understanding, the outside of the panel and isolation. The Arabic is natural modern standard Arabic with the original terms in `terms`, not word for word |
| Overlapping saves (my own probe) | a temporary vitest file, deleted afterwards: four `updateLessonProgress` calls for blocks 0-3 at the same time, then one progress update at the same time as a passing `submitLessonQuiz` | **Failed.** The four calls returned `[0]`, `[1]`, `[2]`, `[3]` and only `[3]` was stored. The quiz returned `passed: true`, but the stored status ended as `in_progress` |

## Required changes

1. **`src/modules/academy/service.ts`, `updateLessonProgress` (about lines 994-1068): overlapping saves overwrite each other.**
   - **What is wrong:** the function reads the learner's progress row, merges the new block in memory, then writes back the whole `reached_blocks` array and a `status`. The status is worked out from that earlier read. Nothing stops another request from changing the row between the read and the write.
   - **What happens because of it:**
     - (a) In the browser, `LessonBody`'s IntersectionObserver reports every block on screen in one callback, and `LessonReader` sends a separate `PUT /api/lessons/[id]/progress` for each one. On tablet and desktop several blocks show at once, so these PUTs overlap all the time. Only the last write survives, so reached blocks are lost: in my probe 4 saves left 1 block. The reader then shows whatever the server sent back, so its tick list goes backwards too. `reportedRef` stops those blocks from being sent again in the same visit. This breaks the brief's "progress kept for each block reached".
     - (b) If a block save is in flight while the quiz is submitted, the save can write `status: 'in_progress'` over the `completed` row the quiz just wrote. The learner passed but sees the lesson as not finished after reload, and there is no tick on the map. This breaks the brief's "progress is there after reload and the tick shows on the map", and the probe reproduced it.
   - **How to fix:** make the merge happen in the database. Either:
     - make the `onConflictDoUpdate` `set` clause use SQL that:
       - joins `lesson_progress.reached_blocks` with `excluded.reached_blocks`, without duplicates;
       - never moves `status` back from `'completed'` (for example `CASE WHEN lesson_progress.status = 'completed' OR excluded.status = 'completed' THEN 'completed' ELSE 'in_progress' END`);
       - keeps the first `completed_at` (`COALESCE(lesson_progress.completed_at, excluded.completed_at)`);
     - or do the read and the write in one transaction with the row locked (`SELECT ... FOR UPDATE`, after making sure the row exists).

     Then add a unit test that runs several `updateLessonProgress` calls at once (and one at the same time as a passing `submitLessonQuiz`) and checks that every block and the `completed` status are kept.

## Suggestions

- `submitLessonQuiz` grades with whatever seed the client sends, and never checks it against the seed for the learner's current attempt. Results show the right answers anyway, so it cannot be used to cheat. Still, checking the seed against `createQuizSeed(userId, lessonId, attemptsCount + 1)`, or storing the seed when the quiz is sent out, would match "shuffled per attempt with a stored seed" more closely.
- `tests/e2e/academy.spec.ts:88-91` checks the page HTML only for explanation texts. Also checking that the page holds no `answer` key (for example the escaped `\"answer\"` in the RSC payload) would cover the brief's "check the HTML" for answers too. The service unit test already checks for the keys, so this is optional.
- `loader.ts` does not check that a lesson file sits in the folder of its lesson's category. For example, `lessons/plumbing/auto-x.en.json` would load without complaint. A one-line check would catch mistakes when the lesson tasks add hundreds of files.
- `appl-safe-isolation` (both languages), step 4 says pressing the power button while unplugged "helps discharge small control circuits safely". Saying only that it confirms there is no power would avoid suggesting the appliance is now safe inside.
- `agri-drip-irrigation-basics` quiz q2: the right option leaves out the backflow preventer that the lesson stresses. Adding it would make the right option match the lesson.
- For the orchestrator: the plan has the lesson tasks write `content/academy/syllabus/<field>.json`, but this loader reads only `courses.json`. Task 59 has to extend `discoverDefaultAcademyFiles`/`loadAcademyContent` for that, as the plan already expects. The loader also runs on every seed. With about 900 lessons later, skipping content that has not changed (by hash) may be worth adding.

VERDICT: CHANGES REQUIRED
