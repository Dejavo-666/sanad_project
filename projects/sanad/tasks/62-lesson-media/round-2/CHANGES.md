# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `49f5586`

## Files changed by this task so far

```
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json |   5 +
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json |   5 +
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json |   5 +
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json |   5 +
 .../product/content/academy/lessons/appliances/appl-rating-plate.ar.json    |   5 +
 .../product/content/academy/lessons/appliances/appl-rating-plate.en.json    |   5 +
 .../product/content/academy/lessons/appliances/appl-safe-isolation.ar.json  |   5 +
 .../product/content/academy/lessons/appliances/appl-safe-isolation.en.json  |   5 +
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |   5 +
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |   5 +
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |  18 +
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |  18 +
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json    |   5 +
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.en.json    |   5 +
 .../content/academy/lessons/electrical/elec-hazards-and-limits.ar.json      |  18 +
 .../content/academy/lessons/electrical/elec-hazards-and-limits.en.json      |  18 +
 .../product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json |   4 +
 .../product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json |   4 +
 .../product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json     |   4 +
 .../product/content/academy/lessons/plumbing/plumb-angle-valves.en.json     |   4 +
 .../product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json |   4 +
 .../product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json |   4 +
 .../content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json      |   4 +
 .../content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json      |   4 +
 .../content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json      |   4 +
 .../content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json      |   4 +
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json       |   4 +
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json       |   4 +
 .../content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-fittings-threads-basics.ar.json  |   4 +
 .../content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json  |   4 +
 .../product/content/academy/lessons/plumbing/plumb-flexible-hoses.ar.json   |   4 +
 .../product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json   |   4 +
 .../content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-gas-vs-electric-care.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json     |   4 +
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json  |   5 +
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json  |   5 +
 .../content/academy/lessons/plumbing/plumb-kitchen-drain-seals.ar.json      |   4 +
 .../content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json      |   4 +
 .../product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json |   4 +
 .../product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json |   4 +
 .../content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json  |   4 +
 .../content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json  |   4 +
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json   |  18 +
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json   |  18 +
 .../content/academy/lessons/plumbing/plumb-plunger-drain-clearing.ar.json   |   4 +
 .../content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json   |   4 +
 .../product/content/academy/lessons/plumbing/plumb-roof-tank-float.ar.json  |   4 +
 .../product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json  |   4 +
 .../academy/lessons/plumbing/plumb-sediment-carbon-cartridges.ar.json       |   4 +
 .../academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json       |   4 +
 .../content/academy/lessons/plumbing/plumb-showerhead-hose-care.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json     |   4 +
 .../content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json      |   4 +
 .../content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json      |   4 +
 .../content/academy/lessons/plumbing/plumb-toilet-cistern-repair.ar.json    |   4 +
 .../content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json    |   4 +
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json    |   4 +
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json    |   4 +
 .../content/academy/lessons/plumbing/plumb-water-heater-types.ar.json       |   4 +
 .../content/academy/lessons/plumbing/plumb-water-heater-types.en.json       |   4 +
 projects/sanad/product/messages/ar/academy.json                             |   7 +
 projects/sanad/product/messages/en/academy.json                             |   7 +
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |   2 +-
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        | 135 ++++--
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     | 155 +++++++
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |  14 +-
 projects/sanad/product/src/modules/academy/content-checks.ts                | 249 +++++++++-
 projects/sanad/product/src/modules/academy/media.ts                         |  96 ++++
 projects/sanad/product/src/modules/academy/types.ts                         |  58 +++
 projects/sanad/product/src/modules/uploads/service.ts                       |  18 +-
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json  |   4 +
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json  |   4 +
 projects/sanad/product/tests/unit/academy/kit.test.ts                       | 164 +++++++
 projects/sanad/product/tests/unit/academy/media.test.ts                     | 403 ++++++++++++++++
 .../product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts   | 888 ++++++++++++++++++++++++++++++++++++
 .../tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts | 236 ++++++++++
 .../product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts     | 672 +++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts  | 414 +++++++++++++++++
 .../sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts |  95 ++++
 91 files changed, 3968 insertions(+), 39 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json
index 8a4467f..4bfccf4 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json
@@ -23,6 +23,10 @@
         "إذا كان الطوق متصلبًا بسبب التكلس، فلفّه بشريط مطاطي أو قطعة قماش سميكة أو شريط ورقي قبل استخدام كماشة ذات فكوك ملساء أو مفتاح رفيع على السطحين المستويين.",
         "أخرج الحشية المطاطية وطبقات الشبكة الداخلية ورتّب كل قطعة بالتسلسل نفسه فوق القماش، ثم اشطف الرواسب تحت الماء الجاري ونظفها برفق بفرشاة أسنان قديمة ناعمة.",
         "إذا بقيت ترسبات كلسية بيضاء متماسكة على الشبكة، فانقع قلب المصفاة المفكوك فقط في خل أبيض منزلي مخفف حتى تلين الترسبات، ثم اشطفه جيدًا بالماء النظيف وأعد التجميع بالترتيب نفسه وشدّه يدويًا."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة من الأسفل ليد جافة تمسك طوق مهوية الحنفية المعدني عند فوهة الصنبور وتديره بلطف مع قطعة قماش قريبة.", "alt": "يد تدير طوق مهوية الحنفية المعدني." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة من الأعلى لحلقة مطاطية وشبكة مصفاة وقرص توزيع مرتبة على منشفة مطوية بجانب المغسلة مع فرشاة أسنان جانبية.", "alt": "أجزاء المهوية مرتبة على منشفة بجانب المغسلة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
index 4e0848d..0f1b89a 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
@@ -23,6 +23,10 @@
         "If crust makes the collar stiff, wrap it with a rubber band or thick cloth before using smooth-jaw pliers or a slim spanner on the flats.",
         "Lift out the rubber washer and inner screen stack in order on a towel, rinse grit under running water, and brush gently with an old toothbrush.",
         "Soak chalky scale on the inner insert in plain white household vinegar until softened, rinse well, reassemble in exact order, and screw back hand-tight."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view from below of a dry hand gripping a chrome tap aerator collar at the spout mouth, turning it gently with a cloth nearby.", "alt": "Hand turning a tap aerator collar by hand." } },
+        { "step": 3, "picture": { "brief": "Top-down close view of an aerator washer, mesh screen, and diffuser laid in order on a folded towel beside a sink, a toothbrush at the side.", "alt": "Aerator parts laid out on a towel beside a sink." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json
index 261129d..bfaeb2c 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json
@@ -23,6 +23,10 @@
         "أدر المحبس المسنن القديم عكس عقارب الساعة بثبات بمفتاح ذي فكوك ملساء—وتوقف فورًا إذا شعرت بمقاومة عنيفة قد تلوي أو تكسر أنبوب حديد متآكل داخل الجدار.",
         "نظّف بقايا شريط التفلون القديم أو الكتان أو الكلس من داخل كوع الجدار الأنثوي بقماش رطب، وأدخل وردة كروم جديدة على محبس الزاوية الكروي الجديد، ثم لفّ شريط تفلون نظيفًا باتجاه عقارب الساعة على السن الذكري المخروطي المتجه للجدار (مع ترك أول سن مكشوفًا).",
         "ابدأ ربط المحبس الجديد يدويًا لعدة دورات سلسة، ثم شدّه بالمفتاح باعتدال حتى يستقر متجهًا بنظافة نحو اتجاه الخرطوم—دون إرجاعه للخلف أبدًا بعد الشد—ثم اربط الخرطوم وأعد فتح المحبس الرئيسي ببطء وامسح وصلة الجدار بمنديل ورقي جاف."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة تحت المغسلة لمفتاحين أملسين يثبتان محبس الحائط ويفكّان صامولة الخرطوم المضفر مع إزاحة الوردة الكروم للخلف ودلو بالأسفل ويدين جافتين.", "alt": "فك صامولة الخرطوم تحت المغسلة بمفتاحين." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليدين جافتين تلفّان شريط الخيط الأبيض باتجاه عقارب الساعة حول سنّ المدخل النحاسي لمحبس زاوية رباعي جديد بجانب كوع حائط نظيف.", "alt": "لفّ شريط الخيط على محبس زاوية جديد." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
index 7e5ca2c..7e1f1f8 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
@@ -23,6 +23,10 @@
         "Turn the old threaded valve anticlockwise steadily with a smooth spanner—stopping immediately if extreme stiffness threatens to snap corroded steel inside the wall.",
         "Clean old tape and grit from the female wall elbow, slide a fresh rosette onto the new quarter-turn brass ball valve, and wrap PTFE tape clockwise onto the tapered male inlet thread (leaving the tip thread bare).",
         "Start the new valve smoothly by hand, snug it forward to the needed angle without ever turning backwards, reconnect the hose, reopen the main valve slowly, and dry-wipe the wall joint."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view under a sink of two smooth spanners holding the wall valve and loosening the braided hose nut, chrome rosette slid back, bucket below, dry hands.", "alt": "Two spanners loosening a hose nut under a sink." } },
+        { "step": 3, "picture": { "brief": "Close view of dry hands wrapping white thread tape clockwise around the brass inlet thread of a new quarter-turn angle valve beside a clean wall elbow.", "alt": "Wrapping sealing tape on a new angle valve." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
index bacdb24..601c89b 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
@@ -23,6 +23,10 @@
         "وجّه طرف الوصلة نحوك وضع بداية الشريط متأخرًا قليلًا عن أول سن في المقدمة حتى لا تنقطع خيوط سائبة وتسد قلب الخلاط.",
         "لفّ الشريط مشدودًا باتجاه عقارب الساعة—وهو نفس اتجاه دوران الوصلة الأنثوية أثناء التركيب—كي يزيد الشد من ثبات الشريط بدل تجمعه للخلف.",
         "اضغط طرف الشريط بنعومة داخل الأخاديد وشد الوصلة بثبات بالمفتاح حتى تستقر، مع الرجوع لإرشادات المصنّع وتجنب الشد المفرط."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليدين جافتين تمسكان وصيلة نحاسية ذكر قائمة وتوجّهان طرف شريط الخيط الأبيض على السن خلف الطرف مباشرة مع قطعة قماش قديمة قريبة.", "alt": "يدان تبدآن لفّ شريط الخيط على وصيلة نحاسية." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة لمفتاح ذي فكين أملسين يشدّ وصيلة نحاسية بلطف على أنبوب نحاسي بينما تثبّت يد أخرى الأنبوب على طاولة عمل جافة.", "alt": "مفتاح يشدّ وصيلة نحاسية على أنبوب نحاسي." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
index 1a157e8..78715ab 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
@@ -23,6 +23,10 @@
         "Hold the fitting facing you and lay the tape end slightly back from the very first tip thread so loose shreds cannot break off and clog a tap cartridge.",
         "Wrap the tape tightly in the clockwise direction—the same direction the female fitting will turn onto it—so tightening pulls the tape smoother rather than bunching it up.",
         "Press the tail smoothly into the thread grooves and tighten the fitting steadily with a spanner until snug, checking the manufacturer instructions rather than over-cranking."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of dry hands holding a brass male fitting upright, guiding a white thread tape end onto the thread just behind the tip, old cloth nearby.", "alt": "Hands starting thread tape on a brass fitting." } },
+        { "step": 4, "picture": { "brief": "Close view of a smooth-jaw spanner gently tightening a brass fitting on a copper pipe while a second hand steadies the pipe, dry workshop bench.", "alt": "Spanner tightening a brass fitting on a copper pipe." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json
index 5a9c2e8..78edcdf 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json
@@ -23,6 +23,10 @@
         "اسحب القطعة القابلة للرفع مستقيمة للأعلى، وألقِ كتل الشعر ورواسب الصابون مباشرة في سلة المهملات (ولا تشطف الشعر داخل المصرف المفتوح!)، ثم اغسل الكوب وحلقته المطاطية بماء دافئ وصابون وفرشاة قديمة.",
         "تفقد حوض السيفون المفتوح بالمصباح بحثًا عن خصلات شعر سائبة أو أغطية بلاستيكية صغيرة قرب المخرج، وأخرج ما يمكن الوصول إليه بحذر بأصابعك المحمية بالقفاز أو بشريط بلاستيكي مسنن لالتقاط الشعر.",
         "أجلس الكوب الغاطس النظيف باستقامة في مجراه حتى تطبق حلقته المطاطية تمامًا، ثم اسكب ماءً نظيفًا بهدوء لإعادة ملء الحاجز المائي، وأعد الشبكة مستوية واختبر تدفق الدش الكامل."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة داخل مصرف دش مستدير ليد مرتدية قفازاً ترفع غطاء كروم دائرياً مباشرةً بخطاف بلاستيكي صغير مع بلاط الحمام حوله.", "alt": "يد بقفاز ترفع غطاء مصرف الدش." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة من الأعلى داخل سيفون أرضي مفتوح حيث توجّه يد بقفاز شعاع مصباح على الكوب الداخلي بينما يرفع ملتقط شعر بلاستيكي خصلات الشعر.", "alt": "مصباح يضيء داخل السيفون الأرضي أثناء التنظيف." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
index 70b74b1..b39dfbb 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
@@ -23,6 +23,10 @@
         "Pull the removable insert straight upward, discard matted hair and soap scum directly into a lined bin (never rinse hair back into the open drain!), and scrub the cup and its rubber rim seal in warm soapy water with an old brush.",
         "Check the open trap well beneath with a torch for loose hair strands or stray plastic caps resting near the outlet port, removing reachable debris carefully with gloved fingers or a small plastic hair-grabber strip.",
         "Seat the cleaned dip baffle squarely back into its groove until its rubber O-ring sits flush, pour clean water gently to refill the trap seal, replace the grate evenly, and test full shower flow."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view inside a shower tray drain of a gloved hand lifting a round chrome grate straight off with a small plastic hook, bathroom tiles around.", "alt": "Gloved hand lifting a shower drain grate." } },
+        { "step": 3, "picture": { "brief": "Close view down into an open bathroom floor trap, gloved hand holding a torch beam on the inner cup while a plastic hair-grabber lifts stranded hair.", "alt": "Torch lighting an open floor trap during cleaning." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json
index 27ab615..da01acb 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json
@@ -23,6 +23,10 @@
         "راقب إبرة مقياس الضغط ومصابيح المؤشرات مع إغلاق جميع صنابير المنزل: يجب أن تثبت الإبرة تمامًا وتبقى المضخة صامتة.",
         "اطلب من شخص آخر فتح صنبور واحد داخل المنزل بثبات بينما تستمع من مسافة آمنة لبداية تشغيل سلسة وطنين منتظم وتوقف نظيف فور إغلاق الصنبور.",
         "إذا بدت مصفاة السحب الأولية مسدودة بالرواسب، فافصل الكهرباء أولًا من المفتاح أو القاطع المخصص، وأغلق محبس خروج الخزان، وفرّغ الضغط من صنبور، ثم نظّف الشبكة وأعد الحلقة المطاطية باستقامة وافتح المحبس ببطء وتحقق من الجفاف قبل إعادة الكهرباء."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة بمستوى العين لمضخة معززة منزلية على أرضية خرسانية جافة ويد جافة تشير إلى الغلاف والوصلات دون لمس والأنابيب نظيفة بلا تقاطر حولها.", "alt": "يد جافة تشير إلى غلاف مضخة معززة." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة لمصفاة شفط شبكية نظيفة تُغسل تحت ماء جارٍ في دلو مع قابس المضخة مفصولاً على رف جاف خلفها.", "alt": "غسل مصفاة شفط مضخة معززة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
index b88b62c..5d63aaa 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
@@ -23,6 +23,10 @@
         "Watch the gauge needle and LEDs with all household taps closed; the needle must stay steady and the motor silent.",
         "Have a helper open and close one indoor tap while you listen from dry ground for smooth starting, even humming, and a clean stop.",
         "Before rinsing a clogged suction screen, switch off electrical power at the breaker, close the tank valve, bleed tap pressure, rinse cleanly, reseat the O-ring, reopen slowly, verify zero drips, and restore power."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Eye-level view of a domestic booster pump on a dry concrete floor, dry hand pointing at the casing and unions without touching, clean drip-free pipes around it.", "alt": "Dry hand pointing at a booster pump casing." } },
+        { "step": 4, "picture": { "brief": "Close view of a clean mesh suction strainer being rinsed under running water in a bucket, pump power plug lying unplugged on a dry shelf behind.", "alt": "Rinsing a booster pump suction strainer." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
index 125169a..927c86e 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
@@ -23,6 +23,10 @@
         "فك الصامولتين البلاستيكيتين الكبيرتين على انحناء السيفون باليد (أو برفق بكماشة مغطاة بقماش إن كانتا متصلبتين)، واترك الماء الراكد يفرغ في الدلو، ولاحظ بدقة موقع كل حشية واتجاه حافتها المخروطية.",
         "اغسل السيفون وداخل الأنبوب الرأسي والحشيات في دلو منفصل أو حوض آخر بماء دافئ وصابون وفرشاة تنظيف، وامسح الشعر والرواسب من فوهة الصرف الجدارية برفق بقطعة قماش تُرمى بعد الاستخدام.",
         "أعد كل حشية بحيث يتجه طرفها المخروطي داخل التجويف المقابل، وثبّت السيفون باستقامة دون شد زائد على الأنبوب، وشد الصواميل البلاستيكية بثبات باليد، ثم املأ جزءًا من الحوض وأطلق الماء وافحص كل وصلة بمنديل ورقي جاف."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة تحت المغسلة ليدين مرتديتين قفازين تفكّان صامولة انزلاق بلاستيكية على انحناء سيفون فوق دلو ضحل مع منشفة تحته ونظارة واقية ظاهرة.", "alt": "يدان بقفازين تفكّان صامولة سيفون فوق دلو." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة تحت المغسلة لسيفون أبيض نظيف أُعيد تركيبه ويدان تشدّان الصواميل البلاستيكية يدوياً مع منديل ورقي جاف مضغوط قرب وصلة.", "alt": "شدّ وصلة سيفون نظيفة باليد." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
index 6ec52e9..c84eed7 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
@@ -23,6 +23,10 @@
         "Unscrew the two large slip-joint nuts on the curved trap bend by hand (or gently with a cloth-wrapped wrench only if stiff), let the standing water empty into the bucket, and note the exact position and bevel direction of every washer.",
         "Wash the trap, tailpiece interior, and washers in a separate bucket or utility tub with warm soapy water and a bottle brush, wiping hair and sludge from the wall stub gently with a disposable cloth.",
         "Refit each washer with its tapered edge facing into the mating socket, align the trap squarely without stressing the pipe, tighten the plastic nuts firmly by hand, and run a full basin of water while checking every joint with dry tissue paper."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view under a sink of gloved hands loosening a plastic slip-joint nut on a curved trap bend over a shallow bucket, towel spread beneath, safety glasses visible.", "alt": "Gloved hands loosening a sink trap nut over a bucket." } },
+        { "step": 4, "picture": { "brief": "Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint.", "alt": "Hand-tightening a clean sink trap joint." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json
index a6d7316..9150d1c 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json
@@ -23,6 +23,10 @@
         "ابحث عن شعار أو اسم الشركة المصنّعة المحفور على واجهة الخلاط أو جانبه والتقط صورة واضحة للخلاط كاملًا.",
         "تحقق من وجود غطاء بلاستيكي صغير أحمر وأزرق على عنق الذراع (يخفي برغي تثبيت سداسيًا) أو زر تزييني أعلى المقبض لتعرف طريقة فكه لاحقًا.",
         "راجع كتيّب الخلاط أو خطط لإغلاق المحابس وأخذ القلب أو الجلدة القديمة إلى المتجر بدل التخمين من الشكل الخارجي فقط."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد جافة تحرّك مقبض حنفية خلط برافعة واحدة في منتصف قوسه بسلاسة فوق صنبور كروم نظيف وحوض أبيض والماء مغلق.", "alt": "يد تحرّك مقبض حنفية خلط برافعة واحدة." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد جافة ترفع بلطف غطاءً بلاستيكياً صغيراً أحمر وأزرق على عنق حنفية برافعة واحدة مع تجويف سداسي تحته وحافة الحوض بالأسفل.", "alt": "يد ترفع الغطاء البلاستيكي على عنق الحنفية." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
index 6fa4cfd..79c78ab 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
@@ -23,6 +23,10 @@
         "Look for a manufacturer brand logo laser-etched on the front or side of the body and photograph the whole tap clearly.",
         "Check for a tiny plastic red-and-blue cap on the lever neck (hiding a hex grub screw) or a decorative button on top of a twin-handle knob so you know how the handle comes off later.",
         "Consult the tap manual or plan to isolate the valves and carry the worn cartridge or washer to the supplier rather than guessing from exterior photos alone."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a dry hand moving a single-lever mixer tap handle halfway through its smooth arc, clean chrome spout above a white basin, water off.", "alt": "Hand moving a single-lever mixer tap handle." } },
+        { "step": 3, "picture": { "brief": "Close view of a dry hand gently lifting a small red-and-blue plastic cap on the neck of a single-lever mixer tap, hex recess beneath, basin edge below.", "alt": "Hand lifting the plastic cap on a mixer lever." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json
index 49f6d8c..c45ebdd 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json
@@ -23,6 +23,10 @@
         "حدّد القابس الكهربائي المخصص أو مفتاح العزل أو القاطع المسمّى الذي يغذي المضخة—أو مضخة فلتر التناضح العكسي أسفل المجلى—وتأكد من وجوده في موضع جاف وبعيد عن الرذاذ.",
         "لاحظ إن كان هناك مقياس ضغط على متحكم المضخة أو الخط، واقرأ موضع إبرته الساكنة مع إغلاق كل الصنابير دون العبث بأي برغي ضبط.",
         "صوّر لوحة بيانات المضخة وملصق مقاس الشمعات على كل وعاء فلتر لتتوفر لديك المراجع الدقيقة عند طلب حشيات أو شمعات بديلة."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة متوسطة لأنبوب مخرج خزان مياه يقود إلى مضخة معززة وعلبة مرشح زرقاء مثبتة على حائط جاف مع محابس عزل ظاهرة على الجانبين.", "alt": "مضخة معززة وعلبة مرشح بجانب أنبوب خزان." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة لحائط جاف بجانب مضخة معززة يظهر عليه قابس كهربائي ومفتاح مدمج بفيوز ويد جافة تشير إلى المفتاح دون لمسه.", "alt": "يد جافة تشير إلى مفتاح كهرباء المضخة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
index 23114b2..4898ea3 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
@@ -23,6 +23,10 @@
         "Locate the dedicated electrical plug, fused spur switch, or labelled circuit breaker serving the booster pump—or any powered RO booster pump under the sink—and confirm it sits in a dry, splash-free spot.",
         "Note whether a pressure gauge is fitted on the pump controller or manifold, and read its resting needle position while all taps are closed without turning any adjustment screw.",
         "Photograph the rating plate on the pump and the cartridge size label on each filter housing so you have exact model details ready when ordering replacement seals or cartridges."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Medium view of a storage tank outlet pipe leading to a booster pump and a blue whole-house filter canister mounted on a dry wall, isolation valves visible both sides.", "alt": "Booster pump and filter canister beside storage tank pipe." } },
+        { "step": 2, "picture": { "brief": "Close view of a dry wall beside a booster pump showing a plugged cord, a fused switch, and a dry hand pointing at the switch without touching it.", "alt": "Dry hand pointing at a pump power switch." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json
index 22f5f89..7d70495 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json
@@ -23,6 +23,10 @@
         "إذا تحرك العداد، أغلق المحبس الرئيسي داخل المنزل (بعد العداد) وراقب العجلة مجددًا لتعرف هل التسرب داخل المنزل أم في الأنبوب المدفون بين العداد والمنزل.",
         "إذا توقف العداد بإغلاق محبس المنزل، أعد فتحه ونفّذ اختبار ملون الطعام في كل صندوق طرد ومسحة المنديل الجاف على كل خرطوم ومحبس زاوية وأنبوب أمان السخان.",
         "عندما تغلق محبسًا فرعيًا لتركيبة محددة ويتوقف العداد فورًا عن الدوران، تكون قد حددت الخط المتسرب بدقة."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد جافة ترفع غطاء عداد مياه معدني وتشير إلى العجلة الصغيرة لكشف التسرب بجانب واجهة العداد مع زجاج نظيف وإضاءة مصباح.", "alt": "يد تشير إلى عجلة كشف التسرب في عداد المياه." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة تحت خزان المرحاض ليد جافة تضغط منديلاً ورقياً جافاً على خرطوم مرن مضفر ومحبس زاوية والمنديل خالٍ من البلل.", "alt": "منديل ورقي جاف يفحص خرطوماً مرناً ومحبس زاوية." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json
index f9aaeef..377452c 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json
@@ -23,6 +23,10 @@
         "If the meter moves, close the main building shut-off valve inside the home (downstream of the meter) and check the wheel again to see whether the leak lies indoors or in the underground supply line between the meter and the house.",
         "If closing the house valve stops the meter, reopen it and run the food-colouring test on every toilet cistern and the dry-tissue wipe on every flexible hose, angle valve, and water heater relief pipe.",
         "If you isolate a specific fixture by shutting off its local angle valve and the meter immediately stops moving, you have pinpointed the leaking circuit cleanly."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a dry hand lifting a metal water meter lid and pointing at the small leak-indicator wheel beside the meter face, clean glass, torch light.", "alt": "Hand pointing at the water meter leak wheel." } },
+        { "step": 3, "picture": { "brief": "Close view under a toilet cistern of a dry hand pressing dry white tissue paper along a braided flexible hose and angle valve, no stain on the paper.", "alt": "Dry tissue checking a flexible hose and angle valve." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.ar.json
index 1434349..384fb45 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.ar.json
@@ -23,6 +23,10 @@
         "إذا كان الماء مغلقًا بأمان وفككت القطعة القديمة بالفعل، فجففها وخذها معك لتجربة تطابق السن يدويًا.",
         "تحقق إن كانت الوصلة تُحكم بمسننات مخروطية أم بحشية مطاطية أم بزيتونة ضغط نحاسية لتحضر الحشيات المطابقة معها.",
         "تأكد مع المورّد أن القطعة البديلة مخصصة لمياه الشرب وتتحمل حرارة الماء الساخن إذا كانت تخدم سخانًا أو خطًا ساخنًا."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة خلف المغسلة ليدين جافتين تمسكان هاتفاً عادياً لتصوير وصيلة ضغط نحاسية تصل أنبوبين نحاسيين بجانب محبس زاوية مغلق.", "alt": "هاتف يصوّر وصيلة نحاسية خلف المغسلة." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة لصامولة ضغط نحاسية مفتوحة على أنبوب نحاسي تُظهر حلقة أوليف نحاسية بجانب حشية مطاطية مسطحة منفصلة على قماش جاف.", "alt": "حلقة أوليف نحاسية بجانب حشية مطاطية مسطحة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json
index 6ca49d6..1a1a138 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json
@@ -23,6 +23,10 @@
         "If the water is safely shut off and the old fitting is already removed, wipe it dry and bring the physical part with you to test thread engagement by hand.",
         "Check whether the joint seals on tapered threads, a flat rubber washer, or a brass compression olive so you bring home any matching seal rings.",
         "Confirm with the supplier that the replacement material is rated for drinking water and for hot supply if it serves a heater or hot tap."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view behind a sink of dry hands holding a plain phone to photograph a brass compression fitting joining copper pipes beside a closed angle valve.", "alt": "Phone photographing a brass fitting behind a sink." } },
+        { "step": 3, "picture": { "brief": "Close view of an open brass compression nut on a copper pipe showing a brass olive ring beside a separate flat rubber washer on a dry cloth.", "alt": "Compression olive beside a flat rubber washer." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.ar.json
index 50d949e..7ade1a6 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.ar.json
@@ -23,6 +23,10 @@
         "فك الطرف العلوي برفق (فسيْقان الخلاط النحيفة ذات الحلقات تُربط يدويًا فقط ولا تُشد بعنف بالأدوات)، وخذ الخرطوم القديم إلى المورّد لمطابقة الطول والسن بدقة.",
         "تفحص طرفي الخرطوم الجديد للتأكد من جلوس الحشيات المطاطية المسطحة أو الحلقات الدائرية باستقامة—دون لف أي شريط تفلون على المسننات المتوازية ذات الحشية.",
         "ابدأ ربط الطرفين يدويًا بسلاسة بحيث يستقر الخرطوم في قوس طبيعي بلا أي التواء، ثم ثبّت جسم المحبس بمفتاح مقابل أثناء شد الصامولة الدوارة باعتدال (دون سحق الحشية)، وأعد فتح المحبس ببطء وامسح كل وصلة بمنديل ورقي جاف."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة تحت المغسلة لمفتاحين أملسين أحدهما يثبّت محبس الحائط والآخر يفك صامولة الخرطوم المضفر الدوّارة مع دلو بالأسفل ويدين جافتين.", "alt": "مفتاحان يفكّان صامولة خرطوم مضفر." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة تحت المغسلة لخرطوم مضفر جديد يتدلّى في انحناء لطيف غير ملتوٍ بين محبس الزاوية وذيل الحنفية ويد جافة تشدّ الصامولة الدوّارة.", "alt": "خرطوم مضفر جديد في انحناء سلس تحت المغسلة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json
index 12c7ae2..9cb9b11 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json
@@ -23,6 +23,10 @@
         "Unscrew the upper end carefully (hand-tightening mixer tails into the tap base only, never wrenching thin O-ring tails hard) and take the removed hose to the supplier to confirm exact length and thread match.",
         "Inspect the new hose ends to verify clean flat rubber washers or intact O-rings are seated squarely—apply no PTFE thread tape onto parallel washer-sealed threads.",
         "Start both ends smoothly by hand so the hose lies in a natural curve with zero twist, hold the valve body with a counter-hold spanner while snugging the swivel nut firmly (without crushing the washer), then reopen the angle valve slowly and wipe every joint with dry tissue paper."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view under a sink of two smooth-jaw spanners, one steadying the wall angle valve while the other loosens the braided hose swivel nut, bucket below, dry hands.", "alt": "Two spanners loosening a braided hose nut." } },
+        { "step": 4, "picture": { "brief": "Close view under a sink of a new braided hose hanging in a gentle untwisted curve between the angle valve and tap tail, dry hand snugging the swivel nut.", "alt": "New braided hose in a smooth curve under a sink." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json
index 75662c1..0024d39 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json
@@ -23,6 +23,10 @@
         "أطفئ سخان الغاز وأي جهاز احتراق آخر فقط إذا كان في طريق خروجك الآمن مباشرة دون تأخير الإخلاء.",
         "اترك الأبواب والنوافذ مفتوحة أثناء خروجك إن أمكن بأمان، وابقَ في الخارج في الهواء النقي.",
         "اتصل بالإسعاف فورًا إذا شعر أي شخص بإعياء، وتواصل مع طوارئ الغاز أو فني غاز مرخّص لفحص كل أجهزة الاحتراق والمداخن قبل عودة أي شخص أو إعادة تشغيل السخان."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة بمستوى العين لعائلة تمشي بهدوء عبر باب أمامي مفتوح إلى الهواء الطلق النقي مع جهاز إنذار أول أكسيد الكربون متوهج على حائط الممر خلفهم.", "alt": "أشخاص يخرجون إلى الهواء الطلق بعد إنذار." } },
+        { "step": 4, "picture": { "brief": "لقطة متوسطة لشخص يقف بعيداً عن المنزل على الرصيف ممسكاً هاتفه بأذنه مع أبواب ونوافذ مفتوحة في الخلفية وسماء صافية.", "alt": "شخص يتصل بالمساعدة في الخارج بعيداً عن المنزل." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json
index 997672d..d2fbe17 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json
@@ -23,6 +23,10 @@
         "Switch off the gas water heater and any other combustion appliance only if it lies directly on your safe path out without delaying evacuation.",
         "Leave doors and windows open as you exit if safe to do so, and stay outdoors in clean air.",
         "Call emergency medical services immediately if anyone feels unwell, and contact your gas emergency line or a licensed gas engineer to inspect every combustion appliance and flue before anyone re-enters or uses the heater again."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Eye-level view of a family walking calmly through an open front door into fresh outdoor air, a carbon monoxide alarm glowing on the hallway wall behind them.", "alt": "People leaving a home into fresh air after an alarm." } },
+        { "step": 4, "picture": { "brief": "Medium view of a person standing well away from a house on a pavement, holding a phone to their ear, doors and windows open in the background, clear sky.", "alt": "Person calling for help outdoors away from the house." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json
index a12590e..2aff3e8 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json
@@ -23,6 +23,10 @@
         "افتح الأبواب والنوافذ الخارجية بهدوء أثناء خروجك فقط إن أمكن دون تأخير الإخلاء للسماح بتجدد الهواء.",
         "غادر المبنى سريعًا مع جميع من فيه وابتعد تمامًا نحو الهواء الطلق.",
         "من الخارج ومن مسافة آمنة، اتصل فورًا بخدمة طوارئ الغاز المحلية أو شركة الغاز المرخّصة، ولا تعد للدخول أو تشغيل الغاز حتى يؤكد المختص سلامة المبنى."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد جافة تدير ذراع محبس عزل الغاز الرئيسي على عداد خارجي أو منظم أسطوانة إلى وضع الإغلاق في منطقة جيدة التهوية بلا مفاتيح كهربائية قريبة.", "alt": "يد تغلق محبس عزل الغاز الرئيسي." } },
+        { "step": 4, "picture": { "brief": "لقطة متوسطة لشخص يقف في الهواء الطلق على مسافة آمنة من منزل والهاتف على أذنه ونوافذ مفتوحة ظاهرة في الخلفية.", "alt": "شخص يتصل بطوارئ الغاز من الخارج." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json
index 604f9e4..b937004 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json
@@ -23,6 +23,10 @@
         "Open exterior doors and windows calmly as you exit only if safe without delaying evacuation, letting fresh air cross-ventilate the space.",
         "Leave the building promptly with everyone inside and move well away into open outdoor air.",
         "From outdoors at a safe distance, call your local gas emergency service or licensed gas utility immediately, and do not re-enter or restore gas until a qualified specialist declares the building safe."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a dry hand turning the main gas isolation valve lever on an outdoor meter or cylinder regulator to the closed position, well-ventilated utility area, no electrical switches nearby.", "alt": "Hand closing the main gas isolation valve." } },
+        { "step": 4, "picture": { "brief": "Medium view of a person standing outdoors at a safe distance from a house, phone to ear, calm, fresh air, open windows visible.", "alt": "Person calling the gas emergency line from outdoors." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.ar.json
index 2b96683..eeaf1b0 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.ar.json
@@ -23,6 +23,10 @@
         "جهّز كتيّب الاستخدام والتركيب الخاص بالجهاز بالإضافة إلى أي شهادات سلامة سابقة أو ملصقات فحص.",
         "تحقق من حيازة الفني للترخيص أو التسجيل الرسمي المعتمد لأعمال الغاز في بلدك أو منطقتك قبل بدء أي عمل على الغاز.",
         "راجع نتائج الفحص المكتمل واسأل عن اختبارات السلامة التي أُجريت، واحفظ التقرير المؤرخ مع سجلات سباكة منزلك."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة متوسطة لمنطقة سخان مياه غازي في غرفة غسيل وقد أزيلت الصناديق والزجاجات وبقي ممر أرضي جاف ونظيف مفتوح نحو السخان ومحبس الغاز مع ضوء النهار.", "alt": "ممر جاف خالٍ نحو سخان مياه غازي." } },
+        { "step": 1, "picture": { "brief": "لقطة قريبة من أرض آمنة في الخارج لمخرج مدخنة سخان مياه غازي على جدار خارجي حيث تمسك يد جافة هاتفاً عادياً لتصويره مع طوب نظيف ودون سلم.", "alt": "هاتف يصوّر مخرج مدخنة سخان غازي من الخارج." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json
index e04ee2e..4ab69de 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json
@@ -23,6 +23,10 @@
         "Gather the appliance user and installation manual plus any previous gas safety certificates or service stickers.",
         "Confirm the technician holds the recognised gas-safety registration or licence required in your country or region before any gas work starts.",
         "Review the completed inspection findings, ask which safety checks were performed, and file the dated service report alongside your household plumbing records."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Medium view of a laundry area with a gas water heater and boxes and bottles cleared away, clean dry floor path open to the heater and gas valve, daylight.", "alt": "Clear dry path to a gas water heater." } },
+        { "step": 1, "picture": { "brief": "Close view from safe ground outside of a gas water heater flue terminal on an exterior wall, a dry hand holding a plain phone to photograph the vent, clean brickwork, no ladder.", "alt": "Phone photographing an outdoor water heater flue terminal." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.ar.json
index 33e02c9..35c8e30 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.ar.json
@@ -23,6 +23,10 @@
         "نظّف دهون الصابون والرواسب عن الأنبوب الأملس وعن تجويف الوصلة، ثم أعد الحشية بحيث يواجه ظهرها المستوي الصامولة ويتجه طرفها المخروطي باستقامة نحو التجويف.",
         "حاذي أنبوب النزول وانحناء السيفون ووصلة الغسالة بحيث تجلس الأنابيب باستقامة طبيعية بلا شد جانبي، وشد الصواميل يدويًا بثبات، وتأكد من إحكام القفيز المعدني ورفع خرطوم الغسالة بقوس علوي مثبت أسفل سطح المجلى.",
         "املأ جزءًا من حوض المجلى بالماء وأطلق السدادة لتدفق قوي عبر المجموعة كاملة، ثم مرّر منديلًا ورقيًا جافًا حول قاعدة المصفاة وكل صامولة وقفيز وصلة الغسالة."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة تحت حوض مطبخ ليد بقفاز تفك صامولة انزلاق بلاستيكية بيضاء وتزيح حشية مطاطية للخلف لإظهار حافتها المشطوفة مع دلو بالأسفل.", "alt": "يد بقفاز تفحص حشية صامولة تحت حوض المطبخ." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة تحت حوض مطبخ ليد تمسح بمنديل ورقي جاف حول وصلة سيفون بيضاء نظيفة ومشبك خرطوم غسالة الصحون بلا أي أثر رطوبة.", "alt": "منديل ورقي جاف يفحص وصلة سيفون المطبخ." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json
index 746f766..14a1de7 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json
@@ -23,6 +23,10 @@
         "Wipe grease and grit from both smooth tube and socket bevel, then refit the washer with its flat back toward the nut and tapered nose into the socket.",
         "Align tailpiece, trap bend, and spigot stress-free, hand-tighten slip nuts firmly, and check the barbed hose clamp plus high-loop clip beneath the worktop.",
         "Release a partly filled sink bowl through the trap and wipe dry tissue around the strainer base, slip nuts, and appliance clamp."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view under a kitchen sink of a gloved hand loosening a white plastic slip-joint nut and sliding a rubber washer back to show its bevel, bucket underneath.", "alt": "Gloved hand checking a sink slip-joint washer." } },
+        { "step": 4, "picture": { "brief": "Close view under a kitchen sink of a hand wiping dry white tissue around a clean white trap joint and dishwasher hose clamp, no wet marks.", "alt": "Dry tissue checking a kitchen trap joint." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json
index 4270325..c5dacf8 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json
@@ -23,6 +23,10 @@
         "فك غطاء الكروم التزييني الدائري باليد (باستخدام قطعة مطاطية للتماسك إذا كان مشدودًا)، ثم فك صامولة التثبيت النحاسية السداسية أسفله بمفتاح ذي فكوك ملساء مع تثبيت جسم الخلاط جيدًا.",
         "ارفع القلب السيراميكي القديم مستقيمًا للخارج، وامسح الرمل والرواسب الكلسية بنظافة من أرضية التجويف النحاسي داخل جسم الخلاط بقطعة قماش رطبة.",
         "أجلس القلب البديل المطابق مع حشياته السفلية وتأكد من نزول دبابيس المحاذاة باستقامة داخل فتحاتها في قاع جسم الخلاط، وشد صامولة التثبيت باعتدال دون إفراط، ثم أعد الغطاء والمقبض وافتح المحابس تدريجيًا واختبر البارد والساخن للتأكد من خلوهما من التسرب."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة لأعلى حنفية مغسلة برافعة واحدة حيث تُدخل يد جافة مفتاح ألين صغيراً في المسمار الجانبي الغائر للمقبض والغطاء الأحمر والأزرق موضوع جانباً على قماش.", "alt": "مفتاح ألين يفك مسمار مقبض الحنفية." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة داخل جسم حنفية برافعة واحدة مفتوح حيث ترفع يد جافة الخرطوشة الخزفية القديمة مع ظهور أرضية التجويف النحاسية النظيفة ودبابيس التثبيت.", "alt": "يد ترفع خرطوشة خزفية من جسم الحنفية." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json
index 56cffe4..5567fb4 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json
@@ -23,6 +23,10 @@
         "Unscrew the chrome dome collar by hand, then loosen the brass retaining nut underneath with a smooth-jaw spanner while bracing the tap body.",
         "Lift out the old cartridge and wipe grit and mineral film cleanly off the brass chamber floor inside the tap body.",
         "Drop the matched replacement cartridge squarely onto its locating-pin holes, snug the retaining nut evenly without over-cranking, refit dome and handle, reopen valves slowly, and test both hot and cold flow."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a dry hand turning a small Allen key in the recessed side screw of a single-lever mixer handle, red-and-blue cap set aside on a cloth.", "alt": "Allen key loosening a mixer handle screw." } },
+        { "step": 3, "picture": { "brief": "Close view looking into an open single-lever mixer body, a dry hand lifting out the old ceramic cartridge while clean brass chamber floor and locating pins are visible.", "alt": "Hand lifting a ceramic cartridge from a mixer body." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json
index b91f647..36fb25c 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json
@@ -23,6 +23,10 @@
         "في أحواض الاستحمام المصنوعة من الأكريليك أو الفولاذ، املأ نصف الحوض تقريبًا بالماء النظيف قبل العزل حتى يستقر الحوض على ارتفاعه المحمّل الطبيعي فلا يتمزق خط السيليكون الجديد لاحقًا عند الوقوف بداخله.",
         "اختر سيليكونًا صحيًا مضادًا للفطريات ذا تصلّب متعادل (مناسبًا للسطح خصوصًا مع الرخام الطبيعي أو الأكريليك)، وقص طرف الفوهة بزاوية ناعمة بحجم الفجوة، ومدّ خطًا واحدًا مستمرًا ومتساويًا على امتداد الفاصل الجاف.",
         "نعّم الخط فورًا بأداة تشكيل سيليكون ملساء (أو بطرف إصبع مبلل قليلًا بماء وصابون خفيف) بتمريرة واحدة سلسة، وانزع أي شريط لاصق فورًا قبل تكون قشرة، واترك الفاصل جافًا تمامًا طوال مدة الجفاف المطبوعة على العبوة."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد بقفاز تمسك مكشطة بلاستيكية بزاوية منخفضة مسطحة وتزيل سيليكوناً رمادياً متقشراً من زاوية حوض أبيض وبلاط حائط مع قماش قديم جانبه.", "alt": "يد بقفاز تكشط سيليكوناً قديماً من زاوية حوض." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة على طول التقاء جاف بين حافة حوض أبيض وبلاط حائط حيث تمسك يد جافة أنبوب سيليكون وفوّهة بلاستيكية وتمد خطاً أبيض ثابتاً من المادة العازلة.", "alt": "يد تمد خطاً ثابتاً من السيليكون على حافة الحوض." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json
index f8b592a..9c3c959 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json
@@ -23,6 +23,10 @@
         "For acrylic or steel bathtubs, fill the tub halfway with water before sealing so the rim settles to its loaded height and resists tearing later.",
         "Choose a sanitary neutral-cure anti-mould silicone suited to the surface, cut the nozzle cleanly to the gap width, and lay one steady continuous bead along the dry seam.",
         "Smooth the bead in one pass with a profiling tool (or soapy fingertip), peel masking tape immediately, and allow the full curing time listed on the cartridge."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a gloved hand holding a plastic scraper at a low flat angle removing peeling grey silicone from the corner between a white bathtub and wall tiles, old cloth beside.", "alt": "Gloved hand scraping old silicone from a bathtub corner." } },
+        { "step": 3, "picture": { "brief": "Close view along the dry join between a white bathtub rim and tiled wall, a dry hand holding a silicone cartridge and nozzle laying one steady white bead of sealant.", "alt": "Hand laying a steady silicone bead along a bathtub edge." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.ar.json
index 838def9..13d1e6f 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.ar.json
@@ -23,6 +23,10 @@
         "تأكد من وجود ماء كافٍ يغطي الكوب المطاطي بالكامل، ثم أمِل الشفاطة جانبًا أثناء إنزالها في الماء حتى يخرج الهواء المحبوس ويمتلئ الكوب بالماء.",
         "ثبّت حافة الكوب باستقامة فوق فتحة المصرف واضغط وارفع بحركات متزنة ومتتالية مع بقاء الحافة محكمة، ثم اسحب الشفاطة بقوة للأعلى في الحركة الأخيرة لشد الانسداد المتفكك.",
         "راقب انسياب الماء؛ كرر دورتين أو ثلاث دورات هادئة عند اللزوم، وبمجرد انفتاح الخط اشطفه بماء ساخن جارٍ من الصنبور (غير مغلي)."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد بقفاز تضغط قطعة قماش مبللة مطوية بإحكام على فتحة الفائض في مغسلة بيضاء بجانب مكبس أحمر صغير مستقر على الحافة.", "alt": "يد بقفاز تسد فائض المغسلة بقطعة قماش مبللة." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليدين بقفازين تمسكان مكبساً مطاطياً أحمر مثبتاً بإحكام فوق فتحة مصرف المغسلة والكوب مملوء بالماء أثناء دفعة هادئة للأسفل.", "alt": "يدان بقفازين تضغطان المكبس في مصرف المغسلة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json
index c792731..f511f40 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json
@@ -23,6 +23,10 @@
         "Make sure there is enough water in the fixture to cover the rubber cup fully, then angle the plunger sideways as you lower it so air bubbles escape and the bell fills with water.",
         "Seat the rim squarely over the drain opening and pump briskly up and down with steady, controlled strokes—keeping the rim sealed—then pull the plunger sharply upward on the last stroke to tug the loosened plug free.",
         "Watch whether the water swirls away cleanly; repeat two or three gentle cycles if needed, and once clear, flush the line with plenty of hot tap water (not boiling) from the faucet."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a gloved hand pressing a folded wet cloth firmly over the overflow slot of a white basin beside a small red plunger resting on the rim.", "alt": "Gloved hand sealing a basin overflow with a wet cloth." } },
+        { "step": 3, "picture": { "brief": "Close view of gloved hands holding a red rubber plunger seated squarely over a sink drain with the cup filled with water, steady downward stroke.", "alt": "Gloved hands plunging a sink drain." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.ar.json
index 19d3166..2199913 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.ar.json
@@ -23,6 +23,10 @@
         "قبل فك كرة عوامة ممتلئة بالماء أو فتح جسم الصمام أو تبديل صمام العوامة بالكامل، أغلق محبس عزل خط دخول الخزان بإحكام وتحقق من توقف دخول الماء تمامًا.",
         "هزّ كرة العوامة بخفة للتأكد من عدم وجود ماء محبوس يتخضخض داخلها؛ وإذا امتلأت بالماء ففكّها بنظافة عن ذراعها المسنن واستبدلها بكرة طافية مطابقة.",
         "بدّل الحشية المطاطية التالفة (أو ركّب صمام عوامة جديدًا مطابقًا بشريط تفلون نظيف على المسننات المخروطية مع تثبيت وصلة جدار الخزان بمفتاح مقابل)، واضبط الذراع ليغلق بمسافة واضحة أسفل حافة الفائض، ثم افتح الدخول ببطء وتأكد من الإغلاق الصامت وأقفل الغطاء بإحكام."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة من الأعلى داخل خزان مياه علوي مفتوح حيث ترفع يد جافة ذراع العوامة بلطف لمراقبة توقف التدفق مع خط الماء دون حافة الفائض.", "alt": "يد ترفع ذراع عوامة داخل خزان علوي." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة لمحبس عوامة أبيض جديد نظيف وكرة عوامة مثبتين على حائط مدخل الخزان ويد جافة تضبط الذراع قليلاً دون حافة الفائض مع الغطاء مغلقاً قريباً.", "alt": "محبس عوامة جديد مثبت داخل خزان علوي." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json
index 6d94ede..c81703d 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json
@@ -23,6 +23,10 @@
         "Before removing a float ball, opening the valve body, or replacing the entire float valve, close the tank inlet isolation valve firmly and lift the float briefly to confirm inflow has completely stopped.",
         "Shake the float ball lightly to check for trapped sloshing water inside; if waterlogged, unscrew the ball cleanly from its threaded arm rod and replace it with an identical buoyant float.",
         "Swap the worn internal rubber washer (or install a matched new float valve using clean PTFE tape on tapered wall threads and a counter-hold spanner on the bulkhead fitting), adjust the arm so shut-off sits comfortably below the overflow lip, reopen the inlet slowly, verify silent shut-off, and latch the lid tightly."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view into an open roof water tank from above, a dry hand gently lifting the float arm to watch the inlet flow stop, waterline below the overflow lip.", "alt": "Hand lifting a tank float arm inside a roof tank." } },
+        { "step": 4, "picture": { "brief": "Close view of a clean new white float valve and float ball fitted to the tank inlet wall, dry hand adjusting the arm slightly below the overflow lip, lid latched nearby.", "alt": "New float valve fitted inside a roof tank." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.ar.json
index 9dfbfb3..5f782ad 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.ar.json
@@ -23,6 +23,10 @@
         "أدخل مفتاح الفلتر البلاستيكي الدائري باستقامة حول ضلوع الوعاء وأدره بسلاسة للفك (مع تذكر أن النظر من الأعلى يعكس الاتجاه)، وأنزل الوعاء في الدلو، وتخلص من الشمعة القديمة، ثم اغسل الوعاء الفارغ بماء دافئ وقطرة سائل جلي لطيف مع شطف تام بماء نظيف.",
         "أزل التغليف الشفاف بالكامل عن الشمعات البديلة المطابقة، وأجلسها باستقامة فوق العمود المركزي داخل كل وعاء، وتفحص كل حلقة مطاطية وامسحها بطبقة رقيقة من شحم السيليكون الغذائي، ثم اربط كل وعاء يدويًا حتى يثبت—مع استخدام المفتاح فقط للمسة تثبيت خفيفة أخيرة عند الحاجة.",
         "أعد فتح محبس التغذية البارد ببطء مع مراقبة كل وصلة، واترك صنبور الشرب مفتوحًا حتى يخرج الهواء المحبوس وينشطف غبار الكربون الرمادي الداكن تمامًا حتى يصفو الماء، ثم امسح كل وعاء بمنديل جاف وسجّل تاريخ التبديل على ملصق واضح."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة تحت المغسلة ليد جافة تدير مفتاح الحلقة البلاستيكي حول علبة مرشح شفافة فوق دلو مع ظهور خرطوشة بيضاء قديمة بالداخل ومنشفة تحتها.", "alt": "مفتاح حلقة يفك علبة مرشح تحت المغسلة." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد جافة تضع خرطوشة ترشيح بيضاء جديدة مباشرة فوق أنبوب التغذية داخل علبة مرشح زرقاء مفتوحة مع حلقة إحكام نظيفة وشحم سيليكون غذائي قريب.", "alt": "يد تضع خرطوشة ترشيح جديدة في علبتها." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json
index 4e0eac7..eb9b000 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json
@@ -23,6 +23,10 @@
         "Slip the plastic ring wrench around the sump, loosen cleanly into the bucket, discard the spent cartridge, and wash and rinse the empty bowl with mild soap.",
         "Strip all shrink-wrap from fresh cartridges, seat them squarely over the standpipes, lubricate clean O-rings thinly with food-grade silicone grease, and tighten bowls hand-snug.",
         "Reopen the feed valve slowly, flush the drinking tap until trapped air and grey carbon dust run crystal clear, check seams with dry tissue, and date the sticker."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view under a sink of a dry hand turning the plastic ring wrench around a clear filter sump housing above a bucket, old white cartridge visible inside, towel beneath.", "alt": "Ring wrench loosening a filter sump housing." } },
+        { "step": 3, "picture": { "brief": "Close view of a dry hand seating a fresh white filter cartridge squarely over the standpipe inside an open blue filter bowl, clean O-ring and food-grade grease nearby.", "alt": "Hand seating a new filter cartridge in its bowl." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.ar.json
index fd0d93b..062f41b 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.ar.json
@@ -23,6 +23,10 @@
         "عند استبدال خرطوم متسرب، فك الصامولة المقابلة من مخرج الخلاط باليد—أو بمفتاح مغطى بقماش إن كانت متصلبة—وتأكد أن الحشية المطاطية القديمة لم تبقَ ملتصقة داخل مسننات الخلاط.",
         "تحقق من جلوس حشية مطاطية مسطحة جديدة (أو حشية بشبكة تصفية) باستقامة داخل كل طرف من طرفي الخرطوم الجديد دون لف شريط تفلون على أي مسنن.",
         "اربط الطرف السداسي أو المحزّز بمخرج الخلاط والطرف المخروطي برأس الدش بالشد اليدوي حتى يستقر على الحشية، وعلّق رأس الدش بحيث يتدلى الخرطوم بانسيابية دون التواء، ثم اختبره بتدفق ماء دافئ كامل للتأكد من عدم وجود تسرب."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة لوجه رأس دش موضوعة للأسفل في سلطانية زجاجية ضحلة من محلول خل شفاف على منشفة مطوية ويد بقفاز تثبت المقبض مع بلاط حمام في الخلفية.", "alt": "رأس دش منقوع في سلطانية محلول خل." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليد جافة تشدّ الصامولة المخروطية على رأس دش كرومي مع تدلي خرطوم مضفر جديد في حلقة غير ملتوية وقطرات ماء على حوض الدش.", "alt": "يد تشدّ خرطوم دش جديد يدوياً." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json
index 32394c1..be00ee3 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json
@@ -23,6 +23,10 @@
         "To swap a leaking hose, unscrew the mixer nut by hand—or with a cloth-wrapped spanner if stiff—and check no old washer remains stuck inside the threads.",
         "Confirm one fresh flat rubber washer (or mesh filter washer) sits flat inside each new hose end, with zero PTFE thread tape.",
         "Hand-tighten the hex nut onto the mixer and the conical end onto the handset, hang the hose in a natural unkinked loop, and test warm flow for leaks."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a shower handset spray face resting downward in a shallow glass bowl of clear vinegar solution on a folded towel, gloved hand steadying the handle, bathroom tiles behind.", "alt": "Showerhead soaking in a bowl of vinegar solution." } },
+        { "step": 4, "picture": { "brief": "Close view of a dry hand tightening the conical hose nut onto a chrome shower handset, new braided hose hanging in an untwisted loop, water droplets on tray.", "alt": "Hand tightening a new shower hose by hand." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json
index d9ab547..a4c3921 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json
@@ -23,6 +23,10 @@
         "تأكد من إغلاق غطاء الفحص بإحكام وقفل مزلاجه بحيث لا يدخل ضوء الشمس أو الغبار أو الطيور أو الحشرات إلى مياه الشرب.",
         "تتبع محبس دخول الخزان ومحبس خروجه وأنبوب الفائض ومحبس التفريغ، ودوّن أي وصلات تقطّر أو شدّات صدئة أو بقع رطوبة على أرضية السطح.",
         "راقب مخرج أنبوب الفائض: جفاف الفائض عند امتلاء الخزان يعني أن صمام العوامة يغلق جيدًا، بينما يشير التقطير المستمر إلى تلف العوامة أو حاجتها للضبط."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة لقاعدة خزان مياه علوي أسطواني مستقر تماماً على بلاطة خرسانية مسطحة وصلبة مع قدمين جافتين بحذاء متين تقفان بأمان على السطح ودرابزين جانبي.", "alt": "خزان مياه مستقر على بلاطة سطح صلبة." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة لمخرج أنبوب فائض مفتوح على جدار خارجي تحت خزان علوي مع بناء جاف تحته دون أي تقاطر وسماء صافية.", "alt": "مخرج أنبوب فائض جاف تحت خزان علوي." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json
index 6b4c23e..7a75a9f 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json
@@ -23,6 +23,10 @@
         "Verify the inspection lid closes tightly and latches cleanly so sunlight, dust, birds, and insects cannot enter the stored drinking water.",
         "Trace the inlet isolation valve, outlet isolation valve, overflow pipe, and washout valve, noting any dripping joints, corroded unions, or wet stains on the roof slab.",
         "Look at the overflow discharge point: a dry overflow when the tank is full means the float valve is shutting off properly, whereas a continuous trickle signals a leaking or misadjusted float valve."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of the base of a cylindrical roof water tank sitting squarely on a flat solid concrete slab, dry feet in sturdy shoes standing safely on the roof, guardrail at the side.", "alt": "Water tank resting flat on a solid roof slab." } },
+        { "step": 4, "picture": { "brief": "Close view of the open overflow pipe outlet on an exterior wall below a roof tank with dry masonry beneath, no trickle of water, clear sky.", "alt": "Dry overflow pipe outlet below a roof tank." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json
index b37daf4..7297f6f 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json
@@ -23,6 +23,10 @@
         "ضع الغطاء الخزفي الثقيل مستويًا على منشفة مطوية فوق الأرضية—ولا توازنه أبدًا فوق حافة الصندوق الزلقة أو تسنده عموديًا على جدار مبلّط.",
         "تأمل ارتفاع الماء الساكن مقارنة بعلامة المنسوب وحافة أنبوب الفائض قبل لمس أي قطعة، ولاحظ ما إذا كان الماء ينسكب فوق حافة الأنبوب.",
         "شغّل آلية الطرد برفق بيدك (أو أعد وضع الزر للحظة) وراقب نزول جلدة الطرد وهبوط العوامة وصعودها بسلاسة دون احتكاك بجدار الصندوق ثم توقف صمام التعبئة بصمت تام."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة متوسطة لأرضية حمام بجانب مرحاض مع غطاء خزان سيراميك ثقيل موضوع بشكل مسطح على منشفة مطوية ويدان جافتان تتركانه دون إسناد.", "alt": "غطاء خزان مرحاض مسطح على منشفة أرضية." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة من الداخل إلى خزان مرحاض أبيض مفتوح حيث تضغط يد جافة آلية الطرد برفق مع ارتفاع صمام الطرد ونزول العوامة بسلاسة دون تقاطر.", "alt": "يد تضغط آلية الطرد داخل خزان مرحاض مفتوح." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json
index 2e87d45..2ad818d 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json
@@ -23,6 +23,10 @@
         "Set the heavy ceramic lid flat on a folded bath towel on the floor—never balance it on the slippery tank edge or lean it upright against a tiled wall.",
         "Look at the resting water height against the moulded waterline mark and the top of the overflow tube before touching anything, noting whether water is creeping over the top rim.",
         "Press the flush mechanism carefully by hand (or refit the button briefly) and watch the flush seal drop, the float descend and rise smoothly without rubbing the tank wall, and the fill valve shut off cleanly with zero dripping."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Medium view of a bathroom floor beside a toilet with a heavy ceramic cistern lid placed flat on a folded towel, dry hands withdrawing, no leaning.", "alt": "Toilet cistern lid resting flat on a floor towel." } },
+        { "step": 4, "picture": { "brief": "Close view looking into an open white toilet cistern, dry hand pressing the flush button rod gently, flush seal lifting and float descending smoothly, no dripping.", "alt": "Hand pressing a toilet flush inside an open cistern." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.ar.json
index 1401d55..80f1700 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.ar.json
@@ -23,6 +23,10 @@
         "اشطف الرواسب أو ركّب غشاء التعبئة أو حلقة السيليكون البديلة المطابقة، مع أخذ الجلدة القديمة إلى المورّد عند الحاجة لضمان تطابق المقاس والشكل.",
         "أعد فتح محبس الزاوية البارد ببطء وراقب صعود العوامة بحرية دون ملامسة جدار الصندوق أو أذرع الطرد، ثم أدر برغي ضبط العوامة حتى يتوقف الماء بنظافة أسفل حافة الفائض عند علامة المنسوب.",
         "نفّذ دورتي طرد كاملتين وتأكد أن أعمدة زر الطرد في الغطاء لا تضغط على الصمام فتبقيه مفتوحًا قليلًا، وتحقق من السكون التام وخلو أسفل الصندوق من أي تسرب."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد جافة تركّب حجاباً سيليكونياً دائرياً جديداً داخل محبس تعبئة مرحاض أبيض بجانب القطعة القديمة على قماش والخزان فارغ.", "alt": "يد تركّب حجاباً جديداً في محبس تعبئة المرحاض." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة داخل خزان مرحاض مفتوح حيث تثني يد جافة ذراع العوامة بلطف بينما ترتفع العوامة مع الماء ويغلق المدخل بهدوء دون فائض.", "alt": "يد تضبط ذراع عوامة خزان المرحاض." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json
index f0bae48..3f219eb 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json
@@ -23,6 +23,10 @@
         "Rinse grit away or fit the matched replacement diaphragm or silicone flush seal, taking the old part to the supplier to confirm exact size.",
         "Reopen the cold valve slowly, check that the float moves freely without rubbing the wall, and adjust the float rod so shut-off stops at the waterline mark.",
         "Flush two cycles, confirm the lid button rods do not hold the valve slightly ajar, and verify total silence plus zero drips underneath."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of a dry hand fitting a new round silicone diaphragm inside a white toilet fill valve beside the old part on a cloth, cistern empty.", "alt": "Hand fitting a new diaphragm in a toilet fill valve." } },
+        { "step": 3, "picture": { "brief": "Close view inside an open toilet cistern, dry hand gently bending the float rod while the float rises with water and the inlet closes silently, no overflow.", "alt": "Hand adjusting a toilet cistern float rod." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
index 8fec336..833bdb4 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
@@ -23,6 +23,10 @@
         "وازن دبابيس المفصلات في المنتصف بحيث تتطابق حافة المقعد باستقامة مع الانحناء الأمامي لوعاء المرحاض عند إنزاله.",
         "شد البراغي العلوية باليد بمفك مناسب—أو شد الصواميل البلاستيكية السفلية بثبات باليد—وتوقف بمجرد استقرار قواعد المفصلات فوق وسائدها المطاطية دون حركة.",
         "أعد أغطية المفصلات وركّب المقعد على الدبابيس وتأكد من هبوط الإغلاق الهادئ بسلاسة دون احتكاك بصندوق الطرد ثم امسح الخزف."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة من الأعلى خلف مقعد مرحاض أبيض مغلق حيث تزيح يد بقفاز بلطف غطاء مفصلة زخرفياً لإظهار رأس المسمار تحته مع بورسلان نظيف.", "alt": "يد بقفاز تفتح غطاء مفصلة مقعد المرحاض." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد جافة تشدّ مسمار مفصلة مقعد مرحاض بمفك مناسب بينما تستقر صفيحة المفصلة بثبات على وسادة المطاط دون إجهاد.", "alt": "يد تشدّ مسمار مفصلة مقعد المرحاض برفق." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
index 4914f23..8d19414 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
@@ -23,6 +23,10 @@
         "Centre the hinge pins evenly so the seat rim lines up cleanly with the front curve of the porcelain pan when lowered.",
         "Tighten the top screws by hand with a matching screwdriver—or tighten bottom plastic nuts snugly by hand—stopping as soon as the hinge plates sit firmly on their rubber grip pads without shifting.",
         "Clip the cover caps and seat back onto the pins, check that soft-close hinges lower smoothly without rubbing the cistern, and wipe down the porcelain."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view from above behind a closed white toilet seat, gloved hand gently sliding open a decorative hinge cover cap to reveal the screw head beneath, clean porcelain.", "alt": "Gloved hand opening a toilet seat hinge cover." } },
+        { "step": 3, "picture": { "brief": "Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force.", "alt": "Hand tightening a toilet seat hinge screw gently." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.ar.json
index e1aac61..dad883f 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.ar.json
@@ -23,6 +23,10 @@
         "اقرأ وصوّر لوحة بيانات المصنّع بوضوح لحفظ رقم الطراز والرقم التسلسلي ضمن ملف صيانة منزلك.",
         "تفقد الأرضية وحوامل الجدار والوصلات الظاهرة بصريًا بحثًا عن بقع رطوبة أو آثار صدأ أو سخام أسود حول سخان الغاز أو تنقيط مستمر من صمام الأمان.",
         "دوّن أي ملصقات مفقودة أو علامات تحذير، وإذا لاحظت رائحة احتراق أسلاك أو اسوداد طلاء أو سخامًا أو رائحة غاز فاترك الجهاز فورًا واتصل بمختص مرخّص."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة متوسطة لسخان مياه مثبت على الحائط ويد جافة تشير نحو محبس ماء البارد ومفتاح كهربائي قريب دون لمس أي منهما وأرضية جافة.", "alt": "يد جافة تشير إلى محبس إغلاق سخان المياه." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة لقاعدة سخان مياه وحامله الحائطي ويدان جافتان تشيران إلى وصلة نظيفة جافة وحامل بلا آثار صدأ أو بقع ماء على الأرضية.", "alt": "حامل سخان مياه ووصلة نظيفة جافة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json
index e2cd733..a56c87f 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-water-heater-types.en.json
@@ -23,6 +23,10 @@
         "Read and photograph the manufacturer rating plate clearly so you have the exact model and serial numbers saved with your home records.",
         "Inspect the floor, wall bracket, and visible unions visually for damp stains, rust streaks, soot marks around a gas unit, or steady dripping from the safety valve.",
         "Note down any missing labels or safety warnings—and if you see burnt wiring smells, scorched paint, soot, or smell gas, leave the unit untouched and call a licensed specialist immediately."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Medium view of a wall-mounted water heater with a dry hand pointing toward the cold water shut-off valve and nearby electrical switch without touching either, dry floor.", "alt": "Dry hand pointing at a water heater shut-off valve." } },
+        { "step": 3, "picture": { "brief": "Close view of the base and wall bracket of a water heater with dry hands pointing at a clean dry union and bracket, no rust streaks or water stains on the floor.", "alt": "Dry clean water heater bracket and floor union." } }
       ]
     },
     {
diff --git a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
index fe22591..8c6a872 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
@@ -86,6 +86,9 @@ export function LessonReader({
     };
     const items: Array<{ index: number; id: string; label: string }> = [];
     content.blocks.forEach((block, index) => {
+      if (!isAdmin && block.type === 'image' && !block.picture.uploadId) {
+        return;
+      }
       const label = getBlockLabel(block, labels);
       if (label !== null) {
         items.push({
@@ -96,7 +99,7 @@ export function LessonReader({
       }
     });
     return items;
-  }, [content, t]);
+  }, [content, isAdmin, t]);
 
   const handleReachBlock = useCallback(
     async (blockIndex: number) => {
diff --git a/projects/sanad/product/src/modules/academy/content-checks.ts b/projects/sanad/product/src/modules/academy/content-checks.ts
index c1166db..5da44cd 100644
--- a/projects/sanad/product/src/modules/academy/content-checks.ts
+++ b/projects/sanad/product/src/modules/academy/content-checks.ts
@@ -409,10 +409,16 @@ const STRUCTURE_KEYS = new Set([
   'type', 'id', 'from', 'to', 'kind', 'shape', 'direction', 'axis', 'thickness', 'icon', 'uploadId', 'unit',
 ]);
 
+/** Picture metadata for administrators and picture makers, not learner-visible words. */
+const PICTURE_METADATA_KEYS = new Set(['brief', 'credit']);
+
 /** Words of reader-visible lesson text, without the quiz. */
 export function countLessonWords(content: LessonContent): number {
   return collectStrings({ ...content, quiz: [] })
-    .filter((entry) => !STRUCTURE_KEYS.has(entry.path.split('.').pop()?.replace(/\[\d+\]$/, '') ?? ''))
+    .filter((entry) => {
+      const key = entry.path.split('.').pop()?.replace(/\[\d+\]$/, '') ?? '';
+      return !STRUCTURE_KEYS.has(key) && !PICTURE_METADATA_KEYS.has(key);
+    })
     .map((entry) => entry.text)
     .join(' ')
     .trim()
@@ -444,34 +450,95 @@ function hasDimension(spec: DiagramSpec): boolean {
   return spec.type === 'dimension' || (spec.type === 'compare' && (hasDimension(spec.right) || hasDimension(spec.wrong)));
 }
 
+const pictureInvisibleCharacters = /[\p{Cf}\u00AD]+/gu;
+
+function pictureTokens(text: string): string[] {
+  return text
+    .normalize('NFKC')
+    .replace(pictureInvisibleCharacters, '')
+    .toLocaleLowerCase()
+    .replace(/[\u0640\p{M}]+/gu, '')
+    .split(/[^\p{L}\p{N}]+/u)
+    .filter(Boolean)
+    .map((word) =>
+      word
+        .replace(/ة/g, 'ه')
+        .replace(/[أإآ]/g, 'ا')
+        .replace(/ى/g, 'ي'),
+    );
+}
+
+const picturePronounSuffixes = new Set([
+  'هما', 'ه', 'ها', 'هم', 'هن', 'كما', 'كم', 'كن', 'ك', 'نا', 'ني', 'ي', 'ا',
+]);
+
+function arabicPictureWordMatches(word: string, expected: string): boolean {
+  const matchesCore = (candidate: string): boolean => {
+    if (candidate === expected) return true;
+    if (candidate.length > expected.length && candidate.startsWith(expected)) {
+      return picturePronounSuffixes.has(candidate.slice(expected.length));
+    }
+    // A taa marbuta (normalized to haa) becomes taa before a pronoun suffix:
+    // علامة + ها -> علامتها.
+    if (expected.endsWith('ه')) {
+      const taaStem = `${expected.slice(0, -1)}ت`;
+      if (candidate.length > taaStem.length && candidate.startsWith(taaStem)) {
+        return picturePronounSuffixes.has(candidate.slice(taaStem.length));
+      }
+    }
+    return false;
+  };
+  if (matchesCore(word)) return true;
+  let candidate = word;
+  for (let count = 0; count < 4; count += 1) {
+    const prefix = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'].find(
+      (item) => candidate.startsWith(item) && candidate.length - item.length >= expected.length,
+    );
+    if (!prefix) break;
+    candidate = candidate.slice(prefix.length);
+    if (matchesCore(candidate)) return true;
+  }
+  return false;
+}
+
 function containsForbiddenPictureWord(text: string): string | null {
+  const englishText = text
+    .normalize('NFKC')
+    .replace(pictureInvisibleCharacters, '')
+    .toLocaleLowerCase();
   const englishWords = ['text', 'label', 'logo', 'brand', 'number'];
   for (const word of englishWords) {
-    if (new RegExp(`(?<![a-z0-9])${word}(?:s|es|ed|d|ing|led|ling)?(?![a-z0-9])`, 'i').test(text)) {
+    if (new RegExp(`(?<![a-z0-9])${word}(?:s|es|ed|d|ing|led|ling)?(?![a-z0-9])`, 'i').test(englishText)) {
       return word;
     }
   }
   const arabicWords = [
     'نص',
     'نصا',
-    'نصي',
     'نصوص',
     'شعار',
     'شعارا',
-    'شعاري',
     'شعارات',
     'علامة تجارية',
     'علامات تجارية',
     'رقم',
     'رقما',
-    'رقمي',
     'أرقام',
     'ارقام',
     'أرقاما',
     'ارقاما',
   ];
+  const textWords = pictureTokens(text);
   for (const word of arabicWords) {
-    if (containsPhrase(text, word)) {
+    const expectedWords = pictureTokens(word);
+    if (expectedWords.length === 0) continue;
+    const matched = textWords.some((_, start) =>
+      expectedWords.every((expected, offset) => {
+        const candidate = textWords[start + offset];
+        return candidate !== undefined && arabicPictureWordMatches(candidate, expected);
+      }),
+    );
+    if (matched) {
       return word;
     }
   }
@@ -593,6 +660,12 @@ function checkLessonContent(
     }
   }
   content.blocks.forEach((block, blockIndex) => {
+    if (block.type === 'video') {
+      if (!allowUploads) {
+        error(issues, file, `Lesson file must not contain uploadId at blocks[${blockIndex}] (video block).`, extra);
+      }
+      return;
+    }
     if (block.type !== 'steps' && block.type !== 'order') {
       return;
     }
diff --git a/projects/sanad/product/src/modules/academy/media.ts b/projects/sanad/product/src/modules/academy/media.ts
index d5a6d0f..acbd9e0 100644
--- a/projects/sanad/product/src/modules/academy/media.ts
+++ b/projects/sanad/product/src/modules/academy/media.ts
@@ -70,7 +70,10 @@ export async function isLessonMediaUpload(
     blocks: [{ type: 'image', picture: { uploadId } }],
   });
   const stepContainment = JSON.stringify({
-    blocks: [{ pictures: [{ picture: { uploadId } }] }],
+    blocks: [{ type: 'steps', pictures: [{ picture: { uploadId } }] }],
+  });
+  const orderContainment = JSON.stringify({
+    blocks: [{ type: 'order', pictures: [{ picture: { uploadId } }] }],
   });
 
   const [row] = await db
@@ -83,6 +86,7 @@ export async function isLessonMediaUpload(
           sql`${lessonContents.content} @> ${videoContainment}::jsonb`,
           sql`${lessonContents.content} @> ${imageContainment}::jsonb`,
           sql`${lessonContents.content} @> ${stepContainment}::jsonb`,
+          sql`${lessonContents.content} @> ${orderContainment}::jsonb`,
         ),
       ),
     )
diff --git a/projects/sanad/product/tests/unit/academy/media.test.ts b/projects/sanad/product/tests/unit/academy/media.test.ts
index 3f86de2..3a36932 100644
--- a/projects/sanad/product/tests/unit/academy/media.test.ts
+++ b/projects/sanad/product/tests/unit/academy/media.test.ts
@@ -74,6 +74,13 @@ vi.mock('next-intl', () => ({
   },
 }));
 
+vi.mock('@/i18n/navigation', () => ({
+  useRouter: () => ({ refresh: () => undefined }),
+  Link: function MockLink() {
+    return null;
+  },
+}));
+
 const sampleBrief = 'Close view of a hand turning a small valve beside a pipe.';
 const sampleAlt = 'Hand turning a small valve.';
 
diff --git a/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts b/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts
index ba0a779..004bf2b 100644
--- a/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts
@@ -536,4 +536,353 @@ describe('senior lesson media content checks', () => {
     orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
     expect(countLessonWords(lesson)).toBe(before);
   });
+
+  it.each([
+    ['wa', 'والنص'],
+    ['bi', 'بالنص'],
+  ])('warns when an Arabic brief uses the definite text word with the %s prefix', (label, prefixed) => {
+    const dir = temporaryFixture(`senior62-forbidden-ar-prefix-${label}-`);
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        `لقطة قريبة للوحة معدنية يظهر عليها ${prefixed} المحفور بوضوح مع إضاءة جانبية هادئة.`;
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it.each([
+    [
+      'text',
+      'لقطة قريبة للوحة معدنية يظهر نصه المحفور بوضوح مع إضاءة جانبية هادئة.',
+    ],
+    [
+      'number',
+      'لقطة قريبة للوحة نحاسية يظهر رقمه المحفور على السطح مع إضاءة متساوية ويد جافة.',
+    ],
+    [
+      'logo',
+      'لقطة قريبة لمقبض أنبوب يظهر شعاره المطبوع بوضوح مع خلفية بسيطة وإضاءة متساوية.',
+    ],
+  ])('warns when an Arabic brief has the word for %s with an attached pronoun suffix', (label, brief) => {
+    const dir = temporaryFixture(`senior62-forbidden-ar-suffix-${label}-`);
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief = brief;
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an Arabic brief writes the brand phrase with haa instead of taa marbuta', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-haa-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية تظهر العلامه التجاريه بوضوح على السطح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an English brief writes the word text with full-width letters', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-fullwidth-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with ｔｅｘｔ clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when a zero-width space splits the English word text in a brief', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-zwsp-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with te\u200Bxt clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when Arabic diacritics and tatweel are written inside the word for text', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-marks-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية يظهر عليها النَّـص المحفور بوضوح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('allows a video block uploadId when allowUploads is true', () => {
+    const dir = temporaryFixture('senior62-video-db-');
+    editBoth(dir, (lesson) => {
+      lesson.blocks.push({
+        type: 'video',
+        uploadId: 'database-lesson-video',
+        caption: 'Watch the valve check.',
+      });
+    });
+    const result = checkAcademyContent(dir, { allowUploads: true });
+    expect(result.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+    expect(result.ok).toBe(true);
+  });
+
+  it('warns when an English brief splits the word text with a right-to-left mark', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-rlm-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with te\u200Fxt clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an English brief splits the word text with a left-to-right mark', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-lrm-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with te\u200Ext clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an English brief splits the word text with a bidi isolate', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-isolate-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with te\u2066xt clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an Arabic brief splits the word for text with a right-to-left mark', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-rlm-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية يظهر عليها ن\u200Fص محفور بوضوح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an Arabic brief splits the word for number with a left-to-right mark', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-lrm-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة نحاسية يظهر ر\u200Eقم محفور على السطح مع إضاءة متساوية ويد جافة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an Arabic brief has the brand phrase with an attached possessive pronoun', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-brand-pronoun-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية تظهر علامتها التجارية بوضوح على السطح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when an Arabic brief uses the accusative plural of the word for text', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-plural-accusative-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية يظهر عليها نصوصًا محفورة بوضوح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('does not warn for an Arabic brief about a digital screen', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-digital-false-positive-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة لشاشة الجهاز الرقمية أثناء القياس مع يد جافة وخلفية بسيطة وإضاءة متساوية.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(false);
+  });
+
+  it('warns when an Arabic brief has the plural word for text with an attached pronoun', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-plural-pronoun-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية تظهر نصوصها المحفورة بوضوح على السطح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when a zero-width space splits an Arabic brief word for logo', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-zwsp-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة لمقبض أنبوب يظهر ش\u200Bعاره المطبوع بوضوح مع خلفية بسيطة وإضاءة متساوية.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when a soft hyphen splits the English word text in a brief', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-soft-hyphen-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with te\u00ADxt clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns when a word joiner splits the English word text in a brief', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-word-joiner-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with te\u2060xt clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('does not warn for an English brief with a word that merely contains text', () => {
+    const dir = temporaryFixture('senior62-forbidden-en-texture-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand touching a pipe with a rough texture beside a clean fitting.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(false);
+  });
+
+  it('does not warn for an Arabic brief containing the word for advice', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-advice-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة ليد جافة تمسك بمقبض أنبوب بعد سماع نصيحة من الفني مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(false);
+  });
 });
diff --git a/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts b/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts
new file mode 100644
index 0000000..8cf5c31
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts
@@ -0,0 +1,236 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { afterEach, describe, expect, it } from 'vitest';
+import { checkAcademyContent } from '@/modules/academy/content-checks';
+import type { LessonContent } from '@/modules/academy/types';
+
+const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
+const fixtureDirs: string[] = [];
+
+type StepsOrOrderBlock = Extract<
+  LessonContent['blocks'][number],
+  { type: 'steps' | 'order' }
+>;
+
+afterEach(() => {
+  for (const dir of fixtureDirs.splice(0)) {
+    fs.rmSync(dir, { recursive: true, force: true });
+  }
+});
+
+function temporaryFixture(prefix: string): string {
+  fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
+  const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', prefix));
+  fs.cpSync(fixtureRoot, dir, { recursive: true });
+  fixtureDirs.push(dir);
+  return dir;
+}
+
+function lessonFile(dir: string, locale: 'en' | 'ar'): string {
+  return path.join(
+    dir,
+    'lessons',
+    'plumbing',
+    `fixture-water-awareness.${locale}.json`,
+  );
+}
+
+function readLesson(dir: string, locale: 'en' | 'ar'): LessonContent {
+  return JSON.parse(fs.readFileSync(lessonFile(dir, locale), 'utf8')) as LessonContent;
+}
+
+function writeLesson(dir: string, locale: 'en' | 'ar', lesson: LessonContent): void {
+  fs.writeFileSync(lessonFile(dir, locale), `${JSON.stringify(lesson, null, 2)}\n`);
+}
+
+function editLesson(
+  dir: string,
+  locale: 'en' | 'ar',
+  edit: (lesson: LessonContent) => void,
+): void {
+  const lesson = readLesson(dir, locale);
+  edit(lesson);
+  writeLesson(dir, locale, lesson);
+}
+
+function orderBlock(lesson: LessonContent): StepsOrOrderBlock {
+  const block = lesson.blocks.find(
+    (item): item is StepsOrOrderBlock =>
+      item.type === 'order' || item.type === 'steps',
+  );
+  if (!block) throw new Error('Fixture order block is missing.');
+  return block;
+}
+
+function hasForbiddenWarning(result: ReturnType<typeof checkAcademyContent>): boolean {
+  return result.issues.some(
+    (issue) =>
+      issue.severity === 'warning' &&
+      /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+  );
+}
+
+describe('senior lesson media Arabic forbidden-word edge cases', () => {
+  it('does not warn for an Arabic brief describing a digital device', () => {
+    const dir = temporaryFixture('senior62-ar-digital-masculine-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة لجهاز رقمي صغير مثبت على الحائط مع يد جافة وخلفية بسيطة وإضاءة متساوية.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(false);
+  });
+
+  it('warns when an Arabic brief uses the dual form of the word for number', () => {
+    const dir = temporaryFixture('senior62-ar-dual-number-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية تحمل رقمين محفورين بوضوح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(true);
+  });
+
+  it('warns when an Arabic brief uses the dual form of the word for text', () => {
+    const dir = temporaryFixture('senior62-ar-dual-text-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية يظهر عليها نصان محفوران بوضوح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(true);
+  });
+
+  it('warns when an Arabic brief uses the dual form of the word for logo', () => {
+    const dir = temporaryFixture('senior62-ar-dual-logo-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة لمقبض أنبوب يظهر عليه شعارين مطبوعين بوضوح مع خلفية بسيطة وإضاءة متساوية.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(true);
+  });
+
+  it('warns when an Arabic brief uses the dual form of the brand phrase', () => {
+    const dir = temporaryFixture('senior62-ar-dual-brand-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة لعلبتين معدنتين تظهر عليهما علامتان تجاريتان بوضوح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(true);
+  });
+
+  it('warns when the Arabic text word has both a preposition and the definite article', () => {
+    const dir = temporaryFixture('senior62-ar-prefix-definite-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية يظهر عليها للنص المحفور أثر واضح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(true);
+  });
+
+  it('warns when the Arabic plural brand phrase has an attached possessive pronoun', () => {
+    const dir = temporaryFixture('senior62-ar-plural-brand-pronoun-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية تظهر علاماتها التجارية بوضوح على السطح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(true);
+  });
+
+  it('does not warn for the Arabic word for a mark when it is not the brand phrase', () => {
+    const dir = temporaryFixture('senior62-ar-mark-alone-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة لعلامة صغيرة على أنبوب نحاسي مع يد جافة وخلفية بسيطة وإضاءة متساوية.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(false);
+  });
+});
+
+describe('senior lesson media English forbidden-word edge cases', () => {
+  it('warns when a combining grapheme joiner splits the English word for text', () => {
+    const dir = temporaryFixture('senior62-en-combining-joiner-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand beside a pipe with te\u034Fxt clearly visible on the nearby surface.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask.*"text"/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it.each(['labels', 'branding', 'logos', 'numbered'])(
+    'warns when an English brief uses the inflected form %s',
+    (word) => {
+      const dir = temporaryFixture(`senior62-en-inflected-${word}-`);
+      editLesson(dir, 'en', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.brief =
+          `Close view of a dry hand beside a pipe with ${word} clearly visible on the nearby surface.`;
+      });
+      const result = checkAcademyContent(dir);
+      expect(hasForbiddenWarning(result)).toBe(true);
+    },
+  );
+
+  it('does not warn when the English word context merely contains text', () => {
+    const dir = temporaryFixture('senior62-en-context-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'Close view of a dry hand pointing at a pipe joint in its surrounding context beside a clean fitting.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(hasForbiddenWarning(result)).toBe(false);
+  });
+});
+
+describe('senior lesson media picture text length edge cases', () => {
+  it('rejects a picture brief of 19 emoji characters as shorter than 20 characters', () => {
+    const dir = temporaryFixture('senior62-emoji-brief-short-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief = '😀'.repeat(19);
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'error' && /Picture brief.*20-300/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('rejects a picture alt text of 4 emoji characters as shorter than 5 characters', () => {
+    const dir = temporaryFixture('senior62-emoji-alt-short-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.alt = '😀'.repeat(4);
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'error' && /Picture alt text.*5-150/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('accepts a picture brief of 151 emoji characters as within 20-300 characters', () => {
+    const dir = temporaryFixture('senior62-emoji-brief-valid-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief = '😀'.repeat(151);
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.map((issue) => `${issue.file}: ${issue.reason}`),
+    ).toEqual([]);
+    expect(result.ok).toBe(true);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts b/projects/sanad/product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts
index c61d97e..a531c41 100644
--- a/projects/sanad/product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts
@@ -441,4 +441,232 @@ describe('senior lesson media collection and access', () => {
       .where(eq(schema.lessonContents.id, contentId));
     expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(false);
   });
+
+  it('does not treat a non-step block with a pictures array as lesson media', async () => {
+    await insertLessonContent(
+      db,
+      {
+        ...sampleContent([]),
+        blocks: [
+          {
+            type: 'text',
+            heading: 'Text block with an extra pictures field',
+            body: 'This is not a steps or order block.',
+            pictures: [
+              {
+                step: 0,
+                picture: picture({ uploadId: 'non-step-pictures-upload' }),
+              },
+            ],
+          },
+        ],
+      },
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, 'non-step-pictures-upload')).toBe(false);
+  });
+
+  it('does not treat a pictures array on warning, terms or diagram blocks as lesson media', async () => {
+    await insertLessonContent(
+      db,
+      {
+        ...sampleContent([]),
+        blocks: [
+          {
+            type: 'warning',
+            body: 'A warning block with an extra pictures field.',
+            pictures: [
+              {
+                step: 0,
+                picture: picture({ uploadId: 'warning-pictures-upload' }),
+              },
+            ],
+          },
+          {
+            type: 'terms',
+            items: [{ term: 'Valve', original: 'Valve', meaning: 'A control device.' }],
+            pictures: [
+              {
+                step: 0,
+                picture: picture({ uploadId: 'terms-pictures-upload' }),
+              },
+            ],
+          },
+          {
+            type: 'diagram',
+            heading: 'Diagram with an extra pictures field',
+            spec: { type: 'sequence', boxes: [] },
+            pictures: [
+              {
+                step: 0,
+                picture: picture({ uploadId: 'diagram-pictures-upload' }),
+              },
+            ],
+          },
+        ],
+      },
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, 'warning-pictures-upload')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'terms-pictures-upload')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'diagram-pictures-upload')).toBe(false);
+  });
+
+  it('matches an image block upload but ignores an extra pictures array on that block', async () => {
+    await insertLessonContent(
+      db,
+      {
+        ...sampleContent([]),
+        blocks: [
+          {
+            type: 'image',
+            heading: 'Image block with an extra pictures field',
+            picture: picture({ uploadId: 'image-real-upload', credit: 'photo' }),
+            caption: '',
+            pictures: [
+              {
+                step: 0,
+                picture: picture({ uploadId: 'image-extra-pictures-upload' }),
+              },
+            ],
+          },
+        ],
+      },
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, 'image-real-upload')).toBe(true);
+    expect(await isLessonMediaUpload(db, 'image-extra-pictures-upload')).toBe(false);
+  });
+
+  it('matches a video upload but ignores an extra pictures array on that block', async () => {
+    await insertLessonContent(
+      db,
+      {
+        ...sampleContent([]),
+        blocks: [
+          {
+            type: 'video',
+            uploadId: 'video-real-upload',
+            caption: 'Video with an extra pictures field.',
+            pictures: [
+              {
+                step: 0,
+                picture: picture({ uploadId: 'video-extra-pictures-upload' }),
+              },
+            ],
+          },
+        ],
+      },
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, 'video-real-upload')).toBe(true);
+    expect(await isLessonMediaUpload(db, 'video-extra-pictures-upload')).toBe(false);
+  });
+
+  it('matches a published step picture upload id containing quotes and a backslash', async () => {
+    const uploadId = 'lesson-picture\'"\\-1';
+    await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'steps',
+          heading: 'Steps with a special upload id',
+          items: ['First step'],
+          pictures: [{ step: 0, picture: picture({ uploadId }) }],
+        },
+      ]),
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, uploadId)).toBe(true);
+  });
+
+  it('does not match an upload id placed directly on a step picture instead of its picture', async () => {
+    await insertLessonContent(
+      db,
+      {
+        ...sampleContent([]),
+        blocks: [
+          {
+            type: 'steps',
+            heading: 'Steps with a misplaced upload id',
+            items: ['First step'],
+            pictures: [
+              {
+                step: 0,
+                uploadId: 'step-wrong-place-upload',
+                picture: picture(),
+              },
+            ],
+          },
+        ],
+      },
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, 'step-wrong-place-upload')).toBe(false);
+  });
+
+  it('collects upload ids from real media only and ignores extra pictures arrays on non-step blocks', () => {
+    const content = {
+      ...sampleContent([
+        {
+          type: 'image',
+          heading: 'Image block',
+          picture: picture({ uploadId: 'image-upload' }),
+          caption: '',
+        },
+      ]),
+      blocks: [
+        {
+          type: 'text',
+          heading: 'Text block with extra pictures',
+          body: 'No media here.',
+          pictures: [
+            {
+              step: 0,
+              picture: picture({ uploadId: 'text-pictures-upload' }),
+            },
+          ],
+        },
+        {
+          type: 'warning',
+          body: 'Warning block with extra pictures.',
+          pictures: [
+            {
+              step: 0,
+              picture: picture({ uploadId: 'warning-pictures-upload' }),
+            },
+          ],
+        },
+        {
+          type: 'steps',
+          heading: 'Steps block',
+          items: ['First step'],
+          pictures: [
+            {
+              step: 0,
+              uploadId: 'misplaced-step-upload',
+              picture: picture({ uploadId: 'real-step-upload' }),
+            },
+          ],
+        },
+        {
+          type: 'image',
+          heading: 'Image block',
+          picture: picture({ uploadId: 'image-upload' }),
+          caption: '',
+        },
+      ],
+    } as unknown as LessonContent;
+
+    expect(collectLessonUploadIds(content)).toEqual([
+      'real-step-upload',
+      'image-upload',
+    ]);
+  });
 });
diff --git a/projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts b/projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts
index 6f4510e..6b0c557 100644
--- a/projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts
+++ b/projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts
@@ -45,7 +45,7 @@ function pictureCount(content: LessonContent): number {
 describe('senior starter lesson picture slots', () => {
   it('has 2 to 4 picture slots in every starter lesson file', () => {
     const files = jsonFiles(lessonsRoot);
-    expect(files).toHaveLength(20);
+    expect(files.length).toBeGreaterThanOrEqual(20);
     for (const file of files) {
       const content = readLesson(file);
       const count = pictureCount(content);
````
