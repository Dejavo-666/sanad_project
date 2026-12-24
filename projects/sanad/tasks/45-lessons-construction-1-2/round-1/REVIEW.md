# Review: 45-lessons-construction-1-2, round 1 (agent pull request #27)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round. Built on the
pull request's head `49fcdc0` merged with main, no helper.

## Checks
- GitHub on the pull request's head `49fcdc0`: "Agent change log" and "Commit emails" passed. "Agent PR checks" was still
  running at 06:04 UTC on 24 December, half an hour after its start, so its result is not known here.
- Lesson tester: finished, verdict FAIL, for guessable quizzes only. It found no wrong answer key.
- After the fixes, the product's lesson checker for construction, levels 1-2: exit code 0, no problem reported.
- Academy, skills and lesson editor unit tests, with the two academy folders of the senior tests: all 237 passed (time
  limit raised to 60 seconds from the command line, as this machine is slow). No test was changed.
- The full checks and the browser tests were not run here; the merge script runs them on this set combined with main.

## What was read
- All 26 lessons in full, in English and in Arabic, with every picture brief, exercise and diagram text; all 130 quiz
  questions; the practical tasks and the syllabus change.
- Facts were checked from the reviewer's own knowledge, without web sources.

## The tester's findings
- Joke or impossible quiz options in all 26 lessons: right, and fixed. Its drafts covered one question per lesson and
  partly padded the old options, so this review wrote its own for all 130 questions.
- Scaffold tag colours could not be confirmed: right. The lesson now says to read the tag and the site's own colour key.

## Findings and fixes (all made in this review)
1. Quiz rule: all 780 wrong options (English and Arabic counted separately) are now real beginner mistakes. The right
   answers no longer sit in one repeating order, and their length does not give them away. Five questions were reworded, some
   because they named their own answer.
2. Eye splash (safety): the lesson now says at least 20 minutes under clean running water, and why a short rinse, rubbing
   or covering the eye is wrong.
3. Asbestos and lead (safety): old textured ceilings, boards and joint compound may contain asbestos, which nobody can
   recognise by eye; the lesson had said to ask only "if dust looks fibrous". Old paint is tested for lead first.
4. Damp lesson: the exercise's unclear bleach warning now says never to mix bleach with any other cleaner.
5. Measuring lesson: unequal diagonals were corrected in the wrong direction, a sound level was described wrongly when
   turned end for end, and small errors were said to "vanish" over long spans. All three are put right.
6. Tiling: tiles are moved across the adhesive ridges; the Arabic said "opposite to" them. An electric wet saw needs a
   socket with a residual-current device. Hand cutters make little dust, not none.
7. Claims softened that were too certain: strength "halved", grout that "splits within months", falls from a low height
   "just as bad" as from a roof.
8. Arabic: "symptoms" for "wider" in the grout lesson, "scratches" for nail dents, "nails" and "screws" mixed up, a
   picture brief with tiles turned the wrong way, and several grammar slips.
9. Practicals: six tasks were marked on things they never asked for (gloves, eye splash, slip risk, furniture gap, shade
   mixing and others). Their notes now ask for them, and one asks for the same two photos as its photo list.
10. Syllabus: one Arabic word (screw dents).

## New mistakes to avoid
- Eye splash with cement: at least 20 minutes of clean running water, then urgent care; never "a rinse". [45]
- Asbestos cannot be recognised by eye: never "if it looks fibrous"; say to have it tested. [45]
- Unequal diagonals: push in the two corners at the ends of the longer one. [45]
- Tiles move across the ridges: عموديًا على الخطوط, never بعكس الخطوط. [45]
- Scaffold tag colours differ between sites: say to read the tag and the site's colour key. [45]
- A practical may only be marked on what its photos show or its instructions ask for. [45]

Usage: measured, in the cost log (CLAUDE-RUNS.csv); no estimate here, so that it is not counted twice.


VERDICT: APPROVED
