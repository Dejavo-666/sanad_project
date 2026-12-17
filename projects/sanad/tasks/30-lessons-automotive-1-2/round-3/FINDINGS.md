# Senior tester findings, sanad/30-lessons-automotive-1-2, round 3

## Summary
The content set is complete and structurally consistent: all 30 level 1 and 2 lessons exist in English and Arabic, preserve the existing automotive slugs/modules, and the rewritten quizzes generally meet the length, variation, claim, and English/Arabic alignment rules when checked by reading. I found two problems expected to fail tests: the airbags/hybrid high-voltage lesson is not classified as dangerous, so the review sampler and dangerous-exercise check skip it, and one quiz distractor in both languages asks the learner to move an already-rear tyre to the rear axle. There is also one brief-scope deviation: the two task 09 starter lessons had their quizzes rewritten even though the checks did not require those edits.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | high | `auto-high-risk-systems-awareness` (airbags, hybrid high voltage, A/C refrigerant, coil springs) is not marked `dangerous` because `dangerousForLesson` only matches module titles and the module title is "Tyres, Tools, and Vehicle Safety Boundaries". Therefore the review sample treats it as a routine lesson, and `checkAcademyContent` would not reject a hands-on SRS verb in its exercise. | `checkAcademyContent('content/academy', { field: 'automotive', levels: [1, 2] })` returns `dangerous: false` for lesson `auto-high-risk-systems-awareness`; in a temporary copy, adding `Disconnect the yellow SRS connector under the front seat to inspect it.` to that lesson's `exercise.steps` produces no dangerous-exercise issue. | The brief lists airbags and high-voltage hybrid systems as dangerous parts of this field, says their exercises are watching or explaining only, and says such lessons are read more often in review (plan: 1 in 3 lessons in dangerous modules, 1 in 6 elsewhere). The lesson must be flagged dangerous and the content check must reject the hands-on exercise. Expected to fail because the module title matches none of the dangerous-topic title words. | `tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts`: "marks the airbags and hybrid high-voltage no-touch lesson as dangerous for review"; "treats hands-on airbag work in the high-risk lesson exercise as a dangerous-exercise violation" |
| 2 | medium | The rear-sidewall-bulge question asks about a "rear tyre", but its first wrong option suggests moving "that wheel" to the "rear non-steering axle" (the same impossible move appears in Arabic). This is not a mistake a beginner could carry out because the wheel is already on the rear axle. | `auto-tyre-inspection.en.json` quiz `q2` (`question`: "You spot a raised egg-shaped bulge on the rubber sidewall of a rear tyre...") `options[1]`: "Move that wheel to the rear non-steering axle so it carries less turning load"; `auto-tyre-inspection.ar.json` quiz `q2` `options[1]`: "نقل هذه العجلة إلى المحور الخلفي غير الموجه لتخفيف حمل الانعطاف". | Quiz rule: each wrong option is a mistake a real beginner could make or a belief they could hold, written as seriously as the right one; the English and Arabic options must have the same coherent meaning. Expected to fail because that option directly contradicts the question stem in both files. | `tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts`: "does not offer moving an already-rear tyre to the rear axle as a distractor (en)"; "does not offer moving an already-rear tyre to the rear axle as a distractor (ar)" |

## Brief items not covered by the code
- "Lessons of these levels that already have files (task 09's starter lessons) are kept: update them only if the checks require it" : the worker rewrote all five quiz questions in both languages of `auto-workshop-safety` and `auto-main-car-parts` (the report itself states this) even though no check required those body changes. No test is added because the product folder contains no pre-round copy of the starter lesson files to compare against; the supervisor should decide whether to keep or revert those quiz rewrites.

## Report claims that do not hold
- "Every wrong option represents a plausible beginner mistake or misconception written as seriously as the right answer" : contradicted by `auto-tyre-inspection` q2 option 1 in English and Arabic, which proposes moving the already-rear wheel to the rear axle.
- The claims about five questions per lesson, four distinct options, varied answer positions, English/Arabic answer-index alignment, and zero numeric-unit claims in the rewritten quizzes are consistent with what I read in the files; no contradiction found there.

## Questions for the supervisor
- `auto-workshop-safety` is a kept task 09 starter lesson and has no `order` block, while the brief's lesson format asks for an `order` block where steps have an order and the starter exception says to update starter lessons only if checks require it. Should that missing block be left as-is under the starter exception, or added?
- The report flags `auto-suspension-visual-check` as high-risk because it covers compressed coil springs, but the brief's dangerous-parts list for this field is lifting, brakes, airbags, and high-voltage hybrids, and the checker marks the lesson `dangerous: false`. Should suspension/coil-spring lessons also be sampled at the dangerous rate?
- Most lessons use the same answer-position order `[1, 2, 0, 3, 1]` (only `auto-cooling-system-health` uses `[0, 1, 2, 3, 1]`). Positions vary within each lesson, so no stated rule is broken, but should the pattern also vary between lessons?

## Tests written
- `tests/unit/senior/30-lessons-automotive-1-2/content.test.ts`: 10 tests, covering file presence and schema for all 60 files, automotive level 1-2 content checks, preserved `courses.json` slugs/modules/levels, required sub-field coverage, four-level syllabus size limits, English word counts and bilingual recap rules, bilingual objective/block/exercise/quiz structure and answer keys, terms/diagram/order blocks, no numeric claims in quizzes, and Arabic-script quiz text.
- `tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts`: 6 tests, covering right answer not being the longest in most questions of every lesson in both languages, balanced option lengths, varied answer positions, four distinct options with aligned keys, and the two impossible-distractor checks (expected to fail).
- `tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts`: 4 tests, covering dangerous classification of the high-risk systems lesson (expected to fail), the hands-on airbag exercise check (expected to fail), observation-only exercises for lifting/brake/high-risk lessons, and warning blocks in dangerous-parts lessons.

## Checks not run
No commands were run in this round. The supervisor should run:
- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `npm run build`
- `npx tsx scripts/academy/check.ts automotive`
