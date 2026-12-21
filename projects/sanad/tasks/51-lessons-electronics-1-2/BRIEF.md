# Academy lessons: Electronics & Devices, level 1 and 2

Depends on: 59-lesson-kit, 62-lesson-media

## Goal
Every lesson of Electronics & Devices at level 1 and 2 is written in English and Arabic as data files, passes the content checks, and is ready for review. This task also writes the whole syllabus of the field.

## Quiz rule (the owner's decision, 20 December 2026; read it first, check it last)

The Opus reviews of lessons 31 and 33 had to rewrite most wrong quiz options (212 in task 33 alone): they were jokes,
unrelated parts or impossible effects, so anyone could pass without reading. For every question:
- each wrong option is a mistake or belief a real beginner could plausibly hold about the same part, symptom or step
  the question asks about, written as seriously as the right answer; never a joke, an unrelated part or an absurd effect;
- the right answer is taught in the lesson text, and cannot be picked from the wording of the options alone;
- all options have about the same length, detail and style; in no lesson is the right answer the longest, or the
  shortest, in 3 or more of its questions;
- the right answers use at least three different positions in each lesson, with no fixed pattern (not 1,3,1,3,1);
- the Arabic options say the same as the English, in the same order, with the answer at the same position.

Bad (clutch spongy and low, reverse crunches; which cause first?): "An overfilled windscreen washer reservoir beneath
the front wing", "A dry outer CV joint clicking softly during tight parking manoeuvres".
Good (same question, after the review): "A worn friction disc that no longer grips the flywheel", "Low gearbox oil
leaving the synchro rings too dry", right answer "Air or a leak in the clutch master or slave cylinder".
Bad: "the fan cools LPG into pools", "two photos double the warranty". Good wrong options name the same system and a
belief people really hold.

## Files
`content/academy/syllabus/electronics.json`, `content/academy/lessons/electronics/<slug>.en.json` and `.ar.json` for every lesson of level 1 and 2 in that syllabus, and this field's new entries in `content/academy/practicals.json` (see "Practice tasks"). Nothing else: no code, no other field, no other level.

## Approach
1. **Syllabus** `content/academy/syllabus/electronics.json` for the whole field, all four levels (the shape and limits are in the plan's "Academy lesson tasks" and task 59). `courses.json` has no entries for this field yet. Cover the sub-fields: Computers & Mobile Devices, Wi-Fi & Home Networks, Soldering & Board Basics, Audio, TVs & Peripherals, Sensors & Smart Controls. Order modules so each builds on earlier ones, and set `requires` so a learner who jumps in knows what to read first. Titles, summaries and objectives in English and natural Arabic.
2. **Lessons** for every lesson of level 1 and 2 in the syllabus, following the plan's "Academy lesson tasks" and the `LessonContent` format of tasks 09 and 59 exactly: 800-1,400 English words for someone at this level; a `recap` of the `requires` lessons; at least one `diagram` and one `terms` block; an `order` block where steps have an order; a quiz of 5-6 questions that test understanding, not memory of a sentence; an exercise with household means and its safety; `objectiveBlocks`.
3. Be concrete and correct: say where a part is, how to recognise it, what to check first, what it should look or feel like. No torque, pressure, current, dose or other critical values: say what to look up and where (manual, rating plate, a professional). Country-neutral, metric with the common other unit in brackets where it helps.
4. Dangerous parts in this field: mains-powered devices and large capacitors. Lessons about them put isolation and safety first and say plainly when the work needs a professional or a licence; their exercises are watching or explaining only. They are read more often in review.
5. Arabic: modern standard Arabic written naturally, not word for word, with the same structure, answers and `objectiveBlocks`; original terms in `terms`.
6. Before finishing, read every file against the checks in task 59's `content-checks.ts`, which the supervisor runs. List in your report any lesson you are unsure of and why.

## Practice tasks (the owner's decision, 21 December 2026)
Every level 1 and level 2 module in your syllabus gets exactly two practice tasks in
`content/academy/practicals.json`: no more, none fewer, and none for level 3 or 4. The tests count them from the
syllabus and fail otherwise, so a review would have to add them (as the reviews of 34 and 36 did).
- Format: copy the shape of the existing entries (the electrical ones are the newest): `id` (unique, for example
  `<module-slug>-<what>-record`), `field` (`electronics`), `level`, `moduleSlug` exactly as in your syllabus, `title`,
  `description` (first person: what the learner wants to find out), `instructions` (2-4 steps), `requiredPhotos`
  (1-3) and `markingList` (3-5 points), each with `en` and `ar` holding the same number of items.
- Look and write down: the learner looks at a real thing at home or at work, photographs it and writes notes that a
  reviewer can mark from the photos. Household means only; nothing that cuts, grinds, heats, welds, lifts a heavy load,
  climbs, or touches mains power, gas, pressure or chemicals. In the dangerous parts named in Approach step 4, watching
  and recording only, written without hands-on verbs even in the negative ("nothing was cut"), because the checks read
  them as hands-on work.
- Every marking point is something a reviewer can see in the photos or read in the notes.
- No numbers with units ("20 cm", "5 minutes"): the final checks reject them in practice tasks too. Point to what to
  read instead ("the size printed on the label").
- Arabic written naturally, with the same steps, photos and marking points in the same order.
- Add this field's entries as one block at the end of the `practicals` array and keep every entry already on main.

## Interfaces
Uses the lesson format, folders and checks from task 59. Later tasks rely only on the files existing and passing the checks.

## Done when
- The standard check passes, including the content test, with no failure in this field.
- `npx tsx scripts/academy/check.ts electronics` shows every lesson of level 1 and 2 present in both languages and no failures.
- Every level 1 and 2 module of the syllabus has exactly two practice tasks, and
  `npx vitest run tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts` passes.
- The supervisor reviews by the plan's rule: the whole syllabus; every flagged lesson; 1 in 3 lessons in dangerous modules and 1 in 6 elsewhere (the sample printed by the script); 2 Arabic lessons against the English; answering each quiz read without the key first.
- Every quiz meets the quiz rule above: read each question with only its options and confirm you cannot pick the answer without the lesson; count the right answer's positions and how often it is the longest or shortest option.

## Pictures (the picture rule, owner's decision 15 December 2026)
Every lesson has 2 to 6 picture slots in all, in the format of task 62: `image` blocks and `pictures` on `steps` and `order` blocks, each with a `brief` (20-300 characters) and `alt` text (5-150 characters), in English and Arabic at exactly the same places. Every `steps` or `order` block with 3 or more items gets at least one step picture. Never write `uploadId` or `credit`: the pictures themselves are added later by the administrator or by the AI picture task, and the content checks reject a lesson file that has them. A picture is planned where seeing it helps more than words: how a part looks and where it is, a hand position or tool in use, the right and wrong way side by side, what "done" looks like. The brief says exactly what is visible, from which angle, and what to point out (for example "close view of a sink trap under a basin, the slip nut being loosened by hand, a bucket placed underneath"). It never asks for text, numbers, measurements, brands or logos inside the picture, always shows correct protective equipment when the step needs it, and never shows a dangerous action as if it were correct. Briefs are written in each language naturally; both describe the same picture.

## Out of scope
Code changes, other fields or levels, adding the pictures themselves (only their slots), videos, translation tools.
