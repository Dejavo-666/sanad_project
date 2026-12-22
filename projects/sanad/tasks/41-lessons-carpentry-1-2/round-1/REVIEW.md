# Review: 41-lessons-carpentry-1-2, round 1 (agent pull request #9)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round.
Started by the owner's handback of 22 December 2026 (thread "Review Sanad carpentry and metalwork lessons"), lean
flow with `scripts/lesson-review.py` (one temporary pack, one change list, fixes in each lesson's own file), no helper.

## Checks
- Agent change log: passed on head `ca66662`, so the branch changed nothing outside the lessons, the syllabus,
  `practicals.json` and its run log.
- Agent PR checks: never ran on this pull request. A baseline full check on the agent's head was started and then
  cancelled once the fixed round was ready, so the full checks ran once, on the fixed round (see "Browser tests").
- Lesson tester (DeepSeek Flash, 0.17 USD, 9 minutes): verdict FAIL with 37 problems, 2 additions and 75 drafts,
  saved on main as [agent-tester/pr-9-41-lessons-carpentry-1-2.md](../../../agent-tester/pr-9-41-lessons-carpentry-1-2.md).
  Its 130 blind quiz answers all matched the key. Every finding is judged below.
- After the fixes, the product's content check (`checkAcademyContent` through Node's type stripping, nothing
  installed) for carpentry: ok, 0 issues. Every lesson is inside the quiz balance rule (right answer never strictly the
  longest in 3 or more questions, never the shortest in 3 or more, at least 3 answer positions used).
- Practicals: all 8 new level 1-2 modules have 2 practicals each (16), as the owner's rule for new modules asks.

## What was read
- The whole syllabus (`syllabus/carpentry.json`), every module and `requires` chain of levels 1-2.
- All 26 new lessons in full, in English and in Arabic (text, order steps, compare, warnings, diagrams, terms, key
  points, exercises, every quiz and its explanations), and every picture brief.
- All 130 quiz questions, answered from the lesson and then read with only their options.

## Findings and fixes (all made in this review)
1. Quiz rule (tester P1-P26): most wrong options were jokes or impossible effects ("hard metal screws expand in
   humidity", "grey weathering dissolves steel hangers"). Rewrote 672 of the 780 wrong options (English and Arabic) as
   beliefs real beginners hold about the same job (a loose mask is fine for hand
   sanding, any screw holds in plasterboard if it is long enough, driving a longer screw into a crumbled hinge hole fixes it). The tester's drafts were used where they were plausible and rewritten where they
   were not. Answer keys unchanged; 57 right answers shortened so no lesson gives its answer away by length.
2. Picture briefs (P27, P28): sanding shows safety glasses and a dust respirator; finishing shows thin nitrile gloves.
3. `carp-wood-finishes-overview` (P29, P30): paste wax is no longer called a penetrating finish; cleanup uses the
   solvent named on the tin (mineral spirits for oil-based products, alcohol for shellac).
4. `carp-measuring-marking-basics` (P31, A1): the try square is tested on a scrap board, as the safety line says
   (Arabic fixed too); a tape with a kinked or dented blade is to be replaced.
5. `carp-wood-filling-veneer-repair` (P34, A2, question 2): wax sticks and non-hardening soft putty "stay soft and are
   not for heavy sanding"; filler colour is tested on a scrap first.
6. `carp-concealed-hinge-adjustment` (question 1): "three tiny adjuster screws" became "three adjustments" (side,
   height, depth), in the lesson and the syllabus, since height is often set at the mounting plate.
7. Arabic fidelity: breathable or waterproof liner (P33); straightedge diagonally and along edges (P32).
8. English: "framing hidden behind shear loads" replaced by plain wording (P36); "an unmistakable wedge" (P37);
   "de-nib a coat once it is dry enough to sand, as the tin says" (P35).
9. Tests: two unit tests assumed carpentry had no lessons or practicals (see "Browser tests"); both fixed.
10. Questions judged: the hinge recap that mentions stripped-hole slivers taught in another lesson is fine (learners are
   never locked out of lessons).

## Browser tests
First full run, 50963659367 (branch `cloud/sanad/41-lessons-carpentry-1-2/r1/e2e`, the lesson fixes merged with main):
2 of 2,668 unit tests failed, both because carpentry now exists: `tests/unit/academy/service.test.ts` expected exactly
5 academy categories, and `tests/unit/senior/22-skills/profile-links.edge.test.ts` used carpentry as the example of a
field with no practicals. Fixed: the first counts one category per syllabus file, the second picks a field that still
has no practicals. Only those two files were rerun here (both pass). Then the full checks once more, GitHub run
50970890864, with every browser test on phone, tablet and desktop. RESULT: PASSED (habit checks,
typecheck, lint, every unit test, build, every browser test).
A last read after that run changed eight short texts: two joke options left in the first lesson's quiz (English and
Arabic) and the tape sentence and "scrap board" wording in the measuring lesson. The full suite was not run again for
them; the content check (0 issues) and the academy content unit tests were, and pass.

## New mistakes to avoid
- Paste wax is a surface finish, not a penetrating oil; name each finish's own cleanup solvent (alcohol for shellac). [41]
- A safety line that says "test on scrap" must match the exercise; never send learners to test on furniture. [41]
- Tests must not hard-code which fields have lessons or practicals; derive them from the content. [41]
- Concealed hinges have three adjustments, not always three screws on the arm; do not count screws a model may not have. [41]

Reading and fixes ran on Opus 5.5; Opus 5.6 did the last read, the records and the merge (owner's switch, 22 December
04:50 UTC; its usage is in `CLAUDE-RUNS.csv`). Tokens are this task's estimated share of the session's measured total,
cached input included. GitHub waits: full run 1 queued 0 min and ran 35 min; full run 2 queued 0 min and ran 35 min.

Run usage: model=claude-opus-5-5 tokens_in=~21500000 cache_read=~20900000 tokens_out=~80000 paid_by="Claude plan" minutes=~18 started="2026-12-22 03:09 UTC" queue_min=201

VERDICT: APPROVED
