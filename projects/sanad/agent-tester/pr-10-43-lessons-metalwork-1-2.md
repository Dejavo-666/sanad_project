# Lesson tester findings, 43-lessons-metalwork-1-2, agent pull request #10

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=10 task=43-lessons-metalwork-1-2 head=952129dd4022bd700c6a76de6caba02ccc9cdcfb model=deepseek/deepseek-flash started=2026-12-21T23:38Z finished=2026-12-21T23:47Z queued=2026-12-21T23:38:19Z job_started=2026-12-21T23:38:25Z job_finished=2026-12-21T23:47:30Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=49 input=368742 output=51356 reasoning=94086 cache_read=10796928 cache_write=0 total=11311112 cost_usd=0.1750

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-21-43-lessons-metalwork-1-2-1.md (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-abrasive-discs-selection.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-abrasive-discs-selection.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-arc-welding-components.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-arc-welding-components.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-bolts-rivets-anchors.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-bolts-rivets-anchors.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-clamping-workholding-safety.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-clamping-workholding-safety.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-common-metals-profiles.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-common-metals-profiles.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-corrosion-treatment-coatings.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-corrosion-treatment-coatings.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-cut-off-drill-press-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-cut-off-drill-press-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-drilling-bits-principles.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-drilling-bits-principles.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-filing-deburring-edges.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-filing-deburring-edges.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-gate-hinge-latch-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-gate-hinge-latch-care.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-grinder-risks-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-grinder-risks-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-hacksaw-shears-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-hacksaw-shears-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-joint-prep-fitup.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-joint-prep-fitup.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-manual-rust-cleaning.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-manual-rust-cleaning.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-measuring-marking-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-measuring-marking-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-mig-wire-gas-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-mig-wire-gas-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-primer-paint-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-primer-paint-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-railing-shelf-inspection.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-railing-shelf-inspection.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-reading-basic-welds.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-reading-basic-welds.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-squaring-diagonals-frames.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-squaring-diagonals-frames.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-stick-vs-mig-overview.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-stick-vs-mig-overview.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-tapping-threading-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-tapping-threading-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-weld-distortion-heat-control.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-weld-distortion-heat-control.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-welding-hazards-boundary.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-welding-hazards-boundary.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-why-metal-rusts.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-why-metal-rusts.en.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-workshop-hazards-ppe.ar.json (added)
- projects/sanad/product/content/academy/lessons/metalwork/metal-workshop-hazards-ppe.en.json (added)
- projects/sanad/product/content/academy/practicals.json (changed)
- projects/sanad/product/content/academy/syllabus/metalwork.json (added)

## Findings

# Lesson tester findings, sanad/43-lessons-metalwork-1-2, round 1

## Summary
The 26 lessons are well structured, accurate on the whole, carefully scoped for dangerous work (observation/paper exercises for welding, grinding, power saws, drill presses and abrasive discs), free of actionable numeric values, and the Arabic tracks the English closely and naturally. The drafting is let down by a systemic failure of the owner's 20 December quiz rule: almost every quiz question (nearly all 130) can be answered from its options alone because the wrong options are jokes, impossible effects or unrelated parts; drafts with realistic wrong options for every affected question are in `SUGGESTED-CHANGES.md`. There are also a few medium Arabic meaning changes, one practical marking criterion not asked for in its instructions, and several low wording/picture-brief/Arabic inconsistencies. Verdict FAIL.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| P1 | medium | all 26 `metal-*.en.json` and `.ar.json` files | quiz q1–q5 in every lesson | Systemic breach of the owner's 20 Dec quiz rule: in nearly every question the three wrong options are jokes, impossible effects, unrelated objects or absurd reversals (e.g. Lesson 1 q1 "Wearing both prevents loud metallic ringing noise in the ear canal"; Lesson 4 q1 "One clamp concentrates heat near the hole and softens mild steel fast"; Lesson 13 q3 "Brushing dry paint voids warranties on brand-new plastic drop sheets"). Almost every question can therefore be answered from the options alone. The few questions whose options are mostly plausible are noted in "Quiz answered blind". | Rewrite wrong options as mistakes/beliefs a real beginner could hold about the same part or step, in English and Arabic, same order and answer position. Drafts for every affected question are given lesson by lesson in `SUGGESTED-CHANGES.md`. |
| P2 | medium | `metal-workshop-hazards-ppe.ar.json` | quiz q1 options | Arabic options do not say the same as the English: option 0 adds "يمنع الغبار الجانبي كليًا" (not in English), option 2 adds "الواقي يصد الرذاذ الأمامي" (English correct option only says glasses guard eyes from chips bouncing up beneath the shield), and the question stem adds "الكامل ... السلكية ... المولد للشرر" detail absent from the English stem. | Align the four Arabic options (and stem) with the English meaning; the replacement is in the P2 draft entry. |
| P3 | medium | `metal-welding-hazards-boundary.ar.json` | quiz q1 option 1 | English option 1: "Intense ultraviolet arc rays burning the clear front surface of both eyes". Arabic adds "فورًا" (immediately), contradicting the question's "بعد ساعات" and the explanation that pain peaks hours later. | Remove "فورًا" so the correct option matches the English and the delayed arc-flash symptom. |
| P4 | low | `metal-hacksaw-shears-basics.en.json` / `.ar.json` | exercise step 4 | Says "List three checks" then names four: clamping, blade direction, tension, and protective gear (Arabic also says ثلاثة ثم يسرد أربعة). | Say "four checks" / "أربعة فحوص" or remove one item. |
| P5 | low | `metal-hacksaw-shears-basics.en.json` | order block heading | Heading says "Observing a safe hand hacksaw cut" but the four items are instructions to perform a cut. | Rename to "Safe hand hacksaw cut sequence" (the Arabic heading already says "مراجعة خطوات القص..."). |
| P6 | low | `metal-welding-hazards-boundary.ar.json` | exercise step 2 | English puts each hazard on the left and its control on the right; Arabic puts the hazard on the right and control on the left ("الخطر على اليمين ... على اليسار"). | Make the column order match the English instruction. |
| P7 | low | `metal-gate-hinge-latch-care.ar.json` | quiz q3 option 0 | English lists "Missing end-stops, rocking sideways, or rollers climbing off the track"; Arabic says only "غياب مصدات النهاية أو خروج البكرات عن المجرى السفلي", losing "rocking sideways" and "climbing". | Restore the full meaning (also covered by the P1 quiz rewrite). |
| P8 | low | `metal-railing-shelf-inspection.ar.json` | compare block bad item 2 | English "Filling gaps beside pulled-out wall anchors with decorative silicone sealant or filler"; Arabic says "بمعجون سيليكون أو دهان" (paint), not filler. | Use "حشو" for filler. |
| P9 | low | `metal-primer-paint-basics.en.json` | order step 1 picture brief | "open unbranded tin lid closed nearby" is self-contradictory for the illustrator (Arabic says "علبة معدنية مغلقة بجانبها"). | Say "a closed unbranded tin standing nearby". |
| P10 | low | `metal-abrasive-discs-selection.en.json` / `.ar.json` | image heading 2 brief | "two separate closed plastic bins containing plain dry abrasive discs" cannot show the discs if the bins are closed. | Say "two separate clear lidded bins" or "open bins", same in both languages. |
| P11 | low | `practicals.json` entry `metal-l2-gates-railing-coating-log` | instructions vs markingList item 3 | Marking point 3 requires a "coating plan matches product role correctly (cap, converter, zinc primer, or topcoat)", but neither the English nor Arabic instructions ask the learner to propose a coating product/plan. | Add one instruction sentence asking for a matching coating or cap choice for each photographed defect (English and Arabic drafts supplied). |
| P12 | low | `practicals.json` entry `metal-l2-setup-mig-cylinder-card` | instructions step 1 (Arabic) | Arabic says "بكرات الدفع" while the lesson (`metal-mig-wire-gas-concepts.ar.json`) and its terms use "بكرات السحب" for drive rollers. | Unify to "بكرات السحب". |
| P13 | low | `metal-weld-distortion-heat-control.ar.json` | terms item 4 | "التقسية بالماء (الغمر)" translates "Water quenching"; التقسية means hardening/tempering, which can confuse the term. | Use "التبريد السريع بالماء (الإخماد)" or "الغمر بالماء". |
| P14 | low | `metal-filing-deburring-edges.ar.json` | exercise step 2 | English asks to inspect for "rough edges or chipped sharp paint"; Arabic mentions only "أي خشونة". | Add "أو طلاء متشقق حاد". |
| P15 | low | `metal-bolts-rivets-anchors.ar.json` | exercise step 1 | English "a metal shelf bracket, a window frame seam, and a lightweight gate latch"; Arabic omits "metal" on the window frame and "seam". | Render as "حامل رف معدني ووصلة إطار نافذة معدني ومزلاج بوابة خفيف". |

## Quiz answered blind
All 130 questions were answered from the lesson text before the key was checked: **130/130 matched the key**; no question had two defensible right answers, and every keyed answer was taught in its lesson. The option-only check (reading question + options with no lesson) failed as follows (P1); "pass" means the options are plausible competitor answers rather than jokes:

| Lesson | Blind answer vs key | Option-only guessable questions and reason |
|---|---|---|
| metal-workshop-hazards-ppe | 5/5 | q1–q5 all fail (absurd/impossible distractors; q2–q5 only one sensible/safe option). |
| metal-common-metals-profiles | 5/5 | q2 (absurd effects), q4 (absurd effects), q5 (correct option's "right angle" repeats "L-shaped"); q1, q3 pass. |
| metal-measuring-marking-basics | 5/5 | q1–q5 all fail (absurd/impossible effects, only sensible option). |
| metal-clamping-workholding-safety | 5/5 | q1–q5 all fail (absurd effects, unrelated options, only safe option). |
| metal-hacksaw-shears-basics | 5/5 | q1–q5 all fail (impossible options, only one bad habit/safe action, silly effects). |
| metal-filing-deburring-edges | 5/5 | q1–q5 all fail (absurd effects, joke options, wordplay, only sensible option). |
| metal-drilling-bits-principles | 5/5 | q1–q5 all fail (absurd effects, only one warning/safe rule). |
| metal-grinder-risks-boundaries | 5/5 | q1–q5 all fail (absurd effects, only hazard/safe option). |
| metal-welding-hazards-boundary | 5/5 | q1–q5 all fail (absurd effects, jokes, only professional answer). |
| metal-stick-vs-mig-overview | 5/5 | q1–q5 all fail (absurd effects/jokes; q2 mixes one joke oxy-heating tip). |
| metal-reading-basic-welds | 5/5 | q1–q5 all fail (absurd effects, only defect/positive/safe option). |
| metal-why-metal-rusts | 5/5 | q2, q3, q4, q5 fail (absurd effects/unrelated cobwebs); q1 passes (all plausible conditions). |
| metal-manual-rust-cleaning | 5/5 | q1–q5 all fail (absurd/joke effects, only sensible/safe option). |
| metal-primer-paint-basics | 5/5 | q1–q5 all fail (absurd effects/jokes, only sensible/safe option). |
| metal-tapping-threading-basics | 5/5 | q1–q5 all fail (absurd/impossible effects, jokes, only safe choice). |
| metal-bolts-rivets-anchors | 5/5 | q1–q5 all fail (absurd effects, unrelated parts/effects). |
| metal-squaring-diagonals-frames | 5/5 | q1–q5 all fail (absurd effects, unrelated options, only sensible action). |
| metal-abrasive-discs-selection | 5/5 | q1–q5 all fail (absurd effects, joke file option, only sensible action). |
| metal-joint-prep-fitup | 5/5 | q1–q5 all fail (only matching joint name, absurd effects, only safe/negative clue). |
| metal-cut-off-drill-press-checks | 5/5 | q1–q5 all fail (absurd effects, only safe/sensible choice). |
| metal-arc-welding-components | 5/5 | q1–q5 all fail (absurd effects, joke settings sources, only sensible answer). |
| metal-mig-wire-gas-concepts | 5/5 | q1–q5 all fail (unrelated parts/absurd effects, only safe choice). |
| metal-weld-distortion-heat-control | 5/5 | q1–q5 all fail (absurd effects, only causal explanation/safe choice). |
| metal-gate-hinge-latch-care | 5/5 | q1–q5 all fail (jokes/absurd effects, only serious defect/safe/professional choice). |
| metal-railing-shelf-inspection | 5/5 | q2–q5 fail (absurd effects/jokes, only safe/professional choice); q1 passes (all plausible cosmetic vs structural clues). |
| metal-corrosion-treatment-coatings | 5/5 | q1–q3, q5 fail (absurd/unrelated effects, only sensible choice); q4 borderline (only rust-prone option). |

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result | Source (address) and what it says |
|---|---|---|---|---|
| 1 | metal-welding-hazards-boundary, text 1 / quiz q1 | Arc flash is a painful eye burn from UV, with delayed onset hours later | confirmed | https://en.wikipedia.org/wiki/Photokeratitis — photokeratitis is UV damage to the cornea (arc welding a common cause); onset typically 6 to 12 h after exposure. |
| 2 | metal-welding-hazards-boundary, text 2; metal-common-metals-profiles, text 1 | Heating/welding galvanised steel releases zinc oxide fume causing metal fume fever | confirmed | https://en.wikipedia.org/wiki/Metal_fume_fever — metal fume fever is caused primarily by inhalation of zinc oxide from welding galvanised steel; flu-like symptoms. |
| 3 | metal-stick-vs-mig-overview, text 1 | Shielding gas excludes air; flux-coated stick rods create their own shielding gas | confirmed | https://en.wikipedia.org/wiki/Shielding_gas — shielding gases protect the weld from oxygen and water vapour; SMAW flux produces shielding gas when consumed. |
| 4 | metal-stick-vs-mig-overview, text 1 | MIG feeds a consumable wire electrode with shielding gas | confirmed | https://en.wikipedia.org/wiki/Gas_metal_arc_welding — GMAW uses a consumable wire electrode and a shielding gas through the gun. |
| 5 | metal-mig-wire-gas-concepts, text 2 | Self-shielded flux-cored wire contains flux that generates gas and slag without a separate bottle | confirmed | https://en.wikipedia.org/wiki/Flux-cored_arc_welding — tubular flux-cored electrode; flux often relied on to produce gaseous protection and liquid slag. |
| 6 | metal-hacksaw-shears-basics, text 2 | Hacksaw teeth normally face forward away from the handle; blade choice needs several teeth in the material | confirmed | https://en.wikipedia.org/wiki/Hacksaw — blades are normally fitted teeth forward; blade choice requires a minimum of three teeth in the material. |
| 7 | metal-filing-deburring-edges, text 2–3 | File teeth cut on the push stroke; tang takes a handle; pinning is clogging; file card cleans teeth | confirmed | https://en.wikipedia.org/wiki/File_(tool) — files have forward-facing teeth and cut when pushed; tang fits a handle; pinning is clogging by shavings; file card is a metal-bristle brush. |
| 8 | metal-tapping-threading-basics, text 1–2 | Tap cuts internal thread, die cuts external; reverse tap periodically to break chips; cutting oil and tap-drill chart used | confirmed | https://en.wikipedia.org/wiki/Tap_and_die — tap cuts female threads, die cuts male threads; hand taps must be reversed periodically to break chips; suitable lubricant essential; tap-drill size on charts; misalignment breaks taps. |
| 9 | metal-why-metal-rusts, text 1 | Rust is iron oxide formed with water/moisture and oxygen | confirmed | https://en.wikipedia.org/wiki/Rust — rust is a mixture of iron oxides formed by reaction of iron and oxygen in the presence of water or air moisture. |
| 10 | metal-bolts-rivets-anchors, text 2 | Steel fasteners in aluminium outdoors cause galvanic corrosion of aluminium | confirmed | https://en.wikipedia.org/wiki/Galvanic_corrosion — one metal corrodes when in electrical contact with a different metal and an electrolyte is present. |
| 11 | metal-bolts-rivets-anchors, text 2 | Nylon-insert lock nut resists loosening by vibration | confirmed | https://en.wikipedia.org/wiki/Locknut — a locknut resists loosening under vibrations and torque; prevailing-torque nuts deform elastically to lock. |
| 12 | metal-primer-paint-basics, text 1–2 | Primer bonds to the surface; primers/undercoats are preparatory coatings | confirmed | https://en.wikipedia.org/wiki/Primer_(paint) — primer is a preparatory coating ensuring better adhesion and durability. |
| 13 | metal-primer-paint-basics, text 3 | Oily/solvent-soaked rags bunched in bins can self-heat and ignite | confirmed | https://en.wikipedia.org/wiki/Spontaneous_combustion — spontaneous ignition comes from self-heating and thermal runaway; materials such as oils and cotton need proper storage to prevent it. |
| 14 | metal-corrosion-treatment-coatings, text 1 | Rust converter turns light rust into a dark stable paintable layer | confirmed | https://en.wikipedia.org/wiki/Rust_converter — converts iron oxides into an adherent black layer more resistant to moisture. |
| 15 | metal-grinder-risks-boundaries, text 1–2; metal-abrasive-discs-selection, text 2 | Wheel guards required; wheel maximum operating speed must be checked against spindle speed; ring test used | confirmed | https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.215 — 1910.215(a)(1) requires safety guards; (d)(1) requires spindle speed not to exceed the wheel's marked max operating speed and ring test before mounting. |
| 16 | metal-mig-wire-gas-concepts, text 3 | Compressed gas cylinder handling and storage follow compressed-gas safety rules | confirmed (general) | https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.101 — 1910.101(b) requires in-plant handling, storage and use of compressed gases to follow CGA Pamphlet P-1. |
| 17 | metal-welding-hazards-boundary, text 1–3 | Welding hazards include metal fumes, UV radiation, burns, shock and eye damage | confirmed | https://www.osha.gov/welding-cutting-brazing/hazards-solutions — health hazards include metal fumes and UV radiation; safety hazards include burns, eye damage, electrical shock and cuts. |
| 18 | metal-mig-wire-gas-concepts, warning/text 3 | Inert shielding gas can asphyxiate in enclosed spaces | confirmed | https://www.hse.gov.uk/welding/ — HSE welding topic includes "Asphyxiation hazards in welding and allied processes". |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | metal-filing-deburring-edges, warning block | State explicitly to wear safety glasses when filing, because fine chips and snapped pins can fly (the pictures already show glasses, but the text does not). | Missing PPE reminder in the lesson body for an operation that throws fine metal chips; consistent with HSE/OSHA eye-protection guidance (https://www.osha.gov/welding-cutting-brazing/hazards-solutions). Draft in SUGGESTED-CHANGES. |
| A2 | metal-bolts-rivets-anchors, text 3 after chemical resin studs | Add one sentence that chemical resin anchors need manufacturer SDS/PPE, clean holes and are not a DIY fix for overhead/life-safety loads. | Resin anchors involve chemical hardeners not mentioned here; matches the warning's professional boundary and lesson 26's SDS rule. Draft in SUGGESTED-CHANGES. |
| A3 | metal-tapping-threading-basics, warning block | Add that a broken hardened tap should not be drilled or picked out by a beginner; hand it to a machinist/workshop. | Tap breakage is explicitly called a stubborn headache and brittle shards are a hazard; a clear stop boundary is useful. Draft in SUGGESTED-CHANGES. |

## Questions for the supervisor
- Lesson 18 says "Every bonded wheel carries ... an expiry date code" and Lesson 8 calls disc expiry "the shelf-life limit printed on a bonded abrasive wheel ring". OSHA 1910.215 requires the speed marking and ring test but does not require an expiry date; resin-bonded wheels commonly carry a shelf-life date while vitrified wheels generally do not. Is "every bonded wheel" meant, or should it say "many resin-bonded wheels"? (Not raised as a problem because I could not open a manufacturer sheet to confirm the universal wording.)
- Lesson 5 says hacksaw teeth "must always point away from the handle". Wikipedia notes blades can be mounted either way and forward is normal use. The safety advice is standard practice; is the absolute "must always" intended?
- Lesson 19 uses "وصلة التناكب" for butt joint and "وصلة التراكب" for lap joint; in some Arabic workshops "تناكب" is used for overlap. Please confirm the intended standard Arabic terms.
- The owner's brief says dangerous lessons ("welding and cutting") exercises are watching or explaining only. The hand-hacksaw lesson's exercise is paper-only, but its `order` block gives hands-on cutting instructions; I treated that as normal teaching content, not an exercise. Confirm this reading.
- Checks not run: I ran no project checks (per run rules). The writer's reported unit-test timeouts and the full `check.ts`/Content checks still need to be run by the supervisor.

## Lessons read
All 26 English and 26 Arabic changed lesson files, the syllabus, the metalwork block of `practicals.json`, and the run log were read in full:
- metal-abrasive-discs-selection.en.json / .ar.json: read in full
- metal-arc-welding-components.en.json / .ar.json: read in full
- metal-bolts-rivets-anchors.en.json / .ar.json: read in full
- metal-clamping-workholding-safety.en.json / .ar.json: read in full
- metal-common-metals-profiles.en.json / .ar.json: read in full
- metal-corrosion-treatment-coatings.en.json / .ar.json: read in full
- metal-cut-off-drill-press-checks.en.json / .ar.json: read in full
- metal-drilling-bits-principles.en.json / .ar.json: read in full
- metal-filing-deburring-edges.en.json / .ar.json: read in full
- metal-gate-hinge-latch-care.en.json / .ar.json: read in full
- metal-grinder-risks-boundaries.en.json / .ar.json: read in full
- metal-hacksaw-shears-basics.en.json / .ar.json: read in full
- metal-joint-prep-fitup.en.json / .ar.json: read in full
- metal-manual-rust-cleaning.en.json / .ar.json: read in full
- metal-measuring-marking-basics.en.json / .ar.json: read in full
- metal-mig-wire-gas-concepts.en.json / .ar.json: read in full
- metal-primer-paint-basics.en.json / .ar.json: read in full
- metal-railing-shelf-inspection.en.json / .ar.json: read in full
- metal-reading-basic-welds.en.json / .ar.json: read in full
- metal-squaring-diagonals-frames.en.json / .ar.json: read in full
- metal-stick-vs-mig-overview.en.json / .ar.json: read in full
- metal-tapping-threading-basics.en.json / .ar.json: read in full
- metal-weld-distortion-heat-control.en.json / .ar.json: read in full
- metal-welding-hazards-boundary.en.json / .ar.json: read in full
- metal-why-metal-rusts.en.json / .ar.json: read in full
- metal-workshop-hazards-ppe.en.json / .ar.json: read in full
- syllabus/metalwork.json: read in full (levels 1–4 structure, module order/requires checked)
- practicals.json metalwork entries (lines 4204–5003): read in full
- agent-runs/2026-12-21-43-lessons-metalwork-1-2-1.md: read in full

## Lessons not read
- none

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes — sanad/43-lessons-metalwork-1-2, PR #10

Each quiz-draft entry below covers the **wrong options only**; the keyed correct option and its position stay unchanged (the correct options are already taught in the lesson). The draft replacements are designed to be realistic beginner mistakes/beliefs about the same part or step, written at about the same length and style as the correct option. Where the Arabic also needs its stem or correct option aligned, that is stated in the entry.

## Non-quiz edits

### S1: metal-workshop-hazards-ppe.ar.json, quiz q1 (stem and all four options)
Problem: P2
Old text: "لماذا يجب ارتداء نظارات السلامة تحت واقي الوجه الكامل أثناء تنظيف المعادن بالفرشاة السلكية أو العمل المولّد للشرر؟" / "لأن الواقي يمنع الغبار الجانبي كليًا لكنه يضبب بسرعة دون عدسات مظللة تحته" / "لأن النظارات تمنع الشرر المتطاير من إذابة الحافة السفلية للواقي البلاستيكي الشفاف" / "لأن الواقي يصد الرذاذ الأمامي والنظارات المحكمة تمنع الشظايا المرتدة من الأسفل" / "لأن ارتداءهما معًا يمنع وصول الضجيج الحاد إلى قناة الأذن الداخلية أثناء العمل"
New text: "لماذا يجب ارتداء نظارات السلامة تحت واقي الوجه أثناء الفرشاة السلكية أو العمل الذي يطيّر الشرر؟" / "لأن واقي الوجه يترك العينين مكشوفتين لغبار الجزيئات الدقيقة فقط" / "لأن نظارات السلامة تحت الواقي تمنع الواقي من الضباب أثناء العمل" / "لأن نظارات السلامة تحمي العينين من الشظايا التي ترتد للأعلى تحت الواقي" / "لأن ارتداء الاثنين معًا يمنع انعكاس الشرر عن السطح الداخلي للواقي"
Why: P2 plus P1; aligns the Arabic stem and options with the corrected English q1 while keeping answer position 2.

### S2: metal-welding-hazards-boundary.ar.json, quiz q1 option 1
Problem: P3
Old text: "أشعة فوق بنفسجية شديدة تحرق الطبقة الأمامية الشفافة للعين فورًا"
New text: "أشعة فوق بنفسجية شديدة تحرق الطبقة الأمامية الشفافة للعينين"
Why: P3; matches the English option and the delayed onset stated in the question and explanation (arc-flash photokeratitis, onset 6–12 h, https://en.wikipedia.org/wiki/Photokeratitis).

### S3: metal-hacksaw-shears-basics.en.json, exercise step 4
Problem: P4
Old text: "List three checks you would perform before beginning any future hand cut—clamping, blade direction, tension, and protective gear."
New text: "List four checks you would perform before beginning any future hand cut—clamping, blade direction, tension, and protective gear."
Why: P4; the list contains four items.

### S4: metal-hacksaw-shears-basics.ar.json, exercise step 4
Problem: P4
Old text: "دوّن ثلاثة فحوص ستطبقها قبل أي قص يدوي مستقبلي: التثبيت واتجاه الشفرة والتوتر ومعدات الوقاية."
New text: "دوّن أربعة فحوص ستطبقها قبل أي قص يدوي مستقبلي: التثبيت واتجاه الشفرة والتوتر ومعدات الوقاية."
Why: P4; the list contains four items.

### S5: metal-hacksaw-shears-basics.en.json, order block heading
Problem: P5
Old text: "Observing a safe hand hacksaw cut"
New text: "Safe sequence for a hand hacksaw cut"
Why: P5; the items instruct how to perform the cut, not how to observe one.

### S6: metal-welding-hazards-boundary.ar.json, exercise step 2
Problem: P6
Old text: "أعدّ ورقة من عمودين: الخطر على اليمين والوسيلة الوقائية أو قاعدة المسافة الآمنة للمارة على اليسار."
New text: "أعدّ ورقة من عمودين: الخطر على اليسار والوسيلة الوقائية أو قاعدة المسافة الآمنة للمارة على اليمين."
Why: P6; restores the left/right order of the English instruction.

### S7: metal-gate-hinge-latch-care.ar.json, quiz q3 option 0
Problem: P7
Old text: "غياب مصدات النهاية أو خروج البكرات عن المجرى السفلي"
New text: "غياب مصدات النهاية أو التمايل الجانبي أو صعود البكرات عن المجرى"
Why: P7; matches the full English option "Missing end-stops, rocking sideways, or rollers climbing off the track".

### S8: metal-railing-shelf-inspection.ar.json, compare block bad item 3
Problem: P8
Old text: "ردم فجوات المثبتات المنزوعة من الجدار بمعجون سيليكون أو دهان."
New text: "ردم فجوات المثبتات المنزوعة من الجدار بمعجون سيليكون أو حشو."
Why: P8; English says "silicone sealant or filler", not paint.

### S9: metal-primer-paint-basics.en.json, order step 1 picture brief
Problem: P9
Old text: "Close view of a gloved hand wiping a clean dry bare steel flat bar with a folded white lint-free cotton cloth outdoors on a dry wooden trestle, open unbranded tin lid closed nearby, daylight."
New text: "Close view of a gloved hand wiping a clean dry bare steel flat bar with a folded white lint-free cotton cloth outdoors on a dry wooden trestle, closed unbranded tin standing nearby, daylight."
Why: P9; removes the "open ... lid closed" contradiction for the illustrator.

### S10: metal-abrasive-discs-selection.en.json, image heading 2 picture brief
Problem: P10
Old text: "Medium view of a tidy dry wall pegboard rack in a sunlit workshop holding two separate closed plastic bins containing plain dry abrasive discs kept upright away from puddles and tools, calm atmosphere."
New text: "Medium view of a tidy dry wall pegboard rack in a sunlit workshop holding two separate clear lidded plastic bins with plain dry abrasive discs visible inside, kept upright away from puddles and tools, calm atmosphere."
Why: P10; a closed opaque bin cannot show the discs.

### S11: metal-abrasive-discs-selection.ar.json, image heading 2 picture brief
Problem: P10
Old text: "منظر متوسط للوحة تعليق جافة داخل ورشة مشمسة تضم علبتين بلاستيكيتين مغلقتين منفصلتين تحفظان أقراصًا كاشطة جافة ومستوية بعيدًا عن الرطوبة والأدوات الثقيلة."
New text: "منظر متوسط للوحة تعليق جافة داخل ورشة مشمسة تضم علبتين بلاستيكيتين شفافتين بغطاءين منفصلين تظهر فيهما أقراص كاشطة جافة ومستوية بعيدًا عن الرطوبة والأدوات الثقيلة."
Why: P10; same clarification in Arabic.

### S12: practicals.json, `metal-l2-gates-railing-coating-log` instructions (en)
Problem: P11
Old text: "Write a short audit dividing cosmetic paint wear from structural red flags, noting end caps, shaded undersides, and when to call a licensed contractor."
New text: "Write a short audit dividing cosmetic paint wear from structural red flags, noting end caps, shaded undersides, and when to call a licensed contractor.\nFor each visible defect, propose one suitable maintenance measure: an end cap, rust converter, zinc-rich touch-up, or weather-resistant topcoat."
Why: P11; gives the learner the coating-plan task required by markingList item 3.

### S13: practicals.json, `metal-l2-gates-railing-coating-log` instructions (ar)
Problem: P11
Old text: "اكتب تقييمًا قصيرًا يفصل التآكل التجميلي عن التحذيرات الإنشائية مع ذكر الأغطية والأسطح السفلية ومتى يُستدعى مقاول مرخّص."
New text: "اكتب تقييمًا قصيرًا يفصل التآكل التجميلي عن التحذيرات الإنشائية مع ذكر الأغطية والأسطح السفلية ومتى يُستدعى مقاول مرخّص.\nاقترح لكل عيب ظاهر إجراء صيانة مناسبًا واحدًا: غطاء طرف أو محوّل صدأ أو لمسة زنك أو طلاء نهائي مقاوم للطقس."
Why: P11; Arabic counterpart of S12.

### S14: practicals.json, `metal-l2-setup-mig-cylinder-card` instructions step 1 (ar)
Problem: P12
Old text: "ارسم المراحل الخمس على خط أفقي واحد: محور البكرة وبكرات الدفع وبطانة الخرطوم والطرف النحاسي وفوهة الغاز الخارجية."
New text: "ارسم المراحل الخمس على خط أفقي واحد: محور البكرة وبكرات السحب وبطانة الخرطوم والطرف النحاسي وفوهة الغاز الخارجية."
Why: P12; matches lesson 22 terminology "بكرات السحب".

### S15: metal-weld-distortion-heat-control.ar.json, terms item 4
Problem: P13
Old text: "التقسية بالماء (الغمر)"
New text: "التبريد السريع بالماء (الإخماد)"
Why: P13; quenching is rapid cooling, whereas "التقسية" is hardening/tempering and misleads the learner.

### S16: metal-filing-deburring-edges.ar.json, exercise step 2
Problem: P14
Old text: "دون لمس المواضع الحادة، افحص قطعتين منزليتين آمنتين مثل حافة رف معدني أو مزلاج بوابة تحت إضاءة جانبية لاكتشاف أي خشونة."
New text: "دون لمس المواضع الحادة، افحص قطعتين منزليتين آمنتين مثل حافة رف معدني أو مزلاج بوابة تحت إضاءة جانبية لاكتشاف أي خشونة أو طلاء متشقق حاد."
Why: P14; restores "or chipped sharp paint" from the English step.

### S17: metal-bolts-rivets-anchors.ar.json, exercise step 1
Problem: P15
Old text: "انظر إلى ثلاث قطع مثبتة غير حرجة حول المنزل مثل حامل رف معدني وإطار نافذة ومزلاج بوابة خفيف دون فك أي قطعة."
New text: "انظر إلى ثلاث قطع مثبتة غير حرجة حول المنزل مثل حامل رف معدني ووصلة إطار نافذة معدني ومزلاج بوابة خفيف دون فك أي قطعة."
Why: P15; restores "metal" and "seam" from the English.

### S18: metal-filing-deburring-edges.en.json, warning block (addition A1)
Problem: addition
Old text: "Never use a file with a missing or split wooden handle, and never strike a hardened file like a pry bar or hammer—files are extremely brittle and shatter into dangerous flying shards. Clear filings with a hand brush rather than blowing them with your mouth or bare hand."
New text: "Never use a file with a missing or split wooden handle, and never strike a hardened file like a pry bar or hammer—files are extremely brittle and shatter into dangerous flying shards. Wear safety glasses when filing, because fine chips and snapped pins can fly. Clear filings with a hand brush rather than blowing them with your mouth or bare hand."
Why: A1; explicit PPE reminder for flying metal chips (consistent with OSHA eye-protection guidance, https://www.osha.gov/welding-cutting-brazing/hazards-solutions).

### S19: metal-filing-deburring-edges.ar.json, warning block (addition A1)
Problem: addition
Old text: "لا تستخدم أبدًا مبردًا دون مقبض أو بمقبض متشقق، ولا تطرق المبرد الصلب أو تستخدمه كعتلة للرفع لأن فولاذه شديد الهشاشة وقد يتشظى نحو الوجه. أزل البرادة بفرشاة يدوية ولا تنفخها بفمك أو تمسحها بيدك العارية."
New text: "لا تستخدم أبدًا مبردًا دون مقبض أو بمقبض متشقق، ولا تطرق المبرد الصلب أو تستخدمه كعتلة للرفع لأن فولاذه شديد الهشاشة وقد يتشظى نحو الوجه. وارتدِ نظارات السلامة أثناء البرد لأن الرقائق الدقيقة والدبابيس المكسورة قد تتطاير. أزل البرادة بفرشاة يدوية ولا تنفخها بفمك أو تمسحها بيدك العارية."
Why: A1; Arabic counterpart of S18.

### S20: metal-bolts-rivets-anchors.en.json, text block 3 (addition A2)
Problem: addition
Old text: "Wall failures almost never happen inside the metal bracket—they happen inside weak mortar, hollow block cavities, or crumbling plaster. Always identify the wall material first (solid concrete, hollow block, fired brick, or thin board), check for hidden electrical conduits and water pipes using proper detectors and building plans, and read the anchor manufacturer's sheet for edge distance and load rating before fixing anything overhead or load-bearing."
New text: "Wall failures almost never happen inside the metal bracket—they happen inside weak mortar, hollow block cavities, or crumbling plaster. Always identify the wall material first (solid concrete, hollow block, fired brick, or thin board), check for hidden electrical conduits and water pipes using proper detectors and building plans, and read the anchor manufacturer's sheet for edge distance and load rating before fixing anything overhead or load-bearing. Chemical resin anchors also need the manufacturer's safety-data-sheet precautions (skin and eye protection, clean dust-free holes) and are not a do-it-yourself substitute for engineered overhead fixing."
Why: A2; chemical resin anchors introduce hardener/chemical hazards and need the same SDS/professional boundary taught in lesson 26.

### S21: metal-bolts-rivets-anchors.ar.json, text block 3 (addition A2)
Problem: addition
Old text: "نادرًا ما يفشل الحامل المعدني نفسه؛ الفشل يقع داخل المونة الضعيفة أو الطوب المفرغ أو القصارة الهشة. حدّد دائمًا مادة الجدار الفعلية أولًا (خرسانة مصمتة أم طوب مفرغ أم حجر)، وتحقق من عدم وجود تمديدات كهربائية أو مواسير مخفية بأجهزة الكشف والمخططات، واقرأ نشرة مصنّع المثبت بشأن المسافة عن الحافة والحمل الأقصى قبل أي تثبيت مرتفع أو حامل."
New text: "نادرًا ما يفشل الحامل المعدني نفسه؛ الفشل يقع داخل المونة الضعيفة أو الطوب المفرغ أو القصارة الهشة. حدّد دائمًا مادة الجدار الفعلية أولًا (خرسانة مصمتة أم طوب مفرغ أم حجر)، وتحقق من عدم وجود تمديدات كهربائية أو مواسير مخفية بأجهزة الكشف والمخططات، واقرأ نشرة مصنّع المثبت بشأن المسافة عن الحافة والحمل الأقصى قبل أي تثبيت مرتفع أو حامل. كما تتطلب مثبتات الراتنج الكيميائي احتياطات نشرة السلامة (حماية الجلد والعينين وثقوبًا نظيفة خالية من الغبار) ولا تصلح بديلًا منزليًا للتثبيتات الهندسية المرتفعة."
Why: A2; Arabic counterpart of S20.

### S22: metal-tapping-threading-basics.en.json, warning block (addition A3)
Problem: addition
Old text: "Never hammer or pry on a jammed tap, and wear safety glasses when cutting or reversing threads—broken hardened tap flutes shatter into sharp flying chips. Do not alter threads on load-bearing suspension, steering, brake, or structural bolts; those require certified OEM hardware and inspection."
New text: "Never hammer or pry on a jammed tap, and wear safety glasses when cutting or reversing threads—broken hardened tap flutes shatter into sharp flying chips. If a hardened tap breaks in a hole, do not try to drill or pick it out yourself; take the part to a machinist or workshop. Do not alter threads on load-bearing suspension, steering, brake, or structural bolts; those require certified OEM hardware and inspection."
Why: A3; gives a clear stop boundary for the difficult, hazardous broken-tap case the lesson already mentions.

### S23: metal-tapping-threading-basics.ar.json, warning block (addition A3)
Problem: addition
Old text: "لا تطرق أبدًا على ذكر تسنين محشور ولا تستخدمه كعتلة، وارتدِ نظارات السلامة عند التسنين أو العكس لأن شظايا الذكر المكسور تتطاير بحدة. لا تعدّل أسنان براغي أنظمة التعليق أو المكابح أو التوجيه أو الوصلات الإنشائية؛ فتلك تتطلب قطعًا أصلية وفحصًا معتمدًا."
New text: "لا تطرق أبدًا على ذكر تسنين محشور ولا تستخدمه كعتلة، وارتدِ نظارات السلامة عند التسنين أو العكس لأن شظايا الذكر المكسور تتطاير بحدة. وإذا انكسر ذكر مقسّى داخل ثقب فلا تحاول ثقبه أو انتزاعه بنفسك، بل سلّم القطعة إلى ورشة تصنيع. لا تعدّل أسنان براغي أنظمة التعليق أو المكابح أو التوجيه أو الوصلات الإنشائية؛ فتلك تتطلب قطعًا أصلية وفحصًا معتمدًا."
Why: A3; Arabic counterpart of S22.

## Quiz option drafts (P1) — lessons 1–5

### S24: metal-workshop-hazards-ppe.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 2; wrong 0,1,3): "Face shields cloud up too quickly without tinted lenses underneath" | "Safety glasses stop stray sparks melting the plastic shield edge" | "Wearing both prevents loud metallic ringing noise in the ear canal"
q2 (ans 0; wrong 1,2,3): "When sweeping sharp metal chips off a bench with your palm" | "When carrying freshly sheared steel angle across a courtyard" | "When loosening rusted bolts on an outdoor gate with a spanner"
q3 (ans 3; wrong 0,1,2): "Cotton blocks ultraviolet arc rays without leather jackets" | "Polyester absorbs dust and carries shock through seams" | "Loose sleeves improve airflow while filing"
q4 (ans 1; wrong 0,2,3): "It is safe to hold once metallic ringing stops" | "Only painted corners stay warm while bare steel cools" | "Spraying cold water once cools the entire steel bar"
q5 (ans 2; wrong 0,1,3): "A flat file leaves fine shiny dust inside its grooves" | "A steel gate post shows dry orange dust after rain" | "A new tape measure hook shifts slightly on its rivets"
New text:
q1: "A face shield leaves the eyes exposed mainly to fine dust" | "Safety glasses are fitted under a shield mainly to stop it fogging up" | "Wearing both stops sparks reflecting off the shield's inner surface"
q2: "When steadying a small bracket by hand beside a drill turning slowly" | "When guiding a drill bit into a hole in smooth burr-free metal" | "When clearing chips from a chuck that is still coasting to a stop"
q3: "Cotton is cheaper to wash after oily work" | "Cotton stays cooler than polyester in hot sunlight" | "Polyester cannot catch fire because it is synthetic"
q4: "It is cold once the red glow disappears" | "Only thick sections stay hot while thin edges cool right away" | "It is safe to touch once the surface feels dry to the hand"
q5: "A file handle loosens slightly after a long filing session" | "A gate post shows light orange dust after a rain shower" | "A wrench slips once on a rusted bolt head"
Why: P1; replaces absurd/impossible distractors with plausible beginner misbeliefs about the same parts and steps; answer positions unchanged.

### S25: metal-workshop-hazards-ppe.ar.json, quiz q2–q5 wrong options (q1 is S1)
Problem: P1
Old text:
q2 (ans 0; wrong 1,2,3): "عند كنس رقائق المعدن عن الطاولة براحة اليد بعد النشر" | "عند حمل زوايا حديد مقصوصة حديثًا عبر فناء المنزل" | "عند فك براغٍ صدئة ببوابة خارجية بمفتاح ربط"
q3 (ans 3; wrong 0,1,2): "القطن يعكس أشعة القوس فوق البنفسجية كليًا" | "البوليستر ينقل الصدمة الكهربائية عبر القماش" | "الأكمام الفضفاضة تحسّن التهوية أثناء البرد"
q4 (ans 1; wrong 0,2,3): "أصبح آمنًا للإمساك باليد العارية بمجرد توقف صوت الرنين المعدني تمامًا" | "تحتفظ حواف الطلاء الخارجية فقط بالحرارة بينما يبرد القلب الرمادي فورًا" | "رش القليل من الماء البارد على طرف واحد يضمن برودة كامل طول القضيب"
q5 (ans 2; wrong 0,1,3): "ترك مبرد مسطح غبارًا ناعمًا داخل أسنانه المائلة" | "ظهور غبار برتقالي جاف بعد هطول مطر خفيف صباحًا" | "تحرك خطاف شريط القياس قليلًا على مساميره الأصلية"
New text:
q2: "عند تثبيت قطعة ناعمة بيدك بجانب مثقاب يدور ببطء" | "عند توجيه الريشة داخل ثقب في معدن أملس خالٍ من الرايش" | "عند تنظيف البرادة من ظرف لا يزال يدور ببطء قبل توقفه"
q3: "القطن أسهل في الغسل بعد اتساخه بالزيوت" | "القطن يبقى أبرد من البوليستر تحت شمس الصيف" | "البوليستر لا يشتعل لأن أليافه مصنّعة"
q4: "يصبح باردًا بمجرد اختفاء التوهج الأحمر" | "لا تبقى ساخنة إلا الأجزاء المطلية بينما يبرد المعدن العاري سريعًا" | "يصبح آمنًا للمس بمجرد أن يبدو السطح جافًا للظهر"
q5: "ارتخاء مقبض المبرد قليلًا بعد جلسة برد طويلة" | "ظهور غبار برتقالي خفيف على عمود البوابة بعد مطر خفيف" | "انزلاق مفتاح ربط مرة واحدة فوق رأس برغي صدئ"
Why: P1; Arabic versions of S24, same order and answer positions.

### S26: metal-common-metals-profiles.en.json, quiz q2, q4, q5 wrong options (q1, q3 leave)
Problem: P1
Old text:
q2 (ans 3; wrong 0,1,2): "Magnets lose pull near the seams of hollow tube" | "Mill scale blocks magnets on all bare mild steel" | "Paint makes galvanised rails repel test magnets"
q4 (ans 2; wrong 0,1,3): "Zinc coatings crack straight through inside a vise" | "Galvanised frames soften fast in humid weather" | "Magnets magnetise zinc and ruin nearby layout tools"
q5 (ans 3; stem and all options): "Which profile shape has an L-shaped cross-section ideal for shelf edges, door stops, and corner brackets?" | "Solid round bar cut into hinge pins and rods" | "Square hollow section tube sealed on both ends" | "Thin flat sheet metal rolled for enclosure panels" | "Angle iron bent cleanly along one right angle"
New text:
q2: "Magnets only work on round bar and cannot pull on hollow sections" | "Thick mill scale always stops a magnet from pulling on bare steel" | "Silver paint repels fridge magnets because it contains zinc"
q4: "Zinc coating chips easily and rusts the steel underneath" | "Galvanised steel is too hard for ordinary hacksaw blades" | "Zinc coating burns with a blue flame and damages tools"
q5: "Which common profile is most used for shelf-edge frames, door stops and corner brackets?" | "Solid round bar, chosen for hinge pins and rods" | "Square hollow section, closed at both ends" | "Thin flat sheet, bent into enclosure panels" | "Angle iron, a standard structural profile"
Why: P1; q2/q4 lose absurd effects; q5 removes the "right angle" wording cue from the correct option while answer position 3 stays.

### S27: metal-common-metals-profiles.ar.json, quiz q2, q4, q5 wrong options
Problem: P1
Old text:
q2 (ans 3; wrong 0,1,2): "المغناطيس يفقد جذبه قرب حواف التيوب المستطيل" | "قشرة المصنع تمنع المغناطيس عن الفولاذ الطري" | "الدهان يجعل الحديد المجلفن يتنافر مع المغناطيس"
q4 (ans 2; wrong 0,1,3): "طبقة الزنك تتفتت داخل ملزمة الطاولة العادية" | "الهياكل المجلفنة تلين في الأجواء الرطبة" | "المغناطيس يمغنط الزنك ويتلف أدوات التخطيط"
q5 (ans 3; stem and all options): "أي قطاع معدني يملك مقطعًا على شكل حرف L ومناسب لحواف الأرفف ومصدات الأبواب وزوايا التدعيم؟" | "قضيب دائري مصمت مقصوص لصناعة البنوز" | "تيوب مربع مجوف مغلق من الطرفين بأغطية" | "لوح صاج مسطح رقيق لتغطية الصناديق الخفيفة" | "زاوية حديدية مشكّلة بثنية قائمة واحدة"
New text:
q2: "المغناطيس يجذب القضبان المصمتة فقط ولا يجذب التيوب المجوف" | "قشرة المصنع السميكة تمنع جذب المغناطيس للفولاذ العاري تمامًا" | "الزنك في الدهان يطرد المغناطيس"
q4: "طبقة الزنك تتقشر وتصدأ تحتها بسرعة" | "الحديد المجلفن أصلب من أن يقصه منشار حديد عادي" | "تجليخ الزنك يطلق غبارًا أبيض آمنا لا يؤذي الرئة"
q5: "أي قطاع شائع يُستخدم أكثر في إطارات حواف الأرفف ومصدات الأبواب وزوايا التدعيم؟" | "قضيب دائري مصمت يُختار للبنوز والقضبان الزخرفية" | "تيوب مربع مجوف مغلق من طرفيه" | "لوح صاج رقيق يُثنى لصناعة الصناديق" | "زاوية حديد قياسية للعمل الإنشائي"
Why: P1; Arabic versions of S26, same order and answer position 3.

### S28: metal-measuring-marking-basics.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 2; wrong 0,1,3): "Constant rolling against the spring slowly wears down the rivets inside the case" | "It stops the tape blade from snapping back too hard against the plastic housing" | "It lets the user switch between reading metric centimetres and imperial inches"
q2 (ans 1; wrong 0,2,3): "Directly along the centre of the thick chalk mark on both sides equally" | "Inside the keeper piece so the final bar ends up slightly shorter and tighter" | "Half inside the keeper piece and half across the reference edge corner"
q3 (ans 2; wrong 0,1,3): "The scribed line fades too quickly on bare steel once the rule slides" | "The factory-cut mill end gradually loses its square angle between marks" | "The steel rule flexes downward under the weight of the hollow square tube"
q4 (ans 0; wrong 1,2,3): "The scriber tip was held at an angle too steep to scratch flat mild steel" | "Hollow box section always shrinks slightly along the side facing the floor" | "Two opposite sides of a square tube never share the same factory width"
q5 (ans 1; wrong 0,2,3): "Ink dots react chemically with bare mild steel and trigger rapid surface pitting" | "Felt marker tips bend the thin corner edge of soft aluminium angle stock" | "A single dot prevents a hardened centre punch from leaving a visible dent"
New text:
q1: "It lets the hook fold flat so the tape fits inside a tool pocket" | "It allows for small printing errors along the steel tape scale when measuring long spans" | "It lets the user switch between reading metric centimetres and imperial inches on the blade"
q2: "Directly down the middle of the scribed line so half the line remains" | "Inside the keeper piece so the finished bar ends up slightly shorter but tighter" | "Across the waste side and the reference corner so filing can remove any extra length"
q3: "The scribed layout line fades too quickly on bare steel once the rule slides along it" | "Each hole ends up slightly oval because the rule rocks on the curved tube" | "The tape measure hook gradually wears loose and adds length at every mark"
q4: "The scriber was held too steeply to scratch the steel" | "The tube was cut slightly long so the line stretched unevenly around all four faces" | "A slight dent from the centre punch pulled the line away from its starting point"
q5: "A single dot lets the centre punch make a deeper starting dent" | "A marker dot can be placed faster and needs no measuring" | "Scribed lines rub off quickly with oil, whereas marker ink stays permanent on steel"
Why: P1; plausible confusions about tape hooks, kerf, cumulative error, line closure and centre marks; positions unchanged.

### S29: metal-measuring-marking-basics.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 2; wrong 0,1,3): "لأن تكرار لفه حول النابض يؤدي بمرور الوقت إلى تآكل المسامير الداخلية" | "لأنه يخفف سرعة ارتداد الشريط المعدني نحو العلبة البلاستيكية عند إغلاقه" | "لأنه يسمح للمستخدم بالتبديل بين قراءة السنتيمترات وقراءة البوصات"
q2 (ans 1; wrong 0,2,3): "مباشرة فوق منتصف خط الطباشير السميك بالتساوي على كلا الجانبين" | "داخل القطعة المطلوبة بحيث يصبح طولها النهائي أقصر وأشد إحكامًا" | "نصفه داخل القطعة المطلوبة ونصفه الآخر على الحافة المرجعية المقابلة"
q3 (ans 2; wrong 0,1,3): "يبهت الخط المخدوش سريعًا فوق الحديد العاري بسبب احتكاك المسطرة به" | "يفقد طرف القضيب المقطوع في المصنع استقامته تدريجيًا مع تكرار القياس" | "تنحني المسطرة الفولاذية قليلًا للأسفل بفعل وزن التيوب المربع المجوف"
q4 (ans 0; wrong 1,2,3): "إن طرف إبرة التعليم كان مائلًا بزاوية حادة تمنع خدش الحديد الطري" | "إن التيوب المجوف ينكمش دائمًا من الجهة المواجهة لسطح طاولة العمل" | "إن الضلعين المتقابلين في التيوب المربع لا يتساويان أبدًا في العرض"
q5 (ans 1; wrong 0,2,3): "لأن نقاط الحبر تتفاعل كيميائيًا مع الحديد الطري وتسرّع نقر السطح" | "لأن ضغط القلم قد يثني الزاوية الرقيقة عند تعليم قطاعات الألمنيوم الطرية" | "لأن النقطة الواحدة تمنع سنبك التعليم من ترك أثر غائر واضح على المعدن"
New text:
q1: "لأنه يسمح للمستخدم بالتبديل بين قراءة السنتيمترات والبوصات على الشريط" | "لأنه يعوّض أخطاء الطباعة الصغيرة على تدريج الشريط عند القياسات الطويلة" | "لأنه يسمح بطي الخطاف ليدخل الشريط في جيب العدة"
q2: "في منتصف الخط المخدوش تمامًا ليبقى نصفه ظاهرًا على القطعة" | "داخل القطعة المطلوبة بحيث يصبح طولها النهائي أقصر قليلًا وأكثر إحكامًا" | "عبر جهة الهالك والحافة المرجعية معًا ليتيح للمبرد إزالة الطول الزائد"
q3: "يبهت الخط المخدوش سريعًا فوق الحديد العاري بسبب احتكاك المسطرة به مرارًا" | "يفقد طرف القضيب المقطوع في المصنع استقامته تدريجيًا مع تكرار القياس" | "تنحني المسطرة قليلًا فيتسع كل ثقب تدريجيًا نحو الطرف الآخر"
q4: "إبرة التعليم كانت مائلة جدًا فلم تخدش خطًا متصلًا على الحديد" | "التيوب كان مقصوصًا أطول قليلًا فامتد الخط غير منتظم حول الأوجه الأربعة كافة" | "نقرة السنبك أحدثت انبعاجًا خفيفًا في المعدن فشدّ الخط بعيدًا عن نقطة بدايته"
q5: "لأن النقطة الواحدة تتيح للسنبك صنع نقرة أعمق وأوضح" | "لأن نقطة القلم أسرع في التعليم ولا تحتاج إلى قياس دقيق" | "لأن الخطوط المخدوشة تزول بالزيت سريعًا بينما يبقى حبر القلم ثابتًا على الفولاذ"
Why: P1; Arabic versions of S28, same order and positions.

### S30: metal-clamping-workholding-safety.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "One clamp concentrates heat near the hole and softens mild steel fast" | "One clamp lets soft aluminium jaw covers slide sideways off the vise" | "Single clamps bend flat steel upward before the drill tip contacts it"
q2 (ans 2; wrong 0,1,3): "Keeping work close stops the need for eye protection when filing" | "Longer overhang lowers steel hardness and wears out blades faster" | "Vise jaws grip securely only when equal steel hangs on both sides"
q3 (ans 0; wrong 1,2,3): "When levelling a wobbling bench leg across an uneven concrete floor" | "When cooling freshly sawn mild steel pieces with cold tap water" | "When clamping thick rusty bars purely to boost jaw squeezing force"
q4 (ans 3; wrong 0,1,2): "The tape measure end hook locks tighter during final checking" | "The steel bar springs back toward the opposite bench side fast" | "Extra overhang weight anchors the bench and stops blade chatter"
q5 (ans 1; wrong 0,2,3): "They lose magnetic force when steel filings settle in the pivot" | "They leave oily marks that wipe scribed lines off dull steel bars" | "Their steel handles bend inward if clamped on hollow square tube"
New text:
q1: "One clamp concentrates drilling heat near the hole and softens the steel there" | "One clamp lets soft aluminium jaw covers slide sideways off the vise" | "One clamp lets the bracket chatter and drill an oversize hole"
q2: "Keeping work close to the vise jaws removes the need for safety glasses while filing" | "A long overhang softens the steel and lets a file remove metal faster" | "Vise jaws grip tightly only when equal lengths of steel hang on both sides"
q3: "When straightening a bent steel bench leg against an uneven concrete floor" | "When cooling freshly welded steel pieces in a bucket of cold water" | "When holding a rusty bar tightly to crush loose scale"
q4: "The bar stays level because its own weight anchors the bench and stops chatter" | "The bar springs upward and lifts the vise off the bench at the end of the cut" | "The blade cuts faster because the free end hangs down"
q5: "They slowly lose grip when fine steel filings settle inside the pivot joint" | "They leave oily marks that wipe scribed lines off dull steel bars" | "Their steel handles bend inward when clamped hard on hollow square tube"
Why: P1; plausible beginner misconceptions; positions unchanged.

### S31: metal-clamping-workholding-safety.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "لأن المربط الواحد يركّز الحرارة ويلين الفولاذ الطري سريعًا" | "لأن المربط الواحد يزيح أغطية الفكوك المصنوعة من الألمنيوم" | "لأن المربط المنفرد يثني الصفيحة للأعلى قبل ملامسة الريشة"
q2 (ans 2; wrong 0,1,3): "لأن تقريب العمل يغني عن ارتداء نظارات السلامة أثناء البرد اليدوي" | "لأن إبعاد القطعة يضعف صلابة الحديد ويتلف شفرات المنشار بسرعة" | "لأن فكي الملزمة لا يشدّان إلا عند توازن القضيب نحو الأرض تمامًا"
q3 (ans 0; wrong 1,2,3): "عند إسناد رجل طاولة تهتز فوق أرضية مرآب غير مستوية" | "عند تبريد قطع الفولاذ الطري المجلخة بالماء النظيف سريعًا" | "عند شد خردة صدئة سميكة لزيادة قوة انضغاط فكي الملزمة"
q4 (ans 3; wrong 0,1,2): "يزداد شد خطاف شريط القياس عند مراجعة الطول النهائي" | "يتحول الحديد الطري تلقائيًا إلى سلوك مرن يشبه النوابض" | "يثبت مركز الثقل الطاولة ويمنع اهتزاز شفرة القص اليدوي"
q5 (ans 1; wrong 0,2,3): "لأنها تفقد قبضتها المغناطيسية عند سقوط البرادة بالمفصل" | "لأنها تترك بقع زيت تمحو خطوط التعليم المخدوشة بالمعدن" | "لأن مقابضها تنثني للداخل عند شدها على التيوب المربع"
New text:
q1: "لأن المربط الواحد يركّز حرارة الثقب فيلين الفولاذ حول الثقب" | "لأن المربط الواحد يزيح أغطية الفكوك الطرية عن موضعها أثناء الثقب" | "لأن المربط الواحد يجعل الصفيحة تهتز فيخرج الثقب أوسع من المطلوب"
q2: "لأن تقريب العمل من الفكين يغني عن نظارات السلامة أثناء البرد" | "لأن إبعاد القطعة عن الفكين يضعف صلابة الحديد ويتلف شفرات المنشار بسرعة أكبر" | "لأن فكي الملزمة لا يشدّان بإحكام إلا عندما يتوازن طول القضيب على الجانبين تمامًا"
q3: "عند تعديل استقامة رجل طاولة معدنية معوجة فوق أرضية إسمنتية غير مستوية" | "عند تبريد قطع الفولاذ الملحومة حديثًا بغمرها في دلو ماء بارد" | "عند تثبيت قضيب صدئ بشدة لسحق القشور السائبة"
q4: "يبقى القضيب مستويًا لأن ثقله يثبّت الطاولة ويمنع اهتزازها" | "يرتد القضيب للأعلى فيرفع الملزمة عن الطاولة عند انتهاء القص" | "تُقص الحافة أسرع لأن الطرف الحر يتدلى نحو الأرض"
q5: "لأنها تفقد قبضتها تدريجيًا إذا تراكمت برادة دقيقة داخل مفصلها" | "لأنها تترك بقع زيت تمحو خطوط التعليم عن المعدن" | "لأن مقابضها الفولاذية تنثني للداخل عند شدها على تيوب مربع"
Why: P1; Arabic versions of S30, same order and positions.

### S32: metal-hacksaw-shears-basics.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Backward toward the grip so effort happens on the pull stroke" | "Alternating directions across each side to cut equally both ways" | "Angled sideways to widen the cut groove"
q2 (ans 2; wrong 0,1,3): "Teeth polish the cut face and remove burrs inside" | "Tube walls tighten together and cool friction heat fast" | "The blade flexes upward to curve the square end gently"
q3 (ans 0; wrong 1,2,3): "Fine hacksaws clamped inside a bench vise" | "Left-curve aviation snips held upright against a bench corner" | "Straight-cut tin snips squeezed slowly with both gloved hands"
q4 (ans 3; wrong 0,1,2): "Taking long calm push strokes after clamping close to the vise" | "Easing hand weight slightly as the final narrow web separates" | "Supporting both ends of a heavy bar on a matched stand"
q5 (ans 1; wrong 0,2,3): "It keeps the tape measure hook anchored along the far factory edge" | "It makes rough mill scale bond back along the outer corner seam" | "It lets bare fingers catch the falling offcut before reaching the floor"
New text:
q1: "Backward toward the grip so the blade cuts on the pull stroke" | "Alternating directions so the blade cuts equally on push and pull" | "Sideways to keep the cut groove wider"
q2: "The teeth polish the cut face and leave a smooth burr-free edge" | "The thin walls pinch tighter and cool the blade faster" | "The blade cuts faster and smoother on thin wall"
q3: "A worn fine hacksaw clamped in a vise" | "Left-curve aviation snips held upright against a bench corner" | "Straight-cut tin snips squeezed slowly with both gloved hands"
q4: "Using a coarse blade with fewer teeth than the thin wall needs" | "Clamping the bar with a little overhang beyond the vise jaws" | "Using a blade with more teeth than the wall thickness needs"
q5: "It keeps the tape measure hook anchored steady along the far factory edge" | "It makes the rough mill scale bond back along the outer corner of the cut" | "It lets bare fingers catch the offcut before it lands"
Why: P1; plausible confusions about blade direction, tooth pitch, wrong cutters and drop-through; positions unchanged.

### S33: metal-hacksaw-shears-basics.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "للخلف نحو المقبض بحيث يتركز الجهد أثناء شوط السحب" | "باتجاهين متناوبين لتقص بالتساوي ذهابًا وإيابًا" | "مائلة نحو حافة الطاولة لتوسيع مجرى شق القص"
q2 (ans 2; wrong 0,1,3): "تصقل الأسنان سطح القص وتزيل الرايش من الجدار" | "تتقارب جدران التيوب وتبرّد حرارة الاحتكاك فورًا" | "تنثني الشفرة للأعلى لتحويل الطرف إلى قوس منحني"
q3 (ans 0; wrong 1,2,3): "مناشير الحديد الناعمة المبرّدة داخل ملزمة طاولة" | "مقصات الصاج المنحنية المثبتة عموديًا على الطاولة" | "مقصات الصاج المستقيمة عند عصرها بكلتا اليدين"
q4 (ans 3; wrong 0,1,2): "اعتماد أشواط دفع طويلة بعد التثبيت قرب الملزمة" | "تخفيف وزن اليد عند فصل الشريط الضيق الأخير" | "إسناد الطرفين الخارجيين فوق حامل مساوٍ للطاولة"
q5 (ans 1; wrong 0,2,3): "للحفاظ على تثبيت خطاف شريط القياس بعيدًا" | "للسماح لقشرة المصنع بالالتصاق مجددًا على الزاوية" | "لإتاحة التقاط الفضلة الساقطة باليد قبل الأرضية"
New text:
q1: "للخلف نحو المقبض بحيث تقطع الأسنان أثناء سحب المنشار" | "باتجاهين متناوبين لتقطع بالتساوي في الدفع والسحب" | "مائلة لتوسيع مجرى القص"
q2: "تصقل الأسنان سطح القص وتترك حافة ناعمة بلا رايش" | "تتضاغط الجدران الرقيقة وتبرّد الشفرة أسرع" | "تنثني الشفرة للأعلى وتقوّس الطرف المربع بنعومة"
q3: "منشار حديد ناعم قديم مثبت داخل ملزمة طاولة" | "مقصات صاج منحنية مثبتة عموديًا على الطاولة" | "مقصات صاج مستقيمة تُعصر بكلتا اليدين بقوة على الطاولة"
q4: "استعمال شفرة خشنة أقل أسنانًا من سماكة الجدار الرقيق" | "تثبيت القضيب ببروز كبير خارج فكي الملزمة" | "استعمال شفرة أسنانها أنعم من اللازم للجدار الرقيق"
q5: "للحفاظ على ثبات خطاف شريط القياس عند الطرف البعيد" | "لإعادة التصاق قشرة المصنع على زاوية القص" | "لإتاحة التقاط الفضلة المتساقطة باليد قبل وصولها الأرض"
Why: P1; Arabic versions of S32, same order and positions.

## Quiz option drafts (P1) — lessons 6–10

### S34: metal-filing-deburring-edges.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Missing handles change tooth spacing so grooves clog with dust" | "Bare metal tangs pull hot shavings directly toward bare eyes" | "Without a wooden grip, flat blades flex and round corners"
q2 (ans 2; wrong 0,1,3): "Grooves self-clean and push trapped chips onto the bench mat" | "The surface hardens so outdoor primer sticks twice as strongly" | "It evens out chatter marks left by a coarse hacksaw blade"
q3 (ans 0; wrong 1,2,3): "A wide flat bastard file across the top outer face" | "A coarse triangular file wedged into the corner slot" | "An ordinary dull wood rasp from a light carpentry box"
q4 (ans 3; wrong 0,1,2): "Bolting soft liners tightly across serrated vise jaws" | "Using two clamps on a flat plate before marking lines" | "Breaking the hardened tip by tapping a pin sideways"
q5 (ans 1; wrong 0,2,3): "Tapping demagnetises teeth so steel dust stops clinging" | "Rounded plastic handles unscrew from any sideways knock" | "Bending a file softens bevels and peels paint off bars"
New text:
q1: "A file without a handle cuts more slowly and clogs with dust" | "The bare metal tang bends sideways and rounds off the corners of the work" | "A bare tang heats up quickly and burns the palm"
q2: "The teeth clean themselves and push trapped chips onto the bench mat" | "The metal surface hardens so primer sticks twice as strongly" | "It evens out chatter marks left by a coarse hacksaw blade"
q3: "A wide flat file drawn across the outer face of the hole" | "A square file pressed into one corner of the round hole" | "A half-round file wider than the hole opening"
q4: "Clamping soft liners tightly over serrated vise jaws" | "Hammering a small pin sideways through the file tang" | "Using a coarse file that leaves long scratches on finished work"
q5: "Tapping the file loosens its teeth so it cuts more cleanly" | "A sideways knock unscrews the plastic handle from the file" | "Bending a file softens its edge and makes it stiffer"
Why: P1; plausible mistakes about file handles, strokes, profiles, pinning and using files as levers.

### S35: metal-filing-deburring-edges.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "غياب المقبض يغيّر تباعد الأسنان فتنسد بالغبار الطري" | "الألسنة العارية تجذب الشظايا الساخنة نحو العينين مباشرة" | "ينحني النصل ويدوّر الزوايا المشطوفة دون مقبض خشبي"
q2 (ans 2; wrong 0,1,3): "تنظّف الأخاديد نفسها وتدفع الرقائق نحو الطاولة" | "يتصلب السطح قليلًا فيلتصق الأساس بقوة مضاعفة" | "يزيل آثار الاهتزاز الناتجة عن شفرة المنشار السابقة"
q3 (ans 0; wrong 1,2,3): "مبرد مسطح عريض يُدفع فوق الواجهة العليا" | "مبرد مثلث ثقيل يُحشر داخل الزاوية المقابلة" | "مبرد خشب عادي من صندوق النجارة الخفيفة"
q4 (ans 3; wrong 0,1,2): "تثبيت أغطية ألمنيوم طرية بإحكام فوق فكي ملزمة الطاولة المسننين" | "وضع مربطين متباعدين على صفيحة مسطحة قبل رسم أي خط تخطيط" | "كسر الطرف الصلب للمبرد عند طرق بنز عالق جانبيًا بالقوة"
q5 (ans 1; wrong 0,2,3): "لأن الطرق يزيل المغناطيسية من الأسنان فتتوقف البرادة عن الالتصاق" | "لأن المقبض البلاستيكي ينفك تلقائيًا مع أي ضربة جانبية خفيفة" | "لأن ثني المبرد يلين حافة الشطف ويجعل الطلاء يتقشر لاحقًا"
New text:
q1: "المبرد بلا مقبض يقطع أبطأ وتنسد أسنانه بالغبار" | "اللسان العاري ينحني جانبًا فتبقى الزوايا غير مشطوفة" | "اللسان العاري يسخن سريعًا فيحرق راحة اليد"
q2: "تنظّف الأسنان نفسها وتدفع الرقائق نحو طاولة العمل" | "يتصلب سطح المعدن فيلتصق الأساس بقوة مضاعفة" | "يزيل آثار الاهتزاز الناتجة عن شفرة المنشار السابقة"
q3: "مبرد مسطح عريض يُمرر فوق فتحة الثقب الخارجية" | "مبرد مربع يُضغط في إحدى زوايا الثقب الدائري" | "مبرد نصف دائري أعرض من فتحة الثقب"
q4: "تثبيت أغطية طرية بإحكام فوق فكي الملزمة المسننين" | "طرق بنز صغير جانبيًا عبر لسان المبرد" | "استعمال مبرد خشن يترك خدوشًا طويلة على السطح"
q5: "طرق المبرد يوسّع أسنانه فيقطع أنظف" | "الضربة الجانبية تفك المقبض البلاستيكي عن المبرد" | "ثني المبرد يلين حافته ويزيد صلابته"
Why: P1; Arabic versions of S34.

### S36: metal-drilling-bits-principles.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "It softens top oxide scale so cordless batteries last longer" | "It cleans oily residue away without wiping the flat plate beforehand" | "It widens the final hole so smaller pilot bits are not required"
q2 (ans 2; wrong 0,1,3): "Continuous smooth curled ribbons lifting out along the flutes" | "A calm steady cutting hum while oil pools lightly at the rim" | "Clean burr rings forming along the bottom face inside backing"
q3 (ans 0; wrong 1,2,3): "The chuck spins backward and gently polishes the upper steel face" | "Hammer vibration cools steel faster by shaking trapped dust loose" | "It locks flat plates down so external bench clamps are optional"
q4 (ans 3; wrong 0,1,2): "Wear loose welding gloves and leave the battery docked for quick swaps" | "Keep one leather glove on to guide hot curled chips off straight" | "Switch to thin cloth gloves to feel bit wobble much earlier"
q5 (ans 1; wrong 0,2,3): "Pilot holes soften mild steel for dull wood bits" | "It replaces backing boards and bench clamping below" | "It seals the outer rim against rust without applying primer"
New text:
q1: "It cleans oily residue away so the spinning bit can grip the steel better" | "It marks the drill size so the right bit is easier to choose" | "It starts the hole wide enough to skip a smaller pilot bit"
q2: "Long continuous curled silver ribbons climbing steadily up out of the hole" | "A low steady hum while cutting oil stays pooled at the hole rim" | "Fine bright burr rings forming on the underside of the plate"
q3: "The hammer action breaks up long chips and makes the bit cut faster" | "The extra vibration cools the bit so cutting oil is not needed" | "The chuck grips the bit tighter so fewer clamps are needed"
q4: "Wear thin leather gloves and leave the battery on for quick bit swaps" | "Keep one glove on while guiding hot chips away from the hole" | "Unplug only when clearing chips, but leave gloves on while drilling"
q5: "Pilot holes soften mild steel so wood bits can finish the cut" | "It replaces the wood backing and clamps" | "It keeps the finished hole from needing deburring afterwards"
Why: P1; replaces absurd effects with plausible beginner misbeliefs about centre punching, chips, hammer mode, gloves and pilot holes.

### S37: metal-drilling-bits-principles.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "لأنها تليّن طبقة الأكسيد السطحية فتدوم بطارية المثقاب اللاسلكي مدة أطول" | "لأنها تزيل بقايا الزيت تلقائيًا دون الحاجة لمسح الصفيحة قبل البدء" | "لأنها توسّع الثقب النهائي تلقائيًا وتلغي الحاجة لأي ثقب تمهيدي"
q2 (ans 2; wrong 0,1,3): "خروج شرائط معدنية ملتفة ناعمة بانتظام عبر الأخاديد الحلزونية للريشة" | "صدور صوت قطع هادئ ومنتظم مع تجمع قليل من زيت التقطيع حول الحافة" | "تكوّن حلقات رايش نظيفة أسفل الصفيحة فوق اللوح الخشبي الداعم للقطعة"
q3 (ans 0; wrong 1,2,3): "يدور الظرف للخلف بأمان ويلمّع سطح الفولاذ العلوي بنظافة تامة" | "يبرد اهتزاز الدقاق سطح الحديد بسرعة عبر طرد الغبار المحبوس" | "يثبّت الصفيحة للأسفل بقوة مما يجعل مرابط الطاولة غير ضرورية"
q4 (ans 3; wrong 0,1,2): "ارتداء قفازات لحام مبطنة فضفاضة مع إبقاء البطارية متصلة لسرعة التبديل" | "إبقاء قفاز جلدي واحد قرب الظرف لتوجيه الرقائق الساخنة باستقامة بعيدًا" | "استعمال قفازات قماش رقيقة للشعور بأي اهتزاز بسيط في الريشة مبكرًا"
q5 (ans 1; wrong 0,2,3): "لأنه يلين الفولاذ الطري مؤقتًا بما يكفي لاستعمال ريش الخشب البسيطة" | "لأنه يغني عن اللوح الخشبي الداعم وعن التثبيت بمربطين على الطاولة" | "لأنه يغلق الحافة الخارجية ضد الصدأ دون الحاجة إلى دهان أساس"
New text:
q1: "لأنها تزيل الزيت وتجعل الريشة الدوارة تقبض على الفولاذ أفضل" | "لأنها تحدد مقاس الريشة المطلوبة ليسهل اختيارها" | "لأنها تبدأ الثقب واسعًا يكفي لتجاوز ريشة تمهيدية أصغر"
q2: "خروج شرائط فضية ملتفة ومتصلة ترتفع بانتظام من الثقب" | "صوت هادئ منتظم مع بقاء زيت التقطيع متجمعًا حول الحافة" | "تكوّن حلقات رايش لامعة أسفل الصفيحة"
q3: "وضع الدقاق يفتت الشرائح الطويلة ويجعل الريشة تقص أسرع" | "الاهتزاز الإضافي يبرّد الريشة فلا حاجة لزيت التقطيع" | "الظرف يشد الريشة أكثر فلا حاجة لمرابط إضافية"
q4: "ارتداء قفازات جلدية رقيقة وإبقاء البطارية متصلة لسرعة تبديل الريشة" | "إبقاء قفاز واحد لتوجيه الرقائق الساخنة بعيدًا عن الثقب" | "فصل الكهرباء عند تنظيف الرايش فقط مع إبقاء القفازات أثناء الثقب"
q5: "الثقب التمهيدي يلين الفولاذ الطري لتكمله ريشة الخشب" | "الثقب التمهيدي يغني عن اللوح الخشبي والمرابط" | "الثقب التمهيدي يمنع حاجة الحافة إلى إزالة الرايش لاحقًا"
Why: P1; Arabic versions of S36.

### S38: metal-grinder-risks-boundaries.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "It helps cool the electric motor windings evenly during long outdoor runs" | "It keeps lightweight aluminium frames pressed flat against wooden benches" | "It lowers noise enough that ear protection becomes optional outdoors"
q2 (ans 2; wrong 0,1,3): "The disc glides cleanly onward and leaves a smooth bevelled chamfer edge" | "Motor speed drops quietly until the operator taps the rear release button" | "The locking nut loosens softly so the wheel slips free without danger"
q3 (ans 0; wrong 1,2,3): "Older discs rust slowly along the steel core and stain dark mild steel bars" | "Outdated abrasives turn magnetic and pull fine dust toward the side handle" | "Expired wheels fit only older power cords with narrow insulated plug pins"
q4 (ans 3; wrong 0,1,2): "Dry concrete flooring beside a solid bolted steel workbench away from doorways" | "Bright natural sunlight entering an open garage with closed metal tool trays" | "A damp cloth hanging neatly inside a separate sealed laundry cupboard room"
q5 (ans 1; wrong 0,2,3): "Wood blades turn backwards inside angle grinder gears and scratch paint coats" | "Small steel mounting flanges bend flat wood teeth inward without slicing anything" | "Toothed discs drain tool batteries far faster than thin bonded abrasive wheels"
New text:
q1: "It helps cool the electric motor windings during long outdoor grinding runs" | "It holds light aluminium frames flat against the bench while grinding" | "It keeps dust out of the motor so ear protection is optional"
q2: "The disc glides cleanly onward and leaves a smooth bevelled chamfer along the slot" | "The motor speed drops until the operator presses the spindle lock" | "The locking nut loosens so the disc slips free harmlessly"
q3: "Older discs rust slowly along the metal centre ring and stain mild steel bars" | "Old resin soaks up water and makes the disc heavier to spin" | "Expired wheels are too worn down to fit standard guards"
q4: "A shaded workbench lit by a single bulb with metal tools stored below" | "A closed metal paint tin standing upright on a dry shelf inside a locked cabinet" | "A clean cotton rag folded beside the grinder on a dry bench"
q5: "Wood-cutting blades are made for slower saws and simply overheat and burn the wood" | "The small flanges bend the wood teeth inward so they cannot cut" | "Toothed discs drain batteries much faster than bonded abrasive wheels"
Why: P1; plausible misconceptions about guards, kickback, expiry, fire risks and toothed blades.

### S39: metal-grinder-risks-boundaries.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "يبرد ملفات المحرك الكهربائي بانتظام خلال العمل" | "يضغط هياكل الألمنيوم الخفيفة فوق الطاولات الملساء" | "يخفض الصوت حتى تصبح حماية السمع اختيارية خارجيًا"
q2 (ans 2; wrong 0,1,3): "ينزلق القرص بنظافة إلى الأمام ويترك حافة مشطوفة ناعمة ومتساوية" | "تنخفض سرعة المحرك بهدوء حتى يضغط المشغّل على زر التحرير الخلفي" | "يرتخي صامولة التثبيت برفق لينفصل القرص بهدوء دون أي خطر"
q3 (ans 0; wrong 1,2,3): "الأقراص القديمة تصدأ وتلطّخ قضبان الحديد الداكنة" | "الأقراص المنتهية تجذب الغبار للمقبض" | "الأقراص القديمة لا تركب إلا على قوابس ضيقة خاصة"
q4 (ans 3; wrong 0,1,2): "أرضية إسمنتية جافة بجانب طاولة ثابتة بعيدًا عن المداخل" | "ضوء شمس داخل مرآب مفتوح مع صناديق أدوات مغلقة" | "قماش رطب معلق داخل خزانة غسيل مغلقة ومنفصلة"
q5 (ans 1; wrong 0,2,3): "تدور شفرات الخشب بالعكس داخل تروس الصاروخ" | "الفلنجة الصغيرة تثني أسنان الخشب للداخل دون قطع" | "الأقراص المسننة تستنزف البطارية أسرع من الكاشطة"
New text:
q1: "يساعد في تبريد ملفات المحرك خلال أعمال الجلخ الطويلة في الخارج" | "يثبّت هياكل الألمنيوم الخفيفة على الطاولة أثناء الجلخ" | "يمنع الغبار من المحرك فتصبح حماية السمع اختيارية"
q2: "ينزلق القرص بنظافة ويترك حافة مشطوفة ناعمة على طول الشق" | "تنخفض سرعة المحرك حتى يضغط المشغّل زر تثبيت المحور" | "ترتخي صامولة التثبيت فينفصل القرص دون أي خطر"
q3: "الأقراص القديمة تصدأ حول الحلقة المعدنية وتلطّخ قضبان الحديد" | "راتنج القرص القديم يمتص الماء فيصبح أثقل في الدوران" | "الأقراص المنتهية تتآكل أكثر فلا تناسب الواقيات القياسية"
q4: "طاولة مظللة يضيئها مصباح واحد مع أدوات معدنية تحتها" | "علبة دهان معدنية مغلقة قائمة على رف جاف داخل خزانة مقفلة" | "خرقة قطنية نظيفة مطوية بجانب الصاروخ على طاولة جافة"
q5: "شفرات الخشب مصممة لمناشير أبطأ فتسخن وتحرق الخشب فقط" | "الفلنجة الصغيرة تثني أسنان الخشب للداخل فلا تقطع" | "الأقراص المسننة تستنزف البطارية أسرع من الكاشطة"
Why: P1; Arabic versions of S38.

### S40: metal-welding-hazards-boundary.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Fine metal sawdust drifting into open eyelids while standing beside the workshop door" | "Bright orange reflected light heating up the dry air inside an enclosed steel garage" | "Warm exhaust heat rising upward from the metal cooling fan inside the power box"
q2 (ans 2; wrong 0,1,3): "Thin sheet drum walls melt faster than thick flat bars and collapse onto toes" | "Old factory decals peel loose and block visibility through shaded glass shields" | "Rusty inner seams conduct higher household shock voltage toward the floor"
q3 (ans 0; wrong 1,2,3): "Instant loss of hearing caused by zinc cracking loudly during cooling" | "Permanent darkening of protective cotton sleeves under normal daylight" | "Sudden magnetic pull drawing loose wrenches across the steel worktable"
q4 (ans 3; wrong 0,1,2): "Sunglass lenses rattle loose inside plastic frames whenever steel cools down" | "Dark glass blocks ordinary indoor lamps too strongly to view clear benches" | "Tinted sunglasses concentrate warm dry air straight against the bare cheeks"
q5 (ans 1; wrong 0,2,3): "Sketching layout marks on clean cardboard strips for a future storage shelf" | "Checking whether an accessible outdoor gate post pulls a fridge magnet" | "Listing nearby dry leaves and paint tins around a sunny courtyard wall"
New text:
q1: "Fine metal dust drifting into the eyes while standing near the workshop door" | "Bright orange reflected light drying the eyes inside the garage" | "Heat from the welding machine exhaust fan drying the eyelids"
q2: "Thin sheet drum walls melt much faster than thick flat bar and collapse onto the feet" | "Old labels peel off and block the view through a shaded helmet" | "Rusty seams conduct household electricity into the floor during welding"
q3: "Skin burns from white zinc dust settling on sweat-soaked sleeves and forearms during cooling" | "Permanent darkening of cotton sleeves from zinc fumes in daylight" | "Sudden magnetism that pulls loose wrenches across the worktable"
q4: "Ordinary sunglasses are darkened for sunlight and make the arc look too bright" | "Dark glass blocks ordinary indoor lamps too strongly to see the bench" | "Tinted lenses concentrate warm air against the cheeks and burn them"
q5: "Welding a simple garden plant stand from clean mild steel angle in a home garage" | "Drilling a bracket for a light wooden shelf in a home garage" | "Checking an accessible gate post for rust with a small magnet"
Why: P1; replaces absurd options with plausible wrong ideas about arc eye, fumes, empty drums, sunglasses and professional boundaries.

### S41: metal-welding-hazards-boundary.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "تسرب نشارة معدن ناعمة إلى الجفون أثناء الوقوف عند مدخل الورشة" | "انعكاس الضوء البرتقالي الساطع الذي يسخن الهواء داخل المرآب المغلق" | "حرارة العادم الدافئة المتصاعدة من مروحة التبريد داخل صندوق الطاقة"
q2 (ans 2; wrong 0,1,3): "لأن جدرانها الرقيقة تذوب أسرع من الخوص السميكة وتسقط فوق القدمين" | "لأن الملصقات القديمة تتقشر وتحجب الرؤية عبر زجاج الخوذة المظلل" | "لأن الصدأ الداخلي يمرّر جهدًا كهربائيًا منزليًا أعلى نحو الأرضية"
q3 (ans 0; wrong 1,2,3): "فقدان سمع فوري بسبب فرقعة الزنك العالية أثناء تبريد المعدن" | "اسوداد دائم يصيب الأكمام القطنية تحت إضاءة النهار الطبيعية" | "انجذاب مغناطيسي مفاجئ يسحب المفاتيح السائبة نحو طاولة العمل"
q4 (ans 3; wrong 0,1,2): "لأن عدساتها تهتز داخل الإطار البلاستيكي عند تبريد الفولاذ" | "لأن الزجاج الداكن يحجب إنارة الورشة العادية عن الطاولات بشدة" | "لأن النظارات المظللة تركز الهواء الدافئ الجاف مباشرة على الخدين"
q5 (ans 1; wrong 0,2,3): "رسم خطوط تخطيط على قطع كرتون نظيفة لتصميم رف تخزين منزلي" | "فحص استجابة عمود بوابة خارجي لمغناطيس ثلاجة صغير برفق" | "حصر الأوراق اليابسة وعلب الدهان قرب جدار فناء مشمس"
New text:
q1: "غبار معدن دقيق يتسرب إلى العينين أثناء الوقوف قرب مدخل الورشة" | "ضوء برتقالي منعكس يجفف العينين داخل المرآب" | "حرارة عادم مروحة ماكينة اللحام تجفف الجفون"
q2: "جدران البرميل الرقيقة تذوب أسرع بكثير من الخوص السميكة فتسقط على القدمين" | "الملصقات القديمة تتقشر وتحجب الرؤية عبر الخوذة المظللة" | "الصدأ الداخلي يمرّر كهرباء المنزل نحو الأرضية أثناء اللحام"
q3: "حروق جلدية من غبار الزنك الأبيض المستقر على الأكمام المبتلة بالعرق أثناء التبريد" | "اسوداد دائم للأكمام القطنية من أبخرة الزنك تحت ضوء النهار" | "مغناطيسية مفاجئة تسحب المفاتيح السائبة نحو الطاولة"
q4: "النظارات الشمسية العادية مظللة للشمس وتجعل القوس يبدو أكثر سطوعًا" | "الزجاج الداكن يحجب إنارة الورشة العادية عن الطاولات بشدة" | "العدسات المظللة تركز الهواء الدافئ على الخدين فتحرقهما"
q5: "لحام حامل نباتات حديقة بسيط من زاوية فولاذ طري نظيف في مرآب منزلي" | "ثقب حامل لرف خشبي خفيف في مرآب منزلي" | "فحص عمود بوابة يسهل الوصول إليه بحثًا عن الصدأ بمغناطيس صغير"
Why: P1; Arabic versions of S40; q1 correct option already fixed in S2.

### S42: metal-stick-vs-mig-overview.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Open air weakens the electrical switch inside the wall distribution panel quickly" | "Shielding gas cools the steel bar immediately so bare hands lift it sooner" | "Flux layers polish mild steel bright enough to skip primer before rain exposure"
q2 (ans 2; wrong 0,1,3): "Solid-wire MIG using a small bottle positioned along an open courtyard edge" | "Bare TIG torch work relying on low gas flow beside an open garage roller door" | "Standard bright oxy-heating tips without any protective screen or cylinder strap"
q3 (ans 0; wrong 1,2,3): "MIG feeds bare tungsten coils steadily through a heavy brass spring nozzle" | "TIG pushes flux-coated rods forward automatically using electric drive rollers" | "MIG melts two separate bare steel bars purely by rubbing them rapidly together"
q4 (ans 3; wrong 0,1,2): "Horizontal cylinders absorb workshop humidity straight into heavy steel walls" | "Upright chains keep pressure gauges aligned straight with the nearest wall lamp" | "Empty cylinders rust immediately from bottom up unless lifted off cold concrete"
q5 (ans 1; wrong 0,2,3): "Cool wind hardens the soft copper contact tip until wire stops sliding forward" | "Outdoor gusts pull the heavy earth clamp loose off the clean steel plate edge" | "Sunlight fades the tinted plastic screen on the dark auto-darkening helmet fast"
New text:
q1: "Open air cools the arc too quickly and makes the machine trip" | "Shielding gas cools the steel bar immediately after welding so it can be handled without gloves" | "Flux coating polishes the bead so primer is not needed outdoors"
q2: "Solid-wire MIG with a small gas bottle placed along the open courtyard edge" | "TIG torch work relying on a low gas flow setting beside a wide open garage roller door" | "Flux-cored wire welding with a small gas bottle in the breeze"
q3: "MIG feeds bare tungsten rod steadily through a heavy brass nozzle" | "TIG pushes flux-coated rods automatically using electric drive rollers" | "MIG melts two separate bare steel rods by rubbing them briskly together by hand"
q4: "A horizontal cylinder absorbs humidity from the workshop floor straight into the heavy steel walls" | "Upright chains keep the gauges straight and easy to read from the wall" | "Empty cylinders rust from the bottom up unless lifted off cold concrete"
q5: "Cool wind hardens the soft copper contact tip until the wire stops sliding forward smoothly" | "Outdoor gusts pull the heavy earth clamp off the edge of the clean plate" | "Sunlight fades the tinted screen in the auto-darkening helmet"
Why: P1; plausible misconceptions about shielding, process choice, TIG/MIG, cylinders and wind.

### S43: metal-stick-vs-mig-overview.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "لأن الهواء المكشوف يضعف المفتاح الكهربائي داخل لوحة التوزيع سريعًا" | "لأن غاز الحماية يبرّد القضيب فورًا فتلتقطه الأيدي العارية بسرعة" | "لأن طبقات الفلكس تلمّع الحديد الطري وتغني عن دهان الأساس خارجيًا"
q2 (ans 2; wrong 0,1,3): "لحام الميغ بسلك مصمت مع أسطوانة صغيرة على حافة فناء مكشوف" | "لحام التيغ اليدوي بتدفق غاز خفيف بجانب باب مرآب مفتوح تمامًا" | "أطراف التسخين باللهب دون أي ستائر واقية أو سلاسل تثبيت للأسطوانة"
q3 (ans 0; wrong 1,2,3): "يغذّي الميغ لفات تنغستن عارية تلقائيًا عبر فوهة نحاسية ثقيلة" | "يدفع التيغ أسياخ الفلكس للأمام تلقائيًا باستخدام بكرات سحب كهربائية" | "يصهر الميغ قضيبين عاريين من الفولاذ بمجرد احتكاكهما سريعًا ببعضهما"
q4 (ans 3; wrong 0,1,2): "لأن الأسطوانات الأفقية تمتص رطوبة الورشة داخل جدران الفولاذ السميك" | "لأن السلاسل العمودية تحافظ على استقامة مؤشرات الضغط تجاه إضاءة الجدار" | "لأن الأسطوانات الفارغة تصدأ سريعًا من الأسفل ما لم ترتفع عن الأرض"
q5 (ans 1; wrong 0,2,3): "لأن الهواء البارد يجمّد الفوهة النحاسية الطرية فيتوقف السلك عن التقدم" | "لأن الهبات الخارجية تسحب ملقط التأريض الثقيل عن حافة الصفيحة النظيفة" | "لأن ضوء الشمس يبهت الشاشة البلاستيكية المظللة في الخوذة سريعًا"
New text:
q1: "لأن الهواء المكشوف يبرّد القوس سريعًا فيفصل الماكينة" | "لأن غاز الحماية يبرّد القضيب فورًا بعد اللحام فيمكن حمله بلا قفازات" | "لأن الفلكس يلمّع خط اللحام فيغني عن الأساس في الخارج"
q2: "لحام الميغ بسلك مصمت مع أسطوانة غاز صغيرة على حافة فناء مكشوف" | "لحام التيغ بتدفق غاز منخفض بجانب باب مرآب مفتوح على مصراعيه" | "لحام السلك المحشو بالفلكس مع أسطوانة صغيرة وسط النسيم"
q3: "يغذّي الميغ قضيب تنغستن عاريًا عبر فوهة نحاسية ثقيلة" | "يدفع التيغ أسياخ الفلكس تلقائيًا بكرات سحب كهربائية" | "يصهر الميغ قضيبين من الفولاذ بفركهما سريعًا باليد"
q4: "الأسطوانة الأفقية تمتص رطوبة أرض الورشة داخل جدران الفولاذ السميك" | "السلاسل العمودية تحافظ على استقامة المؤشرات لسهولة قراءتها من الجدار" | "الأسطوانات الفارغة تصدأ من الأسفل ما لم ترفع عن الأرض الباردة"
q5: "لأن الهواء البارد يصلّب الفوهة النحاسية حتى يتوقف السلك عن التقدم بسلاسة" | "لأن الهبات الخارجية تسحب ملقط التأريض عن حافة الصفيحة النظيفة" | "لأن ضوء الشمس يبهت الشاشة المظللة في الخوذة"
Why: P1; Arabic versions of S42.

## Quiz option drafts (P1) — lessons 11–15

### S44: metal-reading-basic-welds.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "A steep shiny overhanging lip that sits loosely above the flat painted base edge" | "A sharp narrow trench melted beside the bead deep into the parent corner wall" | "A thick dark crust of brittle black slag left permanently over the joint seam"
q2 (ans 2; wrong 0,1,3): "The painter forgot to apply anti-rust primer before the final gloss layer dried" | "Heavy rain fell across the bare mild steel plate earlier that same dry week" | "Extra-strong deep fusion formed between thick hollow square tube wall edges"
q3 (ans 0; wrong 1,2,3): "It prevents magnet tests from reading magnetic pull on plain steel brackets" | "It forces ordinary gloss paint to dry darker along the outer frame corners" | "It widens flat tube stock beyond standard hinge mounting bracket dimensions"
q4 (ans 3; wrong 0,1,2): "Cover it neatly with thick outdoor epoxy filler and gloss paint to seal out rain" | "Hang extra weight temporarily below the rail to verify whether the gap spreads" | "Wait until bright orange rust spreads evenly across the whole vertical stair post"
q5 (ans 1; wrong 0,2,3): "Whether any visible pinholes or heavy round spatter sit across the top face" | "Whether thick paint chips are peeling loose along the outer edge of the frame" | "Whether the outer gate latch pin drops smoothly inside its matching catch ring"
New text:
q1: "A bead that stands proud above the plates with a rounded overhanging edge" | "A line of tiny pinholes along the edge where the bead meets the plate" | "A bright rippled bead covered with a thin glassy layer of slag"
q2: "The welder used too much current and burned the paint off the surface" | "Rain fell on the plate during the week before welding and left pinholes" | "Extra-strong deep fusion between two thick square tube walls"
q3: "It traps rainwater in the groove so the frame rusts faster outdoors than before" | "It makes the bead look narrower and ruins the finish appearance only" | "It leaves a small raised ridge that stiffens the joint without harm"
q4: "Cover the crack neatly with thick outdoor epoxy filler and gloss paint to seal out rain" | "Hang a small weight below the rail to see whether the crack opens" | "Mark the crack with chalk and check it again after the next rain"
q5: "Whether any visible pinholes or heavy round spatter sit across the top face of the bead" | "Whether thick paint chips are peeling along the outer edge" | "Whether the gate latch pin drops smoothly into its catch"
Why: P1; plausible confusions between good and defective welds, causes of porosity, undercut, cracks and visual-check limits.

### S45: metal-reading-basic-welds.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "شفة بارزة حادة لامعة تستقر فوق حافة الطلاء المسطح دون اندماج" | "خندق ضيق غائر محفور بجانب الخط عميقًا داخل جدار الزاوية" | "قشرة سميكة داكنة من الخبث الهش تُترك دائمًا فوق الوصلة"
q2 (ans 2; wrong 0,1,3): "نسيان الدهان وضع أساس مانع للصدأ قبل جفاف الطبقة النهائية" | "سقوط أمطار غزيرة فوق لوح الحديد العاري في بداية الأسبوع نفسه" | "اندماج عميق شديد المتانة بين جدران التيوبات المربعة السميكة"
q3 (ans 0; wrong 1,2,3): "لأنه يمنع اختبار المغناطيس من قراءة الجذب على الحوامل العادية" | "لأنه يجعل الدهان اللامع يجف بدرجة أغمق عند زوايا الإطار" | "لأنه يوسّع مقطع التيوب فوق مقاس قاعدة المفصلة القياسية"
q4 (ans 3; wrong 0,1,2): "تغطيته بمعجون إيبوكسي خارجي سميك ودهان لامع لمنع تسرب المطر" | "تعليق وزن إضافي مؤقتًا لاختبار ما إذا كانت الفجوة ستتسع" | "الانتظار حتى ينتشر الصدأ البرتقالي بانتظام على كامل العمود الرأسي"
q5 (ans 1; wrong 0,2,3): "وجود ثقوب إبرية ظاهرة أو طرطشة دائرية كثيفة أعلى السطح" | "تقشّر رقائق الدهان السميكة على الحواف الخارجية لإطار البوابة" | "سقوط لسان مزلاج البوابة بسلاسة داخل حلقة القفل المقابلة"
New text:
q1: "خط لحام مرتفع فوق اللوحين بحافة علوية مستديرة بارزة" | "صف من الثقوب الإبرية الصغيرة عند التقاء الخط باللوح" | "خط لامع متموج تغطيه طبقة زجاجية رقيقة من الخبث"
q2: "استعمل اللحام تيارًا عاليًا فأحرق الطلاء عن السطح" | "سقط المطر على اللوح في الأسبوع السابق للحام فترك ثقوبًا" | "اندماج شديد العمق بين جدارين سميكين من التيوب المربع"
q3: "يحبس مياه المطر في الأخدود فيصدأ الإطار أسرع في الخارج" | "يجعل خط اللحام أضيق ويضر بالمظهر فقط دون المتانة" | "يترك نتوءًا صغيرًا مرتفعًا يزيد صلابة الوصلة دون ضرر"
q4: "تغطيته بمعجون إيبوكسي خارجي سميك ودهان لامع لمنع تسرب المطر" | "تعليق وزن صغير أسفل الدرابزين لملاحظة اتساع الشق" | "تعليم الشق بالطباشير وفحصه مجددًا بعد المطر التالي"
q5: "وجود ثقوب إبرية ظاهرة أو طرطشة دائرية كثيفة أعلى سطح الخط" | "تقشّر رقائق الدهان السميكة على الحواف الخارجية" | "سقوط لسان المزلاج بسلاسة داخل حلقته"
Why: P1; Arabic versions of S44.

### S46: metal-why-metal-rusts.en.json, quiz q2–q5 wrong options (q1 passes)
Problem: P1
Old text:
q2 (ans 2; wrong 0,1,3): "Top sunlight softens lower paint coats faster than shaded upper side walls" | "Winter frost expands solid flat caps upward away from internal welds" | "Gravity pulls loose silver zinc coatings straight out through top joints"
q3 (ans 0; wrong 1,2,3): "Thin dry powdery orange flash rust resting atop clean newly sawn stock" | "Light silver mottling visible naturally on outdoor galvanised fence rail" | "Faint dusty cobwebs gathered softly around painted flat corner hinges"
q4 (ans 3; wrong 0,1,2): "Sharp edges draw moisture inward from surrounding dry indoor concrete floors" | "Paint dries faster in deep hollow corners than along sunny flat strips" | "Weld slag dissolves ordinary primer exclusively beside right-angle edges"
q5 (ans 1; wrong 0,2,3): "Brush off loose outer flakes and seal the holes neatly with gloss paint" | "Wrap black insulating tape firmly around the base to block garden rain" | "Leave it unchanged until paint peels higher up beside the top rail cap"
New text:
q2: "Strong sunlight on the top softens lower paint coats faster than shaded upper walls" | "Frost pushes the top cap upward and breaks the internal weld" | "Rainwater washes the protective zinc coating down inside the wall"
q3: "Thin dry powdery orange flash rust on freshly sawn clean stock" | "Light silver mottling on an outdoor galvanised fence rail" | "Dark swollen rust scale lifting the paint along the bottom edge of a gate"
q4: "Sharp square corners pull moisture upward out of the dry concrete floor beneath them" | "Paint dries faster in deep hollow corners than along sunny flat strips" | "Weld slag dissolves primer only beside right-angle edges"
q5: "Brush off the loose outer flakes and seal the holes neatly with thick gloss paint" | "Wrap black insulating tape firmly around the base plate to block garden rain" | "Leave it unchanged until the paint peels higher up beside the top rail cap"
Why: P1; plausible rust misconceptions; q1 kept as its four options are all plausible conditions.

### S47: metal-why-metal-rusts.ar.json, quiz q2–q5 wrong options
Problem: P1
Old text:
q2 (ans 2; wrong 0,1,3): "لأن شمس القمة تليّن الدهان السفلي أسرع من الجدران العلوية المظللة" | "لأن صقيع الشتاء يرفع الأغطية الصلبة بعيدًا عن اللحامات الداخلية" | "لأن الجاذبية تسحب طبقة الزنك الفضية تدريجيًا خارج الوصلات العلوية"
q3 (ans 0; wrong 1,2,3): "غبار الصدأ البرتقالي الخفيف السطحي على حديد مقصوص حديثًا" | "البقع الفضية المطفأة الظاهرة طبيعيًا على السور المجلفن الخارجي" | "غبار ناعم وخيوط عنكبوت متجمعة بهدوء قرب مفصلات الزوايا المطلية"
q4 (ans 3; wrong 0,1,2): "لأن الحواف الحادة تسحب الرطوبة من الأرضية الإسمنتية الجافة المحيطة" | "لأن الدهان يجف أسرع داخل الزوايا العميقة مقارنة بالأسطح المشمسة" | "لأن خبث اللحام يذيب الأساس العادي حصرًا عند الحواف القائمة فقط"
q5 (ans 1; wrong 0,2,3): "فرك القشور الخارجية السائبة وإغلاق الثقوب بدهان خارجي لامع" | "لف شريط عازل أسود بإحكام حول القاعدة لمنع دخول مياه المطر" | "تركه كما هو حتى يتقشر الدهان صعودًا نحو غطاء القضيب العلوي"
New text:
q2: "شمس قوية على القمة تليّن الدهان السفلي أسرع من الجدران العلوية المظللة" | "الصقيع يدفع الغطاء العلوي للأعلى فيكسر اللحام الداخلي" | "مياه المطر تغسل طبقة الزنك الواقية إلى داخل الجدار"
q3: "صدأ برتقالي خفيف جاف على حديد نظيف مقصوص حديثًا" | "بقع فضية خفيفة طبيعية على سور مجلفن خارجي" | "قشور صدأ داكنة منتفخة ترفع الدهان على الحافة السفلية لبوابة"
q4: "الزوايا القائمة الحادة تسحب الرطوبة صعودًا من الأرضية الإسمنتية الجافة تحتها" | "الدهان يجف أسرع داخل الزوايا العميقة مقارنة بالأسطح المشمسة" | "خبث اللحام يذيب الأساس فقط عند الحواف القائمة"
q5: "فرك القشور الخارجية السائبة وإغلاق الثقوب بطبقة دهان خارجي لامع سميكة" | "لف شريط عازل أسود بإحكام حول القاعدة لمنع مياه المطر" | "تركه كما هو حتى يتقشر الدهان أعلى نحو غطاء القضيب العلوي"
Why: P1; Arabic versions of S46.

### S48: metal-manual-rust-cleaning.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "It strips healthy zinc galvanising off the back corners for brighter shine" | "It turns light powdery orange flash rust straight into a waterproof crust" | "It removes the need to place a drop sheet beneath flaking outdoor gates"
q2 (ans 2; wrong 0,1,3): "Ordinary wooden handles split faster when rubbed across bright steel rails" | "Carbon-steel wires melt lightly against stainless edges during hand strokes" | "Stainless brushes scrub off thick oil stains without needing any degreaser"
q3 (ans 0; wrong 1,2,3): "Aged coatings thicken sandpaper grit immediately until steel bends inward" | "Fine flaking pigment weakens bench vise springs positioned near the wall" | "Brushing dry paint voids warranties on brand-new plastic drop sheets"
q4 (ans 3; wrong 0,1,2): "Applying gloss enamel thinly across dry loose orange dust to lock it down" | "Washing dust straight into the garden soil bed using a high-pressure hose" | "Scrubbing hard with a stiff steel wire brush across healthy adjacent zinc"
q5 (ans 1; wrong 0,2,3): "When bare grey steel gleams cleanly beneath a single pass of fine sandpaper" | "When dry morning dew leaves faint pale orange dust on a flat outdoor hinge" | "When a stiff brush lifts small loose chips from one small painted corner"
New text:
q1: "It strips healthy zinc galvanising off the back corners to leave a brighter shine" | "It turns light powdery flash rust into a waterproof crust" | "It removes the need for a drop sheet beneath flaking gates"
q2: "Ordinary wooden brush handles split faster when rubbed along bright steel handrails outdoors" | "Carbon-steel wires melt against stainless edges during hand strokes" | "Stainless brushes scrub off thick oil without needing degreaser"
q3: "Aged paint layers clog the sandpaper so quickly that the steel itself bends inward under pressure" | "Fine flaking pigment weakens nearby bench vise springs" | "Dry brushing old paint voids the warranty on a new plastic drop sheet"
q4: "Brushing a thin coat of gloss enamel over the dry loose dust to lock it down tightly" | "Washing the dust into the garden soil with a high-pressure hose" | "Scrubbing hard with a stiff wire brush across healthy adjacent zinc"
q5: "When the bare grey steel shines cleanly after a single light pass with fine sandpaper" | "When morning dew leaves faint pale orange dust on a flat hinge" | "When a stiff brush lifts a few loose chips from one small painted corner"
Why: P1; plausible workmanship misconceptions; positions unchanged.

### S49: metal-manual-rust-cleaning.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "إزالة الجلفنة السليمة عن الزوايا الخلفية لمنح السطح لمعانًا موحدًا" | "تحويل غبار الصدأ البرتقالي الخفيف مباشرة إلى قشرة عازلة للماء" | "الاستغناء عن وضع غطاء أرضي أسفل البوابات الخارجية المتقشرة"
q2 (ans 2; wrong 0,1,3): "لأن المقابض الخشبية العادية تتشقق أسرع فوق القضبان الفولاذية اللامعة" | "لأن أسلاك الحديد تذوب بخفة عند احتكاكها بحواف الستانلس الباردة" | "لأن فرش الستانلس تزيل الزيوت الثقيلة دون الحاجة لمزيل شحوم"
q3 (ans 0; wrong 1,2,3): "تزيد الطلاءات القديمة سماكة ورق الصنفرة حتى تنثني الصفيحة للداخل" | "تضعف الرقائق الجافة نوابض ملزمة الطاولة المثبتة قرب الجدار" | "يلغي تنظيف الدهان الجاف ضمان الأغطية البلاستيكية الجديدة فورًا"
q4 (ans 3; wrong 0,1,2): "دهان طبقة لامعة رقيقة فوق غبار الصدأ الجاف لتثبيته في مكانه" | "غسل الغبار مباشرة نحو تربة الحديقة باستخدام خرطوم ماء عالي الضغط" | "فرك طبقة الجلفنة السليمة المجاورة بقوة باستخدام فرشاة حديد خشنة"
q5 (ans 1; wrong 0,2,3): "عندما يلمع الحديد الرمادي النظيف بعد تمريرة واحدة من الصنفرة الناعمة" | "عندما يترك الندى الصباحي غبارًا برتقاليًا خفيفًا فوق مفصلة مسطحة" | "عندما ترفع الفرشاة الصلبة رقائق سائبة صغيرة من زاوية مطلية واحدة"
New text:
q1: "إزالة الجلفنة السليمة عن الزوايا الخلفية لإعطاء السطح لمعانًا أنظف" | "تحويل الصدأ السطحي الخفيف إلى قشرة عازلة للماء" | "الاستغناء عن الغطاء الأرضي أسفل البوابات المتقشرة"
q2: "المقابض الخشبية العادية تتشقق أسرع عند حك الدرابزين الفولاذي اللامع" | "أسلاك الحديد تذوب عند احتكاكها بحواف الستانلس" | "فرش الستانلس تزيل الزيوت الثقيلة بلا مزيل شحوم"
q3: "الطلاءات القديمة تسد ورق الصنفرة سريعًا حتى تنثني الصفيحة الفولاذية نفسها تحت الضغط" | "الرقائق الجافة تضعف نوابض ملزمة الطاولة القريبة من الجدار" | "تنظيف الدهان الجاف يلغي ضمان الغطاء البلاستيكي الجديد"
q4: "دهان طبقة رقيقة من الورنيش اللامع فوق الغبار السائب لتثبيته بإحكام" | "غسل الغبار إلى تربة الحديقة بخرطوم ماء عالي الضغط" | "فرك طبقة الجلفنة السليمة المجاورة بفرشاة حديد خشنة"
q5: "عندما يلمع الحديد الرمادي النظيف بعد تمريرة خفيفة واحدة بصنفرة ناعمة" | "عندما يترك الندى الصباحي غبارًا برتقاليًا خفيفًا على مفصلة مسطحة" | "عندما تزيل فرشاة صلبة رقائق قليلة من زاوية مطلية صغيرة"
Why: P1; Arabic versions of S48.

### S50: metal-primer-paint-basics.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "New factory steel stays slightly softer until sunlight warms its surface up" | "Mill scale absorbs ordinary gloss pigments too deeply into solid walls" | "Bare grey surfaces need a thick coat of sand mixed underneath fresh primer"
q2 (ans 2; wrong 0,1,3): "Brushing topcoat steadily across vertical rails during calm shaded weather" | "Wiping clean grease marks away gently with a dry lint-free cotton rag first" | "Allowing wet morning condensation to evaporate completely before coating starts"
q3 (ans 0; wrong 1,2,3): "Exposed primer turns strongly magnetic and pulls iron filings toward gates" | "Sunlight shrinks dried primer violently until hollow square tubes buckle in" | "Primer only cures properly once coated underneath heavy dark rust scale"
q4 (ans 3; wrong 0,1,2): "Stuff them tightly together inside a sealed plastic bag beside the bench" | "Tuck them neatly beneath wooden stairs inside a dry indoor broom cupboard" | "Stack them inside an open cardboard box directly under the workshop lights"
q5 (ans 1; wrong 0,2,3): "By guessing that all outdoor paints dry uniformly after brief warm breezes" | "By smelling whether the sealed metal lid feels cool under morning shade" | "From leftover dried paint drips along the outer lip of an old workshop brush"
New text:
q1: "New factory steel stays slightly softer until direct sunlight warms its surface up" | "Mill scale absorbs gloss pigments so deeply that the coat looks patchy" | "Bare grey steel needs a coarse sand layer brushed on under primer"
q2: "Brushing the topcoat steadily across vertical rails during calm shaded weather so it levels evenly" | "Wiping light grease away with a dry lint-free cotton rag first" | "Letting morning condensation evaporate completely before coating starts"
q3: "Exposed primer turns strongly magnetic and pulls loose iron filings toward the gate" | "Sunlight dries primer so hard that hollow square tubes buckle inward" | "Primer only cures fully when covered with a layer of dark rust scale"
q4: "Fold them tightly together inside a sealed plastic bag right beside the workbench" | "Tuck them under wooden stairs in a dry indoor cupboard" | "Pile them in an open cardboard box under the workshop lights"
q5: "By assuming all outdoor paints dry at the same rate in a warm breeze" | "By feeling whether the closed metal lid is cool in morning shade" | "From dried paint drips on the rim of an old workshop brush"
Why: P1; plausible painting misconceptions; positions unchanged.

### S51: metal-primer-paint-basics.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "لأن الفولاذ الجديد يبقى أكثر ليونة حتى تسخّن أشعة الشمس سطحه" | "لأن قشرة المصنع تمتص الأصباغ اللامعة بعمق شديد داخل الجدار" | "لأن السطح الرمادي يحتاج خلط طبقة رمل ناعم تحت الأساس الجديد"
q2 (ans 2; wrong 0,1,3): "استعمال الطلاء النهائي بسلاسة على القضبان العمودية في جو مظلل" | "مسح آثار الدهون الخفيفة برفق باستخدام خرقة قطنية جافة ونظيفة" | "انتظار تبخر الندى الصباحي تمامًا عن السطح قبل بدء التغطية"
q3 (ans 0; wrong 1,2,3): "لأن الأساس المكشوف يصبح مغناطيسيًا ويجذب برادة الحديد للبوابات" | "لأن الشمس تقلّص الأساس الجاف بشدة حتى تنحني التيوبات المجوفة" | "لأن الأساس لا يجف جيدًا إلا بعد تغطيته بقشور صدأ داكنة سميكة"
q4 (ans 3; wrong 0,1,2): "حشرها معًا بإحكام داخل كيس بلاستيكي مغلق بجانب طاولة العمل" | "تخزينها مرتبة أسفل الدرج الخشبي داخل خزانة داخلية جافة" | "تكديسها داخل صندوق كرتوني مفتوح مباشرة تحت مصابيح الورشة"
q5 (ans 1; wrong 0,2,3): "بتخمين أن كل الدهانات الخارجية تجف بالمدة نفسها مع النسيم الدافئ" | "بتحسس برودة غطاء العبوة المعدنية المغلق تحت ظل الصباح الباكر" | "من بقايا قطرات الدهان الجافة على طرف فرشاة ورشة قديمة"
New text:
q1: "لأن الفولاذ الجديد يبقى ألين قليلًا حتى تسخّن شمس الظهيرة سطحه" | "لأن قشرة المصنع تمتص الأصباغ اللامعة فيبدو الطلاء غير منتظم" | "لأن السطح الرمادي يحتاج طبقة رمل خشنة تُفرش تحت الأساس"
q2: "استعمال الطلاء النهائي بانتظام على القضبان العمودية في جو مظلل هادئ ليستوي" | "مسح الدهون الخفيفة بخرقة قطنية جافة خالية من الوبر أولًا" | "ترك ندى الصباح يتبخر تمامًا قبل بدء الطلاء"
q3: "لأن الأساس المكشوف يصبح مغناطيسيًا ويجذب برادة الحديد نحو البوابة" | "لأن الشمس تجفف الأساس حتى تنحني التيوبات المربعة المجوفة للداخل" | "لأن الأساس لا يجف تمامًا إلا تحت طبقة من قشور الصدأ الداكنة"
q4: "طيّها معًا بإحكام داخل كيس بلاستيكي مغلق قرب طاولة العمل" | "تخزينها تحت الدرج الخشبي في خزانة داخلية جافة" | "تكديسها في صندوق كرتوني مفتوح تحت مصابيح الورشة"
q5: "بتخمين أن جميع الدهانات الخارجية تجف بالمعدل نفسه في نسيم دافئ" | "بتحسس برودة غطاء العبوة المعدني المغلق في ظل الصباح" | "من قطرات الدهان الجافة على حافة فرشاة قديمة"
Why: P1; Arabic versions of S50.

### S52: metal-tapping-threading-basics.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "The hole produces stronger coarse crests that resist vibration permanently" | "The cutting fluid turns thicker and lifts chips out twice as cleanly" | "The finished bolt spins freely without gripping the steel side walls"
q2 (ans 2; wrong 0,1,3): "To enlarge the pilot mouth so thick gloss paint fits smoothly inside" | "To cool the hardened shank down with fresh dry shop air between turns" | "To convert a coarse metric profile gently into a fine pitch groove"
q3 (ans 0; wrong 1,2,3): "Faster assembly by hand when threads hold thick coats of outdoor dirt" | "Wider gap tolerances that let imperial nuts fit straight on metric bolts" | "Deeper grooves that prevent brittle tool-steel taps from ever snapping"
q4 (ans 3; wrong 0,1,2): "Switch to a longer lever wrench and push steadily past the tight spot" | "Strike the bolt head squarely with a hammer to clear paint dust away" | "Apply extra thread-locking glue so the fastener holds despite the drag"
q5 (ans 1; wrong 0,2,3): "Comparing the bare bolt shaft roughly beside random loose drill bits" | "Estimating the width from a nearby finished hole holding painted wood" | "Asking a hardware shop counter clerk to guess without measuring pitch"
New text:
q1: "The hole forms stronger, tighter threads that resist vibration better in service" | "The cutting fluid turns thicker and carries chips out faster" | "The tap cuts smaller threads so the bolt spins freely in the hole"
q2: "To widen the mouth of the hole so thick gloss paint fits inside smoothly later" | "To cool the hardened tap shank with fresh shop air between turns" | "To turn a coarse metric thread gradually into a fine pitch"
q3: "Faster assembly by hand even when the threads are clogged with thick outdoor dirt" | "Wider tolerances that let imperial nuts fit onto metric bolts" | "Deeper grooves that stop hard taps from snapping during tapping"
q4: "Switch to a longer lever wrench and push steadily past the tight, binding spot" | "Tap the bolt head with a hammer to knock loose paint dust away" | "Add extra thread-locking glue so the bolt holds despite the drag"
q5: "Comparing the bare bolt shaft roughly beside loose drill bits on the bench" | "Estimating the size from a nearby hole that once held painted wood" | "Asking a shop clerk to guess without measuring the thread pitch"
Why: P1; plausible tapping misconceptions; positions unchanged.

### S53: metal-tapping-threading-basics.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "يشكّل الثقب أسنانًا خشنة أقوى تقاوم الاهتزاز لفترات طويلة" | "يصبح زيت التقطيع أكثف ويطرد الرقائق المعدنية بنظافة أسرع" | "يدور البرغي النهائي بحرية كاملة دون أي تماسك مع الجدار"
q2 (ans 2; wrong 0,1,3): "لتوسيع فم الثقب كي تتسع له طبقة الطلاء السميكة لاحقًا" | "لتبريد ساق الذكر المقسّاة بهواء الورشة بين كل لفة وأخرى" | "لتحويل السن المتري الخشن تدريجيًا إلى أخدود ناعم دقيق"
q3 (ans 0; wrong 1,2,3): "سرعة أعلى في الربط اليدوي رغم وجود أوساخ أو دهان سميك" | "تفاوت أوسع يسمح لصواميل البوصة بالركوب فوق البراغي المترية" | "أخاديد أعمق تمنع ذكور الفولاذ المقسّى من الانكسار نهائيًا"
q4 (ans 3; wrong 0,1,2): "استعمال مفتاح أطول لرفع العزم وتجاوز النقطة الثقيلة بثبات" | "طرق رأس البرغي باستقامة بالمطرقة لتفريغ غبار الدهان داخله" | "إضافة مادة تثبيت للأسنان كي يبقى البرغي محكمًا رغم الشد"
q5 (ans 1; wrong 0,2,3): "مقارنة جسم البرغي تقريبًا بجانب ريش ثقب متفرقة على الطاولة" | "تقدير العرض من ثقب قديم قريب يمسك قطعة خشب مطلية سابقًا" | "الاعتماد على تخمين البائع في المتجر دون قياس خطوة السن"
New text:
q1: "يشكّل الثقب أسنانًا أقوى وأضيق تقاوم الاهتزاز أكثر عند الاستخدام" | "يصبح زيت التقطيع أكثف ويطرد الرقائق أسرع" | "يقطع الذكر أسنانًا أصغر فيدور البرغي بحرية داخل الثقب"
q2: "لتوسيع فم الثقب حتى تتسع له طبقة الطلاء السميكة لاحقًا بسهولة" | "لتبريد ساق الذكر المقسّاة بهواء الورشة بين اللفات" | "لتحويل السن المتري الخشن تدريجيًا إلى خطوة ناعمة"
q3: "سرعة أعلى في الربط اليدوي حتى عندما تنسد الأسنان بأوساخ أو دهان سميك" | "تفاوت أوسع يسمح لصواميل البوصة بالركوب على البراغي المترية" | "أخاديد أعمق تمنع الذكور الصلبة من الانكسار أثناء التسنين"
q4: "استعمال مفتاح أطول ودفع البرغي بثبات بعد النقطة الثقيلة الملتصقة" | "طرق رأس البرغي بمطرقة لإزالة غبار الدهان العالق" | "إضافة مادة تثبيت إضافية ليبقى البرغي محكمًا رغم المقاومة"
q5: "مقارنة جسم البرغي ببساطة مع ريش ثقب متفرقة على الطاولة" | "تقدير المقاس من ثقب قريب كان يمسك خشبًا مطليًا" | "سؤال بائع المتجر أن يخمّن دون قياس خطوة السن"
Why: P1; Arabic versions of S52; q1 correct option already fixed in S2? no (q1 correct unaffected). Good.

## Quiz option drafts (P1) — lessons 16–20

### S54: metal-bolts-rivets-anchors.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "A heavy masonry wedge expansion anchor driven into the hollow seam" | "A loose through-bolt tightened without rear wrench access behind" | "An uncoated coarse wood screw driven straight through thin sheet"
q2 (ans 2; wrong 0,1,3): "They convert standard coarse bolts smoothly into fine-pitch joints" | "They block stray electrical currents completely inside steel frames" | "They seal hollow tube tops firmly against winter rainwater leaks"
q3 (ans 0; wrong 1,2,3): "Thermal softening that shrinks hex nuts until bolts spin loose" | "Rapid cracking inside the plastic collar of blind rivet tools" | "Magnetisation that pulls fine metal dust straight onto the bolt"
q4 (ans 3; wrong 0,1,2): "Mortar joints repel stainless steel washers during wet winter months" | "Expansion sleeves bend sideways and permanently strip metric thread pitch" | "Wedge anchors only expand inside hollow thin-walled box tubing"
q5 (ans 1; wrong 0,2,3): "It seals the entire hollow post interior firmly against rainwater" | "It doubles the shear strength of an ordinary thin blind pop rivet" | "It removes the need to match thread pitch before finger tightening"
New text:
q1: "A heavy masonry wedge expansion anchor driven into the narrow hollow trim seam" | "A through-bolt tightened from the front without rear access" | "An uncoated wood screw driven straight through the thin sheets"
q2: "They convert standard coarse bolts gradually into finer-pitch threaded joints" | "They stop stray electrical currents from flowing through steel frames" | "They seal open tube tops against winter rainwater"
q3: "Heat from sunlight softens the nuts until the bolts spin loose" | "Plastic collars on pop rivet tools crack quickly in salt air" | "The bolts become magnetic and pull fine metal dust onto themselves"
q4: "Mortar joints push stainless washers out of place during wet winter months" | "Expansion sleeves bend sideways and strip the anchor's thread" | "Wedge anchors only open properly inside hollow thin-walled tube"
q5: "It seals the hollow interior of the gatepost firmly against driving rainwater" | "It doubles the shear strength of a thin pop rivet" | "It removes the need to match thread pitch before tightening"
Why: P1; plausible fastener/wall-anchor misconceptions; positions unchanged.

### S55: metal-bolts-rivets-anchors.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "مسمار تمدد خرساني ثقيل يُدق داخل الفاصل المجوف بين اللوحين" | "برغي نافذ عادي يُدار دون إمكانية مسك الصامولة من الخلف" | "برغي خشب خشن غير مطلي يُربط بقوة عبر الصاج الرقيق"
q2 (ans 2; wrong 0,1,3): "لتحويل البراغي الخشنة القياسية تدريجيًا إلى وصلات ناعمة" | "لمنع مرور التيار الكهربائي كليًا داخل الهياكل الفولاذية" | "لإغلاق أطراف التيوبات المجوفة تمامًا ضد تسرب مياه المطر"
q3 (ans 0; wrong 1,2,3): "تليين حراري يقلّص الصواميل حتى تنفك البراغي وحدها" | "تشقق مفاجئ داخل الياقة البلاستيكية لأداة شد البرشام" | "تمغنط يجذب برادة الحديد الناعمة نحو رأس البرغي فورًا"
q4 (ans 3; wrong 0,1,2): "لأن فواصل المونة تطرد حلقات الستانلس خلال أمطار الشتاء" | "لأن الجلبة تنحني جانبًا وتتلف خطوة السن المتري للبرغي" | "لأن مسامير التمدد تتوسع داخل التيوبات المربعة الرقيقة فقط"
q5 (ans 1; wrong 0,2,3): "تغلق كامل تجويف العمود الداخلي ضد تجمع مياه الأمطار" | "تضاعف قوة القص الجانبي لمسمار البرشام الأعمى الرفيع" | "تُلغي الحاجة لمطابقة خطوة السن قبل الشد اليدوي الأولي"
New text:
q1: "مسمار تمدد خرساني ثقيل يُدق في الفاصل المجوف الضيق بين الشريحتين" | "برغي نافذ يُدار من الأمام دون الوصول إلى الخلف" | "برغي خشب غير مطلي يُدق مباشرة عبر الصفيحتين الرقيقتين"
q2: "لتحويل البراغي الخشنة القياسية تدريجيًا إلى وصلات بأسنان ناعمة" | "لمنع التيار الكهربائي الشارد من المرور في الهياكل الفولاذية" | "لإغلاق قمم التيوبات المفتوحة ضد مياه المطر"
q3: "حرارة الشمس تلين الصواميل حتى تنفك البراغي وحدها" | "الياقات البلاستيكية لأدوات البرشام تتشقق سريعًا في الهواء المالح" | "البراغي تتمغنط فتسحب برادة الحديد الدقيقة إليها"
q4: "فواصل المونة تطرد حلقات الستانلس عن موضعها في أشهر الشتاء المطيرة" | "جلب التمدد تنحني جانبًا فتتلف سن المسمار" | "مسامير التمدد لا تتوسع إلا داخل التيوبات الرقيقة المجوفة"
q5: "تغلق التجويف الداخلي لعمود البوابة بإحكام ضد مياه المطر" | "تضاعف قوة القص لمسمار البرشام الرفيع" | "تلغي الحاجة لمطابقة خطوة السن قبل الشد"
Why: P1; Arabic versions of S54.

### S56: metal-squaring-diagonals-frames.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Thick mill scale changed the tape measure hook tension between measurements" | "Hollow box tubing naturally shrinks shorter along its lower horizontal edge" | "Short corner welds pull steel straight inward only on sunny warm days"
q2 (ans 2; wrong 0,1,3): "All four corner edges feel smooth and free of sharp sawing burrs" | "A short try square touches nicely inside the bottom left corner alone" | "Each rail sits coated evenly in matte grey anti-rust primer paint"
q3 (ans 0; wrong 1,2,3): "Trim one long steel side shorter straight away before checking twist" | "Flip the entire frame upside down so gravity levels both sides evenly" | "Paint the shorter corner first so thicker coats even out the length"
q4 (ans 3; wrong 0,1,2): "Wrong hook thickness on the sliding tip of a standard tape measure" | "Mismatched coarse versus fine pitch inside solid threaded bolts" | "Pinched kerf loss inside an unfinished hacksaw cut along flat bar"
q5 (ans 1; wrong 0,2,3): "Outdoor sunlight shifts straight brick piers wider during cool evenings" | "Standard hinge bolts expand faster against painted brick mortar lines" | "Masonry walls always mirror exact factory rectangular steel dimensions"
New text:
q1: "Thick mill scale on the tube changed the tape measure hook tension between readings" | "Hollow tubing shrinks shorter along its lower horizontal edge as it cools" | "Short corner welds pull steel inward only on sunny warm days"
q2: "All four corner edges feel smooth and completely free of sharp sawing burrs" | "A short try square fits neatly inside the bottom left corner alone" | "Each rail is coated evenly with matte grey anti-rust primer"
q3: "Trim one long steel side shorter straight away before you check for any twist" | "Flip the whole frame upside down so gravity levels both sides" | "Paint the shorter corner first so thicker paint evens out the length"
q4: "Wrong hook thickness on the sliding tip of the tape measure used for both spans" | "Mismatched coarse and fine pitch inside solid threaded bolts" | "Pinched kerf loss inside an unfinished hacksaw cut in flat bar"
q5: "Outdoor sunlight shifts straight brick piers slightly wider during cool evenings" | "Hinge bolts expand faster against painted brick mortar lines" | "Masonry walls always mirror exact factory rectangular steel sizes"
Why: P1; plausible geometry/measuring misconceptions; positions unchanged.

### S57: metal-squaring-diagonals-frames.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "غيّرت قشرة المصنع شد خطاف شريط القياس بين القراءات" | "التيوب المجوف ينكمش بطبيعته على الضلع الأفقي السفلي" | "نقاط التثبيت تسحب الحديد للداخل في الأيام المشمسة فقط"
q2 (ans 2; wrong 0,1,3): "نعومة الزوايا الأربع وخلوها التام من رايش النشر الحاد" | "تطابق زاوية تربيع قصيرة داخل الزاوية السفلية اليسرى وحدها" | "تغطية جميع القضبان بطبقة منتظمة من أساس رمادي مطفأ"
q3 (ans 0; wrong 1,2,3): "تقصير أحد الضلعين الطويلين فورًا قبل التحقق من الالتواء" | "قلب الإطار كليًا لتستوي الزاويتان بفعل الجاذبية الأرضية" | "دهان الزاوية الأقصر أولًا لتعوّض السماكة فرق الطول البسيط"
q4 (ans 3; wrong 0,1,2): "سماكة خطاف شريط القياس المنزلق عند الطرف الخارجي" | "اختلاف الخطوة الخشنة والناعمة داخل البراغي المصمتة" | "خسارة عرض أثر النشر داخل قطع غير مكتمل في خوصة حديد"
q5 (ans 1; wrong 0,2,3): "لأن شمس النهار توسّع الأعمدة الحجرية أكثر في المساء البارد" | "لأن براغي المفصلات تتمدد أسرع مقابل مونة الطوب المطلية" | "لأن جدران البناء تطابق دائمًا مقاسات الفولاذ القياسية"
New text:
q1: "قشرة المصنع السميكة غيّرت شد خطاف القياس بين القراءتين" | "التيوب المجوف ينكمش أقصر على ضلعه الأفقي السفلي عند تبريده" | "نقاط التثبيت تسحب الحديد للداخل في الأيام المشمسة الدافئة فقط"
q2: "نعومة الزوايا الأربع وخلوها تمامًا من رايش النشر الحاد" | "زاوية تربيع قصيرة تنطبق جيدًا داخل الزاوية السفلية اليسرى وحدها" | "طلاء جميع القضبان بطبقة منتظمة من أساس رمادي مطفأ"
q3: "تقصير أحد الضلعين الطويلين فورًا قبل التحقق من وجود أي التواء" | "قلب الإطار كليًا فتستوي الجانبان بفعل الجاذبية" | "دهان الزاوية الأقصر أولًا لتغطي السماكة الزائدة فرق الطول"
q4: "سماكة الخطاف الخاطئة في طرف شريط القياس المستخدم للقطرين" | "اختلاف الخطوة الخشنة والناعمة داخل البراغي المصمتة" | "خسارة أثر النشر في قطع غير مكتمل بخوصة الحديد"
q5: "شمس النهار توسّع الأعمدة الحجرية المستقيمة قليلًا في المساء البارد" | "براغي المفصلات تتمدد أسرع فوق مونة الطوب المطلية" | "جدران البناء تطابق دائمًا مقاسات الفولاذ المصنعية بدقة"
Why: P1; Arabic versions of S56.

### S58: metal-abrasive-discs-selection.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Flat contact dulls the steel centre ring and loosens side handles quickly" | "Side rubbing transfers mild steel paint marks straight across clean bench tops" | "Side contact lowers grinder motor speed until the wheel melts gently away"
q2 (ans 2; wrong 0,1,3): "A twisted-knot steel wire cup wheel built for peeling heavy crusted paint" | "A narrow thin flat cut-off disc rated strictly for straight slicing work" | "A coarse dry hand bastard file clamped tightly inside a bench vise"
q3 (ans 0; wrong 1,2,3): "Mild steel dust permanently softens the protective metal flange on grinders" | "Stainless discs fit only wider electric plugs found inside commercial bays" | "Sharing discs drops motor torque sharply during outdoor handrail repairs"
q4 (ans 3; wrong 0,1,2): "That the wheel speed sits lower so motor brushes run noticeably cooler" | "That both ratings stay ignored whenever working on light thin aluminium" | "That the disc expiry code sits underneath the thick heavy locking washer"
q5 (ans 1; wrong 0,2,3): "Mount it briefly behind a dry cloth rag to hear whether vibration appears" | "Dip the chipped rim quickly into clean tap water to smooth minor flaking" | "Save it exclusively for light edge work on thin painted outdoor brackets"
New text:
q1: "Flat sideways contact dulls the steel centre ring and loosens the side handle quickly" | "Side rubbing transfers dark mild steel marks across the bench top" | "Side contact lowers motor speed until the wheel melts away"
q2: "A twisted-knot steel wire cup wheel built for peeling heavy crusted paint off flat work" | "A thin flat cut-off disc rated only for straight slicing" | "A coarse hand file clamped tightly in a bench vise"
q3: "Mild steel dust permanently softens the protective metal flange that holds the grinder disc" | "Stainless discs fit only wider electric plugs in commercial workshops" | "Sharing discs drops motor torque sharply during handrail repairs"
q4: "That the wheel speed sits lower so the motor brushes run noticeably cooler inside" | "That both ratings can be ignored when cutting light thin aluminium" | "That the expiry code stays hidden under the heavy locking washer"
q5: "Mount it briefly behind a dry cloth rag to listen carefully for unusual vibration" | "Dip the chipped rim in clean water to smooth minor flaking" | "Save it for light edge work on thin painted outdoor brackets"
Why: P1; plausible abrasive-wheel misconceptions.

### S59: metal-abrasive-discs-selection.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "لأن التلامس الجانبي يبلي الحلقة المعدنية ويفك المقبض سريعًا" | "لأن الاحتكاك الجانبي يطبع آثار طلاء الحديد فوق طاولة العمل" | "لأن التلامس الجانبي يخفض سرعة المحرك حتى يذوب القرص بهدوء"
q2 (ans 2; wrong 0,1,3): "فرشاة قدح سلكية مضفورة مخصصة لتقشير طبقات الدهان السميكة" | "قرص قص رفيع مسطح مخصص حصرًا لعمليات الشق المستقيم" | "مبرد يدوي خشن مسطح مثبّت بإحكام داخل ملزمة الطاولة"
q3 (ans 0; wrong 1,2,3): "لأن غبار الحديد يلين الفلنجة المعدنية الحاملة للقرص سريعًا" | "لأن أقراص الستانلس لا تركب إلا على قوابس كهربائية كبيرة" | "لأن مشاركة الأقراص تخفض عزم المحرك أثناء ترميم الدرابزين"
q4 (ans 3; wrong 0,1,2): "أن تكون سرعة القرص أقل لتبقى فرش المحرك أبرد أثناء العمل" | "أن يُتجاهل التصنيفان معًا عند تجهيز ألواح الألمنيوم الخفيف" | "أن يختبئ تاريخ الصلاحية أسفل صامولة الربط المعدنية الثقيلة"
q5 (ans 1; wrong 0,2,3): "تركيبه لحظيًا خلف خرقة جافة لسماع وجود اهتزاز غير طبيعي" | "غمس حافته المثلومة في ماء نظيف لتنعيم التشققات السطحية" | "تخصيصه فقط لتنظيف الزوايا الخفيفة في الحوامل المطلية"
New text:
q1: "التلامس الجانبي المسطح يبلي الحلقة المعدنية ويفك المقبض سريعًا" | "الاحتكاك الجانبي يطبع آثار الحديد الداكنة فوق طاولة العمل" | "التلامس الجانبي يخفض سرعة المحرك حتى يذوب القرص"
q2: "فرشاة قدح سلكية مضفورة مخصصة لتقشير طبقات الدهان السميكة عن الأسطح" | "قرص قص رفيع مسطح مخصص للشق المستقيم فقط" | "مبرد يدوي خشن مثبت بإحكام داخل ملزمة الطاولة"
q3: "غبار الحديد العادي يلين الفلنجة المعدنية الحاملة للقرص بمرور الوقت" | "أقراص الستانلس لا تركب إلا على قوابس كهربائية كبيرة في الورش" | "مشاركة الأقراص تخفض عزم المحرك أثناء ترميم الدرابزين"
q4: "أن تكون سرعة القرص أقل لتبقى فرش المحرك أبرد بشكل ملحوظ" | "أن يُتجاهل التصنيفان عند تجهيز ألواح الألمنيوم الخفيفة" | "أن يختبئ تاريخ الصلاحية أسفل صامولة الربط الثقيلة"
q5: "تركيبه لحظيًا خلف خرقة جافة لسماع أي اهتزاز غير طبيعي" | "غمس حافته المثلومة في ماء نظيف لتنعيم التشققات" | "تخصيصه لتنظيف الزوايا الخفيفة في الحوامل المطلية"
Why: P1; Arabic versions of S58.

### S60: metal-joint-prep-fitup.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "An end-to-end butt joint sitting inside one continuous straight line" | "A parallel edge joint stacked tightly side by side on sheet flanges" | "An overlapping lap joint hidden behind two wide bent steel gussets"
q2 (ans 2; wrong 0,1,3): "Sunlight shrinks the outer overlapping edge until corner bolts snap loose" | "Air movement inside tight plates melts anti-rust zinc primer away fast" | "Two flat overlapping surfaces lose all magnetic pull across damp winters"
q3 (ans 0; wrong 1,2,3): "Bare bright steel corners keep measuring tapes reading half a scale lighter" | "Removing scale widens hollow square tubes to accept larger lock nuts" | "Clean edges allow workers to skip eye protection during finishing tasks"
q4 (ans 3; wrong 0,1,2): "Joint strength increases steadily because thicker filler cools slower" | "Frame diagonals square up automatically without measuring corner spans" | "Thin mill scale fuses neatly into bright rust-proof stainless edges"
q5 (ans 1; wrong 0,2,3): "Both outer tube faces sit cleanly flush along one dry wooden trestle" | "Matched diagonals measure identically from identical outer corners" | "Light chamfer bevels ease sharp burrs neatly along safe outer rims"
New text:
q1: "An end-to-end butt joint sitting inside one continuous straight flat line of rail" | "A parallel edge joint stacked side by side on sheet flanges" | "An overlapping lap joint hidden behind two wide gussets"
q2: "Sunlight shrinks the outer overlapping edge until the corner bolts snap loose" | "Air moving between tight plates melts zinc primer away fast" | "Two flat overlapping surfaces lose their magnetic pull across damp winters"
q3: "Bare bright steel corners make a measuring tape read half of a scale lighter than usual" | "Removing scale widens hollow square tubes to take larger lock nuts" | "Clean edges let workers skip eye protection during finishing tasks"
q4: "Joint strength increases steadily because thicker filler metal takes longer to cool down" | "Frame diagonals square up automatically without measuring the corner spans" | "Thin mill scale fuses neatly into bright rust-proof stainless edges"
q5: "Both outer tube faces sit cleanly flush along one dry wooden workbench trestle" | "Matched diagonals measure the same from identical outer corners" | "Light chamfer bevels ease sharp burrs along the outer rims"
Why: P1; plausible joint-fit misconceptions.

### S61: metal-joint-prep-fitup.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "وصلة تناكب مستقيمة تجمع طرفين على خط واحد متصل" | "وصلة حافة متوازية تجمع شريحتي صاج جنبًا إلى جنب" | "وصلة تراكب مخفية خلف صفيحتي تقوية عريضتين"
q2 (ans 2; wrong 0,1,3): "انكماش الحافة المتراكبة بالشمس حتى تنكسر براغي الزاوية" | "ذوبان أساس الزنك بسرعة بفعل مرور الهواء داخل الفاصل الضيق" | "فقدان السطحين المتراكبين لكل جذب مغناطيسي خلال الشتاء"
q3 (ans 0; wrong 1,2,3): "لأن الفولاذ اللامع يجعل شريط القياس يقرأ سماكة أقل دقة" | "لأن إزالة القشور توسع التيوب المربع لاستقبال صواميل أكبر" | "لأن الحواف النظيفة تسمح بالعمل دون نظارات سلامة"
q4 (ans 3; wrong 0,1,2): "تزداد قوة الوصلة تدريجيًا لأن الملء السميك يبرد ببطء" | "تتعدل أقطار الإطار تلقائيًا دون الحاجة لقياس الزوايا" | "تتحول قشرة المصنع الرقيقة إلى حافة ستانلس مقاومة للصدأ"
q5 (ans 1; wrong 0,2,3): "استقرار وجهي التيوب بنظافة فوق حامل خشبي مستوٍ" | "تساوي قياسي القطرين من الزوايا الخارجية المتماثلة" | "شطف خفيف ناعم يزيل الرايش الحاد من الحواف الخارجية"
New text:
q1: "وصلة تناكب مستقيمة تجمع طرفين على امتداد خط قضيب واحد متصل" | "وصلة حافة متوازية تجمع شريحتي صاج متجاورتين" | "وصلة تراكب مخفية خلف صفيحتي تقوية عريضتين"
q2: "الشمس تقلّص الحافة المتراكبة الخارجية حتى تنكسر براغي الزاوية" | "الهواء المتحرك بين الصفيحتين يذيب أساس الزنك سريعًا" | "السطحان المتراكبان يفقدان جذبهما المغناطيسي في الشتاء الرطب"
q3: "الفولاذ اللامع يجعل شريط القياس يقرأ أقل من سماكته الحقيقية" | "إزالة القشور توسع التيوب المربع لاستقبال صواميل أكبر" | "الحواف النظيفة تسمح بالعمل دون نظارات سلامة"
q4: "تزداد قوة الوصلة لأن الملء السميك يحتاج وقتًا أطول ليبرد" | "تتعدل أقطار الإطار تلقائيًا دون قياس الزوايا" | "قشرة المصنع الرقيقة تندمج إلى حافة ستانلس مقاومة للصدأ"
q5: "استقرار وجهي التيوب بنظافة فوق حامل خشبي للعمل" | "تساوي قياسي القطرين من الزوايا الخارجية المتماثلة" | "شطف خفيف يزيل الرايش الحاد عن الحواف الخارجية"
Why: P1; Arabic versions of S60.

### S62: metal-cut-off-drill-press-checks.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Thick leather hides warm motor housing heat signals behind the belt box" | "Glove stitching leaves light oily smears that block coolant flow smoothly" | "Bare hands grip steel brackets safer than bolted table vises can manage"
q2 (ans 2; wrong 0,1,3): "The top pulley belt slips quietly downward and shuts off motor power" | "Sharp metal chips reverse downward directly onto dry wooden floor mats" | "The drill chuck loosens gently so flat drill bits slide safely downward"
q3 (ans 0; wrong 1,2,3): "Wrap ordinary adhesive tape around the cord and finish light cuts slowly" | "Keep the guard tilted upward safely out of sight beside the wall bench" | "Wait until the red stop button stops responding before halting shop use"
q4 (ans 3; wrong 0,1,2): "Roller wheels polish dark factory mill scale cleanly off the underside" | "Stands replace the bolted built-in saw vise when holding short flat bar" | "Extra rollers double motor speed while keeping fine teeth evenly spaced"
q5 (ans 1; wrong 0,2,3): "Band saws spray heavy glowing spark showers farther across dry concrete" | "Chop saws require zero protective guards because discs spin very slowly" | "Both machines rely on hammering carbide masonry wings straight downward"
New text:
q1: "Thick leather gloves hide heat coming from the motor housing behind the belt box" | "Glove stitching leaves oily smears that block coolant flow" | "Bare hands hold steel brackets more safely than a bolted table vise"
q2: "The top pulley belt slips quietly downward and switches off the motor power supply" | "Sharp chips fall straight down onto the wooden floor mats" | "The chuck loosens gently and the drill bit slides down safely"
q3: "Wrap ordinary adhesive tape around the frayed cord and finish light cuts very slowly" | "Tilt the guard upward out of sight beside the wall bench" | "Wait until the red stop button stops responding before halting use"
q4: "Roller wheels polish the dark factory mill scale cleanly off the underside of the bar" | "Stands replace the bolted vise when holding short flat bar" | "Extra rollers double motor speed while keeping teeth evenly spaced"
q5: "Band saws spray heavier glowing spark showers much farther across the dry concrete floor" | "Chop saws need no guards because their discs spin very slowly" | "Both machines hammer carbide masonry wings straight downward"
Why: P1; plausible workshop-machine misconceptions.

### S63: metal-cut-off-drill-press-checks.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "لأن الجلد السميك يخفي حرارة غلاف المحرك خلف صندوق السير" | "لأن خياطة القفاز تترك دهونًا تسد تدفق سائل التبريد سريعًا" | "لأن اليد العارية تثبّت المعدن أفضل من ملزمة الطاولة المثبتة"
q2 (ans 2; wrong 0,1,3): "ينزلق سير البكرة العلوية بهدوء فتتوقف طاقة المحرك فورًا" | "تندفع البرادة الحادة للأسفل فوق بساط الأرضية الخشبية" | "يرتخي الظرف برفق لتسقط ريشة الثقب المسطحة بأمان للأسفل"
q3 (ans 0; wrong 1,2,3): "لف شريط لاصق عادي حول السلك وإنهاء القصات الخفيفة ببطء" | "تثبيت الواقي مرفوعًا للأعلى بعيدًا عن النظر بجانب الطاولة" | "الانتظار حتى يتعطل زر الإيقاف الأحمر قبل وقف استخدام الورشة"
q4 (ans 3; wrong 0,1,2): "لتلميع قشرة المصنع الداكنة عن أسفل القضيب أثناء التمرير" | "لتغني عن الملزمة المثبتة عند مسك الخوص القصيرة المسطحة" | "لمضاعفة سرعة المحرك مع الحفاظ على تباعد الأسنان الناعمة"
q5 (ans 1; wrong 0,2,3): "يقذف منشار الشريط شررًا كثيفًا أبعد عبر الأرضية الإسمنتية" | "لا يحتاج منشار القطع واقيات لأن أقراصه تدور بسرعة بطيئة" | "تعتمد الماكينتان على طرق ريش كربيد الجدران مباشرة للأسفل"
New text:
q1: "القفازات الجلدية السميكة تخفي حرارة غلاف المحرك خلف صندوق السير" | "خياطة القفاز تترك بقعًا زيتية تسد تدفق سائل التبريد" | "اليد العارية تثبّت الحوامل الفولاذية بأمان أكبر من ملزمة الطاولة"
q2: "سير البكرة العلوي ينزلق بهدوء فيفصل طاقة المحرك عن الجهاز" | "الرقائق الحادة تتساقط прямо على بساط الأرضية الخشبي" | "الظرف يرتخي برفق فتنزل ريشة الثقب للأسفل بأمان"
q3: "لف شريط لاصق عادي حول السلك المتآكل وإنهاء القصات الخفيفة ببطء شديد" | "رفع الواقي للأعلى بعيدًا عن النظر بجانب طاولة الجدار" | "انتظار تعطل زر الإيقاف الأحمر قبل وقف الاستخدام"
q4: "بكرات الإسناد تلمّع قشرة المصنع الداكنة عن أسفل القضيب" | "الحوامل تغني عن الملزمة المثبتة عند مسك الخوص القصيرة" | "البكرات الإضافية تضاعف سرعة المحرك مع بقاء الأسنان متباعدة"
q5: "منشار الشريط يقذف شررًا متوهجًا أكثف وأبعد عبر الأرضية الإسمنتية الجافة" | "منشار القطع لا يحتاج واقيات لأن أقراصه تدور ببطء" | "الماكينتان تعتمدان على طرق ريش كربيد الجدران للأسفل"
Why: P1; Arabic versions of S62.

## Quiz option drafts (P1) — lessons 21–23

### S64: metal-arc-welding-components.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Paint weakens the magnetic field inside dry inverter cooling fans quickly" | "Thick gloss enamel melts the copper lead sockets on the front box panel" | "Rusty frames push current straight backward toward the wall outlet cord"
q2 (ans 2; wrong 0,1,3): "Steel rod cores shrink too narrow to stay seated in twist-lock sockets" | "Outer rubber cable insulation splits along the front panel connectors" | "The output dial spins upward automatically during warm morning runs"
q3 (ans 0; wrong 1,2,3): "Estimated from the outer thickness of the cardboard workshop storage box" | "Copied blindly from a completely different brand of shielding gas bottle" | "Guessed halfway around the front knob on every job regardless of metal"
q4 (ans 3; wrong 0,1,2): "How tightly the insulated twist-lock front plugs turn inside sockets" | "How many bare mild steel rods fit dry inside an ordinary shop cabinet" | "The maximum outdoor wind speed allowed around solid wire spools"
q5 (ans 1; wrong 0,2,3): "Opening the latch erases printed settings along the electrode holder" | "Dust inside the cooling fan vents voids warranty on leather work gloves" | "Side screws seal compressed shielding gas stored behind the front knob"
New text:
q1: "Paint on the frame weakens the cooling fan magnets so the welding box runs hotter" | "Gloss enamel melts the copper sockets on the front panel" | "Rusty frames push current backward toward the wall outlet cord"
q2: "The steel core of each rod shrinks too narrow to sit tightly in the holder jaws" | "The outer cable insulation splits along the front connectors" | "The output dial turns upward by itself during warm mornings"
q3: "Estimated from the outer thickness of the cardboard workshop storage box on the shelf" | "Copied from a different brand of shielding gas bottle" | "Guessed from the midpoint of the front knob on every job"
q4: "How tightly the insulated twist-lock plugs seat inside their front sockets" | "How many mild steel rods fit inside a dry shop cabinet" | "The maximum wind speed allowed around solid wire spools"
q5: "Opening the cover erases the settings printed along the electrode holder" | "Dust inside the fan vents voids the warranty on leather work gloves" | "Side screws seal compressed shielding gas behind the front knob"
Why: P1; plausible welder-component misconceptions.

### S65: metal-arc-welding-components.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "يضعف الدهان المجال المغناطيسي لمروحة تبريد الإنفرتر سريعًا" | "تذيب طبقة الدهان السميكة مخارج النحاس في الواجهة الأمامية" | "يدفع الصدأ التيار مباشرة نحو سلك القابس الجداري الخلفي"
q2 (ans 2; wrong 0,1,3): "تنكمش قلوب الفولاذ فلا تثبت داخل المخارج الأمامية" | "يتشقق المطاط الخارجي للكابلات قرب مقابض التثبيت" | "يرتفع مؤشر الضبط الأمامي تلقائيًا أثناء التشغيل الصباحي"
q3 (ans 0; wrong 1,2,3): "مقدَّرًا من سماكة الصندوق الكرتوني الخارجي للتخزين" | "منسوخًا عن ملصق أسطوانة غاز حماية من نوع مختلف" | "مخمّنًا في منتصف المؤشر الأمامي بغض النظر عن المعدن"
q4 (ans 3; wrong 0,1,2): "قوة شد الموصلات الأمامية السريعة داخل مقابس الواجهة" | "عدد الأسياخ الفولاذية الجافة التي تتسع لها خزانة الورشة" | "أقصى سرعة هواء مسموح بها حول بكرة السلك المصمت"
q5 (ans 1; wrong 0,2,3): "لأن فتح الغطاء يمحو البيانات المطبوعة فوق حامل الإلكترود" | "لأن غبار المروحة يلغي ضمان القفازات الجلدية الواقية" | "لأن البراغي الجانبية تحبس غاز الحماية خلف المؤشر الأمامي"
New text:
q1: "الدهان على الإطار يضعف مغناطيس مروحة التبريد فتسخن ماكينة اللحام أكثر" | "الدهان اللامع السميك يذيب مخارج النحاس في الواجهة الأمامية" | "الإطار الصدئ يدفع التيار إلى الخلف نحو سلك مقبس الحائط"
q2: "قلب الفولاذ لكل سيخ ينكمش فيضيق عن الثبات في فكي الحامل" | "عزل الكابل الخارجي يتشقق قرب موصلات الواجهة الأمامية" | "مؤشر الخرج يرتفع وحده في الصباح الدافئ"
q3: "مقدَّرًا من سماكة الصندوق الكرتوني الخارجي الموضوع على الرف" | "منسوخًا من أسطوانة غاز حماية من علامة مختلفة" | "مخمّنًا من منتصف المؤشر الأمامي في كل عمل"
q4: "مدى إحكام ثبات القوابس الأمامية السريعة داخل مقابسها" | "عدد أسياخ الفولاذ الطري التي تتسع لها خزانة جافة" | "أقصى سرعة رياح مسموح بها حول بكرات السلك المصمت"
q5: "فتح الغطاء يمحو الإعدادات المطبوعة فوق حامل الإلكترود" | "الغبار داخل فتحات المروحة يلغي ضمان القفازات الجلدية" | "البراغي الجانبية تحبس غاز الحماية خلف المؤشر الأمامي"
Why: P1; Arabic versions of S64.

### S66: metal-mig-wire-gas-concepts.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "The outer steel wire spool brake hub inside the hinged side door" | "The brass regulator pressure dial attached to the upright cylinder" | "The flexible coiled rubber outer sheath surrounding the power cable"
q2 (ans 2; wrong 0,1,3): "Solid wire requires zero voltage dial setting inside sheltered bays" | "Flux-cored wire runs cleanly without creating any smoke or slag crust" | "Solid wire pushes backward away from the rollers toward the gas valve"
q3 (ans 0; wrong 1,2,3): "Thick rust mist turns floor concrete slippery under heavy leather boots" | "Compressed argon freezes steel hinges solid until latches snap cleanly" | "Leaking gas reverses polarity plugs mounted across front machine boxes"
q4 (ans 3; wrong 0,1,2): "Sweeping an open lighter flame quickly along brass fitting threads" | "Wrapping damp cotton rags loosely over the hissing steel nut collar" | "Turning the main cylinder valve wider open until the whistle stops"
q5 (ans 1; wrong 0,2,3): "Only after outdoor paint finishes drying across the side trolley wheels" | "Only while pressure gauges stay fully open during active shop sessions" | "Never, because steel caps trap dust inside the inner bottle cylinder"
New text:
q1: "The outer steel wire spool brake hub inside the machine's hinged side door" | "The brass regulator dial attached to the upright cylinder" | "The rubber outer sheath surrounding the power cable"
q2: "Solid wire needs no voltage or current setting inside sheltered indoor bays" | "Flux-cored wire runs cleanly without smoke or slag crust" | "Solid wire pushes backward away from the rollers toward the gas valve"
q3: "Thick rust dust settles on the floor and makes concrete slippery under heavy boots" | "Compressed argon freezes steel hinges solid until they snap" | "Leaking gas reverses the polarity plugs on the front of the box"
q4: "Sweeping an open lighter flame slowly along the brass fitting threads and nut" | "Wrapping damp rags loosely over the hissing steel nut" | "Turning the main valve wider open until the whistle stops"
q5: "Only after outdoor paint finishes drying completely across the side trolley wheels" | "Only while pressure gauges stay open during active work sessions" | "Never, because caps trap dust inside the cylinder"
Why: P1; plausible MIG/gas-cylinder misconceptions.

### S67: metal-mig-wire-gas-concepts.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "محور كبح بكرة السلك الفولاذية داخل الباب الجانبي المفصلي" | "ساعة ضغط المنظم النحاسية المركبة فوق الأسطوانة العمودية" | "الغلاف المطاطي الحلزوني المحيط بكابل الطاقة الكهربائي"
q2 (ans 2; wrong 0,1,3): "لا يحتاج السلك المصمت أي ضبط جهد داخل الورش المغلقة" | "يعمل السلك المحشو بنظافة تامة دون أي دخان أو طبقة خبث" | "يدفع السلك المصمت للخلف نحو صمام الغاز أثناء التغذية"
q3 (ans 0; wrong 1,2,3): "لأن رذاذ الصدأ يجعل الأرضية زلقة تحت الأحذية الجلدية" | "لأن غاز الأرجون المضغوط يجمّد مفصلات الفولاذ فورًا" | "لأن الغاز المتسرب يعكس أقطاب المخارج الأمامية للماكينة"
q4 (ans 3; wrong 0,1,2): "تمرير لهب ولاعة مفتوح بسرعة حول أسنان التوصيل النحاسية" | "لف خرق قطنية رطبة بإحكام فوق صامولة الفولاذ الفائحة" | "فتح صمام الأسطوانة الرئيسي أكثر حتى يختفي صوت الفحيح"
q5 (ans 1; wrong 0,2,3): "فقط بعد جفاف الدهان الخارجي فوق عجلات عربة الورشة" | "فقط أثناء فتح مؤشرات الضغط بالكامل خلال جلسة العمل" | "لا يُركب أبدًا لأن الأغطية تحبس الغبار داخل الأسطوانة"
New text:
q1: "محور كبح بكرة السلك الفولاذية داخل الباب الجانبي المفصلي للماكينة" | "قرص ضغط المنظم النحاسي المثبت على الأسطوانة العمودية" | "الغلاف المطاطي الخارجي المحيط بكابل الطاقة"
q2: "لا يحتاج السلك المصمت أي ضبط للجهد أو التيار داخل الورش المغلقة" | "السلك المحشو يعمل بنظافة تامة دون دخان أو خبث" | "السلك المصمت يندفع للخلف بعيدًا عن البكرات نحو صمام الغاز"
q3: "غبار الصدأ الكثيف يستقر على الأرض فيجعل الإسمنت زلقًا تحت الأحذية الثقيلة" | "الأرجون المضغوط يجمّد مفصلات الفولاذ حتى تتكسر" | "الغاز المتسرب يعكس أقطاب القوابس الأمامية للماكينة"
q4: "تمرير لهب ولاعة مفتوحة ببطء حول أسنان التوصيل النحاسية والصامولة" | "لف خرق رطبة بإحكام فوق صامولة الفولاذ الفائحة" | "فتح الصمام الرئيسي أكثر حتى يختفي صوت الفحيح"
q5: "فقط بعد جفاف الدهان الخارجي تمامًا فوق عجلات عربة الورشة" | "فقط أثناء بقاء مؤشرات الضغط مفتوحة خلال جلسة العمل" | "لا يُركب أبدًا لأن الأغطية تحبس الغبار داخل الأسطوانة"
Why: P1; Arabic versions of S66.

### S68: metal-weld-distortion-heat-control.en.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "Straight downward toward the cool concrete workshop floor below" | "Equally sideways into a flat smooth oval with zero edge lifting" | "Alternating up and down until ordinary rust flattens both edges"
q2 (ans 2; wrong 0,1,3): "Continuous passes dull steel tape measure blades along flat edges" | "Skipping corners lets leftover slag thicken into paintable primer" | "Short breaks drain excess shielding gas cleanly back into bottles"
q3 (ans 0; wrong 1,2,3): "Water softens dark mill scale into permanent rust-proof plating" | "Rapid cooling expands bolt holes wide enough for loose washers" | "Cold water draws invisible oil residue safely out of paint seams"
q4 (ans 3; wrong 0,1,2): "After every corner receives full heavy passes and gloss topcoat" | "After bolting the bent gate solidly against concrete entry piers" | "Right after removing clamps while the rails remain bright glowing"
q5 (ans 1; wrong 0,2,3): "Invisible UV rays keep reflecting softly upward into bare eyes" | "Shrinking corners emit loud popping sparks for many dry hours" | "Cold steel becomes strongly magnetic while resting beside vises"
New text:
q1: "Straight downward toward the cool concrete floor below" | "Sideways into a flat smooth oval with no edge lifting" | "Alternating up and down until light rust flattens both edges"
q2: "Continuous passes dull the steel tape measure blade as it slides along flat edges" | "Skipping corners lets slag thicken into paint primer" | "Short breaks drain excess shielding gas back into the cylinder"
q3: "Cold water softens dark mill scale into a permanent rust-proof protective plating" | "Rapid cooling widens bolt holes enough for loose washers" | "Cold water draws invisible oil out of paint seams safely"
q4: "After every corner has received full heavy weld passes and a glossy topcoat" | "After bolting the bent gate to the concrete entry piers" | "Right after removing clamps while the rails still glow bright"
q5: "Invisible ultraviolet rays keep reflecting softly upward into unprotected eyes" | "Shrinking corners give off loud popping sparks for hours" | "Cold steel becomes strongly magnetic beside the vise"
Why: P1; plausible heat/warping misconceptions.

### S69: metal-weld-distortion-heat-control.ar.json, quiz q1–q5 wrong options
Problem: P1
Old text:
q1 (ans 1; wrong 0,2,3): "للأسفل نحو الأرضية الإسمنتية الباردة داخل الورشة" | "جانبيًا بالتساوي إلى شكل بيضاوي مسطح دون أي ارتفاع" | "صعودًا وهبوطًا بالتناوب حتى يسوّيها الصدأ الخفيف"
q2 (ans 2; wrong 0,1,3): "لأن الأشواط المتواصلة تتلف شفرات شريط القياس الفولاذية" | "لأن القفز بين الزوايا يحوّل الخبث المتبقي إلى طبقة أساس" | "لأن التوقف القصير يعيد غاز الحماية الزائد داخل الأسطوانة"
q3 (ans 0; wrong 1,2,3): "تحوّل قشرة المصنع الداكنة إلى طلاء دائم مانع للصدأ" | "توسّع ثقوب البراغي كثيرًا فتصبح الحلقات مرتخية" | "خروج الزيوت غير المرئية بأمان من فواصل الطلاء القديم"
q4 (ans 3; wrong 0,1,2): "بعد اكتمال جميع الأشواط الكثيفة وجفاف الدهان النهائي" | "بعد تثبيت البوابة المائلة بإحكام على الأعمدة الخرسانية" | "بعد نزع المرابط فورًا بينما ما تزال القضبان متوهجة"
q5 (ans 1; wrong 0,2,3): "لأن الأشعة فوق البنفسجية تواصل الانعكاس نحو العينين" | "لأن الزوايا المنكمشة تطلق شررًا متطايرًا لأيام طويلة" | "لأن الفولاذ البارد يصبح ممغنطًا بشدة بجانب الملزمة"
New text:
q1: "للأسفل نحو الأرضية الإسمنتية الباردة في الورشة" | "جانبيًا إلى شكل بيضاوي مسطح دون ارتفاع الحواف" | "صعودًا وهبوطًا بالتناوب حتى يسوّيه الصدأ الخفيف"
q2: "الأشواط المتواصلة تبلي شفرة شريط القياس الفولاذي وهي تنزلق على الحواف" | "تخطي الزوايا يترك الخبث يكثف طبقة أساس" | "الفترات القصيرة تعيد غاز الحماية الزائد إلى الأسطوانة"
q3: "الماء البارد يلين قشرة المصنع الداكنة إلى طبقة طلاء دائمة مانعة للصدأ" | "التبريد السريع يوسّع ثقوب البراغي فترتخي الحلقات" | "الماء البارد يسحب الزيوت الخفية من فواصل الطلاء بأمان"
q4: "بعد أن تستقبل كل زاوية أشواط لحام كاملة وطلاءً نهائيًا لامعًا" | "بعد تثبيت البوابة المائلة على أعمدة المدخل الخرسانية" | "مباشرة بعد نزع المرابط والقضبان لا تزال متوهجة"
q5: "الأشعة فوق البنفسجية غير المرئية تستمر في الانعكاس اللطيف نحو العينين المكشوفتين" | "الزوايا المنكمشة تطلق فرقعات شرر مرتفعة لساعات" | "الفولاذ البارد يصبح مغناطيسيًا بقوة قرب الملزمة"
Why: P1; Arabic versions of S68.
