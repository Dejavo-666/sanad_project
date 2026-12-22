# Review: 38-lessons-agriculture-1, round 1 (agent pull request #7)

One Opus review by the owner's lesson flow of 20 December 2026: it fixes and approves, with no second round.
Started by the owner's main chat when the lesson tester finished (owner's standing ask), on Duet credit.

## Checks
- Agent change log (run 50855854943): passed, so the branch changed nothing outside the lessons, the syllabus and its run log.
- Agent PR checks (run 50855858324): failed only because the unit tests hit the 20-minute limit (exit 124); PR #6 ran its
  checks on GitHub at the same moment. Two of task 21's tests would also have failed: the agriculture syllabus adds six
  level 1-2 modules (`agri-l1-greenhouses-hydroponics`, `agri-l1-livestock-poultry`, `agri-l1-orchards-planning`,
  `agri-l2-greenhouses-soilless`, `agri-l2-livestock-poultry-care`, `agri-l2-orchards-economics`) with no practicals.
  Fixed in this review: 12 new practicals in `content/academy/practicals.json` (two per new module, English and Arabic,
  owner-level tasks taken from the lessons: tunnel cover check, soilless container, water and shade walk-round and
  feed-store check done from outside the fence, young-tree basin and mulch, one-week farm notebook, venting log,
  seedling tray, daily flock check sheet, bedding refresh, orchard floor weeding without weed killer, one-month cash
  flow sheet). Animal practicals never ask the learner to enter a pen with animals or handle them.
- Lesson tester (run 50855859088: 0.24 USD, 12 minutes): verdict FAIL with 34 problems and 1 addition, saved
  on main as [agent-tester/pr-7-38-lessons-agriculture-1.md](../../../agent-tester/pr-7-38-lessons-agriculture-1.md).
  Its 115 blind quiz answers all matched the key. Every finding is judged below.
- After the fixes, the product's own `scripts/academy/check.ts` (run here with Node's type stripping and the copy of
  zod 4.6.7 already on this machine, nothing installed): agriculture levels 1-2 PASS, 0 errors (the 8 warnings are the
  two task-09 starter lessons, left as the owner decided on 20 December); the whole academy: 0 errors and the same 68
  warnings as main. Full checks with every browser test: see "Browser tests".

## What was read
- The whole syllabus (`syllabus/agriculture.json`): all four levels, 20 modules, 100 lessons, every `requires` chain.
  It keeps every slug, level and module of `courses.json` and covers all 19 sub-fields. No change needed.
- All 23 new lessons in full, in English and in Arabic (text, order steps, compare, warnings, diagrams, terms, key
  points, exercises, every quiz and its explanations), and every picture brief (69 new slots).
- All 115 quiz questions, answered from the lesson and then read with only their options.

## Findings and fixes (all made in this review)
1. Quiz rule broken across the task, as the tester found (P4-P26): nearly every wrong option was a joke, an unrelated
   part or an impossible effect ("walls absorb feed dust", "pallets raise protein", "clay turns to sand", "wire
   thickens bark"). Rewrote 345 wrong options in English and 345 in Arabic (all 115 questions) as beliefs real
   beginners hold about the same thing (cut off the mouldy corner and feed the rest, rats cannot climb pallets, store
   chemicals on higher ground above the well, rinse hands with water if they look clean, wilting always means dry
   soil). Answer keys and positions unchanged; a few right answers reworded to even the lengths. The tester's
   length-balance counts were wrong (done by hand): every new lesson passed the balance check before and after.
2. `agri-farm-chemical-machine-awareness` (P1, unsafe): the exercise told the learner chemical jugs stay "far uphill
   from food and water". Now, in the exercise, the storage step and the text, both languages: locked, dry, vented,
   upright, in original containers, away from homes, food, feed and water, and never above or upslope of them. The PTO
   line (P27) now says a missing shield leaves the spinning shaft bare to catch clothing. Arabic used حصادة
   (harvester) for mower; now جزّازة. The storage picture is inside the cabinet with a gloved hand on the shelf edge
   and the bottle's front turned away (the tester's "unlabelled bottle" was rejected: the lesson teaches original
   containers).
3. `agri-crop-water-signs` (P3): the Arabic quiz had different options from the English in q2-q5; both now say the same
   in the same order. The safety line no longer reads like advice to work in peak heat; the picture shows the same
   soil at three moisture states, as its heading says.
4. `agri-animal-feed-storage-hygiene`: a hay stack that is hot inside or smells toasted, smoky or burning is not to be
   opened, dug into or moved; keep people and animals away, call the fire service from outside, never go into the
   barn (tester's question). Arabic gained "smoky" (S13), "dusty" and the garden-cleaner item; sacks in pictures are
   plain and unprinted (A1).
5. `agri-young-tree-watering-mulch` (fact 18): "summer sunscald" (the name of a winter bark injury) is now sunburn or
   sun scorch on the side facing harsh afternoon sun; "drip line" removed where it confused the root zone with the
   canopy edge. Arabic: no more "painful" cracks, axes are hand hoes.
6. `agri-poultry-coop-basics` (P33): litter goes on the coop floor indoors, and the roofed run is kept dry. The
   garbled boots line now says dedicated boots in the flock area and clean shoes when you leave; no eating or
   drinking while working with birds.
7. Picture briefs (P28-P31): no handwriting, seed packets, thermometer scale, printed receipts or scale dial in any
   picture; blank pages, plain paper seed envelopes, a plain louvred shade box, items turned away.
8. Facts and wording: perlite is expanded volcanic glass (P34), coir is not peat, straw does not burn roots, a
   "caterpillar tunnel" is walk-in height (now mini hoop tunnel), cabbage removed from the plant-level list, algae are
   plant-like organisms, the irrigation warning turns the water off and leaves pump wiring to a licensed electrician,
   gravity supply is "steady", not "clean". The garbled sowing sentence ("As a visual habit only when a packet is
   worn") is plain now.
9. Arabic fidelity in all 23 lessons: missing items restored from the English lists (children, pruning, hazard
   markers, bench liners, drawbar, frost protection, hail, weasels, rails and outward gate, horn work), wrong words
   fixed: فأس (axe) -> معزقة (hoe) in hand-tool safety, أساسيات -> أساسات (foundations), مقاوم للشمس -> مثبّت ضد
   الأشعة فوق البنفسجية (UV-stabilised), الديدان -> النيماتودا, العناكب -> العنكبوت الأحمر, غنم -> حصان where English
   says horse, يمنع طفو -> يمنع فيضان, and the goat in q2 is عنزة.

Left as they are (judged fine): the "which one is the defect" question type (now with realistic wrong options); the
side-tap water sample in the water-quality order block; the starter lessons' quiz warnings (owner, 20 December).
Rejected: the tester's quiz drafts S19-S244 as written (many still guessable from the options), its P2 (the Arabic
step already matched), and its gloved hand for desk writing.

## For the owner
- Nothing to decide. Both points from earlier reviews are settled on main since this pull request was opened: lesson
  briefs 41-57 now ask the writer for practicals, and unit tests get 40 minutes (the agent PR checks of #6 and #7 hit
  the old 20-minute limit).
- Branches you can delete: `claude/project-thread-4ffizp` (sanad_project) and `agent/38-lessons-agriculture-1` on the
  sanad-agents fork.

## Browser tests
GitHub run 50877658271 (branch `cloud/sanad/38-lessons-agriculture-1/r3/e2e`, this review merged with main after 36 and the
"practice tasks in every field" change): full checks with every browser test on phone, tablet and desktop, RESULT: PASSED (habit checks, typecheck, lint, every unit test, build, every browser test).
The same fixes before that merge passed too (run 50871864441: habit checks, typecheck, lint, every unit test, build,
every browser test). The run on the agent's lessons before these fixes (50865536597) failed 15 unit tests: task 21's
practical tests (the six new modules had none) and task 63's lesson-editor tests, which looked for the automotive lesson
`auto-main-car-parts` on the first page of "Pictures wanted"; agriculture now sorts first and pushed it off that page.
Those tests now ask for the automotive field (7 lines in 5 test files). The lint-warning comparison could not read
main's product in that job; this review changed only lesson JSON, practicals.json and one argument in those test calls.

## New mistakes to avoid
- Never tell learners to store farm chemicals "uphill": away from homes, food, feed and water, never above or upslope of them. [38]
- A picture brief must not name things that carry print or numbers (seed packets, labelled bottles, receipts, open notebooks, thermometers, scales); ask for plain, blank or turned-away ones. [38]
- A wrong quiz option that is partly true ("covers reduce evaporation") is not a wrong answer; pick beliefs that are false. [38]
- Do not call hot-climate bark sunburn "summer sunscald"; sunscald names a winter injury. [38]
- In Arabic farm lessons a hoe is معزقة (not فأس, an axe) and a mower is جزّازة (not حصادة, a harvester). [38]
- Arabic lesson text often drops one item of an English list; compare lists item by item. [38]

Run usage: model=claude-opus-5-5 tokens_in=~4500000 tokens_out=~150000 paid_by="Duet credit" minutes=~110 started="2026-12-21 18:05 UTC" queue_wait_min=0 (started on spawn)

VERDICT: APPROVED
