# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `9622ffe`

## Files changed by this task so far

```
 projects/sanad/product/content/regions/packs/generic.json                   |  79 +++++
 projects/sanad/product/content/regions/packs/jo.json                        | 330 ++++++++++++++++++
 projects/sanad/product/db/migrations/0023_regional.sql                      |  32 ++
 projects/sanad/product/messages/ar/regions.json                             | 223 ++++++++++++
 projects/sanad/product/messages/en/regions.json                             | 223 ++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx       |  48 +++
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  80 ++++-
 .../sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx |   8 +-
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |   8 +-
 projects/sanad/product/src/app/[locale]/(app)/region/page.tsx               | 337 ++++++++++++++++++
 projects/sanad/product/src/app/api/admin/regional/route.ts                  |  23 ++
 projects/sanad/product/src/app/api/prices/route.ts                          |  23 ++
 projects/sanad/product/src/app/api/regions/[country]/route.ts               |  22 ++
 projects/sanad/product/src/app/api/regions/report/route.ts                  |  11 +
 projects/sanad/product/src/app/api/suppliers/route.ts                       |  26 ++
 projects/sanad/product/src/app/api/suppliers/search/route.ts                |  32 ++
 projects/sanad/product/src/app/api/translate/guide/route.ts                 |  22 ++
 projects/sanad/product/src/db/schema/index.ts                               |   3 +
 projects/sanad/product/src/db/schema/learning.ts                            |  48 +++
 projects/sanad/product/src/lib/unit-defs.ts                                 | 365 ++++++++++++++++++++
 projects/sanad/product/src/lib/unit-parse.ts                                |  92 +++++
 projects/sanad/product/src/lib/units.ts                                     | 254 ++++++++++++++
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |  18 +
 projects/sanad/product/src/modules/assistant/prompts.ts                     |   3 +
 projects/sanad/product/src/modules/claims/components/FactChip.tsx           |  29 +-
 .../sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx     | 156 +++++----
 projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx |  10 +-
 projects/sanad/product/src/modules/guides/components/GuideText.tsx          |  67 +++-
 projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx    |  18 +-
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      |  24 +-
 projects/sanad/product/src/modules/guides/components/shopping-list.ts       |  90 +++++
 projects/sanad/product/src/modules/guides/display.ts                        |  45 ++-
 projects/sanad/product/src/modules/guides/progress.ts                       |  69 ++--
 projects/sanad/product/src/modules/guides/prompts.ts                        |   6 +-
 projects/sanad/product/src/modules/guides/service.ts                        |   2 +-
 projects/sanad/product/src/modules/identification/prompts.ts                |   6 +
 projects/sanad/product/src/modules/identification/service.ts                |  11 +
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 133 ++------
 .../sanad/product/src/modules/manual-search/components/SearchAnswerView.tsx | 152 +++++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |   6 +-
 .../sanad/product/src/modules/projects/components/sections/GuideSection.tsx |   3 +
 .../sanad/product/src/modules/regions/components/AdminRegionalClient.tsx    | 220 ++++++++++++
 .../sanad/product/src/modules/regions/components/GuideLanguageLabel.tsx     |  17 +
 .../sanad/product/src/modules/regions/components/GuideLanguageSwitch.tsx    | 165 +++++++++
 projects/sanad/product/src/modules/regions/components/MaterialPriceCell.tsx |  65 ++++
 .../sanad/product/src/modules/regions/components/MaterialPriceTotal.tsx     |  48 +++
 projects/sanad/product/src/modules/regions/components/PriceNotesPanel.tsx   | 271 +++++++++++++++
 .../product/src/modules/regions/components/RegionElectricitySection.tsx     |  88 +++++
 .../sanad/product/src/modules/regions/components/RegionNotesSections.tsx    |  61 ++++
 projects/sanad/product/src/modules/regions/components/RegionReportForm.tsx  | 135 ++++++++
 .../sanad/product/src/modules/regions/components/RegionStatementMeta.tsx    |  62 ++++
 projects/sanad/product/src/modules/regions/components/SupplierAddForm.tsx   | 224 ++++++++++++
 .../sanad/product/src/modules/regions/components/SupplierSearchPanel.tsx    | 259 ++++++++++++++
 projects/sanad/product/src/modules/regions/components/SuppliersPanel.tsx    | 113 ++++++
 projects/sanad/product/src/modules/regions/data-shared.ts                   | 116 +++++++
 projects/sanad/product/src/modules/regions/data.ts                          | 206 +++++++++++
 projects/sanad/product/src/modules/regions/guide-switch.ts                  | 224 ++++++++++++
 projects/sanad/product/src/modules/regions/jobs.ts                          |  50 ++-
 projects/sanad/product/src/modules/regions/material-prices.ts               | 107 ++++++
 projects/sanad/product/src/modules/regions/packs.ts                         | 266 +++++++++++++++
 projects/sanad/product/src/modules/regions/prices.ts                        | 218 ++++++++++++
 projects/sanad/product/src/modules/regions/prompts.ts                       |  58 ++++
 projects/sanad/product/src/modules/regions/service.ts                       |   8 +
 projects/sanad/product/src/modules/regions/supplier-search.ts               | 381 +++++++++++++++++++++
 projects/sanad/product/src/modules/regions/suppliers.ts                     | 214 ++++++++++++
 projects/sanad/product/src/modules/regions/translate-ai.ts                  | 221 ++++++++++++
 projects/sanad/product/src/modules/regions/translate-job.ts                 | 150 ++++++++
 projects/sanad/product/src/modules/regions/translate-shared.ts              | 149 ++++++++
 projects/sanad/product/src/modules/regions/translate.ts                     | 252 ++++++++++++++
 projects/sanad/product/src/modules/regions/translation-checks.ts            | 269 +++++++++++++++
 projects/sanad/product/src/modules/regions/translation-fields.ts            | 300 ++++++++++++++++
 projects/sanad/product/src/modules/regions/types.ts                         | 369 ++++++++++++++++++++
 projects/sanad/product/src/modules/regions/user-data.ts                     |  24 +-
 projects/sanad/product/src/modules/safety/service.ts                        |  40 ++-
 projects/sanad/product/src/server/ai/scripted-regions.ts                    | 124 +++++++
 projects/sanad/product/src/server/ai/scripted.ts                            |   9 +
 projects/sanad/product/tests/e2e/regions.spec.ts                            | 290 ++++++++++++++++
 projects/sanad/product/tests/fixtures/ai/regions.suppliers.json             |  23 ++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   9 +
 projects/sanad/product/tests/unit/accounts/regional-seed.ts                 |  78 +++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/regions/arabic-plurals.test.ts            |  29 ++
 projects/sanad/product/tests/unit/regions/packs.test.ts                     | 187 ++++++++++
 projects/sanad/product/tests/unit/regions/regional-data.test.ts             | 329 ++++++++++++++++++
 projects/sanad/product/tests/unit/regions/translation-checks.test.ts        | 145 ++++++++
 projects/sanad/product/tests/unit/regions/translation-job.test.ts           | 361 ++++++++++++++++++++
 projects/sanad/product/tests/unit/regions/units.test.ts                     | 133 ++++++++
 projects/sanad/product/tests/unit/senior/23-regional/data-service.test.ts   | 463 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/fix-a2.test.ts         |  28 ++
 projects/sanad/product/tests/unit/senior/23-regional/helpers.ts             | 263 ++++++++++++++
 .../product/tests/unit/senior/23-regional/packs-licensing-prompts.test.ts   | 519 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/routes.test.ts         | 660 ++++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/23-regional/translation-checks.edge.test.ts   | 343 +++++++++++++++++++
 .../sanad/product/tests/unit/senior/23-regional/translation-service.test.ts | 425 +++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/ui-and-prices.test.ts  | 306 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/units.edge.test.ts     | 264 +++++++++++++++
 97 files changed, 13243 insertions(+), 235 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/practicals.json b/projects/sanad/product/content/academy/practicals.json
new file mode 100644
index 0000000..e3e3a9a
--- /dev/null
+++ b/projects/sanad/product/content/academy/practicals.json
@@ -0,0 +1,2805 @@
+{
+  "version": 1,
+  "practicals": [
+    {
+      "id": "auto-l1-basics-tyre-sidewall-record",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-basics",
+      "title": {
+        "en": "Photograph a tyre sidewall and record its size and date codes",
+        "ar": "صوّر جانب إطار سيارتك وسجّل رمز المقاس ورمز تاريخ الصنع"
+      },
+      "description": {
+        "en": "I want to practise reading the markings on my car's tyres. I will photograph one tyre sidewall on my parked car and write down the size code and the date code in my own words.",
+        "ar": "أريد أن أتدرّب على قراءة العلامات على إطارات سيارتي. سأصوّر جانب إطار واحد في سيارتي المتوقفة وأكتب رمز المقاس ورمز تاريخ الصنع بكلماتي."
+      },
+      "instructions": {
+        "en": [
+          "Park the car on level ground with the engine switched off and the parking brake applied, then walk around to a tyre that is fully visible without moving anything.",
+          "Take one sharp photograph of the sidewall so the full set of markings can be read, and a second wider photograph showing which wheel you chose.",
+          "Copy the size code and the date code exactly into your notes, then explain what each part of the size code tells you about the tyre."
+        ],
+        "ar": [
+          "أوقف السيارة على أرض مستوية مع إطفاء المحرك وتشغيل فرامل اليد، ثم تجوّل حولها واختر إطارًا ظاهرًا بالكامل من دون تحريك أي شيء.",
+          "التقط صورة واضحة لجانب الإطار بحيث تظهر جميع العلامات، وصورة أوسع تُبيّن العجلة التي اخترتها.",
+          "انسخ رمز المقاس ورمز تاريخ الصنع كما يظهران في الملاحظات، ثم اشرح ما يعنيه كل جزء من رمز المقاس."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A close, sharp photo of the tyre sidewall showing the complete size and date markings",
+          "A wider photo showing the chosen wheel and its position on the parked car"
+        ],
+        "ar": [
+          "صورة قريبة وواضحة لجانب الإطار تُظهر رمز المقاس وتاريخ الصنع كاملين",
+          "صورة أوسع تُظهر العجلة المختارة وموقعها في السيارة المتوقفة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The sidewall photo is sharp enough to read the size code and date code without guessing.",
+          "Both codes are copied accurately into the written notes.",
+          "The explanation of the size code matches the markings visible in the photo.",
+          "The wider photo clearly shows which wheel on the car was inspected."
+        ],
+        "ar": [
+          "صورة جانب الإطار واضحة بما يكفي لقراءة رمز المقاس ورمز التاريخ دون تخمين.",
+          "نُقل الرمزان بدقة إلى الملاحظات المكتوبة.",
+          "شرح رمز المقاس يتوافق مع العلامات الظاهرة في الصورة.",
+          "الصورة الأوسع توضّح العجلة التي جرى فحصها في السيارة."
+        ]
+      }
+    },
+    {
+      "id": "auto-l1-basics-dashboard-warning-survey",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-basics",
+      "title": {
+        "en": "Survey the dashboard warning symbols in your car",
+        "ar": "استكشف رموز التحذير في لوحة عدادات سيارتك"
+      },
+      "description": {
+        "en": "I would like to understand the warning lights on my dashboard before I need them. I will sit in the parked car, switch the ignition to the accessory position and record which symbols appear and what each one means from the handbook.",
+        "ar": "أريد أن أفهم إشارات التحذير في لوحة عدادات سيارتي قبل أن أحتاج إليها. سأجلس في السيارة المتوقفة وأشغّل وضع الملحقات وأسجّل الرموز التي تظهر ومعنى كل رمز من الكتيّب."
+      },
+      "instructions": {
+        "en": [
+          "With the car parked safely and the engine not running, turn the ignition on without starting the engine, look at the dashboard and write down every warning symbol that lights up.",
+          "Take clear photographs of the instrument cluster and compare each symbol with the owner's handbook entry.",
+          "Sort the symbols into red warnings that mean stop safely and amber alerts that mean arrange a check, and explain your reasoning for each one."
+        ],
+        "ar": [
+          "والسيارة متوقفة بأمان، شغّل الإشعال من دون تشغيل المحرك وانظر إلى لوحة العدادات وسجّل كل رمز تحذير يضيء.",
+          "التقط صورًا واضحة لمجموعة العدادات وقارن كل رمز بما ورد في كتيّب المالك.",
+          "صنّف الرموز إلى تحذيرات حمراء تعني التوقف بأمان وتنبيهات صفراء تعني ترتيب فحص، مع شرح سبب تصنيفك لكل رمز."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the dashboard instrument cluster with the visible warning symbols",
+          "A close photo of the page in the owner's handbook that explains the symbols"
+        ],
+        "ar": [
+          "صورة لمجموعة عدادات لوحة القيادة تظهر فيها رموز التحذير",
+          "صورة قريبة لصفحة كتيّب المالك التي تشرح الرموز"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "At least four dashboard symbols are listed with their handwritten or typed meaning.",
+          "The photo of the instrument cluster matches the listed symbols.",
+          "Red stop warnings and amber service alerts are placed in the correct groups.",
+          "The handbook reference is named and matches the symbols shown."
+        ],
+        "ar": [
+          "ذُكر أربعة رموز على الأقل مع معناها كتابةً.",
+          "صورة مجموعة العدادات تطابق الرموز المذكورة.",
+          "وُضعت تحذيرات التوقف الحمراء وتنبيهات الصيانة الصفراء في المجموعتين الصحيحتين.",
+          "أُشير إلى مرجع الكتيّب وهو يطابق الرموز الظاهرة."
+        ]
+      }
+    },
+    {
+      "id": "auto-l1-routine-tyre-condition-walkaround",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-routine-checks",
+      "title": {
+        "en": "Photograph and record the condition of all four tyres",
+        "ar": "صوّر حالة الإطارات الأربعة وسجّلها"
+      },
+      "description": {
+        "en": "My tyres look worn and I want to check them carefully. I will walk around my parked car, photograph the tread of each tyre and write down anything that looks uneven, cracked or embedded in the rubber.",
+        "ar": "تبدو إطارات سيارتي متآكلة وأريد فحصها بعناية. سأطوف حول سيارتي المتوقفة وأصوّر مداس كل إطار وأكتب أي شيء يبدو غير متساوٍ أو متشققًا أو عالقًا في المطاط."
+      },
+      "instructions": {
+        "en": [
+          "Park on level ground, switch off the engine and use a torch to look along the tread of each tyre from a safe standing position.",
+          "Photograph each tyre tread clearly and one sidewall area showing any crack, bulge or embedded object.",
+          "Write a short record for each wheel that separates what you can see from any guess about the cause, and state which wheel would need a professional check."
+        ],
+        "ar": [
+          "أوقف السيارة على أرض مستوية وأطفئ المحرك واستخدم مصباحًا للنظر إلى مداس كل إطار من وضعية وقوف آمنة.",
+          "صوّر مداس كل إطار بوضوح وصوّر جزءًا من جانبه إذا ظهر فيه تشقق أو انتفاخ أو جسم عالق.",
+          "اكتب سجلًا قصيرًا لكل عجلة يفصل ما تراه عن أي تخمين للسبب، وحدّد العجلة التي تحتاج إلى فحص مختص."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A clear photo of the tread on each of the four tyres",
+          "A close photo of any visible crack, bulge or embedded object found"
+        ],
+        "ar": [
+          "صورة واضحة لمداس كل إطار من الإطارات الأربعة",
+          "صورة قريبة لأي تشقق أو انتفاخ أو جسم عالق ظاهر"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "All four tyres have their own identifying photo and note.",
+          "Observed wear or damage is described without inventing a cause.",
+          "The record clearly separates visible facts from questions for a technician.",
+          "Any tyre that looks unsafe is named and marked for professional attention."
+        ],
+        "ar": [
+          "لكل إطار من الإطارات الأربعة صورته وملاحظته الخاصة.",
+          "وُصف التآكل أو الضرر الظاهر من دون اختراع سبب.",
+          "يفصل السجل بوضوح بين الحقائق المرئية والأسئلة الموجّهة للفني.",
+          "أُشير إلى أي إطار يبدو غير آمن وحُدّد لفحص مختص."
+        ]
+      }
+    },
+    {
+      "id": "auto-l1-routine-fluid-reservoir-photo",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-routine-checks",
+      "title": {
+        "en": "Photograph the under-bonnet fluid reservoirs and their caps",
+        "ar": "صوّر خزانات السوائل تحت غطاء المحرك وأغطيتها"
+      },
+      "description": {
+        "en": "I keep confusing the reservoirs under my bonnet. I will open the bonnet on a cold parked car, photograph each reservoir and its cap symbol, and record which fluid belongs where according to my handbook.",
+        "ar": "أخلط بين خزانات السوائل تحت غطاء محرك سيارتي. سأفتح الغطاء والمحرك بارد والسيارة متوقفة، وأصوّر كل خزان ورمز غطائه، وأسجّل نوع السائل المناسب لكل خزان وفق الكتيّب."
+      },
+      "instructions": {
+        "en": [
+          "Wait until the engine is completely cool, then open the bonnet and secure it as described in the handbook.",
+          "Photograph each translucent reservoir and the symbol printed on its cap without removing any cap.",
+          "Write a simple map that links each photograph to the fluid named in the handbook and notes any reservoir that is below its marked line."
+        ],
+        "ar": [
+          "انتظر حتى يبرد المحرك تمامًا، ثم افتح غطاء المحرك وثبّته كما يوضح الكتيّب.",
+          "صوّر كل خزان شفاف والرمز المطبوع على غطائه من دون نزع أي غطاء.",
+          "اكتب خريطة بسيطة تربط كل صورة بالسائل المذكور في الكتيّب وتذكر أي خزان يقع دون علامة الحد."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of each identified reservoir with its cap symbol visible",
+          "A photo of the handbook fluid chart or page used for the names"
+        ],
+        "ar": [
+          "صورة لكل خزان محدّد يظهر فيها رمز الغطاء",
+          "صورة لجدول السوائل أو صفحة الكتيّب المستخدمة لمعرفة الأسماء"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Each reservoir photo is clear enough to match a symbol and a location.",
+          "The written map names the correct fluid for each reservoir from the handbook.",
+          "Low fluid levels are noted as observations without adding any fluid.",
+          "The notes state that hot engines and pressurised caps are not touched."
+        ],
+        "ar": [
+          "كل صورة خزان واضحة بما يكفي لمطابقتها برمز وموقع.",
+          "تسمّي الخريطة المكتوبة السائل الصحيح لكل خزان وفق الكتيّب.",
+          "ذُكرت المستويات المنخفضة كملاحظات من دون إضافة أي سائل.",
+          "تذكر الملاحظات عدم لمس المحرك الساخن أو الأغطية المضغوطة."
+        ]
+      }
+    },
+    {
+      "id": "auto-l1-powertrain-four-stroke-diagram",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-powertrain-foundations",
+      "title": {
+        "en": "Explain the four strokes of a petrol engine with your own sketch",
+        "ar": "اشرح أشواط محرك البنزين الأربعة برسم من إعدادك"
+      },
+      "description": {
+        "en": "I am learning how a petrol engine turns fuel into motion. I will draw the four strokes, label intake, compression, power and exhaust, and write one sentence for each stroke about what the piston and valves are doing.",
+        "ar": "أتعلم كيف يحوّل محرك البنزين الوقود إلى حركة. سأرسم الأشواط الأربعة وأسمّي السحب والضغط والقدرة والعادم، وأكتب جملة لكل شوط عن حركة المكبس والصمامات."
+      },
+      "instructions": {
+        "en": [
+          "Draw four simple cylinders side by side and mark the piston position and valve state for each stroke.",
+          "Label each drawing with the stroke name and add a short note describing what happens to the air and fuel mixture.",
+          "Photograph your sketch and explain in writing the order in which the strokes happen and why the engine needs a starter motor."
+        ],
+        "ar": [
+          "ارسم أربع أسطوانات بسيطة جنبًا إلى جنب وحدّد موضع المكبس وحالة الصمامات في كل شوط.",
+          "سمِّ كل رسمة باسم الشوط وأضف ملاحظة قصيرة تصف ما يحدث لخليط الهواء والوقود.",
+          "صوّر رسمك واشرح كتابةً ترتيب حدوث الأشواط ولماذا يحتاج المحرك إلى بادئ تشغيل."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A well-lit photo of the complete four-stroke sketch",
+          "A close photo of the labels used for piston and valve positions"
+        ],
+        "ar": [
+          "صورة واضحة للرسم الكامل لأشواط المحرك الأربعة",
+          "صورة قريبة للتسميات المستخدمة لمواضع المكبس والصمامات"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "All four strokes are drawn and named in the correct order.",
+          "The piston and valve positions are consistent with each stroke.",
+          "Each stroke has an accurate short explanation in the learner's own words.",
+          "The explanation of the starter motor matches the role shown in the notes."
+        ],
+        "ar": [
+          "رُسمت الأشواط الأربعة وسُمّيت بالترتيب الصحيح.",
+          "مواضع المكبس والصمامات متوافقة مع كل شوط.",
+          "لكل شوط شرح قصير دقيق بكلمات المتعلّم.",
+          "شرح بادئ التشغيل يتوافق مع دوره المذكور في الملاحظات."
+        ]
+      }
+    },
+    {
+      "id": "auto-l1-powertrain-belt-hose-survey",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-powertrain-foundations",
+      "title": {
+        "en": "Photograph the visible belts and hoses on a cold engine",
+        "ar": "صوّر السيور والخراطيم الظاهرة في محرك بارد"
+      },
+      "description": {
+        "en": "I want to learn what healthy belts and hoses look like on my car. I will inspect them from above with the engine off and cold, photograph anything that looks cracked or frayed, and write a careful observation record.",
+        "ar": "أريد أن أعرف شكل السيور والخراطيم السليمة في سيارتي. سأفحصها من الأعلى والمحرك مطفأ وبارد، وأصوّر أي جزء يبدو متشققًا أو مهترئًا، وأكتب سجل ملاحظات دقيقًا."
+      },
+      "instructions": {
+        "en": [
+          "Keep the engine off and cool, open the bonnet and locate the visible drive belt and rubber hoses without touching moving parts.",
+          "Photograph each visible belt and hose from above, including any area that shows cracks, swelling or shiny wear marks.",
+          "Record the location and appearance of each item, and mark any concern as something for a mechanic to inspect rather than something to repair yourself."
+        ],
+        "ar": [
+          "أبقِ المحرك مطفأً وباردًا، وافتح الغطاء وحدّد سير الحركة والخراطيم المطاطية الظاهرة من دون لمس الأجزاء المتحركة.",
+          "صوّر كل سير وخرطوم ظاهر من الأعلى، بما في ذلك أي منطقة تظهر فيها تشققات أو انتفاخ أو آثار تآكل لامعة.",
+          "سجّل موقع كل جزء ومظهره، وحدّد أي مخاوف كأمور تحتاج إلى فحص ميكانيكي لا إلى إصلاح ذاتي."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "An overhead photo of each visible belt or hose in its normal position",
+          "A close photo of any crack, swelling or wear mark you noticed"
+        ],
+        "ar": [
+          "صورة من الأعلى لكل سير أو خرطوم ظاهر في موضعه الطبيعي",
+          "صورة قريبة لأي تشقق أو انتفاخ أو أثر تآكل لاحظته"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "At least one belt and one hose are identified with photos.",
+          "Observations describe appearance and location without guessing a failure cause.",
+          "Any damage is clearly marked for a qualified mechanic.",
+          "The record confirms the engine was cold and the process stayed observation-only."
+        ],
+        "ar": [
+          "حُدّد سير واحد وخرطوم واحد على الأقل مع الصور.",
+          "تصف الملاحظات المظهر والموقع من دون تخمين سبب العطل.",
+          "أُشير بوضوح إلى أي ضرر ليفحصه ميكانيكي مؤهل.",
+          "يؤكد السجل أن المحرك كان باردًا وأن العمل بقي للملاحظة فقط."
+        ]
+      }
+    },
+    {
+      "id": "auto-l1-chassis-pressure-placard-hunt",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-chassis-electrical-basics",
+      "title": {
+        "en": "Find and photograph the tyre pressure placard in your car",
+        "ar": "اعثر على ملصق ضغط الإطارات في سيارتك وصوّره"
+      },
+      "description": {
+        "en": "I need to know the pressure my car's manufacturer recommends for its tyres. I will find the pressure placard on the door pillar or fuel flap, photograph it clearly and record the front and rear figures from it in my notes.",
+        "ar": "أحتاج إلى معرفة ضغط الإطارات الموصى به من الشركة المصنّعة لسيارتي. سأبحث عن ملصق الضغط على قائم الباب أو غطاء الوقود وأصوّره بوضوح وأسجّل قيم الأمام والخلف منه في ملاحظاتي."
+      },
+      "instructions": {
+        "en": [
+          "With the car parked and switched off, check the driver door pillar, fuel flap and handbook for the tyre pressure placard.",
+          "Photograph the placard straight on so every row and column is readable, then take a wider photo showing where it is fixed.",
+          "Copy the recommended front and rear pressure values into your notes and say which unit the placard uses."
+        ],
+        "ar": [
+          "والسيارة متوقفة ومطفأة، افحص قائم باب السائق وغطاء الوقود والكتيّب بحثًا عن ملصق ضغط الإطارات.",
+          "صوّر الملصق من الأمام مباشرة بحيث يُقرأ كل صف وعمود، ثم خذ صورة أوسع تُظهر مكان تثبيته.",
+          "انسخ قيم ضغط الأمام والخلف الموصى بها في الملاحظات واذكر وحدة القياس المستخدمة في الملصق."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A straight-on photo of the pressure placard with all text readable",
+          "A wider photo showing where the placard is located on the car"
+        ],
+        "ar": [
+          "صورة للملصق من الأمام مباشرة تُظهر جميع الكتابة بوضوح",
+          "صورة أوسع تُظهر مكان وجود الملصق في السيارة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The placard photo is sharp enough to read the pressure table.",
+          "The location of the placard is described and shown in the wider photo.",
+          "The copied figures match the placard rows for front and rear tyres.",
+          "The unit printed on the placard is recorded correctly."
+        ],
+        "ar": [
+          "صورة الملصق واضحة بما يكفي لقراءة جدول الضغط.",
+          "وُصف موقع الملصق وأُظهر في الصورة الأوسع.",
+          "القيم المنسوخة تطابق صفوف الملصق للإطارات الأمامية والخلفية.",
+          "وُحدّدت وحدة القياس المطبوعة على الملصق بشكل صحيح."
+        ]
+      }
+    },
+    {
+      "id": "auto-l1-chassis-fastener-tool-match",
+      "field": "automotive",
+      "level": 1,
+      "moduleSlug": "auto-l1-chassis-electrical-basics",
+      "title": {
+        "en": "Match your hand tools to visible fasteners without loosening them",
+        "ar": "طابق أدواتك اليدوية مع البراغي الظاهرة من دون فكّها"
+      },
+      "description": {
+        "en": "I want to recognise which tool fits which fastener before I start work. I will look at exposed bolts and screws on my parked car and on a household bracket, match each with the correct spanner or screwdriver from my toolbox, and photograph the matches.",
+        "ar": "أريد أن أتعرّف على الأداة المناسبة لكل مثبّت قبل بدء العمل. سأنظر إلى البراغي والمسامير الظاهرة في سيارتي المتوقفة وفي حامل منزلي، وأطابق كلًّا منها مع المفتاح أو المفك المناسب من صندوق أدواتي، وأصوّر المطابقات."
+      },
+      "instructions": {
+        "en": [
+          "Choose five visible fasteners that can be reached safely without moving any part of the car or bracket.",
+          "Place the matching tool beside each fastener without turning it and photograph the pair from above.",
+          "Write a short table that names the fastener shape, the tool used and one sign that the tool fits properly."
+        ],
+        "ar": [
+          "اختر خمس مثبتات ظاهرة يمكن الوصول إليها بأمان من دون تحريك أي جزء من السيارة أو الحامل.",
+          "ضع الأداة المناسبة بجانب كل مثبت من دون إدارته وصوّر الزوج من الأعلى.",
+          "اكتب جدولًا قصيرًا يذكر شكل المثبت والأداة المستخدمة وعلامة واحدة تدل على ملاءمة الأداة."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo for each of the five fastener and tool pairs",
+          "A photo of the tool table written for the exercise"
+        ],
+        "ar": [
+          "صورة لكل زوج من أزواج المثبتات والأدوات الخمسة",
+          "صورة لجدول الأدوات المكتوب لهذا التمرين"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Five different fasteners are photographed with a tool placed beside each one.",
+          "The tool shape matches the fastener head or nut in every pair.",
+          "The written table names the shape and a fit check for each pair.",
+          "The notes confirm no fastener was turned or loosened."
+        ],
+        "ar": [
+          "صُوّرت خمسة مثبتات مختلفة مع أداة موضوعة بجانب كل واحد.",
+          "شكل الأداة يطابق رأس المثبت أو الصامولة في كل زوج.",
+          "يذكر الجدول المكتوب الشكل وعلامة الملاءمة لكل زوج.",
+          "تؤكد الملاحظات عدم إدارة أي مثبت أو فكّه."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-servicing-air-filter-inspection",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-basic-servicing",
+      "title": {
+        "en": "Inspect and photograph the engine air filter housing",
+        "ar": "افحص وصوّر علبة فلتر هواء المحرك"
+      },
+      "description": {
+        "en": "My car is due for a routine check and I want to see what the air filter looks like. I will open the housing clips on a cold parked car, photograph the old filter and the housing, and write down whether it looks clean, dusty or blocked before closing it correctly.",
+        "ar": "حان وقت الفحص الدوري لسيارتي وأريد رؤية شكل فلتر الهواء. سأفتح مشابك العلبة والمحرك بارد والسيارة متوقفة، وأصوّر الفلتر القديم والعلبة، وأكتب هل يبدو نظيفًا أم مغبرًا أم مسدودًا قبل إغلاقها بشكل صحيح."
+      },
+      "instructions": {
+        "en": [
+          "Park with the engine off and cool, locate the air filter housing and release its clips or screws carefully.",
+          "Lift out the filter without shaking dirt into the intake, photograph both faces and photograph the inside of the housing.",
+          "Seat the filter with its airflow arrow in the same direction, close the housing fully, and record whether you would keep or replace the filter."
+        ],
+        "ar": [
+          "أوقف السيارة والمحرك مطفأ وبارد، وحدّد علبة فلتر الهواء وافتح مشابكها أو براغيها بحذر.",
+          "أخرج الفلتر من دون هزّ الغبار نحو المدخل، وصوّر وجهيه وصوّر داخل العلبة.",
+          "أعد الفلتر بحيث يشير سهم تدفق الهواء في الاتجاه نفسه، وأغلق العلبة بإحكام، وسجّل هل ستبقي الفلتر أم تستبدله."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of both sides of the air filter in good light",
+          "A photo of the open housing and a photo showing it closed again"
+        ],
+        "ar": [
+          "صورة لوجهي فلتر الهواء في إضاءة جيدة",
+          "صورة للعلبة مفتوحة وصورة تُظهرها مغلقة مجددًا"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The filter and open housing are photographed, and the housing is photographed again once closed.",
+          "The airflow arrow direction matches the original position in the notes.",
+          "The decision to keep or replace is supported by visible dirt or damage in the photo.",
+          "The housing clips or screws are shown fully refitted."
+        ],
+        "ar": [
+          "صُوّر الفلتر والعلبة مفتوحة، ثم صُوّرت العلبة مجددًا بعد إغلاقها.",
+          "اتجاه سهم تدفق الهواء يطابق الوضع الأصلي في الملاحظات.",
+          "قرار الإبقاء أو الاستبدال مدعوم بالغبار أو الضرر الظاهر في الصورة.",
+          "تظهر مشابك العلبة أو براغيها معادة بالكامل."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-servicing-battery-terminals-survey",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-basic-servicing",
+      "title": {
+        "en": "Photograph the battery terminals and check for corrosion",
+        "ar": "صوّر أقطاب البطارية وافحص وجود التآكل"
+      },
+      "description": {
+        "en": "I want to check my car battery safely. I will photograph the battery top and terminals, look for white or blue-green crust and loose cables, and record what I see without touching the terminals or removing any cover.",
+        "ar": "أريد فحص بطارية سيارتي بأمان. سأصوّر سطح البطارية وأقطابها وأبحث عن ترسبات بيضاء أو خضراء مزرقّة وكابلات مرتخية وأسجّل ما أراه من دون لمس الأقطاب أو نزع أي غطاء."
+      },
+      "instructions": {
+        "en": [
+          "Open the bonnet on a parked car with the engine off and locate the battery without touching its terminals.",
+          "Photograph the battery top from above and take close photos of both terminals and their cable clamps.",
+          "Record any chalky or green-blue deposit, any loose clamp or any swelling, and finish by listing the safety steps you would take before a mechanic works on it."
+        ],
+        "ar": [
+          "افتح غطاء المحرك والسيارة متوقفة والمحرك مطفأ وحدّد البطارية من دون لمس أقطابها.",
+          "صوّر سطح البطارية من الأعلى وصوّر كلا القطبين ومشابك الكابلات عن قرب.",
+          "سجّل أي ترسبات طباشيرية أو خضراء مزرقّة وأي مشبك مرتخٍ أو انتفاخ، واختم بذكر خطوات السلامة قبل عمل الميكانيكي عليها."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "An overhead photo of the battery top and both terminals",
+          "Close photos of the positive and negative terminal clamps"
+        ],
+        "ar": [
+          "صورة من الأعلى لسطح البطارية وكلا القطبين",
+          "صورتان قريبتان لمشبكي القطب الموجب والسالب"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Both battery terminals appear clearly in the photos.",
+          "Corrosion, looseness or swelling is described only where visible in the photos.",
+          "The safety notes mention keeping metal tools away and wearing eye protection.",
+          "No terminal cover or clamp is shown removed by the learner."
+        ],
+        "ar": [
+          "يظهر قطبا البطارية بوضوح في الصور.",
+          "وُصف التآكل أو الارتخاء أو الانتفاخ حيث يظهر في الصور فقط.",
+          "تذكر ملاحظات السلامة إبعاد الأدوات المعدنية ولبس حماية العين.",
+          "لا يظهر في الصور أن المتعلّم نزع غطاء القطب أو المشبك."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-brakes-cooling-tread-depth-photo",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-brakes-cooling",
+      "title": {
+        "en": "Measure and photograph tyre tread on all four wheels",
+        "ar": "قِس وصوّر مداس الإطارات في العجلات الأربع"
+      },
+      "description": {
+        "en": "I want to know whether my tyres are still safe in wet weather. I will use a simple tread gauge at several points across each tyre, photograph the gauge reading and write down the readings and the wear pattern for each wheel.",
+        "ar": "أريد أن أعرف إن كانت إطارات سيارتي ما زالت آمنة في الطقس الممطر. سأستخدم مقياس مداس بسيطًا في عدة نقاط عبر كل إطار، وأصوّر قراءة المقياس وأسجّل القراءات ونمط التآكل لكل عجلة."
+      },
+      "instructions": {
+        "en": [
+          "Park on level ground with the engine off and the parking brake applied, then choose a safe spot to reach each tread without crouching under the car.",
+          "Place the gauge in the main tread grooves at three positions across each tyre and photograph the gauge in place.",
+          "Write down each reading and compare the inner, centre and outer values to describe whether wear is even or stronger on one side."
+        ],
+        "ar": [
+          "أوقف السيارة على أرض مستوية مع إطفاء المحرك وتشغيل فرامل اليد، ثم اختر موضعًا آمنًا للوصول إلى كل مداس من دون النزول تحت السيارة.",
+          "ضع المقياس في أخاديد المداس الرئيسية في ثلاثة مواضع عبر كل إطار وصوّر المقياس في مكانه.",
+          "سجّل كل قراءة وقارن قيم الوسط والداخل والخارج لتصف هل التآكل متساوٍ أم أقوى في جانب واحد."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the tread gauge in place on each tyre",
+          "A wider photo identifying the wheel for the worst reading"
+        ],
+        "ar": [
+          "صورة لمقياس المداس في مكانه على كل إطار",
+          "صورة أوسع تُحدّد العجلة التي سُجّلت لها أقل قراءة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Each of the four tyres has readings recorded from the photographed gauge.",
+          "The wear comparison correctly identifies any uneven inner or outer wear.",
+          "The wheel with the lowest reading is clearly identified in the photo and notes.",
+          "The record recommends a professional check if any tyre looks worn or damaged."
+        ],
+        "ar": [
+          "لكل إطار من الإطارات الأربعة قراءات مسجلة من المقياس الظاهر في الصورة.",
+          "تُحدّد مقارنة التآكل بشكل صحيح أي تآكل غير متساوٍ في الجهة الداخلية أو الخارجية.",
+          "العجلة ذات أقل قراءة محدّدة بوضوح في الصورة والملاحظات.",
+          "يوصي السجل بفحص مختص إذا بدا أي إطار متآكلًا أو تالفًا."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-brakes-cooling-coolant-level-cold",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-brakes-cooling",
+      "title": {
+        "en": "Check the coolant reservoir level on a cold engine",
+        "ar": "افحص مستوى سائل التبريد في الخزان والمحرك بارد"
+      },
+      "description": {
+        "en": "I want to see whether my cooling system is losing fluid. I will look at the translucent coolant reservoir when the engine is completely cold, photograph the level against the marks and record any crust around the cap or hose.",
+        "ar": "أريد أن أعرف إن كان نظام التبريد يفقد سائلًا. سأنظر إلى خزان سائل التبريد الشفاف عندما يكون المحرك باردًا تمامًا، وأصوّر المستوى مقابل العلامات وأسجّل أي ترسبات حول الغطاء أو الخرطوم."
+      },
+      "instructions": {
+        "en": [
+          "Leave the car parked long enough for the engine to cool completely before opening the bonnet.",
+          "Photograph the side of the coolant reservoir so the level and the minimum and maximum marks are both visible, without opening the cap.",
+          "Record the level as low, between marks or high, note any crust or damp area nearby, and state that a hot cap must never be opened."
+        ],
+        "ar": [
+          "اترك السيارة متوقفة مدة كافية ليبرد المحرك تمامًا قبل فتح غطاء المحرك.",
+          "صوّر جانب خزان سائل التبريد بحيث يظهر المستوى وعلامتا الحد الأدنى والأعلى معًا، من دون فتح الغطاء.",
+          "سجّل المستوى منخفضًا أو بين العلامتين أو مرتفعًا، واذكر أي ترسبات أو رطوبة قريبة، وأكّد عدم فتح الغطاء الساخن أبدًا."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A side photo of the coolant reservoir showing the level and reference marks",
+          "A close photo of the cap and nearby hose joints with any residue"
+        ],
+        "ar": [
+          "صورة جانبية لخزان سائل التبريد يظهر فيها المستوى وعلامات المرجع",
+          "صورة قريبة للغطاء ووصلات الخرطوم القريبة مع أي ترسبات"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The reservoir level is clearly visible against its marked range in the photo.",
+          "The written level matches what the photograph shows.",
+          "Any residue or damp patch is described with its location.",
+          "The safety note says the cap was not opened and the engine was cold."
+        ],
+        "ar": [
+          "مستوى الخزان ظاهر بوضوح مقابل مداه المحدّد في الصورة.",
+          "المستوى المكتوب يطابق ما تُظهره الصورة.",
+          "وُصفت أي ترسبات أو بقعة رطبة مع موقعها.",
+          "تذكر ملاحظة السلامة أن الغطاء لم يُفتح وأن المحرك كان باردًا."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-electrical-fuse-map-photo",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-electrical-lighting",
+      "title": {
+        "en": "Photograph the fuse box cover map and locate two fuses",
+        "ar": "صوّر خريطة غطاء صندوق الفيوزات وحدّد فيوزين"
+      },
+      "description": {
+        "en": "I want to understand what the fuses in my car control before something stops working. With the ignition off, I will photograph the fuse box cover diagram and the matching fuse positions for two listed circuits, without pulling or replacing any fuse.",
+        "ar": "أريد أن أفهم ما تتحكم به الفيوزات في سيارتي قبل تعطّل أي شيء. مع إطفاء الإشعال، سأصوّر مخطط غطاء صندوق الفيوزات ومواضع الفيوزين المطابقين لدائرتين مذكورتين، من دون سحب أي فيوز أو استبداله."
+      },
+      "instructions": {
+        "en": [
+          "With the ignition off and the car parked, open the fuse box cover carefully and check the diagram printed inside.",
+          "Choose two listed circuits such as lights and cabin fan, find their fuse positions and photograph the cover map beside the fuse box showing those positions.",
+          "Write down the circuit names, fuse positions and ratings printed on the map, and explain why a blown fuse should be investigated rather than replaced with a higher-rated fuse."
+        ],
+        "ar": [
+          "مع إطفاء الإشعال والسيارة متوقفة، افتح غطاء صندوق الفيوزات بحذر وافحص المخطط المطبوع في داخله.",
+          "اختر دائرتين مذكورتين مثل الإنارة ومروحة المقصورة، وحدّد موضعي فيوزيهما وصوّر خريطة الغطاء بجانب الصندوق مع إظهار الموضعين.",
+          "اكتب أسماء الدائرتين وموضعي الفيوزين والقيم المطبوعة على الخريطة، واشرح لماذا يجب البحث عن سبب احتراق الفيوز لا استبداله بفيوز أعلى تصنيفًا."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A readable photo of the fuse box cover diagram",
+          "A photo of the open fuse box with the two chosen fuse positions identifiable"
+        ],
+        "ar": [
+          "صورة واضحة لمخطط غطاء صندوق الفيوزات",
+          "صورة لصندوق الفيوزات مفتوحًا مع إمكانية تمييز موضعي الفيوزين المختارين"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The cover diagram photo is sharp enough to read circuit names and positions.",
+          "The two chosen circuits match the identified positions in the fuse box photo.",
+          "The written ratings match those printed on the cover map.",
+          "The explanation states that a repeat fuse blow needs diagnosis, not a larger fuse."
+        ],
+        "ar": [
+          "صورة مخطط الغطاء واضحة بما يكفي لقراءة أسماء الدوائر ومواضعها.",
+          "الدائرتان المختارتان تطابقان الموضعين المحدّدين في صورة صندوق الفيوزات.",
+          "التصنيفات المكتوبة تطابق ما هو مطبوع على خريطة الغطاء.",
+          "يوضح الشرح أن تكرار احتراق الفيوز يحتاج إلى تشخيص لا إلى فيوز أكبر."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-electrical-bulb-type-compare",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-electrical-lighting",
+      "title": {
+        "en": "Identify and photograph a car bulb and compare it with the handbook",
+        "ar": "تعرّف على مصباح سيارة وصوّره وقارنه بالكتيّب"
+      },
+      "description": {
+        "en": "I want to know which bulb my car uses before one fails. With the car switched off and the lamp cool, I will look at an exterior lamp that allows safe access to its bulb holder, photograph the bulb base and compare its markings with the handbook.",
+        "ar": "أريد أن أعرف نوع المصباح الذي تستخدمه سيارتي قبل تعطّله. والسيارة مطفأة والمصباح بارد، سأنظر إلى مصباح خارجي يسمح بالوصول الآمن إلى حامله، وأصوّر قاعدة المصباح وأقارن علاماته بالكتيّب."
+      },
+      "instructions": {
+        "en": [
+          "With the ignition off, choose a cool exterior lamp with a clearly reachable housing and open its service cover as described in the handbook.",
+          "Photograph the bulb base and its markings, and photograph the handbook page that lists the correct bulb for that position.",
+          "Write down whether the markings match the handbook and stop if the holder is damaged, damp or corroded."
+        ],
+        "ar": [
+          "مع إطفاء الإشعال، اختر مصباحًا خارجيًا باردًا له غطاء خدمة يسهل الوصول إليه وافتح غطاءه كما يوضح الكتيّب.",
+          "صوّر قاعدة المصباح وعلاماتها، وصوّر صفحة الكتيّب التي تذكر المصباح الصحيح لذلك الموضع.",
+          "اكتب هل تطابق العلامات الكتيّب، وتوقف إذا كان الحامل تالفًا أو رطبًا أو متآكلًا."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A close photo of the bulb base showing its markings",
+          "A photo of the handbook page listing the bulb for that position"
+        ],
+        "ar": [
+          "صورة قريبة لقاعدة المصباح تُظهر علاماتها",
+          "صورة لصفحة الكتيّب التي تذكر المصباح المخصص لذلك الموضع"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The bulb base markings are readable in the photo.",
+          "The handbook reference matches the exact lamp position chosen.",
+          "The written comparison correctly says whether the bulb matches the handbook.",
+          "The notes mention checking for damage or moisture before refitting the cover."
+        ],
+        "ar": [
+          "علامات قاعدة المصباح واضحة في الصورة.",
+          "مرجع الكتيّب يطابق موضع المصباح المختار بدقة.",
+          "المقارنة المكتوبة تصف بشكل صحيح هل يطابق المصباح الكتيّب.",
+          "تذكر الملاحظات التحقق من الضرر أو الرطوبة قبل إعادة الغطاء."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-drivetrain-tyre-rotation-record",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-drivetrain-suspension-care",
+      "title": {
+        "en": "Create a wheel-by-wheel condition record for tyre rotation planning",
+        "ar": "أنشئ سجلًا لحالة كل عجلة لتخطيط تدوير الإطارات"
+      },
+      "description": {
+        "en": "I want to plan when to rotate my tyres. I will photograph each wheel and tread from a safe standing position, note the wear pattern and tread read from my gauge, and write a recommendation for which wheels should be swapped.",
+        "ar": "أريد أن أخطّط موعد تدوير إطارات سيارتي. سأصوّر كل عجلة ومداسها من وضعية وقوف آمنة، وأسجّل نمط التآكل وقراءة المداس من المقياس، وأكتب توصية بالعجلات التي يجب تبديل مواقعها."
+      },
+      "instructions": {
+        "en": [
+          "Park on level ground and use a torch to inspect all four tyres without lifting the car or using a jack.",
+          "Photograph each wheel position and the tread gauge reading for each tyre.",
+          "Build a simple record of front and rear wear, then recommend a rotation pattern based on the differences you see."
+        ],
+        "ar": [
+          "أوقف السيارة على أرض مستوية واستخدم مصباحًا لفحص الإطارات الأربعة من دون رفع السيارة أو استخدام رافعة.",
+          "صوّر موقع كل عجلة وقراءة مقياس المداس لكل إطار.",
+          "أنشئ سجلًا بسيطًا لتآكل الأمام والخلف، ثم اقترح نمط تدوير مناسبًا بناءً على الفروقات التي تراها."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo identifying each wheel position on the car",
+          "A photo of the tread gauge reading for each tyre"
+        ],
+        "ar": [
+          "صورة تُحدّد موقع كل عجلة في السيارة",
+          "صورة لقراءة مقياس المداس لكل إطار"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "All four wheel positions are identified with their own photo.",
+          "Wear patterns and gauge readings are recorded for each tyre.",
+          "The rotation recommendation follows the differences recorded.",
+          "The notes confirm the car was not lifted and the inspection stayed safe."
+        ],
+        "ar": [
+          "حُدّدت مواضع العجلات الأربع مع صورة لكل منها.",
+          "سُجّلت أنماط التآكل وقراءات المقياس لكل إطار.",
+          "توصية التدوير مبنية على الفروقات المسجلة.",
+          "تؤكد الملاحظات عدم رفع السيارة وأن الفحص بقي آمنًا."
+        ]
+      }
+    },
+    {
+      "id": "auto-l2-drivetrain-suspension-bounce-observe",
+      "field": "automotive",
+      "level": 2,
+      "moduleSlug": "auto-l2-drivetrain-suspension-care",
+      "title": {
+        "en": "Observe and photograph suspension height and visible leaks",
+        "ar": "لاحظ وصوّر ارتفاع التعليق والتسريبات الظاهرة"
+      },
+      "description": {
+        "en": "My car feels different over bumps. I will compare the ground clearance and visible suspension parts on both sides while the car is parked on level ground, photograph any obvious lean or leak, and write a clear description for a mechanic.",
+        "ar": "أشعر أن سيارتي تتصرف بشكل مختلف على المطبات. سأقارن خلوص الأرض والأجزاء الظاهرة للتعليق في الجانبين والسيارة متوقفة على أرض مستوية، وأصوّر أي ميل واضح أو تسريب، وأكتب وصفًا دقيقًا للميكانيكي."
+      },
+      "instructions": {
+        "en": [
+          "Park on level ground with the parking brake applied and compare the height of the body on the left and right sides from a safe standing position.",
+          "Photograph the visible suspension parts behind each wheel without reaching under the car or lifting it.",
+          "Record any oil-stained area, torn rubber boot or difference in height and note clearly that a workshop inspection is needed."
+        ],
+        "ar": [
+          "أوقف السيارة على أرض مستوية مع تشغيل فرامل اليد وقارن ارتفاع الهيكل في الجانبين الأيسر والأيمن من وضعية وقوف آمنة.",
+          "صوّر أجزاء التعليق الظاهرة خلف كل عجلة من دون مدّ اليد تحت السيارة أو رفعها.",
+          "سجّل أي بقعة ملوّثة بالزيت أو غطاء مطاطي ممزق أو فرق في الارتفاع، وأشِر بوضوح إلى الحاجة إلى فحص في الورشة."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A side photo of each side of the car showing its parked height",
+          "A close photo of each visible suspension area behind the wheels"
+        ],
+        "ar": [
+          "صورة جانبية لكل جانب من السيارة تُظهر ارتفاعها وهي متوقفة",
+          "صورة قريبة لكل منطقة تعليق ظاهرة خلف العجلات"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Photos show both sides of the car from a safe angle.",
+          "Height differences or leaks are described only when visible.",
+          "The description separates observations from guesses about worn parts.",
+          "The record states the car was not lifted and recommends workshop inspection."
+        ],
+        "ar": [
+          "تُظهر الصور جانبي السيارة من زاوية آمنة.",
+          "وُصفت فروقات الارتفاع أو التسريب حيث كانت ظاهرة فقط.",
+          "يفصل الوصف الملاحظات عن التخمين حول الأجزاء المتآكلة.",
+          "يذكر السجل عدم رفع السيارة ويوصي بفحص الورشة."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-home-water-stopcock-photo",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-home-water",
+      "title": {
+        "en": "Find your home's main water stop valve and photograph it",
+        "ar": "حدّد محبس المياه الرئيسي في بيتك وصوّره"
+      },
+      "description": {
+        "en": "I want to know where to shut off water in an emergency. I will find the main water stop valve, photograph it with its nearby pipework, and record how it looks open and closed without forcing a stiff valve.",
+        "ar": "أريد أن أعرف مكان إغلاق المياه في حال الطوارئ. سأحدّد محبس المياه الرئيسي وأصوّره مع الأنابيب القريبة وأسجّل كيف يبدو مفتوحًا ومغلقًا من دون إجبار محبس متصلب."
+      },
+      "instructions": {
+        "en": [
+          "Ask where the main water entry is, then locate the stop valve and photograph it with enough surrounding pipework to recognise the place again.",
+          "Check whether the valve handle turns freely by hand; if it feels stiff, stop and photograph it as found.",
+          "Record its location, handle shape and the closing direction shown on it. Only if the valve turns freely, close it, check that a nearby tap runs dry, then open the valve fully again."
+        ],
+        "ar": [
+          "اسأل عن مكان دخول المياه الرئيسي ثم حدّد محبس الإغلاق وصوّره مع كمية كافية من الأنابيب المحيطة للتعرف على المكان مرة أخرى.",
+          "تحقق هل يدور مقبض المحبس بحرية باليد؛ وإذا بدا متصلبًا فتوقف وصوّره كما هو.",
+          "سجّل موقعه وشكل المقبض واتجاه الإغلاق الموضّح عليه. وإذا دار المحبس بسهولة فأغلقه وتأكد من توقف الماء في حنفية قريبة، ثم أعد فتحه بالكامل."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A wide photo showing the stop valve in its location",
+          "A close photo of the valve handle and nearby pipe labels"
+        ],
+        "ar": [
+          "صورة واسعة تُظهر محبس الإغلاق في موقعه",
+          "صورة قريبة لمقبض المحبس وعلامات الأنابيب القريبة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The stop valve is clearly identifiable in both the wide and close photos.",
+          "The written location would let another person find it quickly.",
+          "The valve's open and closed positions are described accurately.",
+          "The record states that a stiff valve was not forced."
+        ],
+        "ar": [
+          "يمكن تمييز محبس الإغلاق بوضوح في الصورتين الواسعة والقريبة.",
+          "الموقع المكتوب يمكّن شخصًا آخر من إيجاده سريعًا.",
+          "وُصف وضعا الفتح والإغلاق للمحبس بدقة.",
+          "يذكر السجل عدم إجبار المحبس المتصلب."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-home-water-pipe-route-sketch",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-home-water",
+      "title": {
+        "en": "Sketch the visible water route to one sink",
+        "ar": "ارسم مسار المياه الظاهر إلى حوض واحد"
+      },
+      "description": {
+        "en": "I want to understand how water reaches my kitchen sink. I will look at the visible pipes under the sink and along the nearby wall, sketch the route, and photograph the joints and labels I used as evidence.",
+        "ar": "أريد أن أفهم كيف تصل المياه إلى حوض المطبخ. سأنظر إلى الأنابيب الظاهرة تحت الحوض وعلى الجدار القريب، وأرسم المسار، وأصوّر الوصلات والعلامات التي اعتمدت عليها."
+      },
+      "instructions": {
+        "en": [
+          "Look under the sink and around the adjacent wall without moving or loosening any pipe or valve.",
+          "Sketch the visible supply and drain route, marking the tap, any local valve and each visible joint.",
+          "Photograph your sketch beside the sink and take close photos of any printed pipe markings you copied."
+        ],
+        "ar": [
+          "انظر تحت الحوض وحول الجدار المجاور من دون تحريك أو فك أي أنبوب أو محبس.",
+          "ارسم مسار التغذية والتصريف الظاهر مع تحديد الحنفية وأي محبس فرعي وكل وصلة ظاهرة.",
+          "صوّر رسمك بجانب الحوض وصوّر عن قرب أي علامات مطبوعة على الأنابيب قمت بنقلها."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the hand-drawn water route beside the sink",
+          "Close photos of the visible joints and any printed pipe markings used"
+        ],
+        "ar": [
+          "صورة للرسم اليدوي لمسار المياه بجانب الحوض",
+          "صور قريبة للوصلات الظاهرة وأي علامات مطبوعة على الأنابيب استُخدمت"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The sketch shows a clear supply route, tap and drain connection.",
+          "Every joint or valve marked on the sketch is visible in a photo.",
+          "Copied labels match the markings in the close photos.",
+          "The notes separate visible features from unknowns behind the wall."
+        ],
+        "ar": [
+          "يُظهر الرسم مسار التغذية والحنفية ووصلة التصريف بوضوح.",
+          "كل وصلة أو محبس محدد في الرسم ظاهر في صورة.",
+          "العلامات المنسوخة تطابق ما يظهر في الصور القريبة.",
+          "تفصل الملاحظات بين المعالم الظاهرة والمجهول خلف الجدار."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-everyday-aerator-clean-record",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-everyday-care",
+      "title": {
+        "en": "Photograph and clean a sink aerator safely",
+        "ar": "صوّر مصفاة الحنفية ونظّفها بأمان"
+      },
+      "description": {
+        "en": "The kitchen tap sprays unevenly and I want to check its aerator. I will close the local valve, photograph the aerator before and after cleaning, and record any grit or damage I find.",
+        "ar": "حنفية المطبخ ترشّ بشكل غير متساوٍ وأريد فحص المصفاة. سأغلق المحبس الفرعي، وأصوّر المصفاة قبل التنظيف وبعده، وأسجّل أي حبيبات أو تلف أجده."
+      },
+      "instructions": {
+        "en": [
+          "Identify the local isolating valve under the sink and close it gently, then open the tap to confirm the water stops.",
+          "Wrap the aerator with a cloth and unscrew it by hand or with a protected wrench, then photograph its screen and any debris.",
+          "Rinse the screen, photograph the cleaned part, refit it hand-tight and open the valve slowly to check for leaks."
+        ],
+        "ar": [
+          "حدّد محبس العزل الفرعي تحت الحوض وأغلقه برفق، ثم افتح الحنفية للتأكد من توقف المياه.",
+          "لفّ المصفاة بقماش وفكّها باليد أو بمفتاح محمي، ثم صوّر شبكتها وأي شوائب.",
+          "اغسل الشبكة وصوّر الجزء النظيف وأعد تركيبه بإحكام يدوي وافتح المحبس ببطء للتحقق من عدم التسرب."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A before photo of the aerator and its removed screen",
+          "An after photo of the cleaned aerator refitted on the tap"
+        ],
+        "ar": [
+          "صورة قبل التنظيف للمصفاة وشبكتها بعد الفك",
+          "صورة بعد التنظيف للمصفاة النظيفة بعد إعادة تركيبها على الحنفية"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The notes say the local valve was closed and no water flowed before the aerator was removed.",
+          "Before and after photos clearly show the removed screen and cleaned part.",
+          "The notes record debris or damage found and whether the flow improved.",
+          "The tap is shown refitted with no visible leak around the aerator."
+        ],
+        "ar": [
+          "تذكر الملاحظات أن المحبس الفرعي أُغلق ولم يجرِ الماء قبل فك المصفاة.",
+          "صورتا ما قبل التنظيف وما بعده تُظهران الشبكة المفكوكة والجزء النظيف بوضوح.",
+          "تذكر الملاحظات الشوائب أو التلف الذي وُجد وهل تحسّن التدفق.",
+          "تظهر الحنفية بعد إعادة التركيب من دون تسرب ظاهر حول المصفاة."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-everyday-trap-inspection",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-everyday-care",
+      "title": {
+        "en": "Inspect and photograph the sink trap and surrounding seals",
+        "ar": "افحص وصوّر سيفون الحوض والحشيات المحيطة"
+      },
+      "description": {
+        "en": "There is a faint smell under my bathroom sink. I will look at the trap and seals with a torch, photograph any damp marks or cracks, and record what I see before deciding whether to call a plumber.",
+        "ar": "توجد رائحة خفيفة تحت حوض الحمام. سأنظر إلى السيفون والحشيات بمصباح وأصوّر أي آثار رطوبة أو تشققات وأسجّل ما أراه قبل أن أقرر الاتصال بسبّاك."
+      },
+      "instructions": {
+        "en": [
+          "Clear the cupboard below the sink, place a dry cloth and torch on the floor and inspect the trap and pipes without loosening anything.",
+          "Photograph the full trap assembly and close photos of any damp joint, cracked seal or water stain.",
+          "Write a short record of where each mark is, whether it is wet now, and what question you would ask a plumber."
+        ],
+        "ar": [
+          "أفرغ خزانة تحت الحوض وضع قماشًا جافًا ومصباحًا على الأرض وافحص السيفون والأنابيب من دون فك أي شيء.",
+          "صوّر مجموعة السيفون كاملة وصوّر عن قرب أي وصلة رطبة أو حشية متشققة أو أثر ماء.",
+          "اكتب سجلًا قصيرًا لمكان كل علامة وهل هي رطبة الآن وما السؤال الذي ستطرحه على السبّاك."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A wide photo of the trap and pipework under the sink",
+          "Close photos of each damp mark, seal or crack you found"
+        ],
+        "ar": [
+          "صورة واسعة للسيفون والأنابيب تحت الحوض",
+          "صور قريبة لكل أثر رطوبة أو حشية أو تشقق وجدته"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The trap assembly is clearly shown in the wide photo.",
+          "Each reported mark or crack has a matching close photo.",
+          "The record distinguishes dry old stains from currently damp areas.",
+          "The notes confirm nothing was loosened or removed."
+        ],
+        "ar": [
+          "مجموعة السيفون ظاهرة بوضوح في الصورة الواسعة.",
+          "لكل علامة أو تشقق مذكور صورة قريبة مطابقة.",
+          "يفرّق السجل بين البقع القديمة الجافة والمناطق الرطبة حاليًا.",
+          "تؤكد الملاحظات عدم فك أو نزع أي جزء."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-toilets-cistern-anatomy-photo",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-toilets-taps-basics",
+      "title": {
+        "en": "Photograph and label the parts inside a toilet cistern",
+        "ar": "صوّر وسمِّ الأجزاء داخل صندوق طرد المرحاض"
+      },
+      "description": {
+        "en": "I want to understand how my toilet cistern works. I will turn off the cistern inlet, lift the lid carefully, photograph the fill valve, float and flush valve, and sketch a labelled diagram of what I see.",
+        "ar": "أريد أن أفهم كيف يعمل صندوق طرد المرحاض. سأغلق مدخل المياه إلى الصندوق وأرفع الغطاء بحذر وأصوّر صمام التعبئة والعوامة وصمام الطرد، وأرسم مخططًا مسمّى لما أراه."
+      },
+      "instructions": {
+        "en": [
+          "Locate the cistern isolating valve, close it gently and flush the toilet once to lower the water level.",
+          "Lift the lid carefully, photograph the cistern interior from above and take close photos of the fill valve, float and flush valve.",
+          "Draw and label the water entry, float and flush outlet, then replace the lid and reopen the isolating valve slowly while checking for leaks."
+        ],
+        "ar": [
+          "حدّد محبس عزل صندوق الطرد وأغلقه برفق واسحب الماء مرة واحدة لخفض المستوى.",
+          "ارفع الغطاء بحذر وصوّر داخل الصندوق من الأعلى وصوّر عن قرب صمام التعبئة والعوامة وصمام الطرد.",
+          "ارسم وسمِّ مدخل المياه والعوامة ومخرج الطرد، ثم أعد الغطاء وافتح محبس العزل ببطء مع فحص التسرب."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "An overhead photo of the cistern interior with water lowered",
+          "Close photos of the fill valve, float and flush valve"
+        ],
+        "ar": [
+          "صورة من الأعلى لداخل صندوق الطرد بعد خفض الماء",
+          "صور قريبة لصمام التعبئة والعوامة وصمام الطرد"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The interior photo clearly shows the main cistern components.",
+          "Each labelled component in the sketch matches a close photo.",
+          "The water entry and flush outlet are identified correctly.",
+          "The lid is back in place and the notes say the valve was reopened slowly."
+        ],
+        "ar": [
+          "صورة الداخل تُظهر مكونات صندوق الطرد الرئيسية بوضوح.",
+          "كل جزء مسمّى في الرسم يطابق صورة قريبة.",
+          "حُدّد مدخل المياه ومخرج الطرد بشكل صحيح.",
+          "الغطاء عاد إلى مكانه وتذكر الملاحظات إعادة فتح المحبس ببطء."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-toilets-showerhead-hose-check",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-toilets-taps-basics",
+      "title": {
+        "en": "Photograph a showerhead and hose and record any leaks",
+        "ar": "صوّر رأس الدش وخرطومه وسجّل أي تسريب"
+      },
+      "description": {
+        "en": "My showerhead sprays weakly and the hose looks worn. I will photograph the showerhead face, the hose and both connections, run the shower briefly to watch for leaks, and write what I observe.",
+        "ar": "رأس الدش يرشّ المياه بضعف والخرطوم يبدو مستهلكًا. سأصوّر وجه رأس الدش والخرطوم ووصلتَيه وأشغّل الدش لحظات لمراقبة التسريب وأكتب ما ألاحظه."
+      },
+      "instructions": {
+        "en": [
+          "Look at the showerhead face and hose from a dry standing position and photograph any mineral build-up or cracks.",
+          "Take close photos of the hose connection at the wall and at the showerhead, then run the shower briefly to check for drips.",
+          "Record where any leak appears and clean only the outer face of the showerhead with a cloth and suitable household cleaner."
+        ],
+        "ar": [
+          "انظر إلى وجه رأس الدش والخرطوم من موضع وقوف جاف وصوّر أي ترسبات كلسية أو تشققات.",
+          "صوّر عن قرب وصلة الخرطوم عند الجدار وعند رأس الدش ثم شغّل الدش لحظات للتحقق من التنقيط.",
+          "سجّل مكان أي تسريب ونظّف الوجه الخارجي لرأس الدش فقط بقماش ومنظف منزلي مناسب."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A close photo of the showerhead face and hose",
+          "Photos of both hose connections where any drip appears"
+        ],
+        "ar": [
+          "صورة قريبة لوجه رأس الدش والخرطوم",
+          "صورتا وصلتي الخرطوم حيث يظهر أي تنقيط"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The showerhead face and hose are clearly visible in the photos.",
+          "Any leak or build-up is described with its exact connection.",
+          "The written record says whether the spray improved after cleaning.",
+          "The notes confirm no disassembly of the mixer or wall connection."
+        ],
+        "ar": [
+          "وجه رأس الدش والخرطوم ظاهران بوضوح في الصور.",
+          "وُصف أي تسريب أو ترسب مع تحديد الوصلة بدقة.",
+          "يذكر السجل هل تحسّن الرش بعد التنظيف.",
+          "تؤكد الملاحظات عدم فك الخلاط أو وصلة الجدار."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-systems-tank-valve-survey",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-water-systems-intro",
+      "title": {
+        "en": "Photograph your household water tank and inlet controls",
+        "ar": "صوّر خزان المياه في بيتك ومحابس التغذية"
+      },
+      "description": {
+        "en": "I want to understand how water is stored in my home. I will look at the roof or ground tank from a safe position, photograph its lid, overflow pipe and inlet valve, and record what I can see without climbing or opening anything.",
+        "ar": "أريد أن أفهم كيف تُخزَّن المياه في بيتي. سأنظر إلى الخزان على السطح أو الأرض من موضع آمن وأصوّر غطاءه وأنبوب الفائض وصمام التغذية وأسجّل ما أراه من دون تسلق أو فتح أي شيء."
+      },
+      "instructions": {
+        "en": [
+          "From a safe standing position or window, identify the tank body, lid, overflow pipe and inlet pipe.",
+          "Photograph the tank as a whole and close views of the lid and overflow outlet, noting any stains or damage.",
+          "Record the tank material, approximate location and how the overflow is routed away from walls, without climbing on the roof."
+        ],
+        "ar": [
+          "من موضع وقوف آمن أو من نافذة، حدّد جسم الخزان والغطاء وأنبوب الفائض وأنبوب التغذية.",
+          "صوّر الخزان كاملًا وصوّر عن قرب الغطاء ومخرج الفائض مع ملاحظة أي بقع أو ضرر.",
+          "سجّل مادة الخزان وموقعه التقريبي وكيف يُوجَّه الفائض بعيدًا عن الجدران من دون صعود على السطح."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A wide photo of the water tank and its surroundings",
+          "A close photo of the lid and overflow outlet"
+        ],
+        "ar": [
+          "صورة واسعة لخزان المياه وما حوله",
+          "صورة قريبة للغطاء ومخرج الفائض"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The tank and overflow outlet are clearly identifiable in the photos.",
+          "The location and material are described using visible evidence.",
+          "Any stains or damage are noted without touching the tank.",
+          "The record confirms the learner stayed off the roof and did not open the lid."
+        ],
+        "ar": [
+          "يمكن تمييز الخزان ومخرج الفائض بوضوح في الصور.",
+          "وُصف الموقع والمادة اعتمادًا على أدلة مرئية.",
+          "ذُكرت أي بقع أو أضرار من دون لمس الخزان.",
+          "يؤكد السجل بقاء المتعلّم بعيدًا عن السطح وعدم فتح الغطاء."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l1-systems-heater-label-photo",
+      "field": "plumbing",
+      "level": 1,
+      "moduleSlug": "plumb-l1-water-systems-intro",
+      "title": {
+        "en": "Photograph the water heater label and record its information",
+        "ar": "صوّر ملصق سخان المياه وسجّل بياناته"
+      },
+      "description": {
+        "en": "I do not know the exact type of my water heater. I will photograph the rating label and the surrounding pipes, copy the model and safety markings into my notes, and identify whether it is electric, gas or solar from the label.",
+        "ar": "لا أعرف النوع الدقيق لسخان المياه في بيتي. سأصوّر ملصق البيانات والأنابيب المحيطة وأنسخ رقم الطراز وعلامات السلامة إلى ملاحظاتي وأحدّد هل هو كهربائي أم غازي أم شمسي من الملصق."
+      },
+      "instructions": {
+        "en": [
+          "Stand back from the water heater and locate the main rating label without touching any pipe or control.",
+          "Photograph the whole heater, a close photo of the rating label and any warning stickers, and the pipes entering the top.",
+          "Copy the heater type, model reference and any safety notice into your notes, and name the fuel or energy source shown."
+        ],
+        "ar": [
+          "قف على مسافة من سخان المياه وحدّد ملصق البيانات الرئيسي من دون لمس أي أنبوب أو أداة تحكم.",
+          "صوّر السخان كاملًا وصوّر عن قرب ملصق البيانات وأي ملصقات تحذير والأنابيب الداخلة من الأعلى.",
+          "انسخ نوع السخان ورمز الطراز وأي إشعار سلامة في الملاحظات واذكر مصدر الوقود أو الطاقة الظاهر."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A wide photo of the water heater and its pipe connections",
+          "A close photo of the rating label and warning stickers"
+        ],
+        "ar": [
+          "صورة واسعة لسخان المياه ووصلات أنابيبه",
+          "صورة قريبة لملصق البيانات وملصقات التحذير"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The rating label photo is readable enough to copy the heater type.",
+          "The recorded model reference matches the label in the photo.",
+          "Warning stickers and pipe connections are visible in the photos.",
+          "The notes identify the energy source without opening any panel or control."
+        ],
+        "ar": [
+          "صورة ملصق البيانات واضحة بما يكفي لنسخ نوع السخان.",
+          "رمز الطراز المسجّل يطابق الملصق في الصورة.",
+          "ملصقات التحذير ووصلات الأنابيب ظاهرة في الصور.",
+          "تحدد الملاحظات مصدر الطاقة من دون فتح أي لوحة أو أداة تحكم."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-faucets-mixer-cartridge-inspect",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-faucets-toilets",
+      "title": {
+        "en": "Isolate a basin tap and inspect its mixer cartridge",
+        "ar": "اعزل حنفية المغسلة وافحص قلب الخلاط"
+      },
+      "description": {
+        "en": "My basin tap drips after use and I want to check the cartridge. I will close the local isolating valves, photograph the tap and cartridge before and after cleaning, and replace the tap handle and cover carefully.",
+        "ar": "حنفية المغسلة تنقط بعد الاستخدام وأريد فحص قلب الخلاط. سأغلق محابس العزل الفرعية وأصوّر الحنفية والقلب قبل التنظيف وبعده، وأعيد المقبض والغطاء بعناية."
+      },
+      "instructions": {
+        "en": [
+          "Close both local isolating valves under the basin, open the tap to release pressure, and confirm no water flows.",
+          "Remove the handle cover and retaining screw gently, photograph the handle parts in order, and lift out the cartridge without forcing it.",
+          "Photograph the cartridge seals, rinse away loose scale, refit everything in reverse order and open the valves slowly to check for drips."
+        ],
+        "ar": [
+          "أغلق محبسي العزل الفرعيين تحت المغسلة وافتح الحنفية لتصريف الضغط وتأكد من توقف تدفق المياه.",
+          "أزل غطاء المقبض وبرغي التثبيت برفق وصوّر أجزاء المقبض بالترتيب ثم ارفع القلب من دون إجباره.",
+          "صوّر حشيات القلب واغسل الترسبات السهلة وأعد التركيب بالترتيب العكسي وافتح المحبسين ببطء للتحقق من التنقيط."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "Photos of the tap handle parts laid out in removal order",
+          "A close photo of the cartridge and its seals before and after rinsing"
+        ],
+        "ar": [
+          "صور لأجزاء مقبض الحنفية مرتبة حسب ترتيب الفك",
+          "صورة قريبة للقلب وحشياته قبل الشطف وبعده"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The notes say the isolating valves were closed and no water flowed before the tap was opened.",
+          "Handle parts are photographed in a clear removal order.",
+          "The cartridge seals are visible before and after cleaning.",
+          "The tap is refitted and shown running without a drip."
+        ],
+        "ar": [
+          "تذكر الملاحظات أن محابس العزل أُغلقت ولم يجرِ الماء قبل فتح الحنفية.",
+          "أجزاء المقبض مصوّرة بترتيب فك واضح.",
+          "حشيات القلب ظاهرة قبل التنظيف وبعده.",
+          "الحنفية معادة التركيب وتظهر تعمل من دون تنقيط."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-faucets-flexible-hose-check",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-faucets-toilets",
+      "title": {
+        "en": "Inspect and photograph the flexible supply hoses under a sink",
+        "ar": "افحص وصوّر خراطيم التغذية المرنة تحت الحوض"
+      },
+      "description": {
+        "en": "I want to catch a failing flexible hose before it bursts. I will examine the braided hoses under my sink with a torch, photograph their ends and any rust or bulging, and write down whether either hose needs replacing by a plumber.",
+        "ar": "أريد اكتشاف الخرطوم المرن المتضرر قبل انفجاره. سأفحص الخراطيم المضفرة تحت حوض المطبخ بمصباح وأصوّر طرفيها وأي صدأ أو انتفاخ وأكتب هل يحتاج أحد الخرطومين إلى استبدال على يد سبّاك."
+      },
+      "instructions": {
+        "en": [
+          "Look under the sink with a torch and identify the hot and cold flexible hoses connecting the tap to the wall valves.",
+          "Photograph both ends of each hose, the braided body and any rust, kink or bulge, without unscrewing any nut.",
+          "Record the approximate age visible on any date mark, the condition of each hose and which one you would ask a plumber to replace first."
+        ],
+        "ar": [
+          "انظر تحت الحوض بمصباح وحدّد خرطومي التغذية المرنين الساخن والبارد الرابطين بين الحنفية ومحبسي الجدار.",
+          "صوّر طرفي كل خرطوم وجسمه المضفر وأي صدأ أو انثناء أو انتفاخ من دون فك أي صامولة.",
+          "سجّل العمر التقريبي الظاهر على أي علامة تاريخ وحالة كل خرطوم وأيهما تطلب من السبّاك استبداله أولًا."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "Photos of both flexible hoses from the wall valve to the tap",
+          "Close photos of any rust, kink or bulge at the hose ends"
+        ],
+        "ar": [
+          "صور للخرطومين المرنين من محبس الجدار إلى الحنفية",
+          "صور قريبة لأي صدأ أو انثناء أو انتفاخ عند طرفي الخرطوم"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Both flexible hoses are clearly shown in the photos.",
+          "The condition of each hose is described with evidence from the photos.",
+          "Any date marking or warning label on the hose is recorded.",
+          "The notes confirm no nut or connection was loosened."
+        ],
+        "ar": [
+          "يظهر الخرطومان المرنان بوضوح في الصور.",
+          "وُصفت حالة كل خرطوم بدليل من الصور.",
+          "سُجّلت أي علامة تاريخ أو ملصق تحذير على الخرطوم.",
+          "تؤكد الملاحظات عدم فك أي صامولة أو وصلة."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-valves-angle-valve-operation",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-valves-tanks",
+      "title": {
+        "en": "Practise safe open and close checks on a toilet angle valve",
+        "ar": "تدرّب على فحص الفتح والإغلاق لمحبس زاوية المرحاض"
+      },
+      "description": {
+        "en": "I want to know how to isolate my toilet quickly. I will locate the angle valve behind the toilet, photograph it before and after turning it gently, and record its condition and whether the cistern refills normally when reopened.",
+        "ar": "أريد أن أعرف كيف أعزل مياه المرحاض بسرعة. سأحدّد محبس الزاوية خلف المرحاض وأصوّره قبل الإدارة اللطيفة وبعدها وأسجّل حالته وهل يعود صندوق الطرد للامتلاء عند إعادة الفتح."
+      },
+      "instructions": {
+        "en": [
+          "Locate the angle valve behind the toilet and photograph it with the flexible hose and wall pipe visible.",
+          "Flush the toilet once, then turn the handle gently by hand to close it, watch the cistern stop refilling, and photograph the handle in the closed position.",
+          "Open the valve slowly, check the connection and cistern for leaks, and record the handle direction and any stiffness you felt."
+        ],
+        "ar": [
+          "حدّد محبس الزاوية خلف المرحاض وصوّره مع ظهور الخرطوم المرن وأنبوب الجدار.",
+          "اسحب الماء مرة واحدة ثم أدر المقبض برفق باليد لإغلاقه ولاحظ توقف امتلاء صندوق الطرد وصوّر المقبض في وضع الإغلاق.",
+          "افتح المحبس ببطء وافحص الوصلة وصندوق الطرد من التسرب وسجّل اتجاه المقبض وأي صلابة شعرت بها."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the angle valve and hose before the check",
+          "A photo of the valve handle in the closed position"
+        ],
+        "ar": [
+          "صورة لمحبس الزاوية والخرطوم قبل الفحص",
+          "صورة لمقبض المحبس في وضع الإغلاق"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The angle valve, hose and wall pipe are identifiable in the photos.",
+          "The closed handle position is shown and described.",
+          "The notes confirm the valve was turned gently by hand only.",
+          "The cistern refilling and leak check after reopening are recorded."
+        ],
+        "ar": [
+          "يمكن تمييز محبس الزاوية والخرطوم وأنبوب الجدار في الصور.",
+          "يظهر موضع المقبض المغلق في الصورة وهو موصوف في الملاحظات.",
+          "تؤكد الملاحظات أن المحبس أُدير باليد برفق فقط.",
+          "سُجّل عودة تعبئة صندوق الطرد وفحص التسرب بعد إعادة الفتح."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-valves-roof-tank-float-record",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-valves-tanks",
+      "title": {
+        "en": "Record the condition of a roof tank float valve from a safe viewpoint",
+        "ar": "سجّل حالة صمام العوامة في خزان السطح من موضع آمن"
+      },
+      "description": {
+        "en": "My roof tank seems to overflow sometimes. Without climbing on the roof or a ladder, I will watch from the ground or a window to photograph the float valve and overflow pipe during and after filling, and write when the water stops.",
+        "ar": "يبدو أن خزان السطح يفيض أحيانًا. من دون الصعود على السطح أو على سلم، سأراقب من الأرض أو من نافذة لتصوير صمام العوامة وأنبوب الفائض أثناء التعبئة وبعدها وأكتب متى يتوقف الماء."
+      },
+      "instructions": {
+        "en": [
+          "Choose a safe viewpoint from the ground or a stable window where the tank top and overflow outlet are visible.",
+          "Watch the tank fill after normal use and photograph the float arm (only if it can be seen without opening the tank lid) and the overflow outlet while water is running and once it stops.",
+          "Record how long the overflow continued after the tank filled and whether the float arm looks bent, jammed or leaking."
+        ],
+        "ar": [
+          "اختر موضع مشاهدة آمنًا من الأرض أو من نافذة ثابتة يظهر منه أعلى الخزان ومخرج الفائض.",
+          "راقب تعبئة الخزان بعد الاستخدام المعتاد وصوّر ذراع العوامة (إذا كان ظاهرًا من دون فتح غطاء الخزان) ومخرج الفائض أثناء جريان الماء وبعد توقفه.",
+          "سجّل كم استمر الفائض بعد امتلاء الخزان وهل يبدو ذراع العوامة منحنيًا أو عالقًا أو راشحًا."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the tank top during filling, showing the float arm if it can be seen without opening the lid",
+          "A photo of the overflow outlet after filling stops"
+        ],
+        "ar": [
+          "صورة لأعلى الخزان أثناء التعبئة يظهر فيها ذراع العوامة إذا أمكن رؤيته من دون فتح الغطاء",
+          "صورة لمخرج الفائض بعد توقف التعبئة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The float arm and overflow outlet are visible in the photos.",
+          "The filling observation states whether water stopped or kept flowing.",
+          "Any suspected fault is described as an observation for a plumber.",
+          "The notes confirm the learner did not climb on the roof or open the tank."
+        ],
+        "ar": [
+          "ذراع العوامة ومخرج الفائض ظاهران في الصور.",
+          "توضح الملاحظة هل توقف الماء أم استمر في الجريان.",
+          "وُصف أي عطل محتمل كملاحظة للسبّاك.",
+          "تؤكد الملاحظات عدم صعود المتعلّم على السطح أو فتح الخزان."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-pumps-sediment-filter-change",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-pumps-filters-care",
+      "title": {
+        "en": "Replace a sediment filter cartridge and record the change",
+        "ar": "بدّل خرطوشة فلتر الرواسب وسجّل التغيير"
+      },
+      "description": {
+        "en": "The water pressure in my kitchen has dropped and I suspect the sediment filter. I will isolate the filter housing, photograph the old cartridge and housing, fit a new compatible cartridge and check for leaks afterwards.",
+        "ar": "انخفض ضغط المياه في المطبخ وأشك في فلتر الرواسب. سأعزل علبة الفلتر وأصوّر الخرطوشة القديمة والعلبة وأركّب خرطوشة جديدة متوافقة وأفحص التسرب بعد ذلك."
+      },
+      "instructions": {
+        "en": [
+          "Close the filter isolation valve, open a downstream tap to release pressure and place a bowl under the housing.",
+          "Unscrew the housing sump carefully, photograph the old cartridge and any sediment in the bowl, and wipe the housing with a clean cloth.",
+          "Fit a matching new cartridge, check the seals, screw the housing hand-tight, reopen the valve slowly and photograph the leak check."
+        ],
+        "ar": [
+          "أغلق محبس عزل الفلتر وافتح حنفية لاحقة لتصريف الضغط وضع وعاء تحت العلبة.",
+          "فك جسم العلبة بحذر وصوّر الخرطوشة القديمة وأي رواسب في الوعاء وامسح العلبة بقماش نظيف.",
+          "ركّب خرطوشة جديدة مطابقة وافحص الحشيات وأحكم إغلاق العلبة باليد وافتح المحبس ببطء وصوّر فحص التسرب."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the old cartridge beside the opened filter housing",
+          "A photo of the new cartridge fitted and the housing after the leak check"
+        ],
+        "ar": [
+          "صورة للخرطوشة القديمة بجانب علبة الفلتر المفتوحة",
+          "صورة للخرطوشة الجديدة بعد تركيبها وللعلبة بعد فحص التسرب"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The old and new cartridges are clearly shown with matching size and connection.",
+          "The notes describe the sediment found and the pressure change afterwards.",
+          "The housing is shown closed with no visible leak.",
+          "The record mentions isolating the filter and releasing pressure first."
+        ],
+        "ar": [
+          "الخرطوشتان القديمة والجديدة ظاهرتان بوضوح مع تطابق المقاس والوصلة.",
+          "تذكر الملاحظات الرواسب الموجودة وتغيّر الضغط بعد التغيير.",
+          "العلبة ظاهرة مغلقة من دون تسرب ظاهر.",
+          "يذكر السجل عزل الفلتر وتصريف الضغط أولًا."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-pumps-booster-pump-sound-record",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-pumps-filters-care",
+      "title": {
+        "en": "Observe a household booster pump and record its cycle",
+        "ar": "راقب مضخة الضغط المنزلية وسجّل دورة تشغيلها"
+      },
+      "description": {
+        "en": "Our booster pump switches on and off more often than before. I will listen and watch it during normal tap use, photograph the pump label and pipework, and record how often it cycles and where any leak appears.",
+        "ar": "مضخة الضغط في بيتنا تعمل وتتوقف أكثر من قبل. سأسمع وألاحظ عملها أثناء فتح حنفية عادية وأصوّر ملصق المضخة والأنابيب وأسجّل عدد دورات التشغيل ومكان أي تسريب."
+      },
+      "instructions": {
+        "en": [
+          "Locate the booster pump and photograph its label, pressure tank and pipe connections from a safe dry position.",
+          "Open one tap briefly and observe how often the pump starts and stops, writing down each cycle you notice.",
+          "Check for drips around the pump base and pressure tank, and record any clicking, vibration or water hammer without opening the pump cover."
+        ],
+        "ar": [
+          "حدّد مضخة الضغط وصوّر ملصقها وخزان الضغط ووصلات الأنابيب من موضع آمن وجاف.",
+          "افتح حنفية واحدة لحظات ولاحظ كم مرة تبدأ المضخة وتتوقف وسجّل كل دورة تلاحظها.",
+          "افحص التنقيط حول قاعدة المضخة وخزان الضغط وسجّل أي نقر أو اهتزاز أو طرق في الأنابيب من دون فتح غطاء المضخة."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the booster pump label and pressure tank",
+          "A wide photo of the pump pipework and base area"
+        ],
+        "ar": [
+          "صورة لملصق المضخة وخزان الضغط",
+          "صورة واسعة لأنابيب المضخة ومنطقة قاعدتها"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The pump label and pressure tank are identifiable in the photos.",
+          "The observed start and stop pattern is recorded during tap use.",
+          "Any leak, clicking or vibration is described with its location.",
+          "The notes confirm the pump cover and electrical parts were not opened."
+        ],
+        "ar": [
+          "ملصق المضخة وخزان الضغط ظاهران في الصور.",
+          "سُجّل نمط البدء والتوقف الملاحظ أثناء استخدام الحنفية.",
+          "وُصف أي تسريب أو نقر أو اهتزاز مع موقعه.",
+          "تؤكد الملاحظات عدم فتح غطاء المضخة أو الأجزاء الكهربائية."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-gas-heater-warning-label-photo",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-gas-water-heaters",
+      "title": {
+        "en": "Photograph and record the warning labels on a gas water heater",
+        "ar": "صوّر وسجّل ملصقات التحذير على سخان المياه الغازي"
+      },
+      "description": {
+        "en": "I want to understand the safety labels on my gas water heater without touching it. I will photograph the appliance from a safe distance, copy the warning text and model label, and record where the ventilation openings and gas smell advice are shown.",
+        "ar": "أريد أن أفهم ملصقات السلامة على سخان المياه الغازي من دون لمسه. سأصوّر الجهاز من مسافة آمنة وأنسخ نصوص التحذير وملصق الطراز وأسجّل أين تظهر فتحات التهوية وإرشادات شمّ الغاز."
+      },
+      "instructions": {
+        "en": [
+          "Stand at a safe distance and photograph the whole gas water heater, including its flue and surrounding ventilation openings.",
+          "Take clear photos of the rating label, warning stickers and any safety instructions printed on the case.",
+          "Copy the warning text and the gas emergency advice into your notes, and state that a gas smell means leaving the area and calling the gas provider or emergency service."
+        ],
+        "ar": [
+          "قف على مسافة آمنة وصوّر سخان المياه الغازي كاملًا مع المدخنة وفتحات التهوية المحيطة.",
+          "التقط صورًا واضحة لملصق البيانات وملصقات التحذير وأي إرشادات سلامة مطبوعة على الجسم.",
+          "انسخ نص التحذير وإرشادات طوارئ الغاز في ملاحظاتك وأكّد أن شمّ الغاز يعني الخروج من المنطقة والاتصال بمزود الغاز أو الطوارئ."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A wide photo of the gas water heater, flue and nearby ventilation",
+          "Close photos of the warning stickers and rating label"
+        ],
+        "ar": [
+          "صورة واسعة لسخان المياه الغازي والمدخنة والتهوية القريبة",
+          "صور قريبة لملصقات التحذير وملصق البيانات"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The whole heater, flue and ventilation openings are shown in the wide photo.",
+          "The copied warning text matches the warning stickers in the close photos.",
+          "The gas smell emergency instruction is recorded clearly.",
+          "The record confirms no cover, valve or control was touched."
+        ],
+        "ar": [
+          "يظهر السخان كاملًا والمدخنة وفتحات التهوية في الصورة الواسعة.",
+          "نص التحذير المنسوخ يطابق ملصقات التحذير في الصور القريبة.",
+          "إرشاد طوارئ شمّ الغاز مسجّل بوضوح.",
+          "يؤكد السجل عدم لمس أي غطاء أو محبس أو أداة تحكم."
+        ]
+      }
+    },
+    {
+      "id": "plumb-l2-gas-heater-clearance-record",
+      "field": "plumbing",
+      "level": 2,
+      "moduleSlug": "plumb-l2-gas-water-heaters",
+      "title": {
+        "en": "Record the clearances and stored items around a gas water heater",
+        "ar": "سجّل المسافات والأغراض المخزنة حول سخان المياه الغازي"
+      },
+      "description": {
+        "en": "I am worried that boxes and cleaning products are stored too close to our gas water heater. From a safe distance, I will photograph the area around the heater, list what is stored nearby and write the clearance rules printed in the manual.",
+        "ar": "أقلق لأن صناديق ومنظفات مخزنة قريبة جدًا من سخان المياه الغازي. من مسافة آمنة، سأصوّر المنطقة حول السخان وأسرد ما هو مخزّن قربه وأكتب قواعد المسافة المطبوعة في الكتيّب."
+      },
+      "instructions": {
+        "en": [
+          "From the doorway or another safe distance, photograph the heater and all stored items around its base and sides.",
+          "List each nearby item by type and note whether the manual marks its material or position as unsafe.",
+          "Copy the manual's clearance advice without moving heavy items yourself, and ask another household member to help clear the area safely if the manual requires it."
+        ],
+        "ar": [
+          "من مدخل الغرفة أو أي مسافة آمنة أخرى، صوّر السخان وكل الأغراض المخزنة حول قاعدته وجانبيه.",
+          "اسرد كل غرض قريب بنوعه واذكر هل يحدّده الكتيّب كمادة أو موضع غير آمن.",
+          "انسخ إرشادات الكتيّب عن المسافات من دون تحريك الأغراض الثقيلة بنفسك واطلب من أحد أفراد البيت المساعدة في إخلاء المنطقة بأمان إذا طلب الكتيّب ذلك."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A wide photo of the heater and stored items around it",
+          "A photo of the manual page showing clearance or storage advice"
+        ],
+        "ar": [
+          "صورة واسعة للسخان والأغراض المخزنة حوله",
+          "صورة لصفحة الكتيّب التي توضح إرشادات المسافة أو التخزين"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The photos show the heater and the nearby stored items clearly.",
+          "The list names the items and their positions around the heater.",
+          "The manual clearance advice is quoted faithfully.",
+          "The record confirms the learner kept a safe distance and did not operate the heater."
+        ],
+        "ar": [
+          "تُظهر الصور السخان والأغراض القريبة بوضوح.",
+          "تذكر القائمة الأغراض ومواضعها حول السخان.",
+          "إرشادات المسافة من الكتيّب منقولة بأمانة.",
+          "يؤكد السجل بقاء المتعلّم على مسافة آمنة وعدم تشغيل السخان."
+        ]
+      }
+    },
+    {
+      "id": "appl-l1-foundations-rating-plate-record",
+      "field": "appliances",
+      "level": 1,
+      "moduleSlug": "appl-l1-foundations",
+      "title": {
+        "en": "Photograph an appliance rating plate and record its details",
+        "ar": "صوّر لوحة بيانات جهاز منزلي وسجّل تفاصيلها"
+      },
+      "description": {
+        "en": "I want to know how to find model information for my washing machine. I will photograph the rating plate, copy the model and serial references exactly, and record where the plate is fixed on the appliance.",
+        "ar": "أريد أن أعرف كيف أجد بيانات الطراز لغسالة الملابس. سأصوّر لوحة البيانات وأنسخ رقم الطراز والرقم التسلسلي بدقة وأسجّل مكان تثبيت اللوحة على الجهاز."
+      },
+      "instructions": {
+        "en": [
+          "With the appliance switched off and unplugged, find its rating plate inside the door, on the back or near the mains lead.",
+          "Photograph the plate straight on and take a wider photo showing where it is located on the appliance.",
+          "Copy the model reference, serial number reference and any safety symbols into your notes, and say which symbols need looking up in the manual."
+        ],
+        "ar": [
+          "والجهاز مطفأ ومفصول عن الكهرباء، ابحث عن لوحة البيانات داخل الباب أو في الخلف أو قرب سلك الكهرباء.",
+          "صوّر اللوحة من الأمام مباشرة وصوّر صورة أوسع تُظهر مكانها على الجهاز.",
+          "انسخ رقم الطراز والرقم التسلسلي وأي رموز سلامة في الملاحظات واذكر أي الرموز تحتاج إلى البحث في الدليل."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A straight-on photo of the rating plate with all text readable",
+          "A wider photo showing the plate's location on the appliance"
+        ],
+        "ar": [
+          "صورة للوحة البيانات من الأمام مباشرة تُظهر جميع الكتابة بوضوح",
+          "صورة أوسع تُظهر مكان اللوحة على الجهاز"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The rating plate photo is sharp and readable.",
+          "The copied model and serial references match the plate exactly.",
+          "The location of the plate is described and shown in the wider photo.",
+          "The notes confirm the appliance was unplugged before handling."
+        ],
+        "ar": [
+          "صورة لوحة البيانات واضحة وسهلة القراءة.",
+          "رقم الطراز والرقم التسلسلي المنسوخان يطابقان اللوحة بدقة.",
+          "وُصف مكان اللوحة وأُظهر في الصورة الأوسع.",
+          "تؤكد الملاحظات فصل الجهاز عن الكهرباء قبل التعامل معه."
+        ]
+      }
+    },
+    {
+      "id": "appl-l1-foundations-safe-isolation-checklist",
+      "field": "appliances",
+      "level": 1,
+      "moduleSlug": "appl-l1-foundations",
+      "title": {
+        "en": "Make and photograph a safe isolation checklist for one appliance",
+        "ar": "أعدّ وصوّر قائمة عزل آمن لجهاز منزلي واحد"
+      },
+      "description": {
+        "en": "I want to be sure I isolate an appliance correctly before any maintenance. I will choose one appliance, photograph its plug, switch and water tap if present, and write a step-by-step isolation checklist with a final check that it is off.",
+        "ar": "أريد أن أتأكد من عزل أي جهاز بشكل صحيح قبل أي صيانة. سأختار جهازًا واحدًا وأصوّر قابس الكهرباء والمفتاح وحنفية الماء إن وُجدت وأكتب قائمة عزل خطوة بخطوة مع فحص أخير للتأكد من إطفائه."
+      },
+      "instructions": {
+        "en": [
+          "Choose one appliance in your home and photograph its plug socket, dedicated switch and any water supply valve.",
+          "Write the isolation steps in order, including switching off, unplugging, closing water if present and checking that the appliance no longer responds.",
+          "Photograph the completed checklist beside the appliance and show the plug safely removed or the isolator in the off position."
+        ],
+        "ar": [
+          "اختر جهازًا واحدًا في بيتك وصوّر مقبس قابسه والمفتاح المخصص له وأي محبس ماء إن وُجد.",
+          "اكتب خطوات العزل بالترتيب بما فيها إطفاء الجهاز وفصل القابس وإغلاق الماء إن وُجد والتأكد من عدم استجابته.",
+          "صوّر القائمة المكتملة بجانب الجهاز وأظهر القابس مفصولًا بأمان أو مفتاح العزل في وضع الإطفاء."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "Photos of the plug, switch and water valve for the chosen appliance",
+          "A photo of the written isolation checklist beside the isolated appliance"
+        ],
+        "ar": [
+          "صور للقابس والمفتاح ومحبس الماء الخاص بالجهاز المختار",
+          "صورة للقائمة المكتوبة بجانب الجهاز بعد عزله"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The photos identify the plug, switch and any water valve clearly.",
+          "The checklist steps are in a safe order and include an off check.",
+          "The final photo shows the appliance isolated from its power source.",
+          "The checklist warns not to touch internal parts or wet areas."
+        ],
+        "ar": [
+          "تحدد الصور القابس والمفتاح وأي محبس ماء بوضوح.",
+          "خطوات القائمة بترتيب آمن وتشمل التحقق من الإطفاء.",
+          "الصورة الأخيرة تُظهر الجهاز معزولًا عن مصدر الكهرباء.",
+          "تحذّر القائمة من لمس الأجزاء الداخلية أو المناطق الرطبة."
+        ]
+      }
+    },
+    {
+      "id": "appl-l1-preventive-washer-filter-clean",
+      "field": "appliances",
+      "level": 1,
+      "moduleSlug": "appl-l1-preventive-care",
+      "title": {
+        "en": "Clean the washing machine lint filter and photograph the result",
+        "ar": "نظّف فلتر الوبر في الغسالة وصوّر النتيجة"
+      },
+      "description": {
+        "en": "My washing machine leaves lint on dark clothes. I will unplug it, find the accessible lint filter, photograph the debris before and after cleaning, refit the filter and run an empty rinse to check for leaks.",
+        "ar": "غسالة الملابس تترك وبرًا على الملابس الداكنة. سأفصلها عن الكهرباء وأحدّد فلتر الوبر المتاح وأصوّر ما فيه قبل التنظيف وبعده وأعيد تركيبه وأشغّل دورة شطف فارغة للتأكد من عدم التسرب."
+      },
+      "instructions": {
+        "en": [
+          "Unplug the machine, wait for the door to unlock, then open or remove the lint filter as shown in the handbook.",
+          "Photograph the filter and the lint or debris collected, then rinse the filter under running water and photograph it clean.",
+          "Refit the filter until it clicks, plug in the machine, run an empty rinse cycle and check around the filter for leaks."
+        ],
+        "ar": [
+          "افصل الغسالة عن الكهرباء وانتظر فتح الباب ثم افتح فلتر الوبر أو أخرجه كما يوضح الدليل.",
+          "صوّر الفلتر والوبر أو الشوائب المجمعة ثم اشطف الفلتر بالماء الجاري وصوّره نظيفًا.",
+          "أعد الفلتر حتى يثبت بالقفل وأعد التوصيل بالكهرباء وشغّل دورة شطف فارغة وافحص حول الفلتر من التسرب."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A before photo of the filter with the collected lint visible",
+          "An after photo of the clean filter refitted and the area checked"
+        ],
+        "ar": [
+          "صورة قبل التنظيف للفلتر يظهر فيها الوبر المجمع",
+          "صورة بعد التنظيف للفلتر النظيف بعد إعادة تركيبه والمنطقة المفحوصة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The filter is clearly shown before cleaning with the debris visible.",
+          "The clean refitted filter is shown in the after photo.",
+          "The notes record whether lint or an object was blocking the filter.",
+          "The machine is shown unplugged during the cleaning step and checked after."
+        ],
+        "ar": [
+          "الفلتر ظاهر بوضوح قبل التنظيف مع ظهور ما جمعه.",
+          "الفلتر النظيف بعد إعادة التركيب ظاهر في صورة ما بعد التنظيف.",
+          "تذكر الملاحظات هل كان الوبر أو جسم ما يسد الفلتر.",
+          "تظهر الغسالة مفصولة عن الكهرباء أثناء التنظيف ومفحوصة بعده."
+        ]
+      }
+    },
+    {
+      "id": "appl-l1-preventive-fridge-seal-paper-test",
+      "field": "appliances",
+      "level": 1,
+      "moduleSlug": "appl-l1-preventive-care",
+      "title": {
+        "en": "Test and photograph the refrigerator door seal with a paper slip",
+        "ar": "اختبر وصوّر الحشية المطاطية لباب الثلاجة بورقة صغيرة"
+      },
+      "description": {
+        "en": "My fridge door does not seem to close tightly. I will place a sheet of paper at several points around the door seal, check whether it pulls out easily, photograph the seal and write down where the grip is weak.",
+        "ar": "يبدو أن باب الثلاجة لا يُغلق بإحكام. سأضع ورقة صغيرة في عدة نقاط حول الحشية المطاطية للباب وأتحقق هل تنسحب بسهولة وأصوّر الحشية وأكتب أين يضعف إحكامها."
+      },
+      "instructions": {
+        "en": [
+          "Open the fridge door and inspect the rubber seal for cracks or mould, photographing any damaged section.",
+          "Close the door over a paper slip at several points around the seal and check how firmly each slip is held.",
+          "Record the weak spots on a small door sketch and clean the seal with a soft cloth and mild soap solution."
+        ],
+        "ar": [
+          "افتح باب الثلاجة وافحص الحشية المطاطية بحثًا عن تشققات أو عفن وصوّر أي جزء تالف.",
+          "أغلق الباب على ورقة صغيرة في عدة نقاط حول الحشية وتحقق من مدى قوة تثبيت كل ورقة.",
+          "سجّل المواضع الضعيفة في رسم صغير للباب ونظّف الحشية بقماش ناعم ومحلول صابون خفيف."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A close photo of the door seal around the weak spot",
+          "A photo of the paper slip test and the written door sketch"
+        ],
+        "ar": [
+          "صورة قريبة للحشية المطاطية للباب حول الموضع الضعيف",
+          "صورة لاختبار الورقة والرسم المكتوب للباب"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The seal photo clearly shows the condition of the rubber.",
+          "The paper test results are recorded for several points around the door.",
+          "The weak spots are marked on the door sketch.",
+          "The notes confirm the seal was cleaned gently without sharp tools."
+        ],
+        "ar": [
+          "صورة الحشية تُظهر حالة المطاط بوضوح.",
+          "سُجّلت نتائج اختبار الورقة في عدة نقاط حول الباب.",
+          "المواضع الضعيفة محددة في رسم الباب.",
+          "تؤكد الملاحظات تنظيف الحشية بلطف من دون أدوات حادة."
+        ]
+      }
+    },
+    {
+      "id": "appl-l2-laundry-drain-filter-clean",
+      "field": "appliances",
+      "level": 2,
+      "moduleSlug": "appl-l2-laundry-dishwashers",
+      "title": {
+        "en": "Drain and clean the washing machine drain pump filter",
+        "ar": "صرّف ونظّف فلتر مضخة التصريف في الغسالة"
+      },
+      "description": {
+        "en": "The washing machine is not draining fully. I will unplug it, carefully drain the small access hose into a low tub, clean the drain pump filter, photograph what came out, and check that the door lock releases correctly afterwards.",
+        "ar": "غسالة الملابس لا تصرّف الماء كاملًا. سأفصلها عن الكهرباء وأصرّف الماء من الخرطوم الصغير إلى وعاء منخفض وأنظّف فلتر مضخة التصريف وأصوّر ما خرج وأتحقق لاحقًا من فتح قفل الباب بشكل صحيح."
+      },
+      "instructions": {
+        "en": [
+          "Unplug the machine, wait for it to stop and, if a hot wash ran, for the water to cool, place towels and a shallow tub beside the lower service flap and open the flap.",
+          "Pull out the small drain hose, let the water run into the tub gradually, then unscrew the filter cap and photograph the filter and any trapped items.",
+          "Rinse the filter, remove hair or coins, refit and tighten the cap, run a short drain test and photograph the dry area and open door."
+        ],
+        "ar": [
+          "افصل الغسالة عن الكهرباء وانتظر توقفها، وإذا كانت الدورة ساخنة فانتظر حتى يبرد الماء، وضع مناشف ووعاءً ضحلًا بجانب الفتحة السفلية وافتحها.",
+          "اسحب الخرطوم الصغير ودع الماء يتدفق إلى الوعاء تدريجيًا ثم فك غطاء الفلتر وصوّر الفلتر وأي أجسام عالقة.",
+          "اشطف الفلتر وأزل الشعر أو العملات المعدنية وأعد الغطاء وأحكم إغلاقه وشغّل اختبار تصريف قصير وصوّر المنطقة الجافة والباب المفتوح."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the open service flap, drain hose and filter",
+          "A photo of the trapped debris and the dry area after the drain test"
+        ],
+        "ar": [
+          "صورة للفتحة المفتوحة وخرطوم التصريف والفلتر",
+          "صورة للشوائب العالقة والمنطقة الجافة بعد اختبار التصريف"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The drain hose and filter are clearly shown before removal.",
+          "The debris found is photographed and described.",
+          "The steps state the machine was unplugged and water was drained gradually.",
+          "The after photo shows the filter refitted, the flap closed and no leak."
+        ],
+        "ar": [
+          "خرطوم التصريف والفلتر ظاهران بوضوح قبل الفك.",
+          "الشوائب الموجودة مصوّرة وموصوفة.",
+          "تذكر الخطوات فصل الغسالة وتصريف الماء تدريجيًا.",
+          "صورة ما بعد التنظيف تُظهر الفلتر معادًا والفتحة مغلقة ومن دون تسرب."
+        ]
+      }
+    },
+    {
+      "id": "appl-l2-laundry-levelling-vibration-check",
+      "field": "appliances",
+      "level": 2,
+      "moduleSlug": "appl-l2-laundry-dishwashers",
+      "title": {
+        "en": "Check and photograph washing machine levelling and vibration",
+        "ar": "افحص وصوّر استواء الغسالة واهتزازها"
+      },
+      "description": {
+        "en": "My washing machine walks across the floor on spin. I will switch it off, place a spirit level on top, photograph the feet and adjust only the accessible levelling feet gently, then run a short spin check.",
+        "ar": "غسالة الملابس تتحرك على الأرض أثناء العصر. سأطفئها وأضع ميزان ماء على سطحها وأصوّر الأرجل وأعدّل الأرجل القابلة للضبط برفق ثم أجري اختبار عصر قصير."
+      },
+      "instructions": {
+        "en": [
+          "Unplug or switch off the machine and make sure it is empty, then place a spirit level on top in two directions.",
+          "Photograph each levelling foot and the floor contact, and note any foot that is floating or rusted.",
+          "Turn the threaded feet by hand or with a spanner as the manual describes, lock the lock nuts, then run a short empty spin and record any remaining movement."
+        ],
+        "ar": [
+          "افصل الغسالة عن الكهرباء أو أطفئها وتأكد من خلوها ثم ضع ميزان الماء على سطحها في اتجاهين.",
+          "صوّر كل رجل ضبط وملامستها للأرض واذكر أي رجل لا تلامس الأرض أو أصابها الصدأ.",
+          "أدر الأرجل الملولبة باليد أو بمفتاح كما يذكر الدليل وأحكم صواميل القفل ثم شغّل عصرًا فارغًا قصيرًا وسجّل أي حركة متبقية."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the spirit level on top of the machine in both directions",
+          "Close photos of the levelling feet and floor contact after adjustment"
+        ],
+        "ar": [
+          "صورة لميزان الماء على سطح الغسالة في الاتجاهين",
+          "صور قريبة لأرجل الضبط وملامستها للأرض بعد التعديل"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The spirit level readings are visible in the photos.",
+          "All accessible feet are shown and their condition recorded.",
+          "The adjustment and lock nut steps follow the handbook.",
+          "The notes say whether vibration or walking improved on the empty spin."
+        ],
+        "ar": [
+          "قراءات ميزان الماء ظاهرة في الصور.",
+          "جميع الأرجل المتاحة ظاهرة ومسجّل حالتها.",
+          "خطوات التعديل وصواميل القفل تتبع الدليل.",
+          "تذكر الملاحظات هل تحسّن الاهتزاز أو الحركة في العصر الفارغ."
+        ]
+      }
+    },
+    {
+      "id": "appl-l2-cooling-fridge-defrost-drain-clean",
+      "field": "appliances",
+      "level": 2,
+      "moduleSlug": "appl-l2-cooling-air",
+      "title": {
+        "en": "Clear and photograph the refrigerator defrost drain",
+        "ar": "نظّف مصرف ماء الإذابة في الثلاجة من الانسداد وصوّره"
+      },
+      "description": {
+        "en": "There is a pool of water at the bottom of my fridge. I will unplug it, remove the shelves to reach the defrost drain outlet at the back, photograph the blockage, clear it gently with a soft pipe cleaner and check that the drip water reaches its collection tray.",
+        "ar": "تتجمع مياه في أسفل الثلاجة. سأفصلها عن الكهرباء وأُزيل الرفوف للوصول إلى مخرج مصرف الإذابة في الخلف وأصوّر الانسداد وأزيله برفق بأداة تنظيف ناعمة وأتحقق من وصول الماء المتقطّر إلى مكان تجمّعه بشكل صحيح."
+      },
+      "instructions": {
+        "en": [
+          "Unplug the fridge, move food to a cool place, and remove the lower shelves and crisper drawer carefully.",
+          "Photograph the drain outlet and any ice or debris blocking it, then clear the outlet gently with a soft pipe cleaner and warm water from a syringe.",
+          "Pour a small cup of water into the drain channel, check that it reaches the evaporating tray at the back, and photograph the dry fridge floor."
+        ],
+        "ar": [
+          "افصل الثلاجة عن الكهرباء وانقل الطعام إلى مكان بارد وأزل الرفوف السفلية ودرج الخضار بحذر.",
+          "صوّر مخرج التصريف وأي ثلج أو شوائب تسده ثم نظّف المخرج برفق بأداة مرنة وماء دافئ من محقنة.",
+          "صب كوبًا صغيرًا من الماء في قناة التصريف وتأكد من وصوله إلى صينية التبخير في الخلف وصوّر أرضية الثلاجة الجافة."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the drain outlet and blockage before clearing",
+          "A photo of water draining correctly and the dry fridge floor after"
+        ],
+        "ar": [
+          "صورة لمخرج التصريف والانسداد قبل التنظيف",
+          "صورة لتصريف الماء بشكل صحيح وأرضية الثلاجة الجافة بعده"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The drain outlet and blockage are clearly shown before clearing.",
+          "The tool used is soft and did not scratch or pierce the lining.",
+          "The water test shows the drain carrying water to the tray.",
+          "The notes confirm the fridge was unplugged and food was kept cool."
+        ],
+        "ar": [
+          "مخرج التصريف والانسداد ظاهران بوضوح قبل التنظيف.",
+          "الأداة المستخدمة ناعمة ولم تخدش البطانة أو تثقبها.",
+          "اختبار الماء يُظهر نقل التصريف للماء إلى الصينية.",
+          "تؤكد الملاحظات فصل الثلاجة والحفاظ على برودة الطعام."
+        ]
+      }
+    },
+    {
+      "id": "appl-l2-cooling-ac-filter-clean-photo",
+      "field": "appliances",
+      "level": 2,
+      "moduleSlug": "appl-l2-cooling-air",
+      "title": {
+        "en": "Remove, clean and photograph an air conditioner filter",
+        "ar": "أخرج ونظّف وصوّر فلتر المكيف"
+      },
+      "description": {
+        "en": "My split air conditioner smells dusty when it starts. I will switch it off at the breaker, open the front cover as the manual shows, remove the filter, photograph the dust, wash it gently with cool water and refit it dry.",
+        "ar": "مكيف الهواء المنفصل تصدر منه رائحة غبار عند التشغيل. سأطفئه من القاطع وأفتح الغطاء الأمامي كما يوضح الدليل وأزيل الفلتر وأصوّر الغبار وأغسله بلطف بماء بارد وأعيد تركيبه جافًا."
+      },
+      "instructions": {
+        "en": [
+          "Switch off the air conditioner at the dedicated breaker, wait for the flaps to close and photograph the breaker in the off position.",
+          "Open the front panel as described in the manual, slide out the filter and photograph both sides before cleaning.",
+          "Rinse dust from the filter with cool water, dry it in the shade, refit it with the clips seated and photograph the closed cover."
+        ],
+        "ar": [
+          "أطفئ المكيف من القاطع المخصص وانتظر إغلاق شفرات توجيه الهواء وصوّر القاطع في وضع الإطفاء.",
+          "افتح اللوحة الأمامية كما يذكر الدليل وأخرج الفلتر المنزلق وصوّر وجهيه قبل التنظيف.",
+          "اشطف الغبار عن الفلتر بماء بارد وجففه في الظل وأعد تركيبه مع تثبيت المشابك وصوّر الغطاء المغلق."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the breaker off and the filter removed from the unit",
+          "Before and after photos of the filter and the closed front cover"
+        ],
+        "ar": [
+          "صورة للقاطع في وضع الإطفاء وللفلتر بعد إخراجه من الوحدة",
+          "صورتان للفلتر قبل التنظيف وبعده وللغطاء الأمامي المغلق"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The breaker is visibly off before the filter is touched.",
+          "The filter is shown before and after cleaning on both sides.",
+          "The filter is dry and seated correctly before the cover is closed.",
+          "The notes confirm no internal electrical parts were reached."
+        ],
+        "ar": [
+          "القاطع ظاهر في وضع الإطفاء قبل لمس الفلتر.",
+          "الفلتر مصوّر قبل التنظيف وبعده من الوجهين.",
+          "الفلتر جاف وثابت بشكل صحيح قبل إغلاق الغطاء.",
+          "تؤكد الملاحظات عدم الوصول إلى أي أجزاء كهربائية داخلية."
+        ]
+      }
+    },
+    {
+      "id": "elec-l1-safety-hazards-photo-record",
+      "field": "electrical",
+      "level": 1,
+      "moduleSlug": "elec-l1-safety-foundations",
+      "title": {
+        "en": "Observe and record five electrical hazards in your home",
+        "ar": "لاحظ وسجّل خمسة مخاطر كهربائية في بيتك"
+      },
+      "description": {
+        "en": "I want to learn to spot electrical dangers safely. I will walk through my home without touching any electrical part, photograph five hazards such as damaged leads or wet sockets from a distance, and write why each one is unsafe.",
+        "ar": "أريد أن أتعلم اكتشاف المخاطر الكهربائية بأمان. سأنتقل في بيتي من دون لمس أي جزء كهربائي وأصوّر خمسة مخاطر مثل أسلاك تالفة أو مقابس رطبة من مسافة وأكتب لماذا يشكّل كل منها خطرًا."
+      },
+      "instructions": {
+        "en": [
+          "Walk through rooms and look only with your eyes and a torch for damaged cables, cracked sockets, overloaded adapters, water near sockets and missing covers.",
+          "Photograph each hazard from a safe distance without moving furniture or reaching behind appliances.",
+          "Write a short card for each photo that names the location, what you see and that a licensed electrician should be asked to inspect it."
+        ],
+        "ar": [
+          "تجوّل في الغرف وانظر بالعين والمصباح فقط بحثًا عن كابلات تالفة أو مقابس متشققة أو مقابس متعددة محمّلة فوق طاقتها أو ماء قرب المقابس أو أغطية مفقودة.",
+          "صوّر كل خطر من مسافة آمنة من دون تحريك الأثاث أو الوصول خلف الأجهزة.",
+          "اكتب بطاقة قصيرة لكل صورة تذكر الموقع وما تراه وأن الفحص يحتاج إلى كهربائي مرخص."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of each of the five hazards taken from a safe distance",
+          "A photo of the written hazard record"
+        ],
+        "ar": [
+          "صورة لكل خطر من المخاطر الخمسة من مسافة آمنة",
+          "صورة للسجل المكتوب للمخاطر"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Five distinct hazards are photographed and located in writing.",
+          "The explanation of each risk matches the photographic evidence.",
+          "The record recommends a licensed electrician for every repair.",
+          "The notes confirm the learner did not touch or cover any hazard."
+        ],
+        "ar": [
+          "صُوّرت خمسة مخاطر مختلفة وحُدّد موقع كل منها كتابةً.",
+          "شرح كل خطر يطابق الدليل في الصورة.",
+          "يوصي السجل بكهربائي مرخص لكل إصلاح.",
+          "تؤكد الملاحظات عدم لمس المتعلّم أي خطر أو تغطيته."
+        ]
+      }
+    },
+    {
+      "id": "elec-l1-safety-plug-cable-inspection",
+      "field": "electrical",
+      "level": 1,
+      "moduleSlug": "elec-l1-safety-foundations",
+      "title": {
+        "en": "Photograph and report on a household plug and cable",
+        "ar": "صوّر قابسًا وكابلاً منزليًا وأعدّ تقريرًا عنه"
+      },
+      "description": {
+        "en": "I want to know what a damaged plug looks like. After an adult switches off and unplugs the appliance, I will photograph the plug, cable and socket face, record any burn marks, cracks or exposed copper, and say that a licensed electrician should decide whether new parts are needed.",
+        "ar": "أريد أن أعرف كيف يبدو القابس التالف. بعد أن يطفئ شخص بالغ الجهاز ويفصله عن الكهرباء، سأصوّر القابس والكابل ووجه المقبس وأسجّل أي آثار حرق أو تشققات أو نحاس عارٍ وأذكر أن كهربائيًا مرخصًا يقرر إن كانت هناك حاجة إلى أجزاء جديدة."
+      },
+      "instructions": {
+        "en": [
+          "Ask an adult to switch off and unplug the appliance safely, then look at the plug, cable and socket face on a dry surface without touching any pins or opening anything.",
+          "Photograph the plug pins, cable entry, cable length and the socket face where it was used.",
+          "Record any crack, scorch mark, taped join, bent pin or loose cable grip and state clearly that only a licensed electrician should work on it."
+        ],
+        "ar": [
+          "اطلب من شخص بالغ إطفاء الجهاز وفصله عن الكهرباء بأمان، ثم انظر إلى القابس والكابل ووجه المقبس على سطح جاف من دون لمس الإبر أو فتح أي شيء.",
+          "صوّر إبر القابس ومدخل الكابل وطول الكابل ووجه المقبس الذي استُخدم فيه.",
+          "سجّل أي تشقق أو أثر حرق أو وصلة بشريط لاصق أو إبرة مثنية أو حامل كابل مرتخٍ وأكد أن الكهربائي المرخص وحده يتولى العمل عليه."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "Close photos of the plug pins, cable entry and cable body",
+          "A photo of the socket face used for the plug"
+        ],
+        "ar": [
+          "صور قريبة من إبر القابس ومدخل الكابل وجسم الكابل",
+          "صورة لوجه المقبس الذي استُخدم فيه القابس"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The plug pins, cable entry and socket are clearly photographed.",
+          "Each listed fault is visible in a close photo.",
+          "The report correctly says an electrician should decide whether a damaged plug or cable needs new parts.",
+          "The notes confirm an adult switched off and unplugged the appliance before the inspection."
+        ],
+        "ar": [
+          "إبر القابس ومدخل الكابل والمقبس مصوّرة بوضوح.",
+          "كل عيب مذكور ظاهر في صورة قريبة.",
+          "يذكر التقرير بشكل صحيح أن الكهربائي هو من يقرر حاجة القابس أو الكابل التالف إلى أجزاء جديدة.",
+          "تؤكد الملاحظات أن شخصًا بالغًا أطفأ الجهاز وفصله قبل الفحص."
+        ]
+      }
+    },
+    {
+      "id": "elec-l1-circuits-breaker-map-record",
+      "field": "electrical",
+      "level": 1,
+      "moduleSlug": "elec-l1-home-circuits",
+      "title": {
+        "en": "Photograph the breaker board and record the labels",
+        "ar": "صوّر لوحة القواطع وسجّل التسميات"
+      },
+      "description": {
+        "en": "I want to learn what each label on my home's breaker board says. I will stand at a safe distance with the cover closed, take clear photos of the labels and write them in a table.",
+        "ar": "أريد أن أتعرّف على ما تقوله كل تسمية على لوحة القواطع في بيتي. سأقف على مسافة آمنة والغطاء مغلق وأصوّر التسميات بوضوح وأنسخها في جدول."
+      },
+      "instructions": {
+        "en": [
+          "Stand at a safe distance from the closed breaker board and look at the labels with your eyes only. If the labels are hidden behind the cover, photograph the closed board only and note that the labels were not visible.",
+          "Take clear photos of the labels from the front and copy each room or circuit name into a table as written.",
+          "Mark any label that is missing or hard to read and write that a licensed electrician should be called for all work on the board."
+        ],
+        "ar": [
+          "قف على مسافة آمنة من لوحة القواطع المغلقة وانظر إلى التسميات بعينيك فقط. وإذا كانت التسميات مخفية خلف الغطاء، فصوّر اللوحة مغلقة فقط واذكر أن التسميات لم تكن ظاهرة.",
+          "التقط صورًا واضحة للتسميات من الأمام وانسخ اسم كل غرفة أو دائرة في جدول كما هو مكتوب.",
+          "أشِر إلى أي تسمية مفقودة أو غير مقروءة واكتب أن يُستدعى كهربائي مرخص لكل عمل على اللوحة."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A front photo of the closed distribution board",
+          "A close photo of the breaker label row"
+        ],
+        "ar": [
+          "صورة أمامية للوحة التوزيع المغلقة",
+          "صورة قريبة لشريط تسميات القواطع"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The closed board and label row are readable in the photos.",
+          "The copied table matches the labels shown exactly.",
+          "Unlabelled or unclear breakers are identified.",
+          "The record states that the cover stayed closed and lists when to call an electrician."
+        ],
+        "ar": [
+          "اللوحة المغلقة وشريط التسميات واضحان في الصور.",
+          "الجدول المنسوخ يطابق التسميات الظاهرة بدقة.",
+          "القواطع غير المسمّاة أو غير الواضحة محددة.",
+          "يذكر السجل عدم فتح الغطاء ويوضح متى يُستدعى الكهربائي."
+        ]
+      }
+    },
+    {
+      "id": "elec-l1-circuits-wet-area-socket-survey",
+      "field": "electrical",
+      "level": 1,
+      "moduleSlug": "elec-l1-home-circuits",
+      "title": {
+        "en": "Survey sockets and switches near water in wet rooms",
+        "ar": "افحص المقابس والمفاتيح القريبة من الماء في الغرف الرطبة"
+      },
+      "description": {
+        "en": "I want to check the electrical points in my bathroom and kitchen for water risks. Without touching any socket, I will photograph each point near a sink, shower or tap, note its distance from water in plain words and record any cover damage.",
+        "ar": "أريد أن أفحص النقاط الكهربائية في الحمام والمطبخ بحثًا عن مخاطر الماء. من دون لمس أي مقبس، سأصوّر كل نقطة قرب حوض أو دش أو حنفية وأسجّل قربها من الماء بكلمات عادية وأي ضرر في الغطاء."
+      },
+      "instructions": {
+        "en": [
+          "Walk into the wet room dry, look at sockets, switches and appliance leads near the sink, shower or bath, and keep hands away from them.",
+          "Photograph each electrical point with enough of the sink or shower visible to show its position.",
+          "For each point, write whether it has a cover, whether water can splash it, and recommend asking a licensed electrician about any unsafe position."
+        ],
+        "ar": [
+          "ادخل الغرفة الرطبة وأنت جاف، وانظر إلى المقابس والمفاتيح وأسلاك الأجهزة قرب الحوض أو الدش أو حوض الاستحمام وأبقِ يديك بعيدًا عنها.",
+          "صوّر كل نقطة كهربائية مع ظهور جزء كافٍ من الحوض أو الدش لبيان موقعها.",
+          "اكتب لكل نقطة هل لها غطاء وهل يمكن للماء أن يرشها وأوصِ بسؤال كهربائي مرخص عن أي موضع غير آمن."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of each socket or switch near water in the wet room",
+          "A photo showing the room layout and the water source beside the points"
+        ],
+        "ar": [
+          "صورة لكل مقبس أو مفتاح قريب من الماء في الغرفة الرطبة",
+          "صورة تُظهر تخطيط الغرفة ومصدر الماء بجانب النقاط"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Each photographed electrical point is shown near its water source.",
+          "Cover condition and splash risk are recorded for each point.",
+          "The notes say no socket or switch was touched or tested.",
+          "The record names a licensed electrician for any concern."
+        ],
+        "ar": [
+          "كل نقطة كهربائية مصوّرة تظهر قرب مصدر الماء الخاص بها.",
+          "حالة الغطاء وخطر الرش مسجلان لكل نقطة.",
+          "تذكر الملاحظات عدم لمس أو اختبار أي مقبس أو مفتاح.",
+          "يذكر السجل كهربائيًا مرخصًا لأي مخاوف."
+        ]
+      }
+    },
+    {
+      "id": "elec-l2-isolation-rcd-button-read",
+      "field": "electrical",
+      "level": 2,
+      "moduleSlug": "elec-l2-isolation-testing",
+      "title": {
+        "en": "Photograph the RCD test button and record the safety notice",
+        "ar": "صوّر زر اختبار قاطع التسريب وسجّل إشعار السلامة"
+      },
+      "description": {
+        "en": "I have heard that an RCD should be tested regularly but I will not press it until an electrician explains our board. I will photograph the RCD label and the instruction sticker on the distribution board while the cover stays closed, copy the test advice and write who can show me how to test it safely.",
+        "ar": "سمعت أن قاطع التسريب يحتاج إلى اختبار دوري لكنني لن أضغطه حتى يشرح كهربائي لوحة بيتنا. سأصوّر ملصق القاطع وملصق الإرشادات على لوحة التوزيع مع إبقاء الغطاء مغلقًا وأنسخ نصائح الاختبار وأكتب من يمكنه أن يريني كيف أختبره بأمان."
+      },
+      "instructions": {
+        "en": [
+          "Look at the closed distribution board and find the device marked as an RCD or residual current device while the cover stays closed. If the labels are hidden behind the cover, photograph the closed board only and note that the labels were not visible.",
+          "Photograph the bit of the board with the test button and the printed instruction label, and copy the label text into your notes.",
+          "Record how often the sticker says to test it, who to call if it trips, and arrange for a licensed electrician or building manager to demonstrate the safe test."
+        ],
+        "ar": [
+          "انظر إلى لوحة التوزيع المغلقة وحدّد الجهاز المكتوب عليه أنه قاطع تسريب أو RCD مع إبقاء الغطاء مغلقًا. وإذا كانت التسميات مخفية خلف الغطاء، فصوّر اللوحة مغلقة فقط واذكر أن التسميات لم تكن ظاهرة.",
+          "صوّر الجزء الذي يظهر فيه زر الاختبار وملصق الإرشادات المطبوع وانسخ نص الملصق في الملاحظات.",
+          "سجّل كم مرة يوصي الملصق بالاختبار ومن يُستدعى إذا فصل القاطع واتفق مع كهربائي مرخص أو مسؤول المبنى على شرح الاختبار الآمن."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the RCD device and its test button on the closed board",
+          "A close photo of the instruction label and frequency advice"
+        ],
+        "ar": [
+          "صورة لقاطع التسريب وزر اختباره على اللوحة المغلقة",
+          "صورة قريبة لملصق الإرشادات وتكرار الاختبار"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The RCD and test button are identifiable in the photo.",
+          "The copied frequency and instruction text match the sticker.",
+          "The record names a licensed electrician or building manager for the demonstration.",
+          "The notes confirm the test button was not pressed during the exercise."
+        ],
+        "ar": [
+          "قاطع التسريب وزر الاختبار يمكن تمييزهما في الصورة.",
+          "نص التكرار والإرشادات المنسوخ يطابق الملصق.",
+          "يذكر السجل كهربائيًا مرخصًا أو مسؤول المبنى للشرح.",
+          "تؤكد الملاحظات عدم الضغط على زر الاختبار أثناء التمرين."
+        ]
+      }
+    },
+    {
+      "id": "elec-l2-isolation-warning-labels-photo",
+      "field": "electrical",
+      "level": 2,
+      "moduleSlug": "elec-l2-isolation-testing",
+      "title": {
+        "en": "Collect and record warning labels around electrical equipment",
+        "ar": "اجمع وسجّل ملصقات التحذير حول المعدات الكهربائية"
+      },
+      "description": {
+        "en": "I want to be able to read electrical warning signs quickly. Without touching equipment, I will photograph warning labels on the distribution board, meter cupboard and any outdoor cabinet, and write what each symbol and instruction tells me to do.",
+        "ar": "أريد أن أقرأ إشارات التحذير الكهربائية بسرعة. من دون لمس أي معدات، سأصوّر ملصقات التحذير على لوحة التوزيع وخزانة العداد وأي خزانة خارجية وأكتب ما يطلبه مني كل رمز أو تعليمات."
+      },
+      "instructions": {
+        "en": [
+          "Walk around your home at a safe distance and locate warning labels on electrical panels, meter cupboards or outside cabinets.",
+          "Photograph each label clearly and record its location and the exact warning words you can read.",
+          "Explain what each warning means and write the emergency step it asks for, keeping all doors and covers closed."
+        ],
+        "ar": [
+          "تجوّل حول بيتك من مسافة آمنة وحدّد ملصقات التحذير على لوحات الكهرباء أو خزائن العدادات أو الخزائن الخارجية.",
+          "صوّر كل ملصق بوضوح وسجّل موقعه وكلمات التحذير التي تستطيع قراءتها بدقة.",
+          "اشرح معنى كل تحذير واكتب خطوة الطوارئ المطلوبة فيه مع إبقاء جميع الأبواب والأغطية مغلقة."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of each warning label found",
+          "A wider photo showing each label's location on the equipment"
+        ],
+        "ar": [
+          "صورة لكل ملصق تحذير وجدته",
+          "صورة أوسع تُظهر موقع كل ملصق على المعدات"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "At least three warning labels are photographed and located.",
+          "The copied warning text matches the labels.",
+          "The explanation of each warning is accurate.",
+          "The notes confirm all covers and doors stayed closed throughout."
+        ],
+        "ar": [
+          "صُوّرت ثلاثة ملصقات تحذير على الأقل وحدّد موقع كل منها.",
+          "نص التحذير المنسوخ يطابق الملصقات.",
+          "شرح كل تحذير دقيق.",
+          "تؤكد الملاحظات بقاء جميع الأغطية والأبواب مغلقة."
+        ]
+      }
+    },
+    {
+      "id": "elec-l2-triage-tripped-breaker-story",
+      "field": "electrical",
+      "level": 2,
+      "moduleSlug": "elec-l2-fault-triage",
+      "title": {
+        "en": "Write a clear record of what happened when a breaker tripped",
+        "ar": "اكتب سجلًا واضحًا لما حدث عندما فصل قاطع كهربائي"
+      },
+      "description": {
+        "en": "A breaker tripped in our kitchen yesterday and I want to report it clearly. I will photograph the closed board from a distance, write down which rooms lost power, what appliances were running and what we did, and note that resetting it is not something I should try myself.",
+        "ar": "فصل قاطع كهربائي في مطبخنا أمس وأريد أن أبلغ عن الحادث بوضوح. سأصوّر اللوحة المغلقة من مسافة وأكتب الغرف التي انقطعت عنها الكهرباء والأجهزة التي كانت تعمل وما فعلناه، وأذكر أن إعادة تشغيل القاطع ليست أمرًا أحاوله بنفسي."
+      },
+      "instructions": {
+        "en": [
+          "From a safe distance, photograph the closed distribution board and note the label of the breaker reported to have tripped.",
+          "Write a timeline: what was running before the trip, which rooms went dark, any smell or sound, and what the household did next.",
+          "List the questions a licensed electrician should answer and the safety rule that the panel cover stays closed for the learner."
+        ],
+        "ar": [
+          "من مسافة آمنة، صوّر لوحة التوزيع المغلقة واذكر تسمية القاطع الذي قيل إنه فصل.",
+          "اكتب تسلسلًا زمنيًا: ما كان يعمل قبل انقطاع الكهرباء وأي الغرف أظلمت وأي رائحة أو صوت ظهر وما فعل أفراد البيت بعده.",
+          "اسرد الأسئلة التي يجب أن يجيب عنها كهربائي مرخص واذكر قاعدة السلامة بأن يبقى غطاء اللوحة مغلقًا دائمًا."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the closed board and the labelled breaker position",
+          "A photo of the written incident timeline"
+        ],
+        "ar": [
+          "صورة للوحة المغلقة وموضع القاطع المسمّى",
+          "صورة للسجل الزمني المكتوب للحادث"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The board photo identifies the labelled breaker with the cover still closed.",
+          "The timeline separates what was heard, smelled or seen from guesses.",
+          "The questions for the electrician match the incident described.",
+          "The record states the learner did not reset anything or reach inside."
+        ],
+        "ar": [
+          "صورة اللوحة تحدد القاطع المسمّى مع بقاء الغطاء مغلقًا.",
+          "يفصل التسلسل الزمني ما سُمع أو شُمّ أو رُئي عن التخمين.",
+          "الأسئلة الموجّهة للكهربائي تطابق الحادث الموصوف.",
+          "يذكر السجل عدم إعادة المتعلّم تشغيل أي شيء وعدم مدّ يده إلى داخل اللوحة."
+        ]
+      }
+    },
+    {
+      "id": "elec-l2-triage-worn-cord-record",
+      "field": "electrical",
+      "level": 2,
+      "moduleSlug": "elec-l2-fault-triage",
+      "title": {
+        "en": "Record warning signs on appliance cords around the home",
+        "ar": "سجّل علامات التحذير على أسلاك الأجهزة في البيت"
+      },
+      "description": {
+        "en": "I want to spot damaged cords before they become dangerous. I will look at cords of appliances in several rooms without unplugging or moving live equipment, photograph any fraying, kinks, heat damage or taped joins, and write a report for an electrician.",
+        "ar": "أريد اكتشاف الأسلاك التالفة قبل أن تصبح خطرة. سأنظر إلى أسلاك الأجهزة في عدة غرف مع إبقاء الأجهزة موصولة بالكهرباء وعدم تحريكها وأصوّر أي اهتراء أو التواء أو أثر حرارة أو وصلات بشريط لاصق وأكتب تقريرًا للكهربائي."
+      },
+      "instructions": {
+        "en": [
+          "Inspect cords by sight from a safe distance, keeping hands dry and away from sockets and appliances.",
+          "Photograph any cord that is frayed, kinked, discoloured, taped or trapped under furniture, with enough surroundings to show where it is.",
+          "Write a record for each finding that says what you see, why it is a hazard and that an electrician should assess it and decide whether a new cord is needed."
+        ],
+        "ar": [
+          "افحص الأسلاك بالنظر من مسافة آمنة مع إبقاء اليدين جافتين وبعيدتين عن المقابس والأجهزة.",
+          "صوّر أي سلك مهترئ أو معقود أو متغير اللون أو ملفوف بشريط أو محاصر تحت الأثاث مع ما يكفي من المحيط لبيان مكانه.",
+          "اكتب سجلًا لكل ملاحظة يذكر ما تراه ولماذا يشكل خطرًا وأن الكهربائي يجب أن يقيّم السلك ويقرر إن كان يحتاج سلكًا جديدًا."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of each damaged or trapped cord found",
+          "A wider photo showing the appliance and location of each cord"
+        ],
+        "ar": [
+          "صورة لكل سلك تالف أو محاصر وجدته",
+          "صورة أوسع تُظهر الجهاز وموقع كل سلك"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Each photographed cord shows a clear hazard or a safety concern.",
+          "The location and surroundings are identifiable in the wider photos.",
+          "The report explains the risk without suggesting the learner should fix it alone.",
+          "The notes confirm live equipment was not moved or touched."
+        ],
+        "ar": [
+          "كل سلك مصوّر يُظهر خطرًا واضحًا أو مصدر قلق.",
+          "الموقع والمحيط يمكن تمييزهما في الصور الأوسع.",
+          "يشرح التقرير الخطر من دون اقتراح إصلاح ذاتي.",
+          "تؤكد الملاحظات عدم تحريك أو لمس أي جهاز موصول بالكهرباء."
+        ]
+      }
+    },
+    {
+      "id": "agri-l1-soil-texture-jar-test",
+      "field": "agriculture",
+      "level": 1,
+      "moduleSlug": "agri-l1-soil-water",
+      "title": {
+        "en": "Test and photograph soil texture with the hand roll method",
+        "ar": "اختبر وصوّر قوام التربة بطريقة التشكيل باليد"
+      },
+      "description": {
+        "en": "I want to know what kind of soil is in my garden bed. I will collect a small sample from planting depth, moisten it slightly, try to form a ball and ribbon with my hands, photograph each stage and record whether it feels sandy, silty or clay-like.",
+        "ar": "أريد أن أعرف نوع التربة في حوض حديقتي. سأجمع عينة صغيرة من عمق الزراعة وأبللها قليلًا وأحاول تشكيل كرة وشريط بيدي وأصوّر كل مرحلة وأسجّل هل تبدو رملية أم غرينية أم طينية."
+      },
+      "instructions": {
+        "en": [
+          "Collect a small handful of soil from the top planting layer with a clean trowel and remove stones and roots.",
+          "Add a few drops of water, roll the soil between your palms, try to make a ball and squeeze a short ribbon between thumb and forefinger.",
+          "Photograph the loose soil, the ball and any ribbon formed, then record how well it held together and which texture it most resembles."
+        ],
+        "ar": [
+          "اجمع حفنة صغيرة من تربة طبقة الزراعة العليا بمجرفة نظيفة وأزل الحجارة والجذور.",
+          "أضف بضع قطرات من الماء ولفّ التربة بين راحتيك وحاول تشكيل كرة واعصر شريطًا قصيرًا بين الإبهام والسبابة.",
+          "صوّر التربة المفككة والكرة وأي شريط تشكّل ثم سجّل مدى تماسكها وأقرب قوام تشبهه."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the soil sample before wetting",
+          "A photo of the rolled ball or ribbon held in the hand for scale"
+        ],
+        "ar": [
+          "صورة لعينة التربة قبل البلل",
+          "صورة للكرة أو الشريط المشكّل باليد مع ظهور الحجم"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The sample and formed ball or ribbon are clearly shown in the photos.",
+          "The written description of cohesion matches what the photos show.",
+          "The texture conclusion is consistent with the hand test result.",
+          "The learner records where the sample came from without disturbing plants."
+        ],
+        "ar": [
+          "عينة التربة والكرة أو الشريط المشكّل ظاهرة بوضوح في الصور.",
+          "الوصف المكتوب لتماسك التربة يطابق ما تُظهره الصور.",
+          "استنتاج القوام متوافق مع نتيجة اختبار اليد.",
+          "يسجّل المتعلّم مكان أخذ العينة من دون إزعاج النباتات."
+        ]
+      }
+    },
+    {
+      "id": "agri-l1-soil-water-infiltration-test",
+      "field": "agriculture",
+      "level": 1,
+      "moduleSlug": "agri-l1-soil-water",
+      "title": {
+        "en": "Observe how quickly water soaks into a garden bed",
+        "ar": "لاحظ سرعة تسرب الماء في حوض الحديقة"
+      },
+      "description": {
+        "en": "I water my garden by watering can and want to know if the soil absorbs it or puddles. I will pour a measured amount from a marked bottle into a shallow ring in two spots, time how long it takes to soak in, photograph each spot and record which absorbs faster.",
+        "ar": "أسقي حديقتي بمرشّة وأريد أن أعرف هل تمتص التربة الماء أم يتجمع. سأصب كمية محددة من زجاجة معلّمة في حلقة ضحلة في موضعين وأقيس الزمن اللازم للتسرب وأصوّر كل موضع وأسجّل أيهما يمتص أسرع."
+      },
+      "instructions": {
+        "en": [
+          "Press a shallow ring into the soil at two garden spots with similar sun and slope, and photograph both spots before watering.",
+          "Pour the same small volume of water slowly into each ring and time how long it takes to disappear into the surface.",
+          "Photograph the wet patches after soaking and record which spot absorbed faster and any runoff or puddling you saw."
+        ],
+        "ar": [
+          "اضغط حلقة ضحلة في التربة في موضعين من الحديقة متشابهين في الشمس والميل وصوّر الموضعين قبل السقي.",
+          "صب نفس الحجم الصغير من الماء ببطء في كل حلقة وقس الزمن الذي يستغرقه اختفاؤه في السطح.",
+          "صوّر البقع الرطبة بعد الامتصاص وسجّل أي موضع امتص أسرع وأي جريان سطحي أو تجمع للماء لاحظته."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "Photos of both soil spots before pouring the water",
+          "A photo of each wet patch after the water soaked in"
+        ],
+        "ar": [
+          "صور للموضعين في التربة قبل صب الماء",
+          "صورة لكل بقعة رطبة بعد تسرب الماء"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Both spots are photographed before and after the test.",
+          "The same container and similar volume are described for both tests.",
+          "Absorption times and observed puddling are recorded for each spot.",
+          "The comparison connects the result to soil texture in the learner's own words."
+        ],
+        "ar": [
+          "صُوّر الموضعان قبل الاختبار وبعده.",
+          "وُصف استخدام الوعاء نفسه وحجم مشابه في الاختبارين.",
+          "سُجّلت أزمنة الامتصاص وتجمع الماء لكل موضع.",
+          "تربط المقارنة النتيجة بقوام التربة بكلمات المتعلّم."
+        ]
+      }
+    },
+    {
+      "id": "agri-l1-crop-seedbed-prep-plan",
+      "field": "agriculture",
+      "level": 1,
+      "moduleSlug": "agri-l1-crop-basics",
+      "title": {
+        "en": "Prepare and photograph a small seedbed for a leafy crop",
+        "ar": "جهّز وصوّر حوض بذار صغيرًا لمحصول ورقي"
+      },
+      "description": {
+        "en": "I want to plant lettuce in a small bed this season. I will clear weeds by hand, loosen the top soil with a fork, level it, dampen it and photograph the prepared bed with a simple sketch showing rows and a watering path.",
+        "ar": "أريد زراعة الخس في حوض صغير هذا الموسم. سأزيل الأعشاب باليد وأفكك التربة السطحية بالشوكة وأسوّيها وأبللها وأصوّر الحوض المجهّز مع رسم بسيط للصفوف ومسار السقي."
+      },
+      "instructions": {
+        "en": [
+          "Choose a sunny spot with drainage, remove stones and weeds by hand and loosen the top layer with a garden fork.",
+          "Level the bed gently, break large clods and water lightly until the surface is moist but not flooded.",
+          "Photograph the finished seedbed from above and from the side, then sketch the planned plant rows and how you will reach them to water."
+        ],
+        "ar": [
+          "اختر مكانًا مشمسًا جيد التصريف وأزل الحجارة والأعشاب باليد وفكّك الطبقة السطحية بشوكة الحديقة.",
+          "سوِّ الحوض برفق واكسر الكتل الكبيرة ورشّه بالماء قليلًا حتى يصبح السطح رطبًا لا غارقًا.",
+          "صوّر حوض البذار النهائي من الأعلى ومن الجانب ثم ارسم صفوف الزراعة المخططة وكيف ستصل إليها للسقي."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "An overhead photo of the prepared levelled seedbed",
+          "A photo of the bed sketch showing planned rows and path"
+        ],
+        "ar": [
+          "صورة من الأعلى لحوض البذار المجهّز والمستوي",
+          "صورة لرسم الحوض يظهر فيها الصفوف المخططة والمسار"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The bed photos show a cleared, loosened and roughly level surface.",
+          "Weeds and stones have been removed without using herbicide.",
+          "The watering check shows moist soil without standing water.",
+          "The sketch marks the rows, describes the spacing in words and shows a reachable watering path."
+        ],
+        "ar": [
+          "صور الحوض تُظهر سطحًا منظفًا ومفككًا ومستويًا تقريبًا.",
+          "أُزيلت الأعشاب والحجارة من دون استخدام مبيدات.",
+          "فحص السقي يُظهر تربة رطبة من دون ماء راكد.",
+          "يحدد الرسم الصفوف ويصف المسافات بينها بالكلمات ويُظهر مسارًا للسقي يسهل الوصول منه."
+        ]
+      }
+    },
+    {
+      "id": "agri-l1-crop-hand-tool-care",
+      "field": "agriculture",
+      "level": 1,
+      "moduleSlug": "agri-l1-crop-basics",
+      "title": {
+        "en": "Clean, inspect and photograph three garden hand tools",
+        "ar": "نظّف وافحص وصوّر ثلاث أدوات حديقة يدوية"
+      },
+      "description": {
+        "en": "My hand trowel, hoe and pruners are dirty and rusty. I will brush off soil, wash and dry the tools, check edges and handles for looseness, photograph before and after and store them safely out of reach of children.",
+        "ar": "مجرفتي اليدوية والعزاقة ومقص التقليم متسخة وصدئة. سأزيل التراب بالفرشاة وأغسل الأدوات وأجففها وأفحص الحواف القاطعة والمقابض بحثًا عن ارتخاء وأصوّرها قبل وبعد وأخزنها بأمان بعيدًا عن متناول الأطفال."
+      },
+      "instructions": {
+        "en": [
+          "Put on garden gloves, brush loose soil from each tool over a bin and photograph the tools before cleaning.",
+          "Wash metal parts with water and a stiff brush, dry them thoroughly and wipe metal surfaces with a light cloth and a drop of household oil.",
+          "Check each handle, rivet and cutting edge for cracks or looseness, photograph the clean tools and store them with blades covered and handles up."
+        ],
+        "ar": [
+          "البس قفازات البستنة وأزل التراب السائب عن كل أداة بالفرشاة فوق سلة وصوّر الأدوات قبل التنظيف.",
+          "اغسل الأجزاء المعدنية بالماء وفرشاة خشنة وجففها جيدًا وامسح الأسطح المعدنية بقماش خفيف وقطرة زيت منزلي.",
+          "افحص كل مقبض وبرشام وحافة قاطعة بحثًا عن تشققات أو ارتخاء وصوّر الأدوات النظيفة وخزّنها والحواف القاطعة مغطاة والمقابض لأعلى."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "Before photos of the three dirty tools",
+          "After photos of the cleaned tools and any damaged handle or edge"
+        ],
+        "ar": [
+          "صور قبل التنظيف للأدوات الثلاث المتسخة",
+          "صور بعد التنظيف للأدوات النظيفة وأي مقبض أو حافة قاطعة تالفة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "All three tools appear in before and after photos.",
+          "Soil and rust are visibly reduced in the after photos.",
+          "The inspection notes describe any looseness or damage accurately.",
+          "Storage shows sharp edges covered and tools away from children."
+        ],
+        "ar": [
+          "الأدوات الثلاث كلها ظاهرة في صور ما قبل التنظيف وما بعده.",
+          "يظهر بوضوح أن التراب والصدأ أقل في صور ما بعد التنظيف.",
+          "تصف ملاحظات الفحص أي ارتخاء أو ضرر بدقة.",
+          "التخزين يُظهر الحواف القاطعة مغطاة والأدوات بعيدة عن الأطفال."
+        ]
+      }
+    },
+    {
+      "id": "agri-l2-irrigation-filter-flush-record",
+      "field": "agriculture",
+      "level": 2,
+      "moduleSlug": "agri-l2-irrigation-operations",
+      "title": {
+        "en": "Flush a drip irrigation filter and photograph the collected sediment",
+        "ar": "اغسل فلتر الري بالتنقيط وصوّر الرواسب المجمعة"
+      },
+      "description": {
+        "en": "My drip lines have slowed down and I think the filter needs flushing. I will switch off the pump, close the main valve, open the filter flush valve into a white bucket, photograph the sediment, clean the screen and reopen the system slowly.",
+        "ar": "تباطأ تدفق خطوط التنقيط وأظن أن الفلتر يحتاج غسلًا. سأطفئ المضخة وأغلق المحبس الرئيسي وأفتح محبس غسل الفلتر في دلو أبيض وأصوّر الرواسب وأنظف الشبكة وأعيد فتح النظام ببطء."
+      },
+      "instructions": {
+        "en": [
+          "Switch off the irrigation pump and close the main valve, then photograph the filter and its flush valve before working.",
+          "Place a white bucket under the flush outlet, open the flush valve slowly, collect the first water and photograph the sediment that settles.",
+          "Remove the filter screen following the label, rinse it under clean water, refit it, reopen the valves slowly and check emitters at the far end of the line."
+        ],
+        "ar": [
+          "أطفئ مضخة الري وأغلق المحبس الرئيسي ثم صوّر الفلتر ومحبس الغسل قبل العمل.",
+          "ضع دلوًا أبيض تحت مخرج الغسل وافتح محبس الغسل ببطء واجمع أول الماء وصوّر الرواسب المترسبة.",
+          "أخرج شبكة الفلتر حسب الملصق واشطفها بماء نظيف وأعد تركيبها وافتح المحابس ببطء وافحص النقاطات في آخر الخط."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the filter and flush valve before flushing",
+          "A photo of the sediment in the white bucket and the clean screen"
+        ],
+        "ar": [
+          "صورة للفلتر ومحبس الغسل قبل الغسل",
+          "صورة للرواسب في الدلو الأبيض وللشبكة النظيفة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The filter and closed system are shown before flushing.",
+          "Sediment colour and amount are visible in the bucket photo.",
+          "The clean screen and refitted filter are photographed.",
+          "The notes confirm the pump was off and valves reopened slowly."
+        ],
+        "ar": [
+          "الفلتر والنظام المغلق ظاهران قبل الغسل.",
+          "لون الرواسب وكميتها ظاهران في صورة الدلو.",
+          "الشبكة النظيفة والفلتر المعاد تركيبه مصوّران.",
+          "تؤكد الملاحظات إطفاء المضخة وإعادة فتح المحابس ببطء."
+        ]
+      }
+    },
+    {
+      "id": "agri-l2-irrigation-emitter-wet-pattern",
+      "field": "agriculture",
+      "level": 2,
+      "moduleSlug": "agri-l2-irrigation-operations",
+      "title": {
+        "en": "Run one drip zone and photograph the wet pattern",
+        "ar": "شغّل منطقة تنقيط واحدة وصوّر نمط البلل"
+      },
+      "description": {
+        "en": "I want to see whether every plant in one drip zone receives water. I will run the zone for a short timed period, photograph the wet marks around each emitter from the same angle and record any emitter that stays dry or puddles.",
+        "ar": "أريد أن أرى هل تصل المياه إلى كل نبتة في منطقة تنقيط واحدة. سأشغّل المنطقة لمدة زمنية قصيرة محددة وأصوّر آثار البلل حول كل نقاطة من الزاوية نفسها وأسجّل أي نقاطة تبقى جافة أو تتجمع عندها المياه."
+      },
+      "instructions": {
+        "en": [
+          "Check that the zone valves and emitters are visible, photograph the plants and dry soil before starting, then open only the chosen zone.",
+          "Time the run with a phone or watch, close the zone valve and photograph the wet pattern around the first, middle and last emitters from a marked position.",
+          "Record which emitters show a similar wet area, which are dry and where water runs off, and decide whether to clean or ask a technician to inspect the line."
+        ],
+        "ar": [
+          "تأكد من ظهور محابس المنطقة والنقاطات وصوّر النباتات والتربة الجافة قبل البدء ثم افتح المنطقة المختارة فقط.",
+          "قِس مدة التشغيل بهاتف أو ساعة وأغلق محبس المنطقة وصوّر نمط البلل حول النقاطة الأولى والوسطى والأخيرة من موضع محدد.",
+          "سجّل أي النقاطات تُظهر مساحة بلل متشابهة وأيها جافة وأين يجري الماء وقرر هل تنظّف الخط أم تطلب من فني فحصه."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the zone and dry soil before running",
+          "Photos of the wet patterns from the same viewpoints after running"
+        ],
+        "ar": [
+          "صورة للمنطقة والتربة الجافة قبل التشغيل",
+          "صور لأنماط البلل من الزوايا نفسها بعد التشغيل"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The before and after photos use comparable viewpoints.",
+          "The run duration and zone chosen are recorded.",
+          "Dry emitters or runoff areas are identified with evidence.",
+          "The next action is safe and matches the observations."
+        ],
+        "ar": [
+          "تستخدم صور ما قبل التشغيل وما بعده زوايا متقاربة.",
+          "سُجّلت مدة التشغيل والمنطقة المختارة.",
+          "حُدّدت النقاطات الجافة أو مناطق الجريان بدليل من الصور.",
+          "الخطوة التالية آمنة ومتوافقة مع الملاحظات."
+        ]
+      }
+    },
+    {
+      "id": "agri-l2-plant-health-leaf-scout-record",
+      "field": "agriculture",
+      "level": 2,
+      "moduleSlug": "agri-l2-plant-health",
+      "title": {
+        "en": "Scout five plants and photograph leaves with spots or pests",
+        "ar": "افحص خمس نباتات وصوّر الأوراق التي عليها بقع أو آفات"
+      },
+      "description": {
+        "en": "Some leaves in my vegetable bed have yellow spots. I will inspect five plants from top to bottom, photograph the upper and lower leaf surfaces where spots or insects appear, and write down what I see without spraying anything.",
+        "ar": "بعض أوراق الخضار في حديقتي عليها بقع صفراء. سأفحص خمس نباتات من الأعلى إلى الأسفل وأصوّر وجهي الأوراق حيث تظهر البقع أو الحشرات وأكتب ما أراه من دون رش أي شيء."
+      },
+      "instructions": {
+        "en": [
+          "Choose five plants across the bed and look at leaves, stems and growing tips in the morning when the foliage is dry.",
+          "Photograph any spotted, curled or eaten leaf from both sides, including a healthy leaf beside it for comparison.",
+          "Record the plant name, which part is affected, any insects seen underneath and whether the problem is on one plant or several."
+        ],
+        "ar": [
+          "اختر خمس نباتات في الحوض وافحص الأوراق والسيقان والقِمم النامية صباحًا عندما تكون الأوراق جافة.",
+          "صوّر أي ورقة مبقّعة أو ملتفة أو مأكولة من وجهيها مع ورقة سليمة بجانبها للمقارنة.",
+          "سجّل اسم النبات والجزء المصاب وأي حشرات ظهرت تحت الورقة وهل المشكلة في نبات واحد أم عدة نباتات."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "Close photos of both sides of affected leaves",
+          "A wider photo of each affected plant in its bed"
+        ],
+        "ar": [
+          "صور قريبة لوجهي الأوراق المصابة",
+          "صورة أوسع لكل نبات مصاب في حوضه"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "Five plants are inspected and recorded, including any healthy ones.",
+          "Affected leaves are shown from both sides in the photos.",
+          "Insect observations are described by shape and location.",
+          "The notes state that no pesticide or spray was used."
+        ],
+        "ar": [
+          "فُحصت خمس نباتات وسُجّلت بما فيها النباتات السليمة.",
+          "الأوراق المصابة ظاهرة من الوجهين في الصور.",
+          "وُصفت الحشرات الملاحظة بشكلها وموقعها.",
+          "تذكر الملاحظات عدم استخدام أي مبيد أو رش."
+        ]
+      }
+    },
+    {
+      "id": "agri-l2-plant-health-compost-moisture-check",
+      "field": "agriculture",
+      "level": 2,
+      "moduleSlug": "agri-l2-plant-health",
+      "title": {
+        "en": "Build and photograph a small compost heap and record its moisture",
+        "ar": "أنشئ وصوّر كومة كمبوست صغيرة وسجّل رطوبتها"
+      },
+      "description": {
+        "en": "I want to make compost from kitchen scraps and dry leaves. I will layer green and brown material in a small bin, add a little water, photograph each layer and the finished heap, and record its temperature feel and moisture by hand.",
+        "ar": "أريد صنع كمبوست من بقايا المطبخ والأوراق الجافة. سأرصّ طبقات المواد الخضراء والبنية في صندوق صغير وأضيف قليلًا من الماء وأصوّر كل طبقة والكومة النهائية وأسجّل حرارتها باللمس ورطوبتها باليد."
+      },
+      "instructions": {
+        "en": [
+          "Collect equal-looking portions of green kitchen scraps and dry brown leaves or cardboard, and keep meat and oily food out.",
+          "Alternate a layer of brown material and a layer of green material in the bin, sprinkling water so the heap feels like a wrung-out sponge.",
+          "Photograph the layers and finished heap, record the mix, moisture check and any smell, and cover it while keeping air access."
+        ],
+        "ar": [
+          "اجمع كميات متقاربة من بقايا المطبخ الخضراء والأوراق البنية الجافة أو الكرتون وأبعد اللحوم والطعام الدهني.",
+          "ناوب طبقة من المواد البنية وطبقة من المواد الخضراء في الصندوق مع رش الماء حتى تشعر أن الكومة كالإسفنجة المعصورة.",
+          "صوّر الطبقات والكومة النهائية وسجّل المزيج وفحص الرطوبة وأي رائحة وغطِّها مع إبقاء وصول الهواء."
+        ]
+      },
+      "requiredPhotos": {
+        "en": [
+          "A photo of the alternating layers as they are built",
+          "A photo of the finished covered heap and the moisture check"
+        ],
+        "ar": [
+          "صورة للطبقات المتناوبة أثناء البناء",
+          "صورة للكومة النهائية المغطاة وفحص الرطوبة"
+        ]
+      },
+      "markingList": {
+        "en": [
+          "The photos show clear green and brown layers.",
+          "The moisture check describes a damp sponge feel rather than soaking wet.",
+          "The mixture excludes meat, oil and cooked food.",
+          "The record notes how air reaches the heap and when to turn it."
+        ],
+        "ar": [
+          "تُظهر الصور طبقات خضراء وبنية واضحة.",
+          "يصف فحص الرطوبة شعور الإسفنجة الرطبة لا الغارقة بالماء.",
+          "المزيج خالٍ من اللحوم والزيوت والطعام المطبوخ.",
+          "يسجّل السجل كيف يصل الهواء إلى الكومة ومتى تُقلب."
+        ]
+      }
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/safety/emergency.json b/projects/sanad/product/content/safety/emergency.json
index d9fa126..c1c2341 100644
--- a/projects/sanad/product/content/safety/emergency.json
+++ b/projects/sanad/product/content/safety/emergency.json
@@ -5,21 +5,21 @@
   "sources": [
     {
       "id": "jo-civil-defence",
-      "name": "Jordan Civil Defence and Public Security (911)",
-      "url": "https://www.cdd.gov.jo/",
-      "checkedAt": "2026-12-15"
+      "name": "GOV.UK travel advice for Jordan: emergency number 911 (ambulance, fire, police)",
+      "url": "https://www.gov.uk/foreign-travel-advice/jordan/getting-help",
+      "checkedAt": "2026-12-18"
     },
     {
       "id": "eu-112",
-      "name": "European Commission: 112, the single European emergency number",
-      "url": "https://commission.europa.eu/strategic-planning/112-emergency-number_en",
-      "checkedAt": "2026-12-15"
+      "name": "European Commission: 112, the EU's emergency phone number",
+      "url": "https://digital-strategy.ec.europa.eu/en/policies/112",
+      "checkedAt": "2026-12-18"
     },
     {
       "id": "uk-999-112",
-      "name": "GOV.UK: emergency numbers 999 and 112",
-      "url": "https://www.gov.uk/emergency-numbers",
-      "checkedAt": "2026-12-15"
+      "name": "GOV.UK: 999 and 112, the UK's national emergency numbers",
+      "url": "https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers",
+      "checkedAt": "2026-12-18"
     },
     {
       "id": "us-911",
@@ -29,9 +29,9 @@
     },
     {
       "id": "ca-911",
-      "name": "Government of Canada: 9-1-1 emergency",
-      "url": "https://www.canada.ca/en/innovation-science-economic-development/services/emergency-9-1-1.html",
-      "checkedAt": "2026-12-15"
+      "name": "CRTC (Government of Canada): 9-1-1 emergency services",
+      "url": "https://crtc.gc.ca/eng/phone/911/can.htm",
+      "checkedAt": "2026-12-18"
     }
   ],
   "default": {
@@ -52,196 +52,196 @@
         "civilDefence": "911"
       },
       "sourceId": "jo-civil-defence",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "AT": {
       "name": { "en": "Austria", "ar": "النمسا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "BE": {
       "name": { "en": "Belgium", "ar": "بلجيكا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "BG": {
       "name": { "en": "Bulgaria", "ar": "بلغاريا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "HR": {
       "name": { "en": "Croatia", "ar": "كرواتيا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "CY": {
       "name": { "en": "Cyprus", "ar": "قبرص" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "CZ": {
       "name": { "en": "Czechia", "ar": "التشيك" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "DK": {
       "name": { "en": "Denmark", "ar": "الدنمارك" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "EE": {
       "name": { "en": "Estonia", "ar": "إستونيا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "FI": {
       "name": { "en": "Finland", "ar": "فنلندا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "FR": {
       "name": { "en": "France", "ar": "فرنسا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "DE": {
       "name": { "en": "Germany", "ar": "ألمانيا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "GR": {
       "name": { "en": "Greece", "ar": "اليونان" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "HU": {
       "name": { "en": "Hungary", "ar": "المجر" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "IE": {
       "name": { "en": "Ireland", "ar": "أيرلندا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "IT": {
       "name": { "en": "Italy", "ar": "إيطاليا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "LV": {
       "name": { "en": "Latvia", "ar": "لاتفيا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
+      "checkedAt": "2026-12-18"
     },
     "LT": {
       "name": { "en": "Lithuania", "ar": "ليتوانيا" },
       "emergency": "112",
       "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
       "sourceId": "eu-112",
-      "checkedAt": "2026-12-15"
````

Cut off after 3000 of 17379 lines. See the rest with: git show 9622ffe
