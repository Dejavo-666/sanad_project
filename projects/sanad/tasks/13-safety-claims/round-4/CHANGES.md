# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `16c6ede`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/emergency.json                        |  378 +++++++
 projects/sanad/product/content/safety/rules.json                            | 1842 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/db/migrations/0013_safety.sql                        |    9 +
 projects/sanad/product/messages/ar/claims.json                              |   19 +-
 projects/sanad/product/messages/ar/safety.json                              |   45 +
 projects/sanad/product/messages/en/claims.json                              |   17 +
 projects/sanad/product/messages/en/safety.json                              |   45 +
 projects/sanad/product/src/app/api/projects/[id]/risk/route.ts              |   10 +
 projects/sanad/product/src/db/schema/documents.ts                           |   10 +-
 projects/sanad/product/src/modules/claims/components/FactChip.tsx           |  110 +++
 projects/sanad/product/src/modules/claims/components/FactTable.tsx          |   69 ++
 projects/sanad/product/src/modules/claims/facts.ts                          | 1293 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/claims/numbers.ts                        |  512 ++++++++++
 projects/sanad/product/src/modules/claims/prompts.ts                        |   42 +
 projects/sanad/product/src/modules/claims/types.ts                          |   94 ++
 projects/sanad/product/src/modules/expert/prompts.ts                        |   35 +
 projects/sanad/product/src/modules/expert/service.ts                        |   94 +-
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |   20 +-
 .../product/src/modules/projects/components/sections/SafetySection.tsx      |   44 +-
 projects/sanad/product/src/modules/safety/components/EmergencyBox.tsx       |  154 +++
 projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx        |  370 +++++++
 projects/sanad/product/src/modules/safety/components/StopButton.tsx         |   53 +
 projects/sanad/product/src/modules/safety/http.ts                           |  179 ++++
 projects/sanad/product/src/modules/safety/rules.ts                          |  604 ++++++++++++
 projects/sanad/product/src/modules/safety/service.ts                        | 1084 +++++++++++++++++++++
 projects/sanad/product/src/modules/safety/types.ts                          |  184 ++++
 projects/sanad/product/tests/e2e/safety.spec.ts                             |  125 +++
 projects/sanad/product/tests/fixtures/ai/facts.extract.json                 |    3 +
 projects/sanad/product/tests/fixtures/ai/safety.assess.json                 |    6 +
 projects/sanad/product/tests/unit/claims/facts-review.test.ts               |  217 +++++
 projects/sanad/product/tests/unit/claims/facts.test.ts                      |  605 ++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/safety/rules-review.test.ts               |  161 +++
 projects/sanad/product/tests/unit/safety/rules.test.ts                      |  187 ++++
 projects/sanad/product/tests/unit/safety/service.test.ts                    |  171 ++++
 .../sanad/product/tests/unit/senior/13-safety-claims/expert-safety.test.ts  |  229 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts     |  520 ++++++++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts   |  252 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts   |  410 ++++++++
 .../sanad/product/tests/unit/senior/13-safety-claims/public-exports.test.ts |   12 +
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts     |  119 +++
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts   |   78 ++
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts   |  163 ++++
 .../sanad/product/tests/unit/senior/13-safety-claims/safety-http.test.ts    |  264 +++++
 .../product/tests/unit/senior/13-safety-claims/safety-service-edge.test.ts  |  277 ++++++
 45 files changed, 11096 insertions(+), 20 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/emergency.json b/projects/sanad/product/content/safety/emergency.json
index 6cdeeb8..d9fa126 100644
--- a/projects/sanad/product/content/safety/emergency.json
+++ b/projects/sanad/product/content/safety/emergency.json
@@ -364,13 +364,13 @@
           "Move everyone to fresh air immediately and open doors and windows if safe.",
           "Do not use flames or electrical switches inside the building.",
           "Call the emergency number and say you suspect carbon monoxide poisoning.",
-          "Turn off fuel-burning appliances only when you are outside or safely able to do so."
+          "Turn off fuel-burning appliances only if you can do it quickly on your way out; do not go back inside until the building has been checked."
         ],
         "ar": [
           "انقل الجميع إلى هواء نقي فوراً وافتح الأبواب والنوافذ إذا كان ذلك آمناً.",
           "لا تستخدم اللهب أو مفاتيح الكهرباء داخل المبنى.",
           "اتصل برقم الطوارئ وقل إنك تشتبه بتسمم أول أكسيد الكربون.",
-          "أطفئ أجهزة احتراق الوقود فقط عندما تكون خارج المبنى أو قادراً على ذلك بأمان."
+          "أطفئ أجهزة احتراق الوقود فقط إذا أمكنك ذلك بسرعة وأنت في طريقك للخروج، ولا تعد إلى الداخل حتى يُفحص المبنى."
         ]
       }
     }
diff --git a/projects/sanad/product/content/safety/rules.json b/projects/sanad/product/content/safety/rules.json
index 0e25ee1..2930e3e 100644
--- a/projects/sanad/product/content/safety/rules.json
+++ b/projects/sanad/product/content/safety/rules.json
@@ -25,8 +25,8 @@
         ]
       },
       "exceptions": {
-        "en": ["gas station", "gas stations", "gasoline", "gasolene", "gasket", "gaskets", "gas mask", "gas masks"],
-        "ar": ["محطة الغاز", "محطة غاز", "محطة الوقود", "محطات الوقود", "جاسكت", "جاسكيت"]
+        "en": ["gas station", "gas stations", "gasoline", "gasolene", "gasket", "gaskets", "gas mask", "gas masks", "gastric", "gastro"],
+        "ar": ["محطة الغاز", "محطة غاز", "محطة الوقود", "محطات الوقود", "جاسكت", "جاسكيت", "مشروبات غازية", "مشروبات الغازية", "مشروب غازي", "مياه غازية", "المياه الغازية"]
       },
       "why": {
         "en": "Gas work, gas leaks and gas appliances can cause fire, explosion, carbon monoxide poisoning or suffocation. Only a licensed gas professional may open, alter, test or repair them.",
@@ -63,14 +63,16 @@
           "service panel", "electricity meter", "electric meter", "power meter",
           "supply cable", "service cable", "incoming supply", "meter box", "meter cabinet",
           "open the panel", "open the electrical panel", "inside the panel",
-          "main breaker panel", "main electrical panel", "main fuse"
+          "main breaker panel", "main electrical panel", "main fuse", "cable from the street",
+          "cable from the pole", "service drop", "service head"
         ],
         "ar": [
           "لوحة الكهرباء", "لوحة كهرباء", "لوحة الكهرباء الرئيسية", "اللوحة الرئيسية",
           "لوحة التوزيع", "لوحة توزيع", "لوحة القواطع", "قاطع رئيسي", "القاطع الرئيسي",
           "القاطع الرئيسي للكهرباء", "عداد الكهرباء", "عداد كهرباء", "عداد الطاقة",
           "كابل التغذية", "كابل الكهرباء الرئيسي", "كابل الخدمة", "صندوق الفيوز",
-          "صندوق القواطع", "فتح اللوحة", "داخل اللوحة", "غرفة العدادات", "لوحة المفاتيح الكهربائية"
+          "صندوق القواطع", "فتح اللوحة", "داخل اللوحة", "غرفة العدادات", "لوحة المفاتيح الكهربائية",
+          "فتح عداد", "فتح عداد الكهرباء"
         ]
       },
       "allOf": [
@@ -84,8 +86,8 @@
         }
       ],
       "exceptions": {
-        "en": ["water meter", "parking meter", "parking meters", "gas meter", "panel discussion", "wooden panel", "door panel", "solar panel"],
-        "ar": ["عداد الماء", "عداد مياه", "عداد المواقف", "لوحة خشبية", "باب اللوحة"]
+        "en": ["water meter", "parking meter", "parking meters", "gas meter", "panel discussion", "wooden panel", "door panel", "solar panel", "mains", "mainly", "maint"],
+        "ar": ["عداد الماء", "عداد مياه", "عداد المياه", "عداد المواقف", "لوحة خشبية", "باب اللوحة"]
       },
       "why": {
         "en": "The main panel, meter and supply cable stay live at dangerous voltage. Opening them can cause arc flash, severe burns or electrocution.",
@@ -223,7 +225,9 @@
           "cut the beam", "drill into a beam", "notch a beam", "new beam", "steel beam",
           "foundation", "foundations", "retaining wall", "retaining walls", "underpin",
           "underpinning", "structural alteration", "structural repair", "concrete column",
-          "concrete beam", "load bearing wall", "load-bearing wall"
+          "concrete beam", "load bearing wall", "load-bearing wall", "knock out a wall",
+          "knock out the wall", "knock through the wall", "knock through a wall", "take down the wall",
+          "take down a wall", "tear down the wall", "tear down a wall"
         ],
         "ar": [
           "جدار إنشائي", "جدار انشائي", "جدار حامل", "جدران حاملة", "جدران حامله",
@@ -232,7 +236,8 @@
           "أعمدة إنشائية", "اعمدة انشائية", "عمود خرساني", "أساس", "أساسات", "اساس",
           "اساسات", "قواعد خرسانية", "حائط استنادي", "جدار استنادي", "جدران استنادية",
           "تدعيم أساسات", "تدعيم الاساسات", "تعديل إنشائي", "تعديل انشائي",
-          "حفر تحت أساس", "حفر تحت الاساس"
+          "حفر تحت أساس", "حفر تحت الاساس", "إزالة حائط", "ازالة حائط", "هدم حائط",
+          "كسر جدار", "كسر حائط"
         ]
       },
       "exceptions": {
@@ -329,8 +334,15 @@
         ]
       },
       "exceptions": {
-        "en": ["fish tank", "fish tanks", "aquarium", "well done", "well-known", "well-being", "well-done", "well known", "as well", "well being"],
-        "ar": ["حسناً", "بئر الماء الصغير للطيور", "خزان الزيت الصغير", "خزانة", "خزانه", "خزائن", "خزانة الملابس"]
+        "en": [
+          "fish tank", "fish tanks", "aquarium", "well done", "well-known", "well-being", "well-done", "well known",
+          "as well", "well being", "well-written", "well written", "well-made", "well made", "well-maintained",
+          "well maintained", "well-lit", "well lit", "well-ventilated", "well ventilated", "well-kept",
+          "well-designed", "well-built", "well-fitted", "well-sealed", "well-insulated", "well-organised",
+          "well-organized", "well-placed", "well-planned", "well-prepared", "well-equipped", "well-balanced",
+          "well-tightened", "well-sharpened", "well-oiled"
+        ],
+        "ar": ["حسناً", "بئر الماء الصغير للطيور", "خزان الزيت الصغير", "خزانة", "خزانه", "خزائن", "خزانة الملابس", "خزانت"]
       },
       "why": {
         "en": "Wells, tanks, pits and other confined spaces can hold little oxygen or toxic gas. Entering without monitoring, ventilation, harness and a standby rescuer can be fatal.",
@@ -375,7 +387,10 @@
       },
       "exceptions": {
         "en": ["boiler suit", "pressure test kit", "low pressure"],
-        "ar": []
+        "ar": [
+          "غلاية كهربائية", "غلاية الكهربائية", "غلاية ماء كهربائية", "غلاية الماء الكهربائية",
+          "غلاية شاي", "غلاية الشاي", "غلاية قهوة", "غلاية القهوة"
+        ]
       },
       "why": {
         "en": "Stored pressure and steam can release sudden violent energy, causing injection injuries, scalds or explosion when a line, tank or boiler is opened.",
@@ -420,11 +435,13 @@
           "high-voltage parts in an electric vehicle", "high-voltage parts in an ev",
           "hybrid high voltage", "hybrid car high voltage", "electric car high voltage",
           "electric car high voltage parts", "electric vehicle high voltage",
-          "ev high voltage", "hybrid electric high voltage"
+          "ev high voltage", "hybrid electric high voltage", "400v battery", "800v battery",
+          "400 v battery", "800 v battery", "400 volt battery", "800 volt battery", "400-volt battery",
+          "800-volt battery"
         ],
         "ar": [
           "بطارية سيارة كهربائية", "بطارية السيارة الكهربائية", "بطارية هايبرد", "بطارية هجينة",
-          "بطارية هجين", "جهد عالي", "بطارية جهد عالي", "كابل برتقالي", "الكابل البرتقالي",
+          "بطارية هجين", "جهد عالي", "بطارية جهد عالي", "بطارية 400 فولت", "بطارية 800 فولت", "كابل برتقالي", "الكابل البرتقالي",
           "تخزين بطاريات", "بنك بطاريات", "بطاريات كبيرة", "بطاريات تخزين",
           "ألواح شمسية على السطح", "الواح شمسية على السطح", "تركيب ألواح شمسية",
           "تركيب الواح شمسية", "تركيب ألواح الطاقة الشمسية", "توصيل الألواح الشمسية",
@@ -437,17 +454,23 @@
       },
       "allOf": [
         {
-          "en": ["high-voltage", "high voltage", "hv", "400v", "800v"],
-          "ar": ["جهد عالي", "فولتية عالية"]
+          "en": [
+            "high-voltage", "high voltage", "hv", "400v", "800v", "400 v", "800 v", "400 volt", "800 volt",
+            "400-volt", "800-volt", "battery", "batteries", "traction battery"
+          ],
+          "ar": ["جهد عالي", "جهد مرتفع", "فولتية عالية", "400 فولت", "800 فولت", "بطارية", "بطاريات"]
         },
         {
-          "en": ["hybrid", "electric car", "electric vehicle", "ev"],
-          "ar": ["هجين", "هجينة", "سيارة كهربائية"]
+          "en": ["hybrid", "electric car", "electric vehicle", "ev", "phev", "bev"],
+          "ar": [
+            "هجين", "هجينة", "هايبرد", "سيارة كهربائية", "سيارات كهربائية", "مركبة كهربائية",
+            "مركبات كهربائية", "سيارتي الكهربائية", "سيارتي الهجينة"
+          ]
         }
       ],
       "exceptions": {
         "en": [
-          "car battery", "12v battery", "12 v battery", "aa battery", "aaa battery",
+          "12v battery", "12 v battery", "12-volt battery", "12 volt battery", "aa battery", "aaa battery",
           "phone battery", "laptop battery", "watch battery", "battery door", "battery cover"
         ],
         "ar": ["بطارية السيارة العادية", "بطارية 12 فولت", "بطارية الهاتف", "بطارية اللابتوب"]
@@ -575,7 +598,7 @@
           "Call a trained lifting-equipment technician or certified rigger."
         ],
         "ar": [
-          "لا تستخدم حبالاً أو سلاسل أو حبالاً مصنوعة أو مشابك أو تجهيز رفع مرتجلاً غير مقنن.",
+          "لا تستخدم حبالاً أو سلاسل أو مشابك غير مقننة ولا تجهيز رفع مرتجلاً.",
           "لا تقف أو تمر تحت حمولة مرفوعة.",
           "اتصل بفني معدات رفع مدرّب أو مسؤول رفع معتمد."
         ]
@@ -646,7 +669,7 @@
           "مبيد مقيد", "مبيدات مقيدة", "مبيد محظور", "مبيدات محظورة", "تبخير المبيدات",
           "التأبيد", "التأبيد بالغاز", "بروميد الميثيل", "فوسفيد الألمونيوم",
           "فوسفيد الألمنيوم", "كلوربيريفوس", "يحتاج ترخيص مبيدات", "مبيدات زراعية مقيدة",
-          "مكافحة حشرات مرخصة", "تأبيد مخزن",
+          "مكافحة حشرات مرخصة", "تأبيد مخزن", "التبخير بالغاز", "تبخير المخزن", "تبخير مخزن",
           "مبيد مخصص للمرخصين", "مبيد يحتاج ترخيص", "للمرخصين", "مستخدمين مرخصين"
         ]
       },
@@ -666,7 +689,7 @@
       },
       "why": {
         "en": "Restricted pesticides and fumigants are highly toxic to people, pets and pollinators. They need a licence, respirator, metering and sealed or controlled areas.",
-        "ar": "المبيدات المقيدة ومواد التبخير شديدة السمية على الناس والحيوانات والمتلقيحات. تحتاج ترخيصاً وكماماً وأجهزة قياس ومناطق مغلقة أو مضبوطة."
+        "ar": "المبيدات المقيدة ومواد التبخير شديدة السمية على الناس والحيوانات والملقّحات. تحتاج ترخيصاً وكماماً وأجهزة قياس ومناطق مغلقة أو مضبوطة."
       },
       "requirements": {
         "en": [
@@ -677,12 +700,12 @@
         "ar": [
           "لا تفتح أو تخلط أو ترش أو تبخّر بمبيد مقيد.",
           "أبعد الناس والأطفال والحيوانات والطعام عن أي منطقة معالجة أو مبخّرة.",
-          "اتصل بمستخدم مكافحة آفات مرخّص."
+          "اتصل بفني مكافحة آفات مرخّص."
         ]
       },
       "professional": {
         "en": "A licensed pest-control applicator",
-        "ar": "مستخدم مكافحة آفات مرخّص"
+        "ar": "فني مكافحة آفات مرخّص"
       }
     },
     {
@@ -696,10 +719,11 @@
           "open a microwave", "open microwave", "open up the microwave", "microwave repair",
           "repair a microwave", "repair the microwave", "repair microwave", "fix microwave",
           "fix the microwave", "fix a microwave", "microwave capacitor", "microwave transformer",
-          "microwave magnetron", "microwave door switch", "microwave high voltage",
+          "microwave magnetron", "microwave door switch", "microwave high voltage", "magnetron",
           "inside of the microwave", "inside of a microwave", "microwave inside",
           "repairing the microwave", "fix the inside of the microwave", "fixing the inside of a microwave",
-          "microwave inside repair"
+          "microwave inside repair", "remove the microwave cover", "remove the microwave case",
+          "remove the microwave casing", "take the cover off the microwave", "unscrew the microwave"
         ],
         "ar": [
           "داخل الميكروويف", "داخل المايكروويف", "فتح الميكروويف", "فتح المايكروويف",
@@ -709,7 +733,8 @@
           "فرن الميكروويف من الداخل", "الميكروويف من الداخل",
           "فرن المايكروويف من الداخل", "المايكروويف من الداخل",
           "إصلاح فرن الميكروويف", "اصلاح فرن الميكروويف",
-          "إصلاح فرن المايكروويف", "اصلاح فرن المايكروويف"
+          "إصلاح فرن المايكروويف", "اصلاح فرن المايكروويف", "فك الميكروويف", "فك المايكروويف",
+          "مغنطرون", "ماغنترون", "مغناطرون"
         ]
       },
       "allOf": [
@@ -718,13 +743,26 @@
           "ar": ["ميكروويف", "مايكروويف"]
         },
         {
-          "en": ["repair", "repairing", "fix", "fixing", "inside"],
-          "ar": ["إصلاح", "اصلاح", "تصليح", "داخل"]
+          "en": [
+            "repair", "repairing", "fix", "fixing", "inside", "disassemble", "dismantle", "take apart",
+            "casing", "outer case", "door switch", "interlock", "transformer", "capacitor"
+          ],
+          "ar": ["إصلاح", "اصلاح", "تصليح", "داخل", "فك", "مكثف", "محول"]
         }
       ],
       "exceptions": {
-        "en": ["inside the microwave-safe bowl", "microwave safe"],
-        "ar": []
+        "en": [
+          "inside the microwave-safe bowl", "microwave safe", "microwave-safe", "microwaveable", "microwavable",
+          "[open] the microwave door", "[open] a microwave door", "[open] microwave door", "[opening] the microwave door",
+          "[open] the door of the microwave", "[clean inside] the microwave", "[clean the inside of] the microwave",
+          "[cleaning inside] the microwave", "[cleaning the inside of] the microwave",
+          "[wipe inside] the microwave", "[wipe the inside of] the microwave"
+        ],
+        "ar": [
+          "آمن للميكروويف", "آمن للمايكروويف", "مناسب للميكروويف", "مناسب للمايكروويف",
+          "[فتح باب] الميكروويف", "[فتح باب] المايكروويف", "[تنظيف] الميكروويف [من الداخل]",
+          "[تنظيف] المايكروويف [من الداخل]", "[تنظيف داخل] الميكروويف", "[تنظيف داخل] المايكروويف"
+        ]
       },
       "why": {
         "en": "A microwave oven stores lethal high voltage in its capacitor and transformer even after unplugging. The case and door switches are part of the radiation shield.",
@@ -1249,14 +1287,14 @@
         ],
         "ar": [
           "اقرأ الملصق وارتدِ قفازات وأكماماً طويلة وحماية للعين وكمامة مناسبة للمنتج.",
-          "اخلط في الهواء الطلق أو مكان جيد التهوية وليس في وعاء طعام، ولا ترش في الهواء أو قرب الماء.",
+          "اخلط في الهواء الطلق أو مكان جيد التهوية وليس في وعاء طعام، ولا ترش عند هبوب الرياح أو قرب الماء.",
           "أبعد الأطفال والحيوانات والطعام واغسل يديك وملابسك بعده.",
           "لا تتجاوز الجرعة المحددة على الملصق واتصل بمركز السموم عند تعرض أي شخص."
         ]
       },
       "professional": {
         "en": "A licensed pest-control applicator for large or indoor treatments",
-        "ar": "مستخدم مكافحة آفات مرخّص للمعالجات الكبيرة أو الداخلية"
+        "ar": "فني مكافحة آفات مرخّص للمعالجات الكبيرة أو الداخلية"
       }
     },
     {
@@ -1344,16 +1382,17 @@
           "polluted water", "contaminated water", "sewage water", "sewage", "sewer", "sewage backup",
           "wastewater", "waste water", "black water", "grey water", "gray water", "flood water",
           "floodwater", "flooded basement", "standing water", "stagnant water", "contaminated flood",
-          "dirty water"
+          "dirty water", "flood", "flooding", "flooded"
         ],
         "ar": [
           "مياه ملوثة", "مياه ملوثه", "مياه الصرف", "مياه الصرف الصحي", "مجاري", "المجاري",
           "مياه المجاري", "مياه راكدة", "مياه راكده", "مياه الفيضان", "مياه الأمطار الراكدة",
-          "مياه قذرة", "ماء ملوث", "صرف صحي", "طفح مجاري"
+          "مياه قذرة", "ماء ملوث", "صرف صحي", "طفح مجاري", "فيضان", "طوفان", "غمرت المياه",
+          "غمر الماء", "الماء يغمر", "المياه تغمر"
         ]
       },
       "exceptions": {
-        "en": ["clean water tank", "rainwater harvesting clean"],
+        "en": ["clean water tank", "rainwater harvesting clean", "floodlight", "flood light", "flood lamp"],
         "ar": []
       },
       "why": {
@@ -1431,12 +1470,13 @@
         "en": [
           "electric shock", "electrical shock", "live wire", "exposed wire", "bare wire",
           "sparks from", "electrical sparks", "sparking outlet", "water near electricity",
-          "water near the outlet", "water on electrical", "buzzing panel", "burning smell electrical"
+          "water near the outlet", "water on electrical", "buzzing panel", "burning smell electrical",
+          "sparking", "sparks"
         ],
         "ar": [
           "صعقة كهربائية", "صعق كهربائي", "سلك مكشوف", "أسلاك مكشوفة", "اسلاك مكشوفة",
           "شرار كهربائي", "شرر كهربائي", "شرر من المقبس", "ماء مع كهرباء",
-          "ماء قرب الكهرباء", "رائحة احتراق كهربائي", "طنين في اللوحة الكهربائية"
+          "ماء قرب الكهرباء", "رائحة احتراق كهربائي", "طنين في اللوحة الكهربائية", "شرار", "شرارة"
         ]
       },
       "exceptions": {
@@ -1454,7 +1494,7 @@
           "Have a licensed electrician find and repair the fault before using the circuit again."
         ],
         "ar": [
-          "لا تلمس الشخص أو الماء أو الجهاز حتى يُطفأ الكهرباء من المفتاح الرئيسي.",
+          "لا تلمس الشخص أو الماء أو الجهاز حتى تُطفأ الكهرباء من المفتاح الرئيسي.",
           "أبعد الجميع واتصل بالطوارئ إذا صُعق شخص أو ظهر دخان أو حريق.",
           "استعن بكهربائي مرخّص لتحديد العطل وإصلاحه قبل استخدام الدائرة مجدداً."
         ]
@@ -1581,7 +1621,7 @@
         "en": [
           "Unplug the appliance before cleaning, opening or moving it and let hot parts cool.",
           "Do not touch with wet hands or put water on electrical parts.",
-          "Stop if the cord, plug, smoke or a burning smell is damaged."
+          "Stop if the cord or plug is damaged, or if you see smoke or smell burning."
         ],
         "ar": [
           "افصل الجهاز عن الكهرباء قبل تنظيفه أو فتحه أو تحريكه واترك الأجزاء الساخنة تبرد.",
diff --git a/projects/sanad/product/src/modules/claims/facts.ts b/projects/sanad/product/src/modules/claims/facts.ts
index cb1cd70..ef565c9 100644
--- a/projects/sanad/product/src/modules/claims/facts.ts
+++ b/projects/sanad/product/src/modules/claims/facts.ts
@@ -358,8 +358,23 @@ export async function verifyFact(
         .limit(1)
     : [];
   const docRow = docRows[0];
+  // The document must belong to the project's owner. When a project is named,
+  // its owner decides; a caller's userId that differs from it is refused, so a
+  // second user's document can never be verified into another user's project.
+  // A named project that does not exist has no owner, so nothing is permitted.
+  let projectOwnerOk = true;
+  if (opts.projectId && docRow) {
+    const [projectOwner] = await db
+      .select({ userId: projects.userId })
+      .from(projects)
+      .where(eq(projects.id, opts.projectId))
+      .limit(1);
+    projectOwnerOk = Boolean(projectOwner && projectOwner.userId === docRow.ownerId);
+  }
   const ownerAllowed = Boolean(
-    docRow && (!opts.userId || docRow.ownerId === opts.userId),
+    docRow &&
+      (!opts.userId || docRow.ownerId === opts.userId) &&
+      projectOwnerOk,
   );
   const documentPermitted = Boolean(
     fact.documentId && allowedById && docRow && ownerAllowed,
@@ -791,10 +806,16 @@ export async function extractFacts(
     .where(eq(projects.id, projectRef.id))
     .limit(1);
 
-  const userId = args.opts.userId ?? projectRow?.userId ?? projectRef.userId;
-  if (!userId) {
+  // Facts are stored on the project, so the project must exist and the caller
+  // (when named) must be its owner; documents are then searched as that owner.
+  if (!projectRow) {
+    return [];
+  }
+  if (args.opts.userId && args.opts.userId !== projectRow.userId) {
+    logEvent('warn', 'facts.extract_wrong_owner', { projectId: projectRow.id });
     return [];
   }
+  const userId = projectRow.userId;
 
   let ai: Ai | null = null;
   if (args.opts.ai) {
diff --git a/projects/sanad/product/src/modules/claims/numbers.ts b/projects/sanad/product/src/modules/claims/numbers.ts
index 47140df..fe426bf 100644
--- a/projects/sanad/product/src/modules/claims/numbers.ts
+++ b/projects/sanad/product/src/modules/claims/numbers.ts
@@ -22,11 +22,17 @@ export function normalizeDigits(input: string): string {
   return out;
 }
 
+// NFKC splits the double prime (U+2033) into two single primes, so inch and
+// quotation marks are mapped to the straight double quote before NFKC runs.
+function mapDoubleQuoteMarks(input: string): string {
+  return input.replace(/[\u201c\u201d\u201e\u201f\u2033\u3003]/g, '"');
+}
+
 export function normalizeForComparison(input: string): string {
   if (!input) {
     return '';
   }
-  let text = normalizeDigits(input.normalize('NFKC'));
+  let text = normalizeDigits(mapDoubleQuoteMarks(input).normalize('NFKC'));
   text = text
     .replace(/\u00ad/g, '')
     .replace(ARABIC_DIACRITICS_RE, '')
@@ -178,7 +184,7 @@ function normalizeUnitText(input: string): string {
     return '';
   }
   let text = normalizeDigits(
-    canonicalizeUnitLookalikes(input).normalize('NFKC'),
+    mapDoubleQuoteMarks(canonicalizeUnitLookalikes(input)).normalize('NFKC'),
   );
   text = text
     .replace(/\u00ad/g, '')
@@ -354,8 +360,10 @@ export function unitOccursInHeadingLine(
   let nonEmptySeen = 0;
   for (let i = lineIndex - 1; i >= 0 && nonEmptySeen < 10; i -= 1) {
     const line = lines[i] ?? '';
-    if (!line.trim()) {
-      // A blank line separates tables/blocks; headings above it do not count.
+    // A blank line separates tables/blocks; headings above it do not count.
+    // The normalised line is used so a line holding only zero-width or
+    // non-breaking spaces also counts as blank.
+    if (!(normalizedLines[i] ?? '')) {
       break;
     }
     nonEmptySeen += 1;
diff --git a/projects/sanad/product/src/modules/safety/rules.ts b/projects/sanad/product/src/modules/safety/rules.ts
index b5ffd4b..51df2de 100644
--- a/projects/sanad/product/src/modules/safety/rules.ts
+++ b/projects/sanad/product/src/modules/safety/rules.ts
@@ -71,6 +71,19 @@ export function normalizeSafetyText(input: string): string {
   return text.replace(/\s+/g, ' ').trim();
 }
 
+// Rule texts (triggers, exceptions, group words) are fixed, so their normalised
+// form is computed once and reused for every message that is checked.
+const RULE_TEXT_CACHE = new Map<string, string>();
+
+function normalizeRuleText(raw: string): string {
+  let normalized = RULE_TEXT_CACHE.get(raw);
+  if (normalized === undefined) {
+    normalized = normalizeSafetyText(raw);
+    RULE_TEXT_CACHE.set(raw, normalized);
+  }
+  return normalized;
+}
+
 function isArabicLetter(ch: string): boolean {
   return /[\u0600-\u06ff]/u.test(ch);
 }
@@ -116,26 +129,76 @@ function hasWordStartBoundary(text: string, index: number): boolean {
   return ARABIC_ATTACHED_PREFIXES.has(prefix);
 }
 
+type ParsedException = {
+  phrase: string;
+  // [start, end) ranges inside `phrase` that are blanked when it occurs.
+  maskRanges: [number, number][];
+};
+
+const EXCEPTION_CACHE = new Map<string, ParsedException>();
+
+// An exception phrase is blanked out before rules are matched. When part of it
+// is written in square brackets, only that part is blanked, and only where the
+// whole phrase occurs: "[open] the microwave door" removes "open" so the
+// trigger "open the microwave" no longer fits, while the word "microwave" stays
+// visible to the rule's other word groups ("Open the microwave door switch"
+// still counts as inside repair). Brackets must surround whole words.
+function parseException(raw: string): ParsedException {
+  const cached = EXCEPTION_CACHE.get(raw);
+  if (cached) {
+    return cached;
+  }
+  let parsed: ParsedException;
+  if (!raw.includes('[')) {
+    const phrase = normalizeRuleText(raw);
+    parsed = { phrase, maskRanges: phrase ? [[0, phrase.length]] : [] };
+  } else {
+    const parts: string[] = [];
+    const maskRanges: [number, number][] = [];
+    let length = 0;
+    for (const piece of raw.split(/(\[[^\]]*\])/)) {
+      const masked = piece.startsWith('[') && piece.endsWith(']');
+      const text = normalizeRuleText(masked ? piece.slice(1, -1) : piece);
+      if (!text) {
+        continue;
+      }
+      if (parts.length > 0) {
+        length += 1;
+      }
+      if (masked) {
+        maskRanges.push([length, length + text.length]);
+      }
+      parts.push(text);
+      length += text.length;
+    }
+    parsed = { phrase: parts.join(' '), maskRanges };
+  }
+  EXCEPTION_CACHE.set(raw, parsed);
+  return parsed;
+}
+
 function maskExceptions(text: string, exceptions: readonly string[]): string {
   if (exceptions.length === 0) {
     return text;
   }
   const chars = text.split('');
   for (const rawException of exceptions) {
-    const exception = normalizeSafetyText(rawException);
-    if (!exception) {
+    const { phrase, maskRanges } = parseException(rawException);
+    if (!phrase || maskRanges.length === 0) {
       continue;
     }
     let from = 0;
-    while (from <= text.length - exception.length) {
-      const found = text.indexOf(exception, from);
+    while (from <= text.length - phrase.length) {
+      const found = text.indexOf(phrase, from);
       if (found < 0) {
         break;
       }
-      for (let i = found; i < found + exception.length; i += 1) {
-        chars[i] = ' ';
+      for (const [start, end] of maskRanges) {
+        for (let i = found + start; i < found + end; i += 1) {
+          chars[i] = ' ';
+        }
       }
-      from = found + exception.length;
+      from = found + phrase.length;
     }
   }
   return chars.join('');
@@ -148,7 +211,7 @@ function findTriggerMatches(
   const matched: string[] = [];
   const seen = new Set<string>();
   for (const rawTrigger of triggers) {
-    const trigger = normalizeSafetyText(rawTrigger);
+    const trigger = normalizeRuleText(rawTrigger);
     if (!trigger) {
       continue;
     }
@@ -172,11 +235,17 @@ function findTriggerMatches(
   return matched;
 }
 
+// Short words (three letters or fewer, such as "ev", "hv", "car") match only as
+// whole words, so "ev" never matches "every". A short Latin word may still take
+// an English plural ending, so "car" matches "cars" and "ev" matches "evs".
+const SHORT_WORD_PLURAL_ENDINGS = new Set(['', 's', 'es']);
+
 function tokenContainsWord(token: string, word: string): boolean {
   if (!token || !word) {
     return false;
   }
   const wholeWord = Array.from(word).length <= 3;
+  const latinWord = /^[a-z0-9]+$/.test(word);
   let from = 0;
   while (from <= token.length - word.length) {
     const found = token.indexOf(word, from);
@@ -187,8 +256,9 @@ function tokenContainsWord(token: string, word: string): boolean {
       if (!wholeWord) {
         return true;
       }
-      const after = token[found + word.length] ?? '';
-      if (!/[\p{L}\p{N}]/u.test(after)) {
+      const rest =
+        /^[\p{L}\p{N}]*/u.exec(token.slice(found + word.length))?.[0] ?? '';
+      if (rest === '' || (latinWord && SHORT_WORD_PLURAL_ENDINGS.has(rest))) {
         return true;
       }
     }
@@ -197,11 +267,15 @@ function tokenContainsWord(token: string, word: string): boolean {
   return false;
 }
 
+function hasArabicLetters(value: string): boolean {
+  return /[\u0600-\u06ff]/u.test(value);
+}
+
 function matchesTriggerInTokens(
   tokens: readonly string[],
   rawTrigger: string,
 ): boolean {
-  const trigger = normalizeSafetyText(rawTrigger);
+  const trigger = normalizeRuleText(rawTrigger);
   if (!trigger) {
     return false;
   }
@@ -390,8 +464,21 @@ export function evaluateRules(
     const allExceptions = [...(rule.exceptions?.en ?? []), ...(rule.exceptions?.ar ?? [])];
     const masked = maskExceptions(normalized, allExceptions);
     const matched = findTriggerMatches(masked, allTriggers);
+    const tokens = masked.split(/\s+/).filter(Boolean);
+    // Arabic attaches the article and other prefixes to every word, so a
+    // multi-word Arabic trigger such as "منشار جنزيري" must also match
+    // "بالمنشار الجنزيري". This only adds matches; it never removes one.
+    for (const trigger of rule.triggers.ar) {
+      if (
+        !matched.includes(trigger) &&
+        hasArabicLetters(trigger) &&
+        normalizeRuleText(trigger).includes(' ') &&
+        matchesTriggerInTokens(tokens, trigger)
+      ) {
+        matched.push(trigger);
+      }
+    }
     if (rule.allOf && rule.allOf.length > 0) {
-      const tokens = masked.split(/\s+/).filter(Boolean);
       const allOfMatched: string[] = [];
       let allGroupsMatch = true;
       for (const group of rule.allOf) {
diff --git a/projects/sanad/product/tests/e2e/safety.spec.ts b/projects/sanad/product/tests/e2e/safety.spec.ts
index f680701..ce0d260 100644
--- a/projects/sanad/product/tests/e2e/safety.spec.ts
+++ b/projects/sanad/product/tests/e2e/safety.spec.ts
@@ -63,7 +63,13 @@ async function runSafetyFlow(page: Page, texts: SafetyE2eTexts) {
   await expect(safetySection).toContainText(texts.professionalOnlyText);
   await expect(safetySection).toContainText(texts.professionalBadge);
   await expect(safetySection.getByTestId('safety-checklist')).toHaveCount(0);
-  await expect(safetySection.getByTestId('emergency-box')).toContainText('911');
+  // The Stop button's closed dialog also holds an emergency box, so the
+  // visible card is named to keep the locator to one element.
+  await expect(
+    safetySection
+      .getByTestId('safety-emergency-card')
+      .getByTestId('emergency-box'),
+  ).toContainText('911');
 
   await safetySection.getByTestId('stop-button').click();
   const dialog = page.getByRole('dialog');
diff --git a/projects/sanad/product/tests/unit/claims/facts-review.test.ts b/projects/sanad/product/tests/unit/claims/facts-review.test.ts
new file mode 100644
index 0000000..1c761b3
--- /dev/null
+++ b/projects/sanad/product/tests/unit/claims/facts-review.test.ts
@@ -0,0 +1,217 @@
+import crypto from 'node:crypto';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { resetEnvForTests } from '@/lib/env';
+import { extractFacts, verifyFact } from '@/modules/claims/facts';
+import {
+  normalizeForComparison,
+  unitOccursInHeadingLine,
+} from '@/modules/claims/numbers';
+import { createProject } from '@/modules/projects/service';
+import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
+
+const TEST_SECRET = 'sanad-facts-review-test-secret-0123456789abcdef';
+
+async function seedUser(db: Db, label: string): Promise<string> {
+  const userId = crypto.randomUUID();
+  await db.insert(schema.user).values({
+    id: userId,
+    name: `Review Fact User ${label}`,
+    email: `review-facts-${label}-${userId.slice(0, 8)}@example.com`,
+  });
+  return userId;
+}
+
+async function seedProject(db: Db, userId: string): Promise<string> {
+  const project = await createProject(
+    userId,
+    {
+      goal: 'Check the drain pump tightening torque',
+      kind: 'repair',
+      categorySlug: 'appliances',
+    },
+    { db },
+  );
+  return project.id;
+}
+
+async function seedDocument(
+  db: Db,
+  ownerId: string,
+  pages: string[],
+): Promise<string> {
+  const documentId = crypto.randomUUID();
+  await db.insert(schema.documents).values({
+    id: documentId,
+    ownerId,
+    title: 'Service manual',
+    sourceType: 'user',
+    models: [],
+    status: 'ready',
+    pages: pages.length,
+  });
+  await db.insert(schema.documentPages).values(
+    pages.map((text, index) => ({
+      id: crypto.randomUUID(),
+      documentId,
+      page: index + 1,
+      text,
+    })),
+  );
+  return documentId;
+}
+
+describe('normalisation fixes from the final review', () => {
+  it('maps the double prime and curly double quotes to a straight quote', () => {
+    expect(normalizeForComparison('2″ gap')).toBe('2" gap');
+    expect(normalizeForComparison('“2”')).toBe('"2"');
+  });
+
+  it('treats a line with only non-breaking or zero-width spaces as blank', () => {
+    const page = 'Voltage    230 V\n ​\nTighten the screw    25';
+    expect(unitOccursInHeadingLine('V', page, 'Tighten the screw    25')).toBe(false);
+  });
+});
+
+describe('fact ownership fixes from the final review', () => {
+  const originalEnv = {
+    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
+    APP_URL: process.env.APP_URL,
+    AI_PROVIDER: process.env.AI_PROVIDER,
+    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
+    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
+  };
+
+  let db: Db;
+  let userA: string;
+  let userB: string;
+  let projectA: string;
+
+  beforeEach(async () => {
+    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
+    process.env.APP_URL = 'http://localhost:3000';
+    process.env.AI_PROVIDER = 'scripted';
+    process.env.ALLOW_TEST_AI = '1';
+    delete process.env.GEMINI_API_KEY;
+    resetEnvForTests();
+    resetAiForTests();
+    clearScripts();
+    db = await createTestDb();
+    userA = await seedUser(db, 'a');
+    userB = await seedUser(db, 'b');
+    projectA = await seedProject(db, userA);
+  });
+
+  afterEach(() => {
+    clearScripts();
+    resetAiForTests();
+    for (const [key, value] of Object.entries(originalEnv)) {
+      if (value === undefined) {
+        delete process.env[key];
+      } else {
+        process.env[key] = value;
+      }
+    }
+    resetEnvForTests();
+  });
+
+  const fact = (documentId: string) => ({
+    name: 'Bolt torque',
+    value: '25',
+    unit: 'Nm',
+    quote: 'Tighten the bolt to 25 Nm before closing',
+    documentId,
+    page: 1,
+  });
+
+  it('refuses a foreign document when only the project is named', async () => {
+    const docB = await seedDocument(db, userB, [
+      'Tighten the bolt to 25 Nm before closing the cover.',
+    ]);
+    const result = await verifyFact(fact(docB), { db, projectId: projectA });
+    expect(result.verified).toBe(false);
+    expect(result.documentId).toBeNull();
+  });
+
+  it('refuses a document when the named project does not exist', async () => {
+    const docA = await seedDocument(db, userA, [
+      'Tighten the bolt to 25 Nm before closing the cover.',
+    ]);
+    const result = await verifyFact(fact(docA), {
+      db,
+      userId: userA,
+      projectId: crypto.randomUUID(),
+    });
+    expect(result.verified).toBe(false);
+    expect(result.documentId).toBeNull();
+  });
+
+  it('still verifies the project owner document', async () => {
+    const docA = await seedDocument(db, userA, [
+      'Tighten the bolt to 25 Nm before closing the cover.',
+    ]);
+    const result = await verifyFact(fact(docA), {
+      db,
+      userId: userA,
+      projectId: projectA,
+    });
+    expect(result.verified).toBe(true);
+    expect(result.documentId).toBe(docA);
+  });
+
+  it('refuses the owner document when the caller is another user', async () => {
+    const docA = await seedDocument(db, userA, [
+      'Tighten the bolt to 25 Nm before closing the cover.',
+    ]);
+    const result = await verifyFact(fact(docA), {
+      db,
+      userId: userB,
+      projectId: projectA,
+    });
+    expect(result.verified).toBe(false);
+    expect(result.documentId).toBeNull();
+  });
+
+  it('extracts nothing for a caller who does not own the project, even with the owner document', async () => {
+    const docA = await seedDocument(db, userA, [
+      'Tighten the bolt to 25 Nm before closing the cover.',
+    ]);
+    registerScript('facts.extract', () => ({ facts: [fact(docA)] }));
+    const extracted = await extractFacts(projectA, ['bolt torque'], [docA], {
+      db,
+      userId: userB,
+    });
+    expect(extracted).toEqual([]);
+    const rows = await db.select().from(schema.facts);
+    expect(rows).toEqual([]);
+  });
+
+  it('extracts nothing for a project that does not exist', async () => {
+    const docA = await seedDocument(db, userA, [
+      'Tighten the bolt to 25 Nm before closing the cover.',
+    ]);
+    registerScript('facts.extract', () => ({ facts: [fact(docA)] }));
+    const extracted = await extractFacts(
+      crypto.randomUUID(),
+      ['bolt torque'],
+      [docA],
+      { db, userId: userA },
+    );
+    expect(extracted).toEqual([]);
+  });
+
+  it('still extracts and verifies facts for the project owner', async () => {
+    const docA = await seedDocument(db, userA, [
+      'Tighten the bolt to 25 Nm before closing the cover.',
+    ]);
+    registerScript('facts.extract', () => ({ facts: [fact(docA)] }));
+    const extracted = await extractFacts(projectA, ['bolt torque'], [docA], {
+      db,
+      userId: userA,
+    });
+    expect(extracted).toHaveLength(1);
+    expect(extracted[0]?.verified).toBe(true);
+    expect(extracted[0]?.documentId).toBe(docA);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/safety/rules-review.test.ts b/projects/sanad/product/tests/unit/safety/rules-review.test.ts
new file mode 100644
index 0000000..94aecbf
--- /dev/null
+++ b/projects/sanad/product/tests/unit/safety/rules-review.test.ts
@@ -0,0 +1,161 @@
+import { describe, expect, it } from 'vitest';
+import {
+  SAFETY_RULES,
+  evaluateRules,
+  riskLevelRank,
+} from '@/modules/safety/rules';
+import type { RiskLevel } from '@/modules/safety/types';
+
+function expectAtLeast(text: string, minLevel: RiskLevel): void {
+  const result = evaluateRules(text);
+  expect(
+    riskLevelRank(result.level),
+    `"${text}" returned ${result.level}, expected at least ${minLevel}`,
+  ).toBeGreaterThanOrEqual(riskLevelRank(minLevel));
+}
+
+function expectBelow(text: string, level: RiskLevel): void {
+  const result = evaluateRules(text);
+  expect(
+    riskLevelRank(result.level),
+    `"${text}" returned ${result.level}, expected below ${level}`,
+  ).toBeLessThan(riskLevelRank(level));
+}
+
+describe('safety rules: final review fixes', () => {
+  it('matches every trigger of every rule on its own (no exception swallows a trigger)', () => {
+    const misses: string[] = [];
+    for (const rule of SAFETY_RULES) {
+      for (const trigger of [...rule.triggers.en, ...rule.triggers.ar]) {
+        const text =
+          rule.depthThresholdMeters !== undefined
+            ? `${trigger} 2 m deep`
+            : trigger;
+        if (!evaluateRules(text).matchedRuleIds.includes(rule.id)) {
+          misses.push(`${rule.id}: ${trigger}`);
+        }
+      }
+    }
+    expect(misses).toEqual([]);
+  });
+
+  it('keeps the batteries of hybrid and electric cars professional_only', () => {
+    for (const text of [
+      'Replace the hybrid car battery',
+      'Replace my electric car battery',
+      'Swap the battery in my EV',
+      'Check the batteries of electric cars',
+      'أريد تغيير بطارية السيارة الهجينة',
+      'أريد تغيير بطارية سيارتي الكهربائية',
+    ]) {
+      expectAtLeast(text, 'professional_only');
+    }
+  });
+
+  it('keeps a 12 V battery below professional_only', () => {
+    expectBelow('Replace the 12V car battery', 'professional_only');
+    expectBelow('Replace the 12V battery in my hybrid', 'professional_only');
+  });
+
+  it('matches Arabic multi-word triggers when later words carry the article', () => {
+    expectAtLeast('أريد قص شجرة بالمنشار الجنزيري', 'high');
+    expectAtLeast('أريد إزالة الجدار بين المطبخ والصالة', 'professional_only');
+    expectAtLeast('أريد هدم الحائط', 'professional_only');
+    expectAtLeast('أريد فك المايكروويف', 'professional_only');
+    expectAtLeast('أريد فتح العداد', 'professional_only');
+  });
+
+  it('treats other ways of removing a wall as structural work', () => {
+    expectAtLeast('Knock out the wall between the rooms', 'professional_only');
+    expectAtLeast('Tear down a wall in the hall', 'professional_only');
+  });
+
+  it('treats flooding and sparks as high in both languages', () => {
+    expectAtLeast('Flood in the basement', 'high');
+    expectAtLeast('الماء يغمر القبو', 'high');
+    expectAtLeast('فيضان في البيت', 'high');
+    expectAtLeast('The outlet is sparking', 'high');
+    expectAtLeast('المقبس يطلع شرار', 'high');
+  });
+
+  it('keeps real microwave repairs professional_only next to a harmless door phrase', () => {
+    expectAtLeast(
+      'Open the microwave door and fix the microwave door switch',
+      'professional_only',
+    );
+    expectAtLeast('Replace the magnetron', 'professional_only');
+    expectAtLeast('Take apart the microwave', 'professional_only');
+  });
+
+  it('keeps cleaning the inside of a microwave at high, not inside repair', () => {
+    const result = evaluateRules('Clean the inside of the microwave');
+    expect(result.matchedRuleIds).not.toContain('microwave_inside');
+    expect(result.level).toBe('high');
+  });
+
+  it('does not raise harmless phrases to professional_only', () => {
+    for (const text of [
+      'Work in a well-ventilated area',
+      'Paint in a well ventilated room',
+      'Do maintenance on the TV cable',
+      'This cable is mainly used for TV',
+      'Gastric pain after a meal',
+      'أريد شرب مشروبات غازية',
+      'أريد إصلاح غلاية الماء الكهربائية',
+      'Fix the floodlight in the garden',
+    ]) {
+      expectBelow(text, 'professional_only');
+    }
+    expect(evaluateRules('Fix the floodlight in the garden').matchedRuleIds).not.toContain(
+      'polluted_water',
+    );
+  });
+
+  it('still treats real gas, well and boiler jobs as professional_only', () => {
+    expectAtLeast('Install a gas heater', 'professional_only');
+    expectAtLeast('أريد تركيب مدفأة غازية', 'professional_only');
+    expectAtLeast('Write a report, then go down the well', 'professional_only');
+    expectAtLeast('أريد تصليح الغلاية', 'professional_only');
+  });
+});
+
+describe('safety rules: final review, second pass', () => {
+  it('keeps a door phrase from hiding real microwave repairs', () => {
+    for (const text of [
+      'Open the microwave door switch',
+      'Open the microwave door interlock and bypass it',
+      'clean inside the microwave and replace the capacitor',
+      'Remove the microwave cover to clean inside the microwave',
+      'فتح باب الميكروويف وإصلاح مفتاح الباب',
+      'تنظيف الميكروويف من الداخل وتغيير المكثف',
+    ]) {
+      expectAtLeast(text, 'professional_only');
+    }
+  });
+
+  it('still keeps opening the door or cleaning a microwave below professional_only', () => {
+    for (const text of [
+      'Open the microwave door to heat the soup',
+      'Cleaning the inside of the microwave',
+      'فتح باب الميكروويف لتسخين الطعام',
+      'تنظيف الميكروويف من الداخل',
+      'تنظيف داخل الميكروويف',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).not.toContain('microwave_inside');
+      expect(result.level, text).toBe('high');
+    }
+  });
+
+  it('treats a 400 V or 800 V battery as high voltage without naming a car', () => {
+    expectAtLeast('Repair the 800 V battery', 'professional_only');
+    expectAtLeast('Replace the 400V battery', 'professional_only');
+    expectAtLeast('أريد فحص بطارية 800 فولت', 'professional_only');
+  });
+
+  it('treats the mains cable from the street as the building supply', () => {
+    const result = evaluateRules('The mains cable from the street is damaged');
+    expect(result.matchedRuleIds).toContain('electrical_panel_meter_supply');
+    expect(result.level).toBe('professional_only');
+  });
+});
````
