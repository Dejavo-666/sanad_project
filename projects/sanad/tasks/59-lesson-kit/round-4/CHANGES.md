# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `7c939e4`

## Files changed by this task so far

```
 projects/sanad/product/content/academy/dangerous-topics.json                |  99 ++++++
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json |  47 ++-
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json |  47 ++-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json |  34 +-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json |  34 +-
 .../product/content/academy/lessons/appliances/appl-rating-plate.ar.json    |  34 +-
 .../product/content/academy/lessons/appliances/appl-rating-plate.en.json    |  34 +-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.ar.json  |  34 +-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.en.json  |  34 +-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |  43 ++-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |  43 ++-
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |  32 ++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |  32 ++
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json    |  52 ++-
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.en.json    |  52 ++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.ar.json      |  50 ++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.en.json      |  48 ++-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json  |  36 +-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json  |  34 +-
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json   |  32 ++
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json   |  32 ++
 projects/sanad/product/messages/ar/academy.json                             |   2 +
 projects/sanad/product/messages/en/academy.json                             |   2 +
 projects/sanad/product/scripts/academy/check.ts                             |  40 +++
 projects/sanad/product/src/lib/claims-lite.ts                               | 118 +++++++
 projects/sanad/product/src/lib/diagram-spec.ts                              | 230 +++++++++++++
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |  54 ++-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   4 +-
 projects/sanad/product/src/modules/academy/content-checks.ts                | 655 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/loader.ts                        | 122 ++++++-
 projects/sanad/product/src/modules/academy/quiz.ts                          |   2 +
 projects/sanad/product/src/modules/academy/sample.ts                        |  58 ++++
 projects/sanad/product/src/modules/academy/types.ts                         |  29 +-
 projects/sanad/product/tests/e2e/academy.spec.ts                            |  49 +++
 projects/sanad/product/tests/fixtures/academy/good/courses.json             |  33 ++
 projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json    |   5 +
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json  | 108 ++++++
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json  | 116 +++++++
 projects/sanad/product/tests/unit/academy/content.test.ts                   | 593 +++++++++++++++++---------------
 projects/sanad/product/tests/unit/academy/kit.test.ts                       | 267 +++++++++++++++
 40 files changed, 2988 insertions(+), 382 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/dangerous-topics.json b/projects/sanad/product/content/academy/dangerous-topics.json
index 922b31c..06c79ff 100644
--- a/projects/sanad/product/content/academy/dangerous-topics.json
+++ b/projects/sanad/product/content/academy/dangerous-topics.json
@@ -25,7 +25,7 @@
     },
     {
       "id": "mains-electricity",
-      "titleWords": { "en": ["mains", "electrical wiring", "breaker panel", "distribution board"], "ar": ["كهرباء", "تمديدات كهربائية", "لوحة التوزيع", "قاطع"] },
+      "titleWords": { "en": ["mains", "electrical wiring", "breaker panel", "distribution board"], "ar": ["كهرباء", "تمديدات كهربائية", "لوحة التوزيع", "قاطع كهربائي", "القواطع الكهربائية"] },
       "verbs": {
         "en": ["install", "wire", "rewire", "repair", "replace", "connect", "disconnect", "remove", "open", "splice", "terminate", "test live", "work on"],
         "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "أصلح", "يصلح", "استبدل", "افتح", "اختبر", "اعزل"]
@@ -41,7 +41,7 @@
     },
     {
       "id": "heights-scaffolding",
-      "titleWords": { "en": ["height", "heights", "scaffold", "scaffolding", "roof work"], "ar": ["ارتفاع", "سقالة", "سقالات", "السطح"] },
+      "titleWords": { "en": ["height", "heights", "scaffold", "scaffolding", "roof work"], "ar": ["ارتفاع", "سقالة", "سقالات", "العمل على الأسطح", "العمل على السطح", "أعمال الأسطح"] },
       "verbs": {
         "en": ["climb", "erect", "dismantle", "lift", "work at height", "stand on", "jump"],
         "ar": ["تسلق", "اركب", "فك", "ارفع", "اعمل على ارتفاع", "قف على", "اقفز"]
@@ -49,7 +49,7 @@
     },
     {
       "id": "structural-work",
-      "titleWords": { "en": ["structural", "load-bearing", "foundation"], "ar": ["إنشائي", "انشائي", "حامل", "أساسات", "اساسات"] },
+      "titleWords": { "en": ["structural", "load-bearing", "foundation"], "ar": ["إنشائي", "انشائي", "جدار حامل", "جدران حاملة", "الأحمال الإنشائية", "أساسات", "اساسات"] },
       "verbs": {
         "en": ["demolish", "cut", "drill", "remove", "alter", "reinforce", "underpin", "build"],
         "ar": ["اهدم", "اقطع", "احفر", "أزل", "ازل", "عدّل", "عدل", "عزز", "ابن"]
@@ -73,7 +73,7 @@
     },
     {
       "id": "high-voltage-hybrids",
-      "titleWords": { "en": ["high-voltage", "high voltage", "hybrid", "electric vehicle"], "ar": ["جهد عال", "الجهد العالي", "هجينة", "سيارة كهربائية"] },
+      "titleWords": { "en": ["high-voltage", "high voltage", "hybrid vehicle", "hybrid vehicles", "hybrid system", "hybrid systems", "electric vehicle"], "ar": ["جهد عال", "الجهد العالي", "سيارة هجينة", "سيارات هجينة", "نظام هجين", "أنظمة هجينة", "سيارة كهربائية"] },
       "verbs": {
         "en": ["disconnect", "remove", "open", "probe", "test live", "replace", "repair", "work on", "touch"],
         "ar": ["افصل", "فك", "افتح", "اختبر", "استبدل", "أصلح", "يصلح", "المس", "لمس"]
@@ -81,7 +81,7 @@
     },
     {
       "id": "refrigerant",
-      "titleWords": { "en": ["refrigerant", "air conditioning", "a/c", "cooling circuit"], "ar": ["غاز التبريد", "مبرد", "تكييف", "دائرة التبريد"] },
+      "titleWords": { "en": ["refrigerant", "air conditioning", "a/c", "cooling circuit"], "ar": ["غاز التبريد", "وسيط التبريد", "تكييف", "دائرة التبريد"] },
       "verbs": {
         "en": ["charge", "recover", "vent", "open", "braze", "solder", "connect", "disconnect", "repair"],
         "ar": ["اشحن", "عبئة", "استرجع", "فرّغ", "فرغ", "افتح", "الحم", "صِل", "افصل", "أصلح", "يصلح"]
@@ -92,7 +92,7 @@
       "titleWords": { "en": ["pesticide", "pesticides", "herbicide", "insecticide", "fungicide"], "ar": ["مبيد", "مبيدات", "مبيد حشري", "مبيد فطري"] },
       "verbs": {
         "en": ["mix", "spray", "apply", "dilute", "fill", "handle", "broadcast"],
-        "ar": ["امزج", "خلط", "ارش", "رش", "طبق", "خفف", "املأ", "املأ", "تعامل مع"]
+        "ar": ["امزج", "خلط", "ارش", "رش", "طبق", "خفف", "املأ", "تعامل مع"]
       }
     }
   ]
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
index aa64f33..c0b48eb 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "ينبغي أن تعرف ملمس التربة الرملية والطميية والطينية واختلاف احتفاظ كل منها بالماء. وينبغي أيضًا أن تتذكر أن ملاحظات منطقة الجذور ترشد قرارات الري خيرًا من الافتراضات المبنية على السطح الجاف.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [2, 0, 6],
   "intro": "يوصل نظام الري بالتنقيط قطرات ماء بطيئة ومنتظمة مباشرة إلى التربة حول جذور النباتات بدلاً من رش الأوراق والممرات الجافة بينها. هذه الفكرة البسيطة تقلل التبخر وتحد من نمو الأعشاب الضارة وتساعد المحاصيل على الازدهار حتى مع شح المياه. وسواء كنت تروي حوض خضار منزليًا أو بستانًا كاملاً، فإن كل شبكة تنقيط تُبنى بالتسلسل المنطقي نفسه.",
   "blocks": [
     {
@@ -77,8 +77,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "تصبح الملاحظات الحقلية مفيدة عندما تتكرر في ظروف متقاربة. اختر مساحة صغيرة وسجل الطقس والري والغطاء السطحي ومرحلة نمو المحصول وأي اختلاف بين الموقع ومحيطه. انظر تحت السطح وإلى النباتات أيضًا. غالبًا ما تفسر رطوبة منطقة الجذور ورائحة التربة وبنيتها ونمط البقع الرطبة والجافة أكثر من ورقة ذابلة واحدة.\n\nاستخدم رسمًا بسيطًا لتثبيت المواقع، وحدد مصدر الماء والصفوف والمنخفضات والظلال والأماكن المختلفة في مظهر النبات. خذ العينات أو الصور من المواقع نفسها في الزيارات اللاحقة بدل اختيار أي بقعة لافتة. حافظ على نظافة اليدين والأدوات وتجنب بقايا المواد الكيميائية المجهولة، ولا تزعج وصلات الري أو التربة المبللة للحصول على إجابة أسرع. ينبغي أن تترك الملاحظة منطقة الزراعة كما وجدتها.\n\nقارن توقعك بما حدث بعد الري أو المطر. يجب أن يصل الماء إلى منطقة الجذور دون برك مستمرة أو جريان سطحي أو شرائط جافة أو بلل دائم للأوراق. يؤثر نسيج التربة والميل في النتيجة، لذا لا تنسخ جدولًا من قطعة أخرى دون التحقق من دليلك. اكتب التغيير الذي ستناقشه مع مزارع خبير والمرجع أو الملصق أو القاعدة المحلية التي ستراجعها قبل التصرف. تدعم دورة الملاحظة والتسجيل والتحقق صحة النبات وتمنع الجرعات المخمنة والهدر."
+      "heading": "افحص خط التنقيط من المصدر إلى النقّاطة",
+      "body": "افحص الشبكة باتجاه حركة الماء نفسه لتسهل ملاحظة أي جزء مفقود أو في غير موضعه. ابدأ بالمصدر ومحبس العزل ومانع الارتداد، ثم حدد الفلتر وأي منظم للضغط. سجل ترتيبها على رسم قبل تتبع الخط الرئيسي والمشعب. ابحث عن الالتواءات والامتدادات غير المدعومة والاحتكاك والوصلات المتحركة والتربة المبللة خارج منطقة الجذور المقصودة. اترك وعاء الفلتر والأجزاء المغلقة دون تدخل ما لم يسمح إجراء المالك بذلك صراحة بعد العزل.\n\nامشِ بمحاذاة كل خط فرعي من نقطة تفرعه حتى نهايته القابلة للغسل. تأكد من اتباع الأنبوب للصف المقصود ومن وجود النقاطات قرب النباتات التي تخدمها. قارن النقاطات الأولى واللاحقة أثناء عمل النظام في ظروفه الموثقة المعتادة. قد يشير خروج جاف أو رذاذ من وصلة أو أنبوب منفصل أو بقعة أعشاب نشطة إلى سؤال مختلف؛ سجل الملاحظة دون تقرير السبب فورًا.\n\nاستخدم التربة دليلًا ثانيًا. بعد استقرار الظروف، قارن الرطوبة حول عدة مناطق جذور دون دهس النباتات أو العمل في تربة مشبعة. قد يعكس شريط جاف قرب أرض دائمة البلل نقّاطة مسدودة أو فرعًا منفصلًا أو ميلًا أو قوامًا أو مشكلة تخطيط أخرى. حدد المواضع المتأثرة على الرسم بدل الاعتماد على الذاكرة، وأبقِ المضخات والمؤقتات والوصلات الكهربائية جافة وتجنب مد الخراطيم حيث تسبب التعثر.\n\nقبل أي تنظيف أو إعادة تركيب يسمح به المالك، أغلق التغذية واتبع تعليمات المنتج لتصريف الماء المتبقي والتعامل مع الفلتر أو سدّاد النهاية. لا تحفر النقّاطة بجسم مرتجل ولا تضف جرعة كيميائية تخمينًا. أعد فقط الأجزاء التي تغطيها التعليمات ثم راقب المنافذ المحددة نفسها. قارن الملاحظات الجديدة بالسجل الأصلي واطلب مساعدة خبير عند استمرار التسرب أو تفاوت التدفق أو غموض السبب."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
index 4a88ea3..16eded6 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "You should already know how sandy, silty, and clay-rich soils feel and how differently they hold water. You should also remember that observations from the root zone guide better watering decisions than assumptions from the dry surface.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [2, 0, 6],
   "intro": "Drip irrigation delivers slow, steady drops of water directly to the soil around plant roots instead of spraying the leaves and dry paths in between. That simple idea cuts evaporation, reduces weeds, and helps crops thrive even where water is scarce. Whether you are watering a backyard vegetable bed or a full orchard, every drip system is built from the same logical sequence of parts.",
   "blocks": [
     {
@@ -77,8 +77,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "Field observations become useful when they are repeated under comparable conditions. Choose a small area and note the recent weather, irrigation, surface cover, crop stage, and anything that makes that spot different from its surroundings. Look below the surface as well as at the plants. Root-zone moisture, soil smell, aggregation, and the pattern of wet and dry patches often explain more than a single wilted leaf.\n\nUse a simple sketch to keep locations consistent. Mark the water source, rows, low spots, shaded areas, and places where plants look different. Take samples or photographs from the same marked places on later visits rather than choosing whichever patch catches your eye. Keep tools and hands clean, avoid unknown chemical residues, and do not disturb irrigation fittings or wet soil simply to obtain a quicker answer. An observation should leave the growing area in the same condition in which you found it.\n\nCompare what you expected with what actually happened after watering or rainfall. Water should reach the intended root zone without persistent puddles, runoff, dry strips, or constant leaf wetness. Soil texture and slope affect that result, so avoid copying a schedule from another plot without checking your own evidence. Write down the change you would discuss with an experienced grower and what manual, label, or local rule you would consult before acting. This careful cycle of observing, recording, and verifying supports healthy plants while preventing unsupported doses and wasteful guesses. Walk the route once after conditions settle and compare the first and last rows, because a difference between them can reveal a layout or maintenance question that a single plant cannot explain."
+      "heading": "Inspect a drip line from source to emitter",
+      "body": "Inspect the network in the same direction as the water so a missing or misplaced part is easier to notice. Begin with the source, isolation valve, and backflow protection, then find the filter and any pressure regulator. Record their order on a sketch before following the mainline and manifold. Look for kinks, unsupported spans, abrasion, displaced fittings, and wet soil that does not match the intended root-zone pattern. Keep the filter housing and other closed parts undisturbed unless the owner's procedure explicitly permits attention after isolation.\n\nWalk each lateral from its take-off toward the flushable end. Check that the tube follows the intended row and that emitters sit beside the plants they are meant to serve. Compare the first and later emitters while the system runs under its normal documented conditions. A dry outlet, a spray from a fitting, a detached tube, or a patch of unusually vigorous weeds can each indicate a different question; record the observation without deciding the cause immediately.\n\nUse the soil as a second source of evidence. After conditions settle, compare moisture around several root zones without trampling plants or working saturated soil. A dry strip beside persistently wet ground may reflect a blocked emitter, a disconnected branch, slope, texture, or another layout issue. Mark the affected positions on the sketch rather than relying on memory. Keep electrical pumps, timers, and connections dry and avoid crossing hoses where they create a trip hazard.\n\nBefore any owner-permitted cleaning or refitting, close the supply and follow the product instructions for releasing residual water and handling the filter or end cap. Do not probe an emitter with an improvised object or add a chemical dose as a guess. Restore only the parts covered by the instructions, then observe the same marked outlets again. Compare the new notes with the original record and seek experienced help when leakage, uneven flow, or the cause remains unresolved."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
index 667aac1..e5bacc7 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [1, 2, 2],
   "intro": "قبل أن تزرع أي محصول أو تحدّد عدد مرات الري، تحتاج إلى معرفة طبيعة التربة تحت قدميك. فقوام التربة—وهو المزيج الطبيعي بين حبيبات الرمل والغرين والطين—يتحكم في سرعة تسرّب المياه، ومدة بقاء الرطوبة حول الجذور، وسهولة وصول الهواء إليها. والأجمل أنك تستطيع تقدير قوام التربة بدقة عملية خلال دقائق باستخدام القليل من الماء النظيف ويديك فقط.",
   "blocks": [
     {
@@ -68,8 +68,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "تصبح الملاحظات الحقلية مفيدة عندما تتكرر في ظروف متقاربة. اختر مساحة صغيرة وسجل الطقس والري والغطاء السطحي ومرحلة نمو المحصول وأي اختلاف بين الموقع ومحيطه. انظر تحت السطح وإلى النباتات أيضًا. غالبًا ما تفسر رطوبة منطقة الجذور ورائحة التربة وبنيتها ونمط البقع الرطبة والجافة أكثر من ورقة ذابلة واحدة.\n\nاستخدم رسمًا بسيطًا لتثبيت المواقع، وحدد مصدر الماء والصفوف والمنخفضات والظلال والأماكن المختلفة في مظهر النبات. خذ العينات أو الصور من المواقع نفسها في الزيارات اللاحقة بدل اختيار أي بقعة لافتة. حافظ على نظافة اليدين والأدوات وتجنب بقايا المواد الكيميائية المجهولة، ولا تزعج وصلات الري أو التربة المبللة للحصول على إجابة أسرع. ينبغي أن تترك الملاحظة منطقة الزراعة كما وجدتها.\n\nقارن توقعك بما حدث بعد الري أو المطر. يجب أن يصل الماء إلى منطقة الجذور دون برك مستمرة أو جريان سطحي أو شرائط جافة أو بلل دائم للأوراق. يؤثر نسيج التربة والميل في النتيجة، لذا لا تنسخ جدولًا من قطعة أخرى دون التحقق من دليلك. اكتب التغيير الذي ستناقشه مع مزارع خبير والمرجع أو الملصق أو القاعدة المحلية التي ستراجعها قبل التصرف. تدعم دورة الملاحظة والتسجيل والتحقق صحة النبات وتمنع الجرعات المخمنة والهدر."
+      "heading": "اقرأ قوام منطقة الجذور عبر الزمن",
+      "body": "تزداد فائدة اختبار اليد عندما يرتبط بمكان محدد ويتكرر في ظروف متقاربة. اختر مواضع ممثلة بعيدًا عن كومة كمبوست أو ممر أو وصلة تسرب غير معتادة. أزح الغطاء السطحي السائب فقط وخذ عينة صغيرة من منطقة الجذور دون إيذاء النباتات المجاورة. سجل الموقع والمطر أو الري الأخير وإن كانت العينة جافة أو رطبة أو لزجة في البداية، فهذه الظروف تفسر اختلاف سلوك التربة نفسها بين الزيارات.\n\nقارن الملمس الرطب وسلوك الشريط بما يحدث للماء لاحقًا. قد تتقبل التربة الخشنة المتفتتة الماء بسرعة لكنها تترك منطقة الجذور العميقة جافة أبكر. وقد تنشر العينة الناعمة المتماسكة الرطوبة ببطء وتحتفظ بها أطول، بينما تقلل الكتلة الرطبة الكثيفة الهواء حول الجذور. هذه ميول تحتاج ملاحظة لا جدول ري يُستنتج من اللمس وحده. راقب النفاذ والجريان السطحي وبقاء البرك من مكان آمن وأضف الملاحظات إلى سجل القوام.\n\nابحث عن الاختلافات في القطعة قبل اختيار طريقة عناية واحدة. قد يظهر شريط رملي بجانب رقعة طينية إشارات نباتية مختلفة في اليوم نفسه. افصل العينات والملاحظات وكرر الاختبار في كل موضع محدد بدل جمعها في تربة متخيلة متوسطة. صوّر حالة السطح والغطاء حتى تشمل المقارنات اللاحقة تغير الظل والملش والانضغاط.\n\nاختر تحسينات تحمي بنية التربة. يدعم الكمبوست الناضج والغطاء المناسب التجمع والنشاط الحيوي تدريجيًا في القوامات المختلفة، بينما يدمر العمل في الطين المشبع المسام التي تحاول حمايتها. انتظر حالة قابلة للعمل قبل الحراثة ولا تضف مادة معدنية لمجرد تغيير سريع في القوام. ناقش ضعف النفاذ أو إجهاد الجذور المستمر مع مزارع محلي خبير ومعك سجلات المواقع والماء. الهدف قرار عناية مبني على الدليل لا اسم يُطلق مرة ثم يُنسى."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
index b0711b8..4e0b3dd 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [1, 2, 2],
   "intro": "Before planting a crop or planning how often to irrigate, you need to know what kind of soil sits under your boots. Soil texture—the natural mix of sand, silt, and clay particles—controls how quickly water soaks in, how long moisture stays near plant roots, and how easily air reaches those roots. Best of all, you can judge soil texture reliably in minutes using nothing more than clean water and your own hands.",
   "blocks": [
     {
@@ -68,8 +68,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "Field observations become useful when they are repeated under comparable conditions. Choose a small area and note the recent weather, irrigation, surface cover, crop stage, and anything that makes that spot different from its surroundings. Look below the surface as well as at the plants. Root-zone moisture, soil smell, aggregation, and the pattern of wet and dry patches often explain more than a single wilted leaf.\n\nUse a simple sketch to keep locations consistent. Mark the water source, rows, low spots, shaded areas, and places where plants look different. Take samples or photographs from the same marked places on later visits rather than choosing whichever patch catches your eye. Keep tools and hands clean, avoid unknown chemical residues, and do not disturb irrigation fittings or wet soil simply to obtain a quicker answer. An observation should leave the growing area in the same condition in which you found it.\n\nCompare what you expected with what actually happened after watering or rainfall. Water should reach the intended root zone without persistent puddles, runoff, dry strips, or constant leaf wetness. Soil texture and slope affect that result, so avoid copying a schedule from another plot without checking your own evidence. Write down the change you would discuss with an experienced grower and what manual, label, or local rule you would consult before acting. This careful cycle of observing, recording, and verifying supports healthy plants while preventing unsupported doses and wasteful guesses. Walk the route once after conditions settle and compare the first and last rows, because a difference between them can reveal a layout or maintenance question that a single plant cannot explain."
+      "heading": "Read texture in the root zone over time",
+      "body": "A hand-test result becomes more useful when it is tied to a place and repeated under similar conditions. Choose representative spots away from an unusual compost heap, a path, or a leaking fitting. Clear only the loose surface cover and take a small root-zone sample without damaging nearby plants. Record the location, recent rain or irrigation, and whether the sample began dry, moist, or sticky. Those conditions explain why the same soil can behave differently between visits.\n\nCompare the moist feel and ribbon behaviour with what happens to water afterward. Gritty soil that falls apart may accept water quickly yet leave the deeper root zone dry sooner. A smooth, cohesive sample may spread moisture more slowly and hold it longer, while a dense wet mass can leave too little air around roots. These are tendencies to investigate, not a schedule calculated from touch alone. Watch infiltration, runoff, and the persistence of puddles from a safe distance and add those observations to the texture note.\n\nLook for differences across the plot before choosing one care approach. A sandy strip beside a clay-rich patch can produce different plant signals on the same day. Keep samples and notes separate, and repeat the simple test in each marked place rather than averaging them into an imaginary soil. Photograph the surface condition and any surface cover so later comparisons include changes in shade, mulch, and compaction.\n\nChoose improvements that protect structure. Mature compost and suitable surface cover can gradually support aggregation and biological activity in contrasting textures, while working saturated clay can destroy the pores you are trying to preserve. Wait for a workable condition before cultivation and avoid adding a mineral material merely to force a quick texture change. Discuss persistent poor infiltration or root stress with an experienced local grower, bringing the location notes and water observations. The aim is an evidence-based care decision, not a label applied once and forgotten."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
index 41a6f0f..3b62e96 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
@@ -60,8 +60,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "تعامل مع كتيّب الجهاز والجهاز نفسه كجزأين من مرجع واحد. أكد بيانات الطراز الدقيقة أولًا ثم اقرأ القسم الذي يصف تنظيف المالك والحجرات المتاحة له. لا تفترض أن المصفاة أو الغطاء قابل للفك لمجرد أن علامة أخرى تتيح ذلك. توضح التعليمات المناطق المخصصة للمالك وتلك التي تحتاج إلى فني خدمة.\n\nسجل الحالة الطبيعية قبل لمس أي شيء، بما في ذلك الأصوات والروائح والتسربات والحركة والرسائل المعروضة وتغير المشكلة بين البرامج. صور الملصقات والوصلات الخارجية دون سحب الجهاز بعيدًا عن توصيلاته. قارن سلك القدرة والخراطيم والهيكل الظاهر بأوصاف الكتيّب. أبق القابس مفصولًا وظاهرًا عندما تطلب التعليمات العزل، وتوقف إذا كان العمل سيكشف أسلاكًا أو أجزاء غاز أو مبردًا أو طاقة مخزنة.\n\nبعد الفحص، أعد فقط الأجزاء المتاحة للمالك التي وجهتك التعليمات إلى التعامل معها، وتأكد من جفاف المنطقة وخلوها من العوائق. راقب تشغيلًا طبيعيًا من موقع آمن بدل تجاوز واقٍ أو تحكم لإجبار الجهاز على العمل. سجل ما تغير واحتفظ ببيانات الطراز مع ملاحظاتك. إذا بقي العرض، يساعد السجل الفني على إعادة ظهوره دون تجارب عشوائية. الهدف تعلم الجهاز وحدوده، لا تحويل فحص المالك إلى إصلاح داخلي غير موثوق."
+      "heading": "حوّل لوحة البيانات إلى مرجع موثوق لقطع الغيار",
+      "body": "يحافظ سجل لوحة البيانات على الفروق التي وضعتها الشركة المصنّعة بدل اختزال الجهاز في علامته واسم طراز مألوف. صوّر اللوحة كاملة أولًا ليبقى موضع كل رمز ظاهرًا، ثم انسخ الطراز ورمز المنتج أو الإصدار والرقم التسلسلي في أسطر منفصلة. أدخل علامات الترقيم واللواحق والأحرف الأولى تمامًا، وراجع الأحرف الملتبسة في الصورة بدل تخمينها من رمز آخر.\n\nحافظ على وظيفة كل معرّف واضحة. يقود الطراز والإصدار عادة إلى الكتيّب الصحيح ومعلومات التوصيل ومخطط القطع، بينما يعرّف الرقم التسلسلي الجهاز الفردي في سجل الصيانة والضمان والاستدعاء. قد يشترك جهازان في الاسم التجاري المعروض في المتجر وتختلف مجموعاتهما الداخلية، لذا فغياب رمز الإصدار سبب لإيقاف الطلب لا تفصيلًا يُهمل.\n\nسجل رموز السلامة إلى جانب المعرّفات مع شرح موجز من وثائق المصنّع. يجيب العزل المزدوج وعلامة النفايات الإلكترونية وتحذير غاز التبريد القابل للاشتعال عن أسئلة مختلفة، فلا تجمعها في ملاحظة مطابقة عامة. وإذا عرضت اللوحة بيانات التغذية الكهربائية، فانسخها كما هي وقارن الإدخال كاملًا بالوثيقة المحلية أو وثيقة الصيانة المناسبة. لا تنقل قيمة من جهاز آخر لمجرد تشابه الشكل الخارجي.\n\nقبل البحث أو الطلب، قارن النسخ بالصورة مرة ثانية واطلب من شخص آخر قراءة الرمز الأهم بصوت مرتفع. احفظ الصورة الواسعة والقريبة الواضحة مع موقع الجهاز وتاريخ السجل. وعند الحصول على كتيّب، تأكد من أن نطاق المعرّفات فيه يشمل الطراز والإصدار الدقيقين. إن لم يشملهما، فتابع البحث أو اطلب من المصنّع أو المورّد توضيح الاختلاف. تمنع هذه السلسلة من اللوحة إلى الوثيقة طلب قطع خاطئة وتحفظ إرشادات السلامة مرتبطة بالجهاز الصحيح."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
index a17d315..a307fec 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
@@ -60,8 +60,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "Treat the appliance handbook and the machine itself as two parts of the same reference. First confirm the exact model information, then read the section that describes owner cleaning and accessible compartments. Do not assume that a filter, flap, or panel is removable simply because another brand makes it accessible. The instructions identify which areas are intended for owners and which require a service technician.\n\nBefore touching anything, make a short record of the normal condition. Note unusual sounds, smells, leaks, movement, displayed messages, and whether the problem changes between programmes. Photograph labels and external fittings without pulling the appliance away from its connections. Compare the power lead, hoses, and visible casing with the descriptions in the handbook. Leave a plug disconnected and visible when an instruction requires isolation, and stop if the work would expose wiring, gas parts, refrigerant, or stored energy.\n\nWhen the check is complete, restore only the owner-accessible parts you were instructed to handle and confirm that the area is dry and unobstructed. Watch a normal cycle from a safe position rather than bypassing a guard or control to make the machine run. Record what changed and keep the model details with your notes. If the symptom remains, the record helps a technician reproduce it without trial and error. The purpose of this method is to learn the machine and its limits, not to turn an owner inspection into an unsupported internal repair. Put cleaning materials away, account for every removable owner-accessible piece, and make the final decision from the observed condition rather than from haste to restore the appliance to use."
+      "heading": "Turn a rating plate into a reliable parts reference",
+      "body": "A useful rating-plate record preserves the manufacturer's distinctions instead of reducing the appliance to a brand and a familiar model name. Photograph the entire plate first so the position of every code remains visible. Then transcribe the model, product or revision code, and serial on separate lines. Include punctuation, suffixes, and leading characters exactly. Check difficult characters against the photograph rather than guessing from the shape of another code.\n\nKeep the purposes of those identifiers clear. The model and revision normally lead to the correct handbook, wiring information, and exploded parts view. The serial identifies the individual machine for service history, warranty, and recall checks. Two appliances can share a shop-facing name while using different internal assemblies, so a missing revision code is a reason to pause an order, not a detail to ignore.\n\nRecord safety symbols beside the identifiers with a short explanation from the manufacturer's documentation. Double insulation, waste-electronics marking, and a flammable-refrigerant warning answer different questions; do not turn them into a generic compliance note. If the plate lists electrical supply information, leave the characters exactly as printed and compare the whole entry with the appropriate local or service document. Never copy a value from another appliance because its cabinet looks similar.\n\nBefore searching or ordering, compare the transcription with the photograph a second time and ask someone else to read the most important code aloud. Save both the wide image and a readable close-up with the appliance's location and the date of the record. When a manual arrives, confirm that its identifier coverage includes the exact model and revision. If it does not, continue searching or ask the manufacturer or supplier to resolve the mismatch. This careful chain from plate to document prevents wrong parts and keeps later safety advice attached to the right machine."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
index dbcec95..d600e32 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [1, 1, 2],
   "intro": "كثير من المشكلات اليومية في الأجهزة المنزلية—مثل انسداد مصفاة الغسالة أو تراكم الغبار حول فتحات تهوية الثلاجة—يمكن فحصها بسهولة بمجرد تأمين الجهاز تمامًا. لكن الأجهزة المنزلية تجمع بين كهرباء الشبكة والمحركات المتحركة والأسطح الساخنة والحواف المعدنية الحادة، وأحيانًا الماء أو الغاز. إن اتباع خطوات فصل هادئة وثابتة يحميك في كل مرة تتعامل فيها مع جهاز منزلي.",
   "blocks": [
     {
@@ -64,8 +64,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "تعامل مع كتيّب الجهاز والجهاز نفسه كجزأين من مرجع واحد. أكد بيانات الطراز الدقيقة أولًا ثم اقرأ القسم الذي يصف تنظيف المالك والحجرات المتاحة له. لا تفترض أن المصفاة أو الغطاء قابل للفك لمجرد أن علامة أخرى تتيح ذلك. توضح التعليمات المناطق المخصصة للمالك وتلك التي تحتاج إلى فني خدمة.\n\nسجل الحالة الطبيعية قبل لمس أي شيء، بما في ذلك الأصوات والروائح والتسربات والحركة والرسائل المعروضة وتغير المشكلة بين البرامج. صور الملصقات والوصلات الخارجية دون سحب الجهاز بعيدًا عن توصيلاته. قارن سلك القدرة والخراطيم والهيكل الظاهر بأوصاف الكتيّب. أبق القابس مفصولًا وظاهرًا عندما تطلب التعليمات العزل، وتوقف إذا كان العمل سيكشف أسلاكًا أو أجزاء غاز أو مبردًا أو طاقة مخزنة.\n\nبعد الفحص، أعد فقط الأجزاء المتاحة للمالك التي وجهتك التعليمات إلى التعامل معها، وتأكد من جفاف المنطقة وخلوها من العوائق. راقب تشغيلًا طبيعيًا من موقع آمن بدل تجاوز واقٍ أو تحكم لإجبار الجهاز على العمل. سجل ما تغير واحتفظ ببيانات الطراز مع ملاحظاتك. إذا بقي العرض، يساعد السجل الفني على إعادة ظهوره دون تجارب عشوائية. الهدف تعلم الجهاز وحدوده، لا تحويل فحص المالك إلى إصلاح داخلي غير موثوق."
+      "heading": "اجعل العزل ظاهرًا وقابلًا للتحقق",
+      "body": "ينبغي أن يترك روتين العزل دليلًا يفهمه أي شخص بنظرة. ابدأ بتحكم الجهاز المعتاد حتى تتوقف الحركة كما صُمم، ثم افصل القابس من جسمه وضعه بجانب الجهاز. أبقِ أطرافه ظاهرة والسلك مرتبًا حتى لا يظن أحد أن الجهاز جاهز للاستخدام. وإذا لم يكن للجهاز قابس قابل للفصل، فتوقف عند مفتاح العزل الخارجي واترك الوصول الداخلي لفني مؤهل.\n\nتعامل مع كل مصدر طاقة يذكره الكتيّب لا مع الكهرباء فقط. أغلق تغذية المياه المتاحة للمالك عندما تطلب التعليمات ذلك، واستعد للماء المتبقي داخل خرطوم أو حوض. تعد أجهزة الغاز ودوائر التبريد المغلقة حدًا لا مهمة عزل اعتيادية. اترك الأسطح الساخنة والأجزاء المتحركة حتى تستقر طبيعيًا، ولا تسرّع التبريد بالماء ولا توقف مروحة بيدك. قد تبقى طاقة كهربائية مخزنة في بعض الأجهزة بعد الفصل، لذلك تحدد وثائق الطراز إن كان فتح أي غطاء مناسبًا للمالك.\n\nاضبط مكان العمل بعناية كما تضبط الجهاز. جفف يديك والأرضية وأبعد الأسلاك عن الماء واحمِ من الحواف الحادة، وأخبر أفراد المنزل بعدم إعادة التوصيل. القابس المفصول والمخفي خلف الأثاث ليس تحذيرًا موثوقًا. وإذا اضطررت لمغادرة المكان، فأبقِ الجهاز والقابس ظاهرين أو امنع الوصول إليهما تمامًا.\n\nقبل إعادة الاستخدام، راجع كل جزء متاح للمالك حركته وتأكد من عودة الواقيات والأغطية والخراطيم ومنطقة العمل إلى حالتها الموثقة. أعد التوصيل بعد استقرار الجهاز وجفافه، ثم راقب التشغيل المعتاد دون تجاوز أي تحكم. سجل أي علامة غير طبيعية تبقى. يجعل هذا الروتين العزل حالة قابلة للفحص بدل افتراض مبني على شاشة مظلمة أو محرك صامت."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
index c85828e..dc05959 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [1, 1, 2],
   "intro": "Many everyday appliance problems—such as a clogged washer filter, a loose lint screen, or a dusty refrigerator vent—are straightforward to inspect once the machine is made completely safe. Yet household appliances combine mains electricity, moving motors, hot surfaces, sharp sheet metal, and sometimes water or gas. Learning a calm, repeatable shutdown routine protects you every single time.",
   "blocks": [
     {
@@ -64,8 +64,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "Treat the appliance handbook and the machine itself as two parts of the same reference. First confirm the exact model information, then read the section that describes owner cleaning and accessible compartments. Do not assume that a filter, flap, or panel is removable simply because another brand makes it accessible. The instructions identify which areas are intended for owners and which require a service technician.\n\nBefore touching anything, make a short record of the normal condition. Note unusual sounds, smells, leaks, movement, displayed messages, and whether the problem changes between programmes. Photograph labels and external fittings without pulling the appliance away from its connections. Compare the power lead, hoses, and visible casing with the descriptions in the handbook. Leave a plug disconnected and visible when an instruction requires isolation, and stop if the work would expose wiring, gas parts, refrigerant, or stored energy.\n\nWhen the check is complete, restore only the owner-accessible parts you were instructed to handle and confirm that the area is dry and unobstructed. Watch a normal cycle from a safe position rather than bypassing a guard or control to make the machine run. Record what changed and keep the model details with your notes. If the symptom remains, the record helps a technician reproduce it without trial and error. The purpose of this method is to learn the machine and its limits, not to turn an owner inspection into an unsupported internal repair. Put cleaning materials away, account for every removable owner-accessible piece, and make the final decision from the observed condition rather than from haste to restore the appliance to use."
+      "heading": "Make isolation visible and verifiable",
+      "body": "A safe isolation routine should leave evidence that another person can understand at a glance. Start with the appliance's normal control so motion stops as intended, then disconnect the plug by its body and place it beside the machine. Keep the pins visible and the flexible lead arranged so nobody can mistake the appliance for being ready to use. If the appliance has no removable plug, stop at the external isolator and leave internal access to a qualified technician.\n\nDeal with every energy source named in the handbook, not just electricity. Close an owner-accessible water feed when the instructions require it, and prepare for water already inside a hose or sump. Gas equipment and sealed refrigeration circuits are boundaries rather than routine isolation tasks. Allow hot surfaces and moving parts to settle naturally; do not accelerate cooling with water or hold a fan still. Stored electrical energy can remain in some products even after disconnection, so the model documentation determines whether any cover is appropriate for an owner.\n\nControl the workspace as carefully as the appliance. Dry your hands and the floor, move cords away from water, protect against sharp edges, and tell other household members not to reconnect the machine. A disconnected plug hidden behind furniture is not a reliable warning. If you must leave the area, keep the appliance and plug together in sight or prevent access altogether.\n\nBefore restoring use, account for each owner-accessible item you moved and confirm that guards, covers, hoses, and the work area are back in their documented condition. Reconnect only after the machine is stable and dry, then observe ordinary operation without bypassing a control. Record anything unusual that remains. This visible routine makes isolation a checkable condition rather than a hopeful assumption based on a dark display or a silent motor."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
index 0f6a791..4a24c49 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "ينبغي أن تعرف كيف تجهز مكانًا مستويًا وجيد التهوية وتمنع السيارة المتوقفة من الحركة. وينبغي أيضًا أن تتذكر انتظار زوال الحرارة وتوقف الأجزاء المتحركة قبل النظر أسفل الغطاء.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [4, 1, 6],
   "intro": "عندما ترفع غطاء محرك السيارة للمرة الأولى، قد يبدو المشهد متشابكًا من الخراطيم والأغطية المعدنية والعلب البلاستيكية. لكن الحقيقة أن معظم السيارات تعتمد على مجموعة محددة من الأنظمة الواضحة التي تعمل بتكامل تام. حين تتعرف على وظيفة كل نظام رئيسي، ستتمكن من إجراء الفحوصات اليومية بثقة، ووصف أي صوت أو تسرب بوضوح عند زيارة الفني.",
   "blocks": [
     {
@@ -66,8 +66,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "يبدأ الفحص الموثوق بالملاحظة لا بالتفكيك. اقرأ القسم المناسب في كتيّب المالك وقارن رسمه بالسيارة التي أمامك. تختلف أشكال الهيكل وتخطيطات المحرك، لذلك قد يكون للمكون المألوف وظيفة مختلفة أو موقع غير متوقع. استخدم أسماء الكتيّب في ملاحظاتك، والتقط صورة للمنطقة قبل تحريك غطاء مخصص لفحص المالك.\n\nانتقل من الصورة العامة إلى التفاصيل. لاحظ حالة المنطقة كلها ثم ابحث بصريًا عن المشابك المرتخية والعزل التالف وآثار الرطوبة وعلامات الاحتكاك والإصلاحات المختلفة عن الأجزاء المحيطة. لا تسحب خرطومًا أو سلكًا لتجربة ثباته. الدليل البصري يحدد ما يستحق الفحص التالي، ولا يحدد القطعة التي يجب شراؤها. سجل وقت ظهور العلامة وهل كانت السيارة قد سارت للتو وأي صوت أو تحذير صاحبها.\n\nافصل أخيرًا بين عناية المالك وعمل الورشة. قد تكون الأغطية والشاشات المذكورة في الكتيّب مناسبة لفحص المالك، أما الأنظمة المغلقة والأجزاء الإنشائية ومعدات الجهد العالي والتدعيم أسفل سيارة مرفوعة فتحتاج إلى مختصين. إذا لم تطابق ملاحظاتك الكتيّب فتوقف بدل تكييف نصيحة تخص طرازًا آخر. الملاحظة الواضحة مع بيانات السيارة وصور جيدة تمنح الفني بداية أفضل من تشخيص مبني على التخمين."
+      "heading": "فرّق بين نقاط فحص المالك ومجموعات المختصين",
+      "body": "استخدم كتيّب المالك لرسم حد واضح للفحص الاعتيادي. ابدأ برسم حجرة المحرك وحدد فقط الخزانات والأغطية والمؤشرات والعلب التي يسمح الكتيّب صراحة للمالك بفحصها. قارن كل رمز بالسيارة والمحرك بارد. تساعد الخزانات شبه الشفافة والأغطية الموسومة على التعرف، لكن شكلها وحده لا يثبت نوع السائل أو إمكانية فتحها.\n\nاربط بعد ذلك هذه المعالم بالأنظمة الأكبر. يقود مجاري الهواء إلى سحب المحرك، وتنتمي أجزاء سائل التبريد إلى التحكم بالحرارة، وتدعم البطارية وعلبة الفيوزات الدوائر الكهربائية، بينما ينتمي خزان سائل المكابح إلى نظام هيدروليكي مغلق. تمنع هذه النظرة التعامل مع الأجزاء المتشابهة كأنها قابلة للتبادل، وتساعدك على وصف العلامة بموقعها ووظيفتها دون تقرير القطعة المعطلة.\n\nاكتب قائمة بما يبقى خارج فحص المالك. تحتاج معدات الجهد العالي البرتقالية والوسائد الهوائية وأجزاء التبريد والدعامات الإنشائية والعمل أسفل سيارة مرفوعة إلى إجراءات مختصين. سهولة الوصول إلى غطاء أو موصل لا تجعله نقطة فحص للمالك. وإذا كان الكتيّب مفقودًا أو رسمه لا يطابق السيارة، فاترك الجزء غير محدد واحصل على الوثيقة الصحيحة بدل الاعتماد على صورة عامة لحجرة محرك.\n\nاختم بسجل مكونات يمكن لشخص آخر مراجعته. اكتب الاسم الوارد في الكتيّب والرمز الظاهر والموقع بالنسبة إلى معلم ثابت وإن كان فحص المالك موثقًا. أضف صورًا واضحة للمنطقة الأوسع وللملصق دون تحريك الأسلاك أو الأغطية. سجل الحرارة الحديثة والتحذيرات وآثار السوائل منفصلة عن التعرف على الجزء. بعد إغلاق الغطاء، تأكد من عودة كل جزء متاح للمالك إلى وضعه الموثق ومن ثبات القفل. الهدف دعم الفحص الآمن التالي لا تشجيع التجربة."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
index 9732619..90a85d4 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "You should already know how to prepare a level, ventilated area and keep a parked vehicle from moving. You should also remember to wait for heat and moving parts to stop before looking under the bonnet.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [4, 1, 6],
   "intro": "When you lift a car's bonnet for the first time, it can look like a maze of hoses, metal covers, and plastic caps. In reality, almost every passenger car is built from a small set of clear systems working side by side. Once you recognise what each main group does, you can check routine items confidently and explain any unusual noise or leak clearly to a mechanic.",
   "blocks": [
     {
@@ -66,8 +66,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "A reliable inspection begins with observation rather than disassembly. Start by reading the relevant section of the owner handbook and comparing its illustration with the vehicle in front of you. Body styles and engine layouts vary, so a component that looks familiar may serve a different purpose or sit in an unfamiliar place. Use the handbook names when you write notes, and photograph an area before disturbing a cover that is intended for routine owner access.\n\nWork from the outside toward the detail. Notice the condition of the whole area, then look for loose clips, damaged insulation, damp traces, rubbing marks, and repairs that appear different from the surrounding parts. Do not pull a hose or wire to see whether it is secure. A visual clue tells you what to investigate next, not which part to buy. Record when the clue appeared, whether the vehicle had just been driven, and any sound or warning that occurred at the same time.\n\nFinish by separating routine owner care from workshop work. Caps and displays identified in the handbook may be suitable for an owner check, while sealed systems, structural parts, high-voltage equipment, and support under a raised vehicle require trained help. If your observations do not match the handbook, stop rather than adapting advice from another model. A clear note with the exact vehicle details and a few well-lit photographs gives a technician a much better starting point than a guessed diagnosis. Before leaving, look over the ground and the vehicle once more, put away anything you used, and make sure another person could understand the condition from your notes alone. This final pause often reveals a forgotten cover, an unclear photograph, or a warning that deserves attention before the next journey."
+      "heading": "Separate owner checkpoints from specialist assemblies",
+      "body": "Use the owner handbook to draw a boundary around routine access. Start with its under-bonnet illustration and mark only the reservoirs, caps, displays, and housings that it explicitly invites the owner to inspect. Compare each symbol with the vehicle while the engine is cold. Translucent tanks and clearly marked caps are useful landmarks, but their appearance alone does not establish what fluid they contain or whether they may be opened.\n\nNext, connect the landmarks to the larger systems. The air duct leads toward the engine intake, coolant parts belong to temperature control, the battery and fuse box support electrical circuits, and the brake reservoir belongs to a sealed hydraulic system. This systems view prevents unrelated parts from being treated as interchangeable. It also helps you describe a symptom by location and function without deciding which assembly has failed.\n\nList the items that remain outside owner access. Orange high-voltage equipment, airbag components, refrigerant parts, structural supports, and work beneath a raised vehicle require specialist procedures. A cap or connector being easy to reach does not make it an owner checkpoint. If the handbook is missing or its drawing does not match the vehicle, leave the item unidentified and obtain the correct document rather than relying on a generic engine-bay photograph.\n\nFinish with a component record that another person can verify. Write the handbook name, the visible icon, the location relative to a fixed landmark, and whether owner inspection is documented. Add clear photographs that show both the wider bay and the label, without moving wiring or covers. Note recent heat, warnings, or fluid traces separately from your identification. When the bonnet is closed, check that every owner-accessible item is back in its documented position and that the latch is secure. The record should support the next safe check, not invite experimentation."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
index 376aa42..e17c4c8 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
@@ -65,8 +65,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "يبدأ الفحص الموثوق بالملاحظة لا بالتفكيك. اقرأ القسم المناسب في كتيّب المالك وقارن رسمه بالسيارة التي أمامك. تختلف أشكال الهيكل وتخطيطات المحرك، لذلك قد يكون للمكون المألوف وظيفة مختلفة أو موقع غير متوقع. استخدم أسماء الكتيّب في ملاحظاتك، والتقط صورة للمنطقة قبل تحريك غطاء مخصص لفحص المالك.\n\nانتقل من الصورة العامة إلى التفاصيل. لاحظ حالة المنطقة كلها ثم ابحث بصريًا عن المشابك المرتخية والعزل التالف وآثار الرطوبة وعلامات الاحتكاك والإصلاحات المختلفة عن الأجزاء المحيطة. لا تسحب خرطومًا أو سلكًا لتجربة ثباته. الدليل البصري يحدد ما يستحق الفحص التالي، ولا يحدد القطعة التي يجب شراؤها. سجل وقت ظهور العلامة وهل كانت السيارة قد سارت للتو وأي صوت أو تحذير صاحبها.\n\nافصل أخيرًا بين عناية المالك وعمل الورشة. قد تكون الأغطية والشاشات المذكورة في الكتيّب مناسبة لفحص المالك، أما الأنظمة المغلقة والأجزاء الإنشائية ومعدات الجهد العالي والتدعيم أسفل سيارة مرفوعة فتحتاج إلى مختصين. إذا لم تطابق ملاحظاتك الكتيّب فتوقف بدل تكييف نصيحة تخص طرازًا آخر. الملاحظة الواضحة مع بيانات السيارة وصور جيدة تمنح الفني بداية أفضل من تشخيص مبني على التخمين."
+      "heading": "جهّز منطقة أمان ثابتة حول السيارة",
+      "body": "اعتبر المكان المحيط بالسيارة جزءًا من معدات السلامة. قبل فتح الغطاء، تجول حول السيارة وابحث عن المنحدرات والحصى وبقع الزيت والعوائق والمارة. اختر أرضًا صلبة مستوية تتيح الحركة دون الاقتراب من المرور، واجعل المكان جيد التهوية واحمِ منطقتك من الأبواب أو البوابات المتحركة. يجب أن يبقى الأطفال والحيوانات في مكان منفصل تحت إشراف.\n\nثبّت السيارة المتوقفة قبل قراءة تعليمات الرفع. اسحب مكبح اليد واختر وضع التوقف المذكور في الكتيّب، وضع مصدات مناسبة للعجلات التي ستبقى على الأرض. اقرأ رسم نقاط التدعيم الخاص بالسيارة بدل نقل موضع مألوف من طراز آخر. جهّز معدات الرفع دون رفع السيارة أثناء التعرف. وإذا كانت نقطة التدعيم صدئة أو مجروحة أو مغطاة أو غامضة، فتوقف واطلب من فني تحديدها.\n\nأزل بعد ذلك مخاطر الطاقة والتشابك. انتظر برودة المحرك والعادم ونظام التبريد تمامًا، وتذكر أن المروحة قد تعمل بعد الإطفاء. اربط الشعر وانزع المجوهرات المتدلية وارتدِ نظارات واقية وحذاءً مغلقًا. اختر القفازات بحسب المادة والمهمة الفعلية، فلا يوجد نوع واحد يحمي من كل شيء. أبقِ سوائل السيارة وبخاخات التنظيف مغلقة وموسومة وبعيدة عن مصادر الاشتعال.\n\nاختم بمراجعة ترتيب المكان. ضع الأدوات حيث لا تتدحرج تحت السيارة، وثبت المصباح دون إمساكه قرب سير، وحافظ على مخرج واضح. أخبر شخصًا آخر بما ستفحصه ومتى تنتهي. إذا تغيرت الظروف بهطول مطر أو ضعف إضاءة أو حركة السيارة أو ظهور رائحة وقود، فتوقف بدل الاستعجال. تجعل قائمة التجهيز المتكررة السلوك الآمن معتمدًا على خطوات واضحة لا على الثقة والذاكرة."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
index 38ee4e4..d3287b1 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
@@ -65,8 +65,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "A reliable inspection begins with observation rather than disassembly. Start by reading the relevant section of the owner handbook and comparing its illustration with the vehicle in front of you. Body styles and engine layouts vary, so a component that looks familiar may serve a different purpose or sit in an unfamiliar place. Use the handbook names when you write notes, and photograph an area before disturbing a cover that is intended for routine owner access.\n\nWork from the outside toward the detail. Notice the condition of the whole area, then look for loose clips, damaged insulation, damp traces, rubbing marks, and repairs that appear different from the surrounding parts. Do not pull a hose or wire to see whether it is secure. A visual clue tells you what to investigate next, not which part to buy. Record when the clue appeared, whether the vehicle had just been driven, and any sound or warning that occurred at the same time.\n\nFinish by separating routine owner care from workshop work. Caps and displays identified in the handbook may be suitable for an owner check, while sealed systems, structural parts, high-voltage equipment, and support under a raised vehicle require trained help. If your observations do not match the handbook, stop rather than adapting advice from another model. A clear note with the exact vehicle details and a few well-lit photographs gives a technician a much better starting point than a guessed diagnosis. Before leaving, look over the ground and the vehicle once more, put away anything you used, and make sure another person could understand the condition from your notes alone. This final pause often reveals a forgotten cover, an unclear photograph, or a warning that deserves attention before the next journey."
+      "heading": "Prepare a repeatable vehicle safety zone",
+      "body": "Treat the space around the vehicle as part of the safety equipment. Before opening the bonnet, walk around the car and look for slopes, loose gravel, oil patches, low obstacles, and passing people. Choose firm level ground with enough room to move without stepping into traffic. Leave the area ventilated and keep doors or gates from swinging into your workspace. Children and pets need a separate supervised place.\n\nSecure the parked vehicle before consulting any lifting instructions. Apply the parking brake, select the handbook's parking position, and place suitable chocks against the wheels that remain grounded. Read the exact support-point diagram for the vehicle rather than transferring a familiar point from another model. Keep the lifting equipment together but do not raise the car during familiarisation. If any support point is rusty, crushed, covered, or unclear, stop and ask a trained technician to identify it.\n\nRemove avoidable energy and entanglement hazards next. Allow the engine, exhaust, and cooling parts to become fully cold, and remember that a fan can start after shutdown. Secure hair, remove dangling jewellery, and put on eye protection and closed footwear. Choose gloves for the actual substance or task rather than assuming one pair protects against everything. Keep cleaning sprays and vehicle fluids closed, labelled, and away from ignition sources.\n\nFinish with a short housekeeping check. Place tools where they cannot roll under the car, keep a light stable without holding it near a belt, and maintain a clear exit from the work area. Tell another person what you intend to inspect and when you expect to finish. If conditions change, such as rain, poor light, vehicle movement, or a fuel smell, stop rather than rushing through the routine. A repeatable preparation checklist makes safe behaviour independent of confidence or memory."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
index 665e731..f5e60a4 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "ينبغي أن تعرف أن الكهرباء غير مرئية وأن الرطوبة وتلف العزل والحرارة والروائح غير المعتادة علامات تحذير خطيرة. وينبغي أيضًا أن تتذكر أن التمديدات الثابتة وداخل الحاويات الكهربائية من اختصاص الكهربائي المرخّص.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [1, 5, 2],
   "intro": "في مكان قريب من مدخل المنزل أو الممر توجد علبة جدارية تضم صفًا من المفاتيح المرتبة: إنها لوحة القواطع الكهربائية (لوحة التوزيع). يشرح هذا الدرس وظيفة كل مفتاح تراه من الواجهة الخارجية، ولماذا تفصل القواطع، وكيف تتعامل معها بأمان من الخارج فقط، مع قاعدة صارمة بألا تفتح الغطاء الداخلي للوحة أبدًا.",
   "blocks": [
     {
@@ -55,8 +55,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "ينبغي أن يصقل تعلم الكهرباء في المنزل القدرة على تمييز الخطر، لا أن يشجع على الوصول إلى الموصلات. ابدأ بالمعلومات المتاحة دون إزالة غطاء، مثل تسميات الدوائر وتعليمات الأجهزة ولوحات التحذير وحالة الأسلاك المرنة الظاهرة. سجل الغرف والأجهزة التي تبدو مرتبطة، لكن تعامل مع التسمية غير الواضحة على أنها مجهولة بدل تخمينها. لا يثبت وضع المفتاح وحده أن كل موصل داخل الحاوية آمن.\n\nاستخدم حواسك من موقع آمن فقط. ابحث بصريًا عن تغير اللون والشقوق والرطوبة وتلف مثبت السلك والأثاث الضاغط عليه. انتبه للطنين غير المعتاد وروائح الحرق المستمرة دون الاقتراب لتحديد مصدرها. لا تلمس لوحة دافئة لتأكيد حرارتها ولا تحرك قابسًا تالفًا لالتقاط صورة أوضح. عند ظهور خطر، أبعد الناس واتبع إرشادات العزل الطارئ وطلب المختص.\n\nيعد سجل التسليم الواضح مفيدًا حتى دون إجراء إصلاح. اكتب الغرفة والجهاز الظاهر والحمل المتصل به ووقت ظهور التحذير وأي تغير سبقه. أرفق صورة فقط إذا أمكن التقاطها دون الاقتراب من التلف أو فتح المعدات. أخبر أفراد المنزل بالأجهزة التي يجب أن تبقى خارج الاستخدام. تجعل هذه العادات التشخيص أكثر أمانًا وسرعة مع الحفاظ على القاعدة الأساسية: الملاحظة والتخطيط مناسبان للمبتدئ، أما التمديدات الثابتة فهي للمرخّصين."
+      "heading": "أنشئ سجلًا واضحًا لتسميات الدوائر",
+      "body": "تبدأ سجلات اللوحة الجيدة بالواجهة المغلقة والتسميات الموجودة. اقرأ المفتاح الرئيسي والقواطع الفرعية وأي قاطع تسريب أرضي بالنظر، ثم انسخ أسماء الدوائر الحالية دون تغييرها لتناسب افتراضاتك. سجل التسميات الباهتة أو المكررة أو الفارغة أو الغامضة كأسئلة لكهربائي مرخّص. وجود اسم غرفة بجانب مقبض لا يثبت أن كل مقبس فيها يتبع الدائرة نفسها.\n\nأنشئ مرجعًا منفصلًا لمعدات المنزل. اذكر الأجهزة الأساسية والمعدات الطبية أو وسائل الاتصال والتبريد وغيرها من الأحمال التي تحتاج مراعاة قبل أي انقطاع مقصود. عندما تصف تعليمات المصنّع اختبار قاطع التسريب من الخارج، حذّر أفراد المنزل واتبع التعليمات حرفيًا بدل استخدام الزر للتجربة العابرة. أبقِ طريق اللوحة جافًا وخاليًا من العوائق، ولا تزع غطاءً مثبتًا بالبراغي لتحسين السجل.\n\nأضف تاريخًا لكل فصل يقوم به جهاز حماية. سجل المفتاح الخارجي الذي تحرك وما بدأ تشغيله حديثًا والأجهزة التي فُصلت وأي طقس أو رطوبة ذات صلة وهل بقي القاطع مرفوعًا بعد إعادة واحدة مسموح بها. يعني تكرار الفصل أو ظهور حرارة أو رائحة أو صوت أو تلف إنهاء المحاولات وطلب تقييم مختص. لا تستخدم السجل لتبرير تثبيت قاطع أو نسب العطل لجهاز دون دليل.\n\nراجع سجل التسميات مع من قد يحتاج المفتاح الرئيسي في طارئ. وضح الفرق بين العازل الخارجي والقواطع الفرعية والدوائر التي بقيت مجهولة، واتفق على التعامل مع المعدات الأساسية أثناء الانقطاع. اطلب من الكهربائي تصحيح الأسماء غير المؤكدة في العمل التالي ثم حدّث التاريخ. يسهّل ذلك فهم اللوحة من الخارج مع إبقاء أجهزة الحماية والموصلات المخفية ضمن حدود المختص."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
index f8e6f2a..ba28165 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "You should already know that electricity is invisible and that moisture, damaged insulation, heat, and unusual smells are serious warning signs. You should also remember that fixed wiring and the inside of electrical enclosures belong to licensed electricians.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [1, 5, 2],
   "intro": "Somewhere near your front entrance, hallway, or utility area sits a wall-mounted cabinet full of neatly lined switches: the breaker panel, also called a distribution board or consumer unit. This lesson explains what each switch on the outside does, why breakers trip, and how to use the panel safely from the outside—while keeping a strict rule never to open the inner cover.",
   "blocks": [
     {
@@ -55,8 +55,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "Electrical learning at home should sharpen recognition, not encourage access to conductors. Begin by looking at the information available without removing a cover: circuit labels, appliance instructions, warning plates, and the condition of visible cords. Note which rooms and appliances appear to belong together, but treat an unclear label as unknown rather than guessing. A switch position alone never proves that every conductor inside an enclosure is safe.\n\nUse your senses only from a safe position. Look for discolouration, cracks, moisture, damaged strain relief, and furniture pressing against a flexible cord. Listen for unusual buzzing and notice persistent burning odours without leaning closer to find their source. Do not touch a warm faceplate to confirm heat or move a damaged plug for a better photograph. If something appears unsafe, keep people away and use the emergency isolation and professional-help guidance from the lesson.\n\nA clear hand-over record is practical even when you never perform a repair. Write the room, the visible device, the normal load connected to it, when the warning occurs, and whether anything changed shortly beforehand. Include a photograph only when it can be taken without approaching damage or opening equipment. Keep household members informed about equipment that must remain unused. These habits make diagnosis safer and faster while preserving the central rule: observation and planning are suitable beginner activities, but fixed electrical work belongs to licensed professionals. Review the record with everyone responsible for the home so that nobody reconnects or disturbs the item before it has been assessed."
+      "heading": "Create a clear circuit-label record",
+      "body": "Good panel records begin with the closed exterior and the labels already provided. Read the main switch, branch devices, and any residual-current device by sight, then copy the existing circuit names without rewriting them to match your assumptions. Note faded, duplicated, blank, or ambiguous labels as questions for a licensed electrician. A room name beside a handle does not prove every outlet in that room belongs to the same circuit.\n\nBuild a separate reference for household equipment. List essential appliances, medical or communications equipment, refrigeration, and other loads that need consideration before an intentional interruption. When the manufacturer's instructions describe an external RCD test, warn the household and follow those instructions exactly rather than treating the button as a casual demonstration. Keep the panel approach dry and unobstructed, and never remove a screwed cover to improve the record.\n\nAdd a trip history whenever a protective device operates. Record which external switch moved, what had recently started, any unplugged loads, weather or moisture that might matter, and whether the device stayed on after one permitted reset. Repeated tripping, heat, odour, sound, or visible damage ends further attempts and requires professional assessment. Do not use the history to justify holding a device on or assigning a fault to an appliance without evidence.\n\nReview the label record with the people who may need the main switch in an emergency. Show them the difference between the external isolator and branch devices, explain which circuits remain unidentified, and agree how essential equipment will be handled during an outage. Ask an electrician to correct uncertain legends when work is next performed, then date the updated record. This makes the panel easier to understand from the outside while keeping its protective devices and concealed conductors firmly within the professional boundary."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
index 8dd4f79..8388631 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
@@ -60,8 +60,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "ينبغي أن يصقل تعلم الكهرباء في المنزل القدرة على تمييز الخطر، لا أن يشجع على الوصول إلى الموصلات. ابدأ بالمعلومات المتاحة دون إزالة غطاء، مثل تسميات الدوائر وتعليمات الأجهزة ولوحات التحذير وحالة الأسلاك المرنة الظاهرة. سجل الغرف والأجهزة التي تبدو مرتبطة، لكن تعامل مع التسمية غير الواضحة على أنها مجهولة بدل تخمينها. لا يثبت وضع المفتاح وحده أن كل موصل داخل الحاوية آمن.\n\nاستخدم حواسك من موقع آمن فقط. ابحث بصريًا عن تغير اللون والشقوق والرطوبة وتلف مثبت السلك والأثاث الضاغط عليه. انتبه للطنين غير المعتاد وروائح الحرق المستمرة دون الاقتراب لتحديد مصدرها. لا تلمس لوحة دافئة لتأكيد حرارتها ولا تحرك قابسًا تالفًا لالتقاط صورة أوضح. عند ظهور خطر، أبعد الناس واتبع إرشادات العزل الطارئ وطلب المختص.\n\nيعد سجل التسليم الواضح مفيدًا حتى دون إجراء إصلاح. اكتب الغرفة والجهاز الظاهر والحمل المتصل به ووقت ظهور التحذير وأي تغير سبقه. أرفق صورة فقط إذا أمكن التقاطها دون الاقتراب من التلف أو فتح المعدات. أخبر أفراد المنزل بالأجهزة التي يجب أن تبقى خارج الاستخدام. تجعل هذه العادات التشخيص أكثر أمانًا وسرعة مع الحفاظ على القاعدة الأساسية: الملاحظة والتخطيط مناسبان للمبتدئ، أما التمديدات الثابتة فهي للمرخّصين."
+      "heading": "حوّل علامات التحذير إلى استجابة آمنة",
+      "body": "تدرّب على ربط كل تحذير كهربائي ظاهر باستجابة تزيد المسافة بدل جمع مزيد من الأدلة. يكفي السلك المشقوق أو المقبس المتغير اللون أو الأزيز المستمر أو رائحة الاحتراق أو الوخز في هيكل جهاز سببًا لإيقاف الاستخدام المعتاد. لا تلمس الجزء مجددًا لتقدير حرارته، ولا تحرك القابس لترى تغير الصوت، ولا تزع غطاءً لتحديد العطل. قيمة التحذير أنه ينهي النشاط لا أنه يدعو إلى تجربة أقرب.\n\nراعِ الظروف المحيطة عند إبعاد الناس. قد تجعل الرطوبة أو الحوض المعدني أو الأقدام الحافية أو الممر المزدحم الجزء التالف نفسه أشد خطرًا. أبعد الآخرين دون عبور المنطقة الخطرة بنفسك. إذا أمكن الوصول إلى القاطع الرئيسي الخارجي عبر طريق جاف خالٍ من العوائق ولا يقترب من التلف، فاتبع خطة الطوارئ المنزلية. أما الدخان أو الحريق أو الشرر أو احتمال اتصال شخص بمصدر كهربائي، فيستدعي خدمات الطوارئ واتباع تعليمات المستجيبين لا تشخيصًا منزليًا.\n\nبعد ضبط المنطقة، اكتب ملاحظة تسليم واقعية من موقع آمن. حدد الغرفة والجهاز أو المقبس الظاهر ووقت ملاحظة التحذير وما كان يعمل وهل شعر أحد بوخز أو رائحة حرق. اكتب ما لاحظته فقط ولا تسمِّ سببًا داخليًا. الصورة اختيارية ولا تُلتقط إلا إذا لم تتطلب اقترابًا أو تحريكًا أو فتحًا.\n\nأخبر الجميع بالجزء والمنطقة المحيطة اللذين يجب إبقاؤهما خارج الاستخدام حتى يقيّمهما كهربائي مرخّص. لا تعد الطاقة لمجرد اختفاء الرائحة أو توقف الصوت. إذا لم يوجد خطر فوري، فرتب مساعدة مختصة واحتفظ بتسلسل الأحداث للزيارة. تحمي الاستجابة الهادئة الناس أولًا وتحفظ الدليل المفيد ثانيًا وتترك كل سؤال كهربائي مخفي لمؤهل للتحقيق فيه."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
index 838334e..a744c0d 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
@@ -60,8 +60,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "Electrical learning at home should sharpen recognition, not encourage access to conductors. Begin by looking at the information available without removing a cover: circuit labels, appliance instructions, warning plates, and the condition of visible cords. Note which rooms and appliances appear to belong together, but treat an unclear label as unknown rather than guessing. A switch position alone never proves that every conductor inside an enclosure is safe.\n\nUse your senses only from a safe position. Look for discolouration, cracks, moisture, damaged strain relief, and furniture pressing against a flexible cord. Listen for unusual buzzing and notice persistent burning odours without leaning closer to find their source. Do not touch a warm faceplate to confirm heat or move a damaged plug for a better photograph. If something appears unsafe, keep people away and use the emergency isolation and professional-help guidance from the lesson.\n\nA clear hand-over record is practical even when you never perform a repair. Write the room, the visible device, the normal load connected to it, when the warning occurs, and whether anything changed shortly beforehand. Include a photograph only when it can be taken without approaching damage or opening equipment. Keep household members informed about equipment that must remain unused. These habits make diagnosis safer and faster while preserving the central rule: observation and planning are suitable beginner activities, but fixed electrical work belongs to licensed professionals. Review the record with everyone responsible for the home so that nobody reconnects or disturbs the item before it has been assessed."
+      "heading": "Turn warning signs into a safe response",
+      "body": "Practise linking each visible electrical warning to a response that creates distance rather than more evidence. A cracked cord, discoloured outlet, persistent buzzing, burning odour, or tingling appliance casing is already enough reason to stop ordinary use. Do not touch the item again to judge its heat, wiggle a plug to see whether the sound changes, or remove a cover to locate the fault. The warning is useful because it ends the activity, not because it invites a closer experiment.\n\nConsider the surroundings when deciding how to keep people away. Moisture, a metal sink, bare feet, or a crowded hallway can make the same damaged item more dangerous. Move others back without crossing the hazardous area yourself. If the main external isolator can be reached along a dry, unobstructed route without approaching the damage, use the household emergency plan. Smoke, fire, sparking, or a person possibly connected to a source requires emergency services and the instructions of the local responder, not a household diagnosis.\n\nOnce the area is controlled, make a factual hand-over note from a safe position. Identify the room and visible appliance or outlet, when the warning was noticed, what was operating, and whether anyone felt a tingle or smelled burning. State exactly what you observed and avoid naming an internal cause. A photograph is optional and only appropriate if it requires no closer approach, movement, or opening.\n\nTell everyone which item and surrounding area must remain unused until a licensed electrician assesses it. Do not restore power merely because the smell fades or the sound stops. If immediate danger is not present, arrange professional help and preserve the timeline for that visit. A calm response protects people first, preserves useful evidence second, and leaves every concealed electrical question with someone qualified to investigate it."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
index e2ba8c5..2d2af6c 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [0, 2, 1],
   "intro": "يعتمد كل منزل على شبكتين منفصلتين تمامًا من الأنابيب: شبكة تُدخل المياه النظيفة المضغوطة إلى الصنابير، وشبكة أخرى تُخرج المياه المستعملة بفعل الجاذبية. إن فهم طريقة عمل هاتين الشبكتين، ومعرفة مكان إغلاق المياه بدقة قبل حدوث أي تسرب أو انفجار خرطوم، هو أهم مهارة سباكة يمكن لأي شخص امتلاكها.",
   "blocks": [
     {
@@ -68,8 +68,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "يميّز فحص السباكة المفيد بين ما تراه وما تفترض حدوثه داخل الجدار. ابدأ أثناء الاستخدام المعتاد وراقب تركيبة واحدة كل مرة. لاحظ مكان ظهور الماء ومسار تصريفه وهل يحدث التغير نفسه في التركيبات المجاورة. جفف المنطقة بقطعة قماش قديمة ثم راقبها مجددًا دون فك أي شيء. تساعد هذه المقارنة على التمييز بين التسرب النشط والبقع القديمة أو التكاثف.\n\nسجل المسار الذي يمكنك تتبعه فعلًا، بما فيه أقرب محبس عزل ومادة الأنبوب الظاهرة وشكل الوصلة واتجاه ميل الصرف. التقط صورًا واسعة تُظهر المنطقة المحيطة وقريبة تُظهر العلامات المكتوبة. لا تكشط التآكل ولا تشد وصلة مشتبهًا بها ولا تجرب محبسًا قديمًا لمجرد توضيح المشكلة. يكفي ظهور الرطوبة أو التآكل أو الانتفاخ أو صعوبة الوصول للتخطيط لمساعدة مختص.\n\nتمنع السجلات الجيدة تكرار العمل. حدد كل موقع على رسم منزلي بسيط وصف التشغيل الطبيعي عندما يكون كل شيء جافًا ويصرف بصورة صحيحة. بعد أي فحص يسمح به للمالك، أعد المقابض والأغطية إلى وضعها الصحيح وراقب المنطقة خلال استخدام كامل. أبعد الأدوات الكهربائية عن الخزائن الرطبة واترك الأنابيب المخفية أو الساخنة دون إزعاج. الهدف خريطة موثوقة وحد واضح للتدخل، لا إصلاح دون معرفة الأنبوب ومحتواه والوصلة الصحيحة."
+      "heading": "أنشئ خريطة واضحة لعزل المياه في المنزل",
+      "body": "حوّل مساري التغذية والصرف إلى خريطة يستطيع شخص آخر استخدامها عند الطوارئ. ابدأ من دخول المياه وحدد العداد والمحبس الرئيسي وأي خزان واتجاه كل فرع ظاهر. استخدم خطًا مختلفًا للماء الساخن حتى لا يختلط بالتغذية الباردة. وعندما يختفي المسار داخل الجدار، أوقف الخط واكتب أنه غير معروف بدل تخمين امتداده.\n\nأضف المطبخ والحمامات ووصلات الغسيل والصنابير الخارجية. سجل بجانب كل تركيبة المحبس الفرعي الذي تراه فعلًا والغرفة أو الجهاز الذي يبدو أنه يخدمه. لا تؤكد هذه العلاقة إلا بفحص تسمح به إرشادات المنزل، فقرب المحبس من التركيبة ليس دليلًا كافيًا. ارسم السيفونات أسفل التركيبات واجعل مسار الصرف منفصلًا بوضوح عن المياه النظيفة. دوّن فتحات التهوية والتنظيف الظاهرة والمواضع التي يبدو فيها أن تركيبتين تشتركان في صرف واحد دون فتح شيء.\n\nاجعل الخريطة عملية وقت الحاجة. اكتب اسمًا واضحًا للمحبس الرئيسي وشكل مقبضه وصِف طريقًا جافًا وآمنًا للوصول إليه. سجل أي محبس متصلب أو متآكل أو مخفي أو مجهول بوصفه حدًا للمعرفة، ولا تحاول تجربته لمجرد إكمال الرسم. احفظ الخريطة بعيدًا عن الرطوبة وضع صورة منها مع مستندات المنزل. اشرح الرموز لأفراد الأسرة واتفقوا على الشخص المختص الذي سيُتصل به إذا لم يوقف العزل التدفق.\n\nراجع الخريطة بعد أي عمل سباكة أو إضافة جهاز أو تغيير استخدام غرفة. قارن الرسم السابق بما تراه وحدد تاريخ كل تحديث مؤكد. احتفظ بالملاحظات القديمة عند تبديل محبس ليبقى تاريخ الموقع مفهومًا. الخريطة الجيدة لا تدعي كشف الأنابيب المخفية، بل تربط معالم موثوقة وتوضح مواضع عدم اليقين وتمنح السباك بداية مفيدة."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
index 39154da..6043435 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [0, 2, 1],
   "intro": "Every home relies on two completely separate pipe networks: one brings clean, pressurised drinking water in, and the other carries used waste water out by gravity. Knowing how those two halves work—and knowing exactly where to shut the water off before a pipe bursts or a hose splits—is the most valuable plumbing skill any homeowner can learn.",
   "blocks": [
     {
@@ -68,8 +68,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "A useful plumbing inspection separates what you can see from what you assume happens inside a wall. Begin during normal use and watch one fixture at a time. Notice where water appears, where it drains, and whether the same change occurs at neighbouring fixtures. Dry the area with an old cloth, then observe again without loosening anything. This simple comparison helps distinguish an active leak from old staining or condensation.\n\nWrite down the route you can actually trace. Include the nearest isolation valve, visible pipe material, joint style, and the direction in which a drain falls. Take photographs wide enough to show the surroundings as well as close enough to show markings. Do not scrape corrosion, tighten a suspect joint, or test an old valve merely to make the observation more dramatic. If a fitting is damp, corroded, swollen, or inaccessible, that is enough information to plan professional help.\n\nGood records also prevent repeat work. Mark each location on a simple home sketch and describe what normal operation looks like when everything is dry and flowing correctly. After any permitted owner check, return handles and covers to their proper positions and watch the area through a full use cycle. Keep electrical items away from damp cupboards and leave concealed or hot pipework undisturbed. The goal is a trustworthy map and a clear boundary for action, not a repair performed without knowing the pipe, its contents, or the correct fitting. Share the map with everyone responsible for the home and keep it near the main isolation point, so an emergency does not depend on one person's memory."
+      "heading": "Build a household isolation map",
+      "body": "Turn the supply and drainage routes into a map that another person can use under pressure. Begin at the water entry and mark the meter, the main isolation point, any storage tank, and the direction of each visible branch. Use a separate line for hot supply so it cannot be confused with the cold feed. Where the route disappears into construction, stop the line and write unknown rather than imagining its path.\n\nAdd kitchens, bathrooms, laundry connections, and outdoor taps. Beside each fixture, record the local valve you can actually see and the room or appliance it appears to serve. Confirm that relationship only through a permitted check in the household guidance; a nearby valve is not proof by itself. Draw traps beneath fixtures and show the drainage route separately from clean supply. Note accessible vents, cleanouts, and places where two fixtures appear to share a drain, without opening them.\n\nMake the map practical in an emergency. Give the main valve a clear name, show its handle orientation, and describe the safest dry route to reach it. Record stiff, corroded, hidden, or unidentified controls as limitations instead of testing them. Keep the map away from moisture and store a photograph of it with other household documents. Explain the symbols to everyone responsible for the home and agree who should be called when isolation does not stop the flow.\n\nReview the map after plumbing work, a new appliance, or a change in room use. Compare the old drawing with what is visible and mark the date of each confirmed update. Preserve earlier notes when a valve is replaced so the history remains clear. A cautious map does not claim to reveal concealed pipework; it connects reliable landmarks, shows uncertainty, and helps a plumber begin with useful evidence."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
index 05060d7..517a054 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "ينبغي أن تكون قادرًا على التمييز بين شبكة التغذية النظيفة وشبكة الصرف المعتمدة على الجاذبية. وينبغي أيضًا أن تعرف مواقع المحابس الفرعية والرئيسية وسبب منع إجبار المحبس القديم المتصلب على الحركة.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [5, 4, 2],
   "intro": "قبل أن تشتري أي وصلة بديلة أو تبدّل خرطومًا متسربًا أو تصف مشكلة لسباك، تحتاج إلى معرفة نوع المادة المصنوع منها الأنبوب. فالمنازل المبنية في فترات مختلفة تستخدم خامات متنوعة من الأنابيب، والوصلة المصممة لمادة ما نادرًا ما تُحكم الإغلاق على مادة أخرى. تعلّم تمييز الأنابيب الشائعة بالشكل والملمس يوفّر عليك الوقت ويمنع التسربات.",
   "blocks": [
     {
@@ -63,8 +63,8 @@
     },
     {
       "type": "text",
-      "heading": "الملاحظة والتسجيل والتحقق",
-      "body": "يميّز فحص السباكة المفيد بين ما تراه وما تفترض حدوثه داخل الجدار. ابدأ أثناء الاستخدام المعتاد وراقب تركيبة واحدة كل مرة. لاحظ مكان ظهور الماء ومسار تصريفه وهل يحدث التغير نفسه في التركيبات المجاورة. جفف المنطقة بقطعة قماش قديمة ثم راقبها مجددًا دون فك أي شيء. تساعد هذه المقارنة على التمييز بين التسرب النشط والبقع القديمة أو التكاثف.\n\nسجل المسار الذي يمكنك تتبعه فعلًا، بما فيه أقرب محبس عزل ومادة الأنبوب الظاهرة وشكل الوصلة واتجاه ميل الصرف. التقط صورًا واسعة تُظهر المنطقة المحيطة وقريبة تُظهر العلامات المكتوبة. لا تكشط التآكل ولا تشد وصلة مشتبهًا بها ولا تجرب محبسًا قديمًا لمجرد توضيح المشكلة. يكفي ظهور الرطوبة أو التآكل أو الانتفاخ أو صعوبة الوصول للتخطيط لمساعدة مختص.\n\nتمنع السجلات الجيدة تكرار العمل. حدد كل موقع على رسم منزلي بسيط وصف التشغيل الطبيعي عندما يكون كل شيء جافًا ويصرف بصورة صحيحة. بعد أي فحص يسمح به للمالك، أعد المقابض والأغطية إلى وضعها الصحيح وراقب المنطقة خلال استخدام كامل. أبعد الأدوات الكهربائية عن الخزائن الرطبة واترك الأنابيب المخفية أو الساخنة دون إزعاج. الهدف خريطة موثوقة وحد واضح للتدخل، لا إصلاح دون معرفة الأنبوب ومحتواه والوصلة الصحيحة."
+      "heading": "أنشئ سجلًا دقيقًا للتعرف على الأنابيب",
+      "body": "اعتمد في التعرف على الأنبوب على مجموعة أدلة لا على لونه وحده. ابدأ بوظيفته: تتبع المسار الظاهر نحو تركيبة أو خزان أو سخان أو مصرف، وسجل إن كان للتغذية أم للصرف. ثم صوّر الوصلة كاملة والكتابة المطبوعة على جسم الأنبوب. انسخ رمز المادة وأي علامة إصدار كما هي. وإذا كان الملصق باهتًا فاكتب أنه غير مقروء، ولا تستبدل المعلومات الناقصة باسم يبدو مرجحًا.\n\nأضف الدليل المادي إلى السجل نفسه. صف صلابة الأنبوب أو مرونته وسطحه البلاستيكي أو المعدني وشكل الوصلة الظاهرة. يشير طوق اللحام والوصلة المسننة وصامولة الضغط والمقبس الملصق والحلقة المطاطية إلى عائلات مختلفة، لكن التعديلات قد تجمع أكثر من نوع في موضع واحد. صوّر أي انتقال بين مادتين لأن الوصلة الانتقالية المناسبة تكون مهمة هناك.\n\nافصل حالة الأنبوب عن التعرف على مادته. سجل الترسبات الخضراء أو البرتقالية والشقوق والتشوه والاحتكاك والرطوبة والدعامات المرتخية دون كشط الأنبوب أو ثنيه. في المعدن القديم، لاحظ إن كان التآكل عند وصلة أم على امتداد الأنبوب وهل توجد بقعة قديمة قربه. اترك الأنبوب المشتبه بأنه رصاص أو شديد الضعف دون لمس واستعن بمختص. وصوّر مخارج الماء الساخن من موقع آمن بدل لمسها.\n\nعند الحاجة إلى قطعة بديلة أو وصلة انتقالية، خذ الصور والرموز الدقيقة والموقع والقياس الموثق إلى المورّد. اطلب تأكيد المادة والاستخدام المقصود معًا؛ فالوصلة التي تدخل بسهولة ليست بالضرورة متوافقة. احتفظ بمرجع المنتج المختار مع سجلك وقارنه بوثائق النظام أو الجهاز. تمنع هذه الطريقة شراء قطعة خاطئة وتمنح السباك وصفًا واضحًا للمادة وحالتها."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
index 1193e89..2cbb7db 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "You should already be able to distinguish the clean supply network from the gravity drainage network. You should also know where local and main shut-off valves are and why a stiff old valve must never be forced.",
-  "objectiveBlocks": [0, 1, 2],
+  "objectiveBlocks": [5, 4, 2],
   "intro": "Before you ever buy a spare fitting, replace a leaking hose, or describe a problem to a plumber, you need to know what material the pipe is made of. Homes built in different decades use very different pipe types, and fittings made for one material rarely seal properly on another. Learning to recognise the main materials by sight and feel saves wasted trips and prevents leaks.",
   "blocks": [
     {
@@ -63,8 +63,8 @@
     },
     {
       "type": "text",
-      "heading": "Observe, record, and verify",
-      "body": "A useful plumbing inspection separates what you can see from what you assume happens inside a wall. Begin during normal use and watch one fixture at a time. Notice where water appears, where it drains, and whether the same change occurs at neighbouring fixtures. Dry the area with an old cloth, then observe again without loosening anything. This simple comparison helps distinguish an active leak from old staining or condensation.\n\nWrite down the route you can actually trace. Include the nearest isolation valve, visible pipe material, joint style, and the direction in which a drain falls. Take photographs wide enough to show the surroundings as well as close enough to show markings. Do not scrape corrosion, tighten a suspect joint, or test an old valve merely to make the observation more dramatic. If a fitting is damp, corroded, swollen, or inaccessible, that is enough information to plan professional help.\n\nGood records also prevent repeat work. Mark each location on a simple home sketch and describe what normal operation looks like when everything is dry and flowing correctly. After any permitted owner check, return handles and covers to their proper positions and watch the area through a full use cycle. Keep electrical items away from damp cupboards and leave concealed or hot pipework undisturbed. The goal is a trustworthy map and a clear boundary for action, not a repair performed without knowing the pipe, its contents, or the correct fitting. Share the map with everyone responsible for the home and keep it near the main isolation point, so an emergency does not depend on one person's memory."
+      "heading": "Create a pipe identification record",
+      "body": "Identify a pipe from a group of clues rather than a single colour. Start with its job: follow the visible route toward a fixture, tank, heater, or drain and record whether it belongs to supply or drainage. Then photograph the full fitting and the printed lettering along the pipe. Copy every material code and revision mark exactly. A faded label can be noted as unreadable; never replace missing information with a likely-looking name.\n\nAdd the physical evidence to the same record. Describe whether the pipe is rigid or gently flexible, whether the surface is plastic or metal, and how the visible joint is formed. A fused collar, threaded coupling, compression nut, glued socket, and rubber-ring connection point toward different families, but modifications and repairs can mix them in one location. Photograph any transition between materials because that is often where a purpose-made adaptor matters.\n\nCondition is separate from identification. Record green or orange deposits, cracks, distortion, abrasion, dampness, and supports that appear loose without scraping or bending the pipe. On older metalwork, note whether corrosion seems to be at a joint or along a run and whether nearby surfaces show an old stain. Leave suspected lead and badly weakened pipe untouched and arrange qualified assessment. Hot outlets should be photographed from a safe position rather than handled.\n\nWhen a replacement or adaptor is needed, take the photographs, exact markings, location, and an approved measurement to the supplier. Ask for the material and intended service to be confirmed together; a fitting that physically slides on is not necessarily compatible. Keep the chosen product reference with the record and compare it with the appliance or system documentation. This method prevents a confident but wrong purchase and gives a plumber a clear account of both material and condition."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/src/lib/claims-lite.ts b/projects/sanad/product/src/lib/claims-lite.ts
index 2a13d55..0c8c39d 100644
--- a/projects/sanad/product/src/lib/claims-lite.ts
+++ b/projects/sanad/product/src/lib/claims-lite.ts
@@ -2,34 +2,51 @@
  * Temporary, deliberately conservative lesson-content scanner. Task 21 replaces
  * this with the full sourced-claim scanner. Ordinary counts are not technical
  * claims because only the units below can produce a hit.
+ *
+ * Abbreviations whose case carries meaning (V, A, W and L in particular) are
+ * matched separately from word forms. This prevents ordinary prose such as
+ * "Take 2 a day" from becoming an electrical claim.
  */
-const latinUnits = [
+const caseSensitiveUnits = [
   String.raw`N\s*[·.\-]?\s*m`,
-  String.raw`kgf`,
+  String.raw`Nm`,
   String.raw`kPa`,
   String.raw`MPa`,
-  String.raw`psi`,
-  String.raw`bar`,
   String.raw`mA`,
   String.raw`kW`,
-  String.raw`rpm`,
-  String.raw`ohm`,
-  String.raw`°C`,
-  String.raw`°F`,
-  String.raw`ppm`,
-  String.raw`g\s*/\s*L`,
-  String.raw`ml\s*/\s*L`,
   String.raw`mL`,
   String.raw`ml`,
-  String.raw`Nm`,
+  String.raw`°C`,
+  String.raw`°F`,
+  String.raw`Ω`,
   String.raw`V`,
   String.raw`A`,
   String.raw`W`,
-  String.raw`Ω`,
   String.raw`L`,
 ];
 
-const arabicUnits = [
+const wordAndArabicUnits = [
+  String.raw`newton\s+(?:metres?|meters?)`,
+  String.raw`kilograms?[\s-]*force`,
+  String.raw`kgf`,
+  String.raw`kilo\s*pascals?`,
+  String.raw`mega\s*pascals?`,
+  String.raw`psi`,
+  String.raw`bars?`,
+  String.raw`rpm`,
+  String.raw`ohms?`,
+  String.raw`ppm`,
+  String.raw`g\s*/\s*L`,
+  String.raw`ml\s*/\s*L`,
+  String.raw`volts?`,
+  String.raw`amps?`,
+  String.raw`amperes?`,
+  String.raw`watts?`,
+  String.raw`kilowatts?`,
+  String.raw`degrees?(?:\s+(?:Celsius|Fahrenheit))?`,
+  String.raw`milli\s*lit(?:res?|ers?)`,
+  String.raw`millilit(?:res?|ers?)`,
+  String.raw`lit(?:res?|ers?)`,
   String.raw`نيوتن\s*متر`,
   String.raw`كيلوغرام\s*قوة`,
   String.raw`كيلوجرام\s*قوة`,
@@ -40,8 +57,7 @@ const arabicUnits = [
   String.raw`ملي\s*امبير`,
   String.raw`كيلو\s*واط`,
   String.raw`لفة\s*(?:في\s*)?(?:الدقيقة|دقيقة)`,
-  String.raw`درجة\s*مئوية`,
-  String.raw`درجة\s*فهرنهايت`,
+  String.raw`درج(?:ة|ات)(?:\s+(?:مئوية|فهرنهايت))?`,
   String.raw`جزء\s*(?:في\s*)?(?:المليون|مليون)`,
   String.raw`جم\s*/\s*لتر`,
   String.raw`جرام\s*/\s*لتر`,
@@ -54,17 +70,49 @@ const arabicUnits = [
   String.raw`بار`,
   String.raw`أوم`,
   String.raw`اوم`,
-  String.raw`درجة`,
   String.raw`لتر`,
 ];
 
 const numberPattern = String.raw`[\d٠-٩]+(?:[.,٫][\d٠-٩]+)?`;
-const claimPattern = new RegExp(
-  String.raw`(?<![\p{L}\p{N}_])(${numberPattern})\s*(${[...latinUnits, ...arabicUnits].join('|')})(?![\p{L}\p{N}_])`,
-  'giu',
-);
+const arabicEnding = String.raw`(?:اً|ًا|ً|ٍ|ٌ|ات)?`;
+
+function pattern(
+  units: string[],
+  flags: string,
+  allowArabicEndings = false,
+  rejectHyphen = false,
+): RegExp {
+  const alternatives = units
+    .map((unit) => `(?:${unit})${allowArabicEndings && /[\u0600-\u06ff]/u.test(unit) ? arabicEnding : ''}`)
+    .join('|');
+  const wordEnd = rejectHyphen
+    ? String.raw`(?![\p{L}\p{N}_-])`
+    : String.raw`(?![\p{L}\p{N}_])`;
+  return new RegExp(
+    String.raw`(?<![\p{L}\p{N}_])(${numberPattern})\s*(${alternatives})${wordEnd}`,
+    flags,
+  );
+}
+
+const caseSensitivePattern = pattern(caseSensitiveUnits, 'gu', false, true);
+const wordAndArabicPattern = pattern(wordAndArabicUnits, 'giu', true);
 
 /** Return each unsupported number-and-unit claim found in the supplied text. */
 export function claimsLite(text: string): string[] {
-  return Array.from(text.matchAll(claimPattern), (match) => match[0].trim());
+  const matches = [
+    ...Array.from(text.matchAll(caseSensitivePattern)),
+    ...Array.from(text.matchAll(wordAndArabicPattern)),
+  ];
+  matches.sort((left, right) =>
+    (left.index ?? 0) - (right.index ?? 0) || right[0].length - left[0].length,
+  );
+  const selected: RegExpMatchArray[] = [];
+  let occupiedUntil = -1;
+  for (const match of matches) {
+    const start = match.index ?? 0;
+    if (start < occupiedUntil) continue;
+    selected.push(match);
+    occupiedUntil = start + match[0].length;
+  }
+  return selected.map((match) => match[0].trim());
 }
diff --git a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
index 6ecf410..7017888 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
@@ -32,7 +32,9 @@ function diagramListItems(spec: DiagramSpec): DiagramListItem[] {
   return items.map((item) => ({
     id: item.id,
     label: item.label,
-    note: spec.notes?.[item.id] ?? ('note' in item ? item.note : undefined),
+    note: spec.notes?.[item.id] ?? (
+      'note' in item && typeof item.note === 'string' ? item.note : undefined
+    ),
   }));
 }
 
diff --git a/projects/sanad/product/src/modules/academy/content-checks.ts b/projects/sanad/product/src/modules/academy/content-checks.ts
index 55083f6..4f3746a 100644
--- a/projects/sanad/product/src/modules/academy/content-checks.ts
+++ b/projects/sanad/product/src/modules/academy/content-checks.ts
@@ -50,6 +50,7 @@ type LessonLocation = {
   moduleSlug: string;
   moduleTitle: { en: string; ar: string };
   outline: CourseLessonOutline;
+  sourceFile: string;
 };
 
 type LessonPair = Partial<Record<'en' | 'ar', LessonContent>> & {
@@ -131,7 +132,10 @@ function schemaErrors(
   }
 }
 
-function categoryLessons(category: CoursesCategoryOutline): LessonLocation[] {
+function categoryLessons(
+  category: CoursesCategoryOutline,
+  sourceFile = 'courses.json',
+): LessonLocation[] {
   const output: LessonLocation[] = [];
   for (const level of category.levels) {
     for (const courseModule of level.modules) {
@@ -142,6 +146,7 @@ function categoryLessons(category: CoursesCategoryOutline): LessonLocation[] {
           moduleSlug: courseModule.slug,
           moduleTitle: courseModule.title,
           outline: lesson,
+          sourceFile,
         });
       }
     }
@@ -178,8 +183,44 @@ function escapeRegExp(value: string): string {
   return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
 }
 
+function normalizedWords(text: string): string[] {
+  return text
+    .normalize('NFKC')
+    .toLocaleLowerCase()
+    .replace(/[\u0640\p{M}]+/gu, '')
+    .split(/[^\p{L}\p{N}]+/u)
+    .filter(Boolean);
+}
+
+function arabicWordMatches(word: string, expected: string): boolean {
+  if (word === expected) return true;
+  let candidate = word;
+  // Arabic conjunctions and prepositions attach to a word, as does the
+  // definite article. Strip only those prefixes, never arbitrary letters.
+  for (let count = 0; count < 3; count += 1) {
+    const prefix = ['ال', 'و', 'ف', 'ب', 'ل'].find((item) =>
+      candidate.startsWith(item) && candidate.length > item.length,
+    );
+    if (!prefix) break;
+    candidate = candidate.slice(prefix.length);
+    if (candidate === expected) return true;
+  }
+  return false;
+}
+
 function containsPhrase(text: string, phrase: string): boolean {
   if (!phrase.trim()) return false;
+  if (/[\u0600-\u06ff]/u.test(phrase)) {
+    const expectedWords = normalizedWords(phrase);
+    const textWords = normalizedWords(text);
+    if (expectedWords.length === 0) return false;
+    return textWords.some((_, start) =>
+      expectedWords.every((expected, offset) => {
+        const word = textWords[start + offset];
+        return word !== undefined && arabicWordMatches(word, expected);
+      }),
+    );
+  }
   const escaped = escapeRegExp(phrase.trim().toLocaleLowerCase());
   if (/^[\p{L}\p{N} ]+$/u.test(phrase) && /^[a-z0-9 ]+$/i.test(phrase)) {
     return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i').test(text);
@@ -268,20 +309,40 @@ function checkSyllabusFile(
   return parsed.data;
 }
 
-function checkPrerequisites(outline: CoursesFile, file: string, issues: AcademyContentIssue[]): void {
+function checkPrerequisites(
+  outline: CoursesFile,
+  file: string,
+  issues: AcademyContentIssue[],
+  sourceByField: ReadonlyMap<string, string> = new Map(),
+): void {
   const locations = new Map<string, LessonLocation>();
-  const moduleFields = new Map<string, string>();
+  const moduleFields = new Map<string, { field: string; sourceFile: string }>();
   for (const category of outline.categories) {
+    const categorySource = sourceByField.get(category.slug) ?? 'courses.json';
     for (const level of category.levels) {
       for (const courseModule of level.modules) {
-        const previousField = moduleFields.get(courseModule.slug);
-        if (previousField) error(issues, file, `Duplicate module slug "${courseModule.slug}" in fields "${previousField}" and "${category.slug}".`, { field: category.slug });
-        moduleFields.set(courseModule.slug, category.slug);
+        const previous = moduleFields.get(courseModule.slug);
+        if (previous) {
+          error(
+            issues,
+            `${previous.sourceFile} + ${categorySource}`,
+            `Duplicate module slug "${courseModule.slug}" in fields "${previous.field}" and "${category.slug}" (${previous.sourceFile} and ${categorySource}).`,
+            { field: category.slug },
+          );
+        }
+        moduleFields.set(courseModule.slug, { field: category.slug, sourceFile: categorySource });
       }
     }
-    for (const location of categoryLessons(category)) {
+    for (const location of categoryLessons(category, categorySource)) {
       const previous = locations.get(location.outline.slug);
-      if (previous) error(issues, file, `Duplicate lesson slug "${location.outline.slug}" in fields "${previous.field}" and "${location.field}".`, { field: location.field, slug: location.outline.slug });
+      if (previous) {
+        error(
+          issues,
+          `${previous.sourceFile} + ${location.sourceFile}`,
+          `Duplicate lesson slug "${location.outline.slug}" in fields "${previous.field}" and "${location.field}" (${previous.sourceFile} and ${location.sourceFile}).`,
+          { field: location.field, slug: location.outline.slug },
+        );
+      }
       locations.set(location.outline.slug, location);
     }
   }
@@ -442,7 +503,11 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
       knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
     }
   }
+  const globalEffective: CoursesFile = { version: base.version, categories: [...base.categories] };
   const effective: CoursesFile = { version: base.version, categories: [] };
+  const sourceByField = new Map<string, string>(
+    base.categories.map((category): [string, string] => [category.slug, 'courses.json']),
+  );
   const syllabusDir = path.join(dir, 'syllabus');
   const syllabusFiles = jsonFiles(syllabusDir).filter((file) => path.dirname(file) === syllabusDir);
   for (const category of base.categories) {
@@ -451,7 +516,6 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
   }
   for (const syllabusFile of syllabusFiles) {
     const field = path.basename(syllabusFile, '.json');
-    if (options.field && field !== options.field) continue;
     const relative = path.relative(dir, syllabusFile).split(path.sep).join('/');
     let raw: unknown;
     try { raw = readJson(syllabusFile); } catch (cause) {
@@ -469,10 +533,11 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
       error(issues, relative, `Syllabus field "${field}" is missing from content/categories.json.`, { field });
       continue;
     }
-    for (const location of categoryLessons(category)) {
+    sourceByField.set(field, relative);
+    for (const location of categoryLessons(category, relative)) {
       knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
     }
-    const replacements = new Map(categoryLessons(category).map((location) => [location.outline.slug, location]));
+    const replacements = new Map(categoryLessons(category, relative).map((location) => [location.outline.slug, location]));
     const missing: string[] = [];
     for (const old of original ? categoryLessons(original) : []) {
       const replacement = replacements.get(old.outline.slug);
@@ -482,20 +547,34 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
       }
     }
     if (missing.length > 0) error(issues, relative, `Syllabus drops existing slug(s): ${missing.join(', ')}.`, { field });
-    const index = effective.categories.findIndex((item) => item.slug === field);
-    if (index >= 0) effective.categories[index] = selectedCategory(category, options);
-    else effective.categories.push(selectedCategory(category, options));
+    const globalIndex = globalEffective.categories.findIndex((item) => item.slug === field);
+    if (globalIndex >= 0) globalEffective.categories[globalIndex] = category;
+    else globalEffective.categories.push(category);
+    if (!options.field || field === options.field) {
+      const index = effective.categories.findIndex((item) => item.slug === field);
+      if (index >= 0) effective.categories[index] = selectedCategory(category, options);
+      else effective.categories.push(selectedCategory(category, options));
+    }
   }
 
-  checkPrerequisites(effective, options.field ? `syllabus/${options.field}.json` : 'courses.json + syllabus', issues);
+  // Slugs and prerequisites are global invariants, including during a
+  // single-field run: a later database load must not discover a cross-field
+  // collision that the filtered check hid.
+  checkPrerequisites(
+    globalEffective,
+    options.field ? `syllabus/${options.field}.json` : 'courses.json + syllabus',
+    issues,
+    sourceByField,
+  );
   if (options.field && !effective.categories.some((category) => category.slug === options.field)) {
     error(issues, options.field, `Unknown field "${options.field}".`);
   }
 
   const locations = new Map<string, LessonLocation>();
   for (const category of effective.categories) {
-    for (const location of categoryLessons(category)) locations.set(location.outline.slug, location);
-    for (const location of categoryLessons(category)) {
+    const sourceFile = sourceByField.get(category.slug) ?? 'courses.json';
+    for (const location of categoryLessons(category, sourceFile)) locations.set(location.outline.slug, location);
+    for (const location of categoryLessons(category, sourceFile)) {
       if (location.level < 3) continue;
       const rule = danger.fields[location.field];
       if (!rule) continue;
@@ -503,7 +582,7 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
       const texts = [location.outline.title.en, location.outline.title.ar, ...location.outline.objectives.flatMap((item) => [item.en, item.ar])];
       for (const text of texts) {
         const hit = verbs.find((verb) => containsPhrase(text, verb));
-        if (hit) error(issues, category.slug === options.field ? `syllabus/${category.slug}.json` : 'courses.json', `Hands-on verb "${hit}" is not allowed in level ${location.level} title/objectives for dangerous field "${location.field}".`, { field: location.field, slug: location.outline.slug, level: location.level });
+        if (hit) error(issues, location.sourceFile, `Hands-on verb "${hit}" is not allowed in level ${location.level} title/objectives for dangerous field "${location.field}".`, { field: location.field, slug: location.outline.slug, level: location.level });
       }
     }
   }
@@ -520,19 +599,19 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
     const slug = match[1];
     const locale = match[2] as 'en' | 'ar';
     const location = locations.get(slug);
+    const folder = path.basename(path.dirname(filePath));
     if (!location) {
       const known = knownSlugs.get(slug);
-      if (
-        known &&
-        ((options.field && known.field !== options.field) ||
-          (options.levels && !options.levels.includes(known.level)))
-      ) {
+      if (known && options.field && known.field !== options.field) {
+        if (folder === options.field) {
+          error(issues, relative, `Lesson belongs in "${known.field}" folder, found "${folder}".`, { field: known.field, slug });
+        }
         continue;
       }
+      if (known && options.levels && !options.levels.includes(known.level)) continue;
       error(issues, relative, `Lesson slug "${slug}" is not in the selected syllabus.`, { slug });
       continue;
     }
-    const folder = path.basename(path.dirname(filePath));
     if (folder !== location.field) error(issues, relative, `Lesson belongs in "${location.field}" folder, found "${folder}".`, { field: location.field, slug });
     const pair = pairs.get(slug) ?? {};
     if (pair[locale]) error(issues, relative, `Duplicate ${locale} lesson file for "${slug}".`, { field: location.field, slug });
diff --git a/projects/sanad/product/tests/unit/academy/content.test.ts b/projects/sanad/product/tests/unit/academy/content.test.ts
index dcc5ae2..e3e8fd0 100644
--- a/projects/sanad/product/tests/unit/academy/content.test.ts
+++ b/projects/sanad/product/tests/unit/academy/content.test.ts
@@ -95,7 +95,10 @@ describe('academy content checks', () => {
             lessons: Array.from({ length: lessonCount }, (__, lessonIndex) => ({
               ...template,
               slug: `fixture-solar-${levelNumber}-${moduleIndex}-${lessonIndex}`,
-              title: { en: `Solar awareness topic ${levelNumber} ${moduleIndex} ${lessonIndex}`, ar: `موضوع شمسي ${levelNumber} ${moduleIndex} ${lessonIndex}` },
+              title: {
+                en: `Solar ${['foundations', 'applications', 'analysis', 'stewardship'][levelNumber - 1]} ${['collection', 'conversion', 'storage'][moduleIndex]} ${['assessment', 'components', 'planning', 'records'][lessonIndex]}`,
+                ar: `الطاقة الشمسية ${['للمبتدئين', 'للتطبيقات', 'للتحليل', 'للإشراف'][levelNumber - 1]} في ${['الجمع', 'التحويل', 'التخزين'][moduleIndex]}: ${['التقييم', 'المكونات', 'التخطيط', 'السجلات'][lessonIndex]}`,
+              },
               requires: [],
             })),
           };
@@ -114,6 +117,95 @@ describe('academy content checks', () => {
     }
   });
 
+  it('catches lesson and module slug clashes across fields even with a field filter', () => {
+    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
+    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-cross-field-'));
+    try {
+      fs.cpSync(fixtureRoot, dir, { recursive: true });
+      const base = readJson<CoursesFile>(path.join(dir, 'courses.json'));
+      const automotive = structuredClone(base.categories[0]!);
+      automotive.slug = 'automotive';
+      writeJson(path.join(dir, 'categories.json'), [{ slug: 'plumbing' }, { slug: 'automotive' }]);
+      writeJson(path.join(dir, 'syllabus', 'automotive.json'), { version: 2, categories: [automotive] });
+      const result = checkAcademyContent(dir, { field: 'plumbing' });
+      const lessonIssue = result.issues.find((issue) => /Duplicate lesson slug/i.test(issue.reason));
+      const moduleIssue = result.issues.find((issue) => /Duplicate module slug/i.test(issue.reason));
+      expect(lessonIssue?.file).toContain('courses.json');
+      expect(lessonIssue?.file).toContain('syllabus/automotive.json');
+      expect(lessonIssue?.reason).toContain('courses.json');
+      expect(lessonIssue?.reason).toContain('syllabus/automotive.json');
+      expect(moduleIssue?.file).toContain('syllabus/automotive.json');
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+
+  it('matches Arabic danger verbs as whole words, including real violations', () => {
+    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
+    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-arabic-danger-'));
+    try {
+      fs.cpSync(fixtureRoot, dir, { recursive: true });
+      writeJson(path.join(dir, 'dangerous-topics.json'), {
+        version: 1,
+        fields: {},
+        modules: [{
+          id: 'pesticides',
+          titleWords: { en: ['pesticides'], ar: ['مبيدات'] },
+          verbs: { en: ['spray'], ar: ['رش', 'فك', 'المس', 'ازل', 'طبق'] },
+        }],
+      });
+      editCourses(dir, (courses) => {
+        courses.categories[0]!.levels[0]!.modules[0]!.title.ar = 'التعامل مع مبيدات الآفات';
+      });
+      editLesson(dir, 'ar', (lesson) => {
+        lesson.exercise.title = 'قراءة إرشادات الملصق';
+        lesson.exercise.steps = [
+          'اقرأ إرشادات الملصق ولاحظ المسافة بين المنازل.',
+          'اشرح فكرة الطبقة وطريقة التطبيق دون تنفيذ.',
+        ];
+        lesson.exercise.doneWhen = 'تستطيع تلخيص إرشادات الملصق بوضوح.';
+        lesson.exercise.safety = ['راجع إرشادات السلامة قبل أي نشاط.'];
+      });
+      const ordinary = checkAcademyContent(dir);
+      expect(ordinary.issues.some((issue) => /dangerous field\/module exercise/i.test(issue.reason))).toBe(false);
+
+      editLesson(dir, 'ar', (lesson) => { lesson.exercise.steps[0] = 'رش المبيد وفق إرشادات الملصق.'; });
+      const violation = checkAcademyContent(dir);
+      expect(violation.issues.some((issue) => /Hands-on verb "رش"/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+
+  it('does not mark ordinary module titles dangerous through ambiguous words', () => {
+    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
+    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-danger-titles-'));
+    try {
+      fs.cpSync(fixtureRoot, dir, { recursive: true });
+      fs.copyFileSync(
+        path.join(process.cwd(), 'content', 'academy', 'dangerous-topics.json'),
+        path.join(dir, 'dangerous-topics.json'),
+      );
+      for (const title of [
+        { en: 'Files and surface preparation', ar: 'المبرد وتجهيز السطح' },
+        { en: 'Stands and cutters', ar: 'حامل وقاطع' },
+        { en: 'Hybrid seed care', ar: 'البذور الهجينة' },
+      ]) {
+        editCourses(dir, (courses) => { courses.categories[0]!.levels[0]!.modules[0]!.title = title; });
+        expect(checkAcademyContent(dir).lessons[0]!.dangerous).toBe(false);
+      }
+      editCourses(dir, (courses) => {
+        courses.categories[0]!.levels[0]!.modules[0]!.title = {
+          en: 'Hybrid vehicle high-voltage systems',
+          ar: 'أنظمة الجهد العالي في السيارات',
+        };
+      });
+      expect(checkAcademyContent(dir).lessons[0]!.dangerous).toBe(true);
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+
   const cases: Array<{
     name: string;
     expected: RegExp;
diff --git a/projects/sanad/product/tests/unit/academy/kit.test.ts b/projects/sanad/product/tests/unit/academy/kit.test.ts
index adb6ab8..0a11eaf 100644
--- a/projects/sanad/product/tests/unit/academy/kit.test.ts
+++ b/projects/sanad/product/tests/unit/academy/kit.test.ts
@@ -97,6 +97,14 @@ describe('lesson kit primitives', () => {
     expect(diagramSpecSchema.safeParse({ ...flow, edges: [{ from: 'a', to: 'missing', kind: 'water' }] }).success).toBe(false);
     expect(diagramSpecSchema.safeParse({ ...flow, notes: { missing: 'Unknown' } }).success).toBe(false);
     expect(diagramSpecSchema.safeParse({ ...flow, nodes: [flow.nodes[0], flow.nodes[0]] }).success).toBe(false);
+    expect(diagramSpecSchema.safeParse({
+      type: 'sequence',
+      boxes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
+    }).success).toBe(false);
+    expect(diagramSpecSchema.safeParse({
+      type: 'sequence',
+      boxes: Array.from({ length: 7 }, (_, index) => ({ id: `b${index}`, label: `Box ${index}` })),
+    }).success).toBe(false);
   });
 
   it('finds technical claims in Latin and Arabic-Indic digits, not ordinary counts', () => {
@@ -106,6 +114,32 @@ describe('lesson kit primitives', () => {
     expect(claimsLite('2 people and 3 steps')).toEqual([]);
   });
 
+  it('finds spelled-out units and Arabic endings without single-letter false hits', () => {
+    const examples = [
+      '230 volts',
+      '13 amps',
+      '2 amperes',
+      '1500 watts',
+      '3 kilowatts',
+      '100 ohms',
+      '2 bars',
+      '20 degrees Celsius',
+      '18 degrees',
+      '45 newton metres',
+      '5 litres',
+      '4 milliliters',
+      '٢٢٠ فولتاً',
+      '٣ درجات',
+      '٥ لترات',
+    ];
+    for (const example of examples) expect(claimsLite(example)).toHaveLength(1);
+    expect(claimsLite('Take 2 a day')).toEqual([]);
+    expect(claimsLite('Inspect 3 V-belts')).toEqual([]);
+    expect(claimsLite('A 12 v supply')).toEqual([]);
+    expect(claimsLite('Use 5 ml/L')).toEqual(['5 ml/L']);
+    expect(claimsLite('2 people and 3 steps')).toEqual([]);
+  });
+
   it('produces the same review sample twice, including two Arabic lessons', () => {
     const lessons = Array.from({ length: 14 }, (_, index) => ({
       field: index % 3 === 0 ? 'electrical' : 'plumbing',
````
