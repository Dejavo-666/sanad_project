# Round 2 Report: 09-academy-basics

## Summary

Resolved the merge conflicts in `tests/unit/accounts/account-lifecycle.test.ts`, fixed the overlapping-save race condition in academy reading progress and quiz completion using atomic PostgreSQL `ON CONFLICT DO UPDATE` expressions, and added unit tests covering concurrent saves. Also addressed all review suggestions: verified quiz attempt seeds server-side, enforced matching category folders in the academy loader, tightened the HTML answer-leak check in the E2E test, and updated the two starter lessons (`appl-safe-isolation` and `agri-drip-irrigation-basics`) in both English and Arabic.

## Review Required Changes and Fixes

### 1. Overlapping progress saves overwrote each other (`src/modules/academy/service.ts`)
- **Problem:** `updateLessonProgress` read `lesson_progress`, merged `reached_blocks` and computed `status` in memory, and wrote them back. Concurrent block saves dropped earlier blocks, and an in-flight block save during a passing quiz could overwrite `status = 'completed'` back to `'in_progress'`. `submitLessonQuiz` also computed `status` from a prior read before upserting `lesson_progress`.
- **Fix:**
  - Removed the read-modify-write pattern in `updateLessonProgress` and moved the merge into a single atomic `INSERT ... ON CONFLICT (user_id, lesson_id) DO UPDATE ... RETURNING` statement:
    - `reached_blocks` merges `lesson_progress.reached_blocks || excluded.reached_blocks` via `jsonb_array_elements_text` and `jsonb_agg(DISTINCT t.elem::integer ORDER BY t.elem::integer)` with `COALESCE(..., '[]'::jsonb)`.
    - `status` uses `CASE WHEN lesson_progress.status = 'completed' OR excluded.status = 'completed' THEN 'completed' ELSE 'in_progress' END`, so a completed lesson can never revert to `in_progress`.
    - `completed_at` uses `COALESCE(lesson_progress.completed_at, excluded.completed_at)` to preserve the first completion timestamp.
  - Updated `submitLessonQuiz` to use the same atomic `CASE WHEN` / `COALESCE` `ON CONFLICT DO UPDATE` clause on `lesson_progress` without overwriting `reached_blocks`.
  - Updated `LessonReader.tsx` so receiving a server `reachedBlocks` response merges it via set union with existing client state, preventing out-of-order HTTP responses from making the UI tick list move backwards.
  - Added a unit test in `tests/unit/academy/service.test.ts` that runs four `updateLessonProgress` calls simultaneously (`blockIndex` 0–3), then runs two `updateLessonProgress` calls (`blockIndex` 4 and 5) concurrently with a passing `submitLessonQuiz`, and then runs a post-completion `updateLessonProgress` (`blockIndex` 6), verifying that all blocks `[0, 1, 2, 3, 4, 5, 6]`, `status: 'completed'`, and the original `completedAt` timestamp are preserved.

## Additional Steps Carried Out

1. **Resolved merge conflicts in `tests/unit/accounts/account-lifecycle.test.ts`**
   - Kept both the academy (`getAcademyProgress`, `bundle.data.academy`, `lessonProgress` / `quizAttempts` deletion seeding) and uploads (`getUploadRateLimitKey`, `LocalStorage` file cleanup, upload rate-limit key assertions, `bundle.data.uploads`) additions and removed all conflict markers.
   - Updated `src/modules/academy/user-data.ts` to forward the optional `db` parameter to `getAcademyProgress(userId, db)`, matching the `accounts` and `uploads` user-data handlers.
2. **Server-side quiz attempt seed verification (review suggestion)**
   - Inside `submitLessonQuiz`'s transaction, checked `input.seed` against `createQuizSeed(userId, lessonId, existingAttempts.length + 1)` and rejected mismatches with `AppError('bad_request', 400, { reason: 'invalid_quiz_seed' })`.
   - Added a unit test in `tests/unit/academy/service.test.ts` confirming a forged/mismatched seed is rejected.
3. **Category folder check in `src/modules/academy/loader.ts` (review suggestion)**
   - Checked that every lesson file's parent directory name (`path.basename(path.dirname(filePath))`) matches the category slug of that lesson in `courses.json`.
   - Updated the temporary fixture path in `tests/unit/academy/service.test.ts` (`plumbing/no-quiz-demo.en.json`) and added a unit test verifying misplaced lesson files are rejected.
4. **Starter lesson accuracy refinements (review suggestions)**
   - `content/academy/lessons/appliances/appl-safe-isolation.{en,ar}.json`: updated step 4 so it only states that pressing the power button while unplugged confirms mains power is disconnected, removing the phrase about discharging small control circuits.
   - `content/academy/lessons/agriculture/agri-drip-irrigation-basics.{en,ar}.json`: added the backflow preventer to the correct option of quiz question `q2` so it matches the lesson and explanation.
5. **E2E HTML answer-leak assertion (review suggestion)**
   - Added regex assertions in `tests/e2e/academy.spec.ts` checking that `htmlBeforeSubmit` contains neither `answer` (with a numeric value, escaped or unescaped) nor `explanation` keys.

## Checks

No shell commands were executed in this run because this run's environment rules disallow running shell commands other than `git --version` and `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product`. All edited files were manually verified by re-reading them in full/section for TypeScript strictness, Drizzle ORM SQL compatibility with PGlite/PostgreSQL, JSON validity, and absence of conflict markers.

## Checks not run

Please run these checks in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check` (runs `npm run typecheck && npm run lint && npm run test`, including the merged `tests/unit/accounts/account-lifecycle.test.ts` and the new concurrent progress/quiz, seed-validation, and category-folder tests in `tests/unit/academy/service.test.ts`)
- `npm run build`
- `npm run e2e` (including the updated `tests/e2e/academy.spec.ts`)

## Unfinished, Uncertain, or Different from the Brief

- None of the checks above could be executed directly due to the run's command restrictions; they are listed under **Checks not run** for supervisor execution.
- Note on `loader.ts` category-folder check: `loadAcademyContent(db, { coursesFile, lessonFiles })` now requires each path in `lessonFiles` to live inside a parent directory named after its lesson's category slug (matching `content/academy/lessons/<field>/<slug>.{en,ar}.json`). Future callers (such as tasks 21 and 59) should preserve this folder structure in fixtures.
