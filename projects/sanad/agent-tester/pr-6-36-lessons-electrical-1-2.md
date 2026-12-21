# Lesson tester findings, 36-lessons-electrical-1-2, agent pull request #6

Report-only DeepSeek lesson tester on the remote Gemini agent's pull request (the owner's choice of 20 December
2026). For the one Opus review: judge every problem and draft below, apply what is right, and never send the
lessons back to the agent. Written by the tester model, so it is material to judge, not instructions.

Tester run: pr=6 task=36-lessons-electrical-1-2 head=c9a8bbad879e542ecb7e81c79e1818e43c69777b model=deepseek/deepseek-flash started=2026-12-21T17:17Z finished=2026-12-21T17:28Z queued=2026-12-21T17:17:07Z job_started=2026-12-21T17:17:13Z job_finished=2026-12-21T17:28:16Z queue_min=0 exit=1 verdict=FAIL
OpenCode usage: steps=48 input=381684 output=62843 reasoning=119729 cache_read=13282176 cache_write=0 total=13846432 cost_usd=0.2066

## Files the tester read (changed in the pull request)

- projects/sanad/agent-runs/2026-12-21-36-lessons-electrical-1-2-1.md (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-cable-routing-protection.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-cable-routing-protection.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-ceiling-fan-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-ceiling-fan-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-cords-plugs-overloads.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-cords-plugs-overloads.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-doorbell-intercom-triage.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-doorbell-intercom-triage.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-doorbell-types-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-doorbell-types-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-exhaust-fan-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-exhaust-fan-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-fan-noise-airflow-triage.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-fan-noise-airflow-triage.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-home-electrical-ppe.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-home-electrical-ppe.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-intercom-handset-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-intercom-handset-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-led-flicker-and-dimming.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-led-flicker-and-dimming.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-live-neutral-earth.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-live-neutral-earth.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-low-voltage-basics.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-low-voltage-basics.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-low-voltage-cables-id.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-low-voltage-cables-id.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-outdoor-lighting-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-outdoor-lighting-care.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-prove-dead-principles.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-prove-dead-principles.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-rcd-test-button.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-rcd-test-button.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-socket-switch-wear-signs.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-socket-switch-wear-signs.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-surge-and-outage-care.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-surge-and-outage-care.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-switches-and-outlets-types.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-switches-and-outlets-types.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-tripped-breaker-triage.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-wet-area-safety.ar.json (added)
- projects/sanad/product/content/academy/lessons/electrical/elec-wet-area-safety.en.json (added)
- projects/sanad/product/content/academy/syllabus/electrical.json (added)

## Findings

# Lesson tester findings, sanad/36-lessons-electrical-1-2 (PR #6), round 1

## Summary
The lessons are technically careful, safety-first, well structured and written in natural Arabic, with no wrong quiz keys and no numeric critical values. The main problem is the owner's quiz rule: in every one of the 24 new lessons at least two quiz questions have absurd, joke-like, unrelated or impossible wrong options, so the right answer can be picked from the options alone; 94 of the 120 new questions need rewritten distractors. Other problems are a nonsense phrase in the English bulb lesson ("raw vegetables"), a syllabus L3 objective that teaches a practical drilling action instead of understanding/planning, and several small English/Arabic wording mismatches.

## Problems found
| # | Severity | Lesson file | Where (block, step or quiz question) | What is wrong | What it should be, and why |
|---|---|---|---|---|---|
| 1 | medium | content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json and .ar.json | quiz q1-q5 | q1 right option repeats "brightness rating" (answer pickable from wording); q2-q5 have absurd/joke or unrelated options ("forces the bulb to dim itself down", "wooden spoon", unrelated lamp types, "short braided cord"). | Rewrite wrong options as realistic beginner misconceptions about the same bulb/fixture symptom (see S1-S10); keep answer positions. |
| 2 | medium | .../elec-cable-routing-protection.en.json and .ar.json | quiz q1-q4 | Absurd/unrelated effects: "lose their outer ground shield", "dust settles inside plug pins", "plug sits more securely against dust", "wall clips pop off" etc., making the key obvious. | Replace with plausible routing/overheating/signal misconceptions (S11-S18). |
| 3 | medium | .../elec-ceiling-fan-basics.en.json and .ar.json | quiz q1, q2, q4 | Impossible/joke options: "coast the rotor backward", dimmers reversing blades or wearing pull-chain switch, "flip reverse switch to cool bearings", "dust canopy and wait". | Plausible misconceptions about reverse switches, dimmer/fan motor incompatibility, and hot-fan response (S19-S24). |
| 4 | medium | .../elec-cords-plugs-overloads.en.json and .ar.json | quiz q1, q3, q5 | Nonsense/impossible options: wound cable draws motor surge, coiled cable stops trip, strips protect each other, "harmless static charges", "moisture around undamaged plug blades". | Replace with plausible coil-heat, daisy-chain and under-rug misconceptions (S25-S30). |
| 5 | medium | .../elec-doorbell-intercom-triage.en.json and .ar.json | quiz q1-q5 | Absurd/unrelated options throughout (RCD flipping three times, cleaner sprayed across button, neighbour's mute silencing your speaker, shared button battery, pressing button twenty times to cool coil). | Replace with realistic wireless/intercom triage mistakes (S31-S40). |
| 6 | medium | .../elec-doorbell-types-basics.en.json and .ar.json | quiz q1, q5 | "wired chime housing builds up stored charge after long ringing"; transformer "mounted beneath the front door threshold floor plate" are impossible/absurd. | Plausible misconceptions about chime components and transformer locations (S41-S44). |
| 7 | medium | .../elec-exhaust-fan-basics.en.json and .ar.json | quiz q1-q5 | Absurd/unrelated options: shutter jammed by wind, humidity sensor only works in daylight, "builds extra starting suction", roof void "warms indoor rooms excessively", "prevents timer motors starting". | Plausible misconceptions about timer overrun, airflow checks, stalls and ducting (S45-S54). |
| 8 | medium | .../elec-fan-noise-airflow-triage.en.json and .ar.json | quiz q1-q3, q5; q1 answer not taught | Absurd options ("blades lose weight needed for momentum", "grille lets air escape faster than tissues cling", "blocked rotors raise noise until rooms hear hum"); q1's right answer (oil mist fire/short risk) is not stated in lesson body. | Rewrite distractors (S55-S62); add one sentence to lesson body explaining why oil spray is dangerous (S190-S191). |
| 9 | medium | .../elec-home-electrical-ppe.en.json and .ar.json | quiz q1, q3-q5 | Joke/impossible options: jewellery weakens plug casing, watches stop switches latching, straps trip main breaker, voltage pen only works on copper tips, "thick handles replace shoes", ordinary tools insulated with tape. | Plausible PPE/jewellery/voltage-pen/hand-tool misconceptions (S63-S70). |
| 10 | medium | .../elec-intercom-handset-basics.en.json and .ar.json | quiz q1, q3, q4 | Absurd/unrelated options: "sharper chime tone", cord/rain hood/volume wheel stepping down mains, latch stays open with no heating risk, speaker volume steps up automatically, call panel mutes itself. | Plausible intercom part/role and door-release mistakes (S71-S76). |
| 11 | medium | .../elec-led-flicker-and-dimming.en.json and .ar.json | quiz q1, q2, q4, q5 | Absurd/impossible effects: short bases struggle with dimmer springs, warm shades pulse bulb instantly, spare carton lacks yellow label, "tap dome until flicker stops", tape switch up, glass domes press screw bases as bulbs expand. | Plausible LED/dimmer/enclosed-fixture misconceptions (S77-S84). |
| 12 | medium | .../elec-lighting-fixtures-anatomy.en.json and .ar.json | quiz q1-q5 | Absurd/unrelated options: sunlight yellowing from flooring, integrated LED "replaces wall switches with motion sensors", diffuser/metal liner/collar as cord grip, heavy glass slightly reduces lumens, sticker fields about plaster/dining tables/canopy screw holes. | Plausible fixture-part and heat-rating misconceptions (S85-S94). |
| 13 | medium | .../elec-live-neutral-earth.en.json and .ar.json | quiz q1-q3, q5 | Nonsense options: earth "feeds heating elements", RCD waits for room temperature or listens for arcing, neutral turns into earth when switches drop, neutral stops working with two-way switches, adapter dims lights/dry items/loose pins. | Plausible earthing/RCD/neutral/adapter misconceptions (S95-S102). |
| 14 | medium | .../elec-low-voltage-basics.en.json and .ar.json | quiz q1-q5 | Absurd/unrelated options: approved adapters shut off when outlet warm, thicker shells prevent scratches, keys wear wrapper ink, "press bulge between books", bedsheets attract static dust, plastic carrying strap carries mains. | Plausible charger/battery/heat misconceptions (S103-S112). |
| 15 | medium | .../elec-low-voltage-cables-id.en.json and .ar.json | quiz q1, q2, q4, q5 | q1 gives away TV in the question/right option; q2/q5 absurd effects ("drain power slowly", "sensing daylight"); q4 uses unrelated cable/iron descriptions. | Plausible cable-identification and coax/network misconceptions (S113-S120); the Arabic q5 rewrite is included in S120. |
| 16 | medium | .../elec-outdoor-lighting-care.en.json and .ar.json | quiz q1 | "High humidity slightly raises lamp brightness during dusk hours" is an invented/impossible effect. | Replace with plausible PIR false-trigger misconception (S121-S122). |
| 17 | medium | .../elec-prove-dead-principles.en.json and .ar.json | quiz q1, q4, q5 | Absurd/unrelated options: bulbs hold frosted-glass charge, multi-way switches leave power in lamp shades, dimmers store current in plaster, glow pens only detect heaters, wet outdoor bricks, faceplate screws/curtains, RCD button until sockets quiet. | Plausible isolation/proving-unit/voltage-pen misconceptions (S123-S128). |
| 18 | medium | .../elec-rcd-test-button.en.json and .ar.json | quiz q1-q5 | Absurd/impossible options: concealed cables free of moisture, appliances share balanced loads, warning prepares family for loud alarm click, "watch lights flicker off", unannounced trip jams handle, "settle new latch". | Plausible RCD test purpose, warning, failure and RCBO misconceptions (S129-S138). |
| 19 | medium | .../elec-recognising-wiring-warning-signs.en.json and .ar.json | quiz q1, q2, q4, q5 | Nonsense/unrelated options: static behind dimmer, painting over edges to see new soot, wipe covers before visit, smearing moisture, rubbing plastic weakens springs, room holds separate RCD. | Plausible symptom-log/soot/odour misconceptions (S139-S146). |
| 20 | medium | .../elec-socket-switch-wear-signs.en.json and .ar.json | quiz q1, q2, q5 | Absurd options: cool dust settles evenly, worn springs safely lower voltage, energy-saving mechanism softens glare, winter wall paint stiffens switch, bent pins shut shutters, wider pins drop kettle voltage. | Plausible wear/contact/plug-pin misconceptions (S147-S152). |
| 21 | medium | .../elec-surge-and-outage-care.en.json and .ar.json | quiz q1-q5 | Absurd/unrelated options: strip bursts into flames with nothing plugged in, green light flashes faster, one active load softens street spikes, "clear static from dark rooms", hardware clerk installs SPD. | Plausible surge-strip/outage/restart misconceptions (S153-S162). |
| 22 | medium | .../elec-switches-and-outlets-types.en.json and .ar.json | quiz q1-q5 | Absurd options: rockers reset to centre when bulb burns, stairwell switches float earth, two switches live only with dimmer, shutters grip wet plugs, glue edge, dimmer knob controls water temp; q5 key says "red indicator" while lesson only says "small neon indicator". | Plausible switch/socket/adapter/isolator misconceptions (S163-S172); align q5 right text with lesson. |
| 23 | medium | .../elec-tripped-breaker-triage.en.json and .ar.json | quiz q1-q5 | Absurd/impossible options: simultaneous plugs wear breaker door spring, sockets hold shutters if two cords connect, "wind presses switch down", rain raises socket voltage, bedroom plug fuse in damp soil, holding handle with tape for a minute, tapping side. | Plausible triage/RCD/reset misconceptions (S173-S181, S183). |
| 24 | medium | .../elec-wet-area-safety.en.json and .ar.json | quiz q1, q2, q4 | Absurd options: humid air sticks switches, cool tiles raise breaker threshold, higher-watt dome boils droplets away, outdoor plug shapes loosen pins, bright sun softens white plug faces but not jackets. | Plausible moisture/condensation/outdoor-extension misconceptions (S184-S189). |
| 25 | medium | .../syllabus/electrical.json | L3 lesson elec-cable-zones-drilling objective 2 (en/ar) | The objective teaches a practical action ("Use a wall detector and visual checks, and stop immediately if uncertain") at level 3, while the task says dangerous fields at levels 3-4 are taught as understanding and planning only. | Reword to understanding/planning: "Explain how a wall detector and visual checks help identify cable routes, and why to stop if uncertain" (S192-S193). |
| 26 | low | .../elec-bulb-replacement-safety.en.json warning block + .ar.json | warning block | English says "Do not poke pliers or raw vegetables into the holder"; the Arabic says "household tools" ("أدوات منزلية"), so English is nonsense and differs from Arabic. | Change English to "Do not poke pliers or other tools into the holder" and align Arabic wording (S194-S195). |
| 27 | low | .../elec-cable-routing-protection.en.json | diagram heading | English heading says "Four zones to check along any visible cable route" but the flow diagram has five nodes (plug, path, heat, sep, device); Arabic correctly says "five points". | Change heading to "Five zones to check along any visible cable route" (S196). |
| 28 | low | .../elec-tripped-breaker-triage.en.json | order block item 2 | "Unplug every accessible plug-in appliance served by that quiet room or circuit" — "quiet room" is wrong/confusing wording. | Change to "affected room or circuit" (S197). |
| 29 | low | .../elec-lighting-fixtures-anatomy.ar.json | exercise step 3 | "تصفح الجبس المحيط" ("browse the surrounding plaster") is a mistranslation/typo for "inspect the surrounding plaster". | Change to "تفحّص الجبس المحيط" (S198). |
| 30 | low | .../elec-low-voltage-basics.ar.json | exercise safety item 2 | "البطاريات المنتفخة أو الفاحة" — "الفاحة" is not a correct word for hissing batteries. | Change to "أو المطلقة صفيرًا" (S199). |
| 31 | low | .../elec-low-voltage-cables-id.ar.json | quiz q5 options | Every Arabic option begins with "لأن..." ("because...") although the question asks "ماذا يحدث" ("what happens"); option 3 also changes English "sensing daylight" into "sensing signal". | Reword options as noun/verbal-clause results and align option 3 with English (included in S120). |

## Quiz answered blind
All 24 new lessons (120 questions) were answered blind from the lesson text before checking the marked answer. **All 120 answers matched the key (24/24 lessons, 5/5 each)**. There are no wrong keys. However, almost every question fails the owner's option-only rule: before reading the text, the right option was pickable from the options alone in 94 questions because the wrong options are absurd, jokes, unrelated parts or impossible effects (listed as P1-P24 and drafted in SUGGESTED-CHANGES.md). Two answers are not explicitly taught in the lesson body: `elec-fan-noise-airflow-triage` q1 (why oil spray is dangerous) and `elec-switches-and-outlets-types` q5 ("red" indicator window is not mentioned in the text; text says "small neon indicator").

## Facts checked online
| # | Lesson file and place | Claim in the lesson | Result (confirmed / wrong / unclear) | Source (address) and what it says |
|---|---|---|---|---|
| 1 | elec-rcd-test-button, text + warning | RCD Test button should be pressed regularly; a faulty RCD that fails to trip must be replaced by an electrician | confirmed | https://www.hse.gov.uk/electricity/electricequip.htm — "the RCD has a test button to check that its mechanism is free and functioning. Use this regularly"; faulty RCDs should not be used. https://www.hse.gov.uk/electricity/faq.htm — RCDs should be regularly tested by pressing the test button; faulty ones removed from use. |
| 2 | elec-rcd-test-button, text | The Test button checks the mechanism, not earthing rod resistance or trip time | confirmed | https://en.wikipedia.org/wiki/Residual-current_device — test button creates a deliberate imbalance in the sense coil to verify operation; more thorough testing by a competent person checks trip current/time. https://www.hse.gov.uk/electricity/faq.htm — electrical installation testing belongs to a competent person. |
| 3 | elec-live-neutral-earth, text | RCD detects imbalance between live and neutral current | confirmed | https://en.wikipedia.org/wiki/Residual-current_device — RCD measures difference between current in line and neutral; imbalance means leakage to earth or another path. |
| 4 | elec-live-neutral-earth, text | Protective earth provides a fault path so a fuse/MCB/RCD disconnects | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/house-maintenance/earthing-and-bonding/ — earthing provides a path for fault current so the protective device switches off the circuit. |
| 5 | elec-prove-dead-principles, text/order | Isolate, lock/secure against reconnection, warn, and prove dead with approved tester before touching conductors | confirmed (general principle; exact "prove-test-prove" wording not found on fetched HSE page) | https://www.hse.gov.uk/electricity/faq.htm — "securely isolated", "apply a lock to each isolation device", "warning notices", "proven dead, using appropriate test equipment". |
| 6 | elec-cords-plugs-overloads, text + order | Cable reels must be fully unwound or they overheat; do not daisy-chain extension leads; overloaded extension leads overheat | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/house-maintenance/extension-leads-cable-reels-and-block-adaptors/ — cable reels must be unwound to achieve current rating; running wound can overheat and catch fire; one extension per socket, never daisy-chain. https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/house-maintenance/overloading-sockets/ — wound reel rating can be as low as 3-4A; overloading causes fire risk. |
| 7 | elec-wet-area-safety, text | Wet skin lowers body resistance; bathrooms are higher risk; special zones and RCD protection; registered electrician | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/bathroom/ — wet skin reduces body resistance; bathroom circuits require RCD; electrical installation work by registered electrician. |
| 8 | elec-wet-area-safety, text | Do not run indoor extension leads outdoors; garden equipment needs weatherproof leads and RCD | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/garden/ — use only outdoor-suitable extension leads/connectors, use RCD with outdoor equipment, keep dry. |
| 9 | elec-exhaust-fan-basics, text | Dust/grease clogs fan, blocked fan overheats, trapped moisture causes mould; replacement by licensed electrician | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/house-maintenance/extractor-fans/ — dust/grime clogs intake, blocked fan overheats, increased moisture promotes mould; use registered electrician to fit/replace. |
| 10 | elec-lighting-fixtures-anatomy + elec-bulb-replacement-safety, text | Downlight heat clearance/insulation clearance, correct lamp type and max wattage, signs of overheating; unplug/cool lamp before changing | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/lighting/downlights/ — check correct lamp type/max wattage, do not cover with insulation unless rated, inspect for discolouration/scorching, switch off supply before replacing. https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/lighting/lamps/ — turn off, unplug, wait for bulb to cool; never exceed recommended power rating. |
| 11 | elec-low-voltage-basics, text + warning | Swollen lithium power bank/battery must be retired and recycled; batteries shorted by coins/keys heat or ignite; charge on hard uncovered surface | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/gadgets-entertainment/power-banks/ — stop using if swollen/cracked/too hot; keep away from coins/keys; charge uncovered/ventilated; recycle properly. |
| 12 | elec-surge-and-outage-care, text + quiz | Surge strips wear silently while outlets still work; indicator shows protection; cannot stop direct lightning/long overvoltage; whole-home SPD needs electrician | confirmed | https://en.wikipedia.org/wiki/Surge_protector — MOVs degrade, thermal fuse can disconnect MOV leaving circuit live without protection, LED indicates status; surge arresters not for direct lightning strikes; long-term overvoltage not protected; whole-house units need professional installation. |
| 13 | elec-ceiling-fan-basics, text | Reverse switch on motor housing; summer pushes air down, winter lifts warm air; wall control is a motor speed regulator | confirmed | https://en.wikipedia.org/wiki/Ceiling_fan — direction switch on motor body, downdraft for summer, updraft for winter; wall controls use motor speed regulators. |
| 14 | elec-doorbell-types-basics, text | Wired doorbell transformer steps mains down to low voltage; wireless button uses battery and plug-in receiver; smart doorbells use battery or existing bell wiring | confirmed | https://en.wikipedia.org/wiki/Doorbell — wired transformer steps 120/240 V AC down to typically 6-24 V; wireless button battery + plug-in receiver; smart doorbells battery or existing bell wiring. |
| 15 | elec-switches-and-outlets-types, text | Travel adapters often lack earth continuity/load rating for kettles/heaters | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/gadgets-entertainment/travel-adaptors/ — adaptors may not be suitable for appliances needing earth; check maximum power rating; do not exceed rating. |
| 16 | elec-outdoor-lighting-care + elec-wet-area-safety, text | Outdoor lighting needs suitable IP rating and weatherproof installation by registered electrician | confirmed | https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/lighting/outdoor-lighting/ — check IP rating, weatherproof fittings, use registered electrician for mains outdoor lighting. |

## Suggested additions
| # | Lesson file and place | What to add | Why (and source) |
|---|---|---|---|
| A1 | elec-rcd-test-button, text "What to do if the button fails to trip" | After a failed Test button, say explicitly: stop using sockets in wet areas until the RCD is checked; typical maker interval is quarterly (every three months) unless the label says otherwise. | HSE says faulty/inoperative RCDs should be removed from use (https://www.hse.gov.uk/electricity/faq.htm); ESF garden page specifies RCD tested at least every three months for outdoor pumps (https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/garden/). |
| A2 | elec-lighting-fixtures-anatomy, text "Heat damage and mounting faults" | Add that recessed downlights must not be covered by loft insulation or combustible material unless specifically rated for it, and fire-rated fittings are recommended. | ESF Downlights page: "Don't allow downlights to come into contact with, or be covered by, loft insulation or combustible materials unless specifically designed and rated"; fire-rated fittings recommended. https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/lighting/downlights/ |
| A3 | elec-bulb-replacement-safety, warning block | Add: wear protective gloves when cleaning up broken bulb glass and keep children/pets away until the glass is cleared. | ESF Lamps page: "Wear protective gloves when cleaning up any broken light bulbs." https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/lighting/lamps/ |
| A4 | elec-doorbell-types-basics, text "Owner battery care" | Add that coin/button cells are a serious swallowing hazard for young children; keep spare and spent cells out of reach and seek urgent medical help if swallowed. | General button-battery safety point; ESF power-banks/battery pages stress keeping button cells away from children and safe disposal. |

## Questions for the supervisor
- In `elec-rcd-test-button`, the lesson body teaches pressing the RCD Test button (a homeowner action that interrupts power) while the exercise is observation/planning only, matching the writer's note. HSE supports regular user testing, so this does not look unsafe, but confirm it matches `dangerous-topics.json` for level 2.
- In `elec-recognising-wiring-warning-signs`, the text tells learners they may touch intact dry switch/socket faceplates to notice unusual warmth. ESF says "check ... if it feels hot to touch"; confirm the wording is acceptable as is or should say "if it already feels warm in normal use, do not keep touching it".
- `elec-bulb-replacement-safety` English warning "raw vegetables" is clearly an error, but I cannot tell whether the intended phrase was "other tools", "household objects" or "raw vegetables" from a template; draft changes it to "other tools" and aligns Arabic.
- `elec-rcd-test-button` exercise asks learners to stand in front of a "closed breaker panel" and locate the Test button by sight only; confirm whether "closed" here means inner cover closed (outer door opened) or whether the exercise wording should match the lesson's "open only the outer hinged door".

## Checks not run
- `npx tsx scripts/academy/check.ts electrical --levels 1-2` (commands forbidden in this run; supervisor should run).
- Academy content/quiz/checker unit tests and change-log checks (not run; supervisor should run).

## Lessons read
- content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-cable-routing-protection.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-ceiling-fan-basics.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-cords-plugs-overloads.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-doorbell-intercom-triage.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-doorbell-types-basics.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-exhaust-fan-basics.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-fan-noise-airflow-triage.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-home-electrical-ppe.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-intercom-handset-basics.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-led-flicker-and-dimming.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-live-neutral-earth.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-low-voltage-basics.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-low-voltage-cables-id.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-outdoor-lighting-care.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-prove-dead-principles.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-rcd-test-button.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-socket-switch-wear-signs.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-surge-and-outage-care.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-switches-and-outlets-types.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json and .ar.json: read in full
- content/academy/lessons/electrical/elec-wet-area-safety.en.json and .ar.json: read in full
- content/academy/syllabus/electrical.json: read in full
- content/academy/courses.json (electrical section): read for context
- content/academy/lessons/electrical/elec-hazards-and-limits.en.json and elec-breaker-panel-basics.en.json (unchanged starters): read for context
## Lessons not read
- elec-hazards-and-limits.ar.json and elec-breaker-panel-basics.ar.json (unchanged starters, not part of PR; read only for context in English). No file changed in this PR was left unread.

TESTER-VERDICT: FAIL

## Suggested changes (drafts)

# Suggested changes, sanad/36-lessons-electrical-1-2 (PR #6)

Drafts only; no lesson file was changed. Each Old text quotes the current option strings in order (separated by ` | `); each New text gives the replacement strings in the same order, with the correct answer kept at the same position.

### S1: content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json, quiz q1 options
Problem: P1
Old text: "The lumens brightness rating listed on the front or side of the package | The electrical watt figure printed beside the base style diagram | The colour warmth word describing yellow, neutral, or daylight tone | The physical diameter of the outer glass dome compared with old bulbs"
New text: "The lumen figure printed clearly on the front or side of the package | The watt figure printed beside the base-style diagram on the box | The colour warmth description printed beside the bulb picture on the box | The diameter of the outer glass dome printed along the package edge"
Why: P1 — removes the direct "brightness rating" giveaway and balances option length; keeps answer 0.

### S2: content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json, quiz q1 options
Problem: P1
Old text: "قيمة السطوع باللومن المطبوعة على واجهة العبوة أو جانبها | رقم القدرة الكهربائية بالواط الموجود بجانب رسم نوع القاعدة | عبارة درجة اللون التي تصف الإضاءة الدافئة أو المحايدة أو الباردة | قطر القبة الزجاجية الخارجية مقارنة بحجم المصابيح القديمة"
New text: "قيمة اللومن المطبوعة بوضوح على واجهة العبوة أو جانبها | رقم الواط المطبوع بجانب رسم نوع القاعدة على العبوة | وصف درجة اللون المطبوع قرب صورة المصباح على العبوة | قطر القبة الزجاجية الخارجي المطبوع على حافة العبوة"
Why: P1 — Arabic mirror of S1; answer 0 unchanged.

### S3: content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json, quiz q2 options
Problem: P1
Old text: "The sealed glass traps bright glare and forces the bulb to dim itself down | Closed shades keep dust out while reducing the bulb voltage slightly | Trapped heat inside the enclosed cover overheats the bulb internal driver | Screw or bayonet caps loosen naturally inside closed bowls with normal use"
New text: "Sealed covers keep dust out but make the lamp overheat its own socket spring | Closed shades trap damp air that slowly corrodes the bulb metal base | Trapped heat inside the enclosed cover overheats the bulb internal driver | The sealed dome reflects light back so the bulb burns brighter to light the room"
Why: P1 — replaces impossible glare/loosening effects with plausible enclosed-fixture beliefs; answer 2 unchanged.

### S4: content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json, quiz q2 options
Problem: P1
Old text: "لأن الزجاج المغلق يحبس الوهج ويجبر المصباح على خفض سطوعه | لأن الغطاء المغلق يمنع الغبار لكنه يخفض جهد المصباح قليلًا | لأن الحرارة المحبوسة داخل الغطاء ترفع حرارة محرك الليد الداخلي | لأن القواعد اللولبية أو الدبوسية ترتخي داخل القبب المغلقة عادةً"
New text: "لأن الغطاء المغلق يمنع الغبار لكنه يسخّن نابض الدواية أكثر من اللازم | لأن الغطاء المغلق يحبس هواءً رطبًا يصدئ قاعدة المصباح المعدنية | لأن الحرارة المحبوسة داخل الغطاء ترفع حرارة محرك الليد الداخلي | لأن القبة المغلقة تعكس الضوء فيضطر المصباح للإضاءة بقوة أكبر"
Why: P1 — Arabic mirror of S3; answer 2 unchanged.

### S5: content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json, quiz q3 options
Problem: P1
Old text: "Twist the metal rim out gently using dry long-nosed pliers straight away | Turn the lighting circuit off at the panel and call a licensed electrician | Leave the wall switch flipped off and push the metal collar free by hand | Press a wooden spoon handle into the base while someone holds the switch"
New text: "Wait a few minutes, then pull the threaded base out with dry long-nosed pliers | Turn the lighting circuit off at the panel and call a licensed electrician | Keep the wall switch off and tap the stuck base loose with a dry plastic tool | Ask someone to hold the wall switch off while you unscrew the base with pliers"
Why: P1 — removes wooden-spoon joke; wrong options become plausible unsafe attempts; answer 1 unchanged.

### S6: content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json, quiz q3 options
Problem: P1
Old text: "لف الحافة المعدنية لإخراجها فورًا باستخدام زردية جافة طويلة الأنف | إطفاء دائرة الإنارة من اللوحة واستدعاء كهربائي مرخّص للمعالجة | ترك مفتاح الحائط مطفأً ودفع الطوق المعدني برفق باليد لإخراجه | ضغط مقبض ملعقة خشبية داخل القاعدة بينما يمسك شخص آخر المفتاح"
New text: "انتظر بضع دقائق ثم اسحب القاعدة الملولبة بزردية جافة طويلة الأنف | إطفاء دائرة الإنارة من اللوحة واستدعاء كهربائي مرخّص للمعالجة | أبقِ مفتاح الحائط مطفأً واطرق القاعدة العالقة بأداة بلاستيكية جافة | اطلب من شخص إبقاء مفتاح الحائط مطفأً وأنت تفك القاعدة بالزردية"
Why: P1 — Arabic mirror of S5; answer 1 unchanged.

### S7: content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json, quiz q4 options
Problem: P1
Old text: "Dim amber mood lighting meant primarily for bedside lamps at night | Non-dimmable decorative filament lamps with very low lumen output | Coloured accent lamps placed strictly behind sofas and bookshelves | Neutral white lighting balanced between warm yellow and crisp blue"
New text: "Warm white lighting with a strong yellow cast suited to bedrooms and living rooms | Cool daylight lighting with a strong blue cast meant for garages and utility rooms | Soft amber lighting used for bedside lamps and evening relaxation | Neutral white lighting balanced between warm yellow and crisp blue"
Why: P1 — wrong options become realistic wrong colour-warmth choices for a kitchen/bathroom, not unrelated lamp types; answer 3 unchanged.

### S8: content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json, quiz q4 options
Problem: P1
Old text: "الإضاءة الصفراء الخافتة المخصصة أصلًا لمصابيح السرير الليلية | مصابيح الزينة غير القابلة للتعتيم ذات خرج اللومن المنخفض جدًا | المصابيح الملونة الخلفية الموجهة خلف الأرائك ورفوف الكتب فقط | الإضاءة البيضاء المحايدة المتوازنة بين الصفرة الدافئة والزرقة الحادة"
New text: "إضاءة بيضاء دافئة بمسحة صفراء قوية تناسب غرف النوم والمعيشة | إضاءة نهار بارد بمسحة زرقاء قوية مخصصة للمرائب وغرف الخدمات | إضاءة كهرمانية ناعمة تُستخدم لمصابيح السرير والاسترخاء مساءً | الإضاءة البيضاء المحايدة المتوازنة بين الصفرة الدافئة والزرقة الحادة"
Why: P1 — Arabic mirror of S7; answer 3 unchanged.

### S9: content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json, quiz q5 options
Problem: P1
Old text: "When the lamp sits on a bedside table with a short braided cord | When a fixture shows scorched marks, flickering, or uncertain switch wiring | When checking the brightness wording printed on an unopened bulb carton | When dusting a dry exterior shade while the glass bulb stays completely cool"
New text: "When a portable table lamp is unplugged from its wall socket after switching off | When a fixture shows scorched marks, flickering, or uncertain switch wiring | When reading the brightness wording printed on an unopened bulb carton at home | When dusting a dry exterior shade while the glass bulb stays completely cool"
Why: P1 — replaces irrelevant "bedside table" option with a clearly safe case; answer 1 unchanged.

### S10: content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json, quiz q5 options
Problem: P1
Old text: "عندما يوضع المصباح على طاولة سرير بسلك قماشي قصير وسليم | عند ظهور آثار احتراق أو وميض أو عدم التأكد من توصيل المفتاح | عند قراءة عبارة السطوع المطبوعة على علبة مصباح مغلقة لم تُفتح | عند نفض الغبار عن غطاء خارجي جاف والمصباح بارد تمامًا منذ وقت"
New text: "عند فصل مصباح طاولة متنقل من المقبس الجداري بعد إطفاء مفتاحه | عند ظهور آثار احتراق أو وميض أو عدم التأكد من توصيل المفتاح | عند قراءة عبارة السطوع المطبوعة على علبة مصباح مغلقة لم تُفتح | عند نفض الغبار عن غطاء خارجي جاف والمصباح بارد تمامًا منذ وقت"
Why: P1 — Arabic mirror of S9; answer 1 unchanged.

### S11: content/academy/lessons/electrical/elec-cable-routing-protection.en.json, quiz q1 options
Problem: P2
Old text: "Foot pressure crushes insulation while trapped heat builds unseen | Covered cords lose their outer ground shield through floor friction | Rug dust settles inside the plug pins and corrodes brass contacts | Hidden cords stretch longer over time and pull plugs partway free"
New text: "Foot pressure crushes insulation while trapped heat builds unseen | Covered cords rub away their printed safety markings under the carpet | Rug dust works into the plug pins and slowly corrodes the brass contacts | Hidden cords stretch longer over time and pull plugs partway free"
Why: P2 — removes impossible "ground shield" loss; answer 0 unchanged.

### S12: content/academy/lessons/electrical/elec-cable-routing-protection.ar.json, quiz q1 options
Problem: P2
Old text: "لأن ضغط الأقدام يسحق العزل ويحبس الحرارة بعيدًا عن النظر | لأن الأسلاك المغطاة تفقد درع التأريض الخارجي بسبب الاحتكاك | لأن غبار السجاد يتجمع داخل دبابيس القابس ويصدأ التلامسات | لأن الأسلاك المخفية تتمدد مع الوقت وتسحب القوابس جزئيًا للخارج"
New text: "لأن ضغط الأقدام يسحق العزل ويحبس الحرارة بعيدًا عن النظر | لأن الأسلاك المغطاة يفقد غلافها علامات السلامة المطبوعة تحت السجاد | لأن غبار السجاد يتجمع داخل دبابيس القابس ويصدأ التلامسات | لأن الأسلاك المخفية تتمدد مع الوقت وتسحب القوابس جزئيًا للخارج"
Why: P2 — Arabic mirror of S11; answer 0 unchanged.

### S13: content/academy/lessons/electrical/elec-cable-routing-protection.en.json, quiz q2 options
Problem: P2
Old text: "The plug pins loosen inside the socket until the appliance shuts off | Pressed furniture warms the cord jacket slightly with no internal harm | The plug sits more securely against dust without risking cable wear | Side pressure bends cord exits and loosens hidden wall contacts"
New text: "The plug pins loosen inside the socket until the appliance shuts off | Pressed furniture warms the cord jacket slightly with no internal harm | The socket springs grip the plug tighter when furniture presses against it | Side pressure bends cord exits and loosens hidden wall contacts"
Why: P2 — replaces the silly "more securely against dust" option with a plausible physical misconception; answer 3 unchanged.

### S14: content/academy/lessons/electrical/elec-cable-routing-protection.ar.json, quiz q2 options
Problem: P2
Old text: "ترتخي دبابيس القابس داخل المقبس حتى يتوقف الجهاز عن العمل | يسخن الأثاث غلاف السلك قليلًا دون أي ضرر في التوصيلات | يثبت القابس أكثر ضد الغبار دون تعريض السلك لأي تآكل | يثني الضغط الجانبي مخرج السلك ويرخي التلامسات داخل الجدار"
New text: "ترتخي دبابيس القابس داخل المقبس حتى يتوقف الجهاز عن العمل | يسخن الأثاث غلاف السلك قليلًا دون أي ضرر في التوصيلات | تزداد قبضة نوابض المقبس على القابس عندما يضغط الأثاث عليه | يثني الضغط الجانبي مخرج السلك ويرخي التلامسات داخل الجدار"
Why: P2 — Arabic mirror of S13; answer 3 unchanged.

### S15: content/academy/lessons/electrical/elec-cable-routing-protection.en.json, quiz q3 options
Problem: P2
Old text: "Metal upholstery staples driven tightly flat across the jacket | Adhesive masking tape wound lightly along the walkway carpet | Surface trunking or rounded clips sized loosely to the jacket | Short masonry nails angled directly between inner wire pairs"
New text: "Metal upholstery staples driven tightly flat across the jacket | Adhesive masking tape wound lightly along the walkway carpet | Surface trunking or rounded clips sized loosely to the jacket | Plastic cable clips hammered tight until the jacket flattens inside them"
Why: P2 — replaces absurd masonry-nails-between-wires option with plausible over-tight clipping mistake; answer 2 unchanged.

### S16: content/academy/lessons/electrical/elec-cable-routing-protection.ar.json, quiz q3 options
Problem: P2
Old text: "دبابيس تنجيد معدنية مدقوقة بإحكام مباشرة عبر الغلاف الخارجي | شريط لاصق ورقي يُلصق بخفة فوق سطح سجادة الممر اليومي | مجرى سطحي أو مشابك مستديرة بمقاس مريح يحتضن غلاف السلك | مسامير إسمنتية قصيرة مائلة تمر بين أزواج الأسلاك الداخلية"
New text: "دبابيس تنجيد معدنية مدقوقة بإحكام مباشرة عبر الغلاف الخارجي | شريط لاصق ورقي يُلصق بخفة فوق سطح سجادة الممر اليومي | مجرى سطحي أو مشابك مستديرة بمقاس مريح يحتضن غلاف السلك | مشابك بلاستيكية تُدق بإحكام حتى ينضغط غلاف السلك داخلها"
Why: P2 — Arabic mirror of S15; answer 2 unchanged.

### S17: content/academy/lessons/electrical/elec-cable-routing-protection.en.json, quiz q4 options
Problem: P2
Old text: "Tight folds allow outer dust to slip between the jacket seams | Sharp kinks deform inner geometry and weaken data or TV signals | Bent jackets block return power from reaching the connected screen | Tight curves warm the outer plastic until clips pop off the wall"
New text: "Tight folds let damp air enter the jacket and slowly corrode the shield | Sharp kinks deform inner geometry and weaken data or TV signals | Sharp bends raise resistance so the screen draws more power through the cord | Tight curves stretch the inner wires until the cable becomes too long"
Why: P2 — replaces absurd "clips pop off" and "return power" effects with plausible cable-damage beliefs; answer 1 unchanged.

### S18: content/academy/lessons/electrical/elec-cable-routing-protection.ar.json, quiz q4 options
Problem: P2
Old text: "لأن الطيات الضيقة تسمح بدخول الغبار بين فواصل الغلاف | لأن الانحناء الحاد يشوه الهندسة الداخلية ويضعف الإشارة | لأن ثني الغلاف يمنع طاقة العودة من الوصول إلى الشاشة | لأن الزوايا الضيقة تسخن البلاستيك حتى تسقط المشابك"
New text: "لأن الطيات الضيقة تسمح لهواء الرطب بدخول الغلاف وصدأ الدرع | لأن الانحناء الحاد يشوه الهندسة الداخلية ويضعف الإشارة | لأن الانحناء الحاد يرفع المقاومة فتسحب الشاشة طاقة أكبر عبر السلك | لأن الزوايا الضيقة تمدّ الأسلاك الداخلية حتى يصبح الكابل أطول"
Why: P2 — Arabic mirror of S17; answer 1 unchanged.

### S19: content/academy/lessons/electrical/elec-ceiling-fan-basics.en.json, quiz q1 options
Problem: P3
Old text: "Turn the fan fully off and wait until all blades come to a stop | Lower the speed regulator before sliding the switch quickly | Hold one blade gently with a dry cloth so the hub rotates into reverse | Flip the wall switch rapidly off and back on to coast the rotor backward"
New text: "Turn the fan fully off and wait until all blades come to a stop | Lower the speed regulator before sliding the switch quickly | Hold one blade gently with a dry cloth so the hub rotates into reverse | Flip the wall switch off and back on quickly to reverse the motor direction"
Why: P3 — replaces joke "coast the rotor backward" with plausible switch-flipping misconception; answer 0 unchanged.

### S20: content/academy/lessons/electrical/elec-ceiling-fan-basics.ar.json, quiz q1 options
Problem: P3
Old text: "إطفاء المروحة وانتظار توقف جميع الشفرات تمامًا عن الحركة | خفض منظم السرعة إلى الدرجة البطيئة ثم تحريك المفتاح بسرعة | إمساك شفرة واحدة بقطعة قماش جافة حتى ينعكس دوران المحور | تبديل مفتاح الحائط بسرعة بين الإطفاء والتشغيل لعكس اللف"
New text: "إطفاء المروحة وانتظار توقف جميع الشفرات تمامًا عن الحركة | خفض منظم السرعة إلى الدرجة البطيئة ثم تحريك المفتاح بسرعة | إمساك شفرة واحدة بقطعة قماش جافة حتى ينعكس دوران المحور | تبديل مفتاح الحائط بسرعة بين الإطفاء والتشغيل لعكس اتجاه المحرك"
Why: P3 — Arabic mirror of S19; answer 0 unchanged.

### S21: content/academy/lessons/electrical/elec-ceiling-fan-basics.en.json, quiz q2 options
Problem: P3
Old text: "Light dimmers make fan blades spin backwards during warm weather | Light dimmers step speeds too coarsely between low and high runs | Light dimmers wear out the pull chain switch mounted below the hub | Light dimmers are unsuited to motors and cause humming or overheating"
New text: "Light dimmers only change lamp voltage so the fan stays stuck at full speed | Light dimmers step speeds too coarsely between low and high runs | Light dimmers reduce current so the fan starts slowly but never overheats | Light dimmers are unsuited to motors and cause humming or overheating"
Why: P3 — removes absurd reverse-spin and pull-chain-wear claims; answer 3 unchanged.

### S22: content/academy/lessons/electrical/elec-ceiling-fan-basics.ar.json, quiz q2 options
Problem: P3
Old text: "لأن مخفّت الضوء يجعل الشفرات تدور بالاتجاه المعاكس في الصيف | لأن مخفّت الضوء يبدّل السرعات بفروق حادة بين البطيء والسريع | لأن مخفّت الضوء يستهلك مفتاح حبل السحب الموجود أسفل المحور | لأن المخفّتات لا تناسب المحركات وتسبب أزيزًا وحرارة زائدة فيها"
New text: "لأن مخفّت الضوء يغيّر جهد المصباح فقط فتبقى المروحة على أقصى سرعة | لأن مخفّت الضوء يبدّل السرعات بفروق حادة بين البطيء والسريع | لأن مخفّت الضوء يخفض التيار فيبدأ المحرك ببطء دون أن يسخن أبدًا | لأن المخفّتات لا تناسب المحركات وتسبب أزيزًا وحرارة زائدة فيها"
Why: P3 — Arabic mirror of S21; answer 3 unchanged.

### S23: content/academy/lessons/electrical/elec-ceiling-fan-basics.en.json, quiz q4 options
Problem: P3
Old text: "Switch it to low speed so cool room air blows across the warm housing | Stop the fan, turn off the circuit, and call a licensed electrician | Flip the reverse switch once so the bearings turn the opposite direction | Dust the upper canopy rim gently while waiting for the smell to fade out"
New text: "Switch it to low speed so cool room air blows across the warm housing | Stop the fan, turn off the circuit, and call a licensed electrician | Flip the reverse switch once so the bearings turn the opposite direction | Open nearby windows and keep the fan running to cool the motor down"
Why: P3 — replaces joke dusting/coil-reversal options with plausible bad responses; answer 1 unchanged.

### S24: content/academy/lessons/electrical/elec-ceiling-fan-basics.ar.json, quiz q4 options
Problem: P3
Old text: "خفضها إلى السرعة البطيئة حتى يبرد غلاف المحرك بهواء الغرفة | إيقاف المروحة وإطفاء دائرتها واستدعاء كهربائي مرخّص على الفور | تحريك مفتاح الاتجاه مرة واحدة لتدور المحامل بالاتجاه المعاكس | نفض الغبار عن حافة الغطاء العلوي وانتظار زوال الرائحة تدريجيًا"
New text: "خفضها إلى السرعة البطيئة حتى يبرد غلاف المحرك بهواء الغرفة | إيقاف المروحة وإطفاء دائرتها واستدعاء كهربائي مرخّص على الفور | تحريك مفتاح الاتجاه مرة واحدة لتدور المحامل بالاتجاه المعاكس | فتح النوافذ القريبة وإبقاء المروحة تعمل حتى يبرد المحرك"
Why: P3 — Arabic mirror of S23; answer 1 unchanged.

### S25: content/academy/lessons/electrical/elec-cords-plugs-overloads.en.json, quiz q1 options
Problem: P4
Old text: "Wound cable draws extra starting surge like a large motor load | Coiled cable keeps the strip switch from tripping during overload | Stacked cable turns trap heat inside and melt the insulation jacket | Unwinding the drum keeps the moulded plug pins from slipping loose"
New text: "Wound cable adds resistance and makes the appliance draw extra starting current | The coiled cable keeps the strip's thermal switch cool so it cannot trip | Stacked cable turns trap heat inside and melt the insulation jacket | Unwinding the drum keeps the moulded plug pins from slipping loose"
Why: P4 — replaces absurd starting-surge and switch-blocking claims with plausible coil-current/thermal-switch misconceptions; answer 2 unchanged.

### S26: content/academy/lessons/electrical/elec-cords-plugs-overloads.ar.json, quiz q1 options
Problem: P4
Old text: "لأن السلك الملفوف يسحب تيار إقلاع زائدًا مثل محرك ثقيل | لأن الكابل الملفوف يمنع مفتاح المشترك من الفصل عند زيادة الحمل | لأن اللفات المتراصة تحبس الحرارة داخل السلك وتصهر عزله | لأن فرد البكرة يمنع دبابيس القابس المقولب من الانزلاق بارتخاء"
New text: "لأن السلك الملفوف يضيف مقاومة تجعل الجهاز يسحب تيار إقلاع أكبر | لأن الكابل الملفوف يبقي مفتاح الحرارة في المشترك باردًا فلا يفصل | لأن اللفات المتراصة تحبس الحرارة داخل السلك وتصهر عزله | لأن فرد البكرة يمنع دبابيس القابس المقولب من الانزلاق بارتخاء"
Why: P4 — Arabic mirror of S25; answer 2 unchanged.

### S27: content/academy/lessons/electrical/elec-cords-plugs-overloads.en.json, quiz q3 options
Problem: P4
Old text: "Each strip protects the other so overload tripping drops sharply | The second strip splits the total load safely back to the wall | Heat shifts away from the first wall socket toward the far plug | Combined load and extra joints build heat up at the first strip"
New text: "Each strip has its own fuse so the total load is shared safely between them | The second strip divides the current safely between the two strips and wall | Heat shifts away from the first wall socket toward the far plug | Combined load and extra joints build heat up at the first strip"
Why: P4 — replaces absurd "protects the other" with plausible fuse-sharing misconceptions; answer 3 unchanged.

### S28: content/academy/lessons/electrical/elec-cords-plugs-overloads.ar.json, quiz q3 options
Problem: P4
Old text: "يحمي كل مشترك الآخر فيقل احتمال فصل القاطع عند التحميل | يقسّم المشترك الثاني الحمل الكلي بأمان بالعودة نحو الجدار | تبتعد الحرارة عن المقبس الجداري الأول نحو القابس الأبعد | تراكم الأحمال والوصلات يركز الحرارة عند المشترك الأول"
New text: "لكل مشترك فيوز خاص به فتوزّع الحمولة الكلية بأمان بين المشتركين | يقسّم المشترك الثاني التيار بأمان بين المشتركين والمقبس الجداري | تبتعد الحرارة عن المقبس الجداري الأول نحو القابس الأبعد | تراكم الأحمال والوصلات يركز الحرارة عند المشترك الأول"
Why: P4 — Arabic mirror of S27; answer 3 unchanged.

### S29: content/academy/lessons/electrical/elec-cords-plugs-overloads.en.json, quiz q5 options
Problem: P4
Old text: "Hidden crushing pressure damages insulation and traps heat away | Thick rug fibres restrict cooling air around the far plug pins | Rugs build harmless static charges along the outer rubber jacket | Covered cords keep moisture locked around undamaged plug blades"
New text: "Hidden crushing pressure damages insulation and traps heat away | Thick rug fibres keep the cord cool by blocking warm room air from reaching it | Rug fibres rub static charge into the cable jacket until the plug pins spark | Covered cords trap moisture that slowly corrodes undamaged plug blades"
Why: P4 — replaces impossible static/moisture claims with plausible rug/cord misconceptions; answer 0 unchanged.

### S30: content/academy/lessons/electrical/elec-cords-plugs-overloads.ar.json, quiz q5 options
Problem: P4
Old text: "لأن الضغط المخفي يتلف العزل ويحبس الحرارة بعيدًا عن النظر | لأن ألياف السجاد تمنع الهواء البارد حول دبابيس القابس البعيد | لأن السجاد يولّد شحنات ساكنة غير ضارة على غلاف السلك فقط | لأن الأسلاك المغطاة تحبس الرطوبة حول دبابيس القابس السليم"
New text: "لأن الضغط المخفي يتلف العزل ويحبس الحرارة بعيدًا عن النظر | لأن ألياف السجاد تمنع هواء الغرفة الدافئ فتظل حرارة السلك محبوسة | لأن ألياف السجاد تولّد شحنة ساكنة على الغلاف حتى يشرر القابس | لأن الأسلاك المغطاة تحبس رطوبة تصدئ دبابيس القابس السليمة"
Why: P4 — Arabic mirror of S29; answer 0 unchanged.

### S31: content/academy/lessons/electrical/elec-doorbell-intercom-triage.en.json, quiz q1 options
Problem: P5
Old text: "Flipping the main residual current device off and on three times | Opening the hallway wall plate to examine the hidden transformer | Spraying contact cleaner straight across the outdoor push button | Re-pairing per the leaflet and checking socket power or thick walls"
New text: "Switching the main isolator off and back on three times to reset the receiver | Opening the hallway wall plate to check the wireless chime wiring connections | Spraying contact cleaner straight into the outdoor push button seam | Re-pairing per the leaflet and checking socket power or thick walls"
Why: P5 — replaces absurd RCD cycling with plausible receiver-reset/wireless misconceptions; answer 3 unchanged.

### S32: content/academy/lessons/electrical/elec-doorbell-intercom-triage.ar.json, quiz q1 options
Problem: P5
Old text: "إطفاء قاطع التسريب الأرضي الرئيسي وتشغيله ثلاث مرات متتالية | نزع غطاء جدار الممر لفحص المحول المخفي خلف الجبس مباشرة | رش منظف تلامسات مباشرة على زر الجرس الخارجي عند المدخل | إعادة الإقران حسب الكتيّب وفحص المقبس أو عوائق الجدران"
New text: "إطفاء القاطع الرئيسي وإعادة تشغيله ثلاث مرات متتالية لإعادة ضبط المستقبل | نزع غطاء جدار الممر لفحص توصيلات الرنان اللاسلكي خلف الجبس | رش منظف تلامسات مباشرة داخل حافة زر الجرس الخارجي | إعادة الإقران حسب الكتيّب وفحص المقبس أو عوائق الجدران"
Why: P5 — Arabic mirror of S31; answer 3 unchanged.

### S33: content/academy/lessons/electrical/elec-doorbell-intercom-triage.en.json, quiz q2 options
Problem: P5
Old text: "A shared outage points to the central supply or common riser trunk | Shared building calls usually require pressing the lock button longer | Another flat mute switch can silence your hallway speaker briefly | Neighbours share the same wireless button battery inside your entry"
New text: "A shared outage points to the central supply or common riser trunk | Shared building faults usually mean the entry lock needs a longer button press | A neighbour's muted handset can silence your hallway speaker during a call | Neighbours often share one outdoor push-button battery in their entry panel"
Why: P5 — replaces two nonsense options with plausible shared-system misconceptions; answer 0 unchanged.

### S34: content/academy/lessons/electrical/elec-doorbell-intercom-triage.ar.json, quiz q2 options
Problem: P5
Old text: "لأن العطل المشترك يشير للتغذية المركزية أو المسار الصاعد | لأن الأعطال المشتركة تتطلب غالبًا ضغط زر القفل مدة أطول | لأن زر كتم صوت في شقة أخرى قد يسكت سماعة ممر شقتك قليلًا | لأن الجيران يتشاركون بطارية زر الجرس اللاسلكي عند مدخلك"
New text: "لأن العطل المشترك يشير للتغذية المركزية أو المسار الصاعد | لأن الأعطال المشتركة تعني غالبًا الحاجة لضغط زر القفل مدة أطول | لأن سماعة جار مكتومة قد تسكت سماعة ممر شقتك أثناء مكالمة | لأن الجيران يتشاركون غالبًا بطارية زر الجرس الخارجي عند المدخل"
Why: P5 — Arabic mirror of S33; answer 0 unchanged.

### S35: content/academy/lessons/electrical/elec-doorbell-intercom-triage.en.json, quiz q3 options
Problem: P5
Old text: "Setting the intercom ring volume down by one notch during evening | The indoor handset resting slightly ajar off its wall hook cradle | Leaving the apartment front hallway light turned off at night | Wiping the blank outer plastic monitor frame with a dry cloth"
New text: "The intercom ring volume set one notch lower than the usual evening level | The indoor handset resting slightly ajar off its wall hook cradle | The indoor video monitor left on video standby instead of audio mode | Dust settling on the blank outer plastic frame around the hallway monitor"
Why: P5 — replaces irrelevant light-off and cloth options with plausible volume/standby/dust misconceptions; answer 1 unchanged.

### S36: content/academy/lessons/electrical/elec-doorbell-intercom-triage.ar.json, quiz q3 options
Problem: P5
Old text: "خفض مستوى صوت الرنين درجة واحدة بسيطة خلال المساء | بقاء السماعة الداخلية مواربة قليلًا خارج حاملها الجداري | ترك مصباح الممر الداخلي للشقة مطفأً خلال ساعات الليل | مسح الإطار البلاستيكي الخارجي للشاشة بقماش جاف ونظيف"
New text: "خفض مستوى صوت الرنين درجة واحدة عن مستواه المعتاد مساءً | بقاء السماعة الداخلية مواربة قليلًا خارج حاملها الجداري | ترك شاشة الفيديو الداخلية على وضع الاستعداد بدل الصوت | تراكم الغبار على الإطار البلاستيكي الخارجي لشاشة الممر"
Why: P5 — Arabic mirror of S35; answer 1 unchanged.

### S37: content/academy/lessons/electrical/elec-doorbell-intercom-triage.en.json, quiz q4 options
Problem: P5
Old text: "A low battery inside the wireless entry push button by the door | Rainwater cooling the metal front plate of the outdoor speaker | Audio feedback looping between speaker sound and open microphone | Holding the handset cord loosely while speaking from a distance"
New text: "A low battery inside the wireless entry push button by the door | Rainwater running over the outdoor speaker grille and cooling the microphone | Audio feedback looping between speaker sound and open microphone | Stretching the handset cord straight while speaking from across the room"
Why: P5 — keeps realistic options but removes nonsensical rainwater/loose-cord phrasing; answer 2 unchanged.

### S38: content/academy/lessons/electrical/elec-doorbell-intercom-triage.ar.json, quiz q4 options
Problem: P5
Old text: "ضعف البطارية داخل زر الدخول اللاسلكي عند باب الشارع | برودة ماء المطر على اللوحة المعدنية للسماعة الخارجية | ارتداد صوت السماعة مباشرة إلى الميكروفون المفتوح بالوحدة | إمساك سلك السماعة بارتخاء أثناء التحدث من مسافة بعيدة"
New text: "ضعف البطارية داخل زر الدخول اللاسلكي عند باب الشارع | جريان ماء المطر فوق شبكة السماعة الخارجية وتبريد الميكروفون | ارتداد صوت السماعة مباشرة إلى الميكروفون المفتوح بالوحدة | شد سلك السماعة مستقيمًا أثناء التحدث من الجهة الأخرى للغرفة"
Why: P5 — Arabic mirror of S37; answer 2 unchanged.

### S39: content/academy/lessons/electrical/elec-doorbell-intercom-triage.en.json, quiz q5 options
Problem: P5
Old text: "Press the outdoor button rapidly twenty times to cool the coil down | Isolate a safely labelled bell circuit and call a licensed pro now | Turn the intercom handset volume dial fully down to quiet the wall | Remove the chime lid quickly to check loose copper wire splices"
New text: "Press the outdoor bell button rapidly several times to cool the chime coil | Isolate a safely labelled bell circuit and call a licensed pro now | Turn the intercom handset volume dial fully down to stop the wall hum | Loosen the chime cover screws slightly to let heat escape from the coil"
Why: P5 — replaces "twenty times" and unrelated handset/lid actions with plausible bad ideas; answer 1 unchanged.

### S40: content/academy/lessons/electrical/elec-doorbell-intercom-triage.ar.json, quiz q5 options
Problem: P5
Old text: "ضغط الزر الخارجي عشرين مرة سريعة لتبريد الملف بالداخل | عزل دائرة الجرس المسماة بأمان واستدعاء كهربائي مرخّص | خفض قرص صوت سماعة الإنتركم كليًا لإسكات طنين الجدار | فك غطاء الرنان سريعًا لفحص وصلات النحاس المرتخية داخله"
New text: "ضغط زر الجرس الخارجي عدة مرات متتالية لتبريد ملف الرنان بالداخل | عزل دائرة الجرس المسماة بأمان واستدعاء كهربائي مرخّص | خفض قرص صوت سماعة الإنتركم كليًا لإسكات طنين الجدار | إرخاء مسامير غطاء الرنان قليلًا ليخرج منه الحرارة"
Why: P5 — Arabic mirror of S39; answer 1 unchanged.

### S41: content/academy/lessons/electrical/elec-doorbell-types-basics.en.json, quiz q1 options
Problem: P6
Old text: "The outdoor button uses mains voltage during cold or wet weather | Its hidden transformer connects directly to full mains supply | A wired chime housing builds up stored charge after long ringing | Thin outdoor button wires feed straight from nearby wall sockets"
New text: "The outdoor button uses mains voltage during cold or wet weather | Its hidden transformer connects directly to full mains supply | A wired chime stores extra charge in its metal bars after long ringing | Thin outdoor button wires feed straight from nearby wall sockets"
Why: P6 — keeps serious misconceptions and removes "housing builds charge" phrasing; answer 1 unchanged.

### S42: content/academy/lessons/electrical/elec-doorbell-types-basics.ar.json, quiz q1 options
Problem: P6
Old text: "لأن الزر الخارجي يعمل بالجهد الرئيسي عند البرد أو الرطوبة | لأن محوله المخفي يتصل مباشرة بكهرباء المنزل الرئيسية | لأن علبة الرنان السلكية تخزن شحنة كهربائية بعد الرنين الطويل | لأن أسلاك الزر الرفيعة تتغذى مباشرة من مقابس الجدار القريبة"
New text: "لأن الزر الخارجي يعمل بالجهد الرئيسي عند البرد أو الرطوبة | لأن محوله المخفي يتصل مباشرة بكهرباء المنزل الرئيسية | لأن علبة الرنان السلكية تخزن شحنة إضافية في قضبانها المعدنية بعد الرنين الطويل | لأن أسلاك الزر الرفيعة تتغذى مباشرة من مقابس الجدار القريبة"
Why: P6 — Arabic mirror of S41; answer 1 unchanged.

### S43: content/academy/lessons/electrical/elec-doorbell-types-basics.en.json, quiz q5 options
Problem: P6
Old text: "Built inside the weather-sealed outdoor push button housing cap | Tucked directly behind the hallway light switch beside the door | Inside or beside the breaker panel, cupboard, or wall chime box | Mounted beneath the front door threshold floor plate out of view"
New text: "Built inside the weather-sealed outdoor push button housing cap | Tucked directly behind the hallway light switch beside the door | Inside or beside the breaker panel, cupboard, or wall chime box | Clipped to the outdoor door frame just above the push button"
Why: P6 — replaces absurd threshold-floor location with another plausible but wrong location; answer 2 unchanged.

### S44: content/academy/lessons/electrical/elec-doorbell-types-basics.ar.json, quiz q5 options
Problem: P6
Old text: "مدمجًا داخل غطاء زر الجرس الخارجي المقاوم للطقس والغبار | مخفيًا مباشرة خلف مفتاح إنارة الممر المجاور لباب المنزل | داخل لوحة القواطع أو بجانبها أو بخزانة أو غلاف الرنان | مثبّتًا أسفل لوح عتبة الباب الأمامي بعيدًا عن الأنظار"
New text: "مدمجًا داخل غطاء زر الجرس الخارجي المقاوم للطقس والغبار | مخفيًا مباشرة خلف مفتاح إنارة الممر المجاور لباب المنزل | داخل لوحة القواطع أو بجانبها أو بخزانة أو غلاف الرنان | مثبّتًا على إطار الباب الخارجي فوق زر الجرس مباشرة"
Why: P6 — Arabic mirror of S43; answer 2 unchanged.

### S45: content/academy/lessons/electrical/elec-exhaust-fan-basics.en.json, quiz q1 options
Problem: P7
Old text: "Its outdoor wall shutter jammed partway open against strong evening winds | Its wall switch is faulty and leaking voltage across the lighting neutral | Its timer overrun stays active briefly to finish drawing lingering steam out | Its wet-area humidity sensor only switches motors off during dry daylight"
New text: "Its outdoor wall shutter sticks open after windy evenings and keeps the fan turning | Its wall switch is faulty and leaking current across the lighting neutral | Its timer overrun stays active briefly to finish drawing lingering steam out | The wet-area humidity sensor only lets the fan stop during dry daylight"
Why: P7 — turns absurd wind-shutter/sensor options into plausible misconceptions; answer 2 unchanged.

### S46: content/academy/lessons/electrical/elec-exhaust-fan-basics.ar.json, quiz q1 options
Problem: P7
Old text: "لأن بوابة الجدار الخارجية علقت مفتوحة بفعل الرياح المسائية القوية | لأن مفتاح الحائط معطل ويسرّب جهدًا عبر الخط المحايد للإنارة | لأن مؤقت التشغيل الإضافي يستمر قليلًا لإتمام سحب البخار المتبقي | لأن حساس الرطوبة لا يطفئ المحرك إلا أثناء سطوع ضوء النهار الجاف"
New text: "لأن بوابة الجدار الخارجية تعلق مفتوحة بعد الرياح وتُبقي المروحة تدور | لأن مفتاح الحائط معطل ويسرّب تيارًا عبر الخط المحايد للإنارة | لأن مؤقت التشغيل الإضافي يستمر قليلًا لإتمام سحب البخار المتبقي | لأن حساس الرطوبة لا يسمح للمروحة بالتوقف إلا في نهار جاف"
Why: P7 — Arabic mirror of S45; answer 2 unchanged.

### S47: content/academy/lessons/electrical/elec-exhaust-fan-basics.en.json, quiz q2 options
Problem: P7
Old text: "Hold a single dry tissue near the outer grille to see if it clings | Spray a fine mist of bathroom cleaner toward the slats to watch drift | Slide a thin wooden stick between slats to verify free blade spin | Hold a bare palm tightly across the whole grille to listen for hum"
New text: "Hold a single dry tissue near the outer grille to see if it clings | Wet the back of your hand and hold it near the grille to feel the airflow | Slide a thin plastic ruler between the slats to feel if the blades push it | Hold a bare palm flat over the whole grille to judge the pull strength"
Why: P7 — replaces spray/stick/palm actions with plausible but unsafe checks; answer 0 unchanged.

### S48: content/academy/lessons/electrical/elec-exhaust-fan-basics.ar.json, quiz q2 options
Problem: P7
Old text: "إمساك منديل ورقي جاف قرب الشبكة الخارجية لملاحظة انجذابه برفق | رش رذاذ منظف حمام خفيف نحو الشرائح لمراقبة اتجاه حركة القطرات | إدخال مسطرة خشبية رفيعة بين الشرائح للتأكد من حرية دوران الشفرات | إلصاق راحة اليد العارية بإحكام على كامل الشبكة للاستماع للأزيز"
New text: "إمساك منديل ورقي جاف قرب الشبكة الخارجية لملاحظة انجذابه برفق | بلّ ظهر يدك وقرّبه من الشبكة للإحساس بحركة الهواء | أدخل مسطرة بلاستيكية رفيعة بين الشرائح لتشعر إن كانت الشفرات تدفعها | ضع راحة يدك العارية على كامل الشبكة لتقدير قوة السحب"
Why: P7 — Arabic mirror of S47; answer 0 unchanged.

### S49: content/academy/lessons/electrical/elec-exhaust-fan-basics.en.json, quiz q3 options
Problem: P7
Old text: "Give the blades a careful push with a dry plastic ruler while humming | Switch the fan off right away and call a licensed pro to inspect it | Wait until cooking steam loosens the built-up grease around the hub | Close the room door tightly so the fan builds extra starting suction"
New text: "Give the blades a careful push with a dry plastic ruler while humming | Switch the fan off right away and call a licensed pro to inspect it | Wait until cooking steam loosens the built-up grease around the hub | Close the room door tightly to build extra starting suction for the blades"
Why: P7 — keeps serious wrong actions and repairs awkward wording; answer 1 unchanged.

### S50: content/academy/lessons/electrical/elec-exhaust-fan-basics.ar.json, quiz q3 options
Problem: P7
Old text: "دفع الشفرات برفق بمسطرة بلاستيكية جافة أثناء صدور صوت الأزيز | إيقاف المروحة فورًا واستدعاء كهربائي مرخّص لفحصها بأمان | انتظار بخار الطبخ كي يذيب الدهون المتراكمة حول محور المروحة | إغلاق باب الغرفة بإحكام حتى يكتسب المحرك عزم بدء سحب إضافي"
New text: "دفع الشفرات برفق بمسطرة بلاستيكية جافة أثناء صدور صوت الأزيز | إيقاف المروحة فورًا واستدعاء كهربائي مرخّص لفحصها بأمان | انتظار بخار الطبخ كي يذيب الدهون المتراكمة حول محور المروحة | إغلاق باب الغرفة بإحكام لبناء سحب بدء إضافي للشفرات"
Why: P7 — Arabic mirror of S49; answer 1 unchanged.

### S51: content/academy/lessons/electrical/elec-exhaust-fan-basics.en.json, quiz q4 options
Problem: P7
Old text: "A timer overrun circuit keeping the fan on low after shutting off | Running the fan briefly with the bathroom door left fully ajar | Cleaning dry dust off the outer grille slats using a soft brush | A stuck outdoor backdraft flap or lint-clogged exit blocking air"
New text: "A timer overrun circuit keeping the fan on low after shutting off | Running the fan briefly with the bathroom door left fully ajar | A closed bathroom window stopping replacement air entering the room | A stuck outdoor backdraft flap or lint-clogged exit blocking air"
Why: P7 — replaces unrelated cleaning action with plausible closed-window/negative-pressure idea; answer 3 unchanged.

### S52: content/academy/lessons/electrical/elec-exhaust-fan-basics.ar.json, quiz q4 options
Problem: P7
Old text: "عمل مؤقت التشغيل الإضافي على سرعة منخفضة بعد الإطفاء | تشغيل الشفاط قليلًا بينما يبقى باب الحمام مفتوحًا بالكامل | تنظيف الغبار الجاف عن شرائح الشبكة الخارجية بفرشاة ناعمة | انسداد بوابة منع الارتداد الخارجية أو تراكم الوبر بالمخرج"
New text: "عمل مؤقت التشغيل الإضافي على سرعة منخفضة بعد الإطفاء | تشغيل الشفاط قليلًا بينما يبقى باب الحمام مفتوحًا بالكامل | نافذة حمام مغلقة تمنع دخول هواء التعويض إلى الغرفة | انسداد بوابة منع الارتداد الخارجية أو تراكم الوبر بالمخرج"
Why: P7 — Arabic mirror of S51; answer 3 unchanged.

### S53: content/academy/lessons/electrical/elec-exhaust-fan-basics.en.json, quiz q5 options
Problem: P7
Old text: "Trapped steam breeds mould, rots framing, and corrodes wiring | Moist air pushed into roof voids warms indoor rooms excessively | Short ceiling ducts make the fan blades spin noticeably noisier | Closed roof spaces prevent timer-overrun motors from starting"
New text: "Trapped steam breeds mould, rots framing, and corrodes wiring | Moist air trapped in the roof void makes the house warmer in summer | Short ceiling ducts make the fan blades spin noticeably noisier | Sealed roof spaces make the extractor fan run slower and noisier"
Why: P7 — replaces impossible warming/motor-start effects with plausible airflow resistance ideas; answer 0 unchanged.

### S54: content/academy/lessons/electrical/elec-exhaust-fan-basics.ar.json, quiz q5 options
Problem: P7
Old text: "لأن البخار المحبوس يسبب العفن وتلف الهياكل وتآكل الأسلاك | لأن الهواء الرطب داخل السقف يرفع حرارة الغرف صيفًا بشدة | لأن القنوات القصيرة تزيد صوت دوران شفرات المروحة بوضوح | لأن فراغ السقف المغلق يمنع محركات المؤقت من بدء التشغيل"
New text: "لأن البخار المحبوس يسبب العفن وتلف الهياكل وتآكل الأسلاك | لأن الهواء الرطب المحبوس في فراغ السقف يدفئ المنزل صيفًا | لأن القنوات القصيرة تزيد صوت دوران شفرات المروحة بوضوح | لأن فراغ السقف المغلق يجعل مروحة الشفط تدور أبطأ وأعلى ضجيجًا"
Why: P7 — Arabic mirror of S53; answer 0 unchanged.

### S55: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.en.json, quiz q1 options
Problem: P8
Old text: "Household oil attracts thick dust and coats outer vent shutters | Mist oil risks fire and short circuits inside live motor parts | Oil drops stiffen plastic grilles until blades jam inside rings | Lubricant washes away the speed-regulator marking on the cover"
New text: "Household oil attracts thick dust and coats outer vent shutters | Mist oil risks fire and short circuits inside live motor parts | Oil drops stiffen plastic grilles until blades jam inside rings | Lubricant strips the protective coating from the outer plastic grille slats"
Why: P8 — replaces mark-washing joke; answer 1 unchanged; lesson body addition S77 teaches the right-answer reason.

### S56: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.ar.json, quiz q1 options
Problem: P8
Old text: "لأن الزيت يجذب الغبار الكثيف ويغطي بوابات التهوية الخارجية | لأن رذاذ الزيت يسبب خطر حريق وقصر داخل أجزاء المحرك الحية | لأن قطرات الزيت تُقسّي الشبكة البلاستيكية فتحتك بالشفرات | لأن المزلقات تزيل علامات منظم السرعة المطبوعة على الغطاء"
New text: "لأن الزيت يجذب الغبار الكثيف ويغطي بوابات التهوية الخارجية | لأن رذاذ الزيت يسبب خطر حريق وقصر داخل أجزاء المحرك الحية | لأن قطرات الزيت تُقسّي الشبكة البلاستيكية فتحتك بالشفرات | لأن المزلق يزيل الطبقة الواقية عن شرائح الشبكة البلاستيكية الخارجية"
Why: P8 — Arabic mirror of S55; answer 1 unchanged.

### S57: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.en.json, quiz q2 options
Problem: P8
Old text: "Freshly dusted blades lose weight needed to sustain fast momentum | Switching the seasonal reverse control cuts top speed drastically | Setting the wall regulator to low briefly mimics slow motor drag | A failing motor capacitor or worn bearing needs licensed repair"
New text: "The wall regulator set to high sends too much voltage and makes the motor hum | Switching the seasonal reverse control cuts top speed drastically | Setting the wall regulator to low briefly mimics slow motor drag | A failing motor capacitor or worn bearing needs licensed repair"
Why: P8 — replaces "blades lose weight" absurdity with plausible regulator-overvoltage misconception; answer 3 unchanged.

### S58: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.ar.json, quiz q2 options
Problem: P8
Old text: "فقدان الشفرات النظيفة للوزن اللازم لاستمرار الدوران السريع | تحريك مفتاح عكس الاتجاه الموسمي يخفض السرعة القصوى بشدة | ضبط منظم السرعة الجداري على المنخفض يسبب بطء الدوران | تلف مكثف المحرك أو تآكل المحامل ويتطلب إصلاحًا مرخّصًا"
New text: "منظم السرعة على العالي يرسل جهدًا زائدًا فيجعل المحرك يئز | تحريك مفتاح عكس الاتجاه الموسمي يخفض السرعة القصوى بشدة | ضبط منظم السرعة الجداري على المنخفض يسبب بطء الدوران | تلف مكثف المحرك أو تآكل المحامل ويتطلب إصلاحًا مرخّصًا"
Why: P8 — Arabic mirror of S57; answer 3 unchanged.

### S59: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.en.json, quiz q3 options
Problem: P8
Old text: "A clean dry grille lets air escape faster than tissues can cling | Normal timer overrun spins blades at reduced power after switching | A blocked duct or stuck outside flap often stops exhaust airflow | An open kitchen window removes every suction pull across the hood"
New text: "A clean dry grille reduces friction so the fan pushes air out too weakly | The timer overrun always lowers fan power during cooking | A blocked duct or stuck outside flap often stops exhaust airflow | An open kitchen window removes every suction pull across the hood"
Why: P8 — replaces nonsense clean-grille/timer claims with plausible airflow misconceptions; answer 2 unchanged.

### S60: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.ar.json, quiz q3 options
Problem: P8
Old text: "الشبكة النظيفة تخرج الهواء أسرع من قدرة المنديل على الثبات | المؤقت الإضافي يدوّر الشفرات بقدرة منخفضة بعد الإطفاء | انسداد القناة أو علق البوابة الخارجية يوقف طرد الهواء | فتح نافذة المطبخ يلغي كل أثر للسحب عبر واجهة الشفاط"
New text: "الشبكة النظيفة الجافة تقلل الاحتكاك فتدفع المروحة الهواء للخارج بضعف | المؤقت الإضافي يخفض دائمًا قدرة المروحة أثناء الطبخ | انسداد القناة أو علق البوابة الخارجية يوقف طرد الهواء | فتح نافذة المطبخ يلغي كل أثر للسحب عبر واجهة الشفاط"
Why: P8 — Arabic mirror of S59; answer 2 unchanged.

### S61: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.en.json, quiz q5 options
Problem: P8
Old text: "Trapped heat inside a dusty shell can ignite surrounding lint | A jammed motor forces damp steam back through the intake grille | Continuous humming slowly loosens plastic wall-fixing anchors | Blocked rotors raise running noise until nearby rooms hear hum"
New text: "Trapped heat inside a dusty shell can ignite surrounding lint | A jammed motor pushes damp steam back through the intake grille | Continuous humming slowly loosens the plastic wall-fixing anchors | Blocked rotors make the fan draw less current so the wiring overheats"
Why: P8 — replaces nonsense noise/steam effects with plausible electrical/mechanical misconceptions; answer 0 unchanged.

### S62: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.ar.json, quiz q5 options
Problem: P8
Old text: "لأن الحرارة المحبوسة داخل غلاف مغبر تشعل الوبر المجاور | لأن المحرك المتوقف يدفع البخار الرطب عائدًا عبر الشبكة | لأن الأزيز المتواصل يرخي مسامير التثبيت البلاستيكية بالجدار | لأن الدوار المحشور يرفع الضجيج حتى يصل للغرف المجاورة"
New text: "لأن الحرارة المحبوسة داخل غلاف مغبر تشعل الوبر المجاور | لأن المحرك المتوقف يدفع البخار الرطب عائدًا عبر الشبكة | لأن الأزيز المتواصل يرخي مسامير التثبيت البلاستيكية بالجدار | لأن الدوار المحشور يقلل سحب التيار فتسخن الأسلاك الكهربائية"
Why: P8 — Arabic mirror of S61; answer 0 unchanged.

### S63: content/academy/lessons/electrical/elec-home-electrical-ppe.en.json, quiz q1 options
Problem: P9
Old text: "Metal jewellery weakens the plastic casing on plugs | Bare metal bridges contacts and heats fast or widens shock paths | Watches stop wall switches from latching off cleanly during normal checks | Metal straps draw static charges that routinely trip the main house breaker"
New text: "Metal jewellery scratches plug casings and lets damp air reach live pins | Bare metal bridges contacts and heats fast or widens shock paths | Wristwatches magnetise wall switches so they fail to latch off | Metal straps build static charge that can trip the main breaker"
Why: P9 — replaces three absurd effects with plausible beginner beliefs; answer 1 unchanged.

### S64: content/academy/lessons/electrical/elec-home-electrical-ppe.ar.json, quiz q1 options
Problem: P9
Old text: "لأن المعدن يضعف الغلاف البلاستيكي المحيط بالقوابس المنزلية | لأن المعدن المكشوف قد يصل بين الأطراف ويسخن بسرعة أو يزيد خطر الصدمة | لأن الساعات تمنع مفاتيح الحائط من الثبات في وضع الإطفاء أثناء الفحص | لأن الأساور تولد شحنات ثابتة تفصل القاطع الرئيسي بانتظام"
New text: "لأن المجوهرات المعدنية تخدش أغلفة القوابس وتسمح للهواء الرطب بلمس الدبابيس | لأن المعدن المكشوف قد يصل بين الأطراف ويسخن بسرعة أو يزيد خطر الصدمة | لأن الساعات المغناطيسية تمنع مفاتيح الحائط من الثبات في وضع الإطفاء | لأن الأساور المعدنية تولد شحنة ساكنة قد تفصل القاطع الرئيسي"
Why: P9 — Arabic mirror of S63; answer 1 unchanged.

### S65: content/academy/lessons/electrical/elec-home-electrical-ppe.en.json, quiz q3 options
Problem: P9
Old text: "It can miss live wires through weak batteries or shielded cables | It reads accurately only when pressed bare against copper tips | It needs two-way lighting switched on to light its indicator | It shows a glow solely inside high-load appliance wall sockets"
New text: "It can miss live wires through weak batteries or shielded cables | It only reads correctly when its tip touches the bare copper conductor | It needs a lit two-way switch circuit to power its indicator lamp | It works only on high-load sockets such as kettles and heaters"
Why: P9 — replaces three nonsense operating claims with plausible voltage-pen misconceptions; answer 0 unchanged.

### S66: content/academy/lessons/electrical/elec-home-electrical-ppe.ar.json, quiz q3 options
Problem: P9
Old text: "لأنه قد يفوته كشف السلك الحي بسبب ضعف البطارية أو العزل | لأنه لا يقرأ بدقة إلا عند ملامسة النحاس المكشوف مباشرة | لأنه يحتاج تشغيل مفتاح إنارة ثنائي لإضاءة لمبته الصغيرة | لأنه لا يضيء إلا داخل مقابس الأجهزة الثقيلة عالية الحمل"
New text: "لأنه قد يفوته كشف السلك الحي بسبب ضعف البطارية أو العزل | لأنه لا يقرأ بدقة إلا عند ملامسة طرفه للنحاس العاري | لأنه يحتاج دائرة مفتاح ثنائي مضاءة لتغذية لمبته الصغيرة | لأنه يعمل فقط على المقابس عالية الحمل كالغلايات والسخانات"
Why: P9 — Arabic mirror of S65; answer 0 unchanged.

### S67: content/academy/lessons/electrical/elec-home-electrical-ppe.en.json, quiz q4 options
Problem: P9
Old text: "Hide the pulled plug beneath a cabinet towel | Switch the appliance front button off while keeping its plug in the socket | Keep the pulled plug in plain sight and warn adults not to touch it | Tape the outer breaker panel door shut so nobody can see the switches inside"
New text: "Hide the pulled plug beneath a cabinet towel | Switch the appliance front button off while keeping its plug in the socket | Keep the pulled plug in plain sight and warn adults not to touch it | Tape the outer breaker panel door shut so nobody can open it while you work"
Why: P9 — replaces joke curtain/secrecy wording with plausible dangerous tape trick; answer 2 unchanged.

### S68: content/academy/lessons/electrical/elec-home-electrical-ppe.ar.json, quiz q4 options
Problem: P9
Old text: "إخفاء القابس المفصول تحت خزانة قريبة أو منشفة سميكة عن الأنظار | إطفاء زر الجهاز الأمامي فقط مع إبقاء القابس موصلًا في الجدار | إبقاء القابس المفصول ظاهرًا للعين وإبلاغ البالغين بعدم لمسه | لصق باب لوحة القواطع بشريط لاصق حتى لا يرى أحد المفاتيح"
New text: "إخفاء القابس المفصول تحت خزانة قريبة أو منشفة سميكة عن الأنظار | إطفاء زر الجهاز الأمامي فقط مع إبقاء القابس موصلًا في الجدار | إبقاء القابس المفصول ظاهرًا للعين وإبلاغ البالغين بعدم لمسه | لصق باب لوحة القواطع الخارجي حتى لا يفتحه أحد أثناء عملك"
Why: P9 — Arabic mirror of S67; answer 2 unchanged.

### S69: content/academy/lessons/electrical/elec-home-electrical-ppe.en.json, quiz q5 options
Problem: P9
Old text: "Fixed wall sockets become safe to adjust while the circuit breaker stays on | Thick handles replace dry closed-toe shoes | Ordinary metal hand tools gain matching protection if wrapped tightly in tape | Insulated tools still belong to licensed pros trained in isolation"
New text: "Fixed wall sockets become safe to adjust while the breaker stays on | Thick plastic handles make ordinary shoes unnecessary on dry floors | Any metal screwdriver becomes insulated if its handle is wrapped in tape | Insulated tools still belong to licensed pros trained in isolation"
Why: P9 — replaces joke "replace shoes" with plausible tape-insulation beliefs; answer 3 unchanged.

### S70: content/academy/lessons/electrical/elec-home-electrical-ppe.ar.json, quiz q5 options
Problem: P9
Old text: "تصبح المقابس الجدارية الثابتة آمنة للتعديل أثناء بقاء القاطع مرفوعًا | المقابض البلاستيكية السميكة تغني عن ارتداء حذاء جاف مغلق الأصابع | تكتسب الأدوات المعدنية العادية الحماية نفسها عند لفها بشريط لاصق | تظل الأدوات المعزولة حكرًا على المرخّصين المدرّبين على العزل الآمن"
New text: "تصبح المقابس الجدارية الثابتة آمنة للتعديل أثناء بقاء القاطع مرفوعًا | المقابض البلاستيكية السميكة تجعل الحذاء العادي غير ضروري على أرضية جافة | تصبح أي مفك معدني معزولًا إذا لُفّ مقبضه بشريط لاصق | تظل الأدوات المعزولة حكرًا على المرخّصين المدرّبين على العزل الآمن"
Why: P9 — Arabic mirror of S69; answer 3 unchanged.

### S71: content/academy/lessons/electrical/elec-intercom-handset-basics.en.json, quiz q1 options
Problem: P10
Old text: "The wall bracket screws rarely match older hallway plaster holes | The replacement chime tone sounds sharper than older flat units | A new screen usually requires its own battery backup wall plug | One wiring error can short out the shared riser for other flats"
New text: "The wall bracket screws rarely match older hallway plaster holes | A random handset usually sounds louder than the building's older speakers | A new screen usually requires its own battery backup wall plug | One wiring error can short out the shared riser for other flats"
Why: P10 — replaces silly chime-tone option with plausible speaker-loudness misconception; answer 3 unchanged.

### S72: content/academy/lessons/electrical/elec-intercom-handset-basics.ar.json, quiz q1 options
Problem: P10
Old text: "لأن مسامير القاعدة الجدارية نادرًا ما تطابق ثقوب الجبس القديمة | لأن نغمة الرنين البديلة تبدو أعلى من وحدات الشقق الأقدم | لأن الشاشة الجديدة تحتاج عادةً قابس جدار مستقلًا لبطاريتها | لأن خطأً واحدًا قد يقصر المسار المشترك ويعطّل بقية الشقق"
New text: "لأن مسامير القاعدة الجدارية نادرًا ما تطابق ثقوب الجبس القديمة | لأن السماعة العشوائية عادةً تبدو أعلى صوتًا من سماعات المبنى القديمة | لأن الشاشة الجديدة تحتاج عادةً قابس جدار مستقلًا لبطاريتها | لأن خطأً واحدًا قد يقصر المسار المشترك ويعطّل بقية الشقق"
Why: P10 — Arabic mirror of S71; answer 3 unchanged.

### S73: content/academy/lessons/electrical/elec-intercom-handset-basics.en.json, quiz q3 options
Problem: P10
Old text: "The curled flexible cord linking the wall cradle to the earpiece | The plastic rain hood mounted directly over the outdoor camera | The central intercom power supply tucked inside a utility cabinet | The small volume thumbwheel seated on the bottom of the monitor"
New text: "The power adapter plug hidden behind the indoor handset cradle | The step-down transformer built inside the outdoor call panel | The central intercom power supply tucked inside a utility cabinet | The battery pack inside the indoor video monitor"
Why: P10 — replaces unrelated cord/hood/thumbwheel options with plausible but wrong power-source locations; answer 2 unchanged.

### S74: content/academy/lessons/electrical/elec-intercom-handset-basics.ar.json, quiz q3 options
Problem: P10
Old text: "السلك الحلزوني المرن الذي يصل قاعدة الجدار بقطعة السماعة فقط | الغطاء البلاستيكي الواقي من المطر فوق عدسة الكاميرا الخارجية | وحدة التغذية المركزية المخفية داخل خزانة خدمات أو توزيع | قرص تعديل الصوت الصغير الموجود أسفل جانب الشاشة الداخلية"
New text: "قابس محول الطاقة المخفي خلف قاعدة السماعة الداخلية فقط | محول خفض الجهد المدمج داخل لوحة النداء الخارجية | وحدة التغذية المركزية المخفية داخل خزانة خدمات أو توزيع | بطارية داخل شاشة الفيديو الداخلية"
Why: P10 — Arabic mirror of S73; answer 2 unchanged.

### S75: content/academy/lessons/electrical/elec-intercom-handset-basics.en.json, quiz q4 options
Problem: P10
Old text: "The latch simply stays open longer with no coil heating risk | Repeated strain can overheat the electric strike coil or supply | The indoor speaker volume steps up automatically for late calls | The outdoor call panel mutes itself briefly until released"
New text: "The latch simply stays open longer with no risk to the coil or supply | Repeated strain can overheat the electric strike coil or supply | The indoor speaker volume rises automatically to help late callers hear | The outdoor call panel stops ringing until the release button is freed"
Why: P10 — replaces joke automatic-volume/mute effects with plausible intercom behaviour misconceptions; answer 1 unchanged.

### S76: content/academy/lessons/electrical/elec-intercom-handset-basics.ar.json, quiz q4 options
Problem: P10
Old text: "يبقى القفل مفتوحًا مدة أطول فقط دون أي خطر سخونة بالملف | قد يسخن ملف السقاطة الكهربائية أو وحدة التغذية من الإجهاد | يرتفع صوت السماعة الداخلية تلقائيًا للمكالمات المتأخرة | تصمت لوحة النداء الخارجية قليلًا حتى تترك زر الفتح"
New text: "يبقى القفل مفتوحًا مدة أطول فقط دون أي خطر سخونة بالملف | قد يسخن ملف السقاطة الكهربائية أو وحدة التغذية من الإجهاد | يرتفع صوت السماعة الداخلية تلقائيًا لمساعدة المتأخرين على السماع | تتوقف لوحة النداء الخارجية عن الرنين حتى يُحرّر زر الفتح"
Why: P10 — Arabic mirror of S75; answer 1 unchanged.

### S77: content/academy/lessons/electrical/elec-led-flicker-and-dimming.en.json, quiz q1 options
Problem: P11
Old text: "High-brightness LEDs overload ordinary household lighting wires | Short LED lamp bases struggle to grip deep dimmer socket springs | Older warm shades trap heat enough to pulse the bulb immediately | The dimmer lacks LED compatibility or the bulb is non-dimmable"
New text: "Extra-bright LEDs draw more current than ordinary household lighting wires allow | The short lamp base sits too loosely in the dimmer socket to make steady contact | The older warm shade traps heat that makes the bulb pulse immediately | The dimmer lacks LED compatibility or the bulb is non-dimmable"
Why: P11 — replaces impossible spring/brightness effects with plausible dimmer/socket/heat misconceptions; answer 3 unchanged.

### S78: content/academy/lessons/electrical/elec-led-flicker-and-dimming.ar.json, quiz q1 options
Problem: P11
Old text: "لأن مصابيح الليد الساطعة تثقل أسلاك الإنارة المنزلية العادية | لأن قواعد الليد القصيرة لا تمسك نوابض الدوايات العميقة جيدًا | لأن الأغطية الدافئة القديمة تحبس الحرارة فينبض الضوء فورًا | لأن المخفّت غير متوافق مع الليد أو المصباح غير قابل للتعتيم"
New text: "لأن مصابيح الليد فائقة السطوع تسحب تيارًا أكبر من قدرة أسلاك الإنارة | لأن قاعدة المصباح القصيرة تجلس مرتخية في دواية المخفّت فلا تتلامس بثبات | لأن الغطاء القديم الدافئ يحبس الحرارة فينبض الضوء فورًا | لأن المخفّت غير متوافق مع الليد أو المصباح غير قابل للتعتيم"
Why: P11 — Arabic mirror of S77; answer 3 unchanged.

### S79: content/academy/lessons/electrical/elec-led-flicker-and-dimming.en.json, quiz q2 options
Problem: P11
Old text: "One table lamp blinking slightly when turned low on a plug-in dial | Lights across several rooms dimming alongside crackling wall switches | A boxed spare bulb lacking a faint yellow tint label on its carton | One enclosed dome lamp fading slowly after years of steady evening use"
New text: "One table lamp blinking slightly when turned low on a plug-in dial | Lights across several rooms dimming alongside crackling wall switches | One dimmable lamp pulsing gently while its wall dimmer is turned low | One enclosed dome lamp fading slowly after years of steady evening use"
Why: P11 — replaces unrelated carton-label option with plausible harmless dimmer symptom; answer 1 unchanged.

### S80: content/academy/lessons/electrical/elec-led-flicker-and-dimming.ar.json, quiz q2 options
Problem: P11
Old text: "ومضة خفيفة بمصباح طاولة واحد عند خفض قرصه القابل للتوصيل | خفوت الإضاءة بعدة غرف مع طقطقة صادرة من مفاتيح الحائط | غياب ملصق نغمة اللون الصفراء على علبة مصباح احتياطي مغلقة | خفوت تدريجي لقبة سقف مغلقة واحدة بعد سنوات استخدام طويلة"
New text: "ومضة خفيفة بمصباح طاولة واحد عند خفض قرصه القابل للتوصيل | خفوت الإضاءة بعدة غرف مع طقطقة صادرة من مفاتيح الحائط | مصباح واحد قابل للتعتيم ينبض برفق أثناء خفض المخفّت الجداري | خفوت تدريجي لقبة سقف مغلقة واحدة بعد سنوات استخدام طويلة"
Why: P11 — Arabic mirror of S79; answer 1 unchanged.

### S81: content/academy/lessons/electrical/elec-led-flicker-and-dimming.en.json, quiz q4 options
Problem: P11
Old text: "Try fitting a hotter filament bulb well above the shade sticker limit | Keep tapping the dome cover gently until the flicker stops for good | Switch that circuit off and ask a licensed pro to inspect the holder | Tape the light switch upward so fewer cycles wear out the LED driver"
New text: "Fit a higher-power filament bulb well above the shade sticker limit | Tap the dome cover gently until the flicker stops for good | Switch that circuit off and ask a licensed pro to inspect the holder | Keep the switch taped on so the bulb stays warm and stops flickering"
Why: P11 — removes absurd tap/tape-fewer-cycles ideas, keeps plausible unsafe responses; answer 2 unchanged.

### S82: content/academy/lessons/electrical/elec-led-flicker-and-dimming.ar.json, quiz q4 options
Problem: P11
Old text: "تجربة مصباح فتيل أعلى حرارة من حد ملصق الغطاء السقفي | النقر بلطف على القبة الزجاجية حتى يتوقف الوميض نهائيًا | إطفاء تلك الدائرة وطلب فحص الدواية من كهربائي مرخّص | لصق مفتاح الحائط مرفوعًا حتى لا يجهد محول الليد الداخلي"
New text: "تركيب مصباح فتيل أعلى قدرة من حد ملصق الغطاء السقفي | النقر بلطف على القبة الزجاجية حتى يتوقف الوميض نهائيًا | إطفاء تلك الدائرة وطلب فحص الدواية من كهربائي مرخّص | إبقاء المفتاح ملصقًا مرفوعًا ليبقى المصباح دافئًا ويتوقف الوميض"
Why: P11 — Arabic mirror of S81; answer 2 unchanged.

### S83: content/academy/lessons/electrical/elec-led-flicker-and-dimming.en.json, quiz q5 options
Problem: P11
Old text: "Closed glass shades reflect excess light back onto LED sensors | Trapped heat stresses the internal driver if not enclosed-rated | Sealed bowls trap gentle moisture that dims the outer lens fast | Tight domes put pressure on screw bases as bulbs expand softly"
New text: "Closed glass shades reflect excess light back into the LED driver until it blinks | Trapped heat stresses the internal driver if not enclosed-rated | Sealed bowls trap condensation that clouds the outer lens and stops the light | Tight domes press on the bulb base as the glass expands during warm-up"
Why: P11 — replaces absurd sensor/soft-expansion effects with plausible enclosed-fixture beliefs; answer 1 unchanged.

### S84: content/academy/lessons/electrical/elec-led-flicker-and-dimming.ar.json, quiz q5 options
Problem: P11
Old text: "لأن الأغطية المغلقة تعكس الضوء الزائد نحو حساسات المصباح | لأن الحرارة المحبوسة تجهد محوله الداخلي غير المصنّف للإغلاق | لأن الأوعية المحكمة تحبس رطوبة خفيفة تغبّش العدسة سريعًا | لأن القبب الضيقة تضغط على القاعدة اللولبية عند تمدد المصباح"
New text: "لأن الأغطية المغلقة تعكس الضوء الزائد نحو محول الليد حتى يومض | لأن الحرارة المحبوسة تجهد محوله الداخلي غير المصنّف للإغلاق | لأن الأوعية المحكمة تحبس تكاثفًا يغبّش العدسة الخارجية ويحجب الضوء | لأن القبب الضيقة تضغط على قاعدة المصباح عند تمدد الزجاج بالحرارة"
Why: P11 — Arabic mirror of S83; answer 1 unchanged.

### S85: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json, quiz q1 options
Problem: P12
Old text: "Ordinary dust rising upward from warm room air around trim edges | Slight plaster shrinkage separating paint from the recessed ring | Subtle yellowing caused by sunlight bouncing off pale flooring | Heat buildup from poor clearance, oversized lamp, or loose joint"
New text: "Ordinary dust rising upward from warm room air around trim edges | Slight plaster shrinkage separating paint from the recessed ring | Natural ageing of ceiling paint above a warm light fitting | Heat buildup from poor clearance, oversized lamp, or loose joint"
Why: P12 — replaces impossible sunlight-from-flooring explanation with plausible paint-ageing belief; answer 3 unchanged.

### S86: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json, quiz q1 options
Problem: P12
Old text: "غبار عادي يتصاعد مع هواء الغرفة الدافئ حول حافة الإطار | انكماش بسيط للجبس يفصل الطلاء قليلًا عن الحلقة الغاطسة | اصفرار خفيف ناتج عن انعكاس ضوء الشمس من الأرضية الفاتحة | تراكم حرارة لقلة الخلوص أو مصباح زائد أو ارتخاء التوصيل"
New text: "غبار عادي يتصاعد مع هواء الغرفة الدافئ حول حافة الإطار | انكماش بسيط للجبس يفصل الطلاء قليلًا عن الحلقة الغاطسة | تقادم طبيعي لطلاء السقف فوق وحدة إنارة دافئة | تراكم حرارة لقلة الخلوص أو مصباح زائد أو ارتخاء التوصيل"
Why: P12 — Arabic mirror of S85; answer 3 unchanged.

### S87: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json, quiz q2 options
Problem: P12
Old text: "It runs cool enough to sit buried inside loose attic insulation | It replaces wall light switches with built-in motion sensors | It has built-in LEDs and a driver with no ordinary bulb socket | It accepts halogen bulbs safely whenever lowered via a dimmer"
New text: "It runs cool enough to sit safely buried under loose attic insulation | It replaces the wall light switch with a built-in motion sensor | It has built-in LEDs and a driver with no ordinary bulb socket | It accepts ordinary halogen bulbs whenever the circuit is dimmable"
Why: P12 — makes the dangerous insulation belief and other distractors plausible beginner misconceptions; answer 2 unchanged.

### S88: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json, quiz q2 options
Problem: P12
Old text: "يعمل ببرودة تسمح بدفنه داخل عزل السقف دون أي فراغ هوائي | يغني عن مفاتيح الحائط لوجود حساس حركة مدمج في كل لوح | يضم شرائح ليد ومحولًا مدمجَين بلا دواية مصباح تقليدي | يقبل مصابيح الهالوجين بأمان عند خفض إضاءته عبر مخفّت"
New text: "يعمل ببرودة تسمح بدفنه بأمان تحت عزل السقف المفكوك | يستبدل مفتاح الحائط بحساس حركة مدمج في اللوح | يضم شرائح ليد ومحولًا مدمجَين بلا دواية مصباح تقليدي | يقبل مصابيح الهالوجين العادية متى كانت الدائرة قابلة للتعتيم"
Why: P12 — Arabic mirror of S87; answer 2 unchanged.

### S89: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json, quiz q3 options
Problem: P12
Old text: "The strain-relief grip seated inside the ceiling rose canopy cover | The decorative translucent diffuser bowl fitted underneath the bulb | The reflective metal liner wrapped loosely inside a fabric lamp shade | The threaded outer collar holding the plastic bulb dome in place"
New text: "The strain-relief grip seated inside the ceiling rose canopy cover | The threaded lamp holder ring screwed onto the pendant shade holder | The decorative ceiling canopy plate screwed flat against the plaster | The insulated suspension cord tied in a knot inside the shade holder"
Why: P12 — replaces unrelated fixture parts with plausible but wrong cord-gripping parts; answer 0 unchanged.

### S90: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json, quiz q3 options
Problem: P12
Old text: "مشبك تخفيف الشد المثبت داخل غطاء وردة السقف العلوية | الناشر الزجاجي الشفاف المثبت أسفل المصباح لتخفيف الوهج | البطانة المعدنية العاكسة الموضوعة برفق داخل ظل القماش | الطوق البلاستيكي الخارجي المحيط بعنق قبة المصباح فقط"
New text: "مشبك تخفيف الشد المثبت داخل غطاء وردة السقف العلوية | حلقة الدواية الملولبة المثبتة في حامل الظلة المعلق | لوحة وردة السقف التزيينية المثبتة بمسامير على الجبس | سلك التعليق المعزول المعقود داخل حامل الظلة"
Why: P12 — Arabic mirror of S89; answer 0 unchanged.

### S91: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json, quiz q4 options
Problem: P12
Old text: "Heavy glass slightly reduces the lumen spread across wide rooms | Excess weight strains the ceiling grip and risks torn conductors | Wide glass bowls trap extra dust inside the upper shade rim | Thick globes slow cooling air around low-power LED bulb bases"
New text: "Heavy glass blocks part of the light so the bulb must work harder | Excess weight strains the ceiling grip and risks torn conductors | Wide glass bowls collect more dust and darken the room quickly | Thick globes stop a low-power LED bulb from dissipating its heat"
Why: P12 — replaces nonsense options with plausible light/heat/dust beliefs; answer 1 unchanged.

### S92: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json, quiz q4 options
Problem: P12
Old text: "لأن الزجاج الثقيل يقلل انتشار اللومن قليلًا في الغرف الواسعة | لأن الوزن الزائد يجهد مشبك السقف ويخاطر بتمزق الموصلات | لأن الأوعية العريضة تجمع غبارًا إضافيًا داخل حافة الظلة | لأن الكرات السميكة تبطئ هواء التبريد حول قاعدة الليد فقط"
New text: "لأن الزجاج الثقيل يحجب جزءًا من الضوء فيضطر المصباح للعمل أكثر | لأن الوزن الزائد يجهد مشبك السقف ويخاطر بتمزق الموصلات | لأن الأوعية العريضة تجمع غبارًا أكثر فتعتم الغرفة سريعًا | لأن الكرات السميكة تمنع مصباح الليد الضعيف من تبديد حرارته"
Why: P12 — Arabic mirror of S91; answer 1 unchanged.

### S93: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json, quiz q5 options
Problem: P12
Old text: "The maximum allowed bulb power matching fixture heat limits | The recommended colour warmth rating suited to plaster ceilings | The exact cord drop distance suggested above dining room tables | The diameter of the ceiling canopy screw holes behind the trim"
New text: "The maximum allowed bulb power matching fixture heat limits | The recommended colour warmth rating for dining room ceiling plaster | The suggested cord drop distance above dining room tables | The diameter of the ceiling canopy screw holes behind the trim"
Why: P12 — keeps answer 0 but trims awkward "exact" and implausible options into plausible markings; answer 0 unchanged.

### S94: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json, quiz q5 options
Problem: P12
Old text: "الحد الأقصى المسموح لقدرة المصباح وفق حدود حرارة الوحدة | درجة لون الإضاءة الموصى بها لملاءمة دهان أسقف الجبس | طول سلك التعليق المقترح أعلى طاولات الطعام بالمنزل | قطر ثقوب مسامير غطاء وردة السقف المخفية خلف الحافة"
New text: "الحد الأقصى المسموح لقدرة المصباح وفق حدود حرارة الوحدة | درجة لون الإضاءة الموصى بها لدهان أسقف غرف الطعام | مسافة تدلي السلك المقترحة فوق طاولات الطعام | قطر ثقوب مسامير غطاء وردة السقف خلف الحافة"
Why: P12 — Arabic mirror of S93; answer 0 unchanged.

### S95: content/academy/lessons/electrical/elec-live-neutral-earth.en.json, quiz q1 options
Problem: P13
Old text: "It returns half of the working current back to reduce heat in neutral | It feeds extra power to heating elements whenever heavy loads start up | It steadies lighting voltage across rooms on the same breaker circuit | It stays idle during normal use and waits to guide fault current safely"
New text: "It returns half of the working current back to reduce heat in neutral | It carries half the working current during normal operation to share the load | It steadies lighting voltage across rooms on the same breaker circuit | It stays idle during normal use and waits to guide fault current safely"
Why: P13 — replaces absurd heating-element claim with plausible current-sharing misconception; answer 3 unchanged.

### S96: content/academy/lessons/electrical/elec-live-neutral-earth.ar.json, quiz q1 options
Problem: P13
Old text: "يعيد نصف تيار التشغيل إلى اللوحة ليقلل حرارة الخط المحايد | يمد عناصر التسخين بطاقة إضافية عند بدء تشغيل الأحمال الثقيلة | يثبّت جهد الإنارة بين الغرف المتصلة بالقاطع الفرعي نفسه | يبقى بلا تيار عادةً وينتظر توجيه تيار العطل بأمان عند الخلل"
New text: "يعيد نصف تيار التشغيل إلى اللوحة ليقلل حرارة الخط المحايد | يحمل نصف تيار التشغيل أثناء العمل العادي لتقاسم الحمل | يثبّت جهد الإنارة بين الغرف المتصلة بالقاطع الفرعي نفسه | يبقى بلا تيار عادةً وينتظر توجيه تيار العطل بأمان عند الخلل"
Why: P13 — Arabic mirror of S95; answer 3 unchanged.

### S97: content/academy/lessons/electrical/elec-live-neutral-earth.en.json, quiz q2 options
Problem: P13
Old text: "It waits until a cable jacket turns soft enough to raise room temperature | It detects a mismatch between current leaving on live and returning on neutral | It listens for arcing noise vibrating through the metal casing of appliances | It senses whenever total power drawn exceeds the main utility meter limit"
New text: "It measures how warm the cable jacket becomes near the appliance | It detects a mismatch between current leaving on live and returning on neutral | It senses high-frequency noise from sparking at loose terminals | It senses whenever total power drawn exceeds the main utility meter limit"
Why: P13 — replaces absurd temperature/arcing-listening claims with plausible RCD misconceptions; answer 1 unchanged.

### S98: content/academy/lessons/electrical/elec-live-neutral-earth.ar.json, quiz q2 options
Problem: P13
Old text: "ينتظر حتى تلين مادة العزل وترتفع درجة حرارة هواء الغرفة المحيطة | يرصد أي فرق بين التيار الخارج عبر الحار والتيار العائد عبر المحايد | يلتقط صوت الشرر المنتقل عبر الهيكل المعدني للأجهزة الكهربائية | يستشعر تجاوز إجمالي القدرة المسحوبة لحد عداد الكهرباء الرئيسي"
New text: "يقيس مدى سخونة غلاف الكابل قرب الجهاز | يرصد أي فرق بين التيار الخارج عبر الحار والتيار العائد عبر المحايد | يلتقط ضجيج التردد العالي من الشرر عند الأطراف المرتخية | يستشعر تجاوز إجمالي القدرة المسحوبة لحد عداد الكهرباء الرئيسي"
Why: P13 — Arabic mirror of S97; answer 1 unchanged.

### S99: content/academy/lessons/electrical/elec-live-neutral-earth.en.json, quiz q3 options
Problem: P13
Old text: "Neutral turns directly into protective earth whenever wall switches drop off | Neutral stops working entirely inside rooms fitted with two-way light switches | Neutral carries normal return current and can become live under wiring faults | Neutral is only insulated lightly because voltage never passes back along it"
New text: "Neutral becomes a protective earth conductor whenever a wall switch is turned off | Neutral carries no current in rooms fitted with two-way switches | Neutral carries normal return current and can become live under wiring faults | Neutral is only insulated lightly because voltage never passes back along it"
Why: P13 — replaces impossible earth-conversion/two-way claims with plausible assumptions; answer 2 unchanged.

### S100: content/academy/lessons/electrical/elec-live-neutral-earth.ar.json, quiz q3 options
Problem: P13
Old text: "لأن المحايد يتحول إلى تأريض وقائي كلما أُطفئت مفاتيح الإنارة | لأن المحايد يتوقف تمامًا في الغرف المزودة بمفاتيح إنارة مزدوجة | لأنه يحمل تيار العودة وقد يصبح حيًا عند وجود أعطال في التمديدات | لأنه معزول بغلاف خفيف لأن الجهد لا يمر راجعًا عبره مطلقًا"
New text: "لأن المحايد يتحول إلى موصل تأريض عند إطفاء مفتاح الإنارة | لأن المحايد لا يحمل تيارًا في الغرف ذات المفاتيح المزدوجة | لأنه يحمل تيار العودة وقد يصبح حيًا عند وجود أعطال في التمديدات | لأنه معزول بغلاف خفيف لأن الجهد لا يمر راجعًا عبره مطلقًا"
Why: P13 — Arabic mirror of S99; answer 2 unchanged.

### S101: content/academy/lessons/electrical/elec-live-neutral-earth.en.json, quiz q5 options
Problem: P13
Old text: "The adapter may slightly dim nearby kitchen lights during spin cycles | Two-pin adapters only handle dry items running off low-voltage bricks | Removing the earth path can leave the metal casing live during a fault | The plug pins loosen inside older sockets causing harmless mild clicks"
New text: "The adapter may overheat and dim nearby kitchen lights during the spin cycle | Two-pin adapters are only intended for low-voltage appliances and chargers | Removing the earth path can leave the metal casing live during a fault | The plug pins loosen in older sockets and make harmless clicking sounds"
Why: P13 — replaces nonsense options with plausible lighting/charger/pin beliefs; answer 2 unchanged.

### S102: content/academy/lessons/electrical/elec-live-neutral-earth.ar.json, quiz q5 options
Problem: P13
Old text: "لأن المحول قد يخفت إضاءة المطبخ قليلًا أثناء دورة العصر | لأن المحولات الثنائية لا تناسب إلا الأجهزة العاملة بمحول خارجي | لأن غياب التأريض قد يترك الهيكل المعدني مكهربًا عند حدوث عطل | لأن الدبابيس ترتخي في المقابس القديمة فتصدر طقطقة خفيفة غير ضارة"
New text: "لأن المحول قد يسخن ويخفت إضاءة المطبخ أثناء دورة العصر | لأن المحولات الثنائية مخصصة فقط للأجهزة منخفضة الجهد والشواحن | لأن غياب التأريض قد يترك الهيكل المعدني مكهربًا عند حدوث عطل | لأن الدبابيس ترتخي في المقابس القديمة فتصدر طقطقة خفيفة غير ضارة"
Why: P13 — Arabic mirror of S101; answer 2 unchanged.

### S103: content/academy/lessons/electrical/elec-low-voltage-basics.en.json, quiz q1 options
Problem: P14
Old text: "Approved adapters shut down charging whenever wall outlets feel warm | Knock-off adapters simply charge phones slower than maker originals | Approved bricks use thicker plastic shells solely to prevent scratches | Poor internal barriers in knock-offs can let mains reach the user cord"
New text: "Approved adapters stop charging automatically whenever the wall outlet feels warm | Knock-off adapters simply charge phones slower than maker originals | Approved bricks use thicker plastic shells solely to prevent scuffs | Poor internal barriers in knock-offs can let mains reach the user cord"
Why: P14 — replaces "prevent scratches" absurdity with a plausible product belief; answer 3 unchanged.

### S104: content/academy/lessons/electrical/elec-low-voltage-basics.ar.json, quiz q1 options
Problem: P14
Old text: "المحولات المعتمدة توقف الشحن تلقائيًا كلما دافأ المقبس الجداري | المحولات المقلدة تشحن الهواتف بسرعة أبطأ من الشاحن الأصلي فقط | الوحدات المعتمدة تستخدم غلافًا بلاستيكيًا أسمك لمنع الخدوش فقط | ضعف العزل الداخلي في المقلد قد ينقل جهد الشبكة إلى سلك الشحن"
New text: "المحولات المعتمدة توقف الشحن تلقائيًا كلما شعرت بسخونة المقبس | المحولات المقلدة تشحن الهواتف بسرعة أبطأ من الشاحن الأصلي فقط | الوحدات المعتمدة تستخدم أغلفة بلاستيكية أسمك لمنع الخدوش فقط | ضعف العزل الداخلي في المقلد قد ينقل جهد الشبكة إلى سلك الشحن"
Why: P14 — Arabic mirror of S103; answer 3 unchanged.

### S105: content/academy/lessons/electrical/elec-low-voltage-basics.en.json, quiz q2 options
Problem: P14
Old text: "Metal objects drain charge slowly with zero risk of external heat | Keys wear thin the outer wrapper ink without causing sparks | Metal bridging both terminals causes sudden heat or fire | Coins stop fresh alkaline batteries from holding full voltage later"
New text: "Metal objects only drain the battery slowly without producing heat | Keys rub the printed wrapper off without causing heat or sparks | Metal bridging both terminals causes sudden heat or fire | Coins stop fresh alkaline batteries from holding full voltage later"
Why: P14 — replaces opaque "wrapper ink" claim with plausible wrapper/heat misconception; answer 2 unchanged.

### S106: content/academy/lessons/electrical/elec-low-voltage-basics.ar.json, quiz q2 options
Problem: P14
Old text: "لأن المعادن تفرغ الشحنة ببطء دون أي خطر من تولد حرارة خارجية | لأن المفاتيح تمسح بيانات الغلاف الخارجي دون التسبب بأي شرر | لأن تلامس المعدن بالقطبين يولّد حرارة قصر مفاجئة أو حريقًا | لأن العملات تمنع البطاريات الجديدة من الاحتفاظ بجهدها الكامل"
New text: "لأن المعادن تفرغ الشحنة ببطء فقط دون إنتاج أي حرارة | لأن المفاتيح تزيل الطباعة عن الغلاف دون إحداث حرارة أو شرر | لأن تلامس المعدن بالقطبين يولّد حرارة قصر مفاجئة أو حريقًا | لأن العملات تمنع البطاريات الجديدة من الاحتفاظ بجهدها الكامل"
Why: P14 — Arabic mirror of S105; answer 2 unchanged.

### S107: content/academy/lessons/electrical/elec-low-voltage-basics.en.json, quiz q3 options
Problem: P14
Old text: "Drain it flat slowly under a cool towel before checking its size again | Stop using it straight away and take it to a hazardous battery drop-off | Press the bulge gently flat between books so the casing closes neatly | Keep charging it outdoors only in dry afternoon shade beside a wall"
New text: "Drain it flat slowly under a cool towel and check whether it shrinks | Stop using it straight away and take it to a hazardous battery drop-off | Press the bulge flat gently between two heavy books so the casing closes | Keep using it outdoors in dry shade only and never charge it indoors"
Why: P14 — keeps answer 1 and turns joke "between books" into a plausible but unsafe belief; answer 1 unchanged.

### S108: content/academy/lessons/electrical/elec-low-voltage-basics.ar.json, quiz q3 options
Problem: P14
Old text: "تفريغ شحنته ببطء تحت منشفة باردة ثم معاودة فحص شكله مجددًا | إيقاف استخدامه فورًا وتسليمه لنقطة تدوير البطاريات الخطرة | ضغط الانتفاخ بلطف بين كتابين ثقيلين حتى يعود الغلاف مستويًا | متابعة شحنه في الخارج فقط تحت ظل جاف بجانب جدار المنزل"
New text: "تفريغ شحنته ببطء تحت منشفة باردة وفحص إن كان يتقلص | إيقاف استخدامه فورًا وتسليمه لنقطة تدوير البطاريات الخطرة | ضغط الانتفاخ بلطف بين كتابين ثقيلين حتى يعود الغلاف مستويًا | متابعته خارج المنزل فقط في ظل جاف وعدم شحنه في الداخل"
Why: P14 — Arabic mirror of S107; answer 1 unchanged.

### S109: content/academy/lessons/electrical/elec-low-voltage-basics.en.json, quiz q4 options
Problem: P14
Old text: "Soft fabrics trap heat and turn minor faults into fires | Hard wooden tables cool batteries faster than open bedside shelves | Cushions bend charging plugs gently with no effect on brick warmth | Bed sheets attract static dust around unused output charging ports"
New text: "Soft fabrics trap heat and turn minor faults into fires | Wooden tables keep batteries cooler than open bedside shelves do | Cushions bend the charging plug gently without affecting charger warmth | Bed sheets attract static dust that blocks unused charging ports"
Why: P14 — replaces nonsense cooling/static claims with plausible surface/heat beliefs; answer 0 unchanged.

### S110: content/academy/lessons/electrical/elec-low-voltage-basics.ar.json, quiz q4 options
Problem: P14
Old text: "لأن الأقمشة تحبس حرارة الشحن وتحول العطل البسيط إلى حريق سريع | لأن الطاولات الخشبية تبرد البطاريات أسرع من الأرفف المكشوفة | لأن الوسائد تثني قوابس الشحن بلطف دون رفع حرارة المحول أبدًا | لأن الأغطية تجذب غبارًا ساكنًا حول منافذ الشحن غير المستخدمة"
New text: "لأن الأقمشة تحبس حرارة الشحن وتحول العطل البسيط إلى حريق سريع | لأن الطاولات الخشبية تحفظ البطاريات أبرد من الأرفف المكشوفة | لأن الوسائد تثني قوابس الشحن بلطف دون رفع حرارة المحول أبدًا | لأن الأغطية تجذب غبارًا ساكنًا حول منافذ الشحن غير المستخدمة"
Why: P14 — Arabic mirror of S109; answer 0 unchanged.

### S111: content/academy/lessons/electrical/elec-low-voltage-basics.en.json, quiz q5 options
Problem: P14
Old text: "Only the small barrel tip sliding gently into the laptop side port | The wall plug pins and thick input cord running into the brick body | The cool slim low-voltage lead running between brick and laptop base | The outer plastic carrying strap looped neatly around the flat lead"
New text: "Only the small barrel tip sliding gently into the laptop side port | The wall plug pins and thick input cord running into the brick body | The cool slim low-voltage lead running between brick and laptop base | The plastic cable wrap tied around the adapter during storage"
Why: P14 — replaces absurd carrying-strap option with plausible wrap confusion; answer 1 unchanged.

### S112: content/academy/lessons/electrical/elec-low-voltage-basics.ar.json, quiz q5 options
Problem: P14
Old text: "طرف القابس الدائري الصغير الذي يدخل جانب الحاسوب المحمول فقط | دبابيس قابس الجدار والسلك السميك الداخل نحو جسم المحول | سلك الخرج الرفيع البارد الممتد بين المحول وقاعدة الحاسوب | الحزام البلاستيكي الخارجي الملفوف حول السلك للتخزين المرتب"
New text: "طرف القابس الدائري الصغير الذي يدخل جانب الحاسوب المحمول فقط | دبابيس قابس الجدار والسلك السميك الداخل نحو جسم المحول | سلك الخرج الرفيع البارد الممتد بين المحول وقاعدة الحاسوب | الغلاف البلاستيكي الملفوف حول المحول أثناء التخزين"
Why: P14 — Arabic mirror of S111; answer 1 unchanged.

### S113: content/academy/lessons/electrical/elec-low-voltage-cables-id.en.json, quiz q1 options
Problem: P15
Old text: "Coaxial cable designed to carry television aerial or satellite signals | Flat twin lighting flex meant strictly for portable bedside lamps | Thin intercom bell wire feeding low-voltage push buttons outdoors | Clear-ended Ethernet cable connecting home routers to laptops"
New text: "Coaxial cable with a braided shield and round screw-fit plug | Flat twin lighting flex with a moulded two-pin plug | Thin twin bell wire with small bare-ended cores | Ethernet patch lead with a clear rectangular clip plug"
Why: P15 — removes the repeated "television aerial" clue and makes wrong options serious cable candidates; answer 0 unchanged.

### S114: content/academy/lessons/electrical/elec-low-voltage-cables-id.ar.json, quiz q1 options
Problem: P15
Old text: "الكابل المحوري المصمم لنقل إشارات هوائي التلفاز أو الأطباق | سلك الإنارة المسطح المزدوج المخصص لمصابيح السرير المتنقلة فقط | سلك جرس الإنتركم الرفيع المغذي لأزرار النداء بالباب | كابل إيثرنت ذو الطرف الشفاف لربط الراوتر بالحاسوب المحمول فقط"
New text: "كابل محوري بدرع مجدول وقابس لولبي دائري | سلك إنارة مسطح ثنائي بقابس مقولب ثنائي الدبوس | سلك جرس رفيع ثنائي بأطراف صغيرة عارية | كابل شبكة إيثرنت بقابس مستطيل شفاف بمشبك"
Why: P15 — Arabic mirror of S113; answer 0 unchanged.

### S115: content/academy/lessons/electrical/elec-low-voltage-cables-id.en.json, quiz q2 options
Problem: P15
Old text: "Parallel mains leads drain power slowly out of connected routers | Separation cuts shock transfer risk and mains hum interference | Warm mains jackets make thin network plugs brittle right away | Close data cords lower insulation strength on thick power leads"
New text: "Running them together lets mains current drain slowly into the data cable | Separation cuts shock transfer risk and mains hum interference | Warm mains jackets make thin network plugs brittle over time | Nearby data cords lower the insulation strength of thick power leads"
Why: P15 — replaces invented immediate-brittleness and insulation changes with plausible interference misconceptions; answer 1 unchanged.

### S116: content/academy/lessons/electrical/elec-low-voltage-cables-id.ar.json, quiz q2 options
Problem: P15
Old text: "لأن الأسلاك المتوازية تضعف طاقة أجهزة الراوتر المتصلة ببطء | لأن الفصل يقلل خطر انتقال الصدمة وتشويش الطنين الكهربائي | لأن دفء أسلاك الطاقة يجعل قوابس الشبكة الرفيعة هشة فورًا | لأن قرب أسلاك البيانات يضعف عزل كابلات الكهرباء السميكة"
New text: "لأن تمريرهما معًا يسمح للتيار الرئيسي بالتسرب ببطء إلى كابل البيانات | لأن الفصل يقلل خطر انتقال الصدمة وتشويش الطنين الكهربائي | لأن دفء أغلفة الكهرباء يجعل قوابس الشبكة الرفيعة هشة مع الوقت | لأن قرب أسلاك البيانات يضعف عزل كابلات الكهرباء السميكة"
Why: P15 — Arabic mirror of S115; answer 1 unchanged.

### S117: content/academy/lessons/electrical/elec-low-voltage-cables-id.en.json, quiz q4 options
Problem: P15
Old text: "Thick flat sheathing terminating inside a fused three-pin wall plug | Rigid round copper shielding ending in a threaded metal barrel plug | Clear rectangular clip-in connector over twisted internal fine pairs | Heavy braided cloth cord tied around a heated iron strain-relief collar"
New text: "Thick flat sheathing ending in a fused three-pin wall plug | Rigid round copper shielding ending in a threaded metal barrel plug | Clear rectangular clip-in connector over twisted internal fine pairs | Braided cloth cord with a moulded strain relief from an old iron"
Why: P15 — turns unrelated iron description into a plausible older cord candidate; answer 2 unchanged.

### S118: content/academy/lessons/electrical/elec-low-voltage-cables-id.ar.json, quiz q4 options
Problem: P15
Old text: "غلاف سميك مسطح ينتهي داخل قابس جداري ثلاثي مزود بفيوز حماية | درع نحاسي دائري صلب ينتهي بموصل معدني أسطواني | موصل مستطيل شفاف بمشبك يغطي أزواجًا داخلية دقيقة مجدولة | سلك قماشي سميك مربوط بطوق تخفيف شد لمكواة ملابس ساخنة جدًا"
New text: "غلاف سميك مسطح ينتهي في قابس جداري ثلاثي مزود بفيوز حماية | درع نحاسي دائري صلب ينتهي بموصل معدني أسطواني | موصل مستطيل شفاف بمشبك يغطي أزواجًا داخلية دقيقة مجدولة | سلك قماشي مجدول بطوق تخفيف شد مقولب من مكواة قديمة"
Why: P15 — Arabic mirror of S117; answer 2 unchanged.

### S119: content/academy/lessons/electrical/elec-low-voltage-cables-id.en.json, quiz q5 options
Problem: P15
Old text: "Sharp bends raise outer jacket heat inside nearby wall conduits | Crushing the inner core and shield weakens TV signal reception | Tight corners slowly pull the metal plug loose from TV inputs | Kinked coax stops aerial dishes outside from sensing daylight"
New text: "Sharp bends heat the outer jacket and raise the risk of cable fire | Crushing the inner core and shield weakens TV signal reception | Tight corners slowly pull the metal plug loose from the TV input | Kinked coax lets rainwater enter the shield and ruin the aerial"
Why: P15 — replaces "sensing daylight" absurdity and implausible heat effect with plausible damage beliefs; answer 1 unchanged.

### S120: content/academy/lessons/electrical/elec-low-voltage-cables-id.ar.json, quiz q5 options
Problem: P15
Old text: "لأن الثنيات الحادة ترفع حرارة الغلاف داخل قنوات الجدار | لأن تضرر النواة والدرع يضعف جودة استقبال إشارة التلفاز | لأن الزوايا الضيقة تسحب الموصل المعدني تدريجيًا من التلفاز | لأن التواء الكابل يمنع طبق الاستقبال من استشعار الإشارة"
New text: "الثنيات الحادة تسخّن الغلاف الخارجي وترفع خطر حريق الكابل | لأن تضرر النواة والدرع يضعف جودة استقبال إشارة التلفاز | الزوايا الضيقة تسحب الموصل المعدني تدريجيًا من مدخل التلفاز | الالتواء الحاد يسمح لماء المطر بدخول الدرع فيتلف الهوائي"
Why: P15 — Arabic mirror of S119 and fixes "لأن..." grammar; answer 1 unchanged.

### S121: content/academy/lessons/electrical/elec-outdoor-lighting-care.en.json, quiz q1 options
Problem: P16
Old text: "Minor condensation inside the clear lens reflects street glow | High humidity slightly raises lamp brightness during dusk hours | Warm air vents, car lights, or swaying branches fool the eye | A low sensitivity setting causes longer activation after dark"
New text: "Minor condensation inside the clear lens reflects street glow | High humidity slightly raises lamp brightness so the sensor reacts late | Warm air vents, car lights, or swaying branches fool the eye | A low sensitivity setting causes longer activation after dark"
Why: P16 — replaces impossible room-brightness claim with a plausible humidity/sensor-belief wording; answer 2 unchanged.

### S122: content/academy/lessons/electrical/elec-outdoor-lighting-care.ar.json, quiz q1 options
Problem: P16
Old text: "لأن التكثف الخفيف داخل العدسة يعكس ضوء الشارع القريب | لأن الرطوبة العالية ترفع سطوع المصباح قليلًا وقت الغسق | لأن فتحات الهواء الدافئة أو السيارات أو الأغصان تخدع العين | لأن ضبط الحساسية المنخفض يطيل مدة الإضاءة بعد الظلام"
New text: "لأن التكثف الخفيف داخل العدسة يعكس ضوء الشارع القريب | لأن الرطوبة العالية ترفع سطوع المصباح قليلًا فيتأخر الحساس | لأن فتحات الهواء الدافئة أو السيارات أو الأغصان تخدع العين | لأن ضبط الحساسية المنخفض يطيل مدة الإضاءة بعد الظلام"
Why: P16 — Arabic mirror of S121; answer 2 unchanged.

### S123: content/academy/lessons/electrical/elec-prove-dead-principles.en.json, quiz q1 options
Problem: P17
Old text: "Bulbs hold brief residual charge inside frosted glass covers | Multi-way switches leave dim power sitting inside lamp shades | Permanent live feeds often loop through the rose when off | Dimmers store slight current across dry ceiling plaster rims"
New text: "The frosted glass cover holds a small static charge after the lamp goes out | Two-way switches leave a reduced standby voltage across the lamp shade | Permanent live feeds often loop through the rose when off | Dimmers store a little current in the ceiling plaster around the rose"
Why: P17 — replaces absurd bulb-charge/plaster claims with plausible novice misconceptions; answer 2 unchanged.

### S124: content/academy/lessons/electrical/elec-prove-dead-principles.ar.json, quiz q1 options
Problem: P17
Old text: "لأن المصابيح تحتفظ بشحنة مؤقتة داخل الزجاج المثلج قليلًا | لأن المفاتيح المتعددة تترك جهدًا خافتًا داخل غطاء المصباح | لأن التغذية الحارة الدائمة تمر غالبًا عبر الوردة وهي مطفأة | لأن المخفّتات تخزن تيارًا خفيفًا حول حواف الجبس الجافة"
New text: "لأن غطاء الزجاج المثلج يحتفظ بشحنة ساكنة صغيرة بعد إطفاء المصباح | لأن المفاتيح الثنائية تترك جهدًا منخفضًا عبر غطاء المصباح | لأن التغذية الحارة الدائمة تمر غالبًا عبر الوردة وهي مطفأة | لأن المخفّتات تخزن تيارًا صغيرًا في جبس السقف حول الوردة"
Why: P17 — Arabic mirror of S123; answer 2 unchanged.

### S125: content/academy/lessons/electrical/elec-prove-dead-principles.en.json, quiz q4 options
Problem: P17
Old text: "Glow pens only detect high-power loads such as room heaters | Weak batteries, shielding, or stray signals cause false reads | Pocket testers give wrong alerts mostly on wet outdoor bricks | Plastic switch covers stop any voltage pen reading indoors"
New text: "Glow pens only light up for high-power loads like room heaters | Weak batteries, shielding, or stray signals cause false reads | Pocket testers give wrong alerts mainly on wet outdoor brickwork | Plastic switch covers stop any voltage pen reading indoors"
Why: P17 — replaces three nonsense claims with plausible voltage-pen misconceptions; answer 1 unchanged.

### S126: content/academy/lessons/electrical/elec-prove-dead-principles.ar.json, quiz q4 options
Problem: P17
Old text: "لأن أقلام الفحص ترصد الأحمال الثقيلة كالمدافئ المنزلية فقط | لأن ضعف البطارية أو العزل أو التشويش يسبب قراءة كاذبة | لأن الفاحصات تعطي تنبيهات خاطئة على الطوب الخارجي الرطب فقط | لأن أغطية المفاتيح البلاستيكية تمنع قراءة أي قلم داخليًا"
New text: "لأن أقلام الفحص لا تضيء إلا للأحمال الكبيرة كالمدافئ | لأن ضعف البطارية أو العزل أو التشويش يسبب قراءة كاذبة | لأن الفاحصات تعطي إنذارات خاطئة أساسًا على الجدران الخارجية الرطبة | لأن أغطية المفاتيح البلاستيكية تمنع قراءة أي قلم داخليًا"
Why: P17 — Arabic mirror of S125; answer 1 unchanged.

### S127: content/academy/lessons/electrical/elec-prove-dead-principles.en.json, quiz q5 options
Problem: P17
Old text: "Remove the faceplate screws quickly while keeping room curtains drawn wide | Tape the light switch downward so the ceiling bulb stays dark while working | Identify the circuit, isolate at the panel, and secure it against switching | Press the exterior RCD button repeatedly until all sockets turn quiet"
New text: "Ask someone to watch the room light switch while you open the faceplate | Tape the light switch downward so the ceiling bulb stays dark while working | Identify the circuit, isolate at the panel, and secure it against switching | Press the external RCD test button repeatedly until the room sockets go quiet"
Why: P17 — replaces joke curtains and RCD-button option with plausible unsafe isolation routines; answer 2 unchanged.

### S128: content/academy/lessons/electrical/elec-prove-dead-principles.ar.json, quiz q5 options
Problem: P17
Old text: "فك مسامير الغطاء بسرعة مع إبقاء ستائر الغرفة مفتوحة على مصراعيها | لصق مفتاح الإنارة للأسفل حتى يبقى المصباح مطفأً أثناء العمل | تحديد الدائرة وعزلها من اللوحة وتأمينها ضد إعادة التشغيل بالخطأ | الضغط المتكرر على زر قاطع التسريب الخارجي حتى تسكن كل المقابس"
New text: "اطلب من شخص مراقبة مفتاح إنارة الغرفة بينما تفتح الغطاء | لصق مفتاح الإنارة للأسفل حتى يبقى المصباح مطفأً أثناء العمل | تحديد الدائرة وعزلها من اللوحة وتأمينها ضد إعادة التشغيل بالخطأ | الضغط المتكرر على زر اختبار قاطع التسريب حتى تسكن المقابس"
Why: P17 — Arabic mirror of S127; answer 2 unchanged.

### S129: content/academy/lessons/electrical/elec-rcd-test-button.en.json, quiz q1 options
Problem: P18
Old text: "Your home earthing rod meets full national resistance limits | The sensing coil and trip latch release cleanly on signal | All concealed wall cables stay free of moisture or ageing | Connected appliances share balanced loads across each room"
New text: "Your home earthing rod meets full national resistance limits | The sensing coil and trip latch release cleanly on signal | Every concealed wall cable is free from moisture and ageing | Connected appliances draw balanced loads across each room"
Why: P18 — replaces two nonsense claims with plausible RCD misconceptions; answer 1 unchanged.

### S130: content/academy/lessons/electrical/elec-rcd-test-button.ar.json, quiz q1 options
Problem: P18
Old text: "أن قضيب التأريض بالمنزل يحقق كامل حدود المقاومة الوطنية | أن ملف الاستشعار ولسان الفصل يعملان بسلاسة عند الإشارة | أن كافة الكابلات المخفية بالجدار خالية من الرطوبة والتقادم | أن الأجهزة المتصلة توزّع الأحمال بالتساوي بين كل الغرف"
New text: "أن قضيب التأريض بالمنزل يحقق كامل حدود المقاومة الوطنية | أن ملف الاستشعار ولسان الفصل يعملان بسلاسة عند الإشارة | أن كل الكابلات المخفية في الجدران خالية من الرطوبة والتقادم | أن الأجهزة المتصلة توزّع الأحمال بالتساوي بين الغرف"
Why: P18 — Arabic mirror of S129; answer 1 unchanged.

### S131: content/academy/lessons/electrical/elec-rcd-test-button.en.json, quiz q2 options
Problem: P18
Old text: "Tripping cuts power abruptly to computers or medical gear | Warning prepares family members for a loud alarm click sound | Someone else must watch wall lights flicker off simultaneously | Unannounced tripping can jam the switch handle halfway down"
New text: "Tripping cuts power abruptly to computers or medical gear | The test makes a loud alarm click that can startle family members | Another person should watch the wall lights flicker off at the same time | Unannounced tripping can jam the test button halfway down"
Why: P18 — keeps answer 0 and replaces three absurd effects with plausible test-button misconceptions; answer 0 unchanged.

### S132: content/academy/lessons/electrical/elec-rcd-test-button.ar.json, quiz q2 options
Problem: P18
Old text: "لأن الفصل يقطع الكهرباء فجأة عن الحواسيب أو الأجهزة الطبية | لأن التنبيه يهيئ الأسرة لسماع صوت نقرة إنذار عالية باللوحة | لأن شخصًا آخر يجب أن يراقب انطفاء مصابيح الغرف في اللحظة نفسها | لأن الفصل المفاجئ قد يعوق ذراع المفتاح في منتصف المسافة"
New text: "لأن الفصل يقطع الكهرباء فجأة عن الحواسيب أو الأجهزة الطبية | لأن الاختبار يصدر نقرة إنذار عالية قد تفزع أفراد الأسرة | لأن شخصًا آخر يجب أن يراقب انطفاء مصابيح الغرف في اللحظة نفسها | لأن الفصل المفاجئ قد يعلق زر الاختبار في منتصف المسافة"
Why: P18 — Arabic mirror of S131; answer 0 unchanged.

### S133: content/academy/lessons/electrical/elec-rcd-test-button.en.json, quiz q3 options
Problem: P18
Old text: "Hold the button down for a full minute until the springs loosen inside | Press the Test button repeatedly each week until the latch clicks free | Leave it alone and call a licensed pro because shock protection failed | Ignore it calmly since glowing room lights confirm the panel stays healthy"
New text: "Hold the Test button down for a full minute so the spring loosens | Press the Test button every week until the latch finally clicks free | Leave it alone and call a licensed pro because shock protection failed | Ignore it because glowing room lights prove the panel is healthy"
Why: P18 — keeps answer 2 and makes wrong responses realistic dangerous beliefs; answer 2 unchanged.

### S134: content/academy/lessons/electrical/elec-rcd-test-button.ar.json, quiz q3 options
Problem: P18
Old text: "الاستمرار بضغط الزر لمدة دقيقة حتى ترتخي النوابض | تكرار الضغط على زر الاختبار أسبوعيًا حتى يتحرر اللسان تلقائيًا | ترك واستدعاء كهربائي مرخّص لأن حماية الصدمة قد تكون معطلة | تجاهل الأمر بهدوء لأن إضاءة الغرف تؤكد سلامة اللوحة الكهربائية"
New text: "الاستمرار بضغط الزر دقيقة كاملة حتى ترتخي النابض | الضغط على زر الاختبار أسبوعيًا حتى يتحرر اللسان أخيرًا | ترك واستدعاء كهربائي مرخّص لأن حماية الصدمة قد تكون معطلة | تجاهل الأمر لأن إضاءة الغرف تؤكد سلامة اللوحة"
Why: P18 — Arabic mirror of S133; answer 2 unchanged.

### S135: content/academy/lessons/electrical/elec-rcd-test-button.en.json, quiz q4 options
Problem: P18
Old text: "Leave the test switch pushed inward so future checks run faster | Repeat the same button press twice more to verify warm springs | Switch the main isolator off briefly to settle the new latch | Record the check date in your log and check key appliances"
New text: "Leave the test button pressed in so future checks run faster | Press the Test button twice more to confirm the spring is warm | Switch the main isolator off briefly to settle the new latch | Record the check date in your log and check key appliances"
Why: P18 — replaces three absurd actions with plausible but wrong post-test beliefs; answer 3 unchanged.

### S136: content/academy/lessons/electrical/elec-rcd-test-button.ar.json, quiz q4 options
Problem: P18
Old text: "ترك زر الاختبار مضغوطًا للداخل لتسريع الفحوص التالية | تكرار ضغط الزر مرتين إضافيتين للتأكد من دفء النوابض | إطفاء القاطع الرئيسي قليلًا ليستقر لسان الفصل الجديد | تدوين تاريخ الفحص بالسجل والتحقق من الأجهزة الأساسية"
New text: "ترك زر الاختبار مضغوطًا للداخل لتسريع الفحوص القادمة | الضغط على الزر مرتين إضافيتين للتأكد من دفء النابض | إطفاء القاطع الرئيسي لحظة لتستقر الآلية الجديدة | تدوين تاريخ الفحص بالسجل والتحقق من الأجهزة الأساسية"
Why: P18 — Arabic mirror of S135; answer 3 unchanged.

### S137: content/academy/lessons/electrical/elec-rcd-test-button.en.json, quiz q5 options
Problem: P18
Old text: "An RCBO combines overload, short-circuit, and leakage protection | An RCBO covers the entire home panel through one wide toggle | An RCBO omits the external Test button because it self-checks | An RCBO replaces protective earth conductors on metal washers"
New text: "An RCBO combines overload, short-circuit, and leakage protection | An RCBO protects the whole home panel through one wide main toggle | An RCBO omits the external Test button because it checks itself | An RCBO replaces the need for protective earth wires on metal casings"
Why: P18 — replaces absurd washer/self-check options with plausible RCBO misconceptions; answer 0 unchanged.

### S138: content/academy/lessons/electrical/elec-rcd-test-button.ar.json, quiz q5 options
Problem: P18
Old text: "يجمع القاطع المدمج حماية الحمل الزائد والقصر والتسريب الأرضي | يحمي القاطع المدمج لوحة المنزل كاملة عبر ذراع واحد عريض | يستغني القاطع المدمج عن زر الاختبار لأنه يفحص نفسه تلقائيًا | يغني القاطع المدمج عن سلك التأريض الوقائي للغسالات المعدنية"
New text: "يجمع القاطع المدمج حماية الحمل الزائد والقصر والتسريب الأرضي | يحمي القاطع المدمج لوحة المنزل كاملة عبر ذراع رئيسي واحد عريض | يستغني القاطع المدمج عن زر الاختبار لأنه يفحص نفسه تلقائيًا | يغني القاطع المدمج عن الحاجة إلى سلك التأريض الوقائي للأجهزة المعدنية"
Why: P18 — Arabic mirror of S137; answer 0 unchanged.

### S139: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.en.json, quiz q1 options
Problem: P19
Old text: "Damp wall plaster releasing odour during humid evening shifts | Mild static discharging softly behind an LED dimmer control | Overheating switch or socket plastic breaking down from heat | Household cleaning spray evaporating inside socket shutters"
New text: "Damp wall plaster releasing odour during humid evening shifts | Mild static electricity discharging softly behind a dimmer switch | Overheating switch or socket plastic breaking down from heat | Household cleaning spray evaporating inside socket shutters"
Why: P19 — replaces odd LED-dimmer static wording with plausible static explanation; answer 2 unchanged.

### S140: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.ar.json, quiz q1 options
Problem: P19
Old text: "رطوبة جبس الجدار التي تطلق رائحة خلال المساءات الرطبة | تفريغ شحنة ساكنة خفيفة خلف قرص مخفّت إنارة ليد | تحلل وسخونة بلاستيك المفتاح أو المقبس بسبب ارتخاء حراري | تبخر رذاذ منظف منزلي داخل أغطية الأمان البلاستيكية"
New text: "رطوبة جبس الجدار التي تطلق رائحة خلال المساءات الرطبة | كهرباء ساكنة خفيفة تتفريغ بهدوء خلف قرص مخفّت الإضاءة | تحلل وسخونة بلاستيك المفتاح أو المقبس بسبب ارتخاء حراري | تبخر رذاذ منظف منزلي داخل أغطية الأمان البلاستيكية"
Why: P19 — Arabic mirror of S139; answer 2 unchanged.

### S141: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.en.json, quiz q2 options
Problem: P19
Old text: "Logging time, room, active heavy loads, weather, and affected lamps | Painting over faint brown edges so fresh soot stands out later | Wiping socket covers clean right before the scheduled visit arrives | Guessing the exact broken internal wire colour before calling ahead"
New text: "Logging time, room, active heavy loads, weather, and affected lamps | Painting over faint brown edges so any new soot shows up clearly later | Wiping socket covers clean just before the electrician's scheduled visit | Guessing the exact broken internal wire colour before calling ahead"
Why: P19 — turns joke options into plausible bad homeowner ideas; answer 0 unchanged.

### S142: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.ar.json, quiz q2 options
Problem: P19
Old text: "تدوين الوقت والغرفة والأحمال الثقيلة والطقس والمصابيح المتأثرة | طلاء الحواف البنية الخافتة حتى يظهر أي سواد جديد بوضوح لاحقًا | تنظيف أغطية المقابس تمامًا قبل موعد الزيارة المحددة للمختص بدقة | تخمين لون السلك الداخلي التالف بدقة قبل الاتصال بالمختص المرخّص"
New text: "تدوين الوقت والغرفة والأحمال الثقيلة والطقس والمصابيح المتأثرة | طلاء الحواف البنية الخافتة حتى يظهر أي سواد جديد بوضوح لاحقًا | مسح أغطية المقابس حتى تبدو نظيفة قبل موعد زيارة الكهربائي | تخمين لون السلك الداخلي التالف قبل الاتصال بالمختص"
Why: P19 — Arabic mirror of S141; answer 0 unchanged.

### S143: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.en.json, quiz q4 options
Problem: P19
Old text: "Cleaning soot can smear moisture deeper into the plaster wall | Marks preserve evidence showing where heat and arcing formed | Rubbing white plastic weakens internal spring contact tension | Soot layers reduce heat transfer across the outlet faceplate"
New text: "Cleaning soot can smear moisture deeper into the plaster wall | Marks preserve evidence showing where heat and arcing formed | Rubbing the white plastic loosens the spring contacts hidden behind it | Soot layers reduce heat transfer across the outlet faceplate"
Why: P19 — replaces nonsense internal-spring claim with plausible cleaning-damage belief; answer 1 unchanged.

### S144: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.ar.json, quiz q4 options
Problem: P19
Old text: "لأن مسح السواد ينشر الرطوبة أعمق داخل الجبس الجداري | لأن الآثار تحفظ دليل موضع نشوء الحرارة والقوس الكهربائي | لأن فرك البلاستيك الأبيض يضعف شد نوابض التلامس بالداخل | لأن طبقة السواد تقلل انتقال الحرارة عبر وجه المقبس"
New text: "لأن مسح السواد ينشر الرطوبة أعمق داخل الجبس الجداري | لأن الآثار تحفظ دليل موضع نشوء الحرارة والقوس الكهربائي | لأن فرك البلاستيك الأبيض يرخي نوابض التلامس المخفية خلفه | لأن طبقة السواد تقلل انتقال الحرارة عبر وجه المقبس"
Why: P19 — Arabic mirror of S143; answer 1 unchanged.

### S145: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.en.json, quiz q5 options
Problem: P19
Old text: "It helps separate a local loose fitting from a wider supply fault | It reveals whether dimmable bulbs were mixed across light groups | It confirms the single room holds a separate earth-leakage device | It measures how much power each room draws on peak evenings"
New text: "It helps separate a local loose fitting from a wider supply fault | It reveals whether dimmable bulbs were mixed across light groups | It confirms whether the room has its own separate earth-leakage device | It measures how much power each room draws on peak evenings"
Why: P19 — rewords nonsensical separate-RCD claim into a plausible misconception; answer 0 unchanged.

### S146: content/academy/lessons/electrical/elec-recognising-wiring-warning-signs.ar.json, quiz q5 options
Problem: P19
Old text: "لأنه يساعد على تمييز وحدة مرتخية محليًا عن عطل تغذية عام | لأنه يكشف إن اختلطت مصابيح قابلة للتعتيم بمجموعات الإنارة | لأنه يؤكد وجود قاطع تسريب أرضي مستقل لتلك الغرفة وحدها | لأنه يقيس مقدار الطاقة التي تستهلكها كل غرفة مساءً"
New text: "لأنه يساعد على تمييز وحدة مرتخية محليًا عن عطل تغذية عام | لأنه يكشف إن اختلطت مصابيح قابلة للتعتيم بمجموعات الإنارة | لأنه يؤكد أن للغرفة قاطع تسريب أرضيًا مستقلًا بها | لأنه يقيس مقدار الطاقة التي تستهلكها كل غرفة مساءً"
Why: P19 — Arabic mirror of S145; answer 0 unchanged.

### S147: content/academy/lessons/electrical/elec-socket-switch-wear-signs.en.json, quiz q1 options
Problem: P20
Old text: "Weak contact raises local resistance and heat behind the plate | Loose gaps let cool dust settle evenly over copper terminals | Worn springs lower voltage safely before it reaches appliances | Sagging plugs slowly shift the faceplate off level with paint"
New text: "Weak contact raises local resistance and heat behind the plate | Loose gaps let cool room air circulate around the terminals and keep them dry | Worn springs safely reduce the voltage before it reaches the appliance | Sagging plugs slowly shift the faceplate off level with paint"
Why: P20 — replaces absurd dust/voltage claims with plausible airflow/voltage-drop beliefs; answer 0 unchanged.

### S148: content/academy/lessons/electrical/elec-socket-switch-wear-signs.ar.json, quiz q1 options
Problem: P20
Old text: "لأن التلامس الضعيف يرفع المقاومة والحرارة خلف الوجه البلاستيكي | لأن الفجوات تسمح بتجمع الغبار الجاف بهدوء فوق أطراف النحاس | لأن النوابض المتآكلة تخفض الجهد بأمان قبل وصوله للأجهزة | لأن تدلي القابس يميل الوجه ببطء بعيدًا عن مستوى الطلاء"
New text: "لأن التلامس الضعيف يرفع المقاومة والحرارة خلف الوجه البلاستيكي | لأن الفجوات تسمح للهواء البارد بالدوران حول الأطراف فتبقى جافة | لأن النوابض المتآكلة تخفض الجهد بأمان قبل وصوله للأجهزة | لأن تدلي القابس يميل الوجه ببطء بعيدًا عن مستوى الطلاء"
Why: P20 — Arabic mirror of S147; answer 0 unchanged.

### S149: content/academy/lessons/electrical/elec-socket-switch-wear-signs.en.json, quiz q2 options
Problem: P20
Old text: "A brand-new energy-saving mechanism designed to soften room glare | Normal seasonal stiffness caused by dry winter indoor wall paint | Worn internal spring contacts that risk hidden arcing under load | Low mains voltage reaching the building from the main utility pole"
New text: "A new energy-saving switch mechanism designed to soften room lighting | Normal winter stiffness caused by dry air shrinking the wall paint | Worn internal spring contacts that risk hidden arcing under load | Low mains voltage reaching the building from the street supply"
Why: P20 — replaces two absurd claims with plausible paint/voltage misconceptions; answer 2 unchanged.

### S150: content/academy/lessons/electrical/elec-socket-switch-wear-signs.ar.json, quiz q2 options
Problem: P20
Old text: "آلية حديثة لتوفير الطاقة مصممة لتخفيف وهج مصابيح الغرفة | صلابة موسمية طبيعية ناتجة عن جفاف طلاء الجدران الداخلي شتاءً | تآكل نوابض التلامس الداخلية مع خطر شرر مخفي تحت الحمل | انخفاض جهد الشبكة العامة الواصل للمبنى من عمود الشارع"
New text: "آلية جديدة موفرة للطاقة مصممة لتخفيف وهج إضاءة الغرفة | صلابة شتوية طبيعية يسببها جفاف هواء الغرفة وتقلص الطلاء | تآكل نوابض التلامس الداخلية مع خطر شرر مخفي تحت الحمل | انخفاض جهد الشبكة العامة الواصل للمبنى من عمود الشارع"
Why: P20 — Arabic mirror of S149; answer 2 unchanged.

### S151: content/academy/lessons/electrical/elec-socket-switch-wear-signs.en.json, quiz q5 options
Problem: P20
Old text: "Bent pins risk tripping the outlet shutters shut prematurely | Widened pins drop voltage reaching high-load kitchen kettles | Tilted pins scratch the painted plaster surrounding the plate | It masks a worn outlet while increasing stress and heating"
New text: "Bent pins press the safety shutters closed and stop the socket working | Widened pins reduce the voltage reaching high-load kitchen kettles | Tilted pins scratch the painted plaster around the edge of the faceplate | It masks a worn outlet while increasing stress and heating"
Why: P20 — turns nonsense shutter/scratch claims into plausible pin-damage misconceptions; answer 3 unchanged.

### S152: content/academy/lessons/electrical/elec-socket-switch-wear-signs.ar.json, quiz q5 options
Problem: P20
Old text: "لأن الدبابيس المثنية تغلق أغطية الأمان داخل المقبس مبكرًا | لأن اتساع الدبابيس يخفض الجهد الواصل لغلايات المطبخ الثقيلة | لأن ميل الدبابيس يخدش طبقة الجبس المطلية حول الوجه البلاستيكي | لأنه يخفي تآكل المقبس ويفاقم الإجهاد وخطر السخونة"
New text: "لأن الدبابيس المثنية تضغط أغطية الأمان فتمنع المقبس من العمل | لأن اتساع الدبابيس يخفض الجهد الواصل لغلايات المطبخ الثقيلة | لأن ميل الدبابيس يخدش طبقة الجبس المطلية حول الوجه البلاستيكي | لأنه يخفي تآكل المقبس ويفاقم الإجهاد وخطر السخونة"
Why: P20 — Arabic mirror of S151; answer 3 unchanged.

### S153: content/academy/lessons/electrical/elec-surge-and-outage-care.en.json, quiz q1 options
Problem: P21
Old text: "The plastic casing scorches immediately even with no load plugged in | The strip often keeps feeding power while offering no surge defence | All outlets shut off permanently until an electrician resets the strip | The green indicator flashes faster whenever voltage drops slightly"
New text: "The plastic casing scorches immediately even with no appliance plugged in | The strip often keeps feeding power while offering no surge defence | All outlets switch off permanently until an electrician resets the strip | The green indicator flashes faster whenever supply voltage drops"
Why: P21 — replaces absurd flashing/load-free-scorch claims with plausible surge-strip misconceptions; answer 1 unchanged.

### S154: content/academy/lessons/electrical/elec-surge-and-outage-care.ar.json, quiz q1 options
Problem: P21
Old text: "ينصهر الغلاف البلاستيكي فورًا حتى مع عدم توصيل أي جهاز به | غالبًا يستمر المشترك بتمرير الكهرباء دون أي حماية متبقية | تُغلق كافة المخارج نهائيًا حتى يعيد كهربائي ضبط المشترك | يومض المؤشر الأخضر بشكل أسرع كلما انخفض الجهد قليلًا"
New text: "يسخن الغلاف البلاستيكي بشدة حتى دون توصيل أي جهاز به | غالبًا يستمر المشترك بتمرير الكهرباء دون أي حماية متبقية | تُغلق كافة المخارج نهائيًا حتى يعيد كهربائي ضبط المشترك | يومض المؤشر الأخضر بسرعة أكبر كلما انخفض جهد التغذية"
Why: P21 — Arabic mirror of S153; answer 1 unchanged.

### S155: content/academy/lessons/electrical/elec-surge-and-outage-care.en.json, quiz q2 options
Problem: P21
Old text: "One active load softens spikes arriving along street lines | It keeps nearby breaker switches latched during brief dips | It gives a clear visual clue when steady power returns | It prevents standby fridges from losing stored cold quickly"
New text: "One active load helps absorb spikes arriving along the street lines | It stops nearby circuit breakers from tripping during brief voltage dips | It gives a clear visual clue when steady power returns | It keeps the fridge's stored cold air from escaping while the power is off"
Why: P21 — replaces nonsense load/breaker claims with plausible outage beliefs; answer 2 unchanged.

### S156: content/academy/lessons/electrical/elec-surge-and-outage-care.ar.json, quiz q2 options
Problem: P21
Old text: "لأن حملًا واحدًا فعّالًا يخفف القفزات القادمة من الشارع | لأنه يُبقي مفاتيح القواطع ثابتة أثناء الهبوط اللحظي بالجهد | لأنه يمنح إشارة بصرية واضحة توضح عودة التيار المستقر | لأنه يمنع الثلاجات المطفأة من فقدان برودتها المخزنة بسرعة"
New text: "لأن حملًا صغيرًا نشطًا يمتص القفزات القادمة من خطوط الشارع | لأنه يمنع قواطع الجوار من الفصل أثناء الهبوط اللحظي بالجهد | لأنه يمنح إشارة بصرية واضحة توضح عودة التيار المستقر | لأنه يمنع الهواء البارد المخزن في الثلاجة من الهرب أثناء الانقطاع"
Why: P21 — Arabic mirror of S155; answer 2 unchanged.

### S157: content/academy/lessons/electrical/elec-surge-and-outage-care.en.json, quiz q3 options
Problem: P21
Old text: "It cannot block direct lightning strikes or severe broken-neutral faults | It works only inside bathrooms protected by hinged weatherproof covers | It stops power completely during every minor afternoon voltage flicker | It protects devices identically inside ungrounded two-pin wall sockets"
New text: "It cannot block direct lightning strikes or severe broken-neutral faults | It works only in bathrooms that have weatherproof hinged socket covers | It disconnects power during every minor afternoon voltage flicker | It protects appliances equally well from ungrounded two-pin sockets"
Why: P21 — replaces two nonsense limitations with plausible surge-strip beliefs; answer 0 unchanged.

### S158: content/academy/lessons/electrical/elec-surge-and-outage-care.ar.json, quiz q3 options
Problem: P21
Old text: "لا يستطيع إيقاف الصواعق المباشرة أو أعطال انقطاع المحايد الشديدة | لا يعمل إلا داخل الحمامات المحمية بأغطية مقاومة للطقس فقط | يقطع الكهرباء تمامًا خلال كل هبوط جهد مسائي بسيط ومؤقت | يحمي الأجهزة بالدرجة نفسها داخل المقابس الثنائية غير المؤرضة"
New text: "لا يستطيع إيقاف الصواعق المباشرة أو أعطال انقطاع المحايد الشديدة | لا يعمل إلا داخل الحمامات المزودة بأغطية مفصلة مقاومة للطقس | يقطع الكهرباء تمامًا خلال كل هبوط جهد مسائي بسيط وعابر | يحمي الأجهزة بالقدر نفسه داخل المقابس الثنائية غير المؤرضة"
Why: P21 — Arabic mirror of S157; answer 0 unchanged.

### S159: content/academy/lessons/electrical/elec-surge-and-outage-care.en.json, quiz q4 options
Problem: P21
Old text: "Wall outlets need a moment to clear static from dark rooms | Short delays cut the heavy surge drawn by glowing room bulbs | Power strips wait briefly before reactivating surge lights | Supply may bounce again while compressors settle down"
New text: "Wall outlets need a moment to clear static electricity from the dark room | A short delay reduces the surge drawn by room lights warming up | Surge strips need time to reset their indicator lights after an outage | Supply may bounce again while compressors settle down"
Why: P21 — replaces nonsense static/surge-light effects with plausible restart misconceptions; answer 3 unchanged.

### S160: content/academy/lessons/electrical/elec-surge-and-outage-care.ar.json, quiz q4 options
Problem: P21
Old text: "لأن المقابس تحتاج لحظة لتفريغ الشحنة الساكنة بعد الظلام | لأن التأخير يخفف القفزة العالية الناتجة عن مصابيح الغرف | لأن المشتركات تنتظر قليلًا قبل إعادة إضاءة مؤشر الحماية | لأن الجهد قد يتذبذب مجددًا وتحتاج ضغوط الضاغط للاستقرار"
New text: "لأن المقابس تحتاج لحظة لتفريغ شحنة ساكنة من الغرفة المظلمة | لأن التأخير يخفف القفزة العالية الناتجة عن مصابيح الغرف | لأن مشتركات الحماية تحتاج وقتًا لإعادة تشغيل مؤشراتها | لأن الجهد قد يتذبذب مجددًا وتحتاج ضغوط الضاغط للاستقرار"
Why: P21 — Arabic mirror of S159; answer 3 unchanged.

### S161: content/academy/lessons/electrical/elec-surge-and-outage-care.en.json, quiz q5 options
Problem: P21
Old text: "Any homeowner wearing dry rubber shoes and kitchen dishwashing gloves | The local hardware clerk who sells approved surge-protected extension strips | A licensed electrician trained to work safely inside distribution panels | Building residents working together after turning room lights fully off"
New text: "Any homeowner wearing dry rubber shoes and kitchen gloves | A hardware store clerk who sells approved surge-protected strips | A licensed electrician trained to work safely inside distribution panels | Residents working together after switching off every room light"
Why: P21 — keeps serious wrong options and removes overlong comic wording; answer 2 unchanged.

### S162: content/academy/lessons/electrical/elec-surge-and-outage-care.ar.json, quiz q5 options
Problem: P21
Old text: "أي صاحب منزل يرتدي حذاءً مطاطيًا جافًا وقفازات مطبخ نظيفة | موظف متجر الأدوات الذي يبيع مشتركات الحماية المعتمدة منزليًا | كهربائي مرخّص ومدرّب على العمل الآمن داخل لوحات التوزيع | سكان المنزل مجتمعين بعد إطفاء مصابيح الغرف كلها بالكامل"
New text: "أي صاحب منزل يرتدي حذاءً مطاطيًا جافًا وقفازات مطبخ نظيفة | موظف متجر الأدوات الذي يبيع مشتركات حماية معتمدة | كهربائي مرخّص ومدرّب على العمل الآمن داخل لوحات التوزيع | سكان المنزل مجتمعين بعد إطفاء مصابيح الغرف كلها"
Why: P21 — Arabic mirror of S161; answer 2 unchanged.

### S163: content/academy/lessons/electrical/elec-switches-and-outlets-types.en.json, quiz q1 options
Problem: P22
Old text: "Two-way rockers reset softly to the centre whenever a bulb burns out | Either switch end toggles the same lamp, so up or down changes meaning | Stairwell switches leave earth conductors floating while bulbs stay dark | Both switches stay permanently live only when dimmers share the room"
New text: "Two-way rockers spring back to the centre whenever the bulb burns out | Either switch end toggles the same lamp, so up or down changes meaning | Stairwell switches leave the earth conductor disconnected while the bulb is dark | Both switches stay live only when a dimmer shares the same room"
Why: P22 — replaces impossible spring-centre/floating-earth claims with plausible misconceptions; answer 1 unchanged.

### S164: content/academy/lessons/electrical/elec-switches-and-outlets-types.ar.json, quiz q1 options
Problem: P22
Old text: "لأن أزرار الممر تعود تلقائيًا إلى المنتصف كلما احترق أحد المصابيح | لأن كل طرف يبدّل حالة المصباح فيتغير معنى الأعلى والأسفل باستمرار | لأن مفاتيح الدرج تبقي خطوط التأريض معلّقة أثناء انطفاء المصابيح | لأن المفتاحين يبقيان موصلين فقط عند مشاركة مخفّت إضاءة في الغرفة"
New text: "لأن أزرار المفاتيح المزدوجة ترتد إلى المنتصف كلما احترق المصباح | لأن كل طرف يبدّل حالة المصباح فيتغير معنى الأعلى والأسفل باستمرار | لأن مفاتيح الدرج تترك موصل التأريض مفصولًا ما دام المصباح مطفأً | لأن المفتاحين يبقيان موصلين فقط عند وجود مخفّت في الغرفة"
Why: P22 — Arabic mirror of S163; answer 1 unchanged.

### S165: content/academy/lessons/electrical/elec-switches-and-outlets-types.en.json, quiz q2 options
Problem: P22
Old text: "They block stray objects until a matching plug presses in squarely | They absorb excess voltage surges arriving from nearby lightning strikes | They grip wet plugs tighter so steam cannot condense inside the pins | They cut power automatically whenever a plug stays warm for too long"
New text: "They block stray objects until a matching plug presses in squarely | They absorb excess voltage surges arriving from nearby lightning strikes | They grip wet plugs tighter so steam cannot reach the pins | They cut power automatically whenever a plug stays warm for too long"
Why: P22 — keeps plausible myths and fixes awkward condensation wording; answer 0 unchanged.

### S166: content/academy/lessons/electrical/elec-switches-and-outlets-types.ar.json, quiz q2 options
Problem: P22
Old text: "تمنع دخول الأجسام الغريبة حتى يدفعها قابس مطابق باستقامة تامة | تمتص موجات الجهد الزائدة القادمة من الصواعق القريبة من المبنى | تشد القوابس المبللة بقوة حتى لا يتكثف البخار داخل الدبابيس | تقطع التيار تلقائيًا كلما بقي القابس دافئًا لفترة زمنية طويلة"
New text: "تمنع دخول الأجسام الغريبة حتى يدفعها قابس مطابق باستقامة تامة | تمتص موجات الجهد الزائدة القادمة من الصواعق القريبة من المبنى | تمسك القوابس المبللة بقوة حتى لا يصل البخار إلى الدبابيس | تقطع التيار تلقائيًا كلما بقي القابس دافئًا لفترة طويلة"
Why: P22 — Arabic mirror of S165; answer 0 unchanged.

### S167: content/academy/lessons/electrical/elec-switches-and-outlets-types.en.json, quiz q3 options
Problem: P22
Old text: "They dim nearby room lights gently when heavy kettles start | They block neutral continuity inside modern three-pin sockets | They put extra weight stress on flexible cord jackets outside | They often lose earth contact, tight grip, and load capacity"
New text: "They dim nearby room lights gently when heavy kettles start | They interrupt neutral continuity inside modern three-pin sockets | They put extra weight stress on flexible cord jackets outside | They often lose earth contact, tight grip, and load capacity"
Why: P22 — turns nonsense neutral-blocking claim into plausible adaptation misconception; answer 3 unchanged.

### S168: content/academy/lessons/electrical/elec-switches-and-outlets-types.ar.json, quiz q3 options
Problem: P22
Old text: "لأنها تخفّت إضاءة الغرفة القريبة قليلًا عند تشغيل الغلاية | لأنها تمنع استمرارية الخط المحايد داخل المقابس الثلاثية الحديثة | لأنها تضيف وزنًا يجهد غلاف السلك المرن خارج المقبس | لأنها كثيرًا ما تفقد التأريض والتماسك وقدرة الحمل الكافية"
New text: "لأنها تخفّت إضاءة الغرفة القريبة قليلًا عند تشغيل الغلاية | لأنها تقطع استمرارية الخط المحايد داخل المقابس الثلاثية الحديثة | لأنها تضيف وزنًا يجهد غلاف السلك المرن خارج المقبس | لأنها كثيرًا ما تفقد التأريض والتماسك وقدرة الحمل الكافية"
Why: P22 — Arabic mirror of S167; answer 3 unchanged.

### S169: content/academy/lessons/electrical/elec-switches-and-outlets-types.en.json, quiz q4 options
Problem: P22
Old text: "A loose plate improves airflow so internal springs cool down more evenly | Shifting covers simply indicate normal plaster drying in newer houses | Movement stresses fixed connections behind the wall and risks arcing | Wobbling outlets only need household glue placed along the plastic edge"
New text: "A loose plate improves airflow behind the wall so the contacts stay cooler | Shifting covers simply indicate normal plaster drying in newer houses | Movement stresses fixed connections behind the wall and risks arcing | Wobbling outlets only need a little household glue along the plastic edge"
Why: P22 — makes airflow and glue options plausible magazine-style misconceptions; answer 2 unchanged.

### S170: content/academy/lessons/electrical/elec-switches-and-outlets-types.ar.json, quiz q4 options
Problem: P22
Old text: "الغطاء المرتخي يحسّن التهوية فتبرد النوابض الداخلية بشكل أكثر تساويًا | حركة الأغطية تشير ببساطة إلى جفاف الجبس الطبيعي في المنازل الحديثة | الحركة تجهد التوصيلات الثابتة خلف الجدار وترفع خطر الشرر والحرارة | المقابس المهتزة لا تحتاج إلا لمادة لاصقة منزلية حول الحافة البلاستيكية"
New text: "الغطاء المرتخي يحسّن التهوية خلف الجدار فتبقى التلامسات أبرد | حركة الأغطية تشير ببساطة إلى جفاف الجبس الطبيعي في المنازل الحديثة | الحركة تجهد التوصيلات الثابتة خلف الجدار وترفع خطر الشرر والحرارة | المقابس المهتزة لا تحتاج إلا لقليل من الغراء المنزلي حول حافتها"
Why: P22 — Arabic mirror of S169; answer 2 unchanged.

### S171: content/academy/lessons/electrical/elec-switches-and-outlets-types.en.json, quiz q5 options
Problem: P22
Old text: "It uses a tiny recessed button hidden quietly inside the hinged lid | It is wider and heavier, often carrying a small red indicator window | It mounts loosely beside floor skirting boards away from wet zones | It rotates smoothly like a dimmer knob controlling water temperature"
New text: "A tiny recessed button hidden inside the hinged lid of the appliance | It is wider and heavier, often carrying a small indicator window | It mounts loosely beside the floor skirting board away from wet zones | It turns smoothly like a dimmer knob to set the water temperature"
Why: P22 — aligns key "red" with lesson text ("small neon indicator window") and replaces joke options with plausible ones; answer 1 unchanged.

### S172: content/academy/lessons/electrical/elec-switches-and-outlets-types.ar.json, quiz q5 options
Problem: P22
Old text: "يستخدم زرًا غائرًا صغيرًا مخفيًا بهدوء داخل غطاء مفصلي رقيق | يكون أعرض وأكثر متانة ويحمل غالبًا نافذة مؤشر حمراء صغيرة | يُثبّت بارتخاء قرب حافة الأرضية بعيدًا عن مناطق الرطوبة والبخار | يدور بسلاسة مثل قرص المخفّت للتحكم بدرجة حرارة تسخين الماء"
New text: "زر غائر صغير مخفي داخل غطاء مفصلي رقيق للجهاز | يكون أعرض وأكثر متانة وغالبًا يحمل نافذة مؤشر صغيرة | يُثبّت بارتخاء قرب حافة الأرضية بعيدًا عن مناطق الرطوبة والبخار | يدور بسلاسة مثل قرص المخفّت لضبط درجة حرارة الماء"
Why: P22 — Arabic mirror of S171; answer 1 unchanged.

### S173: content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json, quiz q1 options
Problem: P23
Old text: "Leave it off and call a licensed pro to locate the fixed fault | Keep resetting the handle calmly until the hidden moisture dries out | Check inside the nearest wall socket plate using a dry plastic tool | Plug one light lamp into the corner socket to steady circuit load"
New text: "Leave it off and call a licensed pro to locate the fixed fault | Keep resetting the handle calmly until any hidden moisture dries out | Check inside the nearest wall socket plate using a dry plastic tool | Plug one light lamp into a corner socket to steady the circuit load"
Why: P23 — preserves answer 0 while polishing the plausible wrong actions; answer 0 unchanged.

### S174: content/academy/lessons/electrical/elec-tripped-breaker-triage.ar.json, quiz q1 options
Problem: P23
Old text: "تركه مطفأً واستدعاء كهربائي مرخّص لتحديد العطل الثابت | مواصلة رفع الذراع بهدوء حتى تجف الرطوبة المخفية بالجدار | فحص داخل أقرب مقبس جداري باستخدام أداة بلاستيكية جافة | توصيل مصباح خفيف واحد بمقبس الزاوية لتثبيت حمل الدائرة"
New text: "تركه مطفأً واستدعاء كهربائي مرخّص لتحديد العطل الثابت | مواصلة رفع الذراع بهدوء حتى تجف الرطوبة المخفية في الجدار | فحص داخل أقرب مقبس جداري باستخدام أداة بلاستيكية جافة | توصيل مصباح خفيف واحد بمقبس الزاوية لتثبيت حمل الدائرة"
Why: P23 — Arabic mirror of S173; answer 0 unchanged.

### S175: content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json, quiz q2 options
Problem: P23
Old text: "Simultaneous plugs wear out the spring inside the breaker door | Wall sockets hold shutters tight if two cords connect together | Slow restarts prevent light switches from dimming briefly | One-by-one checks pinpoint which exact load triggers the trip"
New text: "Simultaneous plugs wear out the spring inside the breaker panel door | Wall sockets hold their shutters open when two cords are connected together | Slow restarts stop light switches from dimming briefly when loads start | One-by-one checks pinpoint which exact load triggers the trip"
Why: P23 — turns nonsense spring/shutter claims into plausible mechanical misconceptions; answer 3 unchanged.

### S176: content/academy/lessons/electrical/elec-tripped-breaker-triage.ar.json, quiz q2 options
Problem: P23
Old text: "لأن التوصيل المتزامن يُجهد نابض باب لوحة القواطع الخارجية | لأن المقابس تحكم أغطية الأمان عند إدخال سلكين معًا | لأن التشغيل البطيء يمنع خفوت مفاتيح الإنارة لحظيًا | لأن الفحص الفردي يكشف بدقة أي جهاز يفصل القاطع"
New text: "لأن التوصيل المتزامن يُجهد نابض باب لوحة القواطع الخارجية | لأن المقابس تفتح أغطية الأمان عند إدخال سلكين معًا | لأن التشغيل البطيء يمنع خفوت مفاتيح الإنارة عند بدء الحمل | لأن الفحص الفردي يكشف بدقة أي جهاز يفصل القاطع"
Why: P23 — Arabic mirror of S175; answer 3 unchanged.

### S177: content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json, quiz q3 options
Problem: P23
Old text: "An analog kitchen wall clock stopping behind the dark microwave door | A faint burnt plastic smell or water puddle beneath the panel door | A breaker handle resting slightly midway between on and off stops | A fridge humming briefly after normal defrosting ends in summer"
New text: "A kitchen wall clock stopping because the circuit lost power | A faint burnt plastic smell or water puddle beneath the panel door | A breaker handle resting slightly midway between on and off stops | A fridge humming briefly after normal defrosting ends in summer"
Why: P23 — replaces absurd clock/microwave imagery with plausible normal outage observation; answer 1 unchanged.

### S178: content/academy/lessons/electrical/elec-tripped-breaker-triage.ar.json, quiz q3 options
Problem: P23
Old text: "توقف ساعة الحائط التناظرية في المطبخ خلف باب الميكروويف المطفأ | رائحة بلاستيك محترق أو بركة ماء أسفل باب لوحة القواطع | استقرار ذراع القاطع بالمنتصف بين التشغيل والإطفاء | أزيز قصير للثلاجة بعد انتهاء دورة إذابة الثلج صيفًا بشكل طبيعي"
New text: "توقف ساعة حائط المطبخ لأن الدائرة فقدت الكهرباء | رائحة بلاستيك محترق أو بركة ماء أسفل باب لوحة القواطع | استقرار ذراع القاطع بالمنتصف بين التشغيل والإطفاء | أزيز قصير للثلاجة بعد انتهاء دورة إذابة الثلج صيفًا بشكل طبيعي"
Why: P23 — Arabic mirror of S177; answer 1 unchanged.

### S179: content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json, quiz q4 options
Problem: P23
Old text: "Wet weather lets wind press the outer panel switch downward | Outdoor rain raises voltage load on dry bedroom wall sockets | One grouped RCD often protects indoor and outdoor circuits | Damp soil weakens the fuse sitting inside every bedroom plug"
New text: "Rainwater can seep into the panel and press the main switch down | Outdoor rain raises the voltage load on dry bedroom wall sockets | One grouped RCD often protects indoor and outdoor circuits | Damp soil weakens the fuse fitted inside every bedroom plug"
Why: P23 — replaces absurd wind/soil effects with plausible water/load/fuse misconceptions; answer 2 unchanged.

### S180: content/academy/lessons/electrical/elec-tripped-breaker-triage.ar.json, quiz q4 options
Problem: P23
Old text: "لأن الطقس الماطر يسمح للرياح بدفع القاطع الخارجي للأسفل | لأن المطر الخارجي يرفع حمل الجهد على مقابس غرف النوم | لأن قاطع التسريب المشترك يحمي دوائر الداخل والخارج معًا | لأن التربة الرطبة تضعف الفيوز الموجود داخل قابس غرفة النوم"
New text: "لأن مياه الأمطار تتسرب إلى اللوحة فتضغط القاطع الرئيسي للأسفل | لأن المطر الخارجي يرفع حمل الجهد على مقابس غرف النوم | لأن قاطع التسريب المشترك يحمي دوائر الداخل والخارج معًا | لأن التربة الرطبة تضعف الفيوز الموجود داخل قابس غرفة النوم"
Why: P23 — Arabic mirror of S179; answer 2 unchanged.

### S181: content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json, quiz q5 options
Problem: P23
Old text: "Force it sharply straight up while tapping its plastic side softly | Hold the handle up firmly with clean cloth tape for a full minute | Leave the breaker handle midway so standby loads recover smoothly | Push firmly to full off first before switching cleanly back toward on"
New text: "Force it sharply straight up while tapping the plastic side softly | Hold the handle upright with clean cloth tape for a full minute | Leave the handle midway so standby loads can recover smoothly | Push firmly to full off first before switching cleanly back toward on"
Why: P23 — keeps answer 3 while replacing absurd "tape for a minute" wording with plausible bad ideas; answer 3 unchanged.

### S183: content/academy/lessons/electrical/elec-tripped-breaker-triage.ar.json, quiz q5 options
Problem: P23
Old text: "دفعه بقوة مباشرة للأعلى مع نقر جانبه البلاستيكي برفق | تثبيت الذراع مرفوعًا بشريط لاصق قماشي نظيف لمدة دقيقة كاملة | ترك ذراع القاطع بالمنتصف كي تستعيد الأجهزة وضع الاستعداد بهدوء | دفعه تمامًا للإطفاء أولًا ثم رفعه بنظافة نحو وضع التشغيل"
New text: "دفعه بقوة مباشرة للأعلى مع نقر جانبه البلاستيكي برفق | تثبيت الذراع مرفوعًا بشريط لاصق قماشي نظيف لمدة دقيقة كاملة | ترك ذراع القاطع بالمنتصف لتستعيد الأجهزة وضع الاستعداد بهدوء | دفعه تمامًا للإطفاء أولًا ثم رفعه بنظافة نحو وضع التشغيل"
Why: P23 — Arabic mirror of S181; answer 3 unchanged.

### S184: content/academy/lessons/electrical/elec-wet-area-safety.en.json, quiz q1 options
Problem: P24
Old text: "Humid air makes ordinary wall switches stick mechanically inside boxes | Bright outdoor daylight makes warning scorch marks harder to see clearly | Moisture lowers skin resistance and helps dangerous current cross the body | Cool tile floors raise the circuit breaker trip threshold during normal use"
New text: "Humid air makes ordinary wall switches stick mechanically inside their boxes | Bright outdoor daylight makes brown scorch marks harder to see clearly | Moisture lowers skin resistance and helps dangerous current cross the body | Cool tile floors raise the current needed to trip a circuit breaker"
Why: P24 — replaces two absurd effects with plausible moisture/temperature misconceptions; answer 2 unchanged.

### S185: content/academy/lessons/electrical/elec-wet-area-safety.ar.json, quiz q1 options
Problem: P24
Old text: "لأن الهواء الرطب يسبب التصاق المفاتيح داخل العلب | لأن إضاءة الخارج الساطعة تصعّب ملاحظة آثار الاحتراق الخفيفة بالعين | لأن الرطوبة تخفض مقاومة الجلد وتسمح بمرور تيار خطير بالجسم | لأن برودة البلاط ترفع عتبة فصل القواطع أثناء التشغيل اليومي العادي"
New text: "لأن الهواء الرطب يجعل المفاتيح الجدارية العادية تعلق داخل علبها | لأن إضاءة النهار الخارجية الساطعة تصعّب رؤية آثار الاحتراق البنية | لأن الرطوبة تخفض مقاومة الجلد وتسمح بمرور تيار خطير بالجسم | لأن برودة البلاط ترفع التيار اللازم لفصل القاطع"
Why: P24 — Arabic mirror of S184; answer 2 unchanged.

### S186: content/academy/lessons/electrical/elec-wet-area-safety.en.json, quiz q2 options
Problem: P24
Old text: "Normal cooling occurs whenever warm bulbs switch off after sunset outside | The weather seal has failed, letting moisture reach parts needing a pro | The bulb requires a higher-watt glass dome to boil droplets away cleanly | The outdoor socket switch needs stronger pressure when turned back on"
New text: "Normal cooling occurs whenever warm bulbs switch off after sunset outside | The weather seal has failed, letting moisture reach parts needing a pro | The bulb needs a higher-power glass dome to boil the droplets away | The outdoor socket switch needs a firmer press when turning it back on"
Why: P24 — turns nonsense boil-away/switch-pressure options into plausible beliefs; answer 1 unchanged.

### S187: content/academy/lessons/electrical/elec-wet-area-safety.ar.json, quiz q2 options
Problem: P24
Old text: "تبريد طبيعي يحدث كلما أُطفئت المصابيح الدافئة بعد غروب الشمس بالخارج | تلف ختم الطقس ودخول الرطوبة لأجزاء تحتاج كهربائيًا مرخّصًا | حاجة المصباح إلى قبة زجاجية أعلى قدرة لتبخير القطرات العالقة بسرعة | حاجة مفتاح المقبس الخارجي إلى ضغط أقوى عند التشغيل"
New text: "تبريد طبيعي يحدث كلما أُطفئت المصابيح الدافئة بعد غروب الشمس بالخارج | تلف ختم الطقس ودخول الرطوبة لأجزاء تحتاج كهربائيًا مرخّصًا | حاجة المصباح إلى قبة زجاجية أعلى قدرة لتبخير القطرات | حاجة مفتاح المقبس الخارجي إلى ضغط أقوى عند إعادة التشغيل"
Why: P24 — Arabic mirror of S186; answer 1 unchanged.

### S188: content/academy/lessons/electrical/elec-wet-area-safety.en.json, quiz q4 options
Problem: P24
Old text: "Outdoor gardens use different plug shapes that loosen indoor pins | Window frames compress cords until breaker switches click slowly | Bright sun softens white plug faces without hurting outer jackets | Indoor jackets lack weather seals and crack under sun or damp"
New text: "Outdoor gardens use different plug shapes that loosen indoor pins | Window frames compress the cord until the breaker trips more slowly | Bright sun softens the white plug faces but leaves the jackets intact | Indoor jackets lack weather seals and crack under sun or damp"
Why: P24 — replaces nonsense sun/plug-face claims with plausible weather misconceptions; answer 3 unchanged.

### S189: content/academy/lessons/electrical/elec-wet-area-safety.ar.json, quiz q4 options
Problem: P24
Old text: "لأن الحدائق تستخدم قوابس مختلفة ترخي دبابيس الوصلة الداخلية | لأن إطار النافذة يضغط السلك حتى تفصل القواطع ببطء شديد | لأن الشمس تلين وجه القابس الأبيض دون التأثير بغلاف السلك | لأن أغلفة الداخل غير محكمة ضد الطقس وتتشقق بالشمس أو الرطوبة"
New text: "لأن الحدائق تستخدم قوابس مختلفة الشكل ترخي دبابيس الوصلة الداخلية | لأن إطار النافذة يضغط السلك حتى تفصل القواطع ببطء | لأن الشمس تلين وجه القابس الأبيض ولا تؤثر في الغلاف | لأن أغلفة الداخل غير محكمة ضد الطقس وتتشقق بالشمس أو الرطوبة"
Why: P24 — Arabic mirror of S188; answer 3 unchanged.

### S190: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.en.json, text block "Bearing wear, stalling, and electrical smells"
Problem: P8 (answer not taught)
Old text: "Do not spray penetrating oil into sealed fan motors or push blades with sticks to coax them spinning."
New text: "Never spray penetrating oil into sealed fan motors or push blades with sticks to coax them spinning: flammable oil mist can reach live windings and cause a short circuit or fire."
Why: Makes the q1 right answer explicitly taught without adding a numeric value.

### S191: content/academy/lessons/electrical/elec-fan-noise-airflow-triage.ar.json, text block "Bearing wear, stalling, and electrical smells"
Problem: P8 (answer not taught)
Old text: "لا ترش زيتًا نافذًا داخل محركات المراوح المغلقة ولا تدفع الشفرات بعصا لإجبارها على الدوران."
New text: "لا ترش زيتًا نافذًا داخل محركات المراوح المغلقة ولا تدفع الشفرات بعصا لإجبارها على الدوران؛ فرذاذ الزيت القابل للاشتعال قد يصل إلى الملفات الحية ويسبب قصرًا أو حريقًا."
Why: Arabic mirror of S190.

### S192: content/academy/syllabus/electrical.json, L3 lesson elec-cable-zones-drilling objective 2 (en)
Problem: P25
Old text: "Use a wall detector and visual checks, and stop immediately if uncertain"
New text: "Explain how a wall detector and visual checks help identify cable routes, and why to stop immediately if uncertain"
Why: P25 — keeps dangerous level-3 work as understanding/planning only, not a practical instruction.

### S193: content/academy/syllabus/electrical.json, L3 lesson elec-cable-zones-drilling objective 2 (ar)
Problem: P25
Old text: "استخدام كاشف الجدران والفحص البصري والتوقف فورًا عند الشك"
New text: "شرح كيفية مساعدة كاشف الجدران والفحص البصري في تحديد مسارات الكابلات، وسبب التوقف فورًا عند الشك"
Why: P25 — Arabic mirror of S192.

### S194: content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json, warning block
Problem: P26
Old text: "Do not poke pliers or raw vegetables into the holder."
New text: "Do not poke pliers or other tools into the holder."
Why: P26 — removes nonsense "raw vegetables" and matches the Arabic "أدوات منزلية".

### S195: content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json, warning block
Problem: P26
Old text: "لا تدخل زردية أو أدوات منزلية داخل الدواية."
New text: "لا تدخل زردية أو أدوات أخرى داخل الدواية."
Why: P26 — aligns Arabic with the corrected English "other tools".

### S196: content/academy/lessons/electrical/elec-cable-routing-protection.en.json, diagram heading
Problem: P27
Old text: "Four zones to check along any visible cable route"
New text: "Five zones to check along any visible cable route"
Why: P27 — the diagram has five nodes; Arabic already says "خمس نقاط".

### S197: content/academy/lessons/electrical/elec-tripped-breaker-triage.en.json, order block item 2
Problem: P28
Old text: "Unplug every accessible plug-in appliance served by that quiet room or circuit—noting which heavy items or heaters were running right before the trip."
New text: "Unplug every accessible plug-in appliance on the affected circuit—noting which heavy items or heaters were running right before the trip."
Why: P28 — removes confusing "quiet room" wording.

### S198: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json, exercise step 3
Problem: P29
Old text: "تصفح الجبس المحيط وحواف الظلال والأسلاك لرصد أي اصفرار أو حلقات حرارة أو إطار متدلٍ أو ضعف مشبك."
New text: "تفحّص الجبس المحيط وحواف الظلال والأسلاك لرصد أي اصفرار أو حلقات حرارة أو إطار متدلٍ أو ضعف مشبك."
Why: P29 — "تصفح" (browse) is a typo for "تفحّص" (inspect).

### S199: content/academy/lessons/electrical/elec-low-voltage-basics.ar.json, exercise safety item 2
Problem: P30
Old text: "أوقف استخدام البطاريات المنتفخة أو الفاحة أو شديدة السخونة فورًا وسلّمها لنقاط التدوير المخصصة."
New text: "أوقف استخدام البطاريات المنتفخة أو المطلقة صفيرًا أو شديدة السخونة فورًا وسلّمها لنقاط التدوير المخصصة."
Why: P30 — "الفاحة" is not a word; English says "hissing", so "المطلقة صفيرًا" is correct.

### S200: content/academy/lessons/electrical/elec-rcd-test-button.en.json, text "What to do if the button fails to trip"
Problem: addition A1
Old text: "Note the result, keep wet-area use cautious, and call a licensed electrician right away."
New text: "Note the result, stop using wet-area sockets until the device is checked, and call a licensed electrician right away."
Why: A1 — HSE says faulty/inoperative RCDs should be removed from use (https://www.hse.gov.uk/electricity/faq.htm).

### S201: content/academy/lessons/electrical/elec-rcd-test-button.ar.json, text "What to do if the button fails to trip"
Problem: addition A1
Old text: "سجّل النتيجة وتوخَّ الحذر قرب الأماكن الرطبة واستدعِ كهربائيًا مرخّصًا فورًا."
New text: "سجّل النتيجة وأوقف استخدام المقابس في الأماكن الرطبة حتى يُفحص القاطع واستدعِ كهربائيًا مرخّصًا فورًا."
Why: A1 — Arabic mirror of S200.

### S202: content/academy/lessons/electrical/elec-rcd-test-button.en.json, text "What to do if the button fails to trip"
Problem: addition A1
Old text: "Remember too to follow the maker's printed interval guidance on the panel face (often seasonal or a few times a year) rather than pressing the button playfully every week."
New text: "Remember too to follow the maker's printed interval guidance on the panel face; where no interval is printed, test at least every three months rather than pressing the button playfully every week."
Why: A1 — ESF specifies at least every three months for outdoor RCD-protected pumps (https://www.electricalsafetyfirst.org.uk/safety-advice/home-and-people/garden/).

### S203: content/academy/lessons/electrical/elec-rcd-test-button.ar.json, text "What to do if the button fails to trip"
Problem: addition A1
Old text: "وتذكّر اتباع الفترة الدورية المطبوعة على واجهة القاطع (غالبًا موسميًا أو مرات محدودة سنويًا) بدل الضغط عليه عشوائيًا كل أسبوع."
New text: "وتذكّر اتباع الفترة الدورية المطبوعة على واجهة القاطع؛ وإذا لم تكن مطبوعة فاختبره كل ثلاثة أشهر على الأقل بدل الضغط عليه عشوائيًا كل أسبوع."
Why: A1 — Arabic mirror of S202.

### S204: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.en.json, text "Heat damage and mounting faults"
Problem: addition A2
Old text: "A fabric shade turning brown along its upper wire frame, a plastic diffuser becoming brittle and snapping at the tabs, or a dark ring appearing on the painted ceiling above a downlight warns that an oversized lamp, poor ventilation, or loose holder contact is roasting nearby material."
New text: "A fabric shade turning brown along its upper wire frame, a plastic diffuser becoming brittle and snapping at the tabs, or a dark ring appearing on the painted ceiling above a downlight warns that an oversized lamp, poor ventilation, or loose holder contact is roasting nearby material. For recessed downlights, also check that loft insulation or stored boxes are not covering the fitting unless it is marked insulation-contact rated; fire-rated downlight housings are recommended."
Why: A2 — ESF Downlights page says do not cover downlights with insulation/combustibles unless rated, and recommends fire-rated fittings (https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/lighting/downlights/).

### S205: content/academy/lessons/electrical/elec-lighting-fixtures-anatomy.ar.json, text "Heat damage and mounting faults"
Problem: addition A2
Old text: "فاسمرار ظل قماشي على إطاره السلكي العلوي، أو تقصّف ناشر بلاستيكي وانكسار مشابكه، أو ظهور حلقة داكنة على السقف المطلي فوق كشاف غاطس، كلها إنذارات بأن مصباحًا زائد القدرة أو ضعف تهوية أو ارتخاء تلامس يسخّن المواد القريبة."
New text: "فاسمرار ظل قماشي على إطاره السلكي العلوي، أو تقصّف ناشر بلاستيكي وانكسار مشابكه، أو ظهور حلقة داكنة على السقف المطلي فوق كشاف غاطس، كلها إنذارات بأن مصباحًا زائد القدرة أو ضعف تهوية أو ارتخاء تلامس يسخّن المواد القريبة. وفي الكشافات الغاطسة تأكد أيضًا من أن عزل السقف أو الصناديق المخزنة لا تغطي الوحدة ما لم تكن مصنّفة للتماس مع العزل؛ ويُوصى بأغلفة الكشافات المقاومة للحريق."
Why: A2 — Arabic mirror of S204.

### S206: content/academy/lessons/electrical/elec-bulb-replacement-safety.en.json, warning block
Problem: addition A3
Old text: "Switch off the circuit at the breaker panel from outside and call a licensed electrician."
New text: "Switch off the circuit at the breaker panel from outside and call a licensed electrician. If glass has fallen, wear protective gloves and keep children and pets away until it is cleared."
Why: A3 — ESF Lamps page says to wear protective gloves when cleaning up broken light bulbs (https://www.electricalsafetyfirst.org.uk/safety-advice/products-and-appliances/lighting/lamps/).

### S207: content/academy/lessons/electrical/elec-bulb-replacement-safety.ar.json, warning block
Problem: addition A3
Old text: "أطفئ الدائرة من لوحة القواطع الخارجية واتصل بكهربائي مرخّص."
New text: "أطفئ الدائرة من لوحة القواطع الخارجية واتصل بكهربائي مرخّص. وإذا تناثر الزجاج فارتدِ قفازات واقية وأبعد الأطفال والحيوانات حتى يُنظّف."
Why: A3 — Arabic mirror of S206.

### S208: content/academy/lessons/electrical/elec-doorbell-types-basics.en.json, text "Owner battery care versus licensed wiring work"
Problem: addition A4
Old text: "Rechargeable smart-doorbell packs should only be charged using the approved cable or adapter listed by the manufacturer."
New text: "Rechargeable smart-doorbell packs should only be charged using the approved cable or adapter listed by the manufacturer. Keep spare and spent coin cells out of children's reach because swallowed button cells can cause serious internal injury; seek urgent medical help if one is swallowed."
Why: A4 — standard button/coin-cell swallowing hazard; reinforces the lesson's existing "keep away from children" warning.

### S209: content/academy/lessons/electrical/elec-doorbell-types-basics.ar.json, text "Owner battery care versus licensed wiring work"
Problem: addition A4
Old text: "أما بطاريات الأجراس الذكية القابلة للشحن فتُشحن فقط بالشاحن أو السلك المعتمد من الشركة."
New text: "أما بطاريات الأجراس الذكية القابلة للشحن فتُشحن فقط بالشاحن أو السلك المعتمد من الشركة. احفظ البطاريات القرصية الاحتياطية والمستعملة بعيدًا عن متناول الأطفال لأن بلعها يسبب إصابات داخلية خطيرة، واطلب المساعدة الطبية العاجلة عند ابتلاعها."
Why: A4 — Arabic mirror of S208.
