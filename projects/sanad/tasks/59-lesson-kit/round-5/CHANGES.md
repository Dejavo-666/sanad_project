# What git recorded, round 5

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `5f35156`

## Files changed by this task so far

```
 projects/sanad/product/content/academy/courses.json                         |   4 +-
 projects/sanad/product/content/academy/dangerous-topics.json                | 111 ++++++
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
 projects/sanad/product/messages/ar/academy.json                             |   5 +
 projects/sanad/product/messages/en/academy.json                             |   5 +
 projects/sanad/product/scripts/academy/check.ts                             |  40 +++
 projects/sanad/product/src/lib/claims-lite.ts                               | 146 ++++++++
 projects/sanad/product/src/lib/diagram-spec.ts                              | 230 ++++++++++++
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |  52 ++-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   4 +-
 projects/sanad/product/src/modules/academy/content-checks.ts                | 675 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/diagram-list.ts                  |  49 +++
 projects/sanad/product/src/modules/academy/loader.ts                        | 122 ++++++-
 projects/sanad/product/src/modules/academy/quiz.ts                          |   2 +
 projects/sanad/product/src/modules/academy/sample.ts                        |  67 ++++
 projects/sanad/product/src/modules/academy/types.ts                         |  29 +-
 projects/sanad/product/tests/e2e/academy.spec.ts                            |  49 +++
 projects/sanad/product/tests/fixtures/academy/good/courses.json             |  33 ++
 projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json    |   5 +
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json  | 108 ++++++
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json  | 116 +++++++
 projects/sanad/product/tests/unit/academy/content.test.ts                   | 644 +++++++++++++++++++---------------
 projects/sanad/product/tests/unit/academy/kit.test.ts                       | 364 +++++++++++++++++++
 42 files changed, 3264 insertions(+), 380 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/courses.json b/projects/sanad/product/content/academy/courses.json
index 89b6737..2020fbd 100644
--- a/projects/sanad/product/content/academy/courses.json
+++ b/projects/sanad/product/content/academy/courses.json
@@ -2187,8 +2187,8 @@
                 {
                   "slug": "elec-cable-zones-drilling",
                   "title": {
-                    "en": "Avoiding Hidden Cables Before Drilling Into Walls",
-                    "ar": "تجنب الأسلاك المخفية قبل الحفر في الجدران"
+                    "en": "Where Hidden Cables Run Inside Walls",
+                    "ar": "أين تمر الأسلاك المخفية داخل الجدران"
                   },
                   "objectives": [
                     {
diff --git a/projects/sanad/product/content/academy/dangerous-topics.json b/projects/sanad/product/content/academy/dangerous-topics.json
index 06c79ff..6b8ace2 100644
--- a/projects/sanad/product/content/academy/dangerous-topics.json
+++ b/projects/sanad/product/content/academy/dangerous-topics.json
@@ -3,63 +3,75 @@
   "fields": {
     "electrical": {
       "verbs": {
-        "en": ["install", "wire", "rewire", "repair", "replace", "connect", "disconnect", "remove", "open", "splice", "terminate", "test live", "work on", "drill", "bypass"],
-        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "أصلح", "يصلح", "استبدل", "افتح", "اعزل", "اختبر", "ثقب", "احفر", "تجاوز"]
+        "en": ["install", "installing", "wire", "rewire", "rewiring", "repair", "repairing", "replace", "replacing", "connect", "connecting", "disconnect", "disconnecting", "remove", "removing", "open", "splice", "splicing", "terminate", "terminating", "test live", "testing live", "work on", "working on", "drill", "drilling", "bypass", "bypassing"],
+        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "وفك", "بفك", "أصلح", "يصلح", "استبدل", "افتح", "اعزل", "اختبر", "ثقب", "احفر", "تجاوز"]
       }
     },
     "solar": {
       "verbs": {
-        "en": ["install", "wire", "rewire", "repair", "replace", "connect", "disconnect", "remove", "open", "splice", "terminate", "test live", "work on", "climb", "lift", "drill", "bypass"],
-        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "أصلح", "يصلح", "استبدل", "افتح", "اعزل", "اختبر", "تسلق", "ارفع", "احفر", "تجاوز"]
+        "en": ["install", "installing", "wire", "rewire", "rewiring", "repair", "repairing", "replace", "replacing", "connect", "connecting", "disconnect", "disconnecting", "remove", "removing", "open", "splice", "splicing", "terminate", "terminating", "test live", "testing live", "work on", "working on", "climb", "climbing", "lift", "lifting", "drill", "drilling", "bypass", "bypassing"],
+        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "وفك", "بفك", "أصلح", "يصلح", "استبدل", "افتح", "اعزل", "اختبر", "تسلق", "ارفع", "احفر", "تجاوز"]
       }
     }
   },
   "modules": [
     {
       "id": "gas",
-      "titleWords": { "en": ["gas", "combustion"], "ar": ["غاز", "احتراق"] },
+      "titleWords": { "en": ["gas", "combustion appliance", "combustion appliances", "flue", "flues"], "ar": ["غاز", "أجهزة الاحتراق"] },
       "verbs": {
-        "en": ["install", "repair", "replace", "connect", "disconnect", "remove", "open", "adjust", "service", "light", "test for leaks", "work on"],
-        "ar": ["ركّب", "يركب", "أصلح", "يصلح", "استبدل", "صِل", "افصل", "فك", "افتح", "اضبط", "صيانة", "أشعل", "اختبر", "افحص تسرب"]
+        "en": ["install", "installing", "repair", "repairing", "replace", "replacing", "connect", "connecting", "disconnect", "disconnecting", "remove", "removing", "open", "adjust", "adjusting", "service", "servicing", "ignite", "igniting", "relight", "relighting", "light the pilot", "lighting the pilot", "light the burner", "lighting the burner", "test for leaks", "testing for leaks", "work on", "working on"],
+        "ar": ["ركّب", "يركب", "أصلح", "يصلح", "استبدل", "صِل", "افصل", "فك", "وفك", "بفك", "افتح", "اضبط", "صيانة", "أشعل", "اختبر", "افحص تسرب"]
       }
     },
     {
       "id": "mains-electricity",
-      "titleWords": { "en": ["mains", "electrical wiring", "breaker panel", "distribution board"], "ar": ["كهرباء", "تمديدات كهربائية", "لوحة التوزيع", "قاطع كهربائي", "القواطع الكهربائية"] },
+      "titleWords": {
+        "en": ["mains electricity", "mains power", "mains voltage", "mains wiring", "electrical wiring", "household wiring", "fixed wiring", "breaker panel", "distribution board", "consumer unit", "fuse box", "circuit breaker", "circuit breakers"],
+        "ar": ["كهرباء المنزل", "الكهرباء المنزلية", "كهرباء الشبكة", "تمديدات كهربائية", "لوحة التوزيع", "لوحة الكهرباء", "قاطع كهربائي", "القواطع الكهربائية"]
+      },
       "verbs": {
-        "en": ["install", "wire", "rewire", "repair", "replace", "connect", "disconnect", "remove", "open", "splice", "terminate", "test live", "work on"],
-        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "أصلح", "يصلح", "استبدل", "افتح", "اختبر", "اعزل"]
+        "en": ["install", "installing", "wire", "rewire", "rewiring", "repair", "repairing", "replace", "replacing", "connect", "connecting", "disconnect", "disconnecting", "remove", "removing", "open", "splice", "splicing", "terminate", "terminating", "test live", "testing live", "work on", "working on"],
+        "ar": ["ركّب", "يركب", "صِل", "افصل", "فك", "وفك", "بفك", "أصلح", "يصلح", "استبدل", "افتح", "اختبر", "اعزل"]
       }
     },
     {
       "id": "welding",
-      "titleWords": { "en": ["welding", "welder"], "ar": ["لحام"] },
+      "titleWords": { "en": ["welding", "welder", "welders"], "ar": ["لحام"] },
       "verbs": {
-        "en": ["weld", "strike an arc", "cut", "grind", "braze", "solder", "operate"],
+        "en": ["weld", "strike an arc", "striking an arc", "cut", "cutting", "grind", "grinding", "braze", "brazing", "solder", "soldering", "operate"],
         "ar": ["الحم", "يلحم", "اقطع", "اجلخ", "شغّل"]
       }
     },
     {
       "id": "heights-scaffolding",
-      "titleWords": { "en": ["height", "heights", "scaffold", "scaffolding", "roof work"], "ar": ["ارتفاع", "سقالة", "سقالات", "العمل على الأسطح", "العمل على السطح", "أعمال الأسطح"] },
+      "titleWords": {
+        "en": ["heights", "working at height", "work at height", "scaffold", "scaffolds", "scaffolding", "ladder", "ladders", "roof work", "roofing"],
+        "ar": ["العمل على ارتفاع", "العمل على ارتفاعات", "الأماكن المرتفعة", "سقالة", "سقالات", "العمل على الأسطح", "العمل على السطح", "أعمال الأسطح"]
+      },
       "verbs": {
-        "en": ["climb", "erect", "dismantle", "lift", "work at height", "stand on", "jump"],
-        "ar": ["تسلق", "اركب", "فك", "ارفع", "اعمل على ارتفاع", "قف على", "اقفز"]
+        "en": ["climb", "climbing", "erect", "erecting", "dismantle", "dismantling", "lift", "lifting", "work at height", "working at height", "stand on", "standing on", "jump", "jumping"],
+        "ar": ["تسلق", "اركب", "فك", "وفك", "بفك", "ارفع", "اعمل على ارتفاع", "قف على", "اقفز"]
       }
     },
     {
       "id": "structural-work",
-      "titleWords": { "en": ["structural", "load-bearing", "foundation"], "ar": ["إنشائي", "انشائي", "جدار حامل", "جدران حاملة", "الأحمال الإنشائية", "أساسات", "اساسات"] },
+      "titleWords": {
+        "en": ["structural", "load-bearing", "building foundations", "foundation work", "footings"],
+        "ar": ["إنشائي", "انشائي", "جدار حامل", "جدران حاملة", "الأحمال الإنشائية", "أساسات", "اساسات"]
+      },
       "verbs": {
-        "en": ["demolish", "cut", "drill", "remove", "alter", "reinforce", "underpin", "build"],
+        "en": ["demolish", "demolishing", "cut", "cutting", "drill", "drilling", "remove", "removing", "alter", "altering", "reinforce", "reinforcing", "underpin", "underpinning", "build"],
         "ar": ["اهدم", "اقطع", "احفر", "أزل", "ازل", "عدّل", "عدل", "عزز", "ابن"]
       }
     },
     {
       "id": "vehicle-lifting",
-      "titleWords": { "en": ["vehicle lifting", "jacking", "axle stands"], "ar": ["رفع السيارة", "رفع المركبة", "رافعة", "حوامل المحور"] },
+      "titleWords": {
+        "en": ["vehicle lifting", "lifting a vehicle", "lifting the vehicle", "lifting a car", "jacking", "jack stands", "axle stands", "car lift", "vehicle lift"],
+        "ar": ["رفع السيارة", "رفع المركبة", "رافعة", "حوامل المحور"]
+      },
       "verbs": {
-        "en": ["lift", "jack", "crawl under", "work underneath", "support the vehicle"],
+        "en": ["lift", "lifting", "jack", "jacking", "crawl under", "crawling under", "work underneath", "working underneath", "support the vehicle"],
         "ar": ["ارفع", "ارفع السيارة", "انزل تحت", "اعمل أسفل", "اعمل تحت", "ادعم المركبة"]
       }
     },
@@ -67,32 +79,32 @@
       "id": "airbags",
       "titleWords": { "en": ["airbag", "airbags", "supplemental restraint", "srs"], "ar": ["وسادة هوائية", "وسائد هوائية", "التقييد التكميلي"] },
       "verbs": {
-        "en": ["disconnect", "remove", "open", "probe", "deploy", "replace", "repair", "work on"],
-        "ar": ["افصل", "فك", "افتح", "افحص بالمجس", "انشر", "استبدل", "أصلح", "يصلح"]
+        "en": ["disconnect", "disconnecting", "remove", "removing", "open", "probe", "probing", "deploy", "deploying", "replace", "replacing", "repair", "repairing", "work on", "working on"],
+        "ar": ["افصل", "فك", "وفك", "بفك", "افتح", "افحص بالمجس", "انشر", "استبدل", "أصلح", "يصلح"]
       }
     },
     {
       "id": "high-voltage-hybrids",
-      "titleWords": { "en": ["high-voltage", "high voltage", "hybrid vehicle", "hybrid vehicles", "hybrid system", "hybrid systems", "electric vehicle"], "ar": ["جهد عال", "الجهد العالي", "سيارة هجينة", "سيارات هجينة", "نظام هجين", "أنظمة هجينة", "سيارة كهربائية"] },
+      "titleWords": { "en": ["high-voltage", "high voltage", "hybrid vehicle", "hybrid vehicles", "hybrid system", "hybrid systems", "electric vehicle", "electric vehicles"], "ar": ["جهد عال", "الجهد العالي", "سيارة هجينة", "سيارات هجينة", "نظام هجين", "أنظمة هجينة", "سيارة كهربائية", "سيارات كهربائية"] },
       "verbs": {
-        "en": ["disconnect", "remove", "open", "probe", "test live", "replace", "repair", "work on", "touch"],
-        "ar": ["افصل", "فك", "افتح", "اختبر", "استبدل", "أصلح", "يصلح", "المس", "لمس"]
+        "en": ["disconnect", "disconnecting", "remove", "removing", "open", "probe", "probing", "test live", "testing live", "replace", "replacing", "repair", "repairing", "work on", "working on", "touch", "touching"],
+        "ar": ["افصل", "فك", "وفك", "بفك", "افتح", "اختبر", "استبدل", "أصلح", "يصلح", "المس", "لمس"]
       }
     },
     {
       "id": "refrigerant",
-      "titleWords": { "en": ["refrigerant", "air conditioning", "a/c", "cooling circuit"], "ar": ["غاز التبريد", "وسيط التبريد", "تكييف", "دائرة التبريد"] },
+      "titleWords": { "en": ["refrigerant", "refrigerants", "air conditioning", "a/c", "cooling circuit"], "ar": ["غاز التبريد", "وسيط التبريد", "تكييف", "دائرة التبريد"] },
       "verbs": {
-        "en": ["charge", "recover", "vent", "open", "braze", "solder", "connect", "disconnect", "repair"],
-        "ar": ["اشحن", "عبئة", "استرجع", "فرّغ", "فرغ", "افتح", "الحم", "صِل", "افصل", "أصلح", "يصلح"]
+        "en": ["charge", "charging", "recover", "recovering", "vent", "venting", "open", "braze", "brazing", "solder", "soldering", "connect", "connecting", "disconnect", "disconnecting", "repair", "repairing"],
+        "ar": ["اشحن", "عبّئ", "استرجع", "فرّغ", "فرغ", "افتح", "الحم", "صِل", "افصل", "أصلح", "يصلح"]
       }
     },
     {
       "id": "pesticides",
-      "titleWords": { "en": ["pesticide", "pesticides", "herbicide", "insecticide", "fungicide"], "ar": ["مبيد", "مبيدات", "مبيد حشري", "مبيد فطري"] },
+      "titleWords": { "en": ["pesticide", "pesticides", "herbicide", "herbicides", "insecticide", "insecticides", "fungicide", "fungicides"], "ar": ["مبيد", "مبيدات", "مبيد حشري", "مبيد فطري"] },
       "verbs": {
-        "en": ["mix", "spray", "apply", "dilute", "fill", "handle", "broadcast"],
-        "ar": ["امزج", "خلط", "ارش", "رش", "طبق", "خفف", "املأ", "تعامل مع"]
+        "en": ["mix", "mixing", "spray", "spraying", "apply", "applying", "dilute", "diluting", "fill", "filling", "handle", "broadcast"],
+        "ar": ["امزج", "اخلط", "خلط", "ارش", "رش", "برش", "طبق", "خفف", "املأ", "تعامل مع"]
       }
     }
   ]
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
index c0b48eb..8d28215 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
@@ -78,7 +78,7 @@
     {
       "type": "text",
       "heading": "افحص خط التنقيط من المصدر إلى النقّاطة",
-      "body": "افحص الشبكة باتجاه حركة الماء نفسه لتسهل ملاحظة أي جزء مفقود أو في غير موضعه. ابدأ بالمصدر ومحبس العزل ومانع الارتداد، ثم حدد الفلتر وأي منظم للضغط. سجل ترتيبها على رسم قبل تتبع الخط الرئيسي والمشعب. ابحث عن الالتواءات والامتدادات غير المدعومة والاحتكاك والوصلات المتحركة والتربة المبللة خارج منطقة الجذور المقصودة. اترك وعاء الفلتر والأجزاء المغلقة دون تدخل ما لم يسمح إجراء المالك بذلك صراحة بعد العزل.\n\nامشِ بمحاذاة كل خط فرعي من نقطة تفرعه حتى نهايته القابلة للغسل. تأكد من اتباع الأنبوب للصف المقصود ومن وجود النقاطات قرب النباتات التي تخدمها. قارن النقاطات الأولى واللاحقة أثناء عمل النظام في ظروفه الموثقة المعتادة. قد يشير خروج جاف أو رذاذ من وصلة أو أنبوب منفصل أو بقعة أعشاب نشطة إلى سؤال مختلف؛ سجل الملاحظة دون تقرير السبب فورًا.\n\nاستخدم التربة دليلًا ثانيًا. بعد استقرار الظروف، قارن الرطوبة حول عدة مناطق جذور دون دهس النباتات أو العمل في تربة مشبعة. قد يعكس شريط جاف قرب أرض دائمة البلل نقّاطة مسدودة أو فرعًا منفصلًا أو ميلًا أو قوامًا أو مشكلة تخطيط أخرى. حدد المواضع المتأثرة على الرسم بدل الاعتماد على الذاكرة، وأبقِ المضخات والمؤقتات والوصلات الكهربائية جافة وتجنب مد الخراطيم حيث تسبب التعثر.\n\nقبل أي تنظيف أو إعادة تركيب يسمح به المالك، أغلق التغذية واتبع تعليمات المنتج لتصريف الماء المتبقي والتعامل مع الفلتر أو سدّاد النهاية. لا تحفر النقّاطة بجسم مرتجل ولا تضف جرعة كيميائية تخمينًا. أعد فقط الأجزاء التي تغطيها التعليمات ثم راقب المنافذ المحددة نفسها. قارن الملاحظات الجديدة بالسجل الأصلي واطلب مساعدة خبير عند استمرار التسرب أو تفاوت التدفق أو غموض السبب."
+      "body": "افحص الشبكة باتجاه حركة الماء نفسه لتسهل ملاحظة أي جزء مفقود أو في غير موضعه. ابدأ بالمصدر ومحبس العزل ومانع الارتداد، ثم حدد الفلتر وأي منظم للضغط. سجل ترتيبها على رسم قبل تتبع الخط الرئيسي والمشعب. ابحث عن الالتواءات والامتدادات غير المدعومة والاحتكاك والوصلات المتحركة والتربة المبللة خارج منطقة الجذور المقصودة. اترك وعاء الفلتر والأجزاء المغلقة دون تدخل ما لم يسمح إجراء المالك بذلك صراحة بعد العزل.\n\nامشِ بمحاذاة كل خط فرعي من نقطة تفرعه حتى نهايته القابلة للغسل. تأكد من اتباع الأنبوب للصف المقصود ومن وجود النقاطات قرب النباتات التي تخدمها. قارن النقاطات الأولى واللاحقة أثناء عمل النظام في ظروفه الموثقة المعتادة. قد يشير خروج جاف أو رذاذ من وصلة أو أنبوب منفصل أو بقعة أعشاب نشطة إلى سؤال مختلف؛ سجل الملاحظة دون تقرير السبب فورًا.\n\nاستخدم التربة دليلًا ثانيًا. بعد استقرار الظروف، قارن الرطوبة حول عدة مناطق جذور دون دهس النباتات أو العمل في تربة مشبعة. قد يعكس شريط جاف قرب أرض دائمة البلل نقّاطة مسدودة أو فرعًا منفصلًا أو ميلًا أو قوامًا أو مشكلة تخطيط أخرى. حدد المواضع المتأثرة على الرسم بدل الاعتماد على الذاكرة، وأبقِ المضخات والمؤقتات والوصلات الكهربائية جافة وتجنب مد الخراطيم حيث تسبب التعثر.\n\nقبل أي تنظيف أو إعادة تركيب يسمح به المالك، أغلق التغذية واتبع تعليمات المنتج لتصريف الماء المتبقي والتعامل مع الفلتر أو سدّاد النهاية. لا تُدخل جسمًا مرتجلًا في النقّاطة ولا تضف جرعة كيميائية تخمينًا. أعد فقط الأجزاء التي تغطيها التعليمات ثم راقب المنافذ المحددة نفسها. قارن الملاحظات الجديدة بالسجل الأصلي واطلب مساعدة خبير عند استمرار التسرب أو تفاوت التدفق أو غموض السبب."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
index e5bacc7..501eb36 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [1, 2, 2],
+  "objectiveBlocks": [1, 2, 6],
   "intro": "قبل أن تزرع أي محصول أو تحدّد عدد مرات الري، تحتاج إلى معرفة طبيعة التربة تحت قدميك. فقوام التربة—وهو المزيج الطبيعي بين حبيبات الرمل والغرين والطين—يتحكم في سرعة تسرّب المياه، ومدة بقاء الرطوبة حول الجذور، وسهولة وصول الهواء إليها. والأجمل أنك تستطيع تقدير قوام التربة بدقة عملية خلال دقائق باستخدام القليل من الماء النظيف ويديك فقط.",
   "blocks": [
     {
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
index 4e0b3dd..ee5587f 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 12,
   "recap": "",
-  "objectiveBlocks": [1, 2, 2],
+  "objectiveBlocks": [1, 2, 6],
   "intro": "Before planting a crop or planning how often to irrigate, you need to know what kind of soil sits under your boots. Soil texture—the natural mix of sand, silt, and clay particles—controls how quickly water soaks in, how long moisture stays near plant roots, and how easily air reaches those roots. Best of all, you can judge soil texture reliably in minutes using nothing more than clean water and your own hands.",
   "blocks": [
     {
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
index d600e32..d2863ac 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
@@ -65,7 +65,7 @@
     {
       "type": "text",
       "heading": "اجعل العزل ظاهرًا وقابلًا للتحقق",
-      "body": "ينبغي أن يترك روتين العزل دليلًا يفهمه أي شخص بنظرة. ابدأ بتحكم الجهاز المعتاد حتى تتوقف الحركة كما صُمم، ثم افصل القابس من جسمه وضعه بجانب الجهاز. أبقِ أطرافه ظاهرة والسلك مرتبًا حتى لا يظن أحد أن الجهاز جاهز للاستخدام. وإذا لم يكن للجهاز قابس قابل للفصل، فتوقف عند مفتاح العزل الخارجي واترك الوصول الداخلي لفني مؤهل.\n\nتعامل مع كل مصدر طاقة يذكره الكتيّب لا مع الكهرباء فقط. أغلق تغذية المياه المتاحة للمالك عندما تطلب التعليمات ذلك، واستعد للماء المتبقي داخل خرطوم أو حوض. تعد أجهزة الغاز ودوائر التبريد المغلقة حدًا لا مهمة عزل اعتيادية. اترك الأسطح الساخنة والأجزاء المتحركة حتى تستقر طبيعيًا، ولا تسرّع التبريد بالماء ولا توقف مروحة بيدك. قد تبقى طاقة كهربائية مخزنة في بعض الأجهزة بعد الفصل، لذلك تحدد وثائق الطراز إن كان فتح أي غطاء مناسبًا للمالك.\n\nاضبط مكان العمل بعناية كما تضبط الجهاز. جفف يديك والأرضية وأبعد الأسلاك عن الماء واحمِ من الحواف الحادة، وأخبر أفراد المنزل بعدم إعادة التوصيل. القابس المفصول والمخفي خلف الأثاث ليس تحذيرًا موثوقًا. وإذا اضطررت لمغادرة المكان، فأبقِ الجهاز والقابس ظاهرين أو امنع الوصول إليهما تمامًا.\n\nقبل إعادة الاستخدام، راجع كل جزء متاح للمالك حركته وتأكد من عودة الواقيات والأغطية والخراطيم ومنطقة العمل إلى حالتها الموثقة. أعد التوصيل بعد استقرار الجهاز وجفافه، ثم راقب التشغيل المعتاد دون تجاوز أي تحكم. سجل أي علامة غير طبيعية تبقى. يجعل هذا الروتين العزل حالة قابلة للفحص بدل افتراض مبني على شاشة مظلمة أو محرك صامت."
+      "body": "ينبغي أن يترك روتين العزل دليلًا يفهمه أي شخص بنظرة. ابدأ بتحكم الجهاز المعتاد حتى تتوقف الحركة كما صُمم، ثم افصل القابس من جسمه وضعه بجانب الجهاز. أبقِ أطرافه ظاهرة والسلك مرتبًا حتى لا يظن أحد أن الجهاز جاهز للاستخدام. وإذا لم يكن للجهاز قابس قابل للفصل، فتوقف عند مفتاح العزل الخارجي واترك الوصول الداخلي لفني مؤهل.\n\nتعامل مع كل مصدر طاقة يذكره الكتيّب لا مع الكهرباء فقط. أغلق تغذية المياه المتاحة للمالك عندما تطلب التعليمات ذلك، واستعد للماء المتبقي داخل خرطوم أو حوض. تعد أجهزة الغاز ودوائر التبريد المغلقة حدًا لا مهمة عزل اعتيادية. اترك الأسطح الساخنة والأجزاء المتحركة حتى تستقر طبيعيًا، ولا تسرّع التبريد بالماء ولا توقف مروحة بيدك. قد تبقى طاقة كهربائية مخزنة في بعض الأجهزة بعد الفصل، لذلك تحدد وثائق الطراز إن كان فتح أي غطاء مناسبًا للمالك.\n\nاضبط مكان العمل بعناية كما تضبط الجهاز. جفف يديك والأرضية وأبعد الأسلاك عن الماء واحمِ يديك من الحواف الحادة، وأخبر أفراد المنزل بعدم إعادة التوصيل. القابس المفصول والمخفي خلف الأثاث ليس تحذيرًا موثوقًا. وإذا اضطررت لمغادرة المكان، فأبقِ الجهاز والقابس ظاهرين أو امنع الوصول إليهما تمامًا.\n\nقبل إعادة الاستخدام، تحقق من كل جزء حرّكته مما يُسمح للمالك بالوصول إليه، وتأكد من عودة الواقيات والأغطية والخراطيم ومنطقة العمل إلى حالتها الموثقة. أعد التوصيل بعد استقرار الجهاز وجفافه، ثم راقب التشغيل المعتاد دون تجاوز أي تحكم. سجل أي علامة غير طبيعية تبقى. يجعل هذا الروتين العزل حالة قابلة للفحص بدل افتراض مبني على شاشة مظلمة أو محرك صامت."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
index 4a24c49..43c3a42 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
@@ -67,7 +67,7 @@
     {
       "type": "text",
       "heading": "فرّق بين نقاط فحص المالك ومجموعات المختصين",
-      "body": "استخدم كتيّب المالك لرسم حد واضح للفحص الاعتيادي. ابدأ برسم حجرة المحرك وحدد فقط الخزانات والأغطية والمؤشرات والعلب التي يسمح الكتيّب صراحة للمالك بفحصها. قارن كل رمز بالسيارة والمحرك بارد. تساعد الخزانات شبه الشفافة والأغطية الموسومة على التعرف، لكن شكلها وحده لا يثبت نوع السائل أو إمكانية فتحها.\n\nاربط بعد ذلك هذه المعالم بالأنظمة الأكبر. يقود مجاري الهواء إلى سحب المحرك، وتنتمي أجزاء سائل التبريد إلى التحكم بالحرارة، وتدعم البطارية وعلبة الفيوزات الدوائر الكهربائية، بينما ينتمي خزان سائل المكابح إلى نظام هيدروليكي مغلق. تمنع هذه النظرة التعامل مع الأجزاء المتشابهة كأنها قابلة للتبادل، وتساعدك على وصف العلامة بموقعها ووظيفتها دون تقرير القطعة المعطلة.\n\nاكتب قائمة بما يبقى خارج فحص المالك. تحتاج معدات الجهد العالي البرتقالية والوسائد الهوائية وأجزاء التبريد والدعامات الإنشائية والعمل أسفل سيارة مرفوعة إلى إجراءات مختصين. سهولة الوصول إلى غطاء أو موصل لا تجعله نقطة فحص للمالك. وإذا كان الكتيّب مفقودًا أو رسمه لا يطابق السيارة، فاترك الجزء غير محدد واحصل على الوثيقة الصحيحة بدل الاعتماد على صورة عامة لحجرة محرك.\n\nاختم بسجل مكونات يمكن لشخص آخر مراجعته. اكتب الاسم الوارد في الكتيّب والرمز الظاهر والموقع بالنسبة إلى معلم ثابت وإن كان فحص المالك موثقًا. أضف صورًا واضحة للمنطقة الأوسع وللملصق دون تحريك الأسلاك أو الأغطية. سجل الحرارة الحديثة والتحذيرات وآثار السوائل منفصلة عن التعرف على الجزء. بعد إغلاق الغطاء، تأكد من عودة كل جزء متاح للمالك إلى وضعه الموثق ومن ثبات القفل. الهدف دعم الفحص الآمن التالي لا تشجيع التجربة."
+      "body": "استخدم كتيّب المالك لرسم حد واضح للفحص الاعتيادي. ابدأ برسم حجرة المحرك وحدد فقط الخزانات والأغطية والمؤشرات والعلب التي يسمح الكتيّب صراحة للمالك بفحصها. قارن كل رمز بالسيارة والمحرك بارد. تساعد الخزانات شبه الشفافة والأغطية الموسومة على التعرف، لكن شكلها وحده لا يثبت نوع السائل أو إمكانية فتحها.\n\nاربط بعد ذلك هذه المعالم بالأنظمة الأكبر. يقود مجرى الهواء إلى مدخل هواء المحرك، وتنتمي أجزاء سائل التبريد إلى التحكم بالحرارة، وتدعم البطارية وعلبة الفيوزات الدوائر الكهربائية، بينما ينتمي خزان سائل المكابح إلى نظام هيدروليكي مغلق. تمنع هذه النظرة التعامل مع الأجزاء المتشابهة كأنها قابلة للتبادل، وتساعدك على وصف العلامة بموقعها ووظيفتها دون تقرير القطعة المعطلة.\n\nاكتب قائمة بما يبقى خارج فحص المالك. تحتاج معدات الجهد العالي البرتقالية والوسائد الهوائية وأجزاء التبريد والدعامات الإنشائية والعمل أسفل سيارة مرفوعة إلى إجراءات مختصين. سهولة الوصول إلى غطاء أو موصل لا تجعله نقطة فحص للمالك. وإذا كان الكتيّب مفقودًا أو رسمه لا يطابق السيارة، فاترك الجزء غير محدد واحصل على الوثيقة الصحيحة بدل الاعتماد على صورة عامة لحجرة محرك.\n\nاختم بسجل مكونات يمكن لشخص آخر مراجعته. اكتب الاسم الوارد في الكتيّب والرمز الظاهر والموقع بالنسبة إلى معلم ثابت وإن كان فحص المالك موثقًا. أضف صورًا واضحة للمنطقة الأوسع وللملصق دون تحريك الأسلاك أو الأغطية. سجل الحرارة الحديثة والتحذيرات وآثار السوائل منفصلة عن التعرف على الجزء. بعد إغلاق الغطاء، تأكد من عودة كل جزء متاح للمالك إلى وضعه الموثق ومن ثبات القفل. الهدف دعم الفحص الآمن التالي لا تشجيع التجربة."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
index f5e60a4..0483e89 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
@@ -56,7 +56,7 @@
     {
       "type": "text",
       "heading": "أنشئ سجلًا واضحًا لتسميات الدوائر",
-      "body": "تبدأ سجلات اللوحة الجيدة بالواجهة المغلقة والتسميات الموجودة. اقرأ المفتاح الرئيسي والقواطع الفرعية وأي قاطع تسريب أرضي بالنظر، ثم انسخ أسماء الدوائر الحالية دون تغييرها لتناسب افتراضاتك. سجل التسميات الباهتة أو المكررة أو الفارغة أو الغامضة كأسئلة لكهربائي مرخّص. وجود اسم غرفة بجانب مقبض لا يثبت أن كل مقبس فيها يتبع الدائرة نفسها.\n\nأنشئ مرجعًا منفصلًا لمعدات المنزل. اذكر الأجهزة الأساسية والمعدات الطبية أو وسائل الاتصال والتبريد وغيرها من الأحمال التي تحتاج مراعاة قبل أي انقطاع مقصود. عندما تصف تعليمات المصنّع اختبار قاطع التسريب من الخارج، حذّر أفراد المنزل واتبع التعليمات حرفيًا بدل استخدام الزر للتجربة العابرة. أبقِ طريق اللوحة جافًا وخاليًا من العوائق، ولا تزع غطاءً مثبتًا بالبراغي لتحسين السجل.\n\nأضف تاريخًا لكل فصل يقوم به جهاز حماية. سجل المفتاح الخارجي الذي تحرك وما بدأ تشغيله حديثًا والأجهزة التي فُصلت وأي طقس أو رطوبة ذات صلة وهل بقي القاطع مرفوعًا بعد إعادة واحدة مسموح بها. يعني تكرار الفصل أو ظهور حرارة أو رائحة أو صوت أو تلف إنهاء المحاولات وطلب تقييم مختص. لا تستخدم السجل لتبرير تثبيت قاطع أو نسب العطل لجهاز دون دليل.\n\nراجع سجل التسميات مع من قد يحتاج المفتاح الرئيسي في طارئ. وضح الفرق بين العازل الخارجي والقواطع الفرعية والدوائر التي بقيت مجهولة، واتفق على التعامل مع المعدات الأساسية أثناء الانقطاع. اطلب من الكهربائي تصحيح الأسماء غير المؤكدة في العمل التالي ثم حدّث التاريخ. يسهّل ذلك فهم اللوحة من الخارج مع إبقاء أجهزة الحماية والموصلات المخفية ضمن حدود المختص."
+      "body": "تبدأ سجلات اللوحة الجيدة بالواجهة المغلقة والتسميات الموجودة. اقرأ المفتاح الرئيسي والقواطع الفرعية وأي قاطع تسريب أرضي بالنظر، ثم انسخ أسماء الدوائر الحالية دون تغييرها لتناسب افتراضاتك. سجل التسميات الباهتة أو المكررة أو الفارغة أو الغامضة كأسئلة لكهربائي مرخّص. وجود اسم غرفة بجانب مقبض لا يثبت أن كل مقبس فيها يتبع الدائرة نفسها.\n\nأنشئ مرجعًا منفصلًا لمعدات المنزل. اذكر الأجهزة الأساسية والمعدات الطبية أو وسائل الاتصال والتبريد وغيرها من الأحمال التي تحتاج مراعاة قبل أي انقطاع مقصود. عندما تصف تعليمات المصنّع اختبار قاطع التسريب من الخارج، حذّر أفراد المنزل واتبع التعليمات حرفيًا بدل استخدام الزر للتجربة العابرة. أبقِ طريق اللوحة جافًا وخاليًا من العوائق، ولا تنزع غطاءً مثبتًا بالبراغي لتحسين السجل.\n\nسجّل تاريخ كل مرة يفصل فيها جهاز حماية. سجل المفتاح الخارجي الذي تحرك وما بدأ تشغيله حديثًا والأجهزة التي فُصلت وأي طقس أو رطوبة ذات صلة وهل بقي القاطع مرفوعًا بعد إعادة واحدة مسموح بها. يعني تكرار الفصل أو ظهور حرارة أو رائحة أو صوت أو تلف إنهاء المحاولات وطلب تقييم مختص. لا تستخدم السجل لتبرير تثبيت قاطع أو نسب العطل لجهاز دون دليل.\n\nراجع سجل التسميات مع من قد يحتاج المفتاح الرئيسي في طارئ. وضح الفرق بين العازل الخارجي والقواطع الفرعية والدوائر التي بقيت مجهولة، واتفق على التعامل مع المعدات الأساسية أثناء الانقطاع. اطلب من الكهربائي تصحيح الأسماء غير المؤكدة في العمل التالي ثم حدّث التاريخ. يسهّل ذلك فهم اللوحة من الخارج مع إبقاء أجهزة الحماية والموصلات المخفية ضمن حدود المختص."
     },
     {
       "type": "terms",
@@ -98,7 +98,7 @@
       "سجل التسميات غير الواضحة وعلامات التحذير الظاهرة لعرضها على كهربائي مرخّص.",
       "اشرح لفرد آخر من الأسرة الملاحظات التي تستلزم الابتعاد وطلب مساعدة مختص."
     ],
-    "doneWhen": "أصبح لديك سجل ملاحظات مكتوب وتستطيع شرح حدود دور المختص دون لمس المعدات الكهربائية.",
+    "doneWhen": "أصبحت لديك قائمة مكتوبة بتسميات اللوحة مع تمييز غير الواضح منها، وتستطيع شرح العلامات التي تستدعي كهربائيًا مرخّصًا.",
     "safety": [
       "راقب بالنظر فقط ولا تدخل أدوات في المقابس ولا تلمس الموصلات المكشوفة أو التالفة.",
       "أبعد الناس عن أي ضرر ظاهر واتبع إرشادات الطوارئ عند وجود حرارة أو دخان أو شرر أو تنميل.",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
index ba28165..93cb979 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
@@ -98,7 +98,7 @@
       "Write down unclear labels and visible warning signs for a licensed electrician.",
       "Explain to another household member which observations require keeping away and seeking professional help."
     ],
-    "doneWhen": "You have a written observation record and can explain the professional boundary without touching electrical equipment.",
+    "doneWhen": "You have a written list of the panel labels, with the unclear ones marked, and can explain which signs mean calling a licensed electrician.",
     "safety": [
       "Observe by sight only and do not unscrew covers, probe outlets, or touch exposed or damaged conductors.",
       "Keep people away from apparent damage and follow emergency guidance when there is heat, smoke, sparking, or tingling.",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
index 8388631..accf9d8 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
@@ -61,7 +61,7 @@
     {
       "type": "text",
       "heading": "حوّل علامات التحذير إلى استجابة آمنة",
-      "body": "تدرّب على ربط كل تحذير كهربائي ظاهر باستجابة تزيد المسافة بدل جمع مزيد من الأدلة. يكفي السلك المشقوق أو المقبس المتغير اللون أو الأزيز المستمر أو رائحة الاحتراق أو الوخز في هيكل جهاز سببًا لإيقاف الاستخدام المعتاد. لا تلمس الجزء مجددًا لتقدير حرارته، ولا تحرك القابس لترى تغير الصوت، ولا تزع غطاءً لتحديد العطل. قيمة التحذير أنه ينهي النشاط لا أنه يدعو إلى تجربة أقرب.\n\nراعِ الظروف المحيطة عند إبعاد الناس. قد تجعل الرطوبة أو الحوض المعدني أو الأقدام الحافية أو الممر المزدحم الجزء التالف نفسه أشد خطرًا. أبعد الآخرين دون عبور المنطقة الخطرة بنفسك. إذا أمكن الوصول إلى القاطع الرئيسي الخارجي عبر طريق جاف خالٍ من العوائق ولا يقترب من التلف، فاتبع خطة الطوارئ المنزلية. أما الدخان أو الحريق أو الشرر أو احتمال اتصال شخص بمصدر كهربائي، فيستدعي خدمات الطوارئ واتباع تعليمات المستجيبين لا تشخيصًا منزليًا.\n\nبعد ضبط المنطقة، اكتب ملاحظة تسليم واقعية من موقع آمن. حدد الغرفة والجهاز أو المقبس الظاهر ووقت ملاحظة التحذير وما كان يعمل وهل شعر أحد بوخز أو رائحة حرق. اكتب ما لاحظته فقط ولا تسمِّ سببًا داخليًا. الصورة اختيارية ولا تُلتقط إلا إذا لم تتطلب اقترابًا أو تحريكًا أو فتحًا.\n\nأخبر الجميع بالجزء والمنطقة المحيطة اللذين يجب إبقاؤهما خارج الاستخدام حتى يقيّمهما كهربائي مرخّص. لا تعد الطاقة لمجرد اختفاء الرائحة أو توقف الصوت. إذا لم يوجد خطر فوري، فرتب مساعدة مختصة واحتفظ بتسلسل الأحداث للزيارة. تحمي الاستجابة الهادئة الناس أولًا وتحفظ الدليل المفيد ثانيًا وتترك كل سؤال كهربائي مخفي لمؤهل للتحقيق فيه."
+      "body": "تدرّب على ربط كل تحذير كهربائي ظاهر باستجابة تزيد المسافة بدل جمع مزيد من الأدلة. يكفي السلك المشقوق أو المقبس المتغير اللون أو الأزيز المستمر أو رائحة الاحتراق أو الوخز في هيكل جهاز سببًا لإيقاف الاستخدام المعتاد. لا تلمس الجزء مجددًا لتقدير حرارته، ولا تحرك القابس لترى تغير الصوت، ولا تنزع غطاءً لتحديد العطل. قيمة التحذير أنه ينهي النشاط لا أنه يدعو إلى تجربة أقرب.\n\nراعِ الظروف المحيطة عند إبعاد الناس. قد تجعل الرطوبة أو الحوض المعدني أو الأقدام الحافية أو الممر المزدحم الجزء التالف نفسه أشد خطرًا. أبعد الآخرين دون عبور المنطقة الخطرة بنفسك. إذا أمكن الوصول إلى القاطع الرئيسي الخارجي عبر طريق جاف خالٍ من العوائق ولا يقترب من التلف، فاتبع خطة الطوارئ المنزلية. أما الدخان أو الحريق أو الشرر أو احتمال اتصال شخص بمصدر كهربائي، فيستدعي خدمات الطوارئ واتباع تعليمات المستجيبين لا تشخيصًا منزليًا.\n\nبعد ضبط المنطقة، اكتب ملاحظة تسليم واقعية من موقع آمن. حدد الغرفة والجهاز أو المقبس الظاهر ووقت ملاحظة التحذير وما كان يعمل وهل شعر أحد بوخز أو رائحة حرق. اكتب ما لاحظته فقط ولا تسمِّ سببًا داخليًا. الصورة اختيارية ولا تُلتقط إلا إذا لم تتطلب اقترابًا أو تحريكًا أو فتحًا.\n\nأخبر الجميع بالجزء والمنطقة المحيطة اللذين يجب إبقاؤهما خارج الاستخدام حتى يقيّمهما كهربائي مرخّص. لا تعد الطاقة لمجرد اختفاء الرائحة أو توقف الصوت. إذا لم يوجد خطر فوري، فرتب مساعدة مختصة واحتفظ بتسلسل الأحداث للزيارة. تحمي الاستجابة الهادئة الناس أولًا وتحفظ الدليل المفيد ثانيًا وتترك كل سؤال كهربائي مخفي لمؤهل للتحقيق فيه."
     },
     {
       "type": "terms",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
index 517a054..3a8c6f2 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "ينبغي أن تكون قادرًا على التمييز بين شبكة التغذية النظيفة وشبكة الصرف المعتمدة على الجاذبية. وينبغي أيضًا أن تعرف مواقع المحابس الفرعية والرئيسية وسبب منع إجبار المحبس القديم المتصلب على الحركة.",
-  "objectiveBlocks": [5, 4, 2],
+  "objectiveBlocks": [6, 5, 2],
   "intro": "قبل أن تشتري أي وصلة بديلة أو تبدّل خرطومًا متسربًا أو تصف مشكلة لسباك، تحتاج إلى معرفة نوع المادة المصنوع منها الأنبوب. فالمنازل المبنية في فترات مختلفة تستخدم خامات متنوعة من الأنابيب، والوصلة المصممة لمادة ما نادرًا ما تُحكم الإغلاق على مادة أخرى. تعلّم تمييز الأنابيب الشائعة بالشكل والملمس يوفّر عليك الوقت ويمنع التسربات.",
   "blocks": [
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
index 2cbb7db..e625d65 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
@@ -1,7 +1,7 @@
 {
   "minutes": 15,
   "recap": "You should already be able to distinguish the clean supply network from the gravity drainage network. You should also know where local and main shut-off valves are and why a stiff old valve must never be forced.",
-  "objectiveBlocks": [5, 4, 2],
+  "objectiveBlocks": [6, 5, 2],
   "intro": "Before you ever buy a spare fitting, replace a leaking hose, or describe a problem to a plumber, you need to know what material the pipe is made of. Homes built in different decades use very different pipe types, and fittings made for one material rarely seal properly on another. Learning to recognise the main materials by sight and feel saves wasted trips and prevents leaks.",
   "blocks": [
     {
diff --git a/projects/sanad/product/messages/ar/academy.json b/projects/sanad/product/messages/ar/academy.json
index 49324a3..8dedb8e 100644
--- a/projects/sanad/product/messages/ar/academy.json
+++ b/projects/sanad/product/messages/ar/academy.json
@@ -80,6 +80,9 @@
     "contentsIntro": "مقدمة",
     "recapHeading": "ينبغي أن تعرف",
     "diagramItemsLabel": "عناوين المخطط وملاحظاته",
+    "diagramRight": "الطريقة الصحيحة",
+    "diagramWrong": "الطريقة الخاطئة",
+    "diagramReason": "السبب:",
     "contentsSection": "القسم {number}",
     "contentsKeyPoints": "النقاط الأساسية",
     "contentsExercise": "التمرين العملي",
diff --git a/projects/sanad/product/messages/en/academy.json b/projects/sanad/product/messages/en/academy.json
index 169f306..b674fe8 100644
--- a/projects/sanad/product/messages/en/academy.json
+++ b/projects/sanad/product/messages/en/academy.json
@@ -80,6 +80,9 @@
     "contentsIntro": "Introduction",
     "recapHeading": "You should know",
     "diagramItemsLabel": "Diagram labels and notes",
+    "diagramRight": "Right way",
+    "diagramWrong": "Wrong way",
+    "diagramReason": "Why:",
     "contentsSection": "Section {number}",
     "contentsKeyPoints": "Key points",
     "contentsExercise": "Practical exercise",
diff --git a/projects/sanad/product/src/lib/claims-lite.ts b/projects/sanad/product/src/lib/claims-lite.ts
index 0c8c39d..757a999 100644
--- a/projects/sanad/product/src/lib/claims-lite.ts
+++ b/projects/sanad/product/src/lib/claims-lite.ts
@@ -5,64 +5,82 @@
  *
  * Abbreviations whose case carries meaning (V, A, W and L in particular) are
  * matched separately from word forms. This prevents ordinary prose such as
- * "Take 2 a day" from becoming an electrical claim.
+ * "Take 2 a day" from becoming an electrical claim. Lower-case `v` and `w`
+ * count only when written directly after the number ("12v", "60w").
  */
 const caseSensitiveUnits = [
   String.raw`N\s*[·.\-]?\s*m`,
-  String.raw`Nm`,
-  String.raw`kPa`,
-  String.raw`MPa`,
-  String.raw`mA`,
-  String.raw`kW`,
-  String.raw`mL`,
-  String.raw`ml`,
-  String.raw`°C`,
-  String.raw`°F`,
   String.raw`Ω`,
+  String.raw`VA`,
+  String.raw`Wh`,
+  String.raw`Ah`,
   String.raw`V`,
   String.raw`A`,
   String.raw`W`,
   String.raw`L`,
 ];
 
+/** Units with no ordinary-word meaning, matched in any letter case. */
 const wordAndArabicUnits = [
-  String.raw`newton\s+(?:metres?|meters?)`,
+  String.raw`newtons?[\s-]+(?:metres?|meters?)`,
   String.raw`kilograms?[\s-]*force`,
   String.raw`kgf`,
   String.raw`kilo\s*pascals?`,
   String.raw`mega\s*pascals?`,
+  String.raw`kPa`,
+  String.raw`MPa`,
   String.raw`psi`,
   String.raw`bars?`,
   String.raw`rpm`,
+  String.raw`km\s*/\s*h`,
+  String.raw`kph`,
+  String.raw`mph`,
   String.raw`ohms?`,
   String.raw`ppm`,
   String.raw`g\s*/\s*L`,
   String.raw`ml\s*/\s*L`,
+  String.raw`ml`,
+  String.raw`mA`,
+  String.raw`mAh`,
+  String.raw`kW`,
+  String.raw`kWh`,
+  String.raw`kV`,
+  String.raw`kVA`,
   String.raw`volts?`,
+  String.raw`kilovolts?`,
   String.raw`amps?`,
   String.raw`amperes?`,
+  String.raw`milliamps?`,
+  String.raw`amp[\s-]*hours?`,
   String.raw`watts?`,
   String.raw`kilowatts?`,
-  String.raw`degrees?(?:\s+(?:Celsius|Fahrenheit))?`,
+  String.raw`(?:kilo)?watt[\s-]*hours?`,
+  String.raw`°\s*[CF]`,
+  String.raw`degrees?(?:\s+(?:Celsius|Fahrenheit|C|F))?`,
   String.raw`milli\s*lit(?:res?|ers?)`,
   String.raw`millilit(?:res?|ers?)`,
   String.raw`lit(?:res?|ers?)`,
-  String.raw`نيوتن\s*متر`,
+  String.raw`gallons?`,
+  String.raw`نيوتن\s*[·.\-]?\s*متر`,
   String.raw`كيلوغرام\s*قوة`,
   String.raw`كيلوجرام\s*قوة`,
+  String.raw`(?:كغ|كجم)\s*قوة`,
   String.raw`كيلو\s*باسكال`,
-  String.raw`ميجا\s*باسكال`,
+  String.raw`(?:ميجا|ميغا)\s*باسكال`,
   String.raw`رطل\s*لكل\s*بوصة`,
-  String.raw`ملي\s*أمبير`,
-  String.raw`ملي\s*امبير`,
+  String.raw`(?:ملي|ميلي)\s*(?:أمبير|امبير)`,
   String.raw`كيلو\s*واط`,
-  String.raw`لفة\s*(?:في\s*)?(?:الدقيقة|دقيقة)`,
+  String.raw`كيلو\s*فولت`,
+  String.raw`(?:لفة|دورة)\s*(?:في\s*)?(?:الدقيقة|دقيقة)`,
+  String.raw`(?:لفة|دورة)\s*/\s*دقيقة`,
+  String.raw`(?:كم|كيلومتر)\s*(?:/|في)\s*(?:الساعة|ساعة)`,
+  String.raw`°\s*[مف]`,
   String.raw`درج(?:ة|ات)(?:\s+(?:مئوية|فهرنهايت))?`,
   String.raw`جزء\s*(?:في\s*)?(?:المليون|مليون)`,
-  String.raw`جم\s*/\s*لتر`,
-  String.raw`جرام\s*/\s*لتر`,
+  String.raw`(?:جم|غ|جرام|غرام)\s*/\s*لتر`,
   String.raw`مل\s*/\s*لتر`,
-  String.raw`مليلتر`,
+  String.raw`(?:مل|ميل)(?:ي|ل)?\s*لتر`,
+  String.raw`مل`,
   String.raw`فولت`,
   String.raw`أمبير`,
   String.raw`امبير`,
@@ -71,36 +89,46 @@ const wordAndArabicUnits = [
   String.raw`أوم`,
   String.raw`اوم`,
   String.raw`لتر`,
+  String.raw`(?:جالون|غالون)`,
 ];
 
-const numberPattern = String.raw`[\d٠-٩]+(?:[.,٫][\d٠-٩]+)?`;
+const digit = String.raw`[\d٠-٩۰-۹]`;
+const numberPattern = String.raw`${digit}+(?:[.,٫٬]${digit}+)*`;
 const arabicEnding = String.raw`(?:اً|ًا|ً|ٍ|ٌ|ات)?`;
 
 function pattern(
   units: string[],
   flags: string,
-  allowArabicEndings = false,
-  rejectHyphen = false,
+  options: { arabicEndings?: boolean; rejectHyphen?: boolean; allowHyphen?: boolean } = {},
 ): RegExp {
-  const alternatives = units
-    .map((unit) => `(?:${unit})${allowArabicEndings && /[\u0600-\u06ff]/u.test(unit) ? arabicEnding : ''}`)
+  // Longer alternatives first, so "kWh" wins over "kW" and "mAh" over "mA".
+  const alternatives = [...units]
+    .sort((left, right) => right.length - left.length)
+    .map((unit) => `(?:${unit})${options.arabicEndings && /[؀-ۿ]/u.test(unit) ? arabicEnding : ''}`)
     .join('|');
-  const wordEnd = rejectHyphen
+  const wordEnd = options.rejectHyphen
     ? String.raw`(?![\p{L}\p{N}_-])`
     : String.raw`(?![\p{L}\p{N}_])`;
+  // "12-volt" and "13-amp" are common spellings; symbols keep a plain gap.
+  const gap = options.allowHyphen ? String.raw`(?:\s*-\s*|\s*)` : String.raw`\s*`;
   return new RegExp(
-    String.raw`(?<![\p{L}\p{N}_])(${numberPattern})\s*(${alternatives})${wordEnd}`,
+    String.raw`(?<![\p{L}\p{N}_])(${numberPattern})${gap}(${alternatives})${wordEnd}`,
     flags,
   );
 }
 
-const caseSensitivePattern = pattern(caseSensitiveUnits, 'gu', false, true);
-const wordAndArabicPattern = pattern(wordAndArabicUnits, 'giu', true);
+const caseSensitivePattern = pattern(caseSensitiveUnits, 'gu', { rejectHyphen: true });
+const attachedLowerCasePattern = new RegExp(
+  String.raw`(?<![\p{L}\p{N}_])(${numberPattern})([vw])(?![\p{L}\p{N}_-])`,
+  'gu',
+);
+const wordAndArabicPattern = pattern(wordAndArabicUnits, 'giu', { arabicEndings: true, allowHyphen: true });
 
 /** Return each unsupported number-and-unit claim found in the supplied text. */
 export function claimsLite(text: string): string[] {
   const matches = [
     ...Array.from(text.matchAll(caseSensitivePattern)),
+    ...Array.from(text.matchAll(attachedLowerCasePattern)),
     ...Array.from(text.matchAll(wordAndArabicPattern)),
   ];
   matches.sort((left, right) =>
diff --git a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
index 7017888..dd87de7 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
@@ -13,30 +13,7 @@ import { useTranslations } from 'next-intl';
 import { Card, Notice, RichText, Tech, Term } from '@/components/ui';
 import { cn } from '@/lib/cn';
 import type { DiagramSpec, LessonContentPublic } from '../types';
-
-type DiagramListItem = { id: string; label: string; note?: string };
-
-function diagramListItems(spec: DiagramSpec): DiagramListItem[] {
-  if (spec.type === 'compare') {
-    return [...diagramListItems(spec.right), ...diagramListItems(spec.wrong)];
-  }
-  const items = spec.type === 'flow'
-    ? spec.nodes
-    : spec.type === 'assembly'
-      ? spec.parts
-      : spec.type === 'section'
-        ? spec.layers
-        : spec.type === 'dimension'
-          ? spec.sides
-          : spec.boxes;
-  return items.map((item) => ({
-    id: item.id,
-    label: item.label,
-    note: spec.notes?.[item.id] ?? (
-      'note' in item && typeof item.note === 'string' ? item.note : undefined
-    ),
-  }));
-}
+import { diagramList } from '../diagram-list';
 
 export type LessonBodyProps = {
   content: LessonContentPublic;
@@ -292,7 +269,7 @@ export function LessonBody({
             );
 
           case 'diagram': {
-            const diagramItems = diagramListItems(block.spec);
+            const list = diagramList(block.spec);
             return (
               <figure
                 key={blockId}
@@ -308,16 +285,37 @@ export function LessonBody({
                   {renderDiagram ? (
                     renderDiagram(block.spec, block.heading)
                   ) : (
-                    <ol aria-label={t('diagramItemsLabel')} className="list-decimal space-y-2 ps-6 text-sm text-ink">
-                      {diagramItems.map((item) => (
-                        <li key={item.id}>
-                          <span className="font-medium">{item.label}</span>
-                          {item.note ? (
-                            <span className="mt-0.5 block text-muted">{item.note}</span>
+                    <div className="flex flex-col gap-3">
+                      {list.sections.map((section, sectionIndex) => (
+                        <div
+                          key={`${blockId}-list-${sectionIndex}`}
+                          data-diagram-side={section.side}
+                          className="flex flex-col gap-1.5"
+                        >
+                          {section.side ? (
+                            <p className="text-sm font-semibold text-ink">
+                              {t(section.side === 'right' ? 'diagramRight' : 'diagramWrong')}
+                            </p>
                           ) : null}
-                        </li>
+                          <ol aria-label={t('diagramItemsLabel')} className="list-decimal space-y-2 ps-6 text-sm text-ink">
+                            {section.items.map((item) => (
+                              <li key={item.id}>
+                                <span className="font-medium">{item.label}</span>
+                                {item.note ? (
+                                  <span className="mt-0.5 block text-muted">{item.note}</span>
+                                ) : null}
+                              </li>
+                            ))}
+                          </ol>
+                        </div>
                       ))}
-                    </ol>
+                      {list.reason ? (
+                        <p className="text-sm text-ink">
+                          <span className="font-semibold">{t('diagramReason')}</span>{' '}
+                          {list.reason}
+                        </p>
+                      ) : null}
+                    </div>
                   )}
                 </Card>
               </figure>
diff --git a/projects/sanad/product/src/modules/academy/content-checks.ts b/projects/sanad/product/src/modules/academy/content-checks.ts
index 4f3746a..acd927f 100644
--- a/projects/sanad/product/src/modules/academy/content-checks.ts
+++ b/projects/sanad/product/src/modules/academy/content-checks.ts
@@ -192,14 +192,24 @@ function normalizedWords(text: string): string[] {
     .filter(Boolean);
 }
 
-function arabicWordMatches(word: string, expected: string): boolean {
+/**
+ * Shortest stem that may be matched after stripping attached prefixes. Two-letter
+ * verbs such as "صل" or "فك" would otherwise match unrelated words ("فصل" is
+ * "tripping" or "separating", "ورش" is "workshops"), so they only match as a
+ * whole word. dangerous-topics.json lists their common prefixed forms
+ * ("بفك", "وفك", "برش") explicitly.
+ */
+const MIN_PREFIXED_STEM = 3;
+
+export function arabicWordMatches(word: string, expected: string): boolean {
   if (word === expected) return true;
+  if (expected.length < MIN_PREFIXED_STEM) return false;
   let candidate = word;
   // Arabic conjunctions and prepositions attach to a word, as does the
   // definite article. Strip only those prefixes, never arbitrary letters.
   for (let count = 0; count < 3; count += 1) {
     const prefix = ['ال', 'و', 'ف', 'ب', 'ل'].find((item) =>
-      candidate.startsWith(item) && candidate.length > item.length,
+      candidate.startsWith(item) && candidate.length - item.length >= MIN_PREFIXED_STEM,
     );
     if (!prefix) break;
     candidate = candidate.slice(prefix.length);
@@ -208,7 +218,7 @@ function arabicWordMatches(word: string, expected: string): boolean {
   return false;
 }
 
-function containsPhrase(text: string, phrase: string): boolean {
+export function containsPhrase(text: string, phrase: string): boolean {
   if (!phrase.trim()) return false;
   if (/[\u0600-\u06ff]/u.test(phrase)) {
     const expectedWords = normalizedWords(phrase);
@@ -311,7 +321,6 @@ function checkSyllabusFile(
 
 function checkPrerequisites(
   outline: CoursesFile,
-  file: string,
   issues: AcademyContentIssue[],
   sourceByField: ReadonlyMap<string, string> = new Map(),
 ): void {
@@ -349,7 +358,7 @@ function checkPrerequisites(
   const state = new Map<string, 1 | 2>();
   const visit = (slug: string, trail: string[]): void => {
     if (state.get(slug) === 1) {
-      error(issues, file, `Prerequisite cycle: ${[...trail, slug].join(' -> ')}.`, { slug });
+      error(issues, locations.get(slug)?.sourceFile ?? 'courses.json', `Prerequisite cycle: ${[...trail, slug].join(' -> ')}.`, { slug });
       return;
     }
     if (state.get(slug) === 2) return;
@@ -359,9 +368,9 @@ function checkPrerequisites(
       for (const required of current.outline.requires) {
         const target = locations.get(required);
         if (!target) {
-          error(issues, file, `Lesson "${slug}" requires missing lesson "${required}".`, { field: current.field, slug, level: current.level });
+          error(issues, current.sourceFile, `Lesson "${slug}" requires missing lesson "${required}".`, { field: current.field, slug, level: current.level });
         } else if (target.level > current.level) {
-          error(issues, file, `Lesson "${slug}" at level ${current.level} requires higher-level lesson "${required}" at level ${target.level}.`, { field: current.field, slug, level: current.level });
+          error(issues, current.sourceFile, `Lesson "${slug}" at level ${current.level} requires higher-level lesson "${required}" at level ${target.level}.`, { field: current.field, slug, level: current.level });
         } else {
           visit(required, [...trail, slug]);
         }
@@ -381,18 +390,34 @@ function collectStrings(value: unknown, output: Array<{ path: string; text: stri
   return output;
 }
 
-function bodyStrings(content: LessonContent): string[] {
-  return collectStrings(content)
-    .filter((entry) => entry.path !== 'minutes' && !entry.path.startsWith('quiz'))
-    .map((entry) => entry.text);
-}
+/**
+ * Keys whose values are structure, not text a reader sees: block and diagram
+ * types, ids, edge ends and drawing hints. They do not count as lesson words.
+ */
+const STRUCTURE_KEYS = new Set([
+  'type', 'id', 'from', 'to', 'kind', 'shape', 'direction', 'axis', 'thickness', 'icon', 'uploadId', 'unit',
+]);
 
-function countWords(content: LessonContent): number {
-  return bodyStrings(content).join(' ').trim().split(/\s+/).filter(Boolean).length;
+/** Words of reader-visible lesson text, without the quiz. */
+export function countLessonWords(content: LessonContent): number {
+  return collectStrings({ ...content, quiz: [] })
+    .filter((entry) => !STRUCTURE_KEYS.has(entry.path.split('.').pop()?.replace(/\[\d+\]$/, '') ?? ''))
+    .map((entry) => entry.text)
+    .join(' ')
+    .trim()
+    .split(/\s+/)
+    .filter(Boolean).length;
 }
 
-function sentenceCount(text: string): number {
-  return text.split(/[.!?؟]+/).filter((part) => part.trim().length > 0).length;
+/**
+ * Sentences end at ".", "!", "?" or "؟" followed by a space and a word that does
+ * not start in lower case, so "e.g. the" and "2.5" do not split a sentence.
+ */
+export function sentenceCount(text: string): number {
+  return text
+    .trim()
+    .split(/(?<=[.!?؟])\s+(?=[^\s\p{Ll}])/u)
+    .filter((part) => /[\p{L}\p{N}]/u.test(part)).length;
 }
 
 function checkClaims(content: LessonContent, file: string, issues: AcademyContentIssue[], extra: Partial<AcademyContentIssue>): void {
@@ -418,7 +443,7 @@ function checkLessonContent(
 ): void {
   const extra = { field: location.field, slug: location.outline.slug, level: location.level };
   if (locale === 'en') {
-    const words = countWords(content);
+    const words = countLessonWords(content);
     if (words < 800 || words > 1400) error(issues, file, `English body must contain 800-1400 words (found ${words}).`, extra);
   }
   if (location.outline.requires.length > 0) {
@@ -560,12 +585,7 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
   // Slugs and prerequisites are global invariants, including during a
   // single-field run: a later database load must not discover a cross-field
   // collision that the filtered check hid.
-  checkPrerequisites(
-    globalEffective,
-    options.field ? `syllabus/${options.field}.json` : 'courses.json + syllabus',
-    issues,
-    sourceByField,
-  );
+  checkPrerequisites(globalEffective, issues, sourceByField);
   if (options.field && !effective.categories.some((category) => category.slug === options.field)) {
     error(issues, options.field, `Unknown field "${options.field}".`);
   }
diff --git a/projects/sanad/product/src/modules/academy/diagram-list.ts b/projects/sanad/product/src/modules/academy/diagram-list.ts
new file mode 100644
index 0000000..6d6bd08
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/diagram-list.ts
@@ -0,0 +1,49 @@
+import type { DiagramSpec } from '@/lib/diagram-spec';
+
+export type DiagramListItem = { id: string; label: string; note?: string };
+
+/**
+ * One list of a diagram shown as text until task 16 draws it. A `compare`
+ * diagram gives two lists, marked right and wrong; every other type gives one.
+ */
+export type DiagramListSection = {
+  side?: 'right' | 'wrong';
+  items: DiagramListItem[];
+};
+
+export type DiagramList = {
+  sections: DiagramListSection[];
+  /** The `compare` reason, shown below the two lists. */
+  reason?: string;
+};
+
+type SingleDiagram = Exclude<DiagramSpec, { type: 'compare' }>;
+
+function singleItems(spec: SingleDiagram, parentNotes?: Record<string, string>): DiagramListItem[] {
+  const items: Array<{ id: string; label: string; note?: string }> =
+    spec.type === 'flow'
+      ? spec.nodes
+      : spec.type === 'assembly'
+        ? spec.parts
+        : spec.type === 'section'
+          ? spec.layers
+          : spec.type === 'dimension'
+            ? spec.sides
+            : spec.boxes;
+  return items.map((item) => {
+    const note = spec.notes?.[item.id] ?? parentNotes?.[item.id] ?? item.note;
+    return note ? { id: item.id, label: item.label, note } : { id: item.id, label: item.label };
+  });
+}
+
+/** Labels and notes of a diagram, in its own order, for the plain-list view. */
+export function diagramList(spec: DiagramSpec): DiagramList {
+  if (spec.type !== 'compare') return { sections: [{ items: singleItems(spec) }] };
+  return {
+    sections: [
+      { side: 'right', items: singleItems(spec.right, spec.notes) },
+      { side: 'wrong', items: singleItems(spec.wrong, spec.notes) },
+    ],
+    reason: spec.reason,
+  };
+}
diff --git a/projects/sanad/product/src/modules/academy/sample.ts b/projects/sanad/product/src/modules/academy/sample.ts
index 109aa2f..d27182a 100644
--- a/projects/sanad/product/src/modules/academy/sample.ts
+++ b/projects/sanad/product/src/modules/academy/sample.ts
@@ -24,7 +24,9 @@ function bySeed(seed: string) {
 
 /**
  * Reproducible human-review selection: every warning, one in three dangerous
- * lessons, one in six other lessons, and up to two extra Arabic lessons.
+ * lessons, one in six other lessons (all read in English), and two Arabic
+ * lessons. The Arabic pair is picked from every written lesson, preferring
+ * lessons not already in the English sample, so small fields still get two.
  */
 export function reviewSample(
   result: AcademyCheckResult,
@@ -50,9 +52,16 @@ export function reviewSample(
       selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'en', reason: 'routine' });
     }
   });
-  const arabic = candidates.filter((lesson) => !selected.has(lesson.slug)).sort(bySeed(`${seed}:ar`));
-  for (const lesson of arabic.slice(0, 2)) {
-    selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'ar', reason: 'arabic' });
+  const arabicOrder = [...candidates].sort(bySeed(`${seed}:ar`));
+  const arabic = [
+    ...arabicOrder.filter((lesson) => !selected.has(lesson.slug)),
+    ...arabicOrder.filter((lesson) => selected.has(lesson.slug)),
+  ].slice(0, 2);
+  const items = [...selected.values()];
+  for (const lesson of arabic) {
+    items.push({ field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'ar', reason: 'arabic' });
   }
-  return [...selected.values()].sort((a, b) => a.field.localeCompare(b.field) || a.slug.localeCompare(b.slug));
+  return items.sort((a, b) =>
+    a.field.localeCompare(b.field) || a.slug.localeCompare(b.slug) || a.locale.localeCompare(b.locale),
+  );
 }
diff --git a/projects/sanad/product/tests/unit/academy/content.test.ts b/projects/sanad/product/tests/unit/academy/content.test.ts
index e3e8fd0..fc2e5af 100644
--- a/projects/sanad/product/tests/unit/academy/content.test.ts
+++ b/projects/sanad/product/tests/unit/academy/content.test.ts
@@ -2,7 +2,7 @@ import fs from 'node:fs';
 import path from 'node:path';
 import { describe, expect, it } from 'vitest';
 import { claimsLite } from '@/lib/claims-lite';
-import { checkAcademyContent } from '@/modules/academy/content-checks';
+import { arabicWordMatches, checkAcademyContent, containsPhrase } from '@/modules/academy/content-checks';
 import type { Block, CoursesFile, LessonContent } from '@/modules/academy/types';
 
 const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
@@ -177,6 +177,35 @@ describe('academy content checks', () => {
     }
   });
 
+  it('matches two-letter Arabic verbs only as whole words or listed prefixed forms', () => {
+    // "فصل" (a breaker tripping, separating) and "وصل" (arrived) are not "صِل" (connect).
+    expect(containsPhrase('التمييز بين فصل الحمل الزائد وفصل القصر المفاجئ', 'صِل')).toBe(false);
+    expect(containsPhrase('وصل الفني إلى المنزل', 'صِل')).toBe(false);
+    expect(containsPhrase('صِل السلك بالمقبس', 'صِل')).toBe(true);
+    // "ورش" (workshops) is not "رش" (spray); "برش" is listed on purpose.
+    expect(containsPhrase('زيارة ورش العمل', 'رش')).toBe(false);
+    expect(containsPhrase('قم برش المبيد', 'برش')).toBe(true);
+    expect(containsPhrase('قم بفك الغطاء', 'بفك')).toBe(true);
+    expect(containsPhrase('لديه فكرة واضحة', 'فك')).toBe(false);
+    // Longer stems still match with attached prefixes.
+    expect(arabicWordMatches('وافصل', 'افصل')).toBe(true);
+    expect(arabicWordMatches('بالمبيدات', 'مبيدات')).toBe(true);
+    expect(arabicWordMatches('فصل', 'صل')).toBe(false);
+  });
+
+  it('refuses -ing hands-on titles in a dangerous field but not nouns such as "wiring"', () => {
+    const danger = readJson<{ fields: Record<string, { verbs: { en: string[]; ar: string[] } }> }>(
+      path.join(process.cwd(), 'content', 'academy', 'dangerous-topics.json'),
+    );
+    const verbs = [...danger.fields.electrical!.verbs.en, ...danger.fields.electrical!.verbs.ar];
+    const hit = (text: string) => verbs.find((verb) => containsPhrase(text, verb));
+    expect(hit('Installing a Sub-Panel')).toBe('installing');
+    expect(hit('Replacing a Breaker Yourself')).toBe('replacing');
+    expect(hit('Explain how hidden wiring errors create delayed fire hazards')).toBeUndefined();
+    expect(hit('Understanding installed solar systems')).toBeUndefined();
+    expect(hit('التمييز بين فصل الحمل الزائد وفصل القصر المفاجئ وفصل التسريب الأرضي')).toBeUndefined();
+  });
+
   it('does not mark ordinary module titles dangerous through ambiguous words', () => {
     fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
     const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-danger-titles-'));
@@ -190,6 +219,12 @@ describe('academy content checks', () => {
         { en: 'Files and surface preparation', ar: 'المبرد وتجهيز السطح' },
         { en: 'Stands and cutters', ar: 'حامل وقاطع' },
         { en: 'Hybrid seed care', ar: 'البذور الهجينة' },
+        { en: 'Mains water supply', ar: 'تغذية المياه الرئيسية' },
+        { en: 'Ride height and suspension', ar: 'ارتفاع الهيكل والتعليق' },
+        { en: 'Internal combustion engines', ar: 'محركات الاحتراق الداخلي' },
+        { en: 'Soil foundations', ar: 'أساسيات التربة' },
+        { en: 'Vehicle electrical systems', ar: 'كهرباء السيارة' },
+        { en: 'Engine overheating', ar: 'ارتفاع حرارة المحرك' },
       ]) {
         editCourses(dir, (courses) => { courses.categories[0]!.levels[0]!.modules[0]!.title = title; });
         expect(checkAcademyContent(dir).lessons[0]!.dangerous).toBe(false);
@@ -201,6 +236,30 @@ describe('academy content checks', () => {
         };
       });
       expect(checkAcademyContent(dir).lessons[0]!.dangerous).toBe(true);
+      for (const title of [
+        { en: 'Ladders and working at height', ar: 'السلالم والعمل على ارتفاع' },
+        { en: 'Consumer unit awareness', ar: 'التعرف على لوحة التوزيع' },
+        { en: 'Combustion appliances and flues', ar: 'أجهزة الاحتراق والمداخن' },
+      ]) {
+        editCourses(dir, (courses) => { courses.categories[0]!.levels[0]!.modules[0]!.title = title; });
+        expect(checkAcademyContent(dir).lessons[0]!.dangerous, title.en).toBe(true);
+      }
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+
+  it('names the syllabus file that holds a broken prerequisite', () => {
+    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
+    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-requires-source-'));
+    try {
+      fs.cpSync(fixtureRoot, dir, { recursive: true });
+      editCourses(dir, (courses) => {
+        courses.categories[0]!.levels[0]!.modules[0]!.lessons[0]!.requires = ['no-such-lesson'];
+      }, true);
+      const result = checkAcademyContent(dir, { field: 'plumbing' });
+      const issue = result.issues.find((item) => /requires missing lesson "no-such-lesson"/.test(item.reason));
+      expect(issue?.file).toBe('syllabus/plumbing.json');
     } finally {
       fs.rmSync(dir, { recursive: true, force: true });
     }
diff --git a/projects/sanad/product/tests/unit/academy/kit.test.ts b/projects/sanad/product/tests/unit/academy/kit.test.ts
index 0a11eaf..3728e28 100644
--- a/projects/sanad/product/tests/unit/academy/kit.test.ts
+++ b/projects/sanad/product/tests/unit/academy/kit.test.ts
@@ -7,11 +7,17 @@ import { createTestDb } from '@/db/client';
 import * as schema from '@/db/schema';
 import { diagramSpecSchema } from '@/lib/diagram-spec';
 import { claimsLite } from '@/lib/claims-lite';
-import { checkAcademyContent, type AcademyCheckResult } from '@/modules/academy/content-checks';
+import {
+  checkAcademyContent,
+  countLessonWords,
+  sentenceCount,
+  type AcademyCheckResult,
+} from '@/modules/academy/content-checks';
+import { diagramList } from '@/modules/academy/diagram-list';
 import { loadAcademyContent } from '@/modules/academy/loader';
 import { reviewSample } from '@/modules/academy/sample';
 import { getLesson, updateLessonProgress } from '@/modules/academy/service';
-import type { CoursesFile } from '@/modules/academy/types';
+import type { CoursesFile, LessonContent } from '@/modules/academy/types';
 
 const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
 
@@ -140,6 +146,82 @@ describe('lesson kit primitives', () => {
     expect(claimsLite('2 people and 3 steps')).toEqual([]);
   });
 
+  it('finds attached, hyphenated, capacity, speed and Arabic unit forms', () => {
+    const hits: Array<[string, string]> = [
+      ['a 12v battery', '12v'],
+      ['a 60w bulb', '60w'],
+      ['a 12-volt battery', '12-volt'],
+      ['a 13-amp fuse', '13-amp'],
+      ['a 5-litre can', '5-litre'],
+      ['a 200 Ah battery', '200 Ah'],
+      ['2000 mAh', '2000 mAh'],
+      ['5 kWh per day', '5 kWh'],
+      ['an 11 kV line', '11 kV'],
+      ['100 kpa', '100 kpa'],
+      ['set to 20° C', '20° C'],
+      ['120 km/h', '120 km/h'],
+      ['50 mph', '50 mph'],
+      ['10 gallons', '10 gallons'],
+      ['1,500,000 W', '1,500,000 W'],
+      ['٢٠°م', '٢٠°م'],
+      ['٣٠٠٠ دورة في الدقيقة', '٣٠٠٠ دورة في الدقيقة'],
+      ['٣٠٠٠ لفة/دقيقة', '٣٠٠٠ لفة/دقيقة'],
+      ['٥ مل من المحلول', '٥ مل'],
+      ['٤٥ نيوتن·متر', '٤٥ نيوتن·متر'],
+      ['٢٠ درجة مئوية', '٢٠ درجة مئوية'],
+    ];
+    for (const [text, hit] of hits) expect(claimsLite(text), text).toEqual([hit]);
+    for (const text of ['4 wheels', '2 weeks', '3 vents', '٥ ملاعق', 'step 3a', '2 mm gap']) {
+      expect(claimsLite(text), text).toEqual([]);
+    }
+  });
+
+  it('lists diagram labels and notes, with compare sides and reason kept apart', () => {
+    const right = {
+      type: 'sequence' as const,
+      boxes: [{ id: 'r1', label: 'Close valve' }, { id: 'r2', label: 'Open tap' }, { id: 'r3', label: 'Wait' }],
+    };
+    const wrong = {
+      type: 'sequence' as const,
+      boxes: [{ id: 'w1', label: 'Open tap' }, { id: 'w2', label: 'Close valve' }, { id: 'w3', label: 'Wait' }],
+      notes: { w1: 'Water still flows' },
+    };
+    const list = diagramList({ type: 'compare', right, wrong, reason: 'Isolate first.', notes: { r1: 'Main valve' } });
+    expect(list.sections.map((section) => section.side)).toEqual(['right', 'wrong']);
+    expect(list.sections[0]!.items[0]).toEqual({ id: 'r1', label: 'Close valve', note: 'Main valve' });
+    expect(list.sections[1]!.items[0]).toEqual({ id: 'w1', label: 'Open tap', note: 'Water still flows' });
+    expect(list.reason).toBe('Isolate first.');
+
+    const assembly = diagramList({
+      type: 'assembly',
+      axis: 'vertical',
+      parts: [{ id: 'a', label: 'Washer', shape: 'ring', note: 'Flat side down' }, { id: 'b', label: 'Nut', shape: 'bolt' }],
+    });
+    expect(assembly.sections).toEqual([{ items: [{ id: 'a', label: 'Washer', note: 'Flat side down' }, { id: 'b', label: 'Nut' }] }]);
+    expect(assembly.reason).toBeUndefined();
+  });
+
+  it('counts only reader-visible lesson words and real sentence ends', () => {
+    const lesson = JSON.parse(fs.readFileSync(lessonFiles(fixtureRoot)[0]!, 'utf8')) as LessonContent;
+    const before = countLessonWords(lesson);
+    const diagram = lesson.blocks.find((block) => block.type === 'diagram');
+    if (!diagram || diagram.type !== 'diagram' || diagram.spec.type !== 'flow') throw new Error('Fixture flow diagram is missing.');
+    // Ids, edge ends and kinds are structure: changing them changes no word count.
+    const rename = (id: string) => `${id} with several extra structural words`;
+    diagram.spec.nodes = diagram.spec.nodes.map((node) => ({ ...node, id: rename(node.id), kind: 'part' }));
+    diagram.spec.edges = diagram.spec.edges.map((edge) => ({ ...edge, from: rename(edge.from), to: rename(edge.to) }));
+    diagram.spec.notes = Object.fromEntries(Object.entries(diagram.spec.notes ?? {}).map(([id, note]) => [rename(id), note]));
+    expect(countLessonWords(lesson)).toBe(before);
+    // The quiz is not part of the body.
+    lesson.quiz = [];
+    expect(countLessonWords(lesson)).toBe(before);
+    // Visible text does count.
+    lesson.intro += ' Four more visible words.';
+    expect(countLessonWords(lesson)).toBe(before + 4);
+    expect(sentenceCount('Check the label, e.g. the model code. Then copy it. ثم احفظه.')).toBe(3);
+    expect(sentenceCount('Use 2.5 times the reading. Stop.')).toBe(2);
+  });
+
   it('produces the same review sample twice, including two Arabic lessons', () => {
     const lessons = Array.from({ length: 14 }, (_, index) => ({
       field: index % 3 === 0 ? 'electrical' : 'plumbing',
@@ -164,6 +246,21 @@ describe('lesson kit primitives', () => {
     expect(first.some((item) => item.reason === 'routine')).toBe(true);
   });
 
+  it('still picks two Arabic lessons when the English sample already holds every lesson', () => {
+    const lessons = ['elec-a', 'elec-b'].map((slug) => ({
+      field: 'electrical',
+      slug,
+      level: 1,
+      moduleSlug: 'module',
+      moduleTitle: { en: 'Safety', ar: 'السلامة' },
+      dangerous: true,
+      hasWarning: true,
+    }));
+    const sample = reviewSample({ ok: true, issues: [], lessons, notWrittenYet: { count: 0, slugs: [] } });
+    expect(sample.filter((item) => item.locale === 'en')).toHaveLength(2);
+    expect(sample.filter((item) => item.locale === 'ar').map((item) => item.slug).sort()).toEqual(['elec-a', 'elec-b']);
+  });
+
   it('also gives stable samples for the checked good fixture', () => {
     const result = checkAcademyContent(fixtureRoot);
     expect(reviewSample(result)).toEqual(reviewSample(result));
````
