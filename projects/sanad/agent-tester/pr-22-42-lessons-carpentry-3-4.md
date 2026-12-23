# Lesson tester findings, 42-lessons-carpentry-3-4, agent pull request #22

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=22 task=42-lessons-carpentry-3-4 head=e507270a370a2d86cec3508c90cb7bbb8c0c0cd8 model=opencode-go/deepseek-v4.1-flash started=2026-12-23T17:45Z finished=2026-12-23T18:05Z queued=2026-12-23T17:45:19Z job_started=2026-12-23T17:45:26Z job_finished=2026-12-23T18:05:44Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=50 input=325374 output=53157 reasoning=99625 cache_read=11436544 cache_write=0 total=11914700 cost_usd=0 (plan reports no price)

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-23-42-lessons-carpentry-3-4-1.md (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-deck-ledger-drainage.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-deck-ledger-drainage.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-exterior-door-weathering.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-exterior-door-weathering.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-kitchen-cabinet-layout.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-kitchen-cabinet-layout.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-mortise-tenon-dovetails.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-mortise-tenon-dovetails.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-pergola-shade-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-pergola-shade-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-routing-shaping-concepts.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-routing-shaping-concepts.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-saw-blade-geometry.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-saw-blade-geometry.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stain-matching-topcoats.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stain-matching-topcoats.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stairs-railing-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-stairs-railing-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-wood-movement-moisture.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l3-wood-movement-moisture.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-codes-permits-boundaries.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-codes-permits-boundaries.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-cut-lists-waste-factors.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-cut-lists-waste-factors.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-estimating-time-materials.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-estimating-time-materials.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-historic-furniture-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-historic-furniture-care.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-installation-snagging.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-installation-snagging.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-machine-maintenance-records.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-machine-maintenance-records.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-quoting-client-handover.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-quoting-client-handover.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-reading-joinery-drawings.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-reading-joinery-drawings.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-rot-pest-structural-triage.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-rot-pest-structural-triage.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-workshop-layout-dust.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-l4-workshop-layout-dust.en.json (added)

## Findings

# Lesson tester findings, 42-lessons-carpentry-3-4, round 1

## Summary
The 20 new Carpentry & Woodworking lessons (level 3 and 4, English and Arabic) are well structured, concrete, safety-first, and factually sound on the checked points; all 40 changed files were read in full. However, every one of the 100 quiz questions (20 lessons × 5) fails the owner's quiz rule: the right answer can be picked from the options alone, and most wrong options are jokes, unrelated parts/steps, or impossible effects rather than plausible beginner mistakes. There is also one picture brief missing required eye protection and three low-severity Arabic/English parity slips. The quizzes must be rewritten; verdict FAIL.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| P1 | medium | carp-l3-saw-blade-geometry.en.json / .ar.json | quiz q1-q5 | All five answers are guessable from the options alone; wrong options include impossible/unrelated ideas: blade bending around curves (q1), zero-bevel raker/extra-wide kerf (q2), arbor flange vibrating the fence or riving knife flexing (q3), pawls clamping flat or shutting off the motor (q4), feeding behind the fence or swapping blades without the knife (q5). | Replace wrong options with realistic same-part misconceptions; drafts S1-S10 (both languages). |
| P2 | medium | carp-l3-routing-shaping-concepts.en.json / .ar.json | quiz q1-q5 | All five answers are guessable from options alone: q1 wood cooling the flutes or dust port airflow; q2 clockwise feed "so dust ejects toward centre" or alternating/pushing corners; q3 skipping clamping or loose collet for quick swaps; q4 hose keeping cord clear or suction clamping work; q5 switch off with plug reachable or extractor cooling collet. | Replace with plausible feed, collet, clamping, and dust-control misconceptions; drafts S11-S20. |
| P3 | medium | carp-l3-deck-ledger-drainage.en.json / .ar.json | quiz q1-q5 | All five answers are guessable from options alone; distractors include impossible/unrelated effects: zinc screws staying loose in winter air, indoor screws expanding and splitting boards, stainless steel stopping rain wetting gaps (q1), flashing stopping sun fading siding or raising deck level (q2), skirting drawing insects, bolts loosening in heat or concrete crumbling in shade (q3), caulking/waiting for summer (q4), pried-up boards/indoor laminate/sun blocking hangers (q5). | Replace with real corrosion, drainage, ventilation, and ledger-failure misconceptions; drafts S21-S30. |
| P4 | medium | carp-l3-stairs-railing-awareness.en.json / .ar.json | quiz q1-q5 | All five answers are guessable from options alone; q1 uses a "narrow trim strip", q2 asks about trim strips/baluster alignment/seasonal expansion, q3 offers nosing cap and riser board as "anchor", q4 makes notching/gluing obviously bad, q5 has "all noise requires demolition" and "hazards disappear in dry air". | Replace with plausible stair-part and fall-protection misconceptions; drafts S31-S40. |
| P5 | medium | carp-l3-pergola-shade-planning.en.json / .ar.json | quiz q1-q5 | All five answers are guessable from options alone; wrong options are impossible/unrelated: slats warping "within days", rain running uphill (q2), painting beams brown to absorb rain, indoor drywall nails (q3), thicker posts creating midday shadows (q4), testing soil with scraps or staining buried posts (q5). | Replace with plausible racking, uplift, rot, shade, and utility-locating mistakes; drafts S41-S50. |
| P6 | medium | carp-l4-machine-maintenance-records.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: tags repairing insulation overnight or alerting timber yard (q1), dust bag/lights/stain for scorch (q2), tape/slow down/DIY plug for split cord (q3), log replacing glasses or letting beginners open motors (q4), brushing sawdust/logging/storing sticks as "licensed electrician repair" (q5). | Replace with plausible safe-use and service-boundary distractors; drafts S51-S60. |
| P7 | medium | carp-l4-workshop-layout-dust.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: compressed air packing hinges or leaving glue open (q1), wires/boxes cooling tins (q1), storing solvents right beside heater/offcuts/sunny sill (q2), oil benches beside grinder/extension cords/blocked exit (q3), planter/veneer/rag shelf as things never blocked (q4), chaining strips/tape/switch splice (q5). | Replace with plausible dust, storage, zoning, egress, and circuit misconceptions; drafts S61-S70. |
| P8 | medium | carp-l3-mortise-tenon-dovetails.en.json / .ar.json | quiz q1-q5 | All five answers are guessable from options alone; q1 wrong options are real joints but the right wording ("flared tails against pull") echoes the question; q2 has glue absorption/grain rotation; q3 has glue locking clamps or fibres shrinking; q4 has lubricating with glue or hammering flat; q5 has hidden steel pins carrying load. | Replace with plausible joint-mechanics and dry-fit mistakes; drafts S71-S80. |
| P9 | medium | carp-l3-wood-movement-moisture.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 diagonal movement regardless of grain; q2 glue dissolving or dry air stretching rails; q3 exterior glue bead or nails through corner blocks; q4 gravity bending boards flat or trapping dust; q5 top finish increasing hardness or underside expanding faster. | Replace with plausible moisture-movement and finishing misconceptions; drafts S81-S90. |
| P10 | medium | carp-l3-kitchen-cabinet-layout.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 water draining under kickboard / wall cabinets on worktop; q2 scribe supporting granite or locking cabinets to plasterboard; q3 quick shop template/photos; q4 cutting studs or hiding valves behind dishwasher; q5 tightening anchors more on lowest cabinet. | Replace with plausible datum, filler, manual, service-access and reveal misconceptions; drafts S91-S100. |
| P11 | medium | carp-l3-exterior-door-weathering.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 sill pan raising door to clear carpet / stiffening head casing / stopping hinge squeak; q2 lower beads blocking sunlight or sealant washing paint; q3 indoor brass/zinc/iron hinges as exterior choices; q4 bright shade/dust or checking baseboards; q5 widening frame gap to vent smoke. | Replace with plausible water-path, seal, hardware and fire-door mistakes; drafts S101-S110. |
| P12 | medium | carp-l3-stain-matching-topcoats.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 testing under leg/on printed chart/old painted frame; q2 hot soapy vinegar or mineral spirits for shellac; q3 cross-breeze/rags/sanding dust instead of porous earlywood; q4 weight flattening dust or topcoat releasing stain; q5 paste wax as penetrating oil/fast tint/two-part lacquer. | Replace with plausible stain, solvent, cure and wax misconceptions; drafts S111-S120. |
| P13 | medium | carp-l4-codes-permits-boundaries.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 clearly a harmless bookcase vs obvious structural cuts; q2 fire door "softwood veneer"/paint reflections; q3 removing skirting or cutting a strip to test load; q4 matching lacquer/pulls/Internet cables as life-safety constraint; q5 waiving inspections or lowering delivery charges. | Replace with plausible approval, fire-door, load-path and egress misconceptions; drafts S121-S128 and S205-S206 (q1). |
| P14 | medium | carp-l4-cut-lists-waste-factors.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 hinges/glue weight/stain in end grain; q2 drawer fronts rotating/veneer tape/back panel thickness; q3 veneer tape/wall cabinet pipe gap/door threshold gap; q4 indoor cup hinges/dry winter swelling/glue curing; q5 hinges, drying intervals or socket height as defect allowance. | Replace with plausible cut-list, kerf, grain and waste misconceptions; drafts S129-S138. |
| P15 | medium | carp-l4-estimating-time-materials.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 plain material items vs consumables; q2 active hours ignoring drying or vans curing coatings; q3 profit/optional pulls/replacing quotes as contingency; q4 silent inclusion or postponing socket move; q5 old quotes locking stainless or waiving fees. | Replace with plausible estimating and scope misconceptions; drafts S139-S148. |
| P16 | medium | carp-l4-historic-furniture-care.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 hide glue as plastic gap filler/waterproof; q2 wax putty/sand flat/spray coat; q3 sanding softening leg glue or cooling shellac; q4 dust/knob/flat-pack scuffs vs marquetry; q5 soap water/mineral spirits/linseed oil for shellac. | Replace with plausible conservation and finish-repair misconceptions; drafts S149-S158. |
| P17 | medium | carp-l4-installation-snagging.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 raking light bending hinges/cooling lacquer/measuring moisture; q2 natural colour/seasonal clearance/handle wipe mark as safety-critical; q3 dust glossy apron/sawdust pushing brackets/swelling fronts; q4 wet mopping/scouring pads/stacking dishes; q5 speaking while loading tools/vague sentence/leaving unrecorded. | Replace with plausible handover and snagging misconceptions; drafts S159-S168. |
| P18 | medium | carp-l4-quoting-client-handover.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 short titles eliminating warranty or speeding drying; q2 build quietly/ignore request/cheaper slides; q3 chemical tins/used discs/old drawings; q4 electricians discounting or speeding cure; q5 clear coat freezing colour or sunlight removing seasonal movement. | Replace with plausible scope, variation and handover misconceptions; drafts S169-S178. |
| P19 | medium | carp-l4-reading-joinery-drawings.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 finish schedule vs section; q2 glass insert/structural brace/pocket track for swing triangle; q3 pencils wearing/printers shrinking overnight; q4 stain match/shelf load/screw grade for plan view; q5 pinning both versions/waiting until handover. | Replace with plausible drawing-convention and revision-control misconceptions; drafts S179-S188. |
| P20 | medium | carp-l4-rot-pest-structural-triage.en.json / .ar.json | quiz q1-q5 | All five answers are guessable: q1 painted edges/weathering/end checking for active insects; q2 filler stopping sun/greying copper/peeling topcoat; q3 harmless grey tinting/brush pass/drawer pulls for dry rot; q4 finisher/supplier/store clerk vs engineer; q5 unlabelled chemicals/tape/soapy wash. | Replace with plausible rot, frass, and specialist-referral misconceptions; drafts S189-S198. |
| P21 | medium | carp-l3-stain-matching-topcoats.en.json / .ar.json | picture brief for image "Light inter-coat de-nibbing along the grain with nitrile gloves" / "التنعيم الخفيف بين الطبقات..." | Brief shows nitrile gloves and dust respirator but omits safety glasses, although lesson text requires safety glasses during finishing/de-nibbing. | Add sealed safety glasses to the person's PPE in both picture briefs; drafts S199-S200. |
| P22 | low | carp-l3-saw-blade-geometry; carp-l3-pergola-shade-planning; carp-l4-installation-snagging (.ar.json vs .en.json) | prose blocks | Small parity slips: saw Arabic block 1 adds a guard-size warning absent from English; pergola Arabic omits "purlins or battens"; installation Arabic omits "lazy Susan" (using "hinge" instead) and "splashbacks". | Align both languages; drafts S201-S204. |

## Quiz answered blind
All 20 lessons: 5 questions answered from the lesson text, 5 matched the key, 0 mismatches (100/100). The blind check does not add confidence because every question was already answerable from its options alone before consulting the lesson; see P1-P20. No question had two defensible right answers from the text, and no correct answer was untaught.

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| F1 | carp-l3-saw-blade-geometry, block 2 and q3-q4 | Rising rear teeth cause kickback; riving knife holds the kerf open; anti-kickback pawls restrain rearward throw. | confirmed | https://en.wikipedia.org/wiki/Riving_knife — riving knife rides in the kerf to prevent jamming that ejects stock rearward; rear rising teeth produce kickback; pawls restrain the board during kickback. |
| F2 | carp-l3-routing-shaping-concepts block 3; carp-l3-workshop-layout-dust / carp-l3-saw-blade-geometry dust warnings | Wood dust is a serious lung hazard; extract at source; do not clear it with compressed air or dry sweeping; use suitable RPE for dusty jobs. | confirmed | https://www.hse.gov.uk/woodworking/wooddust.htm — hardwood dust can cause cancer, fine settled dust damages lungs, LEV must capture dust at machines, never use compressed air or sweep, suitable face mask may be needed for dusty jobs. |
| F3 | carp-l4-workshop-layout-dust, block 2 and q1 | Fine wood dust suspended in air can form an explosive cloud near sparks/heat. | confirmed | https://www.osha.gov/combustible-dust — any combustible material in finely divided suspended dust form can become explosible; wood is listed. |
| F4 | carp-l3-stain-matching-topcoats block 1/3 and warning; carp-l4-workshop-layout-dust | Oil- or varnish-soaked rags can self-ignite if piled or discarded indoors. | confirmed | https://en.wikipedia.org/wiki/Spontaneous_combustion — rags soaked with drying oils or varnish oxidize rapidly; even small piles can self-heat and ignite; linseed-oil rags can spontaneously ignite if improperly stored/discarded. |
| F5 | carp-l3-deck-ledger-drainage block 1 and q1 | Copper-based treated timber rapidly corrodes ordinary steel/zinc fasteners; use approved corrosion-resistant fasteners. | confirmed | https://en.wikipedia.org/wiki/Wood_preservation — ACQ copper-treated timber is about five times more corrosive to common steel; approved fasteners (ceramic-coated/galvanized meeting standard or appropriate stainless) are required. |
| F6 | carp-l3-wood-movement-moisture block 1 and q1 | Wood moves mostly across the grain; lengthwise movement is slight; tangential shrinkage exceeds radial. | confirmed | https://en.wikipedia.org/wiki/Wood_drying — longitudinal shrinkage 0.1–0.3% vs transverse 2–10%; tangential shrinkage often about twice radial. |
| F7 | carp-l3-wood-movement-moisture block 3 and q4 | Stickers let air reach both faces and wood reaches equilibrium moisture content with room air. | confirmed | https://en.wikipedia.org/wiki/Wood_drying — air drying stacks boards with stickers for uniform airflow; wood exchanges moisture until equilibrium with ambient air. |
| F8 | carp-l3-stairs-railing-awareness block 2 and q2 | Building rules require consistent riser/tread geometry and guard/handrail strength. | confirmed | https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.1052 — riser height and tread depth must be uniform within a flight (variation max 1/4 inch); handrails/stairrails and guard strength are regulated. Lesson gives no numeric value. |
| F9 | carp-l4-historic-furniture-care block 1 and q1 | Hide glue is reversible with heat/moisture and is preferred for antique joints. | confirmed | https://en.wikipedia.org/wiki/Hide_glue — hide glue is water-soluble; recently glued joints release with heat and steam; reversibility is why it is used in restoration. |
| F10 | carp-l3-stain-matching-topcoats block 2/q2/q5; carp-l4-historic-furniture-care block 1/q5 | Shellac dissolves in denatured alcohol; new shellac coats can revive/merge with old shellac; use alcohol for cleanup/revival. | confirmed | https://en.wikipedia.org/wiki/Shellac — shellac is dissolved in denatured ethanol/alcohol for use; damaged shellac can be touched up/merged with another shellac coat; used in French polish. |
| F11 | carp-l4-rot-pest-structural-triage block 1/q3 | Dry rot causes cubical cracking and can spread behind plaster/render through damp masonry; moisture control is essential. | confirmed | https://en.wikipedia.org/wiki/Dry_rot — cubical cracking/crumbling; dry rot can travel through/along walls behind plaster and render; all wood-decay fungi need moisture. |
| F12 | carp-l4-rot-pest-structural-triage block 1/q1 | Active woodworm shows exit holes with fresh powder/frass; active status should be confirmed before treatment; dampness matters. | confirmed | https://en.wikipedia.org/wiki/Woodworm — live infestations show powder/frass around holes; ascertain whether infestation is active before treatment; moisture/ventilation problems often accompany it. |
| F13 | carp-l4-workshop-layout-dust block 2 / q1; carp-l3-stain-matching-topcoats block 2 | Dust and finish mists need source extraction/ventilation and appropriate respiratory protection. | confirmed | https://www.hse.gov.uk/woodworking/wooddust.htm and https://en.wikipedia.org/wiki/Router_(woodworking) — routing produces fine respiratory-hazard dust and requires eye/ear protection; HSE requires extraction and RPE where needed. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| - | All changed lessons | No separate additions beyond the corrections above. | The lessons are already comprehensive for the syllabus. |

## Questions for the supervisor
- Option lengths: I verified all lessons use at least three answer positions (deck uses three: 0, 1, 2) and saw no obvious 3+ longest/shortest pattern, but I did not run a character-count script for all 100 questions; the writer reports `maxLongest=2`, `maxShortest=2`. A script check is still worthwhile after applying the draft options.
- The saw-blade-geometry "safe posture beside an idle saw" picture brief shows safety glasses and earmuffs but no dust respirator; the lesson says a respirator is worn whenever saws operate nearby. Should the idle posture photo also show a dust respirator, or is it acceptable because the saw is stated to be idle?
- Router feed direction (handheld counter-clockwise / router table right-to-left) is standard trade practice but was not confirmed from an authoritative online source in this run; Wikipedia's router article did not cover feed direction.
- `carp-l3-deck-ledger-drainage` says modern pressure-treated timber contains copper-based preservatives; some treatments (e.g. PTI/borate) are not copper-based and are less corrosive per https://en.wikipedia.org/wiki/Wood_preservation. The stainless/hot-dip-galvanised advice remains safe, but the lesson could say to check the treatment tag/fastener specification rather than generalise.
- I could not fetch several secondary candidate pages (HSE saw/woodworking machinery pages, CDC NIOSH wood-dust page, Wikipedia Flashing disambiguation); the facts above were confirmed on the pages listed in F1-F13.

## Checks not run
- `npx tsx scripts/academy/check.ts carpentry` and `--levels 3-4` (tester may not run commands).
- Unit tests and quick-check scripts (tester may not run commands).
- Independent script recount of option string lengths and exact EN/AR structural parity (manual read only).

## Lessons read
- carp-l3-deck-ledger-drainage.en.json / .ar.json: read in full
- carp-l3-exterior-door-weathering.en.json / .ar.json: read in full
- carp-l3-kitchen-cabinet-layout.en.json / .ar.json: read in full
- carp-l3-mortise-tenon-dovetails.en.json / .ar.json: read in full
- carp-l3-pergola-shade-planning.en.json / .ar.json: read in full
- carp-l3-routing-shaping-concepts.en.json / .ar.json: read in full
- carp-l3-saw-blade-geometry.en.json / .ar.json: read in full
- carp-l3-stain-matching-topcoats.en.json / .ar.json: read in full
- carp-l3-stairs-railing-awareness.en.json / .ar.json: read in full
- carp-l3-wood-movement-moisture.en.json / .ar.json: read in full
- carp-l4-codes-permits-boundaries.en.json / .ar.json: read in full
- carp-l4-cut-lists-waste-factors.en.json / .ar.json: read in full
- carp-l4-estimating-time-materials.en.json / .ar.json: read in full
- carp-l4-historic-furniture-care.en.json / .ar.json: read in full
- carp-l4-installation-snagging.en.json / .ar.json: read in full
- carp-l4-machine-maintenance-records.en.json / .ar.json: read in full
- carp-l4-quoting-client-handover.en.json / .ar.json: read in full
- carp-l4-reading-joinery-drawings.en.json / .ar.json: read in full
- carp-l4-rot-pest-structural-triage.en.json / .ar.json: read in full
- carp-l4-workshop-layout-dust.en.json / .ar.json: read in full
- syllabus/carpentry.json and the agent run log: read in full for context

## Lessons not read
- Earlier-round carpentry lessons present in the folder (not changed by PR #22) were not read; all 40 changed lesson files were read in full.

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, 42-lessons-carpentry-3-4, round 1

In each entry below, `Old text` lists the four current option strings in order (compact JSON array; characters match the file), and `New text` is the replacement `options` array. Replace that question's `options` array only; the `answer` index stays where it is. Every quiz-item edit is needed in both languages, so each question has one English and one Arabic entry. P numbers refer to FINDINGS.md.

### S1: carp-l3-saw-blade-geometry.en.json, quiz q1 options
Problem: P1
Old text: ["Deep gullets clear coarse lengthwise shavings so the blade avoids choking", "Fewer teeth keep the steel cooler so crosscut edges polish smoothly", "Wide valleys let the blade bend slightly around tight curved cuts", "Large spacing lets the saw run faster over hard knots without burning"]
New text: ["Deep gullets clear coarse lengthwise shavings so the blade avoids choking", "Fewer teeth reduce vibration so ripped edges need less sanding afterward", "Deep gullets cool the blade by letting air flow past the teeth while cutting", "Larger teeth stay sharp longer when ripping softwoods with hidden knots"]
Why: P1 (quiz rule; wrong options are impossible or unrelated).

### S2: carp-l3-saw-blade-geometry.ar.json, quiz q1 options
Problem: P1
Old text: ["تصرف النشارة الطويلة فلا تختنق الشفرة بالخشب", "تُبقي الفولاذ أبرد وتصقل الحواف العرضية بنعومة", "تسمح بانحناء الشفرة حول المنحنيات الضيقة", "تتيح سرعة أعلى فوق العقد الصلبة دون احتراق"]
New text: ["تصرف النشارة الطويلة فلا تختنق الشفرة بالخشب", "عدد الأسنان الأقل يقلل الاهتزاز فتحتاج الحواف المقطوعة طوليًا صنفرة أقل", "التجاويف العميقة تبرّد الشفرة بمرور الهواء بين الأسنان أثناء القطع", "الأسنان الأكبر تبقى حادة مدة أطول عند نشر الأخشاب اللينة ذات العقد"]
Why: P1 (quiz rule).

### S3: carp-l3-saw-blade-geometry.en.json, quiz q2 options
Problem: P1
Old text: ["A steep positive hook angle built for fast lengthwise ripping", "A high flat-top raker profile with zero bevel on any teeth", "A neutral or negative hook angle that tempers aggressive biting", "An extra-wide kerf blade normally fitted on heavy framing saws"]
New text: ["A steep positive hook angle built for fast lengthwise ripping", "A high positive hook with a thin kerf to speed trim crosscuts", "A neutral or negative hook angle that tempers aggressive biting", "A thick kerf blade with reinforced shoulders for heavy framing cuts"]
Why: P1 (quiz rule).

### S4: carp-l3-saw-blade-geometry.ar.json, quiz q2 options
Problem: P1
Old text: ["زاوية خطاف إيجابية حادة مخصصة للقص الطولي السريع بالألواح", "مقطع سن كاشط مسطح مرتفع دون أي شطف على جميع الأسنان", "زاوية خطاف محايدة أو سلبية تخفف من حدة العضة المفاجئة", "شفرة ذات عرض شق واسع للغاية تُركّب عادة في مناشير الهياكل"]
New text: ["زاوية خطاف إيجابية حادة مخصصة للقص الطولي السريع بالألواح", "زاوية خطاف إيجابية مرتفعة مع شق رفيع لتسريع قطع الشرائح", "زاوية خطاف محايدة أو سلبية تخفف من حدة العضة المفاجئة", "شفرة ذات شق سميك وكتفين مقوّيين لأعمال الهياكل الثقيلة"]
Why: P1 (quiz rule).

### S5: carp-l3-saw-blade-geometry.en.json, quiz q3 options
Problem: P1
Old text: ["The front teeth pushing downward onto the flat saw table", "The centre arbor flange transmitting vibration into the fence", "The riving knife flexing sideways against the released fibres", "The rising rear teeth catching the squeezed edge of the kerf"]
New text: ["The front teeth pushing the board down flat onto the table surface", "The loosening arbor nut tilting the blade sideways into the cut", "The riving knife flexing sideways and wedging the kerf apart", "The rising rear teeth catching the squeezed edge of the kerf"]
Why: P1 (quiz rule).

### S6: carp-l3-saw-blade-geometry.ar.json, quiz q3 options
Problem: P1
Old text: ["الأسنان الأمامية التي تدفع اللوح للأسفل فوق سطح الطاولة", "فلنجة المحور الوسطية التي تنقل الاهتزاز نحو المصد الجانبي", "سكين الشق التي تنثني جانبًا بفعل الألياف المتحررة فجأة", "الأسنان الخلفية الصاعدة التي تلتقط الحافة المضغوطة للشق"]
New text: ["الأسنان الأمامية التي تضغط اللوح للأسفل فوق سطح الطاولة", "صامولة المحور المرتخية التي تميل الشفرة جانبًا داخل القطع", "سكين الشق التي تنثني جانبًا وتوسّع شق القطع بعنف", "الأسنان الخلفية الصاعدة التي تلتقط الحافة المضغوطة للشق"]
Why: P1 (quiz rule).

### S7: carp-l3-saw-blade-geometry.en.json, quiz q4 options
Problem: P1
Old text: ["They clamp the board flat to stop any vertical vibration during feeding", "They allow smooth forward feeding yet dig in to resist sudden reversal", "They spread the cut kerf wide apart directly behind the front teeth", "They shut off the electrical motor automatically when load increases"]
New text: ["They clamp the board flat to stop any vertical vibration during feeding", "They allow smooth forward feeding yet dig in to resist sudden reversal", "They hold the cut kerf open directly behind the blade to prevent pinching", "They trip the motor switch automatically when cutting resistance rises"]
Why: P1 (quiz rule).

### S8: carp-l3-saw-blade-geometry.ar.json, quiz q4 options
Problem: P1
Old text: ["تضغط اللوح للأسفل لمنع الاهتزاز الرأسي", "تسمح بالتقدم للأمام وتنغرز عند أي ارتداد مفاجئ للخلف", "توسّع شق القطع جانبًا خلف الأسنان الأمامية", "تفصل المحرك تلقائيًا عند ارتفاع الحمل"]
New text: ["تضغط اللوح للأسفل لمنع الاهتزاز الرأسي", "تسمح بالتقدم للأمام وتنغرز عند أي ارتداد مفاجئ للخلف", "تبقي شق القطع مفتوحًا خلف الشفرة لمنع انحشار الخشب", "تفصل المحرك تلقائيًا عند ارتفاع مقاومة القطع"]
Why: P1 (quiz rule).

### S9: carp-l3-saw-blade-geometry.en.json, quiz q5 options
Problem: P1
Old text: ["Clean the blade resin with soap and proceed with shallow careful cuts", "Stand directly behind the fence and feed boards slower than normal", "Keep the saw unplugged and flag both faults for proper service first", "Swap to a finer crosscut blade so friction drops without the knife"]
New text: ["Clean the scorch marks off the blade and make only shallow cuts", "Fit a replacement riving knife and finish the cut list carefully", "Keep the saw unplugged and flag both faults for proper service first", "Switch to a finer crosscut blade to lower friction until service arrives"]
Why: P1 (quiz rule).

### S10: carp-l3-saw-blade-geometry.ar.json, quiz q5 options
Problem: P1
Old text: ["تنظيف الراتنج بالماء وتنفيذ قطوع ضحلة وحذرة للغاية", "الوقوف خلف المصد والدفع بسرعة أبطأ", "إبقاء المنشار مفصولًا والإبلاغ عن العيبين قبل تشغيله", "تركيب شفرة عرضية أنعم لتقليل الاحتكاك"]
New text: ["تنظيف آثار الاحتراق عن الشفرة وتنفيذ قطوع ضحلة فقط", "تركيب سكين شق بديلة وإنهاء قائمة القص بعناية", "إبقاء المنشار مفصولًا والإبلاغ عن العيبين قبل تشغيله", "التحول إلى شفرة عرضية أنعم لتقليل الاحتكاك حتى وصول الصيانة"]
Why: P1 (quiz rule).

### S11: carp-l3-routing-shaping-concepts.en.json, quiz q1 options
Problem: P2
Old text: ["The cutter pushes gently away from the fence", "The bit grabs fibres and pulls the tool or stock rapidly", "The wood cools the flutes and prevents scorch on timber", "The dust port collects shavings better as airflow flips"]
New text: ["The cutter presses the stock steadily against the fence and limits vibration", "The bit grabs fibres and pulls the tool or stock rapidly", "The flutes push sawdust ahead of the cut and keep the bit cooler", "The cutter pushes the tool away from the guide and leaves a shallow rough cut"]
Why: P2 (quiz rule; removal of impossible dust-port and wood-cooling claims).

### S12: carp-l3-routing-shaping-concepts.ar.json, quiz q1 options
Problem: P2
Old text: ["يدفع القاطع برفق بعيدًا عن المصد فيمنح المشغّل تحكمًا أخف وأهدأ", "تعضّ الريشة الألياف وتحاول خطف الأداة أو اللوح بسرعة", "يبرد الخشب شفرات الريشة أسرع فيمنع احتراق الأخشاب الصلبة الكثيفة", "يجمع منفذ الشفط النشارة بكفاءة أعلى لانعكاس مسار تدفق الهواء"]
New text: ["يضغط القاطع القطعة بثبات نحو المصد ويحدّ من الاهتزاز", "تعضّ الريشة الألياف وتحاول خطف الأداة أو اللوح بسرعة", "تدفع المجاري النشارة أمام القطع وتبقي الريشة أبرد", "يدفع القاطع الأداة بعيدًا عن الموجه ويترك قطعًا سطحيًا خشنًا"]
Why: P2 (quiz rule).

### S13: carp-l3-routing-shaping-concepts.en.json, quiz q2 options
Problem: P2
Old text: ["Feeding counter-clockwise around the outer perimeter against bit spin", "Feeding clockwise around the outer edge so dust ejects toward the centre", "Alternating direction on each side so the grain faces stay aligned", "Pushing straight backward along corners while pausing over end grain"]
New text: ["Feeding counter-clockwise around the outer perimeter against bit spin", "Feeding clockwise around the outer edge so the bit follows the grain", "Alternating direction at each corner to balance side pressure on the bit", "Feeding clockwise along the grain and slowing only at end-grain corners"]
Why: P2 (quiz rule).

### S14: carp-l3-routing-shaping-concepts.ar.json, quiz q2 options
Problem: P2
Old text: ["التحرك عكس عقارب الساعة حول المحيط الخارجي ضد دوران الريشة", "التحرك مع عقارب الساعة حول الحافة ليتطاير الغبار نحو المنتصف", "عكس الاتجاه في كل جانب حتى تبقى خطوط الألياف متطابقة", "الدفع للخلف باستقامة عند الزوايا مع التوقف فوق طرف الألياف"]
New text: ["التحرك عكس عقارب الساعة حول المحيط الخارجي ضد دوران الريشة", "التحرك مع عقارب الساعة حول الحافة الخارجية لتتبع الريشة اتجاه الألياف", "تبديل الاتجاه عند كل زاوية لموازنة الضغط الجانبي على الريشة", "التحرك مع عقارب الساعة بمحاذاة الألياف والإبطاء عند زوايا طرف الألياف"]
Why: P2 (quiz rule).

### S15: carp-l3-routing-shaping-concepts.en.json, quiz q3 options
Problem: P2
Old text: ["Shallow passes let you skip clamping onto the bench", "Multiple passes keep the collet nut loose for quick swaps", "Light bites reduce heat, overload, tear-out, and grabbing", "Single passes always leave grooves wider than the bit"]
New text: ["Shallow passes let you skip clamping the board to the bench", "Light passes keep the collet nut cool so bits can be swapped sooner", "Light bites reduce heat, overload, tear-out, and grabbing", "One deep pass keeps the bit from rubbing the same fibres twice"]
Why: P2 (quiz rule).

### S16: carp-l3-routing-shaping-concepts.ar.json, quiz q3 options
Problem: P2
Old text: ["لأن التمريرات الضحلة تغني عن تثبيت قطعة الخشب بالمشابك تمامًا", "لأن التعدد يبقي صامولة الجلبة مرتخية لتبديل الريش بسرعة أكبر", "لأن القطعات الخفيفة تقلل الحرارة والإجهاد والتنتيف والخطف", "لأن التمريرة الواحدة تُنتج دائمًا مجرى أعرض بكثير من قطر الريشة"]
New text: ["لأن التمريرات الضحلة تغني عن تثبيت اللوح على الطاولة بالمشابك", "لأن التمريرات الخفيفة تُبقي صامولة الجلبة باردة لتبديل الريش أسرع", "لأن القطعات الخفيفة تقلل الحرارة والإجهاد والتنتيف والخطف", "لأن التمريرة العميقة الواحدة تمنع احتكاك الريشة بالألياف مرتين"]
Why: P2 (quiz rule).

### S17: carp-l3-routing-shaping-concepts.en.json, quiz q4 options
Problem: P2
Old text: ["The hose keeps the power cord clear behind the operator", "Routers make ultra-fine dust that irritates eyes and lungs", "Suction clamps loose timber flat against the guide fence", "An open window removes fine resin dust faster than a hose"]
New text: ["The hose clears offcuts away from the cutter while the router runs", "Routers make ultra-fine dust that irritates eyes and lungs", "Suction holds loose workpieces flat against the fence without clamps", "An open window clears fine resin dust faster than a shop extractor"]
Why: P2 (quiz rule).

### S18: carp-l3-routing-shaping-concepts.ar.json, quiz q4 options
Problem: P2
Old text: ["لأن الخرطوم يمنع التفاف سلك الكهرباء خلف ظهر المشغّل أثناء العمل", "لأن الراوتر يولّد غبارًا ناعمًا عالقًا يهيّج العين والرئتين", "لأن قوة الشفط تثبّت اللوح الخشبي للأسفل أمام المصد الجانبي بقوة", "لأن نسمة نافذة مفتوحة تزيل غبار الراتنج أسرع من خرطوم الشفط"]
New text: ["لأن الخرطوم يبعد الفضلات عن القاطع أثناء دوران الراوتر", "لأن الراوتر يولّد غبارًا ناعمًا عالقًا يهيّج العين والرئتين", "لأن قوة الشفط تثبّت القطع السائبة على المصد دون مشابك", "لأن نسمة نافذة مفتوحة تزيل غبار الراتنج أسرع من جهاز الشفط"]
Why: P2 (quiz rule).

### S19: carp-l3-routing-shaping-concepts.en.json, quiz q5 options
Problem: P2
Old text: ["That the power switch is snapped off while the plug stays reachable", "That the featherboard is tightened firmly over the cutter opening", "That the dust extractor runs alone to draw heat off the hot shaft", "That the plug is visibly pulled out and the bit is still"]
New text: ["That the power switch is off and the plug stays within reach", "That the featherboard is pressed firmly over the cutter opening", "That the dust extractor is running to cool the hot collet", "That the plug is visibly pulled out and the bit is still"]
Why: P2 (quiz rule).

### S20: carp-l3-routing-shaping-concepts.ar.json, quiz q5 options
Problem: P2
Old text: ["إطفاء مفتاح التشغيل مع إبقاء القابس قريبًا في المقبس الجداري", "تثبيت مشط الضغط بإحكام فوق فتحة الريشة في طاولة الراوتر", "تشغيل جهاز الشفط وحده لسحب الحرارة المتبقية من العمود الساخن", "فصل القابس بوضوح عن مقبس الكهرباء والتأكد من توقف الريشة"]
New text: ["إطفاء مفتاح التشغيل مع بقاء القابس في متناول اليد", "ضغط مشط الضغط بإحكام فوق فتحة الريشة", "تشغيل جهاز الشفط لتبريد الجلبة الساخنة", "فصل القابس بوضوح عن مقبس الكهرباء والتأكد من توقف الريشة"]
Why: P2 (quiz rule).

### S21: carp-l3-deck-ledger-drainage.en.json, quiz q1 options
Problem: P3
Old text: ["Standard zinc screws stay too loose in wet winter air", "Copper preservatives corrode ordinary indoor metals rapidly", "Indoor screws expand wider and split wide deck boards", "Stainless steel stops rain from wetting the board gaps"]
New text: ["Standard zinc screws loosen quickly as wet timber expands in winter", "Copper preservatives corrode ordinary indoor metals rapidly", "Indoor screws expand with heat and split the wide deck boards", "Stainless steel stops rainwater soaking into adjacent board gaps"]
Why: P3 (quiz rule; replaces impossible/absurd corrosion and rain claims).

### S22: carp-l3-deck-ledger-drainage.ar.json, quiz q1 options
Problem: P3
Old text: ["لأن براغي الزنك العادية ترتخي سريعًا في هواء الشتاء", "لأن المواد النحاسية تسرّع تآكل المعادن الداخلية العادية", "لأن البراغي الداخلية تتمدد وتشقق ألواح السطح العريضة", "لأن الفولاذ المقاوم يمنع المطر من ترطيب فواصل الألواح"]
New text: ["لأن براغي الزنك العادية ترتخي سريعًا مع تمدد الخشب الرطب شتاءً", "لأن المواد النحاسية تسرّع تآكل المعادن الداخلية العادية", "لأن البراغي الداخلية تتمدد بالحرارة وتشقق ألواح السطح العريضة", "لأن الفولاذ المقاوم يمنع المطر من ترطيب الفواصل المجاورة"]
Why: P3 (quiz rule).

### S23: carp-l3-deck-ledger-drainage.en.json, quiz q2 options
Problem: P3
Old text: ["It stops sun fading the painted house siding evenly", "It keeps leaves from blowing between outer deck boards", "It blocks rain from rotting behind the ledger joint", "It raises the deck floor level with interior doorways"]
New text: ["It keeps sunlight from fading the exterior siding unevenly", "It stops wind-blown leaves collecting between the deck boards", "It blocks rain from rotting behind the ledger joint", "It lifts the deck surface level with interior door thresholds"]
Why: P3 (quiz rule).

### S24: carp-l3-deck-ledger-drainage.ar.json, quiz q2 options
Problem: P3
Old text: ["يمنع الشمس من تبهيت لون الكسوة الخارجية بالتساوي", "يمنع تطاير الأوراق اليابسة بين ألواح السطح الخارجية", "يمنع تسلل المطر وتعفّن الخشب خلف العارضة الجدارية", "يرفع أرضية السطح الخشبي لتتساوى مع أبواب المنزل الداخلية"]
New text: ["يمنع الشمس من تبهيت الكسوة الخارجية بصورة غير متساوية", "يمنع تجمع الأوراق التي تحملها الرياح بين ألواح السطح", "يمنع تسلل المطر وتعفّن الخشب خلف العارضة الجدارية", "يرفع مستوى السطح الخشبي ليتساوى مع عتبات الأبواب الداخلية"]
Why: P3 (quiz rule).

### S25: carp-l3-deck-ledger-drainage.en.json, quiz q3 options
Problem: P3
Old text: ["Blocked airflow traps damp moisture around joists below", "Solid skirting attracts wood-boring insects directly outside", "Enclosed frames push ledger bolts loose in hot weather", "Hidden concrete bases crumble faster in complete shade"]
New text: ["Blocked airflow traps damp moisture around joists below", "Solid skirting draws wood-boring beetles in from the garden", "Enclosed frames push ledger bolts loose as timber heats up", "Trapped damp under the skirting makes surface boards cup and loosen"]
Why: P3 (quiz rule).

### S26: carp-l3-deck-ledger-drainage.ar.json, quiz q3 options
Problem: P3
Old text: ["يحبس الهواء الرطب حول العوارض أسفل السطح", "يجذب الحشرات الحافرة من الحديقة المجاورة", "يدفع براغي العارضة للارتخاء عند الحر", "يفتت القواعد الخرسانية داخل الظل الكامل"]
New text: ["يحبس الهواء الرطب حول العوارض أسفل السطح", "يجذب الخنافس الحافرة للخشب من الحديقة المجاورة", "يدفع براغي العارضة للارتخاء مع ارتفاع حرارة الخشب", "يحبس البلل تحت التغليف فيجعل ألواح السطح تتقوّس وترتخي"]
Why: P3 (quiz rule).

### S27: carp-l3-deck-ledger-drainage.en.json, quiz q4 options
Problem: P3
Old text: ["Drive longer wood screws sideways through the outer trim", "Fill the widening gap tightly with thick exterior caulk", "Restrict access and call an engineer or licensed builder", "Wait until summer heat expands the joists back into place"]
New text: ["Drive longer structural screws diagonally through the outer trim", "Fill the widening gap with thick exterior sealant and recheck later", "Restrict access and call an engineer or licensed builder", "Wait for humid summer weather to swell the joists back tight"]
Why: P3 (quiz rule).

### S28: carp-l3-deck-ledger-drainage.ar.json, quiz q4 options
Problem: P3
Old text: ["شد براغي أطول بميل عبر البرواز الخارجي", "ملء الفجوة المتسعة بمعجون خارجي كثيف", "منع الاستخدام واستدعاء مهندس أو مقاول مرخّص", "انتظار الصيف حتى تتمدد العوارض لموضعها"]
New text: ["شد براغٍ إنشائية أطول بميل عبر البرواز الخارجي", "ملء الفجوة المتسعة بمعجون خارجي كثيف وإعادة الفحص لاحقًا", "منع الاستخدام واستدعاء مهندس أو مقاول مرخّص", "انتظار رطوبة الصيف حتى تنتفخ العوارض وتعود لمكانها"]
Why: P3 (quiz rule).

### S29: carp-l3-deck-ledger-drainage.en.json, quiz q5 options
Problem: P3
Old text: ["To let rain drain away and debris clear off easily", "To let boards be pried up easily for quick cleaning", "To match indoor laminate floor floating expansion trim", "To keep sunlight from reaching the steel joist hangers"]
New text: ["To let rain drain away and debris clear off easily", "To let individual boards be lifted out easily for cleaning", "To match the expansion gaps used in indoor laminate flooring", "To stop sunlight reaching the metal joist hangers below"]
Why: P3 (quiz rule).

### S30: carp-l3-deck-ledger-drainage.ar.json, quiz q5 options
Problem: P3
Old text: ["لتصريف المطر وإزالة الأوساخ والأوراق بسهولة", "لتسهيل فك الألواح ورفعها سريعًا عند التنظيف", "لمطابقة فواصل تمدد الأرضيات الخشبية الداخلية", "لحجب الشمس عن دعامات العوارض المعدنية"]
New text: ["لتصريف المطر وإزالة الأوساخ والأوراق بسهولة", "لتسهيل رفع كل لوح على حدة عند التنظيف", "لمطابقة فواصل التمدد المستخدمة في الأرضيات الداخلية", "لمنع وصول أشعة الشمس إلى دعامات العوارض المعدنية"]
Why: P3 (quiz rule).

### S31: carp-l3-stairs-railing-awareness.en.json, quiz q1 options
Problem: P4
Old text: ["The rounded nosing edge overhanging each flat step", "The stringer running beneath or beside the flight", "The vertical riser closing between flat treads", "The narrow trim strip tucked beneath the rail"]
New text: ["The nosing rounding over the front edge of each tread", "The stringer running beneath or beside the flight", "The riser closing the gap between one tread and the next", "The skirt board fixed against the wall beside the treads"]
Why: P4 (quiz rule).

### S32: carp-l3-stairs-railing-awareness.ar.json, quiz q1 options
Problem: P4
Old text: ["شفة الأنف المستديرة البارزة أعلى كل درجة", "الجسر الحامل الممتد أسفل الدرج أو جانبه", "القائمة الرأسية التي تغلق الفراغ بين الدرجات", "البرواز الزخرفي الرفيع المثبت أسفل المقبض"]
New text: ["أنف الدرجة المستدير البارز عند مقدمة كل درجة", "الجسر الحامل الممتد أسفل الدرج أو جانبه", "القائمة الرأسية التي تغلق الفراغ بين درجة وأخرى", "لوح الوزرة المثبت على الجدار بجانب الدرجات"]
Why: P4 (quiz rule).

### S33: carp-l3-stairs-railing-awareness.en.json, quiz q2 options
Problem: P4
Old text: ["To match factory widths of painted indoor trim strips", "To align balusters vertically with each riser", "To keep natural walking rhythm steady and prevent trips", "To balance seasonal expansion between two floors"]
New text: ["To match standard widths of factory planed trim boards", "To align the balusters vertically with every riser joint", "To keep natural walking rhythm steady and prevent trips", "To balance seasonal timber movement between the two floors"]
Why: P4 (quiz rule).

### S34: carp-l3-stairs-railing-awareness.ar.json, quiz q2 options
Problem: P4
Old text: ["لمطابقة المقاسات الجاهزة لشرائح البراويز الداخلية المدهونة", "لتصطف البرامق الزخرفية رأسيًا مع كل قائمة على حدة", "للحفاظ على إيقاع المشي الطبيعي ومنع التعثر والسقوط", "لموازنة تمدد الخشب الموسمي بالتساوي بين الطابقين"]
New text: ["لمطابقة العروض القياسية لألواح البراويز الجاهزة", "لتصطف البرامق رأسيًا مع كل وصلة قائمة", "للحفاظ على إيقاع المشي الطبيعي ومنع التعثر والسقوط", "لموازنة حركة الخشب الموسمية بين الطابقين"]
Why: P4 (quiz rule).

### S35: carp-l3-stairs-railing-awareness.en.json, quiz q3 options
Problem: P4
Old text: ["A closely spaced decorative spindle beneath the top grip", "A thin curved nosing return cap beside the open step edge", "A vertical solid riser panel pinned behind the bottom step", "The main newel post bolted at the flight ends or landings"]
New text: ["A closely spaced pair of balusters beneath the top rail", "The curved nosing return fitted beside the open step edge", "The solid riser board pinned behind the bottom step", "The main newel post bolted at the flight ends or landings"]
Why: P4 (quiz rule).

### S36: carp-l3-stairs-railing-awareness.ar.json, quiz q3 options
Problem: P4
Old text: ["البرمق الزخرفي المتقارب أسفل مقبض اليد العلوي", "قطعة نهاية الأنف المستديرة بجانب حافة الدرجة المفتوحة", "لوح القائمة الرأسي المثبّت خلف الدرجة السفلية الأولى", "عمود البداية الرئيسي المثبّت بالأطراف والبسطات"]
New text: ["زوج من البرامق المتقاربة أسفل المقبض العلوي", "قطعة نهاية الأنف المستديرة بجانب حافة الدرجة المفتوحة", "لوح القائمة الرأسي المثبّت خلف الدرجة السفلية", "عمود البداية الرئيسي المثبّت بالأطراف والبسطات"]
Why: P4 (quiz rule).

### S37: carp-l3-stairs-railing-awareness.en.json, quiz q4 options
Problem: P4
Old text: ["Stop and consult a licensed builder or structural engineer", "Make the notch shallow along the middle span only", "Glue a thin plywood scrap across the face afterward", "Shift the pipe upward into the bottom of one tread"]
New text: ["Stop and consult a licensed builder or structural engineer", "Make the notch shallow and only along the middle span", "Glue a plywood reinforcement plate over the notched face", "Move the pipe into the hidden underside of one tread"]
Why: P4 (quiz rule).

### S38: carp-l3-stairs-railing-awareness.ar.json, quiz q4 options
Problem: P4
Old text: ["التوقف واستشارة مقاول مرخّص أو مهندس إنشائي", "جعل الحزّ ضحلًا في منتصف الطول للحفاظ على المتانة", "لصق لوح أبلاكاش رفيع فوق الواجهة بعد الانتهاء من الحزّ", "نقل الأنبوب للأعلى داخل الوجه السفلي لإحدى درجات الدوس"]
New text: ["التوقف واستشارة مقاول مرخّص أو مهندس إنشائي", "جعل الحزّ ضحلًا في منتصف الامتداد فقط", "لصق لوح أبلاكاش مقوٍّ فوق الوجه المحزوز", "نقل الأنبوب إلى الوجه السفلي المخفي لإحدى الدرجات"]
Why: P4 (quiz rule).

### S39: carp-l3-stairs-railing-awareness.en.json, quiz q5 options
Problem: P4
Old text: ["Harmless squeaks only occur when handrails feel loose sideways", "Movement in rails, split stringers, or soft bounce require action", "Urgent hazards disappear completely whenever dry air arrives", "All noise coming from wooden stairs requires immediate demolition"]
New text: ["Harmless squeaks appear only when the handrail wobbles sideways", "Movement in rails, split stringers, or soft bounce require action", "Urgent hazards disappear once dry winter heating starts", "All creaking timber should be replaced before anyone uses the stair"]
Why: P4 (quiz rule).

### S40: carp-l3-stairs-railing-awareness.ar.json, quiz q5 options
Problem: P4
Old text: ["تحدث الصريرات الآمنة فقط عند اهتزاز الدرابزين جانبًا", "اهتزاز الحواجز وتشقق الجسور وارتداد الدرجة تتطلب إجراءً", "تختفي المخاطر العاجلة تمامًا بمجرد حلول الهواء الجاف", "تستلزم جميع أصوات الدرج الخشبي هدمه وإعادة بنائه فورًا"]
New text: ["لا تحدث الصريرات الآمنة إلا عند اهتزاز المقبض جانبًا", "اهتزاز الحواجز وتشقق الجسور وارتداد الدرجة تتطلب إجراءً", "تختفي المخاطر العاجلة بمجرد بدء التدفئة الجافة شتاءً", "يجب استبدال كل خشب يصرير قبل أن يستخدمه أحد"]
Why: P4 (quiz rule).

### S41: carp-l3-pergola-shade-planning.en.json, quiz q1 options
Problem: P5
Old text: ["They support thin light strips evenly along overhead purlins", "They resist sideways racking by forming rigid corner triangles", "They keep rainwater dripping outward past stone patio tiles", "They raise post end grain above wet soil and standing puddles"]
New text: ["They carry the weight of the thin shade slats resting overhead", "They resist sideways racking by forming rigid corner triangles", "They guide rainwater outward away from the patio wall", "They lift post ends above damp soil and standing water"]
Why: P5 (quiz rule).

### S42: carp-l3-pergola-shade-planning.ar.json, quiz q1 options
Problem: P5
Old text: ["تسند شرائح الإنارة الخفيفة بتساوٍ على الشرائح العلوية", "تقاوم التمايل الجانبي بتشكيل مثلثات صلبة عند الزوايا", "توجّه مياه المطر المتساقط للخارج بعيدًا عن بلاط الفناء", "ترفع طرف الألياف السفلي للعمود فوق التربة وبرك الماء"]
New text: ["تحمل وزن شرائح الظل الخفيفة المستقرة فوقها", "تقاوم التمايل الجانبي بتشكيل مثلثات صلبة عند الزوايا", "توجّه مياه المطر للخارج بعيدًا عن جدار الفناء", "ترفع أطراف الأعمدة فوق التربة الرطبة والماء الراكد"]
Why: P5 (quiz rule).

### S43: carp-l3-pergola-shade-planning.en.json, quiz q2 options
Problem: P5
Old text: ["Shade slats warp downward toward the sun within days", "Upper bolt heads shrink and slide loose during summer", "Hidden ground-line rot weakens the frame from below", "Rain runoff reverses uphill along the outer rafters"]
New text: ["Shade slats warp downward toward the sun within a few days", "Upper bolts shrink and rattle loose during hot summer weather", "Hidden ground-line rot weakens the frame from below", "Surface paint peels from the buried posts and exposes dry grain"]
Why: P5 (quiz rule).

### S44: carp-l3-pergola-shade-planning.ar.json, quiz q2 options
Problem: P5
Old text: ["تلتوي شرائح الظل نحو الشمس خلال أيام قليلة فقط", "تنكمش رؤوس البراغي العلوية وترتخي في فصل الصيف", "يضعف التعفن المخفي عند الأرض الهيكل من الأسفل", "يرتد ماء المطر للأعلى بمحاذاة العوارض الخارجية"]
New text: ["تلتوي شرائح الظل نحو الشمس خلال أيام قليلة", "تنكمش البراغي العلوية وترتخي مع حرارة الصيف", "يضعف التعفن المخفي عند الأرض الهيكل من الأسفل", "يتقشر طلاء السطح عن الأعمدة المدفونة ويكشف أليافًا جافة"]
Why: P5 (quiz rule).

### S45: carp-l3-pergola-shade-planning.en.json, quiz q3 options
Problem: P5
Old text: ["Have a qualified engineer verify wind uplift and footing loads", "Remove the lower knee braces to lighten the vertical frame", "Paint the upper flat beam faces dark brown to absorb rain", "Space purlin strips closer together using indoor dry nails"]
New text: ["Have a qualified engineer verify wind uplift and footing loads", "Remove the lower knee braces to lighten the frame in wind", "Paint the upper beam faces dark brown to shed rainwater faster", "Space the shade slats closer using indoor drywall screws"]
Why: P5 (quiz rule).

### S46: carp-l3-pergola-shade-planning.ar.json, quiz q3 options
Problem: P5
Old text: ["تكليف مهندس بفحص أحمال الرفع بالرياح والقواعد", "نزع الدعامات المائلة السفلية لتخفيف وزن الإطار الرأسي", "دهان وجوه الجسور العلوية باللون البني الداكن للوقاية", "تقريب شرائح الظل من بعضها باستخدام مسامير داخلية جافة"]
New text: ["تكليف مهندس بفحص أحمال الرفع بالرياح والقواعد", "نزع الدعامات المائلة السفلية لتخفيف الإطار أمام الرياح", "دهان وجوه الجسور العلوية بلون بني داكن لتصريف المطر أسرع", "تقريب شرائح الظل باستخدام براغٍ جبسية داخلية"]
Why: P5 (quiz rule).

### S47: carp-l3-pergola-shade-planning.en.json, quiz q4 options
Problem: P5
Old text: ["Slats stop all rain completely once spaced evenly overhead", "Thicker bottom posts create deeper midday roof shadows", "Only horizontal wall ledgers control afternoon sun angles", "Aligning slats against the sun arc deepens angled shade"]
New text: ["Slats stop all rain once their spacing is even overhead", "Closer slat spacing lets more angled afternoon sun through", "Horizontal wall ledgers control afternoon sunlight more than slat direction", "Aligning slats against the sun arc deepens angled shade"]
Why: P5 (quiz rule).

### S48: carp-l3-pergola-shade-planning.ar.json, quiz q4 options
Problem: P5
Old text: ["تمنع الشرائح تسرب المطر كليًا عند تقاربها المتساوي", "تمنح الأعمدة السفلية السميكة ظلالًا أعمق وقت الظهر", "تتحكم العوارض الجدارية فقط في زوايا شمس العصر", "توجيه الشرائح ضد مسار الشمس يعمّق الظل المائل"]
New text: ["تمنع الشرائح المطر كليًا عند تساوي تباعدها", "تقارب الشرائح يسمح بمرور شمس العصر المائلة أكثر", "العوارض الجدارية الأفقية تتحكم في شمس العصر أكثر من اتجاه الشرائح", "توجيه الشرائح ضد مسار الشمس يعمّق الظل المائل"]
Why: P5 (quiz rule).

### S49: carp-l3-pergola-shade-planning.en.json, quiz q5 options
Problem: P5
Old text: ["Testing soil softness by pushing loose timber scraps down", "Applying exterior stain to every buried bottom post corner", "Locating underground cables, gas lines, and water pipes", "Choosing the lightest indoor brackets to speed concrete work"]
New text: ["Testing soil softness by pushing scrap timber into the ground", "Applying exterior stain to buried post ends before digging", "Locating underground cables, gas lines, and water pipes", "Choosing lightweight indoor brackets to speed up the footings"]
Why: P5 (quiz rule).

### S50: carp-l3-pergola-shade-planning.ar.json, quiz q5 options
Problem: P5
Old text: ["فحص ليونة التربة بدفع فضلات خشبية رفيعة للأسفل", "دهان جميع أطراف الأعمدة المدفونة بطبقة صبغة خارجية", "تحديد الكابلات وخطوط الغاز وأنابيب المياه الأرضية", "اختيار أخف الزوايا الداخلية لتسريع أعمال الخرسانة"]
New text: ["فحص ليونة التربة بدفع فضلات خشبية في الأرض", "دهان أطراف الأعمدة المدفونة بصبغة خارجية قبل الحفر", "تحديد الكابلات وخطوط الغاز وأنابيب المياه الأرضية", "اختيار زوايا داخلية خفيفة لتسريع أعمال القواعد"]
Why: P5 (quiz rule).

### S51: carp-l4-machine-maintenance-records.en.json, quiz q1 options
Problem: P6
Old text: ["Tags repair minor split insulation on cords overnight", "Physical tags prevent anyone plugging it in by mistake", "Verbal notes only work on battery-powered cordless tools", "Tags alert timber yards to deliver replacement saw blades"]
New text: ["Tags warn others that the cord insulation needs taping later", "Physical tags prevent anyone plugging it in by mistake", "Verbal warnings only fail on battery-powered cordless tools", "Tags show the blade size needed for the next cutting job"]
Why: P6 (quiz rule).

### S52: carp-l4-machine-maintenance-records.ar.json, quiz q1 options
Problem: P6
Old text: ["لأن البطاقات تصلح تشققات عزل السلك أثناء الليل", "لأن البطاقة تمنع أي شخص من توصيله بالخطأ", "لأن التحذير الشفهي يفيد أدوات البطاريات فقط", "لأن البطاقات تطلب شفرات بديلة من متجر الأخشاب"]
New text: ["لأن البطاقات تنبّه إلى أن عزل السلك يحتاج إلى لصق لاحقًا", "لأن البطاقة تمنع أي شخص من توصيله بالخطأ", "لأن التحذير الشفهي لا يكفي مع الأدوات اللاسلكية فقط", "لأن البطاقات توضح مقاس الشفرة المطلوب لعملية القطع التالية"]
Why: P6 (quiz rule).

### S53: carp-l4-machine-maintenance-records.en.json, quiz q2 options
Problem: P6
Old text: ["The workshop dust bag needs emptying before afternoon work", "The overhead room lights are creating uneven timber shadows", "The blade is dull or resin-caked and needs servicing", "The wooden board needs more exterior stain before finishing"]
New text: ["The workshop dust bag needs emptying before the next cut", "The overhead lights are casting uneven shadows on the timber", "The blade is dull or resin-caked and needs servicing", "The board needs another coat of stain before final finishing"]
Why: P6 (quiz rule).

### S54: carp-l4-machine-maintenance-records.ar.json, quiz q2 options
Problem: P6
Old text: ["حاجة كيس الغبار بالورشة للتفريغ قبل المساء", "تفاوت ظلال إضاءة السقف فوق سطح الطاولة", "تثلم الشفرة أو تراكم الراتنج وحاجتها للصيانة", "حاجة اللوح الخشبي لصبغة خارجية قبل التشطيب"]
New text: ["حاجة كيس الغبار في الورشة للتفريغ قبل القطع التالي", "إضاءة السقف تلقي ظلالًا غير متساوية على الخشب", "تثلم الشفرة أو تراكم الراتنج وحاجتها للصيانة", "اللوح يحتاج طبقة صبغة إضافية قبل التشطيب النهائي"]
Why: P6 (quiz rule).

### S55: carp-l4-machine-maintenance-records.en.json, quiz q3 options
Problem: P6
Old text: ["Keep it unplugged, tag it out, and refer to a technician", "Wrap two layers of black electrical tape tightly around it", "Keep the split section off damp floors while finishing fast", "Swap the cord plug yourself using spare household wire"]
New text: ["Keep it unplugged, tag it out, and refer to a technician", "Wrap two layers of electrical tape tightly over the split jacket", "Keep the split section off damp floors and finish the job quickly", "Replace the plug yourself using a spare household cord"]
Why: P6 (quiz rule).

### S56: carp-l4-machine-maintenance-records.ar.json, quiz q3 options
Problem: P6
Old text: ["إبقاؤه مفصولًا ووسمه وإحالته لفني مختص", "لفّ طبقتين من شريط الكهرباء الأسود بإحكام حوله", "إبعاد الجزء المتشقق عن الأرض الرطبة وإنهاء العمل", "تغيير قابس السلك منزليًا باستخدام سلك احتياطي"]
New text: ["إبقاؤه مفصولًا ووسمه وإحالته لفني مختص", "لفّ طبقتين من الشريط الكهربائي بإحكام فوق الغلاف المتشقق", "إبعاد الجزء المتشقق عن الأرض الرطبة وإنهاء العمل سريعًا", "تغيير القابس بنفسك باستخدام سلك منزلي احتياطي"]
Why: P6 (quiz rule).

### S57: carp-l4-machine-maintenance-records.en.json, quiz q4 options
Problem: P6
Old text: ["It replaces the safety glasses required near running tools", "It eliminates the need to disconnect plugs before checking", "It lets beginners safely open electric motor housings", "It tracks checks, sharpening, faults, and approved repairs"]
New text: ["It replaces the safety glasses required near running tools", "It removes the need to disconnect plugs before inspections", "It lets beginners open motor housings safely after training", "It tracks checks, sharpening, faults, and approved repairs"]
Why: P6 (quiz rule).

### S58: carp-l4-machine-maintenance-records.ar.json, quiz q4 options
Problem: P6
Old text: ["يغني عن ارتداء نظارات السلامة قرب الآلات", "يلغي الحاجة لفصل القوابس قبل الفحوص الدورية", "يسمح للمبتدئين بفتح أغطية المحركات بأمان", "يتابع الفحوص والشحذ والأعطال والإصلاحات المعتمدة"]
New text: ["يغني عن ارتداء نظارات السلامة قرب الآلات", "يلغي الحاجة لفصل القوابس قبل الفحوص الدورية", "يسمح للمبتدئين بفتح أغطية المحركات بأمان بعد التدريب", "يتابع الفحوص والشحذ والأعطال والإصلاحات المعتمدة"]
Why: P6 (quiz rule).

### S59: carp-l4-machine-maintenance-records.en.json, quiz q5 options
Problem: P6
Old text: ["Brushing dry sawdust safely off an unplugged outer table", "Intermittent switch faults or bypassed safety interlocks", "Writing today's inspection date into a paper logbook", "Storing clean push sticks neatly on a side wall peg"]
New text: ["Replacing a blunt crosscut blade with a sharpened spare", "Intermittent switch faults or bypassed safety interlocks", "Tightening a fence locking bolt that worked loose on the table", "Vacuuming dry sawdust out of the motor cooling grille"]
Why: P6 (quiz rule).

### S60: carp-l4-machine-maintenance-records.ar.json, quiz q5 options
Problem: P6
Old text: ["مسح النشارة الجافة عن طاولة منشار مفصول تمامًا", "أعطال المفاتيح المتقطعة أو تجاوز أقفال الأمان", "كتابة تاريخ فحص اليوم داخل دفتر السجل الورقي", "ترتيب عصي الدفع النظيفة فوق علاقات الجدار"]
New text: ["استبدال شفرة قطع عرضية مثلمة بأخرى احتياطية مسنونة", "أعطال المفاتيح المتقطعة أو تجاوز أقفال الأمان", "شد مسمار قفل المصد الذي ارتخى على الطاولة", "شفط النشارة الجافة من شبكة تهوية المحرك"]
Why: P6 (quiz rule).

### S61: carp-l4-workshop-layout-dust.en.json, quiz q1 options
Problem: P7
Old text: ["Compressed air packs sawdust deeper inside steel hinges", "Blowing creates explosive breathable dust clouds in air", "Vacuum hoses cool wet solvent tins before lids close", "Dry air leaves glue bottles open across flat benches"]
New text: ["Compressed air packs sawdust deeper into steel hinges", "Blowing creates explosive breathable dust clouds in air", "Vacuum hoses cool wet solvent tins before their lids close", "Compressed air leaves glue bottles open across the benches"]
Why: P7 (quiz rule).

### S62: carp-l4-workshop-layout-dust.ar.json, quiz q1 options
Problem: P7
Old text: ["لأن الهواء المضغوط يرصّ النشارة داخل المفصلات الفولاذية", "يولّد النفخ سحب غبار قابلة للاشتعال والتنفس", "تبرّد خراطيم الشفط عبوات المذيبات قبل إغلاقها", "يترك الهواء الجاف عبوات الغراء مفتوحة بالورشة"]
New text: ["لأن الهواء المضغوط يرصّ النشارة أعمق داخل المفصلات", "يولّد النفخ سحب غبار قابلة للاشتعال والتنفس", "لأن خراطيم الشفط تبرّد عبوات المذيبات الرطبة قبل إغلاقها", "لأن الهواء المضغوط يترك عبوات الغراء مفتوحة على الطاولات"]
Why: P7 (quiz rule).

### S63: carp-l4-workshop-layout-dust.en.json, quiz q2 options
Problem: P7
Old text: ["Stacked tightly beneath an electric space heater corner", "Lined openly along a sunny exterior timber window sill", "Closed inside a steel flammable-storage cabinet away from heat", "Stored loosely beside stacked dry scrap pine offcuts"]
New text: ["Stacked tightly beneath an electric space heater in the corner", "Lined along a sunny exterior window sill to stay dry", "Closed inside a steel flammable-storage cabinet away from heat", "Stored loosely beside stacked dry pine offcuts"]
Why: P7 (quiz rule).

### S64: carp-l4-workshop-layout-dust.ar.json, quiz q2 options
Problem: P7
Old text: ["مكدّسة بإحكام أسفل زاوية دفاية كهربائية دافئة", "مصفوفة مفتوحة على حافة نافذة خشبية مشمسة", "مغلقة داخل خزانة فولاذية بعيدة عن مصادر الحرارة", "محفوظة عشوائيًا بجانب فضلات الصنوبر الجافة"]
New text: ["مكدّسة بإحكام أسفل دفاية كهربائية في الزاوية", "مصفوفة على حافة نافذة خارجية مشمسة لتبقى جافة", "مغلقة داخل خزانة فولاذية بعيدة عن مصادر الحرارة", "محفوظة عشوائيًا بجانب فضلات الصنوبر الجافة"]
Why: P7 (quiz rule).

### S65: carp-l4-workshop-layout-dust.en.json, quiz q3 options
Problem: P7
Old text: ["Separate machining, assembly, and finishing by area or time", "Place oil-finishing benches right beside running grinders", "Daisy-chain household extension cords across central aisles", "Stack timber panels across the exit door to save floor space"]
New text: ["Separate machining, assembly, and finishing by area or time", "Place oil-finishing benches beside a running bench grinder", "Daisy-chain household extension cords across the walkways", "Stack long timber panels across the exit door to save space"]
Why: P7 (quiz rule).

### S66: carp-l4-workshop-layout-dust.ar.json, quiz q3 options
Problem: P7
Old text: ["فصل القطع والتجميع والتشطيب بالمساحة أو الوقت", "وضع طاولة التزييت بجوار ماكينة جلخ تطلق شرارًا", "ربط مشتركات منزلية متسلسلة عبر وسط الممرات", "تكديس الألواح الخشبية أمام باب الخروج لتوفير مكان"]
New text: ["فصل القطع والتجميع والتشطيب بالمساحة أو الوقت", "وضع طاولة التشطيب الزيتي بجوار ماكينة جلخ تعمل", "ربط مشتركات كهرباء منزلية متسلسلة عبر الممرات", "تكديس ألواح خشبية طويلة أمام باب الخروج لتوفير المكان"]
Why: P7 (quiz rule).

### S67: carp-l4-workshop-layout-dust.en.json, quiz q4 options
Problem: P7
Old text: ["A low sunny garden planter resting outside the fence", "Spare decorative veneer sheets wrapped in dry card", "The back shelf storing extra clean cotton rags", "The emergency exit door, fire extinguisher, and panel"]
New text: ["A low sunny garden planter outside the back fence", "Spare decorative veneer sheets wrapped in dry card", "The back shelf storing extra clean cotton rags", "The emergency exit door, fire extinguisher, and panel"]
Why: P7 (quiz rule).

### S68: carp-l4-workshop-layout-dust.ar.json, quiz q4 options
Problem: P7
Old text: ["حوض زراعة منخفض مشمس خارج السور الخلفي", "رقائق قشرة زخرفية احتياطية مغلفة بالكرتون", "الرف الخلفي المخصص لتخزين الخرق القطنية النظيفة", "باب خروج الطوارئ وطفاية الحريق ولوحة القواطع"]
New text: ["حوض زراعة منخفض مشمس خارج السور الخلفي", "رقائق قشرة زخرفية احتياطية مغلفة بالكرتون", "الرف الخلفي المخصص لتخزين الخرق القطنية النظيفة", "باب خروج الطوارئ وطفاية الحريق ولوحة القواطع"]
Why: P7 (quiz rule).

### S69: carp-l4-workshop-layout-dust.en.json, quiz q5 options
Problem: P7
Old text: ["Chain two standard household power strips under benches", "Hire a licensed electrician to install rated circuits", "Splice thicker cord wires directly beside the wall switch", "Tape indoor extension plugs together along concrete walls"]
New text: ["Chain two household power strips together under the benches", "Hire a licensed electrician to install rated circuits", "Splice thicker cord wires directly beside the wall switch", "Tape indoor extension plugs together along concrete walls"]
Why: P7 (quiz rule).

### S70: carp-l4-workshop-layout-dust.ar.json, quiz q5 options
Problem: P7
Old text: ["ربط شريطَي كهرباء منزليين متسلسلين تحت الطاولة", "تكليف كهربائي مرخّص بتركيب دوائر كهربائية معتمدة", "توصيل أسلاك سميكة مباشرة بجانب مفتاح الإنارة", "لصق قوابس التمديد الداخلية بشريط على الجدار"]
New text: ["ربط شريطي كهرباء منزليين معًا تحت الطاولات", "تكليف كهربائي مرخّص بتركيب دوائر كهربائية معتمدة", "توصيل أسلاك سميكة مباشرة بجانب مفتاح الإنارة", "لصق قوابس التمديد الداخلية بشريط على الجدار"]
Why: P7 (quiz rule).

### S71: carp-l3-mortise-tenon-dovetails.en.json, quiz q1 options
Problem: P8
Old text: ["A half-blind dovetail locking flared tails against pull", "A stub mortise-and-tenon relying on short face cheeks", "An open bridle joint giving wide side-to-side face glue", "A shallow dado groove cut behind the front corner face"]
New text: ["A half-blind dovetail locking flared tails against pull", "A stub mortise-and-tenon whose broad shoulders bear against pull", "An open bridle joint whose fork cheeks grip the front against pull", "A deep housing dado trapping the front panel against pull"]
Why: P8 (quiz rule; all options now describe pull resistance).

### S72: carp-l3-mortise-tenon-dovetails.ar.json, quiz q1 options
Problem: P8
Old text: ["ذيل حمامة شبه مخفي يقفل ضد السحب للأمام", "نقر ولسان قصير يعتمد على وجوه لصق صغيرة بالداخل", "وصلة لجام مفتوحة تمنح تماس لصق جانبي عريض", "مجرى غائر ضحل محفور خلف الزاوية الأمامية"]
New text: ["ذيل حمامة شبه مخفي يقفل ضد السحب للأمام", "نقر ولسان قصير ترتكز أكتافه العريضة ضد السحب", "وصلة لجام مفتوحة تمسك شوكتاها الواجهة ضد السحب", "مجرى تعشيق عميق يحبس لوح الواجهة ضد السحب"]
Why: P8 (quiz rule).

### S73: carp-l3-mortise-tenon-dovetails.en.json, quiz q2 options
Problem: P8
Old text: ["So the tenon cuts deeper than the mortise pocket itself", "So wet glue absorbs evenly on both faces under tight clamps", "So shoulders and faces stay flush despite minor thickness drift", "So the rail grain rotates perpendicular to the leg end grain"]
New text: ["So the tenon reaches deeper into the mortise pocket than needed", "So wet glue spreads evenly over both cheeks under clamp pressure", "So shoulders and faces stay flush despite minor thickness drift", "So rail grain ends up perpendicular to the leg end grain"]
Why: P8 (quiz rule).

### S74: carp-l3-mortise-tenon-dovetails.ar.json, quiz q2 options
Problem: P8
Old text: ["حتى يدخل اللسان في الرجل بعمق أكبر من تجويف النقر نفسه", "حتى يتشرب الغراء الرطب بالتساوي على الجانبين أثناء الشد النهائي", "حتى تنطبق الأكتاف والوجوه بمستوى واحد رغم تفاوت السماكة البسيط", "حتى تدور ألياف العارضة عموديًا على طرف ألياف رجل الكرسي"]
New text: ["حتى يصل اللسان إلى عمق أكبر من اللازم داخل النقر", "حتى ينتشر الغراء الرطب بالتساوي على الوجهين تحت ضغط المشابك", "حتى تنطبق الأكتاف والوجوه بمستوى واحد رغم تفاوت السماكة البسيط", "حتى تصبح ألياف العارضة عمودية على ألياف رجل الكرسي"]
Why: P8 (quiz rule).

### S75: carp-l3-mortise-tenon-dovetails.en.json, quiz q3 options
Problem: P8
Old text: ["The wood fibres shrink back slightly and leave a loose rattle", "The cheek glue slides up and locks the clamps open", "The mortise walls bend inward and loosen overnight", "Trapped glue and air stop the shoulder from pulling tight"]
New text: ["Wood fibres rebound slightly and leave a loose rattle in the joint", "Excess glue slides up and locks the clamp screw threads", "The mortise walls bow inward and loosen the joint overnight", "Trapped glue and air stop the shoulder from pulling tight"]
Why: P8 (quiz rule).

### S76: carp-l3-mortise-tenon-dovetails.ar.json, quiz q3 options
Problem: P8
Old text: ["تنكمش ألياف الخشب وتترك ارتخاءً واهتزازًا واضحًا", "ينزلق غراء الوجوه للأعلى ويقفل المشابك قبل شدها", "تنحني جدران النقر وترخي العارضة بعد ليلة واحدة", "ينحشر الغراء والهواء فيمنعان انغلاق الكتف بإحكام"]
New text: ["ترتد ألياف الخشب قليلًا وتترك ارتخاءً في الوصلة", "ينزلق الغراء الزائد للأعلى ويقفل أسنان المشابك", "تنحني جدران النقر للداخل وترخي الوصلة خلال ليلة", "ينحشر الغراء والهواء فيمنعان انغلاق الكتف بإحكام"]
Why: P8 (quiz rule).

### S77: carp-l3-mortise-tenon-dovetails.en.json, quiz q4 options
Problem: P8
Old text: ["Sand the outer shoulder face so less enters the leg", "Pare tiny curls from shiny burnish marks on tight cheeks", "Apply extra water-based glue to lubricate the fit", "Drive it home quickly with a steel hammer flat"]
New text: ["Sand down the outer shoulder face until less wood enters the leg", "Pare tiny curls from shiny burnish marks on tight cheeks", "Coat the tenon with water-based glue to lubricate the tight fit", "Drive it home quickly with a steel hammer before glue sets"]
Why: P8 (quiz rule).

### S78: carp-l3-mortise-tenon-dovetails.ar.json, quiz q4 options
Problem: P8
Old text: ["صنفرة وجه الكتف ليقصر طول الجزء الداخل بالرجل", "قشط رقائق رفيعة من آثار الاحتكاك اللامعة بدقة", "إضافة غراء خشب مائي لتزييت الانزلاق أثناء الإدخال", "دقه بمطرقة فولاذية حتى تنضغط الألياف وتستوي"]
New text: ["صنفرة وجه الكتف الخارجي حتى يدخل خشب أقل في الرجل", "قشط رقائق رفيعة من آثار الاحتكاك اللامعة بدقة", "طلاء اللسان بغراء مائي لتزييت الانزلاق الضيق", "دقه بمطرقة فولاذية سريعًا قبل أن يجف الغراء"]
Why: P8 (quiz rule).

### S79: carp-l3-mortise-tenon-dovetails.en.json, quiz q5 options
Problem: P8
Old text: ["It hides every single end-grain line from all visible exterior angles", "It resists straight forward drawer pulls without using any wood glue", "It gives wide open long-grain cheeks without blind pockets", "It relies on deep hidden steel pins that carry all vertical load safely"]
New text: ["It hides every end-grain line from all visible exterior angles", "It resists straight drawer pull without needing wood glue", "It gives wide open long-grain cheeks without blind pockets", "It relies on hidden steel pins to carry vertical shelf loads"]
Why: P8 (quiz rule).

### S80: carp-l3-mortise-tenon-dovetails.ar.json, quiz q5 options
Problem: P8
Old text: ["تخفي جميع خطوط أطراف الألياف تمامًا عن كل الزوايا الخارجية", "تقاوم سحب الأدراج المباشر للأمام دون الحاجة لأي غراء خشب", "توفر وجوه ألياف طولية واسعة مفتوحة دون حفر نقر مغلق", "تعتمد على مسامير فولاذية مخفية تحمل كامل الأحمال الرأسية"]
New text: ["تخفي جميع خطوط أطراف الألياف تمامًا عن كل الزوايا الخارجية", "تقاوم سحب الأدراج المباشر دون الحاجة إلى غراء خشب", "توفر وجوه ألياف طولية واسعة مفتوحة دون حفر نقر مغلق", "تعتمد على مسامير فولاذية مخفية لحمل أحمال الأرفف الرأسية"]
Why: P8 (quiz rule).

### S81: carp-l3-wood-movement-moisture.en.json, quiz q1 options
Problem: P9
Old text: ["Lengthwise along the direction of the main grain fibres", "Equally in both length and thickness with little width change", "Diagonally from opposite corners regardless of grain cut", "Crosswise across the width perpendicular to the grain fibres"]
New text: ["Lengthwise along the main direction of the grain fibres", "Equally in length and thickness with little width change", "Across the thickness with slight width change along the grain", "Crosswise across the width perpendicular to the grain fibres"]
Why: P9 (quiz rule).

### S82: carp-l3-wood-movement-moisture.ar.json, quiz q1 options
Problem: P9
Old text: ["طوليًا بمحاذاة اتجاه ألياف الخشب الأساسية على طول اللوح", "بالتساوي في الطول والسماكة مع تغيّر طفيف جدًا في العرض", "قطريًا بين الزاويتين المتقابلتين بغض النظر عن اتجاه القطع", "عرضيًا عبر عرض اللوح بصورة عمودية على اتجاه الألياف"]
New text: ["طوليًا بمحاذاة اتجاه ألياف الخشب الأساسية على طول اللوح", "بالتساوي في الطول والسماكة مع تغيّر طفيف في العرض", "عبر السماكة مع تغيّر طفيف في العرض بمحاذاة الألياف", "عرضيًا عبر عرض اللوح بصورة عمودية على اتجاه الألياف"]
Why: P9 (quiz rule).

### S83: carp-l3-wood-movement-moisture.en.json, quiz q2 options
Problem: P9
Old text: ["Seasonal width change pushes joints open or splits the trapped panel", "Wood glue dissolves inside enclosed grooves during warm dry summers", "Dry air causes the outer rails to stretch longer than the centre panel", "Glue prevents stain from penetrating evenly into the visible front face"]
New text: ["Seasonal width change pushes joints open or splits the trapped panel", "Wood glue softens inside closed grooves during warm dry summers", "Dry air makes the outer rails lengthen faster than the centre panel", "Glue stops stain from penetrating the visible front face evenly"]
Why: P9 (quiz rule).

### S84: carp-l3-wood-movement-moisture.ar.json, quiz q2 options
Problem: P9
Old text: ["تغير العرض الموسمي يدفع الوصلات للانفتاح أو يشق الحشوة المحبوسة", "يذوب غراء الخشب داخل الأخاديد المغلقة أثناء الصيف الدافئ الجاف", "يجعل الهواء الجاف القوائم الخارجية تتمدد أطول من الحشوة الوسطية", "يمنع الغراء تسرّب الصبغة بالتساوي إلى الوجه الأمامي الظاهر"]
New text: ["تغير العرض الموسمي يدفع الوصلات للانفتاح أو يشق الحشوة المحبوسة", "يلين غراء الخشب داخل الأخاديد المغلقة في صيف دافئ جاف", "يجعل الهواء الجاف القوائم الخارجية تطول أسرع من الحشوة الوسطية", "يمنع الغراء الصبغة من التغلغل بالتساوي في الوجه الأمامي"]
Why: P9 (quiz rule).

### S85: carp-l3-wood-movement-moisture.en.json, quiz q3 options
Problem: P9
Old text: ["Pocket screws driven snugly through unslotted holes near every edge", "Wooden buttons riding inside shallow grooves or slotted steel clips", "A continuous bead of exterior wood glue along all four aprons", "Short steel nails hammered straight through the apron corner blocks"]
New text: ["Pocket screws driven snugly through round unslotted holes at each edge", "Wooden buttons riding inside shallow grooves or slotted steel clips", "A continuous bead of exterior wood glue along all four apron rails", "Short steel nails driven straight through the apron corner blocks"]
Why: P9 (quiz rule).

### S86: carp-l3-wood-movement-moisture.ar.json, quiz q3 options
Problem: P9
Old text: ["براغي جيوب تُشد بإحكام داخل ثقوب دائرية ضيقة قرب كل حافة", "أزرار خشبية تنزلق داخل أخاديد ضحلة أو مشابك بفتحات طولية", "خط متواصل من غراء الخشب الخارجي على العوارض الأربع كلها", "مسامير فولاذية قصيرة تُدق مباشرة عبر كتل الزوايا الجانبية"]
New text: ["براغي جيوب تُشد بإحكام داخل ثقوب دائرية غير مشقوقة عند كل حافة", "أزرار خشبية تنزلق داخل أخاديد ضحلة أو مشابك بفتحات طولية", "خط متواصل من غراء الخشب الخارجي على العوارض الأربع كلها", "مسامير فولاذية قصيرة تُدق مباشرة عبر كتل الزوايا الجانبية"]
Why: P9 (quiz rule).

### S87: carp-l3-wood-movement-moisture.en.json, quiz q4 options
Problem: P9
Old text: ["To let gravity bend warped boards dead flat before sawing begins", "To keep sunlight shining evenly across every stacked upper board", "To let room air reach both faces evenly as moisture equilibrates", "To trap protective dust between boards so surfaces stay scratch-free"]
New text: ["To let gravity straighten bowed boards before they are cut", "To keep sunlight falling evenly over every upper board", "To let room air reach both faces evenly as moisture equilibrates", "To trap a layer of protective dust between boards during storage"]
Why: P9 (quiz rule).

### S88: carp-l3-wood-movement-moisture.ar.json, quiz q4 options
Problem: P9
Old text: ["للسماح للجاذبية بتسوية الألواح الملتوية قبل بدء أي قص", "لإتاحة وصول ضوء الشمس بالتساوي إلى كل لوح علوي مرصوص", "لإتاحة مرور هواء الغرفة على الوجهين بالتساوي أثناء توازن الرطوبة", "لحبس طبقة غبار واقية بين الألواح لمنع خدش السطح أثناء النقل"]
New text: ["لترك الجاذبية تقوّم الألواح المنحنية قبل بدء القص", "لإبقاء ضوء الشمس متساويًا على كل لوح علوي", "لإتاحة مرور هواء الغرفة على الوجهين بالتساوي أثناء توازن الرطوبة", "لحبس طبقة غبار واقية بين الألواح أثناء التخزين"]
Why: P9 (quiz rule).

### S89: carp-l3-wood-movement-moisture.en.json, quiz q5 options
Problem: P9
Old text: ["To double the surface hardness against scratches and hot mugs", "To slow moisture exchange equally on both faces and resist cupping", "To stop glue joints beneath the aprons from absorbing indoor light", "To let the underside expand faster than the painted outer edges"]
New text: ["To double the surface hardness against scratches and hot mugs", "To slow moisture exchange equally on both faces and resist cupping", "To stop glue joints under the aprons from absorbing indoor light", "To let the underside expand faster than the painted outer edges"]
Why: P9 (quiz rule).

### S90: carp-l3-wood-movement-moisture.ar.json, quiz q5 options
Problem: P9
Old text: ["لمضاعفة صلابة السطح ضد الخدوش والأكواب الساخنة اليومية", "لإبطاء تبادل الرطوبة بالتساوي بين الوجهين ومقاومة التقوّس", "لمنع وصلات الغراء أسفل العوارض من امتصاص إضاءة الغرفة", "للسماح بتمدد الوجه السفلي أسرع من الحواف الخارجية المدهونة"]
New text: ["لمضاعفة صلابة السطح ضد الخدوش والأكواب الساخنة", "لإبطاء تبادل الرطوبة بالتساوي بين الوجهين ومقاومة التقوّس", "لمنع وصلات الغراء أسفل العوارض من امتصاص إضاءة الغرفة", "للسماح بتمدد الوجه السفلي أسرع من الحواف الخارجية المدهونة"]
Why: P9 (quiz rule).

### S91: carp-l3-kitchen-cabinet-layout.en.json, quiz q1 options
Problem: P10
Old text: ["So every cabinet can be adjusted upward to stay flat", "So water drains beneath the lowest kickboard panel", "So wall cabinets rest directly on the counter top", "So the corner box sits lower than the rest of the run"]
New text: ["So every cabinet can be adjusted upward to stay flat", "So rainwater drains beneath the lowest kickboard panel", "So wall cabinets can rest directly on the worktop surface", "So the corner box sits lower than the rest of the run"]
Why: P10 (quiz rule).

### S92: carp-l3-kitchen-cabinet-layout.ar.json, quiz q1 options
Problem: P10
Old text: ["لضبط جميع الخزائن للأعلى لتبقى الأسطح مستوية تمامًا", "لتصريف المياه تلقائيًا أسفل أدنى قاعدة للخزائن السفلية", "للسماح بارتكاز الخزائن العلوية مباشرة فوق سطح العمل", "لإبقاء خزانة الزاوية أخفض من باقي صف الخزائن المجاور"]
New text: ["لضبط جميع الخزائن للأعلى لتبقى الأسطح مستوية تمامًا", "لتصريف المياه أسفل أدنى قاعدة للخزائن السفلية", "لترك الخزائن العلوية ترتكز مباشرة على سطح العمل", "لإبقاء خزانة الزاوية أخفض من باقي الصف"]
Why: P10 (quiz rule).

### S93: carp-l3-kitchen-cabinet-layout.en.json, quiz q2 options
Problem: P10
Old text: ["It supports heavy granite worktops without base legs", "It vents trapped heat behind built-in ovens and fridges", "It fits wall lean and clears doors past handles or frames", "It locks overhead wall cabinets across soft drywall"]
New text: ["It supports heavy stone worktops without base cabinet legs", "It vents trapped heat behind built-in ovens and fridges", "It fits wall lean and clears doors past handles or frames", "It locks overhead wall cabinets across soft plasterboard"]
Why: P10 (quiz rule).

### S94: carp-l3-kitchen-cabinet-layout.ar.json, quiz q2 options
Problem: P10
Old text: ["تحمل أسطح الجرانيت الثقيلة دون الحاجة لأرجل سفلية", "تصرّف الحرارة المحبوسة خلف الأفران المدمجة والجلايات", "تعوّض ميل الجدار وتبعد الأبواب عن المقابض والإطار", "تربط الخزائن العلوية معًا عبر الألواح الجبسية الطرية"]
New text: ["تحمل أسطح الحجر الثقيلة دون أرجل للخزائن السفلية", "تصرّف الحرارة المحبوسة خلف الأفران المدمجة والثلاجات", "تعوّض ميل الجدار وتبعد الأبواب عن المقابض والإطار", "تربط الخزائن العلوية معًا عبر الألواح الجبسية الطرية"]
Why: P10 (quiz rule).

### S95: carp-l3-kitchen-cabinet-layout.en.json, quiz q3 options
Problem: P10
Old text: ["Measurements taken from the older appliance cabinet next door", "Standard cupboard guesses scaled from photos of similar kitchens", "The cabinet shop's quickest default cutout template on hand", "The exact installation manual published for that oven model"]
New text: ["Measurements taken from the older appliance cabinet next door", "Standard cupboard guesses scaled from photos of similar kitchens", "The quickest default cutout template kept at the cabinet shop", "The exact installation manual published for that oven model"]
Why: P10 (quiz rule).

### S96: carp-l3-kitchen-cabinet-layout.ar.json, quiz q3 options
Problem: P10
Old text: ["من قياسات خزانة الجهاز القديم الموجودة بجواره حاليًا", "من تقديرات قياسية مأخوذة من صور مطابخ مشابهة بالإنترنت", "من قالب القص السريع المتوفر لدى محل النجارة في كل حالة", "من دليل التركيب الرسمي المنشور لهذا الطراز نفسه بدقة"]
New text: ["من قياسات خزانة الجهاز القديم الموجودة بجواره حاليًا", "من تقديرات قياسية مأخوذة من صور مطابخ مشابهة بالإنترنت", "من قالب القص السريع الافتراضي المتوفر في محل النجارة", "من دليل التركيب الرسمي المنشور لهذا الطراز نفسه بدقة"]
Why: P10 (quiz rule).

### S97: carp-l3-kitchen-cabinet-layout.en.json, quiz q4 options
Problem: P10
Old text: ["Sealed tightly behind permanent glued back panels for neatness", "Accessible inside open reaches without removing heavy appliances", "Hidden behind the built-in dishwasher chassis next to the drain", "Moved freely by cutting adjacent wall studs during box fitting"]
New text: ["Sealed behind permanent glued back panels for a neat look", "Accessible inside open reaches without removing heavy appliances", "Hidden behind the built-in dishwasher chassis beside the drain", "Moved freely by cutting adjacent studs during box fitting"]
Why: P10 (quiz rule).

### S98: carp-l3-kitchen-cabinet-layout.ar.json, quiz q4 options
Problem: P10
Old text: ["مغلقة بإحكام خلف ألواح خلفية ملصقة دائمًا لمظهر أنظف", "في موضع سهل الوصول دون الحاجة لتحريك أجهزة ثقيلة", "مخفية خلف هيكل الجلاية المدمجة بجانب خرطوم الصرف مباشرة", "منقولة بحرية عبر قطع قوائم الجدار الخشبية أثناء التركيب"]
New text: ["مغلقة خلف ألواح خلفية ملصقة دائمًا لمظهر أنظف", "في موضع سهل الوصول دون الحاجة لتحريك أجهزة ثقيلة", "مخفية خلف هيكل الجلاية المدمجة بجانب خرطوم الصرف", "منقولة بحرية عبر قطع قوائم الجدار أثناء التركيب"]
Why: P10 (quiz rule).

### S99: carp-l3-kitchen-cabinet-layout.en.json, quiz q5 options
Problem: P10
Old text: ["Forcing doors straight using only the concealed hinge depth turn", "Screwing cabinets to a leaning wall before levelling each carcass", "Squaring and plumbing clamped boxes before final hinge tuning", "Tightening the wall anchors slightly more on the lowest cabinet"]
New text: ["Forcing doors straight using only the concealed hinge depth screw", "Screwing cabinets to a leaning wall before levelling each carcass", "Squaring and plumbing clamped boxes before final hinge tuning", "Tightening wall anchors harder on the lowest cabinet in the run"]
Why: P10 (quiz rule).

### S100: carp-l3-kitchen-cabinet-layout.ar.json, quiz q5 options
Problem: P10
Old text: ["إجبار الأبواب على الاستقامة بضبط عمق المفصلة المخفية فقط", "تثبيت الخزائن على جدار مائل أولًا قبل تسوية كل هيكل", "تربيع الصناديق وتسويتها قبل ضبط المفصلات النهائي", "شد مثبتات الجدار بقوة أكبر في أخفض خزانة بالصف فقط"]
New text: ["إجبار الأبواب على الاستقامة بضبط مسمار عمق المفصلة فقط", "تثبيت الخزائن على جدار مائل أولًا قبل تسوية كل هيكل", "تربيع الصناديق وتسويتها قبل ضبط المفصلات النهائي", "شد مثبتات الجدار بقوة أكبر في أخفض خزانة بالصف"]
Why: P10 (quiz rule).

### S101: carp-l3-exterior-door-weathering.en.json, quiz q1 options
Problem: P11
Old text: ["It raises the door leaf to clear thick indoor carpets", "It catches water beneath the sill and drains it outside", "It stiffens the top head casing against strong wind slams", "It prevents stainless hinge pins from squeaking in summer"]
New text: ["It raises the door leaf to clear thick indoor carpets", "It catches water beneath the sill and drains it outside", "It stiffens the head casing against strong wind slams", "It stops stainless hinge pins from squeaking in humid weather"]
Why: P11 (quiz rule).

### S102: carp-l3-exterior-door-weathering.ar.json, quiz q1 options
Problem: P11
Old text: ["ترفع ضلفة الباب لتتجاوز السجاد السميك", "تجمع أي ماء متسرب وتصرفه نحو الخارج", "تقوّي البرواز العلوي ضد صفع الرياح", "تمنع صرير محاور المفصلات في الصيف"]
New text: ["ترفع ضلفة الباب لتتجاوز السجاد السميك", "تجمع أي ماء متسرب وتصرفه نحو الخارج", "تقوّي البرواز العلوي ضد صفع الرياح", "تمنع صرير محاور المفصلات في الجو الرطب"]
Why: P11 (quiz rule).

### S103: carp-l3-exterior-door-weathering.en.json, quiz q2 options
Problem: P11
Old text: ["Trapped water stays inside and speeds rot behind trim", "Caulk hardens too stiffly to let the door sweep clear", "Lower beads block sunlight needed to dry wooden jambs", "Fresh sealant washes paint away from the outer casing"]
New text: ["Trapped water stays inside and speeds rot behind trim", "Caulk hardens too stiffly and lifts the door sweep off the sill", "Lower beads block sunlight needed to dry wooden jambs", "Fresh sealant washes paint off the outer casing in rain"]
Why: P11 (quiz rule).

### S104: carp-l3-exterior-door-weathering.ar.json, quiz q2 options
Problem: P11
Old text: ["يُحبس الماء بالداخل ويسرّع تعفن الخشب", "يتصلب المعجون ويمنع مرور الشريط السفلي", "يمنع ضوء الشمس عن تجفيف القوائم السفلية", "يبهت الدهان تدريجيًا عن البرواز الخارجي"]
New text: ["يُحبس الماء بالداخل ويسرّع تعفن الخشب", "يتصلب المعجون كثيرًا ويرفع الشريط السفلي عن العتبة", "يمنع ضوء الشمس عن تجفيف القوائم السفلية", "يزيل المعجون الجديد الطلاء عن البرواز الخارجي تحت المطر"]
Why: P11 (quiz rule).

### S105: carp-l3-exterior-door-weathering.en.json, quiz q3 options
Problem: P11
Old text: ["Indoor brass-plated hinges coated lightly with wax", "Bright zinc cabinet cup hinges recessed in shallow holes", "Thin painted iron hinges paired with indoor drywall screws", "Stainless or exterior-rated corrosion-resistant hinges"]
New text: ["Indoor brass-plated hinges given a light coat of wax", "Bright zinc cabinet cup hinges recessed into shallow holes", "Thin painted iron hinges paired with indoor drywall screws", "Stainless or exterior-rated corrosion-resistant hinges"]
Why: P11 (quiz rule).

### S106: carp-l3-exterior-door-weathering.ar.json, quiz q3 options
Problem: P11
Old text: ["مفصلات داخلية مطلية بالنحاس وممسوحة بالشمع الخفيف", "مفصلات خزائن كوب مطلية بالزنك في تجاويف ضحلة", "مفصلات حديد رفيعة مدهونة مع براغي جبسية داخلية", "مفصلات ستانلس أو مقاومة للتآكل للاستخدام الخارجي"]
New text: ["مفصلات داخلية مطلية بالنحاس ومغطاة بطبقة شمع خفيفة", "مفصلات خزائن كوب مطلية بالزنك في تجاويف ضحلة", "مفصلات حديد رفيعة مدهونة مع براغي جبسية داخلية", "مفصلات ستانلس أو مقاومة للتآكل للاستخدام الخارجي"]
Why: P11 (quiz rule).

### S107: carp-l3-exterior-door-weathering.en.json, quiz q4 options
Problem: P11
Old text: ["Loose paint hides dry dust that keeps primer sticky", "Outer layers always peel first simply from bright shade", "Soft crumbling wood beneath signals hidden moisture rot", "Scraping gently checks whether interior baseboards fit"]
New text: ["Loose paint hides dry dust that stops new primer bonding", "Sunlight bleaches peeling edges before damp reaches the timber", "Soft crumbling wood beneath signals hidden moisture rot", "Scraping gently reveals whether interior baseboards were fitted squarely"]
Why: P11 (quiz rule).

### S108: carp-l3-exterior-door-weathering.ar.json, quiz q4 options
Problem: P11
Old text: ["يخفي غبارًا جافًا يُبقي البرايمر لزجًا", "تتقشر الطبقات الخارجية من الظل الساطع", "ليونة الخشب تحته تشير لتعفن رطوبة مخفي", "الكشط اللطيف يكشف انطباق النعلات الداخلية"]
New text: ["يخفي الغبار الجاف الذي يمنع التصاق البرايمر الجديد", "تبيّض الشمس الحواف المتقشرة قبل وصول الرطوبة للخشب", "ليونة الخشب تحته تشير لتعفن رطوبة مخفي", "يكشف الكشط اللطيف ما إذا كانت النعلات الداخلية مثبتة باستقامة"]
Why: P11 (quiz rule).

### S109: carp-l3-exterior-door-weathering.en.json, quiz q5 options
Problem: P11
Old text: ["Swap the strip for ordinary soft self-adhesive foam tape", "Call a qualified specialist to fit certified fire seals", "Fill the torn section smoothly with flexible bathroom caulk", "Leave the frame gap wider so smoke vents out cleanly"]
New text: ["Swap the strip for ordinary soft self-adhesive foam tape", "Call a qualified specialist to fit certified fire seals", "Fill the torn section smoothly with flexible bathroom caulk", "Fit a thinner timber stop so the door closes without rubbing"]
Why: P11 (quiz rule).

### S110: carp-l3-exterior-door-weathering.ar.json, quiz q5 options
Problem: P11
Old text: ["استبداله بشريط إسفنجي لاصق عادي متاح بالأسواق", "استدعاء مختص لتركيب شريط حريق معتمد مطابق", "ملء المقطع الممزق بسلاسة بمعجون حمام مرن مقاوم للماء", "توسيع فجوة الإطار قليلًا كي يتسرب الدخان للخارج بسهولة"]
New text: ["استبداله بشريط إسفنجي لاصق عادي متاح بالأسواق", "استدعاء مختص لتركيب شريط حريق معتمد مطابق", "ملء المقطع الممزق بسلاسة بمعجون حمام مرن مقاوم للماء", "تركيب سد خشبي أرفع حتى يغلق الباب دون احتكاك"]
Why: P11 (quiz rule).

### S111: carp-l3-stain-matching-topcoats.en.json, quiz q1 options
Problem: P12
Old text: ["On matching scrap offcuts prepped to the same grit", "Underneath a small corner hidden beside one front leg", "Directly against the printed paper chart on the tin", "Over an old painted frame sitting in the spare room"]
New text: ["On matching scrap offcuts prepped to the same grit", "Underneath a small corner hidden beside one front leg", "On the printed paper chart fixed to the front of the tin", "Over an old painted frame sitting in the spare room"]
Why: P12 (quiz rule).

### S112: carp-l3-stain-matching-topcoats.ar.json, quiz q1 options
Problem: P12
Old text: ["على فضلات مطابقة مصنفرة بالدرجة نفسها", "أسفل زاوية مخفية بجانب الرجل الأمامية", "مباشرة من العينة المطبوعة فوق العبوة", "فوق إطار قديم مدهون بغرفة التخزين"]
New text: ["على فضلات مطابقة مصنفرة بالدرجة نفسها", "أسفل زاوية مخفية بجانب الرجل الأمامية", "مباشرة على العينة الورقية المطبوعة على العبوة", "فوق إطار قديم مدهون بغرفة التخزين"]
Why: P12 (quiz rule).

### S113: carp-l3-stain-matching-topcoats.en.json, quiz q2 options
Problem: P12
Old text: ["Cold clean tap water mixed with mild hand soap", "Standard oil-based mineral spirits or white spirit", "Denatured alcohol formulated for shellac cleanup", "Hot soapy detergent followed by vinegar rinsing"]
New text: ["Cold clean tap water mixed with mild hand soap", "Standard oil-based mineral spirits or white spirit", "Denatured alcohol formulated for shellac cleanup", "Hot soapy detergent followed by a vinegar rinse"]
Why: P12 (quiz rule).

### S114: carp-l3-stain-matching-topcoats.ar.json, quiz q2 options
Problem: P12
Old text: ["ماء بارد ممزوج بصابون اليدين الخفيف جدًا", "الأرواح المعدنية للطلاءات الزيتية", "الكحول المعدّل المخصص لتنظيف الشيلاك", "منظف صابون ساخن مع شطف بالخل المخفف"]
New text: ["ماء بارد نظيف ممزوج بصابون يدين خفيف", "الأرواح المعدنية للطلاءات الزيتية", "الكحول المعدّل المخصص لتنظيف الشيلاك", "منظف صابون ساخن مع شطف بالخل المخفف"]
Why: P12 (quiz rule).

### S115: carp-l3-stain-matching-topcoats.en.json, quiz q3 options
Problem: P12
Old text: ["Drying the stain too quickly in warm indoor cross-breeze", "Using clean lint-free cotton rags instead of paper towels", "Leaving fine sandpaper dust brushed neatly along corners", "Porous earlywood zones soaking extra pigment unevenly"]
New text: ["Drying the stain too quickly in a warm indoor cross-breeze", "Using clean lint-free cotton rags instead of paper towels", "Leaving fine sandpaper dust brushed along the corners", "Porous earlywood zones soaking extra pigment unevenly"]
Why: P12 (quiz rule).

### S116: carp-l3-stain-matching-topcoats.ar.json, quiz q3 options
Problem: P12
Old text: ["جفاف الصبغة سريعًا في تيار هواء داخلي دافئ جدًا", "استخدام خرق قطنية بدل المناشف الورقية", "بقاء غبار الصنفرة مكنوسًا قرب الزوايا", "امتصاص المسام الطرية صبغة إضافية بصورة متفاوتة"]
New text: ["جفاف الصبغة سريعًا في تيار هواء داخلي دافئ", "استخدام خرق قطنية نظيفة خالية من الوبر بدل المناشف الورقية", "ترك غبار الصنفرة الناعم مكنوسًا على الزوايا", "امتصاص المسام الطرية صبغة إضافية بصورة متفاوتة"]
Why: P12 (quiz rule).

### S117: carp-l3-stain-matching-topcoats.en.json, quiz q4 options
Problem: P12
Old text: ["Fresh coats look glossier once heavy weight flattens dust", "Touch-dry layers stay soft inside and dent or imprint easily", "Topcoats keep releasing liquid stain back into raw timber", "Freshly brushed coats soften wood glue inside shelf joints"]
New text: ["A coat that feels dry to the touch has already reached full hardness", "Touch-dry layers stay soft inside and dent or imprint easily", "Heavy objects help smooth out tiny dust nibs left in the finish", "Waiting past touch-dry lets the finish soak deeper into the wood"]
Why: P12 (quiz rule).

### S118: carp-l3-stain-matching-topcoats.ar.json, quiz q4 options
Problem: P12
Old text: ["تبدو الطبقات ألمع عند ضغط الوزن الثقيل فوقها دائمًا", "الطبقات الجافة باللمس تبقى طرية وتنضغط بسهولة", "تعيد الطبقات الشفافة إطلاق الصبغة للخشب", "تليّن الطبقات الحديثة غراء وصلات الرف"]
New text: ["الطبقة الجافة باللمس بلغت الصلابة الكاملة بالفعل", "الطبقات الجافة باللمس تبقى طرية وتنضغط بسهولة", "الأجسام الثقيلة تساعد في تنعيم حبيبات الغبار الدقيقة بالطلاء", "الانتظار بعد الجفاف باللمس يجعل الطلاء يتغلغل أعمق في الخشب"]
Why: P12 (quiz rule).

### S119: carp-l3-stain-matching-topcoats.en.json, quiz q5 options
Problem: P12
Old text: ["A deep penetrating oil used to seal raw outdoor deck posts", "A surface buffing coat applied over sealed or cured finishes", "A fast-drying tint designed to prevent softwood blotching", "A heavy two-part lacquer suited only to indoor spray booths"]
New text: ["A deep penetrating oil used to seal raw outdoor deck posts", "A surface buffing coat applied over sealed or cured finishes", "A fast-drying tint designed to prevent softwood blotching", "A heavy two-part lacquer suited only to indoor spray booths"]
Why: P12 (quiz rule; keeps right answer and gives same-topic finish types).

### S120: carp-l3-stain-matching-topcoats.ar.json, quiz q5 options
Problem: P12
Old text: ["زيت متشرب لحماية أعمدة الأسطح الخارجية", "طبقة سطحية تُلمَّع فوق تشطيبات جافة ومغلقة", "صبغة سريعة لمنع تبقّع الأخشاب اللينة", "لاكيه ثنائي المركب لغرف الرش الداخلية"]
New text: ["زيت متشرب عميق لمعالجة أعمدة الأسطح الخارجية الخام", "طبقة سطحية تُلمَّع فوق تشطيبات جافة ومغلقة", "صبغة سريعة الجفاف لمنع تبقّع الأخشاب اللينة", "لاكيه ثنائي المركب لغرف الرش الداخلية"]
Why: P12 (quiz rule).

### S121: carp-l4-codes-permits-boundaries.en.json, quiz q2 options
Problem: P13
Old text: ["Fire doors use softwood veneer that peels quickly under planes", "Standard wood glue softens inside humid communal corridors", "Altering rated gaps or seals voids certified smoke protection", "Painted door edges reflect hallway emergency lights unevenly"]
New text: ["Fire-rated doors have thin veneer that tears when planed", "Standard wood glue softens inside humid apartment corridors", "Altering rated gaps or seals voids certified smoke protection", "Shaving the leaf changes which hinges can carry its weight"]
Why: P13 (quiz rule).

### S122: carp-l4-codes-permits-boundaries.ar.json, quiz q2 options
Problem: P13
Old text: ["تستخدم أبواب الحريق قشرة طرية تتقشر سريعًا", "يلين الغراء العادي داخل الممرات الرطبة المشتركة", "تعديل الفجوات أو الشرائط يُلغي حماية الدخان المعتمدة", "تعكس حواف الباب المدهون إضاءة الطوارئ بتفاوت"]
New text: ["أبواب الحريق مغطاة بقشرة رقيقة تتمزق عند القشط", "يلين الغراء العادي داخل الممرات الرطبة المشتركة", "تعديل الفجوات أو الشرائط يُلغي حماية الدخان المعتمدة", "قشط الضلفة يغيّر المفصلات التي تتحمل وزنها"]
Why: P13 (quiz rule).

### S123: carp-l4-codes-permits-boundaries.en.json, quiz q3 options
Problem: P13
Old text: ["Remove the bottom skirting to check nail colours inside", "Pause work and request structural engineer inspection", "Cut one narrow vertical strip to listen for ceiling movement", "Shift adjacent cabinets inward to share vertical force"]
New text: ["Remove the bottom skirting to inspect the nail pattern inside it", "Pause work and request structural engineer inspection", "Cut a narrow vertical strip of plaster to inspect the wall cavity", "Shift adjacent cabinets inward to share the carried load"]
Why: P13 (quiz rule).

### S124: carp-l4-codes-permits-boundaries.ar.json, quiz q3 options
Problem: P13
Old text: ["نزع النعل السفلي لفحص لون المسامير بالداخل", "إيقاف العمل وطلب فحص مهندس إنشائي مختص", "قطع شريحة رأسية ضيقة للاستماع لحركة السقف", "دفع الخزائن المجاورة للداخل لمشاركة الحمل"]
New text: ["نزع النعل السفلي لفحص نمط المسامير بالداخل", "إيقاف العمل وطلب فحص مهندس إنشائي مختص", "قطع شريحة رأسية ضيقة من اللياسة لفحص تجويف الجدار", "دفع الخزائن المجاورة للداخل لمشاركة الحمل"]
Why: P13 (quiz rule).

### S125: carp-l4-codes-permits-boundaries.en.json, quiz q4 options
Problem: P13
Old text: ["Matching satin lacquer sheen across opposite walls", "Keeping hidden internet cables flush behind baseboards", "Aligning drawer pulls strictly at waist height", "Preserving clear emergency exit width and swings"]
New text: ["Matching satin lacquer sheen across opposite corridor walls", "Keeping hidden internet cables flush behind the baseboards", "Aligning drawer pulls strictly at waist height along the run", "Preserving clear emergency exit width and swings"]
Why: P13 (quiz rule).

### S126: carp-l4-codes-permits-boundaries.ar.json, quiz q4 options
Problem: P13
Old text: ["تطابق لمعة اللاكيه الحريرية عبر الجدران المقابلة", "إبقاء أسلاك الإنترنت المخفية مستوية خلف النعلات", "محاذاة مقابض الأدراج تمامًا عند ارتفاع الخصر", "حفظ اتساع مسار خروج الطوارئ ومدى فتح الأبواب"]
New text: ["تطابق لمعة اللاكيه الحريرية عبر جدران الممر المقابلة", "إبقاء أسلاك الإنترنت المخفية مستوية خلف النعلات", "محاذاة مقابض الأدراج عند ارتفاع الخصر على طول الصف", "حفظ اتساع مسار خروج الطوارئ ومدى فتح الأبواب"]
Why: P13 (quiz rule).

### S127: carp-l4-codes-permits-boundaries.en.json, quiz q5 options
Problem: P13
Old text: ["It prevents verbal site requests sliding into unsafe work", "It lets carpenters waive municipal inspections legally", "It removes the need for measuring finished door reveals", "It lowers delivery charges billed by timber suppliers"]
New text: ["It prevents verbal site requests sliding into unsafe work", "It allows verbal changes to replace signed contract drawings", "It removes the need to record who approved the variation", "It lets the client arrange electrical work without a licensed trade"]
Why: P13 (quiz rule).

### S128: carp-l4-codes-permits-boundaries.ar.json, quiz q5 options
Problem: P13
Old text: ["يمنع انزلاق الطلبات الشفهية إلى عمل غير آمن", "يتيح للنجار تجاوز فحوص البلدية بصورة قانونية", "يلغي الحاجة إلى قياس فواصل الأبواب النهائية", "يخفض رسوم التوصيل المفروضة من مورّدي الأخشاب"]
New text: ["يمنع انزلاق الطلبات الشفهية إلى عمل غير آمن", "يتيح استبدال التغييرات الشفهية بالمخططات الموقّعة", "يلغي الحاجة إلى توثيق من وافق على التعديل", "يسمح للعميل بترتيب الكهرباء دون فني مرخّص"]
Why: P13 (quiz rule).

### S129: carp-l4-cut-lists-waste-factors.en.json, quiz q1 options
Problem: P14
Old text: ["To let hinges seat deeper inside soft pine corners later", "To provide margin for flattening, checks, and truing edges", "To make boards heavier so glue sets tightly overnight", "To prevent stain from soaking through outer end grain"]
New text: ["To let hinges seat deeper inside soft pine corners later", "To provide margin for flattening, checks, and truing edges", "To leave spare length for cutting test joints and samples", "To stop stain from soaking through exposed end grain"]
Why: P14 (quiz rule).

### S130: carp-l4-cut-lists-waste-factors.ar.json, quiz q1 options
Problem: P14
Old text: ["للسماح بدخول المفصلات أعمق داخل زوايا الصنوبر الطرية", "لتوفير هامش للتسوية ومعالجة الشقوق وتقويم الحواف", "لجعل الألواح أثقل حتى يتماسك الغراء جيدًا", "لمنع تسرّب الصبغة عبر أطراف الألياف"]
New text: ["للسماح بدخول المفصلات أعمق داخل زوايا الصنوبر الطرية", "لتوفير هامش للتسوية ومعالجة الشقوق وتقويم الحواف", "لترك طول إضافي لقطع وصلات تجريبية وعينات", "لمنع تسرّب الصبغة عبر أطراف الألياف المكشوفة"]
Why: P14 (quiz rule).

### S131: carp-l4-cut-lists-waste-factors.en.json, quiz q2 options
Problem: P14
Old text: ["The finished rails leave zero extra wood for tenon tongues", "The drawer fronts rotate sideways against side panel grain", "The veneer tape peels off before clear coat dries completely", "The back panel becomes too thick to slide inside the dado"]
New text: ["The finished rails leave zero extra wood for tenon tongues", "The drawer fronts end up rotated sideways across the side grain", "The veneer edge tape peels off before the topcoat dries", "The back panel becomes too thick to slide into its dado"]
Why: P14 (quiz rule).

### S132: carp-l4-cut-lists-waste-factors.ar.json, quiz q2 options
Problem: P14
Old text: ["لا يبقى خشب إضافي للألسنة البارزة في الأطراف", "تنقلب واجهات الأدراج عرضيًا عكس ألياف الجوانب", "يتقشر شريط القشرة قبل جفاف الطبقة الشفافة", "يصبح اللوح الخلفي أسمك من أخدود المجرى"]
New text: ["لا يبقى خشب إضافي للألسنة البارزة في الأطراف", "تنقلب واجهات الأدراج عرضيًا عكس ألياف الجوانب", "يتقشر شريط حافة القشرة قبل جفاف الطبقة الشفافة", "يصبح اللوح الخلفي أسمك من أخدود المجرى"]
Why: P14 (quiz rule).

### S133: carp-l4-cut-lists-waste-factors.en.json, quiz q3 options
Problem: P14
Old text: ["The thickness of thin decorative veneer tape along edges", "The room left behind wall cabinets for pipe risers", "The narrow wood turned to sawdust by each blade pass", "The seasonal expansion gap floating beneath door frames"]
New text: ["The thickness of decorative veneer tape applied along the edges", "The gap left behind wall cabinets for vertical pipe risers", "The narrow wood turned to sawdust by each blade pass", "The seasonal expansion gap hidden beneath door thresholds"]
Why: P14 (quiz rule).

### S134: carp-l4-cut-lists-waste-factors.ar.json, quiz q3 options
Problem: P14
Old text: ["سماكة شريط القشرة الزخرفي الرقيق حول الحواف", "الفراغ المتروك خلف خزائن الجدار لأنابيب السباكة", "الجزء الضيق الذي يتحول لنشارة بكل تمريرة قص", "فجوة التمدد الموسمية أسفل إطارات الأبواب الداخلية"]
New text: ["سماكة شريط القشرة الزخرفي المطبق على الحواف", "الفراغ المتروك خلف خزائن الجدار لأنابيب الصاعدة", "الجزء الضيق الذي يتحول لنشارة بكل تمريرة قص", "فجوة التمدد الموسمية المخفية تحت عتبات الأبواب"]
Why: P14 (quiz rule).

### S135: carp-l4-cut-lists-waste-factors.en.json, quiz q4 options
Problem: P14
Old text: ["Sideways grain cannot hold concealed European cup hinges", "Horizontal doors swell faster inside dry winter kitchens", "Veneer glue stops curing cleanly across sideways offcuts", "It breaks uniform grain harmony across adjacent fronts"]
New text: ["Sideways grain cannot hold concealed European cup hinges securely", "Horizontal grain makes doors swell more in dry winter kitchens", "Veneer glue bonds stronger across sideways offcuts", "It breaks uniform grain harmony across adjacent fronts"]
Why: P14 (quiz rule).

### S136: carp-l4-cut-lists-waste-factors.ar.json, quiz q4 options
Problem: P14
Old text: ["لا تمسك الألياف العرضية مفصلات الكوب", "تنتفخ الأبواب الأفقية في المطابخ الجافة", "يتوقف غراء القشرة فوق الفضلات العرضية", "يكسر ذلك تناسق الألياف عبر الواجهات المتجاورة"]
New text: ["لا تمسك الألياف العرضية مفصلات الكوب المخفية بإحكام", "الألياف الأفقية تجعل الأبواب تنتفخ أكثر في المطابخ الجافة", "غراء القشرة يلتصق أقوى عبر الفضلات العرضية", "يكسر ذلك تناسق الألياف عبر الواجهات المتجاورة"]
Why: P14 (quiz rule).

### S137: carp-l4-cut-lists-waste-factors.en.json, quiz q5 options
Problem: P14
Old text: ["Natural knots, end splits, sapwood streaks, and warp", "The total number of cabinet hinges and drawer handles", "Daily drying wait intervals between varnish topcoats", "The electrical plug socket height shown on room plans"]
New text: ["Natural knots, end splits, sapwood streaks, and warp", "The total number of cabinet hinges and drawer handles", "Daily drying intervals between varnish topcoats on site", "The electrical plug socket height shown on room plans"]
Why: P14 (quiz rule).

### S138: carp-l4-cut-lists-waste-factors.ar.json, quiz q5 options
Problem: P14
Old text: ["العقد الطبيعية وشقوق الأطراف والعصارة والالتواء", "إجمالي عدد مفصلات الخزائن ومقابض الأدراج المطلوبة", "فترات الانتظار اليومية للجفاف بين طبقات الورنيش", "ارتفاع مقابس الكهرباء الموضّح في مخططات الغرفة"]
New text: ["العقد الطبيعية وشقوق الأطراف والعصارة والالتواء", "إجمالي عدد مفصلات الخزائن ومقابض الأدراج المطلوبة", "فترات الجفاف اليومية بين طبقات الورنيش في الموقع", "ارتفاع مقابس الكهرباء الموضّح في مخططات الغرفة"]
Why: P14 (quiz rule).

### S139: carp-l4-estimating-time-materials.en.json, quiz q1 options
Problem: P15
Old text: ["Fasteners, glue, abrasives, finishes, and delivery fees", "Rough lengths of the main solid tabletop planks", "The total number of large doors shown on the elevation", "Visible plywood carcass panels listed in the cut list"]
New text: ["Fasteners, glue, abrasives, finishes, and delivery fees", "Rough lengths of the main solid tabletop planks", "The total number of large doors shown on the elevation", "Visible plywood carcass panels listed in the cut list"]
Why: P15 (quiz rule; keeps plausible material line items).

### S140: carp-l4-estimating-time-materials.ar.json, quiz q1 options
Problem: P15
Old text: ["البراغي والغراء والصنفرة والتشطيب وأجور التوصيل", "الأطوال الأولية لألواح سطح الطاولة الصلبة الكبيرة", "إجمالي عدد الأبواب الكبيرة الموضحة بالواجهة", "ألواح هيكل الأبلاكاش الظاهرة في قائمة القص"]
New text: ["البراغي والغراء والصنفرة والتشطيب وأجور التوصيل", "الأطوال الأولية لألواح سطح الطاولة الصلبة الكبيرة", "إجمالي عدد الأبواب الكبيرة الموضحة بالواجهة", "ألواح هيكل الأبلاكاش الظاهرة في قائمة القص"]
Why: P15 (quiz rule).

### S141: carp-l4-estimating-time-materials.en.json, quiz q2 options
Problem: P15
Old text: ["Active hours ignore drying conditions inside warm rooms", "Coatings cure fast while waiting inside closed vans", "Handover waits on cure days even without active work", "Suppliers charge extra fees for each passive cure day"]
New text: ["Active hours ignore drying conditions inside warm rooms", "Coatings cure faster while waiting inside closed vans", "Handover waits on cure days even without active work", "Suppliers charge extra fees for each passive cure day"]
Why: P15 (quiz rule).

### S142: carp-l4-estimating-time-materials.ar.json, quiz q2 options
Problem: P15
Old text: ["تتجاهل الساعات النشطة ظروف الجفاف داخل الغرف", "تتصلب الطلاءات بسرعة أثناء حفظها داخل شاحنات مغلقة", "ينتظر التسليم أيام التصلب حتى بلا عمل يدوي", "يفرض المورّدون رسومًا إضافية عن كل يوم جفاف"]
New text: ["تتجاهل الساعات النشطة ظروف الجفاف داخل الغرف", "تتصلب الطلاءات أسرع أثناء حفظها داخل شاحنات مغلقة", "ينتظر التسليم أيام التصلب حتى بلا عمل يدوي", "يفرض المورّدون رسومًا إضافية عن كل يوم جفاف"]
Why: P15 (quiz rule).

### S143: carp-l4-estimating-time-materials.en.json, quiz q3 options
Problem: P15
Old text: ["Covering extra personal profit above the written quote", "Paying for optional upgraded brass pulls added by request", "Replacing dated supplier board quotes with rough guesses", "Handling hidden site faults like crumbling old plaster"]
New text: ["Covering extra personal profit above the written quote", "Paying for optional upgraded brass pulls added by request", "Replacing dated supplier board quotes with rough guesses", "Handling hidden site faults like crumbling old plaster"]
Why: P15 (quiz rule).

### S144: carp-l4-estimating-time-materials.ar.json, quiz q3 options
Problem: P15
Old text: ["تغطية ربح شخصي إضافي فوق العرض المكتوب", "سداد ترقيات اختيارية لمقابض نحاسية طلبها العميل", "استبدال عروض المورّدين المؤرخة بتقديرات سريعة", "معالجة عيوب مخفية بالموقع مثل تفتت اللياسة"]
New text: ["تغطية ربح شخصي إضافي فوق العرض المكتوب", "سداد ترقيات اختيارية لمقابض نحاسية طلبها العميل", "استبدال عروض المورّدين المؤرخة بتقديرات سريعة", "معالجة عيوب مخفية بالموقع مثل تفتت اللياسة"]
Why: P15 (quiz rule).

### S145: carp-l4-estimating-time-materials.en.json, quiz q4 options
Problem: P15
Old text: ["Included casually inside cabinet installation labour", "Listed clearly as an exclusion for a licensed electrician", "Added silently under hardware consumables for convenience", "Postponed until after wall units are screwed shut"]
New text: ["Included casually inside cabinet installation labour", "Listed clearly as an exclusion for a licensed electrician", "Added silently under hardware consumables for convenience", "Postponed until after the wall units are screwed shut"]
Why: P15 (quiz rule).

### S146: carp-l4-estimating-time-materials.ar.json, quiz q4 options
Problem: P15
Old text: ["إدراجه ضمنيًا داخل أجور تركيب الخزائن العادية", "إدراجه استثناءً واضحًا لفني كهرباء مرخّص", "إضافته بصمت تحت بند المواد المستهلكة الصغيرة", "تأجيله لما بعد تثبيت الخزائن العلوية وإغلاقها"]
New text: ["إدراجه ضمنيًا داخل أجور تركيب الخزائن العادية", "إدراجه استثناءً واضحًا لفني كهرباء مرخّص", "إضافته بصمت تحت بند المواد المستهلكة الصغيرة", "تأجيله لما بعد تثبيت الخزائن العلوية وإغلاقها"]
Why: P15 (quiz rule).

### S147: carp-l4-estimating-time-materials.en.json, quiz q5 options
Problem: P15
Old text: ["Timber and hardware prices and stock availability shift", "Old quotes automatically apply exterior stainless ratings", "Suppliers waive panel-sizing fees only for old receipts", "Dated sheets remove the need for saw-kerf allowances"]
New text: ["Timber and hardware prices and stock availability shift", "Old quotes still reflect current timber prices and stock levels", "Dated quotes automatically include the correct waste allowance", "Written quotes remove the need to recheck sheet availability"]
Why: P15 (quiz rule).

### S148: carp-l4-estimating-time-materials.ar.json, quiz q5 options
Problem: P15
Old text: ["تتغير أسعار الأخشاب والإكسسوارات وتوفرها باستمرار", "تطبّق العروض القديمة مواصفات خارجية تلقائيًا", "يعفي المورّدون من رسوم القص فقط للفواتير القديمة", "تلغي العروض المؤرخة الحاجة لهامش عرض الشفرة"]
New text: ["تتغير أسعار الأخشاب والإكسسوارات وتوفرها باستمرار", "ما زالت العروض القديمة تعكس أسعار الأخشاب والمخزون الحالية", "تتضمن العروض المؤرخة هامش الهدر الصحيح تلقائيًا", "تلغي العروض المكتوبة الحاجة لإعادة التحقق من توفر الألواح"]
Why: P15 (quiz rule).

### S149: carp-l4-historic-furniture-care.en.json, quiz q1 options
Problem: P16
Old text: ["Future restorers can undo hide glue cleanly with warmth", "Hide glue fills deep gaps like a rigid hard plastic block", "Epoxy cracks loose easily across dry winter joints", "Hide glue stays waterproof on rainy patios"]
New text: ["Future restorers can undo hide glue cleanly with warmth", "Hide glue fills deep gaps like a rigid hard plastic filler", "Epoxy cracks loose easily across dry winter joints", "Hide glue stays waterproof on rainy outdoor patios"]
Why: P16 (quiz rule).

### S150: carp-l4-historic-furniture-care.ar.json, quiz q1 options
Problem: P16
Old text: ["يمكن فك غراء العظم مستقبلاً بالحرارة اللطيفة", "يملأ غراء العظم الفراغات الكبيرة كالبلاستيك الصلب", "يتشقق الإيبوكسي سريعًا في وصلات الشتاء الجافة", "يبقى غراء العظم مقاومًا للماء فوق الشرفات الخارجية"]
New text: ["يمكن فك غراء العظم مستقبلاً بالحرارة اللطيفة", "يملأ غراء العظم الفراغات الكبيرة كحشوة بلاستيكية صلبة", "يتشقق الإيبوكسي سريعًا في وصلات الشتاء الجافة", "يبقى غراء العظم مقاومًا للماء في الشرفات الخارجية الممطرة"]
Why: P16 (quiz rule).

### S151: carp-l4-historic-furniture-care.en.json, quiz q2 options
Problem: P16
Old text: ["Fill the pale recess immediately with dark wax putty", "Brush the loose flake away and sand flat", "Save the fragment safely inside a dry clean envelope", "Seal the bare patch with glossy spray coat"]
New text: ["Fill the pale recess immediately with dark wax putty", "Brush the loose flake away and sand the surface flat", "Save the fragment safely inside a dry clean envelope", "Seal the bare patch with a glossy spray coat"]
Why: P16 (quiz rule).

### S152: carp-l4-historic-furniture-care.ar.json, quiz q2 options
Problem: P16
Old text: ["ملء الفراغ الفاتح فورًا بمعجون شمع داكن اللون", "كنس الرقيقة السائبة بعيدًا وصنفرة السطح كله", "حفظ الشظية بأمان داخل مظروف جاف ونظيف", "إغلاق البقعة بطبقة رش بولي يوريثان لامعة سميكة"]
New text: ["ملء الفراغ الفاتح فورًا بمعجون شمع داكن اللون", "كنس الرقيقة السائبة بعيدًا وصنفرة السطح كله", "حفظ الشظية بأمان داخل مظروف جاف ونظيف", "إغلاق البقعة بطبقة رش لامعة"]
Why: P16 (quiz rule).

### S153: carp-l4-historic-furniture-care.en.json, quiz q3 options
Problem: P16
Old text: ["Power sanders soften old hide glue inside leg joints", "Antique veneers are very thin and wear through rapidly", "Power sanders expand dry glue lines across carved legs", "Sanding cools old shellac until it cracks straight down"]
New text: ["Power sanders soften old hide glue inside leg joints", "Antique veneers are very thin and wear through rapidly", "Power sanders expand dry glue lines across carved legs", "Coarse paper burnishes old shellac darker instead of removing it"]
Why: P16 (quiz rule).

### S154: carp-l4-historic-furniture-care.ar.json, quiz q3 options
Problem: P16
Old text: ["تليّن الصنفرة الآلية غراء العظم داخل الأرجل", "القشرة القديمة رقيقة للغاية وتتآكل سريعًا جدًا", "توسّع الصنفرة الآلية خطوط الغراء بالأرجل المنحوتة", "تبرّد الصنفرة الشيلاك القديم حتى يتشقق عموديًا"]
New text: ["تليّن الصنفرة الآلية غراء العظم داخل الأرجل", "القشرة القديمة رقيقة للغاية وتتآكل سريعًا جدًا", "توسّع الصنفرة الآلية خطوط الغراء بالأرجل المنحوتة", "الورق الخشن يلمّع الشيلاك القديم ويغمّقه بدل إزالته"]
Why: P16 (quiz rule).

### S155: carp-l4-historic-furniture-care.en.json, quiz q4 options
Problem: P16
Old text: ["Light household dust resting along flat lower stretchers", "One plain dry wooden knob needing a gentle cloth wipe", "Minor surface scuffs on a recent flat-pack pine shelf", "Fine marquetry inlay or documented historic maker marks"]
New text: ["Light household dust resting along flat lower stretchers", "One plain dry wooden knob needing a gentle cloth wipe", "Minor surface scuffs on a recent flat-pack pine shelf", "Fine marquetry inlay or documented historic maker marks"]
Why: P16 (quiz rule; wrong options remain ordinary non-referral conditions).

### S156: carp-l4-historic-furniture-care.ar.json, quiz q4 options
Problem: P16
Old text: ["غبار منزلي خفيف مستقر فوق العوارض السفلية", "مقبض خشبي عادي يحتاج مسحة بقطعة قماش ناعمة", "خدوش بسيطة فوق رف صنوبر حديث التركيب", "تطعيم دقيق أو أختام صانع تاريخي موثّق"]
New text: ["غبار منزلي خفيف مستقر فوق العوارض السفلية", "مقبض خشبي عادي يحتاج مسحة بقطعة قماش ناعمة", "خدوش بسيطة فوق رف صنوبر حديث التركيب", "تطعيم دقيق أو أختام صانع تاريخي موثّق"]
Why: P16 (quiz rule).

### S157: carp-l4-historic-furniture-care.en.json, quiz q5 options
Problem: P16
Old text: ["Warm soapy water rubbed over raw end grain", "Denatured alcohol matched specifically to shellac film", "Oil-based mineral spirits used for varnish", "Raw linseed oil applied thick over dust"]
New text: ["Warm soapy water rubbed over raw end grain", "Denatured alcohol matched specifically to shellac film", "Oil-based mineral spirits used for varnish", "Raw linseed oil applied thick over dust"]
Why: P16 (quiz rule; wrong options are plausible but wrong finish solvents).

### S158: carp-l4-historic-furniture-care.ar.json, quiz q5 options
Problem: P16
Old text: ["ماء الصنبور الدافئ بالصابون فوق طرف الألياف", "الكحول المعدّل المطابق لطبقة الشيلاك القديمة", "الأرواح المعدنية الزيتية المخصصة للورنيش", "زيت كتان خام سميك فوق تفاصيل النحت المغبرة"]
New text: ["ماء الصنبور الدافئ بالصابون فوق طرف الألياف", "الكحول المعدّل المطابق لطبقة الشيلاك القديمة", "الأرواح المعدنية الزيتية المخصصة للورنيش", "زيت كتان خام سميك فوق تفاصيل النحت المغبرة"]
Why: P16 (quiz rule).

### S159: carp-l4-installation-snagging.en.json, quiz q1 options
Problem: P17
Old text: ["It reveals faint drips, marks, and ripples missed head-on", "It bends concealed steel hinges straight before final test", "It cools freshly applied matte lacquer evenly across seams", "It measures exact moisture levels inside deep oak corners"]
New text: ["It reveals faint drips, marks, and ripples missed head-on", "It shows whether hinge plates sit square under the countertop", "It brightens the finish so touch-up colour matches the room", "It measures room moisture levels around the oak corners"]
Why: P17 (quiz rule).

### S160: carp-l4-installation-snagging.ar.json, quiz q1 options
Problem: P17
Old text: ["تكشف التسييل والعلامات والتموجات غير الظاهرة أمامًا", "تستقيم عبرها المفصلات الفولاذية المخفية قبل الاختبار", "تبرّد اللاكيه المطفي الحديث بالتساوي عبر الفواصل", "تقيس مستوى الرطوبة الدقيق داخل زوايا خشب البلوط"]
New text: ["تكشف التسييل والعلامات والتموجات غير الظاهرة أمامًا", "توضح ما إذا كانت صفائح المفصلات مستقيمة تحت سطح العمل", "تزيد سطوع الطلاء ليطابق لون الترميم الغرفة", "تقيس رطوبة الغرفة حول زوايا خشب البلوط"]
Why: P17 (quiz rule).

### S161: carp-l4-installation-snagging.en.json, quiz q2 options
Problem: P17
Old text: ["Natural colour variation between two adjacent oak planks", "Slightly tighter seasonal clearance on a dry wood door", "Missing wall mounting screws on an overhead kitchen unit", "A faint wipe mark on a stainless steel brushed handle"]
New text: ["Natural colour variation between two adjacent oak planks", "Slightly tighter seasonal clearance on a dry wood door", "Missing wall mounting screws on an overhead kitchen unit", "A faint wipe mark on a stainless steel brushed handle"]
Why: P17 (quiz rule; wrong options are realistic non-critical snags).

### S162: carp-l4-installation-snagging.ar.json, quiz q2 options
Problem: P17
Old text: ["تفاوت لوني طبيعي بين لوحين متجاورين من البلوط", "ضيق خلوص موسمي بسيط في باب خشب جاف", "نقص براغي تثبيت الجدار في خزانة مطبخ علوية", "أثر مسح خفيف فوق مقبض فولاذي مصقول"]
New text: ["تفاوت لوني طبيعي بين لوحين متجاورين من البلوط", "ضيق خلوص موسمي بسيط في باب خشب جاف", "نقص براغي تثبيت الجدار في خزانة مطبخ علوية", "أثر مسح خفيف فوق مقبض فولاذي مصقول"]
Why: P17 (quiz rule).

### S163: carp-l4-installation-snagging.en.json, quiz q3 options
Problem: P17
Old text: ["Dust turns clear oil finish glossy along bottom aprons", "Grit ruins smooth rolling feel and jams tracks early", "Sawdust pushes concealed wall brackets out of square", "Dry wood powder swells solid cabinet fronts in winter"]
New text: ["Sawdust mixes with slide grease and stains the drawer sides", "Grit ruins smooth rolling feel and jams tracks early", "Sawdust pushes concealed wall brackets out of square", "Dry wood powder swells solid cabinet fronts in winter"]
Why: P17 (quiz rule).

### S164: carp-l4-installation-snagging.ar.json, quiz q3 options
Problem: P17
Old text: ["لأن الغبار يحوّل الزيت إلى لمعة زائدة بالعوارض", "لأن الحبيبات تفسد السلاسة وتُتلف السكك مبكرًا", "لأن النشارة تدفع دعامات الجدار خارج التربيع", "لأن المسحوق الجاف يُنفش الواجهات الصلبة شتاءً"]
New text: ["لأن النشارة تختلط بشحم السكك وتلطخ جوانب الدرج", "لأن الحبيبات تفسد السلاسة وتُتلف السكك مبكرًا", "لأن النشارة تدفع دعامات الجدار خارج التربيع", "لأن المسحوق الجاف يُنفش الواجهات الصلبة شتاءً"]
Why: P17 (quiz rule).

### S165: carp-l4-installation-snagging.en.json, quiz q4 options
Problem: P17
Old text: ["Wet mopping keeps joints tight against dry indoor heat", "Scouring pads restore satin sheen across painted trims", "Heavy dishes belong stacked on unsupported middle spans", "Seasonal humidity causes slight natural width movement"]
New text: ["Wet mopping keeps joints tight against dry indoor heat", "Scouring pads restore satin sheen across painted trims", "Heavy dishes belong stacked on unsupported middle spans", "Seasonal humidity causes slight natural width movement"]
Why: P17 (quiz rule; wrong options remain plausible wrong care advice).

### S166: carp-l4-installation-snagging.ar.json, quiz q4 options
Problem: P17
Old text: ["المسح بالماء الغزير يشد الوصلات في الجو الجاف", "الإسفنج الخشن يعيد اللمعة الحريرية للبراويز", "الأطباق الثقيلة تناسب الأرفف الوسطى غير المدعومة", "تغيّر الرطوبة الموسمية يسبب حركة عرضية طفيفة"]
New text: ["المسح بالماء الغزير يشد الوصلات في الجو الجاف", "الإسفنج الخشن يعيد اللمعة الحريرية للبراويز", "الأطباق الثقيلة تناسب الأرفف الوسطى غير المدعومة", "تغيّر الرطوبة الموسمية يسبب حركة عرضية طفيفة"]
Why: P17 (quiz rule).

### S167: carp-l4-installation-snagging.en.json, quiz q5 options
Problem: P17
Old text: ["With exact room, clear issue, photo, and agreed fix date", "Mentioned quickly aloud while packing tools into the van", "Grouped as one vague sentence asking for general touch-ups", "Left unrecorded until the client calls back next season"]
New text: ["With exact room, clear issue, photo, and agreed fix date", "Mentioned quickly aloud while packing tools into the van", "Grouped as one vague sentence asking for general touch-ups", "Left unrecorded until the client calls back next season"]
Why: P17 (quiz rule).

### S168: carp-l4-installation-snagging.ar.json, quiz q5 options
Problem: P17
Old text: ["تحديد الغرفة ووصف العيب وصورة وموعد الإصلاح", "ذكرها شفهيًا بسرعة أثناء تحميل الأدوات بالسيارة", "جمعها في جملة واحدة تطلب لمسات تحسين عامة", "تركها دون تسجيل حتى يتصل العميل الموسم القادم"]
New text: ["تحديد الغرفة ووصف العيب وصورة وموعد الإصلاح", "ذكرها شفهيًا بسرعة أثناء تحميل الأدوات بالسيارة", "جمعها في جملة واحدة تطلب لمسات تحسين عامة", "تركها دون تسجيل حتى يتصل العميل الموسم القادم"]
Why: P17 (quiz rule).

### S169: carp-l4-quoting-client-handover.en.json, quiz q1 options
Problem: P18
Old text: ["Detailed specs prevent costly disputes over quality", "Short titles legally eliminate all consumer warranty rules", "Detailed sheets reduce drying time on clear oil finishes", "Suppliers waive waste allowances for fully named quotes"]
New text: ["Detailed specs prevent costly disputes over quality", "Short titles are enough because material quality is obvious on site", "Detailed sheets let the finisher skip testing on offcuts", "Suppliers include free hardware when every finish is named"]
Why: P18 (quiz rule).

### S170: carp-l4-quoting-client-handover.ar.json, quiz q1 options
Problem: P18
Old text: ["المواصفات الدقيقة تمنع خلافات الجودة والتكلفة", "العناوين القصيرة تلغي جميع أنظمة الضمان القانونية", "الأوراق المفصلة تسرّع جفاف التشطيبات الزيتية", "يعفي المورّدون من الهدر عند كتابة الأسماء الكاملة"]
New text: ["المواصفات الدقيقة تمنع خلافات الجودة والتكلفة", "تكفي العناوين القصيرة لأن جودة المواد واضحة في الموقع", "الأوراق المفصلة تسمح للمشطّب بتخطي الاختبار على الفضلات", "يقدّم المورّدون إكسسوارات مجانية عند تسمية كل التشطيبات"]
Why: P18 (quiz rule).

### S171: carp-l4-quoting-client-handover.en.json, quiz q2 options
Problem: P18
Old text: ["Build them quietly and mention the cost at final handover", "Ignore the request until next year's maintenance visit", "Issue a brief written variation note for confirmation", "Swap cheaper indoor drawer slides to keep prices flat"]
New text: ["Build them quietly and mention the cost at final handover", "Ignore the request until next year's maintenance visit", "Issue a brief written variation note for confirmation", "Swap cheaper indoor drawer slides to keep prices flat"]
Why: P18 (quiz rule; options are realistic, varying-quality responses).

### S172: carp-l4-quoting-client-handover.ar.json, quiz q2 options
Problem: P18
Old text: ["تنفيذهما بهدوء وذكر التكلفة عند التسليم النهائي", "تجاهل الطلب تمامًا حتى زيارة الصيانة القادمة", "إصدار مذكرة تعديل مكتوبة للحصول على تأكيد", "استخدام سكك أرخص للحفاظ على السعر الأصلي ثابتًا"]
New text: ["تنفيذهما بهدوء وذكر التكلفة عند التسليم النهائي", "تجاهل الطلب تمامًا حتى زيارة الصيانة القادمة", "إصدار مذكرة تعديل مكتوبة للحصول على تأكيد", "استخدام سكك أرخص للحفاظ على السعر الأصلي ثابتًا"]
Why: P18 (quiz rule).

### S173: carp-l4-quoting-client-handover.en.json, quiz q3 options
Problem: P18
Old text: ["Unlabelled workshop chemical tins kept under the sink", "Used sanding discs left over from raw cabinet prep", "Superseded old draft drawings marked with old sizes", "Finish product details, warranties, and care notes"]
New text: ["Unlabelled workshop chemical tins kept under the sink", "Used sanding discs left over from raw cabinet prep", "Superseded old draft drawings marked with old sizes", "Finish product details, warranties, and care notes"]
Why: P18 (quiz rule).

### S174: carp-l4-quoting-client-handover.ar.json, quiz q3 options
Problem: P18
Old text: ["عبوات مواد كيميائية غير موسومة أسفل الحوض", "أقراص صنفرة مستعملة متبقية من تجهيز الهيكل", "مسودات مخططات قديمة ملغاة تحمل أبعادًا سابقة", "بيانات التشطيب والضمانات وإرشادات العناية"]
New text: ["عبوات مواد كيميائية غير موسومة أسفل الحوض", "أقراص صنفرة مستعملة متبقية من تجهيز الهيكل", "مسودات مخططات قديمة ملغاة تحمل أبعادًا سابقة", "بيانات التشطيب والضمانات وإرشادات العناية"]
Why: P18 (quiz rule).

### S175: carp-l4-quoting-client-handover.en.json, quiz q4 options
Problem: P18
Old text: ["It forces licensed electricians to discount future work", "It clarifies exact boundaries and prevents assumptions", "It speeds up curing time on painted skirting trims", "It lets carpenters skip checking room wall widths"]
New text: ["It forces licensed electricians to quote discount prices", "It clarifies exact boundaries and prevents assumptions", "It lets the electrician start before permits are issued", "It removes the need to measure existing wall widths"]
Why: P18 (quiz rule).

### S176: carp-l4-quoting-client-handover.ar.json, quiz q4 options
Problem: P18
Old text: ["يجبر الكهربائيين المرخّصين على خفض أسعارهم", "يوضّح الحدود الدقيقة ويمنع الافتراضات الخاطئة", "يسرّع تصلب الدهان فوق النعلات والبراويز", "يسمح بتخطي قياس عروض جدران الغرفة قبل الطلب"]
New text: ["يجبر الكهربائيين المرخّصين على تقديم أسعار مخفضة", "يوضّح الحدود الدقيقة ويمنع الافتراضات الخاطئة", "يسمح للكهربائي بالبدء قبل إصدار التراخيص", "يلغي الحاجة إلى قياس عروض الجدران الحالية"]
Why: P18 (quiz rule).

### S177: carp-l4-quoting-client-handover.en.json, quiz q5 options
Problem: P18
Old text: ["Natural sunlight gradually deepens or mellows wood tone", "Satin clear coats freeze timber colour forever unchanged", "Direct sunlight removes minor seasonal cross-grain drift", "Wet window condensation polishes oak oil evenly"]
New text: ["Natural sunlight gradually deepens or mellows wood tone", "Satin clear coats stop UV light from reaching the timber", "Direct sunlight removes seasonal cross-grain movement", "Window condensation seals oak oil against drying out"]
Why: P18 (quiz rule).

### S178: carp-l4-quoting-client-handover.ar.json, quiz q5 options
Problem: P18
Old text: ["يعمّق ضوء الشمس لون الخشب أو يغيّره تدريجيًا", "تثبّت الطبقات الحريرية لون الخشب للأبد بلا تغير", "تزيل الشمس المباشرة حركة الخشب العرضية الموسمية", "يصقل تكثّف بخار النوافذ زيت البلوط بالتساوي"]
New text: ["يعمّق ضوء الشمس لون الخشب أو يغيّره تدريجيًا", "الطبقات الحريرية تمنع أشعة الشمس فوق البنفسجية عن الخشب", "تزيل الشمس المباشرة حركة الخشب العرضية الموسمية", "يكوّن تكثّف النوافذ طبقة تغلق زيت البلوط عن الجفاف"]
Why: P18 (quiz rule).

### S179: carp-l4-reading-joinery-drawings.en.json, quiz q1 options
Problem: P19
Old text: ["The straight-on front elevation drawing", "The vertical cross-section detail slice", "The horizontal overhead floor plan view", "The written finish and hardware schedule"]
New text: ["The straight-on front elevation drawing", "The vertical cross-section detail slice", "The horizontal overhead floor plan view", "The written finish and hardware schedule"]
Why: P19 (quiz rule; all four are genuine drawing/schedule types).

### S180: carp-l4-reading-joinery-drawings.ar.json, quiz q1 options
Problem: P19
Old text: ["الواجهة الأمامية المباشرة للوحدة", "شريحة المقطع التفصيلي الرأسي", "المسقط الأفقي المرسوم من أعلى", "جدول التشطيبات والإكسسوارات"]
New text: ["الواجهة الأمامية المباشرة للوحدة", "شريحة المقطع التفصيلي الرأسي", "المسقط الأفقي المرسوم من أعلى", "جدول التشطيبات والإكسسوارات"]
Why: P19 (quiz rule).

### S181: carp-l4-reading-joinery-drawings.en.json, quiz q2 options
Problem: P19
Old text: ["The hinge location and opening side per the legend", "A hollow lightweight door panel with glass inserts", "A structural diagonal brace built inside the frame", "A sliding pocket track hidden behind the side wall"]
New text: ["The hinge location and opening side per the legend", "A hollow lightweight door panel with glass inserts", "A structural diagonal brace built inside the frame", "A sliding pocket track hidden behind the side wall"]
Why: P19 (quiz rule; wrong options are plausible misreadings of the symbol).

### S182: carp-l4-reading-joinery-drawings.ar.json, quiz q2 options
Problem: P19
Old text: ["جهة المفصلات والفتح وفق دليل الرموز", "لوح باب خفيف مجوف يحتوي حشوات زجاجية", "دعامة مائلة إنشائية مبنية داخل الإطار", "سكة جرار مخفية خلف الجدار الجانبي"]
New text: ["جهة المفصلات والفتح وفق دليل الرموز", "لوح باب خفيف مجوف يحتوي حشوات زجاجية", "دعامة مائلة إنشائية مبنية داخل الإطار", "سكة جرار مخفية خلف الجدار الجانبي"]
Why: P19 (quiz rule).

### S183: carp-l4-reading-joinery-drawings.en.json, quiz q3 options
Problem: P19
Old text: ["Workshop pencils wear down differently than site markers", "Digital printers shrink elevation widths randomly overnight", "Real masonry walls and corners drift from drawn sizes", "Clients always swap door styles after boards are ordered"]
New text: ["Workshop pencils wear down differently than site markers", "Printed drawings already allow for uneven plaster thickness", "Real masonry walls and corners drift from drawn sizes", "Clients always swap door styles after boards are ordered"]
Why: P19 (quiz rule).

### S184: carp-l4-reading-joinery-drawings.ar.json, quiz q3 options
Problem: P19
Old text: ["تختلف أقلام الورشة عن أقلام القياس الميدانية", "تقلص الطابعات عرض الواجهات تلقائيًا", "تميل الجدران الحقيقية عن الأبعاد المرسومة", "يغيّر العملاء الأبواب بعد الطلب"]
New text: ["تختلف أقلام الورشة عن أقلام القياس الميدانية", "المخططات المطبوعة تراعي أصلًا تفاوت سماكة اللياسة", "تميل الجدران الحقيقية عن الأبعاد المرسومة", "يغيّر العملاء أنماط الأبواب بعد طلب الألواح"]
Why: P19 (quiz rule).

### S185: carp-l4-reading-joinery-drawings.en.json, quiz q4 options
Problem: P19
Old text: ["Whether stain colour matches adjacent wooden skirting", "Whether recessed shelves carry heavy ceramic dishes", "Whether hidden screws match stainless exterior grades", "Whether open doors or handles hit walls and islands"]
New text: ["Whether stain colour matches adjacent wooden skirting", "Whether recessed shelves carry heavy ceramic dishes", "Whether hidden screws match stainless exterior grades", "Whether open doors or handles hit walls and islands"]
Why: P19 (quiz rule).

### S186: carp-l4-reading-joinery-drawings.ar.json, quiz q4 options
Problem: P19
Old text: ["مدى تطابق لون الصبغة مع نعلات الخشب المجاورة", "مدى قدرة الأرفف الغائرة على حمل أطباق ثقيلة", "مدى ملاءمة البراغي المخفية للأجواء الخارجية", "احتمال اصطدام الأبواب والمقابض بالجدران المجاورة"]
New text: ["مدى تطابق لون الصبغة مع نعلات الخشب المجاورة", "مدى قدرة الأرفف الغائرة على حمل أطباق ثقيلة", "مدى ملاءمة البراغي المخفية للأجواء الخارجية", "احتمال اصطدام الأبواب والمقابض بالجدران المجاورة"]
Why: P19 (quiz rule).

### S187: carp-l4-reading-joinery-drawings.en.json, quiz q5 options
Problem: P19
Old text: ["Keep both versions pinned up to compare panel heights later", "Remove superseded sheets right away and keep only the latest", "Wait until final handover snagging before opening new sheets", "Apply changes only to doors while leaving carcass widths old"]
New text: ["Keep both versions pinned up to compare panel heights later", "Remove superseded sheets right away and keep only the latest", "Wait until final handover snagging before opening new sheets", "Apply changes only to doors while leaving carcass widths old"]
Why: P19 (quiz rule).

### S188: carp-l4-reading-joinery-drawings.ar.json, quiz q5 options
Problem: P19
Old text: ["تعليق النسختين لمقارنة ارتفاع الألواح لاحقًا", "إزالة النسخ القديمة فورًا وإبقاء الأحدث فقط", "الانتظار حتى التسليم قبل فتح اللوحات", "تعديل الأبواب وترك الصناديق قديمة"]
New text: ["تعليق النسختين لمقارنة ارتفاع الألواح لاحقًا", "إزالة النسخ القديمة فورًا وإبقاء الأحدث فقط", "الانتظار حتى التسليم قبل فتح اللوحات", "تعديل الأبواب وترك الصناديق قديمة"]
Why: P19 (quiz rule).

### S189: carp-l4-rot-pest-structural-triage.en.json, quiz q1 options
Problem: P20
Old text: ["Fresh pale powdery frass dust beneath crisp holes", "Dark painted edges sealed smoothly decades earlier", "Dry silver-grey weathering along sunny board tops", "Shallow hairline checking near exposed end grain"]
New text: ["Fresh pale powdery frass dust beneath crisp holes", "Dark painted edges sealed smoothly decades earlier", "Old empty holes with cobwebs and no fresh powder", "Grey weathering dust collected on the sunny top edge"]
Why: P20 (quiz rule).

### S190: carp-l4-rot-pest-structural-triage.ar.json, quiz q1 options
Problem: P20
Old text: ["مسحوق نشارة فاتح وطازج أسفل ثقوب نظيفة", "حواف داكنة مدهونة ومغلقة بإحكام منذ عقود", "لون رمادي جاف فوق أسطح الألواح المشمسة", "تشققات شعرية ضحلة قرب طرف الألياف المكشوف"]
New text: ["مسحوق نشارة فاتح وطازج أسفل ثقوب نظيفة", "حواف داكنة مدهونة ومغلقة بإحكام منذ عقود", "ثقوب قديمة فارغة بخيوط عنكبوت دون غبار جديد", "غبار رمادي من الطقس متجمع على الحافة المشمسة"]
Why: P20 (quiz rule).

### S191: carp-l4-rot-pest-structural-triage.en.json, quiz q2 options
Problem: P20
Old text: ["Filler stops dry indoor sun from whitening painted wood", "It traps moisture and leaves decayed structure weak", "Filler turns copper-treated timber grey within days", "Topcoats peel off bright white filler before drying"]
New text: ["Filler hardens soft fibres so the wood regains full strength", "It traps moisture and leaves decayed structure weak", "Filler seals the surface so moisture can dry out naturally", "Topcoats bond to filler better than to damp timber"]
Why: P20 (quiz rule).

### S192: carp-l4-rot-pest-structural-triage.ar.json, quiz q2 options
Problem: P20
Old text: ["يمنع المعجون شمس الصيف من تفتيح الدهان", "يحبس الرطوبة ويبقي الهيكل المتعفن ضعيفًا", "يحوّل الخشب المعالج بالنحاس إلى رمادي سريعًا", "تتقشر الطبقات الشفافة عن المعجون قبل جفافه"]
New text: ["المعجون يصلّب الألياف الطرية فيستعيد الخشب كامل قوته", "يحبس الرطوبة ويبقي الهيكل المتعفن ضعيفًا", "المعجون يغلق السطح لتجف الرطوبة طبيعيًا", "الطبقات العلوية تلتصق بالمعجون أفضل من الخشب الرطب"]
Why: P20 (quiz rule).

### S193: carp-l4-rot-pest-structural-triage.en.json, quiz q3 options
Problem: P20
Old text: ["It appears only as harmless grey tinting on outdoor slats", "It clears away completely with one dry indoor brush pass", "It spreads across damp masonry into nearby dry wood", "It stays confined strictly to loose painted drawer pulls"]
New text: ["It appears only on sunlit outdoor boards as harmless grey weathering", "It disappears once the surface is wiped with a dry cloth", "It spreads across damp masonry into nearby dry wood", "It remains confined to painted drawer handles and veneer"]
Why: P20 (quiz rule).

### S194: carp-l4-rot-pest-structural-triage.ar.json, quiz q3 options
Problem: P20
Old text: ["يظهر فقط كلون رمادي غير ضار على الشرائح الخارجية", "يزول تمامًا بتمريرة تنظيف واحدة بفرشاة جافة", "يمتد عبر البناء الرطب نحو أخشاب جافة مجاورة", "يقتصر ظهوره على مقابض الأدراج المدهونة فقط"]
New text: ["يظهر فقط على الألواح الخارجية المشمسة كتغيّر رمادي غير ضار", "يزول بمجرد مسح السطح بقطعة قماش جافة", "يمتد عبر البناء الرطب نحو أخشاب جافة مجاورة", "يبقى محصورًا في مقابض الأدراج المدهونة والقشرة"]
Why: P20 (quiz rule).

### S195: carp-l4-rot-pest-structural-triage.en.json, quiz q4 options
Problem: P20
Old text: ["A decorative wood finisher matching clear satin sheen", "A cabinet supplier preparing rough sheet nesting maps", "A store clerk supplying indoor acrylic wood putty", "A qualified structural engineer inspecting the member"]
New text: ["A licensed pest controller checking for active exit holes", "A moisture investigator tracing the hidden leak path", "A furniture conservator consolidating surface veneer", "A qualified structural engineer inspecting the member"]
Why: P20 (quiz rule; replaces unrelated store/supplier roles with plausible specialists).

### S196: carp-l4-rot-pest-structural-triage.ar.json, quiz q4 options
Problem: P20
Old text: ["مختص تشطيبات يطابق لمعة الورنيش الحريري", "مورّد خزائن يعدّ خرائط توزيع الألواح الخام", "بائع متجر يوفر معجون أكريليك داخلي للأثاث", "مهندس إنشائي مؤهل يفحص سلامة العنصر الحامل"]
New text: ["مختص مكافحة آفات مرخّص يفحص ثقوب الخروج النشطة", "فاحص رطوبة يتتبّع مسار التسرب المخفي", "مرمّم أثاث يثبّت القشرة السطحية", "مهندس إنشائي مؤهل يفحص سلامة العنصر الحامل"]
Why: P20 (quiz rule).

### S197: carp-l4-rot-pest-structural-triage.en.json, quiz q5 options
Problem: P20
Old text: ["Apply unlabelled outdoor chemical mixtures indoors fast", "Call a licensed pest specialist for identification", "Cover every tiny exit hole tightly with indoor tape", "Wash the affected beam repeatedly with warm soapy water"]
New text: ["Apply unlabelled outdoor chemical mixtures indoors fast", "Call a licensed pest specialist for identification", "Cover every tiny exit hole tightly with indoor tape", "Wash the affected beam repeatedly with warm soapy water"]
Why: P20 (quiz rule; wrong options are realistic unsafe or useless actions).

### S198: carp-l4-rot-pest-structural-triage.ar.json, quiz q5 options
Problem: P20
Old text: ["تطبيق خلائط كيميائية خارجية غير موسومة بالداخل", "استدعاء مختص مكافحة آفات مرخّص للتشخيص", "تغطية جميع الثقوب الصغيرة بشريط لاصق داخلي", "غسل العارضة المتضررة مرارًا بالماء الدافئ والصابون"]
New text: ["تطبيق خلائط كيميائية خارجية غير موسومة بالداخل", "استدعاء مختص مكافحة آفات مرخّص للتشخيص", "تغطية جميع الثقوب الصغيرة بشريط لاصق داخلي", "غسل العارضة المتضررة مرارًا بالماء الدافئ والصابون"]
Why: P20 (quiz rule).

### S199: carp-l3-stain-matching-topcoats.en.json, image "Light inter-coat de-nibbing along the grain with nitrile gloves" picture brief
Problem: P21
Old text: "Close daylight side view of an adult wearing thin blue nitrile gloves and a dust respirator lightly wiping a fine sanding pad straight along the grain of a satin-coated wood panel on a clean bench, removing tiny specks without pressure, face out of frame."
New text: "Close daylight side view of an adult wearing thin blue nitrile gloves, sealed safety glasses, and a dust respirator lightly wiping a fine sanding pad straight along the grain of a satin-coated wood panel on a clean bench, removing tiny specks without pressure, face out of frame."
Why: P21 (picture rule: the lesson requires eye protection as well as gloves and respirator during finishing/de-nibbing; the picture brief omitted safety glasses).

### S200: carp-l3-stain-matching-topcoats.ar.json, image "التنعيم الخفيف بين الطبقات باتجاه الألياف مع قفازات نيتريل" picture brief
Problem: P21
Old text: "لقطة جانبية قريبة في ضوء النهار لشخص بالغ يرتدي قفازات نيتريل زرقاء رفيعة وكمامة غبار يمسح برفق بإسفنجة صنفرة ناعمة باتجاه ألياف لوح خشبي مطلي نصف لامع لإزالة الحبيبات الدقيقة دون ضغط، والوجه خارج الإطار."
New text: "لقطة جانبية قريبة في ضوء النهار لشخص بالغ يرتدي قفازات نيتريل زرقاء رفيعة ونظارات سلامة محكمة وكمامة غبار يمسح برفق بإسفنجة صنفرة ناعمة باتجاه ألياف لوح خشبي مطلي نصف لامع لإزالة الحبيبات الدقيقة دون ضغط، والوجه خارج الإطار."
Why: P21 (picture rule).

### S201: carp-l3-saw-blade-geometry.en.json, text block 1 last paragraph
Problem: P22
Old text: "Always match blade diameter, arbor bore, rated speed, and material type to the saw manual and stamped marking."
New text: "Always match blade diameter, arbor bore, rated speed, and material type to the saw manual and stamped marking, without guessing or fitting a blade larger than the guard allows."
Why: P22 (low; the Arabic already includes this guard-size warning, so add it to the English to restore parity; it is a useful safety point).

### S202: carp-l3-pergola-shade-planning.ar.json, text block 1 first paragraph
Problem: P22
Old text: "تمتد العوارض الرئيسية عادةً باتجاه الإطلالة أو عموديًا على جدار المنزل، بينما تتقاطع فوقها الشرائح الأرفع المسماة شرائح الظل."
New text: "تمتد العوارض الرئيسية عادةً باتجاه الإطلالة أو عموديًا على جدار المنزل، بينما تتقاطع فوقها شرائح الظل الأرفع المسماة عوارض ثانوية أو شرائح."
Why: P22 (low; Arabic omitted the English terms "purlins or battens").

### S203: carp-l4-installation-snagging.ar.json, text block 1 first paragraph
Problem: P22
Old text: "ثم اقترب وافتح كل باب ودرج ومفصلة وقفل بكامل مساره، ملاحظًا أي احتكاك أو ارتداد بممتص الإغلاق أو تيبس أو دبابيس أرفف ناقصة."
New text: "ثم اقترب وافتح كل باب ودرج ورف دوّار وقفل بكامل مساره، ملاحظًا أي احتكاك أو ارتداد بممتص الإغلاق أو تيبس أو دبابيس أرفف ناقصة."
Why: P22 (low; English says "lazy Susan" and "latch"; Arabic now matches).

### S204: carp-l4-installation-snagging.ar.json, text block 1 second paragraph
Problem: P22
Old text: "أكد التثبيت الآمن بهدوء: تحقق من اكتمال البراغي في دعامات الجدار، واستواء الأغطية، وميلان العتبات الخارجية للخارج، وسلامة خطوط السيليكون دون فراغات."
New text: "أكد التثبيت الآمن بهدوء: تحقق من اكتمال البراغي في دعامات الجدار، واستواء الأغطية، وميلان العتبات الخارجية للخارج، وسلامة خطوط السيليكون خلف الحوض دون فراغات."
Why: P22 (low; restores the English "along splashbacks").

### S205: carp-l4-codes-permits-boundaries.en.json, quiz q1 options
Problem: P13
Old text: ["Building a freestanding pine bookshelf in a dry bedroom", "Cutting a roof truss chord to fit a narrow attic hatch", "Replacing a corroded balcony ledger beam above a garden", "Notching a stair stringer to tuck away a laundry pipe"]
New text: ["Building a freestanding pine bookshelf in a dry bedroom", "Scribing a deep groove across an existing floor joist for heating pipes", "Cutting a wide service opening through a masonry party wall", "Trimming the bottoms of roof rafters to fit a soffit vent"]
Why: P13 (quiz rule; makes all choices look like interior carpentry at first glance).

### S206: carp-l4-codes-permits-boundaries.ar.json, quiz q1 options
Problem: P13
Old text: ["بناء خزانة كتب صنوبر مستقلة بغرفة نوم جافة", "قطع وتر جملون سقف لتوسيع فتحة علية ضيقة", "استبدال عارضة شرفة متآكلة فوق حديقة خارجية", "حزّ جسر درج حامل لإخفاء أنبوب ماء غسيل"]
New text: ["بناء خزانة كتب صنوبر مستقلة بغرفة نوم جافة", "حفر مجرى عميق عبر عارضة أرضية قائمة لتمديد أنابيب تدفئة", "فتح ممر خدمات واسع في جدار فاصل من الطوب بين شقتين", "قص أطراف عوارض السقف لتركيب فتحة تهوية جديدة"]
Why: P13 (quiz rule).


