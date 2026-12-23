# Lesson tester findings, 37-lessons-electrical-3-4, agent pull request #18

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=18 task=37-lessons-electrical-3-4 head=e12465b288c5e4e5c311426cf0309cd28a72846f model=opencode-go/deepseek-v4.1-flash started=2026-12-23T17:26Z finished=2026-12-23T17:38Z queued=2026-12-23T17:26:25Z job_started=2026-12-23T17:26:32Z job_finished=2026-12-23T17:38:51Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=29 input=318042 output=23808 reasoning=67491 cache_read=5235968 cache_write=0 total=5645309 cost_usd=0 (plan reports no price)

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-22-37-lessons-electrical-3-4-1.md (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-cable-zones-drilling.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-cable-zones-drilling.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-commissioning-handover-pack.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-commissioning-handover-pack.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-distribution-upgrade-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-distribution-upgrade-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-earthing-bonding-overview.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-earthing-bonding-overview.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-emergency-response-plan.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-emergency-response-plan.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-fan-ventilation-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-fan-ventilation-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-intercom-access-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-intercom-access-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-lighting-design-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-lighting-design-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-lighting-switching-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-lighting-switching-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-load-balancing-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-load-balancing-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-maintenance-scheduling.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-maintenance-scheduling.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-overload-vs-short-vs-earth.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-overload-vs-short-vs-earth.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-protective-coordination.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-protective-coordination.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-reading-inspection-reports.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-reading-inspection-reports.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-room-layout-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-room-layout-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-smart-controls-compatibility.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-smart-controls-compatibility.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-solar-inverter-shutdown.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-solar-inverter-shutdown.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-structured-cabling-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-structured-cabling-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-testing-instruments-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-testing-instruments-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-three-phase-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-three-phase-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-why-licensing-exists.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-why-licensing-exists.en.json (added)

## Findings

# Lesson tester findings, sanad/37-lessons-electrical-3-4, round 1

## Summary
All 22 changed lessons (44 English and Arabic files) were read in full. The explanatory content is mostly careful, safety-first, and aligned with the syllabus, recaps and picture rules; I found no high-severity factual error, unsafe practice or critical action value with a unit. The main problem is the quiz rule: every lesson has at least one question (usually several) that can be answered from the options alone, with distractors that are jokes, unrelated parts or impossible effects. There is also a CO-alarm placement error, one Arabic omission of a safety step, and two small Arabic/English wording defects. These are medium problems, so the verdict is FAIL.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | content/academy/lessons/electrical/elec-cable-zones-drilling.en.json and .ar.json | quiz 2 (also 1, 4, 5) | q2 can be answered from the options because the other three are absurd (diagonal skirting-to-ceiling-rose route, installer free choice, skirting-only). q4's metal-hammer option and q5's low-battery borrowed-detector option are the same pattern. | Every wrong option should be a serious beginner misconception about cable routes/detectors, matched in length to the key. Draft S1/S2 for q2; apply the same test to 1, 4, 5. |
| 2 | medium | content/academy/lessons/electrical/elec-commissioning-handover-pack.en.json and .ar.json | quiz 1 (also 3, 5) | q1's wrong options are plainly silly (first draft has no legal value, as-built plans make tests unnecessary, utility needs monthly as-builts for the bill), so the answer is obvious from the options alone. q3/q5 repeat the pattern. | Wrong options should be plausible owner/contractor confusions about handover records. Draft S3/S4 for q1. |
| 3 | medium | content/academy/lessons/electrical/elec-distribution-upgrade-planning.en.json and .ar.json | quiz 2 (also 3, 4, 5) | q2's three wrong options each obviously lack signed test results, so the complete-document key is pickable without the lesson; q3's stored-dust/once-a-year/second-panel options are absurd. | Use realistic paperwork/access misconceptions with similar length and detail. Draft S5/S6 for q2. |
| 4 | medium | content/academy/lessons/electrical/elec-earthing-bonding-overview.en.json and .ar.json | quiz 5 (also 1-4) | q5's answer is the only serious response; drying the tap, switching off only the lamp, or taping the spout are obviously unsafe. q1-q4 also have only one plausible technical option. | Frame wrong options as real beliefs about earthing, bonding and shock symptoms. Draft S7/S8 for q5. |
| 5 | medium | content/academy/lessons/electrical/elec-emergency-response-plan.en.json and .ar.json | quiz 2 (also 1, 4) | q2 can be answered from options alone; "water only spoils the breakers", "works only if a great deal is poured", "safe on sockets but not panels" are weak/joke alternatives. q1 and q4 also use absurd actions. | Use serious misconceptions about water, extinguishers, shock rescue and evacuation. Draft S9/S10 for q2. |
| 6 | medium | content/academy/lessons/electrical/elec-fan-ventilation-planning.en.json and .ar.json | quiz 3 (also 1, 2, 4, 5) | q3's wrong options are impossible or unrelated (attic air too warm, fan pulls air back through same duct, room cools but steam still clears normally). q1, q4 and q5 also eliminate too easily. | Replace with plausible ventilation-control and airflow misconceptions. Draft S11/S12 for q3. |
| 7 | medium | content/academy/lessons/electrical/elec-generator-backfeed-danger.en.json and .ar.json | quiz 1 (also 2-5); Arabic q1 option 0 | q1 includes the impossible "home breaker sends one pulse to the street"; q2/q5 are common-sense safety answers; q3's "vibration loosens wires in a nearby panel" is absurd. The Arabic q1 option 0 also says transformers raise the returning current to a voltage ("ترفع المحولات التيار العائد إلى جهد") instead of stepping up the voltage. | Use plausible electrical misconceptions about transformer backfeed; correct the Arabic voltage wording. Draft S13/S14 replaces q1 in both languages. |
| 8 | medium | content/academy/lessons/electrical/elec-intercom-access-planning.en.json and .ar.json | quiz 3 (also 1, 2, 4, 5) | q3's distractors are unrelated/impossible (battery carries lifts, no rain hood needed because power is dry, signal cables may share mains conduit). q1-q5 mostly reduce to one serious option. | Use plausible misconceptions about backup supplies, weather seals, lock behavior and handover testing. Draft S15/S16 for q3. |
| 9 | medium | content/academy/lessons/electrical/elec-lighting-design-concepts.en.json and .ar.json | quiz 2 (also 1, 3, 4, 5) | q2's wrong options are absurd (lamps run cooler and turn bluish; insulation presses fittings down; LED fittings produce no heat). q1's "never bright enough" and q5's "one bare lamp matches both zones" repeat the weakness. | Use realistic beginner beliefs about heat clearance, glare, dimming and lighting layers. Draft S17/S18 for q2. |
| 10 | medium | content/academy/lessons/electrical/elec-lighting-switching-concepts.en.json and .ar.json | quiz 4 (also 5) | q4 offers an impossible recovery ("dimmable bulbs lose dimming after first evening") and an unrelated overload concern; q5's distractors (larger breaker, cannot use earth wires, same-brand-only lamps) are obviously wrong. | Use realistic LED/dimmer compatibility misconceptions. Draft S19/S20 for q4. |
| 11 | medium | content/academy/lessons/electrical/elec-load-balancing-concepts.en.json and .ar.json | quiz 3 (also 1, 4, 5) | q3's wrong options claim phases auto-divide via neutral or the meter moves load later, which are impossible; q1's "new copper handles double rating" and q5's "cold air lowers breaker trip current" are jokes. | Use plausible phase-balancing, diversity and load-schedule misconceptions. Draft S21/S22 for q3. |
| 12 | medium | content/academy/lessons/electrical/elec-maintenance-scheduling.en.json and .ar.json | quiz 4 (also 1-3) | q4's wrong options include "instruments measure dust and dirt" and "walk-throughs find every fault but law wants paper", which are not plausible beliefs; q1-q3 are similarly answerable by safety common sense. | Use realistic misconceptions about what visual checks and instrument tests can detect. Draft S23/S24 for q4. |
| 13 | medium | content/academy/lessons/electrical/elec-overload-vs-short-vs-earth.en.json and .ar.json | quiz 3 (also 4, 5) | q3's three wrong mechanisms are all impossible/unrelated (measures cable-jacket heat in the box, waits for static charge on casing, measures earth-rod resistance each start). q4/q5 likewise have only one serious option. | Use plausible beginner models of how an RCD detects earth leakage. Draft S25/S26 for q3. |
| 14 | medium | content/academy/lessons/electrical/elec-protective-coordination.en.json and .ar.json | quiz 5 (also 1) | q5's distractors describe a breaker, an RCD and a freezer backup rather than plausible SPD beliefs; q1's "wait until damp fitting has dried" is absurd. | Use plausible misconceptions about SPDs, RCBOs and shared RCDs. Draft S27/S28 for q5. |
| 15 | medium | content/academy/lessons/electrical/elec-reading-inspection-reports.en.json and .ar.json | quiz 2 (also 1, 3, 5) | q2 includes "a spare module slot closed with its proper blank cover", which is not even a report finding, and the other distractors are obviously improvements. q1/q5 are also guessable from the wording. | Use realistic improvements that an owner might misclassify as immediate danger. Draft S29/S30 for q2. |
| 16 | medium | content/academy/lessons/electrical/elec-room-layout-planning.en.json and .ar.json | quiz 1 (also 2-4) | q1's wrong options (owner runs cables alone, maps cable size, skips final tests) are absurd; q4's other positions are obviously poor. | Use plausible layout/appliance misconceptions. Draft S31/S32 for q1. |
| 17 | medium | content/academy/lessons/electrical/elec-smart-controls-compatibility.en.json and .ar.json | quiz 3 (also 1, 4, 5) | q3's "button strengthens wireless signal" is a joke; q4 has three options that are actually good practice rather than mistakes; q5's wall-temperature/moisture options are absurd. | Use plausible smart-control and radio/load misconceptions. Draft S33/S34 for q3. |
| 18 | medium | content/academy/lessons/electrical/elec-solar-inverter-shutdown.en.json and .ar.json | quiz 4 (also 1-3, 5) | q4 says DC passes through gloves while AC never can, and that DC cannot be switched; q2 says anti-islanding empties the battery or stops lightning; both are impossible/absurd. | Use realistic DC-arc and anti-islanding misconceptions. Draft S35/S36 for q4. |
| 19 | medium | content/academy/lessons/electrical/elec-structured-cabling-planning.en.json and .ar.json | quiz 3 (also 1, 2, 4, 5) | q3 says a kinked data cable can set plaster on fire or recover after weeks; q2's looped-cable/repeater options are weak. | Use plausible cabling-installation and signal-integrity misconceptions. Draft S37/S38 for q3. |
| 20 | medium | content/academy/lessons/electrical/elec-testing-instruments-concepts.en.json and .ar.json | quiz 3 | The question asks which instrument is "specifically designed to detect ... insulation", so the option naming an insulation resistance tester gives away the answer; the other choices are obvious wrong roles. | Keep the concept but make distractors plausible instrument/setup mistakes of similar length. Draft S39/S40 for q3. |
| 21 | medium | content/academy/lessons/electrical/elec-three-phase-awareness.en.json and .ar.json | quiz 1 (also q5) | q1's options "safer so no earthing", "lower voltage suits dusty places" and "no overload breakers" are absurd; q5's pop/burnt-smell answer is safety common sense. | Use plausible beginner misconceptions about three-phase motors and supplies. Draft S41/S42 for q1. |
| 22 | medium | content/academy/lessons/electrical/elec-why-licensing-exists.en.json and .ar.json | quiz 1 (also 2-4) | q1's wrong options (breakers ignore first weeks, new copper makes loose screw harmless, switches tested without power) are absurd; q2-q4 have the same one-serious-option pattern. | Use realistic owner/contractor misunderstandings about latent defects and licensing. Draft S43/S44 for q1. |
| 23 | medium | content/academy/lessons/electrical/elec-generator-backfeed-danger.en.json (and .ar.json) | text block "Approved transfer switches..." and exercise step 4 | English tells readers to fit CO alarms "inside sleeping areas"; CPSC recommends every level and outside sleeping areas, and CDC says near every sleeping area. The Arabic says near sleeping areas but omits every level. | Put alarms on every level and outside sleeping areas in both languages. Drafts S45-S48. Source: https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center and https://www.cdc.gov/carbon-monoxide/about/index.html |
| 24 | medium | content/academy/lessons/electrical/elec-maintenance-scheduling.ar.json | text block "Organising external visual checks..." | Arabic omits the English safety step "leave power safe as guided" after a failed RCD test button; it only says to record it and call an electrician. | Add "واترك الطاقة في وضع آمن وفق التعليمات" so the Arabic matches the English safety meaning. Draft S49. |
| 25 | low | content/academy/lessons/electrical/elec-room-layout-planning.ar.json | quiz 4 option 3 | "على ارتفاع مقابس القوابس الجانبية نفسه" is garbled Arabic (sockets of the side plugs); English says bedside plug sockets. | Replace with "على ارتفاع مقابس السرير الجانبية نفسه". Draft S50. |
| 26 | low | content/academy/lessons/electrical/elec-structured-cabling-planning.en.json | text block "Labelling, spare pull space..." | "pinching a gentle corner inside conduit flattens the internal geometry" says the opposite of the surrounding advice; the problem is a tight/sharp corner. Arabic already says "الزاوية الضيقة". | Change "gentle corner" to "tight corner". Draft S51. |

## Quiz answered blind
All 22 lessons: 5 questions answered blind each, 5/5 matched the key (110/110 total). No answer mismatches, no question with two equally right options, and every key is stated in its lesson text. The problems above are option-wording/guessability problems rather than wrong keys.

- elec-cable-zones-drilling: 5/5 matched
- elec-commissioning-handover-pack: 5/5 matched
- elec-distribution-upgrade-planning: 5/5 matched
- elec-earthing-bonding-overview: 5/5 matched
- elec-emergency-response-plan: 5/5 matched
- elec-fan-ventilation-planning: 5/5 matched
- elec-generator-backfeed-danger: 5/5 matched
- elec-intercom-access-planning: 5/5 matched
- elec-lighting-design-concepts: 5/5 matched
- elec-lighting-switching-concepts: 5/5 matched
- elec-load-balancing-concepts: 5/5 matched
- elec-maintenance-scheduling: 5/5 matched
- elec-overload-vs-short-vs-earth: 5/5 matched
- elec-protective-coordination: 5/5 matched
- elec-reading-inspection-reports: 5/5 matched
- elec-room-layout-planning: 5/5 matched
- elec-smart-controls-compatibility: 5/5 matched
- elec-solar-inverter-shutdown: 5/5 matched
- elec-structured-cabling-planning: 5/5 matched
- elec-testing-instruments-concepts: 5/5 matched
- elec-three-phase-awareness: 5/5 matched
- elec-why-licensing-exists: 5/5 matched

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | elec-generator-backfeed-danger, text 1 and diagram | Backfeeding through a service transformer can energise utility distribution lines; double-ended male cords are prohibited; transfer switch/interlock prevents it | confirmed | https://en.wikipedia.org/wiki/Backfeeding — a transformer operates in both directions, unintentional generator backfeed can energise the distribution line, and double-ended power cords are illegal under NEC |
| 2 | elec-solar-inverter-shutdown, text 1 and quiz 2 | Grid-tied solar inverters use anti-islanding protection to stop exporting to a dead grid | confirmed | https://en.wikipedia.org/wiki/Islanding — grid-tied solar inverters are generally required to have automatic anti-islanding circuitry, and unintentional islands can shock line workers |
| 3 | elec-generator-backfeed-danger, warning/text 2 | Portable generators produce deadly CO; never run indoors/garage even with doors or windows open; run outside far from windows, doors and vents | confirmed | https://www.cdc.gov/carbon-monoxide/about/index.html — never use a generator inside home or garage, even with doors/windows open; use more than 20 feet from windows, doors and vents. https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center — same guidance and alarms on every level and outside sleeping areas |
| 4 | elec-generator-backfeed-danger, text 2/exercise 4 | CO alarms should be installed inside sleeping areas | wrong (too narrow) | https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center — install CO alarms on every level of the home and outside sleeping areas; CDC says near every sleeping area |
| 5 | elec-emergency-response-plan, text 1/warning | Shock can stop heart/breathing and cause deep burns; a victim may be unable to let go; CPR after power is off and medical review needed | confirmed | https://www.hse.gov.uk/electricity/injuries.htm — electric shock can stop the heart, prevent breathing, cause muscle spasms that prevent letting go, and deep burns. https://www.hse.gov.uk/electricity/faq.htm — isolation and proving dead |
| 6 | elec-emergency-response-plan, text 1 | Never pour water or foam on energised electrical equipment; use an electrical-rated extinguisher (dry powder or CO2) if trained | confirmed | https://en.wikipedia.org/wiki/Fire_extinguisher — water-based extinguishers cannot be used safely on energised electrical fires; CO2 and dry powder carry electrical-fire ratings |
| 7 | elec-overload-vs-short-vs-earth, text 2; elec-protective-coordination, text 1 | RCD compares line and neutral current imbalance; RCBO combines overcurrent and residual-current protection; an MCB does not detect small earth leakage | confirmed | https://en.wikipedia.org/wiki/Residual-current_device — RCD trips on line/neutral imbalance, does not detect overload or line-neutral short circuits, and RCBO combines both functions |
| 8 | elec-maintenance-scheduling, text 1 and diagram | RCD test button should be pressed regularly and a failure to trip requires removal from use / electrician | confirmed | https://www.hse.gov.uk/electricity/faq.htm — RCDs should be regularly tested by pressing the test button and making sure they trip; faulty or inoperative RCDs should be removed from use |
| 9 | elec-three-phase-awareness, text 3 and quiz 2 | Line-to-line voltage is substantially higher than phase-to-neutral; swapping two phases reverses motor rotation; a lost neutral can shift damaging overvoltage across single-phase loads | confirmed | https://en.wikipedia.org/wiki/Three-phase_electric_power — line-to-line voltage is √3 times line-to-neutral; reversing two phases reverses a three-phase motor; a broken neutral lets phase voltages shift up to line-to-line |
| 10 | elec-lighting-switching-concepts, text 1 and diagram | Two-way switching uses two travellers/strappers; an intermediate switch crosses or passes the travellers for three or more control points | confirmed | https://en.wikipedia.org/wiki/Multiway_switching — SPDT switches connected by travellers/strappers, intermediate switches cross or pass the pair to control from three or more locations |
| 11 | elec-lighting-switching-concepts, text 2 | Trailing-edge dimmers chop the falling side of the wave and can buzz with certain loads; LED dimming needs compatible hardware | confirmed in part | https://en.wikipedia.org/wiki/Dimmer — trailing-edge dimmers use IGBTs to chop the falling side; dimmers can buzz from inductor switching; LEDs need suitable dimming control |
| 12 | elec-testing-instruments-concepts, text 1 and quiz 1 | A clamp meter must encircle one conductor; around a complete two-conductor cable the opposing currents cancel and read near zero | confirmed | https://en.wikipedia.org/wiki/Current_clamp — a clamp around a two-conductor cable reads net zero because the same current flows down one conductor and back the other |
| 13 | elec-testing-instruments-concepts, text 1 | An insulation resistance tester applies high controlled DC test voltage to dead isolated cables | confirmed | https://en.wikipedia.org/wiki/Megohmmeter — megohmmeters provide high DC voltages (commonly 500 V to several kV) to test insulation resistance |
| 14 | elec-cable-zones-drilling, text 2 and warning | Detectors have blind spots; a silent reading is not proof a wall is empty; stop and use a licensed electrician if unsure | confirmed | https://www.hse.gov.uk/electricity/faq.htm — socket testers can miss certain faults and indicate safe when not; installation testing requires a competent person |
| 15 | elec-earthing-bonding-overview, text 1 and warning | Protective earth and bonding conduct fault current / equalise potential; never remove clamps; local codes vary | confirmed in part | https://en.wikipedia.org/wiki/Residual-current_device — protective conductors and earth paths are safety-critical and RCDs do not remove the need for them; regional code variations are explicitly acknowledged in the lesson |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | elec-maintenance-scheduling.en.json and .ar.json, text block "Organising external visual checks..." | Warn that pressing an RCD test button deliberately cuts power to the protected circuits, so warn the household first and avoid testing while essential equipment (freezer, medical device) is running. | Useful beginner expectation and avoids accidental loss of essential loads; HSE says the test button should be pressed and should trip the RCD (https://www.hse.gov.uk/electricity/faq.htm). Drafts S52/S53. |

## Questions for the supervisor
- The text calls a shared RCD bank "often called split-load"; in some regions split-load means separate RCD/unprotected banks rather than one shared RCD. It may be worth checking regional terminology before publication.
- Fan placement "above the steam source across from the doorway" is presented as general best practice; local codes and manufacturer instructions vary. No unsafe advice seen, but the wording could be checked during localization.
- Exact solar warning-sign/isolator locations and generator clearance distances are country-specific; the lessons defer to national codes/manuals, which is appropriate, but the supervisor may decide how explicit that should be.
- The Arabic cable-zones lesson omits the English phrase about holding the free hand flat on the wall only when the detector instructions recommend it; not flagged as a problem because the core warning remains, but worth a parity check.

## Lessons read
- elec-cable-zones-drilling (en + ar): read in full
- elec-commissioning-handover-pack (en + ar): read in full
- elec-distribution-upgrade-planning (en + ar): read in full
- elec-earthing-bonding-overview (en + ar): read in full
- elec-emergency-response-plan (en + ar): read in full
- elec-fan-ventilation-planning (en + ar): read in full
- elec-generator-backfeed-danger (en + ar): read in full
- elec-intercom-access-planning (en + ar): read in full
- elec-lighting-design-concepts (en + ar): read in full
- elec-lighting-switching-concepts (en + ar): read in full
- elec-load-balancing-concepts (en + ar): read in full
- elec-maintenance-scheduling (en + ar): read in full
- elec-overload-vs-short-vs-earth (en + ar): read in full
- elec-protective-coordination (en + ar): read in full
- elec-reading-inspection-reports (en + ar): read in full
- elec-room-layout-planning (en + ar): read in full
- elec-smart-controls-compatibility (en + ar): read in full
- elec-solar-inverter-shutdown (en + ar): read in full
- elec-structured-cabling-planning (en + ar): read in full
- elec-testing-instruments-concepts (en + ar): read in full
- elec-three-phase-awareness (en + ar): read in full
- elec-why-licensing-exists (en + ar): read in full

## Lessons not read
none

## Checks not run
No shell commands were run, as required. The supervisor should still run the content and quiz-balance checks for the field after applying drafts.

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes for 37-lessons-electrical-3-4

### S1: projects/sanad/product/content/academy/lessons/electrical/elec-cable-zones-drilling.en.json, quiz 2 options
Problem: P1
Old text:
```json
      "options": [
        "Vertically and horizontally aligned with visible switches, sockets, and edges",
        "Diagonally from the lowest skirting corner straight to the central ceiling rose",
        "Wherever the route is shortest, because standards leave the path to the installer",
        "Strictly along the bottom baseboard leaving upper wall surfaces completely empty"
      ],
```
New text:
```json
      "options": [
        "Inside straight vertical and horizontal bands aligned with visible switches and edges",
        "Along diagonal paths between corners, because diagonals use the shortest cable",
        "Wherever the installer chooses, since standards leave cable routes unrestricted",
        "Only inside the bottom skirting band, leaving upper wall surfaces completely empty"
      ],
```
Why: Removes absurd distractors and gives serious beginner misconceptions with similar length; answer stays at index 0 (owner quiz rule, 20 December 2026).

### S2: projects/sanad/product/content/academy/lessons/electrical/elec-cable-zones-drilling.ar.json, quiz 2 options
Problem: P1
Old text:
```json
      "options": [
        "رأسيًا وأفقيًا بمحاذاة المفاتيح والمقابس الظاهرة وحواف الجدار والسقف",
        "بشكل مائل مباشر من زاوية الوزرة السفلية نحو وردة السقف في الوسط",
        "حيث يكون المسار أقصر لأن المعايير تترك الطريق لاختيار المنفّذ",
        "على امتداد الوزرة السفلية فقط تاركةً أعلى الجدار خاليًا كليًا دائمًا"
      ],
```
New text:
```json
      "options": [
        "داخل أشرطة مستقيمة رأسية وأفقية بمحاذاة المفاتيح الظاهرة وحواف الجدار",
        "على مسارات قطرية بين الزوايا لأن المسار القطري يستهلك كابلًا أقصر",
        "حيث يختار المنفّذ لأن المعايير تترك مسارات الكابلات بلا قيود",
        "داخل شريط الوزرة السفلي فقط مع إبقاء أعلى الجدار خاليًا تمامًا"
      ],
```
Why: Arabic mirrors the new English distractors in the same order and keeps the key at index 0.

### S3: projects/sanad/product/content/academy/lessons/electrical/elec-commissioning-handover-pack.en.json, quiz 1 options
Problem: P2
Old text:
```json
      "options": [
        "The first draft has no legal value at all once the final invoice has been paid",
        "As-built plans make the signed test certificates unnecessary afterwards",
        "Site changes often shift conduits and boxes away from original draft spots",
        "The utility needs them each month to calculate the electricity bill"
      ],
```
New text:
```json
      "options": [
        "The first draft remains legally valid, so as-built drawings are only a courtesy",
        "As-built drawings remove the need for signed electrical test certificates",
        "Site adjustments often move conduits and boxes away from the original draft",
        "The utility needs monthly as-built updates to calculate the electricity bill"
      ],
```
Why: Turns joke absolutist statements into plausible document misconceptions; key stays at index 2.

### S4: projects/sanad/product/content/academy/lessons/electrical/elec-commissioning-handover-pack.ar.json, quiz 1 options
Problem: P2
Old text:
```json
      "options": [
        "تفقد المسودة الأولى قيمتها القانونية بعد سداد الفاتورة الأخيرة كاملة",
        "تغني المخططات النهائية عن شهادات الفحص الموقّعة بعد ذلك",
        "كثيرًا ما تُغيّر تعديلات الموقع مواقع المواسير والعلب عن المسودة",
        "تحتاجها شركة الكهرباء شهريًا لحساب فاتورة الاستهلاك"
      ],
```
New text:
```json
      "options": [
        "تبقى المسودة الأولى صالحة قانونيًا فالمخططات النهائية مجرد مجاملة",
        "تغني المخططات النهائية عن شهادات الفحص الكهربائي الموقّعة",
        "كثيرًا ما تنقل تعديلات الموقع المواسير والعلب بعيدًا عن المسودة",
        "تحتاج شركة الكهرباء تحديث المخططات شهريًا لحساب فاتورة الاستهلاك"
      ],
```
Why: Arabic matches the revised English options, same order and key index 2.

### S5: projects/sanad/product/content/academy/lessons/electrical/elec-distribution-upgrade-planning.en.json, quiz 2 options
Problem: P3
Old text:
```json
      "options": [
        "A pre-work panel layout sketch drafted before work began with no test data",
        "A hardware store invoice listing breaker counts without any signed results",
        "An older utility invoice plus a promise to label circuits next month later",
        "Permanent legends, utility sign-off where required, and signed test sheets"
      ],
```
New text:
```json
      "options": [
        "A pre-work panel sketch plus a verbal promise that all circuits will be labelled correctly",
        "A supplier invoice listing breaker counts with an unsigned note that tests looked fine",
        "An older utility bill plus a promise to add the missing circuit schedule next month",
        "Permanent legends, utility sign-off where required, and signed measured test sheets"
      ],
```
Why: Keeps key at index 3 while making each wrong option a more plausible near-complete paperwork set; owner quiz rule.

### S6: projects/sanad/product/content/academy/lessons/electrical/elec-distribution-upgrade-planning.ar.json, quiz 2 options
Problem: P3
Old text:
```json
      "options": [
        "مخطط مبدئي لتوزيع اللوحة أُعد قبل العمل دون أي بيانات قياس فعلية",
        "فاتورة محل مواد كهربائية تذكر عدد القواطع دون نتائج فحص موقّعة",
        "فاتورة كهرباء قديمة مع وعد شفهي بترقيم الدوائر في الشهر القادم",
        "جدول دوائر وموافقة شركة الكهرباء عند اللزوم وسجلات فحص موقّعة"
      ],
```
New text:
```json
      "options": [
        "مخطط مبدئي للوحة مع وعد شفهي بترقيم جميع الدوائر لاحقًا",
        "فاتورة مورّد تذكر عدد القواطع مع ملاحظة غير موقّعة بنجاح الاختبارات",
        "فاتورة كهرباء قديمة مع وعد بإضافة جدول الدوائر المفقود الشهر القادم",
        "جداول دائرية دائمة وموافقة الشركة عند اللزوم وسجلات قياس موقّعة"
      ],
```
Why: Arabic tracks the revised English options with the answer still at index 3.

### S7: projects/sanad/product/content/academy/lessons/electrical/elec-earthing-bonding-overview.en.json, quiz 5 options
Problem: P4
Old text:
```json
      "options": [
        "Dry the tap handle thoroughly and wait until the scheduled yearly service check",
        "Switch off only the bathroom lamp plate and continue running the machine gently",
        "Wrap dry insulating tape around the tap spout so bare skin avoids touching chrome",
        "Stop touching the area and call a licensed electrician to investigate"
      ],
```
New text:
```json
      "options": [
        "Dry the tap handle thoroughly and wait until the next scheduled annual service visit",
        "Switch off only the bathroom lamp plate and keep the washing machine running gently for now",
        "Wrap dry insulating tape around the tap spout so bare skin avoids touching the chrome surface",
        "Stop touching the area at once and call a licensed electrician to investigate the tingle"
      ],
```
Why: Balances option detail/length and keeps the same correct safety action at index 3.

### S8: projects/sanad/product/content/academy/lessons/electrical/elec-earthing-bonding-overview.ar.json, quiz 5 options
Problem: P4
Old text:
```json
      "options": [
        "تجفيف مقبض الصنبور جيدًا والانتظار حتى موعد الفحص السنوي المجدول",
        "إطفاء مفتاح إنارة الحمام فقط مع الاستمرار في تشغيل الغسالة بهدوء",
        "لف شريط بلاستيكي جاف حول فوهة الصنبور لمنع الجلد من لمس المعدن",
        "التوقف عن لمس المكان فورًا واستدعاء كهربائي مرخّص لفحص العطل"
      ],
```
New text:
```json
      "options": [
        "تجفيف مقبض الصنبور جيدًا والانتظار حتى موعد الفحص السنوي التالي",
        "إطفاء مفتاح إنارة الحمام فقط مع إبقاء الغسالة تعمل بهدوء الآن",
        "لف شريط عازل جاف حول فوهة الصنبور لمنع ملامسة الجلد للكروم",
        "التوقف فورًا عن لمس المكان واستدعاء كهربائي مرخّص لفحص الوخزة"
      ],
```
Why: Arabic matches the revised English wording and keeps answer index 3.

### S9: projects/sanad/product/content/academy/lessons/electrical/elec-emergency-response-plan.en.json, quiz 2 options
Problem: P5
Old text:
```json
      "options": [
        "Water only spoils the breakers, which are expensive to replace later",
        "Water conducts shock current back toward you and intensifies arcing",
        "Water works only if a great deal of it is poured on at one time",
        "Water is safe on sockets, but it must never be used on panels"
      ],
```
New text:
```json
      "options": [
        "Water flowing over the breakers ruins them and makes replacement much more costly",
        "Water conducts shock current back toward you and intensifies the electrical arc",
        "Water only smothers flames properly when it reaches the hottest burning part",
        "Water is safe on wall sockets but should never be used on breaker panels"
      ],
```
Why: Replaces weak distractors with plausible misconceptions while keeping the correct answer at index 1.

### S10: projects/sanad/product/content/academy/lessons/electrical/elec-emergency-response-plan.ar.json, quiz 2 options
Problem: P5
Old text:
```json
      "options": [
        "يتلف الماء القواطع فقط واستبدالها مكلف لاحقًا",
        "يوصّل الماء تيار الصدمة عائدًا نحوك ويضاعف شدة القوس الكهربائي",
        "لا ينفع الماء إلا إذا سُكبت منه كمية كبيرة دفعة واحدة",
        "الماء آمن على المقابس لكنه ممنوع على لوحات القواطع وحدها"
      ],
```
New text:
```json
      "options": [
        "يتلف الماء المتدفق على القواطع ويجعل استبدالها لاحقًا أكثر تكلفة",
        "يوصّل الماء تيار الصدمة عائدًا نحوك ويضاعف شدة القوس الكهربائي",
        "لا يخمد الماء اللهب جيدًا إلا عند وصوله إلى أشد الأجزاء اشتعالًا",
        "الماء آمن على المقابس الجدارية لكنه ممنوع على لوحات القواطع"
      ],
```
Why: Arabic matches revised options in the same order, answer stays index 1.

### S11: projects/sanad/product/content/academy/lessons/electrical/elec-fan-ventilation-planning.en.json, quiz 3 options
Problem: P6
Old text:
```json
      "options": [
        "The fan clears steam faster, because no warm air can escape by the door",
        "Nothing changes, because the fan pulls its air back through the duct",
        "Lack of replacement air starves the fan, raising noise and weakening extraction",
        "The room cools down, but the steam still clears at the normal speed"
      ],
```
New text:
```json
      "options": [
        "The fan clears steam faster because warm air can no longer escape through the door",
        "The fan speed rises automatically, because the duct returns less air to the room",
        "Lack of replacement air loads the fan, raising its noise and weakening extraction",
        "The room cools down, while steam still clears at the normal speed as before"
      ],
```
Why: Makes distractors credible airflow beliefs with similar length; correct answer remains index 2.

### S12: projects/sanad/product/content/academy/lessons/electrical/elec-fan-ventilation-planning.ar.json, quiz 3 options
Problem: P6
Old text:
```json
      "options": [
        "يزيل الشفاط البخار أسرع لأن الهواء الدافئ لا يخرج من تحت باب الحمام",
        "لا يتغير شيء لأن الشفاط يستعيد هواءه عبر القناة نفسها",
        "يخنق غياب الهواء البديل الشفاط فيرتفع الضجيج ويضعف السحب كثيرًا",
        "تبرد الغرفة لكن البخار يزول بالسرعة المعتادة نفسها"
      ],
```
New text:
```json
      "options": [
        "يزيل الشفاط البخار أسرع لأن الهواء الدافئ لا يخرج من تحت الباب",
        "تزيد سرعة الشفاط تلقائيًا لأن القناة تعيد هواءً أقل إلى الغرفة",
        "يخنق نقص الهواء البديل الشفاط فيرتفع ضجيجُه ويضعف سحبُه كثيرًا",
        "تبرد الغرفة بينما يزول البخار بالسرعة المعتادة نفسها كما قبل"
      ],
```
Why: Arabic matches revised English options and retains answer index 2.

### S13: projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.en.json, quiz 1 options
Problem: P7
Old text:
```json
      "options": [
        "Transformers step reverse current back up to lethal overhead line voltage",
        "Generator voltage runs along the line unchanged and is higher than the grid's",
        "The generator adds its current to a grid supply that is still flowing there",
        "The home breaker trips and sends one strong pulse of current to the street"
      ],
```
New text:
```json
      "options": [
        "Transformers can step the reverse current back up to lethal overhead distribution voltage",
        "Generator voltage travels unchanged along the street line and exceeds the grid voltage",
        "The generator adds its current to a grid supply that is still flowing through the street",
        "The neutral wire carries the generator output back to the transformer on its own"
      ],
```
Why: Removes the impossible surge-pulse option and balances plausible backfeed misconceptions; key remains index 0.

### S14: projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.ar.json, quiz 1 options
Problem: P7
Old text:
```json
      "options": [
        "ترفع المحولات التيار العائد إلى جهد خطوط التوزيع الهوائية القاتل",
        "يسري جهد المولد على الخط كما هو وهو أعلى من جهد الشبكة أصلًا بكثير",
        "يُضاف تيار المولد إلى تغذية الشبكة التي ما تزال تسري هناك",
        "يفصل قاطع المنزل فيرسل نبضة تيار قوية واحدة نحو الشارع"
      ],
```
New text:
```json
      "options": [
        "ترفع المحولات جهد التيار العائد إلى جهد خطوط التوزيع الهوائية القاتل",
        "يسري جهد المولد على الخط كما هو ويتجاوز جهد الشبكة الكهربائية",
        "يُضاف تيار المولد إلى تغذية الشبكة التي ما تزال تسري في الشارع",
        "ينقل سلك المحايد خرج المولد وحده عائدًا إلى محول الشارع"
      ],
```
Why: Fixes the current/voltage mistranslation in option 0 and matches the revised English distractors; answer stays index 0.

### S15: projects/sanad/product/content/academy/lessons/electrical/elec-intercom-access-planning.en.json, quiz 3 options
Problem: P8
Old text:
```json
      "options": [
        "The battery can then also carry the building's lifts during an outage",
        "Systems stay reliable in brief outages and avoid heat or damp failure",
        "Outdoor panels then need no rain hood, because their power stays dry",
        "Signal cables may then safely share one conduit with the mains cables"
      ],
```
New text:
```json
      "options": [
        "The battery can then also carry the building's lifts during an outage",
        "Systems stay reliable through brief outages and avoid heat or damp failure",
        "Outdoor panels then need no rain hood, because their power supply stays dry",
        "Signal cables may then safely share one conduit with the mains cables"
      ],
```
Why: Keeps the key at index 1 and slightly balances length/detail; the remaining distractors are plausible intercom-integration confusions.

### S16: projects/sanad/product/content/academy/lessons/electrical/elec-intercom-access-planning.ar.json, quiz 3 options
Problem: P8
Old text:
```json
      "options": [
        "تستطيع البطارية عندها تشغيل مصاعد المبنى أيضًا أثناء الانقطاع",
        "يستقر النظام أثناء الانقطاعات القصيرة بعيدًا عن الحرارة والرطوبة",
        "لا تحتاج اللوحات الخارجية عندها إلى مظلة مطر لأن تغذيتها جافة",
        "يمكن عندها تمرير كابلات الإشارة والكهرباء في ماسورة واحدة بأمان"
      ],
```
New text:
```json
      "options": [
        "تستطيع البطارية عندها تشغيل مصاعد المبنى أيضًا أثناء الانقطاع",
        "يبقى النظام موثوقًا في الانقطاعات القصيرة ويتجنب الحرارة والرطوبة",
        "تستغني اللوحات الخارجية عن مظلة المطر لأن مزودها يبقى جافًا",
        "يمكن تمرير كابلات الإشارة مع الكهرباء في ماسورة واحدة بأمان"
      ],
```
Why: Arabic matches revised English options and keeps answer index 1.

### S17: projects/sanad/product/content/academy/lessons/electrical/elec-lighting-design-concepts.en.json, quiz 2 options
Problem: P9
Old text:
```json
      "options": [
        "The lamps run cooler, so their light becomes weaker and more bluish",
        "Trapped heat causes overheating, fire hazard, and early driver burnout",
        "The insulation presses on the fittings until they drop from the ceiling",
        "Nothing happens to the lamps, because LED fittings give off no heat"
      ],
```
New text:
```json
      "options": [
        "The lamps run cooler, so their light becomes weaker and shifts toward blue",
        "Trapped heat causes overheating, serious fire hazard, and early driver burnout",
        "The insulation presses on the fittings until they drop from the ceiling",
        "Nothing happens to the lamps, because LED fittings give off almost no heat"
      ],
```
Why: Keeps answer at index 1 and balances option length with plausible insulation/heat misconceptions.

### S18: projects/sanad/product/content/academy/lessons/electrical/elec-lighting-design-concepts.ar.json, quiz 2 options
Problem: P9
Old text:
```json
      "options": [
        "تبرد المصابيح أكثر من اللازم فيضعف ضوؤها ويميل تدريجيًا إلى الزرقة",
        "تحبس الحرارة فتسبب فرط سخونة وخطر حريق وتلفًا مبكرًا للمحول",
        "يضغط العزل على المصابيح حتى تسقط من السقف مع الوقت",
        "لا يحدث شيء للمصابيح لأن وحدات الليد لا تصدر أي حرارة"
      ],
```
New text:
```json
      "options": [
        "تبرد المصابيح أكثر من اللازم فيضعف ضوؤها ويميل تدريجيًا إلى الزرقة",
        "تحبس الحرارة فتسبب فرط سخونة وخطر حريق كبير وتلفًا مبكرًا للمحول",
        "يضغط العزل على المصابيح حتى تسقط من السقف مع الوقت",
        "لا يحدث شيء للمصابيح لأن وحدات الليد لا تصدر حرارة تقريبًا"
      ],
```
Why: Arabic tracks revised English options, answer remains index 1.

### S19: projects/sanad/product/content/academy/lessons/electrical/elec-lighting-switching-concepts.en.json, quiz 4 options
Problem: P10
Old text:
```json
      "options": [
        "Ordinary bulbs stay at full brightness, so uneven light is the only problem",
        "The mixed bulbs use more power than the chandelier's cable can carry",
        "Non-dimmable drivers can flicker, overheat, fail early, or destabilise the dimmer",
        "The dimmable bulbs lose their dimming for good after the first evening"
      ],
```
New text:
```json
      "options": [
        "The non-dimmable lamps stay at full brightness, so uneven light is the only issue",
        "The mixed lamps together draw more power than the chandelier cable can carry",
        "Non-dimmable drivers can flicker, overheat, fail early, or destabilise the dimmer",
        "The dimmer treats the whole group as non-dimmable and simply ignores the control"
      ],
```
Why: Replaces the impossible first-evening option with a plausible dimmer misconception; key remains index 2.

### S20: projects/sanad/product/content/academy/lessons/electrical/elec-lighting-switching-concepts.ar.json, quiz 4 options
Problem: P10
Old text:
```json
      "options": [
        "تبقى المصابيح العادية بسطوع كامل فالمشكلة الوحيدة هي تفاوت الضوء",
        "تستهلك المصابيح المختلطة طاقة تفوق ما يتحمله كابل الثريا",
        "قد تومض المحولات غير القابلة للتخفيت أو تسخن أو تتلف وتُربك عمل المخفت",
        "تفقد المصابيح القابلة للتخفيت هذه الخاصية نهائيًا بعد أول ليلة"
      ],
```
New text:
```json
      "options": [
        "تبقى المصابيح غير القابلة للتخفيت بسطوع كامل فالمشكلة تفاوت الإضاءة فقط",
        "تسحب المصابيح المختلطة معًا طاقة أكبر مما يتحمله كابل الثريا",
        "قد تومض المحولات غير القابلة للتخفيت أو تسخن أو تتلف وتُربك عمل المخفت",
        "يعامل المخفت المجموعة كلها كمصباح غير قابل للتخفيت ويتجاهل التحكم"
      ],
```
Why: Arabic matches the revised English distractors and retains answer index 2.

### S21: projects/sanad/product/content/academy/lessons/electrical/elec-load-balancing-concepts.en.json, quiz 3 options
Problem: P11
Old text:
```json
      "options": [
        "All three phases divide the surplus demand evenly through neutral automatically",
        "Nothing changes, as long as the total stays below the limit of the supply",
        "That crowded phase trips and heats while the other two phases sit underused",
        "The utility meter moves part of the load to the other phases after a while"
      ],
```
New text:
```json
      "options": [
        "The three phases balance the surplus automatically through the common neutral",
        "Nothing changes as long as total demand stays below the supply's overall limit",
        "That crowded phase overheats and trips while the other two phases remain underused",
        "The connected loads shift themselves onto the cooler phases through the neutral"
      ],
```
Why: Replaces impossible automatic phase redistribution with plausible technical misconceptions; answer remains index 2.

### S22: projects/sanad/product/content/academy/lessons/electrical/elec-load-balancing-concepts.ar.json, quiz 3 options
Problem: P11
Old text:
```json
      "options": [
        "تقسّم الأطوار الثلاثة الطلب الزائد بالتساوي عبر المحايد تلقائيًا",
        "لا يتغير شيء ما دام المجموع أقل من حد التغذية الكلي",
        "يسخن الطور المزدحم ويفصل بينما يبقى الطوران الآخران شبه خاليين",
        "ينقل عداد الشركة جزءًا من الحمل إلى الطورين الآخرين بعد مدة"
      ],
```
New text:
```json
      "options": [
        "توزّع الأطوار الثلاثة الفائض تلقائيًا عبر المحايد المشترك",
        "لا يتغير شيء ما دام الطلب الكلي أقل من حد التغذية الإجمالي",
        "يسخن الطور المزدحم ويفصل بينما يبقى الطوران الآخران شبه خاليين",
        "تنقل الأحمال نفسها تلقائيًا إلى الأطوار الأبرد عبر المحايد"
      ],
```
Why: Arabic reflects revised English options and keeps answer index 2.

### S23: projects/sanad/product/content/academy/lessons/electrical/elec-maintenance-scheduling.en.json, quiz 4 options
Problem: P12
Old text:
```json
      "options": [
        "Owners cannot tell a cracked plate from a sound one without training",
        "Instruments measure dust and dirt, which the eye cannot judge properly",
        "Hidden wear, loose joints, and earth faults remain invisible outside",
        "Walk-throughs find every fault, but the law still asks for a stamped paper"
      ],
```
New text:
```json
      "options": [
        "Owners cannot reliably judge insulation resistance or earth-loop values by looking",
        "Instruments detect dust and dirt that the eye cannot judge from a distance",
        "Hidden wear, loose joints, and earth faults remain invisible behind closed covers",
        "Visual checks only find faults after they have already caused smoke or shock"
      ],
```
Why: Makes distractors serious misconceptions about visual vs instrument testing; key remains index 2.

### S24: projects/sanad/product/content/academy/lessons/electrical/elec-maintenance-scheduling.ar.json, quiz 4 options
Problem: P12
Old text:
```json
      "options": [
        "لا يميز المالك غطاءً متشققًا من غطاء سليم دون تدريب",
        "تقيس الأجهزة الغبار والأوساخ التي لا تقدّرها العين جيدًا من الخارج",
        "تبقى تآكلات العزل والوصلات المرتخية وأعطال التأريض مخفيةً بالداخل",
        "تكشف الجولات كل الأعطال لكن القانون يطلب ورقة مختومة"
      ],
```
New text:
```json
      "options": [
        "لا يستطيع المالك تقدير مقاومة العزل أو حلقة التأريض بالنظر وحده",
        "تكشف الأجهزة الغبار والأوساخ التي لا تميزها العين من بعيد",
        "يبقى تآكل العزل والوصلات المرتخية وأعطال التأريض مخفيًا خلف الأغطية",
        "لا تكشف الجولات البصرية الأعطال إلا بعد أن تسبب دخانًا أو صدمة"
      ],
```
Why: Arabic matches revised English distractors in order, key remains index 2.

### S25: projects/sanad/product/content/academy/lessons/electrical/elec-overload-vs-short-vs-earth.en.json, quiz 3 options
Problem: P13
Old text:
```json
      "options": [
        "It measures how hot the incoming cable jacket becomes inside the breaker box",
        "It waits for the metal appliance casing to build up static voltage against earth",
        "It measures the resistance of the earth rod each time an appliance starts",
        "It compares outgoing live current against returning neutral current imbalance"
      ],
```
New text:
```json
      "options": [
        "It measures small voltage rises on the earth wire whenever a metal casing becomes live",
        "It compares the total load current with the rating printed on the circuit breaker",
        "It waits for current on the earth wire to exceed the breaker's magnetic trip point",
        "It compares outgoing live current with returning neutral current for an imbalance"
      ],
```
Why: Replaces three impossible mechanisms with plausible RCD misconceptions; answer stays index 3.

### S26: projects/sanad/product/content/academy/lessons/electrical/elec-overload-vs-short-vs-earth.ar.json, quiz 3 options
Problem: P13
Old text:
```json
      "options": [
        "يقيس مدى ارتفاع حرارة غلاف الكابل الداخل إلى صندوق القواطع",
        "ينتظر تراكم شحنة جهد ساكنة على هيكل الجهاز المعدني نحو الأرض",
        "يقيس مقاومة وتد التأريض في كل مرة يبدأ فيها جهاز بالعمل",
        "يقارن التيار الخارج في الحار بالتيار العائد في المحايد لكشف الاختلال"
      ],
```
New text:
```json
      "options": [
        "يقيس ارتفاعًا بسيطًا في جهد سلك الأرضي متى أصبح هيكل معدني حيًا",
        "يقارن إجمالي تيار الحمل بتصنيف القاطع المكتوب على القاطع",
        "ينتظر أن يتجاوز تيار سلك الأرضي حد الفصل المغناطيسي للقاطع",
        "يقارن التيار الخارج في الحار بالتيار العائد في المحايد لكشف الاختلال"
      ],
```
Why: Arabic mirrors revised English distractors and keeps key index 3.

### S27: projects/sanad/product/content/academy/lessons/electrical/elec-protective-coordination.en.json, quiz 5 options
Problem: P14
Old text:
```json
      "options": [
        "It replaces miniature circuit breakers during slow thermal kitchen overloads",
        "It compares live and neutral current continuously against bathroom shocks",
        "It diverts brief lightning or grid voltage spikes safely down toward earth",
        "It keeps home freezers running automatically during prolonged grid blackouts"
      ],
```
New text:
```json
      "options": [
        "It disconnects the whole board whenever voltage rises slightly above its normal level",
        "It redirects lightning surges into the neutral so the circuit breakers trip safely",
        "It diverts brief lightning or grid voltage spikes safely down toward the earth terminal",
        "It stores spare energy from the grid to power circuits during brief voltage dips"
      ],
```
Why: Replaces unrelated breaker/freezer options with plausible SPD misconceptions; key remains index 2.

### S28: projects/sanad/product/content/academy/lessons/electrical/elec-protective-coordination.ar.json, quiz 5 options
Problem: P14
Old text:
```json
      "options": [
        "يحل محل القواطع الفرعية أثناء الأحمال الحرارية البطيئة بالمطبخ",
        "يقارن تيار الحار والمحايد باستمرار ضد صدمات الحمامات الرطبة",
        "يصرّف طفرات الجهد العابرة من البرق أو الشبكة بأمان نحو الأرضي",
        "يبقي الثلاجات المنزلية عاملة تلقائيًا أثناء انقطاع الشبكة الطويل"
      ],
```
New text:
```json
      "options": [
        "يفصل اللوحة كلها عندما يرتفع الجهد قليلًا فوق مستواه الطبيعي",
        "يحوّل طفرات البرق إلى المحايد فتفصل القواطع بأمان",
        "يصرّف طفرات الجهد العابرة من البرق أو الشبكة بأمان نحو طرف الأرضي",
        "يخزّن طاقة احتياطية من الشبكة لتغذية الدوائر أثناء الهبوط القصير"
      ],
```
Why: Arabic matches the revised English SPD distractors, answer stays index 2.

### S29: projects/sanad/product/content/academy/lessons/electrical/elec-reading-inspection-reports.en.json, quiz 2 options
Problem: P15
Old text:
```json
      "options": [
        "An older breaker panel door lacking a laminated printed room legend card",
        "A spare module slot in the panel, closed with its proper blank cover",
        "A cracked kitchen socket exposing bare energised brass terminals outside",
        "A bedroom lacking optional surge protection alongside its circuit breakers"
      ],
```
New text:
```json
      "options": [
        "An older breaker panel door lacking a laminated printed room legend card",
        "A bedroom circuit with older breakers but no optional surge protection module",
        "A cracked kitchen socket exposing bare energised brass terminals outside",
        "An older grouped RCD layout rather than individual RCBO protection devices"
      ],
```
Why: Removes the non-defect "spare slot with blank cover" distractor; all wrong options are now plausible improvements, key stays index 2.

### S30: projects/sanad/product/content/academy/lessons/electrical/elec-reading-inspection-reports.ar.json, quiz 2 options
Problem: P15
Old text:
```json
      "options": [
        "غياب بطاقة دليل غرف مطبوعة ومغلفة على باب لوحة قواطع قديمة",
        "وجود فتحة وحدة احتياطية فارغة ومغلقة بغطاء داخل باب اللوحة",
        "تشقق مقبس مطبخ بحيث تظهر أطراف نحاسية مكهربة عارية بالخارج",
        "افتقار غرفة نوم إلى مانع تموج اختياري بجانب قواطع دوائرها الفرعية"
      ],
```
New text:
```json
      "options": [
        "باب لوحة قواطع قديمة يفتقر إلى بطاقة دليل غرف مطبوعة ومغلفة",
        "دائرة غرفة نوم بقواطع أقدم دون مانع تموج اختياري",
        "مقبس مطبخ متشقق تظهر منه أطراف نحاسية مكهربة عارية بالخارج",
        "تصميم قاطع تسريب مشترك قديم بدل قواطع مدمجة مستقلة"
      ],
```
Why: Arabic reflects the revised English options and retains answer index 2.

### S31: projects/sanad/product/content/academy/lessons/electrical/elec-room-layout-planning.en.json, quiz 1 options
Problem: P16
Old text:
```json
      "options": [
        "It keeps outlets and switches reachable, so nobody needs long extension leads",
        "It lets the owner run the cables alone before the walls are plastered",
        "It tells the electrician which cable size each of the rooms will need",
        "It lets the electrician skip the final tests when the work is finished"
      ],
```
New text:
```json
      "options": [
        "It keeps outlets and switches reachable, so nobody needs long extension leads",
        "It reveals which sockets can safely stay hidden behind a bed headboard or wardrobe",
        "It tells the electrician the exact cable size without checking appliance loads",
        "It lets the owner choose breaker ratings for each room while comparing quotes"
      ],
```
Why: Replaces absurd cable-running/test-skipping options with plausible planning misconceptions; key remains index 0.

### S32: projects/sanad/product/content/academy/lessons/electrical/elec-room-layout-planning.ar.json, quiz 1 options
Problem: P16
Old text:
```json
      "options": [
        "يبقي المقابس والمفاتيح في المتناول فلا حاجة إلى وصلات طويلة",
        "يتيح للمالك تمديد الكابلات بنفسه قبل لياسة الجدران",
        "يبيّن للكهربائي مقطع الكابل الذي تحتاجه كل غرفة بالضبط",
        "يغني الكهربائي عن الفحوص النهائية عند انتهاء العمل"
      ],
```
New text:
```json
      "options": [
        "يبقي المقابس والمفاتيح في المتناول فلا حاجة إلى وصلات طويلة",
        "يكشف أي المقابس يمكن إخفاؤها بأمان خلف ظهر السرير أو الخزانة",
        "يوضّح للكهربائي مقطع الكابل الدقيق دون مراجعة أحمال الأجهزة",
        "يتيح للمالك اختيار سعة قواطع كل غرفة أثناء مقارنة العروض"
      ],
```
Why: Arabic matches revised English distractors and keeps key index 0.

### S33: projects/sanad/product/content/academy/lessons/electrical/elec-smart-controls-compatibility.en.json, quiz 3 options
Problem: P17
Old text:
```json
      "options": [
        "Lights remain operable immediately when internet, hubs, or apps stop",
        "The button makes the wireless signal stronger in long corridors",
        "The button isolates the whole circuit, so the lamp can be changed safely",
        "The button lets a smart switch work in a box that has no neutral"
      ],
```
New text:
```json
      "options": [
        "Lights remain operable immediately when internet, hubs, or apps stop",
        "The button keeps the smart switch paired with the hub after a power cut",
        "The button isolates the whole circuit so the lamp can be changed safely",
        "The button lets the switch dim LED lamps without needing a neutral wire"
      ],
```
Why: Replaces joke Wi-Fi-strength claim with plausible smart-switch misconceptions; answer remains index 0.

### S34: projects/sanad/product/content/academy/lessons/electrical/elec-smart-controls-compatibility.ar.json, quiz 3 options
Problem: P17
Old text:
```json
      "options": [
        "تبقى الإنارة عاملة فورًا حتى عند توقف الإنترنت أو التطبيق أو الموزع",
        "يقوّي الزر اليدوي الإشارة اللاسلكية في الممرات الطويلة",
        "يعزل الزر الدائرة كلها فيمكن تبديل المصباح بأمان كامل",
        "يتيح الزر للمفتاح الذكي العمل في علبة ليس فيها محايد"
      ],
```
New text:
```json
      "options": [
        "تبقى الإنارة عاملة فورًا عندما تتوقف الشبكة أو الموزع أو التطبيق",
        "يحفظ الزر اقتران المفتاح الذكي بالموزع بعد انقطاع الكهرباء",
        "يعزل الزر الدائرة كلها فيمكن تبديل المصباح بأمان",
        "يتيح الزر تخفيت مصابيح الليد دون الحاجة إلى خط محايد"
      ],
```
Why: Arabic matches revised English options, key remains index 0.

### S35: projects/sanad/product/content/academy/lessons/electrical/elec-solar-inverter-shutdown.en.json, quiz 4 options
Problem: P18
Old text:
```json
      "options": [
        "DC voltage is always higher than the mains voltage in the same house",
        "DC arcs do not drop to zero each cycle, so they sustain intense burning",
        "DC passes through insulated tools and gloves, while AC never can",
        "DC circuits cannot be given a switch, so nobody can ever turn them off safely"
      ],
```
New text:
```json
      "options": [
        "DC voltage is always higher than the ordinary mains voltage in the same house",
        "DC arcs do not drop to zero each cycle, so they sustain intense burning",
        "DC arcs are weaker because solar panels can supply only a limited current",
        "DC faults clear themselves once the inverter anti-islanding relay opens"
      ],
```
Why: Replaces impossible glove/switch claims with plausible DC-arc misconceptions; answer stays index 1.

### S36: projects/sanad/product/content/academy/lessons/electrical/elec-solar-inverter-shutdown.ar.json, quiz 4 options
Problem: P18
Old text:
```json
      "options": [
        "جهد التيار المستمر أعلى دائمًا من جهد الشبكة في المنزل",
        "لا يهبط قوس التيار المستمر إلى الصفر فيستمر بالاشتعال الشديد",
        "يمر التيار المستمر عبر العوازل والقفازات والمتردد لا يمر",
        "لا يمكن تركيب مفتاح عزل لدوائر التيار المستمر فلا تُطفأ أبدًا"
      ],
```
New text:
```json
      "options": [
        "جهد التيار المستمر أعلى دائمًا من جهد الشبكة العادي في المنزل نفسه",
        "لا يهبط قوس التيار المستمر إلى الصفر فيستمر بالاشتعال الشديد",
        "أقواس التيار المستمر أضعف لأن الألواح لا تزوّد إلا تيارًا محدودًا",
        "تزول أعطال التيار المستمر تلقائيًا متى فتح مرحّل منع التغذية الجزرية"
      ],
```
Why: Arabic matches the revised English options with key still at index 1.

### S37: projects/sanad/product/content/academy/lessons/electrical/elec-structured-cabling-planning.en.json, quiz 3 options
Problem: P19
Old text:
```json
      "options": [
        "Nothing, as long as the outer plastic jacket shows no cut or mark",
        "Internal spacing flattens invisibly, degrading signal speed and reliability",
        "The cable becomes warm and can set the plaster around it on fire",
        "The signal is only weaker at first and recovers after a few weeks"
      ],
```
New text:
```json
      "options": [
        "Nothing happens as long as the outer plastic jacket shows no visible cut",
        "Internal spacing flattens invisibly, degrading signal speed and reliability",
        "The copper core stretches at the bend and shorts the data pair permanently",
        "The signal drops only while pulling, then returns to normal after a short rest"
      ],
```
Why: Removes impossible fire/self-recovery claims and provides plausible cable-damage misconceptions; key remains index 1.

### S38: projects/sanad/product/content/academy/lessons/electrical/elec-structured-cabling-planning.ar.json, quiz 3 options
Problem: P19
Old text:
```json
      "options": [
        "لا يحدث شيء ما دام الغلاف الخارجي بلا قطع أو أثر ظاهر",
        "تُسطَّح الهندسة الداخلية بصمت فتضعف سرعة الإشارة وموثوقيتها كثيرًا",
        "يسخن الكابل وقد يشعل اللياسة المحيطة به داخل الجدار",
        "تضعف الإشارة في البداية فقط ثم تتحسن بعد أسابيع قليلة"
      ],
```
New text:
```json
      "options": [
        "لا يحدث شيء ما دام الغلاف الخارجي بلا قطع أو أثر ظاهر",
        "تُسطَّح الهندسة الداخلية بصمت فتضعف سرعة الإشارة وموثوقيتها",
        "يتمدد القلب النحاسي عند الانحناء فيقصر زوج البيانات دائمًا",
        "تضعف الإشارة أثناء السحب فقط ثم تعود طبيعية بعد فترة راحة"
      ],
```
Why: Arabic matches the revised English options and keeps answer index 1.

### S39: projects/sanad/product/content/academy/lessons/electrical/elec-testing-instruments-concepts.en.json, quiz 3 options
Problem: P20
Old text:
```json
      "options": [
        "An insulation resistance tester using controlled high voltage",
        "A clamp meter wrapped around the main incoming supply cable box",
        "A basic pocket voltage pen swept across the dry painted wall",
        "A standard continuity buzzer built inside a small hobby meter"
      ],
```
New text:
```json
      "options": [
        "An insulation resistance tester applying a controlled high test voltage",
        "A clamp meter closed around the circuit's live and neutral wires together",
        "A multimeter set to its lowest resistance range across live and neutral",
        "A plug-in socket tester plugged into a nearby socket on the same circuit"
      ],
```
Why: Makes all options plausible test setups for the same dead-cable question; correct answer stays index 0.

### S40: projects/sanad/product/content/academy/lessons/electrical/elec-testing-instruments-concepts.ar.json, quiz 3 options
Problem: P20
Old text:
```json
      "options": [
        "فاحص مقاومة العزل الذي يطبّق جهد اختبار عاليًا مضبوطًا",
        "مقياس الكماشة المطبق حول كابل التغذية الرئيسي باللوحة",
        "قلم فحص الجهد الجيبي الممرّر أمام سطح الجدار الجاف",
        "صافرة الاستمرارية البسيطة المدمجة في جهاز هواة صغير"
      ],
```
New text:
```json
      "options": [
        "فاحص مقاومة العزل الذي يطبّق جهد اختبار عاليًا مضبوطًا",
        "مقياس الكماشة المطبق حول سلكي الحار والمحايد معًا",
        "جهاز متعدد مضبوط على أدنى مدى مقاومة بين الحار والمحايد",
        "فاحص مقبس يُدخل في مقبس قريب على الدائرة نفسها"
      ],
```
Why: Arabic matches revised English options and keeps key index 0.

### S41: projects/sanad/product/content/academy/lessons/electrical/elec-three-phase-awareness.en.json, quiz 1 options
Problem: P21
Old text:
```json
      "options": [
        "Three-phase is safer, so earthing and leakage protection are not needed",
        "Three-phase uses a lower voltage, which suits dusty and damp places",
        "Three-phase lets motors spin without needing protective overload breakers",
        "Staggered phases drive heavy motors smoothly and share high building demand"
      ],
```
New text:
```json
      "options": [
        "Three-phase motors need no starting control and run safely without overload devices",
        "Three-phase supplies a lower voltage that is safer in dusty or damp buildings",
        "Three-phase lets every room use one phase with no neutral or earth conductor",
        "Staggered phases drive heavy motors smoothly and share high building demand"
      ],
```
Why: Replaces obvious "safer/no earthing" jokes with plausible three-phase misconceptions; key stays index 3.

### S42: projects/sanad/product/content/academy/lessons/electrical/elec-three-phase-awareness.ar.json, quiz 1 options
Problem: P21
Old text:
```json
      "options": [
        "ثلاثي الطور أكثر أمانًا فلا يلزم تأريض ولا قواطع تسريب",
        "يعمل ثلاثي الطور بجهد أخفض يناسب الأماكن المغبرة والرطبة",
        "يتيح تشغيل المحركات الكبيرة دون قواطع حماية من الحمل الزائد",
        "توفّر الأطوار المتتابعة حركة ناعمة للمحركات وتوزع الأحمال العالية"
      ],
```
New text:
```json
      "options": [
        "تستغني محركات ثلاثي الطور عن لوحات البدء وأجهزة الحماية من الحمل الزائد",
        "توفّر تغذية ثلاثي الطور جهدًا أخفض أكثر أمانًا في المباني المغبرة أو الرطبة",
        "تتيح تغذية ثلاثي الطور لكل غرفة طورًا واحدًا دون محايد أو تأريض",
        "توفّر الأطوار المتتابعة حركة ناعمة للمحركات وتوزع الأحمال العالية"
      ],
```
Why: Arabic matches the revised English distractors and keeps answer index 3.

### S43: projects/sanad/product/content/academy/lessons/electrical/elec-why-licensing-exists.en.json, quiz 1 options
Problem: P22
Old text:
```json
      "options": [
        "The breakers are set to ignore faults during the first weeks of use",
        "New copper carries current so well that a loose screw does no harm",
        "Loose joints and missing earths look normal until heavy load or faults occur",
        "Switches are tested without power, so no current reaches the joints"
      ],
```
New text:
```json
      "options": [
        "Breakers are usually set to ignore faults during the first few weeks of use",
        "New copper carries current so well that a slightly loose screw causes no heat",
        "Loose joints and missing earths look normal until heavy load or faults occur",
        "A quick switch-on check tests only sockets, leaving lighting circuits unconnected"
      ],
```
Why: Replaces absurd test-process claims with plausible misconceptions about latent defects; key remains index 2.

### S44: projects/sanad/product/content/academy/lessons/electrical/elec-why-licensing-exists.ar.json, quiz 1 options
Problem: P22
Old text:
```json
      "options": [
        "تُضبط القواطع لتتجاهل الأعطال في أسابيع الاستعمال الأولى",
        "ينقل النحاس الجديد التيار جيدًا فلا يضر البرغي المرتخي",
        "تبدو الوصلات المرتخية والتأريض المفقود طبيعية حتى يظهر عطل أو حمل",
        "تُجرَّب المفاتيح دون كهرباء فلا يصل أي تيار إلى الوصلات"
      ],
```
New text:
```json
      "options": [
        "تُضبط القواطع عادةً لتتجاهل الأعطال في أسابيع الاستخدام الأولى",
        "ينقل النحاس الجديد التيار جيدًا فلا يسبب البرغي المرتخي حرارة",
        "تبدو الوصلات المرتخية والتأريض المفقود طبيعية حتى يظهر حمل أو عطل",
        "الفحص السريع بتشغيل المفاتيح يختبر المقابس فقط ويترك الإنارة دون توصيل"
      ],
```
Why: Arabic matches revised English distractors and keeps answer index 2.

### S45: projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.en.json, text block "Approved transfer switches and safe outdoor placement against carbon monoxide"
Problem: P23
Old text: "fit working battery-powered carbon monoxide alarms inside sleeping areas."
New text: "fit working battery-powered carbon monoxide alarms on every level and outside sleeping areas."
Why: CPSC recommends CO alarms on every level and outside sleeping areas, not only inside sleeping areas. Source: https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center

### S46: projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.ar.json, text block "مفاتيح التحويل المعتمدة والموضع الخارجي الآمن ضد أول أكسيد الكربون"
Problem: P23
Old text: "مع الحفاظ على أجهزة كشف أول أكسيد الكربون عاملةً قرب غرف النوم."
New text: "مع الحفاظ على أجهزة كشف أول أكسيد الكربون عاملةً في كل طابق وخارج غرف النوم."
Why: Matches CPSC/CDC placement guidance and the corrected English text. Source: https://www.cpsc.gov/Safety-Education/Safety-Education-Centers/Carbon-Monoxide-Information-Center

### S47: projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.en.json, exercise step 4
Problem: P23
Old text: "working carbon monoxide alarms inside sleeping areas."
New text: "working carbon monoxide alarms on every level and outside sleeping areas."
Why: Same CO alarm placement correction as S45.

### S48: projects/sanad/product/content/academy/lessons/electrical/elec-generator-backfeed-danger.ar.json, exercise step 4
Problem: P23
Old text: "وإبقاء كواشف أول أكسيد الكربون عاملة قرب غرف النوم."
New text: "وإبقاء كواشف أول أكسيد الكربون عاملة في كل طابق وخارج غرف النوم."
Why: Same CO alarm placement correction as S46, matching the revised English exercise.

### S49: projects/sanad/product/content/academy/lessons/electrical/elec-maintenance-scheduling.ar.json, text block "تنظيم جولات الفحص البصري ومواعيد فحص التسريب وملاحظات الأعراض"
Problem: P24
Old text: "وإذا لم يفصل القاطع عند الضغط على الزر فدوّن ذلك فورًا واستدعِ كهربائيًا مرخّصًا على الفور."
New text: "وإذا لم يفصل القاطع عند الضغط على الزر فدوّن ذلك فورًا واترك الطاقة في وضع آمن وفق التعليمات واستدعِ كهربائيًا مرخّصًا على الفور."
Why: Restores the English safety step "leave power safe as guided" that was missing from the Arabic text.

### S50: projects/sanad/product/content/academy/lessons/electrical/elec-room-layout-planning.ar.json, quiz 4 option 3
Problem: P25
Old text: "منخفضًا قرب وزرة الأرضية على ارتفاع مقابس القوابس الجانبية نفسه"
New text: "منخفضًا قرب وزرة الأرضية على ارتفاع مقابس السرير الجانبية نفسه"
Why: Fixes garbled Arabic and matches the English "bedside plug sockets".

### S51: projects/sanad/product/content/academy/lessons/electrical/elec-structured-cabling-planning.en.json, text block "Labelling, spare pull space, and gentle bend radii"
Problem: P26
Old text: "pinching a gentle corner inside conduit flattens the internal geometry and ruins performance invisibly."
New text: "pinching a tight corner inside conduit flattens the internal geometry and ruins performance invisibly."
Why: Corrects the contradiction: tight/sharp bends damage cables, while the text recommends gentle swept bends; Arabic already says "الزاوية الضيقة".

### S52: projects/sanad/product/content/academy/lessons/electrical/elec-maintenance-scheduling.en.json, text block "Organising external visual checks, RCD-test dates, and symptom notes"
Problem: addition A1
Old text: "Second, schedule the external residual current device test-button check at the interval printed on your RCD cover or recommended by your national wiring code—recording the date pressed and whether it tripped smoothly off right away."
New text: "Second, schedule the external residual current device test-button check at the interval printed on your RCD cover or recommended by your national wiring code—recording the date pressed and whether it tripped smoothly off right away. Remember that pressing the test button deliberately cuts power to the protected circuits, so warn the household first and avoid testing while essential equipment such as a freezer or medical device is running."
Why: The test button trips the RCD and cuts the protected circuits (HSE: https://www.hse.gov.uk/electricity/faq.htm); beginners should expect this before pressing.

### S53: projects/sanad/product/content/academy/lessons/electrical/elec-maintenance-scheduling.ar.json, text block "تنظيم جولات الفحص البصري ومواعيد فحص التسريب وملاحظات الأعراض"
Problem: addition A1
Old text: "ثانيًا، دوّن مواعيد ضغط زر اختبار قاطع التسريب الأرضي الخارجي وفق الفترة المطبوعة على واجهته أو الموصى بها في الكود الوطني مع تسجيل التاريخ ونجاح الفصل فورًا."
New text: "ثانيًا، دوّن مواعيد ضغط زر اختبار قاطع التسريب الأرضي الخارجي وفق الفترة المطبوعة على واجهته أو الموصى بها في الكود الوطني مع تسجيل التاريخ ونجاح الفصل فورًا. وتذكّر أن ضغط زر الاختبار يفصل عمدًا الدوائر المحمية، فأبلغ أهل المنزل أولًا وتجنب الاختبار أثناء تشغيل معدات أساسية كالثلاجة أو جهاز طبي."
Why: Arabic addition matching S52 and the same HSE test-button guidance.
