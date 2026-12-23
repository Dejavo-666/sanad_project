# Lesson tester findings, 39-lessons-agriculture-2, agent pull request #20

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=20 task=39-lessons-agriculture-2 head=6868dfbb5b07cd8459abc3ca3a8eeaa307669c3b model=opencode-go/deepseek-v4.1-flash started=2026-12-23T17:27Z finished=2026-12-23T17:46Z queued=2026-12-23T17:27:00Z job_started=2026-12-23T17:27:08Z job_finished=2026-12-23T17:46:35Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=47 input=346735 output=28512 reasoning=104195 cache_read=9802496 cache_write=0 total=10281938 cost_usd=0 (plan reports no price)

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-23-39-lessons-agriculture-2-1.md (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-basic-hydroponic-water-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-basic-hydroponic-water-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-composting-fundamentals.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-composting-fundamentals.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-cover-crops-green-manure.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-cover-crops-green-manure.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-dairy-calf-hygiene-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-dairy-calf-hygiene-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-emitter-selection-maintenance.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-emitter-selection-maintenance.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-filter-flushing-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-filter-flushing-care.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-venting-routine.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-venting-routine.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-harvest-maturity-field-crops.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-harvest-maturity-field-crops.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydrozoning-scheduling.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydrozoning-scheduling.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-input-buying-storage-logs.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-input-buying-storage-logs.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-ipm-principles.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-ipm-principles.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-laying-hens-nest-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-laying-hens-nest-care.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-manure-bedding-composting.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-manure-bedding-composting.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-mulching-moisture.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-mulching-moisture.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-floor-weed-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-floor-weed-care.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-brooding-essentials.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-brooding-essentials.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-scouting-pests-diseases.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-scouting-pests-diseases.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-seedling-tray-management.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-seedling-tray-management.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-small-ruminant-daily-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-small-ruminant-daily-care.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soil-fertility-deficiencies.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soil-fertility-deficiencies.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-substrate-reuse.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-substrate-reuse.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-sprinkler-nozzle-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-sprinkler-nozzle-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-tunnel-film-shade-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-tunnel-film-shade-care.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-training-shape.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-young-tree-training-shape.en.json (added)

## Findings

# Lesson tester findings, sanad/39-lessons-agriculture-2 (pull request #20), round 1

## Summary
The 25 level 2 Agriculture & Farming lessons are complete in English and Arabic, with good structure, required recaps, diagrams, terms, picture slots, and no critical numeric values. I found no unsafe do-it-yourself electrical, pesticide, livestock, or height instruction; the run-blocking problems are several Arabic meaning/translation defects, a misleading quiz key mechanism, a picture that contradicts its lesson's glove warning, missing eye/glove protection in the emitter-repair lesson, and widespread quiz options that can be answered from their wording alone. Lower-severity wording and picture-consistency issues are also listed.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | content/academy/lessons/agriculture/agri-hydrozoning-scheduling.ar.json | quiz q2 question | "يضم حقل حوضي طماطم من الصنف نفسه... لكن أحدهما" is garbled and does not say two beds; "أحدهما" has no clear dual referent. | Say "يضم حوضان لطماطم من الصنف نفسه وموعد الزراعة نفسه، لكن أحدهما رملي والآخر طيني ثقيل" to match the English "Two tomato beds". |
| 2 | medium | content/academy/lessons/agriculture/agri-cover-crops-green-manure.ar.json | quiz q4 question | "إن تجاوزت فترة الاستقرار" means "if you exceeded the settling period", the opposite of the English "if you skip a settling pause". | Replace with "إن تخطيت فترة الاستقرار" so the Arabic asks the same question. |
| 3 | medium | content/academy/lessons/agriculture/agri-filter-flushing-care.ar.json | quiz q5 option 2 (index 1) | Arabic "ارتفاع واضح في تدفق الماء الصافي" says a rise in flow; English says "A noticeable rise in clear pressure". | Say "ارتفاع واضح في ضغط الماء الصافي عند أبعد صف" and keep the same option position; the combined q5 rewrite in S30 also corrects this. |
| 4 | medium | content/academy/lessons/agriculture/agri-ipm-principles.ar.json | first body block, list in parentheses | "المبيدات الحشرية أو الفطرية أو العشبية" turns "herbicides" into "herbaceous/herbal" and drops the general term "pesticides". | Use "المبيدات عمومًا، بما فيها مبيدات الحشرات والفطريات والأعشاب" to match "pesticides, insecticides, fungicides, or herbicides". |
| 5 | medium | content/academy/lessons/agriculture/agri-cover-crops-green-manure.en.json and .ar.json | order step 3 picture (cutting flowering cover crop) | The brief shows a bare "clean hand"/"يد نظيفة" holding sharp shears, while the warning says "Wear sturdy gloves ... when cutting tough stems". | Show sturdy gardening gloves in both briefs; pictures must model the PPE the lesson requires. |
| 6 | medium | content/academy/lessons/agriculture/agri-cover-crops-green-manure.en.json and .ar.json | quiz q4 correct option and key | The key says "Active decay ties up nutrients and slows germination". Fresh green residue at early flowering is low C:N and decomposes rapidly, releasing nitrogen/ammonia and heat; the lesson body itself says to wait so residue "finishes releasing nitrogen without burning seeds". "Ties up nutrients" is the wrong mechanism. | Change the key option to "Active decay releases ammonia and heat that injure sprouts" and Arabic "التحلل النشط يطلق أمونيا وحرارة تؤذي البادرات"; keep it at position 2 and keep the question. |
| 7 | medium | content/academy/lessons/agriculture/agri-emitter-selection-maintenance.en.json and .ar.json | warning, exercise safety, order step 1 picture | The warning notes flying grit can strike the eyes, but no eye protection (and no gloves for cutting) is required in the warning, exercise, or step-1 picture; the picture shows bare adult hands using tubing cutters. | Add eye protection and work gloves to the warning and exercise safety, and show safety glasses and gloves in the step-1 brief; this is standard PPE for cutting plastic tubing and opening fittings. |
| 8 | medium | content/academy/lessons/agriculture/agri-mulching-moisture.en.json and .ar.json | quiz q1 option 3 (index 2) | English "So stray insects enter soil smoothly below the stem" is not a plausible benefit and the Arabic changes it to "لتمر الحشرات المفيدة" (beneficial insects). | Replace with a plausible beginner misconception in both languages, e.g. "So granule fertiliser can be placed against the stem" / "لتُوضع حبيبات السماد ملاصقة لقاعدة الساق". |
| 9 | low | content/academy/lessons/agriculture/agri-orchard-floor-weed-care.ar.json | last body block, final sentence | "أأمن أدوات المبتدئ" is an awkward/non-standard comparative and reads like a typo. | Use "وتبقى التغطية والنزع اليدوي أكثر أمانًا للمبتدئ." |
| 10 | low | content/academy/lessons/agriculture/agri-seedling-tray-management.ar.json | terms, "Seedling plug" | "كتلة الجذور (البلوغ)" mistranslates "plug" as "puberty/adulthood". | Use "كتلة الجذور (شتلة القالب)" or another natural plug term; the meaning already describes a root plug. |
| 11 | low | content/academy/lessons/agriculture/agri-composting-fundamentals.en.json and .ar.json | quiz q1 option 3 (index 2) | English "so stop turning weeks" is missing "for"; Arabic omits the duration entirely. | Use "so stop turning for weeks" and Arabic "فامتنع عن التقليب لأسابيع". |
| 12 | low | content/academy/lessons/agriculture/agri-soil-fertility-deficiencies.en.json | quiz q1 question | "pale yellow yellowing" repeats the word yellow. | Use "pale yellowing". |
| 13 | low | content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.en.json and .ar.json | exercise title | The title says "three-season" / "لثلاث فترات", but step 1 asks for six monthly columns for one crop cycle. | Retitle to a six-month crop-cycle cash-flow map / "لستة أشهر ودورة محصول واحدة" so the exercise is internally consistent. |
| 14 | low | content/academy/lessons/agriculture/agri-ipm-principles.en.json and .ar.json | first body block, physical-barriers list | Yellow sticky monitoring cards are listed with netting and closed doors as something that "stop whiteflies, aphids, and moths physically"; sticky cards monitor/trap samples, they are not a physical exclusion barrier. | Say netting and closed doors block pests physically, while yellow sticky cards monitor whether pests are present. |
| 15 | medium | content/academy/lessons/agriculture/agri-composting-fundamentals.en.json and .ar.json | quiz q5 | Wrong options are absurd: soak heap with soapy water, turn only on humid windless nights, seal dry edges inside plastic bags; the PPE key is obvious without the lesson. | Replace with plausible PPE shortcuts of similar length (drafted in S23/S24). |
| 16 | medium | content/academy/lessons/agriculture/agri-cover-crops-green-manure.en.json and .ar.json | quiz q5 | Wrong options are jokes/unrelated: fresh shoots wear teeth, legume leaves stain wool green, grazing cereal stems stops rooting. | Replace with plausible grazing/animal-health misconceptions (drafted in S25/S26). |
| 17 | medium | content/academy/lessons/agriculture/agri-filter-flushing-care.en.json and .ar.json | quiz q3, q5 (also q1/q4 are weaker) | q3 wrong options are impossible/unrelated (silt drawn back to filter, air breaks buried manifolds, cooling water thickens slime); q5 wrong options are unrelated/absurd (pressure rise without gauges, mist at manifold, warming water at first emitter). The keys are obvious from the options. | Replace q3 and q5 distractors with plausible filter/flushing misconceptions (S27-S30); q1 and q4 should be reviewed for the same obvious-PPE/obvious-action problem. |
| 18 | medium | content/academy/lessons/agriculture/agri-greenhouse-venting-routine.en.json and .ar.json | quiz q1 | Options C and D are unrelated/absurd ("pull outside heat in faster on overcast mornings", "test automatic electric fans while power is low"), making the fungal-damping key easy to guess. | Use plausible reasons a beginner might give for early opening (drafted in S31/S32). |
| 19 | medium | content/academy/lessons/agriculture/agri-harvest-maturity-field-crops.en.json and .ar.json | quiz q1, q5 | q1 wrong options unrelated/absurd (soil texture alone decides calendar, packet dates count irrigation runs, cool autumn nights shorten weeks); q5 wrong options are irrelevant checks (soil moisture, crates dry, buyer requests). | Replace with plausible maturity/harvest misconceptions (S33-S36). |
| 20 | medium | content/academy/lessons/agriculture/agri-hydrozoning-scheduling.en.json and .ar.json | quiz q5 (q4 is also weak) | q5 wrong options are impossible hydraulics (each zone faster, filters self-clean backward, low zones slow while high slopes gain flow); q4's seed-storage option is unrelated. | Replace q5 distractors with plausible pressure-capacity misconceptions (S37/S38); consider revising q4 similarly. |
| 21 | medium | content/academy/lessons/agriculture/agri-input-buying-storage-logs.en.json and .ar.json | quiz q1-q5 | All five questions are answerable from the options alone: q1 check price/sign first/open trays; q2 moisture/codes/rodents unrelated to FIFO; q3 blend varieties/stretch expiry/remove receipts; q4 accept or decant leaking jug/leave by seed; q5 skip seals/lower prices/remove cabinets. | Replace with plausible record-keeping and delivery-check misconceptions; drafts for q2 and q5 are in S39-S42 and q1/q3/q4 need the same treatment. |
| 22 | medium | content/academy/lessons/agriculture/agri-ipm-principles.en.json and .ar.json | quiz q2, q4 | q2 wrong options are unrelated (mulch breakdown, bees avoid crops, salt suppresses larvae); q4 wrong options are unrelated/impossible (wash mulch nutrients, push aphids into veins, raise humidity to trigger mildew). | Replace with plausible rotation/spray misconceptions; q4 draft in S43/S44, q2 should follow the same pattern. |
| 23 | medium | content/academy/lessons/agriculture/agri-laying-hens-nest-care.en.json and .ar.json | quiz q1, q4, q5 | q1 wrong options (spot bedding from doorway, floor heat rises into nests, eggs cooler on damp floors) and q4 (odours soften calcium, damp produce chills shells, scents shorten cooling) are absurd; q5 has unrelated bulb/wire-floor options. | Replace with plausible nest/egg-storage misconceptions; q4/q5 drafts in S45-S48. |
| 24 | medium | content/academy/lessons/agriculture/agri-manure-bedding-composting.en.json and .ar.json | quiz q3, q5 | q3 wrong options are absurd (turn pile wider in heavy rain, compact wet edges with rollers, open channel to pond); q5 (keep doors shut so feathers settle, dampen litter with oil, work bare-handed quickly) is largely unsafe nonsense. | Replace with plausible rain/PPE misconceptions; q5 draft in S49/S50. |
| 25 | medium | content/academy/lessons/agriculture/agri-mulching-moisture.en.json and .ar.json | quiz q1-q5 | q2's wrong options are impossible/obviously false (plastic composts faster, black plastic grows more weeds, film cooler than straw), q3's are weak (wet straw packs, one-day decomposition, dry straw seed germination), q4 has three obviously wrong uses, and q5 has extreme double-run/stop-irrigation options. | Replace with plausible mulch-material and irrigation-schedule misconceptions; drafts for q1, q4, q5 in S51-S56, q2/q3 need similar rewrites. |
| 26 | medium | content/academy/lessons/agriculture/agri-orchard-floor-weed-care.en.json and .ar.json | quiz q2, q4, q5 | q2 combos are obviously bad, q4's frost-night and dry-wind options are weak, and q5's helper/neighbour/beginner options are obviously unsafe. | Replace with plausible orchard-floor misconceptions; q5 draft in S57/S58. |
| 27 | medium | content/academy/lessons/agriculture/agri-poultry-brooding-essentials.en.json and .ar.json | quiz q1, q4, q5 | q4 wrong options (dark ink holds heat, shredded paper attracts mites) are absurd; q5 (water under lamp, beside wall draft, near sockets) is obvious; q1's other-side feed/light options are weak. | Replace with plausible brooding/waterer mistakes; q5 draft in S59/S60. |
| 28 | medium | content/academy/lessons/agriculture/agri-scouting-pests-diseases.en.json and .ar.json | quiz q1, q4, q5 | q1's worst-first/downwind/doorway-only options and q5's log-ladybirds-as-pests/skip-walks options are obvious; q4's "beneficial beetles only in petals" and "fungal spots only on white paper" are absurd. | Replace with plausible scouting/record-keeping misconceptions; q4 draft in S61/S62. |
| 29 | medium | content/academy/lessons/agriculture/agri-seedling-tray-management.en.json and .ar.json | quiz q3, q4, q5 | q3/q4/q5 include impossible or unrelated options ("seeds sprouting upside down", "morning dew stops tags fading", "potting dust settles away from tags"). | Replace with plausible tray-moisture, watering-timing, and drainage misconceptions; q5 draft in S63/S64. |
| 30 | medium | content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.en.json and .ar.json | quiz q1-q5 | All five questions can be answered from the options alone: q1 profit omits seed costs/cash never counts water/unsold crops are bank cash; q2 half now/only record when paid/subtract from future seed; q3 blend groceries/replace receipts/ignore credit; q4 ignore/record as bank cash/subtract as spoilage; q5 wrong formulas obviously wrong. | Replace with plausible cash-accounting misconceptions; q5 draft in S65/S66, q1-q4 need the same. |
| 31 | medium | content/academy/lessons/agriculture/agri-soil-fertility-deficiencies.en.json and .ar.json | quiz q3, q4, q5 | q3 weather/neighbour/packet/mulch-colour options and q4 (nutrients block sunlight, granules seal pores, nitrogen freezes roots) are absurd; q5 (blend leftovers, stop irrigation, trim leaves) is obviously wrong. | Replace with plausible nutrient-scorch and diagnosis misconceptions; q4 draft in S67/S68. |
| 32 | medium | content/academy/lessons/agriculture/agri-soilless-substrate-reuse.en.json and .ar.json | quiz q1-q5 | q1 wrong options are absurd (wash perlite in hot soapy water overnight, crush grains, blow dry dust with fans); q2's other options are unrelated; q3's other options are healthy signs; q4 and q5 wrong options are impossible/unrelated. | Replace with plausible coir/perlite/drainage misconceptions; q4 draft in S69/S70. |
| 33 | medium | content/academy/lessons/agriculture/agri-sprinkler-nozzle-checks.en.json and .ar.json | quiz q4, q5 | q4's wrong options are unrelated flow/pressure/nozzle algae observations; q5's (static dust, sun warps pipe, silt in riser threads) are absurd against overhead electrical lines. | Replace with plausible catch-test and pipe-carrying misconceptions; q5 draft in S71/S72. |
| 34 | medium | content/academy/lessons/agriculture/agri-tunnel-film-shade-care.en.json and .ar.json | quiz q1-q5 | Almost every wrong option is obviously wrong or absurd: q1 unsafe ladder/gutter/pole actions, q2 "bonds wet/dusty", "stretches bent arches", "blocks daylight"; q3 "water drains upward", "adhesive cures faster", "reflects glare"; q4 other options are healthy film signs; q5 "torn mesh weakens hoop anchors", "mesh regulates condensation", "mesh holds weights". | Replace with plausible film/UV/tape misconceptions; q3 draft in S73/S74. |
| 35 | medium | content/academy/lessons/agriculture/agri-young-tree-training-shape.en.json and .ar.json | quiz q1-q5 | q1's other options are absurd, q2's other locations are obviously wrong, q3's sap/blade/cut-healing options are absurd, q4 lists three correct actions against one mistake, and q5's pole/crate/wire options are obviously unsafe. | Rewrite distractors with plausible pruning misconceptions; q4 draft in S75/S76. |

## Quiz answered blind
I answered all 125 questions (25 lessons × 5) from the lesson text before looking at the keys. **All 125 answers matched the key**; no question had two options that were both correct from the text alone. Many questions, however, could be answered from the options alone without reading the text (reported as P15-P35); the cover-crop q4 key wording is also scientifically misleading (P6).

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | agri-ipm-principles / agri-input-buying-storage-logs | Store pesticides in original labelled containers, never decant into drink bottles; lock stores; use label PPE; keep records | confirmed | https://www.hse.gov.uk/agriculture/topics/pesticides.htm — HSE says store in original containers with approved labels, never decant into drinks bottles, secure stores, follow PPE in instructions, and keep records. |
| 2 | agri-ipm-principles | Pesticides are part of an integrated approach; only authorised products; purchaser must ensure end user holds a certificate | confirmed | https://www.hse.gov.uk/agriculture/topics/pesticides.htm — HSE says pesticide use should form part of an integrated approach, only buy authorised products, and check end-user certification. |
| 3 | agri-small-ruminant-daily-care / agri-dairy-calf-hygiene-basics | Livestock handling risks crushing, kicking, butting, goring; protective mothers/newly calved cattle are especially dangerous; trained handlers and proper facilities are needed | confirmed | https://www.hse.gov.uk/agriculture/topics/livestock.htm — HSE lists crushing/kicking/butting/goring risks, says newly calved cattle and unrestrained stock are particularly hazardous, and requires trained competent workers and proper facilities. |
| 4 | agri-laying-hens-nest-care / agri-dairy-calf / agri-manure-bedding-composting / agri-poultry-brooding | Animal and poultry contact carries zoonotic bacteria; wash hands with soap and water; use PPE | confirmed | https://www.hse.gov.uk/agriculture/topics/zoonoses.htm — HSE lists E. coli O157, Salmonella, Campylobacter, Cryptosporidium and other zoonoses from cattle, sheep, goats and poultry and stresses PPE and handwashing with soap and water (not hand gel alone). |
| 5 | agri-tunnel-film-shade-care / agri-greenhouse-venting-routine / agri-young-tree-training-shape | Roof, gutter, ladder and overhead work carries fall risk and should be left to trained crews or avoided | confirmed (general) | https://www.hse.gov.uk/work-at-height/ — HSE has a dedicated work-at-height topic including safe use of ladders and stepladders; this supports the lesson's ban on climbing greenhouse roofs and leaning ladders on film hoops, though the page is a topic index rather than a greenhouse-specific standard. |
| 6 | agri-ipm-principles / agri-harvest-maturity-field-crops / agri-laying-hens-nest-care / agri-manure-bedding-composting | Food and produce can carry bacterial or chemical hazards; hygiene and safe handling matter | confirmed (general) | https://www.who.int/news-room/fact-sheets/detail/food-safety — WHO describes foodborne illness from bacteria, viruses, parasites and chemicals and points to the WHO Five Keys to safer food for safe handling. |
| 7 | agri-harvest-maturity-field-crops | "Ripe melons slip cleanly off their stem with thumb pressure" | unclear / not confirmed | I could not confirm this general statement from a trusted source in this run; full-slip stem separation is associated with some melons (muskmelon/cantaloupe types), not watermelons or all melons. See Questions. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | agri-laying-hens-nest-care.en/ar, egg collection text | Add a sentence to refrigerate clean intact eggs where reliable refrigeration is available, not only "cool, clean, shaded" storage. | Eggs are perishable and WHO's food-safety guidance promotes safe-temperature handling (WHO Five Keys to safer food, linked from https://www.who.int/news-room/fact-sheets/detail/food-safety). |
| A2 | agri-filter-flushing-care.en/ar, order step 2 | Put the bucket under the bowl before opening the flush valve. | Prevents a needless spill/spray when pressure is released; matches the lesson's own "avoid drips and spray" safety intent. |
| A3 | agri-composting-fundamentals.en/ar, image block caption/brief | Show sturdy work gloves on the hands holding mature compost in the photo brief. | Consistent with the lesson warning to wear sturdy gloves when handling compost; the image currently shows bare hands. |

## Questions for the supervisor
- In agri-harvest-maturity-field-crops, is "ripe melons slip cleanly off their stem" meant only for full-slip melons (cantaloupe/muskmelon)? Watermelons and many honeydew types do not slip, so the wording may need narrowing to "full-slip melons such as cantaloupe" or "check the variety's extension guidance." I could not confirm a suitable trusted web page in this run.
- In agri-laying-hens-nest-care, is "cool, clean, shaded" storage sufficient for the intended country-neutral context, or should refrigeration be stated explicitly? The lesson gives no temperature value, which is correct under the no-critical-values rule, but the wording may be too weak for hot climates.
- The automated check/unit-test results claimed in the run log were not reproducible here because the tester may not run commands; see Checks not run below.

## Checks not run
The tester rules forbid running commands, so I did not run:
- `npx tsx scripts/academy/check.ts agriculture --levels 2`
- `npx tsx scripts/academy/check.ts agriculture`
- `bash scripts/agent-quick-check.sh lessons agriculture --levels 2`
- `npm test` / Vitest unit tests
The supervisor should run these after applying fixes.

## Lessons read
- agri-basic-hydroponic-water-checks.en.json / .ar.json: read in full
- agri-composting-fundamentals.en.json / .ar.json: read in full
- agri-cover-crops-green-manure.en.json / .ar.json: read in full
- agri-dairy-calf-hygiene-basics.en.json / .ar.json: read in full
- agri-emitter-selection-maintenance.en.json / .ar.json: read in full
- agri-filter-flushing-care.en.json / .ar.json: read in full
- agri-greenhouse-venting-routine.en.json / .ar.json: read in full
- agri-harvest-maturity-field-crops.en.json / .ar.json: read in full
- agri-hydrozoning-scheduling.en.json / .ar.json: read in full
- agri-input-buying-storage-logs.en.json / .ar.json: read in full
- agri-ipm-principles.en.json / .ar.json: read in full
- agri-laying-hens-nest-care.en.json / .ar.json: read in full
- agri-manure-bedding-composting.en.json / .ar.json: read in full
- agri-mulching-moisture.en.json / .ar.json: read in full
- agri-orchard-floor-weed-care.en.json / .ar.json: read in full
- agri-poultry-brooding-essentials.en.json / .ar.json: read in full
- agri-scouting-pests-diseases.en.json / .ar.json: read in full
- agri-seedling-tray-management.en.json / .ar.json: read in full
- agri-simple-cash-flow-sheet.en.json / .ar.json: read in full
- agri-small-ruminant-daily-care.en.json / .ar.json: read in full
- agri-soil-fertility-deficiencies.en.json / .ar.json: read in full
- agri-soilless-substrate-reuse.en.json / .ar.json: read in full
- agri-sprinkler-nozzle-checks.en.json / .ar.json: read in full
- agri-tunnel-film-shade-care.en.json / .ar.json: read in full
- agri-young-tree-training-shape.en.json / .ar.json: read in full

## Lessons not read
- none of the 50 files changed in this pull request; no earlier-round changed files were listed for this task.

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes

One entry per edit. For the multi-line `options` blocks below, replace the exact block from `"options": [` through its closing `]` (the following comma stays in place). Arabic and English entries are separate.

### S1: content/academy/lessons/agriculture/agri-hydrozoning-scheduling.ar.json, quiz q2 question text
Problem: P1
Old text: "يضم حقل حوضي طماطم من الصنف نفسه وموعد الزراعة نفسه، لكن أحدهما رملي والآخر طيني ثقيل. كيف تخطط ريّهما؟"
New text: "يضم حوضان لطماطم من الصنف نفسه وموعد الزراعة نفسه، لكن أحدهما رملي والآخر طيني ثقيل. كيف تخطط ريّهما؟"
Why: Restores the English meaning of two tomato beds and fixes the unclear dual referent.

### S2: content/academy/lessons/agriculture/agri-cover-crops-green-manure.ar.json, quiz q4 question text
Problem: P2
Old text: "ما المشكلة التي قد تحدث إن تجاوزت فترة الاستقرار وبذرت بذور خضار رقيقة مباشرة داخل سيقان خضراء خام مقلوبة؟"
New text: "ما المشكلة التي قد تحدث إن تخطيت فترة الاستقرار وبذرت بذور خضار رقيقة مباشرة داخل سيقان خضراء خام مقلوبة؟"
Why: "تجاوزت" means exceeded, the opposite of skipping the settling pause in the English question.

### S3: content/academy/lessons/agriculture/agri-ipm-principles.ar.json, first body block
Problem: P4
Old text: "(المبيدات الحشرية أو الفطرية أو العشبية)"
New text: "(المبيدات عمومًا، بما فيها مبيدات الحشرات والفطريات والأعشاب)"
Why: Matches "pesticides, insecticides, fungicides, or herbicides"; "العشبية" wrongly says herbaceous/herbal instead of herbicides.

### S4: content/academy/lessons/agriculture/agri-cover-crops-green-manure.en.json, order step 3 picture brief
Problem: P5
Old text: "Close view of a clean hand holding sharp garden shears cutting tender flowering green vetch and barley stems low above moist soil, freshly cut stems lying flat across the bed as green mulch."
New text: "Close view of an adult wearing sturdy gardening gloves holding sharp garden shears cutting tender flowering green vetch and barley stems low above moist soil, freshly cut stems lying flat across the bed as green mulch."
Why: Models the glove protection required by the lesson warning for cutting tough cover-crop stems.

### S5: content/academy/lessons/agriculture/agri-cover-crops-green-manure.ar.json, order step 3 picture brief
Problem: P5
Old text: "لقطة قريبة ليد نظيفة تحمل مقص حديقة حادًا وتقص سيقان بيقية وشعير خضراء مزهرة غضة بارتفاع منخفض فوق تربة رطبة، وتستقر السيقان المقصوصة مسطحة كتغطية خضراء."
New text: "لقطة قريبة ليد بالغ ترتدي قفازي حديقة متينين تحمل مقص حديقة حادًا وتقص سيقان بيقية وشعير خضراء مزهرة غضة بارتفاع منخفض فوق تربة رطبة، وتستقر السيقان المقصوصة مسطحة كتغطية خضراء."
Why: Same picture and PPE requirement in Arabic.

### S6: content/academy/lessons/agriculture/agri-cover-crops-green-manure.en.json, quiz q4 option 3
Problem: P6
Old text: "Active decay ties up nutrients and slows germination"
New text: "Active decay releases ammonia and heat that injure sprouts"
Why: Fresh low-C:N green residue at early flowering releases nitrogen/ammonia and heat as it decomposes; it does not mainly "tie up nutrients". This matches the lesson body's warning about burning seeds.

### S7: content/academy/lessons/agriculture/agri-cover-crops-green-manure.ar.json, quiz q4 option 3
Problem: P6
Old text: "التحلل النشط يحجز المغذيات ويبطئ إنبات البذور"
New text: "التحلل النشط يطلق أمونيا وحرارة تؤذي البادرات"
Why: Same correction in Arabic; keeps answer at position 3 (index 2).

### S8: content/academy/lessons/agriculture/agri-emitter-selection-maintenance.en.json, warning body
Problem: P7
Old text: "Also shut off water first before pulling fittings apart so sudden hose whip or flying grit cannot strike your eyes."
New text: "Also shut off water first before pulling fittings apart so sudden hose whip or flying grit cannot strike your eyes. Wear simple eye protection and sturdy work gloves when cutting tubing or pulling fittings apart."
Why: The warning identifies eye/whip hazards but omits the PPE needed while cutting plastic and handling fittings.

### S9: content/academy/lessons/agriculture/agri-emitter-selection-maintenance.ar.json, warning body
Problem: P7
Old text: "وأغلق الماء أولاً دائمًا قبل نزع أي وصلة حتى لا يرتد الخرطوم أو يتطاير الرمل نحو عينيك."
New text: "وأغلق الماء أولاً دائمًا قبل نزع أي وصلة حتى لا يرتد الخرطوم أو يتطاير الرمل نحو عينيك. وارتدِ واقي عينين بسيطًا وقفازات عمل متينة عند قص الأنابيب أو نزع الوصلات."
Why: Arabic warning must carry the same PPE instruction.

### S10: content/academy/lessons/agriculture/agri-emitter-selection-maintenance.en.json, exercise safety bullet 2
Problem: P7
Old text: "Keep bypass tubing cutter blades closed and pointed away from fingers whenever cutting plastic pipe."
New text: "Wear eye protection and work gloves, and keep bypass tubing cutter blades closed and pointed away from fingers whenever cutting plastic pipe."
Why: Exercise uses sharp tubing cutters and should state minimum PPE.

### S11: content/academy/lessons/agriculture/agri-emitter-selection-maintenance.ar.json, exercise safety bullet 2
Problem: P7
Old text: "أبقِ شفرة مقص الأنابيب مغلقة وبعيدة عن الأصابع عند قص البلاستيك."
New text: "ارتدِ واقي عينين وقفازات عمل، وأبقِ شفرة مقص الأنابيب مغلقة وبعيدة عن الأصابع عند قص البلاستيك."
Why: Same exercise PPE instruction in Arabic.

### S12: content/academy/lessons/agriculture/agri-emitter-selection-maintenance.en.json, order step 1 picture brief
Problem: P7
Old text: "Close outdoor view of adult hands using clean hand-held plastic tubing cutters to make a square cut on a split section of black polyethylene drip lateral over dry soil, small repair tray nearby."
New text: "Close outdoor view of an adult wearing clear safety glasses and sturdy work gloves using clean hand-held plastic tubing cutters to make a square cut on a split section of black polyethylene drip lateral over dry soil, small repair tray nearby."
Why: The picture should show the PPE required for the cutting step.

### S13: content/academy/lessons/agriculture/agri-emitter-selection-maintenance.ar.json, order step 1 picture brief
Problem: P7
Old text: "لقطة خارجية قريبة ليدَي بالغ تستخدمان مقص أنابيب بلاستيكيًا يدويًا نظيفًا لقص مقطع مشقوق من خط تنقيط أسود من البولي إيثيلين باستقامة فوق تربة جافة، وبجانبها صينية إصلاح صغيرة."
New text: "لقطة خارجية قريبة لبالغ يرتدي نظارة أمان شفافة وقفازات عمل متينة ويستخدم مقص أنابيب بلاستيكيًا يدويًا نظيفًا لقص مقطع مشقوق من خط تنقيط أسود من البولي إيثيلين باستقامة فوق تربة جافة، وبجانبها صينية إصلاح صغيرة."
Why: Same PPE shown in the Arabic picture brief.

### S14: content/academy/lessons/agriculture/agri-orchard-floor-weed-care.ar.json, final sentence of last body block
Problem: P9
Old text: "وتبقى التغطية والنزع اليدوي أأمن أدوات المبتدئ."
New text: "وتبقى التغطية والنزع اليدوي أكثر أمانًا للمبتدئ."
Why: Fixes the non-standard/typo "أأمن" and reads naturally.

### S15: content/academy/lessons/agriculture/agri-seedling-tray-management.ar.json, terms, "Seedling plug"
Problem: P10
Old text: "كتلة الجذور (البلوغ)"
New text: "كتلة الجذور (شتلة القالب)"
Why: "البلوغ" means puberty/adulthood; "plugs" here are seedling root plugs, not puberty.

### S16: content/academy/lessons/agriculture/agri-composting-fundamentals.en.json, quiz q1 option 3
Problem: P11
Old text: "Too many greens stopped heat, so stop turning weeks"
New text: "Too many greens stopped heat, so stop turning for weeks"
Why: Fixes the missing "for".

### S17: content/academy/lessons/agriculture/agri-composting-fundamentals.ar.json, quiz q1 option 3
Problem: P11
Old text: "كثرة المواد الخضراء أوقفت الحرارة، فامتنع عن التقليب"
New text: "كثرة المواد الخضراء أوقفت الحرارة، فامتنع عن التقليب لأسابيع"
Why: Restores the duration present in the English option.

### S18: content/academy/lessons/agriculture/agri-soil-fertility-deficiencies.en.json, quiz q1 question
Problem: P12
Old text: "A tomato row shows pale yellow yellowing starting uniformly on older lower leaves while fresh top shoots remain green. Which group of clues does this fit?"
New text: "A tomato row shows pale yellowing starting uniformly on older lower leaves while fresh top shoots remain green. Which group of clues does this fit?"
Why: Removes the duplicated "yellow".

### S19: content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.en.json, exercise title
Problem: P13
Old text: "Build a blank three-season cash-flow map"
New text: "Build a blank six-month crop-cycle cash-flow map"
Why: Step 1 asks for six monthly columns covering one crop cycle, not three seasons.

### S20: content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.ar.json, exercise title
Problem: P13
Old text: "بناء نموذج فارغ للتدفق النقدي لثلاث فترات"
New text: "بناء نموذج فارغ للتدفق النقدي لستة أشهر ودورة محصول واحدة"
Why: Same correction in Arabic.

### S21: content/academy/lessons/agriculture/agri-ipm-principles.en.json, first body block
Problem: P14
Old text: "On high-value vegetables and nurseries, fine insect netting across greenhouse vents and low tunnels, closed double entry doors, and yellow sticky monitoring cards stop whiteflies, aphids, and moths physically before populations take hold."
New text: "On high-value vegetables and nurseries, fine insect netting across greenhouse vents and low tunnels and closed double entry doors stop whiteflies, aphids, and moths physically before populations take hold, while yellow sticky cards help you monitor whether pests are present."
Why: Sticky cards are monitoring tools, not a physical barrier that stops pest populations.

### S22: content/academy/lessons/agriculture/agri-ipm-principles.ar.json, first body block
Problem: P14
Old text: "وفي الخضار ذات القيمة العالية والمشاتل، تسهم شبكات الحشرات الدقيقة على فتحات البيوت المحمية والأنفاق، والأبواب المزدوجة المغلقة، والمصائد الصفراء اللزجة للمراقبة في صد الذباب الأبيض والمن والفراشات ماديًا قبل تضخم أعدادها."
New text: "وفي الخضار ذات القيمة العالية والمشاتل، تسهم شبكات الحشرات الدقيقة على فتحات البيوت المحمية والأنفاق والأبواب المزدوجة المغلقة في صد الذباب الأبيض والمن والفراشات ماديًا قبل تضخم أعدادها، بينما تساعد المصائد الصفراء اللزجة على مراقبة وجود الآفات."
Why: Same correction in Arabic.

### S23: content/academy/lessons/agriculture/agri-composting-fundamentals.en.json, quiz q5 options
Problem: P15
Old text:
      "options": [
        "Soak the whole heap with soapy water before forking",
        "Turn the pile slowly only on humid windless nights",
        "Wear sturdy gloves and a dust mask against spores",
        "Seal dry edges inside plastic bags before loosening"
      ]
New text:
      "options": [
        "Work quickly without a mask so dust does not settle on skin",
        "Turn the pile only on windy evenings so spores blow clear",
        "Wear sturdy gloves and a dust mask against spores",
        "Wet only the outer crust so dry dust stays inside"
      ]
Why: Replaces impossible/absurd distractors with plausible poor PPE and dust-control shortcuts; right answer stays at index 2.

### S24: content/academy/lessons/agriculture/agri-composting-fundamentals.ar.json, quiz q5 options
Problem: P15
Old text:
      "options": [
        "غمر الكومة بماء وصابون قبل البدء بالتقليب",
        "تقليب الكومة ليلاً فقط حين يهدأ الهواء الرطب",
        "ارتداء قفازات متينة وكمامة غبار ضد الأبواغ",
        "إغلاق الحواف الجافة بأكياس بلاستيك قبل تفكيكها"
      ]
New text:
      "options": [
        "العمل بسرعة دون كمامة كي لا يستقر الغبار على الجلد",
        "تقليب الكومة في أمسيات عاصفة فقط لتطير الأبواغ بعيدًا",
        "ارتداء قفازات متينة وكمامة غبار ضد الأبواغ",
        "ترطيب القشرة الخارجية فقط ليبقى الغبار الجاف في الداخل"
      ]
Why: Same plausible-distractor rewrite in Arabic; answer remains index 2.

### S25: content/academy/lessons/agriculture/agri-cover-crops-green-manure.en.json, quiz q5 options
Problem: P16
Old text:
      "options": [
        "Fresh shoots wear down front teeth faster than dry hay",
        "Legume leaves stain wool permanently green in wet dew",
        "Grazed cereal stems always stop rooting next season",
        "Some legumes and wilted shoots risk bloat or toxicity"
      ]
New text:
      "options": [
        "Rich legume growth raises milk fever risk from calcium loss",
        "Wet cover crops cause mild indigestion that clears overnight",
        "Wilted stems lose all protein and only reduce milk yield",
        "Some legumes and wilted shoots risk bloat or toxicity"
      ]
Why: Replaces joke/unrelated effects with plausible grazing-health misconceptions; answer stays at index 3.

### S26: content/academy/lessons/agriculture/agri-cover-crops-green-manure.ar.json, quiz q5 options
Problem: P16
Old text:
      "options": [
        "النموات الطازجة تستهلك الأسنان أسرع من التبن الجاف",
        "أوراق البقول تصبغ الصوف بالأخضر الدائم مع الندى",
        "رعي سيقان الحبوب يمنع إنباتها تمامًا بالموسم القادم",
        "بعض البقول والنموات الذابلة تسبب انتفاخًا أو تسممًا"
      ]
New text:
      "options": [
        "النمو البقولي الغني يرفع خطر حمى الحليب بسبب فقد الكالسيوم",
        "الأغطية الرطبة تسبب عسر هضم بسيطًا يزول خلال الليل",
        "السيقان الذابلة تفقد كل بروتينها وتقلل إنتاج الحليب فقط",
        "بعض البقول والنموات الذابلة تسبب انتفاخًا أو تسممًا"
      ]
Why: Same plausible-distractor rewrite in Arabic; answer stays at index 3.

### S27: content/academy/lessons/agriculture/agri-filter-flushing-care.en.json, quiz q3 options
Problem: P17
Old text:
      "options": [
        "Opening every row draws tank silt back into the filter",
        "Open rows pull excess air that breaks buried manifolds",
        "Too many open caps lower water heat and thicken slime",
        "Too many open ends slow flow below silt-clearing speed"
      ]
New text:
      "options": [
        "Opening every lateral at once increases total flow and clears silt faster",
        "Opening only one row at a time builds dangerous pressure in that lateral",
        "Opening extra ends pulls fresh water backward through emitters",
        "Too many open ends slow flow below silt-clearing speed"
      ]
Why: Replaces impossible hydraulics/thermal claims with plausible beginner flow misconceptions; right answer stays index 3.

### S28: content/academy/lessons/agriculture/agri-filter-flushing-care.ar.json, quiz q3 options
Problem: P17
Old text:
      "options": [
        "فتح كل الصفوف يسحب طمي الخزان عكسيًا نحو الفلتر",
        "فتح كل الصفوف يدخل هواءً يكسر المشعبات المدفونة",
        "كثرة الفتحات تبرد الماء فتزداد سماكة اللزوجة",
        "كثرة النهايات تبطئ الجريان عن سرعة طرد الطمي"
      ]
New text:
      "options": [
        "فتح جميع الخطوط دفعة واحدة يزيد التدفق فيطرد الطمي أسرع",
        "فتح صف واحد فقط يبني ضغطًا خطيرًا داخل ذلك الخط",
        "فتح نهايات إضافية يسحب ماءً عذبًا عكسيًا عبر النقاطات",
        "كثرة النهايات تبطئ الجريان عن سرعة طرد الطمي"
      ]
Why: Same rewrite in Arabic; answer stays index 3.

### S29: content/academy/lessons/agriculture/agri-filter-flushing-care.en.json, quiz q5 options
Problem: P17
Old text:
      "options": [
        "Weaker emitter flow and flatter softer lateral tubes",
        "A noticeable rise in clear pressure along the far row",
        "Heavier mist spray appearing at the nearest manifold",
        "Warming water leaving the very first row emitter"
      ]
New text:
      "options": [
        "Weaker emitter flow and flatter softer lateral tubes",
        "Air sputtering from the farthest emitters at every start-up",
        "Stiff, swollen laterals that stay round when pinched",
        "Warm water arriving at the far emitters after midday sun"
      ]
Why: Replaces unrelated/absurd clues with plausible but wrong observations; right answer stays index 0.

### S30: content/academy/lessons/agriculture/agri-filter-flushing-care.ar.json, quiz q5 options
Problem: P3, P17
Old text:
      "options": [
        "ضعف تدفق النقاطات وليونة وتسطح الخطوط الفرعية",
        "ارتفاع واضح في تدفق الماء الصافي عند أبعد صف",
        "ظهور رذاذ كثيف مفاجئ حول أول مشعب في الشبكة",
        "دفء ملحوظ في الماء الخارج من أول نقاطة بالصف"
      ]
New text:
      "options": [
        "ضعف تدفق النقاطات وليونة وتسطح الخطوط الفرعية",
        "هواء يترشش من أبعد النقاطات عند كل بدء تشغيل",
        "خطوط فرعية متيبسة ومنتفخة تبقى مستديرة عند عصرها",
        "ماء دافئ يصل إلى أبعد النقاطات بعد شمس الظهيرة"
      ]
Why: Fixes both the pressure/flow mistranslation and the implausible distractors; right answer stays index 0.

### S31: content/academy/lessons/agriculture/agri-greenhouse-venting-routine.en.json, quiz q1 options
Problem: P18
Old text:
      "options": [
        "To chill the soil rapidly before midday watering runs",
        "To clear damp night air before leaves breed fungi",
        "To pull outside heat in faster on overcast mornings",
        "To test automatic electric fans while power is low"
      ]
New text:
      "options": [
        "To cool the greenhouse soil before the midday watering run",
        "To clear damp night air before leaves breed fungi",
        "To draw fresh outdoor air in before sunrise warms it",
        "To relieve pressure that builds inside closed plastic walls"
      ]
Why: Replaces impossible/unrelated distractors with plausible but wrong venting reasons; right answer stays index 1.

### S32: content/academy/lessons/agriculture/agri-greenhouse-venting-routine.ar.json, quiz q1 options
Problem: P18
Old text:
      "options": [
        "لتبريد التربة بسرعة قبل بدء ري وقت الظهيرة",
        "لطرد الهواء الليلي الرطب قبل تنشيط الفطريات",
        "لسحب الحرارة الخارجية أسرع بالصباحات الغائمة",
        "لاختبار المراوح الكهربائية عندما يكون الحمل خفيفًا"
      ]
New text:
      "options": [
        "لتبريد تربة البيت المحمي قبل ريه وقت الظهيرة",
        "لطرد الهواء الليلي الرطب قبل تنشيط الفطريات",
        "لإدخال هواء خارجي منعش قبل أن تدفئه الشمس",
        "لتفريغ الضغط المتجمع داخل الجدران البلاستيكية المغلقة"
      ]
Why: Same rewrite in Arabic; answer stays index 1.

### S33: content/academy/lessons/agriculture/agri-harvest-maturity-field-crops.en.json, quiz q1 options
Problem: P19
Old text:
      "options": [
        "Clouds slow ripening while heat moves it earlier",
        "Soil texture alone decides every harvest calendar",
        "Packet dates count wet irrigation runs, not days",
        "Cool autumn nights always shorten ripening weeks"
      ]
New text:
      "options": [
        "Clouds slow ripening while heat moves it earlier",
        "Rainy weather always delays harvest by exactly one week",
        "Packet dates already allow for local soil and wind",
        "Cool nights speed sugar buildup across every crop"
      ]
Why: Replaces unrelated/absurd statements with plausible harvest-timing guesses; right answer stays index 0.

### S34: content/academy/lessons/agriculture/agri-harvest-maturity-field-crops.ar.json, quiz q1 options
Problem: P19
Old text:
      "options": [
        "الغيوم تبطئ النضج وموجات الحر تقدمه مبكرًا",
        "قوام التربة وحده يحدد كل تقويم حصاد بدقة",
        "تواريخ العبوة تحسب عدد الريات لا الأيام الفعلية",
        "ليالي الخريف الباردة تقصر أسابيع النضج دائمًا"
      ]
New text:
      "options": [
        "الغيوم تبطئ النضج وموجات الحر تقدمه مبكرًا",
        "الطقس الممطر يؤخر الحصاد دائمًا أسبوعًا كاملًا بالضبط",
        "تواريخ العبوة تراعي مسبقًا اختلاف التربة والرياح المحلية",
        "الليالي الباردة تسرّع تراكم السكر في كل المحاصيل"
      ]
Why: Same rewrite in Arabic; right answer stays index 0.

### S35: content/academy/lessons/agriculture/agri-harvest-maturity-field-crops.en.json, quiz q5 options
Problem: P19
Old text:
      "options": [
        "Confirming morning soil moisture dropped nicely",
        "Confirming the printed pre-harvest wait ended",
        "Confirming crates sat dry overnight in warm air",
        "Confirming market buyers requested morning loads"
      ]
New text:
      "options": [
        "Confirming the soil surface looks dry and crumbly",
        "Confirming the printed pre-harvest wait ended",
        "Confirming the crop has reached its packet maturity date",
        "Confirming no rain fell during the final ripening week"
      ]
Why: Replaces irrelevant checks with plausible but insufficient maturity checks; right answer stays index 1.

### S36: content/academy/lessons/agriculture/agri-harvest-maturity-field-crops.ar.json, quiz q5 options
Problem: P19
Old text:
      "options": [
        "التأكد من انخفاض رطوبة التربة الصباحية قليلاً",
        "التأكد من انتهاء فترة الأمان المطبوعة قبل الحصاد",
        "التأكد من جفاف الصناديق طوال الليل بهواء دافئ",
        "التأكد من طلب مشتري السوق لحمولات صباحية"
      ]
New text:
      "options": [
        "التأكد من أن سطح التربة يبدو جافًا ومفتتًا",
        "التأكد من انتهاء فترة الأمان المطبوعة قبل الحصاد",
        "التأكد من بلوغ المحصول تاريخ النضج المطبوع على العبوة",
        "التأكد من عدم سقوط مطر في أسبوع النضج الأخير"
      ]
Why: Same rewrite in Arabic; right answer stays index 1.

### S37: content/academy/lessons/agriculture/agri-hydrozoning-scheduling.en.json, quiz q5 options
Problem: P20
Old text:
      "options": [
        "Each zone finishes faster with stronger end flow",
        "Filters clean themselves backward from extra demand",
        "Lower zones slow down while high slopes get extra flow",
        "Pressure drops unevenly and starves uphill emitters"
      ]
New text:
      "options": [
        "Every zone receives equal pressure and finishes faster",
        "The pump runs cooler because water moves through more pipes",
        "Low-lying zones receive extra flow while high slopes slow",
        "Pressure drops unevenly and starves uphill emitters"
      ]
Why: Replaces impossible hydraulics with plausible system-capacity misconceptions; answer stays index 3.

### S38: content/academy/lessons/agriculture/agri-hydrozoning-scheduling.ar.json, quiz q5 options
Problem: P20
Old text:
      "options": [
        "ينهي كل قطاع ريّه أسرع مع زيادة تدفق الأطراف",
        "تتنظف الفلاتر عكسيًا تلقائيًا مع زيادة السحب",
        "تبطئ القطاعات المنخفضة وتزيد تغذية المرتفعات",
        "يهبط الضغط بتفاوت فتحرم النقاطات المرتفعة"
      ]
New text:
      "options": [
        "يحصل كل قطاع على ضغط متساوٍ وينهي ريّه أسرع",
        "تعمل المضخة أبرد لأن الماء يمر في أنابيب أكثر",
        "تأخذ القطاعات المنخفضة تدفقًا زائدًا بينما تتباطأ المرتفعة",
        "يهبط الضغط بتفاوت فتحرم النقاطات المرتفعة"
      ]
Why: Same rewrite in Arabic; answer stays index 3.

### S39: content/academy/lessons/agriculture/agri-input-buying-storage-logs.en.json, quiz q2 options
Problem: P21
Old text:
      "options": [
        "Older valid stock expiring behind new deliveries",
        "Moisture condensing rapidly inside dry seed tins",
        "Newer stock arriving with missing supplier codes",
        "Rodents chewing open pallets stacked near doors"
      ]
New text:
      "options": [
        "Older valid stock expiring behind new deliveries",
        "New seed deliveries arriving after the sowing season",
        "Sealed seed packets slowly losing moisture in storage",
        "Suppliers mixing two crop varieties in one batch"
      ]
Why: Keeps plausible FIFO-related distractors in the same storage/seed context instead of unrelated condensing/rodent effects; answer stays index 0.

### S40: content/academy/lessons/agriculture/agri-input-buying-storage-logs.ar.json, quiz q2 options
Problem: P21
Old text:
      "options": [
        "انتهاء صلاحية المخزون الأقدم خلف التوريدات الجديدة",
        "تكاثف الرطوبة بسرعة داخل علب البذور الجافة",
        "وصول مخزون جديد ينقصه رمز دفعة المورد",
        "قضم القوارض للطبليات المكدسة قرب الأبواب"
      ]
New text:
      "options": [
        "انتهاء صلاحية المخزون الأقدم خلف التوريدات الجديدة",
        "وصول توريدات البذور الجديدة بعد انتهاء موسم البذر",
        "فقدان أكياس البذور المغلقة رطوبتها ببطء أثناء التخزين",
        "خلط المورد صنفَي محصول في دفعة واحدة"
      ]
Why: Same rewrite in Arabic; answer stays index 0.

### S41: content/academy/lessons/agriculture/agri-input-buying-storage-logs.en.json, quiz q5 options
Problem: P21
Old text:
      "options": [
        "It stops double buying and notes shelf spots",
        "It lets you skip inspecting seals on arrival",
        "It lowers supplier unit prices automatically",
        "It removes locked cabinets for chemical jugs"
      ]
New text:
      "options": [
        "It stops double buying and notes shelf spots",
        "It guarantees every saved seed lot still germinates",
        "It removes the need to inspect seals on repeat orders",
        "It lets chemical bottles share the seed shelf safely"
      ]
Why: Replaces obvious bad outcomes with plausible but false benefits of keeping a delivery log; answer stays index 0.

### S42: content/academy/lessons/agriculture/agri-input-buying-storage-logs.ar.json, quiz q5 options
Problem: P21
Old text:
      "options": [
        "يمنع الشراء المكرر ويوضح موضع كل صنف بالرف",
        "يتيح تخطي فحص الأختام عند وصول التوريدات",
        "يخفض أسعار الموردين تلقائيًا في كل طلبية",
        "يغني عن خزانات الكيماويات المقفلة المنفصلة"
      ]
New text:
      "options": [
        "يمنع الشراء المكرر ويوضح موضع كل صنف بالرف",
        "يضمن أن كل دفعة بذور محفوظة ما تزال تنبت",
        "يغني عن فحص الأختام في الطلبات المتكررة",
        "يتيح مشاركة عبوات الكيماويات رف البذور بأمان"
      ]
Why: Same rewrite in Arabic; answer stays index 0.

### S43: content/academy/lessons/agriculture/agri-ipm-principles.en.json, quiz q4 options
Problem: P22
Old text:
      "options": [
        "It wipes out natural enemies and builds resistance",
        "It washes beneficial mulch nutrients down past roots",
        "It forces aphids deeper inside thick leaf veins fast",
        "It raises canopy humidity enough to trigger mildew"
      ]
New text:
      "options": [
        "It wipes out natural enemies and builds resistance",
        "It leaves oily residue that feeds sooty mould on leaves",
        "It makes leaves grow softer and easier for pests to chew",
        "It washes protective wax off leaves so sprays evaporate faster"
      ]
Why: Replaces unrelated/impossible effects with plausible spray-damage misconceptions; answer stays index 0.

### S44: content/academy/lessons/agriculture/agri-ipm-principles.ar.json, quiz q4 options
Problem: P22
Old text:
      "options": [
        "تقضي على الأعداء الطبيعيين وتبني مقاومة لدى الآفة",
        "تغسل مغذيات التغطية العضوية للأسفل تحت الجذور",
        "تدفع المن أعمق داخل عروق الأوراق السميكة سريعًا",
        "ترفع رطوبة التاج بدرجة تكفي لتحفيز البياض"
      ]
New text:
      "options": [
        "تقضي على الأعداء الطبيعيين وتبني مقاومة لدى الآفة",
        "تترك بقايا زيتية تتغذى عليها العفن الأسود على الأوراق",
        "تجعل الأوراق تنمو أطرى وأسهل مضغًا للآفات",
        "تغسل الشمع الواقي فتجف الرشات على الأوراق أسرع"
      ]
Why: Same rewrite in Arabic; answer stays index 0.

### S45: content/academy/lessons/agriculture/agri-laying-hens-nest-care.en.json, quiz q4 options
Problem: P23
Old text:
      "options": [
        "Because sharp odours soften hard eggshell calcium",
        "Because porous shells absorb odours and vapours",
        "Because damp produce chills eggshells too rapidly",
        "Because strong scents shorten shelf cooling hours"
      ]
New text:
      "options": [
        "Because odours make shells brittle and easier to crack",
        "Because porous shells absorb odours and vapours",
        "Because damp produce transfers moisture into the shells",
        "Because strong scents slow the natural cooling of eggs"
      ]
Why: Replaces impossible/unrelated odour effects with plausible shell/moisture misconceptions; answer stays index 1.

### S46: content/academy/lessons/agriculture/agri-laying-hens-nest-care.ar.json, quiz q4 options
Problem: P23
Old text:
      "options": [
        "لأن الروائح الحادة تليّن كالسيوم القشرة الصلبة",
        "لأن القشور المسامية تمتص الروائح والأبخرة بسهولة",
        "لأن الخضار الرطبة تبرّد القشور بسرعة زائدة",
        "لأن الروائح القوية تقصر ساعات تبريد الرفوف"
      ]
New text:
      "options": [
        "لأن الروائح تجعل القشور هشة وأسهل في التشقق",
        "لأن القشور المسامية تمتص الروائح والأبخرة بسهولة",
        "لأن الخضار الرطبة تنقل الرطوبة إلى داخل القشور",
        "لأن الروائح القوية تبطئ التبريد الطبيعي للبيض"
      ]
Why: Same rewrite in Arabic; answer stays index 1.

### S47: content/academy/lessons/agriculture/agri-laying-hens-nest-care.en.json, quiz q5 options
Problem: P23
Old text:
      "options": [
        "Wide flat ledges that add extra sleeping perches",
        "Low recessed front lips holding bright hanging bulbs",
        "A smooth sloped roof top preventing night perching",
        "Open wire floors letting shavings drop cleanly down"
      ]
New text:
      "options": [
        "Wide flat lids that give hens extra dust-bathing space",
        "Narrow entrance lips that keep shavings inside boxes",
        "A smooth sloped roof top preventing night perching",
        "Open wire floors letting fresh air dry droppings below"
      ]
Why: Replaces unrelated bulb/wire options with plausible but wrong box-design features; answer stays index 2.

### S48: content/academy/lessons/agriculture/agri-laying-hens-nest-care.ar.json, quiz q5 options
Problem: P23
Old text:
      "options": [
        "حواف مسطحة عريضة تضيف مجاثم نوم إضافية",
        "حواف أمامية غائرة تحمل مصابيح ساطعة معلقة",
        "سقف أملس مائل يمنع الدجاج من الوقوف ليلاً",
        "أرضية شبكية مفتوحة تسقط النشارة للأسفل"
      ]
New text:
      "options": [
        "أغطية مسطحة عريضة تمنح الدجاج مساحة استحمام بالتراب",
        "حواف مدخل ضيقة تحبس نشارة الخشب داخل الصناديق",
        "سقف أملس مائل يمنع الدجاج من الوقوف ليلاً",
        "أرضية شبكية مفتوحة تجفف الهواء الفضلات بالأسفل"
      ]
Why: Same rewrite in Arabic; answer stays index 2.

### S49: content/academy/lessons/agriculture/agri-manure-bedding-composting.en.json, quiz q5 options
Problem: P24
Old text:
      "options": [
        "Keep shed doors shut so feathers settle downward",
        "Wear sturdy gloves and a dust mask against dust",
        "Dampen litter heavily with oil before shovelling",
        "Work quickly bare-handed before dust floats up"
      ]
New text:
      "options": [
        "Close shed doors and work fast before dust spreads",
        "Wear sturdy gloves and a dust mask against dust",
        "Wear a loose scarf over the nose instead of a mask",
        "Open windows only after the dusty work is finished"
      ]
Why: Replaces oil-soaking/bare-hand jokes with plausible poor dust-control habits; answer stays index 1.

### S50: content/academy/lessons/agriculture/agri-manure-bedding-composting.ar.json, quiz q5 options
Problem: P24
Old text:
      "options": [
        "إبقاء الأبواب مغلقة ليستقر الريش نحو الأسفل",
        "ارتداء قفازات متينة وكمامة ضد الغبار والأبواغ",
        "ترطيب الفرشة بالزيت بكثافة قبل بدء الجرف",
        "العمل سريعًا بيدين عاريتين قبل تطاير الغبار"
      ]
New text:
      "options": [
        "إغلاق أبواب الحظيرة والعمل بسرعة قبل انتشار الغبار",
        "ارتداء قفازات متينة وكمامة ضد الغبار والأبواغ",
        "وضع وشاح خفيف على الأنف بدل كمامة الغبار",
        "فتح النوافذ بعد انتهاء أعمال الجرف المغبرة فقط"
      ]
Why: Same rewrite in Arabic; answer stays index 1.

### S51: content/academy/lessons/agriculture/agri-mulching-moisture.en.json, quiz q1 options
Problem: P8, P25
Old text:
      "options": [
        "So water runs down the bark directly to deeper roots",
        "So sunlight dries the stem base while warming roots",
        "So stray insects enter soil smoothly below the stem",
        "So damp mulch does not cause rot around tender bark"
      ]
New text:
      "options": [
        "So water runs down the bark directly to deeper roots",
        "So sunlight dries the stem base while warming roots",
        "So granule fertiliser can be placed against the stem",
        "So damp mulch does not cause rot around tender bark"
      ]
Why: Replaces the implausible stray-insect option and its mistranslated Arabic with a plausible beginner misconception; answer stays index 3.

### S52: content/academy/lessons/agriculture/agri-mulching-moisture.ar.json, quiz q1 options
Problem: P8, P25
Old text:
      "options": [
        "لينساب الماء عبر اللحاء مباشرة نحو الجذور العميقة",
        "لتجفف الشمس قاعدة الساق مع زيادة تدفئة الجذور",
        "لتمر الحشرات المفيدة بسهولة تحت عنق النبات",
        "حتى لا تسبب التغطية الرطبة تعفن اللحاء الغض"
      ]
New text:
      "options": [
        "لينساب الماء عبر اللحاء مباشرة نحو الجذور العميقة",
        "لتجفف الشمس قاعدة الساق مع زيادة تدفئة الجذور",
        "لتُوضع حبيبات السماد ملاصقة لقاعدة الساق",
        "حتى لا تسبب التغطية الرطبة تعفن اللحاء الغض"
      ]
Why: Fixes the beneficial-vs-stray-insect mistranslation and replaces the weak option; answer stays index 3.

### S53: content/academy/lessons/agriculture/agri-mulching-moisture.en.json, quiz q4 options
Problem: P25
Old text:
      "options": [
        "On the surface around trees, shrubs, and pathways",
        "Mixed deep into carrot beds before direct sowing",
        "Tilled thoroughly under leafy greens every spring",
        "Packed tightly inside small seedling tray cells"
      ]
New text:
      "options": [
        "On the surface around trees, shrubs, and pathways",
        "Mixed into compost bins to speed vegetable breakdown",
        "Spread thinly over carrot seed rows before covering",
        "Packed tightly inside small seedling tray cells"
      ]
Why: Replaces obviously wrong placement options with plausible but unsuitable uses; answer stays index 0.

### S54: content/academy/lessons/agriculture/agri-mulching-moisture.ar.json, quiz q4 options
Problem: P25
Old text:
      "options": [
        "فوق السطح حول الأشجار والشجيرات والممرات",
        "مخلوطة بعمق في أحواض الجزر قبل البذر المباشر",
        "محروثة جيدًا أسفل الخضار الورقية كل ربيع",
        "مضغوطة بإحكام داخل عيون صواني الأشتال الصغيرة"
      ]
New text:
      "options": [
        "فوق السطح حول الأشجار والشجيرات والممرات",
        "مخلوطة داخل حاويات الكمبوست لتسريع تحلل الخضار",
        "منثورة بطبقة رقيقة فوق صفوف بذور الجزر قبل تغطيتها",
        "مضغوطة بإحكام داخل عيون صواني الأشتال الصغيرة"
      ]
Why: Same rewrite in Arabic; answer stays index 0.

### S55: content/academy/lessons/agriculture/agri-mulching-moisture.en.json, quiz q5 options
Problem: P25
Old text:
      "options": [
        "Keep the exact same schedule all summer regardless",
        "Check root moisture and cut runs as drying slows",
        "Double run length because mulch blocks water down",
        "Stop irrigating altogether during hot summer weeks"
      ]
New text:
      "options": [
        "Keep the exact same schedule all summer regardless",
        "Check root moisture and cut runs as drying slows",
        "Add one short daily misting on top of the mulch",
        "Move every watering to late evening after sunset"
      ]
Why: Replaces extreme/double-run options with plausible but wrong irrigation habits; answer stays index 1.

### S56: content/academy/lessons/agriculture/agri-mulching-moisture.ar.json, quiz q5 options
Problem: P25
Old text:
      "options": [
        "الإبقاء على الجدول نفسه طوال الصيف بلا تعديل",
        "فحص رطوبة الجذور وخفض الريات مع تباطؤ الجفاف",
        "مضاعفة مدة التشغيل لأن التغطية تحجب النزول",
        "إيقاف الري كليًا خلال أسابيع الصيف الحارة"
      ]
New text:
      "options": [
        "الإبقاء على الجدول نفسه طوال الصيف بلا تعديل",
        "فحص رطوبة الجذور وخفض الريات مع تباطؤ الجفاف",
        "إضافة رشة قصيرة يومية فوق طبقة التغطية",
        "نقل كل الريات إلى وقت متأخر بعد غروب الشمس"
      ]
Why: Same rewrite in Arabic; answer stays index 1.

### S57: content/academy/lessons/agriculture/agri-orchard-floor-weed-care.en.json, quiz q5 options
Problem: P26
Old text:
      "options": [
        "A trained licensed operator following the label",
        "Any adult helper using a clean garden sprayer",
        "An experienced neighbour spraying in noon breeze",
        "A beginner mixing small test doses with gloves"
      ]
New text:
      "options": [
        "A trained licensed operator following the label",
        "Any adult who has read the product label once",
        "An experienced neighbour using leftover herbicide",
        "A beginner wearing gloves and a simple cloth mask"
      ]
Why: Replaces obvious unsafe joke options with plausible but unlicensed alternatives; answer stays index 0.

### S58: content/academy/lessons/agriculture/agri-orchard-floor-weed-care.ar.json, quiz q5 options
Problem: P26
Old text:
      "options": [
        "مختص مدرب ومرخص يلتزم بملصق العبوة الأصلية",
        "أي مساعد بالغ يستخدم بخاخ حديقة منزليًا نظيفًا",
        "جار ذو خبرة ينفذ المعاملة أثناء رياح الظهيرة",
        "مبتدئ يخلط كميات اختبار صغيرة مرتديًا قفازات"
      ]
New text:
      "options": [
        "مختص مدرب ومرخص يلتزم بملصق العبوة الأصلية",
        "أي شخص بالغ قرأ ملصق المنتج مرة واحدة فقط",
        "جار ذو خبرة يستخدم بقايا مبيد أعشاب قديم",
        "مبتدئ يرتدي قفازات وكمامة قماش بسيطة"
      ]
Why: Same rewrite in Arabic; answer stays index 0.

### S59: content/academy/lessons/agriculture/agri-poultry-brooding-essentials.en.json, quiz q5 options
Problem: P27
Old text:
      "options": [
        "Directly below the lamp so water stays nicely warm",
        "Right beside the ring wall under high draft seams",
        "Tucked close to electrical sockets near the door",
        "On a dry level pad mid-zone away from direct heat"
      ]
New text:
      "options": [
        "Directly below the lamp so water stays nicely warm",
        "Beside the ring wall where spilled water drains away",
        "Near the door so refilling disturbs chicks less often",
        "On a dry level pad mid-zone away from direct heat"
      ]
Why: Replaces obviously unsafe socket/draft options with plausible but wrong placement ideas; answer stays index 3.

### S60: content/academy/lessons/agriculture/agri-poultry-brooding-essentials.ar.json, quiz q5 options
Problem: P27
Old text:
      "options": [
        "مباشرة تحت المصباح كي يبقى الماء دافئًا للشرب",
        "بجوار جدار الحلقة أسفل شقوق التيارات الهوائية",
        "ملاصقة لمقابس الكهرباء القريبة من باب الحظيرة",
        "على لوح جاف بالمنطقة الوسطى بعيدًا عن الحرارة"
      ]
New text:
      "options": [
        "مباشرة تحت المصباح كي يبقى الماء دافئًا للشرب",
        "بجوار جدار الحلقة حيث يتصرف الماء المنسكب بعيدًا",
        "قرب الباب ليسهل إعادة الملء دون إزعاج الصيصان",
        "على لوح جاف بالمنطقة الوسطى بعيدًا عن الحرارة"
      ]
Why: Same rewrite in Arabic; answer stays index 3.

### S61: content/academy/lessons/agriculture/agri-scouting-pests-diseases.en.json, quiz q4 options
Problem: P28
Old text:
      "options": [
        "Because leaf tops rarely show nutrient or water cues",
        "Because beneficial beetles hide only inside bright petals",
        "Because early mites, thrips, and aphids hide underneath",
        "Because fungal ring spots appear strictly on white paper"
      ]
New text:
      "options": [
        "Because leaf tops rarely show nutrient or water cues",
        "Because tapping flowers knocks beneficial beetles away",
        "Because early mites, thrips, and aphids hide underneath",
        "Because white paper makes faint ring spots easier to see"
      ]
Why: Replaces absurd beetle/petal and white-paper statements with plausible scouting misconceptions; answer stays index 2.

### S62: content/academy/lessons/agriculture/agri-scouting-pests-diseases.ar.json, quiz q4 options
Problem: P28
Old text:
      "options": [
        "لأن أعلى الورقة نادرًا ما يظهر نقص العناصر أو الماء",
        "لأن الخنافس النافعة تختبئ داخل البتلات المضيئة فقط",
        "لأن العناكب والتربس والمن تختبئ مبكرًا أسفل الورق",
        "لأن البقع الفطرية الحلقية لا تظهر إلا على ورق أبيض"
      ]
New text:
      "options": [
        "لأن أعلى الورقة نادرًا ما يظهر نقص العناصر أو الماء",
        "لأن نقر الأزهار يطرد الخنافس النافعة بعيدًا",
        "لأن العناكب والتربس والمن تختبئ مبكرًا أسفل الورق",
        "لأن الورق الأبيض يجعل البقع الحلقية الباهتة أوضح للرؤية"
      ]
Why: Same rewrite in Arabic; answer stays index 2.

### S63: content/academy/lessons/agriculture/agri-seedling-tray-management.en.json, quiz q5 options
Problem: P29
Old text:
      "options": [
        "So roots enter flat damp plastic tables safely",
        "So cold trays retain bottom puddles through noon",
        "So excess water drains and air reaches cell bases",
        "So potting dust settles downward away from tags"
      ]
New text:
      "options": [
        "So trays stay flat and stable on wet plastic tables",
        "So water pools beneath plugs and keeps cells moist",
        "So excess water drains and air reaches cell bases",
        "So soil dust falls away from the tray label tags"
      ]
Why: Replaces absurd options with plausible stability/moisture misconceptions; answer stays index 2.

### S64: content/academy/lessons/agriculture/agri-seedling-tray-management.ar.json, quiz q5 options
Problem: P29
Old text:
      "options": [
        "لتلامس الجذور طاولات البلاستيك الرطبة بأمان",
        "لتحتفظ الصواني الباردة بالبرك حتى الظهيرة",
        "ليصرف الفائض ويصل الهواء إلى أسفل العيون",
        "ليهبط الغبار لأسفل بعيدًا عن البطاقات المطبوعة"
      ]
New text:
      "options": [
        "لتبقى الصواني ثابتة ومستوية فوق الطاولات المبللة",
        "ليتجمع الماء أسفل كتل الجذور وتبقى العيون رطبة",
        "ليصرف الفائض ويصل الهواء إلى أسفل العيون",
        "لتهبط ذرات الوسط بعيدًا عن بطاقات الصواني"
      ]
Why: Same rewrite in Arabic; answer stays index 2.

### S65: content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.en.json, quiz q5 options
Problem: P30
Old text:
      "options": [
        "Total annual sales minus early seed outlays only",
        "Opening cash plus cash in minus actual cash out",
        "Opening cash plus unpaid promises minus upgrades",
        "Harvest crate count minus household family meals"
      ]
New text:
      "options": [
        "Total annual sales minus early seed outlays only",
        "Opening cash plus cash in minus actual cash out",
        "Opening cash plus harvest value minus household meals",
        "Total promised buyer payments minus fuel and water bills"
      ]
Why: Replaces obviously wrong formulas with plausible accounting mistakes; answer stays index 1.

### S66: content/academy/lessons/agriculture/agri-simple-cash-flow-sheet.ar.json, quiz q5 options
Problem: P30
Old text:
      "options": [
        "إجمالي المبيعات السنوية ناقص البذور المبكرة فقط",
        "الرصيد الافتتاحي + النقد الداخل − المدفوع فعلاً",
        "الرصيد الافتتاحي + الوعود الآجلة − الترقيات",
        "عدد صناديق الحصاد ناقص وجبات الأسرة المنزلية"
      ]
New text:
      "options": [
        "إجمالي المبيعات السنوية ناقص البذور المبكرة فقط",
        "الرصيد الافتتاحي + النقد الداخل − المدفوع فعلاً",
        "الرصيد الافتتاحي + قيمة الحصاد − وجبات الأسرة",
        "إجمالي وعود المشترين − فواتير الوقود والمياه"
      ]
Why: Same rewrite in Arabic; answer stays index 1.

### S67: content/academy/lessons/agriculture/agri-soil-fertility-deficiencies.en.json, quiz q4 options
Problem: P31
Old text:
      "options": [
        "Extra nutrients block sunlight on upper leaf blades",
        "Granules seal soil pores so rain cannot soak down",
        "Excess nitrogen freezes tender root tips overnight",
        "Concentrated salts pull water from stressed roots"
      ]
New text:
      "options": [
        "Extra nutrients coat leaf blades and block sunlight",
        "Granules swell and seal soil pores against rainfall",
        "Excess nitrogen makes roots outgrow the dry soil's water supply",
        "Concentrated salts pull water from stressed roots"
      ]
Why: Replaces absurd freeze/block-sunlight mechanics with plausible fertiliser-burn misconceptions; answer stays index 3.

### S68: content/academy/lessons/agriculture/agri-soil-fertility-deficiencies.ar.json, quiz q4 options
Problem: P31
Old text:
      "options": [
        "المغذيات الزائدة تحجب الضوء عن السطح العلوي للورقة",
        "الحبيبات تسد مسام التربة فتمنع تسرب ماء المطر",
        "النيتروجين الزائد يجمّد أطراف الجذور الغضة ليلاً",
        "الأملاح المركزة تسحب الماء من الجذور المجهدة"
      ]
New text:
      "options": [
        "المغذيات الزائدة تغلف الأوراق وتحجب ضوء الشمس",
        "الحبيبات تنتفخ وتسد مسام التربة أمام ماء المطر",
        "النيتروجين الزائد يجعل الجذور تنمو أسرع من إمداد التربة الجافة",
        "الأملاح المركزة تسحب الماء من الجذور المجهدة"
      ]
Why: Same rewrite in Arabic; answer stays index 3.

### S69: content/academy/lessons/agriculture/agri-soilless-substrate-reuse.en.json, quiz q4 options
Problem: P32
Old text:
      "options": [
        "So roots escape downward into cooler farm clay",
        "So bottom holes drain and soil pests stay clear",
        "So warm ground heats cold bags faster overnight",
        "So sunlight dries lower root tips between runs"
      ]
New text:
      "options": [
        "So roots can grow down into the cooler garden soil",
        "So bottom holes drain and soil pests stay clear",
        "So bags stay warmer through cold nights from ground heat",
        "So slats shield lower roots from strong midday sun"
      ]
Why: Replaces absurd effects with plausible drainage/heat/sun misconceptions; answer stays index 1.

### S70: content/academy/lessons/agriculture/agri-soilless-substrate-reuse.ar.json, quiz q4 options
Problem: P32
Old text:
      "options": [
        "لتنزل الجذور للأسفل نحو التربة الطينية الأبرد",
        "لتصرف الثقوب السفلية وتبتعد آفات التربة عن الأكياس",
        "لتدفئ الأرض الأكياس الباردة بسرعة أثناء الليل",
        "لتجفف الشمس أطراف الجذور السفلية بين الريات"
      ]
New text:
      "options": [
        "لتنزل الجذور نحو تربة الحديقة الأبرد",
        "لتصرف الثقوب السفلية وتبتعد آفات التربة عن الأكياس",
        "لتبقى الأكياس أدفأ في الليالي الباردة بحرارة الأرض",
        "لتحجب الشرائح أشعة الظهيرة القوية عن الجذور السفلية"
      ]
Why: Same rewrite in Arabic; answer stays index 1.

### S71: content/academy/lessons/agriculture/agri-sprinkler-nozzle-checks.en.json, quiz q5 options
Problem: P33
Old text:
      "options": [
        "Static build-up from dry dust blowing across fields",
        "Pipe distortion caused by warm afternoon sunshine",
        "Contact with overhead electrical lines above fields",
        "Silt slipping backward into loose riser threads"
      ]
New text:
      "options": [
        "Strains from lifting long pipes above shoulder height",
        "Air trapped in tall pipes causing pump cavitation",
        "Contact with overhead electrical lines above fields",
        "Rust flakes dropping into the open riser threads"
      ]
Why: Replaces absurd static/sun-warping hazards with plausible pipe-handling hazards while keeping electrical contact as the critical answer at index 2.

### S72: content/academy/lessons/agriculture/agri-sprinkler-nozzle-checks.ar.json, quiz q5 options
Problem: P33
Old text:
      "options": [
        "تراكم شحنة ساكنة من الغبار الجاف بالحقول",
        "التواء الأنبوب بسبب شمس الظهيرة الحارة",
        "ملامسة أسلاك الكهرباء الهوائية فوق الحقول",
        "رجوع الطمي للخلف داخل أسنان الحامل المفكوكة"
      ]
New text:
      "options": [
        "إجهاد عضلي من رفع الأنابيب الطويلة فوق مستوى الكتف",
        "هواء محبوس في الأنابيب الطويلة يسبب تجويف المضخة",
        "ملامسة أسلاك الكهرباء الهوائية فوق الحقول",
        "سقوط قشور الصدأ داخل أسنان الحامل المفتوحة"
      ]
Why: Same rewrite in Arabic; answer stays index 2.

### S73: content/academy/lessons/agriculture/agri-tunnel-film-shade-care.en.json, quiz q3 options
Problem: P34
Old text:
      "options": [
        "So water drains upward toward the roof vent edge",
        "So wind and wipes cannot catch and lift sharp tips",
        "So adhesive cures faster during cool cloudy mornings",
        "So rounded seams reflect extra harsh midday glare"
      ]
New text:
      "options": [
        "So rainwater runs off the patch toward the roof edge",
        "So wind and wipes cannot catch and lift sharp tips",
        "So the adhesive bonds faster on cool cloudy mornings",
        "So the patch blends invisibly into reflective film"
      ]
Why: Replaces impossible upward drainage and nonsensical glare/curing claims with plausible tape-repair misconceptions; answer stays index 1.

### S74: content/academy/lessons/agriculture/agri-tunnel-film-shade-care.ar.json, quiz q3 options
Problem: P34
Old text:
      "options": [
        "لتصرف المياه صعودًا باتجاه حافة فتحة السقف",
        "حتى لا تلتقط الرياح أو الأقمشة الزوايا الحادة",
        "ليجف الغراء اللاصق أسرع في الصباحات الغائمة",
        "لتعكس الحواف المدوّرة وهج الظهيرة القاسي"
      ]
New text:
      "options": [
        "لتصرف مياه المطر عن الرقعة نحو حافة السقف",
        "حتى لا تلتقط الرياح أو الأقمشة الزوايا الحادة",
        "ليلتصق الغراء أسرع في الصباحات الباردة الغائمة",
        "ليندمج الشريط في شكل الغشاء اللامع دون بروز"
      ]
Why: Same rewrite in Arabic; answer stays index 1.

### S75: content/academy/lessons/agriculture/agri-young-tree-training-shape.en.json, quiz q4
Problem: P35
Old text:
      "question": "When removing a soft unwanted sucker low on a sapling trunk, what mistake risks injuring the young tree severely?",
      "options": [
        "Clipping cleanly just outside the branch collar",
        "Ripping downward so a strip of live bark tears",
        "Locating the graft union bump before clipping",
        "Clearing cut shoots neatly out of the basin"
      ],
      "answer": 1,
      "explanation": "Tearing downward strips protective bark and exposes wood to decay and pests; neat clean snips heal cleanly."
New text:
      "question": "Why should a soft unwanted sucker low on a sapling trunk never be ripped downward by hand?",
      "options": [
        "It strips live bark and exposes wood to decay and pests",
        "It pulls too much sap upward into the growing shoot",
        "It leaves a long stub that dries and splits the graft",
        "It spreads rootstock disease through the torn fibres"
      ],
      "answer": 0,
      "explanation": "Tearing downward peels a long strip of living bark; cutting cleanly with sanitised snips heals without stripping trunk tissue."
Why: The original q4 listed three correct actions against one obvious mistake, so learners could answer from the options alone. This version makes all options plausible pruning concerns and keeps the safe reason as the answer.

### S76: content/academy/lessons/agriculture/agri-young-tree-training-shape.ar.json, quiz q4
Problem: P35
Old text:
      "question": "عند إزالة سرطان طري غير مرغوب أسفل جذع شتلة، ما الخطأ الذي يهدد بإصابة الشجرة الفتية بشدة؟",
      "options": [
        "القص بنظافة خارج طوق الفرع المنتفخ مباشرة",
        "التمزيق للأسفل فينسلخ شريط من اللحاء الحي",
        "تحديد ندبة منطقة التطعيم قبل استخدام المقص",
        "إبعاد النموات المقصوصة بنظافة عن الحوض"
      ],
      "answer": 1,
      "explanation": "التمزيق للأسفل ينزع اللحاء الواقي ويعرض الخشب للتعفن والآفات؛ أما القص النظيف فيلتئم بسلاسة."
New text:
      "question": "لماذا لا يجوز تمزيق سرطان طري غير مرغوب أسفل جذع شتلة باليد نحو الأسفل؟",
      "options": [
        "لأنه ينزع اللحاء الحي ويعرض الخشب للتعفن والآفات",
        "لأنه يسحب عصارة زائدة نحو النمو الصاعد",
        "لأنه يترك عقبًا طويلًا يجف ويشق منطقة التطعيم",
        "لأنه ينشر أمراض الأصل عبر الألياف الممزقة"
      ],
      "answer": 0,
      "explanation": "التمزيق للأسفل ينزع شريطًا طويلًا من اللحاء الحي؛ أما القص النظيف بمقص معقم فيلتئم دون سلخ لحاء الجذع."
Why: Same rewrite in Arabic; keeps the answer at A as in the new English version.

### S77: content/academy/lessons/agriculture/agri-laying-hens-nest-care.en.json, egg storage sentence (addition)
Problem: addition
Old text: "Store clean intact eggs promptly in a cool, clean, shaded place completely separate from strong-smelling items such as onions, garlic, fuels, cleaners, or garden chemicals, because porous shells absorb odours readily."
New text: "Store clean intact eggs promptly in the coolest clean place available—refrigerated where reliable refrigeration exists—completely separate from strong-smelling items such as onions, garlic, fuels, cleaners, or garden chemicals, because porous shells absorb odours readily."
Why: Improves food-safety guidance without adding a numeric temperature value; WHO's food-safety page links the WHO Five Keys to safer food (keep food at safe temperatures).

### S78: content/academy/lessons/agriculture/agri-laying-hens-nest-care.ar.json, egg storage sentence (addition)
Problem: addition
Old text: "واحفظ البيض النظيف السليم فورًا في مكان بارد نظيف مظلل منفصل تمامًا عن الروائح القوية كالبصل والثوم والوقود والمنظفات وكيماويات الحديقة، لأن القشور المسامية تمتص الروائح بسهولة."
New text: "واحفظ البيض النظيف السليم فورًا في أبرد مكان نظيف متاح—مع تبريده حيث يتوفر تبريد موثوق—منفصلًا تمامًا عن الروائح القوية كالبصل والثوم والوقود والمنظفات وكيماويات الحديقة، لأن القشور المسامية تمتص الروائح بسهولة."
Why: Same safe-storage addition in Arabic without a critical temperature value.

### S79: content/academy/lessons/agriculture/agri-filter-flushing-care.en.json, order step 2 (addition)
Problem: addition
Old text: "Open the filter flush valve or a downstream lateral end briefly to let trapped line pressure fall completely to calm, then place a bucket under the bowl."
New text: "Place a bucket under the bowl first, then open the filter flush valve or a downstream lateral end briefly to let trapped line pressure fall completely to calm."
Why: Catches the released water instead of spilling it before the bucket is positioned.

### S80: content/academy/lessons/agriculture/agri-filter-flushing-care.ar.json, order step 2 (addition)
Problem: addition
Old text: "افتح محبس غسل الفلتر أو نهاية خط فرعي قريب للحظات حتى ينخفض الضغط المحبوس تمامًا، ثم ضع دلوًا أسفل وعاء الفلتر."
New text: "ضع دلوًا أسفل وعاء الفلتر أولاً، ثم افتح محبس غسل الفلتر أو نهاية خط فرعي قريب للحظات حتى ينخفض الضغط المحبوس تمامًا."
Why: Same bucket-before-flush order in Arabic.

### S81: content/academy/lessons/agriculture/agri-composting-fundamentals.en.json, image picture brief (addition)
Problem: addition
Old text: "Close overhead photo of two bare weathered adult hands holding a generous scoop of rich dark-brown crumbly mature compost over a rustic wooden sieve screen, no recognisable straw stems remaining, soft daylight."
New text: "Close overhead photo of two weathered adult hands wearing sturdy work gloves holding a generous scoop of rich dark-brown crumbly mature compost over a rustic wooden sieve screen, no recognisable straw stems remaining, soft daylight."
Why: Models the glove protection required in the lesson warning; bare hands handling compost are inconsistent with the PPE advice.

### S82: content/academy/lessons/agriculture/agri-composting-fundamentals.ar.json, image picture brief (addition)
Problem: addition
Old text: "لقطة علوية قريبة ليدَي بالغ تحمِلان حفنة وفيرة من كمبوست ناضج داكن البنية ومفتت فوق منخل خشبي ريفي، دون بقاء سيقان قش ظاهرة، في ضوء نهاري ناعم."
New text: "لقطة علوية قريبة ليدين ترتديان قفازات عمل متينة تحملان حفنة وفيرة من كمبوست ناضج داكن البنية ومفتت فوق منخل خشبي ريفي، دون بقاء سيقان قش ظاهرة، في ضوء نهاري ناعم."
Why: Same PPE-consistent picture description in Arabic.
