# Picture slots for the automotive and plumbing lessons of level 1 and 2

Depends on: 30-lessons-automotive-1-2, 32-lessons-plumbing-1-2, 62-lesson-media

## Goal
Lessons 30 (automotive) and 32 (plumbing), levels 1 and 2, were written and approved before task 62 added picture slots to the lesson format. This task adds the picture slots to every one of those lessons, in English and Arabic, following the picture rule, and changes nothing else in them.

## Files
`content/academy/lessons/automotive/<slug>.en.json` and `.ar.json` and `content/academy/lessons/plumbing/<slug>.en.json` and `.ar.json`, for every lesson of level 1 and 2 in `content/academy/syllabus/automotive.json` and `content/academy/syllabus/plumbing.json`. Nothing else: no syllabus, no code, no other field or level.

## Approach
1. For each lesson, add 2 to 4 picture slots in all (task 62's test allows at most 4 per lesson file), in the format of task 62 (`src/modules/academy/types.ts`): `image` blocks (heading, picture, caption) and `pictures` on `steps` and `order` blocks (`{ step, picture }`, step = 0-based item index, at most one per step). Each picture has a `brief` (20-300 characters) and `alt` (5-150 characters). Never write `uploadId` or `credit`.
2. Every `steps` or `order` block with 3 or more items gets at least one step picture.
3. English and Arabic get pictures at exactly the same places (same block indexes, same step numbers). An added `image` block goes at the same index in both files.
4. Change nothing else: no text, quiz, exercise, objective, recap or term changes. If you add an `image` block, update `objectiveBlocks` indexes that move, so they still point at the same blocks.
5. Word counts: briefs, alt texts and captions must not push a lesson over its word limit; keep captions short.
6. The picture rule (task 62, step 6): a picture is planned where seeing it helps more than words: how a part looks and where it is, a hand position or tool in use, the right and wrong way side by side, what "done" looks like. The brief says exactly what is visible, from which angle, and what to point out. It never asks for text, numbers, measurements, brands or logos inside the picture, always shows correct protective equipment when the step needs it, and never shows a dangerous action as if it were correct. Briefs are written in each language naturally; both describe the same picture.
7. Before finishing, read every file against the checks in `content-checks.ts` (task 62's picture checks included).

## Out of scope
Any other change to these lessons, other fields or levels, the pictures themselves, videos.

## Checks (runs on GitHub with the DeepSeek worker and tester, owner's decision of 17 December 2026)
These two tests fail on main only because these lessons have no picture slots yet. This task must make both pass; for this task they are not known failures:
- `tests/unit/academy/content.test.ts` > "checks every starter lesson and the starting outlines"
- `tests/unit/senior/62-lesson-media/starter-lessons.test.ts` > "has 2 to 4 picture slots in every starter lesson file"

Run the checks as your rules say. Fix every lesson file that has the same problem, not just the first one. Do not change any test, check or code file.
