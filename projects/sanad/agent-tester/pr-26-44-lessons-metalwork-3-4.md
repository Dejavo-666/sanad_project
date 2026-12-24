# Lesson tester findings, 44-lessons-metalwork-3-4, agent pull request #26

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=26 task=44-lessons-metalwork-3-4 head=c3dc794c55216feac6d86c115e2a0e675c8130f7 model=opencode-go/deepseek-v4.1-flash started=2026-12-24T05:24Z finished=2026-12-24T05:35Z queued=2026-12-24T05:23:31Z job_started=2026-12-24T05:23:36Z job_finished=2026-12-24T05:35:22Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=49 input=264115 output=22970 reasoning=55226 cache_read=6742272 cache_write=0 total=7084583 cost_usd=0 (plan reports no price)

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-24-44-lessons-metalwork-3-4-1.md (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-blast-cleaning-coating-specs.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-blast-cleaning-coating-specs.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-chemical-stripping-ventilation.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-chemical-stripping-ventilation.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-equipment-maintenance-records.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-equipment-maintenance-records.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-fabrication-handover-records.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-fabrication-handover-records.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-frame-bill-of-materials.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-frame-bill-of-materials.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-fume-extraction-noise-control.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-fume-extraction-noise-control.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-galvanising-powder-coating.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-galvanising-powder-coating.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-hot-work-permits-fire-watch.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-hot-work-permits-fire-watch.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-job-estimating-waste-allowance.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-job-estimating-waste-allowance.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-reading-weld-symbols.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-reading-weld-symbols.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-sliding-swing-gate-layout.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-sliding-swing-gate-layout.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-stainless-aluminium-handling.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-stainless-aluminium-handling.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-structural-pressure-handover.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-structural-pressure-handover.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-structural-railing-limits.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-structural-railing-limits.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-visual-weld-inspection.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-visual-weld-inspection.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-weld-penetration-undercut.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-weld-penetration-undercut.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-weld-porosity-slag-diagnosis.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-weld-porosity-slag-diagnosis.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-welding-cracking-material-risks.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-welding-cracking-material-risks.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-welding-electrical-fault-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-welding-electrical-fault-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-wps-qualification-roles.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-wps-qualification-roles.en.json (added)

## Findings

# Lesson tester findings, 44-lessons-metalwork-3-4, round 1

## Summary

All 20 new level 3 and 4 Metalwork lessons were read in full in English and Arabic. Structure, Arabic parity, safety boundaries, picture slots, and factual content are generally solid, and I found no critical numeric values or unsafe DIY advice. The blocking problem is the owner's quiz rule: every one of the 20 lessons has at least one question whose answer can be picked from the options alone, with joke, unrelated, or impossible wrong options, and in some lessons the correct option is systematically the longest or shortest. There is also one factual terminology error: `metal-wps-qualification-roles` calls welder qualification testing `WPQR`, which is a procedure qualification record. Verdict: FAIL.

## Problems found

| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | `content/academy/lessons/metalwork/metal-weld-porosity-slag-diagnosis.en.json` / `.ar.json` | quiz q1, q4 | q1 offers an earth-clamp placement and water-cooling option that have no plausible link to shielding-gas porosity; q4 has three near-impossible/unrelated causes (carbon from nozzle, contact-tip feed speed, blocked earth return) and the right answer is obvious from the stem. Many options in q1/q4 are also much longer/shorter than the key. | Rewrite wrong options as plausible beginner mistakes about shielding gas and torch nozzles; keep all options similar length. Draft for q4: S1/S2. |
| 2 | medium | `content/academy/lessons/metalwork/metal-weld-penetration-undercut.en.json` / `.ar.json` | quiz q2, q4, q5 | q2 option B ("Cleaning thick mill scale bright") is a recommended practice, not a mistake; C is unrelated gas flow. q4 option D invents a zinc coating on mild steel. q5 has three obviously sound practices (B, C, D) against one bad condition, so the key is guessable. | Replace with plausible misconception options about arc angle/travel speed, weld dressing, and burn-through causes. Draft for q5: S3/S4. |
| 3 | medium | `content/academy/lessons/metalwork/metal-welding-electrical-fault-awareness.en.json` / `.ar.json` | quiz q2, q3, q5 | q2 A/D are unrelated or good practice (electrode storage; running the fan), while the key is the longest option; q3 A/B/D are unrelated faults; q5 C/D are impossible effects. | Replace with plausible faults on the same socket, liner, and cable parts. Draft for q3: S5/S6. |
| 4 | medium | `content/academy/lessons/metalwork/metal-welding-cracking-material-risks.en.json` / `.ar.json` | quiz q1, q2, q3, q5 | q1/q5 wrong options are mostly absurd combinations; q2 B ("forged stainless over a press die") and D ("galvanised tube coated for outdoor rain") are jokes; q3 A/C/D are impossible or unrelated effects. Key is longest in q1 and q2. | Use plausible material-misidentification and crack-mechanism misconceptions, with balanced option lengths. Draft for q2: S7/S8. |
| 5 | medium | `content/academy/lessons/metalwork/metal-frame-bill-of-materials.en.json` / `.ar.json` | quiz q1, q2, q5 | q1 D (welding offcuts end to end) and q2 B/C/D (bars shrink in cold; mill scale shaved before measuring; suppliers measure diagonally) are jokes/unrelated; q5 B/D are unrelated to consumables. | Replace with plausible estimating/nesting mistakes about bar orientation, kerf/stock length, and consumables scope. Draft for q1: S9/S10. |
| 6 | medium | `content/academy/lessons/metalwork/metal-sliding-swing-gate-layout.en.json` / `.ar.json` | quiz q2, q3, q4, q5 | q2 B/C/D are absurd or unrelated to tip-over prevention; q3 C/D are silly; q4 lists three obviously unqualified people, making the key trivially guessable; q5 D is a joke about end caps. | Rewrite distractors as plausible gate-layout mistakes (bottom wheels, latch pocket, rollers, latch/handle clearances). Draft for q2: S11/S12. |
| 7 | medium | `content/academy/lessons/metalwork/metal-structural-railing-limits.en.json` / `.ar.json` | quiz q1, q2, q3 | q1 B/C/D are unrelated (moisture weight, sun twist, paint friction); q2 is answered from wording alone (only code/engineer sounds authoritative); q3 has three safe features versus one defect and the key is the shortest option. | Make every option a plausible but wrong/right code check; in q3 make all options possible defects, with only one a climb-resistance failure. Draft for q3: S13/S14. |
| 8 | medium | `content/academy/lessons/metalwork/metal-stainless-aluminium-handling.en.json` / `.ar.json` | quiz q1, q2, q5 (length pattern) | q1 A/B are harmless actions and C is a fabricated process; key is the longest option. q2 has weak/absurd options and key is longest. q5 options A/C are obviously false. The correct answer is the longest in q1 and q2 and tied longest in q5. | Replace distractors with plausible contamination/oxide misconceptions of similar length. Draft for q1: S15/S16. |
| 9 | medium | `content/academy/lessons/metalwork/metal-blast-cleaning-coating-specs.en.json` / `.ar.json` | quiz q1, q3, q5 | q1 B/C/D are impossible coating/rust effects; q3 lists three obviously inadequate cleaning methods; q5 lists three obviously unreliable sources. Keys are readily guessable. | Replace with plausible half-right surface-prep/coating mistakes and credible but wrong information sources. Draft for q3: S17/S18. |
| 10 | medium | `content/academy/lessons/metalwork/metal-chemical-stripping-ventilation.en.json` / `.ar.json` | quiz q1, q2, q3, q5 | q1 B/C/D are absurd; q2 B is harmless cancellation and C/D impossible side effects; q3 C/D are irrelevant swell/prime effects; q5 B/C are clearly unrelated documents. | Replace with plausible chemical-safety misconceptions (ventilation, mixing, glove selection, SDS vs TDS). Draft for q1: S19/S20. |
| 11 | medium | `content/academy/lessons/metalwork/metal-reading-weld-symbols.en.json` / `.ar.json` | quiz q1, q2, q3, q5 | q1 C/D are absurd; q2 A/B/C are obviously wrong meanings for the all-around circle; q3 B/C/D are impossible claims about AWS/ISO; q5 A/C/D are jokes. Keys are pickable without the lesson. | Replace with plausible standard-confusion options (arrow side above/below, ISO dashed line, AWS other-side confusion, revision/material callout). Draft for q3: S21/S22. |
| 12 | medium | `content/academy/lessons/metalwork/metal-visual-weld-inspection.en.json` / `.ar.json` | quiz q1–q5 | Every question is answerable from the options alone: q1 B/D are impossible paint effects; q2 B/C/D are visible gross defects, not hidden internal ones; q3 literally repeats "high-frequency sound waves" and option D names Ultrasonic testing; q4 A/C/D are absurd; q5 A/B/C are dangerous or irrelevant. The key is the shortest option in q1 and q4 (and tied shortest in q5), three questions if ties count. | Rewrite all five items with plausible wrong inspection/NDT/radiation-safety options of similar length. Draft for q1: S23/S24. |
| 13 | medium | `content/academy/lessons/metalwork/metal-wps-qualification-roles.en.json` / `.ar.json` | quiz q1–q5 | q1/q3 wrong options are absurd and keys are dramatically longest; q4/q5 keys are shortest and distractors absurd; q2 option D ("MIG equipment cannot physically operate on stainless steel tubing") is factually false. Key is longest in q1 and q3, shortest in q4 and q5. | Rewrite all five items with realistic document/qualification/continuity misconceptions and balanced lengths. Draft for q1: S25/S26. |
| 14 | medium | `content/academy/lessons/metalwork/metal-wps-qualification-roles.en.json` / `.ar.json` | text block 2 and diagram/label "Welder test (scope/date)" | "third-party welder qualification (often called coded welding or WPQR testing)" misuses WPQR. WPQR is a Welding Procedure Qualification Record (procedure test); welder qualification is recorded separately (e.g. WQR/WPQ/WQTR). The diagram also uses internal id `wpqr` for welder test. | Replace "WPQR testing" with welder qualification testing terminology (WQR/WPQ) and keep PQR for procedure qualification. Draft: S41/S42. |
| 15 | medium | `content/academy/lessons/metalwork/metal-hot-work-permits-fire-watch.en.json` / `.ar.json` | quiz q1, q3, q4, q5 | q1 B/C/D are weak; q3 B/C/D are unrelated static/oil/light effects; q4 has three obviously unsafe storage methods against one safe method; q5 has three dangerous/absurd actions. Keys are guessable. | Rewrite options with plausible storage, fire-watch, and leak-response misbeliefs. Draft for q4: S27/S28. |
| 16 | medium | `content/academy/lessons/metalwork/metal-fume-extraction-noise-control.en.json` / `.ar.json` | quiz q1–q5 | q1 A/C/D are absurd or opposite; q2 B and C are good practices and A is unrelated, leaving the beard option obvious; q3 B/C/D are jokes; q4 A is unsafe and B/D unrelated; q5 B/C/D are absurd. All five are guessable. | Replace with plausible LEV, respirator, hearing-protection, clamp, and hygiene-testing misconceptions. Draft for q1: S29/S30. |
| 17 | medium | `content/academy/lessons/metalwork/metal-equipment-maintenance-records.en.json` / `.ar.json` | quiz q1, q3, q4, q5 | q1 distractors are unrelated/impossible effects; q3 lists absurd people (newest apprentice, waiting client); q4 lists three safe routine tasks against one repair; q5 B/D are impossible/absurd and key is shortest. | Rewrite with plausible aloud-lock roles, operator-vs-service boundaries, and logbook purposes. Draft for q3: S31/S32. |
| 18 | medium | `content/academy/lessons/metalwork/metal-job-estimating-waste-allowance.en.json` / `.ar.json` | quiz q1, q2, q3, q4, q5 | q1/q3 distractors are absurd (stiffness doubles, stainless secretly bought, building-code approval); q2 has three in-scope materials versus one exclusion; q4 has three obviously bad responses; q5 A/C/D are unrelated. Keys are guessable. | Rewrite with plausible estimating/nesting/variation/site-access mistakes. Draft for q1: S33/S34. |
| 19 | medium | `content/academy/lessons/metalwork/metal-galvanising-powder-coating.en.json` / `.ar.json` | quiz q1–q5 | All five questions have absurd or opposite distractors (holes help paint bake, acrylic/emulsion paint as durable finishes, drawer holes make frames light, dark basement inspection, powder does not fit square tube). Keys are obvious. | Rewrite with plausible coating/galvanising shop misconceptions (vent/drain purpose, finish comparison, masking, inspection timing, site touch-up). Draft for q1: S35/S36. |
| 20 | medium | `content/academy/lessons/metalwork/metal-fabrication-handover-records.en.json` / `.ar.json` | quiz q1–q5 | q1/q2/q4/q5 have absurd distractors (scrap discs and rags as handover pack; sunlight curing paint; spare keys changing track expansion; verbal notes blocking photocells); q3 is also weak. Keys are obvious from wording. | Rewrite with plausible handover/care/warranty misconceptions. Draft for q5: S37/S38. |
| 21 | medium | `content/academy/lessons/metalwork/metal-structural-pressure-handover.en.json` / `.ar.json` | quiz q2, q3 | q2 B/C/D are unrelated (rust/water, open vents pulling dust, cool paint fumes); q3 B/D are impossible effects and A is unrelated paint adhesion. | Rewrite with plausible pressure/fuel/chassis failure misconceptions. Draft for q2: S39/S40. |
| 22 | low | `content/academy/lessons/metalwork/metal-weld-porosity-slag-diagnosis.ar.json` | text block 3, first paragraph | Arabic adds the sentence "توفر القائمة المنظمة وقت التشخيص وتساعد على كشف عادات الموقع المتكررة." not present in the English (also a few small additions in text block 1 such as "أو أسفل سطحه مباشرة"). Violates nothing missing/added parity. | Remove the extra sentence (and keep future Arabic additions faithful to the English). Draft: S43. |
| 23 | low | `content/academy/lessons/metalwork/metal-chemical-stripping-ventilation.ar.json` | warning block | "شعلات الإرشاد" means "guidance flames", a mistranslation of pilot flames; the same lesson uses "شعلة سخان" elsewhere. | Replace with "شعلات الإشعال" or "الشعلات الدليلية". Draft: S44. |
| 24 | low | `content/academy/lessons/metalwork/metal-equipment-maintenance-records.ar.json` | quiz q3 option B | Arabic says "فني الصيانة المعتمد أو الشخص المخوّل" (authorised technician or authorised person), while English says only the authorised repair technician. | Restore "فني الصيانة المعتمد وحده بعد نجاح الفحوص الرسمية". Included in draft S32. |

## Quiz answered blind

All 20 lessons were read in full; I answered all 5 questions per lesson from the lesson text/options before checking the key. Every answer matched the marked key (100/100); there were no mismatched keys. The defects above are option-quality/guessability defects, not wrong keys.

| Lesson | Questions answered | Matched key | Mismatches |
|---|---|---|---|
| metal-weld-porosity-slag-diagnosis | 5 | 5 | none |
| metal-weld-penetration-undercut | 5 | 5 | none |
| metal-welding-electrical-fault-awareness | 5 | 5 | none |
| metal-welding-cracking-material-risks | 5 | 5 | none |
| metal-frame-bill-of-materials | 5 | 5 | none |
| metal-sliding-swing-gate-layout | 5 | 5 | none |
| metal-structural-railing-limits | 5 | 5 | none |
| metal-stainless-aluminium-handling | 5 | 5 | none |
| metal-blast-cleaning-coating-specs | 5 | 5 | none |
| metal-chemical-stripping-ventilation | 5 | 5 | none |
| metal-reading-weld-symbols | 5 | 5 | none |
| metal-visual-weld-inspection | 5 | 5 | none |
| metal-wps-qualification-roles | 5 | 5 | none |
| metal-hot-work-permits-fire-watch | 5 | 5 | none |
| metal-fume-extraction-noise-control | 5 | 5 | none |
| metal-equipment-maintenance-records | 5 | 5 | none |
| metal-job-estimating-waste-allowance | 5 | 5 | none |
| metal-galvanising-powder-coating | 5 | 5 | none |
| metal-fabrication-handover-records | 5 | 5 | none |
| metal-structural-pressure-handover | 5 | 5 | none |

## Facts checked online

| # | Lesson file and place | Claim in the lesson | Result | Source (address) and what it says |
|---|---|---|---|---|
| 1 | metal-fume-extraction-noise-control, text 1/2 | Heavy vapours/fumes and galvanised-metal hot work cause metal fume fever; proper extraction/fit matters. | confirmed | https://www.hse.gov.uk/welding/health-risks-welding.htm — HSE says metal fume fever is usually linked to welding or hot work on galvanised metals, and describes chronic lung disease and respiratory risks from welding fume. |
| 2 | metal-fume-extraction-noise-control, text 2 | MMA/MIG welding is noisy and hearing protection must stay on throughout exposure, even short noisy tasks. | confirmed | https://www.hse.gov.uk/welding/health-risks-welding.htm — HSE lists MMA at 85–95 dB(A) and MIG at 95–102 dB(A), and says hearing protection becomes significantly less effective if not worn for even a short part of exposure. |
| 3 | metal-hot-work-permits-fire-watch, text 2 | Argon and carbon dioxide are heavier than air and can silently pool low and displace oxygen in pits/tanks. | confirmed | https://www.hse.gov.uk/welding/other-welding-risks.htm and https://www.hse.gov.uk/welding/asphyxiation-hazards.htm — HSE says argon and CO2 are relatively heavy gases that pool in low areas such as inspection pits and can cause rapid unconsciousness without breathlessness; relative densities listed as argon 1.38 and CO2 1.53 (air=1). |
| 4 | metal-hot-work-permits-fire-watch, text 1 | Post-work fire watch must last for the full permit/local-code period; hidden embers can flare later. | confirmed | https://www.hse.gov.uk/welding/other-welding-risks.htm — HSE says maintain a fire watch during and after hot work for at least 30 minutes, extended to 60 minutes where ignition may be slow/hidden. Lesson correctly avoids quoting a single number and says follow permit/local code. |
| 5 | metal-welding-electrical-fault-awareness, text 2 | High-resistance earth return / rusty clamp causes stray currents, overheating, and shock/fire risk. | confirmed | https://www.hse.gov.uk/welding/other-welding-risks.htm — HSE says stray welding currents are more likely if the return path has high resistance (e.g. clamped onto rusty surface), causing shock, burns, and property damage; return path should be short and clean. |
| 6 | metal-welding-electrical-fault-awareness, text 1/3 | Damaged cables/connectors are hazards; fixed equipment installation and electrical repairs need qualified/licensed persons. | confirmed | https://www.hse.gov.uk/welding/other-welding-risks.htm — HSE requires undamaged insulation, correct connectors, fixed welding equipment installed by a suitably qualified person, and daily checks/reporting of defects. |
| 7 | metal-wps-qualification-roles, text 2 | Welder qualification is called "WPQR testing". | wrong | https://en.wikipedia.org/wiki/Welding_Procedure_Specification — Wikipedia states a WPS is supported by a Procedure Qualification Record (PQR); individual welders are certified with a Welder Qualification Test Record (WQTR). WPQR is a procedure qualification record, not welder qualification. |
| 8 | metal-wps-qualification-roles, text 1 | WPS is supported by a PQR, and changing essential variables requires re-qualification. | confirmed | https://en.wikipedia.org/wiki/Welding_Procedure_Specification — WPS is a formal document describing welding procedures, supported by a PQR recording a tested weld; individual welders have separate qualification records. |
| 9 | metal-stainless-aluminium-handling, text 1 | Stainless steel resists corrosion because chromium forms a thin passive oxide film that can self-heal. | confirmed | https://en.wikipedia.org/wiki/Stainless_steel — Wikipedia says stainless steel contains at least 10.5% chromium, forming a passive film that protects the material and can self-heal in oxygen. |
| 10 | metal-stainless-aluminium-handling, text 2 | Aluminium oxide skin melts at a much higher temperature than the aluminium underneath. | confirmed | https://en.wikipedia.org/wiki/Aluminium_oxide — Wikipedia gives aluminium oxide melting point 2072 °C; aluminium metal melts around 660 °C, so the qualitative lesson claim is correct. |
| 11 | metal-blast-cleaning-coating-specs, text 3/warning | Respirable crystalline silica from ordinary sand causes irreversible lung disease (silicosis). | confirmed | https://en.wikipedia.org/wiki/Silicosis — Wikipedia says silicosis is a lung disease caused by inhalation of respirable crystalline silica dust, with lung inflammation/fibrosis. |
| 12 | metal-welding-cracking-material-risks, text 2 | Absorbed hydrogen embrittles steel and lowers the stress needed for cracks to initiate/propagate. | confirmed | https://en.wikipedia.org/wiki/Hydrogen_embrittlement — Wikipedia says absorbed hydrogen lowers the stress required for cracks to initiate and propagate, causing embrittlement in steels. |
| 13 | metal-galvanising-powder-coating, warning | Heating/grinding galvanised steel produces zinc oxide fume that causes metal fume fever. | confirmed | https://www.hse.gov.uk/welding/health-risks-welding.htm — HSE says metal fume fever is usually linked to welding or hot work on galvanised metals. |
| 14 | metal-welding-electrical-fault-awareness, text 3 | Internal welder capacitors remain dangerous after unplugging; internal repairs need authorised service. | confirmed | https://www.hse.gov.uk/welding/other-welding-risks.htm — HSE requires fixed welding equipment installation by a suitably qualified person and warns of electrical shock/burn risks; lesson's capacitor warning is directionally consistent. (Specific capacitor charge retention is manufacturer/service-manual territory; treat as safe general advice.) |

## Suggested additions

| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | `metal-fume-extraction-noise-control`, text block 1, end of body | Add one sentence that IARC classifies all welding fume as carcinogenic to humans, so even mild-steel fume needs source capture rather than a paper mask. | HSE's welding health page reports IARC's Group 1 classification of all welding fume as lung carcinogen and HSE's 2019 safety alert on mild-steel fume: https://www.hse.gov.uk/welding/health-risks-welding.htm. Draft: S45/S46. |

## Questions for the supervisor

- The quiz-rule failure affects far more questions than the one drafted per lesson in SUGGESTED-CHANGES. I listed all affected question IDs per lesson in the table; SUGGESTED-CHANGES gives an exact bilingual draft for the clearest offending question in each lesson plus all non-quiz fixes. The remaining flagged questions need the same rewrite before merge, or the worker should be sent back to rewrite every flagged item in both languages.
- `metal-wps-qualification-roles` also uses the internal diagram node id `wpqr` for welder test. It is not learner-visible, but renaming it to `wqr` (and updating its two edges/note key) would remove confusion. I did not draft that JSON-key edit.
- I could not confirm the exact expiry-date rule for every resin-bonded vs vitrified wheel from a fetched primary source; the lesson's cautious wording ("many resin-bonded ... whereas vitrified usually do not") matches common abrasive-wheel guidance and is not stated as a critical value. If the reviewer wants this checked, ask for a manufacturer/Norton or OSHA citation.

## Lessons read

- `metal-weld-porosity-slag-diagnosis.en.json` / `.ar.json`: read in full
- `metal-weld-penetration-undercut.en.json` / `.ar.json`: read in full
- `metal-welding-electrical-fault-awareness.en.json` / `.ar.json`: read in full
- `metal-welding-cracking-material-risks.en.json` / `.ar.json`: read in full
- `metal-frame-bill-of-materials.en.json` / `.ar.json`: read in full
- `metal-sliding-swing-gate-layout.en.json` / `.ar.json`: read in full
- `metal-structural-railing-limits.en.json` / `.ar.json`: read in full
- `metal-stainless-aluminium-handling.en.json` / `.ar.json`: read in full
- `metal-blast-cleaning-coating-specs.en.json` / `.ar.json`: read in full
- `metal-chemical-stripping-ventilation.en.json` / `.ar.json`: read in full
- `metal-reading-weld-symbols.en.json` / `.ar.json`: read in full
- `metal-visual-weld-inspection.en.json` / `.ar.json`: read in full
- `metal-wps-qualification-roles.en.json` / `.ar.json`: read in full
- `metal-hot-work-permits-fire-watch.en.json` / `.ar.json`: read in full
- `metal-fume-extraction-noise-control.en.json` / `.ar.json`: read in full
- `metal-equipment-maintenance-records.en.json` / `.ar.json`: read in full
- `metal-job-estimating-waste-allowance.en.json` / `.ar.json`: read in full
- `metal-galvanising-powder-coating.en.json` / `.ar.json`: read in full
- `metal-fabrication-handover-records.en.json` / `.ar.json`: read in full
- `metal-structural-pressure-handover.en.json` / `.ar.json`: read in full

## Lessons not read

- none

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, 44-lessons-metalwork-3-4, round 1

> Note: FINDINGS P1–P21 flag every lesson’s quiz quality. Below is an exact bilingual draft for the clearest offending question in each lesson (one per lesson, S1–S40) plus every non-quiz fix. The same rewrite pattern must be applied to the other question IDs flagged in FINDINGS before merge; do not leave any joke/unrelated/obviously wrong option in place.

### S1: `metal-weld-porosity-slag-diagnosis.en.json`, quiz q4 options
Problem: P1
Old text:
```json
      "options": [
        "It melts extra carbon directly out of the nozzle into the molten steel",
        "It disturbs smooth gas flow so outside air mixes into the arc zone",
        "It makes the contact tip feed solid wire too quickly for the power box",
        "It blocks the electrical return path back through the earth cable clamp"
      ],
```
New text:
```json
      "options": [
        "It overheats the shielding gas so the mixture breaks down and leaves nitrogen pores",
        "It disturbs smooth gas flow so outside air mixes into the arc zone",
        "It slows the wire feed until the long arc drags extra workshop air into the weld",
        "It lets loose spatter drop into the puddle and leave rounded pits along the bead"
      ],
```
Why: Replaces impossible/unrelated causes with plausible beginner misconceptions about the same nozzle, arc, and bead; keeps answer at index 1.

### S2: `metal-weld-porosity-slag-diagnosis.ar.json`, quiz q4 options
Problem: P1
Old text:
```json
      "options": [
        "تذيب كربونًا إضافيًا مباشرة من الفوهة إلى داخل بركة الفولاذ المنصهر",
        "تربك سلاسة تدفق الغاز فيختلط الهواء الخارجي بمنطقة القوس الكهربائي",
        "تجعل الفوهة النحاسية تدفع السلك المصمت بسرعة زائدة على طاقة الوحدة",
        "تقطع مسار عودة التيار الكهربائي العائد عبر كابل ملقط التأريض"
      ],
```
New text:
```json
      "options": [
        "تسخّن غاز الحماية بشدة فيتفكك الخليط ويترك مسام نيتروجين داخل البركة",
        "تربك سلاسة تدفق الغاز فيختلط الهواء الخارجي بمنطقة القوس الكهربائي",
        "تبطّئ دفع السلك فيطول القوس ويسحب هواءً إضافيًا من الورشة إلى اللحام",
        "تسقط طرطشة سائبة في البركة فتترك نقرًا مستديرة على طول خط اللحام"
      ],
```
Why: Same fix in Arabic; answer remains index 1 and mirrors the English.

### S3: `metal-weld-penetration-undercut.en.json`, quiz q5 options
Problem: P2
Old text:
```json
      "options": [
        "Excessive heat combined with a wide uneven fit-up gap at the seam",
        "Tightly closed square edges paired with a gentle low heat setting",
        "Clean bright bare steel edges checked carefully with a dry square",
        "Staggered tack placement allowing the frame to cool naturally in air"
      ],
```
New text:
```json
      "options": [
        "Excessive heat combined with a wide uneven fit-up gap at the seam",
        "A narrow closed root gap with reduced current and quick travel along the tube",
        "A heavy layer of mill scale left on the edges to shield the thin wall from heat",
        "A fast travel speed with a long arc that spreads heat across the full tube wall"
      ],
```
Why: The old B/C/D were all good practices; new options are plausible wrong process beliefs about the same seam/tube. Answer stays index 0.

### S4: `metal-weld-penetration-undercut.ar.json`, quiz q5 options
Problem: P2
Old text:
```json
      "options": [
        "حرارة زائدة مع فجوة مطابقة واسعة وغير منتظمة عند خط الوصلة",
        "حواف مربعة مغلقة بإحكام مع مستوى حرارة لطيف ومنخفض للتيار",
        "حواف فولاذ عارية نظيفة تم التحقق منها بدقة بزاوية تربيع جافة",
        "توزيع نقاط التثبيت بالتناوب مع ترك الهيكل يبرد طبيعيًا بالهواء"
      ],
```
New text:
```json
      "options": [
        "حرارة زائدة مع فجوة مطابقة واسعة وغير منتظمة عند خط الوصلة",
        "فجوة جذر مغلقة ضيقة مع تيار منخفض وحركة سريعة على طول التيوب",
        "طبقة سميكة من قشور الدرفلة متروكة على الحواف لتحجب الحرارة عن الجدار الرقيق",
        "حركة سريعة وقوس طويل يوزّعان الحرارة على كامل جدار التيوب الرقيق"
      ],
```
Why: Same bilingual fix; answer stays index 0.

### S5: `metal-welding-electrical-fault-awareness.en.json`, quiz q3 options
Problem: P3
Old text:
```json
      "options": [
        "Empty shielding gas cylinder allowing outside air to cool the nozzle",
        "Low mains wall supply tripping the building breaker every few minutes",
        "A kinked or clogged torch liner resisting smooth forward wire feeding",
        "Incorrect duty cycle percentage printed on the rear machine rating plate"
      ],
```
New text:
```json
      "options": [
        "A shielding gas cylinder running low so the arc sputters and pushes wire back",
        "A mains breaker tripping every few minutes and cutting power to the feed motor",
        "A kinked or clogged torch liner resisting smooth forward wire feeding",
        "A duty-cycle overheat pause stopping the feed motor between short runs"
      ],
```
Why: Replaces unrelated/impossible causes with plausible feed/arc symptoms on the same MIG machine. Answer stays index 2.

### S6: `metal-welding-electrical-fault-awareness.ar.json`, quiz q3 options
Problem: P3
Old text:
```json
      "options": [
        "فراغ أسطوانة غاز الحماية مما يسمح للهواء الخارجي بتبريد الفوهة",
        "ضعف تغذية الجدار الكهربائية فيفصل قاطع المبنى كل بضع دقائق",
        "ثني أو انسداد في بطانة التورش يعيق تقدم السلك للأمام بسلاسة",
        "خطأ في نسبة دورة التشغيل المطبوعة على لوحة بيانات الماكينة الخلفية"
      ],
```
New text:
```json
      "options": [
        "قرب فراغ أسطوانة الغاز فيتقطع القوس ويدفع السلك إلى الخلف",
        "قاطع الكهرباء يفصل كل بضع دقائق فيقطع التغذية عن محرك الدفع",
        "ثني أو انسداد في بطانة التورش يعيق تقدم السلك للأمام بسلاسة",
        "توقف دورة التشغيل الحراري محرك الدفع بين الأشواط القصيرة"
      ],
```
Why: Same bilingual fix; answer stays index 2.

### S7: `metal-welding-cracking-material-risks.en.json`, quiz q2 options
Problem: P4
Old text:
```json
      "options": [
        "Mild steel that bends before splitting open",
        "Forged stainless finished over a press die",
        "Brittle cast iron that resists ordinary welding shrinkage",
        "Thick galvanised tube coated for outdoor rain"
      ],
```
New text:
```json
      "options": [
        "Mild steel that bent visibly before tearing apart under the load",
        "Case-hardened tool steel that snapped along a machined sharp corner",
        "Brittle cast iron that resists ordinary welding shrinkage",
        "Wrought iron with a fibrous torn face showing stretched layers"
      ],
```
Why: Replaces joke options with plausible material misidentifications of the same broken vice jaw; answer stays index 2.

### S8: `metal-welding-cracking-material-risks.ar.json`, quiz q2 options
Problem: P4
Old text:
```json
      "options": [
        "فولاذ طري عادي ينثني بوضوح قبل أن يتمزق تمامًا",
        "ستانلس ستيل مطروق مشكّل بنظافة فوق قالب كبس أملس",
        "حديد زهر هش يقاوم انكماش عمليات اللحام التقليدية",
        "تيوب مجلفن سميك مطلي لمقاومة أمطار الساحة الخارجية"
      ],
```
New text:
```json
      "options": [
        "فولاذ طري انثنى بوضوح قبل أن يتمزق تحت الحمل",
        "فولاذ أدوات مقسّى بالغمر انكسر عند زاوية مشغّلة حادة",
        "حديد زهر هش يقاوم انكماش عمليات اللحام التقليدية",
        "حديد مطاوع بوجه متمزق ليفي تُرى فيه طبقات ممطوطة"
      ],
```
Why: Same bilingual fix; answer stays index 2.

### S9: `metal-frame-bill-of-materials.en.json`, quiz q1 options
Problem: P5
Old text:
```json
      "options": [
        "Laid flat on its widest side so the boxes rest over a broader flat face",
        "Tilted diagonally at forty-five degrees with open corners along the front",
        "Placed upright on its narrower edge so the deeper side carries the bend",
        "Joined out of short left-over offcuts tied together using flat bar straps"
      ],
```
New text:
```json
      "options": [
        "Laid flat on its widest side so the boxes rest over a broader flat face",
        "Set with its wide face flat and its corners pointing sideways along the shelf front",
        "Placed upright on its narrower edge so the deeper side carries the bend",
        "Built from short leftover pieces welded end to end along the span"
      ],
```
Why: Replaces the absurd 45-degree and tied-offcut options with plausible orientation/stock-use mistakes. Answer stays index 2.

### S10: `metal-frame-bill-of-materials.ar.json`, quiz q1 options
Problem: P5
Old text:
```json
      "options": [
        "مستلقية أفقيًا على وجهها العريض كي تستند الصناديق على مساحة أوسع",
        "مائلة بزاوية مائلة مع توجيه الزوايا المفتوحة نحو واجهة الرف الأمامية",
        "واقفة عموديًا على حافتها الضيقة ليحمل الوجه الأعمق قوة الانحناء",
        "مجمّعة من فضلات قصيرة متبقية مربوطة معًا بشرائح خوص مسطحة جانبية"
      ],
```
New text:
```json
      "options": [
        "مستلقية أفقيًا على وجهها العريض كي تستند الصناديق على مساحة أوسع",
        "مبسوطة بوجهها العريض أفقيًا وزواياها متجهة جانبيًا على طول واجهة الرف",
        "واقفة عموديًا على حافتها الضيقة ليحمل الوجه الأعمق قوة الانحناء",
        "مجمّعة من قطع قصيرة متبقية ملحومة طرفًا بطرف على امتداد العارضة"
      ],
```
Why: Same bilingual fix; answer stays index 2.

### S11: `metal-sliding-swing-gate-layout.en.json`, quiz q2 options
Problem: P6
Old text:
```json
      "options": [
        "Extra heavy cast bottom wheels paired with a thicker concrete driveway slab",
        "A slightly tighter latch pocket set deeper inside the hollow closing pillar",
        "Gloss weatherproof paint over the rollers alongside wider decorative pickets",
        "Stout upper guide rollers, anti-lift brackets, and bolted track stops"
      ],
```
New text:
```json
      "options": [
        "Larger heavy-duty bottom wheels running inside a deeper concrete ground track",
        "A deeper latch pocket and a thicker steel closing post beside the track",
        "Extra bottom guide rollers bolted to both sides of the ground track",
        "Stout upper guide rollers, anti-lift brackets, and bolted track stops"
      ],
```
Why: Replaces absurd options with plausible gate-hardware mistakes while keeping the correct anti-lift answer at index 3.

### S12: `metal-sliding-swing-gate-layout.ar.json`, quiz q2 options
Problem: P6
Old text:
```json
      "options": [
        "عجلات سفلية مصبوبة أثقل وزنًا مع صبة خرسانية أسمك لممر المركبات",
        "تجويف مزلاج أضيق وأعمق قليلًا داخل عمود الإغلاق المجوّف الثابت",
        "دهان لامع مقاوم للطقس فوق البكرات مع أضلاع زخرفية أوسع للضلفة",
        "بكرات توجيه علوية متينة وحواجز منع رفع ومصدّات نهاية مثبتة بالسكة"
      ],
```
New text:
```json
      "options": [
        "عجلات سفلية أكبر ثقيلة تسير داخل مجرى أرضي خرساني أعمق",
        "تجويف مزلاج أعمق وقائم إغلاق فولاذي أسمك بجانب السكة",
        "بكرات توجيه سفلية إضافية مثبتة على جانبي السكة الأرضية",
        "بكرات توجيه علوية متينة وحواجز منع رفع ومصدّات نهاية مثبتة بالسكة"
      ],
```
Why: Same bilingual fix; answer stays index 3.

### S13: `metal-structural-railing-limits.en.json`, quiz q3 options
Problem: P7
Old text:
```json
      "options": [
        "Closely spaced smooth vertical steel pickets running cleanly bottom to top",
        "Solid reinforced concrete base plinths anchored deep inside the floor edge",
        "Smooth continuous rounded handrails welded without sharp exposed corner burrs",
        "Horizontal rails or ornate crossbars creating footholds like ladder rungs"
      ],
```
New text:
```json
      "options": [
        "A gap beneath the bottom rail wider than the local code allows for a child",
        "A top rail set slightly below the minimum finished floor height required",
        "Base anchors placed too close to a cracked edge of the concrete slab",
        "Horizontal rails or ornate crossbars creating footholds like ladder rungs"
      ],
```
Why: Makes all options plausible code defects instead of three obviously safe features, so the learner must know which one is a climb-resistance failure. Answer stays index 3.

### S14: `metal-structural-railing-limits.ar.json`, quiz q3 options
Problem: P7
Old text:
```json
      "options": [
        "قضبان فولاذية عمودية ملساء متقاربة تمتد بنظافة من الأسفل إلى الأعلى",
        "قواعد خرسانية مسلحة صلبة مغروسة جيدًا داخل حافة البلاطة الأساسية",
        "مقابض علوية مستديرة ناعمة ملحومة دون أي حواف زاوية حادة مكشوفة",
        "عوارض أفقية أو زخارف متقاطعة تصنع مواطئ قدم تشبه درجات السلم"
      ],
```
New text:
```json
      "options": [
        "فتحة أسفل العارضة السفلية أعرض من الحد الذي يسمح به الكود المحلي للطفل",
        "عارضة علوية أخفض قليلًا من الارتفاع الأدنى المطلوب من الأرضية النهائية",
        "مثبتات قاعدة قريبة جدًا من حافة متشققة في البلاطة الخرسانية",
        "عوارض أفقية أو زخارف متقاطعة تصنع مواطئ قدم تشبه درجات السلم"
      ],
```
Why: Same bilingual fix; answer stays index 3.

### S15: `metal-stainless-aluminium-handling.en.json`, quiz q1 options
Problem: P8
Old text:
```json
      "options": [
        "The rail was rinsed gently with clean tap water before handover",
        "Its silver surface was wiped dry using a soft unbleached cotton cloth",
        "An anodised oxide layer grew slowly across the outer chrome film",
        "Carbon-steel dust from shared discs or sparks embedded iron on the rail"
      ],
```
New text:
```json
      "options": [
        "A strong acidic patio cleaner etched the surface and left brown chemical stains",
        "Trapped rainwater carried salt crystals that etched small brown pits into the film",
        "The protective chromium oxide film washed off evenly in morning dew",
        "Carbon-steel dust from shared discs or sparks embedded iron on the rail"
      ],
```
Why: Replaces harmless actions/fabricated process with plausible surface-stain misconceptions about stainless steel. Answer stays index 3; wrong options are now longer than the key and no longer give away the longest-equals-right pattern.

### S16: `metal-stainless-aluminium-handling.ar.json`, quiz q1 options
Problem: P8
Old text:
```json
      "options": [
        "شُطف الدرابزين برفق بماء الصنبور النظيف قبل موعد التسليم",
        "جُفّف سطحه الفضي بقطعة قماش قطنية ناعمة غير مصبوغة",
        "تكوّنت طبقة أكسيد مؤكسدة ببطء فوق غشاء الكروم الخارجي",
        "انغرس غبار حديد عادي من أقراص مشتركة أو شرر مجاور عليه"
      ],
```
New text:
```json
      "options": [
        "مزيل بلاط حمضي قوي حفر السطح وترك بقعًا كيميائية بنية",
        "مياه أمطار محبوسة حملت بلورات ملح حفرت نقرًا بنية صغيرة في الغشاء",
        "غشاء أكسيد الكروم الواقي انجرف بالكامل مع ندى الصباح",
        "انغرس غبار حديد عادي من أقراص مشتركة أو شرر مجاور عليه"
      ],
```
Why: Same bilingual fix; answer stays index 3.

### S17: `metal-blast-cleaning-coating-specs.en.json`, quiz q3 options
Problem: P9
Old text:
```json
      "options": [
        "Light sweeping using a dry nylon broom before brushing fresh primer",
        "Wiping the flat steel twice with warm soapy water and paper towels",
        "Polishing the bare surface shiny using a worn steel rotary wire brush",
        "Professional abrasive blasting inside controlled dust containment"
      ],
```
New text:
```json
      "options": [
        "Hand wire brushing after a degreasing wash to brighten the steel edges",
        "Power wire wheeling with an angle grinder until the surface looks shiny",
        "Needle scaling followed by light sanding to leave a smooth even finish",
        "Professional abrasive blasting inside controlled dust containment"
      ],
```
Why: All distractors are now plausible prep methods that fail the specific requirement (complete mill-scale removal plus even matte anchor profile). Answer stays index 3.

### S18: `metal-blast-cleaning-coating-specs.ar.json`, quiz q3 options
Problem: P9
Old text:
```json
      "options": [
        "كنس السطح بخفة بمكنسة نايلون جافة قبل تمرير الأساس الحديث",
        "مسح الفولاذ المسطح مرتين بماء دافئ وصابون ومناديل ورقية جافة",
        "تلميع السطح العاري حتى يبرق باستخدام فرشاة سلكية دوارة مستهلكة",
        "الترميل الكاشط الاحترافي داخل أنظمة احتواء مضبوطة للغبار"
      ],
```
New text:
```json
      "options": [
        "فرش سلكي يدوي بعد غسل مزيل للشحوم لتلميع حواف الفولاذ",
        "فرشاة سلكية دوارة على جلاخة زاوية حتى يلمع السطح",
        "قشط إبري ثم صنفرة خفيفة لترك سطح نهائي أملس منتظم",
        "الترميل الكاشط الاحترافي داخل أنظمة احتواء مضبوطة للغبار"
      ],
```
Why: Same bilingual fix; answer stays index 3.

### S19: `metal-chemical-stripping-ventilation.en.json`, quiz q1 options
Problem: P10
Old text:
```json
      "options": [
        "Warm water pipes slowly absorb solvent fumes and spoil household drinking water",
        "Closed rooms keep the metal too cold for any chemical stripper to soften paint",
        "Heavy vapours creep along the floor to the pilot flame and flash back violently",
        "Gas flames draw extra dust upward that clogs the clean bristle paint brush"
      ],
```
New text:
```json
      "options": [
        "The solvent evaporates more slowly in a closed garage and leaves a sticky film on the metal",
        "The gas heater dries the air quickly and makes the stripper burn the steel surface",
        "Heavy vapours creep along the floor to the pilot flame and flash back violently",
        "The solvent vapour mixes with water vapour and condenses on the floor as harmless liquid"
      ],
```
Why: Replaces absurd options with plausible solvent/garage misunderstandings. Answer stays index 2.

### S20: `metal-chemical-stripping-ventilation.ar.json`, quiz q1 options
Problem: P10
Old text:
```json
      "options": [
        "تمتص مواسير الماء الدافئ الأبخرة ببطء فتفسد مياه الشرب المنزلية",
        "تحافظ الغرف المغلقة على برودة المعدن فلا يلين الدهان القديم أبدًا",
        "تزحف الأبخرة الثقيلة فوق الأرض نحو الشعلة فترتد بلهب عنيف",
        "تجذب شعلات الغاز غبارًا إضافيًا للأعلى يسد شعيرات فرشاة الطلاء"
      ],
```
New text:
```json
      "options": [
        "يتبخر المذيب ببطء أكبر في المرآب المغلق ويترك طبقة لزجة على المعدن",
        "مجفف الغاز يجفف الهواء سريعًا فيجعل المزيل يحرق سطح الفولاذ",
        "تزحف الأبخرة الثقيلة فوق الأرض نحو الشعلة فترتد بلهب عنيف",
        "بخار المذيب يختلط ببخار الماء ويتكاثف على الأرض سائلًا غير ضار"
      ],
```
Why: Same bilingual fix; answer stays index 2.

### S21: `metal-reading-weld-symbols.en.json`, quiz q3 options
Problem: P11
Old text:
```json
      "options": [
        "Because ISO adds a dashed line option that changes how other-side marks read",
        "Because AWS drawings prohibit fillet joints entirely on square hollow tubing",
        "Because ISO prints all finished frame lengths strictly in imperial inch units",
        "Because AWS replaces every leader arrow with a solid triangular base plate"
      ],
```
New text:
```json
      "options": [
        "Because ISO adds a dashed line option that changes how other-side marks read",
        "Because AWS drawings place the arrow side above the reference line while ISO uses below",
        "Because ISO marks the arrow side with an open circle instead of an all-around weld",
        "Because AWS marks the other side with a dashed line read above the solid line"
      ],
```
Why: Replaces impossible restrictions with realistic AWS/ISO symbol confusions. Answer stays index 0.

### S22: `metal-reading-weld-symbols.ar.json`, quiz q3 options
Problem: P11
Old text:
```json
      "options": [
        "لأن ISO يستخدم خطًا متقطعًا يغيّر قراءة الجهات",
        "لأن مخططات AWS تمنع لحام الزاوية تمامًا على التيوبات المربعة",
        "لأن ISO يطبع جميع أطوال الإطارات النهائية بوحدة البوصة فقط",
        "لأن AWS يستبدل كل سهم توجيهي بلوح قاعدة مثلثي مصمت الشكل"
      ],
```
New text:
```json
      "options": [
        "لأن ISO يستخدم خطًا متقطعًا يغيّر قراءة الجهات",
        "لأن مخططات AWS تضع جهة السهم أعلى خط المرجع بينما ISO تضعها أسفله",
        "لأن ISO تعلّم جهة السهم بدائرة مفتوحة بدل رمز اللحام المحيطي",
        "لأن AWS تعلّم الجهة المقابلة بخط متقطع يُقرأ فوق الخط المتصل"
      ],
```
Why: Same bilingual fix; answer stays index 0.

### S23: `metal-visual-weld-inspection.en.json`, quiz q1 options
Problem: P12
Old text:
```json
      "options": [
        "Primer softens cold steel enough to alter undercut angles under bright light",
        "Wet paint reacts strongly with low-angle flashlight beams during camera photos",
        "Paint hides hairline cracks, pinholes, and toe flaws from easy view",
        "Gloss coats remove surface rust stains that otherwise prove poor plate fit-up"
      ],
```
New text:
```json
      "options": [
        "Primer fills the pinholes with a smooth layer that makes porosity look like solid steel",
        "Gloss paint reflects the torch beam so strongly that small pits cannot be photographed",
        "Paint hides hairline cracks, pinholes, and toe flaws from easy view",
        "Coatings shrink as they cure and pull existing hairline cracks closed out of sight"
      ],
```
Why: Makes all options plausible coating effects; answer stays index 2, but wrong options are now similar length rather than jokes.

### S24: `metal-visual-weld-inspection.ar.json`, quiz q1 options
Problem: P12
Old text:
```json
      "options": [
        "لأن الأساس يليّن الفولاذ البارد فيغيّر زوايا أخاديد التآكل تحت الضوء",
        "لأن الدهان الرطب يتفاعل بقوة مع شعاع المصباح اليدوي أثناء التصوير",
        "لأن الدهان يملأ الشقوق الشعرية والثقوب وعيوب الحواف فتفوت الفحص",
        "لأن الطلاء اللامع يزيل بقع الصدأ الدالة على سوء مطابقة الألواح"
      ],
```
New text:
```json
      "options": [
        "يملأ الأساس الثقوب الدقيقة بطبقة ملساء فتبدو المسامية وكأنها فولاذ مصمت",
        "يعكس الدهان اللامع شعاع المصباح بشدة فلا تظهر النقر الصغيرة في الصور",
        "لأن الدهان يملأ الشقوق الشعرية والثقوب وعيوب الحواف فتفوت الفحص",
        "تنكمش الطلاءات أثناء الجفاف فتسحب الشقوق الشعرية الموجودة حتى تختفي"
      ],
```
Why: Same bilingual fix; answer stays index 2.

### S25: `metal-wps-qualification-roles.en.json`, quiz q1 options
Problem: P13
Old text:
```json
      "options": [
        "To keep essential variables consistent so joints match proven strength",
        "To list steel yard prices and discounts for quotes",
        "To skip visual inspection once paint covers seams",
        "To replace building-code approvals for railings"
      ],
```
New text:
```json
      "options": [
        "To keep essential variables consistent so joints match proven strength",
        "To give welders a general guide they may change freely to suit each joint",
        "To record final inspection photos and repair notes after the weld is finished",
        "To prove a welder has passed a qualification test for every process and position"
      ],
```
Why: Replaces absurd document uses with plausible WPS/inspection/qualification confusions and balances lengths. Answer stays index 0.

### S26: `metal-wps-qualification-roles.ar.json`, quiz q1 options
Problem: P13
Old text:
```json
      "options": [
        "تثبيت المتغيرات كي تطابق الوصلات متانة الاختبار",
        "سرد أسعار الحديد والخصومات بعروض العملاء",
        "تخطي الفحص البصري بعد تغطية الوصلة بالدهان",
        "استبدال موافقات الكود المحلي لارتفاع الشرفات"
      ],
```
New text:
```json
      "options": [
        "تثبيت المتغيرات كي تطابق الوصلات متانة الاختبار",
        "لإعطاء اللحامين دليلًا عامًا يجوز تغييره بحرية ليناسب كل وصلة",
        "لتسجيل صور الفحص النهائي وملاحظات الإصلاح بعد انتهاء اللحام",
        "لإثبات أن اللحام اجتاز اختبار تأهيل لكل عملية ووضع"
      ],
```
Why: Same bilingual fix; answer stays index 0.

### S27: `metal-hot-work-permits-fire-watch.en.json`, quiz q4 options
Problem: P15
Old text:
```json
      "options": [
        "Laid flat together on wooden pallets directly beneath an open sunny roof",
        "Mixed loosely beside oily drum racks so empty bottles stack efficiently",
        "Parked inside closed windowless closets to shield dust off the paint",
        "Upright, chained, shaded, valve-capped, with fuel kept separate from oxygen"
      ],
```
New text:
```json
      "options": [
        "Laid flat on wooden pallets under a roof so they cannot fall over and roll",
        "Stored upright inside a locked shed beside oily rags to keep them dry",
        "Kept inside a closed cabinet with the regulator still attached to save time",
        "Upright, chained, shaded, valve-capped, with fuel kept separate from oxygen"
      ],
```
Why: Replaces extreme/absurd storage descriptions with plausible unsafe cylinder-storage shortcuts. Answer stays index 3.

### S28: `metal-hot-work-permits-fire-watch.ar.json`, quiz q4 options
Problem: P15
Old text:
```json
      "options": [
        "مستلقية معًا فوق منصات خشبية مباشرة تحت شمس الساحة المفتوحة",
        "مختلطة عشوائيًا قرب براميل الزيوت لتوفير مساحة لتكديس الفارغ",
        "محبوسة داخل خزائن مغلقة بلا نوافذ لحماية دهانها من الغبار",
        "عمودية ومربوطة ومظللة ومغطاة مع فصل الوقود عن الأكسجين"
      ],
```
New text:
```json
      "options": [
        "مستلقية على منصات خشبية تحت مظلة كي لا تسقط وتتدحرج",
        "مخزّنة واقفة داخل سقيفة مقفلة بجانب خرق مدهونة لتبقى جافة",
        "محبوسة داخل خزانة مغلقة والمنظم ما زال مثبتًا لتوفير الوقت",
        "عمودية ومربوطة ومظللة ومغطاة مع فصل الوقود عن الأكسجين"
      ],
```
Why: Same bilingual fix; answer stays index 3.

### S29: `metal-fume-extraction-noise-control.en.json`, quiz q1 options
Problem: P16
Old text:
```json
      "options": [
        "Open doors reverse airflow inward to pull welding sparks over the roof",
        "It captures rising fumes at the work point before they cross anyone's face",
        "Wall fans run too slowly to move cool outdoor air across dry concrete",
        "LEV eliminates every need to inspect safety glasses or leather gloves"
      ],
```
New text:
```json
      "options": [
        "A wall fan dilutes the fumes enough to keep the whole workshop below exposure limits",
        "It captures rising fumes at the work point before they cross anyone's face",
        "LEV works only when the operator also wears a full-face respirator",
        "Extraction arms remove the need to inspect safety glasses or leather gloves"
      ],
```
Why: Replaces absurd statements with plausible ventilation/PPE misconceptions; answer stays index 1.

### S30: `metal-fume-extraction-noise-control.ar.json`, quiz q1 options
Problem: P16
Old text:
```json
      "options": [
        "لأن الأبواب المفتوحة تعكس الهواء للداخل فتسحب الشرر نحو السقف",
        "لأنها تسحب الأبخرة عند نقطة العمل قبل مرورها بوجوه العاملين",
        "لأن مراوح الجدار أبطأ من تحريك الهواء البارد فوق الخرسانة",
        "لأن الشفط الموضعي يُغني تمامًا عن فحص النظارات والقفازات الجلدية"
      ],
```
New text:
```json
      "options": [
        "مروحة الجدار تخفف الأبخرة بما يكفي لإبقاء الورشة كلها دون حدود التعرض",
        "لأنها تسحب الأبخرة عند نقطة العمل قبل مرورها بوجوه العاملين",
        "لا يعمل الشفط الموضعي إلا إذا ارتدى المشغّل كمامة كاملة الوجه أيضًا",
        "تغني أذرع الشفط عن فحص نظارات الوقاية والقفازات الجلدية"
      ],
```
Why: Same bilingual fix; answer stays index 1.

### S31: `metal-equipment-maintenance-records.en.json`, quiz q3 options
Problem: P17
Old text:
```json
      "options": [
        "Any helper needing a bracket done before closing",
        "Only the authorised repair technician after formal checks pass",
        "The newest apprentice once the case looks clean and dry",
        "The client waiting by the door for the finished gate"
      ],
```
New text:
```json
      "options": [
        "Any trained operator who needs the machine for the next urgent job",
        "Only the authorised repair technician after formal checks pass",
        "The workshop supervisor after a quick look confirms the machine seems fine",
        "The person who attached the tag once the visible fault appears repaired"
      ],
```
Why: Replaces joke roles with plausible people who might improperly clear a tag; answer stays index 1.

### S32: `metal-equipment-maintenance-records.ar.json`, quiz q3 options
Problem: P17 (also fixes P24)
Old text:
```json
      "options": [
        "أي مساعد يحتاج إنهاء حامل سريع قبل إغلاق ساحة الورشة",
        "فني الصيانة المعتمد أو الشخص المخوّل بعد نجاح الفحوص فقط",
        "أحدث متدرب متى بدت الماكينة نظيفة وجافة من الخارج تمامًا",
        "العميل المنتظر قرب الباب لاستلام بوابة الحديقة الجاهزة"
      ],
```
New text:
```json
      "options": [
        "أي مشغّل مدرّب يحتاج الماكينة للعمل العاجل التالي",
        "فني الصيانة المعتمد وحده بعد نجاح الفحوص الرسمية",
        "مشرف الورشة بعد نظرة سريعة تؤكد أن الماكينة تبدو سليمة",
        "الشخص الذي علّق البطاقة متى بدا العيب الظاهر مُصلحًا"
      ],
```
Why: Same bilingual fix plus removes the English/Arabic addition "or authorised person" (P24); answer stays index 1.

### S33: `metal-job-estimating-waste-allowance.en.json`, quiz q1 options
Problem: P18
Old text:
```json
      "options": [
        "Leftover bars automatically double in stiffness for heavier outdoor gates",
        "Kerf and unusable short ends cause mid-job shortages and extra deliveries",
        "Suppliers cut every angled mitre free of charge without adding extra cost",
        "Surface coatings bond poorly because unused mill lengths vary each season"
      ],
```
New text:
```json
      "options": [
        "It overestimates the steel needed because standard bars always contain enough spare length",
        "Kerf and unusable short ends cause mid-job shortages and extra deliveries",
        "It shows that suppliers sell bars cut exactly to the total finished length",
        "It undercounts cutting cost because saw blades come free with the steel order"
      ],
```
Why: Replaces unrelated absurd outcomes with plausible estimating misconceptions. Answer stays index 1.

### S34: `metal-job-estimating-waste-allowance.ar.json`, quiz q1 options
Problem: P18
Old text:
```json
      "options": [
        "يتضاعف تلقائيًا صمود القضبان المتبقية ضد انحناء البوابات الخارجية",
        "يسبّب أثر النشر والفضلات القصيرة نقصًا مفاجئًا وتكاليف توصيل إضافية",
        "يقص المورّدون جميع الزوايا المشطوفة مجانًا دون احتساب أي تكلفة",
        "يضعف تماسك الطلاء لأن أطوال مصانع الحديد تتغير في كل موسم سنويًا"
      ],
```
New text:
```json
      "options": [
        "تبالغ في تقدير الحديد المطلوب لأن القضبان القياسية تحوي دائمًا طولًا فائضًا كافيًا",
        "يسبّب أثر النشر والفضلات القصيرة نقصًا مفاجئًا وتكاليف توصيل إضافية",
        "تبيّن أن المورّدين يبيعون قضبانًا مقصوصة تمامًا بمجموع الأطوال النهائية",
        "تقلّل تكلفة القص لأن شفرات المنشار تأتي مجانًا مع طلب الحديد"
      ],
```
Why: Same bilingual fix; answer stays index 1.

### S35: `metal-galvanising-powder-coating.en.json`, quiz q1 options
Problem: P19
Old text:
```json
      "options": [
        "Open holes help outdoor powder paint bake noticeably faster inside ovens",
        "Holes keep zinc dust out of nearby workshop grinder cooling vents",
        "Trapped air or moisture inside sealed tubes can explode in molten zinc",
        "Drilling corner holes makes heavy mild steel frames lighter for couriers"
      ],
```
New text:
```json
      "options": [
        "They let steam escape slowly so the zinc coating cools without leaving drips outside",
        "They keep the hollow frame light enough for the dipping crane to lift safely",
        "Trapped air or moisture inside sealed tubes can explode in molten zinc",
        "They allow extra zinc to enter and fill the tube completely for stronger internal protection"
      ],
```
Why: Replaces absurd claims with plausible galvanising-shop misconceptions. Answer stays index 2.

### S36: `metal-galvanising-powder-coating.ar.json`, quiz q1 options
Problem: P19
Old text:
```json
      "options": [
        "تساعد الفتحات مسحوق الدهان الحراري على النضج أسرع داخل الأفران",
        "تمنع الفتحات وصول غبار الزنك إلى فتحات تبريد الصاروخ المجاورة",
        "ينفجر الهواء أو الرطوبة المحبوسة داخل حوض الزنك المنصهر فورًا",
        "تجعل الثقوب الزاوية إطارات الفولاذ الطري أخف وزنًا عند النقل"
      ],
```
New text:
```json
      "options": [
        "تترك البخار يخرج ببطء فيبرد طلاء الزنك دون ترك قطرات في الخارج",
        "تُبقي الإطار المجوّف خفيفًا بما يكفي لرفعه بأمان بالرافعة أثناء الغمر",
        "ينفجر الهواء أو الرطوبة المحبوسة داخل حوض الزنك المنصهر فورًا",
        "تسمح بدخول زنك إضافي لملء التيوب بالكامل لحماية داخلية أقوى"
      ],
```
Why: Same bilingual fix; answer stays index 2.

### S37: `metal-fabrication-handover-records.en.json`, quiz q5 options
Problem: P20
Old text:
```json
      "options": [
        "Because steel frames automatically rust faster after any verbal claim",
        "Because written warranty sheets legally forbid outdoor mild-steel gates",
        "Because all coatings need periodic care and chip repair",
        "Because verbal notes block automated motors from reading photo-eye beams"
      ],
```
New text:
```json
      "options": [
        "Because outdoor mild-steel gates usually rust through within the first year",
        "Because a verbal promise legally counts as a lifetime written warranty",
        "Because all coatings need periodic care and chip repair",
        "Because powder-coated steel cannot be touched up once a scratch appears"
      ],
```
Why: Replaces joke options with plausible coating-care/warranty misconceptions. Answer stays index 2.

### S38: `metal-fabrication-handover-records.ar.json`, quiz q5 options
Problem: P20
Old text:
```json
      "options": [
        "لأن الإطارات الفولاذية تصدأ تلقائيًا أسرع بعد أي وعد شفوي",
        "لأن أوراق الضمان تحظر قانونيًا تصنيع بوابات الحديد الطري خارجًا",
        "لأن جميع الطلاءات تحتاج عناية دورية وترميم خدوش لتبقى محمية",
        "لأن الملاحظات الشفوية تمنع المحركات الآلية من قراءة الخلايا الضوئية"
      ],
```
New text:
```json
      "options": [
        "لأن بوابات الحديد الطري الخارجية عادة تصدأ بالكامل خلال السنة الأولى",
        "لأن الوعد الشفوي يُعد قانونيًا ضمانًا مكتوبًا مدى الحياة",
        "لأن جميع الطلاءات تحتاج عناية دورية وترميم خدوش لتبقى محمية",
        "لأن الفولاذ المطلي حراريًا لا يمكن ترميمه بعد ظهور خدش"
      ],
```
Why: Same bilingual fix; answer stays index 2.

### S39: `metal-structural-pressure-handover.en.json`, quiz q2 options
Problem: P21
Old text:
```json
      "options": [
        "Thin rust flakes hide damp water that boils and splits open the rim",
        "Residual fuel vapours stay trapped in seams, pores, and scale",
        "Open vents pull humid outdoor dust deep into the uncleaned bottom edge",
        "Leftover coating paint releases toxic fumes even when kept completely cool"
      ],
```
New text:
```json
      "options": [
        "Damp air trapped inside expands in heat and pressurises the drum until it bursts",
        "Residual fuel vapours stay trapped in seams, pores, and scale",
        "Open vents let rainwater collect inside and slowly lift the bottom seam",
        "Old external paint gives off flammable fumes whenever the warm steel is moved"
      ],
```
Why: Replaces unrelated effects with plausible fuel-drum hazards that are still not the correct trapped-vapour explanation. Answer stays index 1.

### S40: `metal-structural-pressure-handover.ar.json`, quiz q2 options
Problem: P21
Old text:
```json
      "options": [
        "لأن رقائق الصدأ تخفي ماءً يغلي عند التسخين فيشق الحافة",
        "لأن أبخرة قابلة للاشتعال تبقى محبوسة بالفواصل والمسام والصدأ",
        "لأن الفتحات تسحب غبارًا رطبًا إلى قاع البرميل غير المنظّف",
        "لأن بقايا الطلاء تطلق أبخرة سامة حتى عند بقاء البرميل باردًا"
      ],
```
New text:
```json
      "options": [
        "هواء رطب محبوس بالداخل يتمدد بالحرارة فيضغط البرميل حتى ينفجر",
        "لأن أبخرة قابلة للاشتعال تبقى محبوسة بالفواصل والمسام والصدأ",
        "الفتحات المفتوحة تسمح بتجمع ماء المطر ورفع اللحام السفلي ببطء",
        "الدهان القديم من الخارج يطلق أبخرة قابلة للاشتعال كلما حُرّك الفولاذ الدافئ"
      ],
```
Why: Same bilingual fix; answer stays index 1.

### S41: `metal-wps-qualification-roles.en.json`, text block 2
Problem: P14
Old text: `"third-party welder qualification (often called coded welding or WPQR testing)"`
New text: `"third-party welder qualification (often called coded welding or welder qualification testing to WQR/WPQ)"`
Why: WPQR is a Welding Procedure Qualification Record, not welder qualification; Wikipedia/WPS confirms WPS is supported by PQR while individual welders have a separate Welder Qualification Test Record (WQTR). Use WQR/WPQ (or WQTR) for welder tests.

### S42: `metal-wps-qualification-roles.ar.json`, text block 2
Problem: P14
Old text: `"(اللحام المكوّد أو اختبار WPQR)"`
New text: `"(اللحام المكوّد أو اختبار تأهيل اللحام WQR/WPQ)"`
Why: Same factual correction in Arabic; avoids confusing procedure qualification with welder qualification.

### S43: `metal-weld-porosity-slag-diagnosis.ar.json`, text block 3 first paragraph
Problem: P22
Old text: `" توفر القائمة المنظمة وقت التشخيص وتساعد على كشف عادات الموقع المتكررة."`
New text: `""` (delete this sentence; keep the surrounding spaces/next paragraph intact)
Why: This sentence is not in the English lesson; Arabic must not add content.

### S44: `metal-chemical-stripping-ventilation.ar.json`, warning block
Problem: P23
Old text: `"شعلات الإرشاد"`
New text: `"شعلات الإشعال"`
Why: "شعلات الإرشاد" means guidance flames; pilot flames are "شعلات الإشعال" (compare the lesson's "شعلة سخان").

### S45: `metal-fume-extraction-noise-control.en.json`, text block 1 final sentence (addition A1)
Problem: addition A1
Old text: `"Keep filters dry and replace them on the manufacturer schedule rather than waiting until breathing becomes hard."`
New text: `"Keep filters dry and replace them on the manufacturer schedule rather than waiting until breathing becomes hard. HSE also stresses that IARC classifies all welding fume as carcinogenic to humans, so even mild-steel fume needs source capture rather than a paper mask."`
Why: HSE's welding health page reports IARC's Group 1 classification of all welding fume as causing lung cancer (https://www.hse.gov.uk/welding/health-risks-welding.htm); this strengthens the lesson's source-capture message.

### S46: `metal-fume-extraction-noise-control.ar.json`, text block 1 final sentence (addition A1)
Problem: addition A1
Old text: `"وتجتاز فحص الملاءمة الرسمي مع تبديل المرشحات وفق جدول المصنّع لا عند ضيق التنفس."`
New text: `"وتجتاز فحص الملاءمة الرسمي مع تبديل المرشحات وفق جدول المصنّع لا عند ضيق التنفس. وتشدّد HSE أيضًا على أن الوكالة الدولية لبحوث السرطان تصنّف كل أبخرة اللحام مادة مسرطنة للإنسان، لذا تحتاج حتى أبخرة الفولاذ الطري إلى شفط موضعي لا كمامة ورقية."`
Why: Same addition in Arabic, matching the English and the HSE source above.
