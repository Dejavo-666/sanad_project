# Review: 43-lessons-metalwork-1-2, round 1 (agent pull request #10)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round.
Started by the owner's handback of 22 December 2026 (thread "Review Sanad carpentry and metalwork lessons"), after
carpentry, lean flow with `scripts/lesson-review.py` (one temporary pack, one change list), no helper.

## Checks
- Agent change log: passed on head `952129d`.
- Agent PR checks (run 50926957282): failed on one unit test only, `tests/unit/academy/service.test.ts` "recommends
  unfinished lessons ... by category order", which expected exactly 5 academy categories; metalwork is the sixth
  field (2,601 other tests passed). Fixed in this review: the test now expects one category per syllabus file.
- Lesson tester (DeepSeek Flash, 0.18 USD, 9 minutes): verdict FAIL with 15 problems, 3 additions and 69 drafts,
  saved on main as [agent-tester/pr-10-43-lessons-metalwork-1-2.md](../../../agent-tester/pr-10-43-lessons-metalwork-1-2.md).
  Its 130 blind quiz answers all matched the key. Every finding is judged below.
- After the fixes, the product's content check for metalwork: ok, 0 issues (it first reported that the MIG set-up
  practical was not observe-and-record only, because the tester's word "بكرات السحب" contains the verb "سحب" next to
  "خرطوم"; the practical now says "بكرات تغذية السلك", wire feed rollers). Every lesson is inside the quiz balance rule.
- Practicals: all 8 new level 1-2 modules have 2 practicals each (16).

## What was read
- The whole syllabus (`syllabus/metalwork.json`), every module and `requires` chain of levels 1-2.
- All 26 new lessons in full, in English and in Arabic, with every picture brief, and the metalwork practicals.
- All 130 quiz questions, answered from the lesson and then read with only their options.

## Findings and fixes (all made in this review)
1. Quiz rule (tester P1): nearly every wrong option was a joke or an impossible effect. Rewrote 750 of the 780 wrong
   options (English and Arabic) as real beginner mistakes about the same job (glasses under a shield only stop it
   fogging, a jammed disc just stalls, lean on a loose railing once to judge it, fill a pulled anchor with sealant,
   cutting oil is not needed when hammer action is on). Drafts used where plausible; new options written for the gate, railing and
   corrosion lessons. Answer keys unchanged; 49 right answers shortened to keep the balance rule.
2. Abrasive discs and grinder (tester question 1): "every bonded wheel carries an expiry date" became "many
   resin-bonded wheels carry an expiry date" in the body, glossary and quiz, English and Arabic; a disc must be rated
   at or above the grinder's speed ("meets or exceeds"); the garbled ring-check sentence was rewritten.
3. Counts: arc welding lists "these main elements" (it named a different number); MIG lists five parts, not six.
4. Arabic fidelity (P2-P8, P12-P15): PPE quiz q1 matches the English; arc flash pain comes hours later (no "فورًا");
   hazard and control columns in the English order; gate rollers "rocking sideways or climbing off"; filler is حشو;
   water quenching no longer uses التقسية; chipped paint, metal window frame seam; the wall-type list in the bolts
   lesson; gate wear near pivot points; primer chalking wording.
5. English: hacksaw exercise lists four checks (P4) and the order block is a "safe cut sequence" (P5); closed tin and
   clear lidded bins in picture briefs (P9, P10); "larger holes", "changing that iron oxide", zinc fumes (not vapour);
   squaring q2 asks "what should you do?".
6. Practicals (P11): the railing coating log asks the learner for a coating plan that its marking list grades.
7. Additions A1-A3 applied: safety glasses while filing; resin anchors need the maker's safety sheet and are not a DIY
   fix for overhead or life-safety loads; a broken tap goes to a workshop, never drilled out by a beginner.
8. Questions judged: hacksaw teeth "point away from the handle" is the standard safe setting for push-cut frames and
   stays; تناكب (butt) and تراكب (lap) are the standard Arabic terms; the hacksaw order block is teaching content, while
   the exercise stays paper only.

## Browser tests
GitHub run 50963667916 (branch `cloud/sanad/43-lessons-metalwork-1-2/r1/e2e`, this review merged with main):
full checks with every browser test on phone, tablet and desktop. RESULT: PASSED (habit checks,
typecheck, lint, every unit test, build, every browser test), on the fixed round merged with main before carpentry.
After carpentry merged, `practicals.json` took both fields' practicals (116, every id once) and both reviews had made the
same change to the categories test. On that combined tree the content checks (0 issues in both fields) and 310 academy,
skills and lesson-editor unit tests were run and pass; the browser tests were not run again for the combination.

## New mistakes to avoid
- Do not say every bonded wheel has an expiry date; many resin-bonded wheels do, vitrified ones usually do not. [43]
- Count the items before writing "five parts" or "three checks"; the agent's numbers were wrong three times. [43]
- A unit test must not hard-code how many academy fields exist; count the syllabus files. [43]
- In gas or electrical practicals, avoid Arabic action verbs (سحب, فك, وصل) near gas words even inside part names. [43]

Reading and fixes ran on Opus 5.5; Opus 5.6 did the records and the merge (owner's switch, 22 December 04:50 UTC; its
usage is in `CLAUDE-RUNS.csv`). Tokens are this task's estimated share of the session's measured total, cached input
included. GitHub waits: the full run queued 0 min and ran 35 min.

Run usage: model=claude-opus-5-5 tokens_in=~26600000 cache_read=~25900000 tokens_out=~97000 paid_by="Claude plan" minutes=~15 started="2026-12-22 03:20 UTC" queue_min=212

VERDICT: APPROVED
