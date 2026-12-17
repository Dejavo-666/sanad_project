# Task 09: Learning Academy (First Version) — Report

## Summary
Built the first complete version of Sanad's bilingual (English and Arabic) Learning Academy: database migration and schema additions, Zod content schemas and idempotent loader wired into `seed.ts`, server-side progress and quiz grading services with shuffled options and secret stripping, a 120-lesson starting syllabus across five fields and four levels, 20 starter lesson files (10 topics in both English and natural Arabic), full App Router screens and UI components, account export/deletion integration, and unit and end-to-end tests.

## Steps Carried Out

1. **Database migration, schema, seed hook, and navigation**
   - Added `db/migrations/0009_academy.sql` to add `lessons.requires` (`jsonb not null default '[]'`), `lessons.minutes` (`integer`), and `lesson_progress.reached_blocks` (`jsonb not null default '[]'`).
   - Updated `src/db/schema/learning.ts` (where task 02 defined the academy tables) to add the matching Drizzle columns on `lessons` and `lessonProgress`.
   - Wired `await loadAcademyContent(db)` into `src/db/seed.ts` after the seed transaction so academy courses and lessons load idempotently on database initialisation.
   - Enabled only the `academy` item in `src/config/nav.ts`.

2. **Academy types, quiz engine, content loader, service, and user-data export**
   - Created `src/modules/academy/types.ts` with strict Zod schemas for `LessonContent`, `Block` (keeping `DiagramSpec` as `unknown` with a comment for task 16), `courses.json`, progress updates, and quiz submissions.
   - Created `src/modules/academy/quiz.ts` implementing deterministic per-attempt seeded option shuffling, secret stripping (`stripLessonQuizSecrets`, `preparePublicQuiz`) so `answer` and `explanation` never reach the browser before submission, and server-side grading with a 70% pass mark.
   - Created `src/modules/academy/loader.ts` exporting `validateCoursesOutline`, `discoverDefaultAcademyFiles`, `parseLessonFileName`, and `loadAcademyContent(db, { coursesFile, lessonFiles })`. It rejects duplicate slugs, unknown `requires` slugs, `requires` pointing to a higher level, and dependency cycles, and upserts courses, lessons, and versioned `lesson_contents` (`trust: 'general_ai'`, `status: 'published'`) without modifying existing `lesson_progress` or `quiz_attempts`.
   - Created `src/modules/academy/service.ts` providing `listAcademyCategories`, `getFieldMap`, `listCourses`, `getCourseBySlug`, `getLesson` (with fallback to the other language and a notice flag), `listRecommendedLessons` (user interests first, then remaining fields in category order), `updateLessonProgress`, `getLessonQuizPrompt`, `submitLessonQuiz`, and `getAcademyProgress`.
   - Replaced the stub in `src/modules/academy/user-data.ts` to register `getAcademyProgress` under the `'academy'` export key.

3. **Syllabus outline (`courses.json`) and 20 starter lesson files**
   - Authored `content/academy/courses.json` covering all five launch fields (`automotive`, `plumbing`, `appliances`, `electrical`, `agriculture`), four levels per field (1 Beginner, 2 Intermediate, 3 Advanced, 4 Professional development), 2 modules per level, and 3 lessons per module (40 modules and 120 lessons total) in both English and Arabic, with valid acyclic `requires` links.
   - Authored all 10 Level 1 starter lessons in both English and natural modern standard Arabic (`content/academy/lessons/<field>/<slug>.{en,ar}.json`, 20 files total), with identical structure and quiz answer indices across language pairs, original English technical terms in `terms` blocks, zero numeric technical unit claims (`Nm`, `bar`, `psi`, `V`, `A`, etc.), and understanding/isolation-only safety boundaries for electrical and high-risk appliance lessons.

4. **API routes and bilingual messages**
   - Created `src/app/api/lessons/[id]/progress/route.ts` (`PUT`) and `src/app/api/lessons/[id]/quiz/route.ts` (`GET` returning stripped questions and attempt metadata; `POST` grading submitted answers and returning score, explanations, best score, and a freshly shuffled `nextAttempt`). Both routes use `apiRoute` with `'user'` authentication and Zod validation.
   - Created `messages/en/academy.json` and `messages/ar/academy.json` with matching keys and placeholders, using `"Finished"` wording throughout (never `"qualified"` or `"certified"`).

5. **UI components and App Router pages**
   - Created `ProgressBar.tsx`, `CourseCard.tsx`, `FieldMap.tsx`, `GoodToKnow.tsx`, `LessonBody.tsx` (supporting an optional `renderDiagram` prop and skipping diagram blocks when omitted), `Quiz.tsx`, and `LessonReader.tsx` in `src/modules/academy/components/`.
   - Created `src/app/[locale]/(app)/academy/page.tsx`, `[category]/page.tsx`, `course/[slug]/page.tsx`, and `lesson/[slug]/page.tsx`, all using `export const dynamic = 'force-dynamic'`, `requirePageUser`, logical CSS classes, RTL arrow flipping, `Tech`/`Term`/`RichText`/`TrustBadge`, and 44px+ touch controls.

6. **Tests**
   - Added `tests/unit/academy/content.test.ts` verifying `courses.json` schema and prerequisite validation (including refusal of unknown slugs, higher-level links, and cycles), all 20 starter lesson files (schema, EN/AR structural and answer parity, word count, absence of numeric unit claims), and `"Finished"` wording.
   - Added `tests/unit/academy/service.test.ts` verifying idempotent loading without duplicating rows or losing progress, zero leakage of quiz answers/explanations before submission, seeded shuffling and server-side grading, best-score tracking, per-user progress isolation, locale fallback, recommended lessons ordering, per-block progress, and manual finishing for quiz-free lessons.
   - Added `tests/e2e/academy.spec.ts` testing the Arabic flow across viewports (including phone 375px): academy landing -> Automotive field map -> jumping directly to `auto-main-car-parts` -> verifying `"Good to know first"` -> confirming quiz answers/explanations are absent from HTML and API GET before submission -> passing the shuffled quiz -> reload persistence -> finished tick on the field map, plus axe-core accessibility and overflow checks.
   - Updated `tests/unit/db/migrations.test.ts` to include `'0009_academy.sql'` in the expected migration list, and updated `tests/unit/accounts/account-lifecycle.test.ts` to test academy data export and confirm `lesson_progress` and `quiz_attempts` are completely removed on account deletion.

## Checks

### Checks run
None — shell commands were restricted by the run's execution limits. Every created and edited file was statically audited line by line against TypeScript strict rules, Zod v4 APIs, Drizzle schema types, `next-intl` message/placeholder parity, ESLint rules, and existing unit tests.

### Checks not run
Because shell commands are not permitted in this run (except `git --version` and `npm install --package-lock-only`), please run the following verification commands in `projects/sanad/product`:
1. `npm ci --ignore-scripts`
2. `npm run check` (runs `next typegen && tsc --noEmit`, `eslint .`, and `vitest run`)
3. `npm run build`
4. `npm run e2e`

## Differences from Brief & Notes
- **Schema file path:** The brief mentioned `src/db/schema/academy.ts`, whereas task 02 placed all academy tables (`courses`, `lessons`, `lesson_contents`, `lesson_progress`, `quiz_attempts`, etc.) in `src/db/schema/learning.ts` (re-exported by `src/db/schema/index.ts`). The new columns were added to `src/db/schema/learning.ts` to match the existing codebase.
- **Per-block reading progress column:** To persist "progress kept for each block reached" across page reloads, `db/migrations/0009_academy.sql` and `src/db/schema/learning.ts` also add `lesson_progress.reached_blocks jsonb NOT NULL DEFAULT '[]'::jsonb` alongside `lessons.requires` and `lessons.minutes`.
- **Additional helper component:** Added `src/modules/academy/components/LessonReader.tsx` as the client coordinator around `GoodToKnow`, `LessonBody`, `Quiz`, table of contents, reading progress, and previous/next navigation while keeping `LessonBody` clean and reusable with its `renderDiagram` prop.
- **Loader `'server-only'` omission:** `src/modules/academy/loader.ts` intentionally omits `import 'server-only'` (matching `src/db/seed.ts` and `src/db/migrate.ts`) so `src/db/seed.ts` and future CLI scripts can import it directly under `tsx`.
