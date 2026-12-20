# Lesson tester findings, 31-lessons-automotive-3-4, agent pull request #3

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=3 task=31-lessons-automotive-3-4 head=0d4d22e5423bdc78dc101c549364cf6203138783 model=deepseek/deepseek-flash started=2026-12-20T12:36Z finished=2026-12-20T12:42Z queued=2026-12-20T12:36:27Z job_started=2026-12-20T12:36:33Z job_finished=2026-12-20T12:42:43Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=41 input=377988 output=15914 reasoning=57475 cache_read=8664448 cache_write=0 total=9115825 cost_usd=0.1267

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-20-31-lessons-automotive-3-4-1.md (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-engine-mechanical-health.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-engine-mechanical-health.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-fastener-torque-thread-standards.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-fastener-torque-thread-standards.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-fuel-ignition-diagnostics.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-fuel-ignition-diagnostics.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-hybrid-ev-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-hybrid-ev-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-inspection-records.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-inspection-records.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-intermittent-fault-strategy.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-intermittent-fault-strategy.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-manual-clutch-diagnosis.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-manual-clutch-diagnosis.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-misfire-intake-leaks.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-misfire-intake-leaks.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-multimeter-voltage-drop.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-multimeter-voltage-drop.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-obd-codes-context.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-obd-codes-context.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-overheating-diagnosis.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-overheating-diagnosis.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-parasitic-draw-testing.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-parasitic-draw-testing.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-post-repair-verification.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-post-repair-verification.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-pre-purchase-safety-inspection.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-pre-purchase-safety-inspection.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-reading-factory-manuals.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-reading-factory-manuals.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-sensors-emissions-overview.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-sensors-emissions-overview.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-srs-airbag-caution.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-srs-airbag-caution.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-starting-charging-faults.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-starting-charging-faults.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-steering-alignment-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-steering-alignment-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-suspension-wear-signs.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-suspension-wear-signs.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-wheel-bearings-cv-joints.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-wheel-bearings-cv-joints.en.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-wiring-diagram-reading.ar.json (added)
- projects/sanad/product/content/academy/lessons/automotive/auto-wiring-diagram-reading.en.json (added)

## Findings

# Lesson tester findings, sanad/31-lessons-automotive-3-4, round 1 (pull request #3)

## Summary
The lessons are technically strong on the main mechanical topics, all dangerous systems (hybrid high voltage, SRS, brakes, fuel, lifting, springs) put isolation and specialist boundaries first, and all 140 English quiz questions matched their keys when answered blind. The main problems are in Arabic fidelity (five lessons omit or change safety/technical meaning), a safety-critical torque-to-yield wording issue, and a systematic failure of the brief's quiz-distractor rule across many lessons. The verdict is FAIL because of the medium problems below.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| P1 | medium | projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.ar.json | blocks[1] body, "الإصلاحات التي تتطلب معايرة مختصة..." | Translates EN "airbag/steering-angle sensor work" as "أعمال الزاوية والمقود" (roughly "corner and steering work"), losing both airbag and steering-angle sensor work. | "أعمال الوسائد الهوائية أو حساس زاوية المقود". Airbag/steering-angle work is a named ADAS calibration trigger in the English lesson; the Arabic must preserve it. |
| P2 | medium | projects/sanad/product/content/academy/lessons/automotive/auto-obd-codes-context.ar.json | quiz q2, q3 and q5 options | The Arabic quiz options are not the same as the English options. q2-A invents "hidden airbag diagnostic menus for cabin repair" instead of hidden chassis coding menus; q2-B and q2-D are rewritten around cold mornings/idle speed. q3-C is about washer fluid/flooded fuse box instead of a cold thermostat; q3-D is dirty oil/throttle body instead of aged oil around the oil-pump pickup. q5-C adds diagnosis and has a stray tatweel, q5-D says one hour instead of briefly. | Mirror the English options in natural Arabic, keeping the same answer positions. The brief requires the English and Arabic options to mean the same. |
| P3 | medium | projects/sanad/product/content/academy/lessons/automotive/auto-hybrid-ev-boundaries.ar.json | blocks[1] body, sentence "وقد تحوي بعض الهجين..." | Omits the English safety instruction "always read the manual first and stop if caps warn against owner opening" for inverter-coolant reservoirs. | Add "؛ اقرأ الكتيّب أولًا وتوقف إذا حذّرت الأغطية من فتحها بواسطة المالك". Medium because this is a missing owner-safety stop condition on a high-voltage vehicle. |
| P4 | medium | projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.ar.json | blocks[1] body, last sentence | EN "missing driveshaft balance weights" is translated as "فقدان أثقال الترصيص" (missing wheel-balancing weights), moving the warning from the driveshaft to the wheels. | "فقدان أثقال موازنة عمود الدوران". Arabic changes the component named in a safety warning. |
| P5 | medium | projects/sanad/product/content/academy/lessons/automotive/auto-pre-purchase-safety-inspection.ar.json | blocks[1] body, list of safety-critical defects | EN lists "red brake/ABS/SRS lamps"; Arabic says "لمبات مكابح ووسائد مضاءة", omitting the ABS warning lamp from the walk-away/repair list. | "لمبات مكابح أو ABS أو وسائد مضاءة". Arabic omits a safety-critical warning category present in English. |
| P6 | medium | projects/sanad/product/content/academy/lessons/automotive/auto-fastener-torque-thread-standards.en.json and .ar.json | diagram notes.clamp | EN "Angle turns finish TTY bolts smoothly in one pass." (AR "في مرحلة واحدة") implies one continuous angle pass for all torque-to-yield fasteners, while many factory procedures require staged angle steps after the torque stage. | State "Apply the manual's staged torque and angle steps in order." / Arabic "طبّق مراحل الشد والزوايا المصنعية بالترتيب." A generic single-pass instruction can lead to an incomplete stretch on safety-critical fasteners. |
| P7 | low | projects/sanad/product/content/academy/lessons/automotive/auto-reading-factory-manuals.en.json and .ar.json | blocks[1] body, single-use fastener list | Groups "rubber O-rings" with TTY bolts, axle stake nuts, crush washers and self-locking nuts as items that "deform deliberately once and must NEVER be reused." O-rings seal by elastic compression, not deliberate one-time yield; replacement depends on the manual/condition. | Keep TTY bolts, stake nuts, crush washers and self-locking nuts in the yield/crush list; say by separate clause to replace O-rings whenever the manual marks them single-use or they are compressed, cracked or swollen. |
| P8 | low | projects/sanad/product/content/academy/lessons/automotive/auto-fuel-ignition-diagnostics.en.json and .ar.json | quiz q2 question stem | Asks "which two simple checks" but the correct option lists three checks (immobiliser light, pump fuse, pump relay). Arabic says "أي فحصين بسيطين" for the same three-item answer. | Ask "which simple checks belong first?" / "أي فحوص بسيطة يجب إجراؤها أولًا؟". Low wording inconsistency. |
| P9 | low | projects/sanad/product/content/academy/lessons/automotive/auto-engine-mechanical-health.en.json and .ar.json | quiz q3 question stem | "starter speed surge briefly on every rotation" / "كل دورة" is technically wrong for a four-stroke engine: one weak cylinder produces one fast spot per engine cycle (two crankshaft revolutions). | Say "once every engine cycle" / "مرة كل دورة كاملة للمحرك". Low factual/clarity issue; the answer and explanation remain valid. |
| P10 | medium | Many lessons (see list below) | quiz wrong options | The brief's quiz rule requires every wrong option to be a serious mistake a beginner could make, with no absurd options. Many questions still have obviously unrelated or impossible distractors, e.g. washer reservoir/radiator fan pulley in auto-manual-clutch-diagnosis q1; cabin pollen filter/overfilled washer reservoir/rear hatch boot in auto-misfire-intake-leaks q2; coolant draining into starter/steering lock engaging in auto-starting-charging-faults q3; spare fuses/relay cubes in auto-wiring-diagram-reading q1; "forum software corrupts torque conversions" and "forum predicts petrol prices" in auto-inspection-records q4-q5; almost every question in auto-multimeter-voltage-drop and auto-misfire-intake-leaks. | Rewrite each wrong option as a plausible but wrong beginner diagnosis, belief or unsafe shortcut, keeping options similar in length. Representative drafts are in SUGGESTED-CHANGES.md. Other clearly affected questions: auto-brake-hydraulics-overview q1-q2,q4; auto-can-bus-network-basics q1,q3,q5; auto-driveline-vibrations-differentials q4; auto-engine-mechanical-health q5; auto-fastener-torque-thread-standards q1-q5; auto-fuel-ignition-diagnostics q3; auto-hybrid-ev-boundaries q1,q5; auto-inspection-records q2,q4,q5; auto-manual-clutch-diagnosis q1-q4; auto-misfire-intake-leaks q1-q5; auto-multimeter-voltage-drop q1-q5; auto-obd-codes-context q2; auto-overheating-diagnosis q4-q5; auto-parasitic-draw-testing q1-q4; auto-post-repair-verification q1-q2,q5; auto-pre-purchase-safety-inspection q1,q4-q5; auto-reading-factory-manuals q4; auto-sensors-emissions-overview q1,q3-q5; auto-srs-airbag-caution q2,q5; auto-starting-charging-faults q3-q5; auto-steering-alignment-basics q2; auto-suspension-wear-signs q3,q5; auto-wheel-bearings-cv-joints q4-q5; auto-wiring-diagram-reading q2-q4. |

## Quiz answered blind
All lessons have 5 questions. I answered the English questions from the lesson text before checking the key; Arabic keys were then checked against the English keys and all matched. 140/140 English answers matched; all 28 Arabic keys matched the English keys. P10 lists distractor-quality problems, not key mismatches.
- auto-ac-refrigerant-rules (EN/AR): 5/5 matched
- auto-adas-calibration-awareness (EN/AR): 5/5 matched
- auto-automatic-shift-symptoms (EN/AR): 5/5 matched
- auto-brake-hydraulics-overview (EN/AR): 5/5 matched
- auto-can-bus-network-basics (EN/AR): 5/5 matched
- auto-driveline-vibrations-differentials (EN/AR): 5/5 matched
- auto-engine-mechanical-health (EN/AR): 5/5 matched
- auto-fastener-torque-thread-standards (EN/AR): 5/5 matched
- auto-fuel-ignition-diagnostics (EN/AR): 5/5 matched
- auto-hybrid-ev-boundaries (EN/AR): 5/5 matched
- auto-inspection-records (EN/AR): 5/5 matched
- auto-intermittent-fault-strategy (EN/AR): 5/5 matched
- auto-manual-clutch-diagnosis (EN/AR): 5/5 matched
- auto-misfire-intake-leaks (EN/AR): 5/5 matched
- auto-multimeter-voltage-drop (EN/AR): 5/5 matched
- auto-obd-codes-context (EN/AR): 5/5 matched (AR q2/q3/q5 option wording mismatch reported as P2)
- auto-overheating-diagnosis (EN/AR): 5/5 matched
- auto-parasitic-draw-testing (EN/AR): 5/5 matched
- auto-post-repair-verification (EN/AR): 5/5 matched
- auto-pre-purchase-safety-inspection (EN/AR): 5/5 matched
- auto-reading-factory-manuals (EN/AR): 5/5 matched
- auto-sensors-emissions-overview (EN/AR): 5/5 matched
- auto-srs-airbag-caution (EN/AR): 5/5 matched
- auto-starting-charging-faults (EN/AR): 5/5 matched
- auto-steering-alignment-basics (EN/AR): 5/5 matched
- auto-suspension-wear-signs (EN/AR): 5/5 matched
- auto-wheel-bearings-cv-joints (EN/AR): 5/5 matched
- auto-wiring-diagram-reading (EN/AR): 5/5 matched

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | auto-ac-refrigerant-rules, text block 1 / warning | Newer refrigerant generations may carry mild flammability ratings. | confirmed | https://en.wikipedia.org/wiki/2,3,3,3-Tetrafluoropropene — R-1234yf is described as flammable/slightly flammable (ASHRAE), with boiling point about -30 °C. |
| 2 | auto-brake-hydraulics-overview, text blocks 1–2 and quiz 1–4 | Glycol brake fluid is hygroscopic; absorbed moisture lowers boiling point; boiling creates compressible vapour/vapour lock; water promotes internal corrosion. | confirmed | https://en.wikipedia.org/wiki/Brake_fluid — states DOT 3/4/5.1 glycol-ether fluids are hygroscopic, wet boiling point is lower, vapour is compressible and can negate hydraulic braking, and moisture enters under normal humidity. |
| 3 | auto-brake-hydraulics-overview, text block 2 and key points | ABS prevents wheel lock-up while preserving steering control. | confirmed (general function; valve-pulsing detail not in the summary opened) | https://en.wikipedia.org/api/rest_v1/page/summary/Anti-lock_braking_system — ABS prevents wheels from locking during braking, maintaining tractive contact and steering control. |
| 4 | auto-hybrid-ev-boundaries, text blocks 1–2, order and warning | HV cables are usually orange; HV components can retain dangerous voltage when off; keys should be kept away; pressure washing can damage HV parts; specialist training/tools needed. | confirmed | https://www.hse.gov.uk/mvr/topics/electric-hybrid.htm — HSE says HV cables are usually orange, components may retain dangerous voltage when switched off, remote keys should be kept away, pressure washing can damage HV components, and HV work requires isolation/proving dead and appropriate competence. |
| 5 | auto-hybrid-ev-boundaries (suggested addition), warning/towing boundary | Towing an EV/hybrid with drive wheels turning can generate dangerous voltage; avoid towing unless safe and follow manufacturer instructions. | confirmed | https://www.hse.gov.uk/mvr/topics/electric-hybrid.htm — HSE says avoid towing electric and hybrid vehicles unless it is safe to do so because movement of the drive wheels can generate dangerous voltages. |
| 6 | auto-srs-airbag-caution, text blocks 1–2 and warning | Airbags/pretensioners contain pyrotechnic explosive charges; they inflate in milliseconds; electrical current including static electricity can trigger/damage them; trained personnel must follow manufacturer procedures. | confirmed | https://www.hse.gov.uk/mvr/topics/storing-handling-airbags-seat-belt.htm and https://en.wikipedia.org/api/rest_v1/page/summary/Airbag — HSE describes explosive/pyrotechnic hazards, says never repair/modify modules, lists electrical current/static as exposure risks and says deployment is for trained personnel; Wikipedia summary says airbags inflate in milliseconds. |
| 7 | auto-engine-mechanical-health, warning; auto-sensors-emissions-overview, warning; auto-obd-codes-context, warning | Exhaust carbon monoxide is lethal and closed-garage running is dangerous. | confirmed (general toxicity; odourless property not in extract) | https://en.wikipedia.org/api/rest_v1/page/summary/Carbon_monoxide_poisoning — large CO exposure can cause loss of consciousness, arrhythmias, seizures or death. |
| 8 | auto-fastener-torque-thread-standards, text block 2 and quiz 5 | Spring-type torque wrenches should be stored at the lowest torque setting to protect calibration. | confirmed | https://en.wikipedia.org/wiki/Torque_wrench — states click/micrometer spring wrenches should be stored at the lowest setting to prevent permanent spring set; also notes cheater bars can damage the wrench. |
| 9 | auto-steering-alignment-basics, text block 1 and terms | Toe, camber and caster are the primary wheel-alignment angles; caster is the side-view steering-axis tilt providing self-centring. | confirmed (cross-caster pull direction not addressed) | https://en.wikipedia.org/wiki/Wheel_alignment and https://en.wikipedia.org/wiki/Caster_angle — list camber, caster and toe as primary angles; caster is the side-view steering-axis angle and provides self-centering/directional stability. |
| 10 | auto-sensors-emissions-overview, text blocks 1–2 and terms | A catalytic converter converts toxic exhaust gases by catalysis; an oxygen sensor detects oxygen concentration in exhaust gas. | confirmed (general function) | https://en.wikipedia.org/api/rest_v1/page/summary/Catalytic_converter and https://en.wikipedia.org/api/rest_v1/page/summary/Oxygen_sensor — converter converts toxic exhaust gases by catalysing reactions; oxygen sensor detects oxygen concentration in gas such as combustion exhaust. |
| 11 | auto-obd-codes-context, text blocks 1–2 | OBD is the vehicle's self-diagnostic and reporting capability. | confirmed (general function) | https://en.wikipedia.org/api/rest_v1/page/summary/On-board_diagnostics — describes on-board diagnostics as a vehicle's self-diagnostic and reporting capability. |
| 12 | auto-adas-calibration-awareness, text block 1 | ADAS uses sensors and cameras to detect obstacles/driver errors. | confirmed (general sensor role; specific calibration triggers not verified) | https://en.wikipedia.org/api/rest_v1/page/summary/Advanced_driver-assistance_system — describes ADAS using sensors and cameras to detect obstacles and driver errors. |
| 13 | auto-fuel-ignition-diagnostics, text block 2 and warning | Petrol vapour near ignition sources can cause serious fire/explosion; no smoking or hot work while handling fuel. | confirmed | https://www.hse.gov.uk/mvr/topics/fire.htm — HSE describes fatal petrol vapour fires and explosion incidents and says do not smoke, weld or do hot work while handling petrol. |
| 14 | auto-suspension-wear-signs, auto-pre-purchase-safety-inspection, auto-post-repair-verification (lifting warnings) | Vehicles falling from 2-post lifts have caused fatal/serious injuries; correct lift points and arm locks matter. | confirmed | https://www.hse.gov.uk/mvr/topics/fallofflifts.htm — HSE reports one fatal and one very serious accident from vehicles falling off 2-post lifts and stresses arm locks, correct lifting points and checks before full elevation. |
| 15 | auto-automatic-shift-symptoms, text block 1 and terms | Torque converter connects the engine to the automatic transmission gear train. | confirmed | https://en.wikipedia.org/api/rest_v1/page/summary/Torque_converter — describes the torque converter as connecting the prime mover to the automatic gear train. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | projects/sanad/product/content/academy/lessons/automotive/auto-hybrid-ev-boundaries.en.json and .ar.json, warning block | Add: "Do not tow the vehicle with its drive wheels turning on the ground—moving wheels can generate dangerous voltage; follow the manufacturer's towing instructions and use a flatbed or wheel-lift where specified." Arabic equivalent supplied in S23. | HSE electric and hybrid vehicles page warns that dangerous voltages can be generated by movement of the drive wheels and says avoid towing unless it can be determined safe: https://www.hse.gov.uk/mvr/topics/electric-hybrid.htm. This is a common owner/recovery boundary not yet in the lesson. |

## Questions for the supervisor
- `auto-steering-alignment-basics` says uneven caster makes the car drift toward the side with less positive caster. The sources opened confirmed the definition and self-centring function of caster but did not address cross-caster pull direction; I did not assign a problem, but the reviewer may check this sentence against an alignment manual.
- `auto-adas-calibration-awareness` calibration triggers (windscreen replacement, bumper/radar impact, alignment/ride-height changes) were not verified against an OEM/ASA source in this run; the source opened only confirmed the general ADAS sensor/camera role, so I did not mark them wrong.
- `auto-pre-purchase-safety-inspection.en.json` text block 2 says "red brake/ABS/SRS lamps". ABS warning lamps are normally amber; I read this as shorthand for three warning lamp categories. The reviewer may want to clarify to "red brake lamp, amber ABS lamp, and SRS lamp".

## Checks not run
- `npx tsx scripts/academy/check.ts automotive --levels 3-4` (content checks) — not run because this run forbids commands.
- `bash scripts/agent-quick-check.sh lessons automotive --levels 3-4` — not run because this run forbids commands.
- `npx vitest run tests/unit/academy --testTimeout=30000` and the change-log check — not run because this run forbids commands.
- Automated JSON schema/picture-index validation and word-count checks — not run as commands; all 56 changed JSON files were read in full instead.

## Lessons read
All 56 changed files were read in full (English and Arabic):
- auto-ac-refrigerant-rules.en.json / .ar.json: read in full
- auto-adas-calibration-awareness.en.json / .ar.json: read in full
- auto-automatic-shift-symptoms.en.json / .ar.json: read in full
- auto-brake-hydraulics-overview.en.json / .ar.json: read in full
- auto-can-bus-network-basics.en.json / .ar.json: read in full
- auto-driveline-vibrations-differentials.en.json / .ar.json: read in full
- auto-engine-mechanical-health.en.json / .ar.json: read in full
- auto-fastener-torque-thread-standards.en.json / .ar.json: read in full
- auto-fuel-ignition-diagnostics.en.json / .ar.json: read in full
- auto-hybrid-ev-boundaries.en.json / .ar.json: read in full
- auto-inspection-records.en.json / .ar.json: read in full
- auto-intermittent-fault-strategy.en.json / .ar.json: read in full
- auto-manual-clutch-diagnosis.en.json / .ar.json: read in full
- auto-misfire-intake-leaks.en.json / .ar.json: read in full
- auto-multimeter-voltage-drop.en.json / .ar.json: read in full
- auto-obd-codes-context.en.json / .ar.json: read in full
- auto-overheating-diagnosis.en.json / .ar.json: read in full
- auto-parasitic-draw-testing.en.json / .ar.json: read in full
- auto-post-repair-verification.en.json / .ar.json: read in full
- auto-pre-purchase-safety-inspection.en.json / .ar.json: read in full
- auto-reading-factory-manuals.en.json / .ar.json: read in full
- auto-sensors-emissions-overview.en.json / .ar.json: read in full
- auto-srs-airbag-caution.en.json / .ar.json: read in full
- auto-starting-charging-faults.en.json / .ar.json: read in full
- auto-steering-alignment-basics.en.json / .ar.json: read in full
- auto-suspension-wear-signs.en.json / .ar.json: read in full
- auto-wheel-bearings-cv-joints.en.json / .ar.json: read in full
- auto-wiring-diagram-reading.en.json / .ar.json: read in full
- Other context read: .handoff/PROMPT.md, projects/sanad/agent-runs/2026-12-20-31-lessons-automotive-3-4-1.md, projects/sanad/product/content/academy/syllabus/automotive.json.

## Lessons not read
- Earlier-round Automotive level 1–2 lessons (not changed by PR #3) were not read in full; the PR's 56 changed files were all read in full.

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes

### S1: auto-adas-calibration-awareness.ar.json, blocks[1] body
Problem: P1
Old text: "أعمال الزاوية والمقود"
New text: "أعمال الوسائد الهوائية أو حساس زاوية المقود"
Why: Restores the English calibration trigger "airbag/steering-angle sensor work" lost in the Arabic sentence.

### S2: auto-obd-codes-context.ar.json, quiz q2 options
Problem: P2
Old text:
```
      "options": [
        "لأنها تفتح قوائم تشخيص الوسائد الهوائية المخفية لإصلاح المقصورة",
        "لأنها تعاير سخان حساس الأكسجين بشكل دائم لصباحات الشتاء الباردة",
        "لأنها تحفظ ظروف التشغيل الدقيقة الموجودة لحظة تسجيل العطل",
        "لأنها تخفض سرعة الخمول لتتحدث البيانات الحية بسرعة أكبر"
      ],
```
New text:
```
      "options": [
        "لأنها تفتح قوائم ترميز مخفية للشاصيه داخل جهاز الفحص",
        "لأنها تصفّر مقاومة سخان حساس الأكسجين إلى الصفر المصنعي",
        "لأنها تحفظ ظروف التشغيل الدقيقة الموجودة لحظة تسجيل العطل",
        "لأنها تبطئ تحديث البيانات الحية كي تعرض القارئات القديمة أرقامًا"
      ],
```
Why: Brings q2 back to the English meanings (hidden chassis coding menus; resets O2-heater resistance to factory zero; slows live-data refresh so older readers show numbers).

### S3: auto-obd-codes-context.ar.json, quiz q3 options
Problem: P2
Old text:
```
      "options": [
        "بطارية ضعيفة أو خط تأريض رئيسي متآكل يسببان هبوطًا في الجهد",
        "تعطل ثلاثة حساسات منفصلة في اللحظة نفسها تمامًا من عمر السيارة",
        "امتلاء خزان ماء المساحات وبلل علبة الفيوزات الداخلية بالماء",
        "اتساخ زيت المحرك وخفضه للضغط داخل جسم الخانق الهوائي"
      ],
```
New text:
```
      "options": [
        "بطارية ضعيفة أو خط تأريض رئيسي متآكل يسببان هبوطًا في الجهد",
        "تعطل ثلاثة حساسات منفصلة في اللحظة نفسها تمامًا من عمر السيارة",
        "ثرموستات تالف يبقي سائل التبريد باردًا أثناء التشغيل الصباحي",
        "زيت محرك قديم قليلًا ازدادت لزوجته حول مصفاة مضخة الزيت"
      ],
```
Why: Restores the English distractors (faulty thermostat keeping coolant cold in morning; aged oil thickening around the oil-pump pickup).

### S4: auto-obd-codes-context.ar.json, quiz q5 options
Problem: P2
Old text:
```
      "options": [
        "مسح الرمز سريعًا ومواصلة القيادة السريعة لإعادة ضبط المؤشرات",
        "الاستمرار بالقيادة الهادئة حتى موعد تغيير الزيت الدوري القادم",
        "التوقف الآمن وترتيب التشخيص لمنع تلف المحول الحفاز بالعـادم",
        "فصل قطب البطارية لمدة ساعة كي ينسى الكمبيوتر حالة التقطيع"
      ],
```
New text:
```
      "options": [
        "مسح الرمز سريعًا والقيادة بهدوء إلى المنزل لإعادة ضبط المؤشرات",
        "الاستمرار بالقيادة الهادئة حتى موعد تغيير الزيت الدوري القادم",
        "التوقف عن القيادة بأمان لحماية المحول الحفاز من الحرارة",
        "فصل القطب السالب للبطارية لحظات كي ينسى الكمبيوتر حالة التقطيع"
      ],
```
Why: Restores the English meanings (cruise home to reset monitors; stop driving safely to protect converter from heat; disconnect negative terminal briefly) and removes the stray tatweel.

### S5: auto-hybrid-ev-boundaries.ar.json, blocks[1] body
Problem: P3
Old text: "وقد تحوي بعض الهجين خزان تبريد منفصلًا للعاكس يتطلب سائلًا محددًا من الكتيّب فقط."
New text: "وقد تحوي بعض الهجين خزان تبريد منفصلًا للعاكس يتطلب سائلًا محددًا من الكتيّب فقط؛ اقرأ الكتيّب أولًا وتوقف إذا حذّرت الأغطية من فتحها بواسطة المالك."
Why: Restores the missing safety stop in the English sentence "always read the manual first and stop if caps warn against owner opening."

### S6: auto-driveline-vibrations-differentials.ar.json, blocks[1] body last sentence
Problem: P4
Old text: "أبلغ عن الضربات الشديدة أو الأزيز المرتفع أو فقدان أثقال الترصيص فورًا."
New text: "أبلغ عن الضربات الشديدة أو الأزيز المرتفع أو فقدان أثقال موازنة عمود الدوران فورًا."
Why: The English says "missing driveshaft balance weights", not wheel-balancing weights.

### S7: auto-pre-purchase-safety-inspection.ar.json, blocks[1] body
Problem: P5
Old text: "لمبات مكابح ووسائد مضاءة"
New text: "لمبات مكابح أو ABS أو وسائد مضاءة"
Why: Restores the ABS warning lamp from the English "red brake/ABS/SRS lamps" list of safety-critical defects.

### S8: auto-fastener-torque-thread-standards.en.json, diagram notes.clamp
Problem: P6
Old text: "Angle turns finish TTY bolts smoothly in one pass."
New text: "Apply the manual's staged torque and angle steps in order."
Why: Many factory torque-to-yield procedures use staged angle turns after the initial torque; a generic "one pass" instruction can mislead on safety-critical fasteners.

### S9: auto-fastener-torque-thread-standards.ar.json, diagram notes.clamp
Problem: P6
Old text: "الشد الزاوي ينهي مسامير TTY بسلاسة في مرحلة واحدة."
New text: "طبّق مراحل الشد والزوايا المصنعية بالترتيب."
Why: Matches the corrected English note and avoids prescribing a single angle pass.

### S10: auto-reading-factory-manuals.en.json, blocks[1] body
Problem: P7
Old text: "Torque-to-yield head bolts, axle stake nuts, crush washers, self-locking nuts, and rubber O-rings deform deliberately once and must NEVER be reused."
New text: "Torque-to-yield head bolts, axle stake nuts, crush washers, and self-locking nuts deform deliberately once and must NEVER be reused; replace rubber O-rings whenever the manual lists them as single-use or they are compressed, cracked, or swollen."
Why: O-rings seal by elastic compression rather than deliberate one-time yield; replacement must follow the manual/condition.

### S11: auto-reading-factory-manuals.ar.json, blocks[1] body
Problem: P7
Old text: "فمسامير الشد الزاوي لرأس المحرك وصواميل المحور ووردات السحق والصواميل ذاتية القفل وحلقات المطاط تتشكل مرة واحدة فقط ويُمنع إعادة استخدامها."
New text: "فمسامير الشد الزاوي لرأس المحرك وصواميل المحور ووردات السحق والصواميل ذاتية القفل تتشكل مرة واحدة فقط ويُمنع إعادة استخدامها؛ واستبدل حلقات المطاط كلما عدّها الكتيّب أحادية الاستخدام أو كانت مضغوطة أو متشققة أو منتفخة."
Why: Matches the corrected English distinction between yield/crush fasteners and O-rings.

### S12: auto-fuel-ignition-diagnostics.en.json, quiz q2 question
Problem: P8
Old text: "Before assuming a silent fuel pump has failed on a crank-no-start car, which two simple checks belong first?"
New text: "Before assuming a silent fuel pump has failed on a crank-no-start car, which simple checks belong first?"
Why: The correct option lists three checks (immobiliser light, pump fuse, pump relay).

### S13: auto-fuel-ignition-diagnostics.ar.json, quiz q2 question
Problem: P8
Old text: "قبل افتراض تلف مضخة وقود صامتة في سيارة تدور ولا تشتغل، أي فحصين بسيطين يجب إجراؤهما أولًا؟"
New text: "قبل افتراض تلف مضخة وقود صامتة في سيارة تدور ولا تشتغل، أي فحوص بسيطة يجب إجراؤها أولًا؟"
Why: Matches the English stem and the three checks listed in the correct option.

### S14: auto-engine-mechanical-health.en.json, quiz q3 question
Problem: P9
Old text: "While starting the engine, you hear the starter speed surge briefly on every rotation instead of turning with a smooth even beat. What might cause that uneven cadence?"
New text: "While starting the engine, you hear the starter speed surge briefly once every engine cycle instead of turning with a smooth even beat. What might cause that uneven cadence?"
Why: In a four-stroke engine a single weak cylinder speeds the starter once per two-revolution engine cycle, not on every crankshaft rotation.

### S15: auto-engine-mechanical-health.ar.json, quiz q3 question
Problem: P9
Old text: "أثناء تشغيل المحرك لاحظت تسارعًا خاطفًا في إيقاع البادئ كل دورة بدل الإيقاع المتساوي. ما السبب المحتمل؟"
New text: "أثناء تشغيل المحرك لاحظت تسارعًا خاطفًا في إيقاع البادئ مرة كل دورة كاملة للمحرك بدل الإيقاع المتساوي. ما السبب المحتمل؟"
Why: Matches the corrected English cycle wording.

### S16: auto-misfire-intake-leaks.en.json, quiz q2 options
Problem: P10
Old text:
```
      "options": [
        "A weak coil or widened spark-plug gap failing under dense load",
        "A clogged cabin pollen filter restricting windscreen airflow speed",
        "A slightly overfilled windscreen washer reservoir beneath the wing",
        "A loose rubber boot covering the rear hatchback wiring harness"
      ],
```
New text:
```
      "options": [
        "A weak coil or widened spark-plug gap failing under dense load",
        "Low transmission fluid causing a harsh downshift under load",
        "A worn engine mount letting the engine shake under acceleration",
        "A loose exhaust heat shield rattling at high engine speed"
      ],
```
Why: Replaces absurd/unrelated options with plausible wrong diagnoses about other load-related symptoms, as required by the brief's quiz rule.

### S17: auto-misfire-intake-leaks.ar.json, quiz q2 options
Problem: P10
Old text:
```
      "options": [
        "ضعف ملف إشعال أو اتساع فجوة بوجي يعجزان تحت الحمل الكثيف",
        "انسداد فلتر هواء المقصورة مما يقلّل سرعة تدفق هواء الزجاج",
        "امتلاء خزان ماء المساحات فوق العلامة أسفل الرفرف الأمامي",
        "ارتخاء الغطاء المطاطي لضفيرة أسلاك باب الصندوق الخلفي"
      ],
```
New text:
```
      "options": [
        "ضعف ملف إشعال أو اتساع فجوة بوجي يعجزان تحت الحمل الكثيف",
        "نقص زيت ناقل الحركة يسبب تعشيقًا عنيفًا تحت الحمل",
        "تلف قواعد المحرك يجعله يهتز عند التسارع",
        "ارتخاء واقي حرارة العادم فيطقطق عند سرعة المحرك العالية"
      ],
```
Why: Matches the rewritten plausible distractors in English.

### S18: auto-multimeter-voltage-drop.en.json, quiz q2 options
Problem: P10
Old text:
```
      "options": [
        "It creates a direct short circuit that blows the meter fuse harshly",
        "It displays the exact battery reserve capacity without any sparking",
        "It safely checks alternator ripple while the engine stays switched off",
        "It discharges static electricity harmlessly through the COM socket"
      ],
```
New text:
```
      "options": [
        "It creates a direct short circuit that blows the meter fuse harshly",
        "It reads battery current capacity safely because the meter has a fuse",
        "It checks alternator ripple safely with the engine switched off",
        "It reverses the leads internally so the meter reads voltage safely"
      ],
```
Why: Replaces impossible/joke distractors with plausible beginner beliefs about meter protection and functions.

### S19: auto-multimeter-voltage-drop.ar.json, quiz q2 options
Problem: P10
Old text:
```
      "options": [
        "يحدث قصر كهربائي مباشر يحرق فيوز الجهاز بقوة كبيرة",
        "يعرض الجهاز سعة الاحتياطي الدقيقة للبطارية دون أي شرار",
        "يفحص الجهاز تموّج المولد بأمان بينما المحرك متوقف تمامًا",
        "يفرّغ الشحنة الساكنة بأمان عبر المدخل المشترك الأسود"
      ],
```
New text:
```
      "options": [
        "يحدث قصر كهربائي مباشر يحرق فيوز الجهاز بقوة كبيرة",
        "يقرأ سعة تيار البطارية بأمان لأن فيوز الجهاز يحميه",
        "يفحص تموّج المولد بأمان بينما المحرك متوقف",
        "يعكس المجسات داخليًا فيقرأ الجهاز الجهد بأمان"
      ],
```
Why: Matches the rewritten English distractors.

### S20: auto-manual-clutch-diagnosis.en.json, quiz q2 options
Problem: P10
Old text:
```
      "options": [
        "A dry outer CV joint clicking softly during tight parking manoeuvres",
        "A slightly glazed engine serpentine belt slipping on the alternator",
        "Air or a fluid leak in the hydraulic master or slave clutch cylinder",
        "An overfilled windscreen washer reservoir beneath the front wing"
      ],
```
New text:
```
      "options": [
        "A worn release bearing whirring whenever the clutch pedal is pressed",
        "A worn friction disc slipping under acceleration in higher gears",
        "Air or a fluid leak in the hydraulic master or slave clutch cylinder",
        "A worn dual-mass flywheel rattling loudly at engine idle"
      ],
```
Why: Replaces unrelated drivetrain/accessory items with plausible clutch-area faults that do not explain a spongy low pedal plus gear crunch.

### S21: auto-manual-clutch-diagnosis.ar.json, quiz q2 options
Problem: P10
Old text:
```
      "options": [
        "جفاف مفصل عكس خارجي يطقطق بخفة عند الالتفاف الضيق",
        "تلميع طفيف في سير المحرك المضلع يجعله ينزلق على المولد",
        "وجود هواء أو تسرب سائل في أسطوانة القابض الرئيسية أو الفرعية",
        "امتلاء خزان ماء المساحات أسفل الرفرف الأمامي للسيارة"
      ],
```
New text:
```
      "options": [
        "رولمان تحرير متآكل يصفّر عند الضغط على دواسة القابض",
        "قرص احتكاك متآكل ينزلق أثناء التسارع في التروس العالية",
        "وجود هواء أو تسرب سائل في أسطوانة القابض الرئيسية أو الفرعية",
        "حدافة مزدوجة متآكلة تقرقر بصوت عالٍ عند خمول المحرك"
      ],
```
Why: Matches the rewritten English distractors.

### S22: auto-hybrid-ev-boundaries.en.json, warning block (suggested addition)
Problem: addition
Old text: "High-voltage hybrid and electric systems can electrocute instantly or start severe thermal-runaway fires even when silent and turned off. NEVER touch, probe, open, or wash orange cables, inverters, electric A/C compressors, or traction battery packs. After a crash, deep water entry, hissing sound, or burning smell from beneath the floor, move everyone far away and call emergency services immediately."
New text: "High-voltage hybrid and electric systems can electrocute instantly or start severe thermal-runaway fires even when silent and turned off. NEVER touch, probe, open, or wash orange cables, inverters, electric A/C compressors, or traction battery packs. After a crash, deep water entry, hissing sound, or burning smell from beneath the floor, move everyone far away and call emergency services immediately. Do not tow the vehicle with its drive wheels turning on the ground—moving wheels can generate dangerous voltage; follow the manufacturer's towing instructions and use a flatbed or wheel-lift where specified."
Why: HSE's electric and hybrid vehicles guidance warns that movement of the drive wheels can generate dangerous voltages and that towing should be avoided unless safe: https://www.hse.gov.uk/mvr/topics/electric-hybrid.htm.

### S23: auto-hybrid-ev-boundaries.ar.json, warning block (suggested addition)
Problem: addition
Old text: "قد تسبب أنظمة الجهد العالي الهجينة والكهربائية صعقًا فوريًا أو حرائق بطاريات حرارية شديدة حتى وهي صامتة ومطفأة. لا تلمس أبدًا ولا تفحص ولا تفتح ولا تغسل الكابلات البرتقالية أو العواكس أو ضاغط التكييف الكهربائي أو حزمة البطارية. وبعد حادث أو غمر بالمياه أو سماع هسهسة أو رائحة حريق من الأسفل، أبعد الجميع فورًا واتصل بالطوارئ."
New text: "قد تسبب أنظمة الجهد العالي الهجينة والكهربائية صعقًا فوريًا أو حرائق بطاريات حرارية شديدة حتى وهي صامتة ومطفأة. لا تلمس أبدًا ولا تفحص ولا تفتح ولا تغسل الكابلات البرتقالية أو العواكس أو ضاغط التكييف الكهربائي أو حزمة البطارية. وبعد حادث أو غمر بالمياه أو سماع هسهسة أو رائحة حريق من الأسفل، أبعد الجميع فورًا واتصل بالطوارئ. لا تقطر المركبة ولا تدع عجلات الدفع تدور وهي على الأرض، لأن دوران العجلات قد يولّد جهدًا خطيرًا؛ اتبع تعليمات السحب المصنعية واستخدم منصة مسطحة أو رافعة عجلات حيث ينص المصنع."
Why: Matches the English addition and the HSE electric/hybrid towing warning.
