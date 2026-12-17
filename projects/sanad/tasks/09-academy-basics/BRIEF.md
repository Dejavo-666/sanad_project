# Learning academy: first version

Depends on: 04-accounts

## Goal
A working learning section: a map of each field by level and module that lets a learner start at the beginning or jump to any part, readable lessons, a quiz marked by the server, saved progress, and ten real starter lessons in both languages. All other lessons are written later as data files by the lesson tasks 30-58 (see the plan's "Academy lesson tasks"); this task builds the structure they go into.

## Files
`db/migrations/0009_academy.sql`, `src/db/schema/academy.ts` (the two new columns only), `src/modules/academy/{service,types,loader,quiz,user-data}.ts`, `src/modules/academy/components/{FieldMap,CourseCard,LessonBody,Quiz,ProgressBar,GoodToKnow}.tsx`, `content/academy/courses.json`, `content/academy/lessons/<field>/<slug>.{en,ar}.json` (20 files), `src/app/api/lessons/[id]/{progress,quiz}/route.ts`, pages `(app)/academy`, `(app)/academy/[category]`, `(app)/academy/course/[slug]`, `(app)/academy/lesson/[slug]`, `messages/{en,ar}/academy.json`, academy line in `nav.ts`, `tests/unit/academy/*`, `tests/e2e/academy.spec.ts`.

## Approach
1. Lesson content schema (Zod, `types.ts`), also used for AI-written lessons later:
```ts
type LessonContent = { minutes: number; intro: string; blocks: Block[]; keyPoints: string[];
  exercise: { title: string; steps: string[]; doneWhen: string; safety: string[] };
  quiz: { id: string; question: string; options: string[] /* 3-4 */; answer: number; explanation: string }[] /* 4-6 */ }
type Block = { type:'text'; heading: string; body: string } | { type:'steps'; heading: string; items: string[] }
  | { type:'warning'; body: string } | { type:'compare'; good: string[]; bad: string[] }
  | { type:'terms'; items: { term: string; original: string; meaning: string }[] }
  | { type:'diagram'; heading: string; spec: DiagramSpec } | { type:'video'; uploadId: string; caption: string }
```
   `DiagramSpec` is kept as `unknown` with a comment; task 16 defines and draws it. The reader skips diagram blocks for now.
2. Structure: a field (top category) has four levels, following the owner's example: 1 Beginner, 2 Intermediate, 3 Advanced, 4 Professional development. A level has modules; one module is one row in `courses` (with its level). A module has 3-6 lessons. Migration `0009_academy.sql` adds `lessons.requires jsonb not null default '[]'` (slugs of lessons that are good to know first, from the same or a lower level) and `lessons.minutes integer`; update the schema file to match.
   `courses.json`: five categories (automotive, plumbing, appliances, electrical, agriculture), each with four levels in both languages, 2-3 modules per level, 3-6 lessons per module with title, 2-4 objectives, `requires` and `minutes`; about 110 lessons in all. This is a starting outline: the lesson tasks keep every slug written here and add the rest of the syllabus. Lessons without content show "Not written yet" with no link.
   File shape: `{ version, categories: [{ slug, levels: [{ level, modules: [{ slug, title: {en, ar}, summary: {en, ar}, lessons: [{ slug, title, objectives, requires, minutes }] }] }] }] }`. Zod schema in `types.ts`; the loader refuses a `requires` slug that does not exist, points to a higher level, or forms a cycle.
3. Ten starter lessons, two per category, level 1:
   - automotive: workshop safety; the main parts of a car and what they do
   - plumbing: how water reaches and leaves a home, and where to shut it off; recognising pipe materials
   - appliances: unplugging and checking safely before opening an appliance; reading the rating plate
   - electrical: what electricity can do to you and when to stop; what the breaker panel does (no work inside it)
   - agriculture: soil texture by hand test; how a drip irrigation system is put together
   About 500-800 words each, for someone who has never done it. Concrete and correct. No torque, pressure, current or chemical dose values. Electrical lessons teach understanding and isolation only. Arabic is written naturally, not word for word, with original terms in `terms`.
4. `loader.ts` copies courses and lessons from the files into the tables after the database seed (called from `src/db/seed.ts` through one added line), by slug and version, without touching progress. Trust is `general_ai`, shown on the lesson: the starter lessons are AI-written and not yet expert-reviewed.
5. Field page `(app)/academy/[category]`: the field map, `FieldMap`: the four levels as sections, each with its modules as `CourseCard`s listing their lessons with finished ticks and minutes. "Start here" points to the first unfinished level 1 lesson. Every written lesson can be opened directly; nothing is locked. A short line per level says who it is for ("Level 3 assumes you can ..." from the module summaries). Module page `(app)/academy/course/[slug]`: summary, lessons in order, progress.
   Lesson page: above the text, `GoodToKnow` lists the lessons in `requires` with a finished tick and a link; it advises, never blocks.
   Reader: contents list, comfortable reading width, "Mark as finished", previous and next, progress kept for each block reached. Finished means quiz passed at 70% or more, or marked finished where there is no quiz.
6. Quiz: answers are sent to the server; the page never receives `answer` or `explanation` before submission (strip them in the service). Show score, the right answer and why. Unlimited attempts; the best score counts. Option order is shuffled per attempt with a stored seed.
7. `getFieldMap(categorySlug, userId)`, `listCourses(categorySlug?)`, `getLesson(slug, locale)` falling back to the other language with a notice, `listRecommendedLessons(user)`: next unfinished lesson in the user's interests, then the first lessons by category order.
8. Wording: a finished lesson is "finished", never "qualified" or "certified".

## Interfaces
Provides `LessonContent`, `Block`, the `courses.json` Zod schema and `loadAcademyContent(db, { coursesFile, lessonFiles })` (task 21's import reuses it), `getFieldMap`, `listCourses`, `getLesson`, `listRecommendedLessons`, `LessonBody` (with a `renderDiagram` property), `getAcademyProgress(userId)`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: `courses.json` matches its schema and every `requires` slug exists, is at the same or a lower level and has no cycle (and a broken test file is refused); all 20 lesson files match the schema and have the same structure and answer numbers in both languages; `scanClaims`-type values are absent (simple test: no number followed by Nm, bar, psi, V or A); quiz answers are not in the page data before submission (check the HTML and API answer); another user's progress is separate; loading twice does not duplicate.
- The supervisor reads all ten English lessons and samples four Arabic ones for wrong or dangerous statements and natural Arabic.
- Browser test: open a field map, jump straight to a written lesson from its module, see its "good to know first" list, finish it and pass its quiz in Arabic at phone size; progress is there after reload and the tick shows on the map.

## Out of scope
AI-written lessons and the scripts that write them (task 21), module tests, practical assessment, certificates.
