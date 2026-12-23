# Review: 39-lessons-agriculture-2, round 1 (agent pull request #20)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round. Done on
`cloud/sanad/39-lessons-agriculture-2/r1/fix` (the pull request's head `6868dfb` with main merged in), no helper.

## Checks
- "Agent change log" on the pull request's head: passed.
- "Agent PR checks": NEVER RAN for this pull request. It overlaps main in `AGENT-RUNS.md`, and GitHub does not start
  these checks for a pull request that cannot be merged cleanly. The overlap is resolved on this branch (both sides'
  rows kept). The merge script runs the same full checks on this set combined with main before it merges.
- The branch starts from the cleaned history, and only lesson files, the run log and `AGENT-RUNS.md` were changed.
- Lesson tester: `agent-tester/pr-20-39-lessons-agriculture-2.md`, 82 drafts, all matched their text.
- After the fixes, the content check for agriculture, level 2: 0 errors, 0 warnings.
- Academy, skills, lesson-editor, lesson-media and picture-slot unit tests (337): 20 failed in the first run, with the
  ones seen being 5-second time-outs on this small machine; all 337 passed when repeated with a 60-second limit.
- The full checks were not run here; those on GitHub decide.

## What was read
- All 25 lessons in full, in English and in Arabic, with every picture brief, exercise and diagram text.
- All 125 quiz questions with their answers and explanations. The set adds no practicals.

## Findings and fixes (all made in this review)
The tester's findings were right in substance and are all fixed, many in other words than its drafts. Facts were judged
from the tester's sources and this review's own knowledge, without new web searches.
1. Quiz rule: rewrote 272 wrong options (English and Arabic counted separately) that were absurd, unrelated or partly
   true, as real beginner mistakes. Answer keys unchanged; 13 right answers reworded, mostly for length. One question
   in the young-tree lesson (why not to rip a sucker off) and one in the substrate lesson were reworded too.
2. Sprinkler pipes: the English safety line said to carry long metal pipes upright, which is how people touch overhead
   power lines. It now says low and level, as the Arabic and the quiz did.
3. Old growing medium: the lesson sent medium with root rot, bacterial wilt or nematodes to the compost pile. It now
   says to bag it and take it away, and to compost only medium from healthy crops.
4. Bleach: the seedling lesson only warned against mixing cleaners "in closed rooms". It now says never to mix them.
5. Tubing cutter: a safety line asked to keep the blades closed while cutting; corrected.
6. Compost: added that a large pile can heat up enough to smoulder.
7. Facts: powdery mildew does not need wet leaves; only cantaloupe-type melons slip off the stem; ladybirds are
   predators but bees are pollinators; active decay "can harm seeds", without the overstated ammonia claim.
8. Quiz and exercise wording that did not fit: a question asked for "four" checks and listed five; the cash-flow exercise
   was called "three-season" but has six monthly columns; a warm egg, not a cool one, draws water in as it cools.
9. Arabic words that changed the meaning: spider mites were called spiders (which are helpful), sorghum was called maize
   fodder, hoes were called axes, rubber grommets were called skins, a root plug was called "puberty", cantaloupe was
   called watermelon, thread tape was called dental tape, and "re-entry period" was called "safety period". Also grammar
   and spelling, for example قُصّ for اقص.

Left as it is: pictures are still empty slots, as for every lesson set.

## Browser tests
Not run here. The merge script runs the full checks with every browser test on this set combined with main.

## New mistakes to avoid
- Long metal pipes near overhead wires are carried low and level, never upright. [39]
- Growing medium or plants with root disease never go to a small compost pile: bag them and take them away. [39]
- "Never mix bleach with other cleaners" holds everywhere, not only indoors. [39]
- Spider mites are الحلم (العنكبوت الأحمر) in Arabic; العناكب are helpful spiders. [39]
- A hoe is معزقة, not فأس; a rubber grommet is حلقة إحكام, not جلدة; sorghum is سورغم, not ذرة علفية. [39]

Usage: measured, in the cost log (CLAUDE-RUNS.csv); no estimate here, so that it is not counted twice.


VERDICT: APPROVED
