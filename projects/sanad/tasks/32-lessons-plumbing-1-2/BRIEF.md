# Academy lessons: Plumbing, level 1 and 2

Depends on: 59-lesson-kit, 62-lesson-media

## Goal
Every lesson of Plumbing at level 1 and 2 is written in English and Arabic as data files, passes the content checks, and is ready for review. This task also writes the whole syllabus of the field.

## Files
`content/academy/syllabus/plumbing.json`, `content/academy/lessons/plumbing/<slug>.en.json` and `.ar.json` for every lesson of level 1 and 2 in that syllabus. Nothing else: no code, no other field, no other level.

## Approach
1. **Syllabus** `content/academy/syllabus/plumbing.json` for the whole field, all four levels (the shape and limits are in the plan's "Academy lesson tasks" and task 59). It must keep every slug, level and module that `content/academy/courses.json` already has for this field. Cover the sub-fields: Faucets & Mixers, Toilets & Cisterns, Drains & Traps, Pipes & Valves, Water Heaters & Tanks, Booster Pumps & Filters. Order modules so each builds on earlier ones, and set `requires` so a learner who jumps in knows what to read first. Titles, summaries and objectives in English and natural Arabic.
2. **Lessons** for every lesson of level 1 and 2 in the syllabus, following the plan's "Academy lesson tasks" and the `LessonContent` format of tasks 09 and 59 exactly: 800-1,400 English words for someone at this level; a `recap` of the `requires` lessons; at least one `diagram` and one `terms` block; an `order` block where steps have an order; a quiz of 5-6 questions that test understanding, not memory of a sentence; an exercise with household means and its safety; `objectiveBlocks`. Lessons of these levels that already have files (task 09's starter lessons) are kept: update them only if the checks require it.
3. Be concrete and correct: say where a part is, how to recognise it, what to check first, what it should look or feel like. No torque, pressure, current, dose or other critical values: say what to look up and where (manual, rating plate, a professional). Country-neutral, metric with the common other unit in brackets where it helps.
4. Dangerous parts in this field: gas water heaters. Lessons about them put isolation and safety first and say plainly when the work needs a professional or a licence; their exercises are watching or explaining only. They are read more often in review.
5. Arabic: modern standard Arabic written naturally, not word for word, with the same structure, answers and `objectiveBlocks`; original terms in `terms`.
6. Before finishing, read every file against the checks in task 59's `content-checks.ts`, which the supervisor runs. List in your report any lesson you are unsure of and why.

## Decision after the automatic checks of round 1

The lesson content passed its checks. The only failure is `tests/unit/academy/service.test.ts`, which expects fixed numbers of courses, lessons and lesson contents (40, 120, 20) from the starter content; every new syllabus changes them. In this task only, you may change that one test file:
- Replace the six fixed numbers with checks that stay true as fields are added: after the first load, each count is greater than zero; the second load reports exactly the same numbers as the rows found after the first load (`secondRun.coursesLoaded` equals `beforeCourses.length`, and the same for lessons and contents); and the rows after the second load equal the rows before it, as the test already checks.
- Keep everything else the test proves (no duplicates, progress kept). Change no other code or test.
- List this file in the log book and the report.

You cannot run any command, not even `git status`, `npm` or a test. Trying one ends your run at once. The supervisor runs the checks.

## Quiz rule (added after the first lesson review)

The first lesson review found quizzes that could be passed without reading the lesson: the right answer was almost always the longest option, and the wrong options were jokes. For every question:
- each wrong option is a mistake a real beginner could make or a belief they could hold, written as seriously as the right one;
- all options have about the same length and detail; the right answer must not be the longest in most questions of a lesson;
- nothing absurd or funny ("glass gas pipes", "turns water hot");
- the English and Arabic options mean the same and the right answer has the same position in both.
Before finishing, check each lesson's quiz: someone who has not read the lesson must not be able to pick the right answers from the wording alone.

## Interfaces
Uses the lesson format, folders and checks from task 59. Later tasks rely only on the files existing and passing the checks.

## Done when
- The standard check passes, including the content test, with no failure in this field.
- `npx tsx scripts/academy/check.ts plumbing` shows every lesson of level 1 and 2 present in both languages and no failures.
- The supervisor reviews by the plan's rule: the whole syllabus; every flagged lesson; 1 in 3 lessons in dangerous modules and 1 in 6 elsewhere (the sample printed by the script); 2 Arabic lessons against the English; answering each quiz read without the key first.

## Pictures (the picture rule, owner's decision 15 December 2026)
Every lesson has 2 to 6 picture slots in all, in the format of task 62: `image` blocks and `pictures` on `steps` and `order` blocks, each with a `brief` (20-300 characters) and `alt` text (5-150 characters), in English and Arabic at exactly the same places. Every `steps` or `order` block with 3 or more items gets at least one step picture. Never write `uploadId` or `credit`: the pictures themselves are added later by the administrator or by the AI picture task, and the content checks reject a lesson file that has them. A picture is planned where seeing it helps more than words: how a part looks and where it is, a hand position or tool in use, the right and wrong way side by side, what "done" looks like. The brief says exactly what is visible, from which angle, and what to point out (for example "close view of a sink trap under a basin, the slip nut being loosened by hand, a bucket placed underneath"). It never asks for text, numbers, measurements, brands or logos inside the picture, always shows correct protective equipment when the step needs it, and never shows a dangerous action as if it were correct. Briefs are written in each language naturally; both describe the same picture. Lessons already written in earlier rounds of this task also get their picture slots now; add only the slots, change nothing else in them.

## Out of scope
Code changes, other fields or levels, adding the pictures themselves (only their slots), videos, translation tools.
