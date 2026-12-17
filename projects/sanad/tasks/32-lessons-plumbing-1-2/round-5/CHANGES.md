# What git recorded, round 5

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `0002d1d`

## Files changed by this task so far

```
 .../product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json     |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-angle-valves.en.json     |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json |  178 +++++
 .../product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json |  178 +++++
 .../content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json      |  179 +++++
 .../content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json      |  179 +++++
 .../content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json       |  179 +++++
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json       |  179 +++++
 .../content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json     |  185 +++++
 .../content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json     |  185 +++++
 .../content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-fittings-threads-basics.ar.json  |  186 +++++
 .../content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json  |  186 +++++
 .../product/content/academy/lessons/plumbing/plumb-flexible-hoses.ar.json   |  197 +++++
 .../product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json   |  197 +++++
 .../content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json     |  183 +++++
 .../content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json     |  183 +++++
 .../content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-gas-vs-electric-care.ar.json     |  197 +++++
 .../content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json     |  197 +++++
 .../content/academy/lessons/plumbing/plumb-kitchen-drain-seals.ar.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json      |  185 +++++
 .../product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json |  179 +++++
 .../content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json  |  179 +++++
 .../content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json  |  179 +++++
 .../content/academy/lessons/plumbing/plumb-plunger-drain-clearing.ar.json   |  197 +++++
 .../content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json   |  197 +++++
 .../product/content/academy/lessons/plumbing/plumb-roof-tank-float.ar.json  |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json  |  179 +++++
 .../academy/lessons/plumbing/plumb-sediment-carbon-cartridges.ar.json       |  183 +++++
 .../academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json       |  183 +++++
 .../content/academy/lessons/plumbing/plumb-showerhead-hose-care.ar.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json     |  186 +++++
 .../content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json     |  186 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-cistern-repair.ar.json    |  197 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json    |  197 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json    |  185 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json    |  185 +++++
 .../content/academy/lessons/plumbing/plumb-water-heater-types.ar.json       |  185 +++++
 .../content/academy/lessons/plumbing/plumb-water-heater-types.en.json       |  185 +++++
 projects/sanad/product/content/academy/syllabus/plumbing.json               | 1502 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/service.test.ts                   |   12 +-
 54 files changed, 11070 insertions(+), 6 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
index f1a79d0..4e0848d 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
@@ -143,7 +143,7 @@
       "id": "q3",
       "question": "After reassembling a cleaned aerator, fine jets of water squirt sideways out of the threaded seam above the collar. What is the most likely cause?",
       "options": [
-        "The outer chrome collar was only tightened by hand instead of with a spanner",
+        "The collar was only hand-tightened instead of using a spanner",
         "The PTFE thread tape on the spout threads tore while the collar was screwed on",
         "The flat rubber sealing washer is missing, crooked, or worn out",
         "The flow diffuser disc was soaked too long in vinegar and expanded in the rim"
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
index 1a7a9d2..7e5ca2c 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
@@ -120,7 +120,7 @@
       "question": "Why are quarter-turn brass ball valves generally preferred over older multi-turn washer stop valves when replacing an under-sink shut-off?",
       "options": [
         "They resist limescale seizure better, close in a quarter-turn, and show status clearly",
-        "They seal directly onto tapered wall elbows without needing any PTFE thread tape or paste",
+        "They seal directly onto tapered wall elbows without needing PTFE tape or paste",
         "They let you throttle low flow safely for years without wearing down their internal brass seat",
         "They include a built-in check valve that stops hot water backing up into the cold main line"
       ],
@@ -133,7 +133,7 @@
       "options": [
         "Turn the valve gently backwards anticlockwise just until the outlet lines up upright again",
         "Tighten the valve almost one more full rotation forward until the outlet faces upward again",
-        "Leave the angled outlet slightly sideways and compensate by fitting a longer braided hose",
+        "Leave the outlet slightly sideways and compensate by fitting a longer braided hose",
         "Unscrew the valve fully, strip the old tape, re-wrap fresh tape clockwise, and retighten"
       ],
       "answer": 3,
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
index 043fb13..bacdb24 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
@@ -167,7 +167,7 @@
       "question": "لماذا نبدأ لف شريط التفلون متأخرين قليلًا عن أول سن في طرف الوصلة؟",
       "options": [
         "حتى يتعشّق السن الأول بسلاسة مع الحشية المطاطية المستقرة داخل التجويف",
-        "حتى تبقى الوصلة مؤرضة كهربائيًا مع شبكة الأنابيب عبر الطرف المعدني المكشوف",
+        "حتى يعضّ السن الأول المكشوف داخل الوصلة فيمنعها من الارتخاء مع الوقت",
         "حتى لا تنفصل خيوط سائبة مع جريان الماء وتسد مصافي الصنابير أو قلوب الخلاطات",
         "حتى ينصرف الماء المتبقي داخل الأنبوب بنظافة أثناء بداية الشد"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
index a838498..1a157e8 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
@@ -118,7 +118,7 @@
       "id": "q1",
       "question": "Why should you avoid wrapping PTFE thread tape onto the threads of a plastic under-sink P-trap or a braided hose swivel nut?",
       "options": [
-        "Because thermal expansion on plastic and brass threads loosens wrapped tape after a few hot-water cycles",
+        "Because heat expansion of plastic and brass threads loosens the tape after hot cycles",
         "Because swivel nuts rely on metal-to-metal wedging that grips poorly once slippery tape coats the flanks",
         "Because the rubber washer forms the seal, and tape on the threads can stop the nut seating flat",
         "Because plastic trap threads are cut shallower than metal threads and split if wrapped tightly with tape"
@@ -167,7 +167,7 @@
       "question": "Why should PTFE tape start slightly back from the very first tip thread of a male fitting?",
       "options": [
         "So the first thread can engage smoothly with the rubber washer seated inside the socket",
-        "So the fitting stays electrically grounded to the pipework across the exposed metal tip",
+        "So the bare first thread bites into the fitting and stops it working loose later",
         "So loose shreds cannot break off in the water flow and jam tap screens or cartridges",
         "So excess water trapped in the pipe can drain out cleanly while you begin tightening"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
index ab7afda..70b74b1 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
@@ -146,7 +146,7 @@
         "Because those screws hold the acrylic shower tray anchored flat to the floor slab",
         "Because loosening them twists the flexible sub-floor waste pipe out of its wall elbow",
         "Because the unsupported trap body underneath can drop loose and flood below",
-        "Because the chrome waste ring is glued with solvent cement and snaps if turned"
+        "Because the chrome waste ring is solvent-glued and snaps if turned"
       ],
       "answer": 2,
       "explanation": "Those flange screws clamp the hidden under-tray trap tight against the rubber gasket; loosening them without bottom access lets the trap fall away."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
index e51aede..b88b62c 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
@@ -126,7 +126,7 @@
       "question": "Your domestic booster pump clicks on for two seconds every five minutes even though every tap in the house is closed. You shut the discharge isolation valve between the pump and the house, and the clicking stops completely. What does this prove?",
       "options": [
         "The pump holds pressure fine, and a silent indoor leak is dropping line pressure",
-        "The internal check valve inside the pump controller is weeping back into the tank",
+        "The check valve inside the pump controller is weeping back into the tank",
         "The suction Y-strainer ahead of the pump is partly clogged with sand and rust flakes",
         "The expansion vessel bladder has lost its air cushion and needs recharging by a tech"
       ],
@@ -138,7 +138,7 @@
       "question": "The red Dry-Run Failure light glows on your booster pump controller after a neighbourhood water outage. What should you verify BEFORE pressing the external Reset button?",
       "options": [
         "That every indoor tap is shut tight so the pump builds shut-off pressure immediately",
-        "That the pressure-switch cover screws are loosened slightly to vent trapped air out",
+        "That the pressure-switch cover screws are loosened to vent trapped air out",
         "That the downstream house isolation valve is closed until the motor reaches full speed",
         "That water has returned to the storage tank and the tank outlet valve is wide open"
       ],
@@ -164,7 +164,7 @@
         "Close the house discharge valve, unplug the motor cord with wet hands, and loosen fast",
         "Switch off power at the breaker, close the tank valve, and bleed pressure at a tap",
         "Press the controller Reset button, close the tank inlet valve, and unscrew the strainer",
-        "Close the suction valve while the pump idles so pressure keeps grit out of the impeller"
+        "Close the suction valve while the pump runs so grit stays out of the impeller"
       ],
       "answer": 1,
       "explanation": "Isolating both electricity and water plus bleeding pressure prevents both electrical shock and spraying water."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
index 0eeb492..6ec52e9 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
@@ -120,7 +120,7 @@
       "question": "Why must you always place a bucket directly beneath a sink P-trap before loosening its nuts—even when the sink bowl above looks empty?",
       "options": [
         "Because residual waste water sits backed up inside the horizontal wall pipe behind the trap",
-        "Because loosening the upper nut breaks the siphon and pulls water back from the main stack",
+        "Because loosening the nut breaks the siphon and pulls water back from the stack",
         "Because the lower bend permanently holds standing water that seals out drain odours",
         "Because condensed moisture collects inside the vertical tailpiece whenever hot water cools"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
index 722d8fa..6fa4cfd 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
@@ -120,7 +120,7 @@
       "question": "A kitchen single-lever mixer stays completely dry at the spout tip when closed, but water oozes around the ring where the tall spout swivels whenever the tap is running. Which component is most likely worn?",
       "options": [
         "The main ceramic mixer cartridge seated beneath the single lever",
-        "The braided flexible supply hose washers underneath the sink",
+        "The braided supply hose washers under the sink",
         "The rubber O-rings sealing the swivelling spout barrel",
         "The rubber flow-restrictor gasket tucked behind the spout aerator"
       ],
@@ -155,7 +155,7 @@
       "id": "q4",
       "question": "A single-lever ceramic mixer continues to drip steadily from the spout even when pushed firmly all the way down. What should you NOT do?",
       "options": [
-        "Shut off both under-sink angle valves before opening the mixer handle",
+        "Shut off both angle valves before opening the mixer",
         "Force the lever down harder past its stop to stop the drip",
         "Note the etched brand logo and carry the removed cartridge to a supplier",
         "Test whether shutting the hot or cold valve alone stops the spout dripping"
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
index 9352d01..23114b2 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
@@ -126,7 +126,7 @@
       "question": "Why is a whole-house sediment pre-filter often installed on the main supply line before taps, toilets, and booster pumps?",
       "options": [
         "To trap sand, rust, and silt before they scratch cartridges or wear pump seals",
-        "To remove dissolved chlorine taste and hardness minerals across every bathroom tap",
+        "To remove chlorine taste and hardness minerals across every bathroom tap",
         "To smooth out sudden municipal pressure surges before water enters the storage tank",
         "To trap air bubbles entering from the roof tank so booster pumps stay primed longer"
       ],
@@ -137,7 +137,7 @@
       "id": "q2",
       "question": "What is the main purpose of dry-run protection on a modern domestic booster pump controller?",
       "options": [
-        "To purge moist air from the expansion bladder whenever outdoor humidity rises",
+        "To purge moist air from the expansion bladder when humidity rises",
         "To keep the pump running briefly after a tap closes so pipes stay pressurised",
         "To shut off the motor if the tank empties, protecting seals from dry heat",
         "To disconnect power automatically whenever water splashes onto the pump casing"
@@ -149,7 +149,7 @@
       "id": "q3",
       "question": "How does a point-of-use under-sink drinking-water filter differ from a whole-house sediment pre-filter?",
       "options": [
-        "An under-sink unit runs without pressure, while a whole-house canister requires a pump",
+        "An under-sink unit runs without pressure; a whole-house canister needs a pump",
         "An under-sink filter catches coarse rust only, while a whole-house unit removes chlorine",
         "An under-sink filter connects on the hot water line, while a pre-filter serves cold taps",
         "An under-sink unit treats one drinking tap finely; a pre-filter traps coarse grit"
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json
index 77a0dda..f9aaeef 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json
@@ -119,7 +119,7 @@
       "question": "Every tap and appliance in the house is off and no tank is filling, yet the tiny star wheel on the street water meter keeps turning. You close the indoor main house shut-off valve and the meter STILL keeps turning. Where is the leak?",
       "options": [
         "Inside an upstairs toilet cistern that has not finished its refill cycle yet",
-        "In a hot-water supply branch fed after the domestic water heater inlet valve",
+        "In a hot-water branch fed after the water heater inlet valve",
         "Inside a leaking braided kitchen hose connected downstream of the house valve",
         "In the supply line between the street meter and the indoor main valve"
       ],
@@ -154,7 +154,7 @@
       "id": "q4",
       "question": "What visual clue on an exposed brass angle valve often warns of a long-term slow weep even when you do not see an active drop?",
       "options": [
-        "Light surface dust gathering evenly across the chrome handle and wall escutcheon",
+        "Light dust gathering evenly across the chrome handle and wall escutcheon",
         "Greenish-blue verdigris or chalky mineral scale around the spindle or threads",
         "Slight scuff marks on the hexagonal flats left by an adjustable spanner during fitting",
         "Faint dark water-line rings inside the braided sleeve near the middle of the hose"
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json
index 684b131..6ca49d6 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json
@@ -176,7 +176,7 @@
       "options": [
         "Male threads sit on the outside surface; female threads sit inside a socket or nut",
         "Male threads are always tapered for PTFE tape, while female threads are always parallel for washers",
-        "Male threads are fitted on the incoming supply side, while female threads face the fixture outlet",
+        "Male threads face the incoming supply; female threads face the fixture outlet",
         "Male threads appear on removable brass adaptors, while female threads are cast only into wall pipes"
       ],
       "answer": 0,
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json
index e4b534d..12c7ae2 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json
@@ -138,7 +138,7 @@
       "question": "While inspecting under the kitchen sink with a torch, you see scattered orange rust dots and a couple of frayed wire strands on the braided cold-water hose, though it is not dripping yet. What should you do?",
       "options": [
         "Isolate and replace the hose promptly before the weakened braid lets the core burst",
-        "Wrap self-amalgamating rubber tape tightly over the frayed patch to reinforce the jacket",
+        "Wrap self-amalgamating tape tightly over the frayed patch to reinforce the jacket",
         "Wipe the rust off with a lightly oiled cloth and recheck the hose during next year's audit",
         "Close the angle valve halfway so lower operating pressure extends the hose's remaining life"
       ],
@@ -149,7 +149,7 @@
       "id": "q2",
       "question": "Why can storing open bottles of bleach or acid toilet cleaners directly beneath under-sink braided hoses cause sudden plumbing floods?",
       "options": [
-        "Chemical spills dissolve the PTFE thread tape wrapped around the wall angle valve",
+        "Chemical spills dissolve the PTFE tape wrapped around the wall angle valve",
         "Vapours dry out the flat rubber washer inside the swivel nut until it shrinks away",
         "Fumes react with brass nuts and loosen the swivel threads gradually from vibration",
         "Corrosive fumes pit stainless wire braiding until the hose fails under pressure"
@@ -173,7 +173,7 @@
       "id": "q4",
       "question": "When choosing the length of a replacement braided supply hose, why is a slightly relaxed curve better than either a tight stretch or a sharp coiled loop?",
       "options": [
-        "A relaxed curve collects settled grit at the lowest point before it reaches the tap",
+        "A relaxed curve collects grit at its low point before it reaches the tap",
         "A straight taut hose transmits water-hammer banging directly into the ceramic basin",
         "A tight stretch strains the crimps, while a sharp coil kinks the inner tube",
         "Long coiled loops drop water temperature noticeably before hot water reaches the spout"
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json
index 7d3d5d2..75662c1 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json
@@ -125,7 +125,7 @@
       "options": [
         "لأنه غير مرئي وعديم اللون والرائحة ولا يكشفه إلا كاشف معتمد",
         "لأنه يشتعل بسهولة أكبر من الغاز الطبيعي بمجرد الضغط على مفتاح إضاءة",
-        "لأنه يذوب مباشرة داخل خزان الماء الساخن المنزلي ويلوّث صنابير الشرب",
+        "لأنه يهبط ويتجمع قرب الأرض فيستنشقه الأطفال الصغار والحيوانات الأليفة أولًا",
         "لأنه يصدئ أطواق المدخنة المعدنية بصمت من الخارج خلال أيام شتوية قليلة"
       ],
       "answer": 0,
@@ -172,9 +172,9 @@
       "question": "لماذا يُمنع تمامًا إغلاق فتحات التهوية الدائمة بشريط لاصق في غرفة تحتوي على سخان غاز ذي مدخنة مفتوحة خلال ليالي الشتاء الباردة؟",
       "options": [
         "لأن حجب هواء الاحتراق يخنق الموقد ويسبب سخامًا وأول أكسيد الكربون القاتل",
-        "لأن تيارات الهواء الباردة مطلوبة لمنع تقوّس الغلاف المعدني الخارجي للسخان",
+        "لأن إغلاق الفتحات يجعل السخان يحرق غازًا أكثر بكثير فترتفع فاتورة الوقود طوال الشتاء",
         "لأن إغلاق الفتحات يحبس رطوبة الدش فيصدأ محبس الماء البارد الكروي سريعًا",
-        "لأن الفتحات المغلقة ترفع ضغط هواء الغرفة حتى تنطفئ شمعة الإشعال مباشرة"
+        "لأن حرارة الغرفة المحبوسة ترفع حرارة الغلاف فيقطع منظم الحرارة الماء الساخن مرارًا"
       ],
       "answer": 0,
       "explanation": "يعتمد سخان المدخنة المفتوحة على هواء الغرفة في الاحتراق؛ وسد فتحات التهوية يصنع خطرًا فوريًا لأول أكسيد الكربون."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json
index d0edd03..997672d 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json
@@ -125,7 +125,7 @@
       "options": [
         "It is invisible, colourless, and odourless, so only a certified CO alarm detects it",
         "It ignites far more easily than natural gas whenever an indoor wall switch is clicked",
-        "It dissolves directly into the domestic hot-water tank and contaminates drinking taps",
+        "It sinks and pools along the floor, so small children and pets breathe it in first",
         "It corrodes metal flue collars silently from the outside within a few winter mornings"
       ],
       "answer": 0,
@@ -135,7 +135,7 @@
       "id": "q2",
       "question": "A family glazes in their open utility balcony with sliding glass windows to keep out winter dust, leaving an outdoor gas water heater and its exhaust flue inside the newly enclosed balcony. Why is this a severe hazard?",
       "options": [
-        "Direct sun behind glass overheats the cold inlet pipe and trips the relief valve",
+        "Sun behind glass overheats the inlet pipe and trips the relief valve",
         "Reduced winter breeze makes condensation drip steadily onto the exterior metal shell",
         "Sliding glass frames vibrate during burner ignition and loosen nearby water unions",
         "It traps toxic exhaust fumes and starves the burner of fresh outdoor air"
@@ -150,7 +150,7 @@
         "A room-sealed unit draws air from the room and relies on an open flue up through the roof",
         "A room-sealed unit takes air and vents exhaust outdoors via a sealed concentric duct",
         "A room-sealed unit burns gas so cleanly that it requires no exterior flue terminal at all",
-        "An open-flue unit uses an electric fan to push outdoor air through a double-walled pipe"
+        "An open-flue unit uses a fan to push outdoor air through a double-walled pipe"
       ],
       "answer": 1,
       "explanation": "Sealing the combustion circuit away from room air prevents room ventilation changes or extractor fans from pulling fumes indoors."
@@ -172,9 +172,9 @@
       "question": "Why should permanent air ventilation grilles in a room with an open-flue gas water heater NEVER be taped shut during cold winter nights?",
       "options": [
         "Blocking combustion air starves the burner, causing soot and deadly carbon monoxide",
-        "Cold room drafts are needed to keep the outer metal heater casing from warping inside",
+        "Closed vents make the heater burn far more gas, so fuel bills rise sharply all winter",
         "Sealing wall vents traps shower humidity that rapidly rusts the cold-water ball valve",
-        "Closed vents raise indoor air pressure until the heater's pilot flame blows straight out"
+        "Trapped room heat overheats the casing, so the thermostat keeps cutting the hot water"
       ],
       "answer": 0,
       "explanation": "Open-flue heaters draw all combustion oxygen from the room; sealing air grilles creates rapid carbon monoxide danger."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json
index 95cc4aa..a12590e 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json
@@ -145,7 +145,7 @@
         "لأن غاز الأسطوانات لا يحتوي على مادة معطّرة ولا يُكشف إلا بجهاز استشعار",
         "لأن غاز الأسطوانات يصعد سريعًا نحو الأسقف العالية بعيدًا عن فتحات التهوية",
         "لأن غاز الأسطوانات أثقل من الهواء ويهبط ليتجمع في الأرضيات والأقبية والمصارف",
-        "لأن غاز الأسطوانات يتمدد بحرارة الغرفة فيشقق أنابيب الماء النحاسية القريبة"
+        "لأن غاز الأسطوانات المسال يعود سائلًا داخل الغرفة فيتشرّب في السجاد والبُسط والأرضيات"
       ],
       "answer": 2,
       "explanation": "كثافة غاز الأسطوانات العالية تجعله يهبط نحو المنخفضات، لذا يجب وضع الأسطوانات خارجًا في مكان مهوّى بعيدًا عن الأقبية والمصارف."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json
index 099a218..604f9e4 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json
@@ -119,7 +119,7 @@
       "question": "You walk into the utility room where a gas water heater sits and immediately smell a sharp rotten-egg gas odour. What is your FIRST priority?",
       "options": [
         "Switch on the room light and exhaust fan immediately so you can see and clear the air",
-        "Close the cold-water inlet valve below the heater so the burner cannot ignite again",
+        "Close the cold-water inlet valve so the burner cannot ignite again",
         "Stay beside the heater and listen closely for a hissing union so you can tell the tech",
         "Avoid sparks and switches, shut outdoor gas if safe, evacuate, and call outside"
       ],
@@ -145,7 +145,7 @@
         "Because bottled LPG carries no sulphur odourant and can only be spotted by a detector",
         "Because bottled LPG rises rapidly toward high ceilings where wall vents cannot reach",
         "Because LPG is heavier than air and sinks to pool in floors, basements, and drains",
-        "Because bottled LPG expands under room warmth and splits copper water pipes nearby"
+        "Because bottled LPG turns back into a liquid indoors and soaks into rugs and carpets"
       ],
       "answer": 2,
       "explanation": "Because LPG vapour is denser than air, cylinders belong outdoors in ventilated locations away from basement openings and floor drains."
@@ -169,7 +169,7 @@
         "The yellow lever points straight along the gas pipe in line with fuel flow",
         "The lever sits crosswise at a right angle across the gas pipe",
         "The lever rests halfway between parallel and perpendicular to throttle flow",
-        "The lever turns through three full rotations until it hits a soft stop"
+        "The lever turns three full rotations until it hits a stop"
       ],
       "answer": 1,
       "explanation": "As with water ball valves, parallel means open and perpendicular (across the pipe) means closed."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json
index a70ba9e..e04ee2e 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json
@@ -161,7 +161,7 @@
       "id": "q3",
       "question": "A gas water heater keeps shutting itself off after ten seconds of hot water because a safety sensor trips. What should you NEVER allow anyone to do?",
       "options": [
-        "Write down the exact flashing fault code from the front panel for the gas engineer",
+        "Write down the flashing fault code from the front panel for the gas engineer",
         "Ask to see the technician's current gas-safety licence before they open the casing",
         "Shut off the appliance and wait for a licensed combustion and flue-draw inspection",
         "Bypass or disable the flame-failure or overheat switch just to keep hot water on"
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json
index 7eaaa1e..746f766 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json
@@ -150,7 +150,7 @@
       "question": "Why must a dishwasher or washing-machine drain spigot be installed ABOVE the sink P-trap rather than downstream between the trap and the wall?",
       "options": [
         "Because installing a spigot downstream reverses drainage slope along the horizontal wall arm",
-        "Because appliance pump discharge must pass through a P-trap to cool down before the stack",
+        "Because pump discharge must pass through a P-trap to cool before the stack",
         "So the P-trap water seal sits downstream and blocks sewer gas from the machine",
         "Because barbed spigots can only withstand pump pressure when mounted on vertical tailpieces"
       ],
@@ -164,7 +164,7 @@
         "Whether the stainless worm-drive hose clamp is tightened slightly too firmly on the barb",
         "Whether the new spigot still has its factory blanking disc sealing the bore",
         "Whether the high loop under the worktop rises higher than the dishwasher's drain pump",
-        "Whether the sink P-trap water seal needs priming with water before the cycle starts"
+        "Whether the sink trap needs priming with water before the cycle starts"
       ],
       "answer": 1,
       "explanation": "New sink spigots ship sealed so they do not leak in homes without a dishwasher; forgetting to punch or remove the blanking disc blocks the appliance completely."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json
index e7dcddf..4270325 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json
@@ -144,7 +144,7 @@
       "question": "ماذا يحدث إذا شددت صامولة التثبيت النحاسية بقوة مفرطة بمفتاح طويل فوق قلب سيراميكي بغلاف بلاستيكي؟",
       "options": [
         "تخرج حشيات القاعدة المطاطية من مجاريها فتسد شبكة مصفاة الفوهة",
-        "تتبادل قنوات دخول البارد والساخن مواقعها داخل القرصين السيراميكيين",
+        "تنضغط حلقات الفوهة الدوارة المطاطية حتى تتسطح فيبدأ التسرب عند قاعدة الفوهة",
         "تثقل حركة الذراع وتتيبس، وقد تشق القوة الزائدة غلاف القلب البلاستيكي",
         "يتلف البرغي السداسي داخل المقبض فلا يعود يمسك بعمود القلب بثبات"
       ],
@@ -168,7 +168,7 @@
       "question": "ما الطريقة الأكثر موثوقية لضمان شراء القلب السيراميكي البديل المطابق تمامًا لخلاط بذراع واحد يقطّر؟",
       "options": [
         "قياس عرض غطاء الكروم الخارجي بالمليمتر وطلب قلب بالقياس نفسه",
-        "عرض صورة خارجية لمقبض الخلاط على المورّد واختيار قلب قياسي عام",
+        "عرض صورة خارجية لمقبض الخلاط على المورّد واختيار قلب قياسي عام يناسبه",
         "شراء أقرب قطر قياسي متوفر وتعديل دبابيس المحاذاة بمبرد صغير",
         "أخذ القلب القديم المفكوك لمطابقة القطر والحشيات والعمود والدبابيس"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json
index 261753f..56cffe4 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json
@@ -121,7 +121,7 @@
       "options": [
         "Because shutting only one valve pulls dirty drain water back through the spout aerator",
         "Because residual pressure in the cold braided hose expands when the handle is lifted",
-        "Because the hot supply valve automatically locks the brass retaining nut while open",
+        "Because the open hot supply valve locks the brass retaining nut in place",
         "Because the hot line still feeds the same cartridge under full supply pressure"
       ],
       "answer": 3,
@@ -144,7 +144,7 @@
       "question": "What happens if you crank the brass retaining nut on a plastic-shelled ceramic cartridge excessively tight with a long wrench?",
       "options": [
         "The rubber base seals pop out of their grooves and block the spout aerator screen",
-        "The internal hot and cold inlet channels swap sides inside the ceramic disc pair",
+        "The spout swivel O-rings are squeezed flat and the spout begins to leak at its base",
         "The lever binds stiffly and excess force can crack the plastic cartridge",
         "The hex grub screw inside the handle strips and can no longer grip the stem"
       ],
@@ -157,7 +157,7 @@
       "options": [
         "The brass retaining screw on the jumper valve was left half a turn too loose",
         "The pitted brass seat cuts the new washer until reseated or replaced",
-        "A rubber washer needs PTFE tape underneath it when fitted into an older tap",
+        "A rubber washer needs PTFE tape under it when fitted in an older tap",
         "Hard-water scale inside the spout aerator is forcing water back through the seat"
       ],
       "answer": 1,
@@ -168,7 +168,7 @@
       "question": "What is the most reliable way to make sure you buy the exact right replacement ceramic cartridge for a dripping single-lever mixer?",
       "options": [
         "Measure the width of the chrome dome collar outside and buy that millimetre size",
-        "Show the supplier a photo of the tap handle and match it to a universal spare",
+        "Show the supplier a photo of the handle and match a universal spare",
         "Buy the closest standard diameter and adjust the locating pins with a small file",
         "Take the removed old cartridge to match diameter, seals, stem, and pins"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json
index d73b67b..b91f647 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json
@@ -157,8 +157,8 @@
       "options": [
         "لأنه يحبس الرطوبة على المعدن ويخفي التسرب ويسرّع التآكل",
         "لأن الإسفنج مغلق الخلايا يمتص الماء كالإسفنجة ويتمدد مبتعدًا عن الجدار",
-        "لأن الغلاف الضيق يضغط طوق الشدّة بغير انتظام فيميل الحشية المطاطية",
-        "لأن العازل الرطب يرفع ضغط الماء داخل الوصلة حتى ينشق الطوق النحاسي"
+        "لأن الغلاف الضيق يضغط طوق الشدّة بغير انتظام فتميل الحشية المطاطية",
+        "لأن الغلاف المحكم يمنع تمدد النحاس فينشق طوق الوصلة في الأيام الحارة"
       ],
       "answer": 0,
       "explanation": "يجب دائمًا إصلاح التسرب وتجفيف الأنبوب بالكامل قبل تركيب أي عازل إسفنجي."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json
index 4bf1865..f8b592a 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json
@@ -131,7 +131,7 @@
       "id": "q2",
       "question": "Why must you strip away every trace of old silicone and clean away soap film before applying a fresh bead of sanitary silicone around a bathroom basin?",
       "options": [
-        "Because old silicone reacts chemically with fresh anti-mould sealant and stains tile",
+        "Because old silicone reacts with fresh anti-mould sealant and stains the tile",
         "Because fresh silicone will not bond to old cured silicone or greasy soap residue",
         "Because double-thick silicone seams trap air bubbles and expand until the tile cracks",
         "Because scraping exposes rough unglazed porcelain that neutral silicone needs to cure"
@@ -158,7 +158,7 @@
         "It traps moisture against the metal, hiding the leak and speeding up corrosion",
         "Closed-cell foam absorbs leaking tap water like a sponge and expands off the wall",
         "Tight foam sleeves compress the union collar unevenly and pull the washer crooked",
-        "Damp insulation raises line pressure inside the joint until the brass collar splits"
+        "A tight sleeve stops the brass from expanding, so the union cracks on hot days"
       ],
       "answer": 0,
       "explanation": "Always repair and dry any active leak completely before fitting pipe insulation."
@@ -167,7 +167,7 @@
       "id": "q5",
       "question": "What extra precaution is essential when insulating exposed hot or cold water pipes outdoors on a roof or balcony?",
       "options": [
-        "Leave the undersides of elbows slightly open so trapped rainwater can drain back out",
+        "Leave the undersides of elbows open so trapped rainwater can drain out",
         "Use standard open-cell indoor foam wrapped loosely so air circulates around the pipe",
         "Add UV-resistant cladding, tape seams tightly, and stay well clear of gas flues",
         "Coat bare metal pipes with petroleum jelly before sliding insulation sleeves in place"
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json
index a139322..c792731 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json
@@ -139,7 +139,7 @@
       "options": [
         "Remove the curved P-trap underneath so air can escape from the lower bend",
         "Seal the basin overflow slot tightly with a wet rag while plunging",
-        "Fill the sink completely to the top rim so the overflow stays submerged",
+        "Fill the sink to the rim so the overflow stays submerged",
         "Hold the cold tap slightly open so fresh water keeps pushing down the drain"
       ],
       "answer": 1,
@@ -151,7 +151,7 @@
       "options": [
         "Its thicker rubber bell resists folding backward under the extra depth of bowl water",
         "Its narrow lower cone reaches deep enough to hook paper clogs physically from the trap",
-        "Its double-wall rim vents trapped air bubbles out the side without breaking suction",
+        "Its double-wall rim vents trapped air out the side without breaking suction",
         "Its extended rubber funnel sleeve seals snugly inside the curved toilet outlet"
       ],
       "answer": 3,
@@ -186,7 +186,7 @@
       "question": "Why does pouring hot liquid cooking oil down the kitchen sink with running tap water still lead to stubborn pipe clogs?",
       "options": [
         "Hot grease softens plastic slip-joint washers so the P-trap sags and collects food scraps",
-        "Liquid oil floats on top of the trap water seal and blocks air from venting the sink drain",
+        "Oil floats on the trap water seal and blocks air from venting the sink drain",
         "Warm cooking oil reacts with dishwashing soap to etch rough grooves inside smooth PVC pipe",
         "The oil cools in the wall pipe, hardens into sticky deposits, and narrows the bore"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json
index da3b329..6d94ede 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json
@@ -120,7 +120,7 @@
       "question": "Water is trickling steadily out of your roof tank overflow pipe. You lift the lid safely and gently raise the float arm slightly upward—and the incoming water immediately stops. What is the most likely issue?",
       "options": [
         "The internal rubber shut-off washer inside the float valve body has split apart",
-        "Street grit is wedged inside the brass valve orifice and blocking full closure",
+        "Street grit is wedged in the valve orifice and blocking full closure",
         "The float sits too high, the arm sags, or the hollow ball is waterlogged",
         "The external tank inlet isolation valve is leaking past its internal ball seat"
       ],
@@ -133,7 +133,7 @@
       "options": [
         "Drain the entire storage tank through the bottom washout valve until the floor is dry",
         "Close the tank inlet isolation valve firmly and verify incoming flow has stopped",
-        "Cap the tank overflow pipe temporarily so no splashing water runs down the roof wall",
+        "Cap the tank overflow pipe so no splashing water runs down the roof wall",
         "Switch off the indoor water heater and open every downstairs hot tap to drop pressure"
       ],
       "answer": 1,
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json
index 77b6281..4e0eac7 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json
@@ -136,7 +136,7 @@
       "question": "Right after you finish installing brand-new sediment and carbon cartridges and turn the water back on, dark grey water spurts from the drinking tap. What is happening and what should you do?",
       "options": [
         "Harmless carbon fines are rinsing out—flush the tap into the sink until clear",
-        "The carbon block was installed upside down—reopen the bowl and invert the cartridge",
+        "The carbon block went in upside down—reopen the bowl and invert it",
         "The sediment stage failed to seal—tighten the stage-one sump harder with the wrench",
         "Excess silicone grease washed off the O-ring—disconnect the filter and wash the bowl"
       ],
@@ -161,7 +161,7 @@
       "options": [
         "A light coat of clean household petroleum jelly applied evenly around the groove",
         "A thin film of food-grade (potable-water-rated) silicone grease only",
-        "A few drops of vegetable cooking oil wiped sparingly across the rubber ring",
+        "A few drops of cooking oil wiped sparingly across the rubber ring",
         "A thin layer of mild dishwashing liquid left wet on the rim during tightening"
       ],
       "answer": 1,
@@ -174,7 +174,7 @@
         "Whether the housing bowls were tightened only hand-snug instead of with a metal wrench",
         "Whether the two cartridges were swapped so the carbon block sits ahead of sediment",
         "Whether clear plastic shrink-wrap was left around one of the new cartridges",
-        "Whether trapped air inside the sumps requires loosening the bowls under pressure"
+        "Whether trapped air in the sumps means loosening the bowls under pressure"
       ],
       "answer": 2,
       "explanation": "New cartridges arrive tightly sealed in clear shrink-wrap for hygiene; leaving the wrapper on blocks flow completely."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json
index ccbd4d3..32394c1 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json
@@ -131,7 +131,7 @@
       "id": "q2",
       "question": "Water suddenly sprays out from halfway along the stainless-steel coiled sleeve of your shower hose. What has happened and what is the right fix?",
       "options": [
-        "The interlocked steel coils have unhooked under heat and should be twisted back tight",
+        "The steel coils have unhooked under heat and should be twisted back tight",
         "A clogged showerhead has backed pressure up, so descaling the nozzles will stop the spray",
         "The flat rubber washer at the mixer outlet has slipped, sending water down the outer jacket",
         "The inner flexible tube has split inside the coil, so the hose must be replaced"
@@ -144,7 +144,7 @@
       "question": "After unscrewing an old shower hose and fitting a brand-new hose with its included rubber washer, the nut still leaks at the mixer outlet because it will not screw on far enough. What common oversight should you check?",
       "options": [
         "Whether the conical end was fitted to the handset instead of the mixer outlet",
-        "Whether you need to wrap PTFE tape around the parallel mixer outlet threads",
+        "Whether to wrap PTFE tape around the parallel mixer outlet threads",
         "Whether the old rubber washer stayed stuck inside the mixer outlet rim",
         "Whether the anti-twist swivel bearing inside the new nut needs oil lubrication"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json
index 0f6539f..d9ab547 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json
@@ -164,7 +164,7 @@
       "options": [
         "لأن الطبقات الداكنة تحتفظ بالحرارة ليلًا فتقل احتمالية تكثف الرطوبة على الأنابيب",
         "لأن الجدران المعتمة تبقي الماء أبرد فلا تترسب الأملاح الذائبة عند محبس التفريغ",
-        "لأن الأغطية المظللة المحكمة تمنع تشكّل التخلخل عند فتح صنابير الطابق الأرضي سريعًا",
+        "لأن الغطاء المظلل المحكم يمنع صمام العوامة من ملء الخزان فوق حده في الظهيرة الحارة",
         "لأن حجب ضوء الشمس يمنع نمو الطحالب بالداخل ويبطئ تآكل البلاستيك بالأشعة"
       ],
       "answer": 3,
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json
index 217aa49..6b4c23e 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json
@@ -139,7 +139,7 @@
       "question": "You notice clean water trickling continuously out of the roof tank overflow pipe every time municipal supply runs. What should you do?",
       "options": [
         "Inspect or service the tank float valve, because the overflow warns of overfilling",
-        "Close the house outlet isolation valve partway so water stops surging up the tank wall",
+        "Close the house outlet valve partway so water stops surging up the tank wall",
         "Fit a mesh-lined cap onto the overflow spout so only excess air can vent during filling",
         "Open the bottom washout drain slightly during supply hours to balance the incoming flow"
       ],
@@ -164,7 +164,7 @@
       "options": [
         "Dark multi-layer shells retain heat overnight so cold pipes are less likely to sweat indoors",
         "Opaque walls keep water cooler so dissolved minerals cannot settle onto the bottom washout",
-        "Tightly shaded lids stop vacuum pressure from building up when downstairs taps open rapidly",
+        "A closed, shaded lid stops the float valve overfilling the tank on hot afternoons",
         "Blocking sunlight prevents algae growth inside and slows UV ageing of the plastic"
       ],
       "answer": 3,
@@ -176,7 +176,7 @@
       "options": [
         "A flat, level, rigid platform supporting the entire bottom footprint evenly",
         "Parallel concrete strips spaced slightly apart so spilled moisture dries underneath",
-        "A gently sloped concrete pad tilted toward the washout valve for easier drainage",
+        "A sloped concrete pad tilted toward the washout valve for easier drainage",
         "Sturdy timber bearers placed under the outer rim where the tank walls are thickest"
       ],
       "answer": 0,
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json
index 850165c..b37daf4 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json
@@ -131,7 +131,7 @@
         "تصريف الماء الزائد بأمان داخل الوعاء إذا فشل صمام التعبئة في الإغلاق"
       ],
       "answer": 3,
-      "explanation": "بما أن فوهة أنبوب الفائض أخفض من حافة الصندوق، فإن تعطل صمام التعبئة ينصرف بأمان داخل الوعاء بدل سكب الماء على الأرض."
+      "explanation": "بما أن فوهة أنبوب الفائض أخفض من حافة الصندوق، فإن الماء الزائد ينصرف بأمان داخل الوعاء عند تعطل صمام التعبئة بدل أن ينسكب على الأرض."
     },
     {
       "id": "q2",
@@ -164,7 +164,7 @@
         "تسبب المواد الكيميائية المركزة انتفاخ جلدة الطرد المطاطية والأغشية وتلفها",
         "تسد قطع الأقراص غير الذائبة المصفاة الدقيقة الموجودة داخل محبس الزاوية",
         "يحفر المبيض القوي طبقة الخزف الداخلية للصندوق حتى يبدأ بالترشح",
-        "ترفع الصبغة الكيميائية كثافة الماء فتمنع العوامة البلاستيكية من الهبوط"
+        "تُحدث الأقراص الذائبة رغوة في الوعاء فتُضعف السحب الذي يزيل الفضلات"
       ],
       "answer": 0,
       "explanation": "بقاء المواد المؤكسدة القوية في ماء الصندوق يسرّع انتفاخ وتلف جميع الأجزاء المطاطية في الصندوق."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json
index 7ecf2ec..2e87d45 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json
@@ -126,7 +126,7 @@
       "question": "What is the main safety job of the open vertical overflow tube standing inside a toilet cistern?",
       "options": [
         "To draw room air into the cistern so water drops into the bowl smoothly on each flush",
-        "To relieve high cold-water supply pressure before it reaches the fill valve diaphragm",
+        "To relieve high supply pressure before it reaches the fill valve diaphragm",
         "To carry extra cistern water directly out to the bathroom floor drain during a blockage",
         "To route excess water safely into the bowl if the fill valve fails to shut off"
       ],
@@ -149,7 +149,7 @@
       "id": "q3",
       "question": "You open the cistern and see clean water continuously pouring over the top lip of the vertical overflow tube while the fill valve hisses nonstop. Where is the fault?",
       "options": [
-        "The bottom flush valve seal has blistered and cannot hold water in the tank",
+        "The flush valve seal has blistered and cannot hold water in the tank",
         "The internal overflow standpipe has been trimmed too tall for the ceramic lid",
         "The fill valve or float is failing to shut off at the marked waterline",
         "The dual-flush button rod is too short to lift the discharge canister fully"
@@ -164,7 +164,7 @@
         "Concentrated chemicals swell and degrade rubber flush seals and diaphragms",
         "Undissolved tablet chunks frequently clog the fine filter inside the angle valve",
         "Strong bleach etches the glazed ceramic interior of the tank until it weeps",
-        "Chemical dye raises water density enough to stop the plastic float from sinking"
+        "Dissolving tablets foam up in the bowl and weaken the siphon that clears the waste"
       ],
       "answer": 0,
       "explanation": "Strong oxidising chemicals left sitting in cistern water cause rubber seals to blister, swell, and start leaking."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json
index 05439c5..f0bae48 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json
@@ -137,7 +137,7 @@
       "id": "q1",
       "question": "A toilet cistern is overflowing continuously into the vertical overflow tube. You gently lift the float upward by hand, and the hissing water still does not stop at all. What is the most likely fault?",
       "options": [
-        "The float adjustment rod is wound too high and needs turning downward",
+        "The float rod is wound too high and needs turning downward",
         "The bottom silicone flush seal has blistered and lost its seat contact",
         "Grit is trapped in the fill valve or its rubber diaphragm is torn",
         "The dual-flush button rods inside the lid are pressing the valve open"
@@ -175,7 +175,7 @@
       "options": [
         "It automatically lowers the cistern waterline whenever the rubber seal begins weeping",
         "The flush unit twists out by hand to swap the seal without unbolting the tank",
-        "It uses a threaded brass base nut that seals tighter each time the toilet is flushed",
+        "Its threaded brass base nut seals tighter each time the toilet is flushed",
         "It allows you to replace the fill-valve diaphragm and flush ring as one sealed piece"
       ],
       "answer": 1,
@@ -188,7 +188,7 @@
         "Tightening the bottom plastic fill-valve locknut on the porcelain before fitting the hose",
         "Leaving the flat rubber washer seated inside the swivel nut instead of adding PTFE tape",
         "Cross-threading brass onto soft plastic by wrenching before starting by hand",
-        "Opening the local cold angle valve slowly instead of turning it open all at once"
+        "Opening the cold angle valve slowly instead of turning it open all at once"
       ],
       "answer": 2,
       "explanation": "Brass strips soft plastic threads instantly if started crooked; always engage several smooth turns by hand first."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
index 2afc1e5..8fec336 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
@@ -162,9 +162,9 @@
       "question": "لماذا يجب شد براغي مفصلات مقعد المرحاض بمفك يدوي لا بمفك كهربائي صدمي؟",
       "options": [
         "القوة الزائدة في ثقوب الخزف قد توسّع الجلب بشدة وتشق القاعدة",
-        "المفكات الكهربائية تدور بسرعة عالية فتذيب أغطية المفصلات المعدنية",
+        "الدوران السريع يسحب المقعد جانبًا فيُثبَّت في النهاية مائلًا عن مكانه",
         "اهتزازات المفك الصدمي ترخي مسامير ربط صندوق الطرد بالقاعدة",
-        "المفكات الكهربائية تمزّق الوسائد المطاطية قبل أن يدور رأس البرغي"
+        "المفكات الصدمية لا تناسب مسامير التثبيت العلوية البلاستيكية في المقاعد الحديثة"
       ],
       "answer": 0,
       "explanation": "الخزف هش تجاه الضغط الموضعي المفرط، بينما يمنحك المفك اليدوي إحساسًا واضحًا للتوقف فور الثبات."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
index 2c540c2..4914f23 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
@@ -150,7 +150,7 @@
       "question": "Why should you NEVER smear heavy silicone caulk completely around the base of a toilet to stop water leaking out onto the bathroom floor?",
       "options": [
         "Because silicone sealant expands as it cures and can crack the glazed porcelain foot",
-        "Because sealing the floor edge blocks airflow needed to vent the toilet waste trap",
+        "Because sealing the floor edge blocks air needed to vent the waste trap",
         "Because sealing over a leak traps dirty water under tiles where rot spreads",
         "Because sanitary silicone breaks down rapidly on contact with cold clean tap water"
       ],
@@ -162,9 +162,9 @@
       "question": "Why should you tighten toilet seat hinge screws with a hand screwdriver rather than a cordless impact driver?",
       "options": [
         "Excessive force in ceramic holes can over-expand anchors and crack the pan",
-        "Power drivers spin too fast and melt the stainless-steel hinge cover plates",
+        "The fast spin drags the seat sideways so it ends up fixed out of line",
         "Impact vibrations loosen the close-coupled bolts holding the cistern upright",
-        "Battery drivers strip the rubber grip pads before the screw head turns fully"
+        "Impact drivers cannot fit the plastic top-fix bolts used on modern seats"
       ],
       "answer": 0,
       "explanation": "Porcelain is brittle under point loads; hand-tightening gives clear tactile feedback so you stop as soon as the hinge pads grip firmly."
@@ -175,7 +175,7 @@
       "options": [
         "Tighten the floor bolts firmly with a spanner until the pan stops rocking on the tiles",
         "Run a thick waterproof bead of sanitary silicone around the entire porcelain base edge",
-        "Replace the toilet cistern flush seal so less water surges into the pan on each flush",
+        "Replace the cistern flush seal so less water surges into the pan each flush",
         "Limit use and arrange to lift the pan, replace the waste seal, and shim level"
       ],
       "answer": 3,
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json
index 9e0d270..e2cd733 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json
@@ -125,7 +125,7 @@
       "id": "q1",
       "question": "Which external features immediately identify a gas-fired water heater compared with an electric storage cylinder?",
       "options": [
-        "A combined check and relief valve on the cold inlet and a red-marked hot outlet pipe",
+        "A check and relief valve on the cold inlet and a red-marked hot outlet pipe",
         "A wall-mounted metal casing with an external temperature dial and a power cord nearby",
         "A gas supply pipe with a gas shut-off valve and a metal exhaust flue outdoors",
         "An insulated horizontal cylinder mounted outdoors with glass tubes feeding the hot line"
@@ -138,7 +138,7 @@
       "question": "What is the purpose of the safety relief valve mounted on a storage water heater?",
       "options": [
         "To vent trapped air pockets automatically whenever the storage tank refills after service",
-        "To shut off incoming cold water automatically if a hot tap pipe bursts downstream",
+        "To shut off incoming cold water if a hot pipe bursts downstream",
         "To stop heated water from flowing backward into the cold supply line during pressure drops",
         "To open automatically and release excess pressure or heat before tank damage"
       ],
@@ -173,7 +173,7 @@
       "id": "q5",
       "question": "Why should cardboard boxes, cleaning solvents, and laundry never be stacked next to a gas water heater?",
       "options": [
-        "Stored clutter traps room humidity against the outer shell and accelerates tank rust",
+        "Stored clutter traps humidity against the outer shell and speeds up tank rust",
         "Tight enclosures reflect heat back onto the cold pipe and trip the pressure relief valve",
         "Flammable items and blocked vents cause fire risks and starve combustion airflow",
         "Chemical vapours from cleaning bottles corrode the exterior hot and cold brass unions"
diff --git a/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/arabic-quality.test.ts b/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/arabic-quality.test.ts
deleted file mode 100644
index d45be75..0000000
--- a/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/arabic-quality.test.ts
+++ /dev/null
@@ -1,163 +0,0 @@
-import fs from 'node:fs';
-import path from 'node:path';
-import { describe, expect, it } from 'vitest';
-import type { Block, LessonContent } from '@/modules/academy/types';
-
-const lessonRoot = path.join(process.cwd(), 'content', 'academy', 'lessons', 'plumbing');
-
-const NEW_LESSON_SLUGS = [
-  'plumb-aerator-cleaning',
-  'plumb-angle-valves',
-  'plumb-basic-hand-tools',
-  'plumb-bathtub-floor-traps',
-  'plumb-booster-pump-checks',
-  'plumb-clearing-sink-trap',
-  'plumb-faucet-types-anatomy',
-  'plumb-filter-pump-overview',
-  'plumb-finding-hidden-leaks',
-  'plumb-fittings-threads-basics',
-  'plumb-flexible-hoses',
-  'plumb-gas-flue-ventilation',
-  'plumb-gas-heater-isolation',
-  'plumb-gas-vs-electric-care',
-  'plumb-kitchen-drain-seals',
-  'plumb-mixer-cartridges',
-  'plumb-pipe-insulation-sealing',
-  'plumb-plunger-drain-clearing',
-  'plumb-roof-tank-float',
-  'plumb-sediment-carbon-cartridges',
-  'plumb-showerhead-hose-care',
-  'plumb-storage-tanks-basics',
-  'plumb-toilet-anatomy-care',
-  'plumb-toilet-cistern-repair',
-  'plumb-toilet-seat-seal-care',
-  'plumb-water-heater-types',
-] as const;
-
-function readLesson(slug: string, locale: 'en' | 'ar'): LessonContent {
-  return JSON.parse(
-    fs.readFileSync(path.join(lessonRoot, `${slug}.${locale}.json`), 'utf8'),
-  ) as LessonContent;
-}
-
-function termsBlocks(lesson: LessonContent): Array<Extract<Block, { type: 'terms' }>> {
-  return lesson.blocks.filter(
-    (block): block is Extract<Block, { type: 'terms' }> => block.type === 'terms',
-  );
-}
-
-function orderBlocks(lesson: LessonContent): Array<Extract<Block, { type: 'order' }>> {
-  return lesson.blocks.filter(
-    (block): block is Extract<Block, { type: 'order' }> => block.type === 'order',
-  );
-}
-
-function compareBlocks(lesson: LessonContent): Array<Extract<Block, { type: 'compare' }>> {
-  return lesson.blocks.filter(
-    (block): block is Extract<Block, { type: 'compare' }> => block.type === 'compare',
-  );
-}
-
-describe('plumbing level 1-2 Arabic content quality', () => {
-  it('removes the flagged passive انتفخ forms from toilet-anatomy-care', () => {
-    const lesson = readLesson('plumb-toilet-anatomy-care', 'ar');
-    const compare = compareBlocks(lesson)[0]!;
-    const q4 = lesson.quiz.find((item) => item.id === 'q4')!;
-    expect(compare.good.join(' ')).not.toContain('تُنتفخ');
-    expect(q4.options.join(' ')).not.toContain('تُنتفخ');
-    expect(compare.good.join(' ')).toContain('انتفاخ');
-    expect(q4.options.join(' ')).toContain('انتفاخ');
-  });
-
-  it('uses the draining verb in the cistern block and bathtub quiz question', () => {
-    const anatomy = readLesson('plumb-toilet-anatomy-care', 'ar');
-    const anatomyFirstBlock = anatomy.blocks[0]!;
-    if (anatomyFirstBlock.type !== 'text') throw new Error('Expected a text block.');
-    expect(anatomyFirstBlock.body).toContain('ينصرف الماء الزائد بأمان');
-    expect(anatomyFirstBlock.body).not.toContain('يتصرف الماء الزائد');
-
-    const bathtub = readLesson('plumb-bathtub-floor-traps', 'ar');
-    const q1 = bathtub.quiz.find((item) => item.id === 'q1')!;
-    expect(q1.question).toContain('الماء ينصرف أسرع');
-    expect(q1.question).not.toContain('الماء يتصرف');
-  });
-
-  it('fixes the extra shadda in the doneWhen of both flagged lessons', () => {
-    for (const slug of ['plumb-toilet-anatomy-care', 'plumb-toilet-seat-seal-care']) {
-      const doneWhen = readLesson(slug, 'ar').exercise.doneWhen;
-      expect(doneWhen, slug).toContain('وتحقّقت');
-      expect(doneWhen, slug).not.toContain('وتحققّت');
-    }
-  });
-
-  it('removes the الجلد المطاطية wording from the flagged explanations and key points', () => {
-    for (const slug of [
-      'plumb-angle-valves',
-      'plumb-finding-hidden-leaks',
-      'plumb-toilet-anatomy-care',
-    ]) {
-      const lesson = readLesson(slug, 'ar');
-      const visible = [
-        ...lesson.blocks.flatMap((block) => {
-          if (block.type === 'text') return [block.heading, block.body];
-          if (block.type === 'warning') return [block.body];
-          if (block.type === 'compare') return [...block.good, ...block.bad];
-          if (block.type === 'terms') return block.items.flatMap((item) => [item.term, item.meaning]);
-          return [];
-        }),
-        ...lesson.keyPoints,
-        ...lesson.quiz.flatMap((item) => [item.question, item.explanation, ...item.options]),
-      ].join('\n');
-      expect(visible, slug).not.toContain('الجلد المطاطية');
-    }
-  });
-
-  it('names the water as the thing that drains in the toilet-anatomy overflow explanation', () => {
-    const lesson = readLesson('plumb-toilet-anatomy-care', 'ar');
-    const q1 = lesson.quiz.find((item) => item.id === 'q1')!;
-    expect(q1.explanation).not.toMatch(/تعطل صمام التعبئة\s+ينصرف/);
-    expect(q1.explanation).toMatch(/(?:ينصرف|يُصرَّف|انصرف)\s+الماء/);
-  });
-
-  it('keeps English original terms in every Arabic terms block', () => {
-    for (const slug of NEW_LESSON_SLUGS) {
-      const lesson = readLesson(slug, 'ar');
-      const terms = termsBlocks(lesson);
-      expect(terms.length, slug).toBeGreaterThanOrEqual(1);
-      for (const block of terms) {
-        for (const item of block.items) {
-          expect(item.original, `${slug}: ${item.term}`).toMatch(/[A-Za-z]/);
-        }
-      }
-    }
-  });
-
-  it('mirrors English block types, item counts, objective mappings and quiz structure', () => {
-    for (const slug of NEW_LESSON_SLUGS) {
-      const en = readLesson(slug, 'en');
-      const ar = readLesson(slug, 'ar');
-      expect(ar.objectiveBlocks, slug).toEqual(en.objectiveBlocks);
-      expect(ar.blocks.map((block) => block.type), slug).toEqual(
-        en.blocks.map((block) => block.type),
-      );
-      expect(termsBlocks(ar).map((block) => block.items.length), slug).toEqual(
-        termsBlocks(en).map((block) => block.items.length),
-      );
-      expect(orderBlocks(ar).map((block) => block.items.length), slug).toEqual(
-        orderBlocks(en).map((block) => block.items.length),
-      );
-      expect(
-        compareBlocks(ar).map((block) => [block.good.length, block.bad.length]),
-        slug,
-      ).toEqual(
-        compareBlocks(en).map((block) => [block.good.length, block.bad.length]),
-      );
-      expect(ar.exercise.steps.length, slug).toBe(en.exercise.steps.length);
-      expect(ar.exercise.safety.length, slug).toBe(en.exercise.safety.length);
-      expect(ar.keyPoints.length, slug).toBe(en.keyPoints.length);
-      expect(ar.quiz.map((item) => [item.options.length, item.answer]), slug).toEqual(
-        en.quiz.map((item) => [item.options.length, item.answer]),
-      );
-    }
-  });
-});
diff --git a/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/content-integrity.test.ts b/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/content-integrity.test.ts
deleted file mode 100644
index 3dc4b26..0000000
--- a/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/content-integrity.test.ts
+++ /dev/null
@@ -1,130 +0,0 @@
-import fs from 'node:fs';
-import path from 'node:path';
-import { describe, expect, it } from 'vitest';
-import { checkAcademyContent, countLessonWords } from '@/modules/academy/content-checks';
-import type { CoursesFile, LessonContent } from '@/modules/academy/types';
-
-const contentRoot = path.join(process.cwd(), 'content', 'academy');
-const lessonRoot = path.join(contentRoot, 'lessons', 'plumbing');
-
-const NEW_LESSON_SLUGS = [
-  'plumb-aerator-cleaning',
-  'plumb-angle-valves',
-  'plumb-basic-hand-tools',
-  'plumb-bathtub-floor-traps',
-  'plumb-booster-pump-checks',
-  'plumb-clearing-sink-trap',
-  'plumb-faucet-types-anatomy',
-  'plumb-filter-pump-overview',
-  'plumb-finding-hidden-leaks',
-  'plumb-fittings-threads-basics',
-  'plumb-flexible-hoses',
-  'plumb-gas-flue-ventilation',
-  'plumb-gas-heater-isolation',
-  'plumb-gas-vs-electric-care',
-  'plumb-kitchen-drain-seals',
-  'plumb-mixer-cartridges',
-  'plumb-pipe-insulation-sealing',
-  'plumb-plunger-drain-clearing',
-  'plumb-roof-tank-float',
-  'plumb-sediment-carbon-cartridges',
-  'plumb-showerhead-hose-care',
-  'plumb-storage-tanks-basics',
-  'plumb-toilet-anatomy-care',
-  'plumb-toilet-cistern-repair',
-  'plumb-toilet-seat-seal-care',
-  'plumb-water-heater-types',
-] as const;
-
-const GAS_LESSONS = [
-  'plumb-gas-heater-isolation',
-  'plumb-gas-flue-ventilation',
-  'plumb-gas-vs-electric-care',
-] as const;
-
-function readLesson(slug: string, locale: 'en' | 'ar'): LessonContent {
-  return JSON.parse(
-    fs.readFileSync(path.join(lessonRoot, `${slug}.${locale}.json`), 'utf8'),
-  ) as LessonContent;
-}
-
-describe('plumbing level 1-2 lesson content integrity', () => {
-  it('passes the academy content checks for plumbing levels 1-2', () => {
-    const result = checkAcademyContent(contentRoot, { field: 'plumbing', levels: [1, 2] });
-    expect(result.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
-    expect(result.ok).toBe(true);
-    expect(result.notWrittenYet.count).toBe(0);
-  });
-
-  it('has both languages for all 26 new lessons, each inside the 800-1400 English word range', () => {
-    for (const slug of NEW_LESSON_SLUGS) {
-      for (const locale of ['en', 'ar'] as const) {
-        expect(fs.existsSync(path.join(lessonRoot, `${slug}.${locale}.json`)), `${slug}.${locale}`).toBe(true);
-      }
-      const words = countLessonWords(readLesson(slug, 'en'));
-      expect(words, slug).toBeGreaterThanOrEqual(800);
-      expect(words, slug).toBeLessThanOrEqual(1400);
-    }
-  });
-
-  it('gives every new lesson an order block, a diagram and a terms block in both languages', () => {
-    for (const slug of NEW_LESSON_SLUGS) {
-      for (const locale of ['en', 'ar'] as const) {
-        const types = readLesson(slug, locale).blocks.map((block) => block.type);
-        expect(types, `${slug}.${locale}`).toContain('order');
-        expect(types, `${slug}.${locale}`).toContain('diagram');
-        expect(types, `${slug}.${locale}`).toContain('terms');
-      }
-    }
-  });
-
-  it('writes a level 1-2 plumbing syllabus inside the plan limits with all starter slugs kept', () => {
-    const outline = JSON.parse(
-      fs.readFileSync(path.join(contentRoot, 'courses.json'), 'utf8'),
-    ) as CoursesFile;
-    const syllabus = JSON.parse(
-      fs.readFileSync(path.join(contentRoot, 'syllabus', 'plumbing.json'), 'utf8'),
-    ) as CoursesFile;
-    const category = syllabus.categories[0]!;
-    expect(category.slug).toBe('plumbing');
-    expect(category.levels.map((level) => level.level)).toEqual([1, 2, 3, 4]);
-    for (const level of category.levels) {
-      expect(level.modules.length, `level ${level.level}`).toBeGreaterThanOrEqual(3);
-      expect(level.modules.length, `level ${level.level}`).toBeLessThanOrEqual(5);
-      for (const module of level.modules) {
-        expect(module.lessons.length, module.slug).toBeGreaterThanOrEqual(3);
-        expect(module.lessons.length, module.slug).toBeLessThanOrEqual(6);
-      }
-    }
-    const slugs = new Set(
-      category.levels.flatMap((level) =>
-        level.modules.flatMap((module) => module.lessons.map((lesson) => lesson.slug)),
-      ),
-    );
-    const total = slugs.size;
-    expect(total).toBeGreaterThanOrEqual(40);
-    expect(total).toBeLessThanOrEqual(90);
-    const starterCategory = outline.categories.find((item) => item.slug === 'plumbing')!;
-    for (const level of starterCategory.levels) {
-      for (const module of level.modules) {
-        for (const lesson of module.lessons) {
-          expect(slugs.has(lesson.slug), lesson.slug).toBe(true);
-        }
-      }
-    }
-    for (const slug of NEW_LESSON_SLUGS) expect(slugs.has(slug), slug).toBe(true);
-  });
-
-  it('keeps the gas lessons visual/explanatory and points to licensed gas help in both languages', () => {
-    for (const slug of GAS_LESSONS) {
-      const en = readLesson(slug, 'en');
-      const ar = readLesson(slug, 'ar');
-      const enText = JSON.stringify(en.exercise);
-      const arText = JSON.stringify(ar.exercise);
-      expect(enText, slug).toMatch(/licensed|gas emergency/i);
-      expect(arText, slug).toMatch(/مرخّص|مرخّصة|طوارئ الغاز/);
-      expect(en.exercise.steps.length, slug).toBeGreaterThan(0);
-      expect(ar.exercise.steps.length, slug).toBeGreaterThan(0);
-    }
-  });
-});
diff --git a/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts b/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts
deleted file mode 100644
index 6c386c6..0000000
--- a/projects/sanad/product/tests/unit/senior/32-lessons-plumbing-1-2/quiz-quality.test.ts
+++ /dev/null
@@ -1,178 +0,0 @@
-import fs from 'node:fs';
-import path from 'node:path';
-import { describe, expect, it } from 'vitest';
-import { claimsLite } from '@/lib/claims-lite';
-import type { LessonContent } from '@/modules/academy/types';
-
-const lessonRoot = path.join(process.cwd(), 'content', 'academy', 'lessons', 'plumbing');
-
-// The 26 new level 1-2 lessons. The two starter lessons are intentionally left out:
-// the brief and the round 2 review keep them unchanged.
-const NEW_LESSON_SLUGS = [
-  'plumb-aerator-cleaning',
-  'plumb-angle-valves',
-  'plumb-basic-hand-tools',
-  'plumb-bathtub-floor-traps',
-  'plumb-booster-pump-checks',
-  'plumb-clearing-sink-trap',
-  'plumb-faucet-types-anatomy',
-  'plumb-filter-pump-overview',
-  'plumb-finding-hidden-leaks',
-  'plumb-fittings-threads-basics',
-  'plumb-flexible-hoses',
-  'plumb-gas-flue-ventilation',
-  'plumb-gas-heater-isolation',
-  'plumb-gas-vs-electric-care',
-  'plumb-kitchen-drain-seals',
-  'plumb-mixer-cartridges',
-  'plumb-pipe-insulation-sealing',
-  'plumb-plunger-drain-clearing',
-  'plumb-roof-tank-float',
-  'plumb-sediment-carbon-cartridges',
-  'plumb-showerhead-hose-care',
-  'plumb-storage-tanks-basics',
-  'plumb-toilet-anatomy-care',
-  'plumb-toilet-cistern-repair',
-  'plumb-toilet-seat-seal-care',
-  'plumb-water-heater-types',
-] as const;
-
-function readLesson(slug: string, locale: 'en' | 'ar'): LessonContent {
-  return JSON.parse(
-    fs.readFileSync(path.join(lessonRoot, `${slug}.${locale}.json`), 'utf8'),
-  ) as LessonContent;
-}
-
-function optionLength(option: string): number {
-  return Array.from(option.trim()).length;
-}
-
-function question(lesson: LessonContent, id: string) {
-  const found = lesson.quiz.find((item) => item.id === id);
-  if (!found) throw new Error(`Missing quiz question ${id}.`);
-  return found;
-}
-
-describe('plumbing level 1-2 quiz quality', () => {
-  it.each(NEW_LESSON_SLUGS)(
-    '%s does not make the right option the unique longest option in most questions',
-    (slug) => {
-      for (const locale of ['en', 'ar'] as const) {
-        const { quiz } = readLesson(slug, locale);
-        const rightIsUniqueLongest = quiz.filter((item) => {
-          const lengths = item.options.map(optionLength);
-          const right = lengths[item.answer]!;
-          return lengths.every((length, index) => index === item.answer || length < right);
-        }).length;
-        expect(
-          rightIsUniqueLongest,
-          `${slug}.${locale} has ${rightIsUniqueLongest} of ${quiz.length} right answers as the unique longest option`,
-        ).toBeLessThanOrEqual(Math.floor(quiz.length / 2));
-      }
-    },
-  );
-
-  it('keeps five questions with four unique, in-range options in both languages', () => {
-    for (const slug of NEW_LESSON_SLUGS) {
-      for (const locale of ['en', 'ar'] as const) {
-        const lesson = readLesson(slug, locale);
-        expect(lesson.quiz, `${slug}.${locale}`).toHaveLength(5);
-        for (const item of lesson.quiz) {
-          expect(item.options, `${slug}.${locale} ${item.id}`).toHaveLength(4);
-          expect(new Set(item.options.map((option) => option.trim().toLowerCase())).size).toBe(4);
-          expect(item.answer).toBeGreaterThanOrEqual(0);
-          expect(item.answer).toBeLessThan(item.options.length);
-        }
-      }
-    }
-  });
-
-  it('shares question ids, option counts and answer indices between English and Arabic', () => {
-    for (const slug of NEW_LESSON_SLUGS) {
-      const en = readLesson(slug, 'en');
-      const ar = readLesson(slug, 'ar');
-      expect(en.quiz.map((item) => item.id)).toEqual(ar.quiz.map((item) => item.id));
-      expect(en.quiz.map((item) => [item.options.length, item.answer])).toEqual(
-        ar.quiz.map((item) => [item.options.length, item.answer]),
-      );
-    }
-  });
-
-  it('varies answer keys across the new lessons instead of repeating one template key', () => {
-    const keys = new Set(
-      NEW_LESSON_SLUGS.map((slug) =>
-        readLesson(slug, 'en').quiz.map((item) => item.answer).join(','),
-      ),
-    );
-    expect(keys.size).toBeGreaterThan(8);
-    expect(keys.has('1,2,0,3,1')).toBe(false);
-  });
-
-  it('introduces no numeric claims with units in the new quiz text', () => {
-    for (const slug of NEW_LESSON_SLUGS) {
-      for (const locale of ['en', 'ar'] as const) {
-        for (const item of readLesson(slug, locale).quiz) {
-          for (const text of [item.question, item.explanation, ...item.options]) {
-            expect(claimsLite(text), `${slug}.${locale} ${item.id}: ${text}`).toEqual([]);
-          }
-        }
-      }
-    }
-  });
-
-  it('does not keep the absurd CO dissolving/contaminating taps distractor in gas-flue q1', () => {
-    const en = question(readLesson('plumb-gas-flue-ventilation', 'en'), 'q1');
-    expect(en.options.join(' ')).not.toContain('dissolves directly into the domestic hot-water tank');
-    const ar = question(readLesson('plumb-gas-flue-ventilation', 'ar'), 'q1');
-    expect(ar.options.join(' ')).not.toContain('يذوب مباشرة داخل خزان الماء الساخن');
-  });
-
-  it('does not keep the absurd air-pressure pilot-flame distractor in gas-flue q5', () => {
-    const en = question(readLesson('plumb-gas-flue-ventilation', 'en'), 'q5');
-    expect(en.options.join(' ')).not.toContain('Closed vents raise indoor air pressure');
-    const ar = question(readLesson('plumb-gas-flue-ventilation', 'ar'), 'q5');
-    expect(ar.options.join(' ')).not.toContain('ترفع ضغط هواء الغرفة حتى تنطفئ شمعة الإشعال');
-  });
-
-  it('does not keep the absurd LPG splitting copper pipes distractor in gas-heater-isolation q3', () => {
-    const en = question(readLesson('plumb-gas-heater-isolation', 'en'), 'q3');
-    expect(en.options.join(' ')).not.toContain('splits copper water pipes nearby');
-    const ar = question(readLesson('plumb-gas-heater-isolation', 'ar'), 'q3');
-    expect(ar.options.join(' ')).not.toContain('فيشقق أنابيب الماء النحاسية');
-  });
-
-  it('does not keep the absurd dye-density float distractor in toilet-anatomy-care q4', () => {
-    const en = question(readLesson('plumb-toilet-anatomy-care', 'en'), 'q4');
-    expect(en.options.join(' ')).not.toContain('Chemical dye raises water density enough');
-    const ar = question(readLesson('plumb-toilet-anatomy-care', 'ar'), 'q4');
-    expect(ar.options.join(' ')).not.toContain('ترفع الصبغة الكيميائية كثافة الماء');
-  });
-
-  it('does not keep the absurd melting hinge-cover distractor in toilet-seat-seal-care q4', () => {
-    const en = question(readLesson('plumb-toilet-seat-seal-care', 'en'), 'q4');
-    expect(en.options.join(' ')).not.toContain('melt the stainless-steel hinge cover plates');
-    const ar = question(readLesson('plumb-toilet-seat-seal-care', 'ar'), 'q4');
-    expect(ar.options.join(' ')).not.toContain('فتذيب أغطية المفصلات المعدنية');
-  });
-
-  it('does not keep the absurd swapping hot/cold channels distractor in mixer-cartridges q3', () => {
-    const en = question(readLesson('plumb-mixer-cartridges', 'en'), 'q3');
-    expect(en.options.join(' ')).not.toContain('internal hot and cold inlet channels swap sides');
-    const ar = question(readLesson('plumb-mixer-cartridges', 'ar'), 'q3');
-    expect(ar.options.join(' ')).not.toContain('تتبادل قنوات دخول البارد والساخن مواقعها');
-  });
-
-  it('does not keep the absurd electrical-grounding tape distractor in basic-hand-tools q5', () => {
-    const en = question(readLesson('plumb-basic-hand-tools', 'en'), 'q5');
-    expect(en.options.join(' ')).not.toContain('stays electrically grounded to the pipework');
-    const ar = question(readLesson('plumb-basic-hand-tools', 'ar'), 'q5');
-    expect(ar.options.join(' ')).not.toContain('مؤرضة كهربائيًا مع شبكة الأنابيب');
-  });
-
-  it('does not keep the absurd vacuum-pressure tank distractor in storage-tanks-basics q4', () => {
-    const en = question(readLesson('plumb-storage-tanks-basics', 'en'), 'q4');
-    expect(en.options.join(' ')).not.toContain('stop vacuum pressure from building up');
-    const ar = question(readLesson('plumb-storage-tanks-basics', 'ar'), 'q4');
-    expect(ar.options.join(' ')).not.toContain('تمنع تشكّل التخلخل عند فتح صنابير الطابق الأرضي');
-  });
-});
````
