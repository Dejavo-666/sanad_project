# Lesson tester findings, 40-lessons-agriculture-3-4, agent pull request #25

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=25 task=40-lessons-agriculture-3-4 head=06da9a1e1097984dc62cebffdcb374b0fb58d929 model=opencode-go/deepseek-v4.1-flash started=2026-12-23T21:59Z finished=2026-12-23T22:11Z queued=2026-12-23T21:59:11Z job_started=2026-12-23T21:59:18Z job_finished=2026-12-23T22:11:46Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=38 input=390334 output=26634 reasoning=58236 cache_read=8346880 cache_write=0 total=8822084 cost_usd=0 (plan reports no price)

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-23-40-lessons-agriculture-3-4-1.md (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-advanced-water-treatment.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-advanced-water-treatment.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-records-vet-handoff.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-records-vet-handoff.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-welfare-regulatory-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-animal-welfare-regulatory-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-biological-control-greenhouses.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-biological-control-greenhouses.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-breeding-shelter-seasons.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-breeding-shelter-seasons.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-cistern-pond-water-harvesting.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-cistern-pond-water-harvesting.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-climate-risk-diversification.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-climate-risk-diversification.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-cooling-pads-fan-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-cooling-pads-fan-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-crop-rotation-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-crop-rotation-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-enterprise-budgets-break-even.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-enterprise-budgets-break-even.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-biosecurity-protocols.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-biosecurity-protocols.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-records-margins.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-farm-records-margins.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fertigation-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fertigation-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fertigation-injector-types.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fertigation-injector-types.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-filtration-selection-sand-disc.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-filtration-selection-sand-disc.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-food-safety-gap-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-food-safety-gap-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fungal-bacterial-viral-signs.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-fungal-bacterial-viral-signs.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-automation-integration.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-automation-integration.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-climate.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-climate.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-sensors-controllers.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-greenhouse-sensors-controllers.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponic-ec-ph-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-hydroponic-ec-ph-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-implements-calibration-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-implements-calibration-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-integrated-pest-resistance-plan.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-integrated-pest-resistance-plan.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-uniformity-audit.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-irrigation-uniformity-audit.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-machinery-chemical-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-machinery-chemical-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-machinery-maintenance-records.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-machinery-maintenance-records.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-market-quality-cold-chain.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-market-quality-cold-chain.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-multi-year-farm-business-plan.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-multi-year-farm-business-plan.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-nft-dwc-hydroponic-systems.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-nft-dwc-hydroponic-systems.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-establishment-plan.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-establishment-plan.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-pollination-thinning.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-pollination-thinning.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-pruning-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-pruning-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-rehabilitation-grafting.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-orchard-rehabilitation-grafting.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pasture-forage-grazing-plan.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pasture-forage-grazing-plan.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pesticide-label-safety-framework.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pesticide-label-safety-framework.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pipe-friction-zone-design.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pipe-friction-zone-design.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-post-harvest-handling.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-post-harvest-handling.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-batch-cycle-economics.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-batch-cycle-economics.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-house-ventilation.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-poultry-house-ventilation.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pump-station-maintenance-plan.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pump-station-maintenance-plan.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pump-types-sizing-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-pump-types-sizing-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-ration-planning-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-ration-planning-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-salinity-drainage.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-salinity-drainage.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-site-mapping-layout.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-site-mapping-layout.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soil-water-lab-sampling.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soil-water-lab-sampling.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-runoff-recirculation.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-soilless-runoff-recirculation.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-surface-subsurface-drainage.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-surface-subsurface-drainage.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-tractor-pre-use-inspection.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-tractor-pre-use-inspection.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-budget-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-budget-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-storage-pumps.ar.json (added)
- projects/sanad/product/content/academy/lessons/agriculture/agri-water-storage-pumps.en.json (added)

## Findings

# Lesson tester findings, sanad/40-lessons-agriculture-3-4, pull request #25, round 1

## Summary
The 50 new English lessons are factually strong, concrete, safety-conscious and level-appropriate, and the 17 Arabic files read in full match them closely. One high problem was found: an English quiz option in `agri-surface-subsurface-drainage.en.json` omits “from” so the keyed answer says the opposite of the intended purpose, while the Arabic is correct. A second, widespread medium problem runs through nearly every lesson: many quiz wrong options are jokes, unrelated parts, impossible effects or obviously backward practices, so the keyed answer can be picked from the options alone without reading the lesson.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | high | content/academy/lessons/agriculture/agri-surface-subsurface-drainage.en.json | quiz 3, option 0 | Option 0, the marked answer, reads “To keep animals nesting inside and sealing the drain shut”—without “from”, it says the guard causes the problem it prevents. Arabic correctly says “لمنع تعشيش الحيوانات بالداخل وسد الأنبوب بالكامل”. | Add “from” (or “prevent”): the explanation says the guard stops burrowing animals nesting and blocking the drain; as written the English keyed option contradicts the stem and explanation. Draft S1. |
| 2 | medium | content/academy/lessons/agriculture/agri-advanced-water-treatment.en.json and .ar.json | quiz 1, 2, 3 | Wrong options are pollen in sealed buried pipes, algae in dark stainless casings, melting emitters, and manganese/peat effects unrelated to the deposits asked about; they are absurd or unrelated, so the keyed option is obvious from its wording. | Rewrite each wrong option as a plausible beginner mistake about the same deposit/filter/well symptom. Drafts S24–S25 show one replacement; apply the same rule to the other flagged questions. |
| 3 | medium | content/academy/lessons/agriculture/agri-water-storage-pumps.en.json and .ar.json | quiz 1, 2, 3, 5 | Wrong options include sun heating a strainer so it softens the pipe wall, warm water pushing a check valve closed, roof angle/overflow mesh tests for overnight prime loss, and floating intakes blocking algae on shaded edges. Most are impossible or unrelated to the asked symptom. | Replace with realistic beginner beliefs about suction screens, foot valves, priming and float intakes. Drafts S4–S5 show one replacement; apply to the remaining flagged questions. |
| 4 | medium | content/academy/lessons/agriculture/agri-salinity-drainage.en.json and .ar.json | quiz 1, 2, 3, 5 | Wrong options include shade/chill/compost gas causing salt rims, water turning potassium into sodium, crusts repelling water, and mulch converting chloride into sugar or clay into gravel—unrelated or impossible effects. | Use plausible same-symptom misconceptions about salt crusts, leaching, gypsum and mulch. Drafts S6–S7 show one replacement; apply to the remaining flagged questions. |
| 5 | medium | content/academy/lessons/agriculture/agri-greenhouse-climate.en.json and .ar.json | quiz 1, 3, 4, 5 | Wrong options include morning warmth turning spores to dust, a clip conducting frost into a thermometer, watering walkways to cool frames, and shade deployed after sunset or when humidity fogs plastic; only the keyed option fits the question stem. | Replace with plausible climate-management mistakes (wrong timing, wrong vent side, unshaded sensor, etc.). Drafts S8–S9 show one replacement; apply to the remaining flagged questions. |
| 6 | medium | content/academy/lessons/agriculture/agri-pump-types-sizing-concepts.en.json and .ar.json | quiz 2, 3, 4, 5 | Wrong options include daily sun hours, tank width and cord length in total head; automatic suction priming in dry hoses; bigger motors always cooling better; and filter replacement/mixing fertiliser in a shared drinking line as booster functions. Clearly absurd or unrelated. | Give plausible confusions about head components, pump curves, oversized motors and booster placement. |
| 7 | medium | content/academy/lessons/agriculture/agri-filtration-selection-sand-disc.en.json and .ar.json | quiz 1–5 | Every question has at least one absurd unrelated option (foot-valve cage wrapped in cloth, plastic end clamp, trays adding calcium or cooling water, gauge glass fogging, floating skimmer, bigger regulator). The keyed answer is often the only option from the right component family. | Rewrite distractors as realistic misjudgements about screens, discs, sand tanks, gauges and hydrocyclones. Drafts S2–S3 replace Q1; apply the same treatment to Q2–Q5. |
| 8 | medium | content/academy/lessons/agriculture/agri-orchard-pruning-basics.en.json and .ar.json | quiz 1, 3, 5 | Wrong options include cooling a saw blade in winter air, rainwater draining off a stub, sap pushed outward to flower buds, and a collar growing outward to bury a long stub—absurd effects rather than plausible pruning beliefs. | Replace with plausible mistakes (e.g. sap bleeding, disease entry, wrong cut angle) about the same pruning step. |
| 9 | medium | content/academy/lessons/agriculture/agri-fertigation-concepts.en.json and .ar.json | quiz 2, 3, 4 | Wrong options include a flush-cap placement for backflow, fertiliser salts sealing O-rings, a tank operating safely without a backflow valve, and calcium/phosphate turning blue, neutralising or evaporating nitrogen. Impossible or unrelated. | Use plausible placement/compatibility misconceptions. Drafts S22–S23 replace Q2; apply the same approach to Q3–Q4. |
| 10 | medium | content/academy/lessons/agriculture/agri-crop-rotation-planning.en.json and .ar.json | quiz 1–4 | Wrong options include eggplants needing deeper shade, fixing too much nitrogen or tomatoes making soil sandy; cover crops sterilising all fungi or hardening sandy soil; volunteers draining rain to clay or blocking potassium fixation; and terminating at mid-winter in mud. Mostly absurd/unrelated. | Rewrite as plausible mistakes about plant families, nitrogen fixation, volunteers and cover-crop termination. Drafts S10–S11 replace Q1; apply to Q2–Q4. |
| 11 | medium | content/academy/lessons/agriculture/agri-orchard-pollination-thinning.en.json and .ar.json | quiz 1–4 | Wrong options include bees removing nectar before opening, pollen sticking to stems, heavy pruning removing all spurs, early thinning stopping blossom fade, and overload storing sugar in roots or making blossoms earlier—unrelated or impossible. | Use plausible pollination/biennial-bearing misconceptions. Drafts S12–S13 replace Q1; apply to Q2–Q4. |
| 12 | medium | content/academy/lessons/agriculture/agri-soil-water-lab-sampling.en.json and .ar.json | quiz 1, 2, 3, 5 | Wrong options include clay clumps hiding moisture, labs rejecting two soil colours, sand absorbing clay sodium, metal pails cooling soil, plastic keeping earthworms alive, rain neutralising bag ink and lab staff drying bags differently. Absurd. Q2 also has three good sampling spots and one obviously wrong spot. | Replace with realistic sampling-contamination and composite-sampling mistakes. |
| 13 | medium | content/academy/lessons/agriculture/agri-surface-subsurface-drainage.en.json and .ar.json | quiz 1, 2, 4 | Apart from the Q3 wording error (P1), wrong options include perforated pipe storing storm rain or spraying runoff, earthworms/dew/outlet flap wind causing a damp stripe, and surveyors choosing plastic colours or eyeballing slope after rain. Unrelated or absurd. | Rewrite as plausible drainage misconceptions (storage vs drainage, sag/blockage clues, slope surveys). |
| 14 | medium | content/academy/lessons/agriculture/agri-nft-dwc-hydroponic-systems.en.json and .ar.json | quiz 1, 3, 4 | Wrong options include unpowered trays of plain rain, tomato roots dissolving plastic walls or pushing salts onto raft tops, light leaks bleaching rafts, and cool water turning solid. Absurd. | Replace with plausible system-selection and root-environment misconceptions. |
| 15 | medium | content/academy/lessons/agriculture/agri-hydroponic-ec-ph-concepts.en.json and .ar.json | quiz 1–4 | Wrong options include dark tanks absorbing iron, air stones blowing mineral dust off leaves, calibration drift always pushing readings higher, air stones evaporating nitrate into foam, and calibration pouches sterilising tanks or resetting pump timers. Absurd/unrelated. | Use plausible pH/EC/meter-calibration mistakes. Drafts S14–S15 replace Q1; apply to Q2–Q4. |
| 16 | medium | content/academy/lessons/agriculture/agri-greenhouse-sensors-controllers.en.json and .ar.json | quiz 1–4 | Wrong options include door light stopping humidity controllers, door dust forcing solenoid valves open, shaded door frames cooling timers, sensors sealing out ambient humidity, a solenoid reversing direction, and a dry sensor doubling valve duration. Absurd/unrelated. | Rewrite as plausible sensor-placement, clock-reset and stuck-valve mistakes. Drafts S16–S17 replace Q1; apply to Q2–Q4. |
| 17 | medium | content/academy/lessons/agriculture/agri-cooling-pads-fan-basics.en.json and .ar.json | quiz 1–4 | Wrong options include extra wind speeding fan blades to save power, water draining backward through the gutter, scale dissolving off flutes, cold shade drying one pad corner, cellulose bleaching white, and touching blades tilting the wall frame. Absurd. | Use plausible evaporative-cooling airflow, dry-streak, scale and fan-safety misconceptions. Drafts S18–S19 replace Q1; apply to Q2–Q4. |
| 18 | medium | content/academy/lessons/agriculture/agri-ration-planning-concepts.en.json and .ar.json | quiz 2, 3 | Q2 wrong options say sheep gain muscle, starch dries manure, or they skip water; Q3 wrong options say sheep refuse hard licks, molasses attracts flies, or hay seeds spread weeds. Absurd or unrelated. | Replace with plausible grain-overload and copper-toxicity mistakes. Drafts S20–S21 replace Q2; apply to Q3. |
| 19 | medium | content/academy/lessons/agriculture/agri-breeding-shelter-seasons.en.json and .ar.json | quiz 1, 2, 4, 5 | Wrong options include high vents trapping warm rain or cooling summer air, glued gloves drying newborn coats, bare skin staining colostrum, warm fingers frightening mothers, shallow buckets keeping hay drier, and heavy buckets teaching mothers not to paw straw. Absurd/unrelated. | Rewrite as plausible newborn-shelter, zoonosis and drowning misconceptions. |
| 20 | medium | content/academy/lessons/agriculture/agri-poultry-house-ventilation.en.json and .ar.json | quiz 1–4 | Wrong options include lime dust, raising feed trays, cooling chicks to trigger feathers, stopping drinker drips with high vents, heaters pushing oxygen down, feeders masking odour, and standing height smelling rain. Absurd/unrelated. | Use plausible ventilation, litter and ammonia-control mistakes. |
| 21 | medium | content/academy/lessons/agriculture/agri-farm-biosecurity-protocols.en.json and .ar.json | quiz 1, 2, 4 | Wrong options include rubber soles absorbing disinfectant, mud stopping boots sliding, dirt turning disinfectant into soap, and only one of four choices being a bad footbath practice. Q2 distractors are partly order mistakes but include a parked truck strawman. | Replace with plausible biosecurity route and footbath-maintenance mistakes. |
| 22 | medium | content/academy/lessons/agriculture/agri-animal-records-vet-handoff.en.json and .ar.json | quiz 1, 2, 4 | Wrong options include tags helping sick animals locate shade, colour bands slowing bacteria, pen markers replacing logs, scoop colour, neighbour breed recommendation, paint shade, feed-store mould, fleece length and bottle seal sunlight. Absurd/unrelated. | Rewrite as plausible identification, history and withdrawal-period mistakes. |
| 23 | medium | content/academy/lessons/agriculture/agri-tractor-pre-use-inspection.en.json and .ar.json | quiz 1, 2, 4 | Q1 offers three obviously unsafe parked states; Q2 offers warm oil staining gloves, wet hoses tripping an alternator, skin oil dissolving seals; Q4 offers hanging spare pins, lightning grounding and lifting mowers. Absurd/unrelated. | Use plausible parked-condition, hydraulic-leak and PTO-shield-chain misconceptions. Drafts S26–S27 replace Q2; apply to Q1 and Q4. |
| 24 | medium | content/academy/lessons/agriculture/agri-implements-calibration-concepts.en.json and .ar.json | quiz 1–4 | Wrong options include all rows dropping deeper, press wheels stopping, tubes widening automatically, hydraulic fluid darkening boots, oil bending pins, shade trees, darker paint, and seeds sinking faster in dry air. Absurd. | Replace with plausible drill-levelling, hydraulic-safety and seed-flow miscalibrations. |
| 25 | medium | content/academy/lessons/agriculture/agri-fungal-bacterial-viral-signs.en.json and .ar.json | quiz 3 | Wrong options say whiteflies chew fungicide off stems, mosaic stains wash off in rain, or fungicides turn viral rings into soft rot; only the keyed option is scientifically possible. | Replace with plausible beliefs about sprays curing viruses or vectors transmitting fungi. |
| 26 | medium | content/academy/lessons/agriculture/agri-biological-control-greenhouses.en.json and .ar.json | quiz 1–5 | Wrong options include sticky cards eliminating severe outbreaks, cards attracting bees away or reflecting heat, clear/black/brown trap colours, supplier colour-coding, netting rusting, predators hatching from spray smell, and glue acid vapours. Absurd/unrelated. | Rewrite as plausible trap-colour, monitoring-signal and beneficial-release mistakes. |
| 27 | medium | content/academy/lessons/agriculture/agri-pesticide-label-safety-framework.en.json and .ar.json | quiz 4 | Wrong options say empty jugs crack in sun, factory caps leak clean water, or smooth plastic slows filling; none is a plausible reason for the reuse ban. | Replace with plausible rinsing/reuse misconceptions. Drafts S28–S29 replace Q4. |
| 28 | medium | content/academy/lessons/agriculture/agri-site-mapping-layout.en.json and .ar.json | quiz 1, 3, 4, 5 | Wrong options include tracks heating water, gravel filtering silt through joints, diagonal pipes pulling groundwater uphill, concrete walls absorbing sunlight for roots, contours speeding runoff or drying soil, and pruning rootballs short. Absurd. | Rewrite as plausible siting, windbreak and contour mistakes. |
| 29 | medium | content/academy/lessons/agriculture/agri-water-budget-planning.en.json and .ar.json | quiz 1, 3, 4 | Wrong options include cool spring water holding fewer minerals, winter crops using more emitters, annuals surviving without soil water, roots growing upward to dew, and salts washing deeper faster. Absurd. | Use plausible water-budget and drought-priority misconceptions. |
| 30 | medium | content/academy/lessons/agriculture/agri-irrigation-uniformity-audit.en.json and .ar.json | quiz 1–5 | Wrong options include one insect laying eggs in a single emitter, clouds shading the far fence, cracked pipe leaking only uphill, pump power bursting every third clamp, sun evaporating two cups faster, poking holes with a pin, opening end caps, and zones pulling silt from rain tanks. Absurd. | Replace with plausible uniformity-diagnosis and quick-fix mistakes. |
| 31 | medium | content/academy/lessons/agriculture/agri-cistern-pond-water-harvesting.en.json and .ar.json | quiz 1–5 | Wrong options include roofs pulling fog, storms turning to hail, pond spillways letting livestock walk or cooling water or trapping algae, sunlit rock boiling water, wind lifting rain, rocky bottoms attracting water-eating algae, and silt releasing harmless bubbles. Absurd. | Rewrite as plausible catchment, spillway, seepage and confined-space misconceptions. |
| 32 | medium | content/academy/lessons/agriculture/agri-pipe-friction-zone-design.en.json and .ar.json | quiz 1–4 | Wrong options include fast water gliding with falling friction, friction unchanged in smooth plastic, friction turning into cool water, extra elbows or closed filter valves cutting drag, and clean rainwater or sweeping bends triggering water hammer. Absurd/backward. | Replace with plausible friction, sequencing and water-hammer misconceptions. |
| 33 | medium | content/academy/lessons/agriculture/agri-farm-records-margins.en.json and .ar.json | quiz 1–4 | Wrong options include tax offices rejecting uncoloured folders, named blocks cutting electricity rates, folders stopping seed germination, culls speeding box drying or boosting prices, tallest stems, seed-packet pictures and roadside proximity as profit lenses. Absurd/unrelated. | Rewrite as plausible record-keeping and margin-analysis mistakes. |
| 34 | medium | content/academy/lessons/agriculture/agri-post-harvest-handling.en.json and .ar.json | quiz 1–5 | Wrong options include shade hardening skins into woody shells, shade reversing punctures, evening air cooling dirty crates faster, sealed film chilling like a cold room, dark covers brightening colour, buyers paying bonuses for mixed crates, juice soaking sweetness, and stem colour pulling. Absurd. | Replace with plausible field-heat, packaging, cull-sorting and crate-hygiene mistakes. |
| 35 | medium | content/academy/lessons/agriculture/agri-machinery-chemical-boundaries.en.json and .ar.json | quiz 1, 4, 5 | Wrong options include seatbelt stopping lamps flickering or lowering hitch pressure, trays reflecting heat or replacing locks, and waiting until season end to review emergency numbers. Absurd/unrelated. | Use plausible ROPS/seatbelt, spill-containment and induction misconceptions. |
| 36 | medium | content/academy/lessons/agriculture/agri-enterprise-budgets-break-even.en.json and .ar.json | quiz 2, 3, 4 | Wrong options include stress tests guaranteeing top prices or eliminating invoices, break-even as highest price or lowest feed cost, and olives needing less sun or greens needing grain silos. Absurd. | Replace with plausible budgeting and timing-lag mistakes. |
| 37 | medium | content/academy/lessons/agriculture/agri-market-quality-cold-chain.en.json and .ar.json | quiz 1–5 | Wrong options include bruised fruit brightening top fruit, mixed grades drying faster, lower fills chilling slower, dust drifting between layers, excessive firmness or instant frost sealing pores, warm crates locking doors, pre-cooling washing dirt, and frozen pallets opening air channels. Absurd. | Rewrite as plausible grading, stacking, chilling-injury and pre-cooling mistakes. |
| 38 | medium | content/academy/lessons/agriculture/agri-fertigation-injector-types.en.json and .ar.json | quiz 1, 2, 4, 5 | Wrong options include granular steel tank or open hose as proportional control, Venturi adding iron or moving gears, pump-roof gasket/shade cloth/tail clamp causing backflow, and ordinary tap valve, unfiltered tank or unvented vessel as backflow protection. Absurd/unrelated. | Replace with plausible injector-selection, check-valve and backflow misconceptions. |
| 39 | medium | content/academy/lessons/agriculture/agri-greenhouse-automation-integration.en.json and .ar.json | quiz 1–4 | Wrong options include shade screens sliding faster, dry dust settling on walkways, batteries stopping dew on switches, batteries doubling fan speed, interlocks raising water pressure or dimming lamps, and back-feed bending conduit or reversing sprinklers. Absurd. | Rewrite as plausible staging, alarm-power, interlock and back-feed mistakes. |
| 40 | medium | content/academy/lessons/agriculture/agri-soilless-runoff-recirculation.en.json and .ar.json | quiz 1–4 | Wrong options include rain turning gravel into loam, nutrients sterilising bacteria, runoff evaporating harmlessly, raw drain turning hoses brittle or dissolving coir, UV breaking in clear water, particles raising oxygen, nitrogen turning to rain, gutters absorbing calcium, and UV making potassium gas. Absurd. | Use plausible environmental, pathogen, UV-filtration and salt-buildup misconceptions. |
| 41 | medium | content/academy/lessons/agriculture/agri-pump-station-maintenance-plan.en.json and .ar.json | quiz 1, 4, 5 | Wrong options include binders cooling motors, writing stopping scale, condensation/healthy self-lubrication/blocked vents explaining a mineral ring, and manuals/gaskets disappearing as a service schedule. Absurd/unrelated. | Replace with plausible log-reading and preventive-service mistakes. |
| 42 | medium | content/academy/lessons/agriculture/agri-orchard-establishment-plan.en.json and .ar.json | quiz 1–5 | Wrong options include saplings cracking pipes, wider pipes freezing less or removing salt, first-year trees fruiting sooner, rootstocks eliminating water/pruning or changing crate colour, and extra fertiliser/mulch/crates as pre-dig checks. Absurd. | Rewrite as plausible orchard-establishment, rootstock and phasing mistakes. |
| 43 | medium | content/academy/lessons/agriculture/agri-orchard-rehabilitation-grafting.en.json and .ar.json | quiz 1–5 | Q1 gives three obviously dying blocks and one healthy block; remaining wrong options include winter sunlight burning roots, earthworms blocking drip, buyers requiring taller ladders, sprays only on popular varieties, new bark turning purple, and clearings erasing fungi overnight. Absurd. | Use plausible top-working, replant-disease and cultivar-demand misconceptions. |
| 44 | medium | content/academy/lessons/agriculture/agri-pasture-forage-grazing-plan.en.json and .ar.json | quiz 1, 2, 4, 5 | Wrong options include roots growing thicker under hooves, rain soaking compacted dirt, parasites vanishing, bare soil cooling bales, pallets drying hay overnight, airy walls adding protein, mould turning straw slick, animals eating mould dust faster, and mouldy stalks clogging troughs. Absurd. | Replace with plausible grazing, hay-storage and mycotoxin misconceptions. |
| 45 | medium | content/academy/lessons/agriculture/agri-poultry-batch-cycle-economics.en.json and .ar.json | quiz 1, 2, 4, 5 | Wrong options include chicks growing feathers faster around hens, mixed ages eliminating litter, detergent waterproofing concrete, dry manure absorbing frost, brooms cooling cages, replacing hay pallets, painting drinkers blue, cutting water checks, wet concrete feeding chicks, and damp floors helping masks. Absurd. | Rewrite as plausible all-in/all-out, organic-dirt, utility-trend and drying-time mistakes. |
| 46 | medium | content/academy/lessons/agriculture/agri-animal-welfare-regulatory-checks.en.json and .ar.json | quiz 1, 2, 4, 5 | Wrong options include milk curing faster, leftover bottles strengthening hoof horn, withdrawal dropping to zero, quiet pens removing moss, frightened stock sleeping longer, soft voices cooling tin roofs, painting corners white, feed bags beside motors, hay in calf stalls, washing eggs in rainwater, and sharing records with neighbours. Absurd. | Use plausible welfare, medication-withdrawal and midday-heat mistakes. |
| 47 | medium | content/academy/lessons/agriculture/agri-integrated-pest-resistance-plan.en.json and .ar.json | quiz 1–5 | Wrong options include new bottles softening traps, clean plastic repelling bugs, two brand names stopping breeding, crate colour/rain ditches/tractor seats in audit, cultural steps washing salts or locking doors, and untrained visitor/social-media recipe/old invoices as reviewers. Absurd. | Replace with plausible resistance-management and audit mistakes. |
| 48 | medium | content/academy/lessons/agriculture/agri-machinery-maintenance-records.en.json and .ar.json | quiz 1, 3, 4, 5 | Wrong options include folders stopping shields rusting, binders making hoses last forever, one scrap removing workshop visits, fingers transferring rust, cold oil staining handles, hose paint peeling, sweeping concrete/writing date/storing keys as workshop-only tasks, and oily rags/rusty pins/blank sheet as repair records. Absurd. | Rewrite as plausible maintenance-log, hydraulic-safety and workshop-boundary mistakes. |
| 49 | medium | content/academy/lessons/agriculture/agri-food-safety-gap-basics.en.json and .ar.json | quiz 1, 2, 4, 5 | Wrong options include written slips replacing cooling, paper logs preserving fruit, crate codes eliminating water tests, drums scratching crates, hoses rusting in tap water, sinks drying slower, darker crates for illness, bare dirt heating fruit, pallets softening tomatoes, and raised crates stopping wind from blowing logs. Absurd. | Use plausible traceability, chemical-separation, illness-exclusion and pallet mistakes. |
| 50 | medium | content/academy/lessons/agriculture/agri-climate-risk-diversification.en.json and .ar.json | quiz 1, 2, 3 | Wrong options include later beds immune to dry wind, staggered seeds cooling soil permanently, split dates eliminating hail forecasts, standing under metal poles or opening electrical boxes during storms, raised gravel walkways as frost pockets, and pallets in hay shelters as frost pockets. Absurd/unrelated. | Replace with plausible diversification, storm-shelter and frost-pocket misconceptions. |
| 51 | medium | content/academy/lessons/agriculture/agri-multi-year-farm-business-plan.en.json and .ar.json | quiz 1, 2, 4, 5 | Wrong options include repair bills falling by half, mild weather guaranteed three years, fixed costs vanishing, paint/flags/brochures as core safety budgets, cold rooms replacing soil tests, buyers controlling rainfall, crates costing zero, one sheet removing records, calendars guaranteeing prices, and plans stopping frost. Absurd. | Rewrite as plausible expansion, reserve-budget and buyer-access mistakes. |

## Quiz answered blind
- agri-advanced-water-treatment: Q1–Q5 answered from text, 5/5 matched key; Q1/Q2/Q3 guessable from options (P2).
- agri-water-storage-pumps: Q1–Q5, 5/5 matched; Q1/Q2/Q3/Q5 guessable (P3).
- agri-salinity-drainage: Q1–Q5, 5/5 matched; Q1/Q2/Q3/Q5 guessable (P4).
- agri-greenhouse-climate: Q1–Q5, 5/5 matched; Q1/Q3/Q4/Q5 guessable (P5).
- agri-pump-types-sizing-concepts: Q1–Q5, 5/5 matched; Q2/Q3/Q4/Q5 guessable (P6).
- agri-filtration-selection-sand-disc: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P7).
- agri-orchard-pruning-basics: Q1–Q5, 5/5 matched; Q1/Q3/Q5 guessable (P8).
- agri-fertigation-concepts: Q1–Q5, 5/5 matched; Q2/Q3/Q4 guessable (P9).
- agri-crop-rotation-planning: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P10).
- agri-orchard-pollination-thinning: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P11).
- agri-soil-water-lab-sampling: Q1–Q5, 5/5 matched; Q1/Q2/Q3/Q5 guessable (P12).
- agri-surface-subsurface-drainage: Q1–Q5, answer matched key; Q3 English keyed option is semantically reversed (P1); Q1/Q2/Q4 also guessable (P13).
- agri-nft-dwc-hydroponic-systems: Q1–Q5, 5/5 matched; Q1/Q3/Q4 guessable (P14).
- agri-hydroponic-ec-ph-concepts: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P15).
- agri-greenhouse-sensors-controllers: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P16).
- agri-cooling-pads-fan-basics: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P17).
- agri-ration-planning-concepts: Q1–Q5, 5/5 matched; Q2/Q3 guessable (P18).
- agri-breeding-shelter-seasons: Q1–Q5, 5/5 matched; Q1/Q2/Q4/Q5 guessable (P19).
- agri-poultry-house-ventilation: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P20).
- agri-farm-biosecurity-protocols: Q1–Q5, 5/5 matched; Q1/Q2/Q4 guessable (P21).
- agri-animal-records-vet-handoff: Q1–Q5, 5/5 matched; Q1/Q2/Q4 guessable (P22).
- agri-tractor-pre-use-inspection: Q1–Q5, 5/5 matched; Q1/Q2/Q4 guessable (P23).
- agri-implements-calibration-concepts: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P24).
- agri-fungal-bacterial-viral-signs: Q1–Q5, 5/5 matched; Q3 guessable (P25).
- agri-biological-control-greenhouses: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P26).
- agri-pesticide-label-safety-framework: Q1–Q5, 5/5 matched; Q4 guessable (P27).
- agri-site-mapping-layout: Q1–Q5, 5/5 matched; Q1/Q3/Q4/Q5 guessable (P28).
- agri-water-budget-planning: Q1–Q5, 5/5 matched; Q1/Q3/Q4 guessable (P29).
- agri-irrigation-uniformity-audit: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P30).
- agri-cistern-pond-water-harvesting: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P31).
- agri-pipe-friction-zone-design: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P32).
- agri-farm-records-margins: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P33).
- agri-post-harvest-handling: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P34).
- agri-machinery-chemical-boundaries: Q1–Q5, 5/5 matched; Q1/Q4/Q5 guessable (P35).
- agri-enterprise-budgets-break-even: Q1–Q5, 5/5 matched; Q2/Q3/Q4 guessable (P36).
- agri-market-quality-cold-chain: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P37).
- agri-fertigation-injector-types: Q1–Q5, 5/5 matched; Q1/Q2/Q4/Q5 guessable (P38).
- agri-greenhouse-automation-integration: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P39).
- agri-soilless-runoff-recirculation: Q1–Q5, 5/5 matched; Q1–Q4 guessable (P40).
- agri-pump-station-maintenance-plan: Q1–Q5, 5/5 matched; Q1/Q4/Q5 guessable (P41).
- agri-orchard-establishment-plan: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P42).
- agri-orchard-rehabilitation-grafting: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P43).
- agri-pasture-forage-grazing-plan: Q1–Q5, 5/5 matched; Q1/Q2/Q4/Q5 guessable (P44).
- agri-poultry-batch-cycle-economics: Q1–Q5, 5/5 matched; Q1/Q2/Q4/Q5 guessable (P45).
- agri-animal-welfare-regulatory-checks: Q1–Q5, 5/5 matched; Q1/Q2/Q4/Q5 guessable (P46).
- agri-integrated-pest-resistance-plan: Q1–Q5, 5/5 matched; Q1–Q5 guessable (P47).
- agri-machinery-maintenance-records: Q1–Q5, 5/5 matched; Q1/Q3/Q4/Q5 guessable (P48).
- agri-food-safety-gap-basics: Q1–Q5, 5/5 matched; Q1/Q2/Q4/Q5 guessable (P49).
- agri-climate-risk-diversification: Q1–Q5, 5/5 matched; Q1/Q2/Q3 guessable (P50).
- agri-multi-year-farm-business-plan: Q1–Q5, 5/5 matched; Q1/Q2/Q4/Q5 guessable (P51).

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | agri-advanced-water-treatment, warning and text | Mixing chlorine bleach/hypochlorite with acid can release deadly toxic chlorine gas | confirmed | https://www.cdc.gov/chemical-emergencies/chemical-fact-sheets/chlorine.html — CDC says household chlorine bleach can release chlorine gas if mixed with certain other cleaning products and warns “Do not mix household cleaners.” |
| 2 | agri-tractor-pre-use-inspection, agri-implements-calibration-concepts, agri-machinery-maintenance-records, hydraulic leak text and quiz | Pinhole leaks in pressurised hydraulic lines can inject oil beneath skin and cause severe/fatal injury; never check with bare hand | confirmed | https://en.wikipedia.org/wiki/High_pressure_injection_injury — Wikipedia (allowed for how parts work) describes high-pressure injection injury from pinhole leaks in pressurised hydraulic lines, with severe internal damage, amputation or death if treatment is delayed. |
| 3 | agri-tractor-pre-use-inspection and agri-machinery-chemical-boundaries, ROPS/seatbelt/PTO text | Upright ROPS with fastened seatbelt protects tractor driver in rollover; PTO shields and no loose clothing prevent entanglement | confirmed | https://www.osha.gov/agricultural-operations/hazards — OSHA Agricultural Operations Hazards page states ROPS is required for covered tractors, describes tractor rollover hazards, and says PTO shielding must remain in place, damaged shields replaced, and loose clothing/hair kept away because entanglement causes limb loss or death. |
| 4 | agri-breeding-shelter-seasons, warning and text | Birthing fluids can carry zoonotic brucellosis, Q fever and toxoplasmosis; use gloves and hygiene, keep vulnerable helpers away | confirmed | https://www.cdc.gov/brucellosis/about/index.html and https://www.cdc.gov/q-fever/about/index.html — CDC says brucellosis spreads through body fluids of infected animals entering eyes/nose/mouth and that protective gloves/goggles/gowns help; Q fever bacteria are found in birth products such as placenta and amniotic fluid and can be inhaled in contaminated dust; avoid contact with animals giving birth. |
| 5 | agri-pasture-forage-grazing-plan, hay heating text and warning | Damp stacked hay can self-heat and spontaneously combust; monitor for heat/steam/caramel smell and call fire services | confirmed | https://en.wikipedia.org/wiki/Spontaneous_combustion — Wikipedia (allowed for how things work) says spontaneous combustion occurs by self-heating then runaway autoignition, and that hay among other materials must be stored at proper temperature and moisture to prevent it. |
| 6 | agri-breeding-shelter-seasons and agri-ration-planning-concepts, colostrum/newborn care | Colostrum is the mother's first antibody-rich milk after birth | confirmed | https://en.wikipedia.org/wiki/Colostrum — Wikipedia defines colostrum as milk produced in the first few days after delivery. |
| 7 | agri-nft-dwc-hydroponic-systems, intro and text | NFT recirculates a very shallow nutrient stream past bare roots inside gullies | confirmed | https://en.wikipedia.org/wiki/Nutrient_film_technique — Wikipedia says NFT recirculates a very shallow stream containing dissolved nutrients past bare roots in a watertight gully. |
| 8 | agri-fertigation-concepts and agri-fertigation-injector-types, backflow text | A backflow preventer protects clean water supplies from contamination by reverse flow | confirmed | https://en.wikipedia.org/wiki/Backflow_prevention_device — Wikipedia defines a backflow prevention device as protecting potable water supplies from contamination or pollution due to backflow. |
| 9 | agri-poultry-house-ventilation, litter/ammonia text | Wet poultry litter/animal waste releases ammonia and organic dust that irritate airways | confirmed | https://www.osha.gov/agricultural-operations/hazards — OSHA lists respiratory hazards in barns/manure areas from organic dusts, microorganisms, endotoxins and chemical toxicants from animal waste breakdown, and recommends ventilation and respiratory protection. |

## Suggested additions
None added; see Questions for one optional sampling-note refinement.

## Questions for the supervisor
- In `agri-soil-water-lab-sampling.en.json` / `.ar.json`, order step 4 tells the learner to rinse the sampling bottle with source water before filling. That is normal for many chemical tests, but sterile microbiology bottles supplied by a lab usually must not be rinsed because the lab adds preservative/thiosulfate and contamination risk changes. Should the step say “rinse unless the lab supplied a sterile microbiological bottle; follow the lab’s own instructions”? I could not verify a single country-neutral official source for all labs in this run, so I record it as a question rather than a problem.
- In `agri-water-storage-pumps.en.json` / `.ar.json`, the electrical text suggests “a cautious back-of-hand check near the housing” for motor heat. Touching a pump motor near water risks burns or shock if a fault is present; an external non-contact heat reading or an electrician’s check would be safer. I did not raise it to a problem because the surrounding text already forbids touching suspect cables and panels and requires dry visual checks.
- Drafts below are exact for the high finding and for representative quiz rewrites for every common failure pattern; the remaining flagged questions in P2–P51 follow the same pattern and need the same replacement of absurd/unrelated options with plausible same-topic beginner misconceptions.

## Checks not run
- `npx tsx scripts/academy/check.ts agriculture --levels 3-4` (run log reports PASS; not runnable in this tester run).
- `bash scripts/agent-quick-check.sh lessons agriculture --levels 3-4` (run log reports Vitest timeouts in pre-existing tests; not runnable in this tester run).

## Lessons read
- content/academy/lessons/agriculture/agri-advanced-water-treatment.en.json: read in full
- content/academy/lessons/agriculture/agri-water-storage-pumps.en.json: read in full
- content/academy/lessons/agriculture/agri-salinity-drainage.en.json: read in full
- content/academy/lessons/agriculture/agri-greenhouse-climate.en.json: read in full
- content/academy/lessons/agriculture/agri-pump-types-sizing-concepts.en.json: read in full
- content/academy/lessons/agriculture/agri-filtration-selection-sand-disc.en.json: read in full
- content/academy/lessons/agriculture/agri-orchard-pruning-basics.en.json: read in full
- content/academy/lessons/agriculture/agri-fertigation-concepts.en.json: read in full
- content/academy/lessons/agriculture/agri-crop-rotation-planning.en.json: read in full
- content/academy/lessons/agriculture/agri-orchard-pollination-thinning.en.json: read in full
- content/academy/lessons/agriculture/agri-soil-water-lab-sampling.en.json: read in full
- content/academy/lessons/agriculture/agri-surface-subsurface-drainage.en.json: read in full
- content/academy/lessons/agriculture/agri-nft-dwc-hydroponic-systems.en.json: read in full
- content/academy/lessons/agriculture/agri-hydroponic-ec-ph-concepts.en.json: read in full
- content/academy/lessons/agriculture/agri-greenhouse-sensors-controllers.en.json: read in full
- content/academy/lessons/agriculture/agri-cooling-pads-fan-basics.en.json: read in full
- content/academy/lessons/agriculture/agri-ration-planning-concepts.en.json: read in full
- content/academy/lessons/agriculture/agri-breeding-shelter-seasons.en.json: read in full
- content/academy/lessons/agriculture/agri-poultry-house-ventilation.en.json: read in full
- content/academy/lessons/agriculture/agri-farm-biosecurity-protocols.en.json: read in full
- content/academy/lessons/agriculture/agri-animal-records-vet-handoff.en.json: read in full
- content/academy/lessons/agriculture/agri-tractor-pre-use-inspection.en.json: read in full
- content/academy/lessons/agriculture/agri-implements-calibration-concepts.en.json: read in full
- content/academy/lessons/agriculture/agri-fungal-bacterial-viral-signs.en.json: read in full
- content/academy/lessons/agriculture/agri-biological-control-greenhouses.en.json: read in full
- content/academy/lessons/agriculture/agri-pesticide-label-safety-framework.en.json: read in full
- content/academy/lessons/agriculture/agri-site-mapping-layout.en.json: read in full
- content/academy/lessons/agriculture/agri-water-budget-planning.en.json: read in full
- content/academy/lessons/agriculture/agri-irrigation-uniformity-audit.en.json: read in full
- content/academy/lessons/agriculture/agri-cistern-pond-water-harvesting.en.json: read in full
- content/academy/lessons/agriculture/agri-pipe-friction-zone-design.en.json: read in full
- content/academy/lessons/agriculture/agri-farm-records-margins.en.json: read in full
- content/academy/lessons/agriculture/agri-post-harvest-handling.en.json: read in full
- content/academy/lessons/agriculture/agri-machinery-chemical-boundaries.en.json: read in full
- content/academy/lessons/agriculture/agri-enterprise-budgets-break-even.en.json: read in full
- content/academy/lessons/agriculture/agri-market-quality-cold-chain.en.json: read in full
- content/academy/lessons/agriculture/agri-fertigation-injector-types.en.json: read in full
- content/academy/lessons/agriculture/agri-greenhouse-automation-integration.en.json: read in full
- content/academy/lessons/agriculture/agri-soilless-runoff-recirculation.en.json: read in full
- content/academy/lessons/agriculture/agri-pump-station-maintenance-plan.en.json: read in full
- content/academy/lessons/agriculture/agri-orchard-establishment-plan.en.json: read in full
- content/academy/lessons/agriculture/agri-orchard-rehabilitation-grafting.en.json: read in full
- content/academy/lessons/agriculture/agri-pasture-forage-grazing-plan.en.json: read in full
- content/academy/lessons/agriculture/agri-poultry-batch-cycle-economics.en.json: read in full
- content/academy/lessons/agriculture/agri-animal-welfare-regulatory-checks.en.json: read in full
- content/academy/lessons/agriculture/agri-integrated-pest-resistance-plan.en.json: read in full
- content/academy/lessons/agriculture/agri-machinery-maintenance-records.en.json: read in full
- content/academy/lessons/agriculture/agri-food-safety-gap-basics.en.json: read in full
- content/academy/lessons/agriculture/agri-climate-risk-diversification.en.json: read in full
- content/academy/lessons/agriculture/agri-multi-year-farm-business-plan.en.json: read in full
- content/academy/lessons/agriculture/agri-advanced-water-treatment.ar.json: read in full
- content/academy/lessons/agriculture/agri-water-storage-pumps.ar.json: read in full
- content/academy/lessons/agriculture/agri-salinity-drainage.ar.json: read in full
- content/academy/lessons/agriculture/agri-greenhouse-climate.ar.json: read in full
- content/academy/lessons/agriculture/agri-pump-types-sizing-concepts.ar.json: read in full
- content/academy/lessons/agriculture/agri-filtration-selection-sand-disc.ar.json: read in full
- content/academy/lessons/agriculture/agri-orchard-pruning-basics.ar.json: read in full
- content/academy/lessons/agriculture/agri-fertigation-concepts.ar.json: read in full
- content/academy/lessons/agriculture/agri-crop-rotation-planning.ar.json: read in full
- content/academy/lessons/agriculture/agri-orchard-pollination-thinning.ar.json: read in full
- content/academy/lessons/agriculture/agri-soil-water-lab-sampling.ar.json: read in full
- content/academy/lessons/agriculture/agri-surface-subsurface-drainage.ar.json: skimmed (quiz section read in full)
- content/academy/lessons/agriculture/agri-cooling-pads-fan-basics.ar.json: read in full
- content/academy/lessons/agriculture/agri-ration-planning-concepts.ar.json: read in full
- content/academy/lessons/agriculture/agri-tractor-pre-use-inspection.ar.json: read in full
- content/academy/lessons/agriculture/agri-pesticide-label-safety-framework.ar.json: read in full
- content/academy/lessons/agriculture/agri-machinery-chemical-boundaries.ar.json: read in full
- content/academy/lessons/agriculture/agri-animal-welfare-regulatory-checks.ar.json: read in full

## Lessons not read
- Arabic files not fully read: agri-nft-dwc-hydroponic-systems.ar.json, agri-hydroponic-ec-ph-concepts.ar.json, agri-greenhouse-sensors-controllers.ar.json, agri-breeding-shelter-seasons.ar.json, agri-poultry-house-ventilation.ar.json, agri-farm-biosecurity-protocols.ar.json, agri-animal-records-vet-handoff.ar.json, agri-implements-calibration-concepts.ar.json, agri-fungal-bacterial-viral-signs.ar.json, agri-biological-control-greenhouses.ar.json, agri-site-mapping-layout.ar.json, agri-water-budget-planning.ar.json, agri-irrigation-uniformity-audit.ar.json, agri-cistern-pond-water-harvesting.ar.json, agri-pipe-friction-zone-design.ar.json, agri-farm-records-margins.ar.json, agri-post-harvest-handling.ar.json, agri-enterprise-budgets-break-even.ar.json, agri-market-quality-cold-chain.ar.json, agri-fertigation-injector-types.ar.json, agri-greenhouse-automation-integration.ar.json, agri-soilless-runoff-recirculation.ar.json, agri-pump-station-maintenance-plan.ar.json, agri-orchard-establishment-plan.ar.json, agri-orchard-rehabilitation-grafting.ar.json, agri-pasture-forage-grazing-plan.ar.json, agri-poultry-batch-cycle-economics.ar.json, agri-integrated-pest-resistance-plan.ar.json, agri-machinery-maintenance-records.ar.json, agri-food-safety-gap-basics.ar.json, agri-climate-risk-diversification.ar.json, agri-multi-year-farm-business-plan.ar.json
- Earlier-round level 1–2 lessons in the folder were not read (not changed by this pull request).

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, sanad/40-lessons-agriculture-3-4, pull request #25

### S1: content/academy/lessons/agriculture/agri-surface-subsurface-drainage.en.json, quiz 3, option 0
Problem: P1
Old text: `"To keep animals nesting inside and sealing the drain shut"`
New text: `"To keep animals from nesting inside and sealing the drain shut"`
Why: The keyed option currently says the guard causes the blockage; the Arabic has “لمنع تعشيش الحيوانات بالداخل وسد الأنبوب بالكامل”, and the explanation says the guard prevents nesting. Adding “from” restores the intended meaning while keeping the same answer position.

### S2: content/academy/lessons/agriculture/agri-filtration-selection-sand-disc.en.json, quiz 1, options
Problem: P7
Old text:
```
      "options": [
        "A single tubular stainless screen mesh sleeve",
        "A sand media filter tank using graded silica",
        "An open foot-valve cage wrapped in fine cloth",
        "A plastic figure-eight end clamp at row tails"
      ],
```
New text:
```
      "options": [
        "A fine flat screen sleeve that traps algae on its surface",
        "A sand media filter tank using graded silica",
        "A shallow grooved disc filter that holds heavy organic mats",
        "A hydrocyclone separator placed just ahead of the screen"
      ],
```
Why: Replaces impossible/unrelated options (cloth-wrapped foot-valve cage, end clamp) with plausible wrong filter families for algae-rich pond water; key remains option 2 (index 1).

### S3: content/academy/lessons/agriculture/agri-filtration-selection-sand-disc.ar.json, quiz 1, options
Problem: P7
Old text:
```
      "options": [
        "أسطوانة شبكية مفردة من الفولاذ المقاوم للصدأ",
        "خزان فلتر رملي مملوء بحبيبات سيليكا متدرجة",
        "قفص صمام قدم مكشوف ملفوف بقطعة قماش ناعمة",
        "مشبك طي بلاستيكي يركّب في نهاية كل صف"
      ],
```
New text:
```
      "options": [
        "أسطوانة شبكية ناعمة مسطحة تحجز الطحالب على سطحها",
        "خزان فلتر رملي مملوء بحبيبات سيليكا متدرجة",
        "فلتر قرصي بأخاديد ضحلة يحتجز الكتل العضوية الكثيفة",
        "فاصل رمل دوامي يوضع قبل الشبكة مباشرة"
      ],
```
Why: Arabic mirror of S2, same option order and answer position.

### S4: content/academy/lessons/agriculture/agri-water-storage-pumps.en.json, quiz 3, options
Problem: P3
Old text:
```
      "options": [
        "The shade roof angle above the pump concrete mounting pad",
        "The foot valve flap for grit preventing a tight closed seal",
        "The screen mesh on the tank overflow pipe near the roof rim",
        "The main filter cartridge for fine silt from yesterday's run"
      ],
```
New text:
```
      "options": [
        "An air leak at a suction pipe joint above the water level",
        "The foot valve flap for grit preventing a tight closed seal",
        "A worn pump impeller losing pressure during tank filling",
        "A blocked main filter cartridge starving the suction line"
      ],
```
Why: Replaces unrelated roof/overflow items with plausible causes of overnight prime loss in the suction system; key remains option 2 (index 1).

### S5: content/academy/lessons/agriculture/agri-water-storage-pumps.ar.json, quiz 3, options
Problem: P3
Old text:
```
      "options": [
        "زاوية سقف التظليل أعلى قاعدة تثبيت المضخة الخرسانية",
        "لسان صمام القدم لاحتمال منع الشوائب إغلاقه بإحكام",
        "شبكة مصفاة أنبوب الفائض قرب حافة سقف الخزان",
        "قلب الفلتر الرئيسي لاحتمال امتلائه بطمي التشغيل السابق"
      ],
```
New text:
```
      "options": [
        "تسرب هواء عند وصلة أنبوب السحب فوق مستوى الماء",
        "لسان صمام القدم لاحتمال منع الشوائب إغلاقه بإحكام",
        "ريشة مضخة متآكلة تفقد الضغط أثناء تعبئة الخزان",
        "قلب الفلتر الرئيسي مسدود فيجوع خط السحب"
      ],
```
Why: Arabic mirror of S4, same answer position.

### S6: content/academy/lessons/agriculture/agri-salinity-drainage.en.json, quiz 5, options
Problem: P4
Old text:
```
      "options": [
        "Mulch absorbs sodium ions out of incoming mains water",
        "Mulch slows surface evaporation that pulls salts upward",
        "Mulch converts dissolved chloride into gentle plant sugar",
        "Mulch raises clay soil into loose gravel within one season"
      ],
```
New text:
```
      "options": [
        "Mulch binds sodium salts so they wash out with the next rain",
        "Mulch slows surface evaporation that pulls salts upward",
        "Mulch keeps the surface cooler, so salts stay dissolved and soak down",
        "Mulch adds organic acids that neutralise chloride salts in the bed"
      ],
```
Why: Replaces absurd chemistry (sugar from chloride, clay into gravel) with plausible beginner beliefs about mulch and salt movement; key remains option 2 (index 1).

### S7: content/academy/lessons/agriculture/agri-salinity-drainage.ar.json, quiz 5, options
Problem: P4
Old text:
```
      "options": [
        "تمتص التغطية أيونات الصوديوم من مياه الشبكة القادمة",
        "تبطئ التغطية التبخر السطحي الذي يسحب الأملاح للأعلى",
        "تحوّل التغطية الكلوريد الذائب إلى سكريات لطيفة للنبات",
        "تفكك التغطية الطين إلى حصى مسامي خلال موسم واحد"
      ],
```
New text:
```
      "options": [
        "تربط التغطية أملاح الصوديوم فتُجرف مع المطر التالي",
        "تبطئ التغطية التبخر السطحي الذي يسحب الأملاح للأعلى",
        "تبقي التغطية السطح أبرد فتبقى الأملاح ذائبة وتتسرب للأسفل",
        "تضيف التغطية أحماضًا عضوية تعادل أملاح الكلوريد في الحوض"
      ],
```
Why: Arabic mirror of S6, same answer position.

### S8: content/academy/lessons/agriculture/agri-greenhouse-climate.en.json, quiz 1, options
Problem: P5
Old text:
```
      "options": [
        "Morning soil warmth turns mould spores straight into dust",
        "Morning drip water stays cooler so fungi stop feeding",
        "Daytime airflow dries surfaces before night cooling hits",
        "Early watering shuts vents tighter against wind-borne air"
      ],
```
New text:
```
      "options": [
        "Morning warmth dries the soil surface so spores cannot germinate",
        "Morning water keeps the root zone cooler and slows fungal growth",
        "Daytime airflow dries surfaces before night cooling hits",
        "Morning watering reduces the humidity released later in the day"
      ],
```
Why: Replaces impossible “spores turn into dust” and nonsensical vent closing with plausible but wrong moisture-timing explanations; key remains option 3 (index 2).

### S9: content/academy/lessons/agriculture/agri-greenhouse-climate.ar.json, quiz 1, options
Problem: P5
Old text:
```
      "options": [
        "دفء تربة الصباح يحوّل أبواغ العفن إلى غبار خامل",
        "ماء الصباح يكون أبرد فيتوقف الفطر عن التغذية",
        "هواء النهار يجفف الأسطح قبل هبوط برودة الليل",
        "الري المبكر يُغلق الفتحات ضد الهواء المحمل بالأبواغ"
      ],
```
New text:
```
      "options": [
        "دفء الصباح يجفف سطح التربة فتعجز الأبواغ عن الإنبات",
        "ماء الصباح يبقي منطقة الجذور أبرد فيبطئ نمو الفطر",
        "هواء النهار يجفف الأسطح قبل هبوط برودة الليل",
        "الري الصباحي يقلل الرطوبة المنبعثة لاحقًا في النهار"
      ],
```
Why: Arabic mirror of S8, same answer position.

### S10: content/academy/lessons/agriculture/agri-crop-rotation-planning.en.json, quiz 1, options
Problem: P10
Old text:
```
      "options": [
        "Eggplants need deeper shade than tomatoes leave behind",
        "Both share the nightshade family and soil-borne pests",
        "Eggplants fix too much nitrogen for the following crop",
        "Tomato roots turn winter soil too sandy for transplants"
      ],
```
New text:
```
      "options": [
        "Eggplants draw nutrients from deeper layers than tomatoes",
        "Both share the nightshade family and soil-borne pests",
        "Eggplants are legumes and add nitrogen for the next crop",
        "Tomato roots leave the soil compacted and too dry for eggplants"
      ],
```
Why: Replaces “soil turns sandy” and impossible nitrogen claim with plausible agronomic misconceptions while key remains nightshade family (option 2, index 1).

### S11: content/academy/lessons/agriculture/agri-crop-rotation-planning.ar.json, quiz 1, options
Problem: P10
Old text:
```
      "options": [
        "يحتاج الباذنجان إلى ظل أعمق مما تتركه الطماطم",
        "كلاهما من العائلة الباذنجانية ويشتركان في آفات التربة",
        "يثبّت الباذنجان نتروجينًا زائدًا للمحصول الذي يليه",
        "تجعل جذور الطماطم تربة الشتاء رملية جدًا للأشتال"
      ],
```
New text:
```
      "options": [
        "يسحب الباذنجان مغذيات من طبقات أعمق من الطماطم",
        "كلاهما من العائلة الباذنجانية ويشتركان في آفات التربة",
        "الباذنجان من البقوليات فيضيف نتروجينًا للمحصول التالي",
        "تترك جذور الطماطم التربة مضغوطة وجافة جدًا للباذنجان"
      ],
```
Why: Arabic mirror of S10, same answer position.

### S12: content/academy/lessons/agriculture/agri-orchard-pollination-thinning.en.json, quiz 1, options
Problem: P11
Old text:
```
      "options": [
        "No compatible cross-pollinator variety blooms beside them",
        "The bees remove nectar too fast before blossoms open",
        "Cool spring breezes prevent pollen sticking onto stems",
        "Heavy winter pruning stopped every spur making leaves"
      ],
```
New text:
```
      "options": [
        "No compatible cross-pollinator variety blooms beside them",
        "The bees visit a self-fertile variety that needs no cross-pollen",
        "Cool spring weather stops pollen tubes growing after pollination",
        "Heavy winter pruning removed all the flower spurs for the season"
      ],
```
Why: Replaces impossible nectar removal and pollen sticking to stems with plausible pollination-failure explanations; key remains option 1 (index 0).

### S13: content/academy/lessons/agriculture/agri-orchard-pollination-thinning.ar.json, quiz 1, options
Problem: P11
Old text:
```
      "options": [
        "غياب صنف ملقح خلطي متوافق يزهر بالتزامن معها",
        "سحب النحل للرحيق سريعًا قبل تفتح الأزهار",
        "نسائم الربيع الباردة تمنع التصاق اللقاح بالسيقان",
        "التقليم الشتوي القاسي أوقف الدوابر عن الإوراق"
      ],
```
New text:
```
      "options": [
        "غياب صنف ملقح خلطي متوافق يزهر بالتزامن معها",
        "النحل يزور صنفًا ذاتي الخصوبة لا يحتاج لقاحًا خلطيًا",
        "برودة الربيع توقف نمو أنابيب اللقاح بعد التلقيح",
        "التقليم الشتوي القاسي أزال كل دوابر الأزهار للموسم"
      ],
```
Why: Arabic mirror of S12, same answer position.

### S14: content/academy/lessons/agriculture/agri-hydroponic-ec-ph-concepts.en.json, quiz 1, options
Problem: P15
Old text:
```
      "options": [
        "Drifted pH locks dissolved nutrients out of root uptake",
        "Dark opaque tanks absorb dissolved iron out of solution",
        "Moving air stones blow mineral dust straight off leaves",
        "Low EC readings block roots from drinking plain water"
      ],
```
New text:
```
      "options": [
        "Drifted pH locks dissolved nutrients out of root uptake",
        "Opaque tanks keep the water too warm and precipitate iron",
        "Air stones strip carbon dioxide and raise pH above the lockout range",
        "EC below the crop target stops roots absorbing calcium"
      ],
```
Why: Replaces absurd iron absorption and dust blowing with plausible pH/EC misconceptions; key remains option 1 (index 0).

### S15: content/academy/lessons/agriculture/agri-hydroponic-ec-ph-concepts.ar.json, quiz 1, options
Problem: P15
Old text:
```
      "options": [
        "انزياح الحموضة يقيد العناصر الذائبة خارج امتصاص الجذور",
        "الخزانات الداكنة المعتمة تمتص الحديد الذائب من المحلول",
        "أحجار الهواء المتحركة تنفخ غبار المعادن عن الأوراق مباشرة",
        "انخفاض قراءة التوصيل يمنع الجذور من شرب الماء الصافي"
      ],
```
New text:
```
      "options": [
        "انزياح الحموضة يقيد العناصر الذائبة خارج امتصاص الجذور",
        "الخزانات المعتمة ترفع حرارة الماء فتترسب مركبات الحديد",
        "أحجار الهواء تطرد ثاني أكسيد الكربون فترفع الحموضة فوق حد القفل",
        "انخفاض التوصيل عن هدف المحصول يمنع الجذور من امتصاص الكالسيوم"
      ],
```
Why: Arabic mirror of S14, same answer position.

### S16: content/academy/lessons/agriculture/agri-greenhouse-sensors-controllers.en.json, quiz 1, options
Problem: P16
Old text:
```
      "options": [
        "Incoming drafts trigger false heating or closed-vent cycles",
        "Door light stops humidity controllers opening roof curtains",
        "Door dust forces irrigation solenoid valves wide open",
        "Shaded door frames cool night timers behind schedule"
      ],
```
New text:
```
      "options": [
        "Incoming drafts trigger false heating or closed-vent cycles",
        "Direct sunlight through the doorway warms the probe and opens vents early",
        "Dust from boots coats the sensor and makes humidity read too high",
        "Warm air escaping at the door makes the probe read too humid"
      ],
```
Why: Replaces nonsensical light/dust/timer effects with plausible doorway sensor-placement errors; key remains option 1 (index 0).

### S17: content/academy/lessons/agriculture/agri-greenhouse-sensors-controllers.ar.json, quiz 1, options
Problem: P16
Old text:
```
      "options": [
        "تيارات الهواء الداخلة تحفز تدفئة كاذبة أو دورات إغلاق للفتحات",
        "ضوء الباب يمنع وحدات الرطوبة من فتح ستائر السقف",
        "غبار الباب يجبر محابيس الري الكهربائية على الفتح الكامل",
        "إطارات الباب المظللة تبرد مؤقتات الليل فتتأخر"
      ],
```
New text:
```
      "options": [
        "تيارات الهواء الداخلة تحفز تدفئة كاذبة أو دورات إغلاق للفتحات",
        "أشعة الشمس المباشرة عبر الباب تدفئ المجس فتفتح الفتحات مبكرًا",
        "غبار الأحذية يغطي المجس فيجعل الرطوبة تُقرأ مرتفعة جدًا",
        "الهواء الدافئ الهارب من الباب يجعل المجس يقرأ رطوبة زائدة"
      ],
```
Why: Arabic mirror of S16, same answer position.

### S18: content/academy/lessons/agriculture/agri-cooling-pads-fan-basics.en.json, quiz 1, options
Problem: P17
Old text:
```
      "options": [
        "Cooler outside air shortcuts straight through, skipping wet pads",
        "Extra wind spins the exhaust fan blades faster to save power",
        "Water drains backwards out of the lower gutter into dry soil",
        "Mineral scale dissolves cleanly off damp cellulose pad flutes"
      ],
```
New text:
```
      "options": [
        "Cooler outside air shortcuts straight through, skipping wet pads",
        "Extra wind pressure makes the fans pull more air through the pads",
        "The open door lowers static pressure so pad water drains faster",
        "Warm air from the door keeps the pads wetter and cooler"
      ],
```
Why: Replaces impossible fan-power and backward-drain effects with plausible wrong theories about open doors; key remains option 1 (index 0).

### S19: content/academy/lessons/agriculture/agri-cooling-pads-fan-basics.ar.json, quiz 1, options
Problem: P17
Old text:
```
      "options": [
        "يختصر الهواء الساخن عبر الباب متجاوزًا الألواح الرطبة",
        "تدفع الرياح الإضافية شفرات المراوح لتدور أسرع",
        "يعود الماء عكسيًا من المجرى السفلي نحو التربة",
        "يذوب التكلس المعدني بسهولة عن ممرات السليلوز"
      ],
```
New text:
```
      "options": [
        "يختصر الهواء الساخن عبر الباب متجاوزًا الألواح الرطبة",
        "ضغط الرياح الإضافي يجعل المراوح تسحب هواءً أكثر عبر الألواح",
        "الباب المفتوح يخفض الضغط الساكن فيسرع تصريف ماء الألواح",
        "هواء الباب الدافئ يبقي الألواح أكثر رطوبة وبرودة"
      ],
```
Why: Arabic mirror of S18, same answer position.

### S20: content/academy/lessons/agriculture/agri-ration-planning-concepts.en.json, quiz 2, options
Problem: P18
Old text:
```
      "options": [
        "They gain safe muscle rapidly with extra resting time",
        "Rumen microbes surge acid and risk fatal acidosis",
        "Extra starch dries loose manure cleanly within hours",
        "They skip water automatically until starch clears out"
      ],
```
New text:
```
      "options": [
        "They gain weight quickly from the extra starch and rest calmly",
        "Rumen microbes surge acid and risk fatal acidosis",
        "The extra starch firms their droppings and speeds digestion",
        "They drink more water and clear the starch safely overnight"
      ],
```
Why: Replaces absurd “skip water” and “starch dries manure” with plausible beginner beliefs about grain feeding; key remains option 2 (index 1).

### S21: content/academy/lessons/agriculture/agri-ration-planning-concepts.ar.json, quiz 2, options
Problem: P18
Old text:
```
      "options": [
        "تكسب عضلات بأمان مع فترات راحة إضافية",
        "تفرز ميكروبات الكرش حمضًا يسبب حماضًا قاتلًا",
        "يجفف النشا الزائد الروث الطري خلال ساعات",
        "تمتنع عن الماء تلقائيًا حتى يزول النشا"
      ],
```
New text:
```
      "options": [
        "تزداد وزنًا سريعًا بفضل النشا الزائد وترتاح بهدوء",
        "تفرز ميكروبات الكرش حمضًا يسبب حماضًا قاتلًا",
        "النشا الزائد يصلّب روثها ويسرّع الهضم",
        "تشرب ماءً أكثر فتطرح النشا بأمان خلال الليل"
      ],
```
Why: Arabic mirror of S20, same answer position.

### S22: content/academy/lessons/agriculture/agri-fertigation-concepts.en.json, quiz 2, options
Problem: P9
Old text:
```
      "options": [
        "Right downstream of the fine filter before the field valve",
        "Directly between the main source and the injection point",
        "At the far flush cap along the last irrigation lateral row",
        "Inside the stock tank outlet hose above the strainer cap"
      ],
```
New text:
```
      "options": [
        "Immediately after the nutrient injection point and before the filter",
        "Directly between the main source and the injection point",
        "At the far flush cap where the last lateral row ends",
        "On the stock tank suction hose just above its strainer"
      ],
```
Why: Replaces unrelated flush-cap/stock-hose locations with plausible wrong placement (downstream of injection, at lateral end, at suction hose); key remains option 2 (index 1).

### S23: content/academy/lessons/agriculture/agri-fertigation-concepts.ar.json, quiz 2, options
Problem: P9
Old text:
```
      "options": [
        "بعد الفلتر الناعم مباشرة قبل محبس القطاع الحقلي",
        "مباشرة بين مصدر المياه الرئيسي ونقطة حقن المغذيات",
        "عند غطاء الغسل الأبعد في آخر خط تنقيط فرعي",
        "داخل خرطوم مخرج خزان التغذية فوق غطاء المصفاة"
      ],
```
New text:
```
      "options": [
        "بعد نقطة حقن المغذيات مباشرة وقبل الفلتر الناعم",
        "مباشرة بين مصدر المياه الرئيسي ونقطة حقن المغذيات",
        "عند غطاء الغسل الأبعد حيث ينتهي آخر خط فرعي",
        "على خرطوم سحب خزان التغذية فوق المصفاة مباشرة"
      ],
```
Why: Arabic mirror of S22, same answer position.

### S24: content/academy/lessons/agriculture/agri-advanced-water-treatment.en.json, quiz 2, options
Problem: P2
Old text:
```
      "options": [
        "Fine pollen drifting into sealed buried pipes overnight",
        "Dissolved iron oxidising into solid sludge once exposed to air",
        "Algae blooms multiplying inside dark stainless well casings",
        "Plastic drip emitters melting slightly inside cool loam soil"
      ],
```
New text:
```
      "options": [
        "Silt drawn from a cracked well screen when the pump starts",
        "Dissolved iron oxidising into solid sludge once exposed to air",
        "Rust flakes shedding from old galvanised pipes after pumping",
        "Tannins leaching from buried roots into the well casing"
      ],
```
Why: Replaces impossible pollen in sealed buried pipes, algae in dark casings and melting emitters with plausible sources of rusty/orange material in well water; key remains option 2 (index 1).

### S25: content/academy/lessons/agriculture/agri-advanced-water-treatment.ar.json, quiz 2, options
Problem: P2
Old text:
```
      "options": [
        "حبوب لقاح دقيقة تنجرف إلى الأنابيب المدفونة المحكمة ليلاً",
        "حديد ذائب يتأكسد إلى رواسب صلبة عند تعرضه للهواء",
        "ازدهار طحالب يتكاثر داخل أغلفة آبار فولاذية مظلمة",
        "نقاطات بلاستيكية تذوب قليلاً داخل تربة طينية باردة"
      ],
```
New text:
```
      "options": [
        "طمي يُسحب من مصفاة بئر متشققة عند بدء المضخة",
        "حديد ذائب يتأكسد إلى رواسب صلبة عند تعرضه للهواء",
        "قشور صدأ تتساقط من أنابيب مجلفنة قديمة بعد الضخ",
        "عفصيات تتسرب من الجذور المدفونة إلى غلاف البئر"
      ],
```
Why: Arabic mirror of S24, same answer position.

### S26: content/academy/lessons/agriculture/agri-tractor-pre-use-inspection.en.json, quiz 2, options
Problem: P23
Old text:
```
      "options": [
        "Warm oil stains rubber work gloves permanently yellow",
        "High-pressure pinhole leaks inject oil beneath skin fatally",
        "Touching wet hoses trips the dashboard safety alternator",
        "Skin oil dissolves braided rubber seals along nearby lines"
      ],
```
New text:
```
      "options": [
        "Warm oil on the hose warns you by its heat before it sprays",
        "High-pressure pinhole leaks inject oil beneath skin fatally",
        "Touching a damp hose grounds static electricity safely",
        "A light wipe with the fingers shows whether the leak is water or oil"
      ],
```
Why: Replaces absurd alternator/seal effects with plausible tempting reasons to touch a suspect hydraulic hose; key remains option 2 (index 1).

### S27: content/academy/lessons/agriculture/agri-tractor-pre-use-inspection.ar.json, quiz 2, options
Problem: P23
Old text:
```
      "options": [
        "الزيت الدافئ يلطخ قفازات العمل المطاطية بلون أصفر",
        "التسرب الدقيق يحقن الزيت قاتلاً تحت الجلد",
        "لمس الخراطيم الرطبة يفصل دينمو الأمان باللوحة",
        "زيت الجلد يذيب الحلقات المطاطية في الخطوط المجاورة"
      ],
```
New text:
```
      "options": [
        "تدفئة الزيت على الخرطوم تنبّهك قبل اندفاع الرذاذ",
        "التسرب الدقيق يحقن الزيت قاتلاً تحت الجلد",
        "لمس الخرطوم المبلل يفرغ الكهرباء الساكنة بأمان",
        "مسحة خفيفة بالأصابع تبين إن كان التسرب ماءً أم زيتًا"
      ],
```
Why: Arabic mirror of S26, same answer position.

### S28: content/academy/lessons/agriculture/agri-pesticide-label-safety-framework.en.json, quiz 4, options
Problem: P27
Old text:
```
      "options": [
        "Empty jugs crack easily once exposed to bright farm sun",
        "Traces bound in plastic poison people, stock, or crops",
        "Factory screw caps leak clean water during warm afternoons",
        "Smooth plastic slows down filling at outdoor gravity tanks"
      ],
```
New text:
```
      "options": [
        "Empty jugs keep only a faint smell that rinsing removes",
        "Traces bound in plastic poison people, stock, or crops",
        "Factory screw caps fit poorly once the bottle has been opened",
        "Smooth plastic is hard to label clearly for drinking-water use"
      ],
```
Why: Replaces absurd cap/smooth-plastic claims with plausible beginner assumptions about rinsing, caps and marking; key remains option 2 (index 1).

### S29: content/academy/lessons/agriculture/agri-pesticide-label-safety-framework.ar.json, quiz 4, options
Problem: P27
Old text:
```
      "options": [
        "تتشقق العبوات الفارغة بسهولة تحت شمس المزرعة",
        "تبقى آثار سامة بالبلاستيك تسمّم البشر والقطيع",
        "تسرب أغطية المصنع الماء النظيف في ظهيرة حارة",
        "البلاستيك الأملس يبطئ عملية الملء من الخزانات"
      ],
```
New text:
```
      "options": [
        "تبقى في العبوة الفارغة رائحة خفيفة يزيلها الشطف",
        "تبقى آثار سامة بالبلاستيك تسمّم البشر والقطيع",
        "أغطية المصنع لا تغلق جيدًا بعد فتح العبوة",
        "البلاستيك الأملس يصعب وسمه بوضوح لماء الشرب"
      ],
```
Why: Arabic mirror of S28, same answer position.
