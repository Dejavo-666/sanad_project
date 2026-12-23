# Lesson tester findings, 35-lessons-appliances-3-4, agent pull request #17

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=17 task=35-lessons-appliances-3-4 head=3d747aced906c8c49f10b3760b709b96fe80bbc4 model=opencode-go/deepseek-v4.1-flash started=2026-12-23T17:26Z finished=2026-12-23T17:43Z queued=2026-12-23T17:26:27Z job_started=2026-12-23T17:26:33Z job_finished=2026-12-23T17:44:01Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=36 input=295219 output=35520 reasoning=97837 cache_read=7088896 cache_write=0 total=7517472 cost_usd=0 (plan reports no price)

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-22-35-lessons-appliances-3-4-1.md (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-ac-heater-controls-limits.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-ac-heater-controls-limits.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-door-locks-switches.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-door-locks-switches.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-drive-belts-bearings.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-drive-belts-bearings.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-dryer-lint-fire-prevention.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-dryer-lint-fire-prevention.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-energy-water-efficiency-audits.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-energy-water-efficiency-audits.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-error-codes-service-modes.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-error-codes-service-modes.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-exploded-diagrams.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-exploded-diagrams.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-gas-cooker-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-gas-cooker-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-inlet-valves-drain-pumps.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-inlet-valves-drain-pumps.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-post-repair-verification.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-post-repair-verification.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-preventive-maintenance-schedules.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-preventive-maintenance-schedules.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-safe-disposal-recycling.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-safe-disposal-recycling.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-small-motor-brush-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-small-motor-brush-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-sourcing-verified-parts.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-sourcing-verified-parts.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-symptom-to-subsystem.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-symptom-to-subsystem.en.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.ar.json (added)
- projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.en.json (added)

## Findings

# Lesson tester findings, sanad/35-lessons-appliances-3-4, pull request #17, round 1

## Summary
All 20 new level 3–4 Home Appliances lessons (40 files) were read in full. The explanations, safety boundaries and Arabic structure are generally strong, and every blind answer matched its key (5/5 in all 20 lessons); no wrong quiz key, unsafe instruction or critical numeric value was found. The dominant weakness is the quiz bank: nearly every lesson has questions answerable from the options alone or containing absurd/unrelated distractors (medium), plus one picture showing an unattended test cycle, one missing licensed-disconnect boundary in an order step, and several Arabic omissions/translation slips. Verdict FAIL because of the medium problems; there is no high-severity finding.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | appl-symptom-to-subsystem.en/.ar.json | quiz q1–q5 | q1 is given away by visible grey water; q2 has three unrelated subsystems; q3 has absurd distractors ("always electrical", "repair themselves", guarantee); q4 has absolute absurd distractors; q5 has three obviously unsafe options. Drafts below for q2 and q3. | Replace weak options with plausible beginner misconceptions about the same symptom/step; rewrite q4/q5 as scenario questions so safety logic alone cannot answer them. |
| 2 | medium | appl-ac-heater-controls-limits.en/.ar.json | quiz q3 (also q4) | q3 offers impossible/static effects (static electricity locking the switch; earthed/unearthed floor) and q4 is the only "stop using it" safety option. Draft below for q3. | Use realistic misdiagnoses (sensor blocked, thermostat misread) and a scenario-based q4 that is not answerable by choosing the safest phrase. |
| 3 | medium | appl-door-locks-switches.en/.ar.json | quiz q1, q3, q4, q5 | q1 is given by the blinking door icon; q3 has impossible low-pressure door sensing and unrelated cabinet levelling; q4 has "board reads part number" / weaker-shell absurdities; q5 has the only safe option. Drafts below for q3 and q4. | Replace absurd options with plausible latch/wiring mistakes; rewrite q1/q5 as symptom-diagnosis questions. |
| 4 | medium | appl-drive-belts-bearings.en/.ar.json | quiz q1, q4, q5 | q1 has impossible/unrelated coin-trap, door-lock and locked-motor-shaft options; q4's distractors are absurd (magnets with bearings, glued weights, cutting belts each service); q5 has three unrelated causes. Drafts below for q1 and q4. | Use plausible mechanical confusions (pulley bolt, drum spider, wrong tub design) of similar length; replace q5 distractors with plausible bearing/drive symptoms. |
| 5 | medium | appl-dryer-lint-fire-prevention.en/.ar.json | quiz q2, q4, q5 | q2's answer is the obviously best/longest professional duct choice; q4 has absurd fuse-aging/mesh-widening/bearing-wax options; q5 is the only stop-and-isolate option. Draft below for q4. | Rewrite q2/q5 as diagnostic scenarios; replace q4 distractors with plausible lint-bypass explanations. |
| 6 | medium | appl-electronic-boards-hand-off.en/.ar.json | quiz q1, q2, q4, q5 | q1 has "earth pin always live" / display battery absurdities; q2's A/C/D are impossible (board learns pump, boards never fail, guarantee condition); q4 has charge-overnight / harness-stored-codes absurdities; q5 has impossible cable/motor backfeed options. Drafts below for q4 and q5. | Replace with plausible board-failure misconceptions (connector seating, firmware, capacitor discharge) and scenario stems. |
| 7 | medium | appl-energy-water-efficiency-audits.en/.ar.json | quiz q1, q3, q5 | q1 has silly rinse/motor-speed options; q3 has "loses a letter with age", "new labels omit electricity", "each maker chooses letters"; q5 has "remove rear covers", "quick cycles always cheaper", "newer letter always saves". Drafts below for q3 and q5. | Use plausible energy-label and maintenance misconceptions; make q1/q4 scenario-based so the all-good vs all-bad option lists do not give the answer away. |
| 8 | medium | appl-error-codes-service-modes.en/.ar.json | quiz q1, q2, q4, q5 | q1 over-specific impossible component claims; q2 has dealer-only/short-code/digits-only absurdities; q4 has board-self-correction/identifies-broken-part/guarantee options; q5 has door-lock/protection and guarantee absurdities. Drafts below for q2 and q5. | Replace with plausible code-reading errors (wrong model year, assumed sensor failure, reset erasing intermittent history). |
| 9 | medium | appl-exploded-diagrams.en/.ar.json | quiz q1, q3, q4, q5 | q1 has copy/wear-to-water-habits/larger-parts absurdities; q3 has auction/replace-appliance options; q4 has guarantee/board-detects-seal/stacked-clamp absurdities; q5's wrong meanings are weak. Drafts below for q1 and q4. | Use realistic parts-identification mistakes (same name different revision, wrong sub-assembly, reuse of seals). |
| 10 | medium | appl-gas-cooker-boundaries.en/.ar.json | quiz q3 (also q4) | q3 asks "what must you avoid" but three options are correct safe actions, so only one dangerous option exists; q4's distractors include impossible cleaning-widened jet and irrelevant knob-notch. Draft below rewrites q3 stem and options. | Make q3 ask which action is safe and give three plausible dangerous beginner actions; make q4 about cap alignment/wetness with plausible ignition faults. |
| 11 | medium | appl-inlet-valves-drain-pumps.en/.ar.json | quiz q1, q3, q4, q5 | q1 has powered-down board and dirty-backflow absurdities; q3 has unrelated heater-switch/pump/error-reset actions; q4 has unsafe spin/panel options; q5 has pump-programming/drum-seal/dealer-only absurdities. Drafts below for q1 and q3. | Replace with plausible supply/drain misconceptions; rewrite q4/q5 around safe first actions and real technician boundaries. |
| 12 | medium | appl-microwave-hazards.en/.ar.json | quiz q1, q2, q4, q5 | q1 has microwaves trapped hours / door-switch backfeed / clock-battery absurdities; q2 has resistor-plugged-in / commercial-only / full-day absurdities; q4's wrong actions are obvious unsafe hacks; q5 has radiation-leak/flammable-gas/sharp-edges-only absurdities. Drafts below for q1 and q5. | Replace with plausible radiation/capacitor/ceramic misconceptions; rewrite q4 as "what does scorched cover indicate" rather than obvious stop-use choice. |
| 13 | medium | appl-post-repair-verification.en/.ar.json | quiz q2, q3, q4, q5 | q2 has remove-side-panels / closed-tap spin absurdities; q3's wrong options are obvious unsafe reactions; q4 has no-testing/extends-guarantee/no-rating-plate absurdities; q5 has wrong static-check options. Draft below for q4. | Rewrite q2/q3/q5 as diagnostic scenarios; replace q4 distractors with plausible log misconceptions. |
| 14 | medium | appl-preventive-maintenance-schedules.en/.ar.json | quiz q1, q2, q3, q4, q5 | q1's schedule categories make the weekly task obvious; q2 has pet-hair-holes/guarantee/finer-mesh absurdities; q3 has service-centre-tracks/guarantee/one-filter absurdities; q4 lists three owner tasks vs one specialist; q5 is the only isolate-now option. Drafts below for q2 and q3. | Replace with plausible frequency and record-keeping mistakes; rewrite q1/q4/q5 as scenario items. |
| 15 | medium | appl-repair-vs-replace.en/.ar.json | quiz q1, q2, q3, q4, q5 | q1 has board-bearing communication / boards-not-sold / over-five-years-unsafe absurdities; q2's three wrong appliances are obvious safety write-offs; q3 is safety-obvious; q4 has cut-lines / loosen-joints / leave-food options; q5 has longer=better / long-wait=copy / fast-ships-fits absurdities. Drafts below for q1 and q4. | Replace with realistic economic/parts misconceptions and rewrite safety-gate questions as trade-off scenarios. |
| 16 | medium | appl-safe-disposal-recycling.en/.ar.json | quiz q1, q2, q3, q4, q5 | q1 has resale-value/compressor-lift/copper-rust absurdities; q2 asks what to avoid while three options are correct actions; q3's wrong disconnectors are obviously unqualified; q4 has dust/metal-tube/guarantee weak options; q5 has donate-with-note/bend-latch absurdities. Drafts below for q1 and q2 (q2 also gets a new stem). | Replace with plausible resale/recycling misconceptions; rewrite "avoid" questions as "which action is safe". |
| 17 | medium | appl-sealed-cooling-diagnosis.en/.ar.json | quiz q1, q2, q3, q4, q5 | q1 has burning/refrigerant-through-gaskets/defrost-boils-off absurdities; q2 has low-power socket/undersized compressor absurdities; q3 lists normal observations as distractors (guessable); q4 has technician-card/mains-voltage/thermostat absurdities; q5 has price/neighbour weak distractors. Drafts below for q1 and q4. | Replace with plausible refrigeration misconceptions (topping up, airflow/fan, frost clues) and scenario stems. |
| 18 | medium | appl-small-motor-brush-awareness.en/.ar.json | quiz q1, q2, q3, q4, q5 | q1 has static/carpet, blocked-hose-faster, burning-dust absurdities; q2 has oil-through-vents/run-longer/tap-housing bad options; q3 has dust-blow / guarantee / cracked-shell-only absurdities; q4 has softer-generic-brush / open-once / workshops-never-fit-brushes absurdities; q5 is safety-obvious. Drafts below for q3 and q4. | Replace with plausible motor-wear misconceptions (brush pressure, commutator damage, bearing drag). |
| 19 | medium | appl-sourcing-verified-parts.en/.ar.json | quiz q1, q2, q3, q4, q5 | q1 has reverse-engineered-always / universal-fit / used-parts absurdities; q2 is safety-obvious; q4's three wrong options are all good seller signs; q5 has heavier-proves-genuine / copy-wear-marks absurdities. Drafts below for q1 and q3. | Replace with plausible sourcing misconceptions; rewrite q2/q4 as scenario-based part-identification/risk questions. |
| 20 | medium | appl-thermal-safety-devices.en/.ar.json | quiz q1, q3, q4, q5 | q1 has fuse-sets-temperature / reversed roles / thermostat-motor-fuse-plug absurdities; q3 has higher-rated-fuse / bridge-wire / solder-body unsafe options; q4 has solder-never-sticks / less-current / crimp-resets absurdities; q5 lists three normal appliance behaviours as distractors. Drafts below for q1 and q4. | Replace with plausible thermostat/fuse and termination misconceptions; rewrite q3/q5 as symptom/cause questions. |
| 21 | medium | appl-post-repair-verification.en/.ar.json | order step 4 (`step: 3`) picture | Brief shows the washer "running an empty test check ... bright daylight, no people" — an unattended test run, the exact thing the lesson forbids; picture rule also forbids showing a dangerous action as correct. | Show an adult seated nearby watching/listening while the machine runs, with notebook/torch. Drafts S1/S2. |
| 22 | medium | appl-repair-vs-replace.en/.ar.json | order step 2 | "Switch off, disconnect power safely, shut water taps..." is written for any retired appliance and does not limit owner disconnection to plug-in units; fixed gas/mains/split-AC units need licensed professionals (the exercise safety note says this, but the order step does not). | Restrict the owner step to ordinary plug-in appliances and explicitly leave fixed gas, fixed mains and split-AC units to licensed professionals. Drafts S3/S4. |
| 23 | low | appl-electronic-boards-hand-off.en/.ar.json | order step 3 (`step: 3`) picture | The step is "List the safe external checks already completed", but its picture brief shows an unmounted green circuit board in an anti-static pouch beside a removed white housing cover — the opposite of the step and likely to encourage board handling. | Replace with a picture of a checklist of completed external checks beside a closed, unplugged appliance; update alt text. Drafts S5/S6. |
| 24 | low | appl-symptom-to-subsystem.ar.json | body, paragraph on distinguishing clues | Arabic renders shaft coupling as "قارنته" ("you compared it") instead of "القارنة": "فاشك في سير الحركة أو قارنته". | Use "القارنة" (the coupling) so the Arabic says "suspect the drive belt or coupling". Draft S7. |
| 25 | low | appl-post-repair-verification.ar.json | warning block | "لا تفحص خلف جهاز يعمل بالانضغاط..." reads as "do not inspect behind a working appliance by compression", an unnatural mistranslation of "by squeezing". | Rephrase naturally: do not squeeze/hunch behind a running appliance near live sockets. Draft S8. |
| 26 | low | appl-safe-disposal-recycling.ar.json | body, paragraph "Why cooling appliances require authorised refrigerant recovery" | Arabic omits the English detail "mercury-style tilt switches in very old chest models" entirely. | Add "ومفاتيح ميلان زئبقية في بعض الطرازات الصدرية القديمة جدًا" so the Arabic matches the English. Draft S9. |
| 27 | low | appl-microwave-hazards.en/.ar.json | body, first paragraph, and Arabic body | English says "the magnetron's beryllium-oxide ceramic insulator" as if all magnetrons use BeO; BeO is used in some microwave tubes and is hazardous as dust when crushed/ground, not from an intact solid. Arabic body omits the words "beryllium oxide" though the quiz explanation has them. Also "triple-interlock" is imprecise beside FDA's "two independent interlock systems plus a monitoring system". | Hedge BeO to "ceramic insulator, which can contain beryllium oxide"; mention the two interlocks + monitor in parentheses; make Arabic include "أكسيد البريليوم". Drafts S10–S13. |

## Quiz answered blind
All 100 questions were answered from the text/options before checking the key; every answer matched the marked key (5/5 in every lesson). The issue is guessability, not wrong keys:
- appl-symptom-to-subsystem: 5/5 matched; q1–q5 all answerable from options/common sense, q2/q3 drafted.
- appl-ac-heater-controls-limits: 5/5 matched; q3 has impossible static/safety-switch effects, q4 safety-obvious.
- appl-door-locks-switches: 5/5 matched; q1 door icon gives answer, q3/q4 absurd options, q5 safety-obvious.
- appl-drive-belts-bearings: 5/5 matched; q1/q4/q5 weak or impossible distractors.
- appl-dryer-lint-fire-prevention: 5/5 matched; q2 obvious best duct, q4 absurd, q5 safety-obvious.
- appl-electronic-boards-hand-off: 5/5 matched; q1/q2/q4/q5 contain impossible-effect distractors.
- appl-energy-water-efficiency-audits: 5/5 matched; q1/q3/q5 absurd distractors; q4 all-good vs all-bad lists.
- appl-error-codes-service-modes: 5/5 matched; q1/q2/q4/q5 weak or absurd distractors.
- appl-exploded-diagrams: 5/5 matched; q1/q3/q4/q5 weak or absurd distractors.
- appl-gas-cooker-boundaries: 5/5 matched; q3 has three safe actions, q4 weak; q1/q2/q5 otherwise answerable by safety/general knowledge.
- appl-inlet-valves-drain-pumps: 5/5 matched; q1/q3/q4/q5 weak or absurd distractors.
- appl-microwave-hazards: 5/5 matched; q1/q2/q4/q5 obvious or absurd distractors.
- appl-post-repair-verification: 5/5 matched; q2–q5 obvious safety/action options.
- appl-preventive-maintenance-schedules: 5/5 matched; q1/q4 frequency obvious, q2/q3/q5 absurd/unsafe distractors.
- appl-repair-vs-replace: 5/5 matched; q1/q2/q4/q5 obvious; q3 safety-obvious.
- appl-safe-disposal-recycling: 5/5 matched; q1/q3/q4/q5 weak; q2 asks "avoid" with three good actions.
- appl-sealed-cooling-diagnosis: 5/5 matched; q1/q2/q4/q5 weak/absurd; q3 normal observations vs one fault clue.
- appl-small-motor-brush-awareness: 5/5 matched; q1–q5 all answerable from options/safety logic.
- appl-sourcing-verified-parts: 5/5 matched; q1/q3/q5 absurd; q2/q4 obvious.
- appl-thermal-safety-devices: 5/5 matched; q1/q3/q4/q5 absurd or obvious.

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | appl-gas-cooker-boundaries, combustion text | Yellow/orange flames and soot signal incomplete combustion and carbon monoxide risk | confirmed | https://www.hse.gov.uk/gas/domestic/co.htm — HSE says CO is colourless, odourless, poisonous from incomplete burning; yellow/orange flames and soot are signs. |
| 2 | appl-gas-cooker-boundaries, emergency steps | Smell gas: no switches, open doors/windows, shut gas at meter if safe, call for help | confirmed | https://www.hse.gov.uk/gas/domestic/faqs.htm — HSE says call gas emergency, open doors/windows, shut gas at meter if you know where it is. |
| 3 | appl-gas-cooker-boundaries, owner boundary | Gas work must be done by a Gas Safe registered engineer; annual servicing advised | confirmed | https://www.hse.gov.uk/gas/domestic/faqs.htm — HSE: anyone employed to work on domestic gas appliances must be Gas Safe registered; annual service advised. |
| 4 | appl-microwave-hazards, door switches | "triple-interlock door switches" | confirmed with nuance | https://www.fda.gov/radiation-emitting-products/resources-you-radiation-emitting-products/microwave-ovens — FDA standard requires two independent interlock systems plus a monitoring system. |
| 5 | appl-microwave-hazards, stored charge | HV capacitor can retain lethal charge after unplugging if bleeder fails | confirmed | https://repairfaq.org/sam/micfaq.htm — repair reference warns the HV capacitor can retain a dangerous charge for a long time after unplugging. (Trade reference, not a standards body.) |
| 6 | appl-microwave-hazards, magnetron insulator | Beryllium-oxide ceramic in magnetron; toxic dust if cracked/crushed | confirmed with nuance | https://en.wikipedia.org/wiki/Beryllium_oxide and https://www.osha.gov/beryllium — BeO is used in some microwave/cavity-magnetron ceramics; dust is hazardous when crushed/ground, while intact solid is safe to handle. |
| 7 | appl-dryer-lint-fire-prevention, lint fires | Blocked lint/vent raises heat and may cause dryer fires; cleaning is leading preventive factor | confirmed | https://en.wikipedia.org/wiki/Clothes_dryer — cites USFA data: failure to clean is leading factor in dryer fires; blocked vent increases internal temperature and may cause fire. |
| 8 | appl-dryer-lint-fire-prevention, softener film | Dryer sheets/softener leave waxy film blocking lint-screen airflow | confirmed (trade/consumer sources only) | https://search.brave.com/search?q=dryer+lint+filter+fabric+softener+waxy+film+residue — multiple repair guides and iFixit say softener leaves waxy residue; not a standards body. |
| 9 | appl-safe-disposal-recycling / appl-sealed-cooling-diagnosis | Refrigerant must be recovered, not vented, before disposal | confirmed | https://www.epa.gov/section608 — EPA Section 608 prohibits knowingly venting ozone-depleting refrigerants and their substitutes during disposal/servicing. |
| 10 | appl-thermal-safety-devices, fuse vs thermostat | Thermal fuse is one-time/non-resettable; thermal switch/thermostat can reset | confirmed | https://en.wikipedia.org/wiki/Thermal_cutoff — thermal fuse is single-use; thermal switch/cutout may reset automatically or manually. |
| 11 | appl-ac-heater-controls-limits, carpet tip-over switch | Thick/plush carpet can prevent underside tip-over switch being pressed, so heater will not run | confirmed (consumer/trade sources only) | https://search.brave.com/search?q=portable+space+heater+tip+over+switch+thick+carpet+does+not+run — multiple heater troubleshooting guides say a thick/plush carpet can stop the underside tip-over button being depressed. Not checked against a standards body. |
| 12 | appl-safe-disposal-recycling, fridge preparation | Cooling appliances should stay sealed/pipes intact until authorised recovery | confirmed | https://www.epa.gov/section608 — refrigerant recovery/disposal rules require controlled handling; lesson's "pipes intact, no venting" is consistent. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | appl-gas-cooker-boundaries.en/.ar.json, warning block | Add: fit and maintain a certified carbon monoxide alarm as an extra safeguard, never as a substitute for annual servicing; mention headache/dizziness/nausea as possible CO symptoms. | HSE strongly recommends CO alarms and lists these symptoms: https://www.hse.gov.uk/gas/domestic/faqs.htm and https://www.hse.gov.uk/gas/domestic/co.htm. Drafts S14/S15. |
| A2 | appl-thermal-safety-devices, text/terms | Clarify that "thermal cut-out (TCO)" is sometimes used for resettable thermal switches, so the one-time device should be called a thermal fuse/one-time thermal cut-out consistently. | Wikipedia thermal cutoff distinguishes single-use thermal fuse from resettable thermal switch/TCO: https://en.wikipedia.org/wiki/Thermal_cutoff. Drafts S90/S91. |
| A3 | appl-sealed-cooling-diagnosis, order step 5 | Say "frosted copper lines outside a split AC while it is trying to cool" (in heating/defrost mode outdoor frost can be normal). | Prevents misreading; general refrigeration behaviour. Drafts S16/S17. |

## Questions for the supervisor
- The quiz problem is systemic: nearly every question is answerable by choosing the only safe/sensible option, so replacing options alone will not fix some questions (for example safety-obvious q4/q5 items). I drafted exact replacement options for 36 of the worst questions (S18 onward) and recommend the reviewer rewrite the remaining flagged questions as scenario/diagnosis items rather than only swapping words.
- Is "triple-interlock" acceptable trade shorthand for the three door switches (two interlocks plus monitor), or should the text follow FDA's "two independent interlock systems plus monitoring system" wording? I drafted the more precise wording in S10/S11.
- Is the absolute "magnetron's beryllium-oxide ceramic insulator" acceptable, given BeO is only used in some magnetrons and solid BeO is safe unless crushed/machined? I drafted a hedge in S12/S13.
- The English source for "mercury-style tilt switches in very old chest models" could not be confirmed with a primary source; I treated it as a minor English claim and only fixed the Arabic omission (S9). If the English is kept, a source would be good.

## Checks not run
- `npx tsx scripts/academy/check.ts appliances --levels 3-4` (content checker)
- `npx tsx scripts/academy/check.ts appliances` (all-level field check)
- `bash scripts/agent-quick-check.sh lessons appliances --levels 3-4` / full unit tests (run log reports Vitest timeouts; not run here per tester rules)

## Lessons read
- appl-ac-heater-controls-limits.en.json / .ar.json: read in full
- appl-door-locks-switches.en.json / .ar.json: read in full
- appl-drive-belts-bearings.en.json / .ar.json: read in full
- appl-dryer-lint-fire-prevention.en.json / .ar.json: read in full
- appl-electronic-boards-hand-off.en.json / .ar.json: read in full
- appl-energy-water-efficiency-audits.en.json / .ar.json: read in full
- appl-error-codes-service-modes.en.json / .ar.json: read in full
- appl-exploded-diagrams.en.json / .ar.json: read in full
- appl-gas-cooker-boundaries.en.json / .ar.json: read in full
- appl-inlet-valves-drain-pumps.en.json / .ar.json: read in full
- appl-microwave-hazards.en.json / .ar.json: read in full
- appl-post-repair-verification.en.json / .ar.json: read in full
- appl-preventive-maintenance-schedules.en.json / .ar.json: read in full
- appl-repair-vs-replace.en.json / .ar.json: read in full
- appl-safe-disposal-recycling.en.json / .ar.json: read in full
- appl-sealed-cooling-diagnosis.en.json / .ar.json: read in full
- appl-small-motor-brush-awareness.en.json / .ar.json: read in full
- appl-sourcing-verified-parts.en.json / .ar.json: read in full
- appl-symptom-to-subsystem.en.json / .ar.json: read in full
- appl-thermal-safety-devices.en.json / .ar.json: read in full
- projects/sanad/agent-runs/2026-12-22-35-lessons-appliances-3-4-1.md: read in full
- content/academy/syllabus/appliances.json: read in full

## Lessons not read
- none

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, sanad/35-lessons-appliances-3-4, PR #17

Each entry is an exact replacement. For the quiz rows, I drafted the clearest offenders one by one (English then Arabic); the remaining flagged questions in FINDINGS need the same treatment or a new scenario stem, as noted there.

### S1: projects/sanad/product/content/academy/lessons/appliances/appl-post-repair-verification.en.json, order step 4 (step 3) picture brief and alt
Problem: P21
Old text:
```
          "brief": "Medium view of a clean home utility area with a front-loading washing machine running an empty test check on a calm dry tiled floor while a closed notebook and torch rest nearby on a dry counter, bright daylight, no people.",
          "alt": "Attended test check setup beside a washing machine in a dry utility room."
```
New text:
```
          "brief": "Medium view of a clean home utility area with a front-loading washing machine running an empty test check on a calm dry tiled floor while an adult sits nearby on a chair watching and listening with a closed notebook and torch on a dry counter, bright daylight.",
          "alt": "Adult watching an attended test check beside a washing machine in a dry utility room."
```
Why: The cycle is described as "attended", but the brief explicitly says "no people", showing the forbidden unattended test run as if correct.

### S2: projects/sanad/product/content/academy/lessons/appliances/appl-post-repair-verification.ar.json, order step 4 (step 3) picture brief and alt
Problem: P21
Old text:
```
          "brief": "منظر متوسط لغرفة غسيل منزلية نظيفة تظهر فيها غسالة أمامية تشغّل اختبارًا فارغًا فوق بلاط جاف مع دفتر مغلق ومصباح يدوي على سطح جاف مجاور في ضوء النهار دون أشخاص.",
          "alt": "ترتيب اختبار التشغيل تحت المراقبة بجانب غسالة في غرفة جافة."
```
New text:
```
          "brief": "منظر متوسط لغرفة غسيل منزلية نظيفة تظهر فيها غسالة أمامية تشغّل اختبارًا فارغًا فوق بلاط جاف بينما يجلس شخص بالغ قريبًا على كرسي يراقب وينصت وبجانبه دفتر مغلق ومصباح يدوي على سطح جاف في ضوء النهار.",
          "alt": "شخص بالغ يراقب اختبار التشغيل تحت المراقبة بجانب غسالة في غرفة جافة."
```
Why: Same as S1; Arabic must describe the same picture.

### S3: projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.en.json, order step 2
Problem: P22
Old text:
```
        "Switch off, disconnect power safely, shut water taps, and drain residual water completely from washers, dishwashers, or condenser tanks before moving (with two-person help for heavy units).",
```
New text:
```
        "For ordinary plug-in appliances only, switch off, unplug, shut water taps, and drain residual water completely from washers, dishwashers, or condenser tanks before moving (with two-person help); leave fixed gas, mains-wired, and split-AC units to licensed professionals.",
```
Why: The step otherwise tells any owner to "disconnect power safely" on any retired unit, including built-in gas or hard-wired appliances; the exercise safety note and the safe-disposal lesson already reserve these for licensed professionals.

### S4: projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.ar.json, order step 2
Problem: P22
Old text:
```
        "أطفئ الجهاز وافصل الكهرباء بأمان وأغلق الصنابير وفرّغ الماء المتبقي من الغسالات وغسالات الصحون وخزانات المكثف قبل النقل بمساعدة شخصين للأجهزة الثقيلة.",
```
New text:
```
        "للأجهزة العادية ذات القابس فقط، أطفئ الجهاز واسحب القابس وأغلق الصنابير وفرّغ الماء المتبقي من الغسالات وغسالات الصحون وخزانات المكثف قبل النقل بمساعدة شخصين؛ واترك أجهزة الغاز والكهرباء الثابتة والمكيفات المنفصلة للفنيين المرخّصين.",
```
Why: Matches S3 and keeps the Arabic safety boundary explicit.

### S5: projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.en.json, order step 4 (step 3) picture brief and alt
Problem: P23
Old text:
```
            "brief": "Clean workshop view of a plain sealed protective anti-static pouch holding a generic unmounted green appliance circuit board beside a disconnected white housing cover on a dry wooden bench, bright light, no hands, no markings.",
            "alt": "Unmounted appliance circuit board resting safely in protective packaging."
```
New text:
```
            "brief": "Close view of a gloved hand pointing at simple tick marks on a blank checklist beside a closed, unplugged household appliance on a dry kitchen counter, bright daylight, no readable words or numbers, no tools or open panels.",
            "alt": "Checklist of completed external checks beside an unplugged closed appliance."
```
Why: Step 3 asks the owner to list completed external checks, not to handle an unmounted board; the picture should reinforce owner-level external preparation, not board removal.

### S6: projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.ar.json, order step 4 (step 3) picture brief and alt
Problem: P23
Old text:
```
            "brief": "منظر نظيف على طاولة ورشة خشبية جافة يعرض كيسًا واقيًا مضادًا للكهرباء الساكنة يحوي لوحة إلكترونية خضراء عامة غير مركبة بجانب غطاء أبيض مفكوك في إضاءة ساطعة دون أيدٍ ودون كتابة.",
            "alt": "لوحة دوائر إلكترونية غير مركبة محفوظة بأمان داخل غلاف واقٍ."
```
New text:
```
            "brief": "لقطة قريبة ليد ترتدي قفازًا تشير إلى علامات تأشير بسيطة على قائمة فارغة بجانب جهاز منزلي مغلق ومفصول على سطح مطبخ جاف في ضوء النهار دون حروف أو أرقام مقروءة ودون أدوات أو أغطية مفتوحة.",
            "alt": "قائمة بالفحوص الخارجية المنجزة بجانب جهاز مغلق ومفصول."
```
Why: Matches S5 and keeps the same picture slot and meaning.

### S7: projects/sanad/product/content/academy/lessons/appliances/appl-symptom-to-subsystem.ar.json, body paragraph 4
Problem: P24
Old text:
```
فاشك في سير الحركة أو قارنته.
```
New text:
```
فاشك في سير الحركة أو القارنة.
```
Why: "القارنة" is the shaft coupling; "قارنته" means "you compared it" and breaks the Arabic diagnostic sentence.

### S8: projects/sanad/product/content/academy/lessons/appliances/appl-post-repair-verification.ar.json, warning block
Problem: P25
Old text:
```
لا تفحص خلف جهاز يعمل بالانضغاط قرب المقابس الحية،
```
New text:
```
لا تحشر يدك أو جسمك خلف جهاز يعمل قرب المقابس الحية،
```
Why: "بالانضغاط" is a literal mistranslation of "by squeezing" and reads unnaturally; this keeps the safety meaning clear.

### S9: projects/sanad/product/content/academy/lessons/appliances/appl-safe-disposal-recycling.ar.json, body paragraph 1
Problem: P26
Old text:
```
كما تحوي أجهزة التبريد زيوت ضاغط ولوحات إلكترونية كثيفة يجب إبعادها عن مكبات النفايات ومصارف التربة.
```
New text:
```
كما تحوي أجهزة التبريد القديمة زيوت ضاغط ومفاتيح ميلان زئبقية في بعض الطرازات الصدرية القديمة جدًا ولوحات إلكترونية كثيفة يجب إبعادها عن مكبات النفايات ومصارف التربة.
```
Why: Restores the English detail about old mercury-style tilt switches that was missing in Arabic.

### S10: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.en.json, body paragraph 2
Problem: P27
Old text:
```
**triple-interlock door switches** carefully calibrated
```
New text:
```
**door interlock switches** (usually two independent interlocks plus a monitoring switch) carefully calibrated
```
Why: FDA describes two independent interlock systems plus a monitoring system (https://www.fda.gov/radiation-emitting-products/resources-you-radiation-emitting-products/microwave-ovens); this is precise and still teaches the ordinary three-switch arrangement.

### S11: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.ar.json, body paragraph 2
Problem: P27
Old text:
```
**مفاتيح أمان الباب الثلاثية** المعايَرة بدقة
```
New text:
```
**مفاتيح أمان الباب** (غالبًا قفلان مستقلان ومفتاح مراقبة) المعايَرة بدقة
```
Why: Matches S10 and FDA wording.

### S12: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.en.json, body paragraph 2
Problem: P27
Old text:
```
the **magnetron's beryllium-oxide ceramic insulator** (toxic dust if cracked or crushed)
```
New text:
```
the **magnetron's ceramic insulator, which can contain beryllium oxide** (toxic dust if cracked or crushed)
```
Why: Beryllium oxide is used in some cavity magnetrons, not guaranteed in every tube, and its dust hazard is mainly when crushed/machined (https://en.wikipedia.org/wiki/Beryllium_oxide; OSHA https://www.osha.gov/beryllium).

### S13: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.ar.json, body paragraph 2
Problem: P27
Old text:
```
و**العازل الخزفي للماجنترون** (الذي يشكّل غباره خطرًا سامًا إن انكسر أو سُحق)
```
New text:
```
و**العازل الخزفي للماجنترون الذي قد يحتوي على أكسيد البريليوم** (الذي يشكّل غباره خطرًا سامًا إن انكسر أو سُحق)
```
Why: Restores the omitted beryllium-oxide name in Arabic and mirrors the hedged English.

### S14: projects/sanad/product/content/academy/lessons/appliances/appl-gas-cooker-boundaries.en.json, warning block
Problem: addition A1
Old text:
```
Evacuate immediately and call emergency services or a licensed gas technician from outside.
```
New text:
```
Evacuate immediately and call emergency services or a licensed gas technician from outside. Fit and maintain a certified carbon monoxide alarm as an extra safeguard—never as a substitute for annual servicing—and seek urgent medical advice if anyone develops headache, dizziness, or nausea.
```
Why: HSE strongly recommends CO alarms and lists these CO-exposure symptoms: https://www.hse.gov.uk/gas/domestic/faqs.htm and https://www.hse.gov.uk/gas/domestic/co.htm.

### S15: projects/sanad/product/content/academy/lessons/appliances/appl-gas-cooker-boundaries.ar.json, warning block
Problem: addition A1
Old text:
```
أخلِ المكان فورًا واتصل بالطوارئ أو فني غاز مرخّص من الخارج.
```
New text:
```
أخلِ المكان فورًا واتصل بالطوارئ أو فني غاز مرخّص من الخارج. ثبّت جهاز إنذار معتمدًا لأول أكسيد الكربون وصنه كاحتياط إضافي—وليس بديلًا عن الصيانة السنوية—واطلب المشورة الطبية العاجلة إذا ظهر لدى أي شخص صداع أو دوار أو غثيان.
```
Why: Matches S14 and the HSE CO-alarm/symptom guidance.

### S16: projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.en.json, order step 5
Problem: addition A3
Old text:
```
        "Watch for classic sealed-system warning clues—partial uneven frost confined to one corner of an evaporator plate, frosted copper lines outside a split AC, oil residue near pipe joints, or continuous running with zero real cooling—and call a certified technician.",
```
New text:
```
        "Watch for classic sealed-system warning clues—partial uneven frost confined to one corner of an evaporator plate, frosted copper lines outside a split AC while it is trying to cool, oil residue near pipe joints, or continuous running with zero real cooling—and call a certified technician.",
```
Why: In heating/defrost mode outdoor frost can be normal; qualifying "trying to cool" avoids mislabelling normal winter operation as a sealed-system fault.

### S17: projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.ar.json, order step 5
Problem: addition A3
Old text:
```
        "انتبه لقرائن الدائرة المغلقة الكلاسيكية—صقيع جزئي غير متوازن في ركن واحد من لوح التبريد، أو تجمد الأنابيب النحاسية خارج المكيف، أو آثار زيت قرب الوصلات، أو عمل مستمر دون أي تبريد—واستدعِ فنيًا معتمدًا.",
```
New text:
```
        "انتبه لقرائن الدائرة المغلقة الكلاسيكية—صقيع جزئي غير متوازن في ركن واحد من لوح التبريد، أو تجمد الأنابيب النحاسية خارج المكيف أثناء محاولة التبريد، أو آثار زيت قرب الوصلات، أو عمل مستمر دون أي تبريد—واستدعِ فنيًا معتمدًا.",
```
Why: Matches S16.

### S18: projects/sanad/product/content/academy/lessons/appliances/appl-symptom-to-subsystem.en.json, quiz q2 options
Problem: P1
Old text:
```
      "options": [
        "Power supply at the outlet, breaker, plug, and cord outside",
        "Mechanical drive including belts, pulleys, and motor bearings",
        "Water or airflow hoses, external filters, and condensate drains",
        "Heating or cooling components such as elements and thermostats"
      ],
```
New text:
```
      "options": [
        "Power supply at the outlet, breaker, plug, and cord outside",
        "Control panel button membrane or display circuit that has failed internally",
        "Door safety interlock or lid switch that is holding the machine idle",
        "Main control board connector or low-voltage display supply inside"
      ],
```
Why: The old distractors were unrelated subsystems that a dead-panel symptom cannot point to; these are plausible first checks an owner might confuse with the power supply.

### S19: projects/sanad/product/content/academy/lessons/appliances/appl-symptom-to-subsystem.ar.json, quiz q2 options
Problem: P1
Old text:
```
      "options": [
        "تغذية الطاقة من المقبس والقاطع والقابس والسلك الظاهر",
        "الحركة الميكانيكية شاملة السيور والبكرات ورولمان المحرك",
        "مسارات المياه والهواء والخراطيم والفلاتر ومصارف التكثيف",
        "عناصر التسخين والتبريد مثل السخانات ومنظمات الحرارة"
      ],
```
New text:
```
      "options": [
        "تغذية الطاقة من المقبس والقاطع والقابس والسلك الظاهر",
        "لوحة أزرار الواجهة أو دائرة الشاشة التي تعطلت داخليًا",
        "قفل أمان الباب أو مفتاح الغطاء الذي يبقي الجهاز متوقفًا",
        "موصل اللوحة الرئيسية أو مغذي الشاشة منخفض الجهد بالداخل"
      ],
```
Why: Matches S18 in order and meaning.

### S20: projects/sanad/product/content/academy/lessons/appliances/appl-symptom-to-subsystem.en.json, quiz q3 options
Problem: P1
Old text:
```
      "options": [
        "Sudden faults are always electrical; slow ones are not",
        "Slow faults repair themselves once the machine has rested",
        "The timing shows whether the guarantee covers the repair",
        "Sudden stops hint at jams; slow loss hints at wear or clogs"
      ],
```
New text:
```
      "options": [
        "Sudden faults point to worn seals, while slow faults point to tripped switches",
        "Slow faults point to failed control boards, while sudden faults point to dust or scale",
        "Sudden faults point to worn belts, while slow faults point to loose door interlocks",
        "Sudden stops hint at jams; slow loss hints at wear or clogs"
      ],
```
Why: The old options were absurd absolutes; these are plausible reversed beliefs about sudden versus gradual faults.

### S21: projects/sanad/product/content/academy/lessons/appliances/appl-symptom-to-subsystem.ar.json, quiz q3 options
Problem: P1
Old text:
```
      "options": [
        "لأن الأعطال المفاجئة كهربائية دائمًا والبطيئة ليست كذلك",
        "لأن الأعطال البطيئة تزول وحدها بعد إراحة الجهاز",
        "لأن التوقيت يبين هل يغطي الضمان تكلفة الإصلاح",
        "لأن التوقف المفاجئ يرجح الانحشار والبطيء يرجح التآكل"
      ],
```
New text:
```
      "options": [
        "لأن العطل المفاجئ يرجح تآكل الجلدات والبطيء يرجح انفصال القواطع",
        "لأن العطل البطيء يرجح تلف لوحة التحكم والمفاجئ يرجح الغبار والتكلس",
        "لأن العطل المفاجئ يرجح تآكل السيور والبطيء يرجح ارتخاء الأقفال",
        "لأن التوقف المفاجئ يرجح الانحشار والبطيء يرجح التآكل"
      ],
```
Why: Matches S20.

### S22: projects/sanad/product/content/academy/lessons/appliances/appl-ac-heater-controls-limits.en.json, quiz q3 options
Problem: P2
Old text:
```
      "options": [
        "Soft pile keeps the underside tip-over plunger unpressed",
        "Carpet insulates the heater from the floor, so it has no earth",
        "Static from the carpet makes the control switch lock itself off",
        "The thermostat reads the warm carpet and thinks the room is hot"
      ],
```
New text:
```
      "options": [
        "Soft pile keeps the underside tip-over plunger unpressed",
        "Carpet fibres cover the thermostat sensor so it reads the room as warm",
        "The heater cannot earth through carpet pile, so its safety circuit stays open",
        "Static electricity from the carpet keeps the push-button control locked off"
      ],
```
Why: Replaces impossible switch-lock/earthed-carpet effects with plausible beginner beliefs about sensor blockage and earthing.

### S23: projects/sanad/product/content/academy/lessons/appliances/appl-ac-heater-controls-limits.ar.json, quiz q3 options
Problem: P2
Old text:
```
      "options": [
        "لأن الوبر الناعم يمنع انضغاط دبوس أمان الانقلاب في القاعدة",
        "لأن السجاد يعزل المدفأة عن الأرض فتفقد التأريض",
        "لأن الكهرباء الساكنة في السجاد تقفل مفتاح التشغيل",
        "لأن الثرموستات يقرأ دفء السجاد فيظن الغرفة حارة"
      ],
```
New text:
```
      "options": [
        "لأن الوبر الناعم يمنع انضغاط دبوس أمان الانقلاب في القاعدة",
        "لأن ألياف السجاد تغطي مجس الثرموستات فيقرأ الغرفة دافئة",
        "لأن المدفأة لا تستطيع التأريض عبر السجاد فيبقى قاطع السلامة مفتوحًا",
        "لأن الكهرباء الساكنة في السجاد تبقي زر التشغيل مقفلًا"
      ],
```
Why: Matches S22.

### S24: projects/sanad/product/content/academy/lessons/appliances/appl-door-locks-switches.en.json, quiz q3 options
Problem: P3
Old text:
```
      "options": [
        "A sagging door hinge or lint packed inside the frame latch recess",
        "Too much detergent foam pressing against the inside of the door",
        "Low water pressure, so the machine cannot tell the door is shut",
        "A cabinet standing slightly off level on its adjustable rear feet"
      ],
```
New text:
```
      "options": [
        "A sagging door hinge or lint packed inside the frame latch recess",
        "A thin film of detergent foam coating the hidden door switch contacts",
        "Low water pressure so the flow sensor cannot confirm the door is shut",
        "A cabinet standing slightly off level on its adjustable rear feet"
      ],
```
Why: Keeps the correct hinge/lint answer but replaces the absurd water-pressure/levelling distractors with plausible misunderstanding of switch contamination and sensing.

### S25: projects/sanad/product/content/academy/lessons/appliances/appl-door-locks-switches.ar.json, quiz q3 options
Problem: P3
Old text:
```
      "options": [
        "ترهّل مفصلة الباب أو تجمّع الوبر داخل فتحة القفل بالهيكل",
        "رغوة منظف زائدة تضغط على الباب من الداخل",
        "ضعف ضغط الماء فلا تعرف الغسالة أن الباب مغلق",
        "ميل الهيكل قليلًا على أرجله الخلفية القابلة للضبط"
      ],
```
New text:
```
      "options": [
        "ترهّل مفصلة الباب أو تجمّع الوبر داخل فتحة القفل بالهيكل",
        "طبقة رقيقة من رغوة المنظف تغطي تلامسات مفتاح الباب المخفية",
        "ضعف ضغط الماء فلا يستطيع حساس التدفق تأكيد إغلاق الباب",
        "ميل الهيكل قليلًا على أرجله الخلفية القابلة للضبط"
      ],
```
Why: Matches S24.

### S26: projects/sanad/product/content/academy/lessons/appliances/appl-door-locks-switches.en.json, quiz q4 options
Problem: P3
Old text:
```
      "options": [
        "Other locks are refused only because they cancel the maker's guarantee",
        "Locks from other models always have a weaker plastic shell and hook",
        "Contact layout, plug keys, unlock delay, and thermal rating can still differ",
        "The control board reads the part number and rejects every other lock"
      ],
```
New text:
```
      "options": [
        "Other locks are refused only because their printed warranty becomes void",
        "A different lock fits, but its plastic hook will almost always snap early",
        "Contact layout, plug keys, unlock delay, and thermal rating can still differ",
        "A different lock works, but only if the old wiring plug is cut and reused"
      ],
```
Why: Replaces the impossible "board reads part number" and absolute "weak shell" with plausible owner beliefs about warranty, plastic durability and rewiring a plug.

### S27: projects/sanad/product/content/academy/lessons/appliances/appl-door-locks-switches.ar.json, quiz q4 options
Problem: P3
Old text:
```
      "options": [
        "لأن الأقفال الأخرى مرفوضة فقط لأنها تلغي الضمان",
        "لأن أقفال الطرازات الأخرى ذات غلاف وخطاف أضعف دائمًا",
        "لأن ترتيب التلامسات والقابس والزمن والتحمّل الحراري قد تختلف",
        "لأن اللوحة تقرأ رقم القطعة وترفض أي قفل آخر"
      ],
```
New text:
```
      "options": [
        "لأن الضمان المطبوع يصبح لاغيًا وهذا هو الفرق الحقيقي الوحيد",
        "لأن القفل البديل يدخل مكانه لكن خطافه البلاستيكي ينكسر غالبًا",
        "لأن ترتيب التلامسات والقابس والزمن والتحمّل الحراري قد تختلف",
        "لأن القفل البديل يعمل فقط إذا فُصل قابس الأسلاك القديم وأُعيد استخدامه"
      ],
```
Why: Matches S26.

### S28: projects/sanad/product/content/academy/lessons/appliances/appl-drive-belts-bearings.en.json, quiz q1 options
Problem: P4
Old text:
```
      "options": [
        "A slipped, glazed, or snapped drive belt between motor and pulley",
        "Rusted drum bearings that have locked the motor shaft in place",
        "A clogged coin trap that keeps the drum stopped until it is cleaned",
        "A failed door lock that lets the motor run but holds the drum still"
      ],
```
New text:
```
      "options": [
        "A slipped, glazed, or snapped drive belt between motor and pulley",
        "A cracked drum spider separating the inner drum from its rear shaft",
        "A stretched belt that slips only under a full wet load, not while empty",
        "A blocked pressure hose keeping the control in a spin-pause mode"
      ],
```
Why: The old coin-trap/door-lock explanations contradict the symptom (water emptied, motor runs); the replacements are plausible drive/control faults.

### S29: projects/sanad/product/content/academy/lessons/appliances/appl-drive-belts-bearings.ar.json, quiz q1 options
Problem: P4
Old text:
```
      "options": [
        "انزلاق أو تآكل أو انقطاع سير الحركة بين المحرك والبكرة",
        "صدأ رولمان الحوض الذي أوقف محور المحرك تمامًا عن الدوران",
        "انسداد مصفاة العملات الذي يوقف الحوض حتى تُنظف",
        "تعطل قفل الباب الذي يشغّل المحرك ويمنع حركة الحوض"
      ],
```
New text:
```
      "options": [
        "انزلاق أو تآكل أو انقطاع سير الحركة بين المحرك والبكرة",
        "تشقق صليبة الحوض التي تفصل الأسطوانة الداخلية عن محورها الخلفي",
        "تمدد السير بحيث ينزلق تحت الغسيل المبلل فقط لا وهو فارغ",
        "انسداد خرطوم الضغط الذي يبقي التحكم في وضع إيقاف العصر"
      ],
```
Why: Matches S28.

### S30: projects/sanad/product/content/academy/lessons/appliances/appl-drive-belts-bearings.en.json, quiz q4 options
Problem: P4
Old text:
```
      "options": [
        "Direct-drive motors whose magnets must be replaced with the bearings",
        "Concrete weights that are glued to the tub and break when removed",
        "Ribbed drive belts that have to be cut off and renewed every time",
        "Heat-welded plastic outer tubs requiring whole-tub assembly replacement"
      ],
```
New text:
```
      "options": [
        "Direct-drive motors whose rotor magnets must be renewed together with the bearings",
        "Bolted concrete counterweights that must be replaced as a sealed set each time",
        "Ribbed belts that must be cut and renewed whenever the rear cover is opened",
        "Heat-welded plastic outer tubs requiring whole-tub assembly replacement"
      ],
```
Why: Replaces absurd glued weights/cut belts/direct-drive-magnet claims with plausible trade-offs about tub construction and parts cost.

### S31: projects/sanad/product/content/academy/lessons/appliances/appl-drive-belts-bearings.ar.json, quiz q4 options
Problem: P4
Old text:
```
      "options": [
        "محركات الدفع المباشر التي تُستبدل مغانطها مع الرولمان",
        "أثقال خرسانية ملصقة بالحوض تنكسر دائمًا عند إزالتها",
        "سيور محززة يجب قطعها وتجديدها مع كل إصلاح للرولمان",
        "الأحواض البلاستيكية الملحومة حراريًا التي تتطلب تبديل المجموعة"
      ],
```
New text:
```
      "options": [
        "محركات الدفع المباشر التي تُستبدل مغانط دوّارها مع الرولمان",
        "أثقال خرسانية مثبتة ببراغٍ يجب تبديلها كطقم محكم عند كل فك",
        "سيور محززة يجب قطعها وتجديدها كلما فُتح الغطاء الخلفي للجهاز",
        "الأحواض البلاستيكية الملحومة حراريًا التي تتطلب تبديل المجموعة"
      ],
```
Why: Matches S30.

### S32: projects/sanad/product/content/academy/lessons/appliances/appl-dryer-lint-fire-prevention.en.json, quiz q4 options
Problem: P5
Old text:
```
      "options": [
        "Fine lint still escapes past the screen into hidden heater and fan bays",
        "Thermal fuses wear out with age and must be renewed at every yearly service",
        "The screen mesh widens with use and only a workshop can tighten it",
        "Softener wax builds up in the drum bearings and slows the drum down"
      ],
```
New text:
```
      "options": [
        "Fine lint still escapes past the screen into hidden heater and fan bays",
        "Thermal fuses slowly weaken with age and should be renewed at each yearly service",
        "The mesh screen stretches wider with years and only a workshop can tighten it",
        "Softener wax coats the hidden motor brushes and makes the drum run slow"
      ],
```
Why: Replaces the silly bearing-wax/mesh-widening claims with plausible but wrong maintenance beliefs while keeping the correct hidden-lint answer.

### S33: projects/sanad/product/content/academy/lessons/appliances/appl-dryer-lint-fire-prevention.ar.json, quiz q4 options
Problem: P5
Old text:
```
      "options": [
        "لتسلّل وبر دقيق يتجاوز المصفاة نحو بيت السخان والمروحة",
        "لأن الفيوز الحراري يبلى بالعمر ويجب تجديده في كل صيانة",
        "لأن ثقوب المصفاة تتسع بالاستخدام ولا يشدها إلا مختص",
        "لأن شمع المنعّم يتراكم في رولمان الحوض فيبطئ دورانه"
      ],
```
New text:
```
      "options": [
        "لتسلّل وبر دقيق يتجاوز المصفاة نحو بيت السخان والمروحة",
        "لأن الفيوز الحراري يضعف تدريجيًا بالعمر ويُجدد في كل صيانة سنوية",
        "لأن شبكة المصفاة تتمدد مع السنين ولا يشدها إلا ورشة مختصة",
        "لأن شمع المنعّم يتراكم على فحمات المحرك فيبطئ دوران الحوض"
      ],
```
Why: Matches S32.

### S34: projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.en.json, quiz q4 options
Problem: P6
Old text:
```
      "options": [
        "Because a new board has to charge overnight before its first start",
        "Because the old board's fault codes stay stored in the wiring harness",
        "Because it may require exact model-revision firmware programming first",
        "Because new boards only work once every pump and valve is renewed too"
      ],
```
New text:
```
      "options": [
        "Because a new board must charge its backup capacitor overnight before first start",
        "Because the old board's fault codes remain stored in the machine's wiring harness",
        "Because it may require exact model-revision firmware programming first",
        "Because new boards only start after every connected pump and valve is renewed"
      ],
```
Why: Removes impossible harness-stored-codes/overnight-charge phrasing and substitutes plausible board-commissioning misconceptions.

### S35: projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.ar.json, quiz q4 options
Problem: P6
Old text:
```
      "options": [
        "لأن اللوحة الجديدة يجب أن تُشحن ليلة كاملة قبل أول تشغيل",
        "لأن رموز أعطال اللوحة القديمة تبقى مخزنة في الضفيرة",
        "لأنها قد تتطلب برمجة خاصة مطابقة لرمز إصدار الطراز الدقيق",
        "لأن اللوحة الجديدة لا تعمل إلا بعد تجديد كل المضخات والصمامات"
      ],
```
New text:
```
      "options": [
        "لأن اللوحة الجديدة يجب أن تشحن مكثفها الاحتياطي ليلة كاملة قبل أول تشغيل",
        "لأن رموز أعطال اللوحة القديمة تبقى مخزنة في ضفيرة الأسلاك",
        "لأنها قد تتطلب برمجة خاصة مطابقة لرمز إصدار الطراز الدقيق",
        "لأن اللوحة الجديدة لا تبدأ إلا بعد تجديد كل مضخة وصمام متصل بها"
      ],
```
Why: Matches S34.

### S36: projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.en.json, quiz q5 options
Problem: P6
Old text:
```
      "options": [
        "Mains voltage that stays in the power cable until it is plugged in again",
        "Heat in the heatsinks, which is the only risk once the plug is out",
        "A motor that keeps feeding full mains power back through the plug",
        "Dangerous DC voltage still held inside the large filter capacitors"
      ],
```
New text:
```
      "options": [
        "Mains voltage that stays trapped in the power cable until it is plugged in again",
        "Residual heat in the heatsinks, which is the only risk once the plug is removed",
        "A spindle motor that keeps generating mains power back through the plug",
        "Dangerous DC voltage still held inside the large filter capacitors"
      ],
```
Why: Rewords the three impossible/absurd distractors into plausible misconceptions about stored heat, cable voltage and motor backfeed.

### S37: projects/sanad/product/content/academy/lessons/appliances/appl-electronic-boards-hand-off.ar.json, quiz q5 options
Problem: P6
Old text:
```
      "options": [
        "جهد الشبكة الذي يبقى في سلك الطاقة حتى إعادة توصيله",
        "حرارة المشتتات وهي الخطر الوحيد بعد فصل القابس",
        "محرك يستمر في إعادة كهرباء الشبكة كاملة عبر القابس",
        "جهد مستمر خطر ما زال محتجزًا داخل مكثفات الترشيح الكبيرة"
      ],
```
New text:
```
      "options": [
        "جهد الشبكة الذي يبقى محتجزًا في سلك الطاقة حتى إعادة توصيله",
        "حرارة متبقية في المشتتات وهي الخطر الوحيد بعد نزع القابس",
        "محرك يدور ببطء فيولّد كهرباء شبكة معاكسة عبر القابس",
        "جهد مستمر خطر ما زال محتجزًا داخل مكثفات الترشيح الكبيرة"
      ],
```
Why: Matches S36.

### S38: projects/sanad/product/content/academy/lessons/appliances/appl-energy-water-efficiency-audits.en.json, quiz q3 options
Problem: P7
Old text:
```
      "options": [
        "Because an appliance drops one letter for every few years of use",
        "Because regulators rescale the letter grades under stricter limits",
        "Because new labels count only water use and leave out electricity",
        "Because each maker chooses its own letters, so none can be compared"
      ],
```
New text:
```
      "options": [
        "Because an appliance loses roughly one letter grade for every few years of use",
        "Because regulators rescale the letter grades under stricter limits",
        "Because newer labels measure only water use and no longer include electricity",
        "Because each maker prints its own letter scale, so cross-brand comparison is impossible"
      ],
```
Why: Keeps the correct rescaling fact but makes the three wrong options plausible label-reading misconceptions.

### S39: projects/sanad/product/content/academy/lessons/appliances/appl-energy-water-efficiency-audits.ar.json, quiz q3 options
Problem: P7
Old text:
```
      "options": [
        "لأن الجهاز يفقد حرفًا كاملًا من تصنيفه كل بضع سنوات من الاستخدام",
        "لأن الجهات التنظيمية تعيد معايرة حدود الحروف وفق معايير أشد",
        "لأن البطاقات الجديدة تحسب المياه فقط وتترك الكهرباء",
        "لأن كل شركة تختار حروفها الخاصة فلا تصح أي مقارنة"
      ],
```
New text:
```
      "options": [
        "لأن الجهاز يفقد حرفًا من تصنيفه كل بضع سنوات من الاستخدام",
        "لأن الجهات التنظيمية تعيد معايرة حدود الحروف وفق معايير أشد",
        "لأن البطاقات الجديدة تقيس المياه فقط ولم تعد تشمل الكهرباء",
        "لأن كل شركة تطبع سلم حروف خاصًا بها فلا تصح المقارنة بينها"
      ],
```
Why: Matches S38.

### S40: projects/sanad/product/content/academy/lessons/appliances/appl-energy-water-efficiency-audits.en.json, quiz q5 options
Problem: P7
Old text:
```
      "options": [
        "Taking off the rear covers so that the motor and coils run cooler",
        "Using only quick programmes, because a shorter cycle always costs less",
        "Fixing simple maintenance waste like filters, coils, scale, and cycle habits",
        "Checking only the label letter, since a newer letter always saves money"
      ],
```
New text:
```
      "options": [
        "Removing the rear covers so that the motor and condenser coils run cooler",
        "Choosing only quick programmes, because a shorter cycle always uses less energy",
        "Fixing simple maintenance waste like filters, coils, scale, and cycle habits",
        "Checking only the energy label letter, since any newer letter guarantees savings"
      ],
```
Why: Rewrites the absurd "quick programme always cheaper/newer letter always saves" options as plausible efficiency myths.

### S41: projects/sanad/product/content/academy/lessons/appliances/appl-energy-water-efficiency-audits.ar.json, quiz q5 options
Problem: P7
Old text:
```
      "options": [
        "نزع الأغطية الخلفية كي يعمل المحرك والملفات بحرارة أقل",
        "الاكتفاء بالبرامج السريعة وحدها لأن الدورة الأقصر أوفر دائمًا للطاقة",
        "إصلاح هدر الصيانة البسيط كالفلاتر والملفات والتكلس والعادات",
        "النظر إلى حرف البطاقة فقط لأن الحرف الأحدث يوفر دائمًا"
      ],
```
New text:
```
      "options": [
        "نزع الأغطية الخلفية كي يعمل المحرك وملفات المكثف بحرارة أقل",
        "اختيار البرامج السريعة وحدها لأن الدورة الأقصر تستهلك طاقة أقل دائمًا",
        "إصلاح هدر الصيانة البسيط كالفلاتر والملفات والتكلس والعادات",
        "النظر إلى حرف البطاقة فقط لأن أي حرف أحدث يضمن التوفير دائمًا"
      ],
```
Why: Matches S40.

### S42: projects/sanad/product/content/academy/lessons/appliances/appl-error-codes-service-modes.en.json, quiz q2 options
Problem: P8
Old text:
```
      "options": [
        "Because only authorised dealers are allowed to read code tables",
        "Because appliance codes vary across brands and model revisions",
        "Because codes on older tables are always shorter than new ones",
        "Because the letters match everywhere and only the digits differ"
      ],
```
New text:
```
      "options": [
        "Because only authorised dealers have the legal right to read manufacturer code tables",
        "Because appliance codes vary across brands and model revisions",
        "Because codes printed on older tables are always shorter than codes on newer tables",
        "Because the letters stay identical everywhere and only the numeric digits differ"
      ],
```
Why: The old distractors were obvious absurdities; these are still wrong but framed as plausible misreadings of code tables.

### S43: projects/sanad/product/content/academy/lessons/appliances/appl-error-codes-service-modes.ar.json, quiz q2 options
Problem: P8
Old text:
```
      "options": [
        "لأن قراءة جداول الرموز مسموحة للوكلاء المعتمدين فقط",
        "لأن رموز الأعطال تختلف بين الشركات وحتى بين إصدارات الطراز",
        "لأن رموز الجداول القديمة أقصر دائمًا من رموز الأجهزة الحديثة",
        "لأن الأحرف موحدة بين الشركات والأرقام وحدها تختلف"
      ],
```
New text:
```
      "options": [
        "لأن قراءة جداول رموز المصنّع حق قانوني محصور بالوكلاء المعتمدين",
        "لأن رموز الأعطال تختلف بين الشركات وحتى بين إصدارات الطراز",
        "لأن رموز الجداول القديمة أقصر دائمًا من رموز الطرازات الحديثة",
        "لأن الأحرف تبقى متطابقة في كل مكان والأرقام وحدها هي التي تختلف"
      ],
```
Why: Matches S42.

### S44: projects/sanad/product/content/academy/lessons/appliances/appl-error-codes-service-modes.en.json, quiz q5 options
Problem: P8
Old text:
```
      "options": [
        "It switches off the door lock and other protection until serviced",
        "It repairs the fault but hides it from the technician afterwards",
        "It cancels the guarantee, which is the only real disadvantage",
        "It erases stored diagnostic clues without fixing the underlying fault"
      ],
```
New text:
```
      "options": [
        "It disables the door lock and other safety circuits until the next service visit",
        "It repairs the fault temporarily but hides the repair from the technician",
        "It cancels the maker's guarantee, which is the only genuine disadvantage",
        "It erases stored diagnostic clues without fixing the underlying fault"
      ],
```
Why: Recasts absurd contradictory options as plausible fears about resetting (safety lockout, temporary repair, warranty).

### S45: projects/sanad/product/content/academy/lessons/appliances/appl-error-codes-service-modes.ar.json, quiz q5 options
Problem: P8
Old text:
```
      "options": [
        "يعطل قفل الباب ووسائل الحماية حتى موعد الصيانة",
        "يصلح العطل لكنه يخفيه عن الفني بعد ذلك",
        "يلغي الضمان وهو العيب الحقيقي الوحيد",
        "يمسح قرائن التشخيص المحفوظة دون إصلاح العطل الحقيقي"
      ],
```
New text:
```
      "options": [
        "يعطل قفل الباب ودوائر الحماية الأخرى حتى زيارة الصيانة القادمة",
        "يصلح العطل مؤقتًا لكنه يخفي ذلك الإصلاح عن الفني",
        "يلغي ضمان الشركة وهذا هو العيب الحقيقي الوحيد",
        "يمسح قرائن التشخيص المحفوظة دون إصلاح العطل الحقيقي"
      ],
```
Why: Matches S44.

### S46: projects/sanad/product/content/academy/lessons/appliances/appl-exploded-diagrams.en.json, quiz q1 options
Problem: P9
Old text:
```
      "options": [
        "Makers change suppliers or plugs mid-run under updated revisions",
        "One of the two must be a copy that is sold under the brand's borrowed name",
        "Parts wear to the shape of each home's water and washing habits",
        "The newer machine always takes larger parts than the older one"
      ],
```
New text:
```
      "options": [
        "Makers change suppliers or plugs mid-run under updated revisions",
        "One machine must be a grey-market copy sold under the same front badge",
        "Internal parts mould themselves to each household's water hardness and load habits",
        "The newer machine always uses larger standard parts than earlier production runs"
      ],
```
Why: Replaces the absurd copy/wear-to-shape/larger-parts options with plausible sourcing and production beliefs.

### S47: projects/sanad/product/content/academy/lessons/appliances/appl-exploded-diagrams.ar.json, quiz q1 options
Problem: P9
Old text:
```
      "options": [
        "تغيّر الشركات المورّدين أو الموصلات خلال الإنتاج برموز إصدار جديدة",
        "يكون أحد الجهازين نسخة مقلدة تحمل اسم الشركة نفسه",
        "تتشكل القطع مع الزمن بحسب ماء كل منزل وعادات الغسيل فيه فلا تتطابق",
        "يأخذ الجهاز الأحدث دائمًا قطعًا أكبر من الجهاز الأقدم"
      ],
```
New text:
```
      "options": [
        "تغيّر الشركات المورّدين أو الموصلات خلال الإنتاج برموز إصدار جديدة",
        "يكون أحد الجهازين نسخة من السوق الرمادي تحمل الشعار الأمامي نفسه",
        "تتشكل القطع الداخلية بحسب عسر ماء كل منزل وعادات الغسيل",
        "يستخدم الجهاز الأحدث دائمًا قطعًا أكبر من دفعات الإنتاج الأقدم"
      ],
```
Why: Matches S46.

### S48: projects/sanad/product/content/academy/lessons/appliances/appl-exploded-diagrams.en.json, quiz q4 options
Problem: P9
Old text:
```
      "options": [
        "Because a supplier's guarantee is valid only when the whole kit is bought",
        "Because the new part will not start until the board detects a new seal",
        "Because a second clamp must be stacked on each joint to hold the pressure",
        "Because reusing flattened seals or stretched clamps often leaks straight away"
      ],
```
New text:
```
      "options": [
        "Because the supplier's parts guarantee is valid only when the complete kit is purchased",
        "Because the appliance will refuse to start until its board detects a fresh seal",
        "Because two clamps must be stacked on every joint to withstand household pressure",
        "Because reusing flattened seals or stretched clamps often leaks straight away"
      ],
```
Why: Rewrites the impossible board-detects-seal and stacked-clamp absurdities as plausible parts-ordering misconceptions.

### S49: projects/sanad/product/content/academy/lessons/appliances/appl-exploded-diagrams.ar.json, quiz q4 options
Problem: P9
Old text:
```
      "options": [
        "لأن ضمان المورّد لا يسري إلا عند شراء الطقم كاملًا",
        "لأن القطعة الجديدة لا تعمل حتى تستشعر اللوحة حشية جديدة",
        "لأن كل وصلة تحتاج مشبكًا ثانيًا فوق الأول لتحمّل الضغط",
        "لأن إعادة استخدام الحشيات المسطّحة والمشابك المتمددة يسبّب التسرب"
      ],
```
New text:
```
      "options": [
        "لأن ضمان قطع المورّد لا يسري إلا عند شراء الطقم الكامل معًا",
        "لأن الجهاز يرفض البدء حتى تستشعر لوحته وجود حشية جديدة",
        "لأن كل وصلة تحتاج مشبكين متراكبين لتحمّل ضغط مياه المنزل",
        "لأن إعادة استخدام الحشيات المسطّحة والمشابك المتمددة يسبّب التسرب"
      ],
```
Why: Matches S48.

### S50: projects/sanad/product/content/academy/lessons/appliances/appl-gas-cooker-boundaries.en.json, quiz q3 question and options
Problem: P10
Old text:
```
      "question": "You enter the kitchen and notice a sharp rotten-egg gas smell. What must you avoid doing immediately?",
      "options": [
        "Walking calmly outdoors into fresh air and leaving interior doors wide open",
        "Calling emergency services from safely outdoors away from the building",
        "Flipping on the kitchen light switch or extractor fan to clear the air",
        "Checking visually from safe distance whether stove knobs sit fully off"
      ],
```
New text:
```
      "question": "Which action is safe to take immediately after noticing a sharp rotten-egg gas smell in the kitchen?",
      "options": [
        "Flipping on the kitchen light switch or extractor fan to clear the air",
        "Lighting a match to check whether gas is escaping near a hob burner",
        "Leaving quietly and calling emergency services from outdoors in fresh air",
        "Using a mobile phone indoors while opening windows for ventilation"
      ],
```
Why: The old question "what avoid" gave three correct safe actions as wrong options; this asks for the safe action and keeps the key at index 2 with three plausible dangerous beginner actions.

### S51: projects/sanad/product/content/academy/lessons/appliances/appl-gas-cooker-boundaries.ar.json, quiz q3 question and options
Problem: P10
Old text:
```
      "question": "دخلتَ المطبخ فشممتَ رائحة غاز نفاذة تشبه البيض الفاسد؛ ما الفعل الذي يجب تجنّبه فورًا؟",
      "options": [
        "المشي بهدوء نحو الهواء الطلق مع ترك الأبواب الداخلية مفتوحة",
        "الاتصال بخدمات الطوارئ من خارج المبنى في مكان آمن بعيد",
        "تشغيل مفتاح إضاءة المطبخ أو مروحة الشفط لطرد الرائحة للخارج",
        "النظر من مسافة آمنة للتأكد من إغلاق مقابض الموقد بالكامل"
      ],
```
New text:
```
      "question": "أي فعل يُعد آمنًا فور شم رائحة غاز نفاذة تشبه البيض الفاسد في المطبخ؟",
      "options": [
        "تشغيل مفتاح إضاءة المطبخ أو مروحة الشفط لطرد الرائحة للخارج",
        "إشعال عود ثقاب للتحقق من تسرب الغاز قرب إحدى الشعلات",
        "المغادرة بهدوء والاتصال بالطوارئ من الخارج في الهواء الطلق",
        "استخدام هاتف محمول داخل المطبخ أثناء فتح النوافذ للتهوية"
      ],
```
Why: Matches S50 with the same answer position 2.

### S52: projects/sanad/product/content/academy/lessons/appliances/appl-inlet-valves-drain-pumps.en.json, quiz q1 options
Problem: P11
Old text:
```
      "options": [
        "A kinked grey corrugated drain hose pushing dirty water back into the tub",
        "A worn main control board sending stray start signals while powered down",
        "A jammed drain pump that lets water from the waste pipe flow back in",
        "A weeping inlet valve stuck open slightly under wall tap water pressure"
      ],
```
New text:
```
      "options": [
        "A kinked grey drain hose siphoning dirty waste water back into the drum",
        "A main control board sending stray fill pulses while the plug is removed",
        "A drain pump jammed open so waste-pipe water flows slowly back into the tub",
        "A weeping inlet valve stuck open slightly under wall tap water pressure"
      ],
```
Why: Recasts the impossible powered-down board and dirty-backflow claims into plausible fresh/supply-water confusions.

### S53: projects/sanad/product/content/academy/lessons/appliances/appl-inlet-valves-drain-pumps.ar.json, quiz q1 options
Problem: P11
Old text:
```
      "options": [
        "التواء خرطوم التصريف المموج مما يدفع الماء المتسخ عائدًا للحوض",
        "تلف لوحة التحكم الرئيسية وإرسال أوامر بدء خاطئة دون كهرباء",
        "انحشار مضخة التصريف وعودة الماء من أنبوب الصرف",
        "تسرّب صمام الدخول الكهربائي العالق مفتوحًا تحت ضغط الصنبور"
      ],
```
New text:
```
      "options": [
        "التواء خرطوم التصريف المموج فيسحب ماء الصرف المتسخ عائدًا للحوض",
        "إرسال لوحة التحكم الرئيسية نبضات تعبئة خاطئة رغم نزع القابس",
        "بقاء مضخة التصريف محشورة مفتوحة فيعود ماء أنبوب الصرف للحوض",
        "تسرّب صمام الدخول الكهربائي العالق مفتوحًا تحت ضغط الصنبور"
      ],
```
Why: Matches S52.

### S54: projects/sanad/product/content/academy/lessons/appliances/appl-inlet-valves-drain-pumps.en.json, quiz q3 options
Problem: P11
Old text:
```
      "options": [
        "Inspect the fine mesh screen in the inlet hose connection for sand",
        "Unscrew the lower door trim panel to replace the heater limit switch",
        "Order a replacement drain pump assembly to clear standing basin water",
        "Hold down two front buttons to erase the stored cycle error memory"
      ],
```
New text:
```
      "options": [
        "Inspect the fine mesh screen in the inlet hose connection for sand",
        "Unscrew the lower door trim to reset the heater overheat cut-out",
        "Order a replacement drain pump to speed up filling the wash cabinet",
        "Hold down two front buttons to clear the stored inlet error and retry"
      ],
```
Why: Replaces unrelated heater/pump/error-reset actions with plausible misdirected first checks.

### S55: projects/sanad/product/content/academy/lessons/appliances/appl-inlet-valves-drain-pumps.ar.json, quiz q3 options
Problem: P11
Old text:
```
      "options": [
        "تفقد الشبكة الدقيقة داخل وصلة خرطوم التغذية بحثًا عن الرمل",
        "فك إطار الباب السفلي لتبديل قاطع الأمان الحراري الخاص بالسخان",
        "طلب مضخة تصريف بديلة جديدة لتصريف المياه الراكدة في القاع",
        "ضغط زرين في الواجهة لمسح ذاكرة رموز الأعطال المخزنة باللوحة"
      ],
```
New text:
```
      "options": [
        "تفقد الشبكة الدقيقة داخل وصلة خرطوم التغذية بحثًا عن الرمل",
        "فك إطار الباب السفلي لإعادة ضبط قاطع حرارة السخان",
        "طلب مضخة تصريف بديلة لتسريع تعبئة حجرة الغسل",
        "ضغط زرين في الواجهة لمسح رمز التعبئة المخزن وإعادة المحاولة"
      ],
```
Why: Matches S54.

### S56: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.en.json, quiz q1 options
Problem: P12
Old text:
```
      "options": [
        "Because the microwaves themselves stay trapped in the cavity for some hours",
        "Because the door switches feed mains power back into the casing",
        "Because its high-voltage capacitor can hold a lethal charge inside",
        "Because the clock battery keeps the whole circuit running inside"
      ],
```
New text:
```
      "options": [
        "Because residual microwaves stay trapped in the cooking cavity for several hours",
        "Because the door switches backfeed mains power into the metal casing when open",
        "Because its high-voltage capacitor can hold a lethal charge inside",
        "Because the clock backup battery keeps the high-voltage circuit active inside"
      ],
```
Why: Rewrites the absurd radiation/clock-battery options into plausible radiation/capacitor myths while keeping the key at 2.

### S57: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.ar.json, quiz q1 options
Problem: P12
Old text:
```
      "options": [
        "لأن موجات الميكروويف تبقى محبوسة في التجويف ساعات",
        "لأن مفاتيح الباب تعيد كهرباء الشبكة إلى الهيكل",
        "لأن مكثف الجهد العالي قد يحتفظ بشحنة قاتلة حتى بعد فصل القابس",
        "لأن بطارية الساعة تبقي الدائرة الداخلية كلها عاملة"
      ],
```
New text:
```
      "options": [
        "لأن موجات الميكروويف المتبقية تبقى محبوسة في تجويف الطهي ساعات",
        "لأن مفاتيح الباب تعيد دفع كهرباء الشبكة إلى الهيكل المعدني عند فتحه",
        "لأن مكثف الجهد العالي قد يحتفظ بشحنة قاتلة حتى بعد فصل القابس",
        "لأن بطارية الساعة الاحتياطية تبقي دائرة الجهد العالي نشطة بالداخل"
      ],
```
Why: Matches S56.

### S58: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.en.json, quiz q5 options
Problem: P12
Old text:
```
      "options": [
        "Radiation that goes on leaking from the broken ceramic for weeks",
        "Toxic ceramic dust hazard alongside specialist high-voltage exposure",
        "Flammable gas that escapes from the tube and can catch fire",
        "Sharp edges only, which ordinary work gloves protect against fully"
      ],
```
New text:
```
      "options": [
        "Radiation that keeps leaking from the cracked ceramic for several weeks",
        "Toxic ceramic dust hazard alongside specialist high-voltage exposure",
        "Flammable gas stored inside the tube that can escape and catch fire",
        "Sharp metal edges only, which ordinary work gloves protect against completely"
      ],
```
Why: Softens the three absurd options into plausible ceramic/gas/edge misconceptions while preserving the key at 1.

### S59: projects/sanad/product/content/academy/lessons/appliances/appl-microwave-hazards.ar.json, quiz q5 options
Problem: P12
Old text:
```
      "options": [
        "إشعاع يستمر في التسرب من الخزف المكسور أسابيع",
        "خطر غبار خزفي سام إضافةً إلى مخاطر الجهد العالي المختصة",
        "غاز قابل للاشتعال يخرج من الأنبوب وقد يشتعل",
        "حواف حادة فقط تكفي قفازات العمل العادية للوقاية منها تمامًا"
      ],
```
New text:
```
      "options": [
        "إشعاع يستمر في التسرب من الخزف المتشقق عدة أسابيع",
        "خطر غبار خزفي سام إضافةً إلى مخاطر الجهد العالي المختصة",
        "غاز قابل للاشتعال مخزن داخل الأنبوب قد يتسرب ويشتعل",
        "حواف معدنية حادة فقط تكفي قفازات العمل العادية للوقاية منها تمامًا"
      ],
```
Why: Matches S58.

### S60: projects/sanad/product/content/academy/lessons/appliances/appl-post-repair-verification.en.json, quiz q4 options
Problem: P13
Old text:
```
      "options": [
        "It lets the next service visit go ahead without any testing",
        "It extends the maker's guarantee by a year after each entry",
        "It reveals repeat faults and supports warranty or re-orders",
        "It makes it unnecessary to read the rating plate ever again"
      ],
```
New text:
```
      "options": [
        "It allows the next service visit to proceed without repeating any safety tests",
        "It extends the manufacturer's guarantee by one further year after each entry",
        "It reveals repeat faults and supports warranty or re-orders",
        "It removes any future need to read the appliance rating plate again"
      ],
```
Why: Recasts the three absurd options as plausible but wrong beliefs about service logs and warranties.

### S61: projects/sanad/product/content/academy/lessons/appliances/appl-post-repair-verification.ar.json, quiz q4 options
Problem: P13
Old text:
```
      "options": [
        "يتيح إجراء الصيانة القادمة دون أي اختبار",
        "يمدد ضمان الشركة سنة بعد كل تسجيل",
        "يكشف الأعطال المتكررة مبكرًا ويدعم الضمان والطلب لاحقًا",
        "يغني نهائيًا عن قراءة لوحة البيانات مرة أخرى"
      ],
```
New text:
```
      "options": [
        "يتيح لزيارة الصيانة القادمة أن تتم دون إعادة أي فحوص سلامة",
        "يمدد ضمان الشركة المصنّعة سنة إضافية بعد كل تسجيل",
        "يكشف الأعطال المتكررة مبكرًا ويدعم الضمان والطلب لاحقًا",
        "يغني تمامًا عن قراءة لوحة بيانات الجهاز في المستقبل"
      ],
```
Why: Matches S60.

### S62: projects/sanad/product/content/academy/lessons/appliances/appl-preventive-maintenance-schedules.en.json, quiz q2 options
Problem: P14
Old text:
```
      "options": [
        "Manual intervals assume average conditions, so heavy dust clogs screens faster",
        "Pet hair wears holes in the mesh, so the filters must be replaced monthly",
        "Manual intervals are printed only to protect the maker's guarantee",
        "Frequent washing makes the mesh finer, so it catches more dust each time"
      ],
```
New text:
```
      "options": [
        "Manual intervals assume average conditions, so heavy dust clogs screens faster",
        "Pet hair abrades holes in the mesh, so cartridges must be replaced every month",
        "The manual's intervals are printed mainly to keep the maker's guarantee valid",
        "Frequent rinsing tightens the mesh weave so it traps more dust after every wash"
      ],
```
Why: Replaces "pet hair wears holes" / "washing makes mesh finer" absurdities with plausible filter-care misconceptions.

### S63: projects/sanad/product/content/academy/lessons/appliances/appl-preventive-maintenance-schedules.ar.json, quiz q2 options
Problem: P14
Old text:
```
      "options": [
        "لأن فواصل الكتيّب تفترض ظروفًا متوسطة فيمتلئ الفلتر أسرع بالغبار",
        "لأن وبر الحيوانات يثقب الشبك فيلزم استبدال الفلاتر كل شهر",
        "لأن فواصل الكتيّب وُضعت لحماية ضمان الشركة فقط",
        "لأن كثرة الغسل تضيّق مسام الشبك فيلتقط غبارًا أكثر"
      ],
```
New text:
```
      "options": [
        "لأن فواصل الكتيّب تفترض ظروفًا متوسطة فيمتلئ الفلتر أسرع بالغبار",
        "لأن وبر الحيوانات يحك الشبك فيثقبه فيلزم تبديل الفلاتر شهريًا",
        "لأن فواصل الكتيّب كُتبت أساسًا للحفاظ على سريان ضمان الشركة",
        "لأن كثرة الشطف تضيّق مسام الشبك فيحتجز غبارًا أكثر بعد كل غسلة"
      ],
```
Why: Matches S62.

### S64: projects/sanad/product/content/academy/lessons/appliances/appl-preventive-maintenance-schedules.en.json, quiz q3 options
Problem: P14
Old text:
```
      "options": [
        "It lets the maker's service centre see when each task was last carried out",
        "It keeps the maker's guarantee valid even when a service is missed",
        "It means one filter type can be ordered for every machine at home",
        "Anyone in the home can order the right consumable without moving units"
      ],
```
New text:
```
      "options": [
        "It lets the maker's service centre track when each maintenance task was last done",
        "It keeps the manufacturer's guarantee valid even when a scheduled service is missed",
        "It shows one universal filter type can be ordered for every machine in the home",
        "Anyone in the home can order the right consumable without moving units"
      ],
```
Why: Recasts the three absurd statements about service centres, guarantees and universal filters as plausible log-keeping myths.

### S65: projects/sanad/product/content/academy/lessons/appliances/appl-preventive-maintenance-schedules.ar.json, quiz q3 options
Problem: P14
Old text:
```
      "options": [
        "يتيح لمركز صيانة الشركة معرفة موعد آخر مهمة",
        "يبقي ضمان الشركة ساريًا حتى عند تفويت الصيانة",
        "يتيح شراء نوع واحد من الفلاتر لكل أجهزة المنزل",
        "يتيح لأي فرد شراء الفلتر الصحيح دون تحريك الأجهزة الثقيلة"
      ],
```
New text:
```
      "options": [
        "يتيح لمركز صيانة الشركة تتبع موعد آخر مهمة صيانة منجزة",
        "يبقي ضمان الشركة ساريًا حتى عند تفويت موعد صيانة دورية",
        "يثبت إمكانية شراء نوع فلتر موحد لكل أجهزة المنزل",
        "يتيح لأي فرد شراء الفلتر الصحيح دون تحريك الأجهزة الثقيلة"
      ],
```
Why: Matches S64.

### S66: projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.en.json, quiz q1 options
Problem: P15
Old text:
```
      "options": [
        "A new board would not work together with bearings that are already worn",
        "Control boards are no longer sold for any machine out of guarantee",
        "Stacking faults push total near-term cost close to a new warranted unit",
        "Any machine older than five years is unsafe, whatever its condition"
      ],
```
New text:
```
      "options": [
        "A new control board cannot communicate properly with bearings that are already worn",
        "Control boards are no longer manufactured for any appliance once its guarantee expires",
        "Stacking faults push total near-term cost close to a new warranted unit",
        "Any appliance older than five years is unsafe to keep, whatever its visible condition"
      ],
```
Why: Recasts the absurd "board/bearing communication", "boards not sold", "five-year rule" options as plausible replacement rationalisations.

### S67: projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.ar.json, quiz q1 options
Problem: P15
Old text:
```
      "options": [
        "لأن اللوحة الجديدة لا تعمل مع رولمان متآكل أصلًا",
        "لأن لوحات التحكم لا تُباع لأي جهاز انتهى ضمانه",
        "لأن تراكم الأعطال يرفع التكلفة القريبة لما يقارب جهازًا مضمونًا",
        "لأن كل جهاز تجاوز خمس سنوات غير آمن مهما كانت حالته"
      ],
```
New text:
```
      "options": [
        "لأن اللوحة الجديدة لا تتواصل بشكل سليم مع رولمان متآكل أصلًا",
        "لأن لوحات التحكم تتوقف عن تصنيعها لأي جهاز بانتهاء ضمانه",
        "لأن تراكم الأعطال يرفع التكلفة القريبة لما يقارب جهازًا مضمونًا",
        "لأن كل جهاز تجاوز خمس سنوات غير آمن للاستخدام مهما بدت حالته"
      ],
```
Why: Matches S66.

### S68: projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.en.json, quiz q4 options
Problem: P15
Old text:
```
      "options": [
        "Cut the rear copper lines cleanly so metal recyclers sort them faster",
        "Drain and empty it cleanly while leaving copper refrigerant pipes intact",
        "Loosen the pipe joints a little so that the gas escapes before transport",
        "Leave the shelves and food inside, because the team empties it later"
      ],
```
New text:
```
      "options": [
        "Cut the rear copper lines cleanly to speed up metal sorting at the depot",
        "Drain and empty it cleanly while leaving copper refrigerant pipes intact",
        "Loosen the flare nuts slightly so trapped gas can escape safely during transport",
        "Leave the glass shelves and old food inside, because the collection team empties it"
      ],
```
Why: Makes the unsafe, absurd options more plausible beginner shortcuts while keeping the key at index 1.

### S69: projects/sanad/product/content/academy/lessons/appliances/appl-repair-vs-replace.ar.json, quiz q4 options
Problem: P15
Old text:
```
      "options": [
        "قطع الأنابيب النحاسية الخلفية بدقة لتسهيل فرز المعادن سريعًا",
        "تفريغها وتجفيفها مع إبقاء أنابيب غاز التبريد النحاسية سليمة",
        "إرخاء وصلات الأنابيب قليلًا ليخرج الغاز قبل النقل",
        "ترك الأرفف والطعام في الداخل لأن الجهة تفرغها لاحقًا"
      ],
```
New text:
```
      "options": [
        "قطع الأنابيب النحاسية الخلفية بدقة لتسريع فرز المعدن في المركز",
        "تفريغها وتجفيفها مع إبقاء أنابيب غاز التبريد النحاسية سليمة",
        "إرخاء صواميل الوصلات قليلًا ليخرج الغاز المحتجز بأمان أثناء النقل",
        "ترك الأرفف الزجاجية والطعام في الداخل لأن فريق الجمع يفرغها لاحقًا"
      ],
```
Why: Matches S68.

### S70: projects/sanad/product/content/academy/lessons/appliances/appl-safe-disposal-recycling.en.json, quiz q1 options
Problem: P16
Old text:
```
      "options": [
        "Because the gas can be sold and the money pays for the machine's transport",
        "Because escaping gas can cause fire and frostbite and harm the climate",
        "Because the compressor cannot be lifted out while gas is still inside",
        "Because the gas makes the copper rust before it can be melted down"
      ],
```
New text:
```
      "options": [
        "Because recovered gas can be resold and its value covers the transport cost",
        "Because escaping gas can cause fire and frostbite and harm the climate",
        "Because the compressor cannot be removed from the cabinet while gas remains inside",
        "Because trapped refrigerant corrodes the copper tubing before metals can be melted"
      ],
```
Why: Rewrites the resale/compressor/rust absurdities into plausible disposal misconceptions.

### S71: projects/sanad/product/content/academy/lessons/appliances/appl-safe-disposal-recycling.ar.json, quiz q1 options
Problem: P16
Old text:
```
      "options": [
        "لأن الغاز يُباع بعد جمعه ويغطي ثمنه تكلفة نقل الجهاز القديم",
        "لأن الغاز المتسرب قد يسبّب حريقًا وعضة صقيع ويضر بالبيئة",
        "لأن الضاغط لا يمكن رفعه من مكانه والغاز ما زال فيه",
        "لأن الغاز يصدّئ النحاس قبل صهره وإعادة استخدامه"
      ],
```
New text:
```
      "options": [
        "لأن الغاز المسترجع يُباع ويغطي ثمنه تكلفة نقل الجهاز القديم",
        "لأن الغاز المتسرب قد يسبّب حريقًا وعضة صقيع ويضر بالبيئة",
        "لأن الضاغط لا يمكن رفعه من مكانه ما دام الغاز محتجزًا بالداخل",
        "لأن غاز التبريد المحتجز يصدّئ أنابيب النحاس قبل صهر المعدن"
      ],
```
Why: Matches S70.

### S72: projects/sanad/product/content/academy/lessons/appliances/appl-safe-disposal-recycling.en.json, quiz q2 question and options
Problem: P16
Old text:
```
      "question": "Which step must an owner avoid completely while waiting for an old fridge or microwave to be collected?",
      "options": [
        "Wiping loose food crumbs out and stacking glass shelves safely beside it",
        "Coiling and taping the detached power cord neatly against the rear panel",
        "Checking local municipal or retailer take-back collection schedules first",
        "Cutting copper pipes or opening the metal microwave casing"
      ],
```
New text:
```
      "question": "Which preparation step is safe for an owner to take while an old fridge or microwave waits for collection?",
      "options": [
        "Cutting the copper pipes so refrigerant can escape before loading",
        "Opening the microwave metal casing to remove usable spare parts",
        "Loosening the pipe joints slightly to release pressure before transport",
        "Leaving copper pipes and the microwave casing completely intact"
      ],
```
Why: The old "avoid" question listed three correct actions as distractors; this asks for the safe action, keeps the key at index 3, and gives three plausible unsafe shortcuts.

### S73: projects/sanad/product/content/academy/lessons/appliances/appl-safe-disposal-recycling.ar.json, quiz q2 question and options
Problem: P16
Old text:
```
      "question": "أي فعل يجب على المالك تجنّبه تمامًا أثناء انتظار جمع ثلاجة قديمة أو ميكروويف؟",
      "options": [
        "مسح فتات الطعام ووضع الأرفف الزجاجية بأمان بجانب الجهاز",
        "لف سلك الطاقة المفصول وتثبيته بنظام على اللوحة الخلفية",
        "مراجعة مواعيد استلام البلدية أو المتجر المحلي للتدوير أولًا",
        "قطع أنابيب التبريد النحاسية أو فتح غلاف الميكروويف المعدني"
      ],
```
New text:
```
      "question": "أي خطوة تحضير آمنة يمكن للمالك اتخاذها أثناء انتظار جمع ثلاجة قديمة أو ميكروويف؟",
      "options": [
        "قطع أنابيب النحاس ليخرج غاز التبريد قبل التحميل",
        "فتح الغلاف المعدني للميكروويف لنزع قطع غيار صالحة",
        "إرخاء وصلات الأنابيب قليلًا لتحرير الضغط قبل النقل",
        "إبقاء أنابيب النحاس وغلاف الميكروويف سليمة تمامًا"
      ],
```
Why: Matches S72 with key at index 3.

### S74: projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.en.json, quiz q1 options
Problem: P17
Old text:
```
      "options": [
        "Sealed loops never consume gas; true low refrigerant always means a leak",
        "Compressor motors burn small amounts of refrigerant gas during hot weather",
        "Gas slowly escapes past the door gaskets each time a door is opened",
        "Each defrost cycle boils off a little gas, so a yearly top-up is normal"
      ],
```
New text:
```
      "options": [
        "Sealed loops never consume gas; true low refrigerant always means a leak",
        "Compressor motors burn small amounts of refrigerant as a fuel during hot weather",
        "Refrigerant slowly seeps out through the door gaskets whenever a door is opened",
        "Every defrost cycle boils off a little refrigerant, so yearly topping up is normal"
      ],
```
Why: Keeps the key at 0 but makes the three false beliefs read like serious misconceptions about heat, gaskets and defrost.

### S75: projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.ar.json, quiz q1 options
Problem: P17
Old text:
```
      "options": [
        "الدائرة المغلقة لا تستهلك الغاز ونقصه الفعلي يعني وجود تسرب",
        "يحرق محرك الضاغط كميات صغيرة من غاز التبريد في الأيام الحارة",
        "يتسرب الغاز ببطء عبر جلدة الباب كلما فُتح",
        "تبخّر كل دورة إذابة قليلًا من الغاز فالتعبئة السنوية طبيعية"
      ],
```
New text:
```
      "options": [
        "الدائرة المغلقة لا تستهلك الغاز ونقصه الفعلي يعني وجود تسرب",
        "يحرق محرك الضاغط كميات صغيرة من غاز التبريد كوقود في الأيام الحارة",
        "يتسرب غاز التبريد ببطء عبر جلدة الباب كلما فُتح الباب",
        "تبخّر كل دورة إذابة قليلًا من غاز التبريد فالتعبئة السنوية طبيعية"
      ],
```
Why: Matches S74.

### S76: projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.en.json, quiz q4 options
Problem: P17
Old text:
```
      "options": [
        "Because copper tubing can be bought only with a technician's card",
        "Because the tubing carries mains voltage while the compressor runs",
        "Because the thermostat must be recalibrated whenever a tube is touched",
        "Because the pressurised gas may be flammable and can injure people and the environment"
      ],
```
New text:
```
      "options": [
        "Because copper refrigerant tubing can be purchased only with a technician's licence card",
        "Because the copper tubing becomes live at mains voltage whenever the compressor runs",
        "Because the thermostat needs recalibration after any contact with a refrigerant pipe",
        "Because the pressurised gas may be flammable and can injure people and the environment"
      ],
```
Why: Recasts the three absurd options as slightly more plausible owner misconceptions while keeping the key at 3.

### S77: projects/sanad/product/content/academy/lessons/appliances/appl-sealed-cooling-diagnosis.ar.json, quiz q4 options
Problem: P17
Old text:
```
      "options": [
        "لأن الأنابيب النحاسية لا تُباع إلا لحاملي بطاقة فني",
        "لأن الأنابيب تحمل كهرباء الشبكة أثناء عمل الضاغط",
        "لأن الثرموستات يحتاج معايرة جديدة كلما لُمس أنبوب",
        "لأن الغاز المضغوط قد يكون قابلًا للاشتعال ويؤذي الناس والبيئة"
      ],
```
New text:
```
      "options": [
        "لأن أنابيب التبريد النحاسية لا تُباع إلا لحاملي بطاقة فني مرخّص",
        "لأن الأنابيب النحاسية تصبح حية بجهد الشبكة كلما عمل الضاغط",
        "لأن الثرموستات يحتاج معايرة جديدة بعد أي لمس لأنبوب التبريد",
        "لأن الغاز المضغوط قد يكون قابلًا للاشتعال ويؤذي الناس والبيئة"
      ],
```
Why: Matches S76.

### S78: projects/sanad/product/content/academy/lessons/appliances/appl-small-motor-brush-awareness.en.json, quiz q3 options
Problem: P18
Old text:
```
      "options": [
        "It shakes dust loose from the filter and lets it blow into the room",
        "It cancels the guarantee, although the motor itself is not harmed",
        "It can crack the plastic shell, which is the only real danger here",
        "Heavy arcing chews grooves into the commutator and overheats windings"
      ],
```
New text:
```
      "options": [
        "It shakes trapped dust off the filter so fine grit blows back into the room",
        "It voids the manufacturer's guarantee although the motor itself is unharmed",
        "It may crack the plastic outer shell, which is the only genuine danger here",
        "Heavy arcing chews grooves into the commutator and overheats windings"
      ],
```
Why: Keeps the key at 3 but makes the three wrong options read as plausible worries rather than trivial/absurd statements.

### S79: projects/sanad/product/content/academy/lessons/appliances/appl-small-motor-brush-awareness.ar.json, quiz q3 options
Problem: P18
Old text:
```
      "options": [
        "لأنه ينفض الغبار عن الفلتر فيتطاير في الغرفة",
        "لأنه يلغي الضمان وإن كان المحرك نفسه لا يتضرر",
        "لأنه قد يشق الغلاف البلاستيكي وهو الخطر الحقيقي الوحيد",
        "لأن الشرر الكثيف يحفر المبدّل النحاسي ويسخّن عزل الملفات"
      ],
```
New text:
```
      "options": [
        "لأنه ينفض الغبار المتراكم عن الفلتر فيتطاير في هواء الغرفة",
        "لأنه يلغي ضمان الشركة وإن كان المحرك نفسه لا يتضرر",
        "لأنه قد يشق الغلاف البلاستيكي وهذا هو الخطر الحقيقي الوحيد",
        "لأن الشرر الكثيف يحفر المبدّل النحاسي ويسخّن عزل الملفات"
      ],
```
Why: Matches S78.

### S80: projects/sanad/product/content/academy/lessons/appliances/appl-small-motor-brush-awareness.en.json, quiz q4 options
Problem: P18
Old text:
```
      "options": [
        "Any generic brush is softer than the original and stops the motor at once",
        "Workshops check bearings, commutator wear, and post-repair safety tests",
        "A motor casing can be opened only once before it must be replaced",
        "Workshops always replace the whole motor, so brushes are never needed"
      ],
```
New text:
```
      "options": [
        "Any generic carbon brush is softer than the original and stops the motor immediately",
        "Workshops check bearings, commutator wear, and post-repair safety tests",
        "A sealed motor casing can be opened only once before it must be replaced entirely",
        "Repair shops always replace the complete motor, so individual brushes are never fitted"
      ],
```
Why: Rewrites the nonsense "generic brush stops motor at once / casing open only once / workshops never fit brushes" into plausible but wrong repair-shop beliefs.

### S81: projects/sanad/product/content/academy/lessons/appliances/appl-small-motor-brush-awareness.ar.json, quiz q4 options
Problem: P18
Old text:
```
      "options": [
        "لأن كل فحمة عامة ألين من الأصلية فتوقف المحرك فورًا",
        "لأن الورشة تفحص المحامل والمبدّل وتختبر سلامة العزل الكهربائي",
        "لأن غلاف المحرك لا يُفتح إلا مرة واحدة ثم يجب استبداله",
        "لأن الورش تستبدل المحرك كاملًا دائمًا فلا حاجة إلى الفحمات"
      ],
```
New text:
```
      "options": [
        "لأن كل فحمة كربون عامة ألين من الأصلية فتوقف المحرك فورًا",
        "لأن الورشة تفحص المحامل والمبدّل وتختبر سلامة العزل الكهربائي",
        "لأن غلاف المحرك المحكم لا يُفتح إلا مرة واحدة ثم يجب استبداله كله",
        "لأن الورش تستبدل المحرك كاملًا دائمًا فلا تُركّب الفحمات منفردة"
      ],
```
Why: Matches S80.

### S82: projects/sanad/product/content/academy/lessons/appliances/appl-sourcing-verified-parts.en.json, quiz q1 options
Problem: P19
Old text:
```
      "options": [
        "OEM parts are always reverse-engineered copies sold without safety testing",
        "OEM parts come from the same supplier factory without the appliance badge",
        "OEM parts fit universally across all brands without matching model codes",
        "OEM parts are used parts that have been cleaned, tested and resold"
      ],
```
New text:
```
      "options": [
        "OEM parts are always reverse-engineered clones sold without any safety testing",
        "OEM parts come from the same supplier factory without the appliance badge",
        "OEM parts are designed to fit every brand universally without checking model codes",
        "OEM parts are refurbished used components that have been cleaned, tested and resold"
      ],
```
Why: Makes the three false definitions plausible misunderstandings while keeping the correct definition at index 1.

### S83: projects/sanad/product/content/academy/lessons/appliances/appl-sourcing-verified-parts.ar.json, quiz q1 options
Problem: P19
Old text:
```
      "options": [
        "قطع OEM نسخ مقلدة دائمًا وتُباع في السوق دون اختبارات سلامة",
        "قطع OEM تصدر من مصنع المكوّن نفسه دون شعار شركة الجهاز الأصلية",
        "قطع OEM تركب عالميًا على جميع العلامات دون مطابقة رمز الطراز",
        "قطع OEM قطع مستعملة جرى تنظيفها واختبارها ثم بيعها من جديد"
      ],
```
New text:
```
      "options": [
        "قطع OEM نسخ معكوسة الهندسة دائمًا وتُباع دون أي اختبار سلامة",
        "قطع OEM تصدر من مصنع المكوّن نفسه دون شعار شركة الجهاز الأصلية",
        "قطع OEM مصممة لتركب على جميع العلامات دون مطابقة رمز الطراز",
        "قطع OEM مكونات مستعملة جرى تنظيفها واختبارها ثم إعادة بيعها"
      ],
```
Why: Matches S82.

### S84: projects/sanad/product/content/academy/lessons/appliances/appl-sourcing-verified-parts.en.json, quiz q3 options
Problem: P19
Old text:
```
      "options": [
        "It wears out sooner, but it fails safely and is cheap to replace",
        "It may look slightly different, although it protects just as well as the old one",
        "It may trip at the wrong heat level or lack flame-retardant housing",
        "It may heat the machine more slowly and make each cycle longer"
      ],
```
New text:
```
      "options": [
        "It wears out sooner, but always fails safely open and is cheap to replace",
        "It may look slightly different, yet still protects exactly as well as the old one",
        "It may trip at the wrong heat level or lack flame-retardant housing",
        "It may make the heater warm up more slowly so each drying cycle takes longer"
      ],
```
Why: Recasts the wrong options as plausible counterfeit-part beliefs while preserving key 2.

### S85: projects/sanad/product/content/academy/lessons/appliances/appl-sourcing-verified-parts.ar.json, quiz q3 options
Problem: P19
Old text:
```
      "options": [
        "يتلف أسرع لكنه يتعطل بأمان ويسهل استبداله بسعر زهيد",
        "قد يختلف شكله قليلًا مع أنه يوفر الحماية نفسها",
        "قد يفصل عند حرارة خاطئة أو يخلو من غلاف مقاوم للاشتعال والهب",
        "قد يبطئ تسخين الجهاز فتطول مدة كل دورة"
      ],
```
New text:
```
      "options": [
        "يتلف أسرع لكنه ينفتح دائمًا بأمان ويسهل استبداله بسعر زهيد",
        "قد يختلف شكله قليلًا مع أنه يوفر الحماية نفسها تمامًا كالقديم",
        "قد يفصل عند حرارة خاطئة أو يخلو من غلاف مقاوم للاشتعال والهب",
        "قد يجعل السخان يسخن ببطء أكبر فتطول مدة كل دورة تجفيف"
      ],
```
Why: Matches S84.

### S86: projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.en.json, quiz q1 options
Problem: P20
Old text:
```
      "options": [
        "The thermal fuse sets the drying temperature that the user selects",
        "The thermostat works only once, while the fuse resets after cooling",
        "The thermal fuse melts open permanently as last-resort overheat protection",
        "The thermostat protects the motor, while the fuse protects the plug"
      ],
```
New text:
```
      "options": [
        "The thermal fuse sets the normal drying temperature that the user dials in",
        "The thermostat operates only once, while the thermal fuse resets after cooling down",
        "The thermal fuse melts open permanently as last-resort overheat protection",
        "The thermostat protects the motor circuit, while the fuse protects the wall plug"
      ],
```
Why: Keeps key at 2 and turns the absurd role-swaps into plausible beginner confusions about what each device controls.

### S87: projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.ar.json, quiz q1 options
Problem: P20
Old text:
```
      "options": [
        "يضبط الفيوز الحراري حرارة التجفيف التي يختارها المستخدم من اللوحة",
        "يعمل الثرموستات مرة واحدة بينما يعود الفيوز بعد التبريد",
        "ينصهر الفيوز الحراري نهائيًا كحماية أخيرة ضد السخونة الخطرة",
        "يحمي الثرموستات المحرك بينما يحمي الفيوز القابس"
      ],
```
New text:
```
      "options": [
        "يضبط الفيوز الحراري حرارة التجفيف العادية التي يختارها المستخدم",
        "يعمل الثرموستات مرة واحدة بينما يعود الفيوز للعمل بعد أن يبرد",
        "ينصهر الفيوز الحراري نهائيًا كحماية أخيرة ضد السخونة الخطرة",
        "يحمي الثرموستات دائرة المحرك بينما يحمي الفيوز قابس الجدار"
      ],
```
Why: Matches S86.

### S88: projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.en.json, quiz q4 options
Problem: P20
Old text:
```
      "options": [
        "Solder never sticks to the leads, so the fuse would fall off in use",
        "Soldering heat can damage the fuse link or shift its melting point",
        "A soldered joint carries less current, so the dryer would heat slowly",
        "A crimped joint lets the fuse reset by itself after it has cooled"
      ],
```
New text:
```
      "options": [
        "Solder never adheres properly to fuse leads, so the link would drop off in service",
        "Soldering heat can damage the fuse link or shift its melting point",
        "A soldered joint carries less current, so the dryer heating element would warm slowly",
        "A crimped joint allows the thermal fuse to reset itself automatically after cooling"
      ],
```
Why: Rewrites the three absurd options into plausible misstatements about solder, current and resettable fuses while keeping key at 1.

### S89: projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.ar.json, quiz q4 options
Problem: P20
Old text:
```
      "options": [
        "لأن القصدير لا يلتصق بالأطراف فيسقط الفيوز أثناء العمل",
        "لأن حرارة الكاوية قد تتلف وصلة الفيوز أو تغيّر نقطة انصهاره",
        "لأن وصلة القصدير تمرر تيارًا أقل فيبطؤ تسخين النشافة",
        "لأن الكبس يسمح للفيوز بالعودة إلى العمل وحده بعد أن يبرد"
      ],
```
New text:
```
      "options": [
        "لأن القصدير لا يلتصق جيدًا بأطراف الفيوز فيسقط أثناء التشغيل",
        "لأن حرارة الكاوية قد تتلف وصلة الفيوز أو تغيّر نقطة انصهاره",
        "لأن وصلة القصدير تمرر تيارًا أقل فيسخن عنصر النشافة ببطء",
        "لأن الكبس يسمح للفيوز الحراري بالعودة للعمل وحده بعد التبريد"
      ],
```
Why: Matches S88.

### S90: projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.en.json, body paragraph 1
Problem: addition A2
Old text:
```
A **one-time thermal fuse** (also called a **thermal cut-out** or TCO) serves an entirely different role: last-resort emergency protection.
```
New text:
```
A **one-time thermal fuse** (also called a **one-time thermal cut-out**) serves an entirely different role: last-resort emergency protection; do not confuse it with a resettable thermal switch, sometimes called a TCO.
```
Why: Wikipedia's thermal-cutoff article distinguishes single-use thermal fuses from resettable thermal switches/TCOs; this avoids teaching a misleading synonym (https://en.wikipedia.org/wiki/Thermal_cutoff).

### S91: projects/sanad/product/content/academy/lessons/appliances/appl-thermal-safety-devices.ar.json, body paragraph 1
Problem: addition A2
Old text:
```
أما **الفيوز الحراري لمرة واحدة** (القاطع الحراري TCO) فيؤدي دورًا مختلفًا تمامًا: الحماية الطارئة الأخيرة.
```
New text:
```
أما **الفيوز الحراري لمرة واحدة** (القاطع الحراري لمرة واحدة) فيؤدي دورًا مختلفًا تمامًا: الحماية الطارئة الأخيرة؛ ولا تخلطه بقاطع حراري قابل لإعادة الضبط يُسمى أحيانًا TCO.
```
Why: Matches S90.

