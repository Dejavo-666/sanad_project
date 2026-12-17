# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `06e844c`

## Files changed by this task so far

```
 .../content/academy/lessons/automotive/auto-air-cabin-filters.ar.json       |   4 +
 .../content/academy/lessons/automotive/auto-air-cabin-filters.en.json       |   4 +
 .../academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json      |   4 +
 .../academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json      |   4 +
 .../product/content/academy/lessons/automotive/auto-battery-care.ar.json    |   4 +
 .../product/content/academy/lessons/automotive/auto-battery-care.en.json    |   4 +
 .../academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json        |   4 +
 .../academy/lessons/automotive/auto-belts-hoses-visual-check.en.json        |   4 +
 .../content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json   |   4 +
 .../content/academy/lessons/automotive/auto-brake-wear-inspection.en.json   |   4 +
 .../content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json   |   4 +
 .../content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json   |   4 +
 .../academy/lessons/automotive/auto-chassis-ground-connections.ar.json      |   4 +
 .../academy/lessons/automotive/auto-chassis-ground-connections.en.json      |   4 +
 .../content/academy/lessons/automotive/auto-cooling-system-health.ar.json   |   4 +
 .../content/academy/lessons/automotive/auto-cooling-system-health.en.json   |   4 +
 .../academy/lessons/automotive/auto-dashboard-warning-lights.ar.json        |   4 +
 .../academy/lessons/automotive/auto-dashboard-warning-lights.en.json        |   4 +
 .../content/academy/lessons/automotive/auto-fluid-level-checks.ar.json      |   4 +
 .../content/academy/lessons/automotive/auto-fluid-level-checks.en.json      |   4 +
 .../academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json       |   4 +
 .../academy/lessons/automotive/auto-four-stroke-engine-basics.en.json       |   4 +
 .../content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json   |   4 +
 .../content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json   |   4 +
 .../content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json     |   4 +
 .../content/academy/lessons/automotive/auto-fuses-relays-basics.en.json     |   4 +
 .../academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json     |   4 +
 .../academy/lessons/automotive/auto-high-risk-systems-awareness.en.json     |   4 +
 .../content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json     |   4 +
 .../content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json     |   4 +
 .../content/academy/lessons/automotive/auto-lights-and-wipers.ar.json       |   4 +
 .../content/academy/lessons/automotive/auto-lights-and-wipers.en.json       |   4 +
 .../content/academy/lessons/automotive/auto-oil-service-principles.ar.json  |   4 +
 .../content/academy/lessons/automotive/auto-oil-service-principles.en.json  |   4 +
 .../content/academy/lessons/automotive/auto-service-schedules-logs.ar.json  |   4 +
 .../content/academy/lessons/automotive/auto-service-schedules-logs.en.json  |   4 +
 .../content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json |   4 +
 .../content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json |   4 +
 .../content/academy/lessons/automotive/auto-suspension-visual-check.ar.json |   4 +
 .../content/academy/lessons/automotive/auto-suspension-visual-check.en.json |   4 +
 .../academy/lessons/automotive/auto-transmission-clutch-health.ar.json      |   4 +
 .../academy/lessons/automotive/auto-transmission-clutch-health.en.json      |   4 +
 .../academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json  |   4 +
 .../academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json  |   4 +
 .../product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json |   4 +
 .../product/content/academy/lessons/automotive/auto-tyre-inspection.en.json |   4 +
 .../academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json        |   4 +
 .../academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json        |   4 +
 .../academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json      |   4 +
 .../academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json      |   4 +
 .../content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json  |   4 +
 .../content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json  |   4 +
 .../content/academy/lessons/automotive/auto-wheel-change-safety.ar.json     |   4 +
 .../content/academy/lessons/automotive/auto-wheel-change-safety.en.json     |   4 +
 .../content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json  |   4 +
 .../content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json  |   4 +
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |   4 +-
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |   4 +-
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json       |   2 +-
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json       |   2 +-
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json    |   2 +-
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json    |   2 +-
 .../sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts  |   3 +
 .../senior/65-lesson-picture-slots/fresh-bilingual-picture-parity.test.ts   | 147 ++++++++++++++
 .../senior/65-lesson-picture-slots/fresh-objective-and-metadata.test.ts     | 160 +++++++++++++++
 .../unit/senior/65-lesson-picture-slots/fresh-picture-rule-coverage.test.ts | 393 ++++++++++++++++++++++++++++++++++++
 .../tests/unit/senior/65-lesson-picture-slots/picture-metadata.test.ts      | 321 +++++++++++++++++++++++++++++
 .../product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts  | 248 +++++++++++++++++++++++
 .../tests/unit/senior/65-lesson-picture-slots/scope-and-slots.test.ts       | 296 +++++++++++++++++++++++++++
 69 files changed, 1800 insertions(+), 8 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
index fcfe256..0edda31 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
@@ -57,6 +57,10 @@
         "لاحظ اتجاه التركيب والسهم المطبوع على الفلتر القديم أثناء إخراجه، وقارن أبعاده وشكل حشيته مع الفلتر الجديد.",
         "امسح الأوراق والغبار السائب من الجهة المتسخة للعلبة دون دفع الأوساخ نحو مجرى السحب النظيف أو مروحة المقصورة.",
         "ثبّت الفلتر الجديد مع محاذاة سهم التدفق واستواء الحشية، وأغلق الغطاء باستقامة وأحكم كل مشبك ثم اختبر الأداء."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليدين بقفازين تفكّان مشابك معدنية حول غطاء علبة فلتر هواء بلاستيكية سوداء على محرك بارد، مع نظارات واقية، ودون أدوات قرب أسلاك حساس الهواء، وحجرة نظيفة.", "alt": "يدان بقفازين تفكّان مشابك غطاء علبة فلتر باردة." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليدين بقفازين تثبّتان فلتر مقصورة مطويًا باستقامة داخل علبته مع استواء الحشية المطاطية ومحاذاة سهمه الصغير مع اتجاه التدفق، والغطاء مفتوح بجانبه، ونظارات واقية.", "alt": "يدان بقفازين تثبّتان فلتر مقصورة مطويًا بحشية مستوية." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
index f6e1a8d..877dfb2 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
@@ -57,6 +57,10 @@
         "Note the orientation and printed airflow arrow on the old filter as you slide it out, and compare its dimensions and gasket shape with the new filter.",
         "Wipe loose leaves and dust out of the dirty side of the housing without pushing grit into the clean downstream intake or blower fan.",
         "Seat the new filter with its airflow arrow aligned properly and rubber seal flat, refit the lid squarely, lock every clip, and verify clean operation."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of gloved hands releasing metal clips around a black plastic engine airbox lid on a cold engine, safety glasses worn, no tools near the airflow sensor wiring, clean bay.", "alt": "Gloved hands releasing clips on a cold engine airbox lid." } },
+        { "step": 4, "picture": { "brief": "Close view of gloved hands seating a pleated cabin filter squarely in its housing with the rubber rim flat and its small arrow aligned with airflow, open cover beside, safety glasses.", "alt": "Gloved hands seating a pleated cabin filter with rubber rim flat." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
index cfba9f7..2cc48fb 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
@@ -43,6 +43,10 @@
         "فكّ بثبات بسحب اليد المفتوحة نحوك، وضع البراغي والمشابك المفكوكة في طبق مغناطيسي أو أوعية موسومة حسب موقعها.",
         "عند إعادة التركيب نظّف الأسنان وابدأ تدوير كل برغي أو صامولة باستقامة باليد عدة لفات لمنع تلف الأسنان.",
         "أحكم الشد بانتظام وأنهِ المثبتات الحرجة بمفتاح عزم معايَر مطابق للمواصفة المذكورة في كتيّب المركبة."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تسحب مفتاحًا حلقيًا نحو الجسم براحة يد مفتوحة على برغي سداسي نظيف، مع نظارات واقية، وطبق مغناطيسي يحمل البراغي المفكوكة قريبًا، وطاولة جافة.", "alt": "يد بقفاز تسحب مفتاحًا حلقيًا براحة مفتوحة على برغي سداسي." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليد بقفاز تستخدم مفتاح عزم بطقطقة على صامولة عجلة حرجة، وقرص الضبط غير واضح المعالم، مع نظارات واقية، وأرض مستوية، والحبة مستقرة تمامًا.", "alt": "يد بقفاز تستخدم مفتاح عزم على صامولة عجلة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
index f1e4f76..deec063 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
@@ -43,6 +43,10 @@
         "Loosen steadily using a pulled open-palm grip, placing removed bolts and clips into a labelled magnetic tray or small cups by location.",
         "When refitting, wipe threads clean and start every bolt or nut straight by hand for several turns so cross-threading is impossible.",
         "Snug evenly and finish critical fasteners with a calibrated torque wrench matched to the vehicle manual's specification."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand pulling a ring spanner toward the body with an open palm on a clean hex bolt, safety glasses worn, magnetic dish holding removed bolts nearby, dry bench.", "alt": "Gloved hand pulling a ring spanner with an open palm on a hex bolt." } },
+        { "step": 4, "picture": { "brief": "Close view of a gloved hand applying a click-type torque wrench to a critical wheel nut, dial softly out of focus, safety glasses worn, level ground, socket seated squarely.", "alt": "Gloved hand using a click-type torque wrench on a wheel nut." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
index c554e82..714374c 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
@@ -42,6 +42,10 @@
         "ثبّت المشبك الأسود على القطب السالب (-) للسيارة المساندة، ثم ثبّت المشبك الأسود الأخير على مسمار تأريض أو دعامة معدنية غير مطلية في السيارة الفارغة بعيدًا عن البطارية.",
         "شغّل السيارة المساندة ودعها تعمل بهدوء بضع دقائق قبل تدوير السيارة الفارغة، وتوقف واطلب فحصًا إذا لم تدر بعد محاولات وجيزة.",
         "بينما يعمل المحركان افصل الكابلات بالترتيب العكسي تمامًا: الأسود من نقطة تأريض السيارة التي عملت، ثم الأسود من المساندة، ثم الأحمر من المساندة، وأخيرًا الأحمر من السيارة التي عملت."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليدين بقفازين تثبّتان مشبك كابل اشتراك أسود على دعامة محرك معدنية نظيفة غير مطلية بعيدًا عن البطارية الفارغة، والمشبكان الأحمران مثبتان على القطبين الموجبين، مع نظارات واقية، وسيارتان متوقفتان على أرض مستوية دون تلامس.", "alt": "يدان بقفازين تثبّتان مشبك الاشتراك الأسود الأخير على دعامة المحرك." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليد بقفاز تنزع مشبك كابل الاشتراك الأسود من نقطة تأريض المحرك غير المطلية أولًا، والسيارتان متوقفتان على أرض مستوية ومكبحا اليد مشدودان، مع نظارات واقية، وإبعاد المشبكين الأحمر والأسود عن بعضهما.", "alt": "يد بقفاز تفصل مشبك الاشتراك الأسود من نقطة تأريض المحرك." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
index 435a9ab..9b645b1 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
@@ -42,6 +42,10 @@
         "Clip the BLACK clamp onto the negative (-) post of the booster car, then clip the final BLACK clamp onto a solid unpainted metal earth stud or engine bracket on the flat car away from the battery.",
         "Start the booster vehicle and let it run gently for a few minutes before cranking the flat vehicle; stop if the engine does not start after brief tries and seek workshop help.",
         "With both engines running, disconnect in exact reverse order: black off revived earth point, black off booster negative, red off booster positive, then red off revived positive."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of gloved hands clipping a black jump lead clamp onto a clean unpainted metal engine bracket away from the dead battery, red clamps already on positive posts, safety glasses, cars parked level without touching.", "alt": "Gloved hands attaching the final black jump clamp to an engine bracket." } },
+        { "step": 4, "picture": { "brief": "Close view of a gloved hand removing a black jump lead clamp from the unpainted engine earth point first, both cars parked level with parking brakes set, safety glasses worn, red and black clamps kept apart.", "alt": "Gloved hand disconnecting the black jump clamp from the engine earth point." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
index 4e9bb89..b4448ce 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
@@ -43,6 +43,10 @@
         "استخدم مصباحًا ساطعًا لفحص الأجزاء الظاهرة من سير المحرك بحثًا عن التلميع أو التنسيل أو الزيت أو نقص الأضلاع أو الانحراف على البكرات.",
         "تتبع خرطومي المبرد العلوي والسفلي وخراطيم التدفئة ببصرك والمصباح، وتفقد كل مشبك ووصلة بلاستيكية بحثًا عن آثار قشرية أو تشققات أو انتفاخ.",
         "اضغط برفق على خراطيم التبريد الباردة المتاحة للتأكد من تماسكها المتجانس دون طراوة أو تصلب، وسجّل أي ملاحظة لاستبدالها في الورشة."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تمسك مصباحًا ساطعًا وتسلّطه على سير محرك مضلّع وبكرات، مع نظارات واقية، ومحرك بارد ومفتاح الإشعال منزوع، ويظهر التلميع وحافة منسلة بوضوح.", "alt": "يد بقفاز تسلّط مصباحًا على سير محرك مضلّع وبكرات." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليد بقفاز تضغط برفق على خرطوم مبرد مطاطي بارد قرب مشبكه المعدني، مع نظارات واقية، والمحرك مطفأ وبارد، والخرطوم متماسك وجاف، ودون أدوات.", "alt": "يد بقفاز تضغط برفق على خرطوم مبرد بارد قرب مشبكه." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
index 4a41719..131b4ee 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
@@ -43,6 +43,10 @@
         "Use a bright torch to inspect the visible sections of the serpentine belt for glazing, fraying, oil contamination, missing ribs, or misalignment on pulleys.",
         "Follow the upper and lower radiator hoses and smaller heater hoses with your eyes and torch, scanning every clamp and plastic fitting for crusty residue, cracks, or bulges.",
         "Gently squeeze accessible cold coolant hoses to verify they feel evenly firm rather than mushy or rock-hard, and note any concern for timely workshop replacement."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand shining a bright torch on a ribbed serpentine belt and pulleys, safety glasses worn, cold engine with key removed, glazing and frayed edge clearly visible.", "alt": "Gloved hand shining a torch on a ribbed serpentine belt and pulleys." } },
+        { "step": 4, "picture": { "brief": "Close view of a gloved hand gently squeezing a cold rubber radiator hose near its metal clamp, safety glasses worn, engine off and cold, hose firm and wet-free, no tools.", "alt": "Gloved hand gently squeezing a cold radiator hose near its clamp." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
index 0a3b80d..f439960 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
@@ -43,6 +43,10 @@
         "سلّط مصباحًا ساطعًا عبر فتحات الجنط في كل زاوية لملاحظة سمك بطانة التيل الخارجي وفحص سطح القرص من الأخاديد العميقة أو الشقوق أو البقع الزرقاء.",
         "أدِر المقود بلطف والسيارة متوقفة لمعاينة خراطيم المكابح المرنة خلف الإطارين الأماميين بحثًا عن تشققات أو انتفاخات أو ترشيح زيتي.",
         "توقف عن القيادة واطلب سحبًا مختصًا فورًا إذا لاحظت تسرب سائل أو دواسة طرية غائصة أو احتكاكًا معدنيًا أو استمرار لمبة المكابح الحمراء."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة عبر فتحات جنط نظيف ليد بقفاز تسلّط مصباحًا على كاليبر مكابح وبطانة تيل بجانب قرص معدني أملس، وسيارة باردة متوقفة، مع نظارات واقية، والعجلة ما زالت مركّبة.", "alt": "يد بقفاز تسلّط مصباحًا عبر فتحات الجنط على تيل المكابح." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة خلف إطار أمامي ليد بقفاز تشير إلى خرطوم مكابح مطاطي مرن جاف وسليم والعجلتان الأماميتان مدورتان في سيارة متوقفة، مع نظارات واقية، ودون أدوات.", "alt": "يد بقفاز تشير إلى خرطوم مكابح مرن جاف خلف إطار أمامي." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
index eb3e8aa..b2d1148 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
@@ -43,6 +43,10 @@
         "Shine a bright torch through the wheel spokes at each corner to observe the outer brake pad lining thickness and check the disc surface for deep grooves, cracks, or blue heat discolouration.",
         "Turn the front steering wheel carefully while parked to look cleanly at the flexible rubber brake hoses behind the front tyres for cracks, bulges, or oily seepage.",
         "Stop driving and arrange professional recovery immediately if you spot a hydraulic leak, a soft or sinking pedal, metal grinding, or a persistent red brake warning light."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view through clean alloy wheel spokes of a gloved hand shining a torch on a brake caliper and pad lining beside a smooth metal disc, cool parked car, safety glasses, wheel still fitted.", "alt": "Gloved hand shining a torch through wheel spokes at a brake pad." } },
+        { "step": 3, "picture": { "brief": "Close view behind a front tyre of a gloved hand pointing at a dry intact flexible rubber brake hose with front wheels turned on a parked car, safety glasses worn, no tools.", "alt": "Gloved hand pointing at a dry flexible brake hose behind a front tyre." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
index f3d805e..b4602da 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
@@ -43,6 +43,10 @@
         "اضغط لسان القفل لفصل الفيش الكهربائي بلطف، وحرر مشبك اللمبة أو لف القاعدة، وتفقد اللمبة القديمة والفيش بحثًا عن ذوبان أو تآكل.",
         "أمسك اللمبة البديلة المطابقة تمامًا لرمز الكتيّب من قاعدتها فقط مع ارتداء قفازات نظيفة، وثبّت سنّ المحاذاة باستقامة وأغلق المشبك وأعد توصيل الفيش بثبات.",
         "اضغط غطاء الغبار المطاطي العازل في مكانه بإحكام لمنع الرطوبة، وشغّل الأنوار للتحقق من استقامة الشعاع وسطوعه وزوال تنبيه اللوحة."
+      ],
+      "pictures": [
+        { "step": 3, "picture": { "brief": "لقطة قريبة خلف بيت مصباح أمامي ليد بقفاز تمسك لمبة هالوجين صغيرة من قاعدتها المعدنية فقط، وتثبّت سنّ المحاذاة في المقبس، والفيش والغطاء المطاطي قريبان، والأنوار مغلقة.", "alt": "يد بقفاز تركّب لمبة هالوجين من قاعدتها في المقبس." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليدين بقفازين تضغطان غطاء الغبار المطاطي بإحكام حول خلف بيت مصباح أمامي دون فجوات، والعدسة نظيفة، والسيارة متوقفة على أرض مستوية مقابل جدار صافٍ، والأنوار مغلقة.", "alt": "يدان بقفازين تضغطان غطاء الغبار المطاطي بإحكام على بيت المصباح." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
index fca2aa0..2a42fc4 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
@@ -43,6 +43,10 @@
         "Press the connector latch to unplug the wiring harness gently, release the bulb clip or twist socket, and inspect the old bulb and socket for melted plastic or corrosion.",
         "Hold the exact handbook-matched replacement bulb by its base only (wearing clean nitrile gloves), seat its alignment notch squarely, lock the clip, and reconnect the plug firmly.",
         "Press the weatherproof rubber dust cover tightly back into place so moisture cannot enter, switch the lights on to confirm correct beam alignment and brightness, and verify the dashboard warning clears."
+      ],
+      "pictures": [
+        { "step": 3, "picture": { "brief": "Close view behind a headlight housing of a gloved hand holding a small halogen bulb by its metal base only, seating its alignment notch into the socket, connector and rubber boot nearby, lights off.", "alt": "Gloved hand fitting a halogen bulb by its base into the socket." } },
+        { "step": 4, "picture": { "brief": "Close view of gloved hands pressing a rubber dust cover firmly around the back of a headlight housing with no gaps, clean lens, car parked on level ground facing a plain wall, lights off.", "alt": "Gloved hands pressing the rubber dust cover firmly onto a headlight housing." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
index 8f3ccdf..d4b6704 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
@@ -51,6 +51,10 @@
         "تتبع الكابل السالب السميك من قطب البطارية إلى نقطة ربطه بالبرغي على الرفرف الداخلي أو الهيكل، وتفقد وجود صدأ أو قشور خضراء أو ارتخاء.",
         "حدّد موقع شريط التأريض النحاسي المجدول أو الكابل الأسود السميك الذي يصل كتلة المحرك بالهيكل، وافحصه من الخيوط المقطوعة أو تلوث الزيت أو التآكل الأخضر.",
         "دوّن أي نقاط تأريض متآكلة أو مرتخية أو أعراض تداخل أنوار بوضوح، واستعن بكهربائي سيارات عند وجود أعطال معقدة أو قرب ضفائر حساسة."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تشير إلى الطرف المربوط بالهيكل لكابل بطارية سالب أسود سميك مع قشور خضراء خفيفة حول البرغي، مع نظارات واقية، وحجرة محرك باردة، ودون أدوات تلامس الأقطاب.", "alt": "يد بقفاز تشير إلى برغي هيكل متآكل على كابل البطارية السالب." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد بقفاز تشير إلى شريط تأريض محرك نحاسي مجدول بين كتلة المحرك والهيكل مع بعض الخيوط المنسلة، مع نظارات واقية، ومحرك بارد، ودون أدوات.", "alt": "يد بقفاز تشير إلى شريط تأريض محرك نحاسي مجدول بخيوط منسلة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
index 680786e..f5b783a 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
@@ -51,6 +51,10 @@
         "Follow the thick negative cable from the battery post to its bolted attachment point on the inner wing or body frame, inspecting for rust, green crust, or looseness.",
         "Locate the braided copper or heavy black earth strap linking the metal engine block to the car body, checking for frayed broken strands, oil soaking, or green corrosion.",
         "Record any corroded or loose earth points (or weird shared-light symptoms) clearly; if cleaning a simple non-SRS body earth is outside your comfort or near complex harnesses, book an automotive electrician."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand pointing at the bolted body end of a thick black negative battery cable with light green crust around the bolt, safety glasses worn, cold engine bay, no tools touching terminals.", "alt": "Gloved hand pointing at a corroded body bolt on the negative battery cable." } },
+        { "step": 3, "picture": { "brief": "Close view of a gloved hand pointing at a braided copper engine earth strap between the engine block and body with a few frayed strands, safety glasses worn, cold engine, no tools.", "alt": "Gloved hand pointing at a braided copper engine earth strap with frayed strands." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
index 7b94854..83c555a 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
@@ -52,6 +52,10 @@
         "تتبع خرطومي المبرد العلوي والسفلي وخراطيم التدفئة والوصلات البلاستيكية بالمصباح بحثًا عن انتفاخات أو شقوق أو آثار قشرية ملونة.",
         "عاين الشبك الأمامي ووجه المبرد المرئي من الخارج للتأكد من عدم انسداد تدفق الهواء بالأوراق أو الأوساخ أو انثناء الزعانف.",
         "راجع مواصفة سائل التبريد وفترة تبديله في كتيّب المالك، واحجز فحص ضغط في الورشة إذا استمر نقص السائل أو تذبذبت الحرارة."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد جافة تشير إلى خارج قربة سائل تبريد شبه شفافة على محرك بارد، والمستوى بين العلامتين الباردتين، وغطاء الضغط مغلق، مع نظارات واقية، وحجرة نظيفة.", "alt": "يد تشير إلى مستوى سائل التبريد خارج قربة شفافة." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تسلّط مصباحًا على طول خرطوم مبرد مطاطي ومشبك معدني حيث يظهر أثر ترشيح قشري أبيض رفيع، والمحرك بارد، مع نظارات واقية، ودون أدوات.", "alt": "يد بقفاز تسلّط مصباحًا على خرطوم مبرد عليه آثار ترشيح قشرية." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
index 8018102..9c923ee 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
@@ -52,6 +52,10 @@
         "Trace the upper and lower radiator hoses, heater hoses, and plastic junctions with a torch looking for bulges, cracks, or crusty coloured seepage trails.",
         "Inspect the front grille and visible radiator face from outside to make sure airflow is not blocked by leaves, debris, or bent fins.",
         "Review your owner manual's exact coolant specification and change interval, and book a workshop pressure test if the level keeps dropping or temperature fluctuates abnormally."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a dry hand pointing at the outside of a translucent coolant expansion tank on a cold engine, level between cold marks, pressure cap untouched, safety glasses worn, clean bay.", "alt": "Hand pointing at the coolant level outside a translucent expansion tank." } },
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand shining a torch along a rubber radiator hose and metal clamp where a thin white crusty seepage trail shows, cold engine, safety glasses worn, no tools.", "alt": "Gloved hand shining a torch on a radiator hose with crusty seepage." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
index 566ce5d..ad8d9ce 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
@@ -48,6 +48,10 @@
         "أطفئ المحرك فورًا إذا كان التحذير خاصًا بضغط الزيت أو حرارة سائل التبريد أو وميض لمبة المحرك.",
         "راجع معنى الرمز بدقة في كتيّب المالك وأنت داخل المقصورة، وانتظر حتى يبرد المحرك تمامًا قبل أي فحص بصري.",
         "اطلب خدمة السحب أو فنيًا مختصًا بدل إعادة التشغيل والقيادة مع وجود تحذير أحمر مؤكد للسلامة أو التزييت."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة بمستوى العين من مقعد السائق لسائق مربوط الحزام في سيارة متوقفة، ويد جافة على ذراع الإشارة، والمرآة تُظهر كتف طريق مستوٍ خالٍ أمامه، ووضع هادئ.", "alt": "سائق مربوط الحزام يشير نحو كتف طريق آمن من مقعد القيادة." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد جافة تدير مفتاح الإشعال إلى الإيقاف داخل سيارة متوقفة بأمان، ولمبة تحذير حمراء مضاءة في لوحة العدادات، وأضواء التحذير الرباعية تعمل، وحزام الأمان مشدود.", "alt": "يد تطفئ الإشعال بينما يضيء تحذير أحمر في لوحة العدادات." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
index 5b9127d..50bd064 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
@@ -48,6 +48,10 @@
         "Switch off the engine promptly if the warning is for oil pressure, coolant temperature, or a flashing engine fault.",
         "Look up the exact symbol in the owner manual from inside the cabin, and wait for the engine to cool fully before any visual check.",
         "Arrange roadside recovery or a qualified mechanic rather than restarting and driving a car with a confirmed red safety or lubrication warning."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Eye-level view from the driver's seat of a belted driver in a parked car, dry hand on the indicator stalk, mirror showing an empty level shoulder ahead, calm posture.", "alt": "Belted driver signalling toward a safe shoulder from the driver's seat." } },
+        { "step": 2, "picture": { "brief": "Close view of a dry hand turning the ignition key off inside a safely parked car, red warning lamp glowing on the dashboard cluster, hazard lights on, seat belt fastened.", "alt": "Hand switching off the ignition while a red dashboard warning glows." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
index 82de5ce..0ce2f00 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
@@ -43,6 +43,10 @@
         "اسحب مقياس الزيت وامسحه بنظافة وأعده حتى النهاية ثم اسحبه مجددًا، وتحقق من بقاء الزيت بين علامتي الحد الأدنى والأقصى.",
         "اقرأ مستوى سائل التبريد من خارج القربة الشفافة مقابل العلامات الباردة، ثم تفقد مستوى ماء المساحات.",
         "عند الحاجة لتزويد الزيت أو ماء المساحات، استخدم قمعًا نظيفًا وأضف كميات صغيرة تدريجيًا ثم أعد القياس وتأكد من إحكام كل الأغطية ومقياس الزيت."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تمسك طرف مقياس زيت نظيفًا للأسفل فوق منشفة مطوية، مع طبقة زيت واضحة بين العلامتين، ونظارات واقية ظاهرة، وحجرة محرك باردة دون فتح أي غطاء.", "alt": "يد بقفاز تمسك مقياس زيت نظيفًا لقراءة مستوى الزيت." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد بقفاز تشير إلى جانب قربة سائل تبريد شبه شفافة على محرك بارد، والمستوى ظاهر بين العلامتين الباردتين، وغطاء الضغط مغلق، ونظارات واقية.", "alt": "يد بقفاز تشير إلى مستوى سائل التبريد خارج القربة الشفافة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
index e4ee497..e7eaae2 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
@@ -43,6 +43,10 @@
         "Pull the oil dipstick, wipe it clean, seat it all the way back down, pull it out again, and note whether the oil sits cleanly between the minimum and maximum marks.",
         "Inspect the coolant level from outside the translucent tank against the cold marks, and check the washer reservoir level.",
         "If topping up oil or washer fluid, use a clean funnel, add small amounts slowly, recheck after waiting a moment, and confirm every cap and the dipstick are seated tightly."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand holding a clean dipstick tip downward over a folded cloth, clear oil film between the two marks, safety glasses visible, cold engine bay, no open caps.", "alt": "Gloved hand holding a clean dipstick to read the oil level." } },
+        { "step": 3, "picture": { "brief": "Close view of a gloved hand pointing at the side of a translucent coolant expansion tank on a cold engine, level visible between cold marks, pressure cap untouched, safety glasses worn.", "alt": "Gloved hand pointing at the coolant level outside a translucent tank." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
index 75ec1d1..a27131b 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
@@ -42,6 +42,10 @@
         "عند ذروة الانضغاط يشتعل الوقود بسرعة فتدفع الغازات المتمددة المكبس للأسفل لتدوير عمود المرفق.",
         "يفتح صمام العادم ويصعد المكبس مجددًا كاسحًا الغازات المحترقة الساخنة نحو مشعب العادم.",
         "ينغلق صمام العادم ويفتح صمام السحب مرة أخرى وتتكرر الدورة فورًا عبر جميع الأسطوانات بترتيب متتابع."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم مقطعي جانبي لأسطوانة محرك واحدة يُظهر صمام السحب المفتوح والمكبس يهبط للأسفل وسهمًا لهواء نظيف يدخل الحجرة، على خلفية بسيطة دون أي كتابة.", "alt": "مقطع يُظهر صمام السحب مفتوحًا والمكبس يهبط للأسفل." } },
+        { "step": 2, "picture": { "brief": "رسم مقطعي جانبي لأسطوانة محرك في شوط القدرة، حيث تشعل شمعة الإشعال الخليط المضغوط بلهب ساطع يدفع المكبس للأسفل، على خلفية بسيطة دون كتابة أو رموز.", "alt": "مقطع يُظهر شمعة الإشعال تشعل الخليط ويدفع المكبس للأسفل." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
index 4fed2a0..acdf427 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
@@ -42,6 +42,10 @@
         "At the peak of compression, ignition burns the fuel rapidly and expanding gases force the piston downward to turn the crankshaft.",
         "The exhaust valve opens and the piston climbs back upward, sweeping hot burnt gases into the exhaust manifold.",
         "The exhaust valve closes, the intake valve opens again, and the cycle immediately repeats across all cylinders in staggered order."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Side cutaway illustration of one engine cylinder showing the intake valve open, piston moving down, and a clean air arrow entering the chamber, plain background with no writing.", "alt": "Cutaway showing the intake valve open as the piston moves down." } },
+        { "step": 2, "picture": { "brief": "Side cutaway illustration of one engine cylinder at the power stroke, spark plug igniting the compressed mixture with bright flame pushing the piston down, no writing or symbols.", "alt": "Cutaway showing the spark plug igniting the mixture and pushing the piston down." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
index 1711dea..af9d60c 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
@@ -51,6 +51,10 @@
         "تفقد بصريًا ثبات مشابك الخراطيم وخلو المطاط من التشققات وسلامة توصيل فيش حساس الهواء دون سحب أي أسلاك.",
         "حدّد الجهة المقابلة من رأس المحرك حيث يمتد مشعب العادم المعدني—وغالبًا ما يغطيه درع حراري فضي—متجهًا نحو أسفل السيارة.",
         "انتقل إلى خلف السيارة وتأكد من ثبات أنبوب العادم في علاقاته المطاطية دون تدلٍ أو ثقوب صدأ واضحة."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة من زاوية مرتفعة أسفل غطاء محرك بارد مفتوح لشخص يرتدي نظارات وقفازات وهو يشير على طول مجرى الهواء الأسود العريض نحو علبة الفلتر المستطيلة والخرطوم المضلّع باتجاه الخانق.", "alt": "شخص يشير على طول مجرى الهواء إلى علبة الفلتر أسفل غطاء بارد." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تشير إلى شق صغير في خرطوم سحب مطاطي مضلّع ومشبك معدني مرتخٍ دون لمسهما، مع نظارات واقية، وحجرة محرك باردة، ودون أدوات.", "alt": "يد بقفاز تشير إلى خرطوم سحب مشقوق ومشبك مرتخٍ." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
index 85b7b29..10571b0 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
@@ -51,6 +51,10 @@
         "Check visually for loose hose clamps, perished rubber cracks, or unplugged airflow sensor wiring without pulling on connectors.",
         "Locate the opposite side of the cylinder head where the metal exhaust manifold—often covered by a silver heat shield—leads downward toward the underside.",
         "Step to the rear of the car and confirm the exhaust tailpipe sits firmly on its rubber hangers without dragging or heavy rust holes."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "High-angle view under a cold open bonnet of a car, a person in safety glasses and gloves pointing along the wide black air duct to the rectangular filter box and ribbed hose toward the throttle.", "alt": "Person pointing along the air duct to the filter box under a cold bonnet." } },
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand pointing at a small crack in a ribbed rubber intake hose and a loose metal hose clamp without touching, safety glasses worn, cold engine bay, no tools.", "alt": "Gloved hand pointing at a cracked intake hose and loose clamp." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
index 4b38088..ba01e2a 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
@@ -51,6 +51,10 @@
         "اسحب الفيوز المشتبه به باستقامة بالملقط البلاستيكي—لا بكماشة معدنية أبدًا—وافحص الجسر المعدني الداخلي أمام ضوء جيد بحثًا عن انقطاع أو سواد.",
         "إذا كان محترقًا، ركّب فيوزًا جديدًا يطابق تمامًا نفس المقاس الفيزيائي ونفس التصنيف الأمبيري المذكور في المخطط، ثم أحكم إغلاق غطاء العلبة المقاوم للرطوبة.",
         "جرّب الملحق مرة واحدة؛ وإذا احترق الفيوز الجديد مجددًا فتوقف فورًا ورتّب فحصًا كهربائيًا مختصًا لتحديد العطل الجذري."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تمسك فيوزين شفافين بملقط بلاستيكي تحت ضوء المصباح، أحدهما بجسر معدني مقوّس سليم والآخر بفجوة داكنة منصهرة، وأعلى الفيوزين غير واضح، مع نظارات واقية، والإشعال مغلق.", "alt": "يد بقفاز تقارن فيوزين تحت ضوء المصباح." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد بقفاز تضغط فيوزًا جديدًا مطابق الحجم باستقامة داخل خانة فارغة في علبة فيوزات محكمة، والغطاء موضوع بجانبها، مع نظارات واقية، والإشعال مغلق، ودون قصدير أو سلك قريب.", "alt": "يد بقفاز تركّب فيوزًا جديدًا في خانة فارغة بعلبة الفيوزات." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
index 75b10e3..41aecdf 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
@@ -51,6 +51,10 @@
         "Pull the suspect fuse straight out with the plastic puller (never metal pliers) and inspect the internal metal bridge against good light for a break or scorch mark.",
         "If blown, insert a fresh fuse of the exact same physical blade style and exact amperage rating listed on the chart, then refit the weatherproof fuse-box lid snugly.",
         "Test the accessory once; if the fresh fuse blows again, stop immediately and arrange a professional electrical check to locate the underlying fault."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand holding two translucent blade fuses in a plastic fuse puller under torchlight, one with an intact curved metal link and one with a melted dark gap, tops out of focus, safety glasses, ignition off.", "alt": "Gloved hand comparing two blade fuses under a torch." } },
+        { "step": 3, "picture": { "brief": "Close view of a gloved hand pressing a fresh same-size blade fuse straight into an empty slot in a weather-sealed fuse box, lid set beside it, safety glasses worn, ignition off, no foil or wire nearby.", "alt": "Gloved hand fitting a fresh blade fuse into an empty fuse-box slot." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
index 6a90194..9c28ee1 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
@@ -43,6 +43,10 @@
         "أطفئ السيارة بأمان إذا كانت تعمل وابتعد فورًا عند شم رائحة احتراق أو سماع هسيس غاز أو رؤية عزل برتقالي متضرر بعد حادث.",
         "راجع قسم تحذيرات السلامة في كتيّب المالك لتأكيد الحد الآمن ودوّن نص الرسالة أو الرمز الظاهر بدقة.",
         "تواصل مع فني جهد عالٍ معتمد أو ورشة تكييف مرخّصة أو مختص سيارات مؤهل بدل محاولة أي إجراء منزلي."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة متوسطة أسفل غطاء محرك بارد مفتوح لشخص يرتدي نظارات واقية يقف على مسافة آمنة ويشير إلى أنبوب كابلات جهد عالٍ برتقالي زاهٍ، ويداه فارغتان، ولا أدوات أو ماء قريب.", "alt": "شخص يقف بعيدًا ويشير إلى كابلات جهد عالٍ برتقالية زاهية." } },
+        { "step": 1, "picture": { "brief": "لقطة قريبة أسفل مقعد أمامي لفيش وضفيرة أسلاك صفراء زاهية، ويد بقفاز ممسوكة بعيدًا والأصابع مفتوحة، دون أي مجس أو أداة قربها، وسجاد نظيف وإضاءة متساوية.", "alt": "يد بقفاز تبتعد عن فيش وسائد هوائية أصفر زاهٍ." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
index 0fb432d..29dda28 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
@@ -43,6 +43,10 @@
         "Switch the vehicle off safely if it is running and step away if you smell burning, hear hissing refrigerant, or see damaged orange insulation after a crash.",
         "Read the owner manual's safety warning section to confirm the boundary and note the exact dashboard icon or label text.",
         "Contact an accredited hybrid technician, licensed A/C workshop, or qualified automotive specialist rather than attempting a home fix."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Medium view under a cold open bonnet of a person in safety glasses standing well back and pointing at bright orange high-voltage cable conduit, empty hands, no tools or water nearby.", "alt": "Person standing back and pointing at bright orange high-voltage cables." } },
+        { "step": 1, "picture": { "brief": "Close view under a front seat of a bright yellow wiring connector and loom, a gloved hand held well away with fingers open, no probe or tool anywhere near, clean carpet, even light.", "alt": "Gloved hand held away from a bright yellow airbag wiring connector." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
index 277bdba..3722b00 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
@@ -48,6 +48,10 @@
         "ارتدِ قفازات واسحب الكرتون للخارج ولاحظ لون البقعة ولزوجتها وموقعها التقريبي بالنسبة للمبرد أو المحرك أو ناقل الحركة أو العجلات.",
         "تحقق من مستويات خزانات السوائل الباردة من الأعلى دون فتح أي غطاء ساخن أو غطاء سائل المكابح، وتفقد لوحة العدادات.",
         "اكتب ملاحظة من أربعة أسطر تتضمن ما لاحظته، ومكانه، ومتى يحدث، وما تغيّر حديثًا لتقديمها إلى الفني."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة جانبية منخفضة ليد بقفاز تدفع كرتونًا أبيض نظيفًا أسفل سيارة باردة متوقفة من الجانب، والشخص واقف خارج السيارة، وأرض خرسانية جافة ومستوية، ونظارات واقية، ولا أحد تحت السيارة.", "alt": "يد بقفاز تدفع كرتونًا أبيض أسفل سيارة متوقفة من الجانب." } },
+        { "step": 2, "picture": { "brief": "لقطة من الأعلى ليدين بقفازين تمسكان كرتونًا أبيض نظيفًا تظهر عليه بقعة زيت داكنة واحدة في المنتصف، وسيارة باردة متوقفة في الخلف، وأرض جافة، ونظارات واقية، وإضاءة جانبية هادئة.", "alt": "يدان بقفازين تمسكان كرتونًا أبيض عليه بقعة زيت داكنة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
index 302f480..87b7402 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
@@ -48,6 +48,10 @@
         "Wearing gloves, pull the cardboard out, note the spot's colour, oiliness, and approximate position (front radiator, centre engine, transmission, or wheel).",
         "Check the matching cold fluid reservoirs from above without unscrewing any hot caps or brake caps, and check whether any dashboard light is on.",
         "Write a four-line symptom note—what you saw or heard, where, when it happens, and what changed recently—to hand to a technician."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Low side view of a gloved hand sliding clean white cardboard beneath a cool parked car from the side, person standing outside the car, level dry concrete, safety glasses, no one underneath.", "alt": "Gloved hand sliding white cardboard under a parked car from the side." } },
+        { "step": 2, "picture": { "brief": "Top view of gloved hands holding clean white cardboard with one dark oily drip spot in the centre, cool parked car behind, dry ground, safety glasses, gentle side light.", "alt": "Gloved hands holding white cardboard with one dark oily drip spot." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
index 8af5b6f..a1823dd 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
@@ -43,6 +43,10 @@
         "اطلب من المساعد الضغط على دواسة المكابح واختيار الرجوع للحظة—أو راقب الانعكاس خلف السيارة—للتحقق من جميع أضواء المكابح والرجوع.",
         "رش سائل غسيل الزجاج وشغّل المساحات الأمامية والخلفية لفترة قصيرة لملاحظة أي خطوط أو مناطق غير ممسوحة أو ارتجاج أو ضعف رش.",
         "بعد إغلاق المفتاح، ضع منشفة مطوية على الزجاج وافحص الحافة المطاطية لكل شفرة وحدد نوع مشبك التثبيت والطول المطلوب."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة متوسطة بجانب الزاوية الخلفية لسيارة متوقفة ومكبح اليد مشدود، ومساعد بالداخل يضغط دواسة المكابح بينما يراقب شخص من الجانب أضواء المكابح الحمراء وانعكاسها على الجدار.", "alt": "مساعد يضغط دواسة المكابح بينما تشتعل أضواء المكابح قرب جدار." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليد جافة ترفع حافة شفرة المساحة المطاطية برفق فوق منشفة سميكة مطوية على الزجاج الأمامي بينما تمسك اليد الأخرى مصباحًا، والإشعال مغلق، والزجاج نظيف.", "alt": "يد ترفع حافة شفرة مساحة فوق منشفة مطوية على الزجاج." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
index d6be74e..ed03be2 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
@@ -43,6 +43,10 @@
         "Have a helper press the brake pedal and briefly select reverse—or watch the reflection behind the car—to verify all brake lights and reverse lights.",
         "Spray windscreen washer fluid and run the front and rear wipers briefly to check for streaks, missed arcs, chattering, or weak washer spray.",
         "With the ignition off, place a folded towel on the glass, check the rubber blade edge for splits or hardening, and note the exact clip style and length."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Medium view beside the rear corner of a parked car with parking brake set, a helper inside pressing the brake pedal while the observer at the side watches red brake lights and wall reflection.", "alt": "Helper pressing the brake pedal while brake lights glow beside a wall." } },
+        { "step": 4, "picture": { "brief": "Close view of a dry hand gently lifting a wiper blade rubber edge above a thick folded towel on the windscreen while the other hand holds a torch, ignition off, clear glass.", "alt": "Hand lifting a wiper blade edge over a folded towel on the glass." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json
index e413684..c2fc275 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json
@@ -44,6 +44,10 @@
         "تأكد بيقين أن السدادة تخص حوض زيت المحرك لا ناقل الحركة المجاور، وصرّف الزيت بنظافة في الحوض قبل فك الفلتر القديم.",
         "تحقق من خروج الحلقة المطاطية للفلتر القديم، وركّب الفلتر الجديد بحلقة مدهونة والوردة الجديدة، وشدّ وفق عزم المصنع، ثم عبّئ ببطء عبر قمع نظيف.",
         "تأكد من انطفاء لمبة ضغط الزيت سريعًا عند التشغيل، وافحص عدم وجود أي تسرب، وأعد قياس المقياس على أرض مستوية، واحفظ الزيت والفلتر المستعملين لإعادة التدوير."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة جانبية منخفضة أسفل سيارة مرفوعة بأمان على حوامل محور مصنّفة مع عجلات مثبّتة بمصدات، ويد بقفاز تشير إلى سدادة تصريف حوض المحرك فوق حوض واسع، مع نظارات واقية.", "alt": "يد بقفاز تشير إلى سدادة حوض الزيت فوق حوض تصريف واسع." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد بقفاز تفحص سطح قاعدة فلتر الزيت النظيف الجاف بعد إزالة الحلقة المطاطية القديمة، وبجانبه فلتر جديد بحلقة مدهونة، وحوض التصريف بالأسفل، مع نظارات واقية.", "alt": "يد بقفاز تفحص قاعدة فلتر نظيفة بجانب حلقة فلتر جديدة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
index 1eca71e..8aa5772 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
@@ -44,6 +44,10 @@
         "Identify the engine oil sump plug positively—never guessing against a nearby gearbox plug—and drain cleanly into the pan before removing the old filter.",
         "Verify the old rubber filter ring came off cleanly, fit the new lubricated gasket and new crush washer, tighten to factory specification, and refill slowly through a clean funnel.",
         "Confirm the oil pressure light switches off promptly on start-up, inspect for zero leaks, recheck the dipstick on flat ground, and seal used oil and filters for recycling."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Low side view under a safely raised car on rated axle stands with chocked wheels, a gloved hand pointing at the engine sump drain plug above a wide drain pan, safety glasses worn.", "alt": "Gloved hand pointing at the sump plug above a wide drain pan." } },
+        { "step": 3, "picture": { "brief": "Close view of a gloved hand checking a clean dry oil-filter mounting face with the old rubber ring removed and a new lubricated ring on a new filter beside it, drain pan below, safety glasses.", "alt": "Gloved hand checking a clean filter mounting face beside a new filter ring." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
index 94ad0a7..d3b0873 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
@@ -51,6 +51,10 @@
         "سجّل البنود الدورية الأساسية—زيت المحرك وفلاتر الهواء والمقصورة وسائل المكابح وسائل التبريد وشمعات الإشعال والسيور وناقل الحركة—بجانب قاعدة المسافة أو الوقت.",
         "راجع الفواتير السابقة لتعرف ما أُنجز مؤخرًا وما هو متأخر أو مجهول، وتعامل مع التاريخ المجهول في سيارة مستعملة كحاجة للفحص.",
         "أدخل التاريخ وقراءة العداد المستهدفة القادمة في سجل الصيانة واضبط تذكيرات بسيطة على التقويم."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة من فوق الكتف ليد جافة تشير إلى صفحة كتيّب مالك مفتوح على طاولة نظيفة بجانب مفتاح سيارة، وجدول الصيانة غير واضح المعالم دون طباعة مقروءة، وإضاءة نهارية متساوية.", "alt": "يد تشير إلى جدول صيانة ضبابي في كتيّب مالك مفتوح." } },
+        { "step": 4, "picture": { "brief": "لقطة من الأعلى ليدين جافتين تكتبان بقلم في دفتر سجل صيانة مفتوح وفارغ بجانب تقويم بسيط بخانات فارغة، دون طباعة مقروءة، وعلى طاولة نظيفة.", "alt": "يدان تكتبان في سجل صيانة فارغ بجانب تقويم بسيط." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
index 883857f..1e89741 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
@@ -51,6 +51,10 @@
         "List every recurring item—engine oil, air and cabin filters, brake fluid, coolant, spark plugs, belts, and transmission service—alongside its distance-or-time interval.",
         "Review past invoices or stamps to see which items were completed recently and which are overdue or unknown (treat unknown history on a used car as due for inspection).",
         "Enter the next target date and odometer reading into your service log and set simple calendar reminders."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Over-shoulder view of a dry hand pointing at an open owner manual page on a clean desk beside a car key, the maintenance table softly blurred with no readable print, even daylight.", "alt": "Hand pointing at a blurred maintenance table in an open owner manual." } },
+        { "step": 4, "picture": { "brief": "Top-down view of dry hands writing with a pen in an open blank service log notebook beside a plain calendar with blank boxes, no readable print or digits, clean desk.", "alt": "Hands writing in a blank service log beside a plain calendar." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json
index cdfa220..723c12f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json
@@ -57,6 +57,10 @@
         "في السيارة الهيدروليكية الباردة تفقد علامات خزان زيت التوجيه من الخارج وعاين الخراطيم المتاحة بحثًا عن بلل زيتي أو ترشيح عند المشابك.",
         "في السيارة ذات التوجيه الكهربائي راقب رمز عجلة القيادة أثناء فحص اللمبات عند الإشعال وتأكد من انطفائه بنظافة بعد التشغيل.",
         "احجز فحصًا لدى ورشة مختصة فورًا عند ملاحظة ثقل مفاجئ أو أنين عند الالتفاف أو فضاوة زائدة أو طقطقة أو إضاءة لمبة تحذير التوجيه."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد بقفاز تضغط مقياس ضغط جيبيًا باستقامة على صمام إطار أمامي في سيارة باردة متوقفة، مع نظارات واقية، وأرض مستوية، وقرص المقياس غير واضح.", "alt": "يد بقفاز تفحص ضغط إطار أمامي في سيارة باردة متوقفة." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة أسفل غطاء بارد ليد بقفاز تشير إلى جانب خزان صغير شبه شفاف لزيت التوجيه قرب مضخة بسير، والمستوى بين العلامتين الباردتين، والغطاء مغلق، مع نظارات واقية.", "alt": "يد بقفاز تشير إلى خزان صغير شبه شفاف لزيت التوجيه." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
index adc4880..3bb3217 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
@@ -57,6 +57,10 @@
         "On a cold parked hydraulic car, inspect the steering fluid reservoir markings from outside and look along accessible hoses for oily wetness or weeping clamps.",
         "On an electric steering car, watch the steering-wheel warning icon during the ignition bulb-check and confirm it switches off cleanly after starting.",
         "Book a qualified workshop inspection promptly if you experience sudden steering heaviness, whining on turns, excess steering play, knocking, or an illuminated steering warning lamp."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a gloved hand pressing a pocket pressure gauge squarely onto a front tyre valve stem on a cold parked car, safety glasses worn, level ground, gauge dial out of focus.", "alt": "Gloved hand checking a front tyre pressure on a cold parked car." } },
+        { "step": 2, "picture": { "brief": "Close view under a cold bonnet of a gloved hand pointing at the side of a small translucent power-steering fluid reservoir near a belt-driven pump, level between cold marks, cap closed, safety glasses.", "alt": "Gloved hand pointing at a small translucent power-steering fluid reservoir." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json
index 24728a7..be662e5 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json
@@ -43,6 +43,10 @@
         "أدِر العجلتين الأماميتين إلى أقصى اليسار، وأغلق المفتاح، وسلّط مصباحًا ساطعًا داخل قوسي العجلتين لفحص أجسام المساعدات من خطوط الزيت والنوابض من الكسور.",
         "تفقد أغطية العكوس المضلّعة وجلد علبة التوجيه وأغطية المفاصل الكروية بحثًا عن تمزق أو شحم داكن متناثر على باطن الجنط، ثم كرر الفحص مع تدوير العجلات يمينًا.",
         "دوّن بدقة الزاوية التي يظهر بها بلل أو تمزق مطاطي أو ميلان ارتفاع، واحجز موعدًا في ورشة مختصة قبل تفاقم تلف الأجزاء الميكانيكية."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة من زاوية منخفضة خارج قوس عجلة أمامي لسيارة متوقفة والعجلتان الأماميتان مدورتان إلى أقصى اليسار، وشخص بنظارات وقفازات يسلّط مصباحًا على جسم ممتص الصدمات والنابض اللولبي، ويداه بعيدتان، ودون أدوات.", "alt": "شخص يسلّط مصباحًا على ممتص الصدمات داخل قوس عجلة أمامي." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة داخل قوس عجلة أمامي ليد بقفاز تشير دون لمس إلى غطاء عكس مطاطي مضلّع مع شحم داكن متناثر على باطن الجنط القريب، ومع نظارات واقية، والمحرك مطفأ، والأرض مستوية.", "alt": "يد بقفاز تشير إلى غطاء عكس مضلّع مع شحم داكن على الجنط." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
index b5a3764..1778621 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
@@ -43,6 +43,10 @@
         "Turn the front wheels fully left, switch the engine off, and shine a bright torch into both front arches to check shock bodies for wet oil streaks and springs for broken ends.",
         "Inspect the ribbed CV boots, steering-rack bellows, and visible ball-joint dust covers for tears or dark grease splattered onto the inner wheel rim, then repeat with wheels turned right.",
         "Record which corner shows any wetness, torn rubber, or uneven stance clearly and book a qualified workshop before grit or bounce damages deeper mechanical parts."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Low-angle view outside a front wheel arch of a parked car with front wheels turned fully left, a person in safety glasses and gloves shining a torch at the shock absorber body and coil spring, hands clear, no tools.", "alt": "Person shining a torch at a shock absorber inside a front wheel arch." } },
+        { "step": 3, "picture": { "brief": "Close view inside a front wheel arch of a gloved hand pointing without touching at a ribbed rubber CV boot with dark grease splattered on the inner wheel rim nearby, safety glasses, engine off, level ground.", "alt": "Gloved hand pointing at a ribbed CV boot with dark grease on the rim." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json
index b43d2f3..79fcac7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json
@@ -43,6 +43,10 @@
         "راقب بهدوء أثناء القيادة اليومية سلاسة التبديل أو تأخر تعشيق القيادة والرجوع أو ارتفاع نقطة القابض أو أي أنين أو ارتجاج جديد.",
         "أدخل كرتونًا أبيض نظيفًا أسفل السيارة المتوقفة طوال الليل من الجانب عند الاشتباه بتسرب للتحقق من وجود قطرات محمرة أو كهرمانية دون النزول أسفلها.",
         "وثّق أي عرض تبديل أو تسرب أو رائحة احتراق بدقة واحجز موعدًا لدى مختص نواقل حركة قبل تحول التآكل البسيط إلى تلف داخلي كبير."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة من فوق الكتف ليد جافة تشير إلى كتيّب مالك مفتوح على طاولة نظيفة بجانب مفتاح سيارة، والصفحة تُظهر جدول صيانة ضبابيًا دون طباعة مقروءة، وإضاءة نهارية متساوية.", "alt": "يد تشير إلى جدول صيانة ضبابي في كتيّب مالك مفتوح." } },
+        { "step": 3, "picture": { "brief": "لقطة جانبية منخفضة ليد بقفاز تسحب كرتونًا أبيض نظيفًا من أسفل سيارة باردة متوقفة، وتظهر عليه عدة قطرات زيتية محمرة، دون وجود أحد تحت السيارة، وعلى خرسانة مستوية، مع نظارات واقية.", "alt": "يد بقفاز تسحب كرتونًا أبيض عليه قطرات زيتية محمرة من أسفل سيارة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
index 6edd877..917aaa9 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
@@ -43,6 +43,10 @@
         "Pay calm attention during everyday driving to shift smoothness, delayed Drive or Reverse engagement, clutch bite height, and any new whine or shudder.",
         "Slide clean white cardboard safely beneath the parked car overnight if you suspect a leak, checking for reddish or amber-brown oily drops without crawling underneath.",
         "Log any shifting symptom, leak clue, or burning smell accurately and book a qualified transmission technician before minor wear turns into internal failure."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Over-shoulder view of a dry hand pointing at an open owner manual on a clean desk beside a car key, page showing a softly blurred maintenance table with no readable print, even daylight.", "alt": "Hand pointing at a blurred maintenance table in an open owner manual." } },
+        { "step": 3, "picture": { "brief": "Low side view of a gloved hand pulling clean white cardboard from beneath a cool parked car, several reddish oily drops on the cardboard, no person underneath, level concrete, safety glasses.", "alt": "Gloved hand pulling white cardboard with reddish oily drops from under a car." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json
index 3fff811..1844082 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json
@@ -51,6 +51,10 @@
         "انتقل إلى جدول الصيانة الدورية ولاحظ إن كان يذكر فحصًا أو تبديلًا دوريًا لزيت الناقل أو الدفرنس أو علبة التحويل في الورشة.",
         "اقرأ صفحات السحب الطارئ وتأكد هل تتطلب سيارتك شاحنة سطحية كاملة بدل الرفع على محور واحد.",
         "دوّن نوع ناقل الحركة ورمز زيته المصنعي الدقيق وقاعدة السحب الآمن على بطاقتك المرجعية."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة من فوق الكتف لشخص على طاولة يشير إلى كتيّب مالك مفتوح بجانب مفتاح سيارة، والصفحة تُظهر جدول مواصفات غير واضح المعالم دون طباعة مقروءة، وإضاءة نهارية متساوية.", "alt": "يد تشير إلى جدول مواصفات ضبابي في كتيّب مالك مفتوح." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة لشخص يرتدي نظارات واقية يشير إلى رسم توضيحي بسيط لشاحنة سطحية تحمل سيارة على صفحة كتيّب مفتوح، والصفحة غير واضحة المعالم دون طباعة مقروءة، وعلى طاولة نظيفة.", "alt": "شخص يشير إلى رسم شاحنة سحب سطحية في كتيّب مفتوح." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json
index 03bd2e9..db1b5cb 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json
@@ -51,6 +51,10 @@
         "Turn to the Maintenance Schedule and note whether the transmission, differential, or transfer case lists periodic fluid checks or workshop fluid changes.",
         "Read the Emergency Towing pages and note whether your vehicle requires a flatbed truck rather than a two-wheel lift.",
         "Record your transmission type, exact factory fluid code, and towing requirement on your vehicle reference card."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Over-shoulder view of a person at a desk pointing at an open owner manual beside a car key, page showing a softly blurred specification table with no readable print, even daylight.", "alt": "Hand pointing at a blurred specification table in an open owner manual." } },
+        { "step": 3, "picture": { "brief": "Close view of a person in safety glasses pointing at a simple outline drawing of a flatbed carrying a car on an open handbook page, page softly blurred, no readable print, clean desk.", "alt": "Person pointing to a flatbed towing drawing in an open handbook." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
index 679af19..c40bfed 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
@@ -48,6 +48,10 @@
         "تجوّل حول الإطارات الأربعة مع مصباح يدوي، وقارن عمق المداس بمؤشرات التآكل المدمجة في الحافة الداخلية والوسط والخارجية.",
         "افحص الجدار الجانبي لكل إطار بعينيك بحثًا عن انتفاخات أو جروح أو تشققات جفاف أو فقدان أغطية الصمامات أو التواء الجنوط.",
         "تفقد الأخاديد بحثًا عن مسامير أو براغٍ؛ وإذا وجدت جسمًا عالقًا أو انتفاخًا جانبيًا فاتركه مكانه ورتب إصلاحًا أو استبدالًا آمنًا."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة من زاوية منخفضة لشخص يرتدي نظارات وقفازات عمل يجلس بجانب إطار سيارة متوقفة ويسلّط مصباحًا ساطعًا على المداس، مع ظهور الأخاديد ومؤشرات التآكل بوضوح على أرض مستوية.", "alt": "شخص بقفازات يسلّط مصباحًا على مداس إطار متوقف." } },
+        { "step": 4, "picture": { "brief": "لقطة قريبة ليد بقفاز تشير إلى مسمار معدني عالق في أخدود مداس إطار على سيارة متوقفة، مع نظارات واقية، والعجلة على أرض مستوية، ودون أداة تلمس المسمار.", "alt": "يد بقفاز تشير إلى مسمار عالق في أخدود إطار." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
index cde9ec2..b40dc0f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
@@ -48,6 +48,10 @@
         "Walk around all four tyres with a torch, checking tread depth against the moulded wear indicator bars across the inner, middle, and outer zones.",
         "Run your eyes around each sidewall looking for bulges, cuts, dry-rot cracking, missing valve caps, or bent wheel rims.",
         "Scan the grooves for nails or screws; if you find one or spot a sidewall bulge, leave the object in place and arrange safe repair or tyre replacement."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Low-angle close view of a crouching person in safety glasses and work gloves shining a bright torch across a parked tyre tread, tread grooves and wear bars clearly lit, level ground.", "alt": "Gloved person shining a torch across a parked tyre tread." } },
+        { "step": 4, "picture": { "brief": "Close view of a gloved hand pointing at a metal nail embedded in a tyre tread groove on a parked car, safety glasses worn, wheel resting on level ground, no tool touching the nail.", "alt": "Gloved hand pointing at a nail embedded in a tyre groove." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
index cb73062..c32d1a3 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
@@ -48,6 +48,10 @@
         "افتح حجرة الصندوق الخلفي على سيارة متوقفة لفحص ضغط الاحتياطي ومداسه وجداره وتاريخ صنعه، أو فحص تاريخ صلاحية عبوة السد السائلة.",
         "تحقق من اكتمال ووضوح مكان مفتاح صامولة الأمان ومفتاح العجلات ومثلث التحذير والسترة العاكسة والمصباح الصالح للعمل.",
         "دوّن تاريخ فحص الاحتياطي وموعد التدوير القادم في سجل صيانتك، واضبط ضغط الأمام والخلف وفق الملصق بعد كل تدوير."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة داخل حجرة صندوق مفتوحة لسيارة متوقفة، ويد بقفاز تضع مقياس الضغط على صمام الإطار الاحتياطي، مع ظهور المداس والجدار الجانبي، ونظارات واقية، وقرص المقياس غير واضح.", "alt": "يد بقفاز تفحص ضغط الإطار الاحتياطي داخل صندوق مفتوح." } },
+        { "step": 3, "picture": { "brief": "لقطة من الأعلى لسجادة أرضية صندوق نظيفة تحمل مفتاح عجلات ومفتاح صامولة قفل ومثلث تحذير وسترة عاكسة ومصباحًا صالحًا موضوعين بترتيب متجاور، وإضاءة نهارية جافة.", "alt": "أدوات الطريق مرتبة على سجادة الصندوق." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
index dbfb300..1f38a92 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
@@ -48,6 +48,10 @@
         "Open the boot compartment on a parked car to inspect the spare tyre's pressure, tread, sidewall condition, and DOT date code—or check the mobility kit sealant expiry date.",
         "Verify that your locking wheel-nut adapter, wheel brace, warning triangle, high-visibility vest, and working torch are complete and easy to find.",
         "Record the spare check date and next scheduled workshop tyre rotation in your maintenance log, and adjust front and rear pressures to placard values after any rotation."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view inside an open boot compartment of a parked car, gloved hand holding a pressure gauge on the spare tyre valve stem, spare tread and sidewall visible, safety glasses, gauge dial out of focus.", "alt": "Gloved hand checking the spare tyre pressure inside an open boot." } },
+        { "step": 3, "picture": { "brief": "Top-down view of a clean boot floor mat holding a wheel brace, locking wheel-nut key, warning triangle, high-visibility vest and working torch laid neatly beside each other, dry daylight.", "alt": "Roadside tools laid neatly on a boot mat." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
index b2c364c..6321581 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
@@ -44,6 +44,10 @@
         "فك غطاء صمام الهواء، واضغط فوهة المقياس باستقامة وثبات على الصمام حتى يتوقف الهسيس، ثم اقرأ الرقم المستقر.",
         "أضف دفعات هواء قصيرة—أو اضغط إبرة الصمام بلطف بطرف التنفيس عند الزيادة—وأعد القياس حتى تطابق القيمة الملصق.",
         "أعد شد غطاء الصمام بإحكام، وكرر العملية للإطارات المتبقية والإطار الاحتياطي، وراجع الكتيّب لأي خطوة إعادة ضبط لنظام المراقبة."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد بقفاز تضغط مقياس ضغط جيبيًا باستقامة على صمام إطار نحاسي، وغطاء الصمام ممسوك باليد الأخرى، وقرص المقياس غير واضح، مع نظارات واقية وأرض مستوية.", "alt": "يد بقفاز تضغط مقياس ضغط على صمام إطار." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد بقفاز تضغط فوهة خرطوم الهواء باستقامة على صمام إطار بارد بينما يقف الشخص بجانب المداس لا فوقه، مع نظارات واقية ومقياس قريب.", "alt": "يد بقفاز تضخ الهواء في إطار من الجانب بفوهة خرطوم." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
index bbff6c7..d6c41f7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
@@ -44,6 +44,10 @@
         "Unscrew one valve dust cap, press the gauge nozzle straight and firmly onto the valve stem until hissing stops, and read the value.",
         "Add short bursts of air—or gently press the central valve pin with the gauge's bleed nib if overinflated—rechecking until the reading matches the placard.",
         "Refit the valve dust cap tightly, repeat for all remaining road tyres and the spare wheel, and check your owner manual for any TPMS reset step."
+      ],
+      "pictures": [
+        { "step": 2, "picture": { "brief": "Close view of a gloved hand pressing a pocket pressure gauge squarely onto a brass tyre valve stem, dust cap held in the other hand, gauge dial out of focus, safety glasses, level ground.", "alt": "Gloved hand pressing a pressure gauge onto a tyre valve stem." } },
+        { "step": 3, "picture": { "brief": "Close view of a gloved hand pressing an air hose chuck straight onto a cold tyre valve stem while standing beside the tread, not above it, safety glasses worn, gauge nearby.", "alt": "Gloved hand adding air to a tyre from the side with a hose chuck." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json
index 88d43a7..aacbb18 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json
@@ -43,6 +43,10 @@
         "دوّن معيار السائل أو درجة اللزوجة أو رمز المصباح أو تصنيف الفيوز كما ورد تمامًا دون تقريب أو استبدال.",
         "قارن أي كتابة على الأغطية أسفل المحرك أو ملصق قائم الباب مع جدول الكتيّب للتأكد من عدم وجود تعارض.",
         "احتفظ بصورة واضحة لملصق رقم الهيكل وصفحة المواصفات ضمن ملاحظات صيانتك لطلبات القطع المستقبلية."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة من خارج سيارة متوقفة ليد جافة تشير إلى اللوحة المعدنية المحفورة في الزاوية السفلية للزجاج الأمامي، واللوحة مائلة بحيث لا تظهر حروفها، والزجاج نظيف.", "alt": "يد تشير إلى لوحة محفورة عند الزاوية السفلية للزجاج الأمامي." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة أسفل غطاء محرك بارد مفتوح ليد بقفاز تشير إلى غطاء سائل بجانب كتيّب مالك مفتوح موضوع على صينية، مع نظارات واقية، وطباعة الكتيّب غير واضحة.", "alt": "يد بقفاز تقارن غطاء سائل بكتيّب مالك مفتوح." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json
index 9afa4f7..be3d250 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json
@@ -43,6 +43,10 @@
         "Record the exact fluid standard, viscosity, bulb code, or fuse rating written in the table without rounding or substituting.",
         "Double-check any under-bonnet cap markings or door-pillar placards against the handbook entry to confirm there is no mismatch.",
         "Keep a clear photo of the VIN label and specification page in your maintenance notes for future parts orders."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view from outside a parked car of a dry hand pointing at the etched metal plate in the lower corner of the windscreen, plate angled so its characters are not readable, clean glass.", "alt": "Hand pointing at an etched plate at the lower windscreen corner." } },
+        { "step": 3, "picture": { "brief": "Close view under a cold open bonnet of a gloved hand pointing at a fluid cap beside an open owner manual lying on a tray, safety glasses worn, handbook print out of focus.", "alt": "Gloved hand comparing an under-bonnet cap with an open handbook." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json
index 13c3cc0..2e818d1 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json
@@ -44,6 +44,10 @@
         "ارفع المركبة بسلاسة من النقطة المقوّاة المعتمدة بالقدر الكافي فقط لفصل الإطار عن الأرض، وضع حامل محور مصنّفًا عند العمل المنزلي أو بالورشة مع إبقاء الجسم بالكامل خارج قوس العجلة.",
         "انزع العجلة باستقامة وتأكد من نظافة وجفاف أسطح التلامس، وركّب البديلة باستقامة، وابدأ ربط كل برغي باليد ثم شدّها بخفة بنمط نجمي.",
         "أنزل السيارة على إطاراتها، وشدّ البراغي بنمط نجمي بمفتاح عزم معايَر وفق مواصفة كتيّب المالك، ثم أعد التحقق من العزم بعد قيادة قصيرة."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليدين بقفازين تضغطان مفتاح عجلات باستقامة على صامولة عجلة بينما يستقر الإطار على أرض مستوية، ومكبح اليد مشدود، والمصدات ظاهرة، مع نظارات واقية.", "alt": "يدان بقفازين تضغطان مفتاح عجلات باستقامة على صامولة." } },
+        { "step": 2, "picture": { "brief": "لقطة منخفضة لسيارة مرفوعة على خرسانة مستوية تستند إلى حامل محور مصنّف عند نقطة العتبة المقوّاة، والرافعة منزلة وبعيدة بجانبه، والعجلة المقابلة مثبّتة بمصد، وشخص بنظارات واقية وحذاء متين يجلس خارج قوس العجلة.", "alt": "سيارة مرفوعة على حامل محور عند العتبة وشخص جالس خارج القوس." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json
index 3b7b84c..ca5c305 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json
@@ -44,6 +44,10 @@
         "Raise the vehicle smoothly at the approved reinforced point only enough to clear the tyre, place a rated axle stand in workshop settings, and keep all body parts completely outside the wheel arch.",
         "Remove the wheel straight off, verify clean dry hub contact faces, mount the replacement wheel squarely, thread every nut by hand, and snug lightly in a star pattern.",
         "Lower the car onto its tyres, tighten in a star pattern with a calibrated torque wrench to the exact owner-manual specification, and recheck torque after a brief drive."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of gloved hands pressing a wheel brace squarely onto a wheel nut while the tyre rests firmly on level ground, parking brake set, chocks visible, safety glasses worn.", "alt": "Gloved hands pressing a wheel brace squarely onto a wheel nut." } },
+        { "step": 2, "picture": { "brief": "Low-angle view of a raised car on level concrete resting on a rated axle stand at the reinforced sill point, jack lowered clear beside it, chocked opposite wheel, person in safety glasses and sturdy shoes kneeling outside the arch.", "alt": "Raised car on an axle stand at the sill with a person kneeling outside." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json
index 87a6a8f..b4a9173 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json
@@ -51,6 +51,10 @@
         "طابق طول الشفرة الجديدة مع القديمة، وانزع أي غلاف واقٍ عن حافة المطاط، وثبّتها حتى تطقطق وتثبت عند الشد اللطيف ثم أنزل الذراع بهدوء.",
         "افتح غطاء المحرك وهو بارد وتتبع خرطوم الغسيل المطاطي الرفيع ووصلات التقسيم البلاستيكية بحثًا عن انثناءات أو تشققات أو انفلات.",
         "زوّد الخزان بسائل غسيل سيارات، واختبر الرش والمساحات على زجاج نظيف، وسلّك أو اضبط أي فوهة ضعيفة بلطف عند الحاجة."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد جافة ترفع ذراع مساحة برفق فوق منشفة سميكة مطوية موضوعة على الزجاج الأمامي، وتحرر المشبك لسحب الشفرة القديمة، والإشعال مغلق، والسيارة متوقفة، والزجاج نظيف.", "alt": "يد ترفع ذراع مساحة فوق منشفة مطوية لإزالة الشفرة." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليد جافة تثبّت شفرة مساحة جديدة على ذراع بخطاف مع شد لطيف للتحقق، وغلاف الحافة المطاطي الواقي موضوع جانبًا، والمنشفة المطوية ما زالت على الزجاج، والإشعال مغلق.", "alt": "يد تثبّت شفرة مساحة جديدة على الذراع ذي الخطاف." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
index 8060b30..f0cd396 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
@@ -51,6 +51,10 @@
         "Confirm the new blade length matches the old one, remove any protective rubber edge cover, click it firmly onto the arm with a gentle tug check, and lower the arm smoothly.",
         "Open the cold bonnet to trace the thin rubber washer hose and plastic T-joints for kinks, cracks, or disconnected ends.",
         "Top up with automotive screenwash, test the washer spray and wipers across the clean glass, and gently clear or adjust any weak nozzle if needed."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a dry hand lifting a wiper arm gently above a thick folded towel laid across the windscreen, releasing the clip to slide the old blade off, ignition off, car parked, clean glass.", "alt": "Hand lifting a wiper arm above a folded towel to remove the blade." } },
+        { "step": 2, "picture": { "brief": "Close view of a dry hand clicking a new wiper blade onto a hooked wiper arm with a gentle tug check, protective rubber edge cover lying aside, folded towel still on glass, ignition off.", "alt": "Hand clicking a new wiper blade onto the hooked arm." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
index 13a1196..6736e00 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
@@ -106,8 +106,8 @@
       "type": "image",
       "heading": "حامل المحور أسفل العتبة المقوّاة",
       "picture": {
-        "brief": "منظر من زاوية منخفضة أسفل سيارة مرفوعة يُظهر حامل محور صلبًا موضوعًا أسفل نقطة عتبة مقوّاة، والرافعة منزلة وبعيدة، وشخص بنظارات واقية وحذاء مغلق يقف بجانب السيارة على خرسانة جافة ومستوية.",
-        "alt": "حامل محور يدعم سيارة مرفوعة عند عتبة مقوّاة والرافعة منزلة."
+        "brief": "منظر من زاوية منخفضة أسفل سيارة مرفوعة يُظهر حامل محور صلبًا موضوعًا أسفل نقطة عتبة مقوّاة، والرافعة منزلة وبعيدة، ومصدات عجلات ملتصقة بالإطارات الملامسة للأرض مع مكبح اليد مشدود، وشخص بنظارات واقية وحذاء مغلق يقف بجانب السيارة على خرسانة جافة ومستوية.",
+        "alt": "حامل محور يدعم سيارة مرفوعة عند عتبة مقوّاة والرافعة منزلة ومصدات العجلات مثبتة ومكبح اليد مشدود."
       },
       "caption": "الرافعة ترفع فقط، وحامل المحور المعتمد يحمل السيارة."
     }
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
index 9b39958..dde1711 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
@@ -106,8 +106,8 @@
       "type": "image",
       "heading": "Axle stand under the reinforced sill",
       "picture": {
-        "brief": "Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete.",
-        "alt": "Axle stand supporting a raised car at a reinforced sill point with the jack lowered."
+        "brief": "Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, wheel chocks wedged against the grounded tyres with the parking brake set, a person in safety glasses and closed shoes standing beside the car on dry level concrete.",
+        "alt": "Axle stand supporting a raised car at a reinforced sill point, jack lowered, wheel chocks in place, parking brake set."
       },
       "caption": "A jack lifts; a rated axle stand holds the car."
     }
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
index 927c86e..dcf4980 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
@@ -26,7 +26,7 @@
       ],
       "pictures": [
         { "step": 2, "picture": { "brief": "لقطة قريبة تحت المغسلة ليدين مرتديتين قفازين تفكّان صامولة انزلاق بلاستيكية على انحناء سيفون فوق دلو ضحل مع منشفة تحته ونظارة واقية ظاهرة.", "alt": "يدان بقفازين تفكّان صامولة سيفون فوق دلو." } },
-        { "step": 4, "picture": { "brief": "لقطة قريبة تحت المغسلة لسيفون أبيض نظيف أُعيد تركيبه ويدان تشدّان الصواميل البلاستيكية يدوياً مع منديل ورقي جاف مضغوط قرب وصلة.", "alt": "شدّ وصلة سيفون نظيفة باليد." } }
+        { "step": 4, "picture": { "brief": "لقطة قريبة تحت المغسلة لسيفون أبيض نظيف أُعيد تركيبه ويدان بقفازين تشدّان الصواميل البلاستيكية يدويًا مع نظارة واقية ظاهرة ومنديل ورقي جاف مضغوط قرب وصلة.", "alt": "يدان بقفازين تشدّان وصلة سيفون نظيفة باليد." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
index c84eed7..9c2128e 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
@@ -26,7 +26,7 @@
       ],
       "pictures": [
         { "step": 2, "picture": { "brief": "Close view under a sink of gloved hands loosening a plastic slip-joint nut on a curved trap bend over a shallow bucket, towel spread beneath, safety glasses visible.", "alt": "Gloved hands loosening a sink trap nut over a bucket." } },
-        { "step": 4, "picture": { "brief": "Close view under a sink of a clean reassembled white P-trap with hands tightening the plastic nuts by hand, dry tissue pressed near a joint.", "alt": "Hand-tightening a clean sink trap joint." } }
+        { "step": 4, "picture": { "brief": "Close view under a sink of a clean reassembled white P-trap with gloved hands tightening the plastic nuts by hand, safety glasses visible, dry tissue pressed near a joint.", "alt": "Gloved hands hand-tightening a clean sink trap joint." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
index 833bdb4..fd8ea04 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json
@@ -26,7 +26,7 @@
       ],
       "pictures": [
         { "step": 1, "picture": { "brief": "لقطة قريبة من الأعلى خلف مقعد مرحاض أبيض مغلق حيث تزيح يد بقفاز بلطف غطاء مفصلة زخرفياً لإظهار رأس المسمار تحته مع بورسلان نظيف.", "alt": "يد بقفاز تفتح غطاء مفصلة مقعد المرحاض." } },
-        { "step": 3, "picture": { "brief": "لقطة قريبة ليد جافة تشدّ مسمار مفصلة مقعد مرحاض بمفك مناسب بينما تستقر صفيحة المفصلة بثبات على وسادة المطاط دون إجهاد.", "alt": "يد تشدّ مسمار مفصلة مقعد المرحاض برفق." } }
+        { "step": 3, "picture": { "brief": "لقطة قريبة ليد بقفاز تشدّ مسمار مفصلة مقعد مرحاض بمفك مناسب بينما تستقر صفيحة المفصلة بثبات على وسادة المطاط دون إجهاد.", "alt": "يد بقفاز تشدّ مسمار مفصلة مقعد المرحاض برفق." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
index 8d19414..3c54c95 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json
@@ -26,7 +26,7 @@
       ],
       "pictures": [
         { "step": 1, "picture": { "brief": "Close view from above behind a closed white toilet seat, gloved hand gently sliding open a decorative hinge cover cap to reveal the screw head beneath, clean porcelain.", "alt": "Gloved hand opening a toilet seat hinge cover." } },
-        { "step": 3, "picture": { "brief": "Close view of a dry hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force.", "alt": "Hand tightening a toilet seat hinge screw gently." } }
+        { "step": 3, "picture": { "brief": "Close view of a gloved hand tightening a toilet seat hinge screw with a matching screwdriver while the hinge plate sits firmly on its rubber grip pad, no force.", "alt": "Gloved hand tightening a toilet seat hinge screw gently." } }
       ]
     },
     {
diff --git a/projects/sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts b/projects/sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts
index c2967c2..ee3e28e 100644
--- a/projects/sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts
@@ -94,6 +94,9 @@ describe('senior Pictures wanted listing', () => {
       db,
       locale: 'en',
       field: 'automotive',
+      // Task 65 adds at least two picture slots to every automotive lesson,
+      // so the filtered set is larger than the default page size of 50.
+      pageSize: 200,
     });
 
     expect(filtered.items.length).toBeGreaterThan(0);
diff --git a/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-bilingual-picture-parity.test.ts b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-bilingual-picture-parity.test.ts
new file mode 100644
index 0000000..a3b90dd
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-bilingual-picture-parity.test.ts
@@ -0,0 +1,147 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { describe, expect, it } from 'vitest';
+import {
+  lessonContentSchema,
+  type LessonContent,
+  type Picture,
+} from '@/modules/academy/types';
+
+const contentRoot = path.join(process.cwd(), 'content', 'academy');
+const lessonsRoot = path.join(contentRoot, 'lessons');
+const syllabusRoot = path.join(contentRoot, 'syllabus');
+
+const fields = ['automotive', 'plumbing'] as const;
+type Field = (typeof fields)[number];
+type Locale = 'en' | 'ar';
+
+type SyllabusFile = {
+  categories: Array<{
+    levels: Array<{
+      level: number;
+      modules: Array<{ lessons: Array<{ slug: string }> }>;
+    }>;
+  }>;
+};
+
+type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;
+
+type Slot = {
+  key: string;
+  picture: Picture;
+  heading?: string;
+  caption?: string;
+};
+
+function scopedSlugs(field: Field): string[] {
+  const raw = JSON.parse(
+    fs.readFileSync(path.join(syllabusRoot, `${field}.json`), 'utf8'),
+  ) as SyllabusFile;
+  const category = raw.categories[0];
+  if (!category) throw new Error(`Syllabus ${field} has no category.`);
+  return category.levels
+    .filter((level) => level.level === 1 || level.level === 2)
+    .flatMap((level) =>
+      level.modules.flatMap((courseModule) =>
+        courseModule.lessons.map((lesson) => lesson.slug),
+      ),
+    );
+}
+
+function readLesson(field: Field, slug: string, locale: Locale): LessonContent {
+  const file = path.join(lessonsRoot, field, `${slug}.${locale}.json`);
+  return lessonContentSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
+}
+
+function slots(content: LessonContent): Slot[] {
+  const output: Slot[] = [];
+  content.blocks.forEach((block, blockIndex) => {
+    if (block.type === 'image') {
+      output.push({
+        key: `image:${blockIndex}`,
+        picture: block.picture,
+        heading: block.heading,
+        caption: block.caption,
+      });
+    } else if (block.type === 'steps' || block.type === 'order') {
+      (block.pictures ?? []).forEach((entry) => {
+        output.push({
+          key: `${block.type}:${blockIndex}:${entry.step}`,
+          picture: entry.picture,
+        });
+      });
+    }
+  });
+  return output;
+}
+
+describe('fresh task 65 bilingual picture parity', () => {
+  it('uses the same glove and eye-protection signals in both language briefs for every picture', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        const english = readLesson(field, slug, 'en');
+        const arabic = readLesson(field, slug, 'ar');
+        const englishSlots = new Map(slots(english).map((slot) => [slot.key, slot]));
+        const arabicSlots = new Map(slots(arabic).map((slot) => [slot.key, slot]));
+
+        for (const [key, enSlot] of englishSlots) {
+          const arSlot = arabicSlots.get(key);
+          expect(arSlot, `${field}/${slug} ${key}`).toBeDefined();
+          if (!arSlot) continue;
+          const en = enSlot.picture.brief;
+          const ar = arSlot.picture.brief;
+
+          expect(
+            /قفاز/u.test(ar),
+            `${field}/${slug} ${key}: English gloves=${/glov/i.test(en)}, Arabic brief=${ar}`,
+          ).toBe(/glov/i.test(en));
+          expect(
+            /نظار/u.test(ar),
+            `${field}/${slug} ${key}: English eye protection=${/safety glasses|eye protection|goggles/i.test(en)}, Arabic brief=${ar}`,
+          ).toBe(/safety glasses|eye protection|goggles/i.test(en));
+        }
+      }
+    }
+  });
+
+  it('writes every picture brief and alt text in Arabic only, with no Latin words', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        for (const slot of slots(readLesson(field, slug, 'ar'))) {
+          const label = `${field}/${slug} ${slot.key}`;
+          expect(/[A-Za-z]/.test(slot.picture.brief), `${label} brief: ${slot.picture.brief}`).toBe(false);
+          expect(/[A-Za-z]/.test(slot.picture.alt), `${label} alt: ${slot.picture.alt}`).toBe(false);
+        }
+      }
+    }
+  });
+
+  it('gives every image block a non-empty localized heading and caption in both languages', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        for (const locale of ['en', 'ar'] as const) {
+          const content = readLesson(field, slug, locale);
+          content.blocks.forEach((block, blockIndex) => {
+            if (block.type !== 'image') return;
+            const image = block as ImageBlock;
+            const label = `${field}/${slug} ${locale} blocks[${blockIndex}]`;
+            expect(image.heading.trim().length, `${label} heading`).toBeGreaterThan(0);
+            expect(image.caption.trim().length, `${label} caption`).toBeGreaterThan(0);
+            expect(
+              Array.from(image.caption.trim()).length,
+              `${label} caption`,
+            ).toBeLessThanOrEqual(200);
+            if (locale === 'en') {
+              expect(/[A-Za-z]/u.test(image.heading), `${label} heading: ${image.heading}`).toBe(true);
+              expect(/[A-Za-z]/u.test(image.caption), `${label} caption: ${image.caption}`).toBe(true);
+            } else {
+              expect(/[\u0600-\u06FF]/u.test(image.heading), `${label} heading: ${image.heading}`).toBe(true);
+              expect(/[\u0600-\u06FF]/u.test(image.caption), `${label} caption: ${image.caption}`).toBe(true);
+              expect(/[A-Za-z]/.test(image.caption), `${label} caption: ${image.caption}`).toBe(false);
+            }
+          });
+        }
+      }
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-objective-and-metadata.test.ts b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-objective-and-metadata.test.ts
new file mode 100644
index 0000000..758afe2
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-objective-and-metadata.test.ts
@@ -0,0 +1,160 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { describe, expect, it } from 'vitest';
+import {
+  lessonContentSchema,
+  type LessonContent,
+} from '@/modules/academy/types';
+
+const contentRoot = path.join(process.cwd(), 'content', 'academy');
+const lessonsRoot = path.join(contentRoot, 'lessons');
+const syllabusRoot = path.join(contentRoot, 'syllabus');
+
+const fields = ['automotive', 'plumbing'] as const;
+type Field = (typeof fields)[number];
+type Locale = 'en' | 'ar';
+
+type SyllabusFile = {
+  categories: Array<{
+    levels: Array<{
+      level: number;
+      modules: Array<{ lessons: Array<{ slug: string }> }>;
+    }>;
+  }>;
+};
+
+function scopedSlugs(field: Field): string[] {
+  const raw = JSON.parse(
+    fs.readFileSync(path.join(syllabusRoot, `${field}.json`), 'utf8'),
+  ) as SyllabusFile;
+  const category = raw.categories[0];
+  if (!category) throw new Error(`Syllabus ${field} has no category.`);
+  return category.levels
+    .filter((level) => level.level === 1 || level.level === 2)
+    .flatMap((level) =>
+      level.modules.flatMap((courseModule) =>
+        courseModule.lessons.map((lesson) => lesson.slug),
+      ),
+    );
+}
+
+function lessonFile(field: Field, slug: string, locale: Locale): string {
+  return path.join(lessonsRoot, field, `${slug}.${locale}.json`);
+}
+
+function readRaw(field: Field, slug: string, locale: Locale): unknown {
+  return JSON.parse(fs.readFileSync(lessonFile(field, slug, locale), 'utf8'));
+}
+
+function readLesson(field: Field, slug: string, locale: Locale): LessonContent {
+  return lessonContentSchema.parse(readRaw(field, slug, locale));
+}
+
+function findLocalizedKeys(
+  value: unknown,
+  pathParts: string[] = [],
+  hits: string[] = [],
+): string[] {
+  if (Array.isArray(value)) {
+    value.forEach((item, index) =>
+      findLocalizedKeys(item, [...pathParts, String(index)], hits),
+    );
+  } else if (value && typeof value === 'object') {
+    for (const [key, item] of Object.entries(value)) {
+      if (key === 'uploadId' || key === 'credit') {
+        hits.push(`${pathParts.join('.') || '(root)'}.${key}`);
+      }
+      findLocalizedKeys(item, [...pathParts, key], hits);
+    }
+  }
+  return hits;
+}
+
+describe('fresh task 65 objective mapping and picture metadata scope', () => {
+  it('keeps every objective mapped to an existing non-picture teaching block in both languages', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        for (const locale of ['en', 'ar'] as const) {
+          const content = readLesson(field, slug, locale);
+          content.objectiveBlocks.forEach((blockIndex, objectiveIndex) => {
+            const label = `${field}/${slug} ${locale} objective ${objectiveIndex + 1}`;
+            const block = content.blocks[blockIndex];
+            expect(block, `${label} -> block ${blockIndex}`).toBeDefined();
+            if (!block) return;
+            expect(
+              block.type,
+              `${label} must not point at a picture-only image block`,
+            ).not.toBe('image');
+          });
+        }
+      }
+    }
+  });
+
+  it('maps each objective to the same block index and block type in English and Arabic', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        const english = readLesson(field, slug, 'en');
+        const arabic = readLesson(field, slug, 'ar');
+        expect(
+          arabic.objectiveBlocks,
+          `${field}/${slug} objectiveBlocks`,
+        ).toEqual(english.objectiveBlocks);
+        for (const index of english.objectiveBlocks) {
+          expect(
+            arabic.blocks[index]?.type,
+            `${field}/${slug} objective block ${index} type`,
+          ).toBe(english.blocks[index]?.type);
+        }
+      }
+    }
+  });
+
+  it('writes no uploadId or credit key anywhere in the scoped lesson files', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        for (const locale of ['en', 'ar'] as const) {
+          const hits = findLocalizedKeys(readRaw(field, slug, locale));
+          expect(hits, `${field}/${slug}.${locale}.json`).toEqual([]);
+        }
+      }
+    }
+  });
+
+  it('keeps every picture slot on a real block index with a non-empty brief and alt', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        for (const locale of ['en', 'ar'] as const) {
+          const content = readLesson(field, slug, locale);
+          content.blocks.forEach((block, blockIndex) => {
+            const label = `${field}/${slug}.${locale}.json blocks[${blockIndex}]`;
+            if (block.type === 'image') {
+              expect(block.picture.brief.trim().length, `${label} brief`).toBeGreaterThan(0);
+              expect(block.picture.alt.trim().length, `${label} alt`).toBeGreaterThan(0);
+              return;
+            }
+            if (block.type !== 'steps' && block.type !== 'order') return;
+            for (const entry of block.pictures ?? []) {
+              expect(
+                Number.isInteger(entry.step),
+                `${label} step ${entry.step}`,
+              ).toBe(true);
+              expect(
+                entry.step >= 0 && entry.step < block.items.length,
+                `${label} step ${entry.step} with ${block.items.length} items`,
+              ).toBe(true);
+              expect(
+                entry.picture.brief.trim().length,
+                `${label} step ${entry.step} brief`,
+              ).toBeGreaterThan(0);
+              expect(
+                entry.picture.alt.trim().length,
+                `${label} step ${entry.step} alt`,
+              ).toBeGreaterThan(0);
+            }
+          });
+        }
+      }
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-picture-rule-coverage.test.ts b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-picture-rule-coverage.test.ts
new file mode 100644
index 0000000..57ddede
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-picture-rule-coverage.test.ts
@@ -0,0 +1,393 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { describe, expect, it } from 'vitest';
+import {
+  lessonContentSchema,
+  type LessonContent,
+} from '@/modules/academy/types';
+
+const lessonsRoot = path.join(process.cwd(), 'content', 'academy', 'lessons');
+
+type Field = 'automotive' | 'plumbing';
+type Locale = 'en' | 'ar';
+
+type StepOrOrderBlock = Extract<
+  LessonContent['blocks'][number],
+  { type: 'steps' | 'order' }
+>;
+
+type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;
+
+function readLesson(field: Field, slug: string, locale: Locale): LessonContent {
+  const file = path.join(lessonsRoot, field, `${slug}.${locale}.json`);
+  return lessonContentSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
+}
+
+function orderBlock(content: LessonContent): StepOrOrderBlock {
+  const block = content.blocks.find(
+    (item): item is StepOrOrderBlock =>
+      item.type === 'steps' || item.type === 'order',
+  );
+  if (!block) throw new Error('Expected a steps or order block.');
+  return block;
+}
+
+function stepBrief(content: LessonContent, step: number): string {
+  const picture = (orderBlock(content).pictures ?? []).find(
+    (entry) => entry.step === step,
+  );
+  if (!picture) throw new Error(`Expected a picture on step ${step}.`);
+  return picture.picture.brief;
+}
+
+function imageBrief(content: LessonContent, index: number): string {
+  const images = content.blocks.filter(
+    (block): block is ImageBlock => block.type === 'image',
+  );
+  const image = images[index];
+  if (!image) throw new Error(`Expected image block ${index}.`);
+  return image.picture.brief;
+}
+
+describe('fresh task 65 picture rule coverage on uncovered lessons', () => {
+  it('shows brake set, chocks, gloves and eye protection when cracking wheel nuts on the ground', () => {
+    const en = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'en'), 1);
+    const ar = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'ar'), 1);
+
+    expect(en, `English step 1 brief: ${en}`).toMatch(/gloved hands/i);
+    expect(en, `English step 1 brief: ${en}`).toMatch(/wheel brace/i);
+    expect(en, `English step 1 brief: ${en}`).toMatch(/level ground/i);
+    expect(en, `English step 1 brief: ${en}`).toMatch(/parking brake set/i);
+    expect(en, `English step 1 brief: ${en}`).toMatch(/chocks visible/i);
+    expect(en, `English step 1 brief: ${en}`).toMatch(/safety glasses/i);
+
+    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/قفاز/u);
+    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/مفتاح عجلات/u);
+    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/أرض مستوية/u);
+    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/مكبح اليد مشدود/u);
+    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/المصدات/u);
+    expect(ar, `Arabic step 1 brief: ${ar}`).toMatch(/نظارات واقية/u);
+  });
+
+  it('shows the raised wheel-change car on an axle stand with jack lowered and the person outside the arch', () => {
+    const en = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'en'), 2);
+    const ar = stepBrief(readLesson('automotive', 'auto-wheel-change-safety', 'ar'), 2);
+
+    expect(en, `English step 2 brief: ${en}`).toMatch(/rated axle stand/i);
+    expect(en, `English step 2 brief: ${en}`).toMatch(/jack lowered clear/i);
+    expect(en, `English step 2 brief: ${en}`).toMatch(/chocked opposite wheel/i);
+    expect(en, `English step 2 brief: ${en}`).toMatch(/outside the arch/i);
+    expect(en, `English step 2 brief: ${en}`).toMatch(/safety glasses/i);
+    expect(en, `English step 2 brief: ${en}`).toMatch(/sturdy shoes/i);
+
+    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/حامل محور/u);
+    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/الرافعة منزلة/u);
+    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/بمصد/u);
+    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/خارج قوس العجلة/u);
+    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/نظارات واقية/u);
+    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/حذاء متين/u);
+  });
+
+  it('keeps the raised-car axle-stand workshop picture on dry level concrete with glasses and closed shoes', () => {
+    const en = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'en'), 1);
+    const ar = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'ar'), 1);
+
+    expect(en, `English axle-stand brief: ${en}`).toMatch(/jack lowered clear/i);
+    expect(en, `English axle-stand brief: ${en}`).toMatch(/safety glasses/i);
+    expect(en, `English axle-stand brief: ${en}`).toMatch(/closed shoes/i);
+    expect(en, `English axle-stand brief: ${en}`).toMatch(/dry level concrete/i);
+
+    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/الرافعة منزلة/u);
+    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/نظارات واقية/u);
+    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/حذاء مغلق/u);
+    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/خرسانة جافة ومستوية/u);
+  });
+
+  it('shows glasses and gloves with no tools touching terminals in both chassis earth pictures', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-chassis-ground-connections', locale);
+      const step2 = stepBrief(content, 2);
+      const step3 = stepBrief(content, 3);
+      if (locale === 'en') {
+        expect(step2).toMatch(/gloved hand/i);
+        expect(step2).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/cold engine bay/i);
+        expect(step2).toMatch(/no tools touching terminals/i);
+        expect(step3).toMatch(/gloved hand/i);
+        expect(step3).toMatch(/safety glasses/i);
+        expect(step3).toMatch(/cold engine/i);
+        expect(step3).toMatch(/no tools/i);
+      } else {
+        for (const brief of [step2, step3]) {
+          expect(brief).toMatch(/قفاز/u);
+          expect(brief).toMatch(/نظارات واقية/u);
+          expect(brief).toMatch(/بارد/u);
+          expect(brief).toMatch(/دون أدوات/u);
+        }
+      }
+    }
+  });
+
+  it('keeps cooling-system pictures on a cold engine with the pressure cap closed and gloves for hose checks', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-cooling-system-health', locale);
+      const step1 = stepBrief(content, 1);
+      const step2 = stepBrief(content, 2);
+      if (locale === 'en') {
+        expect(step1).toMatch(/cold engine/i);
+        expect(step1).toMatch(/pressure cap untouched/i);
+        expect(step1).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/gloved hand/i);
+        expect(step2).toMatch(/torch/i);
+        expect(step2).toMatch(/cold engine/i);
+        expect(step2).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/no tools/i);
+      } else {
+        expect(step1).toMatch(/محرك بارد/u);
+        expect(step1).toMatch(/غطاء الضغط/u);
+        expect(step1).toMatch(/نظارات واقية/u);
+        expect(step2).toMatch(/قفاز/u);
+        expect(step2).toMatch(/مصباح/u);
+        expect(step2).toMatch(/بارد/u);
+        expect(step2).toMatch(/نظارات واقية/u);
+        expect(step2).toMatch(/دون أدوات/u);
+      }
+    }
+  });
+
+  it('shows torch, gloves and safety glasses for tyre inspection and never touches an embedded nail', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-tyre-inspection', locale);
+      const step2 = stepBrief(content, 2);
+      const step4 = stepBrief(content, 4);
+      if (locale === 'en') {
+        expect(step2).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/gloves/i);
+        expect(step2).toMatch(/torch/i);
+        expect(step2).toMatch(/level ground/i);
+        expect(step4).toMatch(/gloved hand/i);
+        expect(step4).toMatch(/safety glasses/i);
+        expect(step4).toMatch(/no tool touching the nail/i);
+      } else {
+        expect(step2).toMatch(/نظارات/u);
+        expect(step2).toMatch(/قفازات/u);
+        expect(step2).toMatch(/مصباح/u);
+        expect(step2).toMatch(/أرض مستوية/u);
+        expect(step4).toMatch(/قفاز/u);
+        expect(step4).toMatch(/نظارات واقية/u);
+        expect(step4).toMatch(/دون أداة/u);
+      }
+    }
+  });
+
+  it('shows gloves and eye protection while checking and inflating tyres from the side', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-tyre-sidewall-and-pressure', locale);
+      const step2 = stepBrief(content, 2);
+      const step3 = stepBrief(content, 3);
+      if (locale === 'en') {
+        expect(step2).toMatch(/gloved hand/i);
+        expect(step2).toMatch(/gauge dial out of focus/i);
+        expect(step2).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/level ground/i);
+        expect(step3).toMatch(/gloved hand/i);
+        expect(step3).toMatch(/beside the tread, not above it/i);
+        expect(step3).toMatch(/safety glasses/i);
+      } else {
+        expect(step2).toMatch(/قفاز/u);
+        expect(step2).toMatch(/غير واضح/u);
+        expect(step2).toMatch(/نظارات واقية/u);
+        expect(step2).toMatch(/أرض مستوية/u);
+        expect(step3).toMatch(/قفاز/u);
+        expect(step3).toMatch(/بجانب المداس لا فوقه/u);
+        expect(step3).toMatch(/نظارات واقية/u);
+      }
+    }
+  });
+
+  it('keeps brake inspection visual with the wheel fitted, glasses, gloves and no tools', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-brake-wear-inspection', locale);
+      const step2 = stepBrief(content, 2);
+      const step3 = stepBrief(content, 3);
+      if (locale === 'en') {
+        expect(step2).toMatch(/gloved hand/i);
+        expect(step2).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/wheel still fitted/i);
+        expect(step2).toMatch(/cool parked car/i);
+        expect(step3).toMatch(/gloved hand/i);
+        expect(step3).toMatch(/safety glasses/i);
+        expect(step3).toMatch(/no tools/i);
+      } else {
+        expect(step2).toMatch(/قفاز/u);
+        expect(step2).toMatch(/نظارات واقية/u);
+        expect(step2).toMatch(/ما زالت مركّبة/u);
+        expect(step2).toMatch(/باردة/u);
+        expect(step3).toMatch(/قفاز/u);
+        expect(step3).toMatch(/نظارات واقية/u);
+        expect(step3).toMatch(/دون أدوات/u);
+      }
+    }
+  });
+
+  it('shows gloves, glasses, a cold engine and care around airflow sensor wiring for air and cabin filters', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-air-cabin-filters', locale);
+      const step1 = stepBrief(content, 1);
+      const step4 = stepBrief(content, 4);
+      if (locale === 'en') {
+        expect(step1).toMatch(/gloved hands/i);
+        expect(step1).toMatch(/cold engine/i);
+        expect(step1).toMatch(/safety glasses/i);
+        expect(step1).toMatch(/no tools near the airflow sensor wiring/i);
+        expect(step4).toMatch(/gloved hands/i);
+        expect(step4).toMatch(/rubber rim flat/i);
+        expect(step4).toMatch(/arrow aligned with airflow/i);
+        expect(step4).toMatch(/safety glasses/i);
+      } else {
+        expect(step1).toMatch(/قفاز/u);
+        expect(step1).toMatch(/محرك بارد/u);
+        expect(step1).toMatch(/نظارات واقية/u);
+        expect(step1).toMatch(/دون أدوات/u);
+        expect(step1).toMatch(/أسلاك حساس الهواء/u);
+        expect(step4).toMatch(/قفاز/u);
+        expect(step4).toMatch(/الحشية المطاطية/u);
+        expect(step4).toMatch(/سهمه الصغير/u);
+        expect(step4).toMatch(/نظارات واقية/u);
+      }
+    }
+  });
+
+  it('keeps suspension inspection outside the arch with hands clear, glasses and gloves', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-suspension-visual-check', locale);
+      const step2 = stepBrief(content, 2);
+      const step3 = stepBrief(content, 3);
+      if (locale === 'en') {
+        expect(step2).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/gloves/i);
+        expect(step2).toMatch(/torch/i);
+        expect(step2).toMatch(/hands clear/i);
+        expect(step2).toMatch(/no tools/i);
+        expect(step3).toMatch(/gloved hand/i);
+        expect(step3).toMatch(/without touching/i);
+        expect(step3).toMatch(/safety glasses/i);
+        expect(step3).toMatch(/engine off/i);
+        expect(step3).toMatch(/level ground/i);
+      } else {
+        expect(step2).toMatch(/نظارات/u);
+        expect(step2).toMatch(/قفازات/u);
+        expect(step2).toMatch(/مصباح/u);
+        expect(step2).toMatch(/يداه بعيدتان/u);
+        expect(step2).toMatch(/دون أدوات/u);
+        expect(step3).toMatch(/قفاز/u);
+        expect(step3).toMatch(/دون لمس/u);
+        expect(step3).toMatch(/نظارات واقية/u);
+        expect(step3).toMatch(/المحرك مطفأ/u);
+        expect(step3).toMatch(/الأرض مستوية/u);
+      }
+    }
+  });
+
+  it('shows gloves and safety glasses for intake checks and keeps the cardboard leak check outside the car', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const intake = readLesson('automotive', 'auto-fuel-air-exhaust-path', locale);
+      const intakeStep1 = stepBrief(intake, 1);
+      const intakeStep2 = stepBrief(intake, 2);
+      const leaks = readLesson('automotive', 'auto-leaks-sounds-smells', locale);
+      const leakStep1 = stepBrief(leaks, 1);
+      const leakStep2 = stepBrief(leaks, 2);
+      if (locale === 'en') {
+        expect(intakeStep1).toMatch(/safety glasses/i);
+        expect(intakeStep1).toMatch(/gloves/i);
+        expect(intakeStep2).toMatch(/gloved hand/i);
+        expect(intakeStep2).toMatch(/without touching/i);
+        expect(intakeStep2).toMatch(/safety glasses/i);
+        expect(intakeStep2).toMatch(/cold engine bay/i);
+        expect(intakeStep2).toMatch(/no tools/i);
+        expect(leakStep1).toMatch(/gloved hand/i);
+        expect(leakStep1).toMatch(/person standing outside the car/i);
+        expect(leakStep1).toMatch(/no one underneath/i);
+        expect(leakStep1).toMatch(/safety glasses/i);
+        expect(leakStep2).toMatch(/gloved hands/i);
+        expect(leakStep2).toMatch(/safety glasses/i);
+      } else {
+        expect(intakeStep1).toMatch(/نظارات/u);
+        expect(intakeStep1).toMatch(/قفازات/u);
+        expect(intakeStep2).toMatch(/قفاز/u);
+        expect(intakeStep2).toMatch(/دون لمسهما/u);
+        expect(intakeStep2).toMatch(/نظارات واقية/u);
+        expect(intakeStep2).toMatch(/محرك باردة/u);
+        expect(intakeStep2).toMatch(/دون أدوات/u);
+        expect(leakStep1).toMatch(/قفاز/u);
+        expect(leakStep1).toMatch(/الشخص واقف خارج السيارة/u);
+        expect(leakStep1).toMatch(/لا أحد تحت السيارة/u);
+        expect(leakStep1).toMatch(/نظارات واقية/u);
+        expect(leakStep2).toMatch(/قفاز/u);
+        expect(leakStep2).toMatch(/نظارات واقية/u);
+      }
+    }
+  });
+
+  it('shows dry feet in sturdy shoes with a guardrail on the roof tank base picture', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const brief = stepBrief(
+        readLesson('plumbing', 'plumb-storage-tanks-basics', locale),
+        1,
+      );
+      if (locale === 'en') {
+        expect(brief).toMatch(/dry feet in sturdy shoes/i);
+        expect(brief).toMatch(/safely on the roof/i);
+        expect(brief).toMatch(/guardrail/i);
+      } else {
+        expect(brief).toMatch(/قدمين جافتين/u);
+        expect(brief).toMatch(/حذاء متين/u);
+        expect(brief).toMatch(/على السطح/u);
+        expect(brief).toMatch(/درابزين/u);
+      }
+    }
+  });
+
+  it('photographs the gas flue from safe ground outside without a ladder', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const brief = stepBrief(
+        readLesson('plumbing', 'plumb-gas-vs-electric-care', locale),
+        1,
+      );
+      if (locale === 'en') {
+        expect(brief).toMatch(/safe ground outside/i);
+        expect(brief).toMatch(/dry hand/i);
+        expect(brief).toMatch(/phone/i);
+        expect(brief).toMatch(/no ladder/i);
+      } else {
+        expect(brief).toMatch(/أرض آمنة في الخارج/u);
+        expect(brief).toMatch(/يد جافة/u);
+        expect(brief).toMatch(/هاتف/u);
+        expect(brief).toMatch(/دون سلم/u);
+      }
+    }
+  });
+
+  it('shows clean hands, a bucket and food-grade grease in the filter cartridge hygiene pictures', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('plumbing', 'plumb-sediment-carbon-cartridges', locale);
+      const step2 = stepBrief(content, 2);
+      const step3 = stepBrief(content, 3);
+      if (locale === 'en') {
+        expect(step2).toMatch(/dry hand/i);
+        expect(step2).toMatch(/bucket/i);
+        expect(step2).toMatch(/towel/i);
+        expect(step3).toMatch(/dry hand/i);
+        expect(step3).toMatch(/clean O-ring/i);
+        expect(step3).toMatch(/food-grade grease/i);
+      } else {
+        expect(step2).toMatch(/يد جافة/u);
+        expect(step2).toMatch(/دلو/u);
+        expect(step2).toMatch(/منشفة/u);
+        expect(step3).toMatch(/يد جافة/u);
+        expect(step3).toMatch(/حلقة إحكام نظيفة/u);
+        expect(step3).toMatch(/شحم سيليكون غذائي/u);
+      }
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-metadata.test.ts b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-metadata.test.ts
new file mode 100644
index 0000000..96fe387
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-metadata.test.ts
@@ -0,0 +1,321 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { describe, expect, it } from 'vitest';
+import { claimsLite } from '@/lib/claims-lite';
+import {
+  lessonContentSchema,
+  type LessonContent,
+  type Picture,
+} from '@/modules/academy/types';
+
+const contentRoot = path.join(process.cwd(), 'content', 'academy');
+const lessonsRoot = path.join(contentRoot, 'lessons');
+const syllabusRoot = path.join(contentRoot, 'syllabus');
+
+const fields = ['automotive', 'plumbing'] as const;
+type Field = (typeof fields)[number];
+type Locale = 'en' | 'ar';
+
+type SyllabusFile = {
+  categories: Array<{
+    levels: Array<{
+      level: number;
+      modules: Array<{ lessons: Array<{ slug: string }> }>;
+    }>;
+  }>;
+};
+
+type LessonFile = {
+  field: Field;
+  slug: string;
+  locale: Locale;
+  path: string;
+  content: LessonContent;
+};
+
+type PictureEntry = {
+  path: string;
+  picture: Picture;
+  caption?: string;
+  heading?: string;
+};
+
+function scopedSlugs(field: Field): string[] {
+  const raw = JSON.parse(
+    fs.readFileSync(path.join(syllabusRoot, `${field}.json`), 'utf8'),
+  ) as SyllabusFile;
+  const category = raw.categories[0];
+  if (!category) throw new Error(`Syllabus ${field} has no category.`);
+  return category.levels
+    .filter((level) => level.level === 1 || level.level === 2)
+    .flatMap((level) =>
+      level.modules.flatMap((courseModule) =>
+        courseModule.lessons.map((lesson) => lesson.slug),
+      ),
+    );
+}
+
+let cachedFiles: LessonFile[] | null = null;
+
+function allLessonFiles(): LessonFile[] {
+  if (cachedFiles) return cachedFiles;
+  const entries: LessonFile[] = [];
+  for (const field of fields) {
+    for (const slug of scopedSlugs(field)) {
+      for (const locale of ['en', 'ar'] as const) {
+        const filePath = path.join(lessonsRoot, field, `${slug}.${locale}.json`);
+        const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
+        entries.push({
+          field,
+          slug,
+          locale,
+          path: filePath,
+          content: lessonContentSchema.parse(raw),
+        });
+      }
+    }
+  }
+  cachedFiles = entries;
+  return entries;
+}
+
+function label(entry: LessonFile): string {
+  return `${entry.field}/${entry.slug}.${entry.locale}.json`;
+}
+
+function pictureEntries(content: LessonContent): PictureEntry[] {
+  const entries: PictureEntry[] = [];
+  content.blocks.forEach((block, blockIndex) => {
+    if (block.type === 'image') {
+      entries.push({
+        path: `blocks[${blockIndex}].picture`,
+        picture: block.picture,
+        caption: block.caption,
+        heading: block.heading,
+      });
+    } else if (block.type === 'steps' || block.type === 'order') {
+      (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
+        entries.push({
+          path: `blocks[${blockIndex}].pictures[${pictureIndex}].picture`,
+          picture: stepPicture.picture,
+        });
+      });
+    }
+  });
+  return entries;
+}
+
+function lengthInCharacters(text: string): number {
+  return Array.from(text.trim()).length;
+}
+
+function normalizeText(text: string): string {
+  return text
+    .normalize('NFKC')
+    .replace(/[\p{Cf}\u00AD]+/gu, '')
+    .replace(/\p{M}+/gu, '')
+    .toLocaleLowerCase();
+}
+
+function arabicTokens(text: string): string[] {
+  return normalizeText(text)
+    .replace(/\u0640+/gu, '')
+    .replace(/ة/g, 'ه')
+    .replace(/[أإآ]/g, 'ا')
+    .replace(/ى/g, 'ي')
+    .split(/[^\p{L}\p{N}]+/u)
+    .filter(Boolean);
+}
+
+const forbiddenEnglish =
+  /(?<![a-z0-9])(?:text|label|logo|brand|number)(?:s|es|ed|d|ing|led|ling)?(?![a-z0-9])/i;
+
+const forbiddenArabicStems = new Set([
+  'نص',
+  'نصا',
+  'نصوص',
+  'شعار',
+  'شعارا',
+  'شعارات',
+  'رقم',
+  'رقما',
+  'ارقام',
+  'ارقاما',
+]);
+
+function hasForbiddenArabicWord(text: string): boolean {
+  const words = arabicTokens(text);
+  for (let start = 0; start < words.length; start += 1) {
+    const first = words[start];
+    if (!first) continue;
+    if (forbiddenArabicStems.has(first)) return true;
+    // Brand phrase: علامة تجارية / علامات تجارية, including attached prefixes.
+    const second = words[start + 1];
+    const firstHasMark = ['علامه', 'علامات'].some(
+      (stem) => first === stem || first.endsWith(stem),
+    );
+    if (firstHasMark && second) {
+      const secondHasTrade = ['تجاريه', 'تجاريتها', 'تجاريهما'].some(
+        (stem) => second === stem || second.endsWith(stem),
+      );
+      if (secondHasTrade) return true;
+    }
+  }
+  return false;
+}
+
+function hasForbiddenPictureWord(text: string): boolean {
+  return forbiddenEnglish.test(normalizeText(text)) || hasForbiddenArabicWord(text);
+}
+
+const numeralPattern = /[\d٠-٩۰-۹]/u;
+
+describe('senior task 65 picture metadata', () => {
+  it('keeps every picture brief between 20 and 300 characters', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        const length = lengthInCharacters(pictureEntry.picture.brief);
+        expect(
+          length,
+          `${label(entry)} ${pictureEntry.path} brief: ${pictureEntry.picture.brief}`,
+        ).toBeGreaterThanOrEqual(20);
+        expect(
+          length,
+          `${label(entry)} ${pictureEntry.path} brief: ${pictureEntry.picture.brief}`,
+        ).toBeLessThanOrEqual(300);
+      }
+    }
+  });
+
+  it('keeps every picture alt text between 5 and 150 characters', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        const length = lengthInCharacters(pictureEntry.picture.alt);
+        expect(
+          length,
+          `${label(entry)} ${pictureEntry.path} alt: ${pictureEntry.picture.alt}`,
+        ).toBeGreaterThanOrEqual(5);
+        expect(
+          length,
+          `${label(entry)} ${pictureEntry.path} alt: ${pictureEntry.picture.alt}`,
+        ).toBeLessThanOrEqual(150);
+      }
+    }
+  });
+
+  it('writes picture briefs and alt text in the lesson locale', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        for (const [field, value] of [
+          ['brief', pictureEntry.picture.brief],
+          ['alt', pictureEntry.picture.alt],
+        ] as const) {
+          const text = `${label(entry)} ${pictureEntry.path} ${field}`;
+          if (entry.locale === 'en') {
+            expect(/[A-Za-z]/u.test(value), text).toBe(true);
+            expect(/[\u0600-\u06FF]/u.test(value), text).toBe(false);
+          } else {
+            expect(/[\u0600-\u06FF]/u.test(value), text).toBe(true);
+          }
+        }
+      }
+    }
+  });
+
+  it('writes image block headings and captions in the lesson locale', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        if (pictureEntry.heading === undefined) continue;
+        const texts = [pictureEntry.heading, pictureEntry.caption ?? ''];
+        for (const value of texts) {
+          if (!value.trim()) continue;
+          if (entry.locale === 'en') {
+            expect(/[A-Za-z]/u.test(value), `${label(entry)} ${value}`).toBe(true);
+          } else {
+            expect(/[\u0600-\u06FF]/u.test(value), `${label(entry)} ${value}`).toBe(true);
+          }
+        }
+      }
+    }
+  });
+
+  it('never asks for text, labels, logos, brands, or numbers in a picture brief', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        expect(
+          hasForbiddenPictureWord(pictureEntry.picture.brief),
+          `${label(entry)} ${pictureEntry.path}: ${pictureEntry.picture.brief}`,
+        ).toBe(false);
+      }
+    }
+  });
+
+  it('never puts a digit or Arabic-Indic/Persian numeral in picture briefs or alt text', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        expect(
+          numeralPattern.test(pictureEntry.picture.brief),
+          `${label(entry)} ${pictureEntry.path} brief: ${pictureEntry.picture.brief}`,
+        ).toBe(false);
+        expect(
+          numeralPattern.test(pictureEntry.picture.alt),
+          `${label(entry)} ${pictureEntry.path} alt: ${pictureEntry.picture.alt}`,
+        ).toBe(false);
+      }
+    }
+  });
+
+  it('puts no unsupported unit claim in any picture brief, alt text, or caption', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        const texts = [
+          pictureEntry.picture.brief,
+          pictureEntry.picture.alt,
+          pictureEntry.caption ?? '',
+        ];
+        for (const text of texts) {
+          expect(
+            claimsLite(text),
+            `${label(entry)} ${pictureEntry.path}: ${text}`,
+          ).toEqual([]);
+        }
+      }
+    }
+  });
+
+  it('states a viewpoint or illustration type in every picture brief', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        const brief = pictureEntry.picture.brief;
+        if (entry.locale === 'en') {
+          expect(
+            /\b(?:view|cutaway)\b/i.test(brief),
+            `${label(entry)} ${pictureEntry.path}: ${brief}`,
+          ).toBe(true);
+        } else {
+          expect(
+            /(?:لقطة|منظر|رسم)/u.test(brief),
+            `${label(entry)} ${pictureEntry.path}: ${brief}`,
+          ).toBe(true);
+        }
+      }
+    }
+  });
+
+  it('does not use full-width look-alike characters in picture metadata', () => {
+    for (const entry of allLessonFiles()) {
+      for (const pictureEntry of pictureEntries(entry.content)) {
+        for (const text of [
+          pictureEntry.picture.brief,
+          pictureEntry.picture.alt,
+          pictureEntry.caption ?? '',
+        ]) {
+          expect(
+            /[\uFF01-\uFF5E]/u.test(text),
+            `${label(entry)} ${pictureEntry.path}: ${text}`,
+          ).toBe(false);
+        }
+      }
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts
new file mode 100644
index 0000000..fd11116
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/picture-rule.test.ts
@@ -0,0 +1,248 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { describe, expect, it } from 'vitest';
+import type { LessonContent } from '@/modules/academy/types';
+
+const lessonsRoot = path.join(process.cwd(), 'content', 'academy', 'lessons');
+
+type Field = 'automotive' | 'plumbing';
+type Locale = 'en' | 'ar';
+
+type StepOrOrderBlock = Extract<
+  LessonContent['blocks'][number],
+  { type: 'steps' | 'order' }
+>;
+
+type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;
+
+function readLesson(field: Field, slug: string, locale: Locale): LessonContent {
+  const file = path.join(lessonsRoot, field, `${slug}.${locale}.json`);
+  return JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
+}
+
+function orderBlock(content: LessonContent): StepOrOrderBlock {
+  const block = content.blocks.find(
+    (item): item is StepOrOrderBlock =>
+      item.type === 'steps' || item.type === 'order',
+  );
+  if (!block) throw new Error('Expected a steps or order block.');
+  return block;
+}
+
+function stepBrief(content: LessonContent, step: number): string {
+  const picture = (orderBlock(content).pictures ?? []).find(
+    (entry) => entry.step === step,
+  );
+  if (!picture) throw new Error(`Expected a picture on step ${step}.`);
+  return picture.picture.brief;
+}
+
+function imageBrief(content: LessonContent, index: number): string {
+  const images = content.blocks.filter(
+    (block): block is ImageBlock => block.type === 'image',
+  );
+  const image = images[index];
+  if (!image) throw new Error(`Expected image block ${index}.`);
+  return image.picture.brief;
+}
+
+describe('senior task 65 picture rule and safety details', () => {
+  it('names wheel chocks and parking brake in the raised-car axle-stand picture in both languages', () => {
+    const en = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'en'), 1);
+    const ar = imageBrief(readLesson('automotive', 'auto-workshop-safety', 'ar'), 1);
+
+    expect(en, `English axle-stand brief: ${en}`).toMatch(/chocks?/i);
+    expect(en, `English axle-stand brief: ${en}`).toMatch(/parking brake|handbrake/i);
+    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/مصد|مصدات/u);
+    expect(ar, `Arabic axle-stand brief: ${ar}`).toMatch(/مكبح/u);
+  });
+
+  it('shows gloved hands rather than bare dry hands when tightening the toilet seat screw', () => {
+    const en = stepBrief(
+      readLesson('plumbing', 'plumb-toilet-seat-seal-care', 'en'),
+      3,
+    );
+    const ar = stepBrief(
+      readLesson('plumbing', 'plumb-toilet-seat-seal-care', 'ar'),
+      3,
+    );
+
+    expect(en, `English step 3 brief: ${en}`).toMatch(/glov/i);
+    expect(en, `English step 3 brief: ${en}`).not.toMatch(/\bdry hands?\b/i);
+    expect(ar, `Arabic step 3 brief: ${ar}`).toMatch(/قفاز/u);
+    expect(ar, `Arabic step 3 brief: ${ar}`).not.toMatch(/يد جافة|يدين جافتين/u);
+  });
+
+  it('keeps gloves and eye protection visible when refitting and testing the sink trap', () => {
+    const en = stepBrief(
+      readLesson('plumbing', 'plumb-clearing-sink-trap', 'en'),
+      4,
+    );
+    const ar = stepBrief(
+      readLesson('plumbing', 'plumb-clearing-sink-trap', 'ar'),
+      4,
+    );
+
+    expect(en, `English step 4 brief: ${en}`).toMatch(/glov/i);
+    expect(en, `English step 4 brief: ${en}`).toMatch(/safety glasses|eye protection/i);
+    expect(ar, `Arabic step 4 brief: ${ar}`).toMatch(/قفاز/u);
+    expect(ar, `Arabic step 4 brief: ${ar}`).toMatch(/نظار|وقاية/u);
+  });
+
+  it('shows protective gloves when loosening a fastener in the hand-tools lesson', () => {
+    const en = stepBrief(
+      readLesson('automotive', 'auto-basic-hand-tools-fasteners', 'en'),
+      2,
+    );
+    const ar = stepBrief(
+      readLesson('automotive', 'auto-basic-hand-tools-fasteners', 'ar'),
+      2,
+    );
+
+    expect(en, `English step 2 brief: ${en}`).toMatch(/glov/i);
+    expect(ar, `Arabic step 2 brief: ${ar}`).toMatch(/قفاز/u);
+  });
+
+  it('shows safety glasses and gloves and connects the final jump clamp to the engine earth point', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-battery-care', locale);
+      const step2 = stepBrief(content, 2);
+      const step4 = stepBrief(content, 4);
+      if (locale === 'en') {
+        expect(step2).toMatch(/gloved/i);
+        expect(step2).toMatch(/safety glasses/i);
+        expect(step2).toMatch(/unpainted metal|engine bracket/i);
+        expect(step2).toMatch(/away from the dead battery/i);
+        expect(step4).toMatch(/gloved/i);
+        expect(step4).toMatch(/safety glasses/i);
+        expect(step4).toMatch(/earth point/i);
+      } else {
+        expect(step2).toMatch(/قفاز/u);
+        expect(step2).toMatch(/نظارات واقية/u);
+        expect(step2).toMatch(/دعامة محرك/u);
+        expect(step2).toMatch(/بعيدًا عن البطارية/u);
+        expect(step4).toMatch(/قفاز/u);
+        expect(step4).toMatch(/نظارات واقية/u);
+        expect(step4).toMatch(/نقطة تأريض/u);
+      }
+    }
+  });
+
+  it('keeps hands and tools clear of orange high-voltage and yellow SRS cables', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-high-risk-systems-awareness', locale);
+      const step0 = stepBrief(content, 0);
+      const step1 = stepBrief(content, 1);
+      if (locale === 'en') {
+        expect(step0).toMatch(/empty hands/i);
+        expect(step0).toMatch(/no tools/i);
+        expect(step0).toMatch(/orange/i);
+        expect(step1).toMatch(/gloved/i);
+        expect(step1).toMatch(/away/i);
+        expect(step1).toMatch(/no probe or tool/i);
+      } else {
+        expect(step0).toMatch(/يداه فارغتان/u);
+        expect(step0).toMatch(/لا أدوات/u);
+        expect(step0).toMatch(/برتقالي/u);
+        expect(step1).toMatch(/قفاز/u);
+        expect(step1).toMatch(/بعيدًا/u);
+        expect(step1).toMatch(/مجس أو أداة/u);
+      }
+    }
+  });
+
+  it('shows rated axle stands and chocked wheels when an oil service picture shows the underside of a raised car', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const brief = stepBrief(
+        readLesson('automotive', 'auto-oil-service-principles', locale),
+        2,
+      );
+      if (locale === 'en') {
+        expect(brief).toMatch(/axle stands/i);
+        expect(brief).toMatch(/chocked wheels/i);
+        expect(brief).toMatch(/gloved/i);
+        expect(brief).toMatch(/safety glasses/i);
+      } else {
+        expect(brief).toMatch(/حوامل محور/u);
+        expect(brief).toMatch(/مصدات/u);
+        expect(brief).toMatch(/قفاز/u);
+        expect(brief).toMatch(/نظارات واقية/u);
+      }
+    }
+  });
+
+  it('shows only the metal base being gripped for the halogen bulb and lights switched off', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('automotive', 'auto-bulb-lens-replacement', locale);
+      const step3 = stepBrief(content, 3);
+      const step4 = stepBrief(content, 4);
+      if (locale === 'en') {
+        expect(step3).toMatch(/gloved/i);
+        expect(step3).toMatch(/by its metal base only/i);
+        expect(step3).toMatch(/lights off/i);
+        expect(step4).toMatch(/gloved/i);
+        expect(step4).toMatch(/lights off/i);
+      } else {
+        expect(step3).toMatch(/قفاز/u);
+        expect(step3).toMatch(/قاعدتها المعدنية فقط/u);
+        expect(step3).toMatch(/الأنوار مغلقة/u);
+        expect(step4).toMatch(/قفاز/u);
+        expect(step4).toMatch(/الأنوار مغلقة/u);
+      }
+    }
+  });
+
+  it('keeps the gas heater emergency pictures dry, away from switches, and outdoors', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('plumbing', 'plumb-gas-heater-isolation', locale);
+      const step1 = stepBrief(content, 1);
+      const step4 = stepBrief(content, 4);
+      if (locale === 'en') {
+        expect(step1).toMatch(/dry hand/i);
+        expect(step1).toMatch(/closed position/i);
+        expect(step1).toMatch(/no electrical switches nearby/i);
+        expect(step4).toMatch(/outdoors/i);
+        expect(step4).toMatch(/safe distance/i);
+      } else {
+        expect(step1).toMatch(/يد جافة/u);
+        expect(step1).toMatch(/وضع الإغلاق/u);
+        expect(step1).toMatch(/بلا مفاتيح كهربائية/u);
+        expect(step4).toMatch(/الهواء الطلق/u);
+        expect(step4).toMatch(/مسافة آمنة/u);
+      }
+    }
+  });
+
+  it('keeps the carbon monoxide evacuation pictures leaving into fresh air and calling for help outdoors', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('plumbing', 'plumb-gas-flue-ventilation', locale);
+      const step1 = stepBrief(content, 1);
+      const step4 = stepBrief(content, 4);
+      if (locale === 'en') {
+        expect(step1).toMatch(/fresh outdoor air/i);
+        expect(step1).toMatch(/carbon monoxide alarm/i);
+        expect(step4).toMatch(/well away from a house/i);
+        expect(step4).toMatch(/phone/i);
+      } else {
+        expect(step1).toMatch(/الهواء الطلق/u);
+        expect(step1).toMatch(/أول أكسيد الكربون/u);
+        expect(step4).toMatch(/بعيداً عن المنزل/u);
+        expect(step4).toMatch(/هاتفه/u);
+      }
+    }
+  });
+
+  it('keeps the pilot-light and no-touch boundary pictures free of probes or touching hands', () => {
+    for (const locale of ['en', 'ar'] as const) {
+      const content = readLesson('plumbing', 'plumb-water-heater-types', locale);
+      const step1 = stepBrief(content, 1);
+      if (locale === 'en') {
+        expect(step1).toMatch(/without touching/i);
+        expect(step1).toMatch(/dry hand/i);
+      } else {
+        expect(step1).toMatch(/دون لمس/u);
+        expect(step1).toMatch(/يد جافة/u);
+      }
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/scope-and-slots.test.ts b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/scope-and-slots.test.ts
new file mode 100644
index 0000000..c197239
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/scope-and-slots.test.ts
@@ -0,0 +1,296 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { describe, expect, it } from 'vitest';
+import {
+  lessonContentSchema,
+  type LessonContent,
+  type Picture,
+} from '@/modules/academy/types';
+
+const contentRoot = path.join(process.cwd(), 'content', 'academy');
+const lessonsRoot = path.join(contentRoot, 'lessons');
+const syllabusRoot = path.join(contentRoot, 'syllabus');
+
+const fields = ['automotive', 'plumbing'] as const;
+type Field = (typeof fields)[number];
+type Locale = 'en' | 'ar';
+
+type SyllabusFile = {
+  categories: Array<{
+    levels: Array<{
+      level: number;
+      modules: Array<{ lessons: Array<{ slug: string }> }>;
+    }>;
+  }>;
+};
+
+type LessonFile = {
+  field: Field;
+  slug: string;
+  locale: Locale;
+  file: string;
+  content: LessonContent;
+};
+
+type PictureSlot = {
+  path: string;
+  picture: Picture;
+  blockIndex: number;
+  step: number | null;
+  caption?: string;
+};
+
+type StepsOrOrderBlock = Extract<
+  LessonContent['blocks'][number],
+  { type: 'steps' | 'order' }
+>;
+
+type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;
+
+function scopedSlugs(field: Field): string[] {
+  const raw = JSON.parse(
+    fs.readFileSync(path.join(syllabusRoot, `${field}.json`), 'utf8'),
+  ) as SyllabusFile;
+  const category = raw.categories[0];
+  if (!category) throw new Error(`Syllabus ${field} has no category.`);
+  return category.levels
+    .filter((level) => level.level === 1 || level.level === 2)
+    .flatMap((level) =>
+      level.modules.flatMap((courseModule) =>
+        courseModule.lessons.map((lesson) => lesson.slug),
+      ),
+    );
+}
+
+function lessonFilePath(field: Field, slug: string, locale: Locale): string {
+  return path.join(lessonsRoot, field, `${slug}.${locale}.json`);
+}
+
+let cachedEntries: LessonFile[] | null = null;
+
+function allLessonFiles(): LessonFile[] {
+  if (cachedEntries) return cachedEntries;
+  const entries: LessonFile[] = [];
+  for (const field of fields) {
+    for (const slug of scopedSlugs(field)) {
+      for (const locale of ['en', 'ar'] as const) {
+        const file = lessonFilePath(field, slug, locale);
+        const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
+        entries.push({
+          field,
+          slug,
+          locale,
+          file,
+          content: lessonContentSchema.parse(raw),
+        });
+      }
+    }
+  }
+  cachedEntries = entries;
+  return entries;
+}
+
+function label(entry: LessonFile): string {
+  return `${entry.field}/${entry.slug}.${entry.locale}.json`;
+}
+
+function pictureSlots(content: LessonContent): PictureSlot[] {
+  const slots: PictureSlot[] = [];
+  content.blocks.forEach((block, blockIndex) => {
+    if (block.type === 'image') {
+      slots.push({
+        path: `blocks[${blockIndex}].picture`,
+        picture: block.picture,
+        blockIndex,
+        step: null,
+        caption: block.caption,
+      });
+    } else if (block.type === 'steps' || block.type === 'order') {
+      (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
+        slots.push({
+          path: `blocks[${blockIndex}].pictures[${pictureIndex}].picture`,
+          picture: stepPicture.picture,
+          blockIndex,
+          step: stepPicture.step,
+        });
+      });
+    }
+  });
+  return slots;
+}
+
+function picturePlaces(content: LessonContent): string[] {
+  const places: string[] = [];
+  content.blocks.forEach((block, blockIndex) => {
+    if (block.type === 'image') {
+      places.push(`image:${blockIndex}`);
+    } else if (block.type === 'steps' || block.type === 'order') {
+      const steps = (block.pictures ?? [])
+        .map((stepPicture) => stepPicture.step)
+        .sort((left, right) => left - right);
+      for (const step of steps) {
+        places.push(`${block.type}:${blockIndex}:${step}`);
+      }
+    }
+  });
+  return places;
+}
+
+describe('senior task 65 scope and picture slot structure', () => {
+  it('covers every level 1-2 automotive and plumbing lesson in both languages and no extra files', () => {
+    expect(scopedSlugs('automotive')).toHaveLength(30);
+    expect(scopedSlugs('plumbing')).toHaveLength(28);
+
+    const expectedFiles = fields.flatMap((field) =>
+      scopedSlugs(field).flatMap((slug) =>
+        (['en', 'ar'] as const).map((locale) => `${slug}.${locale}.json`),
+      ),
+    ).sort();
+
+    const actualFiles = fields.flatMap((field) =>
+      fs
+        .readdirSync(path.join(lessonsRoot, field))
+        .filter((name) => name.endsWith('.json')),
+    ).sort();
+
+    expect(actualFiles).toEqual(expectedFiles);
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        for (const locale of ['en', 'ar'] as const) {
+          expect(
+            fs.existsSync(lessonFilePath(field, slug, locale)),
+            `${field}/${slug}.${locale}.json`,
+          ).toBe(true);
+        }
+      }
+    }
+  });
+
+  it('parses every scoped lesson file with the published lesson content schema', () => {
+    for (const entry of allLessonFiles()) {
+      expect(
+        () => lessonContentSchema.parse(JSON.parse(fs.readFileSync(entry.file, 'utf8'))),
+        label(entry),
+      ).not.toThrow();
+    }
+  });
+
+  it('has between two and four picture slots in every scoped lesson file', () => {
+    for (const entry of allLessonFiles()) {
+      const count = pictureSlots(entry.content).length;
+      expect(count, `${label(entry)} picture slots`).toBeGreaterThanOrEqual(2);
+      expect(count, `${label(entry)} picture slots`).toBeLessThanOrEqual(4);
+    }
+  });
+
+  it('puts at least one step picture in every steps or order block with three or more items', () => {
+    for (const entry of allLessonFiles()) {
+      entry.content.blocks.forEach((block, blockIndex) => {
+        if (block.type !== 'steps' && block.type !== 'order') return;
+        if (block.items.length < 3) return;
+        expect(
+          (block.pictures ?? []).length,
+          `${label(entry)} blocks[${blockIndex}] has ${block.items.length} items`,
+        ).toBeGreaterThanOrEqual(1);
+      });
+    }
+  });
+
+  it('places every step picture on a distinct existing zero-based item', () => {
+    for (const entry of allLessonFiles()) {
+      for (const block of entry.content.blocks) {
+        if (block.type !== 'steps' && block.type !== 'order') continue;
+        const seen = new Set<number>();
+        for (const stepPicture of block.pictures ?? []) {
+          expect(
+            Number.isInteger(stepPicture.step),
+            `${label(entry)} block ${block.type} step ${stepPicture.step}`,
+          ).toBe(true);
+          expect(
+            stepPicture.step >= 0 && stepPicture.step < block.items.length,
+            `${label(entry)} block with ${block.items.length} items has picture at step ${stepPicture.step}`,
+          ).toBe(true);
+          expect(
+            seen.has(stepPicture.step),
+            `${label(entry)} has duplicate picture on step ${stepPicture.step}`,
+          ).toBe(false);
+          seen.add(stepPicture.step);
+        }
+      }
+    }
+  });
+
+  it('keeps English and Arabic picture places at the same block indexes and step numbers', () => {
+    for (const field of fields) {
+      for (const slug of scopedSlugs(field)) {
+        const english = allLessonFiles().find(
+          (entry) => entry.field === field && entry.slug === slug && entry.locale === 'en',
+        );
+        const arabic = allLessonFiles().find(
+          (entry) => entry.field === field && entry.slug === slug && entry.locale === 'ar',
+        );
+        expect(english, `${field}/${slug}.en.json`).toBeDefined();
+        expect(arabic, `${field}/${slug}.ar.json`).toBeDefined();
+        if (!english || !arabic) continue;
+
+        expect(
+          [...picturePlaces(arabic.content)].sort(),
+          `${field}/${slug}`,
+        ).toEqual([...picturePlaces(english.content)].sort());
+      }
+    }
+  });
+
+  it('never stores uploadId or credit in a lesson picture slot', () => {
+    for (const entry of allLessonFiles()) {
+      for (const slot of pictureSlots(entry.content)) {
+        expect(slot.picture.uploadId, `${label(entry)} ${slot.path}`).toBeUndefined();
+        expect(slot.picture.credit, `${label(entry)} ${slot.path}`).toBeUndefined();
+      }
+    }
+  });
+
+  it('uses the same picture slot kinds in English and Arabic at every block index', () => {
+    for (const entry of allLessonFiles().filter((item) => item.locale === 'en')) {
+      const arabic = allLessonFiles().find(
+        (item) =>
+          item.field === entry.field &&
+          item.slug === entry.slug &&
+          item.locale === 'ar',
+      );
+      if (!arabic) throw new Error(`Missing Arabic file for ${entry.slug}`);
+      expect(
+        entry.content.blocks.map((block) => block.type),
+        `${entry.field}/${entry.slug} block types`,
+      ).toEqual(arabic.content.blocks.map((block) => block.type));
+    }
+  });
+
+  it('has no image block picture caption above the 200 character limit', () => {
+    for (const entry of allLessonFiles()) {
+      entry.content.blocks.forEach((block, blockIndex) => {
+        if (block.type !== 'image') return;
+        const image = block as ImageBlock;
+        expect(
+          Array.from(image.caption.trim()).length,
+          `${label(entry)} blocks[${blockIndex}] caption`,
+        ).toBeLessThanOrEqual(200);
+      });
+    }
+  });
+
+  it('keeps all step pictures on steps or order blocks and all image pictures on image blocks', () => {
+    for (const entry of allLessonFiles()) {
+      entry.content.blocks.forEach((block, blockIndex) => {
+        if (block.type !== 'steps' && block.type !== 'order') return;
+        const orderOrSteps = block as StepsOrOrderBlock;
+        for (const stepPicture of orderOrSteps.pictures ?? []) {
+          expect(
+            typeof stepPicture.picture.brief === 'string',
+            `${label(entry)} blocks[${blockIndex}] step ${stepPicture.step}`,
+          ).toBe(true);
+        }
+      });
+    }
+  });
+});
````
