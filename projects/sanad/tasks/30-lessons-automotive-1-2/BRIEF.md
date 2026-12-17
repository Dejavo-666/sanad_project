# Academy lessons: Automotive, level 1 and 2

Depends on: 59-lesson-kit, 62-lesson-media

## Goal
Every lesson of Automotive at level 1 and 2 is written in English and Arabic as data files, passes the content checks, and is ready for review. This task also writes the whole syllabus of the field.

## Files
`content/academy/syllabus/automotive.json`, `content/academy/lessons/automotive/<slug>.en.json` and `.ar.json` for every lesson of level 1 and 2 in that syllabus. Nothing else: no code, no other field, no other level.

## Approach
1. **Syllabus** `content/academy/syllabus/automotive.json` for the whole field, all four levels (the shape and limits are in the plan's "Academy lesson tasks" and task 59). It must keep every slug, level and module that `content/academy/courses.json` already has for this field. Cover the sub-fields: Engine, Transmission, Brakes, Vehicle Electrical, Cooling System, Suspension & Steering, Tyres & Wheels, Routine Maintenance. Order modules so each builds on earlier ones, and set `requires` so a learner who jumps in knows what to read first. Titles, summaries and objectives in English and natural Arabic.
2. **Lessons** for every lesson of level 1 and 2 in the syllabus, following the plan's "Academy lesson tasks" and the `LessonContent` format of tasks 09 and 59 exactly: 800-1,400 English words for someone at this level; a `recap` of the `requires` lessons; at least one `diagram` and one `terms` block; an `order` block where steps have an order; a quiz of 5-6 questions that test understanding, not memory of a sentence; an exercise with household means and its safety; `objectiveBlocks`. Lessons of these levels that already have files (task 09's starter lessons) are kept: update them only if the checks require it.
3. Be concrete and correct: say where a part is, how to recognise it, what to check first, what it should look or feel like. No torque, pressure, current, dose or other critical values: say what to look up and where (manual, rating plate, a professional). Country-neutral, metric with the common other unit in brackets where it helps.
4. Dangerous parts in this field: lifting a vehicle, brakes, airbags and high-voltage hybrid systems. Lessons about them put isolation and safety first and say plainly when the work needs a professional or a licence; their exercises are watching or explaining only. They are read more often in review.
5. Arabic: modern standard Arabic written naturally, not word for word, with the same structure, answers and `objectiveBlocks`; original terms in `terms`.
6. Before finishing, read every file against the checks in task 59's `content-checks.ts`, which the supervisor runs. List in your report any lesson you are unsure of and why.

## Pictures (the picture rule, owner's decision 15 December 2026)
Every lesson has 2 to 6 picture slots in all, in the format of task 62: `image` blocks and `pictures` on `steps` and `order` blocks, each with a `brief` (20-300 characters) and `alt` text (5-150 characters), in English and Arabic at exactly the same places. Every `steps` or `order` block with 3 or more items gets at least one step picture. Never write `uploadId` or `credit`: the pictures themselves are added later by the administrator or by the AI picture task, and the content checks reject a lesson file that has them. A picture is planned where seeing it helps more than words: how a part looks and where it is, a hand position or tool in use, the right and wrong way side by side, what "done" looks like. The brief says exactly what is visible, from which angle, and what to point out (for example "close view of a sink trap under a basin, the slip nut being loosened by hand, a bucket placed underneath"). It never asks for text, numbers, measurements, brands or logos inside the picture, always shows correct protective equipment when the step needs it, and never shows a dangerous action as if it were correct. Briefs are written in each language naturally; both describe the same picture. Lessons already written in earlier rounds of this task also get their picture slots now; add only the slots, change nothing else in them.

## Note for later rounds

`tests/unit/academy/service.test.ts` used to expect fixed numbers of courses and lessons, so any new syllabus failed it. Task 32 changes that test; its change reaches your copy at the start of your next round. In the first test of that file, replace exactly these six lines, character for character (four spaces before each), so that your change and task 32's identical change combine without a conflict:
- `expect(beforeCourses.length).toBe(40);` becomes `expect(beforeCourses.length).toBeGreaterThan(0);`
- `expect(beforeLessons.length).toBe(120);` becomes `expect(beforeLessons.length).toBeGreaterThan(0);`
- `expect(beforeContents.length).toBe(20);` becomes `expect(beforeContents.length).toBeGreaterThan(0);`
- `expect(secondRun.coursesLoaded).toBe(40);` becomes `expect(secondRun.coursesLoaded).toBe(beforeCourses.length);`
- `expect(secondRun.lessonsLoaded).toBe(120);` becomes `expect(secondRun.lessonsLoaded).toBe(beforeLessons.length);`
- `expect(secondRun.contentsLoaded).toBe(20);` becomes `expect(secondRun.contentsLoaded).toBe(beforeContents.length);`

Your syllabus also changes two other numbers in the same file, in the test "recommends unfinished lessons in user interests first, then remaining fields by category order", and in this task only you may change exactly these two lines:
- `expect(autoCourses).toHaveLength(8);` becomes a check that the list is not empty and contains the course `auto-l1-basics`.
- `expect(courseDetail?.course.lessons).toHaveLength(3);` becomes a check that the course has at least one lesson and that its lessons include `auto-workshop-safety`, if your syllabus keeps that lesson in that course (it must keep every existing slug). If not, check for a lesson your syllabus does put there.
Change nothing else in that file or in any other code or test, and list the file in the log book and the report. You cannot run any command, not even `git status`, `npm` or a test: trying one ends your run at once.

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
- `npx tsx scripts/academy/check.ts automotive` shows every lesson of level 1 and 2 present in both languages and no failures.
- The supervisor reviews by the plan's rule: the whole syllabus; every flagged lesson; 1 in 3 lessons in dangerous modules and 1 in 6 elsewhere (the sample printed by the script); 2 Arabic lessons against the English; answering each quiz read without the key first.

## Out of scope
Code changes, other fields or levels, adding the pictures themselves (only their slots), videos, translation tools.
