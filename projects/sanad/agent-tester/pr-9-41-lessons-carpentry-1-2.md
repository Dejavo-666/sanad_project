# Lesson tester findings, 41-lessons-carpentry-1-2, agent pull request #9

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=9 task=41-lessons-carpentry-1-2 head=ca6666238182c41aa8baf0589d95193071149436 model=deepseek/deepseek-flash started=2026-12-21T23:39Z finished=2026-12-21T23:47Z queued=2026-12-21T23:39:12Z job_started=2026-12-21T23:39:18Z job_finished=2026-12-21T23:48:02Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=45 input=384778 output=31295 reasoning=105971 cache_read=9650812 cache_write=0 total=10172856 cost_usd=0.1690

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-21-41-lessons-carpentry-1-2-1.md (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-applying-finishes-evenly.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-applying-finishes-evenly.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-baseboards-casing-repair.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-baseboards-casing-repair.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-basic-wood-joints.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-basic-wood-joints.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-cabinet-boxes-sag-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-cabinet-boxes-sag-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-chair-table-wobble-repair.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-chair-table-wobble-repair.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-concealed-hinge-adjustment.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-concealed-hinge-adjustment.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-deck-pergola-visual-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-deck-pergola-visual-care.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-doors-frames-trim-anatomy.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-doors-frames-trim-anatomy.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-drawer-slides-hardware-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-drawer-slides-hardware-care.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-flat-square-straight-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-flat-square-straight-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-furniture-anatomy-checks.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-furniture-anatomy-checks.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-hand-saws-chisels-planes.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-hand-saws-chisels-planes.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-hinges-latches-strike-plates.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-hinges-latches-strike-plates.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-holding-clamping-work.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-holding-clamping-work.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-measuring-marking-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-measuring-marking-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-outdoor-wood-planters-intro.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-outdoor-wood-planters-intro.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-power-saw-awareness.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-power-saw-awareness.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-safe-shelf-mounting-planning.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-safe-shelf-mounting-planning.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-sanding-prep-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-sanding-prep-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-screws-nails-anchors-glue.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-screws-nails-anchors-glue.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-sticking-rubbing-door-triage.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-sticking-rubbing-door-triage.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wall-types-shelving-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wall-types-shelving-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wood-filling-veneer-repair.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wood-filling-veneer-repair.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wood-finishes-overview.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wood-finishes-overview.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wood-types-and-grain.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-wood-types-and-grain.en.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-workshop-safety-ppe.ar.json (added)
- projects/sanad/product/content/academy/lessons/carpentry/carp-workshop-safety-ppe.en.json (added)
- projects/sanad/product/content/academy/practicals.json (changed)
- projects/sanad/product/content/academy/syllabus/carpentry.json (added)

## Findings

# Lesson tester findings, sanad/41-lessons-carpentry-1-2, round 1

## Summary
The teaching text, safety warnings, syllabus, bilingual structure, picture-slot layout, and practice tasks are generally solid and factually careful; I found no high-severity wrong or unsafe advice and no wrong quiz key. The serious weakness is the quiz rule: across almost all lessons, many wrong options are impossible effects, jokes, or unrelated parts rather than plausible beginner mistakes, and several questions can be answered from the options alone. There are also a few medium/low Arabic parity, picture-brief, and wording/fact issues.

All lesson paths in the problems table are relative to `projects/sanad/product/content/academy/lessons/carpentry/`.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | carp-workshop-safety-ppe.en.json / .ar.json | quiz q1–q5 | q1 "They darken slightly when covered with fine wood dust"; q2 "Waving a scrap board over the surface to clear the pile" and "Wiping with a dry hand towel straight toward the trash bin"; q3 "Whenever you wipe thin dust off a freshly sanded cabinet face"; q4 "Loose masks absorb moisture from the room too quickly" and "Tight straps keep coarse wood shavings out of your shirt collar" are absurd/unrelated. Every question has one obviously safety-sensible option, so q1–q5 are largely guessable from the options alone. | Replace absurd distractors with serious, same-task beginner misconceptions and keep options similar in detail; drafts for q2 and q4 in S1–S2, and apply the same rule to the rest. |
| 2 | medium | carp-wood-types-and-grain.en.json / .ar.json | quiz q1–q5 | q1 "completely waterproof outdoors with zero paint", "keeps the core softer so ordinary nails sink in effortlessly", "eliminates fine wood dust when sanded"; q2 "lacquer hides large knots", "cabinet makers always paint solid pine edges white", "grain fades faster on front"; q3 "dries out faster and shrinks tightly around metal screw shafts", "open end pores fill slowly with rust", "end grain is made from softer outer bark"; q5 sap moving in shelves / knots as vents. Options are impossible effects; q1, q3 and q4 are answerable from wording alone. | Rewrite wrong options as beliefs a beginner could hold about the same wood part (e.g. that smoother faces give better glue grip or that end grain is too hard to absorb glue); draft for q1 in S3–S4. |
| 3 | medium | carp-measuring-marking-basics.en.json / .ar.json | quiz q1–q5 | q1 hook "springs backward when dropped onto concrete", "bend the blade smoothly around curved furniture", "factory rivets loosen quickly"; q2 window reflection gaps, chalk string, bent tape edge; q3 tape hook centres waste, pencil line widens tolerances; q4 warped cup, loose drawer runner, rivets slipped inside corner; q5 faces downward, primer, datum edge. Nearly all wrong options are unrelated or impossible and the answer is easily guessed from the option wording. | Replace with plausible measuring mistakes about the same tool/job; draft for q1 in S5–S6. |
| 4 | medium | carp-power-saw-awareness.en.json / .ar.json | quiz q1, q3, q5 | q1 wrong options are dust bag / support panels / fence alignment; q3 "damp blade slips… leaving shallow marks", "excess sawdust gently slows the motor until the breaker trips", "sharp fresh teeth drag the workpiece sideways"; q5 options 1–3 are all safe observations ("clean yellow push stick", "dry vacuum hose", "sharp matched blade inside lowered hood"), so q5 is answerable by odd-one-out without the lesson. | Make q3 wrong options credible kickback-related mistakes and q5 options credible workshop findings; drafts in S7–S10. |
| 5 | medium | carp-hand-saws-chisels-planes.en.json / .ar.json | quiz q1–q5 | q1 hammering weight, balance during rough rip cuts, depth stop; q2 wrench side face, steel hammer on collar; q3 "dull steel heats up instantly and scorches resin", "dull edges rattle louder and weaken glued handle", "dull bevels rust faster"; q4 balanced upright on adjuster knob, open toolbox on saw teeth; q5 tap edge on nail, run edge backward on wet stone. Wrong options are absurd or unrelated; the key is often the only sensible option. | Rewrite with plausible confusions about tooth/spine shape, mallet choice, dull-edge danger, plane storage, and visual inspection; draft q3 in S11–S12. |
| 6 | medium | carp-holding-clamping-work.en.json / .ar.json | quiz q1–q5 | q1 pads "draw excess dampness out of wet glue", "help steel threads grip without slipping on plastic", "allow bar clamps to stretch across wider cabinets"; q2 fibres fuse without adhesive, drying time drops rapidly, joint swells sideways; q3 polish dust with friction, soften fibres so glue drinks deeper, seal end grain against heat loss; q4 edges match colour of clamp steel, gravity pulls glue onto mat, clamp as handle; q5 floor wedge and pipe clamp absurd. All questions are easily guessed from options. | Use plausible clamping misconceptions (glue starvation, pad placement, dry-fit reasons, alternating clamps, tool choice); draft q1 in S13–S14. |
| 7 | medium | carp-screws-nails-anchors-glue.en.json / .ar.json | quiz q1, q2, q5 | q1 "coarse threads swell whenever white glue contacts steel", fibres split and push against head; q2 "let extra decorative wood glue drain beneath rail", "reduce driver battery drain in cold air", "widen outer recess so painted head sinks deeper"; q5 "star-shaped heads expand in sunlight", "threads grip soft cedar poorly", "smooth necks absorb water and crack paint". Impossible/unrelated effects; q1/q2/q5 answerable by elimination. | Replace with plausible fastener misconceptions about the same screw/anchor/coating; draft q2 in S15–S16. |
| 8 | medium | carp-furniture-anatomy-checks.en.json / .ar.json | quiz q1, q2, q4, q5 | q1 drawer runner/floor shoe/dowel wedge through tabletop; q2 polished top ring marks from coasters and wobble cured by rug are unrelated clues; q4 drawer runners/hide floor tiles/decorative shelf for cushions; q5 gravity pulls glue back, softens bolts, levels legs. Absurd or unrelated options make answers obvious. | Use plausible alternative furniture faults and observations (e.g. loose corner bolt versus glue failure, floor versus frame); draft q4 in S17–S18. |
| 9 | medium | carp-wall-types-shelving-basics.en.json / .ar.json | quiz q1–q5 | q1 decorative cap on mounting slot; q2 metal studs mute tones, dust blocks batteries, hollow blocks cause false alarms near trim; q3 brass screw expands behind paper, hidden stud absorbs bending, plaster dust hardens like mortar; q4 cleat hides electrical cables, removes need to check wall/anchors, keeps dampness away; q5 only eye-level/outer-corner/ceiling spots. Joke/impossible effects; all answerable from options alone. | Rewrite wrong options as plausible wall-fixing beliefs of the same type; draft q2 in S19–S20. |
| 10 | medium | carp-doors-frames-trim-anatomy.en.json / .ar.json | quiz q2, q3, q5 | q2 oak panels shrink against hook, wires behind door handles, hinges snap open when coats hang; q3 plaster hides damp concrete rot, latch spring needs graphite, casing glued rather than pinned; q5 changing edge exposes honeycomb, bare edges swell in dry heat, planing cancels decorative sheen. Absurd/unrelated effects; answers guessable from wording. | Replace with plausible door-part/core/fire-door misconceptions; drafts q2/q5 not repeated here but apply same fix. |
| 11 | medium | carp-sanding-prep-basics.en.json / .ar.json | quiz q1–q5 | q1 fine sheets soften damp glue, coarse grit bonds to oil, fine paper tears; q2 block "cuts old lead paint faster", removes deep moisture stains, heats resin to seal pores; q3 stain darkens hinge pins, plywood layers unwind, resin clogs frame until latch jams; q4 circular marks dry slower under glue, across-grain bends boards into cups, sideways passes strip hardness; q5 brush varnish to test sheen, water soak overnight, dim overhead shadows. Almost every wrong option is an impossible effect or unrelated; answers are obvious. | Replace with realistic sanding/finishing misconceptions (skip grit, burn-through, grain direction, scratch inspection); draft q1 in S21–S22. |
| 12 | medium | carp-wood-finishes-overview.en.json / .ar.json | quiz q1–q5 | q1 sandpaper edges/sealing in dark bag/soaking timber in tap water; q2 rags jam trash lids, fumes bleach floors, brushes dissolve; q3 the three wrong options are clearly clear/translucent finishes ("clear tung oil", "transparent amber shellac", "natural paste wax"), answerable from the word "opaque" alone; q4 rainwater bypasses surface, wind pushes dust through grain, insects digest cured acrylic; q5 oils prevent every knife dent, need heat stripping before patch, build glass-like sheet. Absurd distractors and q3 guessable. | Replace with plausible finish-family misconceptions; draft q3 in S23–S24 and apply same fix to others. |
| 13 | medium | carp-outdoor-wood-planters-intro.en.json / .ar.json | quiz q1–q5 | q1 feet stop sunlight bleaching rim, block nutrient leaching, hold damp concrete dust; q2 "extra thick PVA glue", "interior paste wax", "bright zinc indoor staples"; q3 hardwood absorbs soil softly, sleepers split into bows indoors, weight blocks airflow beneath drains; q4 three wrong options are plainly dry/clean conditions, so answer is obvious without lesson; q5 sunlight shrinks steel threads, coarse metal heats and scorches resin, damp soil softens screw shanks. Mostly impossible effects. | Rewrite with plausible planter moisture/fastener misconceptions; draft q1 in S25–S26. |
| 14 | medium | carp-flat-square-straight-checks.en.json / .ar.json | quiz q1–q5 | q1 wrong options use wrong descriptions of real warp types (plausible confusion, acceptable); q2 screws discolouring pale wood, hiding saw scratches under apron, softening knots before sanding; q3 tapping centre for hollow echo, weighing ends in palms, running fingertips along rough pores; q4 plausible bad storage practices (acceptable); q5 paste wax on shelf front, loose lower shelf pins, brighter paint makes reveal look wider. q2, q3 and q5 are absurd/unrelated and guessable. | Replace with plausible flatness/squareness mistakes; draft q2 in S27–S28. |
| 15 | medium | carp-basic-wood-joints.en.json / .ar.json | quiz q1–q5 | q1 hard metal screws expand in humidity, flat faces repel PVA, sawdust swells edge; q2 brass hinge pins in glued corner, chipboard screw slot, half-lap rail notched across apron; q3 metal plates inside pockets, cam locks twist down as air dries, bevels stop water reaching topcoat; q4 thread snaps silently in pine, pocket widens until decorative caps fall off, dowel shrinks away; q5 brass counterweight, decorative plug hiding deep dowel, moisture vent cover. Wrong options are jokes/impossible effects. | Rewrite with plausible joint misconceptions (glue starved, joint misidentified, pocket-screw shift, cam-lock purpose); draft q1 in S29–S30. |
| 16 | medium | carp-chair-table-wobble-repair.en.json / .ar.json | quiz q1, q2, q3, q5 | q1 dowel dried shorter, corner block rusted, humidity softened glue; q2 wet glue turns white on brass, old glue moisture barrier, gaps draw glue to cushion; q3 gravity drags glue down socket, clamps bend rungs, flatten felt glides; q5 washer stops humidity entering dowel, pushes old glue flakes out, stops bolt head shaking during sweeping. Absurd effects; q1–q3/q5 answerable by elimination. | Use plausible chair-repair misconceptions; draft q2 in S31–S32. |
| 17 | medium | carp-drawer-slides-hardware-care.en.json / .ar.json | quiz q1–q5 | q1 liquid oil hardens into brittle flakes, dry wax swells sides, liquid oil rusts wooden runners; q2 dowel wedges under bottom, brass framing screws through rear lip, dried white glue holding nylon rollers; q3 wet toilet tissue, drive screw sideways into new grain, chalk putty; q5 paint layer pulled off oak aprons, ball bearings fused by grease, tabletop lifted off corner blocks. Absurd/impossible options. | Rewrite with plausible drawer-slide maintenance mistakes; draft q1 in S33–S34. |
| 18 | medium | carp-cabinet-boxes-sag-checks.en.json / .ar.json | quiz q1–q5 | q1 airflow expands hinges, clothes push shelf pins down, dust moisture warps door trim; q2 random screws through rear cardboard, swap back nails for knobs, sand door corner; q3 adhesive tape replacing rear screws, varnish underside, shift books outward; q4 normal dry shrinkage, sun fading through upper vents, over-tightened anti-tip brackets; q5 stop door rattle, hold shelves flat, block wall dampness. All clearly absurd; correct option obvious each time. | Replace with plausible cabinet diagnostics (racking/back panel, level/plumb, shelf stiffness, water damage, anti-tip); draft q1 in S35–S36. |
| 19 | medium | carp-concealed-hinge-adjustment.en.json / .ar.json | quiz q4, q5 | q4 wet tissue paper around screw, clear furniture wax in cavity, tighten side adjuster to pull gap shut; q5 wrong tips pull overhead doors off clips, loose tips push bumpers out, exact tips allow no support weight. Absurd options; both questions guessable from wording. | Rewrite with plausible hinge-repair and driver-fit misconceptions; draft q4 in S37–S38. |
| 20 | medium | carp-safe-shelf-mounting-planning.en.json / .ar.json | quiz q1–q5 | q1 pencil dust adheres near waist, tape stretches vertically, brackets must slope away from windows; q2 match ceiling light trim width, wide overhangs flex tips, brackets beside light switch; q3 screws share weight with ceiling joists, middle fibres compress to prevent sag, veneer separates from paint; q4 three wrong answers are obviously harmless tasks ("small empty wooden picture ledges", "tighten shelf pin", "tape paper mock-up") so answer is obvious; q5 thick oak holds double rating, painting brackets adds shear capacity, shorter screws hold more in hollow brick. Absurd options throughout. | Rewrite with plausible shelf-loading/fixing misconceptions; draft q4 in S39–S40. |
| 21 | medium | carp-sticking-rubbing-door-triage.en.json / .ar.json | quiz q1, q3, q4, q5 | q1 rainwater through ceiling joists, uniform dry shrinkage, gloss drips only at threshold; q3 bare unpainted doors never absorb humidity, old enamel stops frame screws turning, sanding thick paint raises a hinge; q4 three wrong options are plainly mild/normal ("faint dusty squeak", "thin scuff line", "slight seasonal tightness") vs urgent cracks; q5 veneer patterns show hallway lights, interior paint won't adhere, hollow honeycomb splinters under every plane stroke. Absurd effects; q4 easy by odd-one-out. | Rewrite with plausible door-triage causes/symptoms; draft q4 in S41–S42. |
| 22 | medium | carp-hinges-latches-strike-plates.en.json / .ar.json | quiz q1–q5 | q1 lowest hinge / middle hinge / hidden door stop rail; q2 chalk lubricates lock springs, filing weakens hollow-wall anchors, loose hinges realign from chalk; q3 floor varnish softens behind plaster, sawdust catches fire from a slow hand screwdriver, wooden dowels slip out of hollow-core hinges; q4 brass stays shiny, paint adheres to chipped plaster, frames expand in storms; q5 dry oil turns pins to glue, wet pins swell and bend screw holes, fresh oil dissolves steel latches. Absurd effects; questions guessable by elimination. | Rewrite with plausible hinge/latch diagnostics and lubrication mistakes; draft q2 in S43–S44. |
| 23 | medium | carp-baseboards-casing-repair.en.json / .ar.json | quiz q1, q2, q4, q5 | q1 filler absorbs floor wax, caulk replaces steel nails, rigid filler won't dry near cool brick; q2 thick plaster mortar under paint, clear decking oil in nail hole, bath silicone; q4 white glue dripping under floor tiles, hollow corner blocks under wardrobes, dust traps blocking window airflow; q5 gloss varnish scratches cork blocks, casing timber expands with sanding heat, sanding melts brass hinge screws. Absurd effects; answers obvious from wording. | Replace with plausible trim-repair misconceptions; draft q1 in S45–S46. |
| 24 | medium | carp-wood-filling-veneer-repair.en.json / .ar.json | quiz q1–q5 | q1 waxed paper draws moisture sideways / dries wood three times faster, softens antique veneer in winter clamps, tints raw wood; q2 wax stick used on rotten sill / chipped hinge pocket / structural leg split; q3 stain dries before filler cures, filler swells with oil, clear stain melts filler; q4 iron steam levels contact glue, cold soleplate seals MDF, steam washes wax into oak; q5 filler stains varnish yellow, dissolves brass bolts, prevents humidity entering cushions. Absurd effects. | Rewrite with plausible filler/veneer misconceptions; draft q4 in S47–S48. |
| 25 | medium | carp-applying-finishes-evenly.en.json / .ar.json | quiz q1–q5 | q1 shaking seals lids and bends rims, stirring sticks absorb dampness from resin, shaking thickens finish until brushes turn brittle; q2 oil sinks to triple hardness, dries faster into mirror sheet, prevents dust landing; q3 the three wrong options are correct application practices, making the bad step an obvious odd-one-out; q4 touch-dry allows heavy ceramics overnight, full cure only for outdoor fences, touch-dry marks when thinners turn flammable; q5 warm sunlight thickens acrylic, cool shadows keep rags from heating, bright bulbs stop humidity haze. Absurd effects; q1/q2/q4/q5 guessable. | Replace with plausible finishing-fault misconceptions; drafts for q1 and q3 in S49–S52. |
| 26 | medium | carp-deck-pergola-visual-care.en.json / .ar.json | quiz q1–q5 | q1 grey weathering dissolves steel hangers, rot only on sunny caps, grey proves termites hollowed posts; q2 cold mist turns oil cloudy white, water dissolves stainless screws, jet removes natural board gaps; q3 thick varnish attracts termites, varnish stops rain beading, penetrating oil hardens rotten posts to stone; q4 three wrong options are plainly harmless observations while the structural one is obvious; q5 clearing gaps brightens sunlight on concrete below, dry spacing stops screws touching stainless steel, clean air stops UV fading. Absurd effects and guessable q4. | Rewrite with plausible weathering/structural misconceptions; draft q4 in S53–S54. |
| 27 | medium | carp-sanding-prep-basics.en.json / .ar.json | order block, picture for step 2 | Brief says "adult gloved or bare clean hand" (neither exact nor clear), and shows no safety glasses or dust respirator although the lesson requires them for sanding and the picture rule requires the brief to say exactly what is visible and show the right protective equipment. | State clearly that the adult wears wrap-around safety glasses and a snug dust respirator and has bare clean hands; see S55–S56. |
| 28 | low | carp-applying-finishes-evenly.en.json / .ar.json | order block, picture for step 3 | Brief shows a "clean adult hand" with no glove, while the lesson safety text says to wear gloves and eye protection when applying finishes. | Specify a thin nitrile glove and safety glasses if the face/eye area is visible; see S57–S58. |
| 29 | low | carp-wood-finishes-overview.en.json / .ar.json | text block "Penetrating finishes…" | Lesson lists paste wax among penetrating finishes that "soak into open wood fibres and dry inside the grain"; paste wax is a thin surface film, not a drying penetrating oil. Arabic also omits the fourth item ("paste wax") from its list. | Separate paste wax from penetrating oils and restore it in Arabic; see S59–S60. |
| 30 | low | carp-wood-finishes-overview.en.json / .ar.json | text block "Ventilation, product labels…" | Says oil-based and solvent products need "matching mineral spirits"; shellac, a solvent finish named in the same lesson, is dissolved and cleaned with alcohol, not mineral spirits. | Say to use the cleanup solvent named on the tin, with mineral spirits and alcohol as examples; see S61–S62. |
| 31 | medium | carp-measuring-marking-basics.en.json / .ar.json | exercise step 4 | English step says test the try square on a "straight smooth table edge" while the safety line says use only an inconspicuous scrap board; Arabic mistranslates the surface as "حافة مستقيمة غير مرئية من لوح تجريبي" ("invisible straight edge") and omits erasing the pencil mark. | Use an inconspicuous straight scrap board in English and give the same clear meaning in Arabic, including erasing the mark; see S63–S64. |
| 32 | low | carp-flat-square-straight-checks.ar.json | text block "Checking panel flatness…", 2nd paragraph | English says lay a straightedge "diagonally across panel faces and along edges"; Arabic says "قطريًا فوق الوجه وعرضيًا عبر الألياف" ("diagonally across the face and across the grain"), changing the check. | Match the English: along the edges; see S65. |
| 33 | low | carp-outdoor-wood-planters-intro.ar.json | text block "Drainage gaps…" | English specifies a "heavy breathable or waterproof liner"; Arabic has only "بطانة متينة" (sturdy liner), dropping the breathable/waterproof property. | Add "متنفّسة أو مانعة للماء"; see S66. |
| 34 | low | carp-wood-filling-veneer-repair.ar.json | text block "Matching wood filler…" | English says soft oil-based putty and wax sticks "never harden for heavy sanding"; Arabic says "فلا تُصنفر بقوة" ("are not sanded forcefully"), changing the reason. | Say they do not harden for heavy sanding; see S67. |
| 35 | low | carp-applying-finishes-evenly.en.json / .ar.json | text block "Thin even coats…" | Tells the learner to de-nib "fully cured clear coats" before the next thin coat; between-coat sanding is normally done once the coat is hard enough to sand per the tin, not only at full cure (often after the recoat window). | Change to "once dry hard enough to sand according to the tin"; see S68–S69. |
| 36 | low | carp-screws-nails-anchors-glue.en.json | text block "Wood screws, chipboard screws…", 1st paragraph | "framing hidden behind shear loads" is unclear/broken English (Arabic simply lists trim and backing panels). | Replace with plain wording about sheathing nailed over framing; see S70. |
| 37 | low | carp-sticking-rubbing-door-triage.en.json | text block "Reading door reveals…", 1st paragraph | Grammar error: "creates a unmistakable wedge". | "creates an unmistakable wedge"; see S71. |

## Quiz answered blind
All 26 lessons, all 5 questions each, were answered from the lesson text before looking at the key. All 130 answers matched the marked key; no question had two correct options and no key was wrong. The problem is the reverse direction: many questions are answerable from the options without the lesson (reported above).
- carp-workshop-safety-ppe: 5 answered, 5 matched
- carp-wood-types-and-grain: 5 answered, 5 matched
- carp-measuring-marking-basics: 5 answered, 5 matched
- carp-power-saw-awareness: 5 answered, 5 matched
- carp-hand-saws-chisels-planes: 5 answered, 5 matched
- carp-holding-clamping-work: 5 answered, 5 matched
- carp-screws-nails-anchors-glue: 5 answered, 5 matched
- carp-furniture-anatomy-checks: 5 answered, 5 matched
- carp-wall-types-shelving-basics: 5 answered, 5 matched
- carp-doors-frames-trim-anatomy: 5 answered, 5 matched
- carp-sanding-prep-basics: 5 answered, 5 matched
- carp-wood-finishes-overview: 5 answered, 5 matched
- carp-outdoor-wood-planters-intro: 5 answered, 5 matched
- carp-flat-square-straight-checks: 5 answered, 5 matched
- carp-basic-wood-joints: 5 answered, 5 matched
- carp-chair-table-wobble-repair: 5 answered, 5 matched
- carp-drawer-slides-hardware-care: 5 answered, 5 matched
- carp-cabinet-boxes-sag-checks: 5 answered, 5 matched
- carp-concealed-hinge-adjustment: 5 answered, 5 matched
- carp-safe-shelf-mounting-planning: 5 answered, 5 matched
- carp-sticking-rubbing-door-triage: 5 answered, 5 matched
- carp-hinges-latches-strike-plates: 5 answered, 5 matched
- carp-baseboards-casing-repair: 5 answered, 5 matched
- carp-wood-filling-veneer-repair: 5 answered, 5 matched
- carp-applying-finishes-evenly: 5 answered, 5 matched
- carp-deck-pergola-visual-care: 5 answered, 5 matched

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | carp-workshop-safety-ppe, text 1–2 | Wood dust causes asthma; hardwood dust can cause cancer; fine settled dust is the most dangerous fraction; vacuum rather than sweep; nuisance masks are inadequate and RPE must seal (clean-shaven). | confirmed | https://www.hse.gov.uk/woodworking/wooddust.htm — HSE says wood dust can cause asthma, hardwood dust can cause nasal cancer, settled dust contains the finest harmful particles, never sweep/use compressed air, use suitable vacuum, select right RPE, face-fit and clean-shaven. |
| 2 | carp-workshop-safety-ppe, text 1 and carp-wood-types-and-grain, warning | Nuisance/paper masks do not protect from fine wood dust; MDF machining produces mixed wood dust plus resin/formaldehyde hazards and needs extraction/RPE. | confirmed | https://www.hse.gov.uk/woodworking/faqs.htm — HSE MDF FAQ says machining/sanding MDF releases softwood/hardwood dust and formaldehyde; nuisance masks, FFP1 and FFP2 are not sufficient; use extraction and suitable P3/FFP3 RPE. |
| 3 | carp-power-saw-awareness, text 1 and diagram | Riving knife sits behind the blade in the kerf to prevent wood closing onto rear teeth; table saws need self-adjusting guard, anti-kickback fingers and push stick; stand to side of blade. | confirmed | https://www.osha.gov/etools/machine-guarding/saws/table — OSHA eTool describes self-adjusting guard, push stick, spreader, anti-kickback fingers and standing to side; https://www.hse.gov.uk/woodworking/ripsaw.htm — HSE says riving knife must be fitted behind blade to stop wood closing and being ejected. |
| 4 | carp-power-saw-awareness, text 2 and warning | Guards/loose clothing hazards; lockout/tagout and eye/face protection before working on machinery; isolation before blade checks. | confirmed | https://www.osha.gov/etools/machine-guarding/saws — OSHA says serious injuries occur with unguarded saws, avoid loose clothing/long hair/jewellery, use effective lockout/tagout and eye/face protection. |
| 5 | carp-measuring-marking-basics, text 1 and quiz q1 | Tape measure hook is loosely riveted and moves by its own thickness so inside and outside measurements are accurate. | confirmed | https://en.wikipedia.org/wiki/Tape_measure — says the hook is connected with loose rivets through oval holes and moves a distance equal to its thickness for accurate inside and outside measurements. |
| 6 | carp-flat-square-straight-checks, text 1–2 | Bow is curve along face length, crook along edge length, cup across width, twist means opposite corners/ends out of plane; winding sticks help show twist. | confirmed | https://en.wikipedia.org/wiki/Wood_warping — defines bow, crook, cup, twist and says winding sticks assist in viewing twist. |
| 7 | carp-wood-finishes-overview, text 2 and warning; carp-applying-finishes-evenly, warning | Drying oils release heat as they cure; bunched oil-soaked rags can self-ignite without flame; spread/hang outdoors with airflow away from buildings or immerse in water in sealed metal container. | confirmed | https://www.northantsfire.gov.uk/2020/06/23/warning-to-home-improvers-about-oil-cloth-combustion-risks/ — fire service reports spontaneous combustion of folded linseed-oil cloths and advises air movement/line drying, not storing indoors, soaking in water and sealing, or airtight metal container; https://en.wikipedia.org/wiki/Drying_oil confirms exothermic oxidation and spontaneous combustion when bunched. |
| 8 | carp-wood-finishes-overview, text 2 | "oil-based and solvent products need strong cross-ventilation and matching mineral spirits" (implying mineral spirits for solvent finishes generally). | wrong (partly) | https://en.wikipedia.org/wiki/Shellac — shellac is resin dissolved in alcohol; the lesson itself lists shellac as a film finish, so alcohol not mineral spirits is its solvent. |
| 9 | carp-workshop-safety-ppe, warning; carp-sanding-prep-basics, warning; carp-baseboards-casing-repair, text 3/warning | Old paint can contain lead; sanding/disturbing creates harmful lead dust; stop and test/consult specialist before dry sanding old painted surfaces. | confirmed | https://www.osha.gov/lead — OSHA says lead was used extensively as a pigment in paints, lead enters mainly by inhaling lead-containing dust/fumes, and construction workers are exposed during renovation/demolition of lead-painted structures. |
| 10 | carp-workshop-safety-ppe, warning | Dusty older ceiling/building materials may contain asbestos; leave undisturbed and consult qualified specialist. | confirmed (general) | https://www.hse.gov.uk/asbestos/ — HSE asbestos pages cover dangers, locations, duty to manage and licensed contractors; confirms specialist handling, not the specific ceiling-board claim. |
| 11 | carp-doors-frames-trim-anatomy, text 3/warning; carp-sticking-rubbing-door-triage, text 3/warning | Fire-rated doors are certified passive fire/smoke protection assemblies and altering edges/seals/hinges compromises that rating, requiring authorised specialists. | confirmed (general) | https://en.wikipedia.org/wiki/Fire_door — defines fire door as a rated door used in passive fire protection to reduce spread of fire/smoke; general confirmation of rated assembly, not detailed intumescent-seal rules. |
| 12 | carp-outdoor-wood-planters-intro, text 1 | Fungal wood decay requires persistent moisture (along with wood, oxygen and warmth). | confirmed | https://en.wikipedia.org/wiki/Wood-decay_fungus — says excessive moisture above fibre saturation point is required for fungal colonisation and proliferation. |
| 13 | carp-wood-filling-veneer-repair, text 1 | "Oil-based soft putty and coloured wax repair sticks never harden for heavy sanding." | unclear | https://en.wikipedia.org/wiki/Wood_putty — describes wood putty as containing a binder that dries; product types vary (non-hardening glazing putty vs hardening wood filler/putty), so the blanket claim is not confirmed. Raised under Questions. |
| 14 | carp-screws-nails-anchors-glue, text 1 | Traditional wood glue types include PVA; modern woodworking uses PVA/epoxy, composite panels use thermosetting resins. | confirmed (general) | https://en.wikipedia.org/wiki/Wood_glue — confirms PVA and epoxy as modern wood glues and formaldehyde-containing resins in composite wood products. |
| 15 | carp-power-saw-awareness, text 1–2 | Riving knife is fitted to table saws and some hand-held circular saws and mitre/cross-cut saws. | confirmed | https://en.wikipedia.org/wiki/Riving_knife — says riving knives are fitted to table saws, circular saws, radial arm saws and some hand-held circular, mitre/cross-cut saws. |
| 16 | carp-sanding-prep-basics, image caption/step picture | Sanding with a flat block and along grain avoids finger grooves and cross-grain scratches; veneer is thin and easily sanded through. | confirmed (general) | https://en.wikipedia.org/wiki/Sandpaper is not needed; this is general workshop practice supported by the lesson's own cited concept; I could not find a primary standards page directly on sanding blocks. | 
| 17 | carp-deck-pergola-visual-care, text 1 | UV weathering greys wood; wood-decay fungi need moisture; structural rot at posts/ledgers needs professional assessment. | confirmed (general) | https://en.wikipedia.org/wiki/Wood-decay_fungus — moist wood is required for decay; https://www.hse.gov.uk/construction/ — construction structural safety guidance supports referral for unstable framing. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | carp-measuring-marking-basics, text 1 after the hook paragraph | One sentence telling learners to retire a tape blade that is kinked, creased or dented and to check the hook rivets stay snug. | Common beginner failure that throws every measurement off; HSE/general measuring practice and the lesson's own datum message. Draft S72–S73. |
| A2 | carp-wood-filling-veneer-repair, text 1 or exercise | One sentence: test the filler/wax colour on an inconspicuous scrap or offcut before filling a visible face, because filler takes stain differently from surrounding wood. | Reduces visible colour mismatch; already implied in quiz q3 explanation ("test tone on a scrap first") but missing from body. Draft S74–S75. |

## Questions for the supervisor
- `carp-concealed-hinge-adjustment` intro/text 1 says there are "two screws holding the plate" plus "three tiny adjuster screws along the arm" for side, height and depth, but height on many European cup hinges is adjusted by loosening the plate mounting screws in elongated slots or a cam on the plate, not a third screw on the arm. Is this simplification deliberate, or should the text say "up to three adjustments, depending on the hinge model"?
- `carp-wood-filling-veneer-repair` text 1's claim that "oil-based soft putty … never harden[s] for heavy sanding" depends on product type (non-hardening glazing putty versus drying wood putty/filler). Should it say "non-hardening wood putty and wax sticks" instead?
- `carp-applying-finishes-evenly` text 2 says "de-nib fully cured clear coats … before applying the next thin coat"; should "fully cured" be "dry enough to sand per the tin"? Reported as P35, not a factual failure, because the sentence can be read two ways.
- `carp-hinges-latches-strike-plates` recap mentions "repair stripped screw holes with glued hardwood slivers", which was taught in `carp-drawer-slides-hardware-care`, not in either listed `requires` lesson (`carp-sticking-rubbing-door-triage`, `carp-screws-nails-anchors-glue`). Is the recap meant to pull in that extra prerequisite?
- `carp-screws-nails-anchors-glue` says nails are common on "framing hidden behind shear loads"; the Arabic only says trim and backing panels. Confirm the intended English term (sheathing? shear walls?).

## Checks not run
- `npx tsx scripts/academy/check.ts carpentry --levels 1-2`
- `npx tsx scripts/academy/check.ts carpentry`
- `bash scripts/agent-quick-check.sh lessons carpentry --levels 1-2`
- `npx vitest run tests/unit/senior/21-academy-full/content-checks-practicals.edge.test.ts`
(As instructed for this run, I ran no commands; the writer's log reports the check script passed and four out-of-scope academy unit-test failures/timeouts.)

## Lessons read
- carp-workshop-safety-ppe.en.json / .ar.json: read in full
- carp-wood-types-and-grain.en.json / .ar.json: read in full
- carp-measuring-marking-basics.en.json / .ar.json: read in full
- carp-power-saw-awareness.en.json / .ar.json: read in full
- carp-hand-saws-chisels-planes.en.json / .ar.json: read in full
- carp-holding-clamping-work.en.json / .ar.json: read in full
- carp-screws-nails-anchors-glue.en.json / .ar.json: read in full
- carp-furniture-anatomy-checks.en.json / .ar.json: read in full
- carp-wall-types-shelving-basics.en.json / .ar.json: read in full
- carp-doors-frames-trim-anatomy.en.json / .ar.json: read in full
- carp-sanding-prep-basics.en.json / .ar.json: read in full
- carp-wood-finishes-overview.en.json / .ar.json: read in full
- carp-outdoor-wood-planters-intro.en.json / .ar.json: read in full
- carp-flat-square-straight-checks.en.json / .ar.json: read in full
- carp-basic-wood-joints.en.json / .ar.json: read in full
- carp-chair-table-wobble-repair.en.json / .ar.json: read in full
- carp-drawer-slides-hardware-care.en.json / .ar.json: read in full
- carp-cabinet-boxes-sag-checks.en.json / .ar.json: read in full
- carp-concealed-hinge-adjustment.en.json / .ar.json: read in full
- carp-safe-shelf-mounting-planning.en.json / .ar.json: read in full
- carp-sticking-rubbing-door-triage.en.json / .ar.json: read in full
- carp-hinges-latches-strike-plates.en.json / .ar.json: read in full
- carp-baseboards-casing-repair.en.json / .ar.json: read in full
- carp-wood-filling-veneer-repair.en.json / .ar.json: read in full
- carp-applying-finishes-evenly.en.json / .ar.json: read in full
- carp-deck-pergola-visual-care.en.json / .ar.json: read in full
Also read in full: `projects/sanad/product/content/academy/syllabus/carpentry.json`, the new carpentry block of `projects/sanad/product/content/academy/practicals.json`, and the writer's run log.

## Lessons not read
- none

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, sanad/41-lessons-carpentry-1-2, round 1

All lesson paths are relative to `projects/sanad/product/content/academy/lessons/carpentry/`. Each edit is drafted for exact replacement; where four options are listed, they replace the four options in order and keep the answer at the same index.

### S1: carp-workshop-safety-ppe.en.json, quiz q2 options
Problem: P1
Old text: "Vacuuming the bench slowly with windows open for airflow"
          "Sweeping briskly across the floor with a stiff dry broom"
          "Waving a scrap board over the surface to clear the pile"
          "Wiping with a dry hand towel straight toward the trash bin"
New text: "Vacuuming the bench slowly with windows open for airflow"
          "Sweeping the dust toward one corner with a soft dry bench brush"
          "Letting the dust settle overnight before wiping with a dry cloth"
          "Blowing the bench clear with a hand bellows toward the door"
Why: Removes the joke options ("waving a scrap board") and replaces them with realistic dust-removal mistakes; matches the lesson rule that distractors be plausible same-task beliefs.

### S2: carp-workshop-safety-ppe.ar.json, quiz q2 options
Problem: P1
Old text: "الشفط بالمكنسة الكهربائية ببطء مع فتح النوافذ للتهوية"
          "الكنس السريع نحو الأرضية باستخدام مكنسة يدوية جافة خشنة"
          "التلويح بلوح خشبي فوق السطح لإبعاد كومة الغبار جانبًا"
          "المسح بمنشفة يد جافة باتجاه سلة النفايات مباشرة"
New text: "الشفط بالمكنسة الكهربائية ببطء مع فتح النوافذ للتهوية"
          "كنس الغبار نحو زاوية واحدة بفرشاة طاولة جافة ناعمة"
          "ترك الغبار يستقر طوال الليل ثم مسحه بقطعة قماش جافة"
          "نفخ الطاولة بمنفاخ يدوي نحو الباب المفتوح"
Why: Same correction as S1, in the same order with the answer at index 0.

### S3: carp-wood-types-and-grain.en.json, quiz q1 options
Problem: P2
Old text: "It makes the sheet completely waterproof outdoors with zero paint"
          "It resists warping and holds strength evenly across wide spans"
          "It keeps the core softer so ordinary nails sink in effortlessly"
          "It eliminates fine wood dust when sanded with coarse paper"
New text: "It makes the surface fully waterproof outdoors with no finish needed"
          "It resists warping and holds strength evenly across wide spans"
          "It lets ordinary nails sink into the core without any splitting"
          "It sands to a smoother painted finish than solid timber boards"
Why: Replaces impossible "eliminates dust/waterproof/completely soft" claims with plausible beginner beliefs about plywood; answer stays at index 1.

### S4: carp-wood-types-and-grain.ar.json, quiz q1 options
Problem: P2
Old text: "يجعل اللوح مقاومًا للماء خارجيًا بالكامل دون الحاجة لأي دهان"
          "يقاوم الالتواء ويوزّع القوة بانتظام عبر المساحات العريضة"
          "يبقي القلب الداخلي ألين حتى تغوص المسامير العادية بسهولة تامة"
          "يلغي تكون الغبار الناعم عند الصنفرة بورق خشن"
New text: "يجعل السطح مقاومًا للماء تمامًا في الخارج دون أي تشطيب"
          "يقاوم الالتواء ويوزّع القوة بانتظام عبر المساحات العريضة"
          "يسمح للمسامير العادية بالغوص في قلبه دون أي تشقق"
          "يُصنفر إلى سطح أملس للدهان أكثر من ألواح الخشب الصلب"
Why: Same correction as S3.

### S5: carp-measuring-marking-basics.en.json, quiz q1 options
Problem: P3
Old text: "So it springs backward when dropped onto workshop concrete"
          "To let users bend the blade smoothly around curved furniture"
          "Because factory rivets loosen quickly after light wooden pulls"
          "To offset its own thickness for inside and outside readings"
New text: "So the hook can fold flat and let the tape fit tighter in its case"
          "To let the blade bend smoothly around curved furniture edges"
          "To compensate for slight stretching when the tape is pulled hard"
          "To offset its own thickness for inside and outside readings"
Why: Replaces absurd effects with plausible misconceptions about the tape hook; answer stays at index 3.

### S6: carp-measuring-marking-basics.ar.json, quiz q1 options
Problem: P3
Old text: "ليمتص الصدمة عند سقوط الشريط على الأرضيات الخرسانية"
          "ليسمح بثني النصل بنعومة حول قطع الأثاث المنحنية"
          "لأن مسامير المصنع ترتخي بسرعة بعد عدة سحبات خشبية خفيفة"
          "لتعويض سماكة الخطاف في القياسين الداخلي والخارجي معًا"
New text: "ليُطوى الخطاف مسطحًا فيتسع الشريط داخل علبته"
          "ليسمح بثني النصل بنعومة حول الحواف المنحنية للأثاث"
          "لتعويض التمدد الطفيف عند سحب الشريط بقوة"
          "لتعويض سماكة الخطاف في القياسين الداخلي والخارجي معًا"
Why: Same correction as S5.

### S7: carp-power-saw-awareness.en.json, quiz q3 options
Problem: P4
Old text: "A damp blade slips quietly along the surface leaving shallow marks"
          "Excess sawdust gently slows the motor until the breaker trips off"
          "Sharp fresh teeth drag the workpiece sideways across the saw frame"
          "Sagging or twisted wood pinches the blade and throws it violently"
New text: "A dull blade slips across damp timber and throws sawdust forward"
          "A build-up of sawdust jams the motor and spins the blade backward"
          "A loose fence lets the blade pull the wood slowly sideways"
          "Sagging or twisted wood pinches the blade and throws it violently"
Why: Replaces impossible effects with plausible kickback-related beliefs; answer stays at index 3.

### S8: carp-power-saw-awareness.ar.json, quiz q3 options
Problem: P4
Old text: "تنزلق الشفرة الرطبة بهدوء فوق السطح تاركة خدوشًا خفيفة"
          "تبطئ النشارة الكثيرة المحرك تدريجيًا حتى يفصل قاطع الدائرة"
          "تسحب الأسنان الجديدة الحادة القطعة جانبيًا فوق هيكل المنشار"
          "ينحصر الخشب الملتوي أو المتدلي على الشفرة فيُقذف بعنف"
New text: "تنزلق الشفرة المثلمة فوق الخشب الرطب فتقذف النشارة للأمام"
          "يعلق المحرك بتراكم النشارة فيدور في الاتجاه المعاكس"
          "يسمح المصد المرتخي للشفرة بسحب الخشب جانبيًا ببطء"
          "ينحصر الخشب الملتوي أو المتدلي على الشفرة فيُقذف بعنف"
Why: Same correction as S7.

### S9: carp-power-saw-awareness.en.json, quiz q5 options
Problem: P4
Old text: "A split cord jacket or retractable blade guard wedged open"
          "A clean yellow push stick stored neatly on the side bench"
          "A dry vacuum hose connected securely behind the dust chute"
          "A sharp matched blade resting still inside its lowered hood"
New text: "A cracked cord jacket with bare wire showing beside a jammed-open guard"
          "Light surface rust on the saw table after a humid week"
          "A slightly loose rip fence that still locks parallel to the blade"
          "A blunt blade that still cuts but leaves rough edges"
Why: All four options are now workshop findings/faults, so the question tests the lesson's stop-sign rule rather than odd-one-out recognition; answer stays at index 0.

### S10: carp-power-saw-awareness.ar.json, quiz q5 options
Problem: P4
Old text: "شق في غلاف السلك الكهربائي أو تثبيت غطاء الشفرة مفتوحًا"
          "وجود عصا دفع صفراء نظيفة محفوظة على الطاولة الجانبية"
          "توصيل خرطوم مكنسة جاف بإحكام خلف مخرج غبار المنشار"
          "استقرار شفرة حادة مناسبة بسكون داخل غطائها المنخفض"
New text: "تشقق غلاف السلك وظهور أسلاك عارية بجانب غطاء شفرة مثبت مفتوحًا"
          "صدأ سطحي خفيف على طاولة المنشار بعد أسبوع رطب"
          "مصد شق مرتخٍ قليلًا لكنه ما زال يقفل موازيًا للشفرة"
          "شفرة مثلمة ما زالت تقطع لكنها تترك حوافًا خشنة"
Why: Same correction as S9.

### S11: carp-hand-saws-chisels-planes.en.json, quiz q3 options
Problem: P5
Old text: "Dull steel heats up instantly and scorches softwood resin pockets"
          "Dull edges rattle louder and weaken the glued wooden handle joint"
          "Dull bevels rust faster whenever sawdust sticks to the flat back"
          "Extra pushing force makes the blade slip suddenly across the board"
New text: "Dull steel heats up from friction and scorches the wood surface"
          "Dull edges wander off the pencil line and ruin the joint"
          "Dull chisels need more sharpening and wear out the handle faster"
          "Extra pushing force makes the blade slip suddenly across the board"
Why: Replaces impossible effects with beginner-sized concerns about dull edges; answer stays at index 3.

### S12: carp-hand-saws-chisels-planes.ar.json, quiz q3 options
Problem: P5
Old text: "لأن الفولاذ المثلم يسخن فورًا ويحرق جيوب الراتينج في الخشب اللين"
          "لأن الحواف المثلمة تحدث ضجيجًا أكبر وتُضعف لصق المقبض الخشبي"
          "لأن الحافة المثلمة تصدأ أسرع كلما التصقت بها نشارة الخشب"
          "لأن الضغط الإضافي المطلوب يجعل الشفرة تنزلق فجأة عبر اللوح"
New text: "يسخن الفولاذ المثلم بالاحتكاك فيحرق سطح الخشب"
          "تنحرف الحواف المثلمة عن خط القلم وتفسد الوصلة"
          "تحتاج الأزاميل المثلمة لسنّ أكثر وتُبلي المقبض أسرع"
          "لأن الضغط الإضافي المطلوب يجعل الشفرة تنزلق فجأة عبر اللوح"
Why: Same correction as S11.

### S13: carp-holding-clamping-work.en.json, quiz q1 options
Problem: P6
Old text: "They draw excess dampness out of wet glue lines twice as fast"
          "They spread clamping force evenly so jaws do not dent the face"
          "They help steel threads grip tighter without slipping on plastic"
          "They allow bar clamps to stretch across wider cabinets safely"
New text: "They keep the glue from drying too quickly along the seam"
          "They spread clamping force evenly so jaws do not dent the face"
          "They let the clamp jaws slide into place without marking the edges"
          "They stop the steel threads from slipping when the clamp is tightened"
Why: Replaces impossible/unrelated effects with plausible pad beliefs; answer stays at index 1.

### S14: carp-holding-clamping-work.ar.json, quiz q1 options
Problem: P6
Old text: "لأنها تمتص الرطوبة الزائدة من خطوط الغراء الرطب بسرعة مضاعفة"
          "لأنها توزع قوة الشد بانتظام فلا تنبعج واجهة اللوح"
          "لأنها تساعد أسنان اللولب على الإمساك الأقوى فوق البلاستيك"
          "لأنها تسمح بتمديد مشبك القضيب عبر خزائن أعرض بأمان"
New text: "تمنع جفاف الغراء بسرعة كبيرة على طول الفاصل"
          "لأنها توزع قوة الشد بانتظام فلا تنبعج واجهة اللوح"
          "تتيح لفكوك المشبك الانزلاق في مكانها دون تعليم الحواف"
          "تمنع أسنان اللولب الفولاذية من الانزلاق عند الشد"
Why: Same correction as S13.

### S15: carp-screws-nails-anchors-glue.en.json, quiz q2 options
Problem: P7
Old text: "To let extra decorative wood glue drain freely beneath the rail face"
          "To reduce driver battery drain when working outdoors in cold air"
          "To stop the screw shank from acting like a wedge and splitting wood"
          "To widen the outer recess so the painted screw head sinks deeper"
New text: "To create space for excess glue to escape beneath the board"
          "To make the screw turn more easily and save battery power"
          "To stop the screw shank from acting like a wedge and splitting wood"
          "To let the screw head sink below the surface without countersinking"
Why: Replaces absurd options with plausible pilot-hole misconceptions; answer stays at index 2.

### S16: carp-screws-nails-anchors-glue.ar.json, quiz q2 options
Problem: P7
Old text: "السماح بخروج الغراء التجميلي الزائد بسهولة من أسفل وجه العارضة"
          "تقليل استهلاك بطارية المفك عند العمل في الهواء الخارجي البارد"
          "منع ساق البرغي من العمل كوتد حاد يشق ألياف الخشب الكثيف"
          "توسيع التجويف الخارجي حتى يغوص رأس البرغي المدهون بعمق أكبر"
New text: "لإتاحة مساحة لخروج الغراء الزائد أسفل اللوح"
          "لجعل البرغي يدور بسهولة أكبر وتوفير طاقة البطارية"
          "لمنع ساق البرغي من العمل كوتد حاد يشق ألياف الخشب الكثيف"
          "لجعل رأس البرغي يغوص تحت السطح دون توسيع"
Why: Same correction as S15.

### S17: carp-furniture-anatomy-checks.en.json, quiz q4 options
Problem: P8
Old text: "They resist sideways racking and keep legs from splaying apart"
          "They stop metal drawer runners from scraping across wooden aprons"
          "They hide uneven floor tiles beneath the rear corner of the seat"
          "They provide a decorative shelf for gluing loose fabric cushions"
New text: "They resist sideways racking and keep legs from splaying apart"
          "They clamp the drawer runners in place beneath the seat rails"
          "They adjust the leg height to level the chair on uneven floors"
          "They hold the seat frame down tightly against the apron"
Why: Replaces the joke "cushion shelf" and unrelated effects with plausible lower-rung misconceptions; answer stays at index 0.

### S18: carp-furniture-anatomy-checks.ar.json, quiz q4 options
Problem: P8
Old text: "تقاوم الميلان الجانبي وتمنع تباعد الأرجل تحت الحمل"
          "تمنع سكك الأدراج المعدنية من خدش العوارض الخشبية"
          "تخفي تفاوت بلاط الأرضية أسفل الزاوية الخلفية للمقعد"
          "توفر رفًا تجميليًا للصق وسائد القماش المنفصلة بالأسفل"
New text: "تقاوم الميلان الجانبي وتمنع تباعد الأرجل تحت الحمل"
          "تثبّت سكك الأدراج في مكانها أسفل عوارض المقعد"
          "تضبط ارتفاع الأرجل لتسوية الكرسي فوق أرضية غير مستوية"
          "تشبك إطار المقعد بإحكام نحو العارضة العلوية"
Why: Same correction as S17.

### S19: carp-wall-types-shelving-basics.en.json, quiz q2 options
Problem: P9
Old text: "Plastic water pipes commonly pass through walls undetected by simple sensors"
          "Metal studs automatically mute electrical warning tones along painted plaster"
          "Dry concrete dust completely blocks low-voltage sensor batteries every winter"
          "Hollow ceramic blocks always trigger false alarms beside wooden window trim"
New text: "Plastic water pipes commonly pass through walls undetected by simple sensors"
          "Metal studs absorb the signal and hide pipes behind painted plaster"
          "Dry concrete dust weakens the battery and shortens the sensor's range"
          "Hollow clay blocks always trigger a false alarm near door trim"
Why: Turns impossible absolute effects into plausible sensor limitations; answer stays at index 0.

### S20: carp-wall-types-shelving-basics.ar.json, quiz q2 options
Problem: P9
Old text: "لأن أنابيب المياه البلاستيكية تفلت غالبًا من الكشف في الأجهزة البسيطة"
          "لأن القوائم المعدنية تكتم صوت الإنذار الكهربائي تلقائيًا خلف اللياسة الجبسية"
          "لأن غبار الخرسانة الجاف يفرغ بطارية الكاشف في فصل الشتاء سريعًا"
          "لأن الطوب المجوف يطلق دائمًا إنذارًا خاطئًا قرب براويز النوافذ"
New text: "لأن أنابيب المياه البلاستيكية تفلت غالبًا من الكشف في الأجهزة البسيطة"
          "لأن القوائم المعدنية تمتص الإشارة وتخفي الأنابيب خلف اللياسة"
          "لأن غبار الخرسانة الجاف يضعف البطارية ويقلل مدى الكاشف"
          "لأن الطوب المجوف يطلق دائمًا إنذارًا خاطئًا قرب براويز الأبواب"
Why: Same correction as S19.

### S21: carp-sanding-prep-basics.en.json, quiz q1 options
Problem: P11
Old text: "Fine sheets soften damp wood glue right inside adjacent finger joints"
          "Coarse grit bonds permanently to oil coatings before drying finishes"
          "Fine backing paper tears rapidly against smooth pale softwood grain"
          "Fine paper polishes over deep coarse scratches without erasing them"
New text: "Fine sheets soften dried glue along joints and loosen the frame"
          "Coarse grit fills the open pores and blocks the stain from soaking in"
          "Fine backing paper tears and leaves shreds of paper in the grain"
          "Fine paper polishes over deep coarse scratches without erasing them"
Why: Replaces impossible effects with plausible sanding mistakes; answer stays at index 3.

### S22: carp-sanding-prep-basics.ar.json, quiz q1 options
Problem: P11
Old text: "لأن الأوراق الناعمة تليّن الغراء الرطب داخل الوصلات المجاورة"
          "لأن الحبيبات الخشنة تلتصق بطلاء الزيت قبل بدء الجفاف"
          "لأن الورق الناعم يتمزق سريعًا فوق ألياف الخشب اللين الفاتح"
          "لأن الورق الناعم يلمّع فوق الأخاديد العميقة دون إزالتها"
New text: "تلين الأوراق الناعمة الغراء الجاف حول الوصلات وتفكك الإطار"
          "تملأ الحبيبات الخشنة المسام وتغلقها أمام امتصاص الصبغة"
          "يتمزق ظهر الورق الناعم ويترك بقايا ورق في الألياف"
          "لأن الورق الناعم يلمّع فوق الأخاديد العميقة دون إزالتها"
Why: Same correction as S21.

### S23: carp-wood-finishes-overview.en.json, quiz q3 options
Problem: P12
Old text: "Opaque wood paint applied smoothly over a matching primer"
          "Pure clear tung oil rubbed thinly into raw timber pores"
          "Transparent amber shellac brushed straight over sanded wood"
          "Light natural paste wax buffed across dry cabinet faces"
New text: "Opaque wood paint applied smoothly over a matching primer"
          "Clear satin varnish brushed over a slightly darker stain"
          "Warm penetrating oil rubbed into the bare prepared timber"
          "Pale paste wax buffed thinly over the sanded bare wood"
Why: Replaces the "clear/transparent" giveaway wording with same-system finish options; answer stays at index 0 and now requires understanding that only opaque paint hides patches.

### S24: carp-wood-finishes-overview.ar.json, quiz q3 options
Problem: P12
Old text: "دهان خشب ساتر يُطبّق بانتظام فوق طبقة أساس مطابقة"
          "زيت تونج شفاف نقي يُمسح برقة داخل مسام الخشب الخام"
          "طبقة لك كهرمانية شفافة تُوضع مباشرة فوق الخشب المصنفر"
          "شمع معجون طبيعي خفيف يُلمّع به وجه الخزانة الجاف"
New text: "دهان خشب ساتر يُطبّق بانتظام فوق طبقة أساس مطابقة"
          "ورنيش ساتان شفاف يُدهن فوق صبغة أغمق قليلًا"
          "زيت متشرب دافئ يُفرك داخل الخشب الخام المحضّر"
          "شمع معجون فاتح يُلمّع بطبقة رقيقة فوق الخشب المصنفر"
Why: Same correction as S23.

### S25: carp-outdoor-wood-planters-intro.en.json, quiz q1 options
Problem: P13
Old text: "They lift bare timber off puddles so water drains and undersides dry"
          "They stop bright sunlight from bleaching upper wooden rim boards grey"
          "They block potting soil nutrients from leaching into balcony tiles"
          "They hold damp concrete dust securely inside the lower slatted base"
New text: "They lift bare timber off puddles so water drains and undersides dry"
          "They stop sunlight from bleaching the upper rim boards to grey"
          "They keep potting soil from washing out through the bottom gaps"
          "They hold the base boards straight when the soil pushes outward"
Why: Replaces impossible/absurd effects with plausible beliefs about planter feet; answer stays at index 0.

### S26: carp-outdoor-wood-planters-intro.ar.json, quiz q1 options
Problem: P13
Old text: "ترفع الخشب الخام فوق البرك ليصرف الماء ويجف الأسفل بالهواء"
          "تمنع أشعة الشمس القوية من تغيير لون الحواف العلوية إلى الرمادي"
          "تحجز عناصر تربة الزراعة كي لا تتسرب نحو بلاط الشرفة الفاتح"
          "تثبّت غبار الخرسانة الرطب بإحكام داخل الألواح السفلية المتباعدة"
New text: "ترفع الخشب الخام فوق البرك ليصرف الماء ويجف الأسفل بالهواء"
          "تمنع الشمس من بهتان حواف الحوض العلوية إلى الرمادي"
          "تمنع خروج تربة الزراعة من الفواصل السفلية مع ماء الري"
          "تحافظ على استقامة ألواح القاعدة عند دفعه تربة الحوض للخارج"
Why: Same correction as S25.

### S27: carp-flat-square-straight-checks.en.json, quiz q2 options
Problem: P14
Old text: "To let moisture move evenly across both faces and reduce cupping"
          "To prevent dry metal screws underneath from darkening pale wood"
          "To hide deep saw blade scratches underneath the dining apron"
          "To soften natural hardwood knots before final edge sanding begins"
New text: "To let moisture move evenly across both faces and reduce cupping"
          "To keep the top surface cooler when warm plates are set on it"
          "To prevent the edge grain from absorbing stain too darkly along the rim"
          "To make the tabletop easier to slide across when moving it"
Why: Replaces absurd effects with plausible finish/moisture misconceptions; answer stays at index 0.

### S28: carp-flat-square-straight-checks.ar.json, quiz q2 options
Problem: P14
Old text: "للسماح بتبادل الرطوبة بالتساوي بين الوجهين وتقليل الانحناء العرضي"
          "لمنع البراغي المعدنية الجافة بالأسفل من تلوين الخشب الفاتح"
          "لإخفاء خدوش شفرات المناشير العميقة تحت إطار الطاولة السفلي"
          "لتليين العقد الصلبة الطبيعية قبل بدء الصنفرة النهائية للحواف"
New text: "للسماح بتبادل الرطوبة بالتساوي بين الوجهين وتقليل الانحناء العرضي"
          "لإبقاء السطح العلوي أبرد عند وضع الأطباق الدافئة عليه"
          "لمنع طرف الألياف من امتصاص الصبغة بدرجة أغمق عند الحافة"
          "لتسهيل انزلاق سطح الطاولة عند تحريكه"
Why: Same correction as S27.

### S29: carp-basic-wood-joints.en.json, quiz q1 options
Problem: P15
Old text: "Hard metal screws inside expand sideways during humid winter days"
          "Porous end grain drinks glue away, leaving weak fibre contact"
          "Flat broad faces naturally repel water-based PVA adhesives flatly"
          "Heavy sawdust swells the outside edge wider than the inner seam"
New text: "The screws driven into the joint work loose as the wood dries"
          "Porous end grain drinks glue away, leaving weak fibre contact"
          "Smooth planed faces give too little friction for the glue to grip"
          "The end grain is too hard for water-based glue to penetrate at all"
Why: Replaces impossible effects with plausible glue-joint misconceptions; answer stays at index 1.

### S30: carp-basic-wood-joints.ar.json, quiz q1 options
Problem: P15
Old text: "لأن البراغي المعدنية بالداخل تتمدد عرضيًا في أيام الشتاء الرطبة"
          "لأن طرف الألياف المسامي يمتص الغراء فتضعف رابطة الألياف"
          "لأن الأوجه المسطحة العريضة تطرد الغراء الأبيض المائي طبيعيًا"
          "لأن النشارة الكثيفة تنفخ الحافة الخارجية أكثر من الفاصل الداخلي"
New text: "تبرغي المثبتة في الوصلة ترتخي مع جفاف الخشب"
          "لأن طرف الألياف المسامي يمتص الغراء فتضعف رابطة الألياف"
          "الأوجه الملساء المصقولة لا توفر احتكاكًا كافيًا ليمسك الغراء"
          "طرف الألياف صلب جدًا فلا يتغلغل فيه الغراء المائي أصلًا"
Why: Same correction as S29.

### S31: carp-chair-table-wobble-repair.en.json, quiz q2 options
Problem: P16
Old text: "Wet glue instantly turns glossy white over smooth brass bolt heads"
          "New adhesive bonds only to loose old flakes rather than bare wood"
          "Old dried glue acts like a moisture barrier preventing wood swelling"
          "Open gaps draw fresh glue deeper into the upper chair seat cushion"
New text: "Old dried glue softens again when fresh glue is applied over it"
          "New adhesive bonds only to loose old flakes rather than bare wood"
          "Fresh glue needs a rough old-glue surface because bare wood is too smooth"
          "Bare wood absorbs all the water from the glue before it can set"
Why: Replaces jokes with plausible glue-surface misconceptions; answer stays at index 1.

### S32: carp-chair-table-wobble-repair.ar.json, quiz q2 options
Problem: P16
Old text: "لأن الغراء الرطب يتحول للون أبيض لامع فورًا فوق رؤوس البراغي"
          "لأن اللاصق الجديد يلتصق بالفتات الهش القديم لا بالخشب النظيف"
          "لأن الغراء الجاف يعمل كعازل رطوبة يمنع تمدد ألياف الخشب"
          "لأن الفجوة المفتوحة تسحب الغراء الجديد نحو وسادة المقعد العلوية"
New text: "يعود الغراء القديم الجاف فيلين عند وضع غراء جديد فوقه"
          "لأن اللاصق الجديد يلتصق بالفتات الهش القديم لا بالخشب النظيف"
          "يحتاج الغراء الجديد لسطح خشن من الغراء القديم لأن الخشب الخام أملس جدًا"
          "يمتص الخشب الخام كل ماء الغراء قبل أن يتماسك"
Why: Same correction as S31.

### S33: carp-drawer-slides-hardware-care.en.json, quiz q1 options
Problem: P17
Old text: "Dry wax glides cleanly without soaking dust or staining linens"
          "Liquid oil hardens rapidly into brittle flakes inside wood grooves"
          "Dry wax swells damp side panels tightly into narrow rail tracks"
          "Liquid oil rusts plain wooden centre runners within dry bedrooms"
New text: "Dry wax glides cleanly without soaking dust or staining linens"
          "Liquid oil forms a clear hard film that makes the wood slide faster"
          "Dry wax softens the wood fibres and makes the runner wear faster"
          "Liquid oil keeps the runner cool and stops it swelling in summer"
Why: Replaces impossible effects with plausible oil-versus-wax misconceptions; answer stays at index 0.

### S34: carp-drawer-slides-hardware-care.ar.json, quiz q1 options
Problem: P17
Old text: "لأن الشمع الجاف يسهل الانزلاق دون جمع الغبار أو تلطيخ الثياب"
          "لأن الزيت السائل يتصلب بسرعة إلى قشور هشة داخل مجاري الخشب"
          "لأن الشمع الجاف ينفخ الجوانب الرطبة بإحكام داخل السكة الضيقة"
          "لأن الزيت السائل يصدئ المجاري الخشبية الوسطى في الغرف الجافة"
New text: "لأن الشمع الجاف يسهل الانزلاق دون جمع الغبار أو تلطيخ الثياب"
          "لأن الزيت السائل يشكل طبقة شفافة صلبة تجعل الخشب ينزلق أسرع"
          "لأن الشمع الجاف يلين ألياف الخشب فيتآكل المجرى أسرع"
          "لأن الزيت السائل يبقي المجرى باردًا ويمنع انتفاخه صيفًا"
Why: Same correction as S33.

### S35: carp-cabinet-boxes-sag-checks.en.json, quiz q1 options
Problem: P18
Old text: "Open airflow expands interior wood hinges tightly overnight"
          "The thin back panel acts as the brace stopping sideways racking"
          "Heavy clothes push front shelf pins downward without rear stops"
          "Rear dust moisture warps painted decorative door trims quickly"
New text: "Open airflow tightens the wooden hinges inside the wardrobe"
          "The thin back panel acts as the brace stopping sideways racking"
          "The back panel was hiding extra shelves that supported the doors"
          "Dust from the rear panel settles into the door rubbers and stiffens them"
Why: Replaces absurd effects with plausible wardrobe misconceptions; answer stays at index 1.

### S36: carp-cabinet-boxes-sag-checks.ar.json, quiz q1 options
Problem: P18
Old text: "تتمدد المفصلات الخشبية الداخلية بسبب تزايد تيار الهواء فورًا"
          "يعمل اللوح الخلفي كدعامة قطرية تمنع ميلان الهيكل جانبيًا"
          "تدفع الملابس الثقيلة دبابيس الأرفف الأمامية للأسفل بلا مصد خلفي"
          "تقوّس رطوبة الغبار الخلفي براويز الأبواب المدهونة سريعًا"
New text: "الهواء المتجدد يشد المفصلات الخشبية داخل الخزانة"
          "يعمل اللوح الخلفي كدعامة قطرية تمنع ميلان الهيكل جانبيًا"
          "كان اللوح الخلفي يخفي أرففًا إضافية تسند الأبواب"
          "غبار اللوح الخلفي يستقر فوق مجاري الأبواب فييبسها"
Why: Same correction as S35.

### S37: carp-concealed-hinge-adjustment.en.json, quiz q4 options
Problem: P19
Old text: "Stuffing soft wet tissue paper around the original short screw"
          "Installing a flat metal hinge repair plate into sound board area"
          "Coating the chipped cavity generously with clear furniture wax"
          "Forcing the side-to-side adjuster tight until the gap pulls shut"
New text: "Driving a thicker screw straight back into the same crumbling hole"
          "Installing a flat metal hinge repair plate into sound board area"
          "Packing the hole with dry sawdust and pressing the screw back in"
          "Moving the hinge slightly and using the same short factory screw"
Why: Replaces impossible remedies with plausible short-term fixes a beginner might try; answer stays at index 1.

### S38: carp-concealed-hinge-adjustment.ar.json, quiz q4 options
Problem: P19
Old text: "حشو ورق مبلل طري حول البرغي القصير الأصلي وإعادة شده بقوة"
          "تركيب صفيحة إصلاح معدنية مسطحة ترتكز على خشب سليم محيط"
          "دهن التجويف المتآكل بكمية سخية من شمع الأثاث الشفاف"
          "شد برغي الضبط الجانبي بقوة حتى ينغلق الفاصل تلقائيًا"
New text: "تدوير برغي أسمك مباشرة داخل الثقب المتفتت نفسه"
          "تركيب صفيحة إصلاح معدنية مسطحة ترتكز على خشب سليم محيط"
          "حشو الثقب بنشارة جافة ثم إعادة دفع البرغي نفسه"
          "تحريك المفصلة قليلًا واستخدام البرغي القصير الأصلي"
Why: Same correction as S37.

### S39: carp-safe-shelf-mounting-planning.en.json, quiz q4 options
Problem: P20
Old text: "When setting two small empty wooden picture ledges near dry hallways"
          "When tightening a loose metal shelf pin inside an existing bookcase"
          "When taping a faint paper mock-up outline to check visual balance"
          "When hanging heavy floating shelves, glass loads, or units over beds"
New text: "When fixing a light open shelf to a solid masonry wall with rated anchors"
          "When replacing a loose shelf pin inside an existing kitchen cupboard"
          "When marking a level bracket line on a plasterboard wall with a spirit level"
          "When hanging heavy floating shelves, glass loads, or units over beds"
Why: Makes all options plausible shelf jobs instead of three obviously harmless ones; answer stays at index 3.

### S40: carp-safe-shelf-mounting-planning.ar.json, quiz q4 options
Problem: P20
Old text: "عند وضع حافتي صور خشبيتين خفيفتين داخل ممر منزلي جاف"
          "عند شد دبوس رف معدني مرتخٍ داخل خزانة كتب قائمة بالفعل"
          "عند لصق مخطط ورقي خفيف لتقدير التوازن البصري للرف"
          "عند تعليق أرفف عائمة ثقيلة أو زجاجية أو وحدات فوق الأسرّة"
New text: "تثبيت رف خفيف مفتوح على جدار خراساني صلب بمثبتات مصنّفة"
          "استبدال دبوس رف مرتخٍ داخل خزانة مطبخ قائمة"
          "تحديد خط مستوٍ للدعامات على جدار جبسي بميزان الماء"
          "عند تعليق أرفف عائمة ثقيلة أو زجاجية أو وحدات فوق الأسرّة"
Why: Same correction as S39.

### S41: carp-sticking-rubbing-door-triage.en.json, quiz q4 options
Problem: P21
Old text: "A faint dusty squeak sounding softly as a dry closet door swings"
          "A thin scuff line on old interior gloss paint near the wood stop"
          "Fresh diagonal plaster cracks opening beside a suddenly jammed frame"
          "A slight seasonal tightness on a wooden bathroom door in wet weather"
New text: "A door that sticks only on steamy days and frees again when the room dries"
          "A top hinge screw that turns loosely when the door edge is lifted"
          "Fresh diagonal plaster cracks opening beside a suddenly jammed frame"
          "Old paint ridges rubbing along the latch edge after repeated repainting"
Why: All options are now plausible door problems, so the answer requires the triage lesson's red flags rather than spotting the only frightening phrase; answer stays at index 2.

### S42: carp-sticking-rubbing-door-triage.ar.json, quiz q4 options
Problem: P21
Old text: "صرير غباري خافت يصدر عند تأرجح باب خزانة جاف بهدوء تام"
          "خدش رفيع فوق دهان داخلي لامع قديم قرب مصد الخشب"
          "ظهور شقوق لياسة مائلة جديدة بجانب حلق باب انغلق فجأة"
          "ضيق موسمي طفيف في باب حمام خشبي خلال الطقس الرطب"
New text: "باب يعلق فقط في الأيام الرطبة ثم يتحرر عند جفاف الغرفة"
          "برغي المفصلة العلوية يدور مرتخيًا عند رفع حافة الباب"
          "ظهور شقوق لياسة مائلة جديدة بجانب حلق باب انغلق فجأة"
          "طبقات دهان قديمة تحتك بطرف القفل بعد إعادة الطلاء مرات عدة"
Why: Same correction as S41.

### S43: carp-hinges-latches-strike-plates.en.json, quiz q2 options
Problem: P22
Old text: "Tightening a sagging top hinge often brings the latch right back"
          "Dry chalk permanently lubricates stiff internal brass lock springs"
          "Filing thin metal strike plates weakens hollow wall plaster anchors"
          "Loose top hinges automatically align whenever chalk hits the plate"
New text: "Tightening a sagging top hinge often brings the latch right back"
          "A chalk mark shows that the strike plate metal needs filing wider"
          "The latch spring loses tension whenever the door is closed softly"
          "A loose handle grub screw stops the latch from engaging the plate"
Why: Replaces impossible claims with plausible alternate diagnoses; answer stays at index 0.

### S44: carp-hinges-latches-strike-plates.ar.json, quiz q2 options
Problem: P22
Old text: "لأن شد المفصلة الهابطة يعيد اللسان غالبًا إلى موضعه مباشرة"
          "لأن الطباشير الجاف يشحّم نوابض القفل النحاسية الداخلية دائمًا"
          "لأن برد الصفيحة المعدنية يضعف مثبتات الجدار الجبسي المجوف"
          "لأن المفصلات المرتخية تعتدل تلقائيًا فور وصول الطباشير للصفيحة"
New text: "لأن شد المفصلة الهابطة يعيد اللسان غالبًا إلى موضعه مباشرة"
          "تشير علامة الطباشير إلى أن صفيحة القفل تحتاج إلى برد أوسع"
          "يفقد نابض اللسان قوته كلما أُغلق الباب بلطف"
          "ارتخاء برغي عنق المقبض يمنع اللسان من دخول الصفيحة"
Why: Same correction as S43.

### S45: carp-baseboards-casing-repair.en.json, quiz q1 options
Problem: P23
Old text: "Rigid wood filler absorbs bright floor wax until corners stain dark"
          "Flexible caulk replaces steel framing nails cleanly along long spans"
          "Elastic caulk stretches softly with seasonal movement without cracking"
          "Rigid filler refuses to dry indoors beside cool brick or concrete"
New text: "Flexible caulk dries harder than wood filler and sands to a glassy finish"
          "Flexible caulk can replace missing nails and hold the baseboard tight to the wall"
          "Elastic caulk stretches softly with seasonal movement without cracking"
          "Flexible caulk hides water stains better because it dries pure white"
Why: Replaces joke options with plausible caulk/filler beliefs; answer stays at index 2.

### S46: carp-baseboards-casing-repair.ar.json, quiz q1 options
Problem: P23
Old text: "لأن معجون الخشب يمتص شمع الأرضية حتى تسود الزوايا تمامًا"
          "لأن المعجون المرن يغني عن المسامير المعدنية على المسافات الطويلة"
          "لأن المعجون المرن يتمدد بلطف مع الحركة الموسمية دون أن يتشقق"
          "لأن معجون الخشب يرفض الجفاف داخل الغرف بجانب الطوب البارد"
New text: "يجف المعجون المرن أصلب من معجون الخشب ويُصنفر كالزجاج"
          "يستطيع المعجون المرن تعويض المسامير الناقصة وتثبيت النعل بالجدار"
          "لأن المعجون المرن يتمدد بلطف مع الحركة الموسمية دون أن يتشقق"
          "يخفي المعجون المرن آثار الماء أفضل لأنه يجف أبيض ناصعًا"
Why: Same correction as S45.

### S47: carp-wood-filling-veneer-repair.en.json, quiz q4 options
Problem: P24
Old text: "Gentle steam automatically levels peeling contact glue perfectly flat"
          "Heat and moisture can loosen glue further and curl thin veneer worse"
          "Cold steel soleplates seal porous MDF edges tightly against spills"
          "Steam washes old dark wax stains straight into deep solid oak cores"
New text: "The glue under the veneer levels out into a smooth hard sheet when heated"
          "Heat and moisture can loosen glue further and curl thin veneer worse"
          "The iron seals the veneer edge so it can never lift again"
          "Steam raises crushed fibres back up through glued veneer without harm"
Why: Replaces absurd effects with plausible steam/veneer misconceptions; answer stays at index 1.

### S48: carp-wood-filling-veneer-repair.ar.json, quiz q4 options
Problem: P24
Old text: "يسوّي البخار اللطيف الغراء المنفصل تلقائيًا ليصبح مسطحًا تمامًا"
          "قد ترخي الحرارة والرطوبة الغراء أكثر وتزيد التفاف القشرة"
          "تغلق قاعدة المكواة الفولاذية حواف إم دي إف المسامية ضد السوائل"
          "يغسل البخار بقع الشمع الداكنة مباشرة نحو قلب البلوط الصلب"
New text: "يتسطح الغراء تحت القشرة طبقة صلبة ناعمة عند تسخينه"
          "قد ترخي الحرارة والرطوبة الغراء أكثر وتزيد التفاف القشرة"
          "تكوي المكواة حافة القشرة فتغلقها فلا تنفصل مرة أخرى"
          "يرفع البخار الألياف المضغوطة عبر القشرة الملصقة دون ضرر"
Why: Same correction as S47.

### S49: carp-applying-finishes-evenly.en.json, quiz q1 options
Problem: P25
Old text: "Shaking seals thin tin lids shut so metal rims bend while opening"
          "Flat wooden sticks absorb harmful indoor dampness straight from resin"
          "Rapid shaking thickens clear coats until synthetic brushes turn brittle"
          "Shaking whips fine air bubbles that dry visibly inside smooth coats"
New text: "Shaking mixes air into the finish so the colour turns cloudy when brushed"
          "Shaking warms the varnish so it skins over before the brush reaches the wood"
          "Stirring with a flat stick leaves streaks of pigment across the surface"
          "Shaking whips fine air bubbles that dry visibly inside smooth coats"
Why: Replaces impossible effects with plausible finishing misconceptions; answer stays at index 3.

### S50: carp-applying-finishes-evenly.ar.json, quiz q1 options
Problem: P25
Old text: "لأن الرج يغلق غطاء العبوة بإحكام فيعوج الإطار المعدني أثناء الفتح"
          "لأن العصا الخشبية تمتص الرطوبة الضارة مباشرة من سائل الراتينج"
          "لأن الرج السريع يكثّف الطلاء الشفاف حتى تقسو الفرش الصناعية"
          "لأن الرج يدخل فقاعات هواء دقيقة تجف ظاهرة داخل الطبقة الملساء"
New text: "رجّ العبوة يخلط الهواء بالطلاء فيبهت لونه عند الفرش"
          "رجّ العبوة يسخّن الورنيش فيتجلد قبل وصول الفرشاة إلى الخشب"
          "التحريك بعصا مسطحة يترك خطوطًا من الصبغة على السطح"
          "لأن الرج يدخل فقاعات هواء دقيقة تجف ظاهرة داخل الطبقة الملساء"
Why: Same correction as S49.

### S51: carp-applying-finishes-evenly.en.json, quiz q3 options
Problem: P25
Old text: "Re-brushing repeatedly back across a partially tacky drying edge"
          "Maintaining one smooth wet edge straight along long grain lines"
          "Stirring gently from the bottom corner before tipping the brush"
          "Checking fresh sheen steadily beneath low angled window daylight"
New text: "Re-brushing repeatedly back across a partially tacky drying edge"
          "Overloading the brush so finish sags down vertical corners"
          "Shaking the tin so bubbles rise and dry inside the film"
          "Brushing in a cold damp room so the film dries cloudy"
Why: All options are now plausible finish mistakes, matching fault to cause; answer stays at index 0.

### S52: carp-applying-finishes-evenly.ar.json, quiz q3 options
Problem: P25
Old text: "إعادة التمرير المتكرر بالفرشاة فوق حافة شبه جافة بدأت تتماسك"
          "الحفاظ على حافة رطبة ناعمة متصلة بمحاذاة خطوط الألياف الطويلة"
          "التحريك الهادئ من قاع العبوة قبل غمس طرف الفرشاة الخفيف فقط"
          "فحص اللمعة الجديدة باستمرار تحت إضاءة نافذة نهارية مائلة منخفضة"
New text: "إعادة التمرير المتكرر بالفرشاة فوق حافة شبه جافة بدأت تتماسك"
          "تحميل الفرشاة أكثر من اللازم فيسيل الطلاء على الجوانب الرأسية"
          "رجّ العبوة فتتصاعد فقاعات تجف داخل الطبقة"
          "الدهن في غرفة باردة رطبة فتجف الطبقة غائمة"
Why: Same correction as S51.

### S53: carp-deck-pergola-visual-care.en.json, quiz q4 options
Problem: P26
Old text: "Dry autumn leaves collecting lightly along one outer stair gap"
          "Chalky faded honey colour across an east-facing garden bench"
          "Soft spongy pergola post bases or swaying deck ledger attachments"
          "A clean metal bracket showing tiny harmless specks on its washer"
New text: "Greyed, slightly furry grain across the sun-facing deck boards"
          "Several screw heads standing slightly proud along the walking boards"
          "Soft spongy pergola post bases or swaying deck ledger attachments"
          "Light surface rust on a steel post bracket near the ground"
Why: All options are now real findings from the lesson; only the structural one is a stop-use red flag; answer stays at index 2.

### S54: carp-deck-pergola-visual-care.ar.json, quiz q4 options
Problem: P26
Old text: "تجمع أوراق خريف جافة بخفة على طول أحد فواصل الدرج الخارجي"
          "بهتان طباشيري خفيف في لون مقعد حديقة يواجه شمس الصباح"
          "قواعد أعمدة برجولة طرية إسفنجية أو حركة بعوارض الربط بالجدار"
          "ظهور نقاط سطحية ضئيلة غير مؤثرة فوق حلقة دعامة معدنية نظيفة"
New text: "ألياف رمادية وخشنة قليلًا على الألواح المواجهة للشمس"
          "بروز طفيف لرؤوس عدة براغٍ على ألواح المشي"
          "قواعد أعمدة برجولة طرية إسفنجية أو حركة بعوارض الربط بالجدار"
          "صدأ سطحي خفيف على دعامة عمود فولاذية قرب الأرض"
Why: Same correction as S53.

### S55: carp-sanding-prep-basics.en.json, order block picture brief (step 2)
Problem: P27
Old text: "Close angled view of an adult gloved or bare clean hand moving a flat wooden sanding block wrapped with beige abrasive paper straight along the grain of a smooth pale timber board clamped to a workbench, faint pencil lines visible, natural light."
New text: "Close angled view of an adult wearing clear wrap-around safety glasses and a snug dust respirator, bare clean hands guiding a flat sanding block wrapped in beige abrasive paper straight along the grain of a pale timber board clamped to a workbench, faint pencil lines visible, natural light."
Why: Makes the hand state exact and shows the PPE the lesson requires for sanding.

### S56: carp-sanding-prep-basics.ar.json, order block picture brief (step 2)
Problem: P27
Old text: "لقطة قريبة مائلة ليد شخص تحرّك كتلة صنفرة خشبية مسطحة ملفوفة بورق صنفرة فاتح باستقامة مع اتجاه ألياف لوح خشبي مثبت بمشابك على طاولة عمل، مع علامات قلم رصاص خفيفة في ضوء النهار."
New text: "لقطة قريبة مائلة لشخص بالغ يرتدي نظارات سلامة شفافة جانبية وكمامة غبار محكمة، بيدين نظيفتين عاريتين يوجّه كتلة صنفرة مسطحة ملفوفة بورق صنفرة فاتح باستقامة مع اتجاه ألياف لوح خشبي فاتح مثبت بمشابك على طاولة عمل، مع علامات قلم رصاص خفيفة في ضوء النهار."
Why: Same correction as S55.

### S57: carp-applying-finishes-evenly.en.json, order block picture brief (step 3)
Problem: P28
Old text: "Close angled view of a clean adult hand drawing a smooth flat synthetic bristle brush lightly along the straight grain of a pale sanded timber shelf laying on padded blocks, thin wet clear coat catching soft window daylight, clean uncluttered bench."
New text: "Close angled view of a clean adult hand wearing a thin nitrile glove drawing a flat synthetic bristle brush lightly along the straight grain of a pale sanded timber shelf resting on padded blocks, thin wet clear coat catching soft window daylight, clean uncluttered bench."
Why: Shows the glove protection the lesson tells the learner to wear when applying finishes.

### S58: carp-applying-finishes-evenly.ar.json, order block picture brief (step 3)
Problem: P28
Old text: "لقطة قريبة مائلة ليد تمرّر فرشاة مسطحة نظيفة برفق على طول ألياف رف خشبي فاتح مصنفر موضوع فوق كتل مرفوعة مع لمعان خفيف لطبقة شفافة رقيقة في ضوء نافذة طبيعي هادئ."
New text: "لقطة قريبة مائلة ليد ترتدي قفازًا نتريليًا رقيقًا تمرّر فرشاة مسطحة نظيفة برفق على طول ألياف رف خشبي فاتح مصنفر موضوع فوق كتل مرفوعة مع لمعان خفيف لطبقة شفافة رقيقة في ضوء نافذة طبيعي هادئ."
Why: Same correction as S57.

### S59: carp-wood-finishes-overview.en.json, text 1 first sentence
Problem: P29
Old text: "Penetrating finishes—such as tung oil, boiled linseed oil, hardwax oil, and paste wax—soak into open wood fibres and dry inside the grain rather than forming a thick plastic sheet on top."
New text: "Penetrating finishes—such as tung oil, boiled linseed oil, and hardwax oil—soak into open wood fibres and cure inside the grain, while paste wax forms only a thin protective surface film rather than a thick plastic sheet."
Why: Paste wax is a surface film, not a penetrating drying oil.

### S60: carp-wood-finishes-overview.ar.json, text 1 first sentence
Problem: P29
Old text: "تتشرب التشطيبات النافذة—مثل زيت التونج وزيت بذر الكتان المغلي وشمع الزيت الصلب—داخل مسام الخشب وتجف داخل الألياف بدل تكوين قشرة بلاستيكية سميكة على السطح."
New text: "تتشرب التشطيبات النافذة—مثل زيت التونج وزيت بذر الكتان المغلي وزيت الشمع الصلب—داخل مسام الخشب وتجف داخل الألياف، بينما لا يشكّل شمع المعجون إلا طبقة رقيقة على السطح بدل قشرة بلاستيكية سميكة."
Why: Restores the missing paste-wax item and states its surface-film role correctly.

### S61: carp-wood-finishes-overview.en.json, text 2 second sentence
Problem: P30
Old text: "Water-based finishes smell milder, dry faster, and clean with soap and water; oil-based and solvent products need strong cross-ventilation and matching mineral spirits."
New text: "Water-based finishes smell milder, dry faster, and clean with soap and water; oil-based and solvent products need strong cross-ventilation and the matching cleanup solvent named on the tin—mineral spirits for many oils and alcohol for shellac."
Why: Shellac is an alcohol-based finish, not a mineral-spirits finish; Wikipedia Shellac confirms it is dissolved in alcohol.

### S62: carp-wood-finishes-overview.ar.json, text 2 second sentence
Problem: P30
Old text: "المنتجات المائية أخف رائحة وأسرع جفافًا وتُنظف بالماء والصابون، أما الزيتية والمذيبة فتحتاج تهوية متقاطعة قوية ومذيبات مطابقة."
New text: "المنتجات المائية أخف رائحة وأسرع جفافًا وتُنظف بالماء والصابون، أما الزيتية والمذيبة فتحتاج تهوية متقاطعة قوية والمذيب المطابق المذكور على العبوة—كروح المعدن لمعظم الزيوت والكحول للّك."
Why: Same correction as S61.

### S63: carp-measuring-marking-basics.en.json, exercise step 4
Problem: P31
Old text: "If you own a try square, gently test it on a straight smooth table edge by drawing a light removable pencil line, flipping it over, and checking whether a second line stays parallel, then erase the mark."
New text: "If you own a try square, gently test it on the straight smooth edge of an inconspicuous scrap board by drawing a light removable pencil line, flipping it over, and checking whether a second line stays parallel, then erase the mark."
Why: Aligns the step with the safety note (scrap board, not table edge) and keeps the erase instruction.

### S64: carp-measuring-marking-basics.ar.json, exercise step 4
Problem: P31
Old text: "إذا كان لديك ميزان زاوية فجرّبه بلطف على حافة مستقيمة غير مرئية من لوح تجريبي برسم خط خفيف ثم قلبه ورسم خط ثانٍ لملاحظة التوازي."
New text: "إذا كان لديك ميزان زاوية فجرّبه بلطف على حافة مستقيمة ملساء لقطعة خشب غير ظاهرة أو فضلة مطمورة برسم خط خفيف قابل للمسح ثم قلبه ورسم خط ثانٍ بجانبه؛ وتحقق من بقاء الخطين متوازيين ثم امسح العلامة."
Why: Fixes the "invisible edge" mistranslation and restores the missing erase instruction.

### S65: carp-flat-square-straight-checks.ar.json, text 2 first paragraph
Problem: P32
Old text: "ضع مسطرة مستقيمة موثوقة أو ميزان ماء طويلًا قطريًا فوق الوجه وعرضيًا عبر الألياف وراقب أي تسرب ضوء تحتها."
New text: "ضع مسطرة مستقيمة موثوقة أو ميزان ماء طويلًا قطريًا فوق الوجه وعلى امتداد الحواف وراقب أي تسرب ضوء تحتها."
Why: Brings the Arabic back to the English instruction ("diagonally across panel faces and along edges").

### S66: carp-outdoor-wood-planters-intro.ar.json, text 2 first paragraph
Problem: P33
Old text: "واحمِ الجدران الداخلية ببطانة متينة مثقوبة بدقة فوق الفواصل حتى يخرج الماء الزائد ولا يتحول الصندوق إلى مستنقع."
New text: "واحمِ الجدران الداخلية ببطانة متينة متنفّسة أو مانعة للماء مثقوبة بدقة فوق الفواصل حتى يخرج الماء الزائد ولا يتحول الصندوق إلى مستنقع."
Why: Restores the English qualifier "breathable or waterproof".

### S67: carp-wood-filling-veneer-repair.ar.json, text 1 second paragraph
Problem: P34
Old text: "أما المعجون الزيتي الطري وأقلام الشمع الملوّنة فلا تُصنفر بقوة؛ بل تُستخدم بعد التشطيب لإخفاء ثقوب الدبابيس الصغيرة والخدوش الطفيفة دون إتلاف الورنيش المحيط."
New text: "أما المعجون الزيتي الطري وأقلام الشمع الملوّنة فلا تتصلب لصنفرة قوية؛ بل تُستخدم بعد التشطيب لإخفاء ثقوب الدبابيس الصغيرة والخدوش الطفيفة دون إتلاف الورنيش المحيط."
Why: Mirrors the English reason (they do not harden for heavy sanding).

### S68: carp-applying-finishes-evenly.en.json, text 2 second paragraph
Problem: P35
Old text: "Lightly de-nib fully cured clear coats along the grain with fine abrasive paper before wiping dust and applying the next thin coat."
New text: "Once a clear coat has dried hard enough to sand according to the tin, lightly de-nib it along the grain with fine abrasive paper, then wipe off the dust before applying the next thin coat."
Why: Between-coat de-nibbing follows the label's sanding/recoat readiness, not necessarily "full cure".

### S69: carp-applying-finishes-evenly.ar.json, text 2 second paragraph
Problem: P35
Old text: "وعند تعدد الطبقات مرّر صنفرة ناعمة جدًا بعد الجفاف الكامل لإزالة حبيبات الغبار قبل الطبقة التالية."
New text: "وعند تعدد الطبقات، وبعد أن تجف الطبقة بما يكفي للصنفرة وفق تعليمات العبوة، مرّر صنفرة ناعمة جدًا مع الألياف لإزالة حبيبات الغبار ثم امسح الغبار قبل الطبقة التالية."
Why: Same correction as S68.

### S70: carp-screws-nails-anchors-glue.en.json, text 1 first paragraph
Problem: P36
Old text: "nails flex more easily under sideways shear, making them common on trim, backing panels, and framing hidden behind shear loads."
New text: "nails flex more easily under sideways shear, making them common on trim, backing panels, and sheathing nailed over framing."
Why: Replaces unclear/broken phrase with plain carpentry wording.

### S71: carp-sticking-rubbing-door-triage.en.json, text 1 first paragraph
Problem: P37
Old text: "creates a unmistakable wedge"
New text: "creates an unmistakable wedge"
Why: Fixes the grammar typo.

### S72: carp-measuring-marking-basics.en.json, text 1 first paragraph
Problem: addition A1
Old text: "Check the hook for bent corners or stiff rivets before trusting it, and avoid letting the blade slam wildly back into its housing."
New text: "Check the hook for bent corners or stiff rivets before trusting it, and avoid letting the blade slam wildly back into its housing. Retire any tape blade that is kinked, creased, or dented, because a bent blade gives a false reading along its whole length."
Why: Adds a common beginner check that protects measurement accuracy.

### S73: carp-measuring-marking-basics.ar.json, text 1 first paragraph
Problem: addition A1
Old text: "تفحّص الخطاف بحثًا عن انحناء أو تصلب في المسامير قبل الاعتماد عليه، وتجنب ترك الشريط ينسحب بعنف داخل علبته."
New text: "تفحّص الخطاف بحثًا عن انحناء أو تصلب في المسامير قبل الاعتماد عليه، وتجنب ترك الشريط ينسحب بعنف داخل علبته. واستبعد أي شريط قياس مثني أو مجعّد أو منبعج، لأن النصل المعوج يعطي قراءة خاطئة على طوله كله."
Why: Same addition as S72.

### S74: carp-wood-filling-veneer-repair.en.json, text 1 first paragraph
Problem: addition A2
Old text: "Read the tin carefully before expecting stained wood to blend invisibly."
New text: "Read the tin carefully before expecting stained wood to blend invisibly. Test any filler or wax stick on an inconspicuous offcut first, because the patch often takes stain or sheen differently from the surrounding wood."
Why: Adds the missing test-on-scrap step already implied in the quiz explanation.

### S75: carp-wood-filling-veneer-repair.ar.json, text 1 first paragraph
Problem: addition A2
Old text: "اقرأ العبوة جيدًا قبل توقع اندماجه مع الخشب المصبوغ."
New text: "اقرأ العبوة جيدًا قبل توقع اندماجه مع الخشب المصبوغ. وجرّب أي معجون أو قلم شمع أولًا على قطعة خشب خفية، لأن موضع المعالجة قد يمتص الصبغة أو اللمعة بشكل مختلف عن الخشب المحيط."
Why: Same addition as S74.
