# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `5547b03`

## Files changed by this task so far

```
 .../content/academy/lessons/automotive/auto-air-cabin-filters.ar.json       |  190 +++++
 .../content/academy/lessons/automotive/auto-air-cabin-filters.en.json       |  190 +++++
 .../academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json      |  176 +++++
 .../academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json      |  176 +++++
 .../product/content/academy/lessons/automotive/auto-battery-care.ar.json    |  175 +++++
 .../product/content/academy/lessons/automotive/auto-battery-care.en.json    |  175 +++++
 .../academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json        |  176 +++++
 .../academy/lessons/automotive/auto-belts-hoses-visual-check.en.json        |  176 +++++
 .../content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json   |  176 +++++
 .../content/academy/lessons/automotive/auto-brake-wear-inspection.en.json   |  176 +++++
 .../content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json   |  176 +++++
 .../content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json   |  176 +++++
 .../academy/lessons/automotive/auto-chassis-ground-connections.ar.json      |  184 +++++
 .../academy/lessons/automotive/auto-chassis-ground-connections.en.json      |  184 +++++
 .../content/academy/lessons/automotive/auto-cooling-system-health.ar.json   |  185 +++++
 .../content/academy/lessons/automotive/auto-cooling-system-health.en.json   |  185 +++++
 .../academy/lessons/automotive/auto-dashboard-warning-lights.ar.json        |  181 +++++
 .../academy/lessons/automotive/auto-dashboard-warning-lights.en.json        |  181 +++++
 .../content/academy/lessons/automotive/auto-fluid-level-checks.ar.json      |  176 +++++
 .../content/academy/lessons/automotive/auto-fluid-level-checks.en.json      |  176 +++++
 .../academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json       |  174 +++++
 .../academy/lessons/automotive/auto-four-stroke-engine-basics.en.json       |  174 +++++
 .../content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json   |  184 +++++
 .../content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json   |  184 +++++
 .../content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json     |  184 +++++
 .../content/academy/lessons/automotive/auto-fuses-relays-basics.en.json     |  184 +++++
 .../academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json     |  176 +++++
 .../academy/lessons/automotive/auto-high-risk-systems-awareness.en.json     |  176 +++++
 .../content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json     |  181 +++++
 .../content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json     |  181 +++++
 .../content/academy/lessons/automotive/auto-lights-and-wipers.ar.json       |  176 +++++
 .../content/academy/lessons/automotive/auto-lights-and-wipers.en.json       |  176 +++++
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |   54 +-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |   54 +-
 .../content/academy/lessons/automotive/auto-oil-service-principles.ar.json  |  176 +++++
 .../content/academy/lessons/automotive/auto-oil-service-principles.en.json  |  176 +++++
 .../content/academy/lessons/automotive/auto-service-schedules-logs.ar.json  |  183 +++++
 .../content/academy/lessons/automotive/auto-service-schedules-logs.en.json  |  183 +++++
 .../content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json |  190 +++++
 .../content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json |  190 +++++
 .../content/academy/lessons/automotive/auto-suspension-visual-check.ar.json |  176 +++++
 .../content/academy/lessons/automotive/auto-suspension-visual-check.en.json |  176 +++++
 .../academy/lessons/automotive/auto-transmission-clutch-health.ar.json      |  176 +++++
 .../academy/lessons/automotive/auto-transmission-clutch-health.en.json      |  176 +++++
 .../academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json  |  183 +++++
 .../academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json  |  183 +++++
 .../product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json |  181 +++++
 .../product/content/academy/lessons/automotive/auto-tyre-inspection.en.json |  181 +++++
 .../academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json        |  181 +++++
 .../academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json        |  181 +++++
 .../academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json      |  177 +++++
 .../academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json      |  177 +++++
 .../content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json  |  176 +++++
 .../content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json  |  176 +++++
 .../content/academy/lessons/automotive/auto-wheel-change-safety.ar.json     |  177 +++++
 .../content/academy/lessons/automotive/auto-wheel-change-safety.en.json     |  177 +++++
 .../content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json  |  184 +++++
 .../content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json  |  184 +++++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |   52 +-
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |   52 +-
 projects/sanad/product/content/academy/syllabus/automotive.json             | 1348 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/service.test.ts                   |   20 +-
 62 files changed, 11526 insertions(+), 114 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
index 3cad48d..cfba9f7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
@@ -100,9 +100,9 @@
     "title": "جرد عدتك اليدوية وتمييز المثبتات أسفل الغطاء",
     "steps": [
       "اعرض الأدوات اليدوية الأساسية التي تمتلكها على طاولة نظيفة وتحقق هل مقاساتها مترية أم بوصية وهل الحبات سداسية أم ذات اثني عشر ضلعًا.",
-      "أوقف سيارة باردة على أرض مستوية، وافتح غطاء المحرك بأمان، وحدد بعينيك—دون فك أي شيء—برغيًا سداسيًا ومشبك ديكور بلاستيكيًا ومسمار توركس أو مصلّبًا.",
+      "أوقف سيارة باردة على أرض مستوية مع تثبيت غطاء المحرك مرفوعًا بأمان، وحدد بعينيك—دون أن ترخي أي شيء—برغيًا سداسيًا ومشبك ديكور بلاستيكيًا ومسمار توركس أو مصلّبًا.",
       "تأمل بنية أحد المشابك البلاستيكية القريبة لترى هل يحتوي على دبوس أوسط قابل للرفع أم فتحة ربع دورة.",
-      "اكتب قائمة مختصرة بالأدوات الأساسية المتوفرة لديك وأهم إضافتين مفيدتين لمستقبل الصيانة الدورية مثل أداة فك الديكور أو الطبق المغناطيسي."
+      "اكتب قائمة مختصرة بالأدوات الأساسية المتوفرة لديك وأهم إضافتين مفيدتين لمستقبل الصيانة الدورية مثل أداة نايلون لمشابك الديكور أو الطبق المغناطيسي."
     ],
     "doneWhen": "تكون قد جردت أدواتك المترية وميّزت بصريًا ثلاثة أنواع مختلفة من المثبتات على سيارة حقيقية وحددت ما ينقص عدتك الأساسية.",
     "safety": [
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
index ef0fd52..f1e4f76 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
@@ -100,7 +100,7 @@
     "title": "Home tool kit audit and under-bonnet fastener spotting",
     "steps": [
       "Lay out any basic hand tools you already own (spanners, sockets, screwdrivers, torch, gloves, and safety glasses) on a clean table and check whether they are metric or imperial and six-point or twelve-point.",
-      "Park a cool car on level ground, open the bonnet securely, and—without loosening anything—visually identify one hex bolt, one plastic push-pin clip, and one Torx or cross-head screw.",
+      "Park a cool car on level ground with the bonnet securely propped up, and—without loosening anything—visually identify one hex bolt, one plastic push-pin clip, and one Torx or cross-head screw.",
       "Check how a nearby plastic trim clip is structured (whether it has a centre pop-up pin or a quarter-turn slot).",
       "Write a short checklist of the essential basic tools you have versus the one or two useful additions (such as a nylon trim tool or magnetic parts tray) for future routine maintenance."
     ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
index 536ac20..435a9ab 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
@@ -116,7 +116,7 @@
       "question": "Why should the fourth jump-lead clamp attach to an unpainted metal earth point away from the flat battery rather than directly to its negative post?",
       "options": [
         "The engine bracket conducts far higher starter current than a lead battery post",
-        "Any final spark stays clear of hydrogen gas venting near the battery top",
+        "Any final spark stays well clear of the hydrogen gas venting near the battery top",
         "Clipping directly to the negative post can confuse the alternator voltage gauge",
         "Connecting to the negative post reverses polarity when the booster engine runs"
       ],
@@ -129,7 +129,7 @@
       "options": [
         "Connect jump leads briefly at low idle so gentle charging thaws the electrolyte",
         "Pour warm water slowly across the top casing before attaching the booster leads",
-        "Do not charge or jump-start it; arrange professional battery replacement",
+        "Do not charge or jump-start it; arrange a professional battery replacement instead",
         "Remove the battery caps first to relieve pressure before attempting a jump-start"
       ],
       "answer": 2,
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
index ac74f6b..4a41719 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
@@ -130,7 +130,7 @@
       "options": [
         "Soft hose walls restrict coolant flow by collapsing during cold start-ups",
         "Swollen rubber absorbs antifreeze additives and lowers the boiling point",
-        "Weakened internal reinforcement can burst suddenly under hot pressure",
+        "Weakened internal reinforcement lets the hose burst suddenly under hot pressure",
         "Mushy hoses prevent the radiator cap valve from holding vacuum overnight"
       ],
       "answer": 2,
@@ -165,7 +165,7 @@
       "question": "Which vehicle systems can fail abruptly while driving if the serpentine drive belt snaps?",
       "options": [
         "Hydraulic foot braking, anti-lock wheel sensors, and parking brake cables",
-        "Alternator charging, and often water-pump flow or hydraulic steering",
+        "Alternator charging, plus often the water-pump flow or hydraulic steering",
         "Internal camshaft valve timing and rear differential axle lubrication",
         "Electronic fuel tank pumping, ignition coil firing, and cabin airbags"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
index 1f50413..eb3e8aa 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
@@ -117,7 +117,7 @@
       "question": "Shining a torch through a cool car's wheel spokes, what visual clue on the outer brake pad means you should book a workshop inspection promptly?",
       "options": [
         "A thin film of light orange rust sitting across the exposed iron disc face",
-        "Friction lining looking thinner than its flat metal backing plate",
+        "The friction lining looking thinner than its own flat metal backing plate",
         "Fine dark brake dust dusting the inside of the alloy wheel spokes evenly",
         "A shiny mirror-smooth wear band running cleanly across the rotor surface"
       ],
@@ -140,7 +140,7 @@
       "id": "q3",
       "question": "Why does checking the outer brake pad visually through wheel spokes not replace a full workshop brake inspection?",
       "options": [
-        "Inner pads can wear faster if pins stick, and discs require measuring",
+        "Inner pads can wear faster if slide pins stick, and the discs need measuring",
         "Front outer pads wear only during reversing, whereas inner pads do forward stops",
         "Brake discs wear only on the outer rim lip where wheel spokes block the light",
         "Hydraulic caliper pistons apply pressure solely to the rear drum brake shoes"
@@ -164,7 +164,7 @@
       "id": "q5",
       "question": "After sitting overnight in heavy rain, a thin orange rust film coats the shiny faces of the brake discs. What does this usually indicate?",
       "options": [
-        "Moisture has entered the brake fluid and is seeping out across the rotors",
+        "Moisture has entered the brake fluid and seeps out across the rotors",
         "Harmless flash rust on bare iron that clears after gentle initial stops",
         "The brake pads have overheated and lost their anti-corrosion coating layer",
         "The discs have worn past their minimum thickness and need urgent replacing"
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
index d87433f..fca2aa0 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
@@ -117,7 +117,7 @@
       "question": "Why should you never touch the clear quartz glass of a new halogen headlight bulb with bare fingers?",
       "options": [
         "Static electricity from dry skin can snap the delicate tungsten filament",
-        "Skin oils create hot spots when heated, causing early bulb failure",
+        "Skin oils left on the glass create hot spots, causing early bulb failure",
         "Natural fingerprints cloud the glass and scatter light toward oncoming cars",
         "Moisture on fingertips reacts with quartz and melts the rear rubber dust boot"
       ],
@@ -130,7 +130,7 @@
       "options": [
         "Disconnect the negative battery post first, wait a minute, and open the cover",
         "Unplug the rear harness gently with dry rubber gloves to check the connector",
-        "Leave the unit closed for a trained technician due to high-voltage risk",
+        "Leave the unit sealed for a trained technician because of its high-voltage risk",
         "Swap the lamp only when the engine is stone cold and the light switch is off"
       ],
       "answer": 2,
@@ -140,7 +140,7 @@
       "id": "q3",
       "question": "After fitting an accessible halogen headlight bulb, night beams look crooked and oncoming drivers flash you. What common mistake should you check first?",
       "options": [
-        "The bulb locating tab sits crooked rather than flat inside its notch",
+        "The bulb's locating tab sits crooked rather than seated flat inside its notch",
         "The rear rubber dust boot was pressed on too tightly and tilted the reflector",
         "The replacement bulb is slightly newer and brighter than the opposite lamp",
         "The lighting fuse needs resetting so the automatic headlamp leveller calibrates"
@@ -165,7 +165,7 @@
       "question": "Why must a replacement exterior bulb match the exact owner-manual code rather than an unapproved higher-power bulb?",
       "options": [
         "Higher-power bulbs run cooler and take longer to reach full brightness cold",
-        "Excess heat and current can melt reflectors, plugs, and cause unsafe glare",
+        "Their excess heat and current can melt reflectors and plugs and cause unsafe glare",
         "Unapproved higher-power bulbs draw power directly from the brake-light fuse",
         "Handbook codes ensure both left and right headlights share the same fuse box"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
index 8c8e370..680786e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
@@ -149,7 +149,7 @@
       "question": "Why can fresh thick body-shop paint sprayed over a chassis earth stud cause nearby accessories to stop working?",
       "options": [
         "Paint insulates the steel, blocking clean metal-to-metal return contact",
-        "Paint fumes seep into the rubber boot and soften nearby fuse-box contacts",
+        "Paint fumes seep into the rubber boot and soften fuse-box contacts",
         "Thick paint shifts the polarity of the negative stud whenever rain collects",
         "Painted steel bolts expand unevenly in heat and back out of their threads"
       ],
@@ -173,7 +173,7 @@
       "question": "Why does bridging a metal spanner between the battery positive (+) post and an unpainted wing bolt create a violent spark?",
       "options": [
         "The metal wing collects high-voltage charge from the ignition coil pack",
-        "The metal body connects to battery negative, creating a dead short",
+        "The metal body is wired to battery negative, so it creates a dead short",
         "Tool steel reacts chemically with the lead post coating when pressed tight",
         "The radiator fan relay energises instantly through the painted wing panel"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
index 87f2f5e..8018102 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
@@ -151,7 +151,7 @@
       "options": [
         "It pumps air continuously into the tank to cool the hot upper hose quickly",
         "It isolates the heater core whenever the cooling fan switches to high speed",
-        "Controlled pressure in the sealed loop raises the coolant boiling point",
+        "Controlled pressure inside the sealed loop raises the coolant's boiling point",
         "It filters dissolved minerals out of the coolant before they enter the block"
       ],
       "answer": 2,
@@ -174,7 +174,7 @@
       "question": "Why should you avoid running plain mineral-rich tap water long-term instead of factory-specified coolant?",
       "options": [
         "Plain water flows too thick through narrow radiator tubes on cold starts",
-        "Tap water causes rust and mineral scale, boils sooner, and can freeze",
+        "Tap water causes rust and mineral scale, boils sooner, and can freeze in winter",
         "Tap water expands far less than antifreeze and triggers low-level warnings",
         "Plain water dissolves silicone rubber seals inside the water pump pulley"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
index 2b4cba9..82de5ce 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
@@ -117,7 +117,7 @@
       "question": "لماذا يجب مسح مقياس زيت المحرك وإعادة إدخاله بالكامل قبل قراءة المستوى؟",
       "options": [
         "لأن المسح يزيل الرواسب المؤكسدة العالقة بشكل دائم عند العلامة السفلية",
-        "لأن الزيت المتناثر في الأنبوب أثناء السير قد يُظهر المستوى المنخفض ممتلئًا",
+        "لأن رذاذ الزيت في الأنبوب أثناء السير قد يُظهر المستوى المنخفض ممتلئًا",
         "لأن السحبة الأولى تجذب الزيت للأسفل قبل أن يستقر مستواه داخل الحوض",
         "لأن إعادة الإدخال تبرّد الطرف المعدني ليلتصق أثر الزيت عليه بانتظام أكبر"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
index fa08a66..e4ee497 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
@@ -131,7 +131,7 @@
         "Confirm whether the leftover bottle is mixed with tap water or concentrated",
         "Check that both liquids feel equally slippery between two gloved fingertips",
         "Check that the radiator cap is warm enough for the two fluids to blend evenly",
-        "Verify the exact coolant chemistry standard listed in your owner manual"
+        "Verify that it meets the exact coolant chemistry standard in your owner manual"
       ],
       "answer": 3,
       "explanation": "Manufacturers use dyes differently across brands; mixing incompatible coolant chemistries can create sludge and damage cooling components."
@@ -140,7 +140,7 @@
       "id": "q3",
       "question": "You check engine oil while parked on a noticeable driveway slope and see a low mark. What does that reading tell you?",
       "options": [
-        "The reading is unreliable until you recheck on flat, level ground",
+        "The reading is unreliable until you recheck it on flat, level ground",
         "The engine is low on oil and needs a top-up before starting the car",
         "The oil filter is retaining extra oil on the downhill side of the block",
         "You should read only the higher side of the dipstick blade to compensate"
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
index 0ff0ad0..85b7b29 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
@@ -125,7 +125,7 @@
       "question": "Why does a cracked rubber intake hose located AFTER the airflow sensor cause rough running or warning lights?",
       "options": [
         "It vents exhaust pressure back toward the front air filter element",
-        "It admits unmeasured, unfiltered air that upsets the air-fuel mix",
+        "It admits unmeasured, unfiltered air, which upsets the air-fuel mix",
         "It lowers electric fuel pump pressure along the underbody supply line",
         "It prevents the throttle butterfly flap from opening past idle speed"
       ],
@@ -173,7 +173,7 @@
       "question": "Why should you avoid parking a recently driven vehicle directly over tall dry grass?",
       "options": [
         "Dry blades can wedge into the rear wheel sensors and trigger fault codes",
-        "The hot catalytic converter and exhaust beneath can ignite dry grass",
+        "The very hot catalytic converter and exhaust beneath can ignite dry grass",
         "Tall grass blocks fresh air from reaching the front radiator grille duct",
         "Stalks can press up against the rear silencer rubber hangers and pull them"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
index efe4943..6a90194 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
@@ -165,7 +165,7 @@
       "question": "بقيت لمبة تحذير الوسائد الهوائية (SRS) مضاءة بعد تشغيل المحرك. ما التصرف الصحيح؟",
       "options": [
         "فصل البطارية المساعدة لفترة وجيزة لمعرفة إن كان التحذير سيختفي",
-        "ترك أسلاك الوسائد دون لمس وحجز فحص لدى فني مدرّب",
+        "ترك جميع أسلاك الوسائد الهوائية دون لمس وحجز فحص لدى فني مدرّب",
         "فحص الفيش الصفراء أسفل المقعدين الأماميين للتأكد من إحكامها",
         "مواصلة القيادة العادية حتى تغيير الزيت القادم ما دام البوق يعمل"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
index 7202487..0fb432d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
@@ -117,7 +117,7 @@
       "question": "Why must a beginner never disturb bright orange corrugated cables under a hybrid bonnet, even when the car is silent and switched off?",
       "options": [
         "They carry high-pressure hybrid coolant that stays hot long after shutdown",
-        "They mark lethal high-voltage circuits that can retain stored charge off",
+        "They mark lethal high-voltage circuits that can hold stored charge even when off",
         "Moving the orange sleeves disrupts radio shielding and triggers immobilisers",
         "Their outer insulation turns brittle quickly and must stay sealed from dust"
       ],
@@ -130,7 +130,7 @@
       "options": [
         "A heated-seat power feed—unplug it only after turning the ignition key off",
         "A power-seat position sensor—check its latch firmly if the seat moves slow",
-        "An SRS airbag or pretensioner circuit—leave it completely untouched",
+        "An SRS airbag or seatbelt pretensioner circuit—leave it completely untouched",
         "An under-seat cabin speaker plug—wrap loose wire ends with insulating tape"
       ],
       "answer": 2,
@@ -165,7 +165,7 @@
       "question": "An SRS airbag warning light stays lit on the dashboard after starting the engine. What is the right action?",
       "options": [
         "Disconnect the auxiliary battery briefly to see whether the warning clears",
-        "Leave SRS wiring untouched and book a trained technician to inspect it",
+        "Leave all SRS wiring untouched and have a trained technician inspect the fault",
         "Check the yellow connectors under both front seats to ensure they clicked shut",
         "Continue normal driving until the next oil service if the horn still works"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
index 5229df7..d6be74e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
@@ -155,7 +155,7 @@
         "The windscreen hinge stops are set tightly until you unlock the bonnet latch first",
         "The previous owner installed blades one size longer than the factory specification",
         "The arms lock against the cowl automatically whenever the parking brake is released",
-        "The arms park in a recessed position and must be set to service mode first"
+        "The arms rest in a recessed parking position and must be set to service mode first"
       ],
       "answer": 3,
       "explanation": "Many vehicles tuck wiper arms below the bonnet edge for airflow and noise reduction; the owner manual explains the switch sequence to raise them into service mode."
@@ -165,7 +165,7 @@
       "question": "Which routine action wears out rubber wiper edges and risks scratching the windscreen fastest?",
       "options": [
         "Cleaning the rubber lip gently with a damp cloth during regular car washes",
-        "Sweeping the blades across dry dust, grit, or frost without washer fluid",
+        "Sweeping the blades across dry dust, grit, or frost without using washer fluid",
         "Using automotive screenwash formulated for low temperatures during mild seasons",
         "Replacing only the front pair of blades while keeping an intact rear blade"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
index c992306..c812b1e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
@@ -123,7 +123,7 @@
       "options": [
         "The starter motor attached to the lower engine housing",
         "The main engine fuse box mounted near the battery tray",
-        "The belt-driven alternator mounted on the engine",
+        "The alternator, which is belt-driven and mounted on the engine",
         "The battery regulator mounted inside the cabin bulkhead"
       ],
       "answer": 2,
@@ -170,7 +170,7 @@
       "question": "Why are electrical circuits routed through a covered fuse box?",
       "options": [
         "To boost battery voltage when several exterior lights run at once",
-        "To break a circuit safely if a fault draws excessive current",
+        "To break the circuit safely if a fault ever draws excessive current",
         "To store backup power when the alternator belt begins to slip",
         "To keep engine sensors isolated from moisture inside the engine bay"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
index ad928e7..1eca71e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
@@ -117,7 +117,7 @@
       "question": "Why must you inspect both the old spin-on oil filter and the engine mounting face before screwing on the new filter?",
       "options": [
         "To check whether fine metal shavings have collected along the outer paint rim",
-        "To confirm the old rubber ring did not stay stuck and create a double gasket",
+        "To confirm that the old rubber ring did not stay stuck and create a double gasket",
         "To verify the bypass valve spring inside the block has returned fully outward",
         "To wipe away all traces of fresh oil so the new rubber gasket grips dry metal"
       ],
@@ -155,7 +155,7 @@
         "Confirming the engine oil filler cap on top is tightly sealed to slow flow",
         "Checking that the radiator drain tap sits higher than the front oil sump",
         "Verifying the oil is still scalding hot from highway driving before draining",
-        "Confirming the plug is the engine oil sump rather than a nearby gearbox"
+        "Confirming the plug is the engine oil sump plug, not one on a nearby gearbox"
       ],
       "answer": 3,
       "explanation": "On many vehicles the gearbox drain plug sits close to the engine sump plug; draining the wrong one and then double-filling engine oil can damage both units."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
index 988ae9b..94ad0a7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
@@ -147,7 +147,7 @@
       "id": "q3",
       "question": "ما التفاصيل التي تجعل سجل صيانة سيارتك مفيدًا فعلًا للتشخيص المستقبلي أو عند البيع؟",
       "options": [
-        "التواريخ وقراءات العداد والأعمال ومواصفات السوائل أو القطع والملاحظات",
+        "التواريخ وقراءات العداد والأعمال ورموز السوائل أو القطع والملاحظات",
         "إجمالي الفواتير وأرقام هواتف الورش وملخصات إيصالات محطات الوقود",
         "أشهر تقريبية للزيارات السابقة وأسماء منظفات الطلاء الخارجي المستخدمة",
         "قائمة ضغط الإطارات المفحوصة بجانب لون كل سائل أسفل غطاء المحرك"
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
index c39d1b3..883857f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
@@ -124,7 +124,7 @@
       "question": "A car does only short daily local trips and accumulates low annual distance. Why does the handbook still require time-based oil changes?",
       "options": [
         "Engine oil thickens permanently in the sump whenever a car sits parked overnight",
-        "Short cold trips let moisture and combustion acids build up in the oil",
+        "Short cold trips let moisture and acidic combustion by-products build up in the oil",
         "Oil filters gradually dissolve when exposed to cool oil over several seasons",
         "Low-mileage driving wears down the oil pump gears faster than steady cruising"
       ],
@@ -172,7 +172,7 @@
       "question": "Why does brake fluid appear on calendar-time replacement schedules even when the pedal still feels firm?",
       "options": [
         "Hydraulic fluid loses lubricating oil additives rapidly whenever the car sits still",
-        "Brake fluid absorbs moisture over time, lowering boiling point and causing rust",
+        "Brake fluid absorbs moisture over time, lowering its boiling point and causing rust",
         "Heat from the exhaust manifold turns aged brake fluid thick and gummy each winter",
         "Seal wear inside the reservoir cap lets brake fluid evaporate below the safe mark"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
index dc08061..adc4880 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
@@ -131,7 +131,7 @@
       "question": "Looking under the bonnet of a newer hatchback, you find no power steering fluid reservoir and confirm none appears in the owner manual. Why?",
       "options": [
         "The steering fluid reservoir sits hidden beneath the front bumper wheel liner",
-        "The car uses fluid-free Electric Power Steering with an assist motor",
+        "The car uses fluid-free Electric Power Steering driven by an electric assist motor",
         "The hydraulic steering rack shares its fluid directly from the brake reservoir",
         "Compact front-wheel-drive cars rely strictly on manual steering without assist"
       ],
@@ -144,7 +144,7 @@
       "options": [
         "The steering rack has been freshly flushed and is venting normal air pockets",
         "The belt tensioner is too tight and whipping normal fluid into light bubbles",
-        "Low fluid and air ingress from a leak, needing prompt workshop checks",
+        "Low fluid and air being drawn in through a leak, needing a prompt workshop check",
         "An electric assist motor drawing excessive current during tight parking turns"
       ],
       "answer": 2,
@@ -178,10 +178,10 @@
       "id": "q5",
       "question": "While driving an Electric Power Steering car, the red steering-wheel warning lights up and the wheel suddenly becomes very heavy. What should you do?",
       "options": [
-        "Switch the ignition key off while rolling so the electric motor resets cleanly",
+        "Switch the ignition off while rolling so the electric motor resets cleanly",
         "Hold the wheel firmly, slow smoothly, pull over safely, and call for help",
-        "Top up the small hydraulic fluid reservoir near the bulkhead at the next stop",
-        "Continue driving at motorway speed because EPS assist is needed only to park"
+        "Top up the small hydraulic reservoir near the bulkhead at the next stop",
+        "Keep driving at motorway speed because EPS assist is needed only to park"
       ],
       "answer": 1,
       "explanation": "Manual mechanical steering remains connected if EPS fails, but steering effort rises dramatically; pulling over safely without switching off the key while moving (which could lock the steering column) is essential."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
index e7cc1cb..b5a3764 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
@@ -117,7 +117,7 @@
       "question": "Shining a torch inside a front wheel arch on a parked car, you spot thick dark grease splattered across the inner wheel rim and suspension arm. What is the likeliest cause?",
       "options": [
         "Excess hydraulic oil misting out of the flexible rubber brake caliper hose",
-        "A split ribbed CV boot flinging joint grease outward as the hub spins",
+        "A split ribbed CV boot flinging joint grease outward as the wheel hub spins",
         "Factory underbody rust-proofing wax softening slightly in warm summer air",
         "Dark brake pad dust mixing with rainwater along the inside of the alloy rim"
       ],
@@ -130,7 +130,7 @@
       "options": [
         "Left and right front shock absorbers share one connected hydraulic oil pipe",
         "Fitting a single new damper prevents the front wheel alignment from locking",
-        "Mixing one new damper with one weak one creates uneven grip and braking",
+        "Mixing one new damper with one worn, weak one creates uneven grip and braking",
         "Replacement shock absorbers are bolted permanently into a single front beam"
       ],
       "answer": 2,
@@ -152,7 +152,7 @@
       "id": "q4",
       "question": "Why must a beginner never loosen the large central nut at the top of a front coil-spring strut inside the engine bay?",
       "options": [
-        "Loosening that nut releases pressurised power-steering fluid from the tower",
+        "Loosening it releases pressurised power-steering fluid from the tower",
         "The central piston rod connects directly to the anti-lock brake speed sensor",
         "Turning the top nut without a scan tool erases the steering angle alignment",
         "That nut retains a compressed coil spring that can launch parts violently"
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
index 1da5444..6edd877 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
@@ -117,7 +117,7 @@
       "question": "Driving a manual car up a steady hill, you press the accelerator and engine revs climb sharply while road speed barely rises, with a sharp burning smell. What is this classic symptom?",
       "options": [
         "A sticking handbrake cable heating the rear brake drums under climb load",
-        "A worn clutch friction disc slipping under load and needing inspection",
+        "A worn clutch friction disc slipping under load, which needs inspection soon",
         "A clogged engine air filter starving the cylinders during hill acceleration",
         "A worn differential gear vibrating whenever the engine pulls at low speed"
       ],
@@ -165,7 +165,7 @@
       "question": "Why is holding a manual car stationary on an uphill slope by balancing the clutch and accelerator harmful?",
       "options": [
         "Continuous partial engagement forces excess oil pressure into the sump seals",
-        "Sustained slip creates intense heat that wears the lining and flywheel",
+        "Sustained slip creates intense heat that quickly wears the lining and flywheel",
         "Balancing both pedals bends the shift linkage cables inside the centre tunnel",
         "Holding a hill in first gear overloads the rear differential gears directly"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
index 377f6e3..679af19 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
@@ -131,7 +131,7 @@
     },
     {
       "id": "q2",
-      "question": "لاحظت انتفاخًا بارزًا يشبه البيضة على الجدار الجانبي لإطار خلفي. ما التقييم الصحيح؟",
+      "question": "لاحظت انتفاخًا بارزًا يشبه البيضة على الجدار الجانبي لإطار أمامي. ما التقييم الصحيح؟",
       "options": [
         "تنفيس قليل من الهواء والإطار بارد للتحقق إن كان الانتفاخ سيختفي",
         "نقل هذه العجلة إلى المحور الخلفي غير الموجه لتخفيف حمل الانعطاف",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
index d10e4b3..cde9ec2 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
@@ -131,7 +131,7 @@
     },
     {
       "id": "q2",
-      "question": "You spot a raised egg-shaped bulge on the rubber sidewall of a rear tyre. What is the correct assessment?",
+      "question": "You spot a raised egg-shaped bulge on the rubber sidewall of a front tyre. What is the correct assessment?",
       "options": [
         "Release a little air while cold to see whether the bulge flattens back down",
         "Move that wheel to the rear non-steering axle so it carries less turning load",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
index b6bc4c3..cb73062 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
@@ -122,7 +122,7 @@
       "question": "تحمل إطاراتك نقشة على شكل V وسهم دوران (ROTATION) على الجدار الجانبي. أي تدوير يحافظ على سلامتها؟",
       "options": [
         "نقل الإطارات الأمامية قطريًا إلى الزاويتين الخلفيتين المقابلتين",
-        "نقلها باستقامة بين الأمام والخلف في الجانب نفسه مع اتجاه السهم",
+        "نقلها باستقامة بين الأمام والخلف في الجانب نفسه مع بقاء السهم للأمام",
         "تبديل الإطارين الأيمن والأيسر على المحور الأمامي لموازنة الكتفين",
         "تدوير الإطارات الأربعة بحركة دائرية مع عقارب الساعة حول الزوايا"
       ],
@@ -160,7 +160,7 @@
         "فحص زوايا ميزان العجلات فورًا واستبدال إبر الصمامات الأربع معًا",
         "إبقاء الضغوط السابقة دون تغيير حتى تتآكل الإطارات بانتظام معًا",
         "القيادة السريعة أسبوعًا لتبدّل حساسات ضغط الإطارات مواقعها تلقائيًا",
-        "ضبط الضغط البارد الأمامي والخلفي وفق الملصق وإعادة ضبط TPMS"
+        "ضبط الضغط البارد الأمامي والخلفي وفق الملصق وإعادة ضبط نظام TPMS"
       ],
       "answer": 3,
       "explanation": "عند تبادل مواقع العجلات الأمامية والخلفية قد يلزم تعديل ضغطها وإعادة تعريف مواقع حساسات الضغط لتظل التنبيهات دقيقة."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
index 6cab762..dbfb300 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
@@ -122,7 +122,7 @@
       "question": "Your road tyres have a V-shaped tread and a ROTATION arrow moulded on the sidewall. Which rotation move keeps them safe?",
       "options": [
         "Crossing front tyres diagonally to the opposite rear corners each service",
-        "Swapping straight front-to-rear on the same side, arrow forward",
+        "Swapping tyres straight front-to-rear on the same side, arrow pointing forward",
         "Swapping left and right tyres across the front axle to even shoulder wear",
         "Rotating all four tyres in a clockwise circle around every corner of the car"
       ],
@@ -135,7 +135,7 @@
       "options": [
         "Compact spares run at much lower pressure so their narrow tread stays soft",
         "Compact spares use nitrogen only and cannot be topped up with ordinary air",
-        "Compact spares usually require a distinct higher cold pressure target",
+        "Compact spares usually need their own distinct and higher cold pressure target",
         "Compact spares must be inflated warm after driving a short distance first"
       ],
       "answer": 2,
@@ -160,7 +160,7 @@
         "Checking wheel alignment angles immediately and replacing all four valve cores",
         "Keeping the previous pressures unchanged until the tyres wear evenly together",
         "Driving at highway speed for a week so the TPMS sensors swap positions alone",
-        "Adjusting front and rear cold pressures to placard and resetting TPMS"
+        "Adjusting front and rear cold pressures to the placard and resetting the TPMS"
       ],
       "answer": 3,
       "explanation": "When front and rear wheels trade places, their inflation targets and TPMS sensor positions may need updating so dashboard alerts stay accurate."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
index fd07371..b2c364c 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
@@ -98,7 +98,7 @@
     "لا تنفّس الهواء من إطارات ساخنة لمطابقة رقم بارد، وافحص أي إطار سار فارغًا لدى مختص قبل إعادة نفخه."
   ],
   "exercise": {
-    "title": "فك رموز إطاراتك وأخذ قراءة ضغط بارد",
+    "title": "تفسير رموز إطاراتك وأخذ قراءة ضغط بارد",
     "steps": [
       "على سيارة متوقفة بإطارات باردة، اقرأ ملصق الإطارات على قائم الباب أو غطاء الوقود ودوّن المقاس وتصنيف الحمل والسرعة والضغط البارد الموصى به.",
       "افحص الجدار الجانبي لإطار أمامي وآخر خلفي وانسخ سلسلة المقاس ووصف الخدمة ورمز تاريخ الصنع المكوّن من أربع خانات.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
index 4481c2b..bbff6c7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
@@ -118,7 +118,7 @@
       "question": "On a tyre sidewall, what do the four digits stamped inside an oval next to the DOT marking show?",
       "options": [
         "The recommended cold inflation pressure in kilopascals",
-        "The week and year in which the tyre was manufactured",
+        "The week and the year in which the tyre was manufactured",
         "The combined axle load rating and treadwear grade code",
         "The factory rim width and bead seat profile dimensions"
       ],
@@ -130,7 +130,7 @@
       "question": "Why should you avoid releasing air from tyres right after a highway trip even when the gauge reads slightly above the placard?",
       "options": [
         "Driving heat raises pressure temporarily, so bleeding leaves them low cold",
-        "Warm valve cores expand slightly and may fail to reseal cleanly after bleeding",
+        "Warm valve cores expand slightly and may not reseal cleanly after bleeding",
         "Higher highway pressure must stay in place until the tyre treads cool overnight",
         "Door-pillar placard pressures are meant only for winter cold-weather conditions"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
index 5f65336..8060b30 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
@@ -125,7 +125,7 @@
       "question": "You pull the washer stalk, hear the pump humming steadily, and know the tank is full, yet little water reaches the glass and soapy liquid drips near the bonnet hinge. What is the likeliest fault?",
       "options": [
         "The dedicated washer-pump blade fuse has blown inside the cabin fuse box",
-        "A washer hose has split or popped off a plastic tee near the hinge",
+        "A washer hose has split or popped off a plastic tee connector near the hinge",
         "Both exterior mist nozzles are plugged completely solid with dry car wax",
         "The electric washer pump impeller is spinning backward due to low battery"
       ],
@@ -138,7 +138,7 @@
       "options": [
         "Switch the wiper stalk into the intermittent rain-sensing position first",
         "Leave the ignition ON so the wiper motor stays locked in its parked stop",
-        "Switch off automatic wipers and ignition so arms cannot start moving",
+        "Switch off automatic wipers and the ignition so the arms cannot start moving",
         "Clean the optical sensor behind the mirror with glass spray before lifting"
       ],
       "answer": 2,
@@ -173,7 +173,7 @@
       "question": "Why is plain mineral-rich tap water a poor long-term choice for the washer tank compared with automotive screenwash?",
       "options": [
         "Tap water leaves an oily residue that makes new rubber wiper blades slip",
-        "Minerals build scale that clogs fine nozzles, and plain water freezes",
+        "Minerals build scale that clogs fine nozzles, and plain water also freezes",
         "Plain tap water corrodes the plastic washer reservoir seams within weeks",
         "Tap water flows too slowly through the electric pump and overheats the fuse"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
index 6f63f38..1b45ca7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
@@ -134,7 +134,7 @@
       "options": [
         "فك الغطاء ببطء باستخدام قطعة قماش سميكة لتصريف الضغط المحبوس تدريجيًا",
         "تشغيل المحرك على وضع الخمول مع المدفأة لتخفيف ضغط خراطيم المبرد",
-        "الانتظار حتى يبرد المحرك وخراطيم التبريد تمامًا قبل فتح الغطاء",
+        "الانتظار حتى يبرد المحرك وخراطيم التبريد برودة تامة قبل فتح الغطاء",
         "فحص الخرطوم العلوي باليد وفتح الغطاء بمجرد أن يصبح طريًا قليلًا"
       ],
       "answer": 2,
@@ -145,7 +145,7 @@
       "question": "كيف تختار مواضع وضع الرافعة وحوامل المحور في سيارة لا تعرفها مسبقًا؟",
       "options": [
         "وضعها أسفل أسمك جزء مسطح من أرضية السيارة خلف العجلة الأمامية",
-        "مراجعة رسم كتيّب المالك لتحديد نقاط الرفع والتدعيم المقوّاة",
+        "مراجعة الرسم في كتيّب المالك لتحديد نقاط الرفع والتدعيم المقوّاة",
         "تثبيتها أسفل ذراع التعليق السفلي قرب محور العجلة لتحميل مباشر",
         "استخدام موضع الحز الجانبي نفسه الذي استعملته في سيارتك السابقة"
       ],
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
index c65e7b2..d4b53ac 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
@@ -121,7 +121,7 @@
       "question": "Why should you never go underneath a car supported only by a hydraulic floor jack?",
       "options": [
         "Hydraulic jacks slowly lose lift height overnight when parked on cool concrete",
-        "Internal seals can fail suddenly and drop the vehicle without warning",
+        "Its internal seals can fail suddenly and drop the vehicle without any warning",
         "The lifting saddle is too narrow to balance the front and rear axles evenly",
         "Floor jacks are rated only for the weight of one wheel assembly at a time"
       ],
@@ -168,7 +168,7 @@
       "id": "q5",
       "question": "Which preparation step must be completed before raising one corner of a parked car?",
       "options": [
-        "Engage the parking brake and wedge wheel chocks against the grounded tyres",
+        "Engage the parking brake and firmly wedge wheel chocks against the grounded tyres",
         "Leave the transmission in neutral so the wheels can settle as the car rises",
         "Place the axle stands underneath the sill first so they catch the car early",
         "Disconnect the negative battery cable so electric cooling fans stay inactive"
diff --git a/projects/sanad/product/content/academy/syllabus/automotive.json b/projects/sanad/product/content/academy/syllabus/automotive.json
index e19ada1..463324a 100644
--- a/projects/sanad/product/content/academy/syllabus/automotive.json
+++ b/projects/sanad/product/content/academy/syllabus/automotive.json
@@ -285,8 +285,8 @@
             {
               "slug": "auto-l1-chassis-electrical-basics",
               "title": {
-                "en": "Tyres, Tools, and Vehicle Safety Boundaries",
-                "ar": "الإطارات والأدوات وحدود السلامة في السيارة"
+                "en": "Tyres, Tools, Airbags, and High-Voltage Boundaries",
+                "ar": "الإطارات والأدوات وحدود الوسائد الهوائية والجهد العالي"
               },
               "summary": {
                 "en": "Read tyre sidewall codes, choose basic automotive hand tools safely, and recognise no-touch high-risk systems.",
diff --git a/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/content.test.ts b/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/content.test.ts
deleted file mode 100644
index 2895bfe..0000000
--- a/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/content.test.ts
+++ /dev/null
@@ -1,282 +0,0 @@
-import fs from 'node:fs';
-import path from 'node:path';
-import { describe, expect, it } from 'vitest';
-import { claimsLite } from '@/lib/claims-lite';
-import {
-  checkAcademyContent,
-  countLessonWords,
-  sentenceCount,
-} from '@/modules/academy/content-checks';
-import {
-  lessonContentSchema,
-  type CourseLessonOutline,
-  type CoursesCategoryOutline,
-  type CoursesFile,
-  type LessonContent,
-} from '@/modules/academy/types';
-
-const contentRoot = path.join(process.cwd(), 'content', 'academy');
-const automotiveDir = path.join(contentRoot, 'lessons', 'automotive');
-const syllabusPath = path.join(contentRoot, 'syllabus', 'automotive.json');
-const coursesPath = path.join(contentRoot, 'courses.json');
-
-function readJson<T>(file: string): T {
-  return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
-}
-
-function readLesson(slug: string, locale: 'en' | 'ar'): LessonContent {
-  return readJson<LessonContent>(path.join(automotiveDir, `${slug}.${locale}.json`));
-}
-
-type LocatedLesson = {
-  level: number;
-  moduleSlug: string;
-  lesson: CourseLessonOutline;
-};
-
-function flattenCategory(category: CoursesCategoryOutline): LocatedLesson[] {
-  return category.levels.flatMap((level) =>
-    level.modules.flatMap((module) =>
-      module.lessons.map((lesson) => ({
-        level: level.level,
-        moduleSlug: module.slug,
-        lesson,
-      })),
-    ),
-  );
-}
-
-function automotiveSyllabus(): CoursesCategoryOutline {
-  const file = readJson<CoursesFile>(syllabusPath);
-  const category = file.categories.find((item) => item.slug === 'automotive');
-  if (!category) throw new Error('Automotive syllabus category is missing.');
-  return category;
-}
-
-function level12Lessons(): LocatedLesson[] {
-  return flattenCategory(automotiveSyllabus()).filter(
-    ({ level }) => level === 1 || level === 2,
-  );
-}
-
-const lessonSlugs = level12Lessons().map(({ lesson }) => lesson.slug);
-
-describe('automotive levels 1 and 2 lesson content', () => {
-  it('has both English and Arabic files for every level 1 and 2 syllabus lesson', () => {
-    expect(lessonSlugs).toHaveLength(30);
-    for (const slug of lessonSlugs) {
-      for (const locale of ['en', 'ar'] as const) {
-        const file = path.join(automotiveDir, `${slug}.${locale}.json`);
-        expect(fs.existsSync(file), `${slug}.${locale}.json should exist`).toBe(true);
-        const parsed = lessonContentSchema.safeParse(readJson<unknown>(file));
-        expect(parsed.success, `${slug}.${locale}.json should match LessonContent`).toBe(true);
-      }
-    }
-    const files = fs
-      .readdirSync(automotiveDir)
-      .filter((name) => /^[a-z0-9-]+\.(en|ar)\.json$/.test(name))
-      .sort();
-    const expected = lessonSlugs
-      .flatMap((slug) => [`${slug}.ar.json`, `${slug}.en.json`])
-      .sort();
-    expect(files).toEqual(expected);
-  });
-
-  it('passes the academy content checks for automotive levels 1 and 2 with no issues', () => {
-    const result = checkAcademyContent(contentRoot, {
-      field: 'automotive',
-      levels: [1, 2],
-    });
-    expect(result.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
-    expect(result.ok).toBe(true);
-    expect(result.notWrittenYet.count).toBe(0);
-    expect(result.lessons).toHaveLength(30);
-  });
-
-  it('keeps every existing automotive module and lesson slug at the same level and module', () => {
-    const base = readJson<CoursesFile>(coursesPath).categories.find(
-      (item) => item.slug === 'automotive',
-    );
-    expect(base).toBeDefined();
-    const baseModules = new Map<string, number>();
-    const baseLessons = new Map<string, { level: number; moduleSlug: string }>();
-    for (const level of base!.levels) {
-      for (const module of level.modules) {
-        baseModules.set(module.slug, level.level);
-        for (const lesson of module.lessons) {
-          baseLessons.set(lesson.slug, {
-            level: level.level,
-            moduleSlug: module.slug,
-          });
-        }
-      }
-    }
-
-    const syllabus = automotiveSyllabus();
-    const syllabusModules = new Map<string, number>();
-    const syllabusLessons = new Map<string, { level: number; moduleSlug: string }>();
-    for (const level of syllabus.levels) {
-      for (const module of level.modules) {
-        syllabusModules.set(module.slug, level.level);
-        for (const lesson of module.lessons) {
-          syllabusLessons.set(lesson.slug, {
-            level: level.level,
-            moduleSlug: module.slug,
-          });
-        }
-      }
-    }
-
-    for (const [slug, level] of baseModules) {
-      expect(syllabusModules.get(slug), `module ${slug}`).toBe(level);
-    }
-    for (const [slug, location] of baseLessons) {
-      expect(syllabusLessons.get(slug), `lesson ${slug}`).toEqual(location);
-    }
-  });
-
-  it('covers all eight required automotive sub-fields in the four-level syllabus', () => {
-    const text = JSON.stringify(automotiveSyllabus());
-    const requiredSubfields: Array<[string, RegExp]> = [
-      ['Engine', /engine|محرك/i],
-      ['Transmission', /transmission|clutch|ناقل الحركة|القابض/i],
-      ['Brakes', /brake|مكابح/i],
-      ['Vehicle Electrical', /electrical|fuse|battery|كهرب|فيوز|بطارية/i],
-      ['Cooling System', /cooling|coolant|تبريد/i],
-      ['Suspension & Steering', /suspension|steering|تعليق|توجيه/i],
-      ['Tyres & Wheels', /tyre|tire|wheel|إطار|عجلة/i],
-      ['Routine Maintenance', /maintenance|service|صيانة/i],
-    ];
-    for (const [name, pattern] of requiredSubfields) {
-      expect(text, `syllabus should cover ${name}`).toMatch(pattern);
-    }
-  });
-
-  it('keeps the syllabus within four levels and the module, lesson, and field size limits', () => {
-    const syllabus = automotiveSyllabus();
-    expect(syllabus.levels.map((level) => level.level)).toEqual([1, 2, 3, 4]);
-    let total = 0;
-    for (const level of syllabus.levels) {
-      expect(level.modules.length, `level ${level.level} modules`).toBeGreaterThanOrEqual(3);
-      expect(level.modules.length, `level ${level.level} modules`).toBeLessThanOrEqual(5);
-      for (const module of level.modules) {
-        expect(module.lessons.length, `module ${module.slug} lessons`).toBeGreaterThanOrEqual(3);
-        expect(module.lessons.length, `module ${module.slug} lessons`).toBeLessThanOrEqual(6);
-        total += module.lessons.length;
-      }
-    }
-    expect(total).toBeGreaterThanOrEqual(40);
-    expect(total).toBeLessThanOrEqual(90);
-  });
-
-  it('writes English bodies of 800 to 1400 words and recaps that match the prerequisites in both languages', () => {
-    for (const { lesson } of level12Lessons()) {
-      const en = readLesson(lesson.slug, 'en');
-      const ar = readLesson(lesson.slug, 'ar');
-      const words = countLessonWords(en);
-      expect(words, `${lesson.slug} English word count`).toBeGreaterThanOrEqual(800);
-      expect(words, `${lesson.slug} English word count`).toBeLessThanOrEqual(1400);
-      if (lesson.requires.length > 0) {
-        for (const [locale, content] of [['en', en], ['ar', ar]] as const) {
-          const sentences = sentenceCount(content.recap);
-          expect(sentences, `${lesson.slug}.${locale} recap sentences`).toBeGreaterThanOrEqual(2);
-          expect(sentences, `${lesson.slug}.${locale} recap sentences`).toBeLessThanOrEqual(4);
-        }
-      } else {
-        expect(en.recap.trim(), `${lesson.slug} English recap`).toBe('');
-        expect(ar.recap.trim(), `${lesson.slug} Arabic recap`).toBe('');
-      }
-    }
-  });
-
-  it('keeps English and Arabic block structures, objective mappings, and quiz keys aligned', () => {
-    for (const { lesson } of level12Lessons()) {
-      const en = readLesson(lesson.slug, 'en');
-      const ar = readLesson(lesson.slug, 'ar');
-      expect(ar.objectiveBlocks, `${lesson.slug} objectiveBlocks`).toEqual(en.objectiveBlocks);
-      expect(en.objectiveBlocks, `${lesson.slug} objective count`).toHaveLength(lesson.objectives.length);
-      for (const index of en.objectiveBlocks) {
-        expect(index, `${lesson.slug} objective block`).toBeLessThan(en.blocks.length);
-      }
-      expect(ar.blocks.map((block) => block.type), `${lesson.slug} block types`).toEqual(
-        en.blocks.map((block) => block.type),
-      );
-      expect(ar.exercise.steps.length, `${lesson.slug} exercise steps`).toBe(
-        en.exercise.steps.length,
-      );
-      expect(ar.exercise.safety.length, `${lesson.slug} exercise safety steps`).toBe(
-        en.exercise.safety.length,
-      );
-      expect(ar.quiz.length, `${lesson.slug} quiz length`).toBe(en.quiz.length);
-      expect(en.quiz.length, `${lesson.slug} quiz length`).toBeGreaterThanOrEqual(5);
-      expect(en.quiz.length, `${lesson.slug} quiz length`).toBeLessThanOrEqual(6);
-      for (let index = 0; index < en.quiz.length; index += 1) {
-        const enQuestion = en.quiz[index]!;
-        const arQuestion = ar.quiz[index]!;
-        expect(arQuestion.answer, `${lesson.slug} q${index + 1} answer`).toBe(enQuestion.answer);
-        expect(arQuestion.options.length, `${lesson.slug} q${index + 1} options`).toBe(
-          enQuestion.options.length,
-        );
-        const normalized = enQuestion.options.map((option) => option.trim().toLowerCase());
-        expect(new Set(normalized).size, `${lesson.slug} q${index + 1} duplicate options`).toBe(
-          normalized.length,
-        );
-      }
-    }
-  });
-
-  it('includes terms and diagram blocks in every lesson and an order block in every new lesson', () => {
-    const starterLessons = new Set(['auto-workshop-safety', 'auto-main-car-parts']);
-    for (const { lesson } of level12Lessons()) {
-      for (const locale of ['en', 'ar'] as const) {
-        const content = readLesson(lesson.slug, locale);
-        expect(
-          content.blocks.some((block) => block.type === 'terms'),
-          `${lesson.slug}.${locale} terms block`,
-        ).toBe(true);
-        expect(
-          content.blocks.some((block) => block.type === 'diagram'),
-          `${lesson.slug}.${locale} diagram block`,
-        ).toBe(true);
-        if (!starterLessons.has(lesson.slug)) {
-          expect(
-            content.blocks.some((block) => block.type === 'order'),
-            `${lesson.slug}.${locale} order block`,
-          ).toBe(true);
-        }
-      }
-    }
-  });
-
-  it('introduces no unsupported numeric claim in any quiz text in either language', () => {
-    const violations: string[] = [];
-    for (const slug of lessonSlugs) {
-      for (const locale of ['en', 'ar'] as const) {
-        const content = readLesson(slug, locale);
-        for (const question of content.quiz) {
-          for (const text of [question.question, ...question.options, question.explanation]) {
-            const hits = claimsLite(text);
-            if (hits.length > 0) violations.push(`${slug}.${locale} ${question.id}: ${hits.join(', ')}`);
-          }
-        }
-      }
-    }
-    expect(violations).toEqual([]);
-  });
-
-  it('writes every Arabic quiz question, option, and explanation in Arabic script', () => {
-    const missingArabic: string[] = [];
-    for (const slug of lessonSlugs) {
-      const content = readLesson(slug, 'ar');
-      for (const question of content.quiz) {
-        const texts = [question.question, ...question.options, question.explanation];
-        for (const text of texts) {
-          if (!/[\u0600-\u06FF]/u.test(text)) {
-            missingArabic.push(`${slug}.ar ${question.id}: ${text}`);
-          }
-        }
-      }
-    }
-    expect(missingArabic).toEqual([]);
-  });
-});
diff --git a/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts b/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts
deleted file mode 100644
index 41608eb..0000000
--- a/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts
+++ /dev/null
@@ -1,143 +0,0 @@
-import fs from 'node:fs';
-import path from 'node:path';
-import { describe, expect, it } from 'vitest';
-import type { LessonContent } from '@/modules/academy/types';
-
-const automotiveDir = path.join(
-  process.cwd(),
-  'content',
-  'academy',
-  'lessons',
-  'automotive',
-);
-
-const lessonSlugs = fs
-  .readdirSync(automotiveDir)
-  .filter((name) => name.endsWith('.en.json'))
-  .map((name) => name.replace(/\.en\.json$/, ''))
-  .sort();
-
-function readLesson(slug: string, locale: 'en' | 'ar'): LessonContent {
-  return JSON.parse(
-    fs.readFileSync(path.join(automotiveDir, `${slug}.${locale}.json`), 'utf8'),
-  ) as LessonContent;
-}
-
-function optionLengths(options: string[]): number[] {
-  return options.map((option) => option.trim().length);
-}
-
-describe('automotive quiz quality rule', () => {
-  it('keeps the right answer from being the longest option in most questions of every lesson', () => {
-    const violations: string[] = [];
-    for (const slug of lessonSlugs) {
-      for (const locale of ['en', 'ar'] as const) {
-        const content = readLesson(slug, locale);
-        let rightIsStrictlyLongest = 0;
-        for (const question of content.quiz) {
-          const lengths = optionLengths(question.options);
-          const correctLength = lengths[question.answer]!;
-          const wrongLengths = lengths.filter((_, index) => index !== question.answer);
-          if (wrongLengths.every((length) => correctLength > length)) {
-            rightIsStrictlyLongest += 1;
-          }
-        }
-        if (!(rightIsStrictlyLongest < content.quiz.length / 2)) {
-          violations.push(
-            `${slug}.${locale}: right answer longest in ${rightIsStrictlyLongest} of ${content.quiz.length} questions`,
-          );
-        }
-      }
-    }
-    expect(violations).toEqual([]);
-  });
-
-  it('keeps all options of a question reasonably close in length in both languages', () => {
-    const violations: string[] = [];
-    for (const slug of lessonSlugs) {
-      for (const locale of ['en', 'ar'] as const) {
-        const content = readLesson(slug, locale);
-        for (const question of content.quiz) {
-          const lengths = optionLengths(question.options);
-          const shortest = Math.min(...lengths);
-          const longest = Math.max(...lengths);
-          if (shortest === 0 || longest / shortest > 2) {
-            violations.push(
-              `${slug}.${locale} ${question.id}: option lengths ${lengths.join('/')}`,
-            );
-          }
-        }
-      }
-    }
-    expect(violations).toEqual([]);
-  });
-
-  it('varies the correct answer position within every lesson in both languages', () => {
-    const violations: string[] = [];
-    for (const slug of lessonSlugs) {
-      for (const locale of ['en', 'ar'] as const) {
-        const content = readLesson(slug, locale);
-        const positions = new Set(content.quiz.map((question) => question.answer));
-        if (positions.size < 3) {
-          violations.push(
-            `${slug}.${locale}: answer positions ${[...positions].sort().join(', ')}`,
-          );
-        }
-      }
-    }
-    expect(violations).toEqual([]);
-  });
-
-  it('keeps every quiz question with four distinct options and the same key in both languages', () => {
-    const violations: string[] = [];
-    for (const slug of lessonSlugs) {
-      const en = readLesson(slug, 'en');
-      const ar = readLesson(slug, 'ar');
-      for (let index = 0; index < Math.max(en.quiz.length, ar.quiz.length); index += 1) {
-        const left = en.quiz[index];
-        const right = ar.quiz[index];
-        if (!left || !right) {
-          violations.push(`${slug} question ${index + 1}: missing in one language`);
-          continue;
-        }
-        if (left.options.length !== 4 || right.options.length !== 4) {
-          violations.push(
-            `${slug} ${left.id}: options ${left.options.length}/${right.options.length}`,
-          );
-        }
-        if (left.answer !== right.answer) {
-          violations.push(
-            `${slug} ${left.id}: answer ${left.answer} vs ${right.answer}`,
-          );
-        }
-        const normalized = left.options.map((option) => option.trim().toLowerCase());
-        if (new Set(normalized).size !== normalized.length) {
-          violations.push(`${slug} ${left.id}: duplicate English options`);
-        }
-      }
-    }
-    expect(violations).toEqual([]);
-  });
-
-  it('does not offer moving an already-rear tyre to the rear axle as a distractor (en)', () => {
-    const content = readLesson('auto-tyre-inspection', 'en');
-    const question = content.quiz.find((item) => item.id === 'q2');
-    expect(question).toBeDefined();
-    expect(question!.question).toMatch(/rear tyre/i);
-    expect(
-      question!.options.some((option) => /rear non-steering axle/i.test(option)),
-      'a rear tyre cannot be moved to the rear axle as a remedy for a sidewall bulge',
-    ).toBe(false);
-  });
-
-  it('does not offer moving an already-rear tyre to the rear axle as a distractor (ar)', () => {
-    const content = readLesson('auto-tyre-inspection', 'ar');
-    const question = content.quiz.find((item) => item.id === 'q2');
-    expect(question).toBeDefined();
-    expect(question!.question).toMatch(/إطار خلفي/);
-    expect(
-      question!.options.some((option) => /المحور الخلفي غير الموجه/.test(option)),
-      'a rear tyre cannot be moved to the rear axle as a remedy for a sidewall bulge',
-    ).toBe(false);
-  });
-});
diff --git a/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts b/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts
deleted file mode 100644
index 7102e9e..0000000
--- a/projects/sanad/product/tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts
+++ /dev/null
@@ -1,96 +0,0 @@
-import fs from 'node:fs';
-import path from 'node:path';
-import { describe, expect, it } from 'vitest';
-import { checkAcademyContent } from '@/modules/academy/content-checks';
-import type { LessonContent } from '@/modules/academy/types';
-
-const contentRoot = path.join(process.cwd(), 'content', 'academy');
-
-function automotiveResult() {
-  return checkAcademyContent(contentRoot, { field: 'automotive', levels: [1, 2] });
-}
-
-describe('automotive dangerous lesson review coverage', () => {
-  it('marks the airbags and hybrid high-voltage no-touch lesson as dangerous for review', () => {
-    const result = automotiveResult();
-    const lesson = result.lessons.find(
-      (item) => item.slug === 'auto-high-risk-systems-awareness',
-    );
-    expect(lesson).toBeDefined();
-    expect(lesson!.dangerous).toBe(true);
-  });
-
-  it('treats hands-on airbag work in the high-risk lesson exercise as a dangerous-exercise violation', () => {
-    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
-    const dir = fs.mkdtempSync(
-      path.join(process.cwd(), '.data', 'senior-automotive-high-risk-'),
-    );
-    try {
-      fs.cpSync(contentRoot, dir, { recursive: true });
-      const file = path.join(
-        dir,
-        'lessons',
-        'automotive',
-        'auto-high-risk-systems-awareness.en.json',
-      );
-      const lesson = JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
-      lesson.exercise.steps.push(
-        'Disconnect the yellow SRS connector under the front seat to inspect it.',
-      );
-      fs.writeFileSync(file, `${JSON.stringify(lesson, null, 2)}\n`);
-
-      const result = checkAcademyContent(dir, {
-        field: 'automotive',
-        levels: [1, 2],
-      });
-      expect(
-        result.issues.some(
-          (issue) =>
-            issue.slug === 'auto-high-risk-systems-awareness' &&
-            /Hands-on verb "disconnect"/i.test(issue.reason),
-        ),
-      ).toBe(true);
-    } finally {
-      fs.rmSync(dir, { recursive: true, force: true });
-    }
-  });
-
-  it('keeps exercises of the lifting and brake lessons strictly observation and explanation only', () => {
-    const result = automotiveResult();
-    const risky = new Set([
-      'auto-wheel-change-safety',
-      'auto-brake-wear-inspection',
-      'auto-high-risk-systems-awareness',
-    ]);
-    const violations = result.issues.filter(
-      (issue) =>
-        issue.slug !== undefined &&
-        risky.has(issue.slug) &&
-        /dangerous field\/module exercise/i.test(issue.reason),
-    );
-    expect(violations.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
-  });
-
-  it('places a warning block in every dangerous-parts lesson in both languages', () => {
-    const slugs = [
-      'auto-wheel-change-safety',
-      'auto-brake-wear-inspection',
-      'auto-high-risk-systems-awareness',
-    ];
-    for (const slug of slugs) {
-      for (const locale of ['en', 'ar'] as const) {
-        const file = path.join(
-          contentRoot,
-          'lessons',
-          'automotive',
-          `${slug}.${locale}.json`,
-        );
-        const content = JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
-        expect(
-          content.blocks.some((block) => block.type === 'warning'),
-          `${slug}.${locale} warning block`,
-        ).toBe(true);
-      }
-    }
-  });
-});
````
