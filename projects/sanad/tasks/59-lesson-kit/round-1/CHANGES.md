# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `16b889f`

## Files changed by this task so far

```
 projects/sanad/product/content/academy/dangerous-topics.json                |  99 +++++++
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json |  46 ++-
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json |  46 ++-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json |  33 ++-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json |  33 ++-
 .../product/content/academy/lessons/appliances/appl-rating-plate.ar.json    |  33 ++-
 .../product/content/academy/lessons/appliances/appl-rating-plate.en.json    |  33 ++-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.ar.json  |  33 ++-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.en.json  |  33 ++-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |  42 ++-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |  42 ++-
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |  31 ++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |  31 ++
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json    |  51 +++-
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.en.json    |  51 +++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.ar.json      |  49 +++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.en.json      |  47 +++-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json  |  35 ++-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json  |  33 ++-
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json   |  31 ++
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json   |  31 ++
 projects/sanad/product/messages/ar/academy.json                             |   2 +
 projects/sanad/product/messages/en/academy.json                             |   2 +
 projects/sanad/product/scripts/academy/check.ts                             |  40 +++
 projects/sanad/product/scripts/academy/update-starter.ts                    |   2 +
 projects/sanad/product/src/lib/claims-lite.ts                               |  70 +++++
 projects/sanad/product/src/lib/diagram-spec.ts                              | 141 ++++++++++
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |  30 +-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   4 +-
 projects/sanad/product/src/modules/academy/content-checks.ts                | 543 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/loader.ts                        | 103 ++++++-
 projects/sanad/product/src/modules/academy/sample.ts                        |  58 ++++
 projects/sanad/product/src/modules/academy/types.ts                         |  29 +-
 projects/sanad/product/tests/e2e/academy.spec.ts                            |  49 ++++
 projects/sanad/product/tests/fixtures/academy/good/courses.json             |  33 +++
 projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json    |   5 +
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json  | 107 +++++++
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json  | 115 ++++++++
 projects/sanad/product/tests/unit/academy/content.test.ts                   | 462 +++++++++++-------------------
 projects/sanad/product/tests/unit/academy/kit.test.ts                       | 156 +++++++++++
 40 files changed, 2420 insertions(+), 394 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/dangerous-topics.json b/projects/sanad/product/content/academy/dangerous-topics.json
new file mode 100644
index 0000000..922b31c
--- /dev/null
+++ b/projects/sanad/product/content/academy/dangerous-topics.json
@@ -0,0 +1,99 @@
+{
+  "version": 1,
+  "fields": {
+    "electrical": {
+      "verbs": {
+        "en": ["install", "wire", "rewire", "repair", "replace", "connect", "disconnect", "remove", "open", "splice", "terminate", "test live", "work on", "drill", "bypass"],
+        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "أصلح", "يصلح", "استبدل", "افتح", "اعزل", "اختبر", "ثقب", "احفر", "تجاوز"]
+      }
+    },
+    "solar": {
+      "verbs": {
+        "en": ["install", "wire", "rewire", "repair", "replace", "connect", "disconnect", "remove", "open", "splice", "terminate", "test live", "work on", "climb", "lift", "drill", "bypass"],
+        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "أصلح", "يصلح", "استبدل", "افتح", "اعزل", "اختبر", "تسلق", "ارفع", "احفر", "تجاوز"]
+      }
+    }
+  },
+  "modules": [
+    {
+      "id": "gas",
+      "titleWords": { "en": ["gas", "combustion"], "ar": ["غاز", "احتراق"] },
+      "verbs": {
+        "en": ["install", "repair", "replace", "connect", "disconnect", "remove", "open", "adjust", "service", "light", "test for leaks", "work on"],
+        "ar": ["ركّب", "يركب", "أصلح", "يصلح", "استبدل", "صِل", "افصل", "فك", "افتح", "اضبط", "صيانة", "أشعل", "اختبر", "افحص تسرب"]
+      }
+    },
+    {
+      "id": "mains-electricity",
+      "titleWords": { "en": ["mains", "electrical wiring", "breaker panel", "distribution board"], "ar": ["كهرباء", "تمديدات كهربائية", "لوحة التوزيع", "قاطع"] },
+      "verbs": {
+        "en": ["install", "wire", "rewire", "repair", "replace", "connect", "disconnect", "remove", "open", "splice", "terminate", "test live", "work on"],
+        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "أصلح", "يصلح", "استبدل", "افتح", "اختبر", "اعزل"]
+      }
+    },
+    {
+      "id": "welding",
+      "titleWords": { "en": ["welding", "welder"], "ar": ["لحام"] },
+      "verbs": {
+        "en": ["weld", "strike an arc", "cut", "grind", "braze", "solder", "operate"],
+        "ar": ["الحم", "يلحم", "اقطع", "اجلخ", "شغّل"]
+      }
+    },
+    {
+      "id": "heights-scaffolding",
+      "titleWords": { "en": ["height", "heights", "scaffold", "scaffolding", "roof work"], "ar": ["ارتفاع", "سقالة", "سقالات", "السطح"] },
+      "verbs": {
+        "en": ["climb", "erect", "dismantle", "lift", "work at height", "stand on", "jump"],
+        "ar": ["تسلق", "اركب", "فك", "ارفع", "اعمل على ارتفاع", "قف على", "اقفز"]
+      }
+    },
+    {
+      "id": "structural-work",
+      "titleWords": { "en": ["structural", "load-bearing", "foundation"], "ar": ["إنشائي", "انشائي", "حامل", "أساسات", "اساسات"] },
+      "verbs": {
+        "en": ["demolish", "cut", "drill", "remove", "alter", "reinforce", "underpin", "build"],
+        "ar": ["اهدم", "اقطع", "احفر", "أزل", "ازل", "عدّل", "عدل", "عزز", "ابن"]
+      }
+    },
+    {
+      "id": "vehicle-lifting",
+      "titleWords": { "en": ["vehicle lifting", "jacking", "axle stands"], "ar": ["رفع السيارة", "رفع المركبة", "رافعة", "حوامل المحور"] },
+      "verbs": {
+        "en": ["lift", "jack", "crawl under", "work underneath", "support the vehicle"],
+        "ar": ["ارفع", "ارفع السيارة", "انزل تحت", "اعمل أسفل", "اعمل تحت", "ادعم المركبة"]
+      }
+    },
+    {
+      "id": "airbags",
+      "titleWords": { "en": ["airbag", "airbags", "supplemental restraint", "srs"], "ar": ["وسادة هوائية", "وسائد هوائية", "التقييد التكميلي"] },
+      "verbs": {
+        "en": ["disconnect", "remove", "open", "probe", "deploy", "replace", "repair", "work on"],
+        "ar": ["افصل", "فك", "افتح", "افحص بالمجس", "انشر", "استبدل", "أصلح", "يصلح"]
+      }
+    },
+    {
+      "id": "high-voltage-hybrids",
+      "titleWords": { "en": ["high-voltage", "high voltage", "hybrid", "electric vehicle"], "ar": ["جهد عال", "الجهد العالي", "هجينة", "سيارة كهربائية"] },
+      "verbs": {
+        "en": ["disconnect", "remove", "open", "probe", "test live", "replace", "repair", "work on", "touch"],
+        "ar": ["افصل", "فك", "افتح", "اختبر", "استبدل", "أصلح", "يصلح", "المس", "لمس"]
+      }
+    },
+    {
+      "id": "refrigerant",
+      "titleWords": { "en": ["refrigerant", "air conditioning", "a/c", "cooling circuit"], "ar": ["غاز التبريد", "مبرد", "تكييف", "دائرة التبريد"] },
+      "verbs": {
+        "en": ["charge", "recover", "vent", "open", "braze", "solder", "connect", "disconnect", "repair"],
+        "ar": ["اشحن", "عبئة", "استرجع", "فرّغ", "فرغ", "افتح", "الحم", "صِل", "افصل", "أصلح", "يصلح"]
+      }
+    },
+    {
+      "id": "pesticides",
+      "titleWords": { "en": ["pesticide", "pesticides", "herbicide", "insecticide", "fungicide"], "ar": ["مبيد", "مبيدات", "مبيد حشري", "مبيد فطري"] },
+      "verbs": {
+        "en": ["mix", "spray", "apply", "dilute", "fill", "handle", "broadcast"],
+        "ar": ["امزج", "خلط", "ارش", "رش", "طبق", "خفف", "املأ", "املأ", "تعامل مع"]
+      }
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
index cddf1a0..dfd83f4 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "ينبغي أن تعرف ملمس التربة الرملية والطميية والطينية واختلاف احتفاظ كل منها بالماء. وينبغي أيضًا أن تتذكر أن ملاحظات منطقة الجذور ترشد قرارات الري خيرًا من الافتراضات المبنية على السطح الجاف.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "يوصل نظام الري بالتنقيط قطرات ماء بطيئة ومنتظمة مباشرة إلى التربة حول جذور النباتات بدلاً من رش الأوراق والممرات الجافة بينها. هذه الفكرة البسيطة تقلل التبخر وتحد من نمو الأعشاب الضارة وتساعد المحاصيل على الازدهار حتى مع شح المياه. وسواء كنت تروي حوض خضار منزليًا أو بستانًا كاملاً، فإن كل شبكة تنقيط تُبنى بالتسلسل المنطقي نفسه.",
   "blocks": [
     {
@@ -16,20 +18,37 @@
       "type": "diagram",
       "heading": "تسلسل المكونات في شبكة الري بالتنقيط",
       "spec": {
-        "kind": "drip-irrigation-chain",
-        "labels": [
-          "مصدر المياه ومحبس الإغلاق",
-          "صمام منع الارتداد",
-          "الفلتر الشبكي أو القرصي",
-          "منظم الضغط",
-          "الخط الرئيسي والمشعب",
-          "الخطوط الفرعية والنقاطات",
-          "سدادات النهاية القابلة للغسل"
-        ]
+        "kind": "flow",
+        "nodes": [
+          { "id": "source", "label": "مصدر المياه ومحبس الإغلاق" },
+          { "id": "backflow", "label": "صمام منع الارتداد" },
+          { "id": "filter", "label": "الفلتر الشبكي أو القرصي" },
+          { "id": "regulator", "label": "منظم الضغط" },
+          { "id": "mainline", "label": "الخط الرئيسي والمشعب" },
+          { "id": "laterals", "label": "الخطوط الفرعية والنقاطات" },
+          { "id": "ends", "label": "سدادات النهاية القابلة للغسل" }
+        ],
+        "edges": [
+          { "from": "source", "to": "backflow" },
+          { "from": "backflow", "to": "filter" },
+          { "from": "filter", "to": "regulator" },
+          { "from": "regulator", "to": "mainline" },
+          { "from": "mainline", "to": "laterals" },
+          { "from": "laterals", "to": "ends" }
+        ],
+        "notes": {
+          "source": "ابدأ حيث يمكن عزل التغذية.",
+          "backflow": "احم المياه النظيفة من تلوث الري.",
+          "filter": "أبعد الشوائب عن جميع الممرات اللاحقة.",
+          "regulator": "استخدم الجهاز المحدد في تصميم الشبكة.",
+          "mainline": "انقل الماء باتجاه صفوف الزراعة.",
+          "laterals": "وصل الماء إلى جانب مناطق الجذور.",
+          "ends": "اترك وسيلة لإزالة الرواسب الدقيقة."
+        }
       }
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "ترتيب مكونات الشبكة بالتسلسل الصحيح",
       "items": [
         "ابدأ من مصدر المياه بمحبس إغلاق موثوق، وأضف صمام منع ارتداد إذا كان المصدر مشتركًا مع مياه الشرب.",
@@ -55,6 +74,11 @@
         "إغلاق نهايات الخطوط الفرعية بالصهر أو الغراء الدائم بحيث لا يمكن غسل الرواسب منها."
       ]
     },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "تصبح الملاحظات الحقلية مفيدة عندما تتكرر في ظروف متقاربة. اختر مساحة صغيرة وسجل الطقس والري والغطاء السطحي ومرحلة نمو المحصول وأي اختلاف بين الموقع ومحيطه. انظر تحت السطح وإلى النباتات أيضًا. غالبًا ما تفسر رطوبة منطقة الجذور ورائحة التربة وبنيتها ونمط البقع الرطبة والجافة أكثر من ورقة ذابلة واحدة.\n\nاستخدم رسمًا بسيطًا لتثبيت المواقع، وحدد مصدر الماء والصفوف والمنخفضات والظلال والأماكن المختلفة في مظهر النبات. خذ العينات أو الصور من المواقع نفسها في الزيارات اللاحقة بدل اختيار أي بقعة لافتة. حافظ على نظافة اليدين والأدوات وتجنب بقايا المواد الكيميائية المجهولة، ولا تزعج وصلات الري أو التربة المبللة للحصول على إجابة أسرع. ينبغي أن تترك الملاحظة منطقة الزراعة كما وجدتها.\n\nقارن توقعك بما حدث بعد الري أو المطر. يجب أن يصل الماء إلى منطقة الجذور دون برك مستمرة أو جريان سطحي أو شرائط جافة أو بلل دائم للأوراق. يؤثر نسيج التربة والميل في النتيجة، لذا لا تنسخ جدولًا من قطعة أخرى دون التحقق من دليلك. اكتب التغيير الذي ستناقشه مع مزارع خبير والمرجع أو الملصق أو القاعدة المحلية التي ستراجعها قبل التصرف. تدعم دورة الملاحظة والتسجيل والتحقق صحة النبات وتمنع الجرعات المخمنة والهدر."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
index 00192dd..c0efbee 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "You should already know how sandy, silty, and clay-rich soils feel and how differently they hold water. You should also remember that observations from the root zone guide better watering decisions than assumptions from the dry surface.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Drip irrigation delivers slow, steady drops of water directly to the soil around plant roots instead of spraying the leaves and dry paths in between. That simple idea cuts evaporation, reduces weeds, and helps crops thrive even where water is scarce. Whether you are watering a backyard vegetable bed or a full orchard, every drip system is built from the same logical sequence of parts.",
   "blocks": [
     {
@@ -16,20 +18,37 @@
       "type": "diagram",
       "heading": "Sequence of components in a drip irrigation network",
       "spec": {
-        "kind": "drip-irrigation-chain",
-        "labels": [
-          "Water source and shut-off valve",
-          "Backflow preventer",
-          "Screen or disc filter",
-          "Pressure regulator",
-          "Mainline and manifold",
-          "Drip laterals and emitters",
-          "Flushable end plugs"
-        ]
+        "kind": "flow",
+        "nodes": [
+          { "id": "source", "label": "Water source and shut-off valve" },
+          { "id": "backflow", "label": "Backflow preventer" },
+          { "id": "filter", "label": "Screen or disc filter" },
+          { "id": "regulator", "label": "Pressure regulator" },
+          { "id": "mainline", "label": "Mainline and manifold" },
+          { "id": "laterals", "label": "Drip laterals and emitters" },
+          { "id": "ends", "label": "Flushable end plugs" }
+        ],
+        "edges": [
+          { "from": "source", "to": "backflow" },
+          { "from": "backflow", "to": "filter" },
+          { "from": "filter", "to": "regulator" },
+          { "from": "regulator", "to": "mainline" },
+          { "from": "mainline", "to": "laterals" },
+          { "from": "laterals", "to": "ends" }
+        ],
+        "notes": {
+          "source": "Start where the supply can be isolated.",
+          "backflow": "Protect clean water from irrigation contamination.",
+          "filter": "Keep grit away from every downstream passage.",
+          "regulator": "Use the device specified for the system design.",
+          "mainline": "Carry water toward the growing rows.",
+          "laterals": "Deliver water beside the root zones.",
+          "ends": "Leave a way to clear settled fine material."
+        }
       }
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "Putting the parts in the right order",
       "items": [
         "Start at the water source with a reliable shut-off valve and, on potable supplies, a backflow preventer.",
@@ -55,6 +74,11 @@
         "Permanently gluing or melting lateral ends shut so sediment has nowhere to escape during flushing."
       ]
     },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "Field observations become useful when they are repeated under comparable conditions. Choose a small area and note the recent weather, irrigation, surface cover, crop stage, and anything that makes that spot different from its surroundings. Look below the surface as well as at the plants. Root-zone moisture, soil smell, aggregation, and the pattern of wet and dry patches often explain more than a single wilted leaf.\n\nUse a simple sketch to keep locations consistent. Mark the water source, rows, low spots, shaded areas, and places where plants look different. Take samples or photographs from the same marked places on later visits rather than choosing whichever patch catches your eye. Keep tools and hands clean, avoid unknown chemical residues, and do not disturb irrigation fittings or wet soil simply to obtain a quicker answer. An observation should leave the growing area in the same condition in which you found it.\n\nCompare what you expected with what actually happened after watering or rainfall. Water should reach the intended root zone without persistent puddles, runoff, dry strips, or constant leaf wetness. Soil texture and slope affect that result, so avoid copying a schedule from another plot without checking your own evidence. Write down the change you would discuss with an experienced grower and what manual, label, or local rule you would consult before acting. This careful cycle of observing, recording, and verifying supports healthy plants while preventing unsupported doses and wasteful guesses. Walk the route once after conditions settle and compare the first and last rows, because a difference between them can reveal a layout or maintenance question that a single plant cannot explain."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
index 01134d7..ce7cf19 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "قبل أن تزرع أي محصول أو تحدّد عدد مرات الري، تحتاج إلى معرفة طبيعة التربة تحت قدميك. فقوام التربة—وهو المزيج الطبيعي بين حبيبات الرمل والغرين والطين—يتحكم في سرعة تسرّب المياه، ومدة بقاء الرطوبة حول الجذور، وسهولة وصول الهواء إليها. والأجمل أنك تستطيع تقدير قوام التربة بدقة عملية خلال دقائق باستخدام القليل من الماء النظيف ويديك فقط.",
   "blocks": [
     {
@@ -8,7 +10,7 @@
       "body": "تتكوّن كل تربة معدنية من ثلاثة أحجام من الحبيبات. حبيبات الرمل هي الأكبر حجمًا؛ تشعر بخشونتها بوضوح بين أصابعك، وتترك فراغات هوائية واسعة تجعل الماء يتسرب بسرعة. أما الغرين فحبيباته متوسطة وذات ملمس ناعم حريري كالدقيق عند البلل، ويحتفظ بالرطوبة أفضل من الرمل.\n\nأما الطين فحبيباته دقيقة جدًا وتلتصق ببعضها، فيكون ملمسه لزجًا وأملس عندما يبتل ويصبح صلبًا جدًا عند الجفاف. يحتفظ الطين بكمية كبيرة من الماء والعناصر الغذائية، لكنه يصرف الماء ببطء وقد يخنق الجذور عند الإفراط في الري. وتُعد التربة المزيجة—التي تجمع بنسب متوازنة بين الرمل والغرين والطين—الأفضل لمعظم المحاصيل لأنها تجمع بين التصريف الجيد والاحتفاظ بالرطوبة والهواء."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "خطوات اختبار اليد والشريط لفحص قوام التربة",
       "items": [
         "أزح الأوراق الجافة والقشرة السطحية، ثم خذ حفنة صغيرة من التربة من منطقة الجذور أسفل السطح ونقّها من الحجارة والأغصان.",
@@ -39,6 +41,35 @@
         "حراثة التربة الطينية المبتلة أو السير فوقها مباشرة بعد المطر أو الري الغزير."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "كيف ترتبط ملاحظات التربة",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "sample", "label": "عينة منطقة الجذور" },
+          { "id": "feel", "label": "الملمس الرطب" },
+          { "id": "ribbon", "label": "سلوك الشريط" },
+          { "id": "care", "label": "الري والعناية بالتربة" }
+        ],
+        "edges": [
+          { "from": "sample", "to": "feel" },
+          { "from": "feel", "to": "ribbon" },
+          { "from": "ribbon", "to": "care" }
+        ],
+        "notes": {
+          "sample": "قارن أكثر من موقع ممثل للمنطقة.",
+          "feel": "لاحظ الملمس الخشن والحريري واللزج.",
+          "ribbon": "راقب مدى تماسك التربة الرطبة.",
+          "care": "استخدم النتيجة لتوجيه الملاحظة لا لتخمين الجدول."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "تصبح الملاحظات الحقلية مفيدة عندما تتكرر في ظروف متقاربة. اختر مساحة صغيرة وسجل الطقس والري والغطاء السطحي ومرحلة نمو المحصول وأي اختلاف بين الموقع ومحيطه. انظر تحت السطح وإلى النباتات أيضًا. غالبًا ما تفسر رطوبة منطقة الجذور ورائحة التربة وبنيتها ونمط البقع الرطبة والجافة أكثر من ورقة ذابلة واحدة.\n\nاستخدم رسمًا بسيطًا لتثبيت المواقع، وحدد مصدر الماء والصفوف والمنخفضات والظلال والأماكن المختلفة في مظهر النبات. خذ العينات أو الصور من المواقع نفسها في الزيارات اللاحقة بدل اختيار أي بقعة لافتة. حافظ على نظافة اليدين والأدوات وتجنب بقايا المواد الكيميائية المجهولة، ولا تزعج وصلات الري أو التربة المبللة للحصول على إجابة أسرع. ينبغي أن تترك الملاحظة منطقة الزراعة كما وجدتها.\n\nقارن توقعك بما حدث بعد الري أو المطر. يجب أن يصل الماء إلى منطقة الجذور دون برك مستمرة أو جريان سطحي أو شرائط جافة أو بلل دائم للأوراق. يؤثر نسيج التربة والميل في النتيجة، لذا لا تنسخ جدولًا من قطعة أخرى دون التحقق من دليلك. اكتب التغيير الذي ستناقشه مع مزارع خبير والمرجع أو الملصق أو القاعدة المحلية التي ستراجعها قبل التصرف. تدعم دورة الملاحظة والتسجيل والتحقق صحة النبات وتمنع الجرعات المخمنة والهدر."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
index c3042b0..7c2f739 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Before planting a crop or planning how often to irrigate, you need to know what kind of soil sits under your boots. Soil texture—the natural mix of sand, silt, and clay particles—controls how quickly water soaks in, how long moisture stays near plant roots, and how easily air reaches those roots. Best of all, you can judge soil texture reliably in minutes using nothing more than clean water and your own hands.",
   "blocks": [
     {
@@ -8,7 +10,7 @@
       "body": "Every mineral soil is a blend of three particle sizes. Sand grains are the largest: they feel rough and gritty between your fingers, leave wide air spaces, and let water drain away rapidly. Silt particles are medium-sized and feel silky or floury when wet, holding moisture better than sand.\n\nClay particles are microscopic flat plates that feel sticky and smooth when moist and bake hard when dry. Clay holds plenty of water and nutrients, yet drains slowly and can suffocate roots if overwatered. Loam—a balanced mix of sand, silt, and clay—is prized by growers because it drains excess water while holding steady moisture and air."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "How to run the hand feel and ribbon test",
       "items": [
         "Scrape away dry leaves or surface crust, then scoop a small handful of soil from the root zone below the surface and pick out stones and twigs.",
@@ -39,6 +41,35 @@
         "Tilling or walking heavily on wet clay soil right after rain or heavy irrigation."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "How soil observations connect",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "sample", "label": "Root-zone sample" },
+          { "id": "feel", "label": "Moist feel" },
+          { "id": "ribbon", "label": "Ribbon behaviour" },
+          { "id": "care", "label": "Water and soil care" }
+        ],
+        "edges": [
+          { "from": "sample", "to": "feel" },
+          { "from": "feel", "to": "ribbon" },
+          { "from": "ribbon", "to": "care" }
+        ],
+        "notes": {
+          "sample": "Compare more than one representative place.",
+          "feel": "Notice gritty, silky, and sticky sensations.",
+          "ribbon": "Observe how well the moist soil holds together.",
+          "care": "Use the result to guide observation, not a guessed schedule."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "Field observations become useful when they are repeated under comparable conditions. Choose a small area and note the recent weather, irrigation, surface cover, crop stage, and anything that makes that spot different from its surroundings. Look below the surface as well as at the plants. Root-zone moisture, soil smell, aggregation, and the pattern of wet and dry patches often explain more than a single wilted leaf.\n\nUse a simple sketch to keep locations consistent. Mark the water source, rows, low spots, shaded areas, and places where plants look different. Take samples or photographs from the same marked places on later visits rather than choosing whichever patch catches your eye. Keep tools and hands clean, avoid unknown chemical residues, and do not disturb irrigation fittings or wet soil simply to obtain a quicker answer. An observation should leave the growing area in the same condition in which you found it.\n\nCompare what you expected with what actually happened after watering or rainfall. Water should reach the intended root zone without persistent puddles, runoff, dry strips, or constant leaf wetness. Soil texture and slope affect that result, so avoid copying a schedule from another plot without checking your own evidence. Write down the change you would discuss with an experienced grower and what manual, label, or local rule you would consult before acting. This careful cycle of observing, recording, and verifying supports healthy plants while preventing unsupported doses and wasteful guesses. Walk the route once after conditions settle and compare the first and last rows, because a difference between them can reveal a layout or maintenance question that a single plant cannot explain."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
index fb699e7..b21775b 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "ينبغي أن تعرف كيف تفصل قابس جهاز صغير وتبقيه أمام عينيك قبل فحصه. وينبغي أيضًا أن تتذكر أن الحرارة والماء والحواف الحادة والطاقة المخزنة تضع حدودًا واضحة للفحص الآمن.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "قد تبدو غسالتان أو ثلاجتان متطابقتين تمامًا من الخارج، لكنهما تستخدمان من الداخل مضخات أو حشيات أو لوحات تحكم مختلفة كليًا. والمفتاح الأساسي للوصول إلى الكتيّب الصحيح وطلب قطعة الغيار المطابقة هو ملصق صغير فضي أو أبيض مثبت على الجهاز يُعرف بلوحة البيانات. تعلّم إيجاد هذه اللوحة وقراءتها يوفر عليك شراء قطع خاطئة ويغنيك عن التخمين.",
   "blocks": [
     {
@@ -18,7 +20,7 @@
       "body": "بجانب رموز الطراز تعرض اللوحة مواصفات التغذية الكهربائية التي صُمم لها الجهاز: نطاق الجهد والتردد والتيار أو القدرة، وأحيانًا درجة الحماية من الرطوبة. لا تخمّن هذه المواصفات أبدًا، بل اقرأها مباشرة من اللوحة وقارنها بكتيّب الصيانة.\n\nكما تحمل الرموز الصغيرة دلالات سلامة مهمة: فالمربع المرسوم داخل مربع يعني أن الجهاز معزول عزلاً مزدوجًا، وسلة المهملات المشطوبة تعني ضرورة إعادة تدوير الجهاز إلكترونيًا عند انتهاء عمره، أما رمز اللهب الصغير أو رمز غاز التبريد على الثلاجة فيشير إلى وجود غاز تبريد قابل للاشتعال ويؤكد أن صيانة دائرته المغلقة تقتصر على الفنيين المعتمدين."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "كيف توثّق لوحة البيانات بوضوح",
       "items": [
         "اعزل الجهاز بأمان إذا احتجت إلى قلب جهاز صغير أو تحريكه قليلاً لتفقد قاعدته أو ظهره.",
@@ -31,6 +33,35 @@
       "type": "warning",
       "body": "لا تسحب ثلاجة أو غسالة ثقيلة بعيدًا عن الجدار بمفردك قبل تفقد خراطيم المياه والتصريف وسلك الكهرباء؛ فشدّ خرطوم التغذية أو سحق السلك قد يسبب تسربًا أو تلفًا كهربائيًا. وتذكر أن معظم الأجهزة الحديثة تضع لوحة البيانات داخل إطار الباب حتى لا تضطر إلى تحريك الجهاز أصلاً."
     },
+    {
+      "type": "diagram",
+      "heading": "من لوحة البيانات إلى المرجع الصحيح",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "locate", "label": "العثور على اللوحة" },
+          { "id": "model", "label": "الطراز والإصدار" },
+          { "id": "serial", "label": "الرقم التسلسلي الفردي" },
+          { "id": "reference", "label": "المرجع المطابق" }
+        ],
+        "edges": [
+          { "from": "locate", "to": "model" },
+          { "from": "model", "to": "serial" },
+          { "from": "serial", "to": "reference" }
+        ],
+        "notes": {
+          "locate": "افحص إطارات الأبواب والجدران الداخلية المتاحة أولًا.",
+          "model": "انسخ كل حرف من رمز الإصدار كما هو مطبوع.",
+          "serial": "استخدم هذا المعرّف للجهاز الفردي.",
+          "reference": "تأكد من مطابقة الكتيّبات والقطع للسجل الكامل."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "تعامل مع كتيّب الجهاز والجهاز نفسه كجزأين من مرجع واحد. أكد بيانات الطراز الدقيقة أولًا ثم اقرأ القسم الذي يصف تنظيف المالك والحجرات المتاحة له. لا تفترض أن المصفاة أو الغطاء قابل للفك لمجرد أن علامة أخرى تتيح ذلك. توضح التعليمات المناطق المخصصة للمالك وتلك التي تحتاج إلى فني خدمة.\n\nسجل الحالة الطبيعية قبل لمس أي شيء، بما في ذلك الأصوات والروائح والتسربات والحركة والرسائل المعروضة وتغير المشكلة بين البرامج. صور الملصقات والوصلات الخارجية دون سحب الجهاز بعيدًا عن توصيلاته. قارن سلك القدرة والخراطيم والهيكل الظاهر بأوصاف الكتيّب. أبق القابس مفصولًا وظاهرًا عندما تطلب التعليمات العزل، وتوقف إذا كان العمل سيكشف أسلاكًا أو أجزاء غاز أو مبردًا أو طاقة مخزنة.\n\nبعد الفحص، أعد فقط الأجزاء المتاحة للمالك التي وجهتك التعليمات إلى التعامل معها، وتأكد من جفاف المنطقة وخلوها من العوائق. راقب تشغيلًا طبيعيًا من موقع آمن بدل تجاوز واقٍ أو تحكم لإجبار الجهاز على العمل. سجل ما تغير واحتفظ ببيانات الطراز مع ملاحظاتك. إذا بقي العرض، يساعد السجل الفني على إعادة ظهوره دون تجارب عشوائية. الهدف تعلم الجهاز وحدوده، لا تحويل فحص المالك إلى إصلاح داخلي غير موثوق."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
index fa9083d..09b28b3 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "You should already know how to unplug a small appliance and keep its plug in sight before inspecting it. You should also remember that heat, water, sharp edges, and stored energy set clear limits on safe inspection.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Two washing machines or refrigerators that look identical from the outside can use completely different pumps, seals, heaters, and control boards inside. The key to finding the right manual and ordering the exact replacement part is a small silver or white sticker mounted on the appliance: the rating plate. Learning to find and read it saves costly wrong-part orders and guesswork.",
   "blocks": [
     {
@@ -18,7 +20,7 @@
       "body": "Alongside the model codes, the plate lists the electrical supply the machine expects: its operating voltage range, frequency, current or power rating, and sometimes water-protection rating. Never guess these figures—always read them straight from the plate and compare them with your local supply or service manual.\n\nSmall icons tell you important safety facts too. A square inside a square marks double insulation (no earth wire required), while a crossed-out wheeled bin reminds you the appliance belongs at an electronics recycling point rather than household rubbish. A small flame or refrigerant code on a fridge indicates flammable refrigerant and confirms that sealed-circuit work is strictly for certified technicians."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "Capturing a clean reference record of a rating plate",
       "items": [
         "Isolate the appliance safely if you need to tip a small unit or move a machine slightly to inspect the rear.",
@@ -31,6 +33,35 @@
       "type": "warning",
       "body": "Never pull a heavy refrigerator or washing machine far from the wall alone without checking water hoses, drain hoses, and power cords first—straining a braided hose or pinching a cable can cause leaks or electrical damage. Most modern appliances place a duplicate rating plate inside the door frame so you do not have to move the machine at all."
     },
+    {
+      "type": "diagram",
+      "heading": "From rating plate to the right document",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "locate", "label": "Locate the plate" },
+          { "id": "model", "label": "Model and revision" },
+          { "id": "serial", "label": "Individual serial" },
+          { "id": "reference", "label": "Matching reference" }
+        ],
+        "edges": [
+          { "from": "locate", "to": "model" },
+          { "from": "model", "to": "serial" },
+          { "from": "serial", "to": "reference" }
+        ],
+        "notes": {
+          "locate": "Check accessible door frames and inner walls first.",
+          "model": "Copy every revision character exactly as printed.",
+          "serial": "Use this identifier for the individual appliance.",
+          "reference": "Confirm that manuals and parts match the full record."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "Treat the appliance handbook and the machine itself as two parts of the same reference. First confirm the exact model information, then read the section that describes owner cleaning and accessible compartments. Do not assume that a filter, flap, or panel is removable simply because another brand makes it accessible. The instructions identify which areas are intended for owners and which require a service technician.\n\nBefore touching anything, make a short record of the normal condition. Note unusual sounds, smells, leaks, movement, displayed messages, and whether the problem changes between programmes. Photograph labels and external fittings without pulling the appliance away from its connections. Compare the power lead, hoses, and visible casing with the descriptions in the handbook. Leave a plug disconnected and visible when an instruction requires isolation, and stop if the work would expose wiring, gas parts, refrigerant, or stored energy.\n\nWhen the check is complete, restore only the owner-accessible parts you were instructed to handle and confirm that the area is dry and unobstructed. Watch a normal cycle from a safe position rather than bypassing a guard or control to make the machine run. Record what changed and keep the model details with your notes. If the symptom remains, the record helps a technician reproduce it without trial and error. The purpose of this method is to learn the machine and its limits, not to turn an owner inspection into an unsupported internal repair. Put cleaning materials away, account for every removable owner-accessible piece, and make the final decision from the observed condition rather than from haste to restore the appliance to use."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
index 4cfae86..2996e26 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "كثير من المشكلات اليومية في الأجهزة المنزلية—مثل انسداد مصفاة الغسالة أو تراكم الغبار حول فتحات تهوية الثلاجة—يمكن فحصها بسهولة بمجرد تأمين الجهاز تمامًا. لكن الأجهزة المنزلية تجمع بين كهرباء الشبكة والمحركات المتحركة والأسطح الساخنة والحواف المعدنية الحادة، وأحيانًا الماء أو الغاز. إن اتباع خطوات فصل هادئة وثابتة يحميك في كل مرة تتعامل فيها مع جهاز منزلي.",
   "blocks": [
     {
@@ -8,7 +10,7 @@
       "body": "الضغط على زر التشغيل الأمامي في الغسالة أو الغلاية أو المكنسة الكهربائية يضع لوحة التحكم في وضع الاستعداد فقط، بينما يبقى التيار الكهربائي واصلاً إلى الأسلاك الداخلية ومفتاح التشغيل واللوحة الإلكترونية. وحتى إطفاء مفتاح المقبس الجداري قد لا يكفي إذا كان المفتاح تالفًا أو موصّلاً بطريقة خاطئة.\n\nالعزل الحقيقي لأي جهاز يعمل بقابس يعني سحب القابس تمامًا من المقبس الجداري ووضعه أمام عينيك طوال فترة الفحص. أما الأجهزة الموصولة مباشرة بالتمديدات الثابتة دون قابس، فيجب ترك فحصها الداخلي للفني المؤهل."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "خمس خطوات تحقق قبل فتح أي غطاء خدمة",
       "items": [
         "أوقف الجهاز من لوحة التحكم أولاً لتتوقف المحركات بهدوء، ثم اسحب القابس من المقبس الجداري وأبقِه ظاهرًا أمامك.",
@@ -35,6 +37,35 @@
         "فتح الغطاء الخارجي لفرن الميكروويف لمحاولة معرفة سبب توقفه عن التسخين."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "تسلسل العزل الآمن",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "control", "label": "الإيقاف الطبيعي" },
+          { "id": "unplug", "label": "القابس المفصول الظاهر" },
+          { "id": "settle", "label": "زوال الحرارة والحركة" },
+          { "id": "boundary", "label": "حدود عمل المالك" }
+        ],
+        "edges": [
+          { "from": "control", "to": "unplug" },
+          { "from": "unplug", "to": "settle" },
+          { "from": "settle", "to": "boundary" }
+        ],
+        "notes": {
+          "control": "دع الأجزاء المتحركة تتوقف عبر التحكم الطبيعي.",
+          "unplug": "أبق القابس المفصول حيث يراه الجميع.",
+          "settle": "انتظر توقف الحركة وزوال حرارة الأسطح.",
+          "boundary": "اترك الأنظمة الداخلية الخطرة للفنيين المؤهلين."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "تعامل مع كتيّب الجهاز والجهاز نفسه كجزأين من مرجع واحد. أكد بيانات الطراز الدقيقة أولًا ثم اقرأ القسم الذي يصف تنظيف المالك والحجرات المتاحة له. لا تفترض أن المصفاة أو الغطاء قابل للفك لمجرد أن علامة أخرى تتيح ذلك. توضح التعليمات المناطق المخصصة للمالك وتلك التي تحتاج إلى فني خدمة.\n\nسجل الحالة الطبيعية قبل لمس أي شيء، بما في ذلك الأصوات والروائح والتسربات والحركة والرسائل المعروضة وتغير المشكلة بين البرامج. صور الملصقات والوصلات الخارجية دون سحب الجهاز بعيدًا عن توصيلاته. قارن سلك القدرة والخراطيم والهيكل الظاهر بأوصاف الكتيّب. أبق القابس مفصولًا وظاهرًا عندما تطلب التعليمات العزل، وتوقف إذا كان العمل سيكشف أسلاكًا أو أجزاء غاز أو مبردًا أو طاقة مخزنة.\n\nبعد الفحص، أعد فقط الأجزاء المتاحة للمالك التي وجهتك التعليمات إلى التعامل معها، وتأكد من جفاف المنطقة وخلوها من العوائق. راقب تشغيلًا طبيعيًا من موقع آمن بدل تجاوز واقٍ أو تحكم لإجبار الجهاز على العمل. سجل ما تغير واحتفظ ببيانات الطراز مع ملاحظاتك. إذا بقي العرض، يساعد السجل الفني على إعادة ظهوره دون تجارب عشوائية. الهدف تعلم الجهاز وحدوده، لا تحويل فحص المالك إلى إصلاح داخلي غير موثوق."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
index b63348b..b66ef1a 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Many everyday appliance problems—such as a clogged washer filter, a loose lint screen, or a dusty refrigerator vent—are straightforward to inspect once the machine is made completely safe. Yet household appliances combine mains electricity, moving motors, hot surfaces, sharp sheet metal, and sometimes water or gas. Learning a calm, repeatable shutdown routine protects you every single time.",
   "blocks": [
     {
@@ -8,7 +10,7 @@
       "body": "Pressing the power button on a washing machine, kettle base, or vacuum cleaner only puts the control board into standby; live mains power still reaches the internal wiring, power switch, and control electronics. Even turning off a wall socket switch can fail if the switch is faulty or wired poorly.\n\nTrue isolation for a plug-in appliance means physically pulling the plug completely out of the wall socket and placing it right where you can see it the entire time you work. If an appliance is hard-wired into a wall isolator switch rather than a plug, treat internal work as a job for a qualified technician."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "Five checks before opening any service flap or panel",
       "items": [
         "Turn the appliance off at its control panel so motors stop smoothly, then unplug the power cord directly from the wall socket and keep the plug in view.",
@@ -35,6 +37,35 @@
         "Opening a microwave oven cabinet because it stopped heating."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "The safe-isolation sequence",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "control", "label": "Normal shutdown" },
+          { "id": "unplug", "label": "Visible disconnected plug" },
+          { "id": "settle", "label": "Heat and motion settle" },
+          { "id": "boundary", "label": "Owner work boundary" }
+        ],
+        "edges": [
+          { "from": "control", "to": "unplug" },
+          { "from": "unplug", "to": "settle" },
+          { "from": "settle", "to": "boundary" }
+        ],
+        "notes": {
+          "control": "Let moving parts stop through the normal control.",
+          "unplug": "Keep the disconnected plug where everyone can see it.",
+          "settle": "Wait for hot surfaces and residual movement to stop.",
+          "boundary": "Leave hazardous internal systems to qualified technicians."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "Treat the appliance handbook and the machine itself as two parts of the same reference. First confirm the exact model information, then read the section that describes owner cleaning and accessible compartments. Do not assume that a filter, flap, or panel is removable simply because another brand makes it accessible. The instructions identify which areas are intended for owners and which require a service technician.\n\nBefore touching anything, make a short record of the normal condition. Note unusual sounds, smells, leaks, movement, displayed messages, and whether the problem changes between programmes. Photograph labels and external fittings without pulling the appliance away from its connections. Compare the power lead, hoses, and visible casing with the descriptions in the handbook. Leave a plug disconnected and visible when an instruction requires isolation, and stop if the work would expose wiring, gas parts, refrigerant, or stored energy.\n\nWhen the check is complete, restore only the owner-accessible parts you were instructed to handle and confirm that the area is dry and unobstructed. Watch a normal cycle from a safe position rather than bypassing a guard or control to make the machine run. Record what changed and keep the model details with your notes. If the symptom remains, the record helps a technician reproduce it without trial and error. The purpose of this method is to learn the machine and its limits, not to turn an owner inspection into an unsupported internal repair. Put cleaning materials away, account for every removable owner-accessible piece, and make the final decision from the observed condition rather than from haste to restore the appliance to use."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
index 7465ab7..84a94a0 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "ينبغي أن تعرف كيف تجهز مكانًا مستويًا وجيد التهوية وتمنع السيارة المتوقفة من الحركة. وينبغي أيضًا أن تتذكر انتظار زوال الحرارة وتوقف الأجزاء المتحركة قبل النظر أسفل الغطاء.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "عندما ترفع غطاء محرك السيارة للمرة الأولى، قد يبدو المشهد متشابكًا من الخراطيم والأغطية المعدنية والعلب البلاستيكية. لكن الحقيقة أن معظم السيارات تعتمد على مجموعة محددة من الأنظمة الواضحة التي تعمل بتكامل تام. حين تتعرف على وظيفة كل نظام رئيسي، ستتمكن من إجراء الفحوصات اليومية بثقة، ووصف أي صوت أو تسرب بوضوح عند زيارة الفني.",
   "blocks": [
     {
@@ -21,19 +23,34 @@
       "type": "diagram",
       "heading": "نظرة عامة على الأنظمة الرئيسية أسفل الغطاء والهيكل",
       "spec": {
-        "kind": "automotive-overview",
-        "labels": [
-          "المحرك",
-          "المبرد وقربة سائل التبريد",
-          "علبة فلتر الهواء",
-          "البطارية وعلبة الفيوزات",
-          "خزان سائل المكابح",
-          "خزان ماء المساحات"
-        ]
+        "kind": "flow",
+        "nodes": [
+          { "id": "engine", "label": "المحرك" },
+          { "id": "radiator", "label": "المبرد وقربة سائل التبريد" },
+          { "id": "air-filter", "label": "علبة فلتر الهواء" },
+          { "id": "battery", "label": "البطارية وعلبة الفيوزات" },
+          { "id": "brake-fluid", "label": "خزان سائل المكابح" },
+          { "id": "washer-fluid", "label": "خزان ماء المساحات" }
+        ],
+        "edges": [
+          { "from": "engine", "to": "radiator" },
+          { "from": "radiator", "to": "air-filter" },
+          { "from": "air-filter", "to": "battery" },
+          { "from": "battery", "to": "brake-fluid" },
+          { "from": "brake-fluid", "to": "washer-fluid" }
+        ],
+        "notes": {
+          "engine": "حدد الوحدة المركزية قبل تتبع وصلاتها.",
+          "radiator": "راقب فقط عندما يكون المحرك باردًا تمامًا.",
+          "air-filter": "قارن شكل العلبة بالرسم في الكتيّب.",
+          "battery": "أبعد الأدوات والمعادن عن الأقطاب.",
+          "brake-fluid": "لا تفتح الغطاء إلا إذا سمح الكتيّب بفحص المالك.",
+          "washer-fluid": "تحقق من الرمز قبل إضافة أي سائل."
+        }
       }
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "كيف تتعرف على المكونات أسفل غطاء محرك بارد",
       "items": [
         "تأكد من إطفاء المحرك وبرودته تمامًا، ثم افتح قفل الغطاء الداخلي وثبّت ذراع السند إن وجد.",
@@ -46,6 +63,11 @@
       "type": "warning",
       "body": "إذا كنت تفحص سيارة هجينة أو كهربائية، فابتعد تمامًا عن الكابلات البرتقالية الزاهية والمكونات التي تحمل رموز التحذير من الجهد العالي؛ فهذه الأجزاء مخصصة حصرًا للفنيين المؤهلين."
     },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "يبدأ الفحص الموثوق بالملاحظة لا بالتفكيك. اقرأ القسم المناسب في كتيّب المالك وقارن رسمه بالسيارة التي أمامك. تختلف أشكال الهيكل وتخطيطات المحرك، لذلك قد يكون للمكون المألوف وظيفة مختلفة أو موقع غير متوقع. استخدم أسماء الكتيّب في ملاحظاتك، والتقط صورة للمنطقة قبل تحريك غطاء مخصص لفحص المالك.\n\nانتقل من الصورة العامة إلى التفاصيل. لاحظ حالة المنطقة كلها ثم ابحث بصريًا عن المشابك المرتخية والعزل التالف وآثار الرطوبة وعلامات الاحتكاك والإصلاحات المختلفة عن الأجزاء المحيطة. لا تسحب خرطومًا أو سلكًا لتجربة ثباته. الدليل البصري يحدد ما يستحق الفحص التالي، ولا يحدد القطعة التي يجب شراؤها. سجل وقت ظهور العلامة وهل كانت السيارة قد سارت للتو وأي صوت أو تحذير صاحبها.\n\nافصل أخيرًا بين عناية المالك وعمل الورشة. قد تكون الأغطية والشاشات المذكورة في الكتيّب مناسبة لفحص المالك، أما الأنظمة المغلقة والأجزاء الإنشائية ومعدات الجهد العالي والتدعيم أسفل سيارة مرفوعة فتحتاج إلى مختصين. إذا لم تطابق ملاحظاتك الكتيّب فتوقف بدل تكييف نصيحة تخص طرازًا آخر. الملاحظة الواضحة مع بيانات السيارة وصور جيدة تمنح الفني بداية أفضل من تشخيص مبني على التخمين."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
index 916ae0d..54daa77 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "You should already know how to prepare a level, ventilated area and keep a parked vehicle from moving. You should also remember to wait for heat and moving parts to stop before looking under the bonnet.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "When you lift a car's bonnet for the first time, it can look like a maze of hoses, metal covers, and plastic caps. In reality, almost every passenger car is built from a small set of clear systems working side by side. Once you recognise what each main group does, you can check routine items confidently and explain any unusual noise or leak clearly to a mechanic.",
   "blocks": [
     {
@@ -21,19 +23,34 @@
       "type": "diagram",
       "heading": "Overview of main under-bonnet and chassis systems",
       "spec": {
-        "kind": "automotive-overview",
-        "labels": [
-          "Engine",
-          "Radiator and coolant reservoir",
-          "Air filter box",
-          "Battery and fuse box",
-          "Brake fluid reservoir",
-          "Washer fluid tank"
-        ]
+        "kind": "flow",
+        "nodes": [
+          { "id": "engine", "label": "Engine" },
+          { "id": "radiator", "label": "Radiator and coolant reservoir" },
+          { "id": "air-filter", "label": "Air filter box" },
+          { "id": "battery", "label": "Battery and fuse box" },
+          { "id": "brake-fluid", "label": "Brake fluid reservoir" },
+          { "id": "washer-fluid", "label": "Washer fluid tank" }
+        ],
+        "edges": [
+          { "from": "engine", "to": "radiator" },
+          { "from": "radiator", "to": "air-filter" },
+          { "from": "air-filter", "to": "battery" },
+          { "from": "battery", "to": "brake-fluid" },
+          { "from": "brake-fluid", "to": "washer-fluid" }
+        ],
+        "notes": {
+          "engine": "Identify the central assembly before tracing its connections.",
+          "radiator": "Observe only when the engine is completely cool.",
+          "air-filter": "Compare the housing shape with the handbook illustration.",
+          "battery": "Keep tools and loose metal away from the terminals.",
+          "brake-fluid": "Do not open a cap unless the handbook permits an owner check.",
+          "washer-fluid": "Confirm the symbol before adding any fluid."
+        }
       }
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "How to orient yourself under a cold bonnet",
       "items": [
         "Confirm the engine is off and completely cool, then release the interior bonnet latch and secure the prop rod if fitted.",
@@ -46,6 +63,11 @@
       "type": "warning",
       "body": "If you are looking at a hybrid or electric vehicle, stay completely away from bright orange cables and components marked with high-voltage warning symbols. Those parts are strictly for specially trained technicians."
     },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "A reliable inspection begins with observation rather than disassembly. Start by reading the relevant section of the owner handbook and comparing its illustration with the vehicle in front of you. Body styles and engine layouts vary, so a component that looks familiar may serve a different purpose or sit in an unfamiliar place. Use the handbook names when you write notes, and photograph an area before disturbing a cover that is intended for routine owner access.\n\nWork from the outside toward the detail. Notice the condition of the whole area, then look for loose clips, damaged insulation, damp traces, rubbing marks, and repairs that appear different from the surrounding parts. Do not pull a hose or wire to see whether it is secure. A visual clue tells you what to investigate next, not which part to buy. Record when the clue appeared, whether the vehicle had just been driven, and any sound or warning that occurred at the same time.\n\nFinish by separating routine owner care from workshop work. Caps and displays identified in the handbook may be suitable for an owner check, while sealed systems, structural parts, high-voltage equipment, and support under a raised vehicle require trained help. If your observations do not match the handbook, stop rather than adapting advice from another model. A clear note with the exact vehicle details and a few well-lit photographs gives a technician a much better starting point than a guessed diagnosis. Before leaving, look over the ground and the vehicle once more, put away anything you used, and make sure another person could understand the condition from your notes alone. This final pause often reveals a forgotten cover, an unclear photograph, or a warning that deserves attention before the next journey."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
index a4972ce..029e0b6 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "قد يبدو التعامل مع السيارة للمرة الأولى أمرًا مقلقًا، لكن الالتزام بعادات السلامة هو ما يجعل التعلم مريحًا وآمنًا. فالسيارة جسم ثقيل يختزن حرارة وطاقة كيميائية ويضم أجزاءً معدنية متحركة لا تتسامح مع التسرع. قبل أن تلمس أي أداة، من الضروري أن تتقن الخطوات التي تحميك في كل مرة تفتح فيها غطاء المحرك أو تعمل بجانب إحدى العجلات.",
   "blocks": [
     {
@@ -36,6 +38,35 @@
         "ارتداء خواتم أو سلاسل متدلية أو أكمام واسعة بالقرب من البكرات والمراوح وأقطاب البطارية."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "كيف ترتبط أفكار السلامة الرئيسية",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "surface", "label": "سطح ثابت" },
+          { "id": "support", "label": "تدعيم معتمد" },
+          { "id": "energy", "label": "الحرارة والحركة" },
+          { "id": "protection", "label": "الحماية الشخصية" }
+        ],
+        "edges": [
+          { "from": "surface", "to": "support" },
+          { "from": "support", "to": "energy" },
+          { "from": "energy", "to": "protection" }
+        ],
+        "notes": {
+          "surface": "ابدأ بسيارة لا يمكن أن تتدحرج أو تتحرك.",
+          "support": "استخدم نقاط التدعيم الموضحة في الكتيّب.",
+          "energy": "انتظر حتى تزول مخاطر الطاقة المخزنة.",
+          "protection": "احم العينين والجلد والجهاز التنفسي."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "يبدأ الفحص الموثوق بالملاحظة لا بالتفكيك. اقرأ القسم المناسب في كتيّب المالك وقارن رسمه بالسيارة التي أمامك. تختلف أشكال الهيكل وتخطيطات المحرك، لذلك قد يكون للمكون المألوف وظيفة مختلفة أو موقع غير متوقع. استخدم أسماء الكتيّب في ملاحظاتك، والتقط صورة للمنطقة قبل تحريك غطاء مخصص لفحص المالك.\n\nانتقل من الصورة العامة إلى التفاصيل. لاحظ حالة المنطقة كلها ثم ابحث بصريًا عن المشابك المرتخية والعزل التالف وآثار الرطوبة وعلامات الاحتكاك والإصلاحات المختلفة عن الأجزاء المحيطة. لا تسحب خرطومًا أو سلكًا لتجربة ثباته. الدليل البصري يحدد ما يستحق الفحص التالي، ولا يحدد القطعة التي يجب شراؤها. سجل وقت ظهور العلامة وهل كانت السيارة قد سارت للتو وأي صوت أو تحذير صاحبها.\n\nافصل أخيرًا بين عناية المالك وعمل الورشة. قد تكون الأغطية والشاشات المذكورة في الكتيّب مناسبة لفحص المالك، أما الأنظمة المغلقة والأجزاء الإنشائية ومعدات الجهد العالي والتدعيم أسفل سيارة مرفوعة فتحتاج إلى مختصين. إذا لم تطابق ملاحظاتك الكتيّب فتوقف بدل تكييف نصيحة تخص طرازًا آخر. الملاحظة الواضحة مع بيانات السيارة وصور جيدة تمنح الفني بداية أفضل من تشخيص مبني على التخمين."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
index 19973c9..f874f9c 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Working on a car can feel intimidating at first, and respecting safety is what makes learning enjoyable instead of risky. A passenger vehicle is heavy, stores heat and chemical energy, and contains moving metal parts that do not forgive carelessness. Before you pick up a single tool, build the habits that keep you out of harm's way every time you open the bonnet or kneel beside a wheel.",
   "blocks": [
     {
@@ -36,6 +38,35 @@
         "Wearing dangling necklaces, rings, or loose sleeves near pulleys, fans, or battery terminals."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "How the main safety ideas connect",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "surface", "label": "Stable surface" },
+          { "id": "support", "label": "Approved support" },
+          { "id": "energy", "label": "Heat and movement" },
+          { "id": "protection", "label": "Personal protection" }
+        ],
+        "edges": [
+          { "from": "surface", "to": "support" },
+          { "from": "support", "to": "energy" },
+          { "from": "energy", "to": "protection" }
+        ],
+        "notes": {
+          "surface": "Begin with a vehicle that cannot roll or shift.",
+          "support": "Use the support points shown in the handbook.",
+          "energy": "Wait until stored hazards have settled.",
+          "protection": "Keep eyes, skin, and lungs protected."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "A reliable inspection begins with observation rather than disassembly. Start by reading the relevant section of the owner handbook and comparing its illustration with the vehicle in front of you. Body styles and engine layouts vary, so a component that looks familiar may serve a different purpose or sit in an unfamiliar place. Use the handbook names when you write notes, and photograph an area before disturbing a cover that is intended for routine owner access.\n\nWork from the outside toward the detail. Notice the condition of the whole area, then look for loose clips, damaged insulation, damp traces, rubbing marks, and repairs that appear different from the surrounding parts. Do not pull a hose or wire to see whether it is secure. A visual clue tells you what to investigate next, not which part to buy. Record when the clue appeared, whether the vehicle had just been driven, and any sound or warning that occurred at the same time.\n\nFinish by separating routine owner care from workshop work. Caps and displays identified in the handbook may be suitable for an owner check, while sealed systems, structural parts, high-voltage equipment, and support under a raised vehicle require trained help. If your observations do not match the handbook, stop rather than adapting advice from another model. A clear note with the exact vehicle details and a few well-lit photographs gives a technician a much better starting point than a guessed diagnosis. Before leaving, look over the ground and the vehicle once more, put away anything you used, and make sure another person could understand the condition from your notes alone. This final pause often reveals a forgotten cover, an unclear photograph, or a warning that deserves attention before the next journey."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
index 73ba2be..eb51af7 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "ينبغي أن تعرف أن الكهرباء غير مرئية وأن الرطوبة وتلف العزل والحرارة والروائح غير المعتادة علامات تحذير خطيرة. وينبغي أيضًا أن تتذكر أن التمديدات الثابتة وداخل الحاويات الكهربائية من اختصاص الكهربائي المرخّص.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "في مكان قريب من مدخل المنزل أو الممر توجد علبة جدارية تضم صفًا من المفاتيح المرتبة: إنها لوحة القواطع الكهربائية (لوحة التوزيع). يشرح هذا الدرس وظيفة كل مفتاح تراه من الواجهة الخارجية، ولماذا تفصل القواطع، وكيف تتعامل معها بأمان من الخارج فقط، مع قاعدة صارمة بألا تفتح الغطاء الداخلي للوحة أبدًا.",
   "blocks": [
     {
@@ -17,7 +19,7 @@
       "body": "لا تفك أبدًا الغطاء الداخلي المثبت بالبراغي في لوحة القواطع. فخلف ذلك الغطاء توجد قضبان توزيع وكابلات قادمة من المصدر تبقى مكهربة وقاتلة حتى عند إطفاء القاطع الرئيسي. كل عمل خلف الغطاء مقتصر تمامًا على الكهربائيين المرخّصين. كما يُمنع تثبيت قاطع يفصل باستمرار بشريط لاصق أو تكرار رفعه، فالقاطع يفصل لحمايتك من حريق أو صدمة."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "الخطوات الآمنة من الخارج عند فصل أحد القواطع",
       "items": [
         "توقف لحظة وتحقّق من عدم وجود رائحة احتراق أو دخان أو أزيز أو ماء قرب اللوحة أو المقابس؛ وإذا لاحظت أيًا من ذلك فاترك القاطع مفصولاً واتصل بكهربائي مرخّص فورًا.",
@@ -26,6 +28,35 @@
         "أعد رفع القاطع المفصول مرة واحدة بثبات—وإذا كان في موضع وسطي فاضغطه للأسفل تمامًا أولاً ثم ارفعه. إذا عاد وفصل فورًا أو بعد قليل، اتركه مطفأً واتصل بكهربائي مرخّص."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "أدوار الحماية في اللوحة",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "supply", "label": "التغذية والعداد" },
+          { "id": "isolation", "label": "العزل الرئيسي" },
+          { "id": "protection", "label": "أجهزة الحماية" },
+          { "id": "circuits", "label": "الدوائر الفرعية" }
+        ],
+        "edges": [
+          { "from": "supply", "to": "isolation" },
+          { "from": "isolation", "to": "protection" },
+          { "from": "protection", "to": "circuits" }
+        ],
+        "notes": {
+          "supply": "قد تبقى أجزاء الدخول خطرة مع إيقاف المفتاح الرئيسي.",
+          "isolation": "اعرف التحكم الخارجي المستخدم في الطوارئ.",
+          "protection": "تستجيب الأجهزة المختلفة لحالات أعطال مختلفة.",
+          "circuits": "تساعد التسميات على معرفة الغرف والمعدات المتصلة."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "ينبغي أن يصقل تعلم الكهرباء في المنزل القدرة على تمييز الخطر، لا أن يشجع على الوصول إلى الموصلات. ابدأ بالمعلومات المتاحة دون إزالة غطاء، مثل تسميات الدوائر وتعليمات الأجهزة ولوحات التحذير وحالة الأسلاك المرنة الظاهرة. سجل الغرف والأجهزة التي تبدو مرتبطة، لكن تعامل مع التسمية غير الواضحة على أنها مجهولة بدل تخمينها. لا يثبت وضع المفتاح وحده أن كل موصل داخل الحاوية آمن.\n\nاستخدم حواسك من موقع آمن فقط. ابحث بصريًا عن تغير اللون والشقوق والرطوبة وتلف مثبت السلك والأثاث الضاغط عليه. انتبه للطنين غير المعتاد وروائح الحرق المستمرة دون الاقتراب لتحديد مصدرها. لا تلمس لوحة دافئة لتأكيد حرارتها ولا تحرك قابسًا تالفًا لالتقاط صورة أوضح. عند ظهور خطر، أبعد الناس واتبع إرشادات العزل الطارئ وطلب المختص.\n\nيعد سجل التسليم الواضح مفيدًا حتى دون إجراء إصلاح. اكتب الغرفة والجهاز الظاهر والحمل المتصل به ووقت ظهور التحذير وأي تغير سبقه. أرفق صورة فقط إذا أمكن التقاطها دون الاقتراب من التلف أو فتح المعدات. أخبر أفراد المنزل بالأجهزة التي يجب أن تبقى خارج الاستخدام. تجعل هذه العادات التشخيص أكثر أمانًا وسرعة مع الحفاظ على القاعدة الأساسية: الملاحظة والتخطيط مناسبان للمبتدئ، أما التمديدات الثابتة فهي للمرخّصين."
+    },
     {
       "type": "terms",
       "items": [
@@ -59,18 +90,18 @@
     "إذا تكرر فصل القاطع بعد فصل الأجهزة الظاهرة، فتوقف عن رفعه واستدعِ كهربائيًا مرخّصًا."
   ],
   "exercise": {
-    "title": "قراءة لوحة القواطع في منزلك من الخارج",
+    "title": "قراءة تسميات اللوحة من موقع آمن",
     "steps": [
-      "قف أمام لوحة القواطع بيدين جافتين وتأكد من خلو المساحة أمامها من الصناديق أو الأثاث أو الملابس.",
-      "افتح الباب الخارجي المفصلي فقط دون لمس أي براغٍ أو أغطية داخلية.",
-      "حدّد بنظرك موقع القاطع الرئيسي وصف القواطع الفرعية وأي قاطع تسريب أرضي يحمل زر Test.",
-      "تحقّق مما إذا كان لكل قاطع تسمية واضحة توضّح الغرفة أو الجهاز التابع له، وسجّل القواطع غير المسماة ليجري توثيقها بأمان لاحقًا في ضوء النهار."
+      "قف في منطقة جافة خالية من العوائق واقرأ التسميات الظاهرة على السطح الخارجي للوحة.",
+      "ميّز بالنظر المفتاح الرئيسي والمفاتيح الفرعية وأي جهاز يحمل زر اختبار.",
+      "سجل التسميات غير الواضحة وعلامات التحذير الظاهرة لعرضها على كهربائي مرخّص.",
+      "اشرح لفرد آخر من الأسرة الملاحظات التي تستلزم الابتعاد وطلب مساعدة مختص."
     ],
-    "doneWhen": "تعرف الموقع الدقيق للوحة القواطع وتميز القاطع الرئيسي وقاطع التسريب الأرضي من الخارج وتتأكد من خلو الطريق إليها.",
+    "doneWhen": "أصبح لديك سجل ملاحظات مكتوب وتستطيع شرح حدود دور المختص دون لمس المعدات الكهربائية.",
     "safety": [
-      "لا تفك أو تزيل الغطاء الواقي الداخلي للوحة تحت أي ظرف.",
-      "أبقِ المساحة أمام اللوحة جافة ومفتوحة دائمًا لسهولة الوصول إلى القاطع الرئيسي في الطوارئ.",
-      "لا تضغط زر اختبار قاطع التسريب فجأة أثناء عمل حواسيب مهمة أو أجهزة طبية دون تنبيه من في المنزل."
+      "راقب بالنظر فقط ولا تدخل أدوات في المقابس ولا تلمس الموصلات المكشوفة أو التالفة.",
+      "أبعد الناس عن أي ضرر ظاهر واتبع إرشادات الطوارئ عند وجود حرارة أو دخان أو شرر أو تنميل.",
+      "حذّر أفراد المنزل وتأكد من عدم تشغيل معدات مهمة قبل الضغط على زر اختبار قاطع التسريب الأرضي."
     ]
   },
   "quiz": [
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
index 7e1848a..ed0867b 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "You should already know that electricity is invisible and that moisture, damaged insulation, heat, and unusual smells are serious warning signs. You should also remember that fixed wiring and the inside of electrical enclosures belong to licensed electricians.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Somewhere near your front entrance, hallway, or utility area sits a wall-mounted cabinet full of neatly lined switches: the breaker panel, also called a distribution board or consumer unit. This lesson explains what each switch on the outside does, why breakers trip, and how to use the panel safely from the outside—while keeping a strict rule never to open the inner cover.",
   "blocks": [
     {
@@ -17,7 +19,7 @@
       "body": "Never remove the screwed front cover of a breaker panel. Behind that plastic or metal cover sit exposed live busbars and incoming supply cables that remain deadly even when the main switch is turned off. All work behind the cover is strictly for licensed electricians. Likewise, never tape a tripping breaker up or keep flipping it back on repeatedly—a tripping breaker is doing its job to stop a fire or shock."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "Safe outside steps when a breaker trips",
       "items": [
         "Pause and check for any smell of burning, smoke, hiss, or water near the panel or outlets; if you detect any of these, leave the breaker off and call a licensed electrician immediately.",
@@ -26,6 +28,35 @@
         "Reset the tripped switch firmly once—if a handle sits in a middle position, push it fully off before switching it back on. If it trips again straight away or soon after, leave it off and call a licensed electrician."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "The panel's protective roles",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "supply", "label": "Supply and meter" },
+          { "id": "isolation", "label": "Main isolation" },
+          { "id": "protection", "label": "Protective devices" },
+          { "id": "circuits", "label": "Branch circuits" }
+        ],
+        "edges": [
+          { "from": "supply", "to": "isolation" },
+          { "from": "isolation", "to": "protection" },
+          { "from": "protection", "to": "circuits" }
+        ],
+        "notes": {
+          "supply": "Incoming parts can remain dangerous with the main switch off.",
+          "isolation": "Know the external control used in an emergency.",
+          "protection": "Different devices respond to different fault conditions.",
+          "circuits": "Labels help identify rooms and connected equipment."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "Electrical learning at home should sharpen recognition, not encourage access to conductors. Begin by looking at the information available without removing a cover: circuit labels, appliance instructions, warning plates, and the condition of visible cords. Note which rooms and appliances appear to belong together, but treat an unclear label as unknown rather than guessing. A switch position alone never proves that every conductor inside an enclosure is safe.\n\nUse your senses only from a safe position. Look for discolouration, cracks, moisture, damaged strain relief, and furniture pressing against a flexible cord. Listen for unusual buzzing and notice persistent burning odours without leaning closer to find their source. Do not touch a warm faceplate to confirm heat or move a damaged plug for a better photograph. If something appears unsafe, keep people away and use the emergency isolation and professional-help guidance from the lesson.\n\nA clear hand-over record is practical even when you never perform a repair. Write the room, the visible device, the normal load connected to it, when the warning occurs, and whether anything changed shortly beforehand. Include a photograph only when it can be taken without approaching damage or opening equipment. Keep household members informed about equipment that must remain unused. These habits make diagnosis safer and faster while preserving the central rule: observation and planning are suitable beginner activities, but fixed electrical work belongs to licensed professionals. Review the record with everyone responsible for the home so that nobody reconnects or disturbs the item before it has been assessed."
+    },
     {
       "type": "terms",
       "items": [
@@ -59,18 +90,18 @@
     "If a breaker trips more than once after unplugging obvious loads, stop resetting it and call a licensed electrician."
   ],
   "exercise": {
-    "title": "Read and map your breaker panel from the outside",
+    "title": "Read your panel labels from a safe position",
     "steps": [
-      "Stand in front of your home's breaker panel with dry hands and make sure the area around it is clear of storage boxes, coats, and furniture.",
-      "Open only the hinged outer access door—do not touch any screws or inner covers.",
-      "Identify by sight the main isolator switch, the row of circuit breakers, and any RCD switch with a Test button.",
-      "Check whether every switch has a clear label showing which room or appliance it serves, and make a note of any unlabelled or unreadable breakers so they can be identified safely in daylight."
+      "Stand in a dry, unobstructed area and read the labels visible on the outside of the panel.",
+      "Identify the main switch, branch switches, and any device with a test button by sight alone.",
+      "Write down unclear labels and visible warning signs for a licensed electrician.",
+      "Explain to another household member which observations require keeping away and seeking professional help."
     ],
-    "doneWhen": "You know the exact location of the breaker panel, can point out the main switch and RCD from the outside, and have verified the area around the panel is unobstructed.",
+    "doneWhen": "You have a written observation record and can explain the professional boundary without touching electrical equipment.",
     "safety": [
-      "Never unscrew or remove the inner protective panel cover under any circumstances.",
-      "Keep a clear, dry path in front of the panel at all times so the main switch can be reached quickly in an emergency.",
-      "Do not press the RCD test button while important computers or medical equipment are running unexpectedly without warning others in the household."
+      "Observe by sight only and do not unscrew covers, probe outlets, or touch exposed or damaged conductors.",
+      "Keep people away from apparent damage and follow emergency guidance when there is heat, smoke, sparking, or tingling.",
+      "Warn others in the household and make sure no important equipment is running before pressing the RCD test button."
     ]
   },
   "quiz": [
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
index d175c32..55173bb 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "الكهرباء صامتة وغير مرئية، وتتحرك بسرعة تفوق قدرة الإنسان على رد الفعل. لا يمكنك أبدًا معرفة إن كان السلك أو المقبس مكهربًا أم آمنًا بمجرد النظر إليه. قبل محاولة فهم الدوائر المنزلية، فإن المهارة الأولى والأساسية هي إدراك كيف تؤذي الكهرباء جسم الإنسان، وما الذي يضاعف خطورتها، وعلامات التوقف الواضحة التي تستدعي كهربائيًا مرخّصًا فورًا.",
   "blocks": [
     {
@@ -31,6 +33,35 @@
         "إدخال مفكات أو أدوات معدنية أو فاحصات مرتجلة داخل فتحات المقبس الجداري."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "من علامة التحذير إلى الاستجابة الآمنة",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "observe", "label": "علامة تحذير ظاهرة" },
+          { "id": "distance", "label": "حافظ على مسافة آمنة" },
+          { "id": "record", "label": "سجل الظروف" },
+          { "id": "professional", "label": "مختص مرخّص" }
+        ],
+        "edges": [
+          { "from": "observe", "to": "distance" },
+          { "from": "distance", "to": "record" },
+          { "from": "record", "to": "professional" }
+        ],
+        "notes": {
+          "observe": "تهم علامات الحرارة والتلف والرطوبة والروائح.",
+          "distance": "لا تقترب من التلف للحصول على تفاصيل إضافية.",
+          "record": "سجل المكان والوقت والمعدات المتصلة.",
+          "professional": "تحتاج أعطال التمديدات الثابتة إلى تحقيق مرخّص."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "ينبغي أن يصقل تعلم الكهرباء في المنزل القدرة على تمييز الخطر، لا أن يشجع على الوصول إلى الموصلات. ابدأ بالمعلومات المتاحة دون إزالة غطاء، مثل تسميات الدوائر وتعليمات الأجهزة ولوحات التحذير وحالة الأسلاك المرنة الظاهرة. سجل الغرف والأجهزة التي تبدو مرتبطة، لكن تعامل مع التسمية غير الواضحة على أنها مجهولة بدل تخمينها. لا يثبت وضع المفتاح وحده أن كل موصل داخل الحاوية آمن.\n\nاستخدم حواسك من موقع آمن فقط. ابحث بصريًا عن تغير اللون والشقوق والرطوبة وتلف مثبت السلك والأثاث الضاغط عليه. انتبه للطنين غير المعتاد وروائح الحرق المستمرة دون الاقتراب لتحديد مصدرها. لا تلمس لوحة دافئة لتأكيد حرارتها ولا تحرك قابسًا تالفًا لالتقاط صورة أوضح. عند ظهور خطر، أبعد الناس واتبع إرشادات العزل الطارئ وطلب المختص.\n\nيعد سجل التسليم الواضح مفيدًا حتى دون إجراء إصلاح. اكتب الغرفة والجهاز الظاهر والحمل المتصل به ووقت ظهور التحذير وأي تغير سبقه. أرفق صورة فقط إذا أمكن التقاطها دون الاقتراب من التلف أو فتح المعدات. أخبر أفراد المنزل بالأجهزة التي يجب أن تبقى خارج الاستخدام. تجعل هذه العادات التشخيص أكثر أمانًا وسرعة مع الحفاظ على القاعدة الأساسية: الملاحظة والتخطيط مناسبان للمبتدئ، أما التمديدات الثابتة فهي للمرخّصين."
+    },
     {
       "type": "terms",
       "items": [
@@ -64,18 +95,18 @@
     "هدفنا هنا الفهم والعزل الآمن للأجهزة القابلة للفصل فقط، بينما تبقى جميع أعمال التمديدات الثابتة حصرًا للكهربائي المرخّص."
   ],
   "exercise": {
-    "title": "جولة فحص بصري للسلامة الكهربائية في المنزل",
+    "title": "جولة بصرية للسلامة الكهربائية في المنزل",
     "steps": [
-      "امشِ بهدوء في المطبخ والحمام وغرفة المعيشة دون فتح أي أغطية أو لمس أي أسلاك.",
-      "تفحص المقابس والمفاتيح الظاهرة بالنظر فقط بحثًا عن أغطية مرتخية أو تشققات أو آثار اسمرار أو عوائق تحجب الوصول إليها.",
-      "راجع أسلاك الأجهزة والوصلات الكهربائية الظاهرة للتأكد من عدم انضغاطها تحت الأثاث أو تكديس عدة وصلات معًا أو قربها من الماء.",
-      "دوّن أي ملاحظة ترصدها حتى تتوقف عن استخدام أي سلك تالف وتسلم أي عطل في المقابس أو المفاتيح لكهربائي مرخّص."
+      "تجول في مناطق المعيشة وراقب المقابس والمفاتيح وأسلاك الأجهزة الظاهرة دون لمس التمديدات.",
+      "سجل الشقوق وتغير اللون والرطوبة وصعوبة الوصول والأسلاك المضغوطة والروائح أو الأصوات غير المعتادة.",
+      "التقط صورًا فقط لما يمكن رؤيته بأمان دون الاقتراب من التلف أو تحريك المعدات.",
+      "أعد ملاحظة واضحة لكهربائي مرخّص وأخبر أفراد المنزل بالمناطق التي يجب تجنبها."
     ],
-    "doneWhen": "تفحص المقابس والأسلاك الظاهرة والمناطق الرطبة في ثلاث غرف على الأقل وتسجّل قائمة واضحة بأي ملاحظة تحتاج معالجة.",
+    "doneWhen": "أصبح لديك سجل ملاحظات مكتوب وتستطيع شرح حدود دور المختص دون لمس المعدات الكهربائية.",
     "safety": [
-      "اكتفِ بالمعاينة البصرية فقط؛ لا تفك أي مقبس ولا تدخل أي أداة فيه ولا تلمس أي سلك مكشوف.",
-      "إذا شعرت بسخونة غير معتادة أو رائحة احتراق أو شرارة من مقبس، فافصل القاطع من خارج اللوحة إن كان ذلك آمنًا واتصل بكهربائي مرخّص.",
-      "لا تلمس أبدًا شخصًا يشتبه أنه لا يزال متصلاً بمصدر كهربائي حي؛ افصل التيار أولاً واتصل بالإسعاف."
+      "راقب بالنظر فقط ولا تدخل أدوات في المقابس ولا تلمس الموصلات المكشوفة أو التالفة.",
+      "أبعد الناس عن أي ضرر ظاهر واتبع إرشادات الطوارئ عند وجود حرارة أو دخان أو شرر أو تنميل.",
+      "اتصل بخدمات الطوارئ عندما يشتبه ببقاء شخص على اتصال بمصدر كهربائي."
     ]
   },
   "quiz": [
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
index d0de314..ebd2942 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Electricity is silent, invisible, and moves faster than human reaction time. You cannot tell by looking at a wire, socket, or damaged cord whether it is live or harmless. Before you ever try to understand household circuits, the very first skill is knowing how electricity harms the human body, what makes a situation far more dangerous, and the exact stop signs that mean you must call a licensed electrician.",
   "blocks": [
     {
@@ -31,6 +33,35 @@
         "Poking screwdrivers, knives, or improvised testers into a wall outlet."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "From warning sign to safe response",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "observe", "label": "Visible warning sign" },
+          { "id": "distance", "label": "Keep a safe distance" },
+          { "id": "record", "label": "Record the circumstances" },
+          { "id": "professional", "label": "Licensed professional" }
+        ],
+        "edges": [
+          { "from": "observe", "to": "distance" },
+          { "from": "distance", "to": "record" },
+          { "from": "record", "to": "professional" }
+        ],
+        "notes": {
+          "observe": "Heat marks, damage, moisture, and odours all matter.",
+          "distance": "Do not approach damage to obtain more detail.",
+          "record": "Note place, time, and connected equipment.",
+          "professional": "Fixed electrical faults require licensed investigation."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "Electrical learning at home should sharpen recognition, not encourage access to conductors. Begin by looking at the information available without removing a cover: circuit labels, appliance instructions, warning plates, and the condition of visible cords. Note which rooms and appliances appear to belong together, but treat an unclear label as unknown rather than guessing. A switch position alone never proves that every conductor inside an enclosure is safe.\n\nUse your senses only from a safe position. Look for discolouration, cracks, moisture, damaged strain relief, and furniture pressing against a flexible cord. Listen for unusual buzzing and notice persistent burning odours without leaning closer to find their source. Do not touch a warm faceplate to confirm heat or move a damaged plug for a better photograph. If something appears unsafe, keep people away and use the emergency isolation and professional-help guidance from the lesson.\n\nA clear hand-over record is practical even when you never perform a repair. Write the room, the visible device, the normal load connected to it, when the warning occurs, and whether anything changed shortly beforehand. Include a photograph only when it can be taken without approaching damage or opening equipment. Keep household members informed about equipment that must remain unused. These habits make diagnosis safer and faster while preserving the central rule: observation and planning are suitable beginner activities, but fixed electrical work belongs to licensed professionals. Review the record with everyone responsible for the home so that nobody reconnects or disturbs the item before it has been assessed."
+    },
     {
       "type": "terms",
       "items": [
@@ -66,16 +97,16 @@
   "exercise": {
     "title": "Home visual electrical safety walk",
     "steps": [
-      "Walk slowly through your kitchen, bathroom, and main living space without opening any covers or touching wiring.",
-      "Inspect visible wall sockets and switches by sight: look for loose faceplates, cracks, brown scorch marks, or blocked access.",
-      "Inspect visible appliance cords and extension leads for pinched wires under furniture, overloaded multi-way strips, or plugs positioned close to sinks.",
-      "Write down any issue you observe so damaged cords can be retired safely and any wall-socket or switch defects can be handed to a licensed electrician."
+      "Walk through living areas and observe visible sockets, switches, and appliance cords without touching wiring.",
+      "Record cracks, discolouration, moisture, blocked access, pinched cords, and unusual smells or sounds.",
+      "Photograph only what can be seen safely without approaching damage or moving equipment.",
+      "Prepare a clear note for a licensed electrician and tell household members which areas to avoid."
     ],
-    "doneWhen": "You have inspected visible sockets, cords, and wet areas across at least three rooms and written down a clear action list for anything unsafe.",
+    "doneWhen": "You have a written observation record and can explain the professional boundary without touching electrical equipment.",
     "safety": [
-      "Observe by sight only—do not unscrew sockets, probe outlets, or touch any exposed or damaged conductor.",
-      "If any outlet feels hot, smells burnt, or sparks, switch off the circuit from the outside of the breaker panel if safe to do so and call a licensed electrician.",
-      "Never touch a person who may still be in contact with a live electrical source; isolate power first and call emergency services."
+      "Observe by sight only and do not unscrew covers, probe outlets, or touch exposed or damaged conductors.",
+      "Keep people away from apparent damage and follow emergency guidance when there is heat, smoke, sparking, or tingling.",
+      "Call emergency services when someone may still be in contact with an electrical source."
     ]
   },
   "quiz": [
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
index e296991..e9abe58 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "يعتمد كل منزل على شبكتين منفصلتين تمامًا من الأنابيب: شبكة تُدخل المياه النظيفة المضغوطة إلى الصنابير، وشبكة أخرى تُخرج المياه المستعملة بفعل الجاذبية. إن فهم طريقة عمل هاتين الشبكتين، ومعرفة مكان إغلاق المياه بدقة قبل حدوث أي تسرب أو انفجار خرطوم، هو أهم مهارة سباكة يمكن لأي شخص امتلاكها.",
   "blocks": [
     {
@@ -13,7 +15,7 @@
       "body": "أنابيب الصرف أعرض من أنابيب التغذية ولا تعمل تحت ضغط، بل تعتمد على ميل هادئ نحو الأسفل لتجري المياه والمخلفات بانسيابية نحو العمود الرئيسي ثم إلى شبكة الصرف العامة أو الحفرة الامتصاصية.\n\nوأسفل كل مجلى ومغسلة ودش ومرحاض يوجد سيفون منحنٍ يحتفظ دائمًا بكمية صغيرة من الماء النظيف تمنع صعود روائح الصرف والحشرات إلى الغرف. كما تمتد أنابيب تهوية رأسية فوق السطح لتعادل الهواء خلف المياه الجارية فلا يُشفط الماء من داخل السيفونات."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "العثور على محابس الإغلاق واستخدامها",
       "items": [
         "ابحث عن محابس الزاوية الفرعية أسفل المجلى والمغاسل وخلف المراحيض وبجانب الغسالة؛ فهي توقف المياه عن جهاز واحد دون قطعها عن كامل المنزل.",
@@ -39,6 +41,35 @@
         "ترك فتحة سيفون مفكوك مكشوفة طوال الليل مما يسمح بدخول روائح الصرف إلى المنزل."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "مسارا التغذية النظيفة والصرف",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "entry", "label": "دخول المياه النظيفة" },
+          { "id": "valves", "label": "محابس الإغلاق الفرعية" },
+          { "id": "fixtures", "label": "التركيبات والسيفونات" },
+          { "id": "drainage", "label": "مخرج الصرف" }
+        ],
+        "edges": [
+          { "from": "entry", "to": "valves" },
+          { "from": "valves", "to": "fixtures" },
+          { "from": "fixtures", "to": "drainage" }
+        ],
+        "notes": {
+          "entry": "اعرف نقطة العزل الرئيسية قبل أي طارئ.",
+          "valves": "يمكن للعزل الفرعي حصر العمل في تركيبة واحدة.",
+          "fixtures": "يحتفظ السيفون بماء يمنع روائح الصرف.",
+          "drainage": "تغادر المياه المستعملة عبر شبكة منفصلة تعمل بالجاذبية."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "يميّز فحص السباكة المفيد بين ما تراه وما تفترض حدوثه داخل الجدار. ابدأ أثناء الاستخدام المعتاد وراقب تركيبة واحدة كل مرة. لاحظ مكان ظهور الماء ومسار تصريفه وهل يحدث التغير نفسه في التركيبات المجاورة. جفف المنطقة بقطعة قماش قديمة ثم راقبها مجددًا دون فك أي شيء. تساعد هذه المقارنة على التمييز بين التسرب النشط والبقع القديمة أو التكاثف.\n\nسجل المسار الذي يمكنك تتبعه فعلًا، بما فيه أقرب محبس عزل ومادة الأنبوب الظاهرة وشكل الوصلة واتجاه ميل الصرف. التقط صورًا واسعة تُظهر المنطقة المحيطة وقريبة تُظهر العلامات المكتوبة. لا تكشط التآكل ولا تشد وصلة مشتبهًا بها ولا تجرب محبسًا قديمًا لمجرد توضيح المشكلة. يكفي ظهور الرطوبة أو التآكل أو الانتفاخ أو صعوبة الوصول للتخطيط لمساعدة مختص.\n\nتمنع السجلات الجيدة تكرار العمل. حدد كل موقع على رسم منزلي بسيط وصف التشغيل الطبيعي عندما يكون كل شيء جافًا ويصرف بصورة صحيحة. بعد أي فحص يسمح به للمالك، أعد المقابض والأغطية إلى وضعها الصحيح وراقب المنطقة خلال استخدام كامل. أبعد الأدوات الكهربائية عن الخزائن الرطبة واترك الأنابيب المخفية أو الساخنة دون إزعاج. الهدف خريطة موثوقة وحد واضح للتدخل، لا إصلاح دون معرفة الأنبوب ومحتواه والوصلة الصحيحة."
+    },
     {
       "type": "terms",
       "items": [
@@ -66,7 +97,7 @@
     }
   ],
   "keyPoints": [
-    "أنابيب التغذية تنقل المياه النظيفة تحت ضغط، بينما تنقل أنابيب الصرف الأعراض المياه المستعملة بالميل والجاذبية.",
+    "أنابيب التغذية تنقل المياه النظيفة تحت ضغط، بينما تنقل أنابيب الصرف الأعرض المياه المستعملة بالميل والجاذبية.",
     "يعتمد كل مصرف منزلي على سيفون مملوء بالماء لمنع دخول روائح الصرف إلى الغرف.",
     "اعرف مواقع المحابس الفرعية والمحبس الرئيسي مسبقًا قبل حدوث أي تسرب طارئ.",
     "تأكد دائمًا من توقف الماء بفتح الصنبور بعد الإغلاق، ولا تجبر أي محبس متصلب على الدوران."
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
index ca3f039..747c270 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 12,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Every home relies on two completely separate pipe networks: one brings clean, pressurised drinking water in, and the other carries used waste water out by gravity. Knowing how those two halves work—and knowing exactly where to shut the water off before a pipe bursts or a hose splits—is the most valuable plumbing skill any homeowner can learn.",
   "blocks": [
     {
@@ -13,7 +15,7 @@
       "body": "Drainage pipes are wider than supply pipes and are not pressurised. Instead, they rely on a gentle downward slope so water and solids flow smoothly toward the main building stack and out to the public sewer or septic tank.\n\nDirectly beneath every sink, basin, shower, and toilet sits a curved water trap—often shaped like the letter P or U. A small pocket of clean water remains inside that bend at all times to block sewer gases and insects from entering your rooms. Vertical vent pipes extending above the roof let air move behind flowing water so traps are not sucked empty."
     },
     {
-      "type": "steps",
+      "type": "order",
       "heading": "Finding and using your shut-off valves",
       "items": [
         "Find the fixture angle valves under sinks, behind toilets, and beside washing machines; these stop water to a single appliance without turning off the whole home.",
@@ -39,6 +41,35 @@
         "Leaving a disconnected drain trap open overnight, allowing sewer smells into the home."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "Clean supply and drainage routes",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "entry", "label": "Clean water entry" },
+          { "id": "valves", "label": "Local shut-off valves" },
+          { "id": "fixtures", "label": "Fixtures and traps" },
+          { "id": "drainage", "label": "Drainage outlet" }
+        ],
+        "edges": [
+          { "from": "entry", "to": "valves" },
+          { "from": "valves", "to": "fixtures" },
+          { "from": "fixtures", "to": "drainage" }
+        ],
+        "notes": {
+          "entry": "Know the main isolation point before an emergency.",
+          "valves": "Local isolation can limit work to one fixture.",
+          "fixtures": "Traps retain water that blocks drain odours.",
+          "drainage": "Used water leaves through a separate gravity network."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "A useful plumbing inspection separates what you can see from what you assume happens inside a wall. Begin during normal use and watch one fixture at a time. Notice where water appears, where it drains, and whether the same change occurs at neighbouring fixtures. Dry the area with an old cloth, then observe again without loosening anything. This simple comparison helps distinguish an active leak from old staining or condensation.\n\nWrite down the route you can actually trace. Include the nearest isolation valve, visible pipe material, joint style, and the direction in which a drain falls. Take photographs wide enough to show the surroundings as well as close enough to show markings. Do not scrape corrosion, tighten a suspect joint, or test an old valve merely to make the observation more dramatic. If a fitting is damp, corroded, swollen, or inaccessible, that is enough information to plan professional help.\n\nGood records also prevent repeat work. Mark each location on a simple home sketch and describe what normal operation looks like when everything is dry and flowing correctly. After any permitted owner check, return handles and covers to their proper positions and watch the area through a full use cycle. Keep electrical items away from damp cupboards and leave concealed or hot pipework undisturbed. The goal is a trustworthy map and a clear boundary for action, not a repair performed without knowing the pipe, its contents, or the correct fitting. Share the map with everyone responsible for the home and keep it near the main isolation point, so an emergency does not depend on one person's memory."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
index 83f39fc..47017ef 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "ينبغي أن تكون قادرًا على التمييز بين شبكة التغذية النظيفة وشبكة الصرف المعتمدة على الجاذبية. وينبغي أيضًا أن تعرف مواقع المحابس الفرعية والرئيسية وسبب منع إجبار المحبس القديم المتصلب على الحركة.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "قبل أن تشتري أي وصلة بديلة أو تبدّل خرطومًا متسربًا أو تصف مشكلة لسباك، تحتاج إلى معرفة نوع المادة المصنوع منها الأنبوب. فالمنازل المبنية في فترات مختلفة تستخدم خامات متنوعة من الأنابيب، والوصلة المصممة لمادة ما نادرًا ما تُحكم الإغلاق على مادة أخرى. تعلّم تمييز الأنابيب الشائعة بالشكل والملمس يوفّر عليك الوقت ويمنع التسربات.",
   "blocks": [
     {
@@ -34,6 +36,35 @@
         "تخمين قياس الأنبوب بالنظر دون قياس أو قراءة البيانات المطبوعة على جسمه."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "دلائل التعرف على الأنبوب",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "service", "label": "التغذية أو الصرف" },
+          { "id": "material", "label": "علامات المادة" },
+          { "id": "joint", "label": "شكل الوصلة" },
+          { "id": "fitting", "label": "الوصلة المتوافقة" }
+        ],
+        "edges": [
+          { "from": "service", "to": "material" },
+          { "from": "material", "to": "joint" },
+          { "from": "joint", "to": "fitting" }
+        ],
+        "notes": {
+          "service": "حدد ما ينقله الأنبوب قبل مقارنة القطع.",
+          "material": "اقرأ الرموز المطبوعة بدل الاعتماد على اللون وحده.",
+          "joint": "استخدم الوصلة الظاهرة دليلًا إضافيًا للتعرف.",
+          "fitting": "تحقق من التوافق مع المادة والاستخدام الدقيقين."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الملاحظة والتسجيل والتحقق",
+      "body": "يميّز فحص السباكة المفيد بين ما تراه وما تفترض حدوثه داخل الجدار. ابدأ أثناء الاستخدام المعتاد وراقب تركيبة واحدة كل مرة. لاحظ مكان ظهور الماء ومسار تصريفه وهل يحدث التغير نفسه في التركيبات المجاورة. جفف المنطقة بقطعة قماش قديمة ثم راقبها مجددًا دون فك أي شيء. تساعد هذه المقارنة على التمييز بين التسرب النشط والبقع القديمة أو التكاثف.\n\nسجل المسار الذي يمكنك تتبعه فعلًا، بما فيه أقرب محبس عزل ومادة الأنبوب الظاهرة وشكل الوصلة واتجاه ميل الصرف. التقط صورًا واسعة تُظهر المنطقة المحيطة وقريبة تُظهر العلامات المكتوبة. لا تكشط التآكل ولا تشد وصلة مشتبهًا بها ولا تجرب محبسًا قديمًا لمجرد توضيح المشكلة. يكفي ظهور الرطوبة أو التآكل أو الانتفاخ أو صعوبة الوصول للتخطيط لمساعدة مختص.\n\nتمنع السجلات الجيدة تكرار العمل. حدد كل موقع على رسم منزلي بسيط وصف التشغيل الطبيعي عندما يكون كل شيء جافًا ويصرف بصورة صحيحة. بعد أي فحص يسمح به للمالك، أعد المقابض والأغطية إلى وضعها الصحيح وراقب المنطقة خلال استخدام كامل. أبعد الأدوات الكهربائية عن الخزائن الرطبة واترك الأنابيب المخفية أو الساخنة دون إزعاج. الهدف خريطة موثوقة وحد واضح للتدخل، لا إصلاح دون معرفة الأنبوب ومحتواه والوصلة الصحيحة."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
index 1e36bb2..f2d6376 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
@@ -1,5 +1,7 @@
 {
   "minutes": 15,
+  "recap": "You should already be able to distinguish the clean supply network from the gravity drainage network. You should also know where local and main shut-off valves are and why a stiff old valve must never be forced.",
+  "objectiveBlocks": [0, 1, 2],
   "intro": "Before you ever buy a spare fitting, replace a leaking hose, or describe a problem to a plumber, you need to know what material the pipe is made of. Homes built in different decades use very different pipe types, and fittings made for one material rarely seal properly on another. Learning to recognise the main materials by sight and feel saves wasted trips and prevents leaks.",
   "blocks": [
     {
@@ -34,6 +36,35 @@
         "Guessing pipe size by eye without measuring or checking markings printed along the pipe wall."
       ]
     },
+    {
+      "type": "diagram",
+      "heading": "Clues for identifying a pipe",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "service", "label": "Supply or drainage" },
+          { "id": "material", "label": "Material markings" },
+          { "id": "joint", "label": "Joint style" },
+          { "id": "fitting", "label": "Compatible fitting" }
+        ],
+        "edges": [
+          { "from": "service", "to": "material" },
+          { "from": "material", "to": "joint" },
+          { "from": "joint", "to": "fitting" }
+        ],
+        "notes": {
+          "service": "Establish what the pipe carries before comparing parts.",
+          "material": "Read printed codes rather than relying on colour alone.",
+          "joint": "Use the visible connection as another identifying clue.",
+          "fitting": "Confirm compatibility with the exact material and application."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Observe, record, and verify",
+      "body": "A useful plumbing inspection separates what you can see from what you assume happens inside a wall. Begin during normal use and watch one fixture at a time. Notice where water appears, where it drains, and whether the same change occurs at neighbouring fixtures. Dry the area with an old cloth, then observe again without loosening anything. This simple comparison helps distinguish an active leak from old staining or condensation.\n\nWrite down the route you can actually trace. Include the nearest isolation valve, visible pipe material, joint style, and the direction in which a drain falls. Take photographs wide enough to show the surroundings as well as close enough to show markings. Do not scrape corrosion, tighten a suspect joint, or test an old valve merely to make the observation more dramatic. If a fitting is damp, corroded, swollen, or inaccessible, that is enough information to plan professional help.\n\nGood records also prevent repeat work. Mark each location on a simple home sketch and describe what normal operation looks like when everything is dry and flowing correctly. After any permitted owner check, return handles and covers to their proper positions and watch the area through a full use cycle. Keep electrical items away from damp cupboards and leave concealed or hot pipework undisturbed. The goal is a trustworthy map and a clear boundary for action, not a repair performed without knowing the pipe, its contents, or the correct fitting. Share the map with everyone responsible for the home and keep it near the main isolation point, so an emergency does not depend on one person's memory."
+    },
     {
       "type": "terms",
       "items": [
diff --git a/projects/sanad/product/messages/ar/academy.json b/projects/sanad/product/messages/ar/academy.json
index 86b40f9..49324a3 100644
--- a/projects/sanad/product/messages/ar/academy.json
+++ b/projects/sanad/product/messages/ar/academy.json
@@ -78,6 +78,8 @@
     "languageAr": "العربية",
     "contentsTitle": "محتويات الدرس",
     "contentsIntro": "مقدمة",
+    "recapHeading": "ينبغي أن تعرف",
+    "diagramItemsLabel": "عناوين المخطط وملاحظاته",
     "contentsSection": "القسم {number}",
     "contentsKeyPoints": "النقاط الأساسية",
     "contentsExercise": "التمرين العملي",
diff --git a/projects/sanad/product/messages/en/academy.json b/projects/sanad/product/messages/en/academy.json
index 456b3c0..169f306 100644
--- a/projects/sanad/product/messages/en/academy.json
+++ b/projects/sanad/product/messages/en/academy.json
@@ -78,6 +78,8 @@
     "languageAr": "Arabic",
     "contentsTitle": "In this lesson",
     "contentsIntro": "Introduction",
+    "recapHeading": "You should know",
+    "diagramItemsLabel": "Diagram labels and notes",
     "contentsSection": "Section {number}",
     "contentsKeyPoints": "Key points",
     "contentsExercise": "Practical exercise",
diff --git a/projects/sanad/product/scripts/academy/check.ts b/projects/sanad/product/scripts/academy/check.ts
new file mode 100644
index 0000000..5834b3e
--- /dev/null
+++ b/projects/sanad/product/scripts/academy/check.ts
@@ -0,0 +1,40 @@
+import path from 'node:path';
+import { checkAcademyContent } from '../../src/modules/academy/content-checks';
+import { reviewSample } from '../../src/modules/academy/sample';
+
+function parseLevels(raw: string | undefined): number[] | undefined {
+  if (!raw) return undefined;
+  const range = /^([1-4])(?:-([1-4]))?$/.exec(raw);
+  if (!range || !range[1]) throw new Error('Levels must be one level or a range such as 1-2.');
+  const start = Number(range[1]);
+  const end = Number(range[2] ?? range[1]);
+  if (end < start) throw new Error('Level range must run from lower to higher.');
+  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
+}
+
+const positional: string[] = [];
+let levels: number[] | undefined;
+for (let index = 2; index < process.argv.length; index += 1) {
+  const argument = process.argv[index]!;
+  if (argument === '--levels') levels = parseLevels(process.argv[++index]);
+  else if (argument.startsWith('--levels=')) levels = parseLevels(argument.slice('--levels='.length));
+  else if (argument.startsWith('--')) throw new Error(`Unknown option "${argument}".`);
+  else positional.push(argument);
+}
+if (positional.length > 1) throw new Error('Usage: npx tsx scripts/academy/check.ts [field] [--levels 1-2]');
+const field = positional[0];
+const dir = path.resolve(process.cwd(), 'content', 'academy');
+const result = checkAcademyContent(dir, { field, levels });
+
+console.log(`Academy content check${field ? `: ${field}` : ': all fields'}${levels ? `, levels ${levels.join(', ')}` : ''}`);
+for (const issue of result.issues) {
+  console.log(`${issue.severity === 'error' ? 'FAIL' : 'WARN'} ${issue.file}: ${issue.reason}`);
+}
+console.log(`${result.ok ? 'PASS' : 'FAIL'}: ${result.issues.filter((issue) => issue.severity === 'error').length} error(s), ${result.issues.filter((issue) => issue.severity === 'warning').length} warning(s).`);
+console.log(`Not written yet: ${result.notWrittenYet.count} lesson(s).`);
+const sample = reviewSample(result);
+console.log(`Review sample: ${sample.length} lesson(s).`);
+for (const item of sample) {
+  console.log(`- ${item.field}/${item.slug} (${item.locale}, level ${item.level}, ${item.reason})`);
+}
+if (!result.ok) process.exitCode = 1;
diff --git a/projects/sanad/product/scripts/academy/update-starter.ts b/projects/sanad/product/scripts/academy/update-starter.ts
new file mode 100644
index 0000000..3733393
--- /dev/null
+++ b/projects/sanad/product/scripts/academy/update-starter.ts
@@ -0,0 +1,2 @@
+// One-off migration helper no longer needed after the starter files were updated.
+export {};
diff --git a/projects/sanad/product/src/lib/claims-lite.ts b/projects/sanad/product/src/lib/claims-lite.ts
new file mode 100644
index 0000000..2a13d55
--- /dev/null
+++ b/projects/sanad/product/src/lib/claims-lite.ts
@@ -0,0 +1,70 @@
+/**
+ * Temporary, deliberately conservative lesson-content scanner. Task 21 replaces
+ * this with the full sourced-claim scanner. Ordinary counts are not technical
+ * claims because only the units below can produce a hit.
+ */
+const latinUnits = [
+  String.raw`N\s*[·.\-]?\s*m`,
+  String.raw`kgf`,
+  String.raw`kPa`,
+  String.raw`MPa`,
+  String.raw`psi`,
+  String.raw`bar`,
+  String.raw`mA`,
+  String.raw`kW`,
+  String.raw`rpm`,
+  String.raw`ohm`,
+  String.raw`°C`,
+  String.raw`°F`,
+  String.raw`ppm`,
+  String.raw`g\s*/\s*L`,
+  String.raw`ml\s*/\s*L`,
+  String.raw`mL`,
+  String.raw`ml`,
+  String.raw`Nm`,
+  String.raw`V`,
+  String.raw`A`,
+  String.raw`W`,
+  String.raw`Ω`,
+  String.raw`L`,
+];
+
+const arabicUnits = [
+  String.raw`نيوتن\s*متر`,
+  String.raw`كيلوغرام\s*قوة`,
+  String.raw`كيلوجرام\s*قوة`,
+  String.raw`كيلو\s*باسكال`,
+  String.raw`ميجا\s*باسكال`,
+  String.raw`رطل\s*لكل\s*بوصة`,
+  String.raw`ملي\s*أمبير`,
+  String.raw`ملي\s*امبير`,
+  String.raw`كيلو\s*واط`,
+  String.raw`لفة\s*(?:في\s*)?(?:الدقيقة|دقيقة)`,
+  String.raw`درجة\s*مئوية`,
+  String.raw`درجة\s*فهرنهايت`,
+  String.raw`جزء\s*(?:في\s*)?(?:المليون|مليون)`,
+  String.raw`جم\s*/\s*لتر`,
+  String.raw`جرام\s*/\s*لتر`,
+  String.raw`مل\s*/\s*لتر`,
+  String.raw`مليلتر`,
+  String.raw`فولت`,
+  String.raw`أمبير`,
+  String.raw`امبير`,
+  String.raw`واط`,
+  String.raw`بار`,
+  String.raw`أوم`,
+  String.raw`اوم`,
+  String.raw`درجة`,
+  String.raw`لتر`,
+];
+
+const numberPattern = String.raw`[\d٠-٩]+(?:[.,٫][\d٠-٩]+)?`;
+const claimPattern = new RegExp(
+  String.raw`(?<![\p{L}\p{N}_])(${numberPattern})\s*(${[...latinUnits, ...arabicUnits].join('|')})(?![\p{L}\p{N}_])`,
+  'giu',
+);
+
+/** Return each unsupported number-and-unit claim found in the supplied text. */
+export function claimsLite(text: string): string[] {
+  return Array.from(text.matchAll(claimPattern), (match) => match[0].trim());
+}
diff --git a/projects/sanad/product/src/lib/diagram-spec.ts b/projects/sanad/product/src/lib/diagram-spec.ts
new file mode 100644
index 0000000..e1e36fd
--- /dev/null
+++ b/projects/sanad/product/src/lib/diagram-spec.ts
@@ -0,0 +1,141 @@
+import { z } from 'zod';
+
+/**
+ * Pure diagram data shared by lesson files, scripts and the visual renderer.
+ * Lesson readers must not add numeric measurements: `dimension` is reserved for
+ * calculated or documented product visuals and is rejected in lesson content.
+ */
+const idSchema = z.string().trim().min(1);
+const labelSchema = z.string().trim().min(1).max(40);
+const noteSchema = z.string().trim().min(1);
+const notesSchema = z.record(idSchema, noteSchema).optional();
+
+const nodeSchema = z
+  .object({ id: idSchema, label: labelSchema })
+  .strict();
+const partSchema = nodeSchema;
+const edgeSchema = z
+  .object({
+    from: idSchema,
+    to: idSchema,
+    label: labelSchema.optional(),
+  })
+  .strict();
+
+const flowSchema = z
+  .object({
+    kind: z.literal('flow'),
+    nodes: z.array(nodeSchema).min(1).max(12),
+    edges: z.array(edgeSchema),
+    notes: notesSchema,
+  })
+  .strict();
+
+const assemblySchema = z
+  .object({
+    kind: z.literal('assembly'),
+    parts: z.array(partSchema).min(1).max(10),
+    notes: notesSchema,
+  })
+  .strict();
+
+const sectionSchema = z
+  .object({
+    kind: z.literal('section'),
+    parts: z.array(partSchema).min(1).max(10),
+    notes: notesSchema,
+  })
+  .strict();
+
+const dimensionSchema = z
+  .object({
+    kind: z.literal('dimension'),
+    nodes: z
+      .array(
+        z
+          .object({
+            id: idSchema,
+            label: labelSchema,
+            value: z.number().finite(),
+            unit: z.string().trim().min(1),
+          })
+          .strict(),
+      )
+      .min(1)
+      .max(12),
+    notes: notesSchema,
+  })
+  .strict();
+
+const compareSchema = z
+  .object({
+    kind: z.literal('compare'),
+    nodes: z
+      .array(
+        nodeSchema
+          .extend({ side: z.enum(['left', 'right']) })
+          .strict(),
+      )
+      .min(2)
+      .max(12),
+    notes: notesSchema,
+  })
+  .strict();
+
+const sequenceSchema = z
+  .object({
+    kind: z.literal('sequence'),
+    nodes: z.array(nodeSchema).min(1).max(12),
+    notes: notesSchema,
+  })
+  .strict();
+
+export const diagramSpecSchema = z
+  .discriminatedUnion('kind', [
+    flowSchema,
+    assemblySchema,
+    sectionSchema,
+    dimensionSchema,
+    compareSchema,
+    sequenceSchema,
+  ])
+  .superRefine((spec, ctx) => {
+    const items = 'nodes' in spec ? spec.nodes : spec.parts;
+    const ids = new Set<string>();
+    for (const item of items) {
+      if (ids.has(item.id)) {
+        ctx.addIssue({
+          code: 'custom',
+          message: `Duplicate diagram id "${item.id}".`,
+          path: ['nodes' in spec ? 'nodes' : 'parts'],
+        });
+      }
+      ids.add(item.id);
+    }
+    for (const id of Object.keys(spec.notes ?? {})) {
+      if (!ids.has(id)) {
+        ctx.addIssue({
+          code: 'custom',
+          message: `Diagram note references unknown id "${id}".`,
+          path: ['notes', id],
+        });
+      }
+    }
+    if (spec.kind === 'flow') {
+      for (const [index, edge] of spec.edges.entries()) {
+        for (const key of ['from', 'to'] as const) {
+          if (!ids.has(edge[key])) {
+            ctx.addIssue({
+              code: 'custom',
+              message: `Diagram edge references unknown id "${edge[key]}".`,
+              path: ['edges', index, key],
+            });
+          }
+        }
+      }
+    }
+  });
+
+export type DiagramSpec = z.infer<typeof diagramSpecSchema>;
+export type DiagramNode = z.infer<typeof nodeSchema>;
+export type DiagramPart = z.infer<typeof partSchema>;
diff --git a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
index c1ea4fc..cd81798 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
@@ -98,6 +98,14 @@ export function LessonBody({
       ref={containerRef}
       className={cn('flex max-w-[68ch] flex-col gap-6 text-start', className)}
     >
+      {content.recap.trim() ? (
+        <div data-testid="lesson-recap">
+          <Notice tone="info" title={t('recapHeading')}>
+            <RichText text={content.recap} />
+          </Notice>
+        </div>
+      ) : null}
+
       <section id="lesson-intro" aria-label={t('contentsIntro')}>
         <RichText text={content.intro} className="text-base text-ink" />
       </section>
@@ -122,11 +130,13 @@ export function LessonBody({
             );
 
           case 'steps':
+          case 'order':
             return (
               <section
                 key={blockId}
                 id={blockId}
                 data-block-index={index}
+                data-testid={block.type === 'order' ? 'lesson-order' : undefined}
                 className="flex flex-col gap-3 scroll-mt-20"
               >
                 <h2 className="text-xl font-semibold text-ink">
@@ -258,21 +268,33 @@ export function LessonBody({
             );
 
           case 'diagram': {
-            if (!renderDiagram) {
-              return null;
-            }
+            const diagramItems = 'nodes' in block.spec ? block.spec.nodes : block.spec.parts;
             return (
               <figure
                 key={blockId}
                 id={blockId}
                 data-block-index={index}
+                data-testid="lesson-diagram"
                 className="flex flex-col gap-2 scroll-mt-20"
               >
                 <Card padding="md">
                   <figcaption className="mb-3 text-base font-semibold text-ink">
                     {block.heading}
                   </figcaption>
-                  {renderDiagram(block.spec, block.heading)}
+                  {renderDiagram ? (
+                    renderDiagram(block.spec, block.heading)
+                  ) : (
+                    <ol aria-label={t('diagramItemsLabel')} className="list-decimal space-y-2 ps-6 text-sm text-ink">
+                      {diagramItems.map((item) => (
+                        <li key={item.id}>
+                          <span className="font-medium">{item.label}</span>
+                          {block.spec.notes?.[item.id] ? (
+                            <span className="mt-0.5 block text-muted">{block.spec.notes[item.id]}</span>
+                          ) : null}
+                        </li>
+                      ))}
+                    </ol>
+                  )}
                 </Card>
               </figure>
             );
diff --git a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
index 60c5b00..2fcfba4 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
@@ -38,6 +38,7 @@ function getBlockLabel(
   switch (block.type) {
     case 'text':
     case 'steps':
+    case 'order':
       return block.heading;
     case 'warning':
       return labels.warning;
@@ -48,8 +49,7 @@ function getBlockLabel(
     case 'video':
       return block.caption;
     case 'diagram':
-      // Diagram blocks are skipped in the reader until task 16 adds the renderer.
-      return null;
+      return block.heading;
   }
 }
 
diff --git a/projects/sanad/product/src/modules/academy/content-checks.ts b/projects/sanad/product/src/modules/academy/content-checks.ts
new file mode 100644
index 0000000..3ac916c
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/content-checks.ts
@@ -0,0 +1,543 @@
+// Pure filesystem content checks shared by Vitest and the academy CLI.
+import fs from 'node:fs';
+import path from 'node:path';
+import { z } from 'zod';
+import { claimsLite } from '@/lib/claims-lite';
+import {
+  coursesFileSchema,
+  lessonContentSchema,
+  type CourseLessonOutline,
+  type CoursesCategoryOutline,
+  type CoursesFile,
+  type LessonContent,
+} from './types';
+
+export type AcademyCheckOptions = {
+  field?: string;
+  levels?: number[];
+};
+
+export type AcademyContentIssue = {
+  file: string;
+  reason: string;
+  field?: string;
+  slug?: string;
+  level?: number;
+  severity: 'error' | 'warning';
+};
+
+export type AcademyCheckedLesson = {
+  field: string;
+  slug: string;
+  level: number;
+  moduleSlug: string;
+  moduleTitle: { en: string; ar: string };
+  dangerous: boolean;
+  hasWarning: boolean;
+};
+
+export type AcademyCheckResult = {
+  ok: boolean;
+  issues: AcademyContentIssue[];
+  lessons: AcademyCheckedLesson[];
+  notWrittenYet: { count: number; slugs: string[] };
+};
+
+type LessonLocation = {
+  field: string;
+  level: number;
+  moduleSlug: string;
+  moduleTitle: { en: string; ar: string };
+  outline: CourseLessonOutline;
+};
+
+type LessonPair = Partial<Record<'en' | 'ar', LessonContent>> & {
+  files?: Partial<Record<'en' | 'ar', string>>;
+};
+
+const dangerSchema = z
+  .object({
+    version: z.number().int().min(1),
+    fields: z.record(
+      z.string(),
+      z.object({ verbs: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }) }),
+    ),
+    modules: z.array(
+      z.object({
+        id: z.string(),
+        titleWords: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }),
+        verbs: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }),
+      }),
+    ),
+  })
+  .strict();
+type DangerConfig = z.infer<typeof dangerSchema>;
+
+const commonWords = new Set([
+  'a', 'an', 'and', 'as', 'at', 'basic', 'basics', 'before', 'by', 'for', 'from',
+  'how', 'in', 'into', 'introduction', 'of', 'on', 'or', 'the', 'to', 'understanding',
+  'using', 'what', 'when', 'with', 'your', 'في', 'على', 'عن', 'إلى', 'الى', 'من',
+  'مع', 'كيف', 'ماذا', 'متى', 'أساسيات', 'اساسيات', 'مقدمة', 'فهم', 'استخدام',
+]);
+
+function readJson(file: string): unknown {
+  return JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
+}
+
+function jsonFiles(dir: string, suffix?: RegExp): string[] {
+  if (!fs.existsSync(dir)) return [];
+  const output: string[] = [];
+  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
+    const full = path.join(dir, entry.name);
+    if (entry.isDirectory()) output.push(...jsonFiles(full, suffix));
+    else if (entry.isFile() && entry.name.endsWith('.json') && (!suffix || suffix.test(entry.name))) output.push(full);
+  }
+  return output;
+}
+
+function error(
+  issues: AcademyContentIssue[],
+  file: string,
+  reason: string,
+  extra: Partial<AcademyContentIssue> = {},
+): void {
+  issues.push({ file, reason, severity: 'error', ...extra });
+}
+
+function schemaErrors(
+  issues: AcademyContentIssue[],
+  file: string,
+  result: { success: false; error: z.ZodError },
+  extra: Partial<AcademyContentIssue> = {},
+): void {
+  for (const issue of result.error.issues) {
+    error(issues, file, `Schema: ${issue.path.join('.') || 'file'}: ${issue.message}`, extra);
+  }
+}
+
+function categoryLessons(category: CoursesCategoryOutline): LessonLocation[] {
+  const output: LessonLocation[] = [];
+  for (const level of category.levels) {
+    for (const courseModule of level.modules) {
+      for (const lesson of courseModule.lessons) {
+        output.push({
+          field: category.slug,
+          level: level.level,
+          moduleSlug: courseModule.slug,
+          moduleTitle: courseModule.title,
+          outline: lesson,
+        });
+      }
+    }
+  }
+  return output;
+}
+
+function selectedCategory(category: CoursesCategoryOutline, options: AcademyCheckOptions): CoursesCategoryOutline {
+  return {
+    ...category,
+    levels: category.levels.filter((level) => !options.levels || options.levels.includes(level.level)),
+  };
+}
+
+function titleWords(title: string): Set<string> {
+  return new Set(
+    title
+      .toLocaleLowerCase()
+      .replace(/[^\p{L}\p{N}]+/gu, ' ')
+      .split(/\s+/)
+      .filter((word) => word.length > 1 && !commonWords.has(word)),
+  );
+}
+
+function titleSimilarity(a: string, b: string): number {
+  const left = titleWords(a);
+  const right = titleWords(b);
+  if (left.size === 0 || right.size === 0) return 0;
+  const intersection = [...left].filter((word) => right.has(word)).length;
+  return intersection / new Set([...left, ...right]).size;
+}
+
+function escapeRegExp(value: string): string {
+  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
+}
+
+function containsPhrase(text: string, phrase: string): boolean {
+  if (!phrase.trim()) return false;
+  const escaped = escapeRegExp(phrase.trim().toLocaleLowerCase());
+  if (/^[\p{L}\p{N} ]+$/u.test(phrase) && /^[a-z0-9 ]+$/i.test(phrase)) {
+    return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i').test(text);
+  }
+  return text.toLocaleLowerCase().includes(phrase.trim().toLocaleLowerCase());
+}
+
+function dangerForLesson(config: DangerConfig, location: LessonLocation): string[] {
+  const fieldRule = config.fields[location.field];
+  const verbs = [...(fieldRule?.verbs.en ?? []), ...(fieldRule?.verbs.ar ?? [])];
+  for (const moduleRule of config.modules) {
+    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
+    if (
+      words.some((word) =>
+        containsPhrase(location.moduleTitle.en, word) ||
+        containsPhrase(location.moduleTitle.ar, word),
+      )
+    ) {
+      verbs.push(...moduleRule.verbs.en, ...moduleRule.verbs.ar);
+    }
+  }
+  return [...new Set(verbs)];
+}
+
+function checkSyllabusFile(
+  raw: unknown,
+  file: string,
+  applyLimits: boolean,
+  issues: AcademyContentIssue[],
+): CoursesFile | null {
+  const parsed = coursesFileSchema.safeParse(raw);
+  if (!parsed.success) {
+    schemaErrors(issues, file, parsed);
+    return null;
+  }
+  const seenSlugs = new Map<string, string>();
+  const seenModules = new Set<string>();
+  const seenCategories = new Set<string>();
+  for (const sourceCategory of parsed.data.categories) {
+    if (seenCategories.has(sourceCategory.slug)) {
+      error(issues, file, `Duplicate field slug "${sourceCategory.slug}".`, { field: sourceCategory.slug });
+    }
+    seenCategories.add(sourceCategory.slug);
+    const seenLevels = new Set<number>();
+    for (const level of sourceCategory.levels) {
+      if (seenLevels.has(level.level)) {
+        error(issues, file, `Duplicate level ${level.level} in field "${sourceCategory.slug}".`, { field: sourceCategory.slug, level: level.level });
+      }
+      seenLevels.add(level.level);
+      if (applyLimits && (level.modules.length < 3 || level.modules.length > 5)) {
+        error(issues, file, `Level ${level.level} must contain 3-5 modules (found ${level.modules.length}).`, { field: sourceCategory.slug, level: level.level });
+      }
+      for (const courseModule of level.modules) {
+        if (seenModules.has(courseModule.slug)) {
+          error(issues, file, `Duplicate module slug "${courseModule.slug}".`, { field: sourceCategory.slug });
+        }
+        seenModules.add(courseModule.slug);
+        if (applyLimits && (courseModule.lessons.length < 3 || courseModule.lessons.length > 6)) {
+          error(issues, file, `Module "${courseModule.slug}" must contain 3-6 lessons (found ${courseModule.lessons.length}).`, { field: sourceCategory.slug, level: level.level });
+        }
+        for (const lesson of courseModule.lessons) {
+          if (seenSlugs.has(lesson.slug)) {
+            error(issues, file, `Duplicate lesson slug "${lesson.slug}" also used by "${seenSlugs.get(lesson.slug)}".`, { field: sourceCategory.slug, slug: lesson.slug });
+          }
+          seenSlugs.set(lesson.slug, sourceCategory.slug);
+        }
+      }
+    }
+    const locations = categoryLessons(sourceCategory);
+    if (applyLimits && (locations.length < 40 || locations.length > (sourceCategory.slug === 'agriculture' ? 110 : 90))) {
+      error(issues, file, `Field "${sourceCategory.slug}" must contain 40-${sourceCategory.slug === 'agriculture' ? 110 : 90} lessons (found ${locations.length}).`, { field: sourceCategory.slug });
+    }
+    for (let i = 0; i < locations.length; i += 1) {
+      for (let j = i + 1; j < locations.length; j += 1) {
+        const a = locations[i]!;
+        const b = locations[j]!;
+        for (const locale of ['en', 'ar'] as const) {
+          const similarity = titleSimilarity(a.outline.title[locale], b.outline.title[locale]);
+          if (similarity >= 0.8) {
+            error(issues, file, `Nearly duplicate ${locale} titles (${similarity.toFixed(2)} Jaccard): "${a.outline.slug}" and "${b.outline.slug}".`, { field: sourceCategory.slug, slug: a.outline.slug });
+          }
+        }
+      }
+    }
+  }
+  return parsed.data;
+}
+
+function checkPrerequisites(outline: CoursesFile, file: string, issues: AcademyContentIssue[]): void {
+  const locations = new Map<string, LessonLocation>();
+  for (const category of outline.categories) {
+    for (const location of categoryLessons(category)) locations.set(location.outline.slug, location);
+  }
+  const state = new Map<string, 1 | 2>();
+  const visit = (slug: string, trail: string[]): void => {
+    if (state.get(slug) === 1) {
+      error(issues, file, `Prerequisite cycle: ${[...trail, slug].join(' -> ')}.`, { slug });
+      return;
+    }
+    if (state.get(slug) === 2) return;
+    state.set(slug, 1);
+    const current = locations.get(slug);
+    if (current) {
+      for (const required of current.outline.requires) {
+        const target = locations.get(required);
+        if (!target) {
+          error(issues, file, `Lesson "${slug}" requires missing lesson "${required}".`, { field: current.field, slug, level: current.level });
+        } else if (target.level > current.level) {
+          error(issues, file, `Lesson "${slug}" at level ${current.level} requires higher-level lesson "${required}" at level ${target.level}.`, { field: current.field, slug, level: current.level });
+        } else {
+          visit(required, [...trail, slug]);
+        }
+      }
+    }
+    state.set(slug, 2);
+  };
+  for (const slug of locations.keys()) visit(slug, []);
+}
+
+function collectStrings(value: unknown, output: Array<{ path: string; text: string }> = [], at = ''): Array<{ path: string; text: string }> {
+  if (typeof value === 'string') output.push({ path: at, text: value });
+  else if (Array.isArray(value)) value.forEach((item, index) => collectStrings(item, output, `${at}[${index}]`));
+  else if (value && typeof value === 'object') {
+    for (const [key, item] of Object.entries(value)) collectStrings(item, output, at ? `${at}.${key}` : key);
+  }
+  return output;
+}
+
+function bodyStrings(content: LessonContent): string[] {
+  return collectStrings(content)
+    .filter((entry) => entry.path !== 'minutes' && !entry.path.startsWith('quiz'))
+    .map((entry) => entry.text);
+}
+
+function countWords(content: LessonContent): number {
+  return bodyStrings(content).join(' ').trim().split(/\s+/).filter(Boolean).length;
+}
+
+function sentenceCount(text: string): number {
+  return text.split(/[.!?؟]+/).filter((part) => part.trim().length > 0).length;
+}
+
+function checkClaims(content: LessonContent, file: string, issues: AcademyContentIssue[], extra: Partial<AcademyContentIssue>): void {
+  for (const entry of collectStrings(content)) {
+    const hits = claimsLite(entry.text);
+    if (hits.length > 0) {
+      error(issues, file, `Unsupported numeric claim at ${entry.path}: ${hits.join(', ')}.`, extra);
+    }
+  }
+}
+
+function checkLessonContent(
+  content: LessonContent,
+  file: string,
+  locale: 'en' | 'ar',
+  location: LessonLocation,
+  danger: DangerConfig,
+  issues: AcademyContentIssue[],
+): void {
+  const extra = { field: location.field, slug: location.outline.slug, level: location.level };
+  if (locale === 'en') {
+    const words = countWords(content);
+    if (words < 800 || words > 1400) error(issues, file, `English body must contain 800-1400 words (found ${words}).`, extra);
+  }
+  if (location.outline.requires.length > 0) {
+    const sentences = sentenceCount(content.recap);
+    if (!content.recap.trim() || sentences < 2 || sentences > 4) {
+      error(issues, file, `Recap must contain 2-4 sentences for ${location.outline.requires.length} prerequisite lesson(s).`, extra);
+    }
+  } else if (content.recap.trim()) {
+    error(issues, file, 'Recap must be empty when the lesson has no prerequisites.', extra);
+  }
+  if (content.objectiveBlocks.length !== location.outline.objectives.length) {
+    error(issues, file, `Expected one objectiveBlocks entry per objective (${location.outline.objectives.length}), found ${content.objectiveBlocks.length}.`, extra);
+  }
+  content.objectiveBlocks.forEach((blockIndex, objectiveIndex) => {
+    if (blockIndex >= content.blocks.length) error(issues, file, `Objective ${objectiveIndex + 1} maps to missing block ${blockIndex}.`, extra);
+  });
+  if (!content.blocks.some((block) => block.type === 'terms')) error(issues, file, 'Lesson must include a terms block.', extra);
+  const diagrams = content.blocks.filter((block) => block.type === 'diagram');
+  if (diagrams.length === 0) error(issues, file, 'Lesson must include at least one diagram.', extra);
+  if (diagrams.some((block) => block.type === 'diagram' && block.spec.kind === 'dimension')) error(issues, file, 'Lesson diagrams may not use dimension specs.', extra);
+  if (content.quiz.length < 5 || content.quiz.length > 6) error(issues, file, `Quiz must contain 5-6 questions (found ${content.quiz.length}).`, extra);
+  for (const question of content.quiz) {
+    if (question.options.length < 3 || question.options.length > 4) error(issues, file, `Quiz question "${question.id}" must have 3-4 options.`, extra);
+    const normalized = question.options.map((option) => option.trim().toLocaleLowerCase());
+    if (new Set(normalized).size !== normalized.length) error(issues, file, `Quiz question "${question.id}" has duplicate options.`, extra);
+  }
+  if (content.quiz.length > 0 && new Set(content.quiz.map((question) => question.answer)).size === 1) error(issues, file, 'Quiz answer positions must not all be the same.', extra);
+  checkClaims(content, file, issues, extra);
+  const dangerVerbs = dangerForLesson(danger, location);
+  if (dangerVerbs.length > 0) {
+    for (const entry of collectStrings(content.exercise)) {
+      const hit = dangerVerbs.find((verb) => containsPhrase(entry.text, verb));
+      if (hit) error(issues, file, `Hands-on verb "${hit}" is not allowed in this dangerous field/module exercise at ${entry.path}; use watching or explaining only.`, extra);
+    }
+  }
+}
+
+function checkLanguagePair(pair: LessonPair, file: string, issues: AcademyContentIssue[], extra: Partial<AcademyContentIssue>): void {
+  const en = pair.en;
+  const ar = pair.ar;
+  if (!en || !ar) return;
+  if (en.objectiveBlocks.join(',') !== ar.objectiveBlocks.join(',')) error(issues, file, 'English and Arabic objectiveBlocks differ.', extra);
+  if (en.blocks.length !== ar.blocks.length) error(issues, file, 'English and Arabic block counts differ.', extra);
+  for (let index = 0; index < Math.min(en.blocks.length, ar.blocks.length); index += 1) {
+    if (en.blocks[index]?.type !== ar.blocks[index]?.type) error(issues, file, `English and Arabic block type differs at index ${index}.`, extra);
+  }
+  if (en.quiz.length !== ar.quiz.length) error(issues, file, 'English and Arabic quiz question counts differ.', extra);
+  for (let index = 0; index < Math.min(en.quiz.length, ar.quiz.length); index += 1) {
+    const left = en.quiz[index]!;
+    const right = ar.quiz[index]!;
+    if (left.options.length !== right.options.length) error(issues, file, `English and Arabic option counts differ for question ${index + 1}.`, extra);
+    if (left.answer !== right.answer) error(issues, file, `English and Arabic answers differ for question ${index + 1}.`, extra);
+  }
+}
+
+/** Check one field or every field below an academy content directory. */
+export function checkAcademyContent(dir: string, options: AcademyCheckOptions = {}): AcademyCheckResult {
+  const issues: AcademyContentIssue[] = [];
+  const coursesFile = path.join(dir, 'courses.json');
+  const dangerFile = path.join(dir, 'dangerous-topics.json');
+  const dangerParsed = dangerSchema.safeParse(fs.existsSync(dangerFile) ? readJson(dangerFile) : null);
+  const danger: DangerConfig = dangerParsed.success ? dangerParsed.data : { version: 1, fields: {}, modules: [] };
+  if (!dangerParsed.success) schemaErrors(issues, path.relative(dir, dangerFile), dangerParsed);
+  if (!fs.existsSync(coursesFile)) {
+    error(issues, 'courses.json', 'Starting courses.json is missing.');
+    return { ok: false, issues, lessons: [], notWrittenYet: { count: 0, slugs: [] } };
+  }
+
+  let baseRaw: unknown;
+  try { baseRaw = readJson(coursesFile); } catch (cause) {
+    error(issues, 'courses.json', `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`);
+    return { ok: false, issues, lessons: [], notWrittenYet: { count: 0, slugs: [] } };
+  }
+  const base = checkSyllabusFile(baseRaw, 'courses.json', false, issues);
+  if (!base) return { ok: false, issues, lessons: [], notWrittenYet: { count: 0, slugs: [] } };
+
+  const baseByField = new Map(base.categories.map((category) => [category.slug, category]));
+  const knownSlugs = new Map<string, { field: string; level: number }>();
+  for (const category of base.categories) {
+    for (const location of categoryLessons(category)) {
+      knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
+    }
+  }
+  const effective: CoursesFile = { version: base.version, categories: [] };
+  const syllabusDir = path.join(dir, 'syllabus');
+  const syllabusFiles = jsonFiles(syllabusDir).filter((file) => path.dirname(file) === syllabusDir);
+  for (const category of base.categories) {
+    if (options.field && category.slug !== options.field) continue;
+    effective.categories.push(selectedCategory(category, options));
+  }
+  for (const syllabusFile of syllabusFiles) {
+    const field = path.basename(syllabusFile, '.json');
+    if (options.field && field !== options.field) continue;
+    const relative = path.relative(dir, syllabusFile).split(path.sep).join('/');
+    let raw: unknown;
+    try { raw = readJson(syllabusFile); } catch (cause) {
+      error(issues, relative, `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`, { field });
+      continue;
+    }
+    const syllabus = checkSyllabusFile(raw, relative, true, issues);
+    if (!syllabus || syllabus.categories.length !== 1 || syllabus.categories[0]?.slug !== field) {
+      error(issues, relative, `Syllabus file must contain exactly its own "${field}" category.`, { field });
+      continue;
+    }
+    const category = syllabus.categories[0]!;
+    for (const location of categoryLessons(category)) {
+      knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
+    }
+    const original = baseByField.get(field);
+    if (!original) {
+      error(issues, relative, `Syllabus field "${field}" is absent from courses.json.`, { field });
+      continue;
+    }
+    const replacements = new Map(categoryLessons(category).map((location) => [location.outline.slug, location]));
+    const missing: string[] = [];
+    for (const old of categoryLessons(original)) {
+      const replacement = replacements.get(old.outline.slug);
+      if (!replacement) missing.push(old.outline.slug);
+      else if (replacement.level !== old.level || replacement.moduleSlug !== old.moduleSlug) {
+        error(issues, relative, `Existing lesson "${old.outline.slug}" changed level or module; expected level ${old.level} in "${old.moduleSlug}".`, { field, slug: old.outline.slug });
+      }
+    }
+    if (missing.length > 0) error(issues, relative, `Syllabus drops existing slug(s): ${missing.join(', ')}.`, { field });
+    const index = effective.categories.findIndex((item) => item.slug === field);
+    if (index >= 0) effective.categories[index] = selectedCategory(category, options);
+    else if (!options.field) effective.categories.push(selectedCategory(category, options));
+  }
+
+  checkPrerequisites(effective, options.field ? `syllabus/${options.field}.json` : 'courses.json + syllabus', issues);
+  if (options.field && !effective.categories.some((category) => category.slug === options.field)) {
+    error(issues, options.field, `Unknown field "${options.field}".`);
+  }
+
+  const locations = new Map<string, LessonLocation>();
+  for (const category of effective.categories) {
+    for (const location of categoryLessons(category)) locations.set(location.outline.slug, location);
+    for (const location of categoryLessons(category)) {
+      if (location.level < 3) continue;
+      const rule = danger.fields[location.field];
+      if (!rule) continue;
+      const verbs = [...rule.verbs.en, ...rule.verbs.ar];
+      const texts = [location.outline.title.en, location.outline.title.ar, ...location.outline.objectives.flatMap((item) => [item.en, item.ar])];
+      for (const text of texts) {
+        const hit = verbs.find((verb) => containsPhrase(text, verb));
+        if (hit) error(issues, category.slug === options.field ? `syllabus/${category.slug}.json` : 'courses.json', `Hands-on verb "${hit}" is not allowed in level ${location.level} title/objectives for dangerous field "${location.field}".`, { field: location.field, slug: location.outline.slug, level: location.level });
+      }
+    }
+  }
+
+  const pairs = new Map<string, LessonPair>();
+  const lessonDir = path.join(dir, 'lessons');
+  for (const filePath of jsonFiles(lessonDir, /\.(en|ar)\.json$/)) {
+    const relative = path.relative(dir, filePath).split(path.sep).join('/');
+    const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(en|ar)\.json$/.exec(path.basename(filePath));
+    if (!match || !match[1] || !match[2]) {
+      error(issues, relative, 'Invalid lesson file name; expected <slug>.<en|ar>.json.');
+      continue;
+    }
+    const slug = match[1];
+    const locale = match[2] as 'en' | 'ar';
+    const location = locations.get(slug);
+    if (!location) {
+      const known = knownSlugs.get(slug);
+      if (
+        known &&
+        ((options.field && known.field !== options.field) ||
+          (options.levels && !options.levels.includes(known.level)))
+      ) {
+        continue;
+      }
+      error(issues, relative, `Lesson slug "${slug}" is not in the selected syllabus.`, { slug });
+      continue;
+    }
+    const folder = path.basename(path.dirname(filePath));
+    if (folder !== location.field) error(issues, relative, `Lesson belongs in "${location.field}" folder, found "${folder}".`, { field: location.field, slug });
+    const pair = pairs.get(slug) ?? {};
+    if (pair[locale]) error(issues, relative, `Duplicate ${locale} lesson file for "${slug}".`, { field: location.field, slug });
+    pair.files = { ...pair.files, [locale]: relative };
+    try {
+      const parsed = lessonContentSchema.safeParse(readJson(filePath));
+      if (!parsed.success) schemaErrors(issues, relative, parsed, { field: location.field, slug, level: location.level });
+      else {
+        pair[locale] = parsed.data;
+        checkLessonContent(parsed.data, relative, locale, location, danger, issues);
+      }
+    } catch (cause) {
+      error(issues, relative, `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`, { field: location.field, slug });
+    }
+    pairs.set(slug, pair);
+  }
+
+  const notWritten: string[] = [];
+  const lessons: AcademyCheckedLesson[] = [];
+  for (const [slug, location] of [...locations.entries()].sort(([a], [b]) => a.localeCompare(b))) {
+    const pair = pairs.get(slug);
+    const representative = pair?.files?.en ?? pair?.files?.ar ?? `${location.field}/${slug}`;
+    if (!pair?.en && !pair?.ar) notWritten.push(slug);
+    else {
+      if (!pair.en) error(issues, representative, `Missing English lesson file for "${slug}".`, { field: location.field, slug });
+      if (!pair.ar) error(issues, representative, `Missing Arabic lesson file for "${slug}".`, { field: location.field, slug });
+      checkLanguagePair(pair, representative, issues, { field: location.field, slug, level: location.level });
+    }
+    lessons.push({
+      field: location.field,
+      slug,
+      level: location.level,
+      moduleSlug: location.moduleSlug,
+      moduleTitle: location.moduleTitle,
+      dangerous: dangerForLesson(danger, location).length > 0,
+      hasWarning: issues.some((issue) => issue.severity === 'warning' && issue.slug === slug),
+    });
+  }
+  notWritten.sort();
+  return { ok: issues.every((issue) => issue.severity !== 'error'), issues, lessons, notWrittenYet: { count: notWritten.length, slugs: notWritten } };
+}
diff --git a/projects/sanad/product/src/modules/academy/loader.ts b/projects/sanad/product/src/modules/academy/loader.ts
index cd00454..1e32af8 100644
--- a/projects/sanad/product/src/modules/academy/loader.ts
+++ b/projects/sanad/product/src/modules/academy/loader.ts
@@ -20,6 +20,7 @@ import {
 
 export type LoadAcademyOptions = {
   coursesFile?: string;
+  syllabusFiles?: string[];
   lessonFiles?: string[];
 };
 
@@ -199,35 +200,126 @@ function collectJsonFilesRecursively(dirPath: string): string[] {
 
 export function discoverDefaultAcademyFiles(): {
   coursesFile: string;
+  syllabusFiles: string[];
   lessonFiles: string[];
 } {
   const coursesFile = resolveProductPath('content', 'academy', 'courses.json');
   const academyRoot = path.dirname(coursesFile);
   const lessonsDir = path.join(academyRoot, 'lessons');
+  const syllabusDir = path.join(academyRoot, 'syllabus');
   const lessonFiles = collectJsonFilesRecursively(lessonsDir);
-
-  return { coursesFile, lessonFiles };
+  const syllabusFiles = fs.existsSync(syllabusDir)
+    ? fs
+        .readdirSync(syllabusDir, { withFileTypes: true })
+        .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
+        .map((entry) => path.join(syllabusDir, entry.name))
+        .sort()
+    : [];
+
+  return { coursesFile, syllabusFiles, lessonFiles };
 }
 
 type ParsedLessonFile = {
   slug: string;
   locale: LocaleCode;
+  version: number;
   content: LessonContent;
 };
 
+function applySyllabusFiles(
+  base: CoursesFile,
+  syllabusFiles: string[],
+): { outline: CoursesFile; versionByCategory: Map<string, number> } {
+  const categories = new Map(base.categories.map((category) => [category.slug, category]));
+  const versionByCategory = new Map(base.categories.map((category) => [category.slug, base.version]));
+  for (const syllabusFile of syllabusFiles) {
+    const expectedField = path.basename(syllabusFile, '.json');
+    const parsed = validateCoursesOutline(readJsonFile(syllabusFile));
+    if (parsed.categories.length !== 1 || parsed.categories[0]?.slug !== expectedField) {
+      throw new Error(
+        `Syllabus file "${syllabusFile}" must contain exactly its own "${expectedField}" category.`,
+      );
+    }
+    const replacement = parsed.categories[0]!;
+    const original = categories.get(expectedField);
+    if (!original) {
+      throw new Error(
+        `Syllabus file "${syllabusFile}" has no matching field in the starting courses file.`,
+      );
+    }
+    const replacementLessons = new Map<
+      string,
+      { level: number; moduleSlug: string }
+    >();
+    for (const level of replacement.levels) {
+      for (const courseModule of level.modules) {
+        for (const lesson of courseModule.lessons) {
+          replacementLessons.set(lesson.slug, {
+            level: level.level,
+            moduleSlug: courseModule.slug,
+          });
+        }
+      }
+    }
+    const missing: string[] = [];
+    for (const oldLevel of original.levels) {
+      for (const oldModule of oldLevel.modules) {
+        for (const oldLesson of oldModule.lessons) {
+          const current = replacementLessons.get(oldLesson.slug);
+          if (!current) missing.push(oldLesson.slug);
+          else if (
+            current.level !== oldLevel.level ||
+            current.moduleSlug !== oldModule.slug
+          ) {
+            throw new Error(
+              `Syllabus file "${syllabusFile}" moves existing lesson "${oldLesson.slug}" from level ${oldLevel.level}, module "${oldModule.slug}".`,
+            );
+          }
+        }
+      }
+    }
+    if (missing.length > 0) {
+      throw new Error(
+        `Syllabus file "${syllabusFile}" drops existing lesson slug(s): ${missing.join(', ')}.`,
+      );
+    }
+    categories.set(expectedField, replacement);
+    versionByCategory.set(expectedField, parsed.version);
+  }
+  return {
+    outline: validateCoursesOutline({
+      ...base,
+      categories: [...categories.values()],
+    }),
+    versionByCategory,
+  };
+}
+
 export async function loadAcademyContent(
   db: Db,
   options: LoadAcademyOptions = {},
 ): Promise<LoadAcademyResult> {
   let coursesFile = options.coursesFile;
   let lessonFiles = options.lessonFiles;
-  if (coursesFile === undefined || lessonFiles === undefined) {
+  let syllabusFiles = options.syllabusFiles;
+  if (
+    coursesFile === undefined ||
+    lessonFiles === undefined ||
+    syllabusFiles === undefined
+  ) {
     const defaults = discoverDefaultAcademyFiles();
     coursesFile = coursesFile ?? defaults.coursesFile;
     lessonFiles = lessonFiles ?? defaults.lessonFiles;
+    // A custom starting outline must never accidentally load product syllabi.
+    syllabusFiles = syllabusFiles ??
+      (options.coursesFile === undefined ? defaults.syllabusFiles : []);
   }
 
-  const outline = validateCoursesOutline(readJsonFile(coursesFile));
+  const startingOutline = validateCoursesOutline(readJsonFile(coursesFile));
+  const { outline, versionByCategory } = applySyllabusFiles(
+    startingOutline,
+    syllabusFiles,
+  );
 
   const lessonCategoryBySlug = new Map<string, string>();
   for (const category of outline.categories) {
@@ -271,6 +363,7 @@ export async function loadAcademyContent(
     parsedLessonFiles.push({
       slug,
       locale,
+      version: versionByCategory.get(expectedCategory) ?? outline.version,
       content: parsedContent,
     });
   }
@@ -389,7 +482,7 @@ export async function loadAcademyContent(
           id: crypto.randomUUID(),
           lessonId,
           locale: fileEntry.locale,
-          version: outline.version,
+          version: fileEntry.version,
           content: contentRecord,
           trust: 'general_ai',
           status: 'published',
diff --git a/projects/sanad/product/src/modules/academy/sample.ts b/projects/sanad/product/src/modules/academy/sample.ts
new file mode 100644
index 0000000..109aa2f
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/sample.ts
@@ -0,0 +1,58 @@
+import crypto from 'node:crypto';
+import type { AcademyCheckedLesson, AcademyCheckResult } from './content-checks';
+
+export type ReviewSampleItem = {
+  field: string;
+  slug: string;
+  level: number;
+  locale: 'en' | 'ar';
+  reason: 'warning' | 'dangerous' | 'routine' | 'arabic';
+};
+
+export type ReviewSampleOptions = {
+  seed?: string;
+};
+
+function score(seed: string, lesson: AcademyCheckedLesson): string {
+  return crypto.createHash('sha256').update(`${seed}:${lesson.field}:${lesson.slug}`).digest('hex');
+}
+
+function bySeed(seed: string) {
+  return (a: AcademyCheckedLesson, b: AcademyCheckedLesson) =>
+    score(seed, a).localeCompare(score(seed, b)) || a.slug.localeCompare(b.slug);
+}
+
+/**
+ * Reproducible human-review selection: every warning, one in three dangerous
+ * lessons, one in six other lessons, and up to two extra Arabic lessons.
+ */
+export function reviewSample(
+  result: AcademyCheckResult,
+  options: ReviewSampleOptions = {},
+): ReviewSampleItem[] {
+  const seed = options.seed ?? 'sanad-academy-review-v1';
+  const candidates = result.lessons.filter(
+    (lesson) => !result.notWrittenYet.slugs.includes(lesson.slug),
+  );
+  const selected = new Map<string, ReviewSampleItem>();
+  for (const lesson of candidates.filter((item) => item.hasWarning).sort(bySeed(seed))) {
+    selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'en', reason: 'warning' });
+  }
+  const dangerous = candidates.filter((lesson) => lesson.dangerous).sort(bySeed(seed));
+  dangerous.forEach((lesson, index) => {
+    if (index % 3 === 0 && !selected.has(lesson.slug)) {
+      selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'en', reason: 'dangerous' });
+    }
+  });
+  const routine = candidates.filter((lesson) => !lesson.dangerous).sort(bySeed(seed));
+  routine.forEach((lesson, index) => {
+    if (index % 6 === 0 && !selected.has(lesson.slug)) {
+      selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'en', reason: 'routine' });
+    }
+  });
+  const arabic = candidates.filter((lesson) => !selected.has(lesson.slug)).sort(bySeed(`${seed}:ar`));
+  for (const lesson of arabic.slice(0, 2)) {
+    selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'ar', reason: 'arabic' });
+  }
+  return [...selected.values()].sort((a, b) => a.field.localeCompare(b.field) || a.slug.localeCompare(b.slug));
+}
diff --git a/projects/sanad/product/src/modules/academy/types.ts b/projects/sanad/product/src/modules/academy/types.ts
index c371c32..9721dde 100644
--- a/projects/sanad/product/src/modules/academy/types.ts
+++ b/projects/sanad/product/src/modules/academy/types.ts
@@ -5,9 +5,10 @@ import type {
   LocalizedText,
   TrustLevel,
 } from '@/db/schema';
+import { diagramSpecSchema } from '@/lib/diagram-spec';
+import type { DiagramSpec } from '@/lib/diagram-spec';
 
-// DiagramSpec is intentionally kept as unknown for now; task 16 defines and draws it.
-export type DiagramSpec = unknown;
+export type { DiagramSpec } from '@/lib/diagram-spec';
 
 export type AcademyLevelNumber = 1 | 2 | 3 | 4;
 
@@ -23,6 +24,12 @@ export type StepsBlock = {
   items: string[];
 };
 
+export type OrderBlock = {
+  type: 'order';
+  heading: string;
+  items: string[];
+};
+
 export type WarningBlock = {
   type: 'warning';
   body: string;
@@ -60,6 +67,7 @@ export type VideoBlock = {
 export type Block =
   | TextBlock
   | StepsBlock
+  | OrderBlock
   | WarningBlock
   | CompareBlock
   | TermsBlock
@@ -83,6 +91,8 @@ export type QuizQuestion = {
 
 export type LessonContent = {
   minutes: number;
+  recap: string;
+  objectiveBlocks: number[];
   intro: string;
   blocks: Block[];
   keyPoints: string[];
@@ -127,6 +137,14 @@ const stepsBlockSchema = z
   })
   .strict();
 
+const orderBlockSchema = z
+  .object({
+    type: z.literal('order'),
+    heading: nonEmptyString,
+    items: z.array(nonEmptyString).min(1),
+  })
+  .strict();
+
 const warningBlockSchema = z
   .object({
     type: z.literal('warning'),
@@ -163,7 +181,7 @@ const rawDiagramBlockSchema = z
   .object({
     type: z.literal('diagram'),
     heading: nonEmptyString,
-    spec: z.unknown(),
+    spec: diagramSpecSchema,
   })
   .strict();
 
@@ -178,6 +196,7 @@ const videoBlockSchema = z
 const rawBlockSchema = z.discriminatedUnion('type', [
   textBlockSchema,
   stepsBlockSchema,
+  orderBlockSchema,
   warningBlockSchema,
   compareBlockSchema,
   termsBlockSchema,
@@ -224,6 +243,10 @@ export const lessonExerciseSchema = z
 export const lessonContentSchema: z.ZodType<LessonContent> = z
   .object({
     minutes: z.number().int().min(1).max(180),
+    // Defaults keep old, quiz-free loader fixtures readable; full content checks
+    // require recap text and one objective mapping for published lesson files.
+    recap: z.string().default(''),
+    objectiveBlocks: z.array(z.number().int().min(0)).default([]),
     intro: nonEmptyString,
     blocks: z.array(blockSchema).min(1),
     keyPoints: z.array(nonEmptyString).min(1),
diff --git a/projects/sanad/product/tests/e2e/academy.spec.ts b/projects/sanad/product/tests/e2e/academy.spec.ts
index a910a0b..3b44680 100644
--- a/projects/sanad/product/tests/e2e/academy.spec.ts
+++ b/projects/sanad/product/tests/e2e/academy.spec.ts
@@ -144,3 +144,52 @@ test('Arabic academy flow: field map, jump straight to written lesson, good-to-k
   await expect(finishedMapRow).toHaveAttribute('data-lesson-finished', 'true');
   await expect(finishedMapRow).toContainText('مُنجز');
 });
+
+type StarterFormatLesson = {
+  recap: string;
+  blocks: Array<
+    | { type: 'order'; heading: string; items: string[] }
+    | {
+        type: 'diagram';
+        heading: string;
+        spec: {
+          kind: string;
+          nodes?: Array<{ id: string; label: string }>;
+          notes?: Record<string, string>;
+        };
+      }
+    | { type: string }
+  >;
+};
+
+for (const locale of ['en', 'ar'] as const) {
+  test(`starter lesson format renders recap, order, and diagram list in ${locale}`, async ({ page }) => {
+    await signUp(page, { locale });
+    const lessonData = JSON.parse(
+      fs.readFileSync(
+        path.join(process.cwd(), 'content', 'academy', 'lessons', 'automotive', `auto-main-car-parts.${locale}.json`),
+        'utf8',
+      ),
+    ) as StarterFormatLesson;
+    const order = lessonData.blocks.find(
+      (block): block is Extract<StarterFormatLesson['blocks'][number], { type: 'order' }> => block.type === 'order',
+    );
+    const diagram = lessonData.blocks.find(
+      (block): block is Extract<StarterFormatLesson['blocks'][number], { type: 'diagram' }> => block.type === 'diagram',
+    );
+    expect(order?.type).toBe('order');
+    expect(diagram?.type).toBe('diagram');
+
+    await page.goto(`/${locale}/academy/lesson/auto-main-car-parts`);
+    await expect(page.getByTestId('lesson-recap')).toContainText(lessonData.recap);
+    const orderList = page.getByTestId('lesson-order').locator('ol li');
+    await expect(orderList).toHaveCount(order!.items.length);
+    await expect(orderList.first()).toContainText(order!.items[0]!);
+
+    const nodes = diagram!.spec.nodes ?? [];
+    const diagramList = page.getByTestId('lesson-diagram').locator('ol li');
+    await expect(diagramList).toHaveCount(nodes.length);
+    await expect(diagramList.first()).toContainText(nodes[0]!.label);
+    await expect(diagramList.first()).toContainText(diagram!.spec.notes?.[nodes[0]!.id] ?? '');
+  });
+}
diff --git a/projects/sanad/product/tests/fixtures/academy/good/courses.json b/projects/sanad/product/tests/fixtures/academy/good/courses.json
new file mode 100644
index 0000000..1bab7cf
--- /dev/null
+++ b/projects/sanad/product/tests/fixtures/academy/good/courses.json
@@ -0,0 +1,33 @@
+{
+  "version": 1,
+  "categories": [
+    {
+      "slug": "plumbing",
+      "levels": [
+        {
+          "level": 1,
+          "modules": [
+            {
+              "slug": "fixture-module",
+              "title": { "en": "Home water awareness", "ar": "فهم المياه في المنزل" },
+              "summary": { "en": "Observe household water systems carefully.", "ar": "ملاحظة أنظمة المياه المنزلية بعناية." },
+              "lessons": [
+                {
+                  "slug": "fixture-water-awareness",
+                  "title": { "en": "Mapping household water routes", "ar": "رسم مسارات المياه المنزلية" },
+                  "objectives": [
+                    { "en": "Trace visible supply routes", "ar": "تتبع مسارات التغذية الظاهرة" },
+                    { "en": "Identify local isolation points", "ar": "تحديد نقاط العزل الفرعية" },
+                    { "en": "Record useful observations", "ar": "تسجيل ملاحظات مفيدة" }
+                  ],
+                  "requires": [],
+                  "minutes": 15
+                }
+              ]
+            }
+          ]
+        }
+      ]
+    }
+  ]
+}
diff --git a/projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json b/projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json
new file mode 100644
index 0000000..c5ab60a
--- /dev/null
+++ b/projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json
@@ -0,0 +1,5 @@
+{
+  "version": 1,
+  "fields": {},
+  "modules": []
+}
diff --git a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
new file mode 100644
index 0000000..26ef46f
--- /dev/null
+++ b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
@@ -0,0 +1,107 @@
+{
+  "minutes": 15,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "يساعد فهم مسار المياه في المنزل على وصف المشكلات بوضوح واتخاذ قرارات آمنة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "المسار الظاهر",
+      "body": "ابدأ بالمعلومات التي يمكن رؤيتها دون فك أي جزء. تتبع الأنبوب من نقطة دخوله إلى التركيبة وسجل مواضع المحابس والوصلات. لاحظ حالة السطح المحيط وهل توجد رطوبة جديدة أو علامات قديمة. لا تعتمد على اللون وحده لمعرفة مادة الأنبوب، بل اقرأ العلامات المطبوعة وقارنها بالكتيّب المناسب. التقط صورة واسعة وأخرى قريبة إذا كان ذلك آمنًا، واكتب وقت الملاحظة وطريقة الاستخدام السابقة لها."
+    },
+    {
+      "type": "diagram",
+      "heading": "مسار المياه",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "entry", "label": "دخول المياه" },
+          { "id": "valve", "label": "محبس العزل" },
+          { "id": "fixture", "label": "التركيبة" }
+        ],
+        "edges": [
+          { "from": "entry", "to": "valve" },
+          { "from": "valve", "to": "fixture" }
+        ],
+        "notes": {
+          "entry": "نقطة بداية المسار الظاهر.",
+          "valve": "موقع يجب التعرف عليه مسبقًا.",
+          "fixture": "مكان الاستخدام والملاحظة."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "ترتيب الملاحظة",
+      "items": [
+        "راقب المنطقة كاملة قبل الاقتراب من التفاصيل.",
+        "سجل الوصلات والعلامات الظاهرة دون تحريكها.",
+        "راجع ملاحظاتك وقارنها بالتشغيل الطبيعي."
+      ]
+    },
+    {
+      "type": "text",
+      "heading": "سجل مفيد",
+      "body": "اجعل السجل مفهومًا لشخص آخر لم يحضر الفحص. اذكر الغرفة والتركيبة ووقت ظهور العلامة وأي تغير حدث قبلها. فرّق بين ما رأيته وما استنتجته، ولا تخمن قيمة أو مواصفة غير موجودة في مرجع موثوق. إذا بقي السبب غير واضح فاكتب السؤال الذي تحتاج إجابته بدل اختراع تفسير. شارك الملاحظات مع شخص مؤهل عند وجود تسرب مستمر أو تآكل أو وصول صعب."
+    },
+    {
+      "type": "terms",
+      "items": [
+        { "term": "عزل", "original": "Isolation", "meaning": "إيقاف التغذية عن جزء محدد من النظام." },
+        { "term": "مسار", "original": "Route", "meaning": "الاتجاه الذي يمكن تتبعه بين نقطتين." }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "سجل ما تراه بدقة ولا تخلطه مع الافتراضات.",
+    "اعرف نقاط العزل قبل الحاجة إليها.",
+    "استعن بمختص عندما لا تكون الملاحظة كافية لقرار آمن."
+  ],
+  "exercise": {
+    "title": "رسم مسار منزلي",
+    "steps": [
+      "اختر تركيبة واحدة وراقب مسار الأنبوب الظاهر.",
+      "ارسم المواقع والعلامات دون فك الوصلات.",
+      "اكتب سؤالًا عن أي جزء غير واضح."
+    ],
+    "doneWhen": "أصبح لديك رسم واضح وسجل ملاحظات يمكن مشاركتهما.",
+    "safety": ["لا تفك الوصلات ولا تجبر المحابس القديمة على الحركة."]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "ما أفضل بداية للفحص؟",
+      "options": ["تخمين المادة", "الملاحظة البصرية", "فك الوصلة"],
+      "answer": 1,
+      "explanation": "الملاحظة البصرية تجمع معلومات دون تغيير النظام."
+    },
+    {
+      "id": "q2",
+      "question": "ماذا تفعل مع العلامات المطبوعة؟",
+      "options": ["تسجيلها كما هي", "إزالتها", "تجاهلها"],
+      "answer": 0,
+      "explanation": "تساعد العلامات على التعرف إلى المادة بدقة."
+    },
+    {
+      "id": "q3",
+      "question": "ما فائدة الصورة الواسعة؟",
+      "options": ["إخفاء التفاصيل", "زيادة الرطوبة", "إظهار المنطقة المحيطة"],
+      "answer": 2,
+      "explanation": "توضح الصورة الواسعة موقع التفاصيل ضمن المنطقة."
+    },
+    {
+      "id": "q4",
+      "question": "ماذا تكتب عند غموض السبب؟",
+      "options": ["تفسيرًا مخترعًا", "سؤالًا واضحًا", "قيمة عشوائية"],
+      "answer": 1,
+      "explanation": "السؤال الواضح أفضل من استنتاج غير موثوق."
+    },
+    {
+      "id": "q5",
+      "question": "متى تطلب مساعدة مختص؟",
+      "options": ["عند وضوح كل شيء فقط", "بعد إتلاف الوصلة", "عند استمرار التسرب أو صعوبة الفحص الآمن"],
+      "answer": 2,
+      "explanation": "المختص مناسب عندما تتجاوز الحالة حدود الملاحظة الآمنة."
+    }
+  ]
+}
diff --git a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
new file mode 100644
index 0000000..7ea786d
--- /dev/null
+++ b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
@@ -0,0 +1,115 @@
+{
+  "minutes": 15,
+  "recap": "",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "Understanding how water moves through a home helps a careful observer describe problems clearly, recognise isolation points, and make safer decisions without guessing about concealed pipework.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Begin with the visible route",
+      "body": "Start with information that can be observed without disturbing any part of the system. Choose one fixture and trace the visible pipe from the direction of the supply toward the point of use. Note each accessible isolation point, visible joint, support, and change of material. Look at the whole surrounding area before concentrating on one drop or stain. An old mark can look similar to a new one, so the condition of nearby surfaces and the history of the room matter. Write down what is actually visible instead of filling gaps with assumptions about pipes behind a wall. If printed markings are present, copy them exactly and keep them with the location in your notes. A wide photograph can show the route while a closer image can preserve a label, provided both can be taken from a dry and safe position.\n\nObserve the fixture during ordinary use as well as when it is idle. Notice where water appears, how it reaches the drain, and whether anything changes at a neighbouring fixture. If the surface is wet from normal splashing, dry it with an old cloth and watch again rather than assuming a joint has failed. Do not tighten, scrape, bend, or pull anything to make the symptom clearer. The purpose of observation is to improve the next decision, not to create a more obvious fault. Record whether the apparent change is continuous, occasional, or associated with one activity.\n\nA useful record separates observations from interpretations. State the room, fixture, date, recent use, visible materials, and exact location of any moisture or damage. Add a sentence describing what normal operation looked like before the concern appeared. If you form a possible explanation, label it as a possibility and list the evidence that would confirm or reject it. Never invent a technical value or use an unrelated specification to fill the record. When the cause remains uncertain, write the question that a qualified person should answer.\n\nCompare the route with reliable household information when it is available. A building plan, appliance handbook, or previous service record may explain why a pipe changes direction or why two fixtures share an isolation point. Treat a clear mismatch as a reason to pause and ask rather than forcing the actual layout to fit the document. Buildings change over time, and an old diagram may not show later alterations. Keep the original reference intact and note its date alongside your own observations.\n\nGood isolation knowledge is prepared before an urgent situation. Mark the relationship between the main isolation point, any local controls, and the fixture on a simple sketch. Use names that another household member can understand, and avoid relying on colour alone because labels and pipe finishes vary. Do not test a stiff or corroded control merely to complete the sketch. An unknown or inaccessible control should be recorded as such, together with the person who can help identify it safely.\n\nDrainage deserves the same careful separation between evidence and assumption. Watch whether water leaves freely and whether sounds, odours, or movement occur elsewhere. Do not conclude that a concealed blockage has a particular cause from one slow drain. Note which fixtures were used, how often the change happens, and whether the problem follows rainfall, cleaning, or another identifiable event. Keep the trap and surrounding joints in the sketch when they are visible, but leave them untouched during an observation-only exercise.\n\nAfter the first record, repeat the observation under comparable conditions. Use the same fixture, similar ordinary activity, and the same marked viewpoints for photographs. This makes changes easier to see and prevents a different angle or lighting condition from being mistaken for a new symptom. A second quiet period can also show whether moisture returns when the fixture has not been used. If it does, stop further investigation and preserve that information for a qualified person.\n\nFinish by reviewing safety and communication. Keep cords, appliances, and stored belongings away from damp areas, and make sure nobody feels pressured to reach into an unsafe cupboard for a better view. Put observation notes and photographs together so their order is clear. Explain which details are certain, which questions remain, and why no unsupported adjustment was attempted. A concise and honest record is often more useful than dramatic language because it lets another person reproduce your observation and choose an appropriate next step.\n\nThe skill developed here is disciplined attention rather than repair. You learn to establish the visible route, recognise the limits of your knowledge, and preserve evidence before it changes. Those habits apply to supply and drainage alike. They also reduce unnecessary work because a technician can begin with a timeline, reliable labels, and clear locations. If anything is inaccessible, hot, contaminated, electrically hazardous, or actively escaping, leave the area and seek suitable help instead of completing the checklist."
+    },
+    {
+      "type": "diagram",
+      "heading": "The visible household water route",
+      "spec": {
+        "kind": "flow",
+        "nodes": [
+          { "id": "entry", "label": "Water entry" },
+          { "id": "valve", "label": "Isolation point" },
+          { "id": "fixture", "label": "Fixture" },
+          { "id": "drain", "label": "Drainage" }
+        ],
+        "edges": [
+          { "from": "entry", "to": "valve" },
+          { "from": "valve", "to": "fixture" },
+          { "from": "fixture", "to": "drain" }
+        ],
+        "notes": {
+          "entry": "The beginning of the route you can identify.",
+          "valve": "Record its location without testing a damaged control.",
+          "fixture": "Observe ordinary use and idle conditions.",
+          "drain": "Keep drainage separate from clean supply in the record."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "A repeatable observation order",
+      "items": [
+        "Observe the whole area and note ordinary conditions before focusing on a symptom.",
+        "Trace and record visible routes, labels, joints, and isolation points without moving them.",
+        "Compare later observations from the same positions and review unresolved questions safely."
+      ]
+    },
+    {
+      "type": "text",
+      "heading": "Communicate uncertainty clearly",
+      "body": "Clear language protects the next person from treating a guess as a fact. Use direct descriptions such as visible moisture beside a named joint, and avoid claiming an internal cause you cannot see. Include negative observations when they matter, such as no visible moisture during an idle period, but do not turn them into proof that a system is sound. Your record should make it easy to decide whether continued watching, an owner-permitted check, or professional assessment is appropriate."
+    },
+    {
+      "type": "terms",
+      "items": [
+        { "term": "Isolation point", "original": "Isolation valve", "meaning": "A control whose documented purpose is to stop supply to all or part of a system." },
+        { "term": "Visible route", "original": "Pipe route", "meaning": "The path that can actually be followed without opening concealed construction." },
+        { "term": "Observation", "original": "Direct observation", "meaning": "Something seen, heard, or otherwise recorded without guessing its cause." }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Record the route you can see rather than imagining concealed pipework.",
+    "Keep observations, interpretations, and unresolved questions clearly separate.",
+    "Prepare an isolation map before an urgent situation and never force an old control.",
+    "Repeat observations under comparable conditions and ask for help beyond safe limits."
+  ],
+  "exercise": {
+    "title": "Draw a visible household water route",
+    "steps": [
+      "Choose one fixture and observe its visible supply and drainage routes without loosening anything.",
+      "Draw the accessible isolation points, joints, and printed labels on a simple sketch.",
+      "Add the ordinary conditions and any uncertainty that another person should understand."
+    ],
+    "doneWhen": "You have a clear sketch and an honest observation record that another person can follow.",
+    "safety": [
+      "Do not loosen fittings or force a stiff control during this observation exercise.",
+      "Keep away from damp electrical items, hot pipework, contamination, and inaccessible spaces."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "What is the best first approach to a visible water route?",
+      "options": ["Guess the concealed layout", "Observe the whole area before the detail", "Loosen a joint to see inside"],
+      "answer": 1,
+      "explanation": "A broad observation establishes context without changing the system."
+    },
+    {
+      "id": "q2",
+      "question": "How should printed pipe markings be treated?",
+      "options": ["Copy them exactly with their location", "Remove them for a clearer photograph", "Replace them with a colour guess"],
+      "answer": 0,
+      "explanation": "Exact markings and locations are useful evidence for later identification."
+    },
+    {
+      "id": "q3",
+      "question": "What belongs in an honest observation record?",
+      "options": ["Only a definite cause", "A random technical value", "Visible facts, conditions, and remaining questions"],
+      "answer": 2,
+      "explanation": "Separating evidence from uncertainty helps the next person make a sound decision."
+    },
+    {
+      "id": "q4",
+      "question": "Why repeat an observation from the same viewpoint?",
+      "options": ["To make the symptom more dramatic", "To compare conditions without angle and lighting changes", "To prove every old stain is active"],
+      "answer": 1,
+      "explanation": "Comparable conditions make real changes easier to distinguish from photography differences."
+    },
+    {
+      "id": "q5",
+      "question": "What should you do with a stiff, corroded isolation control during the sketch?",
+      "options": ["Force it to confirm operation", "Strike it until it moves", "Record the concern and seek suitable help"],
+      "answer": 2,
+      "explanation": "A damaged control should not be forced merely to complete an observation exercise."
+    }
+  ]
+}
diff --git a/projects/sanad/product/tests/unit/academy/content.test.ts b/projects/sanad/product/tests/unit/academy/content.test.ts
index b216ac6..d19fdca 100644
--- a/projects/sanad/product/tests/unit/academy/content.test.ts
+++ b/projects/sanad/product/tests/unit/academy/content.test.ts
@@ -1,314 +1,192 @@
 import fs from 'node:fs';
 import path from 'node:path';
 import { describe, expect, it } from 'vitest';
-import {
-  discoverDefaultAcademyFiles,
-  parseLessonFileName,
-  validateCoursesOutline,
-} from '@/modules/academy/loader';
-import {
-  coursesFileSchema,
-  lessonContentSchema,
-  type LessonContent,
-} from '@/modules/academy/types';
+import { claimsLite } from '@/lib/claims-lite';
+import { checkAcademyContent } from '@/modules/academy/content-checks';
+import type { Block, CoursesFile, LessonContent } from '@/modules/academy/types';
 
-function readJson(filePath: string): unknown {
-  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
-}
+const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
 
-function collectAllStrings(value: unknown, output: string[] = []): string[] {
-  if (typeof value === 'string') {
-    output.push(value);
-  } else if (Array.isArray(value)) {
-    for (const item of value) {
-      collectAllStrings(item, output);
-    }
-  } else if (typeof value === 'object' && value !== null) {
````

Cut off after 3000 of 3616 lines. See the rest with: git show 16b889f
