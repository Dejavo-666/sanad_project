# Lesson tester findings, 45-lessons-construction-1-2, agent pull request #27

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=27 task=45-lessons-construction-1-2 head=49fcdc00bc70afbadbfa6015a954c448a3ce099a model=opencode-go/deepseek-v4.1-flash started=2026-12-24T05:34Z finished=2026-12-24T05:48Z queued=2026-12-24T05:33:57Z job_started=2026-12-24T05:34:04Z job_finished=2026-12-24T05:48:36Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=36 input=226997 output=28396 reasoning=76471 cache_read=5869312 cache_write=0 total=6201176 cost_usd=0 (plan reports no price)

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-24-45-lessons-construction-1-2-1.md (added)
- projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-masonry-hand-tools.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-masonry-hand-tools.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-measuring-levelling-tools.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-measuring-levelling-tools.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-mixing-placing-curing-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-mixing-placing-curing-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-moisture-leaks-insulation-intro.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-moisture-leaks-insulation-intro.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-notched-trowel-setting.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-notched-trowel-setting.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-patch-plaster-and-skimming.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-patch-plaster-and-skimming.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-plaster-drywall-materials.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-plaster-drywall-materials.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-repointing-masonry-joints.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-repointing-masonry-joints.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-scaffold-ladder-inspection-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-scaffold-ladder-inspection-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-site-safety-ppe.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-site-safety-ppe.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-small-slab-formwork-prep.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-small-slab-formwork-prep.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-spalling-crack-patching.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-spalling-crack-patching.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-structural-height-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-structural-height-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-tile-layout-and-cutting.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-tile-layout-and-cutting.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-tile-types-and-adhesives.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-tile-types-and-adhesives.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-wall-bonds-and-joints.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-wall-bonds-and-joints.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-wall-prep-bonding-coats.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-wall-prep-bonding-coats.en.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-wet-room-waterproofing-layers.ar.json (added)
- projects/sanad/product/content/academy/lessons/construction/const-wet-room-waterproofing-layers.en.json (added)
- projects/sanad/product/content/academy/practicals.json (changed)
- projects/sanad/product/content/academy/syllabus/construction.json (added)

## Findings

# Lesson tester findings, 45-lessons-construction-1-2, pull request #27

## Summary
The 26 Level 1–2 Construction & Masonry lessons are coherent, factually careful on the dangerous topics, country-neutral, free of learner-actionable numeric values, and closely matched between English and Arabic; the syllabus and practicals look structurally sound. The round still fails the owner's quiz rule in every lesson: 130 of 130 questions are answerable from their options alone, and almost every question includes joke, impossible, or unrelated distractors alongside the serious answer. The draft edits below fix one representative question per lesson in both languages; the same rewrite standard must be applied to the remaining flagged questions in each quiz.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from the options alone; q1 options 0, 2, 3, q2 options 0, 1, 3 ("inside two minutes"), q4 options 0–2 and q5 options 2–3 are jokes, impossible effects or unrelated. q3 names AAC and asks the lightest insulating unit. | Rewrite every wrong option as a serious beginner misconception about the same unit, joint or test; keep option style and length even and spread key positions. Draft for q1 is S1 (EN) and S2 (AR); q2–q5 need the same treatment. |
| 2 | medium | projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.en.json (and .ar.json) | quiz q1–q5 | Every question is answerable from the options alone: q1 options 0, 2, 3; q2 options 0, 1, 3; q3 options 1–3; q4 options 0–2; q5 options 1, 3 are unrelated or impossible effects (sun melting sand, water dyeing cement). | Replace every distractor with a plausible misunderstanding about the same ingredient or property (for example drying versus hydration, dirty sand, damp storage). Draft q1: S3 (EN), S4 (AR); rewrite q2–q5 likewise. |
| 3 | medium | projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.en.json (and .ar.json) | quiz q1–q5 | All five answers can be picked from wording alone (q1 "concrete" + "coarse stone"; q5 question asks about tile gaps and option 2 says "tile grout"). Distractors are flippant or unrelated: q2 options 1–2, q3 options 2–3, q4 options 0, 2–3, q5 options 0, 1, 3. | Use realistic material-confusion mistakes about the same job (lime/cement mix-ups, plaster versus render, polymer additive roles) and make stems ask for the reason, not the matching product name. Draft q1: S5 (EN), S6 (AR); q2–q5 likewise. |
| 4 | medium | projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone. Joke or unrelated distractors: q1 options 0, 2, 3; q2 options 0, 1, 3; q3 options 1–3; q4 options 0–2; q5 options 0, 2, 3. | Give serious site mistakes about dry runs, corner leads, line sag and leaning walls, sized like the key. Draft q1: S7 (EN), S8 (AR); rewrite q2–q5 to the same standard. |
| 5 | medium | projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from the options alone; q1 options 1–3, q2 options 0, 2, 3, q3 options 0, 1, 3, q4 options 0–2 and q5 options 1–3 are implausible or unrelated (damp newspaper, oil putty, mesh clogging knives). | Replace wrong options with plausible drywall beginner errors (wrong filler, wrong tape for corners, piling thick compound, sanding dust safety) and keep lengths balanced. Draft q1: S9 (EN), S10 (AR); rewrite q2–q5. |
| 6 | medium | projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 1–3, q2 options 0, 2, 3, q3 options 0, 1, 3 (caricature unsafe actions), q4 options 0–2 and q5 options 1–3 are jokes or unrelated effects. | Frame wrong options as believable homeowner assumptions (ponding is harmless, silicone/roof paint seals gaps, ladders are safe) without unsafe-action caricatures. Draft q1: S11 (EN), S12 (AR); rewrite q2–q5. |
| 7 | medium | projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from the options alone; q1 options 1–3, q2 options 0, 1, 3, q3 options 0, 2, 3, q4 options 0–2 and q5 options 1–3 are jokes or unrelated (gutter anchoring, expiry of cement sacks, paint colour). | Use serious load-path and soil misconceptions (footings as damp-proofing, slab spans, soil variability) with comparable length to the key. Draft q1: S13 (EN), S14 (AR); rewrite q2–q5. |
| 8 | medium | projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 0, 2, 3, q2 options 0, 1, 3, q3 options 1–3, q4 options 0–2 and q5 options 0, 2, 3 are flippant or impossible (grout curing in five seconds, acids bleaching ceramic). | Rewrite as real grout and movement-joint errors (sanded versus unsanded, wet sponge, early grouting, rigid grout at corners) of similar weight to the key. Draft q1: S15 (EN), S16 (AR); rewrite q2–q5. |
| 9 | medium | projects/sanad/product/content/academy/lessons/construction/const-masonry-hand-tools.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from options alone; q2 options 0, 2, 3, q3 options 0, 1, 3 and q4 options 1–3 are jokes or impossible (rust pools immediately, dissolving binders in cold water), and q1 names the tool type in the key option. | Wrong options should describe plausible tool-confusions and maintenance mistakes (brick trowel versus pointing trowel, steel hammer, wet storage) with similar detail. Draft q1: S17 (EN), S18 (AR); rewrite q2–q5. |
| 10 | medium | projects/sanad/product/content/academy/lessons/construction/const-measuring-levelling-tools.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from the options alone; q1 options 0, 2, 3, q2 options 0, 1, 3, q3 options 0–2, q4 options 1–3 and q5 options 0, 2, 3 are implausible or unrelated. q5 also tests memory of a sentence. | Use plausible tape, level and laser mistakes (hook movement, diagonal readings, reversal check, laser visibility) in serious parallel wording. Draft q1: S19 (EN), S20 (AR); rewrite q2–q5. |
| 11 | medium | projects/sanad/product/content/academy/lessons/construction/const-mixing-placing-curing-basics.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 0, 2, 3, q2 options 0, 1, 3, q3 options 1–3, q4 options 0–2 and q5 options 0, 1, 3 are jokes or impossible (setting instantly in the tub, bleed water freezing into glass). | Rewrite as real batching and curing misconceptions (re-tempering, bleed water, cover timing, segregation) with comparable option length. Draft q1: S21 (EN), S22 (AR); rewrite q2–q5. |
| 12 | medium | projects/sanad/product/content/academy/lessons/construction/const-moisture-leaks-insulation-intro.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from the options alone; q1 options 0, 2, 3, q2 options 0, 1, 3, q3 options 1–3, q4 options 0–2 and q5 options 0, 2, 3 are absurd or unrelated (pipes bursting on sunny afternoons, rollers dropping primer flakes, bleach). | Use believable alternative diagnoses for damp (roof leak, rising damp, condensation, plumbing) in matching length and detail. Draft q1: S23 (EN), S24 (AR); rewrite q2–q5. |
| 13 | medium | projects/sanad/product/content/academy/lessons/construction/const-notched-trowel-setting.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 1–3, q2 options 0, 2, 3, q4 options 0–2, q5 options 1–3 are jokes or unrelated terms; q3 has plausible-sounding wrong methods but is still answerable without the lesson. | Rewrite distractors as realistic tiling mistakes (wavy ridges, wrong notch, dry ridges, hollow corners, lippage) with parallel option length. Draft q1: S25 (EN), S26 (AR); rewrite q2–q5. |
| 14 | medium | projects/sanad/product/content/academy/lessons/construction/const-patch-plaster-and-skimming.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from the options alone; q1 options 0, 1, 3, q2 options 1–3, q3 options 0–2, q4 options 0, 2, 3 and q5 options 0, 1, 3 are flippant or impossible (gypsum powder meeting fire codes, marble glaze in dry air). | Use plausible plastering mistakes (thick single layer, skipping key, over-wet sponge, ruling before stiffening) of similar weight to the key. Draft q1: S27 (EN), S28 (AR); rewrite q2–q5. |
| 15 | medium | projects/sanad/product/content/academy/lessons/construction/const-plaster-drywall-materials.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 0, 2, 3, q2 options 0, 1, 3, q3 options 1–3, q4 options 0–2 and q5 options 0, 2, 3 are jokes or unrelated (paint can bonding to gypsum, lime setting underwater, sheets leaning in bathrooms). | Rewrite as realistic lining confusion (green board versus membrane, gypsum outside, lime on old stone, board storage) in serious parallel wording. Draft q1: S29 (EN), S30 (AR); rewrite q2–q5. |
| 16 | medium | projects/sanad/product/content/academy/lessons/construction/const-repointing-masonry-joints.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 1–3, q2 options 0, 2, 3, q3 options 0, 1, 3, q4 options 0–2 and q5 options 0, 2, 3 are absurd or unrelated (bright glowing mortar, hawks wearing flat). | Rewrite as plausible repointing errors (hard cement on soft brick, smearing over loose sand, wet/dry colour matching, grinder dust) with balanced lengths. Draft q1: S31 (EN), S32 (AR); rewrite q2–q5. |
| 17 | medium | projects/sanad/product/content/academy/lessons/construction/const-scaffold-ladder-inspection-awareness.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from options alone; q1 options 0, 2, 3, q2 options 0, 1, 3, q3 options 1–3, q4 options 0–2 and q5 options 0, 2, 3 are jokes or unrelated (dew insulation, delivery driver sign-off, rungs expanding). | Use realistic scaffold and ladder misconceptions (base plates level, bracing, toe boards, tag authority, ladder stability) of similar length. Draft q1: S33 (EN), S34 (AR); rewrite q2–q5. |
| 18 | medium | projects/sanad/product/content/academy/lessons/construction/const-site-safety-ppe.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 0, 1, 3, q2 options 1–3, q3 options 0–2 (unsafe first aid), q4 options 0, 2, 3 and q5 options 0, 1, 3 are flippant or impossible (paper dissolving in air, water activating burns only in evening showers). | Rewrite as serious PPE and first-aid misconceptions (cotton gloves, dust masks, eye flushing, delayed burns) with comparable length. Draft q1: S35 (EN), S36 (AR); rewrite q2–q5. |
| 19 | medium | projects/sanad/product/content/academy/lessons/construction/const-small-slab-formwork-prep.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 0, 2, 3, q2 options 0, 1, 3, q3 options 1–3, q4 options 0–2 and q5 options 0, 2, 3 are jokes or unrelated (grass making concrete sticky, stakes rusting concrete). | Rewrite as plausible ground-preparation and formwork mistakes (topsoil, bracing, isolation strip, buried services, fall) in even, serious wording. Draft q1: S37 (EN), S38 (AR); rewrite q2–q5. |
| 20 | medium | projects/sanad/product/content/academy/lessons/construction/const-spalling-crack-patching.en.json (and .ar.json) | quiz q1–q5 | All five questions are guessable from options alone; q1 options 0, 2, 3, q3 options 1–3 (unsafe patching), q4 options 0–2 and q5 options 0, 2, 3 are jokes, impossible or unsafe. q2 is answerable by matching "harmless" to the only benign option. | Rewrite as plausible concrete-deterioration confusions (rust expansion, crazing versus stepped cracks, engineer referral, movement tracking) with same-length options. Draft q1: S39 (EN), S40 (AR); rewrite q2–q5. |
| 21 | medium | projects/sanad/product/content/academy/lessons/construction/const-structural-height-boundaries.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from common sense or wording alone; q2 options 0, 1, 3, q4 options 1–3 and q5 options 0, 2, 3 are flippant or unrelated; q1 and q3 list obviously dangerous or trivial alternatives. | Rewrite q1 wrong options as ordinary-sounding tasks that quietly cross into structural or height risk, and q3 as serious structural warning signs alongside plausible cosmetic ones. Draft q1: S41 (EN), S42 (AR); rewrite q2–q5. |
| 22 | medium | projects/sanad/product/content/academy/lessons/construction/const-tile-layout-and-cutting.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 1–3, q2 options 0, 2, 3, q3 options 0, 1, 3, q4 options 0–2 and q5 options 1–3 are jokes or impossible (sockets reducing disc speed, spacers flattening humps overnight). | Rewrite as realistic layout and cutting mistakes (saving tile, sliver strength, scoring passes, silica dust, spacers in dry runs) with balanced lengths. Draft q1: S43 (EN), S44 (AR); rewrite q2–q5. |
| 23 | medium | projects/sanad/product/content/academy/lessons/construction/const-tile-types-and-adhesives.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from options alone; q1 options 1–3, q2 options 0, 2, 3, q3 options 0, 1, 3, q4 options 0–2 and q5 options 1–3 are jokes or unrelated (plastic lids reacting with porcelain, acid fumes turning stone terracotta). | Rewrite as realistic tile and adhesive confusions (tub adhesive on porcelain, spot dabs, acid on marble, dye lots, glossy wall tiles on shower floors) in serious parallel wording. Draft q1: S45 (EN), S46 (AR); rewrite q2–q5. |
| 24 | medium | projects/sanad/product/content/academy/lessons/construction/const-wall-bonds-and-joints.en.json (and .ar.json) | quiz q1–q5 | Questions are guessable from wording or common sense; q1 defines the term in the stem and the key repeats it; q2 options 0, 1, 3, q4 options 0–2 (waiting for frost or gypsum) and q5 options 0, 2, 3 are flippant or unrelated. | Use plausible bond and joint terminology mistakes and realistic tooling errors; make stems ask for reasoning rather than repeating the definition. Draft q2: S47 (EN), S48 (AR); rewrite q1, q3–q5. |
| 25 | medium | projects/sanad/product/content/academy/lessons/construction/const-wall-prep-bonding-coats.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 1–3, q2 options 0, 2, 3, q3 options 0, 1, 3, q4 options 0–2 and q5 options 1–3 are jokes or impossible (wax sealing pores, wood shavings pressed into grease, heat gun on dust). | Rewrite as realistic surface-preparation mistakes (dust bond-breakers, suction, grease, primer tack, curing dash coat) in matching serious style. Draft q1: S49 (EN), S50 (AR); rewrite q2–q5. |
| 26 | medium | projects/sanad/product/content/academy/lessons/construction/const-wet-room-waterproofing-layers.en.json (and .ar.json) | quiz q1–q5 | All five questions are answerable from the options alone; q1 options 1–3, q2 options 0, 2, 3, q3 options 0, 1, 3, q4 options 0–2 and q5 options 1–3 are flippant or unrelated (fans shrinking grout into air spaces, wrapping masking tape around a valve). | Rewrite as plausible wet-room misconceptions (grout as waterproofing, corner movement, upstands, hold points, pipe collars) with comparable option length. Draft q1: S51 (EN), S52 (AR); rewrite q2–q5. |

## Quiz answered blind
All 26 lessons: 5 questions answered blind from the lesson text; 130 of 130 answers matched the marked key. No wrong key was found. Every lesson still fails the guessability part of the rule (see P1–P26).

- const-blocks-bricks-types: 5 answered, 5 matched
- const-cement-sand-aggregate: 5 answered, 5 matched
- const-concrete-vs-mortar-grout: 5 answered, 5 matched
- const-dry-layout-string-lines: 5 answered, 5 matched
- const-drywall-taping-and-repairs: 5 answered, 5 matched
- const-exterior-sealants-roof-checks: 5 answered, 5 matched
- const-foundations-and-load-paths: 5 answered, 5 matched
- const-grouting-and-movement-joints: 5 answered, 5 matched
- const-masonry-hand-tools: 5 answered, 5 matched
- const-measuring-levelling-tools: 5 answered, 5 matched
- const-mixing-placing-curing-basics: 5 answered, 5 matched
- const-moisture-leaks-insulation-intro: 5 answered, 5 matched
- const-notched-trowel-setting: 5 answered, 5 matched
- const-patch-plaster-and-skimming: 5 answered, 5 matched
- const-plaster-drywall-materials: 5 answered, 5 matched
- const-repointing-masonry-joints: 5 answered, 5 matched
- const-scaffold-ladder-inspection-awareness: 5 answered, 5 matched
- const-site-safety-ppe: 5 answered, 5 matched
- const-small-slab-formwork-prep: 5 answered, 5 matched
- const-spalling-crack-patching: 5 answered, 5 matched
- const-structural-height-boundaries: 5 answered, 5 matched
- const-tile-layout-and-cutting: 5 answered, 5 matched
- const-tile-types-and-adhesives: 5 answered, 5 matched
- const-wall-bonds-and-joints: 5 answered, 5 matched
- const-wall-prep-bonding-coats: 5 answered, 5 matched
- const-wet-room-waterproofing-layers: 5 answered, 5 matched

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | const-site-safety-ppe, blocks 1 and 3; const-masonry-hand-tools, warning | Wet cement is strongly alkaline, causes serious skin burns/ulcers and eye burns, needs waterproof high-pH gloves and immediate washing/eyewash | confirmed | https://www.hse.gov.uk/construction/healthrisks/hazardous-substances/cement.htm — HSE: wet cement is highly alkaline and can cause severe burns/ulcers, chemical burns to eyes; use waterproof gloves suitable for high pH; wash cement off skin as soon as possible and use emergency eyewash. |
| 2 | const-site-safety-ppe, block 1; const-repointing-masonry-joints, block 2; const-tile-layout-and-cutting, block 3 | Cutting/sanding masonry and concrete creates fine dust that harms lungs permanently, including silicosis, lung cancer and COPD | confirmed | https://www.hse.gov.uk/construction/healthrisks/hazardous-substances/construction-dust.htm and https://www.hse.gov.uk/construction/healthrisks/cancer-and-construction/silica-dust.htm — HSE: respirable crystalline silica from cutting, drilling, grinding masonry gets deep into lungs and causes silicosis, lung cancer and COPD; https://www.osha.gov/silica-crystalline confirms the same diseases. |
| 3 | const-tile-layout-and-cutting, block 3 and warning | Water applied to a saw blade or wet cutting reduces airborne silica dust from cutting tiles/stone | confirmed | https://www.osha.gov/silica-crystalline/construction — OSHA: applying water to a saw blade when cutting silica-containing material such as stone, rock, concrete, brick and block substantially reduces the dust created; see also HSE construction dust page on water suppression. |
| 4 | const-scaffold-ladder-inspection-awareness, block 2 | Never step on the top cap/step of a freestanding stepladder; ladders need stable level footing; keep three points of contact and do not carry a load that can cause a fall | confirmed (three-point advice is consistent with OSHA's hand-on-ladder and no-load clauses) | https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.1053 — OSHA 1926.1053(b)(6) requires stable and level surfaces; (b)(13) the top or top step of a stepladder shall not be used as a step; (b)(21) at least one hand must grasp the ladder; (b)(22) no object or load that could cause loss of balance. |
| 5 | const-structural-height-boundaries, block 1 and warning | Unsupported trenches can collapse suddenly and bury a worker; never enter an unprotected/uninspected trench | confirmed | https://www.osha.gov/trenching-excavation — OSHA: trench collapses/cave-ins pose the greatest risk; slope, shore or shield; never enter a trench unless properly inspected. |
| 6 | const-blocks-bricks-types, block 3 and terms; const-moisture-leaks-insulation-intro, block 2 | Efflorescence is chalky white salt migrating to the surface in solution and crystallising as moisture evaporates | confirmed | https://en.wikipedia.org/wiki/Efflorescence — defines efflorescence as migration of a salt to the surface of a porous material after dissolving in water and evaporating; notes it can be cosmetic or indicate material/structural problems. |
| 7 | const-scaffold-ladder-inspection-awareness, block 3 and terms | Scaffold inspection tags are "commonly green for safe, red for do-not-use" | unclear | HSE scaffolding pages tried returned 404 (https://www.hse.gov.uk/work-at-height/scaffold-inspection.htm, https://www.hse.gov.uk/construction/safetytopics/scaffolding.htm). Scheme colours vary by contractor and country; see Questions. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| — | — | None beyond correcting the quiz options above. | — |

## Questions for the supervisor
- `const-scaffold-ladder-inspection-awareness` (block 3 and the "Scaffold tag" term): I could not confirm the specific claim that inspection tags are "commonly green for safe, red for do-not-use" from the trusted sources (HSE scaffold pages returned 404). Colour keys vary by site, contractor and country. Consider whether to keep it, or say "read the current tag and the site's colour key" without fixed colours.
- `const-measuring-levelling-tools` (block 3, sentence "If the bubble shifts toward the other side instead of mirroring identically, retire the level or mark it defective"): the wording is ambiguous because an accurate level on a sloped bench keeps its bubble on the same side of the bench after reversal, while the bubble moves to the opposite end of the level. The exercise (step 4) describes the correct comparison. Please confirm whether to reword the sentence to "If the bubble settles in a different place relative to the bench marks than before the turn, retire the level or mark it defective."
- Cross-lesson key pattern: eight lessons use the identical answer sequence 0,1,2,3,0 (for example const-tile-types-and-adhesives, const-wall-prep-bonding-coats, const-wet-room-waterproofing-layers). All use four positions within the lesson, but reviewers may want options shuffled during the quiz rewrite so the key is not predictable across the course.
- The writer's log (`agent-runs/2026-12-24-45-lessons-construction-1-2-1.md`) reports the practicals vitest test and some academy unit tests failed with 5000 ms Vitest timeouts (`TestTimeoutError`). Those are not lesson-content failures, but the supervisor should rerun the full suite before merge.

## Checks not run
- `npx tsx scripts/academy/check.ts construction --levels 1-2`
- `npx vitest run tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts`
- `bash scripts/agent-quick-check.sh lessons construction --levels 1-2`
- Any git diff or automated schema/content check (this run allows no commands).

## Lessons read
- `projects/sanad/product/content/academy/lessons/construction/const-*.en.json` (all 26 English lesson files): read in full.
- `projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.ar.json`: read in full.
- Remaining 25 `const-*.ar.json`: skimmed — all headings, quiz q1 and answer keys checked, and the safety sections of `const-structural-height-boundaries.ar.json`, `const-scaffold-ladder-inspection-awareness.ar.json`, `const-exterior-sealants-roof-checks.ar.json`, and `const-wet-room-waterproofing-layers.ar.json` checked; full bodies not read line by line.
- `projects/sanad/product/content/academy/syllabus/construction.json`: read in full.
- `projects/sanad/product/content/academy/practicals.json` (the 16 new construction entries, lines 5804–6603): read in full.
- `projects/sanad/agent-runs/2026-12-24-45-lessons-construction-1-2-1.md`: read in full.
## Lessons not read
- None; all 52 lesson files were opened, with Arabic coverage as stated above (25 Arabic files skimmed rather than read line-by-line).

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, 45-lessons-construction-1-2, pull request #27

Each entry below replaces the exact `"options"` array shown. The right answer stays at the same index so the existing `"answer"` value remains correct. One worked question per lesson is drafted in English and Arabic here (q1, or q2 for `const-wall-bonds-and-joints`); the remaining flagged questions in the same quiz need the same rewrite to plausible, same-part beginner misconceptions, as listed per lesson in `FINDINGS.md`.

### S1: projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.en.json, quiz q1 options
Problem: P1
Old text:
```json
      "options": [
        "So bright red dust rinses clean before plaster touches the outer face",
        "So porous bricks stop stealing hydration water out of the mortar bed",
        "So wet mortar stays soft overnight inside sunny summer garden walls",
        "So heavy bricks slide freely sideways during the first alignment check"
      ],
```
New text:
```json
      "options": [
        "So loose surface dust washes off before mortar presses onto the face",
        "So porous bricks stop stealing hydration water out of the mortar bed",
        "So the bricks expand slightly and close fine drying cracks before laying",
        "So the mortar bed stays open longer while the wall is aligned by eye"
      ],
```
Why: Replaces the joke and unrelated options with plausible brick-preparation misconceptions; the key at index 1 is unchanged and the option lengths are balanced.

### S2: projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.ar.json, quiz q1 options
Problem: P1
Old text:
```json
      "options": [
        "لإزالة الغبار الأحمر الفاتح قبل أن تصل القصارة إلى الوجه الخارجي",
        "لإيقاف سحب الطوب المسامي لماء التميه اللازم من طبقة المونة",
        "لإبقاء المونة الرطبة طرية طوال الليل داخل جدران الحديقة المشمسة",
        "لجعل الطوب الثقيل ينزلق بسهولة جانبًا عند أول ضبط للاستقامة"
      ],
```
New text:
```json
      "options": [
        "لإزالة الغبار السطحي السائب قبل كبس المونة على الوجه",
        "لإيقاف سحب الطوب المسامي لماء التميه اللازم من طبقة المونة",
        "لتمدد الطوبة قليلًا وتغلق التشققات الدقيقة قبل الرص",
        "لإبقاء طبقة المونة طرية مدة أطول أثناء ضبط الجدار بالعين"
      ],
```
Why: Mirrors S1 in Arabic with the same key position and natural wording.

### S3: projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.en.json, quiz q1 options
Problem: P2
Old text:
```json
      "options": [
        "Sunlight evaporating trapped air out of soft limestone mud",
        "A chemical hydration reaction growing crystals around grains",
        "Hot wind melting sand edges slowly into one smooth glass layer",
        "Gravity pressing gravel particles together until friction locks them"
      ],
```
New text:
```json
      "options": [
        "Evaporation of the mixing water pulling powder particles tightly together",
        "A chemical hydration reaction growing crystals around grains",
        "Carbon dioxide in the air reacting with the wet paste to harden it",
        "Heavy sand grains settling and pressing excess water up to the surface"
      ],
```
Why: Gives three plausible beginner theories about hardening instead of absurd imagery; key remains at index 1.

### S4: projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.ar.json, quiz q1 options
Problem: P2
Old text:
```json
      "options": [
        "تبخّر الهواء بفعل الشمس من طين جيري طري",
        "تفاعل كيميائي ينمّي بلورات تربط الحبيبات معًا",
        "إذابة الرياح الساخنة لحواف الرمل كطبقة زجاجية ملساء",
        "ضغط الجاذبية لحبات الحصى حتى تتماسك بالاحتكاك وحده"
      ],
```
New text:
```json
      "options": [
        "تبخّر ماء الخلط وسحبه دقائق المسحوق قريبًا من بعضها",
        "تفاعل كيميائي ينمّي بلورات تربط الحبيبات معًا",
        "تفاعل ثاني أكسيد الكربون في الهواء مع العجينة الرطبة لتتصلب",
        "ترسّب حبيبات الرمل الثقيلة ودفعها الماء الزائد للأعلى"
      ],
```
Why: Mirrors S3 in Arabic with the same key and balanced option style.

### S5: projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.en.json, quiz q1 options
Problem: P3
Old text:
```json
      "options": [
        "Clean cool potable water blended inside a flexible tub",
        "Fine sifted plastering sand that wipes smooth under floats",
        "Coarse crushed angular stone pebbles giving bulk strength",
        "Synthetic colour pigment added to match nearby brickwork"
      ],
```
New text:
```json
      "options": [
        "Clean potable water added in measured amounts for full hydration",
        "Washed sharp sand graded to give strong compressive strength",
        "Coarse crushed angular stone pebbles giving bulk strength",
        "Polymer resin powder blended in to improve flexibility and grip"
      ],
```
Why: Turns pigment and vague water/sand options into realistic ingredient confusions; key remains at index 2.

### S6: projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.ar.json, quiz q1 options
Problem: P3
Old text:
```json
      "options": [
        "ماء شرب بارد نظيف يُخلط داخل حوض بلاستيكي مرن",
        "رمل قصارة ناعم منخول يتملّس بسلاسة تحت المحارة",
        "حصمة حجرية خشنة زاوية تمنح الخلطة متانة للضغط",
        "صبغة لونية صناعية تضاف لمواءمة لون الطوب المجاور"
      ],
```
New text:
```json
      "options": [
        "ماء شرب نظيف يُضاف بمقادير مدروسة لإتمام التميه",
        "رمل حاد مغسول ومدرّج يمنح متانة عالية للضغط",
        "حصمة حجرية خشنة زاوية تمنح الخلطة متانة للضغط",
        "مسحوق راتنج بوليمري يُمزج لتحسين المرونة والتماسك"
      ],
```
Why: Mirrors S5 in Arabic; key stays at index 2.

### S7: projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.en.json, quiz q1 options
Problem: P4
Old text:
```json
      "options": [
        "To dry dusty stone corners quickly under warm morning sunlight",
        "To verify joint balance and avoid weak narrow sliver cuts at ends",
        "To confirm the concrete floor slab slopes steeply toward street drains",
        "To roughen smooth brick faces against each other ahead of plastering"
      ],
```
New text:
```json
      "options": [
        "To measure how quickly each unit draws water before dampening it",
        "To verify joint balance and avoid weak narrow sliver cuts at ends",
        "To check that the base slab falls evenly toward the nearest drain",
        "To mark where wall ties and reinforcement will sit in the mortar"
      ],
```
Why: Replaces unrelated options with plausible dry-layout purposes about suction and setting out; key stays at index 1.

### S8: projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.ar.json, quiz q1 options
Problem: P4
Old text:
```json
      "options": [
        "لتجفيف زوايا الحجر المغبرة بسرعة تحت شمس الصباح الدافئة",
        "للتحقق من توازن الفواصل وتفادي القطع الضيقة الضعيفة عند الأطراف",
        "للتأكد من ميلان البلاطة الخرسانية بشدة نحو مصارف الشارع",
        "لتخشين أوجه الطوب الملساء باحتكاكها معًا قبل أعمال القصارة"
      ],
```
New text:
```json
      "options": [
        "لمعرفة سرعة سحب كل وحدة للماء قبل ترطيبها",
        "للتحقق من توازن الفواصل وتفادي القطع الضيقة الضعيفة عند الأطراف",
        "للتأكد من ميل البلاطة السفلية بانتظام نحو أقرب مصرف",
        "لتحديد مواضع روابط الجدار والتسليح التي ستوضع في المونة"
      ],
```
Why: Mirrors S7 in Arabic with the same key index.

### S9: projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.en.json, quiz q1 options
Problem: P5
Old text:
```json
      "options": [
        "Flat timber backing cleats screwed behind sound surrounding edges",
        "Wadded damp newspaper sheets pressed tight inside the empty bay",
        "Thick soft interior oil putty smeared wide across broken paper",
        "Two strips of wide masking tape stretched flat across both sides"
      ],
```
New text:
```json
      "options": [
        "Flat timber backing cleats screwed behind sound surrounding edges",
        "A loose wad of fibreglass insulation pushed gently into the cavity",
        "A stiff patch of setting compound pressed across the hole from behind",
        "Wide paper joint tape stretched tightly across the opening before skimming"
      ],
```
Why: Replaces joke fillers with realistic wrong drywall repair methods; key stays at index 0.

### S10: projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.ar.json, quiz q1 options
Problem: P5
Old text:
```json
      "options": [
        "شرائح خشبية مساندة مثبّتة خلف الحواف السليمة المحيطة",
        "أوراق جرائد رطبة مكدسة بإحكام داخل التجويف الفارغ",
        "معجون زيتي داخلي سميك مفرود بعرض واسع فوق الورق",
        "شريطا لاصق طلاء عريضان مشدودان باستواء من الجهتين"
      ],
```
New text:
```json
      "options": [
        "شرائح خشبية مساندة مثبّتة خلف الحواف السليمة المحيطة",
        "كتلة رخوة من صوف زجاجي تُدفع برفق داخل التجويف",
        "رقعة صلبة من معجون التصلب تُكبس خلف الفتحة من الداخل",
        "شريط ورق عريض للفواصل يُشد بإحكام عبر الفتحة قبل السحب"
      ],
```
Why: Mirrors S9 in Arabic; key stays at index 0.

### S11: projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.en.json, quiz q1 options
Problem: P6
Old text:
```json
      "options": [
        "Rainwater ponds deeply beside seams and leaks down into ceilings",
        "Trapped dust dissolves smoothly and rinses white render clean",
        "Standing roof puddles cool upper plaster hard against cracking",
        "Downpipes draw fresh indoor room air backward through switches"
      ],
```
New text:
```json
      "options": [
        "Rainwater ponds deeply beside seams and leaks down into ceilings",
        "Ponding stays shallow because roof membranes are built to hold standing water",
        "Rainwater spills over the coping and drains safely outside the wall",
        "Trapped water drains back down the outlet once the rain stops"
      ],
```
Why: Uses believable roofing assumptions about ponding and overflow instead of absurd physics; key remains at index 0.

### S12: projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.ar.json, quiz q1 options
Problem: P6
Old text:
```json
      "options": [
        "يتجمع المطر بعمق قرب الفواصل ويتسرب نحو الأسقف الداخلية",
        "يذوب الغبار المحبوس بسلاسة وينظّف القصارة البيضاء تمامًا",
        "تبرّد البرك السطحية القصارة العليا فتمنعها من التشقق",
        "تسحب الأنابيب النازلة هواء الغرف للخارج عبر المفاتيح"
      ],
```
New text:
```json
      "options": [
        "يتجمع المطر بعمق قرب الفواصل ويتسرب نحو الأسقف الداخلية",
        "تبقى البركة ضحلة لأن أغشية الأسطح مصممة لتحمل الماء الراكد",
        "يفيض الماء فوق التصوينة ويجري بأمان خارج الجدار",
        "يعود الماء المحبوس لينزل من المزراب فور توقف المطر"
      ],
```
Why: Mirrors S11 in Arabic with the same key position.

### S13: projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.en.json, quiz q1 options
Problem: P7
Old text:
```json
      "options": [
        "Spreading wall weight across wider firm soil to curb sinking",
        "Saving concrete thickness along decorative interior floor tiles",
        "Raising window sills slightly above seasonal rainwater puddles",
        "Anchoring loose plastic gutter downpipes flush against plaster"
      ],
```
New text:
```json
      "options": [
        "Spreading wall weight across wider firm soil to curb sinking",
        "Reducing the amount of reinforcement steel needed in the wall courses",
        "Carrying roof loads sideways around window and door openings",
        "Keeping groundwater from rising into the lower block courses"
      ],
```
Why: Replaces unrelated options with plausible structural misconceptions about reinforcement and damp-proofing; key stays at index 0.

### S14: projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.ar.json, quiz q1 options
Problem: P7
Old text:
```json
      "options": [
        "توزيع وزن الجدار فوق تربة ثابتة أوسع للحد من الهبوط",
        "تقليل سماكة الخرسانة تحت بلاط الأرضيات الداخلي الأملس",
        "رفع عتبات النوافذ قليلًا فوق برك أمطار الشتاء الموسمية",
        "تثبيت أنابيب تصريف المطر البلاستيكية بمحاذاة القصارة"
      ],
```
New text:
```json
      "options": [
        "توزيع وزن الجدار فوق تربة ثابتة أوسع للحد من الهبوط",
        "تقليل كمية حديد التسليح اللازمة في مداميك الجدار",
        "نقل أحمال السطح جانبيًا حول فتحات الأبواب والنوافذ",
        "منع المياه الجوفية من الصعود إلى مداميك البلوك السفلية"
      ],
```
Why: Mirrors S13 in Arabic; key stays at index 0.

### S15: projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.en.json, quiz q1 options
Problem: P8
Old text:
```json
      "options": [
        "Silicone hardens faster than tile adhesive",
        "Surfaces shift at corners, cracking rigid grout open",
        "Rigid cement loosens quickly whenever warm soapy water hits it",
        "Silicone bonds poorly inside narrow flat central wall tile lines"
      ],
```
New text:
```json
      "options": [
        "Silicone dries faster than cement grout in damp shower corners",
        "Surfaces shift at corners, cracking rigid grout open",
        "Cement grout cannot bond to glossy tile glazes beside a bathtub",
        "Silicone fills wider joints better without shrinking as it cures"
      ],
```
Why: Replaces flippant statements with realistic grout-versus-silicone misconceptions; key remains at index 1.

### S16: projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.ar.json, quiz q1 options
Problem: P8
Old text:
```json
      "options": [
        "يتصلب السيليكون أسرع تحت المصابيح الدافئة",
        "تتحرك الأسطح عند الزوايا فتشقّ الروبة الصلبة سريعًا",
        "تتكسر الروبة الإسمنتية حين تُغسل بالصابون العادي يوميًا",
        "يلتصق السيليكون بضعف داخل فواصل البلاط الوسطية المسطحة"
      ],
```
New text:
```json
      "options": [
        "يجف السيليكون أسرع من روبة الإسمنت في زوايا الدش الرطبة",
        "تتحرك الأسطح عند الزوايا فتشقّ الروبة الصلبة سريعًا",
        "لا تستطيع روبة الإسمنت الالتصاق بسطوح البلاط اللامعة قرب الحوض",
        "يملأ السيليكون الفواصل الأعرض دون أن ينكمش أثناء الجفاف"
      ],
```
Why: Mirrors S15 in Arabic; key remains at index 1.

### S17: projects/sanad/product/content/academy/lessons/construction/const-masonry-hand-tools.en.json, quiz q1 options
Problem: P9
Old text:
```json
      "options": [
        "A wide rectangular finishing trowel with a broad flat steel plate",
        "A square plasterer's hawk held flat beneath the work area",
        "A dense yellow sponge float designed for damp wall smoothing",
        "A narrow pointed pointing trowel built for recessed narrow gaps"
      ],
```
New text:
```json
      "options": [
        "A wide triangular brick trowel used for spreading flat mortar beds",
        "A flat rectangular plastering trowel with a central grip",
        "A dense rubber grout float with a top handle for pressing joints",
        "A narrow pointed pointing trowel built for recessed narrow gaps"
      ],
```
Why: Makes all distractors credible tool-name and tool-use confusions instead of unrelated gear; key stays at index 3.

### S18: projects/sanad/product/content/academy/lessons/construction/const-masonry-hand-tools.ar.json, quiz q1 options
Problem: P9
Old text:
```json
      "options": [
        "مالج قصارة مستطيل عريض بلوحة فولاذية مسطحة وكبيرة",
        "لوحة حمل مربعة تُمسك أفقيًا أسفل منطقة عمل القصارة",
        "محارة إسفنجية صفراء كثيفة لتنعيم الجدران الرطبة",
        "مالج تكحيل رفيع ومدبب مصمم للفواصل الغائرة الضيقة"
      ],
```
New text:
```json
      "options": [
        "مالج طوب مثلث عريض لفرد طبقات المونة المسطحة",
        "مالج قصارة مستطيل مسطح بمقبض مركزي",
        "مالج روبة مطاطي كثيف بمقبض علوي لكبس الفواصل",
        "مالج تكحيل رفيع ومدبب مصمم للفواصل الغائرة الضيقة"
      ],
```
Why: Mirrors S17 in Arabic with the same key position.

### S19: projects/sanad/product/content/academy/lessons/construction/const-measuring-levelling-tools.en.json, quiz q1 options
Problem: P10
Old text:
```json
      "options": [
        "The tiny rivets stretch outward slowly after heavy daily use",
        "It shifts by its own thickness so inside and outside readings match",
        "It springs loose intentionally so dust falls cleanly out of the slot",
        "It lets the hook bend flat when measuring tightly around pipes"
      ],
```
New text:
```json
      "options": [
        "It releases the locking button so the blade can retract smoothly",
        "It shifts by its own thickness so inside and outside readings match",
        "It keeps the zero mark aligned when the blade bends around corners",
        "It compensates for slight stretching of the steel blade with daily use"
      ],
```
Why: Gives plausible tape-measure design misconceptions; key remains at index 1.

### S20: projects/sanad/product/content/academy/lessons/construction/const-measuring-levelling-tools.ar.json, quiz q1 options
Problem: P10
Old text:
```json
      "options": [
        "لأن المسامير الصغيرة تتمدد ببطء مع كثرة الاستخدام اليومي",
        "لأنه ينزاح بمقدار سماكته لضبط القراءتين الداخلية والخارجية",
        "لأنه يتحرر عمدًا ليسقط الغبار بسهولة خارج فتحة الشريط",
        "لأنه يسمح بانثناء الخطاف عندما تقيس بإحكام حول المواسير"
      ],
```
New text:
```json
      "options": [
        "يفرّج زر القفل كي يرتد الشريط بسلاسة إلى العلبة",
        "لأنه ينزاح بمقدار سماكته لضبط القراءتين الداخلية والخارجية",
        "يحفظ علامة الصفر مستقيمة عندما ينثني الشريط حول الزوايا",
        "يعوّض التمدد الطفيف في شريط الفولاذ مع الاستخدام اليومي"
      ],
```
Why: Mirrors S19 in Arabic; key remains at index 1.

### S21: projects/sanad/product/content/academy/lessons/construction/const-mixing-placing-curing-basics.en.json, quiz q1 options
Problem: P11
Old text:
```json
      "options": [
        "Fresh water stops stone gravel from sticking inside wooden forms",
        "Breaking early hydration bonds leaves weak crumbly concrete behind",
        "Additional water makes the mix set instantly inside the plastic tub",
        "Extra moisture pulls brown soil stains straight up through the base"
      ],
```
New text:
```json
      "options": [
        "The added water dilutes the paste so the batch stays soft for days",
        "Breaking early hydration bonds leaves weak crumbly concrete behind",
        "The cooler water slows the cement so the patch never hardens fully",
        "The extra water washes the fine cement upward and leaves loose sand"
      ],
```
Why: Uses plausible re-tempering misconceptions about softness, slow set and washed-out fines instead of jokes; key stays at index 1.

### S22: projects/sanad/product/content/academy/lessons/construction/const-mixing-placing-curing-basics.ar.json, quiz q1 options
Problem: P11
Old text:
```json
      "options": [
        "يمنع الماء الجديد التصاق الحصى داخل القوالب الخشبية",
        "يكسر روابط التميه المبكرة ويترك خرسانة ضعيفة متفتتة",
        "يجعل الماء الإضافي الخليط يتصلب فورًا داخل الحوض",
        "يسحب الماء الزائد بقع التربة البنية للأعلى عبر القاعدة"
      ],
```
New text:
```json
      "options": [
        "يخفف الماء المضاف العجينة فتبقى الخلطة طرية لأيام",
        "يكسر روابط التميه المبكرة ويترك خرسانة ضعيفة متفتتة",
        "يبرّد الماء الخلطة فيبطئ الإسمنت ولا يصل الترقيع لصلابته",
        "يغسل الماء الزائد الإسمنت الناعم ويترك الرمل مفككًا"
      ],
```
Why: Mirrors S21 in Arabic; key stays at index 1.

### S23: projects/sanad/product/content/academy/lessons/construction/const-moisture-leaks-insulation-intro.en.json, quiz q1 options
Problem: P12
Old text:
```json
      "options": [
        "Hidden outdoor rainwater pipes bursting only after sunny afternoons",
        "Humid indoor air condensing on a cold uninsulated outer wall corner",
        "Salt crystals migrating downward smoothly from dry concrete roof tiles",
        "Paint rollers dropping dry chalky primer flakes during original work"
      ],
```
New text:
```json
      "options": [
        "Rainwater seeping through the roof tiles above the bedroom corner",
        "Humid indoor air condensing on a cold uninsulated outer wall corner",
        "Ground damp rising through the lower masonry into the upper wall",
        "Damp stored clothes inside the wardrobe condensing on its back panel"
      ],
```
Why: Replaces nonsense with the three plausible alternative damp diagnoses a beginner would weigh; key remains at index 1.

### S24: projects/sanad/product/content/academy/lessons/construction/const-moisture-leaks-insulation-intro.ar.json, quiz q1 options
Problem: P12
Old text:
```json
      "options": [
        "انفجار مواسير مطر خارجية مخفية بعد فترات الظهيرة المشمسة",
        "تكثّف الهواء الداخلي الرطب فوق زاوية جدار خارجي بارد غير معزول",
        "هبوط بلورات ملحية ببطء من بلاط السطح الخرساني الجاف نحو الأسفل",
        "تساقط قشور دهان أساس جافة من الرول أثناء العمل الأصلي"
      ],
```
New text:
```json
      "options": [
        "تسرب ماء المطر عبر بلاط السطح فوق زاوية غرفة النوم",
        "تكثّف الهواء الداخلي الرطب فوق زاوية جدار خارجي بارد غير معزول",
        "صعود الرطوبة الأرضية عبر البناء السفلي إلى الجدار العلوي",
        "رطوبة الملابس المخزنة داخل الخزانة وتكثفها على ظهرها"
      ],
```
Why: Mirrors S23 in Arabic; key stays at index 1.

### S25: projects/sanad/product/content/academy/lessons/construction/const-notched-trowel-setting.en.json, quiz q1 options
Problem: P13
Old text:
```json
      "options": [
        "Straight channels let trapped air escape cleanly as tiles press flat",
        "Curved swirl arcs take double the mixing water inside plastic buckets",
        "Parallel metal ridges speed drying time under sealed basement floors",
        "Wavy paste forces bright plastic spacers straight upward out of gaps"
      ],
```
New text:
```json
      "options": [
        "Straight channels let trapped air escape cleanly as tiles press flat",
        "Curved ridges hold more adhesive per area and raise the tile slightly",
        "Parallel ridges dry more slowly so tilers have longer to position tiles",
        "Straight grooves grip the ribs on tile backs better than curved lines"
      ],
```
Why: Replaces absurd swirl claims with plausible tiler misconceptions about coverage and open time; key remains at index 0.

### S26: projects/sanad/product/content/academy/lessons/construction/const-notched-trowel-setting.ar.json, quiz q1 options
Problem: P13
Old text:
```json
      "options": [
        "تتيح القنوات المستقيمة خروج الهواء المحبوس عند كبس البلاط",
        "تحتاج الأقواس المتموجة إلى ضعف كمية ماء الخلط داخل الدلو",
        "تسرّع الخطوط المتوازية زمن الجفاف تحت أرضيات القبو المغلقة",
        "يدفع المعجون المتموّج الفواصل البلاستيكية للأعلى خارج الفتحات"
      ],
```
New text:
```json
      "options": [
        "تتيح القنوات المستقيمة خروج الهواء المحبوس عند كبس البلاط",
        "تحتفظ الخطوط المنحنية بكمية لاصق أكبر ترفع البلاط قليلًا",
        "تجف الخطوط المتوازية أبطأ فيمنح العامل وقتًا أطول للضبط",
        "تتشبث الأخاديد المستقيمة بأضلاع ظهر البلاط أفضل من المنحنية"
      ],
```
Why: Mirrors S25 in Arabic with the same key index.

### S27: projects/sanad/product/content/academy/lessons/construction/const-patch-plaster-and-skimming.en.json, quiz q1 options
Problem: P14
Old text:
```json
      "options": [
        "Thick paste bonds tightly faster than two separate thin coats",
        "Extra moisture seals porous bricks inside dry hallway rooms",
        "Heavy wet render sags downward and shrinks with deep cracking",
        "Dry room air freezes outer edges into polished marble glaze"
      ],
```
New text:
```json
      "options": [
        "The thick paste clings more firmly because it keeps its moisture longer",
        "The single coat sets harder because less air reaches the deep render",
        "Heavy wet render sags downward and shrinks with deep cracking",
        "The heavy layer fills the hole evenly and needs almost no sanding"
      ],
```
Why: Uses plausible thick-coat hopes and drying myths instead of marble glaze; key stays at index 2.

### S28: projects/sanad/product/content/academy/lessons/construction/const-patch-plaster-and-skimming.ar.json, quiz q1 options
Problem: P14
Old text:
```json
      "options": [
        "يلتصق المعجون السميك أسرع وأقوى من طبقتين رقيقتين منفصلتين",
        "تحبس الرطوبة الزائدة البلوك المسامي داخل الغرف الداخلية الجافة",
        "تنزلق القصارة الثقيلة للأسفل وتنكمش مع ظهور تشققات عميقة",
        "يجمّد هواء الغرفة الجاف الحواف الخارجية كسطح رخامي مصقول"
      ],
```
New text:
```json
      "options": [
        "تلتصق العجينة السميكة بقوة أكبر لأنها تحبس رطوبتها مدة أطول",
        "تتصلب الطبقة الواحدة أقسى لأن الهواء يصل إلى القصارة العميقة أقل",
        "تنزلق القصارة الثقيلة للأسفل وتنكمش مع ظهور تشققات عميقة",
        "تملأ الطبقة الثقيلة الحفرة باستواء وتحتاج صنفرة خفيفة جدًا"
      ],
```
Why: Mirrors S27 in Arabic; key stays at index 2.

### S29: projects/sanad/product/content/academy/lessons/construction/const-plaster-drywall-materials.en.json, quiz q1 options
Problem: P15
Old text:
```json
      "options": [
        "Two heavy coats of ordinary interior bedroom ceiling emulsion",
        "A continuous waterproofing membrane applied beneath tile adhesive",
        "A thin wipe of dry gypsum filler spread across every paper face",
        "Extra bright bathroom lighting to evaporate standing shower spray"
      ],
```
New text:
```json
      "options": [
        "Two coats of exterior masonry paint sealed over every paper face",
        "A continuous waterproofing membrane applied beneath tile adhesive",
        "A thick skim of cement render trowelled directly over the green paper",
        "Closed-cell foam tape run along the joints between the boards"
      ],
```
Why: Replaces flippant options with realistic waterproofing shortcuts a beginner might try; key remains at index 1.

### S30: projects/sanad/product/content/academy/lessons/construction/const-plaster-drywall-materials.ar.json, quiz q1 options
Problem: P15
Old text:
```json
      "options": [
        "طبقتين سميكتين من دهان أسقف غرف النوم العادي فوق الورق",
        "غشاء عزل مائي متواصل يُطبّق أسفل طبقة لاصق البلاط",
        "مسحة رقيقة من معجون الجبس الجاف فوق كل أوجه الورق",
        "إضاءة حمام أقوى لتسريع تبخّر رذاذ الاستحمام اليومي"
      ],
```
New text:
```json
      "options": [
        "طبقتان من دهان البناء الخارجي تُغلقان أوجه الورق كاملة",
        "غشاء عزل مائي متواصل يُطبّق أسفل طبقة لاصق البلاط",
        "طبقة سميكة من القصارة الإسمنتية تُفرد مباشرة فوق الورق الأخضر",
        "شريط فوم مغلق الخلايا يُلصق على فواصل الألواح فقط"
      ],
```
Why: Mirrors S29 in Arabic; key stays at index 1.

### S31: projects/sanad/product/content/academy/lessons/construction/const-repointing-masonry-joints.en.json, quiz q1 options
Problem: P16
Old text:
```json
      "options": [
        "Harder cement traps moisture and cracks brittle brick faces outward",
        "Soft mortar glows much brighter underneath evening porch lighting",
        "Dense pure cement falls rapidly downward out of vertical joints",
        "Breathable lime prevents wooden hawks from wearing flat smoothly"
      ],
```
New text:
```json
      "options": [
        "Harder cement traps moisture and cracks brittle brick faces outward",
        "Softer mortar grips smooth brick faces more tightly as it cures",
        "Hard mortar shrinks away from joints and lets rain pour straight in",
        "Breathable mortar sets faster in shade and reduces damp staining"
      ],
```
Why: Plausible mortar-performance beliefs replace glowing mortar and worn hawks; key stays at index 0.

### S32: projects/sanad/product/content/academy/lessons/construction/const-repointing-masonry-joints.ar.json, quiz q1 options
Problem: P16
Old text:
```json
      "options": [
        "يحبس الإسمنت الصلب الرطوبة ويشقّ وجه الطوب الهش نحو الخارج",
        "تضيء المونة الأطرى أكثر بكثير تحت مصابيح الشرفة المسائية",
        "يتساقط الإسمنت النقي الكثيف سريعًا من الفواصل الرأسية الضيقة",
        "يمنع الجير المتنفس تآكل ألواح الحمل الخشبية عند الحواف"
      ],
```
New text:
```json
      "options": [
        "يحبس الإسمنت الصلب الرطوبة ويشقّ وجه الطوب الهش نحو الخارج",
        "تلتصق المونة الأطرى بأوجه الطوب الملساء بقوة أكبر عند الجفاف",
        "تتقلص المونة الصلبة بعيدًا عن الفواصل وتدخل المطر بسرعة",
        "تجف المونة المتنفسة أسرع في الظل وتقلل بقع الرطوبة"
      ],
```
Why: Mirrors S31 in Arabic with the same key position.

### S33: projects/sanad/product/content/academy/lessons/construction/const-scaffold-ladder-inspection-awareness.en.json, quiz q1 options
Problem: P17
Old text:
```json
      "options": [
        "Raising lowest steel tubes cleanly above damp morning dew drops",
        "Spreading vertical leg loads wider so feet cannot sink or shift",
        "Insulating heavy horizontal ledgers smoothly against wind noise",
        "Marking exact paint colour boundaries beside lower garden beds"
      ],
```
New text:
```json
      "options": [
        "Keeping the steel base plates clean and dry above damp ground",
        "Spreading vertical leg loads wider so feet cannot sink or shift",
        "Levelling slight slopes so the upright standards stand truly plumb",
        "Protecting paving from rust stains underneath the steel legs"
      ],
```
Why: Replaces flippant options with plausible scaffold-base misconceptions; key remains at index 1.

### S34: projects/sanad/product/content/academy/lessons/construction/const-scaffold-ladder-inspection-awareness.ar.json, quiz q1 options
Problem: P17
Old text:
```json
      "options": [
        "لرفع الأنابيب عن ندى الصباح الرطب",
        "لتوزيع أحمال القوائم ومنعها من الغوص أو الميلان",
        "لعزل العوارض الأفقية الثقيلة بهدوء عن ضجيج الرياح العالية",
        "لتحديد حدود ألوان الدهان بدقة بجانب أحواض الحديقة السفلية"
      ],
```
New text:
```json
      "options": [
        "لإبقاء صفائح الارتكاز الفولاذية جافة ونظيفة فوق الأرض الرطبة",
        "لتوزيع أحمال القوائم ومنعها من الغوص أو الميلان",
        "لتسوية الميلان الطفيف كي تقف القوائم عمودية تمامًا",
        "لحماية الرصف من بقع صدأ الحديد أسفل أرجل السقالة"
      ],
```
Why: Mirrors S33 in Arabic; key remains at index 1.

### S35: projects/sanad/product/content/academy/lessons/construction/const-site-safety-ppe.en.json, quiz q1 options
Problem: P18
Old text:
```json
      "options": [
        "They tear sharply against clean smooth plastic mixing tubs",
        "They trap dry heat and make metal trowels slip from your grip",
        "They soak up alkaline slurry and press it directly onto skin",
        "They leave dark dye stains across wet cement wall finishes"
      ],
```
New text:
```json
      "options": [
        "They tear easily when gripping rough concrete blocks and steel trowels",
        "They let fine dry cement dust pass straight through to the skin",
        "They soak up alkaline slurry and press it directly onto skin",
        "They stiffen when wet and restrict finger movement while trowelling"
      ],
```
Why: Replaces jokes with plausible glove-selection mistakes; key remains at index 2.

### S36: projects/sanad/product/content/academy/lessons/construction/const-site-safety-ppe.ar.json, quiz q1 options
Problem: P18
Old text:
```json
      "options": [
        "لأنها تتمزق سريعًا عند ملامسة أحواض الخلط البلاستيكية الملساء",
        "لأنها تحبس الحرارة الجافة فتجعل الموالج المعدنية تنزلق من يدك",
        "لأنها تمتص الخليط القلوي وتبقيه ملتصقًا مباشرة فوق جلد اليد",
        "لأنها تترك بقعًا داكنة على وجه القصارة الإسمنتية الرطبة"
      ],
```
New text:
```json
      "options": [
        "تتمزق بسهولة عند الإمساك ببلوك خشن أو موالج فولاذية",
        "تسمح بمرور غبار الإسمنت الجاف الناعم مباشرة إلى الجلد",
        "لأنها تمتص الخليط القلوي وتبقيه ملتصقًا مباشرة فوق جلد اليد",
        "تتيبس عند ابتلالها فتمنع حركة الأصابع أثناء المحارة"
      ],
```
Why: Mirrors S35 in Arabic; key remains at index 2.

### S37: projects/sanad/product/content/academy/lessons/construction/const-small-slab-formwork-prep.en.json, quiz q1 options
Problem: P19
Old text:
```json
      "options": [
        "Organic roots trap damp air that brightens grey cement too fast",
        "Soft topsoil decays and compresses unevenly, cracking the slab",
        "Dry grass stems turn concrete mix sticky against flat wood floats",
        "Dark garden soil stops steel stakes from entering firm ground"
      ],
```
New text:
```json
      "options": [
        "Grass roots hold rainwater under the slab and stop it curing evenly",
        "Soft topsoil decays and compresses unevenly, cracking the slab",
        "Organic soil expands when wet and lifts the new pad out of level",
        "Dark topsoil carries salts that prevent the concrete from hardening"
      ],
```
Why: Replaces odd options with realistic reasons beginners might confuse with the true settlement cause; key stays at index 1.

### S38: projects/sanad/product/content/academy/lessons/construction/const-small-slab-formwork-prep.ar.json, quiz q1 options
Problem: P19
Old text:
```json
      "options": [
        "تحبس الجذور العضوية هواءً رطبًا يفتّح لون الإسمنت بسرعة كبيرة",
        "تتحلّل التربة السطحية وتنضغط بتفاوت فتتشقق البلاطة فوقها",
        "تجعل سيقان العشب الجافة الخرسانة تلتصق بالمساطر الخشبية",
        "تمنع التربة الداكنة دخول الأوتاد الفولاذية داخل الأرض الصلبة"
      ],
```
New text:
```json
      "options": [
        "تحبس جذور العشب ماء المطر تحت البلاطة فلا تجف الخرسانة بانتظام",
        "تتحلّل التربة السطحية وتنضغط بتفاوت فتتشقق البلاطة فوقها",
        "تنتفخ التربة العضوية عند ابتلالها وترفع البلاطة الجديدة عن الاستواء",
        "تحمل التربة الداكنة أملاحًا تمنع الخرسانة من التصلب"
      ],
```
Why: Mirrors S37 in Arabic; key stays at index 1.

### S39: projects/sanad/product/content/academy/lessons/construction/const-spalling-crack-patching.en.json, quiz q1 options
Problem: P20
Old text:
```json
      "options": [
        "Wet steel shrinks rapidly inward and pulls loose mortar downward",
        "Expanding rust pushes strongly outward with far greater volume",
        "Warm winter sun turns alkaline grey paste into soft white chalk",
        "Water droplets dissolve rough stone gravel around shiny iron bars"
      ],
```
New text:
```json
      "options": [
        "Wet steel shrinks inward and pulls the surrounding mortar away from it",
        "Expanding rust pushes strongly outward with far greater volume",
        "Rust draws water from the air and softens the concrete around the bar",
        "Rust eats the steel until the bar fails and pulls the cover inward"
      ],
```
Why: Uses plausible corrosion misconceptions instead of sun turning paste to chalk; key remains at index 1.

### S40: projects/sanad/product/content/academy/lessons/construction/const-spalling-crack-patching.ar.json, quiz q1 options
Problem: P20
Old text:
```json
      "options": [
        "لأن الحديد الرطب ينكمش للداخل ويسحب المونة السائبة للأسفل",
        "لأن الصدأ المتمدد يدفع للخارج بقوة وحجم أكبر بكثير",
        "لأن شمس الشتاء تحوّل العجينة القلوية إلى طباشير أبيض طري",
        "لأن قطرات الماء تذيب الحصى الخشن حول الأسياخ اللامعة"
      ],
```
New text:
```json
      "options": [
        "لأن الحديد الرطب ينكمش للداخل فيسحب الغلاف الخرساني بعيدًا عنه",
        "لأن الصدأ المتمدد يدفع للخارج بقوة وحجم أكبر بكثير",
        "لأن الصدأ يسحب الرطوبة من الهواء فيلين الخرسانة المحيطة بالسيخ",
        "لأن الصدأ يأكل الفولاذ حتى ينكسر السيخ فيسحب الغطاء نحو الداخل"
      ],
```
Why: Mirrors S39 in Arabic; key remains at index 1.

### S41: projects/sanad/product/content/academy/lessons/construction/const-structural-height-boundaries.en.json, quiz q1 options
Problem: P21
Old text:
```json
      "options": [
        "Widening a doorway beneath a window lintel",
        "Refreshing loose grout between sound wall tiles",
        "Notching a concrete column neatly to hide a narrow water pipe",
        "Deepening a soil trench beside an old stone wall footing alone"
      ],
```
New text:
```json
      "options": [
        "Replacing a loose half-brick beside a doorway lintel",
        "Refreshing loose grout between sound wall tiles",
        "Cutting a shallow channel in a block wall for a new cable",
        "Chipping a small spalled patch off the underside of a balcony"
      ],
```
Why: Replaces obviously dangerous choices with innocent-sounding tasks that still belong to specialists, so the question tests understanding of the boundary; key stays at index 1.

### S42: projects/sanad/product/content/academy/lessons/construction/const-structural-height-boundaries.ar.json, quiz q1 options
Problem: P21
Old text:
```json
      "options": [
        "توسيع فتحة باب أسفل عتب نافذة خرساني قائم في الجدار",
        "تجديد روبة حمام متفككة بين بلاطات جدار ثابتة ومتماسكة",
        "نحت تجويف داخل عمود خرساني لإخفاء أنبوب ماء رفيع",
        "تعميق خندق ترابي بجانب قاعدة جدار حجري قديم بمفردك"
      ],
```
New text:
```json
      "options": [
        "استبدال نصف طوبة سائبة بجانب عتب باب خرساني",
        "تجديد روبة حمام متفككة بين بلاطات جدار ثابتة ومتماسكة",
        "حفر مجرى ضحل في جدار بلوك لتمرير كابل جديد",
        "نحت رقعة متقشرة صغيرة من أسفل شرفة خرسانية"
      ],
```
Why: Mirrors S41 in Arabic; key stays at index 1.

### S43: projects/sanad/product/content/academy/lessons/construction/const-tile-layout-and-cutting.en.json, quiz q1 options
Problem: P22
Old text:
```json
      "options": [
        "Wider balanced border cuts look cleaner and resist cracking better",
        "Shifting lines cuts down the total amount of floor adhesive needed",
        "Narrow edge strips dry much slower than central whole room tiles",
        "Centre-shifted rows eliminate diagonal squareness checks cleanly"
      ],
```
New text:
```json
      "options": [
        "Wider balanced border cuts look cleaner and resist cracking better",
        "Shifting the line reduces the total number of tiles needed for the room",
        "Narrow border strips need more adhesive and take longer to set",
        "Moving the line corrects out-of-square room corners without trimming"
      ],
```
Why: Replaces flippant options with realistic layout misconceptions; key stays at index 0.

### S44: projects/sanad/product/content/academy/lessons/construction/const-tile-layout-and-cutting.ar.json, quiz q1 options
Problem: P22
Old text:
```json
      "options": [
        "تبدو القصات الأعرض أنظف وتقاوم التشقق والكسر بشكل أفضل",
        "يقلل تحريك الخطوط إجمالي كمية لاصق الأرضيات المطلوبة",
        "تجف الشرائح الطرفية الضيقة أبطأ بكثير من البلاط الوسطي",
        "تلغي الصفوف المزاحة الحاجة إلى فحص تعامد القطرين"
      ],
```
New text:
```json
      "options": [
        "تبدو القصات الأعرض أنظف وتقاوم التشقق والكسر بشكل أفضل",
        "يقلل تحريك الخط عدد البلاط الكلي المطلوب للغرفة",
        "تحتاج شرائح الأطراف الضيقة لاصقًا أكثر وتتأخر في الجفاف",
        "يصحح تحريك الخط زوايا الغرفة غير القائمة دون قص"
      ],
```
Why: Mirrors S43 in Arabic; key stays at index 0.

### S45: projects/sanad/product/content/academy/lessons/construction/const-tile-types-and-adhesives.en.json, quiz q1 options
Problem: P23
Old text:
```json
      "options": [
        "Ready-mixed paste dries only in air and grips dense porcelain weakly",
        "Porcelain reacts chemically with white plastic lids inside ready tubs",
        "Polymer powders turn grey grout seams permanently glossy and smooth",
        "Tub paste shrinks fast enough to shatter thick stone floor slabs"
      ],
```
New text:
```json
      "options": [
        "Ready-mixed paste dries only in air and grips dense porcelain weakly",
        "Tub paste contains too much water and swells dense porcelain tiles",
        "Powdered adhesive sets by drying faster than ready-mixed tub paste",
        "Tub paste only works on porous stone and cannot be spread on walls"
      ],
```
Why: Replaces jokes with plausible tub-adhesive misconceptions about swelling, drying and substrate use; key stays at index 0.

### S46: projects/sanad/product/content/academy/lessons/construction/const-tile-types-and-adhesives.ar.json, quiz q1 options
Problem: P23
Old text:
```json
      "options": [
        "لأن المعجون الجاهز يجف بالهواء فقط ويمسك البورسلان بضعف",
        "لأن البورسلان يتفاعل كيميائيًا مع أغطية العلب البلاستيكية",
        "لأن البودرة المعدّلة تحوّل الروبة الرمادية إلى سطح لامع",
        "لأن المعجون ينكمش بقوة تكفي لتحطيم البلاطات الحجرية السميكة"
      ],
```
New text:
```json
      "options": [
        "لأن المعجون الجاهز يجف بالهواء فقط ويمسك البورسلان بضعف",
        "لأن معجون الدلو يحوي ماءً كثيرًا فينفخ بلاط البورسلان الكثيف",
        "لأن اللاصق البودرة يجف بالهواء أسرع من المعجون الجاهز",
        "لأن المعجون الجاهز لا يصلح إلا للحجر المسامي ولا يُفرد على الجدران"
      ],
```
Why: Mirrors S45 in Arabic; key stays at index 0.

### S47: projects/sanad/product/content/academy/lessons/construction/const-wall-bonds-and-joints.en.json, quiz q2 options
Problem: P24
Old text:
```json
      "options": [
        "Staggered courses let rain soak into brick cores",
        "Aligned vertical seams require twice as much sand in dry weather",
        "Offsetting spreads load and resists straight vertical cracks",
        "Staggering eliminates the need to check horizontal rows with a level"
      ],
```
New text:
```json
      "options": [
        "Staggered bonds allow thinner mortar beds so walls dry more quickly",
        "Stacked vertical seams shrink more and pull the wall height down",
        "Offsetting spreads load and resists straight vertical cracks",
        "Staggering removes the need to check each course with a spirit level"
      ],
```
Why: Replaces flippant options with plausible bond misconceptions; key remains at index 2.

### S48: projects/sanad/product/content/academy/lessons/construction/const-wall-bonds-and-joints.ar.json, quiz q2 options
Problem: P24
Old text:
```json
      "options": [
        "يسمح التدرّج بتسرّب ماء المطر ببطء داخل فراغات الطوب الداخلية",
        "تحتاج الفواصل المصطفة إلى ضعف كمية الرمل خلال الطقس الجاف",
        "يوزع التناوب الأحمال للأسفل ويقاوم التشققات الرأسية المستقيمة",
        "يلغي التدرّج الحاجة إلى فحص استواء الصفوف الأفقية بميزان الماء"
      ],
```
New text:
```json
      "options": [
        "يتيح الترابط المتدرج طبقات مونة أرق فتجف الجدران أسرع",
        "تنكمش الفواصل الرأسية المصطفة أكثر فتخفض ارتفاع الجدار",
        "يوزع التناوب الأحمال للأسفل ويقاوم التشققات الرأسية المستقيمة",
        "يلغي التدرج الحاجة إلى فحص كل مدماك بميزان الماء"
      ],
```
Why: Mirrors S47 in Arabic; key remains at index 2.

### S49: projects/sanad/product/content/academy/lessons/construction/const-wall-prep-bonding-coats.en.json, quiz q1 options
Problem: P25
Old text:
```json
      "options": [
        "Its rough bumpy grit creates physical hooks for render to grip",
        "Its white pigment hides steel stains under paint",
        "It dissolves oily kitchen grease permanently into harmless silt",
        "It turns smooth dense concrete soft enough for small brass nails"
      ],
```
New text:
```json
      "options": [
        "Its rough bumpy grit creates physical hooks for render to grip",
        "It seals the smooth concrete so no moisture escapes from the render",
        "It neutralises dust and oils left on the concrete surface",
        "It adds a flat levelling layer so the wall can be skimmed thinner"
      ],
```
Why: Replaces jokes with plausible dash-coat misconceptions about curing, cleaning and levelling; key remains at index 0.

### S50: projects/sanad/product/content/academy/lessons/construction/const-wall-prep-bonding-coats.ar.json, quiz q1 options
Problem: P25
Old text:
```json
      "options": [
        "توفّر نتوءاتها الخشنة تشابكًا ماديًا تمسك به طبقة القصارة",
        "تُخفي صبغتها البيضاء الفاتحة بقع صدأ الحديد أسفل الدهان",
        "تُذيب دهون المطبخ العالقة وتحوّلها إلى طمي ناعم غير ضار",
        "تجعل الخرسانة الكثيفة أطرى لتقبل مسامير النحاس الصغيرة"
      ],
```
New text:
```json
      "options": [
        "توفّر نتوءاتها الخشنة تشابكًا ماديًا تمسك به طبقة القصارة",
        "تغلق سطح الخرسانة الملساء فلا تتسرب الرطوبة من القصارة",
        "تعادل الغبار والزيوت المتبقية على سطح الخرسانة",
        "تضيف طبقة تسوية مستوية كي تُكسى القصارة أرق"
      ],
```
Why: Mirrors S49 in Arabic; key remains at index 0.

### S51: projects/sanad/product/content/academy/lessons/construction/const-wet-room-waterproofing-layers.en.json, quiz q1 options
Problem: P26
Old text:
```json
      "options": [
        "Cement grout stays porous and lets moisture behind",
        "Porcelain soaks up hot water every morning",
        "Grout shrinks into open air spaces whenever bathroom fans run dry",
        "Tile adhesive softens straight away against plain cold tap water"
      ],
```
New text:
```json
      "options": [
        "Cement grout stays porous and lets moisture behind",
        "Porcelain tiles slowly absorb warm shower water through their glazed surface",
        "Grout expands when warmed by showers and opens hairline gaps around tiles",
        "Tile adhesive dissolves gradually under repeated contact with soapy water"
      ],
```
Why: Replaces flippant options with plausible wet-room myths about porcelain, thermal movement and soap; key stays at index 0.

### S52: projects/sanad/product/content/academy/lessons/construction/const-wet-room-waterproofing-layers.ar.json, quiz q1 options
Problem: P26
Old text:
```json
      "options": [
        "تبقى الروبة مسامية فتسمح بمرور الرطوبة خلفها",
        "يمتص البورسلان كميات كبيرة من الماء الساخن في كل صباح",
        "تنكمش الروبة لتصبح فراغات هواء مفتوحة عندما تجف المراوح",
        "يلين لاصق البلاط فورًا عند ملامسته لماء الصنبور البارد"
      ],
```
New text:
```json
      "options": [
        "تبقى الروبة مسامية فتسمح بمرور الرطوبة خلفها",
        "يمتص بلاط البورسلان ماء الدش الدافئ ببطء عبر سطحه المزجج",
        "تتمدد الروبة بالحرارة من الدش فتفتح فجوات شعرية حول البلاط",
        "يذوب لاصق البلاط تدريجيًا مع ملامسة الماء والصابون المتكررة"
      ],
```
Why: Mirrors S51 in Arabic; key stays at index 0.
