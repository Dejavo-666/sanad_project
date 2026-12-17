# Academy lessons: Agriculture & Farming, level 1

Depends on: 59-lesson-kit, 62-lesson-media

## Goal
Every lesson of Agriculture & Farming at level 1 is written in English and Arabic as data files, passes the content checks, and is ready for review. This task also writes the whole syllabus of the field.

## Files
`content/academy/syllabus/agriculture.json`, `content/academy/lessons/agriculture/<slug>.en.json` and `.ar.json` for every lesson of level 1 in that syllabus. Nothing else: no code, no other field, no other level.

## Approach
1. **Syllabus** `content/academy/syllabus/agriculture.json` for the whole field, all four levels (the shape and limits are in the plan's "Academy lesson tasks" and task 59). It must keep every slug, level and module that `content/academy/courses.json` already has for this field. Cover the sub-fields: Field & Vegetable Crops, Soil & Fertility, Irrigation Systems, Water Infrastructure, Greenhouses & Tunnels, Farm Machinery, Agricultural Pumps, Water Storage & Harvesting, Water Filtration, Fertigation, Farm Drainage, Livestock Care, Poultry Farming, Orchards & Fruit Trees, Greenhouse Automation, Hydroponics & Soilless, Pests & Plant Diseases, Farm Planning & Layout, Farm Economics & Records; and at level 1-2 extra modules for irrigation, greenhouses, livestock and poultry, orchards, hydroponics and farm economics. Order modules so each builds on earlier ones, and set `requires` so a learner who jumps in knows what to read first. Titles, summaries and objectives in English and natural Arabic.
2. **Lessons** for every lesson of level 1 in the syllabus, following the plan's "Academy lesson tasks" and the `LessonContent` format of tasks 09 and 59 exactly: 800-1,400 English words for someone at this level; a `recap` of the `requires` lessons; at least one `diagram` and one `terms` block; an `order` block where steps have an order; a quiz of 5-6 questions that test understanding, not memory of a sentence; an exercise with household means and its safety; `objectiveBlocks`. Lessons of these levels that already have files (task 09's starter lessons) are kept: update them only if the checks require it.
3. Be concrete and correct: say where a part is, how to recognise it, what to check first, what it should look or feel like. No torque, pressure, current, dose or other critical values: say what to look up and where (manual, rating plate, a professional). Country-neutral, metric with the common other unit in brackets where it helps.
4. Dangerous parts in this field: pesticides, machinery and livestock handling. Lessons about them put isolation and safety first and say plainly when the work needs a professional or a licence; their exercises are watching or explaining only. They are read more often in review.
5. Arabic: modern standard Arabic written naturally, not word for word, with the same structure, answers and `objectiveBlocks`; original terms in `terms`.
6. Before finishing, read every file against the checks in task 59's `content-checks.ts`, which the supervisor runs. List in your report any lesson you are unsure of and why.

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
- `npx tsx scripts/academy/check.ts agriculture` shows every lesson of level 1 present in both languages and no failures.
- The supervisor reviews by the plan's rule: the whole syllabus; every flagged lesson; 1 in 3 lessons in dangerous modules and 1 in 6 elsewhere (the sample printed by the script); 2 Arabic lessons against the English; answering each quiz read without the key first.

## Pictures (the picture rule, owner's decision 15 December 2026)
Every lesson has 2 to 6 picture slots in all, in the format of task 62: `image` blocks and `pictures` on `steps` and `order` blocks, each with a `brief` (20-300 characters) and `alt` text (5-150 characters), in English and Arabic at exactly the same places. Every `steps` or `order` block with 3 or more items gets at least one step picture. Never write `uploadId` or `credit`: the pictures themselves are added later by the administrator or by the AI picture task, and the content checks reject a lesson file that has them. A picture is planned where seeing it helps more than words: how a part looks and where it is, a hand position or tool in use, the right and wrong way side by side, what "done" looks like. The brief says exactly what is visible, from which angle, and what to point out (for example "close view of a sink trap under a basin, the slip nut being loosened by hand, a bucket placed underneath"). It never asks for text, numbers, measurements, brands or logos inside the picture, always shows correct protective equipment when the step needs it, and never shows a dangerous action as if it were correct. Briefs are written in each language naturally; both describe the same picture.

## Out of scope
Code changes, other fields or levels, adding the pictures themselves (only their slots), videos, translation tools.
