# Lesson tester findings, 38-lessons-agriculture-1, agent pull request #7

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=7 task=38-lessons-agriculture-1 head=3f71ca456780de28ebb6727324214e55a199b138 model=deepseek/deepseek-flash started=2026-12-21T17:17Z finished=2026-12-21T17:29Z queued=2026-12-21T17:16:58Z job_started=2026-12-21T17:17:04Z job_finished=2026-12-21T17:29:46Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=45 input=445735 output=82563 reasoning=134336 cache_read=14661120 cache_write=0 total=15323754 cost_usd=0.2410

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-21-38-lessons-agriculture-1-1.md (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json (added)
- projects/sanad/product/content/academy/syllabus/agriculture.json (added)

## Findings

# Lesson tester findings, sanad/38-lessons-agriculture-1, pull request #7, round 1

## Summary
All 23 new Level 1 agriculture lessons (46 English/Arabic files) and the 100-lesson syllabus are present and structurally sound; the text is generally accurate, safety-aware, free of critical numeric values, and Arabic is mostly faithful. The dominant problem is the quiz bank: nearly every question can be answered from its options alone, because wrong options are jokes, unrelated actions/parts, or impossible effects, and 15 lessons also break the longest/shortest balance rule. There is one unsafe English instruction (storing chemicals "uphill" from food/water), the Arabic quiz in `agri-crop-water-signs` differs from the English options, four picture briefs need small fixes, and four wording/translation details are low-level.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | high | projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json | exercise, step 3 | Tells the learner to explain why chemical jugs must stay "far uphill from food and water". Storing pesticides uphill of water or food lets spills/leaks run downhill into them. | Remove "uphill": say "far from food and water". Pesticide stores must be away from and never upslope of water sources or food. Draft S1 (and S2 fixes the Arabic step to match). |
| 2 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json | exercise, step 3 | Arabic step 3 only says to identify the locked place for fuels/cleaners/medicines; it omits the English instruction to "explain in three short sentences why chemical jugs must stay locked, upright, and in original containers far from food and water." Meaning differs from English. | Rewrite the Arabic step to match the corrected English step (draft S2). |
| 3 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json | quiz q2, q4, q5 (and slightly q3 B) | Arabic options do not match English: q2 B/C/D are different (e.g. "cools leaves to freezing", "water drops block sunlight"), q4 C/D differ and D is absurd ("clay turns to sand"), and q5 A/B/D differ and D is absurd ("trees absorb water through bark"). q4 C also changes "midday sun" to "morning heat". Rule: same options, same order, same meaning. | Replace q2/q4/q5 Arabic options (and q3 B) with faithful translations of the English options in the same order and length balance; drafts S34 (q1 length), S35–S38 (q2–q5). |
| 4 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json (and .ar.json) | quiz q1–q5 | Quiz guessable from options: q2 wrong C/D are absurd ("walls absorb feed dust", "pallets raise protein"), q3 B/C/D are good practices rather than "storage errors", q4 A/B/C are impossible/unrelated effects, q5 A/B/D are unrelated actions. Right answer is the shortest option in 4 questions (q1, q2, q4, q5; wrong in the claim of balanced quizzes). | Rewrite wrong options as plausible beginner misconceptions about feed storage and balance lengths; drafts S19–S23 (EN), S24–S28 (AR). |
| 5 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.en.json | quiz q1–q5 | All five questions can be answered from the options alone (q1 C vs opening valve to puddles/stripping leaves/mixing sand; q4 B vs obviously irrelevant options; q5 C "shallow roots in top layer" vs absurd alternatives). Right answer is the longest option in 3 questions (q1, q4, q5). (English options are otherwise plausible; Arabic mismatch is problem 3.) | Rewrite options with realistic competing explanations and balanced lengths; drafts S29, S31–S33 (EN; q2 already acceptable), S34–S38 (AR). |
| 6 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json (and .ar.json) | quiz q1–q5 | q1 wrong C/D are unrelated (grafted orchard saplings, indoor houseplants); q2 D absurd ("warms winter soil above peak summer"); q3 A/B/D absurd; q4 A/B/C absurd; q5 B/C/D dangerous/absurd. All five answerable from the options; right answer shortest in q1–q4 (4 questions). | Replace wrong options with plausible sowing/seed-handling misconceptions and balance lengths; drafts S39–S43 (EN), S44–S48 (AR). |
| 7 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json (and .ar.json) | quiz q1–q5 | Every question is answerable from the options alone because all wrong options are obviously dangerous or absurd (q1 walking under raised bucket; q2 bottles degrading/caps weakening spray; q3 stepping over shaft/tape around spinning steel; q4 chemical cabinet above feed/under drinking tap/beside lunch; q5 untrained beginner/visitors). Right answer shortest in q1, q3, q5 (3 questions). | Replace with plausible at-risk beliefs a beginner might hold while keeping the safety message; drafts S49–S53 (EN), S54–S58 (AR). |
| 8 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable because wrong options are jokes/unrelated (q1 shops asking proof / plastic raising salt / fees stopping fading; q2 stopping food spoiling / removing seed costs / fixing receipts; q3 stiff receipts / moisture restoring ink; q4 once-a-year estimate / loose scraps; q5 photos replacing tests / replacing chemical cabinets / guaranteeing prices). Right answer shortest in q1, q3, q4 (3). | Replace with plausible record-keeping misconceptions and balance lengths; drafts S59–S63 (EN), S64–S68 (AR). |
| 9 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.en.json (and .ar.json) | quiz q1–q5 | q1 answer is obvious (only warning behaviour among normal behaviours); q2 B/C/D absurd (medicines moulding hay, lowering airflow, stopping floats); q3 A/B/D absurd/dangerous; q4 A/B/C irrelevant; q5 A/C/D unrelated. All five answerable without the lesson. Right answer longest in q1, q3, q4 (3). | Replace wrong options with plausible animal-health misconceptions and balance lengths; drafts S69–S72 (EN), S73–S76 (AR). q1 already has realistic options and is unchanged. |
| 10 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.en.json (and .ar.json) | quiz q1–q5 | q1 A/B/D are good practices, not causes of crowding; q2 B/C/D are unrelated/absurd; q3 asks what to reject while three options are desirable traits; q4 A/C/D absurd; q5 A/B/D unsafe. All five answerable from wording/common sense. | Rewrite options as plausible orchard-site/sapling mistakes; drafts S77–S80 (EN; q5 already realistic and unchanged), S82–S86 (AR). |
| 11 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json (and .ar.json) | quiz q1–q5 | All five answerable from options: q1 only safe way to use double doors; q2 B only sensible effect, others absurd; q3 D only sensible thermometer placement; q4 A only sensible, others unrelated/absurd; q5 B only safe action. Right answer longest in q1–q4 (4 questions). | Rewrite wrong options as plausible entry/hygiene mistakes and balance lengths; drafts S87–S90 (EN), S91–S94 (AR); q1 unchanged (already realistic). |
| 12 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json (and .ar.json) | quiz q1–q5 | All five questions guessable: q1 B only sensible, others impossible effects; q2 D only sensible, others absurd; q3 A only sensible, others unrelated; q4 C only safe action; q5 B only relevant pair, others unrelated combinations. | Replace wrong options with plausible greenhouse-parts misconceptions; drafts S95–S99 (EN), S100–S104 (AR). |
| 13 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json (and .ar.json) | quiz q1–q5 | All five answerable from options: q1 B only safe, q2 C only sensible, q3 B only safe, q4 D only defect among benign signs, q5 A only sensible. Wrong options are absurd/unsafe. Right answer longest in q2, q4, q5 (3). | Rewrite wrong options as plausible hand-tool handling/sanitising misconceptions and balance lengths; drafts S105–S109 (EN), S110–S114 (AR). |
| 14 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 A only sensible, q2 C only sensible, q3 B only sensible, q4 D only sensible, q5 C only sensible; wrong options are impossible/unrelated (plants freeze, minerals form crystals, walls pull oxygen, basil turns woody, etc.). | Replace with plausible passive-hydroponics misconceptions; drafts S115–S119 (EN), S120–S124 (AR). |
| 15 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json (and .ar.json) | quiz q1–q5 | All five answerable from options: q1 B only suitable; q2 D only plausible (others freeze/mist/emitters); q3 A only sensible; q4 C only suitable; q5 A only sensible. Right answer longest in q1, q2, q5 (3). | Rewrite wrong options as realistic irrigation-choice misconceptions and balance lengths; drafts S125–S129 (EN), S130–S134 (AR). |
| 16 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 B only sensible, q2 D obvious threat, q3 A only cautious group, q4 C only safe check, q5 B only qualified people; wrong options absurd/unrelated/unsafe. Right answer shortest in q1, q4, q5 (3). | Rewrite options as plausible handling misconceptions and balance lengths; drafts S135–S139 (EN), S140–S144 (AR). |
| 17 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 D only sensible, q2 A only sensible, q3 C only sensible, q4 B only sensible, q5 A only sensible; wrong options are absurd (gravel trims hooves, shade eliminates latches, straw neutralises ammonia instantly, etc.). Right answer shortest in q2, q3, q5 (3). | Rewrite wrong options as plausible shelter/trough misconceptions and balance lengths; drafts S145–S149 (EN), S150–S154 (AR). |
| 18 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 C only suitable, q2 A only sensible, q3 D only sensible, q4 B only sensible, q5 A only sensible; wrong options are absurd/unsafe (boards on leaves, double plastic midday, rocks/anchors, etc.). | Rewrite wrong options with plausible low-tunnel misconceptions; drafts S155–S159 (EN), S160–S164 (AR). |
| 19 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 A only sensible, q2 C only sensible, q3 B only "never" location, q4 D only sensible, q5 B only hygienic action; wrong options absurd/unsafe/unrelated. | Rewrite wrong options as plausible poultry-housing misconceptions; drafts S165–S169 (EN), S170–S174 (AR). |
| 20 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 A only sensible, q2 C only sensible, q3 B only safe, q4 D only sensible, q5 B only safe; wrong options absurd/unrelated (lime salts, lifting water uphill, filtering bacteria, turning overflow to mist, etc.). | Rewrite wrong options as plausible rainwater misconceptions; drafts S175–S179 (EN), S180–S184 (AR). |
| 21 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json (and .ar.json) | quiz q1–q5 | q1 right option literally says "unrelated legume family" (gives itself away) and all others are nightshades; q2 A/C/D absurd; q3 B/C/D absurd; q5 A/C/D unsafe/absurd. q4 is a good real-crop question. Right answer longest in q2, q4, q5 (3). | Rewrite q1 options to remove giveaway wording; replace absurd wrong options in q2/q3/q5; balance lengths; drafts S185–S189 (EN), S190–S194 (AR). |
| 22 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json (and .ar.json) | quiz q1–q5 | All five answerable from options: q1 B only sensible, q2 A only sensible, q3 D only sensible, q4 C only sensible, q5 B only sensible; wrong options are absurd/unrelated (paths cooling clay, circles around muddy corner, earthworms, flipping subsoil, walking to press air out). | Replace with plausible bed-preparation misconceptions; drafts S195–S199 (EN), S200–S204 (AR). |
| 23 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 D only sensible, q2 B only sensible, q3 C only sensible, q4 A only sensible, q5 C only safe; wrong options absurd/unrelated (perlite replaces water, catches rain, coir turns to clay, washed coir stops sun drying rims, etc.). | Replace with plausible media/container misconceptions; drafts S205–S209 (EN), S210–S214 (AR). |
| 24 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 B only sensible, q2 C only sensible, q3 A only sensible, q4 D only sensible, q5 C only sensible; wrong options absurd/unrelated (roots boost flowers, lime from paths, sun hardens roots, etc.). Right answer longest in q1, q2, q4, q5 (4). | Replace with plausible transplanting misconceptions and balance lengths; drafts S215–S219 (EN), S220–S224 (AR). |
| 25 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 D only sensible, q2 B only safe, q3 C only sensible, q4 A only safe, q5 D only sensible; wrong options absurd/unsafe (open lids evaporate lime salts, dark covers kill all bacteria, lower petrol pump inside cistern, etc.). Right answer shortest in q2, q4, q5 (3). | Replace with plausible water-source misconceptions and balance lengths; drafts S225–S229 (EN), S230–S234 (AR). |
| 26 | medium | projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json (and .ar.json) | quiz q1–q5 | All five guessable: q1 B only sensible, q2 D only sensible, q3 A only sensible, q4 C only sensible, q5 A only sensible; wrong options absurd/unrelated (wire thickens bark, tie pushes emitters upward, guards cause waterlogging, etc.). | Replace with plausible young-tree care misconceptions; drafts S235–S239 (EN), S240–S244 (AR). |
| 27 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json and .ar.json | text block "Tractor blind spots..." | "Missing or broken plastic shaft shields catch loose clothing" says the shield catches clothing; it is the exposed spinning shaft that catches clothing. Arabic repeats the same wording. | Reword: "a missing or broken shield leaves the spinning shaft exposed to catch loose clothing, scarves, or hair". Drafts S3 (EN), S4 (AR). |
| 28 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json and .ar.json | order block "Tracking simple farm costs...", step 0 picture brief | Brief asks for "a hand writing neat handwritten lines across two simple columns" (and Arabic "يد تكتب سطورًا مرتبة") — this asks for visible text/writing inside the picture, against the picture rule. | Replace with a gloved hand pointing at blank ruled columns/pen resting, explicitly no readable writing in the picture. Drafts S5 (EN), S6 (AR). |
| 29 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json and .ar.json | order block pictures, step 0 brief | Brief includes "seed packets" sitting beside the notebook; seed packets normally carry printed text/brands, against the picture rule. | Ask for "plain unmarked paper seed envelopes" (Arabic equivalent). Drafts S7 (EN), S8 (AR). |
| 30 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json and .ar.json | image block "Clean uncluttered greenhouse aisle" (brief) | Brief shows a "shaded hanging thermometer post visible beside mid-row" (Arabic "ميزان حرارة مظلل"); a thermometer shows numbers, against the picture rule. | Ask for a "plain shaded dial gauge with no readable numbers". Drafts S9 (EN), S10 (AR). |
| 31 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json and .ar.json | order block, step 2 picture brief | Brief says "Close outdoor view of a sealed original agricultural bottle ... behind a cabinet shelf edge, wearing closed gloves..." — contradictory (outdoor vs cabinet shelf), missing a hand, and an "original" bottle implies a printed label/text. | Clarify: inside the shaded cabinet, a sealed plain unlabelled bottle on a dry spill tray, gloved hand resting on shelf edge not touching the cap, no text/symbols visible. Drafts S11 (EN), S12 (AR). |
| 32 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json | order block, step 0 | Arabic list of spoilage smells says "لا حامضة ولا متعفنة ولا ساخنة" (not sour, musty, or hot) but omits "smoky" from the English "never sour, musty, smoky, or hot". | Add "ولا مدخنة" to the Arabic sentence. Draft S13 (AR). |
| 33 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json and .ar.json | order block, step 3 | English says "Keep a dry absorbent floor litter layer outdoors under roof cover"; Arabic says only "تحت السقف" (under the roof), omitting "outdoors"; "outdoors under roof cover" is unclear (coop floor litter is indoors). | Reword both to cover the coop floor and the roofed run clearly: "Keep dry absorbent litter on the coop floor and in the roofed run...". Drafts S14 (EN), S15 (AR). |
| 34 | low | projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json | text block "Common soilless growing media compared", first paragraph | "Perlite is lightweight popped volcanic glass" is colloquial; horticultural sources say "expanded volcanic glass". | Change "popped" to "expanded" (Arabic "منتفخ" is fine). Draft S16. |

## Quiz answered blind
I answered every question from the lesson text and from the options as instructed; no answer key is wrong and every lesson uses all four positions (0–3). Details per lesson (matched key / total; mismatches are listed above):
- `agri-animal-feed-storage-hygiene`: 5/5 matched key; all 5 guessable from options (problem 4).
- `agri-crop-water-signs`: 5/5 matched key; all 5 guessable (problem 5); Arabic q2/q4/q5 options do not match English (problem 3).
- `agri-direct-sowing-field-crops`: 5/5 matched key; all 5 guessable (problem 6).
- `agri-farm-chemical-machine-awareness`: 5/5 matched key; all 5 guessable (problem 7).
- `agri-farm-notebook-simple-costs`: 5/5 matched key; all 5 guessable (problem 8).
- `agri-flock-herd-health-signs`: 5/5 matched key; all 5 guessable (problem 9).
- `agri-fruit-tree-site-spacing`: 5/5 matched key; all 5 guessable (problem 10).
- `agri-greenhouse-hygiene-entry`: 5/5 matched key; all 5 guessable (problem 11).
- `agri-greenhouse-structure-parts`: 5/5 matched key; all 5 guessable (problem 12).
- `agri-hand-tool-safety`: 5/5 matched key; all 5 guessable (problem 13).
- `agri-hydroponics-concepts-basics`: 5/5 matched key; all 5 guessable (problem 14).
- `agri-irrigation-methods-overview`: 5/5 matched key; all 5 guessable (problem 15).
- `agri-livestock-safety-boundaries`: 5/5 matched key; all 5 guessable (problem 16).
- `agri-livestock-water-shelter`: 5/5 matched key; all 5 guessable (problem 17).
- `agri-low-tunnels-basics`: 5/5 matched key; all 5 guessable (problem 18).
- `agri-poultry-coop-basics`: 5/5 matched key; all 5 guessable (problem 19).
- `agri-rainwater-harvesting-basics`: 5/5 matched key; all 5 guessable (problem 20).
- `agri-seasonal-crop-families`: 5/5 matched key; q1/q2/q3/q5 guessable, q4 is a fair knowledge question (problem 21).
- `agri-seedbed-preparation`: 5/5 matched key; all 5 guessable (problem 22).
- `agri-soilless-media-containers`: 5/5 matched key; all 5 guessable (problem 23).
- `agri-transplanting-seedlings`: 5/5 matched key; all 5 guessable (problem 24).
- `agri-water-sources-quality-basics`: 5/5 matched key; all 5 guessable (problem 25).
- `agri-young-tree-watering-mulch`: 5/5 matched key; all 5 guessable (problem 26).
No question tested pure memory of a sentence with no understanding, and no question had two correct keys; the failures are option guessability/absurdity and length balance.

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | agri-animal-feed-storage-hygiene.en, text "Recognising mould, heating..." | Damp tightly stacked hay self-heats and can catch fire; mouldy hay can poison animals | confirmed | https://en.wikipedia.org/wiki/Hay — "Hay baled before it is fully dry can produce enough heat to start a fire"; mould/rot spoils feed and causes illness. (General reference only; no safety values taken from it.) |
| 2 | agri-animal-feed-storage-hygiene.en, terms "Mould toxins" | Mould toxins are invisible and remain harmful beyond visible mould | confirmed | https://en.wikipedia.org/wiki/Mycotoxin — mycotoxins are toxic fungal metabolites, harmful in animal feed, resistant to cooking/freezing and decomposition. |
| 3 | agri-livestock-safety-boundaries.en, text "Blind spots, flight zones..." | Flight zone is the comfort bubble around livestock; point of balance near shoulder; wide-angle vision | confirmed (flight zone/vision); rear blind spot not directly checked | https://en.wikipedia.org/wiki/Flight_zone — defines flight zone, notes wide-angle vision and point of balance at shoulder; over-penetration causes panic/bolting. |
| 4 | agri-poultry-coop-basics.en, text "Airflow, dry shelter..." | High screened vents let warm moist air escape without chilling birds; warm air rises | confirmed | https://poultry.extension.org/articles/facilities/housing/ventilation-in-small-and-backyard-poultry-flock-housing/ — ventilation removes moisture, dust, odours; warm air rises; ridge/eave openings create natural ventilation. |
| 5 | agri-poultry-coop-basics.en, text/warning | Wash hands after birds/eggs/feeders, use dedicated boots, keep equipment outdoors | confirmed | https://www.cdc.gov/healthy-pets/about/backyard-poultry.html — wash hands after poultry/eggs/equipment; dedicated shoes kept outdoors; clean equipment outdoors; germs (Salmonella, Campylobacter, histoplasmosis) can spread to people. |
| 6 | agri-flock-herd-health-signs.en, warning | Zoonoses pass from animals/carcasses to people; hand hygiene and PPE; keep children/visitors safe | confirmed | https://www.osha.gov/agricultural-operations/hazards — zoonotic diseases from animals/products/manure; hand hygiene, PPE, isolation, vaccination, pest control. |
| 7 | agri-rainwater-harvesting-basics.en, text | First-flush diverter traps first dirty roof wash; tank needs lid/screen against mosquitoes | confirmed | https://en.wikipedia.org/wiki/Rainwater_harvesting — diverting initial runoff reduces contaminants; cisterns can be mosquito habitat so access must be prevented; rainwater requires treatment for drinking. |
| 8 | agri-rainwater-harvesting-basics.en, warning | Roof rainwater is not safe to drink without accredited treatment/testing | confirmed | https://rainwaterharvesting.tamu.edu — "Collected rainwater can be used in the home, but requires additional treatment." |
| 9 | agri-water-sources-quality-basics.en, warning; agri-rainwater-harvesting-basics.en | Cisterns/tanks/wells are confined-space drowning/asphyxiation hazards; never enter | confirmed | https://www.hse.gov.uk/confinedspace/introduction.htm — confined spaces carry fire, explosion, loss of consciousness, asphyxiation, drowning risks; avoid entry; trained persons and rescue arrangements required. |
| 10 | agri-farm-chemical-machine-awareness.en, text/warning | PTO shafts can entangle clothing; guards must be intact; ROPS/rollover risk; pesticide re-entry intervals and PPE | confirmed | https://www.osha.gov/agricultural-operations/hazards — PTOs catch clothing/hair, all shields stay in place, ROPS required, WPS covers PPE, training, restricted-entry intervals. |
| 11 | agri-soilless-media-containers.en, text | Perlite is lightweight expanded volcanic glass with low water retention | confirmed | https://en.wikipedia.org/wiki/Perlite — amorphous volcanic glass that expands when heated; horticultural use has high permeability and low water retention. |
| 12 | agri-soilless-media-containers.en, text | Coco coir comes from coconut husk, is a peat alternative; unwashed/poor coir can carry excess salts | confirmed | https://en.wikipedia.org/wiki/Coir — coir from coconut husk, peat substitute; coir pith can be high in sodium/potassium and needs buffering/washing; poorly sourced coir can have excess salts. |
| 13 | agri-transplanting-seedlings.en, text | Tomato stems root along buried stem; hold seedlings by a leaf not stem; leave gap around stem when mulching; harden off; grafted plants exist | confirmed | https://www.rhs.org.uk/vegetables/tomatoes/grow-your-own — lift seedlings by a leaf; plant tomatoes deeply so buried stem forms roots; leave gap around stem; acclimatise/harden off; grafted plants available. |
| 14 | agri-seasonal-crop-families.en, text | Nightshades include tomato, pepper, eggplant, potato; cucurbits include cucumber, squash, pumpkin, melon; brassicas include cabbage, cauliflower, broccoli, turnip, radish; legumes include beans/peas | confirmed | https://en.wikipedia.org/wiki/Solanaceae ; https://en.wikipedia.org/wiki/Cucurbitaceae ; https://en.wikipedia.org/wiki/Brassicaceae ; https://en.wikipedia.org/wiki/Fabaceae (family summaries list these crops). |
| 15 | agri-seasonal-crop-families.en, text | Legumes partner with root bacteria to enrich soil nitrogen | confirmed | https://en.wikipedia.org/wiki/Nitrogen_fixation — legumes form root nodules with rhizobia that fix atmospheric nitrogen; released when plant dies. |
| 16 | agri-fruit-tree-site-spacing.en, text | Cold night air pools in valley bottoms forming frost pockets harmful to blossoms | confirmed | https://en.wikipedia.org/wiki/Frost — radiation cooling makes ground-level air flow downhill and accumulate in valleys/hollows; "frost pocket" redirects there. |
| 17 | agri-irrigation-methods-overview.en, text | Drip delivers water to root zone and limits evaporation; surface/sprinkler/drip trade-offs including wind/evaporation | confirmed | https://www.fao.org/4/s8684e/s8684e00.htm — FAO training manual on surface (basin/furrow/border), sprinkler and drip irrigation and choosing a method; https://en.wikipedia.org/wiki/Drip_irrigation — drip places water directly in root zone and minimises evaporation. |
| 18 | agri-young-tree-watering-mulch.en, text/keyPoints/quiz q5 | Calls sunscald a "common summer injury" from harsh afternoon sun causing bark cracks | unclear / terminology differs | https://en.wikipedia.org/wiki/Sun_scald — defines sun scald as freezing of bark following high temperatures in winter (southwest injury), not summer scorch. Summer sunburn on young trunks is real in hot climates, but the lesson should not label it "summer" sunscald without distinguishing the two. |
| 19 | agri-greenhouse-structure-parts.en, text | Warm air rises and exits via ridge vents; side vents bring cooler air in (natural ventilation) | confirmed | https://poultry.extension.org/articles/facilities/housing/ventilation-in-small-and-backyard-poultry-flock-housing/ — warm air rises and holds moisture; ridge/eave openings create natural ventilation flow. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| 1 | agri-animal-feed-storage-hygiene.en/.ar, image and step-0 picture briefs | Say "plain unprinted burlap sacks" / "أكياس خيش بسيطة بلا كتابة" so no text/brand is drawn on the sacks. | Consistent with the picture rule (no text, brands or logos inside pictures). Drafts S17 (EN image brief), S18 (AR image brief). |

## Questions for the supervisor
- `agri-young-tree-watering-mulch`: the lesson calls sunscald a "summer injury" from afternoon sun; `https://en.wikipedia.org/wiki/Sun_scald` defines sun scald as winter bark freezing after sun-warmed bark, while summer sunburn is a separate hot-climate injury. Should the lesson say "sunburn/sunscald" or keep the local hot-climate usage? I left the wording unchanged pending your ruling.
- `agri-animal-feed-storage-hygiene`: is the "seek fire-safety help immediately before breaking [the hay stack] open" advice sufficient, or should it explicitly say call the fire service from outside and never enter the barn? I did not mark it as a problem.
- `agri-fruit-tree-site-spacing` q3 and similar "which is a defect/sign" questions: their wrong options are normal healthy features rather than mistakes, but they do test recognition. I flagged them because the right option is obvious from wording; tell me if you consider such recognition questions acceptable.
- `agri-poultry-coop-basics`: English "outdoors under roof cover" may have been intended for the outdoor run rather than coop litter; I drafted a wording that covers both, please confirm the intended meaning.
- `agri-water-sources-quality-basics` order step 3 still tells the learner to "draw a small clear jar or bucket sample ... from a safe side tap or dipper", while the exercise was changed to pure visual observation to satisfy the safety checker. Is drawing from a side tap intended to remain in the order block? (It is safe as written; I did not change it.)

## Lessons read
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.ar.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json: read in full
- projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.ar.json: read in full
- projects/sanad/product/content/academy/syllabus/agriculture.json: read in full
- projects/sanad/product/content/academy/courses.json (agriculture section): read for preserved slugs/levels/modules
- projects/sanad/agent-runs/2026-12-21-38-lessons-agriculture-1-1.md: read in full

## Lessons not read
- None of the 46 lessons changed in this pull request. (The two pre-existing starter lessons `agri-soil-texture-hand-test` and `agri-drip-irrigation-basics`, English and Arabic, were unchanged this round and were not read in full.)

## Checks not run
- `npx tsx scripts/academy/check.ts agriculture --levels 1` and `scripts/academy/content-checks.ts` (no commands allowed in this run).
- Any automated character-count check of quiz option lengths; my longest/shortest counts are by hand and should be re-run by the supervisor after applying drafts.

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes for sanad/38-lessons-agriculture-1, pull request #7

## Non-quiz edits (problems 1–2, 27–34 and one addition)

### S1: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, exercise step 3
Problem: P1
Old text:
```json
          "Explain in three short sentences why chemical jugs must stay locked, upright, and in original containers far uphill from food and water.",
```
New text:
```json
          "Explain in three short sentences why chemical jugs must stay locked, upright, and in original containers far from food and water.",
```
Why: Pesticides must not be stored upslope of food or water; "uphill" contradicts the safety rule.

### S2: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, exercise step 3
Problem: P2
Old text:
```json
          "حدّد المكان المقفل البعيد تمامًا حيث يُحفظ الوقود والمنظفات والبذور المعاملة والأدوية.",
```
New text:
```json
          "اشرح في ثلاث جمل قصيرة لماذا يجب أن تبقى عبوات الكيماويات مقفلة وقائمة داخل عبواتها الأصلية بعيدًا عن الطعام والماء.",
```
Why: Restores the English exercise instruction (explain why locked, upright, original containers, far from food and water) in Arabic.

### S3: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, text block "Tractor blind spots, rotating shafts, and rollover zones"
Problem: P27
Old text: "Missing or broken plastic shaft shields catch loose clothing, scarves, or hair in an instant."
New text: "A missing or broken shield leaves the spinning shaft exposed to catch loose clothing, scarves, or hair in an instant."
Why: The shield does not catch clothing; the exposed rotating shaft does.

### S4: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, text block "النقاط العمياء للجرار وأعمدة الإدارة الدوارة ومخاطر الانقلاب"
Problem: P27
Old text: "وأي غطاء بلاستيكي مفقود أو مكسور قد يلتقط الملابس الفضفاضة أو الوشاح أو الشعر في لحظة."
New text: "وأي غطاء بلاستيكي مفقود أو مكسور يكشف العمود الدوّار فتعلق به الملابس الفضفاضة أو الوشاح أو الشعر في لحظة."
Why: Same correction in Arabic: the exposed shaft, not the shield, catches clothing.

### S5: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json, order block "Tracking simple farm costs...", step 0 picture brief
Problem: P28
Old text:
```json
            "brief": "Close overhead shot of a hand writing neat handwritten lines across two simple columns inside a plain paper ledger book on a dry shaded table, pen resting beside folded supplier receipt.",
```
New text:
```json
            "brief": "Close overhead shot of a gloved hand pointing to two blank ruled columns in an open plain paper ledger book on a dry shaded table, a pen resting beside a folded plain receipt, no readable writing visible.",
```
Why: The picture rule forbids asking for text/writing inside a picture; blank columns and a pointing hand convey the idea without text.

### S6: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json, order block "تتبع تكاليف المزرعة البسيطة...", step 0 picture brief
Problem: P28
Old text:
```json
            "brief": "لقطة علوية قريبة ليد تكتب سطورًا مرتبة ضمن عمودين بسيطين داخل دفتر ورقي على طاولة خشبية مظللة جافة، مع قلم بجانب فاتورة مورد مطوية.",
```
New text:
```json
            "brief": "لقطة علوية قريبة ليد ترتدي قفازًا تشير إلى عمودين مسطرين فارغين داخل دفتر ورقي بسيط على طاولة خشبية مظللة جافة، مع قلم بجانب فاتورة بسيطة مطوية، دون أي كتابة مقروءة.",
```
Why: Same picture-rule fix in Arabic.

### S7: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json, order block "Mapping your beds by season and family", step 0 picture brief
Problem: P29
Old text:
```json
            "brief": "Overhead close shot of a plain open notebook resting on a wooden bench outdoors showing simple sketched rectangular bed outlines with coloured pencils, garden gloves and seed packets sitting beside the notebook.",
```
New text:
```json
            "brief": "Overhead close shot of a plain open notebook resting on a wooden bench outdoors showing simple sketched rectangular bed outlines with coloured pencils, garden gloves and plain unmarked paper seed envelopes beside the notebook.",
```
Why: Commercial seed packets normally carry printed text/brands; the picture brief must not ask for text or brands.

### S8: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json, order block "رسم خريطة أحواضك حسب الموسم والعائلة", step 0 picture brief
Problem: P29
Old text:
```json
            "brief": "لقطة علوية قريبة لدفتر ملاحظات بسيط مفتوح فوق مقعد خشبي في الخارج يعرض رسومات مستطيلة لأحواض الزراعة وأقلام تلوين وقفازات حديقة وعبوات بذور بجانبه.",
```
New text:
```json
            "brief": "لقطة علوية قريبة لدفتر ملاحظات بسيط مفتوح فوق مقعد خشبي في الخارج يعرض رسومات مستطيلة لأحواض الزراعة وأقلام تلوين وقفازات حديقة ومغلفات بذور ورقية بسيطة بلا كتابة بجانبه.",
```
Why: Same picture-rule fix in Arabic.

### S9: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json, image block "Clean uncluttered greenhouse aisle" (brief)
Problem: P30
Old text:
```json
        "brief": "Wide interior view down a neat sunlit plastic greenhouse walkway lined with healthy staked vegetable rows, woven weed mat clean and swept free of fallen leaves, shaded hanging thermometer post visible beside mid-row, dry path throughout.",
```
New text:
```json
        "brief": "Wide interior view down a neat sunlit plastic greenhouse walkway lined with healthy staked vegetable rows, woven weed mat clean and swept free of fallen leaves, a plain shaded dial gauge with no readable numbers hanging beside mid-row, dry path throughout.",
```
Why: A thermometer displays numbers; the picture rule forbids numbers inside pictures.

### S10: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.ar.json, image block "ممر بيت محمي نظيف وخالٍ من العوائق" (brief)
Problem: P30
Old text:
```json
        "brief": "لقطة داخلية واسعة على طول ممر بيت بلاستيكي مشمس ونظيف تحفه صفوف خضار صحية مدعّمة وبساط أرضي منسوج خالٍ من الأوراق الساقطة، ويظهر ميزان حرارة مظلل بجانب الصف.",
```
New text:
```json
        "brief": "لقطة داخلية واسعة على طول ممر بيت بلاستيكي مشمس ونظيف تحفه صفوف خضار صحية مدعّمة وبساط أرضي منسوج خالٍ من الأوراق الساقطة، وتظهر أداة قياس مظللة دائرية بلا أرقام مقروءة معلقة بجانب الصف.",
```
Why: Same picture-rule fix in Arabic.

### S11: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, order block "Identifying safe locked storage...", step 2 picture brief
Problem: P31
Old text:
```json
            "brief": "Close outdoor view of a sealed original agricultural bottle resting safely upright inside a dry plastic spill tray behind a cabinet shelf edge, wearing closed gloves not touching the cap.",
```
New text:
```json
            "brief": "Close view inside a shaded metal farm chemical cabinet of a sealed plain unlabelled bottle standing upright in a dry plastic spill tray, a gloved hand resting on the shelf edge without touching the cap, no text or symbols visible.",
```
Why: Fixes the outdoor/cabinet contradiction, supplies the missing hand, and avoids asking for a printed original label with text.

### S12: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, order block "تمييز التخزين المقفل الآمن...", step 2 picture brief
Problem: P31
Old text:
```json
            "brief": "لقطة خارجية قريبة لعبوة زراعية أصلية محكمة الإغلاق واقفة بثبات داخل صينية احتواء بلاستيكية جافة خلف رف خزانة مع قفاز مغلق لا يلمس الغطاء.",
```
New text:
```json
            "brief": "لقطة قريبة داخل خزانة كيماويات زراعية معدنية مظللة لعبوة بسيطة بلا ملصق محكمة الإغلاق واقفة داخل صينية احتواء بلاستيكية جافة، ويد ترتدي قفازًا تستند إلى حافة الرف دون لمس الغطاء، بلا نصوص أو رموز ظاهرة.",
```
Why: Same picture-rule/contradiction fix in Arabic.

### S13: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json, order block "فحص وتخزين التبن والأعلاف الواردة", step 0
Problem: P32
Old text:
```json
        "قبل التنزيل، تلمّس البالات أو الأكياس وتفقد رائحتها: للعلف السليم رائحة عشب أو حبوب زكية لا حامضة ولا متعفنة ولا ساخنة.",
```
New text:
```json
        "قبل التنزيل، تلمّس البالات أو الأكياس وتفقد رائحتها: للعلف السليم رائحة عشب أو حبوب زكية لا حامضة ولا متعفنة ولا مدخنة ولا ساخنة.",
```
Why: Adds the "smoky" warning sign present in the English text.

### S14: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json, order block "Arranging roosts, nest boxes, feeders, and drinkers cleanly", step 3
Problem: P33
Old text:
```json
        "Keep a dry absorbent floor litter layer outdoors under roof cover and plan simple raking and refresh days before dampness or sharp odour builds."
```
New text:
```json
        "Keep dry absorbent litter on the coop floor and in the roofed run, and plan simple raking and refresh days before dampness or sharp odour builds."
```
Why: Resolves the confusing "outdoors under roof cover" phrase and matches the intended coop/run litter care.

### S15: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json, order block "ترتيب المجاثم وصناديق البيض والمعالف والمشارب بنظافة", step 3
Problem: P33
Old text:
```json
        "حافظ على طبقة فرشة جافة ماصة تحت السقف وخطط لتقليبها وتجديدها دوريًا قبل تراكم الرطوبة أو الروائح النافذة."
```
New text:
```json
        "حافظ على فرشة جافة ماصة على أرضية القن وفي المسرح المسقوف، وخطط لتقليبها وتجديدها دوريًا قبل تراكم الرطوبة أو الروائح النافذة."
```
Why: Matches the clarified English step and adds the missing "outdoors/roofed run" idea.

### S16: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json, text block "Common soilless growing media compared"
Problem: P34
Old text: "Perlite is lightweight popped volcanic glass that looks like white pebbles;"
New text: "Perlite is lightweight expanded volcanic glass that looks like white pebbles;"
Why: Standard horticultural term is expanded (not "popped") volcanic glass (Wikipedia Perlite).

### S17: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json, image block "Tidy dry farm feed room layout" (brief)
Problem: addition
Old text:
```json
        "brief": "Medium interior photograph of a clean dry farm storage room showing sealed grain drums with clamped lids beside stacked burlap feed sacks lifted neatly onto a wooden pallet away from plaster walls, broom resting in dry corner, warm daylight from high screened window.",
```
New text:
```json
        "brief": "Medium interior photograph of a clean dry farm storage room showing sealed grain drums with clamped lids beside stacked plain unprinted burlap feed sacks lifted neatly onto a wooden pallet away from plaster walls, broom resting in dry corner, warm daylight from high screened window.",
```
Why: Prevents printed brands/text on feed sacks, keeping the picture within the picture rule.

### S18: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json, image block "ترتيب غرفة أعلاف مزرعة جافة ومرتبة" (brief)
Problem: addition
Old text:
```json
        "brief": "لقطة داخلية متوسطة لمخزن أعلاف مزرعة نظيف وجاف تُظهر براميل حبوب محكمة الأغطية بجانب أكياس علف مكدسة بانتظام فوق منصة خشبية بعيدًا عن الجدار مع مكنسة في الزاوية ونافذة علوية ذات شبك.",
```
New text:
```json
        "brief": "لقطة داخلية متوسطة لمخزن أعلاف مزرعة نظيف وجاف تُظهر براميل حبوب محكمة الأغطية بجانب أكياس خيش بسيطة بلا كتابة مكدسة بانتظام فوق منصة خشبية بعيدًا عن الجدار مع مكنسة في الزاوية ونافذة علوية ذات شبك.",
```
Why: Same picture-rule addition in Arabic.

## Quiz rewrites: agri-animal-feed-storage-hygiene

### S19: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json, quiz q1 (options)
Problem: P4
Old text:
```json
      "options": [
        "Scoop away the grey corner and feed the dry middle portion",
        "Spread the grain briefly in midday sun to kill the sour smell",
        "Discard the spoiled feed safely without giving it to stock",
        "Blend the damp corner evenly inside fresh clean poultry pellets"
      ],
```
New text:
```json
      "options": [
        "Scoop away the grey corner and feed the dry middle portion",
        "Spread the grain briefly in midday sun to kill the sour smell",
        "Discard the spoiled grain safely without giving it to stock",
        "Blend the damp corner evenly into fresh clean poultry pellets"
      ],
```
Why: Keeps the realistic wrong options; balances lengths so the right answer is no longer shortest.

### S20: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json, quiz q2 (options)
Problem: P4
Old text:
```json
      "options": [
        "Slats let open rain run underneath grain during winter storms",
        "Air gaps block damp wicking and expose rodent tracks early",
        "Dry walls absorb natural feed dust faster than wooden floors",
        "Pallets raise protein strength inside stored barley sacks"
      ],
```
New text:
```json
      "options": [
        "Slats let spilled water drain safely away beneath stored sacks",
        "Air gaps block damp wicking and expose rodent tracks early",
        "Wooden pallets keep the lowest sacks cooler than concrete floors",
        "Stacking sacks on pallets lifts feed above the reach of mice"
      ],
```
Why: Replaces absurd options with plausible beginner beliefs about pallets (drainage, cooling, keeping mice out).

### S21: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json, quiz q3 (options)
Problem: P4
Old text:
```json
      "options": [
        "Storing fuel cans or chemicals on shelves above open feed",
        "Keeping older clean sacks near the front of the pallet row",
        "Using sealed plastic lids clamped down after every feeding",
        "Sweeping spilled grains up cleanly beside wooden doorways"
      ],
```
New text:
```json
      "options": [
        "Storing fuel cans or chemicals on shelves above open feed",
        "Leaving opened sacks loosely folded instead of clamped shut",
        "Sweeping spilled grain only once a week from the floor",
        "Using one scoop for pellets and mineral supplements daily"
      ],
```
Why: All distractors are now real storage mistakes (pest/dust/hygiene/cross-contact) instead of good practices.

### S22: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json, quiz q4 (options)
Problem: P4
Old text:
```json
      "options": [
        "Rapid frost cracking along sturdy outdoor metal bale twine",
        "Sudden hardening of dry wood pallets below upper sack rows",
        "Immediate insect control across nearby ventilated grain drums",
        "Internal self-heating that can eventually ignite a barn fire"
      ],
```
New text:
```json
      "options": [
        "Slow fermentation that improves digestibility for dairy cows",
        "Deep cooling inside the bale that kills all mould spores",
        "A hard dry crust that protects the inner hay from damage",
        "Internal self-heating that can eventually ignite a barn fire"
      ],
```
Why: Replaces impossible effects with plausible beliefs about damp hay heating/fermentation.

### S23: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.en.json, quiz q5 (options)
Problem: P4
Old text:
```json
      "options": [
        "Sweeping spilled crumbs directly beneath wooden wall gaps",
        "Sealing airtight metal lids too tightly during hot weeks",
        "Old sacks sitting forgotten until insects or damp spoil them",
        "Fresh dry hay bales absorbing winter breeze from windows"
      ],
```
New text:
```json
      "options": [
        "New deliveries being used before older dry sacks are finished",
        "Wild birds choosing newer sacks stacked behind the old ones",
        "Old sacks sitting forgotten until insects or damp spoil them",
        "Damp from fresh grain soaking through into older dry sacks"
      ],
```
Why: All wrong options now describe plausible stock-rotation mistakes/beliefs about feed storage.

### S24: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json, quiz q1 (options)
Problem: P4
Old text:
```json
      "options": [
        "إزالة الزاوية الرمادية وإطعام الجزء الأوسط الجاف للقطيع",
        "فرد الحبوب قليلًا في شمس الظهيرة لإزالة الرائحة الحامضة",
        "إتلاف العلف الفاسد بأمان دون تقديمه للحيوانات أبدًا",
        "خلط الزاوية الرطبة بانتظام مع علف دواجن طازج نظيف"
      ],
```
New text:
```json
      "options": [
        "إزالة الزاوية الرمادية وإطعام الجزء الأوسط الجاف للقطيع",
        "فرد الحبوب قليلًا في شمس الظهيرة لإزالة الرائحة الحامضة",
        "إتلاف الحبوب الفاسدة بأمان دون تقديمها إلى الحيوانات",
        "خلط الزاوية الرطبة بالتساوي مع علف دواجن طازج ونظيف"
      ],
```
Why: Matches the corrected English options in order and length.

### S25: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json, quiz q2 (options)
Problem: P4
Old text:
```json
      "options": [
        "تسمح الشقوق بمرور المطر أسفل الحبوب في العواصف",
        "تمنع الرطوبة المتسربة وتكشف آثار القوارض مبكرًا",
        "تمتص الجدران الجافة غبار العلف أسرع من الخشب",
        "ترفع المنصات نسبة البروتين داخل أكياس الشعير"
      ],
```
New text:
```json
      "options": [
        "تسمح الشقوق بتصريف الماء المنسكب بأمان أسفل الأكياس",
        "تمنع فروق الهواء الرطوبة الصاعدة وتكشف آثار القوارض مبكرًا",
        "تحفظ المنصات الخشبية الأكياس السفلية أبرد من الأرضية الخرسانية",
        "يرفع التخزين على المنصات الأكياس عن متناول الفئران تمامًا"
      ],
```
Why: Mirrors the new English q2 options in order and meaning.

### S26: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json, quiz q3 (options)
Problem: P4
Old text:
```json
      "options": [
        "وضع الوقود أو الكيماويات على رفوف فوق العلف",
        "إبقاء الأكياس الأقدم السليمة في مقدمة المنصة",
        "إحكام الأغطية البلاستيكية بعد كل استخدام للعلف",
        "كنس الحبوب المتناثرة فورًا بجانب الأبواب الخشبية"
      ],
```
New text:
```json
      "options": [
        "تخزين عبوات الوقود أو الكيماويات على رفوف فوق العلف المفتوح",
        "ترك فوهات الأكياس مطوية بارتخاء بدل إحكام إغلاقها",
        "كنس الحبوب المتناثرة مرة واحدة أسبوعيًا من أرضية المخزن",
        "استخدام المغرفة نفسها للعلف الحبيبي والمكملات المعدنية"
      ],
```
Why: Mirrors the new English q3 options in order and meaning.

### S27: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json, quiz q4 (options)
Problem: P4
Old text:
```json
      "options": [
        "تشقق الصقيع السريع على خيوط ربط البالات المعدنية",
        "تصلب المنصات الخشبية الجافة أسفل صفوف الأكياس",
        "طرد الحشرات تلقائيًا من براميل الحبوب المجاورة",
        "سخونة داخلية ذاتية قد تشعل حريقًا في المخزن"
      ],
```
New text:
```json
      "options": [
        "تخمر بطيء يحسن قابلية الهضم لدى الأبقار الحلوب",
        "تبريد عميق داخل البالة يقتل جميع أبواغ العفن",
        "قشرة صلبة جافة تحمي التبن الداخلي من التلف",
        "سخونة داخلية ذاتية قد تشعل حريقًا في المخزن"
      ],
```
Why: Mirrors the new English q4 options in order and meaning.

### S28: projects/sanad/product/content/academy/lessons/agriculture/agri-animal-feed-storage-hygiene.ar.json, quiz q5 (options)
Problem: P4
Old text:
```json
      "options": [
        "كنس الفتات المتساقط مباشرة تحت فجوات الجدران",
        "إغلاق الأغطية المعدنية بإحكام شديد وقت الحر",
        "بقاء أكياس قديمة منسية حتى تفسدها الرطوبة والحشرات",
        "امتصاص بالات التبن الطازجة لنسمات الشتاء الباردة"
      ],
```
New text:
```json
      "options": [
        "استخدام التوريدات الجديدة قبل انتهاء الأكياس القديمة الجافة",
        "اختيار الطيور البرية للأكياس الجديدة خلف الأكياس القديمة",
        "بقاء الأكياس القديمة منسية حتى تفسدها الحشرات أو الرطوبة",
        "تسرب رطوبة الحبوب الطازجة إلى الأكياس القديمة الجافة"
      ],
```
Why: Mirrors the new English q5 options in order and meaning.

## Quiz rewrites: agri-crop-water-signs

### S29: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.en.json, quiz q1 (options)
Problem: P5
Old text:
```json
      "options": [
        "Open the irrigation valve right away until puddles form along the row",
        "Strip off lower leafy branches so remaining foliage gets more sun",
        "Check the plant again early the next morning to confirm leaves recover",
        "Mix dry coarse sand into the wet soil right beside the base of the stem"
      ],
```
New text:
```json
      "options": [
        "Open the irrigation valve right away until wide puddles form along the row",
        "Strip off lower leafy branches so the remaining foliage gets more direct sun",
        "Check the plant again early the next morning to confirm leaves recover",
        "Mix dry coarse sand into the wet soil right beside the base of the stem"
      ],
```
Why: Keeps the plausible options; balances lengths so the right answer is not the longest.

### S31: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.en.json, quiz q3 (options)
Problem: P5
Old text:
```json
      "options": [
        "The pale dusty crust along the sunny path beside the bed",
        "The shaded soil directly beneath a damp manifold joint",
        "The surface colour seen from far across the garden at noon",
        "A small soil pinch at root depth beside a typical row"
      ],
```
New text:
```json
      "options": [
        "The pale dusty crust along the sunny footpath running beside the bed",
        "The shaded soil directly beneath a damp leaking manifold joint",
        "The surface colour seen from far across the garden at midday",
        "A small soil pinch taken at root depth beside a typical crop row"
      ],
```
Why: Balances option lengths and makes the wrong locations clearly described.

### S32: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.en.json, quiz q4 (options)
Problem: P5
Old text:
```json
      "options": [
        "The whole bed needs extra irrigation time to soften the crust",
        "Poor local drainage or a dripping emitter is saturating that spot",
        "Plants in that patch show early heat droop from midday sun",
        "Cool shaded air is slowing leaf growth along the entire row"
      ],
```
New text:
```json
      "options": [
        "The whole bed needs extra irrigation time to soften the dry upper crust",
        "Poor local drainage or a dripping emitter is saturating that spot",
        "Plants in that patch show early heat droop from strong midday sun",
        "Cool shaded air is slowing leaf growth along the entire vegetable row"
      ],
```
Why: Lengthens plausible wrong options so the right answer is not the longest.

### S33: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.en.json, quiz q5 (options)
Problem: P5
Old text:
```json
      "options": [
        "Young seedlings transpire more water daily than full canopies",
        "Mature trees sit in deep clay layers that never dry in heat",
        "Shallow seedling roots sit in the top layer that dries out first",
        "Drip emitters release smaller drops beside young vegetable rows"
      ],
```
New text:
```json
      "options": [
        "Young seedlings transpire more water each day than mature full canopies",
        "Mature trees sit in deep clay layers that never dry out in summer heat",
        "Shallow seedling roots sit in the top layer that dries out first",
        "Drip emitters release smaller drops beside the young vegetable rows"
      ],
```
Why: Balances lengths so the right answer is not the longest.

### S34: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json, quiz q1 (options)
Problem: P5
Old text:
```json
      "options": [
        "فتح محبس الري فورًا حتى تتجمع البرك المائية بطول الصف بأكمله",
        "إزالة الأوراق السفلية كلها كي يصل مزيد من الشمس إلى الأوراق الباقية",
        "تفقد النبات مجددًا صباحًا للتأكد من استعادة الأوراق استقامتها",
        "خلط رمل خشن جاف داخل التربة الرطبة مباشرة بمحاذاة الساق الرئيسية"
      ],
```
New text:
```json
      "options": [
        "فتح محبس الري فورًا حتى تتجمع برك واسعة بطول الصف",
        "إزالة الأوراق السفلية كلها كي يصل مزيد من الشمس المباشرة إلى الأوراق الباقية",
        "تفقد النبات مجددًا في الصباح الباكر للتأكد من عودة الأوراق إلى استقامتها",
        "خلط رمل خشن جاف داخل التربة الرطبة مباشرة بمحاذاة الساق الرئيسية"
      ],
```
Why: Balances lengths and matches the English q1 wording.

### S35: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json, quiz q2 (options)
Problem: P3
Old text:
```json
      "options": [
        "امتلاء المسام بالماء يطرد الأكسجين فتتوقف الجذور عن العمل",
        "لأن الماء الزائد يغسل حبيبات الطين ويترك حصى عارية حول السيقان",
        "لأن التربة المبللة تبرد الأوراق إلى التجمد حتى في الطقس الدافئ المشمس",
        "لأن قطرات الماء تحجب ضوء الشمس عن الجذور الرئيسية أسفل الحوض"
      ],
```
New text:
```json
      "options": [
        "امتلاء المسام بالماء يطرد الأكسجين فتضعف الجذور وامتصاصها",
        "الماء الزائد يغسل المغذيات إلى ما تحت منطقة الجذور النشطة بسرعة",
        "قشرة السطح المبللة تعكس الحرارة نحو الأوراق السفلية",
        "التربة الرطبة تنضغط قرب الساق فتمنع الأوراق من الارتفاع"
      ],
```
Why: Faithful Arabic translation of the English q2 options, same order and answer position (0).

### S36: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json, quiz q3 (options)
Problem: P3
Old text:
```json
      "options": [
        "القشرة الباهتة المغبرة على الممر المشمس بمحاذاة الحوض المرتفع",
        "حافة الظل أسفل وصلة مسرّبة على خط التوزيع الفرعي مباشرة",
        "لون الطبقة السطحية الجافة عند النظر إليها من بعيد وقت الظهيرة",
        "عينة صغيرة مأخوذة من عمق الجذور بجانب صف نباتات ممثل للحوض"
      ],
```
New text:
```json
      "options": [
        "القشرة الباهتة المغبرة على الممر المشمس الممتد بمحاذاة الحوض",
        "التربة المظللة أسفل وصلة توزيع رطبة ترشح المياه",
        "لون الطبقة السطحية الجافة عند النظر إليها من بعيد وقت الظهيرة",
        "عينة صغيرة مأخوذة من عمق الجذور بجانب صف نباتات ممثل للحوض"
      ],
```
Why: Matches the English q3 options and answer position (3).

### S37: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json, quiz q4 (options)
Problem: P3
Old text:
```json
      "options": [
        "يحتاج الحوض كاملًا إلى مدة ري أطول لغسل القشرة الجافة عن السطح",
        "قد يوجد ضعف موضعي في الصرف أو نقاطة مسرّبة تبقي تلك البقعة مشبعة",
        "النباتات في تلك البقعة الرطبة تعاني من إجهاد حراري صباحي مبكر",
        "تحولت التربة تلقائيًا في تلك البقعة من طين لزج إلى رمل سريع الصرف"
      ],
```
New text:
```json
      "options": [
        "يحتاج الحوض كاملًا إلى مدة ري أطول بكثير لتليين القشرة العلوية الجافة",
        "قد يوجد ضعف موضعي في الصرف أو نقاطة مسربة تبقي تلك البقعة مشبعة",
        "النباتات في تلك البقعة تعاني من ذبول حراري مبكر تحت شمس الظهيرة",
        "الهواء البارد في الظل يبطئ نمو الأوراق على طول صف الخضار بأكمله"
      ],
```
Why: Removes impossible "soil turned to sand" and "morning heat" mismatch; mirrors English q4 options, answer stays 1.

### S38: projects/sanad/product/content/academy/lessons/agriculture/agri-crop-water-signs.ar.json, quiz q5 (options)
Problem: P3
Old text:
```json
      "options": [
        "لأن الأشتال تنمو دائمًا داخل جيوب من الطين الثقيل العميق حصرًا",
        "لأن الأشجار الكبيرة لا تمتص الرطوبة من جذورها خلال الفترات الحارة",
        "جذور الأشتال سطحية وتجف مع الطبقة العليا أولًا",
        "لأن الأشجار الكبيرة تمتص معظم ماءها اليومي مباشرة عبر اللحاء"
      ],
```
New text:
```json
      "options": [
        "لأن الأشتال الشابة تفقد ماءً أكثر يوميًا من الأغطية الناضجة الكاملة",
        "لأن الأشجار الناضجة في طبقات طين عميقة لا تجف في حر الصيف",
        "لأن جذور الأشتال السطحية تقع في الطبقة العليا التي تجف أولًا",
        "لأن نقاطات الري تطلق قطرات أصغر بجانب صفوف الخضار الفتية"
      ],
```
Why: Faithful translation of English q5 options; removes absurd "water through bark", answer stays 2.

## Quiz rewrites: agri-direct-sowing-field-crops

### S39: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json, quiz q1 (options)
Problem: P6
Old text:
```json
      "options": [
        "Slow warm-season nightshades such as peppers, eggplants, and tomatoes",
        "Taproot crops such as carrots, radishes, turnips, and beets",
        "Grafted orchard fruit saplings selected for disease-prone clay land",
        "Indoor ornamental houseplants grown inside shaded hanging baskets"
      ],
```
New text:
```json
      "options": [
        "Slow warm-season crops such as peppers, eggplants, and tomatoes",
        "Taproot crops such as carrots, radishes, turnips, and garden beets",
        "Brassica seedlings such as cabbage, broccoli, and cauliflower",
        "Delicate flowers and herbs started in protected nursery seed trays"
      ],
```
Why: Replaces orchard saplings/houseplants with plausible transplanted crops; right answer stays 1.

### S40: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json, quiz q2 (options)
Problem: P6
Old text:
```json
      "options": [
        "It pushes loose fine clay particles down toward deeper subsoil layers",
        "It keeps later gentle watering from washing light seeds into clumps",
        "It removes the need to cover the seeds with any loose garden soil",
        "It warms cold winter soil above peak summer sprouting temperatures"
      ],
```
New text:
```json
      "options": [
        "It helps fine soil settle so surface crusting becomes less likely later",
        "It keeps later gentle watering from washing light seeds into clumps",
        "It removes the need to cover the seeds with any loose garden soil",
        "It raises soil temperature around the seed so sprouts emerge faster"
      ],
```
Why: Replaces impossible options with plausible seedling-bed beliefs; answer stays 1.

### S41: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json, quiz q3 (options)
Problem: P6
Old text:
```json
      "options": [
        "Wait until every plant reaches mature flowering height in mid-season",
        "Leave it in place permanently so watering stays unnecessary in heat",
        "Lift it right after green sprouts push up through the soil surface",
        "Remove it before sowing so seeds receive bright noon sunlight first"
      ],
```
New text:
```json
      "options": [
        "Wait until plants reach mature flowering height in mid-season",
        "Leave the cover permanently in place so watering becomes unnecessary",
        "Lift it right after green sprouts push up through the soil surface",
        "Remove it before sowing so seeds receive bright noon sunlight first"
      ],
```
Why: Balances lengths while keeping plausible misconceptions; answer stays 2.

### S42: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json, quiz q4 (options)
Problem: P6
Old text:
```json
      "options": [
        "Apply extra irrigation bursts to stretch the crowded taproots downward",
        "Pour dry builder's sand between sprouts so stems stiffen faster",
        "Dig up the entire crowded cluster and replant every sprout singly",
        "Thin extra sprouts gently early so spaced plants develop cleanly"
      ],
```
New text:
```json
      "options": [
        "Apply extra irrigation bursts to stretch crowded taproots downward",
        "Pour dry builder's sand between sprouts so stems stiffen faster",
        "Dig up the entire crowded cluster and replant every sprout singly by hand",
        "Thin out extra sprouts gently and early so spaced plants develop cleanly"
      ],
```
Why: Keeps plausible reactions; balances lengths so the right answer is not shortest/longest outlier.

### S43: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.en.json, quiz q5 (options)
Problem: P6
Old text:
```json
      "options": [
        "Wear gloves, seal packets away from food, and wash hands afterwards",
        "Rinse off the coloured coating in a kitchen sink before sowing them",
        "Mix any leftover coated seeds lightly into backyard poultry grain",
        "Store opened coated bags beside dry herbs on a shaded pantry shelf"
      ],
```
New text:
```json
      "options": [
        "Wear gloves, seal packets away from food, and wash hands after sowing",
        "Rinse off the coloured protective coating in a kitchen sink before sowing them",
        "Mix any leftover coated seeds lightly into backyard poultry grain",
        "Store opened coated bags beside dry herbs on a shaded pantry shelf"
      ],
```
Why: Balances lengths; distracting mistakes remain realistic.

### S44: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.ar.json, quiz q1 (options)
Problem: P6
Old text:
```json
      "options": [
        "الباذنجانيات البطيئة كالفلفل والطماطم",
        "المحاصيل الجذرية كالجزر والفجل والشمندر",
        "شتلات الفاكهة المطعمة للأراضي الطينية الصعبة",
        "نباتات الزينة الداخلية في سلال معلقة مظللة"
      ],
```
New text:
```json
      "options": [
        "المحاصيل الدافئة البطيئة كالفلفل والباذنجان والطماطم",
        "المحاصيل الجذرية كالجزر والفجل واللفت والشمندر",
        "شتلات الصليبيات كالملفوف والبروكلي والقرنبيط",
        "الأزهار والأعشاب الدقيقة التي تبدأ في صواني مشتل محمية"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S45: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.ar.json, quiz q2 (options)
Problem: P6
Old text:
```json
      "options": [
        "يدفع حبيبات الطين الناعمة نحو التربة التحتية",
        "يمنع الري اللطيف من جرف البذور وتكتلها",
        "يلغي الحاجة لتغطية البذور بأي تربة مفككة",
        "يرفع حرارة التربة الشتوية لمستوى حر الصيف"
      ],
```
New text:
```json
      "options": [
        "يساعد التربة الناعمة على الاستقرار فيقل احتمال تشكل القشرة لاحقًا",
        "يمنع الري اللطيف اللاحق من جرف البذور الخفيفة وتكتلها",
        "يلغي الحاجة إلى تغطية البذور بأي تربة حديقة مفككة",
        "يرفع حرارة التربة حول البذرة فتخرج البادرات أسرع"
      ],
```
Why: Mirrors the new English q2 options; answer stays 1.

### S46: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.ar.json, quiz q3 (options)
Problem: P6
Old text:
```json
      "options": [
        "الانتظار حتى تصل النباتات لمرحلة الإزهار",
        "تركه دائمًا كي يصبح الري غير ضروري بالحر",
        "رفعه فور بروز البادرات الخضراء من سطح التربة",
        "إزالته قبل البذر لتتعرض البذور للشمس أولًا"
      ],
```
New text:
```json
      "options": [
        "الانتظار حتى تصل النباتات إلى مرحلة الإزهار في منتصف الموسم",
        "ترك الغطاء في مكانه دائمًا كي يصبح الري غير ضروري",
        "رفعه فور بروز البادرات الخضراء من سطح التربة",
        "إزالته قبل البذر لتتعرض البذور لشمس الظهيرة الساطعة"
      ],
```
Why: Matches the new English q3 options; answer stays 2.

### S47: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.ar.json, quiz q4 (options)
Problem: P6
Old text:
```json
      "options": [
        "زيادة دفعات الري لدفع الجذور المتزاحمة إلى التمدد عميقًا",
        "نثر رمل بناء جاف بين البادرات لتصبح السيقان أصلب سريعًا",
        "اقتلاع الكتلة المتزاحمة كاملة وإعادة غرس كل بادرة وحدها",
        "خف البادرات الزائدة بلطف مبكرًا لتنمو المتبقية جيدًا"
      ],
```
New text:
```json
      "options": [
        "زيادة دفعات الري لدفع الجذور المتزاحمة إلى التمدد عميقًا",
        "نثر رمل بناء جاف بين البادرات لتصبح السيقان أصلب سريعًا",
        "اقتلاع الكتلة المتزاحمة كاملة وإعادة غرس كل بادرة يدويًا",
        "خفّ البادرات الزائدة بلطف مبكرًا لتنمو المتبقية بنظافة"
      ],
```
Why: Matches the new English q4 options; answer stays 3.

### S48: projects/sanad/product/content/academy/lessons/agriculture/agri-direct-sowing-field-crops.ar.json, quiz q5 (options)
Problem: P6
Old text:
```json
      "options": [
        "ارتداء قفازات وحفظ العبوة بعيدًا عن الطعام وغسل اليدين",
        "شطف الطبقة الملونة داخل حوض المطبخ قبل بذرها في الحوض",
        "خلط البذور المطلية المتبقية بكمية قليلة مع علف الدواجن",
        "تخزين الأكياس المفتوحة بجانب الأعشاب الجافة على رف المؤونة"
      ],
```
New text:
```json
      "options": [
        "ارتداء قفازات وحفظ العبوات بعيدًا عن الطعام وغسل اليدين بعد البذر",
        "شطف الطبقة الملونة الواقية داخل حوض المطبخ قبل بذرها في الحوض",
        "خلط البذور المطلية المتبقية بكمية قليلة مع علف الدواجن",
        "تخزين الأكياس المفتوحة بجانب الأعشاب الجافة على رف المؤونة"
      ],
```
Why: Matches the new English q5 options; answer stays 0.

## Quiz rewrites: agri-farm-chemical-machine-awareness

### S49: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, quiz q1 (options)
Problem: P7
Old text:
```json
      "options": [
        "Walk swiftly beneath the bucket to clear loose fallen straw",
        "Climb onto the fender quietly to look at dashboard gauges",
        "Stay completely outside the area beneath the raised bucket",
        "Rest wooden planks against the tyre beside hydraulic hoses"
      ],
```
New text:
```json
      "options": [
        "Walk under the raised bucket to clear loose fallen straw quickly",
        "Climb onto the rear fender to check the dashboard gauges",
        "Stay completely outside the whole area beneath the raised bucket",
        "Stand right beside the raised bucket to inspect the hydraulic hoses"
      ],
```
Why: Replaces odd "planks against tyre" with a plausible dangerous inspection action; right answer stays 2.

### S50: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, quiz q2 (options)
Problem: P7
Old text:
```json
      "options": [
        "Someone could mistake it for a drink and risk bad poisoning",
        "Clear plastic soda bottles degrade inside shaded locked sheds",
        "Drinking bottle caps weaken spray strength in cool storage",
        "Unmarked containers confuse irrigation pumps along drip rows"
      ],
```
New text:
```json
      "options": [
        "Someone could mistake it for a drink and be badly poisoned",
        "Plastic drink bottles let sunlight spoil the concentrate faster",
        "Drinking bottle caps let the concentrate evaporate in storage",
        "Soda bottles react with concentrate and lose their printed labels"
      ],
```
Why: Replaces unrelated effects with plausible container worries; fixes awkward "risk bad poisoning"; answer stays 0.

### S51: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, quiz q3 (options)
Problem: P7
Old text:
```json
      "options": [
        "Tie loose scarves back securely and step carefully over it",
        "Stop use now and call a mechanic to fit a guard",
        "Keep running slowly until completing the dry afternoon row",
        "Wrap ordinary thin tape tightly around the spinning steel"
      ],
```
New text:
```json
      "options": [
        "Tie loose clothing and finish the row slowly at reduced engine speed",
        "Stop use now and call a mechanic to fit a guard",
        "Keep working slowly until the row ends, then replace the shield",
        "Wrap strong tape around the cracked shield to finish the job"
      ],
```
Why: Plausible unsafe shortcuts replace obviously absurd ones; answer stays 1; lengths balanced.

### S52: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, quiz q4 (options)
Problem: P7
Old text:
```json
      "options": [
        "Directly above open grain bins inside the dry feed store",
        "Underneath the outdoor tap feeding household drinking lines",
        "Beside the shaded bench where workers eat morning lunches",
        "Dry, vented, locked space far from wells, feed, and homes"
      ],
```
New text:
```json
      "options": [
        "In an unlocked dry cupboard above the open grain feed bins",
        "Under the outdoor tap that feeds household drinking lines",
        "On a shaded bench beside the workers' morning lunch table",
        "In a dry, vented, locked cabinet far from wells, feed, and homes"
      ],
```
Why: Keeps realistic bad locations and balances lengths; answer stays 3.

### S53: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.en.json, quiz q5 (options)
Problem: P7
Old text:
```json
      "options": [
        "Trained operators with the licence and safety gear",
        "Any beginner following a short recipe shared by a neighbour",
        "Seasonal helpers wearing ordinary cloth shirts and sandals",
        "Anyone visiting a greenhouse once rain stops on dry days"
      ],
```
New text:
```json
      "options": [
        "Trained operators with the licence and safety gear",
        "Farm workers who have watched spraying done many times",
        "Growers who have read the product label carefully",
        "Seasonal helpers wearing long sleeves and rubber boots"
      ],
```
Why: Wrong options are plausible beliefs about who is ready; answer stays 0.

### S54: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, quiz q1 (options)
Problem: P7
Old text:
```json
      "options": [
        "المرور سريعًا تحت الدلو لإزالة القش المتساقط",
        "الصعود بهدوء على الرفرف لتفقد لوحة العدادات",
        "البقاء تمامًا خارج المنطقة أسفل الدلو المرفوع",
        "إسناد ألواح خشبية على الإطار قرب الخراطيم"
      ],
```
New text:
```json
      "options": [
        "المرور سريعًا تحت الدلو المرفوع لإزالة القش المتساقط",
        "الصعود على الرفرف الخلفي لتفقد لوحة العدادات",
        "البقاء تمامًا خارج المنطقة الواقعة أسفل الدلو المرفوع",
        "الوقوف ملاصقًا للدلو المرفوع لفحص الخراطيم الهيدروليكية"
      ],
```
Why: Mirrors the new English q1 options; answer stays 2.

### S55: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, quiz q2 (options)
Problem: P7
Old text:
```json
      "options": [
        "قد يُظن أنه شراب فيسبب تسممًا خطيرًا مفاجئًا",
        "تذوب قوارير البلاستيك سريعًا داخل المخزن المقفل",
        "تُضعف أغطية الشرب مفعول الرش أثناء التخزين البارد",
        "تربك القوارير غير المكتوبة مضخات الري بالتنقيط"
      ],
```
New text:
```json
      "options": [
        "قد يظن أحدهم أنه شراب فيتسمم به تسممًا خطيرًا",
        "قوارير المشروبات البلاستيكية تفسد المحلول أسرع تحت الشمس",
        "أغطية قوارير الشرب تسمح للمحلول بالتبخر أثناء التخزين",
        "قوارير الصودا تتفاعل مع المحلول فتضيع ملصقاتها المطبوعة"
      ],
```
Why: Mirrors the new English q2 options; answer stays 0.

### S56: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, quiz q3 (options)
Problem: P7
Old text:
```json
      "options": [
        "شد الأوشحة جيدًا والخطو بحذر فوق العمود الدائر",
        "إيقاف العمل فورًا واستدعاء ميكانيكي لاستبدال الواقي",
        "الاستمرار ببطء حتى إنهاء آخر صف في المساء الجاف",
        "لف شريط لاصق عادي بإحكام حول المعدن الدائر"
      ],
```
New text:
```json
      "options": [
        "شد الملابس الفضفاضة وإنهاء الصف ببطء وسرعة محرك أقل",
        "إيقاف العمل فورًا واستدعاء ميكانيكي لتركيب واقٍ سليم",
        "مواصلة العمل ببطء حتى نهاية الصف ثم تبديل الواقي",
        "لف شريط لاصق قوي حول الواقي المشقوق لإكمال العمل"
      ],
```
Why: Mirrors the new English q3 options; answer stays 1.

### S57: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, quiz q4 (options)
Problem: P7
Old text:
```json
      "options": [
        "فوق براميل الحبوب المفتوحة داخل مخزن الأعلاف",
        "تحت الصنبور الخارجي المغذي لشبكة شرب المنزل",
        "بجانب المقعد المظلل لتناول طعام العمال صباحًا",
        "مكان جاف مهوى ومقفل بعيدًا عن الآبار والسكن"
      ],
```
New text:
```json
      "options": [
        "في خزانة جافة غير مقفلة فوق براميل الحبوب المفتوحة في مخزن الأعلاف",
        "تحت الصنبور الخارجي المغذي لشبكة شرب المنزل",
        "على مقعد مظلل بجانب طاولة طعام العمال الصباحي",
        "في خزانة جافة مهواة ومقفلة بعيدًا عن الآبار والأعلاف والسكن"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S58: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-chemical-machine-awareness.ar.json, quiz q5 (options)
Problem: P7
Old text:
```json
      "options": [
        "مشغلون مدربون يحملون ترخيصًا ومعدات وقاية كاملة",
        "أي مبتدئ يتبع وصفة قصيرة سمعها من أحد الجيران",
        "مساعدون موسميون بملابس قماشية عادية وصنادل",
        "أي زائر يدخل البيت المحمي عقب توقف المطر جفافًا"
      ],
```
New text:
```json
      "options": [
        "مشغلون مدربون يحملون ترخيصًا ومعدات الوقاية اللازمة",
        "عمال مزارع شاهدوا عمليات الرش مرات كثيرة من قبل",
        "مزارعون قرأوا ملصق المنتج بعناية قبل الاستخدام",
        "مساعدون موسميون يرتدون أكمامًا طويلة وأحذية مطاطية"
      ],
```
Why: Mirrors the new English q5 options; answer stays 0.

## Quiz rewrites: agri-farm-notebook-simple-costs

### S59: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json, quiz q1 (options)
Problem: P8
Old text:
```json
      "options": [
        "Shops ask for proof before refilling clean pipes",
        "Small plastic items raise salt risk in dry beds",
        "Writing fees stops slips from fading in sun",
        "Small costs add up and hide real expenses"
      ],
```
New text:
```json
      "options": [
        "Small purchases are the only costs worth recording in a notebook",
        "Repeated small purchases usually cost less over a whole season",
        "Recording each small trip keeps paper receipts from fading",
        "Many small costs add up and hide the true expense of a crop"
      ],
```
Why: Replaces absurd options with plausible record-keeping misconceptions; answer stays 3; lengths balanced.

### S60: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json, quiz q2 (options)
Problem: P8
Old text:
```json
      "options": [
        "It keeps real harvest output visible alongside true cash income",
        "It stops kitchen food from spoiling inside ventilated crates",
        "It removes the need to record seed costs at planting time",
        "It turns faded thermal receipts readable during dry months"
      ],
```
New text:
```json
      "options": [
        "It keeps real harvest output visible alongside true cash income",
        "It shows which vegetables the household liked eating most",
        "It keeps home food separate so market sales look more profitable",
        "It replaces the need to keep receipts for small seed purchases"
      ],
```
Why: Plausible alternatives replace unrelated effects; answer stays 0.

### S61: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json, quiz q3 (options)
Problem: P8
Old text:
```json
      "options": [
        "Heavy ink marks transfer onto nearby nursery tags",
        "Heat and damp fade print, erasing cost proof",
        "Receipts turn stiffer so folders stay organised",
        "Moisture restores old faded totals back to black"
      ],
```
New text:
```json
      "options": [
        "Ink soaks into the paper and makes the totals darker over time",
        "Heat and damp fade the printed figures, erasing your cost proof",
        "Damp causes the paper to curl but leaves the figures readable",
        "Sunlight strengthens the print so totals stay readable longer"
      ],
```
Why: Replaces impossible effects with plausible beliefs about receipts; answer stays 1.

### S62: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json, quiz q4 (options)
Problem: P8
Old text:
```json
      "options": [
        "Estimating all totals once a year right after summer harvest",
        "Recording only large equipment repairs while skipping small work",
        "Writing brief dated lines right after work or purchases finish",
        "Keeping notes solely on loose scraps scattered across sheds"
      ],
```
New text:
```json
      "options": [
        "Writing a full summary from memory at the end of each season",
        "Recording only large expenses and main harvests to save time",
        "Writing brief dated lines right after work or purchases finish",
        "Copying rough notes into one clean page at the end of each month"
      ],
```
Why: Plausible competing habits replace obvious bad habits; answer stays 2.

### S63: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.en.json, quiz q5 (options)
Problem: P8
Old text:
```json
      "options": [
        "Photos eliminate the need for soil or laboratory water tests",
        "Clear images replace locked chemical cabinets inside barns",
        "Snapshots guarantee high market prices before crops ripen",
        "They show how crop symptoms changed clearly over real days"
      ],
```
New text:
```json
      "options": [
        "Photos replace the need to write dates beside each field note",
        "Photos let you skip recording weather and irrigation details",
        "Snapshots make faded receipts readable again without keeping originals",
        "They show how crop symptoms changed clearly across real dated days"
      ],
```
Why: Replaces absurd claims with plausible overestimates of photo records; answer stays 3.

### S64: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json, quiz q1 (options)
Problem: P8
Old text:
```json
      "options": [
        "تشترط المحلات إثبات الشراء قبل تنظيف الأنابيب",
        "ترفع الوصلات البلاستيكية ملوحة الأحواض الجافة",
        "يمنع التدوين بهتان الفواتير تحت ضوء الشمس",
        "تتراكم النفقات الصغيرة وتخفي التكلفة الحقيقية"
      ],
```
New text:
```json
      "options": [
        "المشتريات الصغيرة هي التكاليف الوحيدة الجديرة بالتدوين في الدفتر",
        "المشتريات الصغيرة المتكررة تكلف عادة أقل خلال الموسم كله",
        "تدوين كل رحلة صغيرة يمنع الفواتير الورقية من البهتان",
        "تتراكم النفقات الصغيرة فتحجب التكلفة الحقيقية للمحصول"
      ],
```
Why: Mirrors the new English q1 options; answer stays 3.

### S65: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json, quiz q2 (options)
Problem: P8
Old text:
```json
      "options": [
        "يُظهر الإنتاج الكلي واضحًا بجانب النقد الحقيقي",
        "يمنع تلف غذاء المطبخ داخل الصناديق المهواة",
        "يلغي الحاجة إلى تسجيل تكاليف البذور عند البذر",
        "يعيد وضوح الفواتير الحرارية في الأشهر الجافة"
      ],
```
New text:
```json
      "options": [
        "يُظهر إنتاج الحصاد الحقيقي بوضوح إلى جانب الدخل النقدي الفعلي",
        "يكشف المحاصيل التي فضلت الأسرة أكلها أكثر من غيرها",
        "يفصل غذاء البيت ليبدو ربح مبيعات السوق أكبر",
        "يلغي الحاجة إلى حفظ فواتير مشتريات البذور الصغيرة"
      ],
```
Why: Mirrors the new English q2 options; answer stays 0.

### S66: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json, quiz q3 (options)
Problem: P8
Old text:
```json
      "options": [
        "ينتقل الحبر الثقيل بشكل دائم إلى بطاقات الشتلات",
        "تبهت الكتابة بالحرارة والرطوبة ويزول الإثبات",
        "تتقوّى الفواتير فتبقى المجلدات مرتبة أطول",
        "تعيد الرطوبة إظهار المبالغ الباهتة بوضوح تام"
      ],
```
New text:
```json
      "options": [
        "يتغلغل الحبر في الورق فتغمق الأرقام تدريجيًا مع الوقت",
        "تبهت الحرارة والرطوبة الطباعة فتختفي حجة التكلفة",
        "تجعد الرطوبة الورق لكنها تبقي الأرقام واضحة للقراءة",
        "تقوي الشمس الطباعة فتبقى الأرقام مقروءة مدة أطول"
      ],
```
Why: Mirrors the new English q3 options; answer stays 1.

### S67: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json, quiz q4 (options)
Problem: P8
Old text:
```json
      "options": [
        "تقدير جميع المجاميع مرة واحدة بعد حصاد الصيف",
        "تسجيل إصلاحات المعدات الكبيرة دون الأعمال اليومية",
        "تدوين أسطر مؤرخة مختصرة فور انتهاء العمل",
        "كتابة الملاحظات على قصاصات متفرقة بالمخزن"
      ],
```
New text:
```json
      "options": [
        "كتابة ملخص كامل من الذاكرة في نهاية كل موسم",
        "تسجيل النفقات الكبيرة والحصادات الرئيسية فقط لتوفير الوقت",
        "تدوين أسطر مؤرخة مختصرة فور انتهاء العمل أو الشراء",
        "نسخ الملاحظات المتفرقة في صفحة نظيفة نهاية كل شهر"
      ],
```
Why: Mirrors the new English q4 options; answer stays 2.

### S68: projects/sanad/product/content/academy/lessons/agriculture/agri-farm-notebook-simple-costs.ar.json, quiz q5 (options)
Problem: P8
Old text:
```json
      "options": [
        "تغني الصور كليًا عن تحاليل التربة والمياه",
        "تحل الصور محل خزائن الكيماويات المقفلة بالمزرعة",
        "تضمن اللقطات أسعار سوق مرتفعة قبل النضج",
        "تبيّن تطور الأعراض بوضوح عبر تواريخ حقيقية"
      ],
```
New text:
```json
      "options": [
        "تغني الصور عن كتابة التواريخ بجانب كل ملاحظة ميدانية",
        "تتيح الصور تخطي تسجيل الطقس وتفاصيل الري في الموسم",
        "تجعل اللقطات الفواتير الباهتة مقروءة دون حفظ الأصل",
        "تبيّن كيف تغيرت أعراض المحصول بوضوح عبر أيام مؤرخة"
      ],
```
Why: Mirrors the new English q5 options; answer stays 3.

## Quiz rewrites: agri-flock-herd-health-signs

### S69: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.en.json, quiz q2 (options)
Problem: P9
Old text:
```json
      "options": [
        "Look-alike illnesses risk wrong drugs and residues",
        "Oral medicines turn dry winter hay mouldy inside feed racks",
        "Leftover liquids lower shade airflow under summer roof panels",
        "Home remedies stop drinking troughs from refilling via floats"
      ],
```
New text:
```json
      "options": [
        "Look-alike illnesses risk giving wrong drugs and leaving residues",
        "Leftover antibiotics lose their strength once the bottle is opened",
        "Home-made remedies act faster on sheep than on cattle or goats",
        "Oral medicine is safest when mixed into dry hay for the whole flock"
      ],
```
Why: Replaces absurd effects with plausible medicine beliefs; answer stays 0.

### S70: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.en.json, quiz q3 (options)
Problem: P9
Old text:
```json
      "options": [
        "Open the animal yourself to inspect internal stomach contents",
        "Move the remaining animals straight onto a neighbour's farm",
        "Stay back, avoid bare contact, and call a local vet quickly",
        "Hose all pen floors rapidly downhill toward the vegetable row"
      ],
```
New text:
```json
      "options": [
        "Wear gloves to open the carcass and check the stomach contents",
        "Move healthy animals to a neighbour's clean farm for a few days",
        "Stay well back, avoid bare contact, and call a local vet quickly",
        "Wash the pen floors with water downhill toward the vegetable beds"
      ],
```
Why: Plausible but unsafe actions replace absurd ones; answer stays 2.

### S71: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.en.json, quiz q4 (options)
Problem: P9
Old text:
```json
      "options": [
        "The exact brand colour of the feed scoop kept inside the barn",
        "A guess copied from an unrelated forum about cattle disease",
        "Only the total weight of dry straw stacked in the winter shed",
        "Observed signs, start time, count affected, and feed changes"
      ],
```
New text:
```json
      "options": [
        "The exact colour and size of the feed scoop kept inside the barn",
        "A disease name guessed from an online forum about cattle",
        "The total weight of dry hay stacked in the winter shed",
        "Observed signs, start time, count affected, and feed changes"
      ],
```
Why: Makes distractors less absurd while keeping the point that useful history matters; answer stays 3.

### S72: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.en.json, quiz q5 (options)
Problem: P9
Old text:
```json
      "options": [
        "The daily rest hour spent sleeping inside quiet nest boxes",
        "The wait before milk, eggs, or meat are safe to eat",
        "The warm afternoon pause before opening high coop vents",
        "The seasonal date when older hay sacks move to the front"
      ],
```
New text:
```json
      "options": [
        "The time it takes the medicine to leave the syringe after injecting",
        "The waiting time before milk, eggs, or meat are safe for people to eat",
        "The period the animal must rest indoors before returning to pasture",
        "The wait before the next dose can safely be given to the animal"
      ],
```
Why: Replaces unrelated options with plausible medicine-timing beliefs; answer stays 1.

### S73: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.ar.json, quiz q2 (options)
Problem: P9
Old text:
```json
      "options": [
        "لتشابه الأمراض وخطورة الدواء الخطأ وبقاياه الضارة",
        "لأن الأدوية الفموية تعفّن التبن الجاف داخل المعالف",
        "لأن السوائل القديمة تقلل الهواء تحت مظلات الصيف",
        "لأن الوصفات المنزلية توقف عوامات مشارب المياه"
      ],
```
New text:
```json
      "options": [
        "تشابه الأمراض يخاطر بإعطاء دواء خطأ وترك بقايا ضارة",
        "المضادات الحيوية المتبقية تفقد قوتها بمجرد فتح العبوة",
        "الوصفات المنزلية تعمل أسرع على الأغنام من الأبقار أو الماعز",
        "الدواء الفموي أسلم حين يخلط مع التبن الجاف للقطيع كله"
      ],
```
Why: Mirrors the new English q2 options; answer stays 0.

### S74: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.ar.json, quiz q3 (options)
Problem: P9
Old text:
```json
      "options": [
        "فتح الحيوان بنفسك لتفقد محتويات معدته الداخلية",
        "نقل الحيوانات المتبقية فورًا إلى مزرعة الجيران",
        "الابتعاد وتجنب اللمس وإبلاغ البيطري فورًا",
        "غسل أرضية الحظيرة بالخرطوم نحو أحواض الخضار"
      ],
```
New text:
```json
      "options": [
        "ارتداء قفازات وفتح الحيوان النافق لفحص محتويات معدته",
        "نقل الحيوانات السليمة إلى مزرعة جار نظيفة لبضعة أيام",
        "الابتعاد جيدًا وتجنب اللمس المباشر واستدعاء البيطري بسرعة",
        "غسل أرضية الحظيرة بالمياه نحو أحواض الخضار"
      ],
```
Why: Mirrors the new English q3 options; answer stays 2.

### S75: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.ar.json, quiz q4 (options)
Problem: P9
Old text:
```json
      "options": [
        "لون مغرفة الأعلاف المحفوظة داخل مخزن المزرعة",
        "تخمين منقول من منتدى غير مرتبط عن مرض الأبقار",
        "الوزن الكلي للقش الجاف المخزن في سقيفة الشتاء",
        "الأعراض ووقت بدئها والعدد المصاب وتغيير العلف"
      ],
```
New text:
```json
      "options": [
        "اللون الدقيق وحجم مغرفة الأعلاف المحفوظة داخل مخزن المزرعة",
        "اسم مرض تخميني مأخوذ من منتدى إلكتروني عن الأبقار",
        "الوزن الكلي للتبن الجاف المخزون في سقيفة الشتاء",
        "الأعراض الملاحظة ووقت بدئها والعدد المصاب وتغير العلف"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S76: projects/sanad/product/content/academy/lessons/agriculture/agri-flock-herd-health-signs.ar.json, quiz q5 (options)
Problem: P9
Old text:
```json
      "options": [
        "ساعة الراحة اليومية للطيور داخل أعشاش البيض",
        "انتظار إلزامي لسلامة الحليب والبيض واللحم",
        "الاستراحة الظهيرة قبل فتح فتحات التهوية العلوية",
        "موعد نقل أكياس التبن القديمة إلى مقدمة المنصة"
      ],
```
New text:
```json
      "options": [
        "الوقت الذي يستغرقه الدواء ليخرج من المحقنة بعد الحقن",
        "مدة الانتظار قبل أن يصبح الحليب والبيض واللحم آمنة للإنسان",
        "الفترة التي يجب أن ترتاح فيها الحيوانات في الحظيرة قبل المرعى",
        "الانتظار قبل إعطاء الجرعة التالية للحيوان بأمان"
      ],
```
Why: Mirrors the new English q5 options; answer stays 1.

## Quiz rewrites: agri-fruit-tree-site-spacing

### S77: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.en.json, quiz q1 (options)
Problem: P10
Old text:
```json
      "options": [
        "They placed trees on sloped terraces facing morning sunlight",
        "They checked soil drainage before digging planting holes",
        "They spaced holes for small saplings, not mature canopies",
        "They kept trees well back from concrete walls and wires"
      ],
```
New text:
```json
      "options": [
        "They planted trees on gentle slopes that face the morning sun",
        "They dug deep planting holes and refilled them with loose soil",
        "They spaced holes for small saplings, not mature canopies",
        "They trimmed lower branches soon after planting the saplings"
      ],
```
Why: Replaces obvious good practices with plausible neutral/incorrect explanations; answer stays 2.

### S78: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.en.json, quiz q2 (options)
Problem: P10
Old text:
```json
      "options": [
        "Cold heavy night air pools there and harms open blossoms",
        "Overhead sunlight warms buds too rapidly in early autumn",
        "Deep dry sand moves downward away from steady drip lines",
        "Gentle breezes dry wet leaves too swiftly after winter rain"
      ],
```
New text:
```json
      "options": [
        "Cold heavy night air pools there and harms open blossoms",
        "Warm air rises there and dries out young flower buds too quickly",
        "Cold air drains away downhill leaving the valley floor too dry",
        "Night breezes bring warm air that wakes buds too early"
      ],
```
Why: Replaces unrelated risks with plausible beliefs about cold-air movement in valleys; answer stays 0.

### S79: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.en.json, quiz q3 (options)
Problem: P10
Old text:
```json
      "options": [
        "Clean straight smooth bark with balanced branching above",
        "Moist light fibrous roots spreading neatly across the pot",
        "A sturdy wooden nursery tag listing variety and rootstock",
        "Tightly coiled pot-bound roots or a cracked graft union"
      ],
```
New text:
```json
      "options": [
        "Clean straight bark with balanced branches above",
        "Moist pale fibrous roots spreading neatly across the root ball",
        "A sturdy wooden nursery tag clearly listing variety and rootstock",
        "Tightly coiled pot-bound roots or a cracked graft union"
      ],
```
Why: Keeps realistic defect-recognition set and balances lengths; answer stays 3.

### S80: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.en.json, quiz q4 (options)
Problem: P10
Old text:
```json
      "options": [
        "Mature shade leaves cool surface pipes too much in winter",
        "Spreading tree roots extend wide and can crack structures",
        "Small sapling stems pull water straight from metal covers",
        "Dry fallen blossoms clog rainwater filters on nearby roofs"
      ],
```
New text:
```json
      "options": [
        "Mature shade leaves keep soil too cool above buried pipes",
        "Spreading tree roots extend wide and can crack structures",
        "Falling fruit around the tree blocks inspection of pipe joints",
        "Shallow roots dry out the soil and make pipes crack in summer"
      ],
```
Why: Replaces absurd effects with plausible worries about tree roots and buried services; answer stays 1.

### S82: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.ar.json, quiz q1 (options)
Problem: P10
Old text:
```json
      "options": [
        "لأنهم وضعوا الأشجار على مدرجات تواجه شمس الصباح",
        "لأنهم فحصوا تصريف التربة جيدًا قبل حفر الجور",
        "لأنهم باعدوا وفق الشتلة لا حجم التاج الناضج",
        "لأنهم تركوا مسافة واسعة عن الجدران والأسلاك"
      ],
```
New text:
```json
      "options": [
        "غرسوا الأشجار على مدرجات لطيفة تواجه شمس الصباح",
        "حفروا جورًا عميقة وأعادوا ردمها بتربة مفككة",
        "حددوا الجور وفق حجم الشتلة الصغيرة لا التاج الناضج",
        "قلّموا الأفرع السفلية بعد غرس الأشتال بفترة قصيرة"
      ],
```
Why: Mirrors the new English q1 options; answer stays 2.

### S83: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.ar.json, quiz q2 (options)
Problem: P10
Old text:
```json
      "options": [
        "تجمع الهواء البارد ليلاً وإضراره بالأزهار المفتوحة",
        "تسخين الشمس للبراعم بسرعة مفرطة في أوائل الخريف",
        "تحرك الرمل الجاف بعيدًا عن خطوط التنقيط الثابتة",
        "تجفيف النسيم اللطيف للأوراق أسرع بعد مطر الشتاء"
      ],
```
New text:
```json
      "options": [
        "يتجمع الهواء الليلي البارد الثقيل هناك فيضر الأزهار المفتوحة",
        "يرتفع الهواء الدافئ هناك فيجفف براعم الأزهار الفتية سريعًا",
        "ينصرف الهواء البارد بعيدًا نزولًا فيبقى قاع الوادي جافًا",
        "تجلب نسائم الليل هواء دافئًا يوقظ البراعم مبكرًا"
      ],
```
Why: Mirrors the new English q2 options; answer stays 0.

### S84: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.ar.json, quiz q3 (options)
Problem: P10
Old text:
```json
      "options": [
        "لحاء أملس مستقيم مع تفرعات متوازنة في الأعلى",
        "جذور ليفية رطبة متشعبة بانتظام داخل الأصيص",
        "بطاقة مشتل واضحة تذكر اسم الصنف والأصل",
        "جذور ملتفة بشدة أو منطقة تطعيم متشققة"
      ],
```
New text:
```json
      "options": [
        "لحاء نظيف مستقيم مع تفرعات متوازنة في الأعلى",
        "جذور ليفية فاتحة رطبة تنتشر بانتظام في كتلة الجذور",
        "بطاقة مشتل خشبية واضحة تذكر الصنف والأصل",
        "جذور ملتفة بشدة حول الأصيص أو منطقة تطعيم مشقوقة"
      ],
```
Why: Mirrors the new English q3 options; answer stays 3.

### S85: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.ar.json, quiz q4 (options)
Problem: P10
Old text:
```json
      "options": [
        "لأن أوراق الظل تبرد الأنابيب السطحية شتاءً",
        "لأن الجذور تمتد واسعًا وقد تشقق المنشآت",
        "لأن سيقان الشتلات تسحب الماء من الأغطية",
        "لأن الأزهار الجافة تسد مصافي أسطح الأمطار"
      ],
```
New text:
```json
      "options": [
        "أوراق الظل الناضجة تبرد التربة أكثر من اللازم فوق الأنابيب المدفونة",
        "الجذور الممتدة واسعة وقد تشقق المنشآت والأنابيب",
        "سقوط الثمار حول الشجرة يعيق فحص وصلات الأنابيب",
        "الجذور السطحية تجفف التربة وتشقق الأنابيب في الصيف"
      ],
```
Why: Mirrors the new English q4 options; answer stays 1.

### S86: projects/sanad/product/content/academy/lessons/agriculture/agri-fruit-tree-site-spacing.ar.json, quiz q5 (options)
Problem: P10
Old text:
```json
      "options": [
        "تقليمه بحذر بمقص ذي مقبض خشبي جاف صباحًا",
        "ربط الغصن جانبًا بحبل بلاستيكي من فوق سلم",
        "تركه والتواصل فورًا مع شركة الكهرباء المختصة",
        "انتظار جفاف المطر قبل تقليمه قرب السلك"
      ],
```
New text:
```json
      "options": [
        "تقليم الغصن بحذر بمقص ذي مقبض خشبي جاف صباحًا",
        "ربط الغصن جانبًا بحبل بلاستيكي من فوق سلم",
        "تركه والتواصل فورًا مع شركة الكهرباء المختصة",
        "انتظار جفاف المطر قبل تقليمه قرب السلك العلوي"
      ],
```
Why: Minor alignment with new English q5 wording; answer stays 2.

## Quiz rewrites: agri-greenhouse-hygiene-entry

### S87: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json, quiz q2 (options)
Problem: P11
Old text:
```json
      "options": [
        "They reflect bright midday glare back onto young hanging tomato clusters",
        "They shelter pests and fungal spores right next to healthy living plants",
        "They turn woven ground mat slippery even when aisles remain bone dry",
        "They block hanging thermometers from measuring shaded crop-level warmth"
      ],
```
New text:
```json
      "options": [
        "They release a strong smell that attracts pollinating bees into the house",
        "They shelter pests and fungal spores close to healthy living plants",
        "They keep the concrete floor too dry and dusty on morning walks",
        "They hold cool air near the soil and chill young tomato roots"
      ],
```
Why: Replaces absurd effects with plausible grievances about debris; answer stays 1.

### S88: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json, quiz q3 (options)
Problem: P11
Old text:
```json
      "options": [
        "Directly under bright glass sun taped against the outer steel frame",
        "Tucked tightly inside the lidded waste bin beside the entry door",
        "Laid flat on a wet puddle beneath a leaking irrigation connector",
        "Shaded inside the middle of the house near actual crop leaf height"
      ],
```
New text:
```json
      "options": [
        "Fixed to the sunny outer frame where direct sun warms the gauge",
        "Hanging just above the door where warm air escapes at roof height",
        "Lying on the concrete aisle near the entrance for easy reading",
        "Shaded inside the middle of the house near actual crop leaf height"
      ],
```
Why: Plausible poor placements replace absurd ones; answer stays 3.

### S89: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json, quiz q4 (options)
Problem: P11
Old text:
```json
      "options": [
        "Outdoor weeds pressing on mesh harbour pests ready to slip inside",
        "Tall grass blocks rain gutters from capturing clean winter runoff",
        "Dry dirt borders stop plastic cladding from fading in strong sun",
        "Bare strips replace the need to check insect screens for small tears"
      ],
```
New text:
```json
      "options": [
        "Outdoor weeds pressing on mesh harbour pests ready to slip inside",
        "Tall grass outside shades the walls and keeps the interior too cool",
        "Dry bare soil around the base reduces weeds growing inside beds",
        "Clear strips keep rainwater from splashing cleanly onto the cladding"
      ],
```
Why: Replaces unrelated/absurd options with plausible beliefs about outside vegetation; answer stays 0.

### S90: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.en.json, quiz q5 (options)
Problem: P11
Old text:
```json
      "options": [
        "Walk through quickly with doors closed to read the hanging thermometer",
        "Stay outside until the certified applicator clears safe re-entry",
        "Open one roll-up curtain slightly from inside to speed morning drying",
        "Collect fallen yellow leaves near the entrance wearing ordinary gloves"
      ],
```
New text:
```json
      "options": [
        "Walk through quickly with doors closed to read the hanging thermometer",
        "Stay outside until the certified applicator clears the house for re-entry",
        "Open one roll-up curtain slightly from inside to speed morning drying",
        "Collect fallen yellow leaves near the entrance wearing ordinary gloves"
      ],
```
Why: Balances the right option's length; answer stays 1.

### S91: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.ar.json, quiz q2 (options)
Problem: P11
Old text:
```json
      "options": [
        "لأنها تعكس وهج الظهيرة نحو عناقيد الطماطم الفتية",
        "لأنها تؤوي الآفات والفطريات قرب النباتات السليمة",
        "لأنها تجعل البساط المنسوج زلقًا حتى وهو جاف",
        "لأنها تمنع الموازين المعلقة من قراءة حرارة الصف"
      ],
```
New text:
```json
      "options": [
        "تطلق رائحة حلوة تجذب النحل الملقح إلى داخل البيت",
        "تؤوي الآفات والفطريات قرب النباتات الحية السليمة",
        "تبقي الأرضية الخرسانية جافة ومغبرة أثناء الجولة الصباحية",
        "تحبس هواء باردًا قرب التربة فيبرد جذور الطماطم الفتية"
      ],
```
Why: Mirrors the new English q2 options; answer stays 1.

### S92: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.ar.json, quiz q3 (options)
Problem: P11
Old text:
```json
      "options": [
        "تحت الشمس مباشرة ومثبتًا على الإطار الفولاذي الخارجي",
        "موضوعًا داخل دلو النفايات المغطى قرب باب الدخول",
        "ملقى فوق بركة ماء أسفل وصلة ري ترشح باستمرار",
        "مظللًا وسط البيت المحمي قرب ارتفاع أوراق المحصول"
      ],
```
New text:
```json
      "options": [
        "مثبتًا على الإطار الخارجي المشمس حيث تدفئه الشمس المباشرة",
        "معلقًا فوق الباب مباشرة حيث يخرج الهواء الدافئ عند السقف",
        "موضوعًا على الممر الخرساني قرب المدخل لسهولة القراءة",
        "مظللًا وسط البيت المحمي قرب ارتفاع أوراق المحصول"
      ],
```
Why: Mirrors the new English q3 options; answer stays 3.

### S93: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.ar.json, quiz q4 (options)
Problem: P11
Old text:
```json
      "options": [
        "لأن الأعشاب الملاصقة للشبك تؤوي آفات تتسلل داخلًا",
        "لأن العشب الطويل يمنع المزاريب من جمع مياه الشتاء",
        "لأن التربة الجافة تمنع بهتان البلاستيك تحت الشمس",
        "لأن الشريط العاري يلغي الحاجة لتفقد تمزقات الشبك"
      ],
```
New text:
```json
      "options": [
        "الأعشاب الملاصقة للشبك تؤوي آفات جاهزة للتسلل إلى الداخل",
        "العشب الطويل خارج الجدران يظللها فيبقي الداخل أبرد من اللازم",
        "التربة الجافة العارية حول القاعدة تقلل الأعشاب داخل الأحواض",
        "الشريط النظيف يمنع مياه المطر من التطاير على الغطاء البلاستيكي"
      ],
```
Why: Mirrors the new English q4 options; answer stays 0.

### S94: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-hygiene-entry.ar.json, quiz q5 (options)
Problem: P11
Old text:
```json
      "options": [
        "الدخول سريعًا وإغلاق الباب لقراءة ميزان الحرارة",
        "البقاء خارجًا حتى يصرح المختص المرخص بأمان الدخول",
        "فتح الستارة الجانبية قليلًا من الداخل لتسريع الجفاف",
        "جمع الأوراق الصفراء قرب الباب بارتداء قفازات عادية"
      ],
```
New text:
```json
      "options": [
        "الدخول سريعًا وإغلاق الباب لقراءة ميزان الحرارة",
        "البقاء خارجًا حتى يصرح المختص المرخص بدخول البيت بأمان",
        "فتح الستارة الجانبية قليلًا من الداخل لتسريع الجفاف",
        "جمع الأوراق الصفراء قرب الباب بارتداء قفازات عادية"
      ],
```
Why: Balances Arabic option lengths with the right answer; answer stays 1.

## Quiz rewrites: agri-greenhouse-structure-parts

### S95: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json, quiz q1 (options)
Problem: P12
Old text:
```json
      "options": [
        "Plastic cladding blocks natural rain from filling overhead gutters",
        "Shade mesh softens harsh sunlight while allowing warm air to escape",
        "Open frames stop soil salts from building near surface drip lines",
        "Netting keeps night air warmer than clear insulated plastic sheets"
      ],
```
New text:
```json
      "options": [
        "Mesh slows water loss by blocking almost all wind from the leaves",
        "Shade mesh softens harsh sunlight while allowing warm air to escape",
        "Open frames keep soil salts from rising near the surface drip lines",
        "Netting traps warm night air better than clear insulated plastic sheets"
      ],
```
Why: Replaces impossible effects with plausible shade-house beliefs; answer stays 1.

### S96: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json, quiz q2 (options)
Problem: P12
Old text:
```json
      "options": [
        "Roof vents open automatically during calm cool autumn mornings",
        "Insect screens clean themselves faster during gentle sunny days",
        "Interior humidity drops sharply across the central concrete aisle",
        "Heavy runoff softens footing posts and floods entryways with mud"
      ],
```
New text:
```json
      "options": [
        "Rainwater soaks evenly into the beds and reduces summer irrigation needs",
        "Downspouts pull fresh air into the house through the door seals",
        "Interior humidity drops sharply because water flows away faster",
        "Heavy runoff softens footing posts and floods entryways with mud"
      ],
```
Why: Replaces absurd options with plausible drainage misconceptions; answer stays 3.

### S97: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json, quiz q3 (options)
Problem: P12
Old text:
```json
      "options": [
        "To slow gusts and block pests when people enter",
        "To store heavy petrol fuel cans away from wet lines",
        "To hold spare ladders across central soil beds",
        "To collect warm rain runoff from curved side hoops"
      ],
```
New text:
```json
      "options": [
        "To slow wind gusts and block pests whenever people enter",
        "To store crates of freshly harvested vegetables out of the hot sun",
        "To dry muddy boots and gloves before reaching the beds",
        "To shelter the thermometer from warm air escaping the house"
      ],
```
Why: Replaces unrelated purposes with plausible vestibule uses; answer stays 0.

### S98: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json, quiz q4 (options)
Problem: P12
Old text:
```json
      "options": [
        "Climb up the side metal frame with tape in calm sun",
        "Stand inside the dry gutter to pull loose film shut",
        "Note the tear from ground and call a trained crew",
        "Cut the rest of the cladding away before noon gusts"
      ],
```
New text:
```json
      "options": [
        "Climb the metal side frame with tape in calm morning sun",
        "Stand inside the dry gutter to pull loose film shut",
        "Note the tear safely from ground level and call a trained crew",
        "Cut the remaining loose cladding away before the next noon wind gusts"
      ],
```
Why: Keeps unsafe options plausible and balances lengths; answer stays 2.

### S99: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.en.json, quiz q5 (options)
Problem: P12
Old text:
```json
      "options": [
        "Locked single doors paired with heavy black floor mulch strips",
        "Open side roll-up curtains paired with high roof ridge vents",
        "Deep footing concrete pads paired with sloped rainwater gutters",
        "Tight perimeter sandbags paired with closed winter plastic flaps"
      ],
```
New text:
```json
      "options": [
        "Closed side curtains paired with open low entry doors",
        "Open side roll-up curtains paired with high ridge vents",
        "High ridge vents paired with closed side roll-up curtains",
        "Open side curtains paired with tightly closed ridge vents"
      ],
```
Why: Plausible ventilation pairings replace absurd combinations; answer stays 1.

### S100: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.ar.json, quiz q1 (options)
Problem: P12
Old text:
```json
      "options": [
        "لأن البلاستيك يمنع المطر الطبيعي من تعبئة المزاريب العلوية",
        "لأن شبك التظليل يلطف الشمس ويسمح بخروج الهواء الساخن",
        "لأن الهياكل المفتوحة توقف تراكم الأملاح قرب خطوط التنقيط",
        "لأن الشبك يحفظ هواء الليل أدفأ من الأغطية البلاستيكية"
      ],
```
New text:
```json
      "options": [
        "الشبك يبطئ فقد الماء بمنع معظم الرياح من بلوغ الأوراق",
        "شبك التظليل يلطف الشمس ويسمح بخروج الهواء الساخن",
        "الهياكل المفتوحة تمنع صعود أملاح التربة قرب خطوط التنقيط",
        "الشبك يحبس هواء الليل الدافئ أفضل من البلاستيك السميك"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S101: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.ar.json, quiz q2 (options)
Problem: P12
Old text:
```json
      "options": [
        "تفتح فتحات السقف تلقائيًا في صباح الخريف المعتدل",
        "تتنظف شبكات الحشرات أسرع خلال الأيام المشمسة الهادئة",
        "تنخفض الرطوبة الداخلية بشدة عبر الممر الخرساني الأوسط",
        "يلين الجريان الغزير قواعد الأعمدة ويغمر المداخل بالطين"
      ],
```
New text:
```json
      "options": [
        "تتسرب مياه الأمطار إلى الأحواض بتساوٍ فتقل الحاجة للري",
        "تسحب مواسير النزول الهواء النقي عبر حشيات الأبواب",
        "تنخفض الرطوبة الداخلية بشدة لأن الماء يجري بعيدًا أسرع",
        "يلين الجريان الغزير قواعد الأعمدة ويغمر المداخل بالطين"
      ],
```
Why: Mirrors the new English q2 options; answer stays 3.

### S102: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.ar.json, quiz q3 (options)
Problem: P12
Old text:
```json
      "options": [
        "إبطاء هبات الرياح ومنع دخول الآفات الطائرة عند العبور",
        "تخزين عبوات الوقود الثقيلة بعيدًا عن خطوط الري الرطبة",
        "وضع السلالم الطويلة أفقيًا فوق أحواض التربة الوسطية",
        "جمع مياه الأمطار الدافئة مباشرة من الأقواس الجانبية"
      ],
```
New text:
```json
      "options": [
        "إبطاء هبات الرياح ومنع دخول الآفات عند مرور الناس",
        "تخزين صناديق الخضار المحصودة بعيدًا عن الشمس الحارقة",
        "تجفيف الأحذية والقفازات الموحلة قبل بلوغ الأحواض",
        "حماية ميزان الحرارة من الهواء الدافئ الخارج من البيت"
      ],
```
Why: Mirrors the new English q3 options; answer stays 0.

### S103: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.ar.json, quiz q4 (options)
Problem: P12
Old text:
```json
      "options": [
        "تسلق الهيكل المعدني الجانبي بحذر مع شريط لاصق صباحًا",
        "الوقوف داخل المزراب الألمنيوم الجاف لشد الغطاء المنفلت",
        "تدوين التمزق من مستوى الأرض واستدعاء فرقة متدربة",
        "قص باقي غطاء السقف وحدك قبل اشتداد رياح الظهيرة"
      ],
```
New text:
```json
      "options": [
        "تسلق الإطار المعدني الجانبي بشريط لاصق في صباح هادئ",
        "الوقوف داخل المزراب الجاف لشد الغطاء المنفلت",
        "تدوين التمزق بأمان من مستوى الأرض واستدعاء فرقة مدربة",
        "قص بقية الغطاء المنفصل قبل هبات الظهيرة التالية"
      ],
```
Why: Mirrors the new English q4 options; answer stays 2.

### S104: projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-structure-parts.ar.json, quiz q5 (options)
Problem: P12
Old text:
```json
      "options": [
        "الأبواب المفردة المقفلة مع شرائح الملش الأسود الثقيل",
        "الستائر الجانبية المفتوحة مع فتحات السقف العلوية",
        "القواعد الخرسانية العميقة مع المزاريب المائلة للمطر",
        "أكياس الرمل المتراصة مع اللوحات البلاستيكية الشتوية"
      ],
```
New text:
```json
      "options": [
        "الستائر الجانبية المغلقة مع أبواب الدخول المنخفضة المفتوحة",
        "الستائر الجانبية المفتوحة مع فتحات السقف العلوية",
        "فتحات السقف العالية مع الستائر الجانبية المغلقة",
        "الستائر الجانبية المفتوحة مع فتحات السقف المغلقة"
      ],
```
Why: Mirrors the new English q5 options; answer stays 1.

## Quiz rewrites: agri-hand-tool-safety

### S105: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json, quiz q1 (options)
Problem: P13
Old text:
```json
      "options": [
        "Laid flat with the sharp metal tines pointing straight upward in weeds",
        "Rested upright against a dry wall with teeth turned inward",
        "Propped diagonally across the narrow walkway so it stays visible",
        "Hooked loosely by its wooden handle over a brittle irrigation riser"
      ],
```
New text:
```json
      "options": [
        "Laid flat with the sharp metal tines pointing straight upward in weeds",
        "Rested upright against a dry wall with the teeth turned inward",
        "Propped diagonally across the narrow walkway so it stays visible",
        "Hooked over a brittle irrigation riser by its handle"
      ],
```
Why: Balances lengths while keeping unsafe options; answer stays 1.

### S106: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json, quiz q2 (options)
Problem: P13
Old text:
```json
      "options": [
        "Sticky dried sap makes the return spring expand outward too quickly",
        "Soil dust on steel blades raises soil alkalinity around fresh cuts",
        "Wet blades carry plant sap containing bacteria or viruses directly into wounds",
        "Sunlight heats unwashed metal faster and turns nearby green leaves yellow"
      ],
```
New text:
```json
      "options": [
        "Sticky sap dries on the spring and makes the handles open too fast",
        "Soil on the blades raises the soil acidity around the fresh cuts",
        "Wet blades carry sap with bacteria or viruses straight into wounds",
        "Warm metal left in sun scorches the edges of nearby healthy leaves"
      ],
```
Why: Replaces unrelated mechanisms with plausible ones; answer stays 2; lengths balanced.

### S107: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json, quiz q3 (options)
Problem: P13
Old text:
```json
      "options": [
        "Balanced horizontally across your shoulder so the blade stays off mud",
        "Low at your side with the sharp blade angled downward and away",
        "Held straight upward above head level like a tall wooden marker pole",
        "Dragged backward behind your boots so heavy dust stays away from clothes"
      ],
```
New text:
```json
      "options": [
        "Balanced across one shoulder with the blade held behind your head",
        "Low at your side with the sharp blade angled downward and away",
        "Held upright close to your body with the blade above shoulder height",
        "Carried in front with both hands and the blade pointing forward"
      ],
```
Why: Plausible carrying mistakes replace odd options; answer stays 1.

### S108: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json, quiz q4 (options)
Problem: P13
Old text:
```json
      "options": [
        "Light surface soil darkening near the lower half of the dry shaft",
        "A pale smooth spot where gloved palms grip the handle regularly",
        "Minor dust collected around the metal collar after dry weeding work",
        "A deep lengthwise split or loose head that wiggles during gentle movement"
      ],
```
New text:
```json
      "options": [
        "Light surface soil darkening along the lower half of the dry wooden shaft",
        "A pale smooth spot where gloved palms grip the handle regularly",
        "Minor dust collected around the metal collar after dry weeding work",
        "A deep lengthwise split or a loose head that wiggles easily"
      ],
```
Why: Balances lengths; answer stays 3.

### S109: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.en.json, quiz q5 (options)
Problem: P13
Old text:
```json
      "options": [
        "It forces extra squeezing pressure where stems crush and blades slip",
        "It locks the small safety latch shut automatically while cutting stems",
        "It softens nearby wet bark so sap sprays directly onto the handle",
        "It pulls dry mulch upward across the lower part of the cutting hook"
      ],
```
New text:
```json
      "options": [
        "It forces extra squeezing pressure where stems crush and blades slip",
        "It twists the handles sideways so the spring jumps out of place",
        "It makes the blade catch on bark and push the stem toward your chest",
        "It dulls the safety latch so the shears open while carried in a pocket"
      ],
```
Why: Plausible mechanisms replace absurd ones; answer stays 0.

### S110: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.ar.json, quiz q1 (options)
Problem: P13
Old text:
```json
      "options": [
        "ملقىً على الأرض بحيث تشير الأسنان المعدنية الحادة مباشرة للأعلى",
        "مسندًا عموديًا إلى جدار جاف وأسنانه موجهة للداخل",
        "متكئًا بشكل مائل عرض الممر الضيق كي يبقى ظاهرًا للعين",
        "معلقًا بإهمال من مقبضه الخشبي فوق حامل رشاش ري قابل للكسر"
      ],
```
New text:
```json
      "options": [
        "ملقىً على الأرض بحيث تشير الأسنان المعدنية الحادة للأعلى",
        "مسندًا عموديًا إلى جدار جاف وأسنانه موجهة للداخل",
        "متكئًا بشكل مائل عرض الممر الضيق كي يبقى ظاهرًا",
        "معلقًا من مقبضه فوق حامل رشاش ري هش"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S111: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.ar.json, quiz q2 (options)
Problem: P13
Old text:
```json
      "options": [
        "لأن العصارة الجافة اللزجة تجعل نابض الفتح يتمدد بقوة زائدة",
        "لأن غبار التربة فوق الفولاذ يرفع قلوية التربة حول الجروح الجديدة",
        "لأن العصارة على الشفرة تنقل البكتيريا أو الفيروسات مباشرة للجرح",
        "لأن الشمس تسخن المعدن غير المغسول فتحرق الأوراق الخضراء المجاورة"
      ],
```
New text:
```json
      "options": [
        "تتجمد العصارة على النابض فيفتح المقبضين بسرعة أكبر",
        "تراب الشفرة يرفع حموضة التربة حول الجروح الطازجة",
        "الشفرة المبللة تنقل العصارة بالبكتيريا أو الفيروسات إلى الجروح",
        "المعدن الدافئ تحت الشمس يحرق حواف الأوراق السليمة القريبة"
      ],
```
Why: Mirrors the new English q2 options; answer stays 2.

### S112: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.ar.json, quiz q3 (options)
Problem: P13
Old text:
```json
      "options": [
        "متوازنة أفقيًا فوق الكتف حتى يبقى النصل بعيدًا عن الطين",
        "منخفضة بجانب جسمك والنصل الحاد موجه للأسفل وبعيدًا",
        "مرفوعة عموديًا فوق مستوى الرأس كوتد خشبي طويل واضح",
        "مسحوبة خلف الحذاء حتى لا يلتصق الغبار الثقيل بالملابس"
      ],
```
New text:
```json
      "options": [
        "متوازنة فوق كتف واحدة والشفرة خلف رأسك",
        "منخفضة بجانبك والشفرة الحادة موجهة للأسفل وبعيدًا",
        "مرفوعة عموديًا قرب جسمك والشفرة فوق مستوى الكتف",
        "محمولة أمامك بكلتا اليدين والشفرة متجهة للأمام"
      ],
```
Why: Mirrors the new English q3 options; answer stays 1.

### S113: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.ar.json, quiz q4 (options)
Problem: P13
Old text:
```json
      "options": [
        "تغميق سطحي خفيف بسبب التراب أسفل الجزء الجاف من العصا",
        "بقعة ناعمة باهتة حيث تمسك راحة اليد المرتدية للقفاز عادةً",
        "غبار بسيط متراكم حول الطوق المعدني بعد أعمال التعشيب الجافة",
        "شق طولي عميق أو رأس مرتخٍ يهتز عند أقل حركة لطيفة"
      ],
```
New text:
```json
      "options": [
        "تغميق سطحي خفيف بسبب التراب على النصف السفلي من المقبض الجاف",
        "بقعة ناعمة باهتة حيث تمسك راحة اليد المرتدية للقفاز عادة",
        "غبار بسيط متراكم حول الطوق المعدني بعد التعشيب الجاف",
        "شق طولي عميق أو رأس مرتخٍ يهتز بأقل حركة"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S114: projects/sanad/product/content/academy/lessons/agriculture/agri-hand-tool-safety.ar.json, quiz q5 (options)
Problem: P13
Old text:
```json
      "options": [
        "لأنها تفرض ضغطًا إضافيًا ينسحق معه الغصن وتنزلق الشفرة",
        "لأنها تغلق قفل الأمان الصغير تلقائيًا أثناء محاولة القص",
        "لأنها تلين اللحاء الرطب فترش العصارة مباشرة على المقبض",
        "لأنها تسحب الملش الجاف للأعلى فوق الجزء السفلي من الفك"
      ],
```
New text:
```json
      "options": [
        "تفرض ضغط عصر إضافيًا ينسحق معه الغصن وتنزلق الشفرة",
        "تلوي المقبضين جانبًا فيقفز النابض من مكانه",
        "تجعل الشفرة تعلق باللحاء وتدفع الغصن نحو صدرك",
        "تبلي قفل الأمان فتنفتح المقصات أثناء حملها في الجيب"
      ],
```
Why: Mirrors the new English q5 options; answer stays 0.

## Quiz rewrites: agri-hydroponics-concepts-basics

### S115: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json, quiz q1 (options)
Problem: P14
Old text:
```json
      "options": [
        "Algae blooms fast and takes oxygen and nutrients",
        "Lower roots turn white faster from extra natural sunlight",
        "Dissolved minerals drop cleanly into solid clear crystals",
        "Evaporation slows down compared with dark covered vessels"
      ],
```
New text:
```json
      "options": [
        "Algae blooms fast and steals oxygen and nutrients from roots",
        "Roots grow white and clean because sunlight sterilises the water",
        "Nutrient salts settle safely at the bottom away from plant roots",
        "Water stays cooler in clear jars because light passes straight through"
      ],
```
Why: Plausible misconceptions replace impossible effects; answer stays 0.

### S116: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json, quiz q2 (options)
Problem: P14
Old text:
```json
      "options": [
        "Solid plastic walls pull fresh oxygen directly through the rim",
        "Tiny soil crumbs trapped inside clear cups release trapped air",
        "Upper roots breathe inside an airy gap right above water level",
        "Direct sunlight warms the lower water to bubble natural oxygen"
      ],
```
New text:
```json
      "options": [
        "Plastic walls release stored oxygen slowly into the water",
        "A thin layer of soil in each cup releases oxygen to the roots",
        "Upper roots breathe in the air gap just above the water level",
        "Roots absorb oxygen directly from the nutrient salts in solution"
      ],
```
Why: Replaces absurd mechanisms with plausible ones; answer stays 2.

### S117: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json, quiz q3 (options)
Problem: P14
Old text:
```json
      "options": [
        "Cold fresh tap water freezes net cups onto the dark cover",
        "Submerging air-adapted upper roots can drown and rot them",
        "Extra water height dissolves thick opaque plastic lids quickly",
        "High liquid levels turn fast leafy basil into woody vines"
      ],
```
New text:
```json
      "options": [
        "Fresh tap water is too cold for lettuce roots and stops growth",
        "Submerging air-adapted upper roots suddenly can drown and rot them",
        "Raising the water level blocks the net cups from draining properly",
        "Higher water hides the roots so you cannot see algae growing"
      ],
```
Why: Replaces absurd effects with plausible worries about refilling; answer stays 1.

### S118: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json, quiz q4 (options)
Problem: P14
Old text:
```json
      "options": [
        "Passive tubs need bright glass walls whereas pump systems stay dark",
        "Circulating systems work only for cool grains rather than vegetables",
        "Wick pots demand licensed electricians before placing any leaf cup",
        "Wick setups need no pump; circulating ones use power"
      ],
```
New text:
```json
      "options": [
        "Wick pots require brighter light than pump-fed channel systems",
        "Circulating systems suit only slow leafy crops rather than fruiting vines",
        "Wick pots need an air pump while circulating channels rely on wicks",
        "Wick setups need no pump, while circulating systems rely on power"
      ],
```
Why: Plausible confusions replace absurd claims; answer stays 3.

### S119: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.en.json, quiz q5 (options)
Problem: P14
Old text:
```json
      "options": [
        "Healthy roots ready to move into bright midday summer heat",
        "Ideal mineral strength waiting for higher top-up liquid levels",
        "Poor oxygen, warm stale water, or light leaking into the tub",
        "Excess dry wind drifting smoothly across upper leaf surfaces"
      ],
```
New text:
```json
      "options": [
        "Healthy roots storing extra nutrients before new leaf growth",
        "Too strong nutrient mix that the roots are absorbing rapidly",
        "Poor oxygen, warm stale water, or light entering the tub",
        "Normal root ageing that needs no change to water or light"
      ],
```
Why: Replaces unrelated options with plausible misreadings; answer stays 2.

### S120: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.ar.json, quiz q1 (options)
Problem: P14
Old text:
```json
      "options": [
        "تنمو الطحالب سريعًا وتستنزف الأكسجين والمغذيات",
        "تبيضّ الجذور السفلية أسرع بفضل ضوء الشمس الطبيعي",
        "تتحول الأملاح الذائبة إلى بلورات صافية نظيفة",
        "يقل التبخر مقارنة بالأوعية الداكنة المغطاة"
      ],
```
New text:
```json
      "options": [
        "تنمو الطحالب بسرعة وتسلب الجذور الأكسجين والمغذيات",
        "تنظف الشمس الماء فتبقى الجذور بيضاء سليمة",
        "تترسب الأملاح بأمان في القاع بعيدًا عن الجذور",
        "يبقى الماء أبرد في الأوعية الشفافة لأن الضوء يمر خلالها"
      ],
```
Why: Mirrors the new English q1 options; answer stays 0.

### S121: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.ar.json, quiz q2 (options)
Problem: P14
Old text:
```json
      "options": [
        "تسحب الجدران البلاستيكية الأكسجين مباشرة من الحافة",
        "تطلق حبيبات التربة داخل الكوب هواءً محبوسًا دومًا",
        "تتنفس الجذور العلوية في فراغ هوائي فوق الماء",
        "يدفئ الضوء المباشر الماء فيُخرج فقاعات أكسجين"
      ],
```
New text:
```json
      "options": [
        "تطلق الجدران البلاستيكية أكسجينًا مخزونًا ببطء إلى الماء",
        "طبقة رقيقة من التربة في كل كوب تطلق الأكسجين للجذور",
        "تتنفس الجذور العلوية في الفراغ الهوائي فوق سطح الماء",
        "تمتص الجذور الأكسجين مباشرة من الأملاح الذائبة في المحلول"
      ],
```
Why: Mirrors the new English q2 options; answer stays 2.

### S122: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.ar.json, quiz q3 (options)
Problem: P14
Old text:
```json
      "options": [
        "يلصق الماء العذب البارد الأكواب الشبكية بالغطاء",
        "إغراق الجذور الهوائية العلوية يخنقها ويسبب تعفنها",
        "يذوب ارتفاع السائل الغطاء البلاستيكي الداكن سريعًا",
        "يحوّل المنسوب المرتفع الريحان إلى سيقان خشبية"
      ],
```
New text:
```json
      "options": [
        "ماء الصنبور البارد جدًا يوقف نمو جذور الخس",
        "إغراق الجذور العلوية المتكيفة مع الهواء قد يخنقها ويعفنها",
        "رفع المنسوب يمنع الأكواب الشبكية من التصريف جيدًا",
        "الماء الأعلى يخفي الجذور فلا يمكنك رؤية الطحالب"
      ],
```
Why: Mirrors the new English q3 options; answer stays 1.

### S123: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.ar.json, quiz q4 (options)
Problem: P14
Old text:
```json
      "options": [
        "تحتاج الأحواض الساكنة زجاجًا شفافًا وتبقى المضخات مظلمة",
        "تناسب الأنظمة الدائرية الحبوب الباردة لا الخضار أبدًا",
        "يتطلب أصيص الفتيل كهربائيًا مرخصًا قبل وضع الكوب",
        "يعمل الساكن دون مضخات وتعتمد الدائرية على الكهرباء"
      ],
```
New text:
```json
      "options": [
        "أصيص الفتيل يحتاج إضاءة أقوى من أنظمة القنوات بالمضخات",
        "الأنظمة الدائرية تناسب الورقيات البطيئة لا الثمار المتسلقة",
        "أصيص الفتيل يحتاج مضخة هواء بينما القنوات تعتمد على الفتيل",
        "الفتيل يعمل دون مضخات والدائري يعتمد على الكهرباء"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S124: projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponics-concepts-basics.ar.json, quiz q5 (options)
Problem: P14
Old text:
```json
      "options": [
        "جذور سليمة جاهزة للنقل إلى شمس الصيف القوية",
        "تركيز مغذيات مثالي ينتظر رفع منسوب السائل فورًا",
        "نقص أكسجين أو ماء دافئ راكد أو تسرب ضوء",
        "تيار هواء جاف زائد يعبر فوق الأوراق العلوية"
      ],
```
New text:
```json
      "options": [
        "جذور سليمة تخزن مغذيات إضافية قبل نمو أوراق جديدة",
        "خلطة مغذيات أقوى من اللازم تمتصها الجذور بسرعة",
        "نقص أكسجين أو ماء دافئ راكد أو ضوء يتسرب إلى الحوض",
        "شيخوخة طبيعية للجذور لا تستدعي تغيير الماء أو الإضاءة"
      ],
```
Why: Mirrors the new English q5 options; answer stays 2.

## Quiz rewrites: agri-irrigation-methods-overview

### S125: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json, quiz q1 (options)
Problem: P15
Old text:
```json
      "options": [
        "Dense pasture grass covering a flat sheltered valley with calm cool mornings",
        "Spaced tomato rows on a hot breezy hillside where leaf wetness encourages spots",
        "Silty river water delivered without any filter unit or routine line flushing",
        "Large grain fields where machinery moves across the entire surface every week"
      ],
```
New text:
```json
      "options": [
        "Dense pasture grass covering a flat sheltered valley with calm cool mornings",
        "Spaced tomato rows on a breezy hillside where leaf wetness encourages spots",
        "Silty river water delivered without any filter unit or routine line flushing",
        "Large grain fields where machinery moves across the entire surface every week"
      ],
```
Why: Balances lengths; answer stays 1.

### S126: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json, quiz q2 (options)
Problem: P15
Old text:
```json
      "options": [
        "Water freezes quickly inside shallow furrows before crossing dry row paths",
        "Fine mist drifts away across neighbouring fences during calm morning runs",
        "Clogged emitter orifices stop water from leaving the start of the furrow",
        "Deep percolation drains water below roots near the inlet before the end wets"
      ],
```
New text:
```json
      "options": [
        "Evaporation from the wide open water sheet removes most of the water on sand",
        "Fine wind drift carries water off the furrow onto the field paths",
        "Surface crusting seals the sandy soil so water runs off very quickly",
        "Deep percolation drains water below roots near the inlet before the end wets"
      ],
```
Why: Replaces impossible/unrelated options with plausible water-loss misconceptions; answer stays 3.

### S127: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json, quiz q3 (options)
Problem: P15
Old text:
```json
      "options": [
        "It handles silty gravity water simply without fine nozzles clogging up",
        "It keeps the whole orchard canopy wet during hot sunny afternoon hours",
        "It stops all evaporation completely even across wide exposed water sheets",
        "It works evenly on steep rocky terraces without needing levelled ground"
      ],
```
New text:
```json
      "options": [
        "It handles silty gravity water simply without tiny nozzles to clog",
        "It keeps the tree canopy cooler by wetting the leaves directly",
        "It needs no levelling because water spreads evenly across any slope",
        "It uses less water than drip because the basin is open to rain"
      ],
```
Why: Plausible beliefs replace absurd effects; answer stays 0.

### S128: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json, quiz q4 (options)
Problem: P15
Old text:
```json
      "options": [
        "Inside tightly packed row crops using very silty unfiltered open pond water",
        "Along steeply angled windy ridges beside public footpaths and busy roads",
        "Over dense low crops such as fodder or seedbeds during calm cooler hours",
        "On widely spaced olive trees in dry windy summers with scarce tank water"
      ],
```
New text:
```json
      "options": [
        "On widely spaced olive trees in dry windy summers with limited tank water",
        "Along steep windy ridges beside public footpaths and roads",
        "Over dense low crops like fodder or seedbeds in calm cooler hours",
        "On row vegetables grown on windy dry hillsides where leaves must stay dry"
      ],
```
Why: Plausible alternatives replace obvious misfits; answer stays 2; lengths balanced.

### S129: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.en.json, quiz q5 (options)
Problem: P15
Old text:
```json
      "options": [
        "Surface runoff flows downhill and washes away loose topsoil and nutrients",
        "Wind drift pulls water sideways out of the clay pores into nearby hedges",
        "Deep percolation pushes water rapidly straight down into deep sand layers",
        "Clean emitter flushing clears fine silt out through the far end of each row"
      ],
```
New text:
```json
      "options": [
        "Surface runoff flows downhill and washes away loose topsoil and nutrients",
        "The clay swells and seals the surface so water soaks in evenly later",
        "Deep percolation moves the water straight down below the root zone",
        "Water evaporates quickly from the warm clay surface before moving downhill"
      ],
```
Why: Plausible statements replace absurd effects; answer stays 0.

### S130: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.ar.json, quiz q1 (options)
Problem: P15
Old text:
```json
      "options": [
        "مراعٍ عشبية كثيفة تغطي واديًا مستويًا محميًا في صباح هادئ ولطيف",
        "صفوف طماطم متباعدة فوق سفح حار عاصف يشجع بلل الأوراق فيه البقع الفطرية",
        "مياه نهر محملة بالطمي تصل مباشرة دون وحدة فلترة أو غسل دوري للخطوط",
        "حقول حبوب واسعة تعبر فوق سطحها الآلات الزراعية كل أسبوع بانتظام"
      ],
```
New text:
```json
      "options": [
        "مراعٍ عشبية كثيفة في وادٍ مستوٍ محمي بصباح هادئ ولطيف",
        "صفوف طماطم متباعدة على سفح عاصف يشجع بلل الأوراق البقع",
        "مياه نهر طمية تصل دون فلترة أو غسل دوري للخطوط",
        "حقول حبوب واسعة تعبر سطحها الآلات كل أسبوع"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S131: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.ar.json, quiz q2 (options)
Problem: P15
Old text:
```json
      "options": [
        "تجمد المياه سريعًا داخل الخطوط الضحلة قبل عبورها ممرات الصفوف الجافة",
        "انجراف الرذاذ الدقيق عبر الأسوار المجاورة أثناء التشغيل الصباحي الهادئ",
        "انسداد فتحات النقاطات الصغيرة مما يمنع خروج الماء من بداية الخط",
        "التسرب العميق للماء دون الجذور قرب المدخل قبل أن يبتل آخر الخط"
      ],
```
New text:
```json
      "options": [
        "يبخر الماء من المسطح المفتوح الواسع فيفقد معظمه على الرمل",
        "يحمل انجراف الرياح الماء من الخط إلى ممرات الحقل",
        "تشكل قشرة سطحية في الرمل فتسيل المياه بسرعة",
        "التسرب العميق يصرف الماء تحت الجذور قرب المدخل قبل ابتلال النهاية"
      ],
```
Why: Mirrors the new English q2 options; answer stays 3.

### S132: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.ar.json, quiz q3 (options)
Problem: P15
Old text:
```json
      "options": [
        "لأنها تتعامل ببساطة مع المياه الطمية بالجاذبية دون انسداد فوهات دقيقة",
        "لأنها تحافظ على بلل كامل تاج الشجرة خلال ساعات الظهيرة الحارة المشمسة",
        "لأنها تمنع التبخر كليًا حتى من المسطحات المائية العريضة المكشوفة",
        "لأنها توزع الماء بتساوٍ فوق المدرجات الصخرية الحادة دون الحاجة لتسوية"
      ],
```
New text:
```json
      "options": [
        "تتعامل مع مياه الجاذبية الطمية ببساطة دون فوهات دقيقة تنسد",
        "تبقي تاج الأشجار كله رطبًا بسقي الأوراق مباشرة",
        "لا تحتاج تسوية لأن الماء ينتشر بالتساوي على أي منحدر",
        "تستهلك ماء أقل من التنقيط لأن الحوض مفتوح للمطر"
      ],
```
Why: Mirrors the new English q3 options; answer stays 0.

### S133: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.ar.json, quiz q4 (options)
Problem: P15
Old text:
```json
      "options": [
        "داخل صفوف محاصيل متراصة تعتمد على مياه بركة مكشوفة شديدة الطمي بلا فلترة",
        "على التلال الحادة العاصفة بمحاذاة الممرات العامة والطرق المزدحمة",
        "فوق المحاصيل الكثيفة المنخفضة كالأعلاف وأحواض الإنبات خلال الساعات الهادئة",
        "للأشجار المتباعدة كالزيتون في صيف جاف عاصف وبمياه خزان محدودة"
      ],
```
New text:
```json
      "options": [
        "للأشجار المتباعدة كالزيتون في صيف جاف عاصف بمياه خزان محدودة",
        "على تلال حادة عاصفة بمحاذاة الطرق العامة والممرات",
        "فوق المحاصيل الكثيفة المنخفضة كالأعلاف وأحواض الإنبات في ساعات الهدوء",
        "لصفوف الخضار على سفح جاف عاصف حيث يجب أن تبقى الأوراق جافة"
      ],
```
Why: Mirrors the new English q4 options; answer stays 2.

### S134: projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-methods-overview.ar.json, quiz q5 (options)
Problem: P15
Old text:
```json
      "options": [
        "يتدفق الجريان السطحي نحو الأسفل ويجرف التربة السطحية والمغذيات",
        "يسحب انجراف الرياح الماء جانبًا من مسام الطين نحو الأسيجة القريبة",
        "يدفع التسرب العميق الماء بسرعة مباشرة إلى طبقات الرمل العميقة",
        "يعمل الغسل النظيف للنقاطات على طرد الطمي الناعم من نهاية كل صف"
      ],
```
New text:
```json
      "options": [
        "يتدفق الجريان السطحي نحو الأسفل ويجرف التربة السطحية والمغذيات",
        "تنتفخ الطينة وتسد السطح فيتسرب الماء بتساوٍ لاحقًا",
        "ينقل التسرب العميق الماء مباشرة تحت منطقة الجذور",
        "يتبخر الماء سريعًا من سطح الطين الدافئ قبل أن يتحرك"
      ],
```
Why: Mirrors the new English q5 options; answer stays 0.

## Quiz rewrites: agri-livestock-safety-boundaries

### S135: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json, quiz q1 (options)
Problem: P16
Old text:
```json
      "options": [
        "It blocks warm sunlight from drying muddy floor alleys cleanly",
        "That rear spot is a blind spot where surprise triggers kicks",
        "It lowers herd appetite near shaded wooden feeding troughs",
        "It confuses flock ear tags checked from outside fence gates"
      ],
```
New text:
```json
      "options": [
        "It makes the animal turn toward you and block the feeding trough",
        "That rear spot is a blind spot where surprise triggers kicks",
        "It encourages the herd to crowd together near the shaded fence",
        "It startles the herd into running toward the open farm gate"
      ],
```
Why: Replaces absurd effects with plausible handling worries; answer stays 1.

### S136: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json, quiz q2 (options)
Problem: P16
Old text:
```json
      "options": [
        "It wants a friendly pat along its shoulder near the gate",
        "It is asking calmly for dry hay inside the front corner",
        "It is falling peacefully asleep in warm afternoon shade",
        "It is giving a warning sign—stop and back away calmly"
      ],
```
New text:
```json
      "options": [
        "It is greeting you calmly and expects a hand-fed treat",
        "It is playing and wants you to step closer to the fence",
        "It is resting and ignores people nearby",
        "It is warning you—stop and back away calmly"
      ],
```
Why: Replaces silly interpretations with plausible misreadings; balances lengths; answer stays 3.

### S137: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json, quiz q3 (options)
Problem: P16
Old text:
```json
      "options": [
        "Breeding males and mothers staying close to newborn young",
        "Resting adult sheep viewed calmly from outside metal rails",
        "Older calm hens pecking dry grain inside a shaded coop run",
        "Young weaned goats watching safely across an outer fence"
      ],
```
New text:
```json
      "options": [
        "Breeding males and mothers staying close to newborn young",
        "Quiet yearling goats that walk toward visitors at the gate",
        "A lone dairy cow standing calmly at the feed barrier",
        "Older ewes that have lambed without trouble before"
      ],
```
Why: All options are livestock classes, requiring judgement rather than a throwaway joke; answer stays 0.

### S138: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json, quiz q4 (options)
Problem: P16
Old text:
```json
      "options": [
        "That every feed sack sits tightly inside the far dead-end corner",
        "That loud music plays steadily to drown out outdoor wind noise",
        "That a clear unobstructed escape path sits open behind you",
        "That the animal's flight zone is blocked off with loose rope"
      ],
```
New text:
```json
      "options": [
        "That the animals are all facing away from you in the corner",
        "That every gate behind you is latched shut to keep others out",
        "That a clear unobstructed escape path sits open behind you",
        "That feed is spread along the far wall so the animals stay still"
      ],
```
Why: Plausible checks replace absurd ones; answer stays 2.

### S139: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.en.json, quiz q5 (options)
Problem: P16
Old text:
```json
      "options": [
        "Any beginner carrying household rope and thick work gloves",
        "Trained stock handlers with proper pens and a veterinarian",
        "Quiet visitors approaching silently directly from the rear",
        "A lone helper shouting sharply inside a locked narrow corner"
      ],
```
New text:
```json
      "options": [
        "Any beginner wearing thick gloves and carrying a strong rope",
        "Trained stock handlers with proper pens and a veterinarian",
        "The nearest visitors if they approach the animal slowly and calmly",
        "One strong helper working alone with a halter and gate"
      ],
```
Why: Plausible unqualified helpers replace absurd ones; answer stays 1.

### S140: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.ar.json, quiz q1 (options)
Problem: P16
Old text:
```json
      "options": [
        "لأنه يحجب الشمس الدافئة عن تجفيف أرضية الممرات الطينية",
        "لأن تلك المنطقة نقطة عمياء قد تدفع الحيوان للركل فجأة",
        "لأنه يقلل شهية القطيع نحو المعالف الخشبية في الظل",
        "لأنه يربك قراءة بطاقات الآذان من خارج بوابات السياج"
      ],
```
New text:
```json
      "options": [
        "يجعل الحيوان يستدير نحوك ويحجب الوصول إلى المعلف",
        "لأن تلك المنطقة نقطة عمياء يفاجئها الاقتراب فتركل",
        "يشجع القطيع على التزاحم قرب السياج المظلل",
        "يفزع القطيع فيندفع نحو بوابة المزرعة المفتوحة"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S141: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.ar.json, quiz q2 (options)
Problem: P16
Old text:
```json
      "options": [
        "يرغب في التربيت الودي على كتفه بالقرب من البوابة",
        "يطلب بهدوء كمية إضافية من التبن الجاف في الزاوية",
        "يستعد للنوم الهادئ تحت ظل فترة الظهيرة الدافئ",
        "يعطي علامة تحذير تستوجب التوقف والتراجع بهدوء"
      ],
```
New text:
```json
      "options": [
        "يرحب بك بهدوء وينتظر قطعة علف من يدك",
        "يلعب ويريد منك الاقتراب أكثر نحو السياج",
        "يرتاح ويتجاهل الناس من حوله",
        "يعطي علامة تحذير فتوقف وتراجع بهدوء"
      ],
```
Why: Mirrors the new English q2 options; answer stays 3.

### S142: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.ar.json, quiz q3 (options)
Problem: P16
Old text:
```json
      "options": [
        "ذكور التربية البالغة والأمهات مع مواليدها الحديثة",
        "أغنام بالغة مستريحة تشاهد بهدوء من خارج الحواجز",
        "دجاجات هادئة تنقر الحبوب الجافة داخل مسكن مظلل",
        "ماعز صغيرة مفطومة تراقب من مسافة خلف السياج"
      ],
```
New text:
```json
      "options": [
        "ذكور التربية البالغة والأمهات الملتصقة بالمواليد الجدد",
        "ماعز صغيرة حول العام تمشي نحو الزوار عند البوابة",
        "بقرة حلوب وحيدة تقف بهدوء عند معلفها",
        "نعاج مسنة ولدت سابقًا دون مشكلات"
      ],
```
Why: Mirrors the new English q3 options; answer stays 0.

### S143: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.ar.json, quiz q4 (options)
Problem: P16
Old text:
```json
      "options": [
        "وجود جميع أكياس الأعلاف داخل الزاوية المغلقة البعيدة",
        "تشغيل أصوات عالية ثابتة لتغطية ضوضاء الرياح الخارجية",
        "بقاء مسار خروج واضح وخالٍ من العوائق خلفك دائمًا",
        "إغلاق مسافة هروب الحيوان بحبل مرتخٍ عند البوابة"
      ],
```
New text:
```json
      "options": [
        "أن تكون جميع الحيوانات متجهة بعيدًا عنك في الزاوية",
        "أن تكون كل البوابات خلفك مغلقة لإبقاء الآخرين خارجًا",
        "أن يبقى مسار خروج واضح خالٍ من العوائق خلفك",
        "أن ينثر العلف على الجدار البعيد فتبقى الحيوانات ساكنة"
      ],
```
Why: Mirrors the new English q4 options; answer stays 2.

### S144: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-safety-boundaries.ar.json, quiz q5 (options)
Problem: P16
Old text:
```json
      "options": [
        "أي مبتدئ يحمل حبلًا منزليًا وقفازات عمل سميكة",
        "متعاملون مدربون بحظائر مجهزة وطبيب بيطري مرخص",
        "زائر هادئ يقترب بصمت من المنطقة الخلفية للحيوان",
        "شخص منفرد يصرخ بصوت عالٍ داخل زاوية ضيقة مقفلة"
      ],
```
New text:
```json
      "options": [
        "أي مبتدئ يرتدي قفازات سميكة ويحمل حبلًا قويًا",
        "متعاملون مدربون بحظائر مجهزة وطبيب بيطري",
        "أقرب الزوار إن اقتربوا من الحيوان ببطء وهدوء",
        "مساعد قوي واحد يعمل وحده برسن وبوابة"
      ],
```
Why: Mirrors the new English q5 options; answer stays 1.

## Quiz rewrites: agri-livestock-water-shelter

### S145: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json, quiz q1 (options)
Problem: P17
Old text:
```json
      "options": [
        "Gravel keeps winter ice solid inside raised metal rims",
        "Rough stone edges trim long animal hooves automatically",
        "Bare stones replace the need to scrub green algae inside",
        "It stops hooves from churning leaks into deep foul mud"
      ],
```
New text:
```json
      "options": [
        "Gravel keeps spilled water from freezing solid around the trough",
        "Rough gravel naturally wears down overgrown hooves as animals stand",
        "A gravel pad keeps the water inside the trough cooler all day",
        "It stops hooves from churning spilled water into deep foul mud"
      ],
```
Why: Plausible misconceptions replace absurd ones; answer stays 3.

### S146: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json, quiz q2 (options)
Problem: P17
Old text:
```json
      "options": [
        "Cooler water stays clearer and slows green algae growth",
        "Shaded troughs fill faster even when float valves jam",
        "Dark shadows stop all wind dust from crossing open yards",
        "Roof shade eliminates the need for sturdy metal latches"
      ],
```
New text:
```json
      "options": [
        "Cooler shaded water stays clearer and slows green algae growth",
        "Shaded troughs need less frequent cleaning because no dust falls",
        "Shade keeps the trough cool enough to stop mosquitoes laying eggs",
        "Shaded water tastes sweeter so animals drink less each day"
      ],
```
Why: Plausible misconceptions replace impossible effects; answer stays 0; lengths balanced.

### S147: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json, quiz q3 (options)
Problem: P17
Old text:
```json
      "options": [
        "Dry baling twine blocks drainage ditches beside winter roofs",
        "Sharp wire rust stains concrete shade pads orange quickly",
        "Animals can swallow scraps and suffer severe internal harm",
        "Loose scrap lowers airflow moving under summer shade roofs"
      ],
```
New text:
```json
      "options": [
        "Twine and wire can wrap around fence posts and weaken them",
        "Rusty metal flakes blow into troughs and cloud the water",
        "Animals can swallow scraps and suffer severe internal harm",
        "Loose scrap tears the wool or feathers of animals rubbing fences"
      ],
```
Why: Replaces unrelated effects with plausible fence hazards; answer stays 2.

### S148: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json, quiz q4 (options)
Problem: P17
Old text:
```json
      "options": [
        "Lower mud turns quickly into cool dry sand for hooves",
        "Moisture stays trapped underneath, softening hooves and air",
        "Fresh straw neutralises strong ammonia odours right away",
        "Extra layers stop winter rain from hitting windbreak walls"
      ],
```
New text:
```json
      "options": [
        "The fresh straw absorbs all the moisture and dries the floor",
        "Moisture stays trapped underneath, softening hooves and air",
        "Fresh straw neutralises strong ammonia odours right away",
        "The deep straw layer keeps hooves warm and clean in winter"
      ],
```
Why: All options are plausible beliefs about bedding; answer stays 1.

### S149: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.en.json, quiz q5 (options)
Problem: P17
Old text:
```json
      "options": [
        "An overhead roof with open sides for steady cross-breeze",
        "A fully sealed windowless room trapping warm humid air",
        "A low bare dirt ditch lying below shaded water troughs",
        "A clear plastic greenhouse film stretched tightly low"
      ],
```
New text:
```json
      "options": [
        "An overhead roof with open sides for steady cross-breeze",
        "A low solid walled shed with one small shaded doorway",
        "A dense windbreak on all sides with a solid metal roof",
        "A clear plastic canopy closed tightly to keep out hot air"
      ],
```
Why: Plausible poor shelters replace absurd ones; answer stays 0.

### S150: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.ar.json, quiz q1 (options)
Problem: P17
Old text:
```json
      "options": [
        "يحفظ الحصى جليد الشتاء صلبًا داخل الحواف المعدنية",
        "تقلم الحجارة الخشنة الحوافر الطويلة بصورة تلقائية",
        "تغني الحجارة العارية عن فرك الطحالب الخضراء داخلًا",
        "تمنع الحوافر من تحويل التسربات إلى وحل عميق"
      ],
```
New text:
```json
      "options": [
        "يمنع الحصى تجمد الماء المنسكب حول المشرب في الشتاء",
        "الحصى الخشن يبرد الحوافر الطويلة تلقائيًا مع الوقوف",
        "قاعدة الحصى تحفظ ماء المشرب أبرد طوال اليوم",
        "تمنع الحوافر من تحويل الماء المنسكب إلى وحل عميق كريه"
      ],
```
Why: Mirrors the new English q1 options; answer stays 3.

### S151: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.ar.json, quiz q2 (options)
Problem: P17
Old text:
```json
      "options": [
        "يبقى الماء أبرد وأصفى ويبطئ نمو الطحالب",
        "تمتلئ المشارب المظللة أسرع حتى لو علقت العوامة",
        "تمنع الظلال الداكنة غبار الرياح من دخول الحظيرة",
        "يلغي سقف الظل الحاجة لمزاليج معدنية متينة"
      ],
```
New text:
```json
      "options": [
        "يبقى الماء أبرد وأصفى ويبطئ نمو الطحالب الخضراء",
        "المشارب المظللة تحتاج تنظيفًا أقل لأن الغبار لا يسقط فيها",
        "الظل يبرد الماء كفاية لمنع البعوض من وضع البيض",
        "الماء المظلل أحلى مذاقًا فتشرب الحيوانات أقل كل يوم"
      ],
```
Why: Mirrors the new English q2 options; answer stays 0.

### S152: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.ar.json, quiz q3 (options)
Problem: P17
Old text:
```json
      "options": [
        "تسد الخيوط الجافة قنوات التصريف بجانب الأسقف",
        "يلوّن صدأ الأسلاك قواعد الظل الخرسانية سريعًا",
        "قد تبتلع الحيوانات الخردة فتصاب بأذى داخلي",
        "تخفض القصاصات حركة الهواء أسفل مظلات الصيف"
      ],
```
New text:
```json
      "options": [
        "قد تلتف الخيوط والأسلاك حول أعمدة السياج وتضعفها",
        "تتطاير قشور المعدن الصدئ إلى المشارب فتعكر الماء",
        "قد تبتلع الحيوانات القصاصات فتصاب بأذى داخلي شديد",
        "تقطع القصاصات صوف الحيوانات أو ريشها عند حك السياج"
      ],
```
Why: Mirrors the new English q3 options; answer stays 2.

### S153: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.ar.json, quiz q4 (options)
Problem: P17
Old text:
```json
      "options": [
        "يتحول الطين السفلي سريعًا إلى رمل بارد جاف",
        "تُحبس الرطوبة بالأسفل فتؤذي الحوافر والهواء",
        "يعادل القش الطازج روائح الأمونيا القوية فورًا",
        "تمنع الطبقات الإضافية وصول المطر لجدار المصد"
      ],
```
New text:
```json
      "options": [
        "يمتص القش الطازج كل الرطوبة ويجفف الأرضية",
        "تبقى الرطوبة محبوسة بالأسفل فتلين الحوافر والهواء",
        "يعادل القش الطازج روائح الأمونيا القوية فورًا",
        "طبقة القش العميقة تبقي الحوافر دافئة ونظيفة شتاءً"
      ],
```
Why: Mirrors the new English q4 options; answer stays 1.

### S154: projects/sanad/product/content/academy/lessons/agriculture/agri-livestock-water-shelter.ar.json, quiz q5 (options)
Problem: P17
Old text:
```json
      "options": [
        "سقف ظل علوي وجوانب مفتوحة لمرور النسيم الحر",
        "غرفة مغلقة بلا نوافذ تحبس الهواء الدافئ الرطب",
        "خندق ترابي منخفض مكشوف يقع أسفل مشارِب المياه",
        "غطاء بلاستيك شفاف مشدود بانخفاض فوق الحظيرة"
      ],
```
New text:
```json
      "options": [
        "سقف علوي وجوانب مفتوحة لمرور نسيم مستمر",
        "سقيفة منخفضة بجدران مصمتة وباب مظلل صغير",
        "مصدات كثيفة من كل الجهات مع سقف معدني مصمت",
        "مظلة بلاستيك شفافة مغلقة بإحكام لصد الهواء الحار"
      ],
```
Why: Mirrors the new English q5 options; answer stays 0.

## Quiz rewrites: agri-low-tunnels-basics

### S155: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json, quiz q1 (options)
Problem: P18
Old text:
```json
      "options": [
        "Thick black mulch film sealed tight along every bed edge",
        "Double layers of clear plastic kept closed through midday",
        "Fine woven insect netting that blocks pests yet lets air flow",
        "Heavy solid board panels placed flat above young squash leaves"
      ],
```
New text:
```json
      "options": [
        "Clear plastic film kept sealed tightly through the warm midday",
        "A double layer of clear plastic opened only at sunset",
        "Fine insect netting that blocks pests while letting air flow",
        "Breathable garden fleece laid directly over the young leaves"
      ],
```
Why: Replaces unrelated covers with plausible warm-weather choices; answer stays 2.

### S156: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json, quiz q2 (options)
Problem: P18
Old text:
```json
      "options": [
        "The sheltered leeward side facing away from the wind",
        "The open windward side directly facing incoming gusts",
        "Both edges completely lifted and unclipped off every hoop",
        "Only the shaded north corner anchored beneath heavy rocks"
      ],
```
New text:
```json
      "options": [
        "The sheltered leeward side facing away from the incoming wind",
        "The windward side facing straight into the morning gusts",
        "Both sides lifted at once and clipped high above the hoops",
        "The lower end of the tunnel nearest the vegetable bed gate"
      ],
```
Why: Plausible venting mistakes replace absurd options; answer stays 0.

### S157: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json, quiz q3 (options)
Problem: P18
Old text:
```json
      "options": [
        "So rain puddles collect inside deep hollows right along the top edge",
        "So strong afternoon wind slides easily underneath every loose clip",
        "So weed seeds drop cleanly toward the middle of the walking path",
        "Because wet film touching foliage spreads chill and fungal rot"
      ],
```
New text:
```json
      "options": [
        "So rain runs off the cover and collects in the centre of the bed",
        "So warm air can enter easily beneath the lower edges of the film",
        "So leaves stay shaded and do not grow too tall under the cover",
        "Because wet film touching foliage spreads chill and fungal rot"
      ],
```
Why: Plausible reasons replace absurd ones; answer stays 3.

### S158: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json, quiz q4 (options)
Problem: P18
Old text:
```json
      "options": [
        "Morning dew clears off the inner ceiling much faster than normal",
        "Wind slips beneath the open edge and lifts or tears the cover",
        "Insect pests settle peacefully outside the loose raised edge",
        "Soil moisture stays noticeably cooler during peak afternoon sun"
      ],
```
New text:
```json
      "options": [
        "Morning dew clears from the inner ceiling much faster than usual",
        "Wind slips beneath the open edge and lifts or tears the cover",
        "The loose edge lets rain drain safely into the bed instead of pooling",
        "Soil moisture stays cooler because air circulates under the cover"
      ],
```
Why: Replaces unrelated options with plausible effects of a loose cover; answer stays 1.

### S159: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.en.json, quiz q5 (options)
Problem: P18
Old text:
```json
      "options": [
        "It shields light chill while lowering the risk of sudden overheating",
        "It keeps flying heavy beetles permanently outside thick woody bark",
        "It replaces the need for soil irrigation during warm dry weeks",
        "It prevents deep clay beds from softening after steady winter rain"
      ],
```
New text:
```json
      "options": [
        "It shields light chill while lowering the risk of sudden overheating",
        "It warms the soil faster than plastic by letting sunlight pass through",
        "It keeps every insect out while trapping maximum heat at night",
        "It stops condensation forming inside the tunnel during cold nights"
      ],
```
Why: Plausible claims replace absurd ones; answer stays 0.

### S160: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.ar.json, quiz q1 (options)
Problem: P18
Old text:
```json
      "options": [
        "ملش أسود سميك محكم الإغلاق على كل حواف الحوض",
        "طبقتان من البلاستيك الشفاف المغلق حتى الظهيرة",
        "شبك حشرات ناعم يمنع الآفات ويسمح بمرور الهواء",
        "ألواح خشبية صلبة موضوعة فوق أوراق الكوسا الفتية"
      ],
```
New text:
```json
      "options": [
        "غشاء بلاستيك شفاف محكم الإغلاق طوال الظهيرة الدافئة",
        "طبقتان من البلاستيك الشفاف تفتحان عند الغروب فقط",
        "شبك حشرات ناعم يمنع الآفات ويسمح بمرور الهواء",
        "قماش حماية خفيف موضوع مباشرة فوق الأوراق الفتية"
      ],
```
Why: Mirrors the new English q1 options; answer stays 2.

### S161: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.ar.json, quiz q2 (options)
Problem: P18
Old text:
```json
      "options": [
        "الجانب المحمي المعاكس لاتجاه هبوب الرياح",
        "الجانب المكشوف المواجه مباشرة لهبات الرياح",
        "كلتا الحافتين بعد فك جميع المشابك بالكامل",
        "الزاوية الشمالية المظللة المثبتة بحجارة ثقيلة"
      ],
```
New text:
```json
      "options": [
        "الجانب المحمي المعاكس للرياح القادمة",
        "الجانب المواجه مباشرة لهبات الصباح القوية",
        "الجانبين معًا بعد فك المشابك ورفعهما عاليًا",
        "الطرف السفلي الأقرب إلى بوابة حوض الخضار"
      ],
```
Why: Mirrors the new English q2 options; answer stays 0.

### S162: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.ar.json, quiz q3 (options)
Problem: P18
Old text:
```json
      "options": [
        "لتتجمع مياه الأمطار داخل تجاويف عميقة على الحافة العليا",
        "لتنزلق رياح الظهيرة القوية بسهولة أسفل كل مشبك مرتخٍ",
        "لتسقط بذور الأعشاب الضارة نحو منتصف ممر المشي الترابي",
        "لأن ملامسة الغطاء الرطب للأوراق تنقل البرودة والتعفن"
      ],
```
New text:
```json
      "options": [
        "حتى يجري المطر عن الغطاء ويتجمع في وسط الحوض",
        "حتى يدخل الهواء الدافئ بسهولة تحت الحواف السفلية",
        "حتى تبقى الأوراق مظللة فلا تطول كثيرًا تحت الغطاء",
        "لأن ملامسة الغطاء الرطب للأوراق تنقل البرودة والتعفن"
      ],
```
Why: Mirrors the new English q3 options; answer stays 3.

### S163: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.ar.json, quiz q4 (options)
Problem: P18
Old text:
```json
      "options": [
        "يجف الندى الصباحي عن السطح الداخلي أسرع من المعتاد",
        "تتسلل الرياح تحت الحافة المفتوحة وترفع الغطاء وتمزقه",
        "تستقر الحشرات الضارة خارج الحافة المرتفعة بهدوء",
        "تبقى رطوبة التربة أبرد بوضوح خلال ذروة حر الظهيرة"
      ],
```
New text:
```json
      "options": [
        "يجف الندى عن السقف الداخلي أسرع من المعتاد",
        "تتسلل الرياح تحت الحافة المفتوحة وترفع الغطاء وتمزقه",
        "تتسرب مياه الأمطار بأمان إلى الحوض بدل تجمعها فوق الغطاء",
        "تبقى رطوبة التربة أبرد لأن الهواء يدور أسفل الغطاء"
      ],
```
Why: Mirrors the new English q4 options; answer stays 1.

### S164: projects/sanad/product/content/academy/lessons/agriculture/agri-low-tunnels-basics.ar.json, quiz q5 (options)
Problem: P18
Old text:
```json
      "options": [
        "يحمي من البرودة الخفيفة مع خطر أقل لارتفاع الحرارة",
        "يبعد الخنافس الكبيرة عن لحاء الأشجار الخشبي السميك",
        "يلغي الحاجة إلى ري التربة خلال الأسابيع الدافئة الجافة",
        "يمنع أحواض الطين العميقة من التلين بعد أمطار الشتاء"
      ],
```
New text:
```json
      "options": [
        "يحمي من البرودة الخفيفة مع خطر أقل لارتفاع الحرارة",
        "يدفئ التربة أسرع من البلاستيك بمرور ضوء الشمس",
        "يمنع كل الحشرات ويحبس أقصى قدر من الحرارة ليلًا",
        "يمنع تكون التكثف داخل النفق في الليالي الباردة"
      ],
```
Why: Mirrors the new English q5 options; answer stays 0.

## Quiz rewrites: agri-poultry-coop-basics

### S165: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json, quiz q1 (options)
Problem: P19
Old text:
```json
      "options": [
        "High vents release stale moist air without chilling birds",
        "Lower floor slots stop all wild predators from digging in",
        "Closed tight walls hold extra oxygen near dry wood shavings",
        "Roof vents replace the need for clean daily drinking water"
      ],
```
New text:
```json
      "options": [
        "High vents release stale moist air without blowing cold drafts on birds",
        "High vents keep out all rain and let the litter stay completely dry",
        "Warm air sinks to the floor so high vents pull in cold fresh air",
        "High openings let droppings fall out of the coop without sweeping"
      ],
```
Why: Plausible ventilation beliefs replace absurd effects; answer stays 0.

### S166: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json, quiz q2 (options)
Problem: P19
Old text:
```json
      "options": [
        "Hens lay cleaner eggs directly across smooth sleeping rails",
        "Lower boxes keep heavy waterers safe under resting perches",
        "Hens choose the highest spot to sleep, keeping nests clean",
        "Low roosts trap sharp drafts below summer shade roof panels"
      ],
```
New text:
```json
      "options": [
        "Higher roosts keep laying hens warmer during cold winter nights",
        "Nest boxes underneath stay dry because droppings roll off the roof",
        "Hens naturally choose the highest spot to sleep, keeping nests clean",
        "Hens lay more eggs when their nests sit below their sleeping bars"
      ],
```
Why: Replaces absurd claims with plausible nesting/roosting beliefs; answer stays 2.

### S167: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json, quiz q3 (options)
Problem: P19
Old text:
```json
      "options": [
        "Along the dry shaded wall beside a clear swept walkway",
        "Directly underneath sleeping roost bars where droppings fall",
        "Raised slightly at bird back height above clean dry litter",
        "Inside a covered outdoor run shaded during peak afternoon sun"
      ],
```
New text:
```json
      "options": [
        "Along a dry shaded wall away from the sleeping perches",
        "Directly underneath sleeping roost bars where droppings fall",
        "Hanging at bird back height above clean dry litter",
        "Inside the covered run shaded during peak afternoon sun"
      ],
```
Why: Keeps the one "never" location among normal safe placements; answer stays 1.

### S168: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json, quiz q4 (options)
Problem: P19
Old text:
```json
      "options": [
        "Thin wire rusts immediately beneath shaded dry coop roofs",
        "Twisted netting stops morning breezes from leaving high vents",
        "Welded metal reflects winter heat onto hanging water bowls",
        "Predators rip thin wire; welded mesh resists them"
      ],
```
New text:
```json
      "options": [
        "Thin twisted wire rusts much faster in damp outdoor air",
        "Welded mesh lets more morning breezes enter high vents",
        "Twisted wire snags feathers more often than stiff mesh",
        "Predators rip thin wire; welded mesh resists them"
      ],
```
Why: Plausible mesh concerns replace absurd ones; answer stays 3.

### S169: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.en.json, quiz q5 (options)
Problem: P19
Old text:
```json
      "options": [
        "Brushing dry litter dust off your shirt inside the kitchen",
        "Wash hands with soap and keep coop boots separate",
        "Using the same plastic sink sponge for waterers and dishes",
        "Leaving worn gloves inside open grain feed drums overnight"
      ],
```
New text:
```json
      "options": [
        "Rinsing hands quickly with cold water before checking eggs",
        "Wash hands with soap and keep coop boots separate",
        "Washing feeders with household dishes in the kitchen sink",
        "Shaking dust off your boots inside the coop doorway"
      ],
```
Why: Plausible hygiene mistakes replace obvious ones; answer stays 1.

### S170: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json, quiz q1 (options)
Problem: P19
Old text:
```json
      "options": [
        "تسمح بخروج الهواء الرطب دون تعريض الطيور للبرد",
        "تمنع الفتحات الأرضية جميع المفترسات من الحفر",
        "تحبس الجدران المقفلة أكسجينًا أكثر قرب النشارة",
        "تغني فتحات السقف عن تغيير مياه الشرب يوميًا"
      ],
```
New text:
```json
      "options": [
        "تخرج الفتحات العلوية الهواء الرطب دون دفع تيارات باردة على الطيور",
        "تمنع الفتحات العالية كل مياه المطر وتبقي الفرشة جافة تمامًا",
        "الهواء الدافئ يهبط إلى الأرض فتسحب الفتحات العالية هواءً باردًا",
        "تسمح الفتحات العالية بسقوط الفضلات خارج القن دون كنس"
      ],
```
Why: Mirrors the new English q1 options; answer stays 0.

### S171: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json, quiz q2 (options)
Problem: P19
Old text:
```json
      "options": [
        "تضع الدجاجات بيضًا أنظف فوق قضبان النوم الملساء",
        "تحمي الصناديق المنخفضة أواني الماء أسفل المجاثم",
        "تنام الطيور في الأعلى فتبقى أعشاش البيض نظيفة",
        "تحبس المجاثم المنخفضة التيارات تحت سقف التظليل"
      ],
```
New text:
```json
      "options": [
        "المجاثم الأعلى تحفظ الدجاج البياض أدفأ في ليالي الشتاء",
        "صناديق البيض أسفلها تبقى جافة لأن الفضلات تنزلق عن السقف",
        "تنام الدجاجات في الأعلى طبيعيًا فتبقى أعشاش البيض نظيفة",
        "الدجاج يضع بيضًا أكثر عندما تكون الأعشاش تحت مجاثمه"
      ],
```
Why: Mirrors the new English q2 options; answer stays 2.

### S172: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json, quiz q3 (options)
Problem: P19
Old text:
```json
      "options": [
        "على الجدار المظلل الجاف بجانب ممر مشي نظيف",
        "مباشرة أسفل قضبان المجاثم حيث تسقط الفضلات",
        "مرفوعة بارتفاع ظهر الطائر فوق فرشة جافة نظيفة",
        "داخل مسرح خارجي مظلل وقت حر الظهيرة الشديد"
      ],
```
New text:
```json
      "options": [
        "على جدار مظلل جاف بعيدًا عن مجاثم النوم",
        "مباشرة أسفل قضبان المجاثم حيث تتساقط الفضلات",
        "معلقة بارتفاع ظهر الطائر فوق فرشة جافة نظيفة",
        "داخل مسرح مغطى مظلل خلال حر الظهيرة"
      ],
```
Why: Mirrors the new English q3 options; answer stays 1.

### S173: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json, quiz q4 (options)
Problem: P19
Old text:
```json
      "options": [
        "يصدأ الشبك الرقيق فورًا تحت أسقف القن المظللة",
        "يمنع السلك الملتوي نسمات الصباح من دخول الفتحات",
        "يعكس المعدن الملحوم دفء الشتاء نحو أواني الماء",
        "تمزق المفترسات الشبك الرقيق ويقاومها الملحوم"
      ],
```
New text:
```json
      "options": [
        "السلك الملتوي الرقيق يصدأ أسرع بكثير في الهواء الخارجي الرطب",
        "الشبك الملحوم يسمح بدخول نسيم الصباح إلى الفتحات العلوية",
        "السلك الملتوي يعلق الريش أكثر من الشبك المعدني الصلب",
        "المفترسات تمزق السلك الرقيق بينما يقاومها الشبك الملحوم"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S174: projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-coop-basics.ar.json, quiz q5 (options)
Problem: P19
Old text:
```json
      "options": [
        "نفض غبار الفرشة الجاف عن القميص داخل المطبخ",
        "غسل اليدين بالصابون وفصل أحذية القن عن المنزل",
        "استخدام إسفنجة الحوض نفسها للمشارب والأطباق",
        "ترك القفازات المستعملة داخل براميل العلف ليلاً"
      ],
```
New text:
```json
      "options": [
        "شطف اليدين سريعًا بماء بارد قبل تفقد البيض",
        "غسل اليدين بالصابون وفصل أحذية القن عن المنزل",
        "غسل المعالف مع أطباق المطبخ في حوض المنزل",
        "نفض غبار الأحذية داخل مدخل القن"
      ],
```
Why: Mirrors the new English q5 options; answer stays 1.

## Quiz rewrites: agri-rainwater-harvesting-basics

### S175: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json, quiz q1 (options)
Problem: P20
Old text:
```json
      "options": [
        "It traps the initial dusty roof wash away from clean storage",
        "It softens hard lime salts permanently inside full concrete tanks",
        "It lifts low runoff upward onto elevated hillside orchards",
        "It filters invisible bacteria out to meet drinking standards"
      ],
```
New text:
```json
      "options": [
        "It traps the initial dusty roof wash away from clean storage",
        "It traps leaves and twigs before water reaches the gutter mesh",
        "It slows the first heavy flow so the tank can fill more evenly",
        "It adds oxygen to the first rainwater to keep storage fresh"
      ],
```
Why: Replaces absurd roles with plausible first-flush misconceptions; answer stays 0.

### S176: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json, quiz q2 (options)
Problem: P20
Old text:
```json
      "options": [
        "It boosts gravity water pressure along outdoor drip laterals",
        "It stops roof rust flakes from blowing out onto flat pads",
        "It blocks mosquitoes, lizards, and debris from entering tanks",
        "It turns slow winter overflow quickly into steady summer mist"
      ],
```
New text:
```json
      "options": [
        "It stops leaves from washing out of the overflow onto the gravel",
        "It keeps small birds from nesting inside the main storage tank",
        "It blocks mosquitoes, lizards, and debris from entering tanks",
        "It prevents stored rainwater from evaporating through the pipe"
      ],
```
Why: Plausible purposes replace absurd ones; answer stays 2.

### S177: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json, quiz q3 (options)
Problem: P20
Old text:
```json
      "options": [
        "Straight down into unlined soft dirt touching the tank base",
        "Across a gravel splash pad downhill away from footings",
        "Directly backwards into household kitchen drinking faucets",
        "Toward uncovered electrical pump boxes beside the shed wall"
      ],
```
New text:
```json
      "options": [
        "Into soft garden soil right beside the tank foundation pads",
        "Across a firm gravel splash pad sloping downhill away from footings",
        "Along the shed wall where it can soak into the wall footing",
        "Onto the flat driveway so it evaporates before reaching plants"
      ],
```
Why: Plausible poor choices replace absurd ones; answer stays 1; lengths balanced.

### S178: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json, quiz q4 (options)
Problem: P20
Old text:
```json
      "options": [
        "Stored roof rain carries zero dissolved minerals for roots",
        "Dark opaque tanks heat cold rainwater above safe tap limits",
        "First-flush pipes force too much soap residue into tanks",
        "Roof runoff can hold unseen microbes and requires treatment"
      ],
```
New text:
```json
      "options": [
        "Roof water contains too many plant nutrients for household pipes",
        "Dark tanks make rainwater too warm to drink during summer months",
        "First-flush pipes add garden dust that settles in household taps",
        "Roof runoff may carry unseen microbes and needs proper treatment first"
      ],
```
Why: Plausible concerns replace unrelated ones; answer stays 3.

### S179: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.en.json, quiz q5 (options)
Problem: P20
Old text:
```json
      "options": [
        "Balance loosely on an old farm bucket beside wet concrete",
        "Hire trained workers equipped with proper safe access gear",
        "Climb straight onto wet corrugated sheets during evening sun",
        "Disconnect the ground base pad so rain falls beside the wall"
      ],
```
New text:
```json
      "options": [
        "Climb a sturdy ladder alone and clear leaves from the gutter quickly",
        "Hire trained workers equipped with proper ladders and safe access gear",
        "Lean out of an upper window and pull leaves toward you with a rake",
        "Stand on the tank roof and reach across to clear the gutter by hand"
      ],
```
Why: Replaces obvious absurd actions with plausible unsafe shortcuts; answer stays 1.

### S180: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.ar.json, quiz q1 (options)
Problem: P20
Old text:
```json
      "options": [
        "يحجز أول دفعة مغبرة عن السطح بعيدًا عن الخزان",
        "يزيل الأملاح الجيرية نهائيًا داخل الخزانات الممتلئة",
        "يرفع الجريان المنخفض نحو البساتين فوق التلال",
        "ينقّي البكتيريا غير المرئية ليبلغ معايير الشرب"
      ],
```
New text:
```json
      "options": [
        "يحجز أول دفعة مغبرة من غسل السطح بعيدًا عن الخزان النظيف",
        "يحتجز الأوراق والأغصان قبل بلوغها مصفاة المزراب",
        "يبطئ أول تدفق غزير كي يمتلئ الخزان بتساوٍ أكبر",
        "يضيف أكسجينًا إلى أول مطر ليبقى المخزون منعشًا"
      ],
```
Why: Mirrors the new English q1 options; answer stays 0.

### S181: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.ar.json, quiz q2 (options)
Problem: P20
Old text:
```json
      "options": [
        "يرفع ضغط الجاذبية على طول خطوط التنقيط الخارجية",
        "يمنع قشور الصدأ من التطاير فوق قواعد الخرسانة",
        "يمنع البعوض والسحالي والشوائب من دخول الخزان",
        "يحول فائض الشتاء البطيء سريعًا إلى رذاذ صيفي"
      ],
```
New text:
```json
      "options": [
        "يمنع تساقط الأوراق من الفائض إلى الحصى",
        "يمنع الطيور الصغيرة من التعشيش داخل خزان التخزين",
        "يمنع البعوض والسحالي والشوائب من دخول الخزان",
        "يمنع تبخر ماء المطر المخزن عبر الأنبوب"
      ],
```
Why: Mirrors the new English q2 options; answer stays 2.

### S182: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.ar.json, quiz q3 (options)
Problem: P20
Old text:
```json
      "options": [
        "مباشرة إلى تربة طرية غير مبطنة تلامس قاعدة الخزان",
        "عبر وسادة حصى منحدرة بعيدًا عن قواعد الأساس",
        "عكسيًا مباشرة نحو صنابير مياه الشرب في المطبخ",
        "باتجاه علب المضخات الكهربائية المكشوفة قرب الجدار"
      ],
```
New text:
```json
      "options": [
        "إلى تربة حديقة طرية ملاصقة لقاعدة الخزان مباشرة",
        "عبر وسادة حصى صلبة منحدرة بعيدًا عن قواعد الأساس",
        "على امتداد جدار السقيفة حيث يتسرب إلى قاعدته",
        "فوق الممر المستوي ليبخر قبل بلوغ النباتات"
      ],
```
Why: Mirrors the new English q3 options; answer stays 1.

### S183: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.ar.json, quiz q4 (options)
Problem: P20
Old text:
```json
      "options": [
        "لأن ماء المطر المخزن يخلو تمامًا من معادن الجذور",
        "لأن الخزانات المعتمة تسخن الماء فوق حد الشرب",
        "لأن أنابيب الغسلة الأولى تضخ صابونًا داخل الخزان",
        "لأن جريان السطح قد يحمل ميكروبات ويتطلب معالجة"
      ],
```
New text:
```json
      "options": [
        "لأن ماء السطح يحمل مغذيات نباتية كثيرة لمواسير المنزل",
        "لأن الخزانات الداكنة تدفئ ماء المطر أكثر من اللازم للشرب صيفًا",
        "لأن أنابيب الغسلة الأولى تضيف غبار الحديقة إلى صنابير المنزل",
        "لأن جريان السطح قد يحمل ميكروبات غير مرئية ويحتاج معالجة"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S184: projects/sanad/product/content/academy/lessons/agriculture/agri-rainwater-harvesting-basics.ar.json, quiz q5 (options)
Problem: P20
Old text:
```json
      "options": [
        "التوازن فوق دلو مزرعة قديم بجانب الأرضية المبللة",
        "استدعاء عمال مدربين مجهزين بمعدات وصول آمنة",
        "التسلق مباشرة فوق ألواح السقف الرطبة وقت الغروب",
        "فصل قاعدة الخزان الأرضية ليسقط المطر جنب الجدار"
      ],
```
New text:
```json
      "options": [
        "تسلق سلم متين بمفردك وتنظيف المزراب سريعًا",
        "استدعاء عمال مدربين بسلالم سليمة ومعدات وصول آمنة",
        "الميل من نافذة علوية وسحب الأوراق بمشط طويل",
        "الوقوف على سطح الخزان ومد اليد لتنظيف المزراب"
      ],
```
Why: Mirrors the new English q5 options; answer stays 1.

## Quiz rewrites: agri-seasonal-crop-families

### S185: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json, quiz q1 (options)
Problem: P21
Old text:
```json
      "options": [
        "Plant potatoes since underground tubers avoid upper leaf blight issues",
        "Sow peppers right away since smaller fruits need less bed water",
        "Plant green beans or peas from the unrelated legume family",
        "Transplant eggplants directly down the same loosened drip row line"
      ],
```
New text:
```json
      "options": [
        "Plant potatoes since underground tubers avoid upper leaf blight issues",
        "Sow peppers right away since smaller fruits need less water in the bed",
        "Plant green beans or peas from the legume family in the same bed",
        "Transplant eggplants directly down the same loosened drip row line"
      ],
```
Why: Removes the giveaway "unrelated" wording and balances lengths; answer stays 2.

### S186: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json, quiz q2 (options)
Problem: P21
Old text:
```json
      "options": [
        "Its roots partner with soil bacteria to boost extra soil nitrogen",
        "It bolts quickly into bitter flower stalks before forming full heads",
        "Its outer leaves thicken into tough woody vines like summer squash",
        "It waits dormant underground until autumn rain cools the bed crust"
      ],
```
New text:
```json
      "options": [
        "Its leaves turn dark green and grow sweeter as the heat rises",
        "It bolts into bitter flower stalks before forming full heads",
        "Its roots swell into tough woody tubers instead of leafy heads",
        "It grows slowly but keeps forming firm heads through the heat"
      ],
```
Why: Replaces absurd effects with plausible beliefs about summer lettuce/spinach; answer stays 1.

### S187: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json, quiz q3 (options)
Problem: P21
Old text:
```json
      "options": [
        "Legume roots help enrich soil nitrogen for later heavy feeders",
        "Bean vines leave permanent thick shade cloth above winter beds",
        "Pea roots turn heavy sticky clay instantly into coarse loose sand",
        "Legumes block all wind drift from nearby overhead sprinkler zones"
      ],
```
New text:
```json
      "options": [
        "Legume roots help enrich soil nitrogen for later heavy feeders",
        "Bean vines leave nitrogen-rich shade that protects winter seedlings",
        "Pea roots loosen heavy clay and turn it into coarse sandy soil",
        "Legume roots release a natural weed killer that clears the next bed"
      ],
```
Why: Plausible soil beliefs replace impossible effects; answer stays 0.

### S188: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json, quiz q4 (options)
Problem: P21
Old text:
```json
      "options": [
        "Green peas and sweet climbing cucumbers along a shared trellis",
        "Red onions and fresh yellow summer squash on raised loam beds",
        "Staked garden tomatoes and warm-season field maize rows nearby",
        "Head cabbage and crisp quick-growing radishes in cool seasons"
      ],
```
New text:
```json
      "options": [
        "Green peas and sweet climbing cucumbers along one shared trellis",
        "Red onions and fresh yellow summer squash on raised loamy beds",
        "Staked garden tomatoes and field maize rows growing nearby",
        "Head cabbage and crisp quick-growing radishes for cool seasons"
      ],
```
Why: Keeps the good real-crop question and balances lengths so the right answer is not longest; answer stays 3.

### S189: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.en.json, quiz q5 (options)
Problem: P21
Old text:
```json
      "options": [
        "Plant the exact same variety twice as densely to offset early losses",
        "Consult a local agricultural extension officer and clear sick residue",
        "Water heavily every morning to flush soil-borne fungi straight downhill",
        "Till wet clay deeply right after rain to bury wilted lower leaves"
      ],
```
New text:
```json
      "options": [
        "Apply a general garden fertiliser each week to strengthen the plants",
        "Consult a local agricultural extension officer and clear sick residue",
        "Water more deeply every morning to dilute the soil disease downhill",
        "Till the wet clay deeply after rain to bury the sick plant remains"
      ],
```
Why: Plausible reactions replace obviously bad ones; answer stays 1.

### S190: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json, quiz q1 (options)
Problem: P21
Old text:
```json
      "options": [
        "زراعة البطاطا لأن درناتها الأرضية تتجنب لفحة الأوراق العلوية",
        "زراعة الفلفل فورًا لأن ثماره الأصغر تحتاج ماءً أقل في الحوض",
        "زراعة الفاصولياء أو البازلاء من عائلة البقوليات المختلفة",
        "غرس شتلات الباذنجان مباشرة على خط التنقيط المفكك نفسه"
      ],
```
New text:
```json
      "options": [
        "زراعة البطاطا لأن درناتها الأرضية تتجنب لفحة الأوراق العلوية",
        "زراعة الفلفل فورًا لأن ثماره الأصغر تحتاج ماءً أقل في الحوض",
        "زراعة الفاصولياء أو البازلاء من عائلة البقوليات في الحوض نفسه",
        "غرس شتلات الباذنجان مباشرة على خط التنقيط المفكك نفسه"
      ],
```
Why: Mirrors the new English q1 options; answer stays 2.

### S191: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json, quiz q2 (options)
Problem: P21
Old text:
```json
      "options": [
        "تتعاون جذورهما مع بكتيريا التربة لرفع النيتروجين الزائد",
        "يتجهان سريعًا للإزهار المرّ قبل تكوين رؤوس كاملة طرية",
        "تتخشب أوراقهما الخارجية كأوراق الكوسا الصيفية الممتدة",
        "تبقى البادرات كامنة تحت الأرض حتى يبرّد مطر الخريف السطح"
      ],
```
New text:
```json
      "options": [
        "تصبح أوراقها خضراء داكنة وأكثر حلاوة مع ارتفاع الحرارة",
        "تتجه سريعًا إلى شماريخ زهرية مرة قبل تكوين رؤوس كاملة",
        "تتضخم جذورها إلى درنات خشبية بدل الرؤوس الورقية",
        "تنمو ببطء لكنها تستمر في تكوين رؤوس متماسكة رغم الحر"
      ],
```
Why: Mirrors the new English q2 options; answer stays 1.

### S192: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json, quiz q3 (options)
Problem: P21
Old text:
```json
      "options": [
        "تدعم جذور البقوليات نيتروجين التربة للمحاصيل الشرهة بعدها",
        "تترك سيقان الفاصولياء تظليلًا سميكًا دائمًا فوق أحواض الشتاء",
        "تحوّل جذور البازلاء الطين اللزج الثقيل فورًا إلى رمل مفكك",
        "تمنع البقوليات انجراف رذاذ الرياح من خطوط الرش المجاورة"
      ],
```
New text:
```json
      "options": [
        "جذور البقوليات تغني التربة بالنيتروجين للمحاصيل الشرهة بعدها",
        "سيقان الفاصولياء تترك ظلًا غنيًا بالنيتروجين يحمي شتلات الشتاء",
        "جذور البازلاء تفكك الطين الثقيل فتحوله إلى تربة رملية خشنة",
        "جذور البقوليات تفرز مبيد أعشاب طبيعيًا ينظف الحوض التالي"
      ],
```
Why: Mirrors the new English q3 options; answer stays 0.

### S193: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json, quiz q4 (options)
Problem: P21
Old text:
```json
      "options": [
        "البازلاء الخضراء والخيار المتسلق على تعريشة مشتركة واحدة",
        "البصل الأحمر والكوسا الصفراء فوق أحواض مزيجة مرتفعة",
        "الطماطم المدعّمة وصفوف الذرة الحقلية الدافئة القريبة",
        "الملفوف والفجل السريع النمو في المواسم الباردة اللطيفة"
      ],
```
New text:
```json
      "options": [
        "البازلاء الخضراء والخيار المتسلق الحلو على تعريشة مشتركة",
        "البصل الأحمر والكوسا الصفراء الطازجة فوق أحواض مزيجة",
        "الطماطم المدعمة وصفوف الذرة الحقلية المتنامية قربها",
        "الملفوف والفجل السريع النمو للمواسم الباردة اللطيفة"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S194: projects/sanad/product/content/academy/lessons/agriculture/agri-seasonal-crop-families.ar.json, quiz q5 (options)
Problem: P21
Old text:
```json
      "options": [
        "إعادة زراعة الصنف نفسه بكثافة مضاعفة لتعويض الخسارة المبكرة",
        "استشارة مهندس الإرشاد الزراعي وإزالة البقايا المصابة تمامًا",
        "السقاية بغزارة كل صباح لغسل فطريات التربة نحو أسفل المنحدر",
        "حراثة الطين المبلل بعمق بعد المطر مباشرة لدفن الأوراق الذابلة"
      ],
```
New text:
```json
      "options": [
        "إضافة سماد حديقة عام أسبوعيًا لتقوية النباتات",
        "استشارة مهندس إرشاد محلي وإزالة البقايا المريضة",
        "سقاية أعمق كل صباح لتخفيف مرض التربة نحو المنحدر",
        "حراثة الطين المبلل بعمق بعد المطر لدفن بقايا النباتات"
      ],
```
Why: Mirrors the new English q5 options; answer stays 1.

## Quiz rewrites: agri-seedbed-preparation

### S195: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json, quiz q1 (options)
Problem: P22
Old text:
```json
      "options": [
        "Walkways cool clay faster by exposing soil to wind",
        "Boots on paths stop root-zone soil from compacting",
        "Paths guide runoff quickly down unlevelled rows",
        "Narrow paths keep weeds from sprouting on beds"
      ],
```
New text:
```json
      "options": [
        "Walkways warm the clay beds faster by letting sun reach them",
        "Boots kept on paths stop root-zone soil from compacting",
        "Paths hold water so bed edges stay evenly moist",
        "Narrow paths stop weeds from spreading into the growing beds"
      ],
```
Why: Plausible misconceptions replace absurd ones; answer stays 1.

### S196: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json, quiz q2 (options)
Problem: P22
Old text:
```json
      "options": [
        "Across the slope along contours to slow runoff",
        "Straight down the steepest line so rain exits fast",
        "In tight circles around the lowest muddy corner",
        "Diagonally toward the nearest bare dirt road"
      ],
```
New text:
```json
      "options": [
        "Across the slope along the contour lines to slow runoff",
        "Straight down the slope so rainwater drains away fastest",
        "Around the perimeter of the plot following the boundary fence",
        "At right angles to the contour so each row dries quickly"
      ],
```
Why: Plausible wrong orientations replace absurd ones; answer stays 0.

### S197: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json, quiz q3 (options)
Problem: P22
Old text:
```json
      "options": [
        "Level beds stop sun from drying black drip tubing",
        "Flat soil keeps earthworms in deeper layers",
        "Even height lines weeds up for faster pulling",
        "Humps stay dry while hollows hold extra water"
      ],
```
New text:
```json
      "options": [
        "Level beds stop the sun from drying out black drip tubing",
        "Flat soil keeps earthworms working in the deeper layers",
        "Even height lines weeds up so they are easier to pull",
        "High humps stay dry while low hollows collect extra water"
      ],
```
Why: Plausible reasons replace absurd ones; answer stays 3.

### S198: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json, quiz q4 (options)
Problem: P22
Old text:
```json
      "options": [
        "Heavy wet clay soil sitting flat where winter puddles linger for long periods",
        "Shady cool spring plots where roots need extra drainage and quicker warming",
        "Hot dry land with sandy soil where edges help hold water",
        "Steep rocky hillsides with shallow topsoil prone to fast downhill runoff"
      ],
```
New text:
```json
      "options": [
        "Heavy wet clay soil sitting flat where winter puddles linger for long periods",
        "Shady cool spring plots where roots need extra drainage and quicker warming",
        "Hot dry sandy land where low edges help hold scarce irrigation water",
        "Steep rocky hillsides with shallow topsoil prone to fast downhill runoff"
      ],
```
Why: Balances option lengths; answer stays 2.

### S199: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.en.json, quiz q5 (options)
Problem: P22
Old text:
```json
      "options": [
        "Mix fresh unrotted manure deeply inside to soak up extra surface moisture",
        "Wait until the soil dries enough to crumble softly when gently pressed",
        "Flip the deeper subsoil layer on top using a heavy shovel before sowing",
        "Walk firmly down the centre of the bed to press out remaining air spaces"
      ],
```
New text:
```json
      "options": [
        "Mix fresh unrotted manure and straw deeply to dry the wet soil faster",
        "Wait until the soil dries enough to crumble softly in your hand",
        "Fork the wet clay deeply now so it dries into loose crumbs later",
        "Walk firmly across the bed to squeeze out the excess water"
      ],
```
Why: Plausible actions replace absurd ones; answer stays 1.

### S200: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.ar.json, quiz q1 (options)
Problem: P22
Old text:
```json
      "options": [
        "تبرد الممرات الطين العميق بتعريض التربة للريح",
        "بقاء الأقدام عليها يمنع انضغاط تربة منطقة الجذر",
        "تسمح لمياه الأمطار بالانجراف فوق الصفوف المائلة",
        "ترفع الممرات ملوحة السطح فتضعف إنبات الأعشاب"
      ],
```
New text:
```json
      "options": [
        "تبرد الممرات الطين العميق بتعريض التربة للشمس",
        "بقاء الأحذية على الممرات يمنع انضغاط تربة منطقة الجذور",
        "تحتفظ الممرات بماء إضافي فتبقى حواف الحوض رطبة",
        "الممرات الضيقة تمنع انتشار الأعشاب إلى أحواض الزراعة"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S201: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.ar.json, quiz q2 (options)
Problem: P22
Old text:
```json
      "options": [
        "بعرض الميل وفق الكنتور لإبطاء الجريان السطحي",
        "نزولًا مع أشد انحدار لتخرج المياه فورًا من الأرض",
        "على شكل دوائر حول أخفض زاوية يتجمع فيها الطين",
        "بشكل مائل نحو أقرب طريق سيارات أو مدخل ترابي"
      ],
```
New text:
```json
      "options": [
        "بعرض الميل وفق خطوط الكنتور لإبطاء الجريان السطحي",
        "نزولًا مع أشد انحدار لتصريف مياه الأمطار بأسرع شكل",
        "حول محيط القطعة بمحاذاة السياج المحيط بها",
        "بزاوية قائمة على الكنتور لتجف كل صف بسرعة"
      ],
```
Why: Mirrors the new English q2 options; answer stays 0.

### S202: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.ar.json, quiz q3 (options)
Problem: P22
Old text:
```json
      "options": [
        "تمنع الأرض المستوية جفاف أنابيب البولي إيثيلين",
        "توقف التربة المسطحة نزول ديدان الأرض للعمق",
        "يجعل الارتفاع المتجانس الأعشاب تنمو في خط واحد",
        "المرتفعات أجف والمنخفضات تجمع الماء الزائد"
      ],
```
New text:
```json
      "options": [
        "تمنع الأرض المستوية الشمس من تجفيف أنابيب التنقيط السوداء",
        "تبقي التربة المسطحة ديدان الأرض تعمل في الطبقات الأعمق",
        "تجعل الارتفاع المتساوي الأعشاب أسهل في القلع",
        "المرتفعات تبقى جافة والمنخفضات تجمع ماءً إضافيًا"
      ],
```
Why: Mirrors the new English q3 options; answer stays 3.

### S203: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.ar.json, quiz q4 (options)
Problem: P22
Old text:
```json
      "options": [
        "تربة طينية ثقيلة رطبة تتجمع فوقها برك الشتاء فترات طويلة",
        "أحواض ربيعية باردة مظللة تحتاج تصريفًا أسرع وتدفئة مبكرة",
        "أرض حارة جافة رملية تساعد حواف الحوض فيها على حفظ الماء",
        "منحدرات صخرية حادة ضحلة التربة معرضة لانجراف سريع مع الأمطار"
      ],
```
New text:
```json
      "options": [
        "تربة طينية ثقيلة رطبة تتجمع فيها برك الشتاء طويلًا",
        "أحواض ربيعية باردة مظللة تحتاج تصريفًا وتدفئة أسرع",
        "أرض رملية حارة جافة تساعد حوافها المنخفضة على حفظ الماء",
        "منحدرات صخرية حادة ضحلة التربة معرضة للانجراف السريع"
      ],
```
Why: Mirrors the new English q4 options; answer stays 2.

### S204: projects/sanad/product/content/academy/lessons/agriculture/agri-seedbed-preparation.ar.json, quiz q5 (options)
Problem: P22
Old text:
```json
      "options": [
        "خلط روث طازج غير متحلل بعمق لامتصاص الرطوبة السطحية الزائدة",
        "الانتظار حتى تجف قليلًا وتتفتت برفق عند الضغط بالإصبع",
        "قلب طبقة التربة التحتية إلى الأعلى بمجرفة ثقيلة قبل البذر",
        "المشي بثقل وسط الحوض لطرد الفراغات الهوائية المتبقية فيه"
      ],
```
New text:
```json
      "options": [
        "خلط روث طازج غير متحلل وقش بعمق لتجفيف التربة أسرع",
        "الانتظار حتى تجف التربة قليلًا وتتفتت بلطف بين اليدين",
        "تفريع الطين المبلل بعمق الآن ليجف إلى فتات مفكك لاحقًا",
        "المشي بثقل فوق الحوض لعصر الماء الزائد منه"
      ],
```
Why: Mirrors the new English q5 options; answer stays 1.

## Quiz rewrites: agri-soilless-media-containers

### S205: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json, quiz q1 (options)
Problem: P23
Old text:
```json
      "options": [
        "It replaces the need for water or nutrients",
        "It binds loose dry fibre against strong wind",
        "It absorbs excess dissolved salts from water",
        "It opens airy pores so excess water drains away from roots"
      ],
```
New text:
```json
      "options": [
        "It holds large amounts of water so containers need less frequent watering",
        "It slowly releases nutrients as the white grains break down",
        "It raises the acidity of the mix to stop root diseases",
        "It opens airy pores so excess water drains away from roots"
      ],
```
Why: Plausible perlite misconceptions replace absurd claims; answer stays 3.

### S206: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json, quiz q2 (options)
Problem: P23
Old text:
```json
      "options": [
        "Raised bags catch rain off concrete paths",
        "Clear gaps aid drainage and block soil diseases below bags",
        "Elevated bags stop sun from warming stems",
        "High benches let clay replace potting mix"
      ],
```
New text:
```json
      "options": [
        "Raised bags stay cooler because air circulates beneath them",
        "Clear gaps aid drainage and block soil diseases from below",
        "Elevated bags let roots grow down into the soil below",
        "High pallets keep the growing mix from drying out too fast"
      ],
```
Why: Plausible beliefs replace absurd ones; answer stays 1.

### S207: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json, quiz q3 (options)
Problem: P23
Old text:
```json
      "options": [
        "Extra water evaporates cleanly and keeps the upper crust cool",
        "Coir fibres turn gradually into nutrient-rich dark garden clay",
        "Lower roots lose oxygen and develop dark waterlogged rot",
        "Perlite granules sink downward and plug upper drip emitters"
      ],
```
New text:
```json
      "options": [
        "Extra water slowly wicks upward and keeps the mix evenly moist",
        "Coir fibres absorb the stale water and release nutrients to roots",
        "Lower roots lose oxygen quickly and develop dark waterlogged rot",
        "Perlite granules swell and push the root ball upward out of the pot"
      ],
```
Why: Plausible beliefs replace absurd effects; answer stays 2.

### S208: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json, quiz q4 (options)
Problem: P23
Old text:
```json
      "options": [
        "Unwashed coir may retain excess salts that stunt young roots",
        "Unwashed fibre cannot hold irrigation moisture inside plastic bags",
        "Washed coir prevents white perlite grains from floating upward",
        "Washed coco stops overhead sun from drying container rims"
      ],
```
New text:
```json
      "options": [
        "Unwashed coir may retain excess salts that stunt young roots",
        "Unwashed fibre holds too much water and drowns young roots",
        "Washed coir keeps white perlite grains from floating to the top",
        "Washed coir stops strong sun from drying the container rims"
      ],
```
Why: Plausible concerns replace absurd ones; answer stays 0.

### S209: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.en.json, quiz q5 (options)
Problem: P23
Old text:
```json
      "options": [
        "Mix dry bags quickly inside a tightly closed dry shed corner",
        "Sift dry grains vigorously near eye level before watering pots",
        "Dampen lightly outdoors and wear a dust mask against fine dust",
        "Store opened dry bags right beside livestock feed and kitchen flour"
      ],
```
New text:
```json
      "options": [
        "Mix the dry bags quickly in a closed shed to keep dust indoors",
        "Sift the dry grains from shoulder height so dust blows away",
        "Dampen lightly outdoors and wear a dust mask against fine dust",
        "Store opened dry bags beside livestock feed so damp air settles dust"
      ],
```
Why: Plausible unsafe practices replace absurd ones; answer stays 2.

### S210: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.ar.json, quiz q1 (options)
Problem: P23
Old text:
```json
      "options": [
        "لأنه يلغي الحاجة إلى إضافة الماء أو المغذيات النباتية",
        "لأنه يربط الألياف الجافة في كتل ثقيلة ضد هبوب الرياح",
        "لأنه يمتص الأملاح الجيرية الزائدة دائمًا من مياه الشبكة",
        "لأنه يفتح مسام هوائية تساعد على تصريف الماء الزائد"
      ],
```
New text:
```json
      "options": [
        "يحتفظ بماء كثير فتحتاج الأوعية إلى ريّ أقل تكرارًا",
        "يطلق المغذيات ببطء مع تحلل الحبيبات البيضاء",
        "يرفع حموضة الخلطة لمنع أمراض الجذور",
        "يفتح مسام هوائية فيتصرف الماء الزائد بعيدًا عن الجذور"
      ],
```
Why: Mirrors the new English q1 options; answer stays 3.

### S211: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.ar.json, quiz q2 (options)
Problem: P23
Old text:
```json
      "options": [
        "تلتقط الأكياس المرتفعة ماء المطر البارد من الممرات",
        "الفراغ يسهل التصريف ويمنع دخول أمراض التربة للأكياس",
        "الأكياس العالية تمنع الشمس من تدفئة السيقان العليا",
        "المنصات تسمح باستبدال الخلطة الخفيفة بطين الحقل"
      ],
```
New text:
```json
      "options": [
        "الأكياس المرتفعة تبقى أبرد لأن الهواء يدور تحتها",
        "الفراغ الواضح يسهل التصريف ويمنع أمراض التربة من الأسفل",
        "الأكياس العالية تتيح للجذور النمو في التربة أسفلها",
        "المنصات العالية تمنع خلطة النمو من الجفاف السريع"
      ],
```
Why: Mirrors the new English q2 options; answer stays 1.

### S212: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.ar.json, quiz q3 (options)
Problem: P23
Old text:
```json
      "options": [
        "يتبخر الماء الزائد بنظافة ويبقي القشرة العليا باردة",
        "تتحول ألياف جوز الهند تدريجيًا إلى طين حديقة خصب",
        "تفقد الجذور السفلية الأكسجين وتصاب بتعفن التغدق",
        "تهبط حبيبات البيرلايت فتسد نقاطات الري العلوية"
      ],
```
New text:
```json
      "options": [
        "يتخلل الماء الزائد الخلطة ببطء ويبقيها رطبة بتساوٍ",
        "تمتص ألياف جوز الهند الماء الراكد وتطلق المغذيات للجذور",
        "تفقد الجذور السفلية الأكسجين وتصاب بتعفن غدق داكن",
        "تنتفخ حبيبات البيرلايت فتندفع كرة الجذور خارج الأصيص"
      ],
```
Why: Mirrors the new English q3 options; answer stays 2.

### S213: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.ar.json, quiz q4 (options)
Problem: P23
Old text:
```json
      "options": [
        "قد تحمل الألياف غير المغسولة أملاحًا تضر الجذور الفتية",
        "الألياف غير المغسولة تعجز عن حفظ الرطوبة بالأكياس",
        "الغسل يمنع حبيبات البيرلايت البيضاء من الطفو للأعلى",
        "الألياف المغسولة تمنع الشمس من تجفيف حواف الأصص"
      ],
```
New text:
```json
      "options": [
        "قد تحمل الألياف غير المغسولة أملاحًا زائدة تعيق الجذور الفتية",
        "الألياف غير المغسولة تحتفظ بماء أكثر فتغرق الجذور",
        "الغسل يمنع حبيبات البيرلايت البيضاء من الطفو للأعلى",
        "الغسل يمنع الشمس القوية من تجفيف حواف الأوعية"
      ],
```
Why: Mirrors the new English q4 options; answer stays 0.

### S214: projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-media-containers.ar.json, quiz q5 (options)
Problem: P23
Old text:
```json
      "options": [
        "خلط الأكياس بسرعة في زاوية مخزن مغلق جاف تمامًا",
        "نخل الحبيبات الجافة قرب مستوى العين قبل ترطيبها",
        "الترطيب الخفيف بالخارج وارتداء كمامة ضد الغبار",
        "تخزين الأكياس المفتوحة بجانب علف المواشي والدقيق"
      ],
```
New text:
```json
      "options": [
        "خلط الأكياس الجافة بسرعة داخل مخزن مغلق",
        "نخل الحبيبات الجافة من ارتفاع الكتف لتطير الغبرة بعيدًا",
        "الترطيب الخفيف بالخارج وارتداء كمامة ضد الغبار الناعم",
        "تخزين الأكياس المفتوحة بجانب علف المواشي ليخفض الرطوبة"
      ],
```
Why: Mirrors the new English q5 options; answer stays 2.

## Quiz rewrites: agri-transplanting-seedlings

### S215: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json, quiz q1 (options)
Problem: P24
Old text:
```json
      "options": [
        "Outer leaf edges dry slightly while roots settle faster",
        "You can crush the soft stem vessels that carry water upward",
        "The root plug stretches deeper and boosts early flowers",
        "The graft seam separates so two stems grow side by side"
      ],
```
New text:
```json
      "options": [
        "The outer leaves wilt briefly but the roots settle faster",
        "You can crush the soft stem vessels that carry water upward",
        "The root plug stretches deeper and the stem grows sturdier",
        "The lower leaves turn yellow but the stem stays undamaged"
      ],
```
Why: Plausible misconceptions replace absurd ones; answer stays 1.

### S216: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json, quiz q2 (options)
Problem: P24
Old text:
```json
      "options": [
        "Bury the graft union deeply for extra stems",
        "Leave the bare root plug open to moving air",
        "Keep the graft union clearly above the finished soil level",
        "Set the whole root ball sideways in a trench"
      ],
```
New text:
```json
      "options": [
        "Bury the graft union shallowly just below the finished soil level",
        "Set the graft union level with the soil and firm it down",
        "Keep the graft union clearly above the finished soil level",
        "Plant with the graft union facing the sunny afternoon side"
      ],
```
Why: Plausible wrong depths replace absurd ones; answer stays 2.

### S217: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json, quiz q3 (options)
Problem: P24
Old text:
```json
      "options": [
        "Nursery mix dries at a different pace than garden soil",
        "Outer bed soil pulls dissolved lime out of nearby paths",
        "Drip emitters stop moving water near fresh compost",
        "Direct sun hardens white roots faster than dry wind"
      ],
```
New text:
```json
      "options": [
        "Nursery mix dries at a different pace than garden soil",
        "The surrounding bed soil dries faster than the nursery plug",
        "Drip emitters keep the plug wetter than the surrounding soil",
        "Direct sun hardens the plug so roots cannot spread outward"
      ],
```
Why: Plausible water-beliefs replace absurd ones; answer stays 0.

### S218: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json, quiz q4 (options)
Problem: P24
Old text:
```json
      "options": [
        "Bright peak midday sun right before afternoon wind gusts arrive",
        "Just before heavy cold rain floods low clay planting furrows",
        "Immediately after digging dry clods during warm breezy conditions",
        "Late afternoon or a calm overcast morning with pre-wet soil"
      ],
```
New text:
```json
      "options": [
        "Early afternoon in full sun so the soil warms around new roots",
        "Just before a heavy rainstorm so the bed settles without watering",
        "A windy dry morning so surface moisture evaporates from the leaves",
        "Late afternoon or a calm overcast morning with pre-wet soil"
      ],
```
Why: Plausible timing mistakes replace absurd ones; answer stays 3.

### S219: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.en.json, quiz q5 (options)
Problem: P24
Old text:
```json
      "options": [
        "To let nursery soil dry solid so root plugs shrink inside trays",
        "To slow down new root tips so leaves stay smaller across summer",
        "To toughen leaves and stems gradually for sun and outdoor wind",
        "To strip away beneficial soil microbes before touching bed compost"
      ],
```
New text:
```json
      "options": [
        "To let nursery soil dry slightly so plugs slide out of their cells",
        "To slow stem growth so seedlings stay short after transplanting",
        "To toughen leaves and stems gradually for sun and outdoor wind",
        "To wash beneficial soil microbes off the roots before planting"
      ],
```
Why: Plausible beliefs replace absurd ones; answer stays 2.

### S220: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.ar.json, quiz q1 (options)
Problem: P24
Old text:
```json
      "options": [
        "تجف حواف الأوراق بينما تستقر الجذور أسرع",
        "قد تسحق أوعية الساق الطرية التي تنقل الماء إلى الأعلى",
        "تمتد كتلة الجذور وتسرّع الأزهار المبكرة",
        "تنفصل منطقة التطعيم وتنمو ساقان متجاورتان"
      ],
```
New text:
```json
      "options": [
        "تذبل الأوراق الخارجية قليلًا لكن الجذور تستقر أسرع",
        "قد تسحق أوعية الساق الطرية التي تنقل الماء إلى الأعلى",
        "تمتد كتلة الجذور أعمق وتصبح الساق أقوى",
        "تصفر الأوراق السفلية قليلًا لكن الساق تبقى سليمة"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S221: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.ar.json, quiz q2 (options)
Problem: P24
Old text:
```json
      "options": [
        "دفن منطقة التطعيم لتكوين سيقان إضافية",
        "ترك حافة كتلة الجذور مكشوفة للهواء",
        "إبقاء منطقة التطعيم فوق مستوى سطح التربة النهائي بوضوح",
        "وضع كتلة الجذور مائلة داخل خندق ضحل"
      ],
```
New text:
```json
      "options": [
        "دفن منطقة التطعيم ضحلًا قليلًا تحت سطح التربة النهائي",
        "جعل منطقة التطعيم بمستوى التربة وتثبيتها بالضغط",
        "إبقاء منطقة التطعيم فوق مستوى سطح التربة النهائي بوضوح",
        "توجيه منطقة التطعيم نحو جهة شمس العصر"
      ],
```
Why: Mirrors the new English q2 options; answer stays 2.

### S222: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.ar.json, quiz q3 (options)
Problem: P24
Old text:
```json
      "options": [
        "لأن خلطة المشتل تجف بوتيرة مختلفة عن تربة الحديقة",
        "لأن التربة الخارجية تسحب الجير الذائب مباشرة من الممرات المجاورة",
        "لأن النقاطات تتوقف عن تمرير الماء للأسفل عند ملامسة الكمبوست",
        "لأن الشمس المباشرة تقوّي الجذور البيضاء أسرع من هواء العصر الجاف"
      ],
```
New text:
```json
      "options": [
        "خلطة المشتل تجف بوتيرة مختلفة عن تربة الحديقة",
        "تربة الحوض المحيطة تجف أسرع من كتلة المشتل",
        "نقاطات الري تبقي الكتلة أشد بللًا من التربة المحيطة",
        "الشمس المباشرة تقسي الكتلة فتمنع الجذور من الانتشار"
      ],
```
Why: Mirrors the new English q3 options; answer stays 0.

### S223: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.ar.json, quiz q4 (options)
Problem: P24
Old text:
```json
      "options": [
        "ذروة شمس الظهيرة الساطعة قبيل وصول هبات رياح العصر الدافئة",
        "قبيل هطول مطر بارد غزير يغمر خطوط الطين المنخفضة بالمياه",
        "بعد حراثة كتل جافة مباشرة في أجواء دافئة وعاصفة نسبيًا",
        "آخر العصر أو صباحًا غائمًا هادئًا مع تربة مرطبة مسبقًا"
      ],
```
New text:
```json
      "options": [
        "بعد الظهر الباكر تحت شمس كاملة لتدفأ التربة حول الجذور",
        "قبيل عاصفة مطر غزير لتستقر التربة دون سقاية",
        "صباح جاف عاصف لتتبخر رطوبة السطح عن الأوراق",
        "آخر العصر أو صباح غائم هادئ مع تربة مرطبة مسبقًا"
      ],
```
Why: Mirrors the new English q4 options; answer stays 3.

### S224: projects/sanad/product/content/academy/lessons/agriculture/agri-transplanting-seedlings.ar.json, quiz q5 (options)
Problem: P24
Old text:
```json
      "options": [
        "السماح لتربة المشتل بالجفاف تمامًا لتنكمش الكتل داخل الصواني",
        "إبطاء أطراف الجذور الجديدة حتى تبقى الأوراق أصغر طوال الصيف",
        "تقوية الأوراق والسيقان تدريجيًا للشمس والرياح الخارجية",
        "التخلص من ميكروبات التربة النافعة قبل ملامسة كمبوست الحوض"
      ],
```
New text:
```json
      "options": [
        "ترك تربة المشتل تجف قليلًا لتنزلق الكتل من العيون",
        "إبطاء نمو السيقان لتبقى الأشتال قصيرة بعد الشتل",
        "تقوية الأوراق والسيقان تدريجيًا للشمس والرياح الخارجية",
        "غسل الميكروبات النافعة عن الجذور قبل الغرس"
      ],
```
Why: Mirrors the new English q5 options; answer stays 2.

## Quiz rewrites: agri-water-sources-quality-basics

### S225: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json, quiz q1 (options)
Problem: P25
Old text:
```json
      "options": [
        "Open lids let lime salts evaporate away on sunny days",
        "Dark sealed covers kill all bacteria from roof runoff",
        "Open tanks keep water too cold for young seedlings",
        "Shade slows algae and lids block leaves and insects"
      ],
```
New text:
```json
      "options": [
        "Open lids let rainwater evaporate and leave safe mineral salts",
        "Dark sealed covers warm the water enough to kill bacteria",
        "Open tanks keep water cooler in summer for young seedlings",
        "Shade slows algae growth and tight lids block leaves and insects"
      ],
```
Why: Plausible misconceptions replace absurd ones; answer stays 3.

### S226: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json, quiz q2 (options)
Problem: P25
Old text:
```json
      "options": [
        "Pass the water through a fine mesh filter onto beds",
        "Stop crop and animal use and inspect the source",
        "Leave the bucket in sun until the oil sheen clears",
        "Run water longer so soil dilutes the fuel odour"
      ],
```
New text:
```json
      "options": [
        "Pass the water through a fine mesh filter before irrigating beds",
        "Stop using the water on crops and animals and inspect the source",
        "Aerate the water in sunlight until the oily sheen disappears",
        "Dilute it with clean well water and irrigate food crops"
      ],
```
Why: Plausible unsafe workarounds replace obvious ones; answer stays 1.

### S227: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json, quiz q3 (options)
Problem: P25
Old text:
```json
      "options": [
        "Fine silt and debris stay hidden in clear jars",
        "Clear water turns to algae inside dark pipes",
        "Dissolved salts and microbes remain invisible to the eye",
        "Pumps need a lab stamp before each dry season"
      ],
```
New text:
```json
      "options": [
        "Clear water can still carry fine sand that damages pump impellers",
        "Clear water quickly grows algae once stored in dark tanks",
        "Dissolved salts and microbes remain invisible to the eye",
        "Laboratory tests are required before pumps can be restarted"
      ],
```
Why: Plausible concerns replace unrelated ones; answer stays 2.

### S228: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json, quiz q4 (options)
Problem: P25
Old text:
```json
      "options": [
        "Call confined-space specialists rather than entering",
        "Climb down quickly on a ladder once most of the water has been pumped out",
        "Lower a petrol pump inside the hatch so fumes blow upward out of the opening",
        "Work alone inside during cool morning hours with the upper hatch wide open"
      ],
```
New text:
```json
      "options": [
        "Call trained confined-space specialists instead of entering it",
        "Climb down on a ladder right after draining all the water",
        "Lower a petrol pump inside so fumes are blown up and out",
        "Work alone in the cool early morning with the hatch open wide"
      ],
```
Why: Plausible unsafe shortcuts replace absurd ones; answer stays 0.

### S229: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.en.json, quiz q5 (options)
Problem: P25
Old text:
```json
      "options": [
        "An open earthen pond collecting salty runoff along a dry valley floor",
        "A shallow unlined well located downhill beside a salty clay basin",
        "An uncovered metal trough sitting beside a manure composting pad",
        "A covered rainwater cistern fed from clean roof screens"
      ],
```
New text:
```json
      "options": [
        "A deep well surrounded by irrigated fields on a dry valley floor",
        "A shallow well downhill from fields treated with salty fertilisers",
        "An open farm pond fed by runoff from a nearby bare clay slope",
        "A covered rainwater cistern fed from clean roof screens and gutters"
      ],
```
Why: All options are real water sources, requiring judgement; answer stays 3.

### S230: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.ar.json, quiz q1 (options)
Problem: P25
Old text:
```json
      "options": [
        "الأغطية المفتوحة تبخر الأملاح في الأيام المشمسة",
        "الأغطية المعتمة تقضي تلقائيًا على كل البكتيريا",
        "الخزانات المفتوحة تبرد الماء أكثر للأشتال الفتية",
        "التعتيم يبطئ الطحالب والأغطية تمنع الأوراق والحشرات"
      ],
```
New text:
```json
      "options": [
        "الأغطية المفتوحة تسمح بتبخر المطر وترك أملاح معدنية آمنة",
        "الأغطية الداكنة المحكمة تدفئ الماء كفاية لقتل البكتيريا",
        "الخزانات المفتوحة تحفظ الماء أبرد في الصيف للأشتال",
        "التعتيم يبطئ الطحالب والأغطية المحكمة تمنع الأوراق والحشرات"
      ],
```
Why: Mirrors the new English q1 options; answer stays 3.

### S231: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.ar.json, quiz q2 (options)
Problem: P25
Old text:
```json
      "options": [
        "تمرير الماء بفلتر شبكي عادي نحو أحواض الخضار",
        "إيقاف الاستخدام للمحاصيل والحيوانات وفحص المصدر",
        "ترك الدلو في الشمس حتى تختفي الطبقة الزيتية",
        "إطالة الري لتخفيف رائحة الوقود قرب الجذور"
      ],
```
New text:
```json
      "options": [
        "تمرير الماء بفلتر شبكي ناعم قبل ري أحواض الخضار",
        "إيقاف استخدام الماء للمحاصيل والحيوانات وفحص المصدر",
        "تهوية الماء تحت الشمس حتى تختفي الطبقة الزيتية",
        "خلطه بماء بئر نظيف ثم ري المحاصيل الغذائية"
      ],
```
Why: Mirrors the new English q2 options; answer stays 1.

### S232: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.ar.json, quiz q3 (options)
Problem: P25
Old text:
```json
      "options": [
        "الطمي والشوائب تبقى خفية داخل الأوعية الشفافة",
        "الماء الصافي ينتج طحالب فورًا بالأنابيب المدفونة",
        "الأملاح الذائبة والميكروبات تبقى غير مرئية للعين",
        "تحتاج المضخات شهادة مختبر قبل كل موسم جاف"
      ],
```
New text:
```json
      "options": [
        "الماء الصافي قد يحمل رملًا ناعمًا يتلف ريش المضخات",
        "الماء الصافي تنمو فيه الطحالب سريعًا بالخزانات الداكنة",
        "الأملاح الذائبة والميكروبات تبقى غير مرئية للعين",
        "يشترط تحليل مخبري قبل تشغيل المضخات من جديد"
      ],
```
Why: Mirrors the new English q3 options; answer stays 2.

### S233: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.ar.json, quiz q4 (options)
Problem: P25
Old text:
```json
      "options": [
        "استدعاء مختصي الأماكن المحصورة بدلاً من الدخول",
        "النزول سريعًا على سلم فور شفط معظم المياه المتجمعة داخل الصهريج",
        "إنزال مضخة تعمل بالوقود داخل الفتحة لتدفع الأبخرة إلى الأعلى خارجًا",
        "العمل منفردًا داخل الصهريج صباحًا في جو لطيف مع إبقاء الفتحة مفتوحة"
      ],
```
New text:
```json
      "options": [
        "استدعاء مختصي الأماكن المحصورة المدربين بدل الدخول",
        "النزول على سلم فور تفريغ ماء الصهريج كله",
        "إنزال مضخة تعمل بالبنزين لتطرد الأبخرة إلى الأعلى",
        "العمل بمفردك صباحًا في جو لطيف والفتحة مفتوحة"
      ],
```
Why: Mirrors the new English q4 options; answer stays 0.

### S234: projects/sanad/product/content/academy/lessons/agriculture/agri-water-sources-quality-basics.ar.json, quiz q5 (options)
Problem: P25
Old text:
```json
      "options": [
        "بركة ترابية مكشوفة تجمع الجريان السطحي المالح أسفل وادٍ جاف",
        "بئر ضحلة غير مبطنة تقع في منخفض بجانب حوض طيني شديد الملوحة",
        "مَشرب معدني مكشوف موضوع بمحاذاة موقع تخمير الروث والفرشة",
        "صهريج مطر مغطى يتغذى من مصافي أسطح نظيفة"
      ],
```
New text:
```json
      "options": [
        "بئر عميقة تحيط بها حقول مروية في قاع وادٍ جاف",
        "بئر ضحلة أسفل حقول معاملة بأسمدة مالحة",
        "بركة مزرعة مكشوفة يغذيها جريان منحدر طيني عارٍ",
        "صهريج مطر مغطى يتغذى من مصافي ومزاريب أسطح نظيفة"
      ],
```
Why: Mirrors the new English q5 options; answer stays 3.

## Quiz rewrites: agri-young-tree-watering-mulch

### S235: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json, quiz q1 (options)
Problem: P26
Old text:
```json
      "options": [
        "Packed tightly high around the bark to shield upper graft buds",
        "Back slightly from the trunk so a dry bare collar ring remains",
        "Stacked into a deep cone resting directly over the root flare",
        "Pushed outside the earthen ring onto sunny bare walking paths"
      ],
```
New text:
```json
      "options": [
        "Piled high against the bark so the graft union stays shaded",
        "Back slightly from the trunk so a dry bare collar ring remains",
        "Packed right up to the trunk base to hold water around the roots",
        "Spread across the whole basin including the soil touching the stem"
      ],
```
Why: Plausible mulching mistakes replace absurd ones; answer stays 1.

### S236: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json, quiz q2 (options)
Problem: P26
Old text:
```json
      "options": [
        "Bark thickens faster and produces extra early spring blossom",
        "Loose wire shields lower stems neatly from afternoon glare",
        "Roots stretch outward deeper than neighbouring orchard rows",
        "Tight bands girdle living bark, cutting sap and killing the tree"
      ],
```
New text:
```json
      "options": [
        "Bark grows around the band and the trunk becomes stronger",
        "The band keeps the young stem straight as the trunk thickens",
        "Roots grow deeper to replace water lost through the tight band",
        "Tight bands girdle living bark, cutting sap and killing the tree"
      ],
```
Why: Plausible beliefs replace absurd ones; answer stays 3.

### S237: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json, quiz q3 (options)
Problem: P26
Old text:
```json
      "options": [
        "It cushions gentle sway so bark never rubs raw on the stake",
        "It holds the entire trunk stiffly motionless all summer long",
        "It pushes drip emitters directly upward against lower leaves",
        "It forces weak roots upward into shallow dry upper soil"
      ],
```
New text:
```json
      "options": [
        "It cushions gentle sway so bark never rubs raw on the stake",
        "It holds the trunk completely still so no roots can pull loose",
        "It keeps the stake from touching the drip line beside the trunk",
        "It spreads the trunk's weight across the stake during strong wind"
      ],
```
Why: Plausible staking misconceptions replace absurd ones; answer stays 0.

### S238: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json, quiz q4 (options)
Problem: P26
Old text:
```json
      "options": [
        "Straight down the vertical bark directly onto the graft seam",
        "Only the far corner walking lane well outside the canopy",
        "The outer root-zone edge beneath the saucer rim and mulch",
        "A deep flooded bowl staying filled overnight around the stem"
      ],
```
New text:
```json
      "options": [
        "A narrow hole right beside the trunk collar above the graft union",
        "The bare soil well outside the basin where no feeder roots reach",
        "The outer root-zone edge beneath the saucer rim and mulch",
        "The whole basin including the trunk base so no roots dry out"
      ],
```
Why: Plausible watering mistakes replace absurd ones; answer stays 2.

### S239: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.en.json, quiz q5 (options)
Problem: P26
Old text:
```json
      "options": [
        "Sunscald bark cracks and accidental weed-trimmer cuts",
        "Cold valley frost pools collecting beneath winter roofs",
        "Salt crusts rising inside elevated greenhouse containers",
        "Heavy rain gullies washing downhill along gravel roads"
      ],
```
New text:
```json
      "options": [
        "Sunscald bark cracks and accidental weed-trimmer cuts",
        "Waterlogging of the lower roots during heavy summer rain",
        "Salt crusts rising into the trunk from the basin soil",
        "Girdling of the trunk from the wide soft figure-eight tie"
      ],
```
Why: Unrelated effects replaced with plausible guard-related concerns; answer stays 0.

### S240: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.ar.json, quiz q1 (options)
Problem: P26
Old text:
```json
      "options": [
        "مرصوصًا بقوة على اللحاء لحماية براعم التطعيم العلوية",
        "بعيدًا قليلًا عن الجذع لتبقى حلقة عارية جافة حوله",
        "مكدسًا بشكل مخروطي عميق يلامس قاعدة الساق مباشرة",
        "مدفوعًا خارج الحافة الترابية نحو الممر المشمس الجاف"
      ],
```
New text:
```json
      "options": [
        "مرصوصًا عاليًا على اللحاء ليظل منطقة التطعيم في الظل",
        "بعيدًا قليلًا عن الجذع لتبقى حلقة عارية جافة حوله",
        "مكدسًا حتى قاعدة الساق ليمسك الماء حول الجذور",
        "منشورًا في الحوض كله بما فيه التربة الملامسة للساق"
      ],
```
Why: Mirrors the new English q1 options; answer stays 1.

### S241: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.ar.json, quiz q2 (options)
Problem: P26
Old text:
```json
      "options": [
        "يسمك اللحاء أسرع ويحفّز تفتح أزهار الربيع مبكرًا",
        "يحمي السلك المرتخي الساق السفلية من وهج العصر",
        "تمتد الجذور أعمق من بقية صفوف البستان المجاورة",
        "يخنق اللحاء الحي ويقطع العصارة فيقتل الشجرة كاملة"
      ],
```
New text:
```json
      "options": [
        "ينمو اللحاء حول الشريط وتصبح الساق أقوى",
        "يبقي الشريط الساق الفتية مستقيمة مع غلظ الجذع",
        "تمتد الجذور أعمق لتعوض الماء المفقود عبر الشريط المشدود",
        "الأربطة المشدودة تخنق اللحاء الحي فتقطع العصارة وتقتل الشجرة"
      ],
```
Why: Mirrors the new English q2 options; answer stays 3. (Typo check: use "فتقطع" not "فقطع" — see note below.)

### S242: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.ar.json, quiz q3 (options)
Problem: P26
Old text:
```json
      "options": [
        "يلطف الحركة الخفيفة كي لا يحتك اللحاء بالوتد الخشبي",
        "يثبت الجذع كله بلا أي حركة طوال أشهر الصيف الحارة",
        "يرفع نقاطات الري مباشرة نحو الأوراق السفلية للشتلة",
        "يدفع الجذور الضعيفة للأعلى نحو التربة السطحية الجافة"
      ],
```
New text:
```json
      "options": [
        "يلطف الحركة الخفيفة كي لا يحتك اللحاء الجاف بالوتد",
        "يثبت الجذع بلا أي حركة فتمتنع الجذور عن الارتخاء",
        "يبقي الوتد بعيدًا عن خط التنقيط المجاور للجذع",
        "يوزع ثقل الجذع على الوتد أثناء الرياح الشديدة"
      ],
```
Why: Mirrors the new English q3 options; answer stays 0.

### S243: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.ar.json, quiz q4 (options)
Problem: P26
Old text:
```json
      "options": [
        "مباشرة على اللحاء العمودي فوق موضع التحام التطعيم",
        "الممر الجانبي البعيد كليًا عن حدود ظل التاج العلوي",
        "محيط منطقة الجذور الخارجي تحت حافة الحوض والملش",
        "حوض مغمور عميق يبقى ممتلئًا بالماء طوال الليل"
      ],
```
New text:
```json
      "options": [
        "حفرة ضيقة ملاصقة لحلقة الساق فوق منطقة التطعيم",
        "التربة العارية البعيدة عن الحوض حيث لا تبلغها الجذور",
        "محيط منطقة الجذور الخارجي تحت حافة الحوض والملش",
        "الحوض كله بما فيه قاعدة الساق كي لا تجف الجذور"
      ],
```
Why: Mirrors the new English q4 options; answer stays 2.

### S244: projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-watering-mulch.ar.json, quiz q5 (options)
Problem: P26
Old text:
```json
      "options": [
        "تشققات لفحة الشمس وجروح مقصات الأعشاب العرضية",
        "تجمع برك الصقيع الشتوية أسفل الأسقف المنخفضة",
        "ارتفاع القشور الملحية داخل أصص البيت المحمي",
        "انجراف أخاديد المطر الثقيل على الطرق الحصوية"
      ],
```
New text:
```json
      "options": [
        "تشققات لفحة الشمس وجروح مقصات الأعشاب العرضية",
        "تشبع الجذور السفلية بالماء أثناء أمطار الصيف الغزيرة",
        "ارتفاع القشور الملحية من تربة الحوض إلى الساق",
        "خنق الساق بسبب الرباط العريض المرتخي على شكل ثمانية"
      ],
```
Why: Mirrors the new English q5 options; answer stays 0.

