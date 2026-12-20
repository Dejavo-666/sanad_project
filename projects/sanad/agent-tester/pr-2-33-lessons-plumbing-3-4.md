# Lesson tester findings, 33-lessons-plumbing-3-4, agent pull request #2

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=2 task=33-lessons-plumbing-3-4 head=d01c16a75d1e39224780b413f1b67b0b9ec0464b model=deepseek/deepseek-flash started=2026-12-20T12:37Z finished=2026-12-20T12:44Z queued=2026-12-20T12:36:31Z job_started=2026-12-20T12:36:36Z job_finished=2026-12-20T12:44:37Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=32 input=302071 output=18907 reasoning=91274 cache_read=6156160 cache_write=0 total=6568412 cost_usd=0.1299

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-20-33-lessons-plumbing-3-4-1.md (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-anode-sediment-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-anode-sediment-care.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-backflow-hygiene.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-backflow-hygiene.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-central-heating-overview.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-central-heating-overview.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-commissioning-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-commissioning-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-concealed-cisterns.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-concealed-cisterns.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-diagnostic-handover-records.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-diagnostic-handover-records.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-drain-augers-blockages.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-drain-augers-blockages.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-drain-slope-venting.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-drain-slope-venting.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-drinking-filters.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-drinking-filters.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-commissioning-limits.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-commissioning-limits.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-safety-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-safety-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-hard-water-scale-control.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-hard-water-scale-control.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-main-drain-specialist.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-main-drain-specialist.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-manifold-sizing-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-manifold-sizing-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pex-copper-transitions.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pex-copper-transitions.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-ppr-and-pvc-joints.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-ppr-and-pvc-joints.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pressure-and-pumps.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pressure-and-pumps.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pressure-reducing-valves.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pressure-reducing-valves.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pump-cycling-priming.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-pump-cycling-priming.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-ro-system-architecture.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-ro-system-architecture.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-solar-water-heaters.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-solar-water-heaters.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-tank-cleaning-hygiene.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-tank-cleaning-hygiene.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-thermostatic-mixers.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-thermostatic-mixers.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-safety.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-safety.en.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-wet-room-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/plumbing/plumb-wet-room-planning.en.json (added)

## Findings

# Lesson tester findings, sanad/33-lessons-plumbing-3-4, round 1

## Summary
All 25 level 3-4 plumbing lessons are present in English and Arabic with matching structure, answer keys, diagrams, terms, order blocks, and 2-3 picture slots; no `uploadId`, `credit`, or actionable critical values were found. The lessons are generally careful and accurate on safety, and dangerous gas/tank exercises are observation/planning only. However, the brief's quiz rule is still broken in every lesson (absurd, unequal distractors make answers guessable), two technical explanations are wrong (wax element response and ultrafiltration vs RO), several picture briefs omit required eye protection, a gas emergency exercise reverses the lesson's own safety order, and there are smaller clarity/Arabic issues. Overall verdict: FAIL because of medium problems.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | all 25 lessons, both languages (examples: plumb-gas-safety-boundaries, plumb-water-heater-safety, plumb-drinking-filters, plumb-thermostatic-mixers, plumb-tank-cleaning-hygiene) | all quizzes (see per-lesson flags under "Quiz answered blind") | Wrong options are often absurd or jokes and differ strongly in length/detail from the right option, so a learner can pick the key from wording alone. Examples: gas-safety q2 "hot solar pipes turn permanently yellow after one summer season"; water-heater-safety q1 "turns tap water milky white"; thermostatic-mixers q3 "showerhead nozzles shrink automatically"; tank-cleaning q2 right answer is 48 characters while wrong options are 70+; gas-safety q2 right answer is 48 characters vs 68-74 for distractors. | Rewrite every wrong option as a serious mistake a beginner could make or believe, with options of roughly equal length/detail, and verify the right answer is not longest in most questions. This is the explicit quiz rule in the brief. Representative exact drafts are S1-S4; the same treatment is needed for every flagged question listed below. |
| 2 | medium | plumb-thermostatic-mixers.en.json / .ar.json | block 2 body (2 paragraphs, middle sentence of second paragraph) | Says "As incoming hot or cold pressure shifts, the wax capsule expands or contracts slightly"; a wax thermostatic element responds to temperature change (heat energy melts/expands wax) and is not directly pressure-driven. Arabic says the same ("فعند تغير ضغط أو حرارة أحد الخطين"). | Say that a change in mixed-water temperature (for example after a pressure shift in one supply) makes the wax expand or contract and move the piston. Wikipedia "Wax thermostatic element": transforms heat energy into mechanical energy through wax expansion; wax pellet is insensitive to pressure changes. Drafts S5-S6. |
| 3 | medium | plumb-drinking-filters.en.json / .ar.json | block 0 body (stage description, last paragraph) | Lumps ultrafiltration and reverse osmosis together as removing "far smaller dissolved solids or micro-particulates" and says rising dissolved-solids readings signal replacement of either membrane. Ultrafiltration retains suspended solids and high-molecular-weight material but passes dissolved salts; only RO removes dissolved solids. | Separate the two: ultrafiltration traps fine particles/microorganisms but not dissolved salts; reverse osmosis removes dissolved solids and a TDS meter check applies to RO. Wikipedia "Ultrafiltration" and "Reverse osmosis" confirm the distinction. Drafts S7-S8. |
| 4 | medium | plumb-ppr-and-pvc-joints.en.json / .ar.json | order block, picture briefs for steps 1 and 4 (indices 0 and 3) | Briefs show gloves only, but the lesson warning requires "heat-resistant or chemical-resistant gloves and eye protection" and the picture rule requires the right protective equipment whenever the step needs it. | Add safety glasses/eye protection to both picture briefs (step 0 cutting and step 3 fusing). Drafts S9-S12. |
| 5 | low | plumb-pex-copper-transitions.en.json / .ar.json | order block, picture brief for step 2 (index 1) | Deburring cut copper pipe shows gloved hands but no safety glasses, although the warning requires safety glasses when cutting metal pipe and deburring produces sharp swarf. | Add safety glasses to the brief. Drafts S13-S14. |
| 6 | medium | plumb-gas-safety-boundaries.en.json / .ar.json | exercise step 4 | Asks the learner to explain the "exact order of ventilation, spark avoidance, evacuation, and outdoor phone notification", reversing the lesson's order (avoid switches/sparks first, open doors/windows only while leaving) and omitting the safe main-gas shut-off step in the order block. | Make the exercise mirror the order block exactly: avoid switches/sparks; leave, opening doors/windows only if it does not delay you; shut off main gas only if safe; evacuate to open air; call from outdoors. HSE domestic gas FAQ confirms open doors/windows, shut gas at meter if safe, call emergency. Drafts S15-S16. |
| 7 | low | plumb-concealed-cisterns.en.json / .ar.json | order block step 2 (index 1) | Tells the learner to "Undo the inner mounting frame screws" while the warning/key points say never loosen the structural carrier-frame bolts. The wording is ambiguous and could make a cautious learner afraid to remove the flush-plate screws (or the reverse). | Specify "only the two flush-plate fixing screws in the service frame (never the structural carrier-frame bolts)". Drafts S17-S18. |
| 8 | low | plumb-hard-water-scale-control.en.json / .ar.json | block 2 body (last sentence) | Says "check three manuals" but the list includes pipe materials/space/drain availability (not a manual), and says ion-exchange units need power although manual/mechanical softeners exist. | Change to "check three things" and "most automatic ion-exchange units need bypass valves, a power supply, and an air-gapped drain line". Drafts S19-S20. |
| 9 | low | plumb-solar-water-heaters.ar.json | exercise step 2 | English says "any visible vent pipe or support brackets"; Arabic says "أي أنبوب تصريف ظاهر" (any visible drain/discharge pipe), changing the meaning. | Change "تصريف" to "تهوية". Draft S21. |
| 10 | low | plumb-drain-augers-blockages.en.json | warning block | "avoid drilling powered attachments onto light hand cables" is unclear/ungrammatical English (Arabic is clear: "لا تركّب مثقابًا كهربائيًا على سلك يدوي خفيف"). | Reword to "never attach a powered drill or powered snake to a light hand cable that can whip or break fingers". Draft S22. |
| 11 | low | plumb-pex-copper-transitions.en.json / .ar.json | order block step 2 (index 1) | "inspect PEX ends for scratches that could cut an internal O-ring" implies all PEX joints have an O-ring; crimp and pinch-clamp PEX fittings use a barbed insert, only push-fit fittings use an O-ring. | Qualify the O-ring warning to push-fit fittings. Drafts S23-S24. |
| 12 | low | plumb-gas-safety-boundaries.ar.json | warning block | Omits the English warning's point that a weak gas odour may be "caused by outdoor traffic". | Add "أو ناتجة عن حركة المرور خارجًا" to the Arabic warning. Draft S25. |

## Quiz answered blind
I answered every question from its lesson text before checking the key. All 125 English questions and all 125 Arabic questions matched the key (5/5 in every lesson); there were no wrong keys or two-right-answer questions. Option-quality failures remain as P1:

- plumb-ppr-and-pvc-joints: 5/5; option-quality fail in q1, q3, q5 (and unequal lengths in others).
- plumb-pressure-and-pumps: 5/5; fail q2, q3, q5; correct option much shorter in q1/q5.
- plumb-drain-slope-venting: 5/5; fail q1-q5 (q3-q5 absurd options).
- plumb-pex-copper-transitions: 5/5; fail q2-q5.
- plumb-water-heater-safety: 5/5; fail q1, q3, q5.
- plumb-anode-sediment-care: 5/5; fail q1, q2, q5.
- plumb-drinking-filters: 5/5; fail q2-q5.
- plumb-solar-water-heaters: 5/5; fail q1, q2, q4, q5.
- plumb-concealed-cisterns: 5/5; fail q2, q3, q5.
- plumb-thermostatic-mixers: 5/5; fail q1-q5.
- plumb-drain-augers-blockages: 5/5; fail q1-q5.
- plumb-pump-cycling-priming: 5/5; fail q2, q3, q5.
- plumb-pressure-reducing-valves: 5/5; fail q1, q3, q4.
- plumb-tank-cleaning-hygiene: 5/5; fail q1-q5 (correct q2 is much shorter than distractors).
- plumb-wet-room-planning: 5/5; fail q1, q2, q3, q4, q5.
- plumb-backflow-hygiene: 5/5; fail q1-q5.
- plumb-commissioning-checks: 5/5; fail q1-q5.
- plumb-manifold-sizing-concepts: 5/5; fail q1-q5.
- plumb-gas-safety-boundaries: 5/5; fail q1, q2, q4, q5 (q2 correct option 48 chars vs 68-74).
- plumb-central-heating-overview: 5/5; fail q1-q4.
- plumb-main-drain-specialist: 5/5; fail q2-q5.
- plumb-gas-heater-commissioning-limits: 5/5; fail q1, q2, q4, q5.
- plumb-ro-system-architecture: 5/5; fail q1-q5.
- plumb-hard-water-scale-control: 5/5; fail q1-q5.
- plumb-diagnostic-handover-records: 5/5; fail q1, q3, q4, q5.

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | plumb-gas-safety-boundaries, order block/emergency text | If gas is smelled: open doors/windows, shut off gas at the meter if safe, evacuate, and call the emergency service from outside | confirmed | https://www.hse.gov.uk/gas/domestic/faqs.htm — HSE "What should I do if I smell gas": open all doors and windows, shut off gas at the meter control valve if you know where it is, call the Gas Emergency number (ignition-source avoidance is also standard gas advice; not spelled out on this page). |
| 2 | plumb-gas-safety-boundaries, block 0/compare/terms | LPG is heavier than air, has strong odorant added, and settles in low spots such as drains/basements; storing cylinders there is hazardous | confirmed | https://www.hse.gov.uk/gas/lpg/about.htm — HSE: LPG has a powerful odorant and is heavier than air, settling and accumulating in low spots such as drains and basements, presenting fire/explosion/suffocation hazards. |
| 3 | plumb-gas-heater-commissioning-limits, block 0/warning | Open-flue appliances need permanent unblocked ventilation and clear flues; blocking ventilation risks CO; gas work and annual servicing require a registered/licensed engineer | confirmed | https://www.hse.gov.uk/gas/domestic/faqs.htm — HSE: adequate air and efficient flue needed; "never block ventilation; ensure flues are kept clear"; work and annual servicing by a Gas Safe registered engineer. |
| 4 | plumb-gas-heater-commissioning-limits, block 2 | Open-flue gas water heaters in rooms used for sleeping are a safety red flag | confirmed | https://www.hse.gov.uk/gas/domestic/faqs.htm — HSE: rooms converted to sleeping accommodation should not contain gas water heaters unless room sealed (or, for smaller units/instantaneous heaters, room sealed or atmosphere-sensing). |
| 5 | plumb-gas-safety-boundaries/gas-heater (CO) | CO is colourless and odourless; working CO alarms are important and need maintenance/testing | confirmed | https://www.cdc.gov/carbon-monoxide/about/index.html — CDC: CO is an odorless, colorless gas; install battery/back-up CO detectors, test/replace per manufacturer, and have gas water heaters serviced annually. |
| 6 | plumb-solar-water-heaters, block 0/terms | Thermosyphon solar water heating circulates fluid by natural convection without a pump | confirmed | https://en.wikipedia.org/wiki/Thermosiphon — thermosiphon is passive heat exchange based on natural convection, circulating fluid without a mechanical pump. |
| 7 | plumb-solar-water-heaters / plumb-thermostatic-mixers, block 1 / intro | Anti-scald thermostatic mixing valve blends hot and cold to hold a steady, safer outlet temperature | confirmed | https://en.wikipedia.org/wiki/Thermostatic_mixing_valve — TMV blends hot and cold water to ensure nearly constant output temperature to prevent scalding. |
| 8 | plumb-thermostatic-mixers, block 1 (second paragraph) | Wax capsule expands/contracts because incoming hot or cold pressure shifts | wrong | https://en.wikipedia.org/wiki/Wax_thermostatic_element — wax thermostatic elements transform heat energy into mechanical energy through wax expansion when heated; the wax pellet type has negligible external volume change and is insensitive to pressure changes. |
| 9 | plumb-water-heater-safety, block 0 | Check valve allows flow in one direction only; relief valve limits excess pressure to prevent equipment failure/explosion | confirmed | https://en.wikipedia.org/wiki/Check_valve and https://en.wikipedia.org/wiki/Relief_valve — check valve normally allows flow in only one direction; relief valve is a safety valve limiting pressure to prevent failure/explosion/fire. |
| 10 | plumb-pressure-reducing-valves, block 1 | Pressure-reducing valve controls pressure to a desired value by negative feedback | confirmed | https://en.wikipedia.org/wiki/Pressure_regulator — pressure regulator controls pressure using negative feedback from controlled pressure. |
| 11 | plumb-pressure-reducing-valves, block 2 | Water hammer is a pressure surge/shock wave when moving water is forced to stop suddenly | confirmed | https://en.wikipedia.org/wiki/Hydraulic_shock — hydraulic shock is a pressure surge/wave caused when moving fluid is forced to stop or change direction suddenly, commonly when a valve closes suddenly. |
| 12 | plumb-backflow-hygiene, block 1/terms | Air gap is an unobstructed vertical space between outlet and fixture flood level and the simplest backflow prevention | confirmed | https://en.wikipedia.org/wiki/Air_gap_(plumbing) — air gap is the unobstructed vertical space between water outlet and flood level; simplest form of backflow prevention. |
| 13 | plumb-backflow-hygiene, block 1/order | Hose-bib vacuum breaker protects drinking water from hose back-siphonage when supply pressure drops | confirmed | https://en.wikipedia.org/wiki/Vacuum_breaker — vacuum breaker prevents siphoning backward; commonly on bibcocks/toilet flush valves to stop hose or drain water back-siphoning into drinking water if pressure drops. |
| 14 | plumb-drain-slope-venting, block 1/diagram | Water traps block sewer gases; vents prevent vacuum that would impede drainage | confirmed | https://en.wikipedia.org/wiki/Drain-waste-vent_system and https://en.wikipedia.org/wiki/Trap_(plumbing) — DWV includes exterior venting to prevent vacuum impeding fixtures and water-filled traps to block sewer gas. |
| 15 | plumb-pex-copper-transitions, block 1 | Galvanic corrosion is an electrochemical process when two different metals touch in an electrolyte (water) | confirmed | https://en.wikipedia.org/wiki/Galvanic_corrosion — one metal corrodes when in electrical contact with another, different metal, in the presence of an electrolyte. |
| 16 | plumb-drinking-filters, block 0 (last paragraph) | Ultrafiltration or reverse osmosis removes dissolved solids/micro-particulates and TDS rise signals either membrane's replacement | wrong | https://en.wikipedia.org/wiki/Ultrafiltration and https://en.wikipedia.org/wiki/Reverse_osmosis — UF retains suspended solids and high-molecular-weight solutes while water and low-molecular-weight solutes pass; RO removes dissolved or suspended chemical species. |
| 17 | plumb-hard-water-scale-control, block 0/1 | Hard water comes from limestone/chalk calcium and magnesium; ion-exchange softening swaps these ions; hard water is a treatment/scale issue | confirmed | https://en.wikipedia.org/wiki/Hard_water and https://en.wikipedia.org/wiki/Water_softening — hard water is formed percolating through limestone/chalk/gypsum (calcium/magnesium); water softening removes calcium/magnesium via ion-exchange resins. |
| 18 | plumb-tank-cleaning-hygiene, block 2 | Covering stored household water containers reduces contamination/vector breeding | confirmed | https://www.who.int/news-room/fact-sheets/detail/drinking-water — WHO: covering household water storage containers can reduce vector breeding and faecal contamination (also supports the hygiene rationale for tight lids/screens). |
| 19 | plumb-tank-cleaning-hygiene, warning/terms | Tanks, cisterns and manholes are confined spaces with hazardous atmospheres, engulfment, slips, and rescue difficulty requiring trained specialists | confirmed | https://www.osha.gov/confined-spaces — OSHA: confined spaces include tanks, vaults, pits, manholes; permit spaces may contain hazardous atmosphere, engulfment, or other serious hazards. |
| 20 | plumb-drain-slope-venting, terms/warning | Open vent stack admits air to balance trap pressure; roof vents must stay clear | confirmed | https://en.wikipedia.org/wiki/Drain-waste-vent_system — venting to exterior prevents vacuum impeding fixtures; HSE also notes flues/vents must be kept clear. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | plumb-main-drain-specialist.en.json / .ar.json, warning block | Warn not to step into backed-up sewage to reach an electrical breaker; isolate only if reachable from a dry safe position, otherwise call an electrician and drain specialist | Sewage near floor sockets creates electric-shock risk; current wording "isolate the affected breaker safely" is too easy to misread. Drafts S26-S27. |
| A2 | plumb-gas-heater-commissioning-limits.en.json / .ar.json, block 1 body | Add: test each CO alarm regularly per manufacturer instructions and replace when due; an alarm is a backup warning, not a substitute for annual licensed servicing | HSE FAQ recommends CO alarms installed/maintained per manufacturer instructions and states alarms are not a replacement for regular maintenance/safety checks; CDC also says replace/test detectors per manufacturer. Drafts S28-S29. |
| A3 | plumb-thermostatic-mixers.en.json / .ar.json, warning block | Before opening a mixer, isolate both feeds and let residual hot water cool; wear eye protection when handling scaled/cleaned cartridges | Prevents scalding from residual hot water and eye injury from trapped pressure/swarf/cleaning solutions while servicing thermostatic cartridges. Drafts S30-S31. |

## Questions for the supervisor
- plumb-pex-copper-transitions, block 1: is the claim that "brass sits closer to both metals electrically and reduces corrosion speed" reliable? Brass is close to copper in the galvanic series, and a plain brass-to-steel joint still forms a galvanic couple; many codes require a listed dielectric union/insulating transition. Please verify whether this sentence should be tightened to say only listed dielectric/insulating transition fittings are acceptable.
- Picture rule and measurement/text: plumb-wet-room-planning order picture step 4 asks for "a yellow tape measure" (markings/numbers are normally visible on a tape measure); plumb-commissioning-checks picture step 4 has a hand-drawn layout sheet and printed wall photos/booklets; plumb-diagnostic-handover-records picture step 2 has "printed pipework reference sketches". Do these count as asking for text/numbers/measurements inside the picture? If yes, reword briefs to "plain/blank/unmarked" items.
- Syllabus (not changed by this PR): plumb-pressure-and-pumps sits under module plumb-l3-pipe-joining and requires plumb-aerator-cleaning + plumb-roof-tank-float, but teaches booster pump components and does not list plumb-filter-pump-overview or plumb-booster-pump-checks as requires. Also plumb-central-heating-overview and plumb-main-drain-specialist are grouped in the gas/heating-boundaries module. Please confirm whether the syllabus requires/placement should be adjusted in a separate task.
- plumb-pressure-reducing-valves, warning: "a PRV blocks reverse flow, turning the home into a closed system" is true for many PRVs but not all designs (some have integral bypass). Consider "most PRVs" wording if you want strict accuracy; I did not find a primary source confirming the blanket claim.

## Checks not run
- `npx tsx scripts/academy/check.ts plumbing --levels 3-4` (no shell commands allowed this run)
- `content-checks.ts` checks and academy unit tests (worker's run log reports passing except the 5000 ms test-timeout issue, which I could not verify)
- Independent word-count, JSON-schema, and Arabic/English structure diff (read manually instead)

## Lessons read
- plumb-anode-sediment-care.en.json + .ar.json: read in full
- plumb-backflow-hygiene.en.json + .ar.json: read in full
- plumb-central-heating-overview.en.json + .ar.json: read in full
- plumb-commissioning-checks.en.json + .ar.json: read in full
- plumb-concealed-cisterns.en.json + .ar.json: read in full
- plumb-diagnostic-handover-records.en.json + .ar.json: read in full
- plumb-drain-augers-blockages.en.json + .ar.json: read in full
- plumb-drain-slope-venting.en.json + .ar.json: read in full
- plumb-drinking-filters.en.json + .ar.json: read in full
- plumb-gas-heater-commissioning-limits.en.json + .ar.json: read in full
- plumb-gas-safety-boundaries.en.json + .ar.json: read in full
- plumb-hard-water-scale-control.en.json + .ar.json: read in full
- plumb-main-drain-specialist.en.json + .ar.json: read in full
- plumb-manifold-sizing-concepts.en.json + .ar.json: read in full
- plumb-pex-copper-transitions.en.json + .ar.json: read in full
- plumb-ppr-and-pvc-joints.en.json + .ar.json: read in full
- plumb-pressure-and-pumps.en.json + .ar.json: read in full
- plumb-pressure-reducing-valves.en.json + .ar.json: read in full
- plumb-pump-cycling-priming.en.json + .ar.json: read in full
- plumb-ro-system-architecture.en.json + .ar.json: read in full
- plumb-solar-water-heaters.en.json + .ar.json: read in full
- plumb-tank-cleaning-hygiene.en.json + .ar.json: read in full
- plumb-thermostatic-mixers.en.json + .ar.json: read in full
- plumb-water-heater-safety.en.json + .ar.json: read in full
- plumb-wet-room-planning.en.json + .ar.json: read in full
- Also read: syllabus/plumbing.json, agent-runs/2026-12-20-33-lessons-plumbing-3-4-1.md, dangerous-topics.json

## Lessons not read
- none

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, sanad/33-lessons-plumbing-3-4, round 1

All paths are relative to `projects/sanad/product/content/academy/lessons/plumbing/`.

### S1: plumb-gas-safety-boundaries.en.json, quiz q2 options
Problem: P1
Old text:
```json
      "options": [
        "Because municipal cold-water mains are always painted bright yellow indoors",
        "Older sites may hold unpainted copper or steel gas",
        "Because hot solar pipes turn permanently yellow after one summer season",
        "Because plastic PVC drain pipes are legally required to carry yellow bands"
      ],
```
New text:
```json
      "options": [
        "Because yellow markings always mean cold drinking water",
        "Older sites may hold unpainted copper or steel gas",
        "Because gas pipes are painted yellow only inside buildings",
        "Because PVC drain pipes must be marked with yellow bands"
      ],
```
Why: Quiz rule in brief: wrong options must be serious beginner mistakes of similar length/detail, not absurd; answer index 1 is unchanged.

### S2: plumb-gas-safety-boundaries.ar.json, quiz q2 options
Problem: P1
Old text:
```json
      "options": [
        "لأن خطوط مياه البلدية الباردة تُطلى دائمًا باللون الأصفر الفاقع",
        "المباني القديمة تحوي خطوطًا غير مطلية",
        "لأن أنابيب السخان الشمسي تتحول للأصفر دائمًا بعد صيف واحد",
        "لأن أنابيب صرف PVC البلاستيكية يُلزم وضع أشرطة صفراء عليها"
      ],
```
New text:
```json
      "options": [
        "لأن العلامات الصفراء تعني دائمًا مياه شرب باردة",
        "لأن بعض المباني القديمة تحوي أنابيب غاز غير مطلية",
        "لأن أنابيب الغاز تُطلى بالأصفر داخل المباني فقط",
        "لأن أنابيب صرف PVC يُلزم تمييزها بأشرطة صفراء"
      ],
```
Why: Same quiz rule; keeps answer index 1 and matches the English options.

### S3: plumb-water-heater-safety.en.json, quiz q1 options
Problem: P1
Old text:
```json
      "options": [
        "It traps normal air bubbles inside the tank and turns tap water milky white",
        "It blocks the cylinder's emergency pressure release and risks a tank rupture",
        "It prevents cold water from entering through the main isolation valve below",
        "It forces mineral scale backward into the kitchen drinking-water aerator"
      ],
```
New text:
```json
      "options": [
        "It traps air bubbles inside the tank and makes hot water run milky",
        "It blocks the cylinder's emergency pressure release and risks a tank rupture",
        "It stops cold water refilling the tank while the heater is running",
        "It traps heat in the pipe and makes the thermostat switch off early"
      ],
```
Why: Quiz rule: replace joke distractors with plausible serious misunderstandings of similar length; answer index 1 unchanged.

### S4: plumb-water-heater-safety.ar.json, quiz q1 options
Problem: P1
Old text:
```json
      "options": [
        "لأنه يحبس فقاعات الهواء العادية فيصبح ماء الصنابير أبيض ضبابيًا",
        "لأنه يسدّ مخرج تصريف الضغط الطارئ ويعرّض الخزان لخطر الانفجار",
        "لأنه يمنع الماء البارد من الدخول عبر محبس العزل الرئيسي أسفل السخان",
        "لأنه يدفع الترسبات الكلسية عكسيًا نحو مصفاة خلاط مياه الشرب بالمطبخ"
      ],
```
New text:
```json
      "options": [
        "لأنه يحبس فقاعات الهواء داخل الخزان فيصبح الماء عكرًا",
        "لأنه يسدّ مخرج تصريف الضغط الطارئ ويعرّض الخزان لخطر الانفجار",
        "لأنه يمنع الماء البارد من الدخول إلى الخزان عبر محبس العزل",
        "لأنه يحبس الحرارة في الأنبوب فيفصل الترموستات مبكرًا"
      ],
```
Why: Same quiz rule; answer index 1 unchanged and English/Arabic meaning aligned.

### S5: plumb-thermostatic-mixers.en.json, block 2 body (second paragraph, middle sentence)
Problem: P2
Old text: "As incoming hot or cold pressure shifts, the wax capsule expands or contracts slightly, sliding the piston to rebalance both streams almost immediately."
New text: "As the mixed water temperature changes—for example after a pressure shift in one supply—the wax capsule expands or contracts slightly, sliding the piston to rebalance both streams almost immediately."
Why: Wax thermostatic elements expand/contract with temperature (heat energy to mechanical motion) and are insensitive to pressure changes (https://en.wikipedia.org/wiki/Wax_thermostatic_element).

### S6: plumb-thermostatic-mixers.ar.json, block 2 body (second paragraph, middle sentence)
Problem: P2
Old text: "فعند تغير ضغط أو حرارة أحد الخطين، يتمدد الشمع أو ينكمش فورًا ليحرك المكبس ويعيد موازنة النسبة بدقة."
New text: "فعندما تتغير حرارة الماء الممزوج—مثلًا بعد تغير ضغط أحد الخطين—يتمدد الشمع أو ينكمش قليلًا فيحرك المكبس ويعيد موازنة نسبة الماء الساخن والبارد بدقة."
Why: Same correction as S5; wax responds to temperature change, not directly to pressure.

### S7: plumb-drinking-filters.en.json, block 0 body (last sentence of stage paragraph)
Problem: P3
Old text: "Where fitted, a fine membrane stage (ultrafiltration or reverse osmosis) removes far smaller dissolved solids or micro-particulates; declining output, rising dissolved-solids readings checked with a suitable meter, or overdue calendar intervals per the manual signal membrane replacement."
New text: "Where fitted, a fine membrane stage removes even smaller impurities: ultrafiltration traps fine particles and microorganisms but does not remove dissolved salts, while reverse osmosis removes dissolved solids and can be checked with a suitable dissolved-solids meter; declining output, rising dissolved-solids readings on a reverse-osmosis stage, or overdue calendar intervals per the manual signal membrane replacement."
Why: Ultrafiltration retains suspended solids/high-molecular-weight solutes and passes dissolved salts; RO removes dissolved solids (https://en.wikipedia.org/wiki/Ultrafiltration and https://en.wikipedia.org/wiki/Reverse_osmosis).

### S8: plumb-drinking-filters.ar.json, block 0 body (last sentence of stage paragraph)
Problem: P3
Old text: "وعند وجود مرحلة غشاء دقيق (ترشيح فائق أو تناضح عكسي)، فإنها تزيل أملاحًا أو دقائق أصغر بكثير؛ ويدل على حاجتها للتبديل تراجع الإنتاج أو ارتفاع قراءة الأملاح بجهاز مناسب أو بلوغ المدة المحددة في الكتيّب."
New text: "وعند وجود مرحلة غشاء دقيق فهي تزيل شوائب أدق: فالترشيح الفائق يحتجز الدقائق والكائنات الدقيقة لكنه لا يزيل الأملاح الذائبة، بينما يزيل التناضح العكسي الأملاح الذائبة ويمكن فحصه بجهاز قياس الأملاح المناسب؛ ويدل على حاجة الغشاء للتبديل تراجع الإنتاج أو ارتفاع قراءة الأملاح في مرحلة التناضح العكسي أو بلوغ المدة المحددة في الكتيّب."
Why: Same correction as S7.

### S9: plumb-ppr-and-pvc-joints.en.json, order block picture brief for step 1 (index 0)
Problem: P4
Old text: "Close view of a gloved hand holding a green plastic supply pipe squarely inside ratcheting pipe shears on a workbench, showing a clean flat cut edge with no rough shards."
New text: "Close view of a hand wearing safety glasses and protective gloves holding a green plastic supply pipe squarely inside ratcheting pipe shears on a workbench, showing a clean flat cut edge with no rough shards."
Why: Lesson warning requires eye protection and gloves; picture rule requires right PPE shown in the picture.

### S10: plumb-ppr-and-pvc-joints.en.json, order block picture brief for step 4 (index 3)
Problem: P4
Old text: "Side close view of two hands pushing a heated green plastic pipe straight into a matching elbow fitting without twisting, forming two even raised rings around the collar, safety gloves worn."
New text: "Side close view of two hands pushing a heated green plastic pipe straight into a matching elbow fitting without twisting, forming two even raised rings around the collar, safety glasses and heat-resistant gloves worn."
Why: Same PPE requirement for hot PPR fusion; eye protection was missing.

### S11: plumb-ppr-and-pvc-joints.ar.json, order block picture brief for step 1 (index 0)
Problem: P4
Old text: "لقطة قريبة ليد ترتدي قفازًا تثبت أنبوب تغذية بلاستيكيًا أخضر باستقامة داخل مقص أنابيب مسنن على طاولة عمل، وتُظهر حافة قص مستوية نظيفة بلا شظايا خشنة."
New text: "لقطة قريبة ليد ترتدي نظارات سلامة وقفازًا واقيًا تثبت أنبوب تغذية بلاستيكيًا أخضر باستقامة داخل مقص أنابيب مسنن على طاولة عمل، وتُظهر حافة قص مستوية نظيفة بلا شظايا خشنة."
Why: Matches S9.

### S12: plumb-ppr-and-pvc-joints.ar.json, order block picture brief for step 4 (index 3)
Problem: P4
Old text: "لقطة جانبية ليدين ترتديان قفازات واقية تدفعان أنبوبًا بلاستيكيًا أخضر مسخّنًا باستقامة داخل كوع مطابق دون لفّ، مما يشكّل حلقتين متساويتين بارزتين حول الطوق."
New text: "لقطة جانبية ليدين ترتديان نظارات سلامة وقفازات مقاومة للحرارة تدفعان أنبوبًا بلاستيكيًا أخضر مسخّنًا باستقامة داخل كوع مطابق دون لفّ، مما يشكّل حلقتين متساويتين بارزتين حول الطوق."
Why: Matches S10.

### S13: plumb-pex-copper-transitions.en.json, order block picture brief for step 2 (index 1)
Problem: P5
Old text: "Close view of gloved hands using a cylindrical deburring tool cleanly inside a cut copper pipe end above a wooden workbench, gleaming metal edges and clean rag nearby."
New text: "Close view of hands wearing safety glasses and protective gloves using a cylindrical deburring tool cleanly inside a cut copper pipe end above a wooden workbench, gleaming metal edges and clean rag nearby."
Why: Warning requires safety glasses for metal cutting; deburring also creates sharp swarf, and picture rule requires right PPE.

### S14: plumb-pex-copper-transitions.ar.json, order block picture brief for step 2 (index 1)
Problem: P5
Old text: "لقطة قريبة ليدين ترتديان قفازات تستخدمان أداة إزالة الرايش الأسطوانية داخل طرف أنبوب نحاسي مقطوع فوق طاولة عمل خشبية، مع حواف لامعة وخرقة نظيفة بجانبهما."
New text: "لقطة قريبة ليدين ترتديان نظارات سلامة وقفازات تستخدمان أداة إزالة الرايش الأسطوانية داخل طرف أنبوب نحاسي مقطوع فوق طاولة عمل خشبية، مع حواف لامعة وخرقة نظيفة بجانبهما."
Why: Matches S13.

### S15: plumb-gas-safety-boundaries.en.json, exercise step 4
Problem: P6
Old text: "Explain aloud to another adult in the home the exact order of ventilation, spark avoidance, evacuation, and outdoor phone notification."
New text: "Explain aloud to another adult in the home the exact order: avoid switches and sparks; leave, opening doors and windows only if it does not delay you; shut off the main gas valve only if safe; evacuate to open air; and call the gas emergency service from outdoors."
Why: Matches the lesson order block and HSE gas emergency steps (open doors/windows, shut meter if safe, call emergency; https://www.hse.gov.uk/gas/domestic/faqs.htm).

### S16: plumb-gas-safety-boundaries.ar.json, exercise step 4
Problem: P6
Old text: "اشرح بصوت واضح لبالغ آخر في المنزل الترتيب الدقيق للتهوية وتجنب الشرر والإخلاء ثم الإبلاغ الهاتفي من الخارج."
New text: "اشرح بصوت واضح لبالغ آخر في المنزل الترتيب الدقيق: تجنّب المفاتيح والشرر، ثم الخروج مع فتح الأبواب والنوافذ فقط إن لم يؤخّر ذلك، ثم إغلاق محبس الغاز الرئيسي فقط إن أمكن بأمان، ثم الإخلاء إلى الهواء الطلق، ثم الاتصال بطوارئ الغاز من الخارج."
Why: Matches S15 and the Arabic order block.

### S17: plumb-concealed-cisterns.en.json, order block step 2 (index 1)
Problem: P7
Old text: "Undo the inner mounting frame screws with a screwdriver held squarely, remove the inner splash guard, and lay every plastic piece aside safely in removal order."
New text: "Undo only the two flush-plate fixing screws in the service frame with a screwdriver held squarely (never the structural carrier-frame bolts), remove the inner splash guard, and lay every plastic piece aside safely in removal order."
Why: Removes conflict with the warning/key points that forbid loosening structural carrier-frame bolts.

### S18: plumb-concealed-cisterns.ar.json, order block step 2 (index 1)
Problem: P7
Old text: "فك براغي إطار التثبيت الداخلي بمفك مطابق مستقيم، ثم أخرج غطاء الحماية الداخلي وضع كل قطعة بلاستيكية جانبًا بترتيب فكها."
New text: "فك براغي تثبيت لوحة الطرد فقط في إطار الخدمة بمفك مطابق مستقيم (لا مسامير الهيكل الحامل الإنشائي أبدًا)، ثم أخرج غطاء الحماية الداخلي وضع كل قطعة بلاستيكية جانبًا بترتيب فكها."
Why: Matches S17.

### S19: plumb-hard-water-scale-control.en.json, block 2 body (last sentence)
Problem: P8
Old text: "Then check three manuals before choosing equipment: appliance manuals (some boilers or heat exchangers restrict softened or treated water chemistry), existing pipe materials and space/drain availability (ion-exchange units need bypass valves, power, and an air-gapped drain line), and manufacturer sizing tables matched to household peak flow rather than guesswork."
New text: "Then check three things before choosing equipment: appliance manuals (some boilers or heat exchangers restrict softened or treated water chemistry), existing pipe materials and space/drain availability (most automatic ion-exchange units need bypass valves, a power supply, and an air-gapped drain line), and manufacturer sizing tables matched to household peak flow rather than guesswork."
Why: Pipe materials/space/drain availability is not a manual, and manual/mechanical softeners exist without a power supply.

### S20: plumb-hard-water-scale-control.ar.json, block 2 body (last sentence)
Problem: P8
Old text: "ثم راجع ثلاثة كتيّبات قبل اعتماد أي جهاز: كتيّبات الأجهزة (قد تقيّد بعض الغلايات استخدام الماء المنعَّم كيميائيًا)، ومواد الأنابيب والمساحة وموقع الصرف (تحتاج أجهزة التبادل الأيوني لمسار التفافي وكهرباء وتصريف ذي فجوة هوائية)، وجداول تحديد السعة للمصنّع المطابقة لذروة استهلاك المنزل لا للتخمين."
New text: "ثم راجع ثلاثة أمور قبل اعتماد أي جهاز: كتيّبات الأجهزة (قد تقيّد بعض الغلايات استخدام الماء المنعَّم كيميائيًا)، ومواد الأنابيب والمساحة وموقع الصرف (تحتاج معظم أجهزة التبادل الأيوني التلقائية لمسار التفافي وتغذية كهربائية وتصريف ذي فجوة هوائية)، وجداول تحديد السعة للمصنّع المطابقة لذروة استهلاك المنزل لا للتخمين."
Why: Matches S19.

### S21: plumb-solar-water-heaters.ar.json, exercise step 2
Problem: P9
Old text: "انظر للأعلى بصريًا لمتابعة سلامة الزجاج وغلاف الخزان وحوامل التثبيت وأي أنبوب تصريف ظاهر دون الصعود على سلم أو سطح."
New text: "انظر للأعلى بصريًا لمتابعة سلامة الزجاج وغلاف الخزان وحوامل التثبيت وأي أنبوب تهوية ظاهر دون الصعود على سلم أو سطح."
Why: English says "any visible vent pipe or support brackets"; "تصريف" means drain/discharge, "تهوية" means vent.

### S22: plumb-drain-augers-blockages.en.json, warning block
Problem: P10
Old text: "Always wear safety glasses and sturdy gloves, avoid drilling powered attachments onto light hand cables that can whip or break fingers, and stop immediately if a blockage feels solid, woody, or affects multiple fixtures."
New text: "Always wear safety glasses and sturdy gloves, never attach a powered drill or powered snake to a light hand cable that can whip or break fingers, and stop immediately if a blockage feels solid, woody, or affects multiple fixtures."
Why: Fixes unclear English and matches the clearer Arabic "لا تركّب مثقابًا كهربائيًا على سلك يدوي خفيف"; the safety point is to avoid powered attachments on light hand cables.

### S23: plumb-pex-copper-transitions.en.json, order block step 2 (index 1)
Problem: P11
Old text: "Deburr copper inside and out cleanly with a reamer and wipe away swarf; inspect PEX ends for scratches that could cut an internal O-ring."
New text: "Deburr copper inside and out cleanly with a reamer and wipe away swarf; inspect PEX ends for scratches that could cut an O-ring in a push-fit fitting."
Why: Crimp and pinch-clamp PEX fittings seal on a barbed insert; only push-fit connectors have an internal O-ring.

### S24: plumb-pex-copper-transitions.ar.json, order block step 2 (index 1)
Problem: P11
Old text: "نظّف حواف أنبوب النحاس من الداخل والخارج بمزالة الرايش وامسح البرادة، وافحص أطراف PEX من أي خدوش قد تجرح الحلقة المطاطية."
New text: "نظّف حواف أنبوب النحاس من الداخل والخارج بمزالة الرايش وامسح البرادة، وافحص أطراف PEX من أي خدوش قد تجرح الحلقة المطاطية في وصلة الدفع."
Why: Matches S23.

### S25: plumb-gas-safety-boundaries.ar.json, warning block
Problem: P12
Old text: "لا تبحث عن تسرب غاز بأعواد الثقاب أو الولاعات أو الأدوات المرتجلة، ولا تفترض أن الرائحة الخفيفة غير ضارة."
New text: "لا تبحث عن تسرب غاز بأعواد الثقاب أو الولاعات أو الأدوات المرتجلة، ولا تفترض أن الرائحة الخفيفة غير ضارة أو ناتجة عن حركة المرور خارجًا."
Why: Restores the English warning's clause "or caused by outdoor traffic" (same lesson warning block).

### S26: plumb-main-drain-specialist.en.json, warning block (last sentence)
Problem: addition
Old text: "If sewage backs up into living spaces or electrical floor sockets, isolate the affected breaker safely and call licensed professionals immediately."
New text: "If sewage backs up into living spaces or near electrical floor sockets, do not step into the water; isolate the affected breaker only if you can reach it from a dry, safe position, otherwise call an electrician and licensed drain professionals immediately."
Why: Addition A1: prevents electric shock from stepping into backed-up water to reach a breaker.

### S27: plumb-main-drain-specialist.ar.json, warning block (last sentence)
Problem: addition
Old text: "وإذا وصل الارتداد إلى غرف المعيشة أو المقابلات الأرضية، فاعزل القاطع المتأثر بأمان واتصل بالمختصين فورًا."
New text: "وإذا وصل الارتداد إلى غرف المعيشة أو قرب المقابس الأرضية، فلا تدخل الماء؛ وافصل القاطع المتأثر فقط إن أمكن الوصول إليه من موضع جاف وآمن، وإلا فاتصل بكهربائي وبمختصي صرف مرخّصين فورًا."
Why: Addition A1 matching S26 (also fixes "المقابلات" to "المقابس").

### S28: plumb-gas-heater-commissioning-limits.en.json, block 1 body (last sentence)
Problem: addition
Old text: "Third, the manufacturer's installation and user instruction manuals (both left on site), together with a clear handover briefing showing every adult where the appliance gas valve, main outdoor gas valve, cold-water valve, and carbon monoxide alarm sit—and what to do if the alarm sounds."
New text: "Third, the manufacturer's installation and user instruction manuals (both left on site), together with a clear handover briefing showing every adult where the appliance gas valve, main outdoor gas valve, cold-water valve, and carbon monoxide alarm sit—and what to do if the alarm sounds. Test every alarm regularly according to its manufacturer's instructions and replace it when due; an alarm is only a backup warning, never a substitute for annual licensed servicing."
Why: Addition A2: HSE FAQ recommends CO alarms be installed/maintained per manufacturer instructions and are not a replacement for annual servicing; CDC also advises testing/replacing CO detectors per manufacturer.

### S29: plumb-gas-heater-commissioning-limits.ar.json, block 1 body (last sentence)
Problem: addition
Old text: "ثالثًا كتيّبا التركيب والاستخدام للمصنّع في الموقع، مع شرح تسليم واضح لكل بالغ يوضّح مواقع محبس غاز الجهاز والمحبس الرئيسي الخارجي ومحبس الماء البارد وكاشف أول أكسيد الكربون والتصرف المطلوب عند انطلاق الإنذار."
New text: "ثالثًا كتيّبا التركيب والاستخدام للمصنّع في الموقع، مع شرح تسليم واضح لكل بالغ يوضّح مواقع محبس غاز الجهاز والمحبس الرئيسي الخارجي ومحبس الماء البارد وكاشف أول أكسيد الكربون والتصرف المطلوب عند انطلاق الإنذار. واختبر كل كاشف بانتظام وفق تعليمات مصنّعه واستبدله عند انتهاء عمره؛ فالكاشف مجرد إنذار احتياطي لا يغني عن الخدمة السنوية المرخّصة."
Why: Addition A2 matching S28.

### S30: plumb-thermostatic-mixers.en.json, warning block
Problem: addition
Old text: "Always test water temperature carefully by hand before stepping under a shower after any cartridge cleaning or calibration, and verify that the physical scald-protection safety stop engages properly per the manufacturer instructions."
New text: "Before opening a mixer, isolate both feeds and let residual hot water cool; wear eye protection when handling scaled or cleaned cartridges. Always test water temperature carefully by hand before stepping under a shower after any cartridge cleaning or calibration, and verify that the physical scald-protection safety stop engages properly per the manufacturer instructions."
Why: Addition A3: prevents scalding from residual hot water and eye injury from trapped pressure or cleaning debris. Note: replace only the old first sentence; the rest of the warning follows unchanged.

### S31: plumb-thermostatic-mixers.ar.json, warning block
Problem: addition
Old text: "اختبر حرارة الماء بحذر بيدك دائمًا قبل الدخول تحت الدش بعد أي تنظيف أو معايرة للقلب، وتأكد من تعشيق زر الحماية المانع للحرق بصورة سليمة وفق تعليمات المصنّع."
New text: "قبل فتح الخلاط اعزل خطي التغذية واترك الماء الساخن المتبقي يبرد، وارتدِ نظارات واقية عند التعامل مع قلب متكلس أو بعد تنظيفه. اختبر حرارة الماء بحذر بيدك دائمًا قبل الدخول تحت الدش بعد أي تنظيف أو معايرة للقلب، وتأكد من تعشيق زر الحماية المانع للحرق بصورة سليمة وفق تعليمات المصنّع."
Why: Addition A3 matching S30; the rest of the warning follows unchanged.
