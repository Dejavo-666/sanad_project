# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `734102a`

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
 projects/sanad/product/content/academy/syllabus/automotive.json             | 1348 +++++++++++++++++++++++++++++++++++
 57 files changed, 11408 insertions(+)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
new file mode 100644
index 0000000..50276e4
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
@@ -0,0 +1,190 @@
+{
+  "minutes": 15,
+  "recap": "في درس فحص مستوى السوائل تدربت على العمل بنظافة أسفل غطاء محرك بارد، ومطابقة المكونات مع كتيّب المالك، وإحكام إغلاق الأغطية والعلب. كما رأيت كيف تحمي علبة فلتر الهواء المحرك من غبار الطريق الكاشط. الآن تنتقل إلى صيانة المستوى الثاني بتعلم أثر فلتر هواء المحرك وفلتر المقصورة على الأداء والراحة وتدفق الهواء، وكيفية تبديلهما بنظافة.",
+  "objectiveBlocks": [0, 1],
+  "intro": "يُعد تبديل فلتر هواء المحرك وفلتر هواء المقصورة من أنظف وأسهل أعمال الصيانة التي يمكنك تنفيذها بنفسك دون أدوات تقريبًا. فكلا الفلترين يحرسان مسار هواء حيويًا: الأول يحمي أسطوانات المحرك واقتصاد الوقود، والثاني يحمي تنفسك ويحافظ على قوة التكييف وإزالة الضباب عن الزجاج. ولا يتطلب تركيب فلتر جديد بدقة سوى خطوات قليلة منضبطة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "أثر انسداد فلتر المحرك وفلتر المقصورة على التدفق والراحة والاستهلاك",
+      "body": "تعتمد السيارة على فلترين منفصلين تمامًا للهواء. يستقر فلتر هواء المحرك داخل علبة بلاستيكية محكمة أسفل غطاء المحرك لينقّي الهواء الداخل إلى الأسطوانات من الرمل والأوراق والغبار. وعندما يتراكم الغبار داخل طيات الورق يبذل المحرك جهدًا أكبر في الشفط؛ ورغم أن المحركات الحديثة تعدّل الوقود تلقائيًا، يظل الفلتر شديد الانسداد يقيّد القدرة القصوى ويثقّل استجابة التسارع وقد يرفع استهلاك الوقود تحت الحمل، خاصة في البيئات المغبرة حيث تقصر فترات الاستبدال.\n\nأما فلتر المقصورة (فلتر المكيف أو حبوب اللقاح) فينقّي الهواء الخارجي المتجه إلى مروحة التدفئة والتهوية والتكييف. ويقع غالبًا خلف درج التابلوه أو أسفل ديكور قدمي الراكب أو تحت اللوح الخارجي أسفل المساحات، ويوضح كتيّب المالك موقعه الدقيق. وعند انسداد فلتر المقصورة بالغبار والأوراق يضعف تدفق الهواء من الفتحات حتى على أعلى سرعة، ويتأخر إزالة الضباب عن الزجاج في الصباح الرطب، وتظهر روائح كريهة، كما تعمل مروحة المقصورة بجهد وحرارة أعلى من المصمم لها."
+    },
+    {
+      "type": "text",
+      "heading": "تركيب الفلتر الجديد بالاتجاه الصحيح وإحكام إغلاق الغطاء",
+      "body": "قبل فتح أي علبة، تحقق من رقم القطعة المطابق لسيارتك باستخدام رقم الهيكل أو بيانات الطراز، وقارن الفلتر الجديد بالقديم جنبًا إلى جنب قبل التخلص من القديم. في علبة فلتر المحرك، انتظر حتى يبرد المحرك، ثم فك المشابك المعدنية أو البراغي المحيطة مع الانتباه لأسلاك حساس تدفق الهواء المتصلة بالغطاء حتى لا تشدّها، وارفع الغطاء بلطف.\n\nقبل وضع الفلتر الجديد، امسح الرمل والأوراق السائبة من النصف السفلي للعلبة بقطعة قماش مبللة نظيفة مع الحرص على عدم دفع الأوساخ إلى أنبوب السحب النظيف المتجه للمحرك. ثبّت الحافة المطاطية للفلتر الجديد باستواء داخل مجراها من جميع الجهات، ثم أنزل الغطاء باستقامة وأحكم كل مشبك أو برغي؛ لأن أي فراغ يسمح بدخول هواء مغبر يتجاوز الفلتر مباشرة إلى المحرك.\n\nأما فلتر المقصورة فانتبه جيدًا لسهم اتجاه التدفق (AIR FLOW) المطبوع على إطاره، فبعض الفلاتر تطبع كلمة (UP) للأعلى بدلًا منه لذا اقرأ النص بدقة. قارن اتجاه دفع مروحة المقصورة—وغالبًا للأسفل نحو المروحة خلف الدرج—وطابق السهم معه. أدخل الفلتر باستقامة دون سحق الطيات، وأغلق بابه بإحكام حتى لا يصفر الهواء، ثم اختبر سرعات المروحة."
+    },
+    {
+      "type": "diagram",
+      "heading": "التركيب السليم مقابل التركيب الخاطئ لفلتر الهواء",
+      "spec": {
+        "type": "compare",
+        "right": {
+          "type": "flow",
+          "direction": "horizontal",
+          "nodes": [
+            { "id": "r-in", "label": "هواء خارجي مغبّر", "kind": "source" },
+            { "id": "r-filt", "label": "فلتر محكم بسهم صحيح", "kind": "control" },
+            { "id": "r-out", "label": "هواء نقي للمحرك أو المقصورة", "kind": "outlet" }
+          ],
+          "edges": [
+            { "from": "r-in", "to": "r-filt", "kind": "air" },
+            { "from": "r-filt", "to": "r-out", "kind": "air" }
+          ]
+        },
+        "wrong": {
+          "type": "flow",
+          "direction": "horizontal",
+          "nodes": [
+            { "id": "w-in", "label": "هواء مغبّر + غطاء مرتخٍ", "kind": "source" },
+            { "id": "w-filt", "label": "فلتر معكوس أو مضغوط", "kind": "part" },
+            { "id": "w-out", "label": "تسلل الغبار حول الطيات", "kind": "outlet" }
+          ],
+          "edges": [
+            { "from": "w-in", "to": "w-filt", "kind": "air" },
+            { "from": "w-filt", "to": "w-out", "kind": "air" }
+          ]
+        },
+        "reason": "يسمح الغطاء غير المحكم أو السهم المعكوس بتسلل الغبار حول الطيات أو دفع الأوساخ نحو الجهة الخاطئة من الفلتر."
+      }
+    },
+    {
+      "type": "order",
+      "heading": "الترتيب النظيف لتبديل فلتر المحرك أو فلتر المقصورة",
+      "items": [
+        "أوقف سيارة باردة على أرض مستوية، وأغلق المفتاح، وتحقق من مواقع الفلاتر وأرقام القطع الدقيقة في كتيّب المالك.",
+        "افتح مشابك علبة فلتر المحرك أو غطاء فلتر المقصورة بلطف دون شدّ أسلاك الحساسات أو مخمد درج التابلوه.",
+        "لاحظ اتجاه التركيب والسهم المطبوع على الفلتر القديم أثناء إخراجه، وقارن أبعاده وشكل حشيته مع الفلتر الجديد.",
+        "امسح الأوراق والغبار السائب من الجهة المتسخة للعلبة دون دفع الأوساخ نحو مجرى السحب النظيف أو مروحة المقصورة.",
+        "ثبّت الفلتر الجديد مع محاذاة سهم التدفق واستواء الحشية، وأغلق الغطاء باستقامة وأحكم كل مشبك ثم اختبر الأداء."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "مقارنة الفلتر القديم بالجديد جنبًا إلى جنب للتأكد من تطابق الطول والعرض وشكل الحشية المطاطية.",
+        "تنظيف الرمل والأوراق السائبة من قاع علبة فلتر المحرك قبل وضع الفلتر الجديد.",
+        "قراءة النص بجانب السهم على فلتر المقصورة للتمييز بين اتجاه تدفق الهواء (AIR FLOW) واتجاه الأعلى (UP).",
+        "التأكد من استواء جميع الألسنة الخلفية والمشابك الأمامية لغطاء علبة الفلتر دون أي فجوة."
+      ],
+      "bad": [
+        "نفخ فلتر ورقي قديم بهواء مضغوط عالي الضغط لإعادة استخدامه مما يثقب أليافه ثقوبًا مجهرية.",
+        "إغلاق غطاء العلبة بالقوة فوق طرف حشية مطوي مما يترك فجوة لدخول هواء غير مفلتر.",
+        "شدّ سلك حساس الهواء المتصل بغطاء علبة الفلتر بدل سند الغطاء بلطف.",
+        "حشر فلتر المقصورة بالعرض أو بالمقلوب فتنثني الطيات ويتسرب الغبار حولها."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تشغّل المحرك أبدًا وفلتر الهواء منزوع أو العلبة مفتوحة، ولا تنفخ هواءً مضغوطًا داخل أنبوب السحب المفتوح. وعند العمل خلف درج التابلوه لفلتر المقصورة، انتبه لأسلاك الوسادة الهوائية الصفراء للراكب واترك أي فيش أصفر دون لمس تمامًا."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "علبة فلتر الهواء",
+          "original": "Engine air filter housing / Airbox",
+          "meaning": "الصندوق البلاستيكي المحكم أسفل غطاء المحرك الذي يحتوي فلتر هواء المحرك ويتصل بمجرى السحب."
+        },
+        {
+          "term": "فلتر المقصورة (فلتر المكيف)",
+          "original": "Cabin / Pollen air filter",
+          "meaning": "الفلتر المطوي الذي ينقّي الهواء الداخل إلى فتحات التدفئة وتكييف المقصورة."
+        },
+        {
+          "term": "سهم اتجاه التدفق",
+          "original": "AIR FLOW direction arrow",
+          "meaning": "علامة مطبوعة على جانب إطار الفلتر توضح الاتجاه الذي يجب أن يمر فيه الهواء عبر طبقاته."
+        },
+        {
+          "term": "فلتر الكربون النشط",
+          "original": "Activated charcoal cabin filter",
+          "meaning": "فلتر مقصورة محسّن بطبقة حبيبات كربون دقيقة لامتصاص روائح العادم إلى جانب الغبار وحبوب اللقاح."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "يحمي فلتر هواء المحرك الأسطوانات من الغبار الكاشط، بينما يحافظ فلتر المقصورة على نقاء الهواء وقوة إزالة الضباب.",
+    "نظّف الأتربة السائبة من قاع العلبة دائمًا قبل تركيب الفلتر الجديد مع منع سقوط الأوساخ في الجهة النظيفة.",
+    "اقرأ الأسهم المطبوعة بعناية للتمييز بين سهم تدفق الهواء وعلامة الأعلى، وثبّت الحشيات المطاطية باستواء تام.",
+    "تأكد من قفل كل لسان ومشبك في علبة الفلتر بلا فجوات، وابتعد عن أسلاك الحساسات وضفائر الوسائد الصفراء."
+  ],
+  "exercise": {
+    "title": "فحص علبة فلتر المحرك وتحديد مدخل فلتر المقصورة",
+    "steps": [
+      "أوقف سيارة باردة تمامًا على أرض مستوية، وأغلق المفتاح، وراجع قسمي فلتر هواء المحرك وفلتر المقصورة في كتيّب المالك.",
+      "افتح غطاء المحرك وحدد علبة فلتر الهواء ولاحظ طريقة إغلاقها (مشابك معدنية أو براغٍ) وموقع سلك حساس الهواء القريب.",
+      "إذا أوضح الكتيّب وجود مشابك لا تحتاج أدوات، عاين حالة فلتر المحرك في ضوء واضح دون شد أي أسلاك، ثم أعد تثبيته باستواء وأحكم كل مشبك.",
+      "داخل المقصورة، اقرأ تعليمات الوصول خلف الدرج أو أسفل قدمي الراكب لتحديد غطاء فلتر المقصورة وتأكد من موقع أي أسلاك صفراء للوسائد وسجّل فترة الاستبدال المناسبة لبيئتك."
+    ],
+    "doneWhen": "تكون قد تحققت من طريقة الوصول إلى كلا الفلترين في سيارتك، وعاينت حالة فلتر المحرك بنظافة، وسجّلت موعد استبدالهما بدقة.",
+    "safety": [
+      "تأكد من إطفاء المحرك وبرودته تمامًا قبل فتح غطاء المحرك أو علبة فلتر الهواء.",
+      "لا تفصل أو تشدّ أبدًا أسلاك الوسائد الهوائية الصفراء أو ضفائر حساسات المحرك خلف الدرج أو العلبة.",
+      "تحقق مرتين من قفل كل مشبك ولسان في علبة الفلتر بإحكام قبل إغلاق غطاء المحرك."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا من المهم التأكد من استواء جميع الألسنة الخلفية والمشابك الأمامية لغطاء علبة فلتر المحرك بعد تركيب فلتر جديد؟",
+      "options": [
+        "لمنع دخول مياه الأمطار إلى خزان الوقود",
+        "لأن أي فجوة غير محكمة تسمح بتسلل هواء مغبر غير مفلتر مباشرة إلى أسطوانات المحرك وتؤثر على قراءة حساس الهواء",
+        "لأن المشابك تثبّت أذرع مساحات الزجاج",
+        "لمنع البطارية من فقدان الشحن ليلًا"
+      ],
+      "answer": 1,
+      "explanation": "يسحب المحرك الهواء من المسار الأسهل؛ وحتى فجوة صغيرة في غطاء غير محكم تدخل غبارًا كاشطًا وتربك قياس تدفق الهواء."
+    },
+    {
+      "id": "q2",
+      "question": "ما الأعراض الشائعة داخل المقصورة التي تتحسن فورًا بعد تبديل فلتر مقصورة شديد الانسداد؟",
+      "options": [
+        "تآكل الإطارات الخلفية",
+        "مسافة حركة دواسة المكابح",
+        "ضعف تدفق هواء الفتحات وبطء إزالة ضباب الزجاج والروائح المكتومة",
+        "ضغط زيت المحرك عند التشغيل"
+      ],
+      "answer": 2,
+      "explanation": "يخنق فلتر المقصورة المسدود مروحة التكييف والتدفئة فيضعف الهواء ويبطئ إزالة الضباب ويحبس الغبار الرطب."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا يُنصح بعدم نفخ فلتر هواء محرك ورقي قديم بهواء مضغوط عالي الضغط لتنظيفه وإعادة استخدامه؟",
+      "options": [
+        "لأن الهواء المضغوط يمزق ثقوبًا مجهرية في ألياف الورق فتمر حبيبات الغبار الدقيقة مباشرة إلى المحرك",
+        "لأن الهواء المضغوط يذيب مشابك العلبة البلاستيكية",
+        "لأن الفلاتر الورقية تعمل بكفاءة أعلى عندما تنسد بالكامل",
+        "لأن الهواء المضغوط يعكس سهم التدفق المطبوع"
+      ],
+      "answer": 0,
+      "explanation": "ألياف الورق دقيقة وهشة؛ ونفخها بهواء عالي الضغط يفتح فجوات غير مرئية تبطل كفاءة التنقية."
+    },
+    {
+      "id": "q4",
+      "question": "قبل تركيب فلتر مقصورة جديد خلف درج التابلوه رأيت سهمًا مطبوعًا على جانبه. كيف تتأكد من تركيبه بالاتجاه الصحيح؟",
+      "options": [
+        "توجيه كل سهم للأعلى دائمًا بغض النظر عن الكلمات المطبوعة بجانبه",
+        "تجاهل السهم لأن فلاتر المقصورة تعمل بالطريقة نفسها من الجهتين",
+        "قص طرف السهم لتسهيل إدخال الفلتر بسرعة",
+        "قراءة هل النص يقول AIR FLOW لمطابقته مع اتجاه هواء المروحة أم UP لتوجيهه للأعلى، ومطابقته مع الفلتر القديم والكتيّب"
+      ],
+      "answer": 3,
+      "explanation": "بعض الشركات تطبع سهم تدفق الهواء (وغالبًا يشير للأسفل نحو المروحة) وأخرى تطبع كلمة للأعلى، لذا تمنع قراءة النص التركيب المعكوس."
+    },
+    {
+      "id": "q5",
+      "question": "أثناء تبديل فلتر المقصورة خلف درج الراكب لاحظت فيشًا كهربائيًا أصفر زاهيًا قرب الغطاء. ماذا تفعل؟",
+      "options": [
+        "فصله لتوسيع مساحة العمل قليلًا",
+        "تركه دون أي لمس تمامًا لأن الفيش الصفراء تخص نظام الوسادة الهوائية للراكب",
+        "لفه بإحكام حول جسم مروحة المقصورة",
+        "فحصه بمفك للتأكد من ثباته"
+      ],
+      "answer": 1,
+      "explanation": "تميّز الأسلاك والفيش الصفراء دوائر الوسائد الهوائية خلف الدرج ولا يجوز فصلها أو شدّها أثناء تبديل الفلتر."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
new file mode 100644
index 0000000..01607b5
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
@@ -0,0 +1,190 @@
+{
+  "minutes": 15,
+  "recap": "In the fluid level checks lesson, you practised working cleanly under a cold bonnet, verifying components against the owner manual, and keeping caps and housings tightly sealed. You also saw how the air filter box protects the engine from abrasive road dust. Now you will step into Level 2 maintenance by learning how engine air filters and cabin pollen filters affect performance, comfort, and airflow—and how to replace them cleanly.",
+  "objectiveBlocks": [0, 1],
+  "intro": "Replacing the engine air filter and cabin air filter is one of the cleanest, most rewarding maintenance jobs you can do yourself with almost no tools. Both filters quietly guard critical airflow paths—one protects your engine's internal cylinders and fuel economy, while the other protects your lungs and keeps cabin heating and demisting strong. Fitting a fresh filter properly takes just a few careful steps.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "How clogged engine and cabin filters affect airflow, comfort, and economy",
+      "body": "Your car has two separate air filters. The engine air filter sits inside a sealed plastic airbox under the bonnet, trapping sand, dust, and leaves before air enters the cylinders. While modern fuel-injected engines adjust fuel automatically, a heavily choked filter restricts peak power, dulls throttle response, and reduces fuel economy under load—especially in dusty climates.\n\nThe cabin air filter (pollen filter) cleans outside air entering the heating and A/C blower, usually behind the glovebox, under the passenger footwell, or beneath the windscreen scuttle—check your owner manual for the exact door. When clogged, vent airflow drops even on high speed, windscreens demist slowly, stale odours linger, and the blower motor works harder and runs hotter."
+    },
+    {
+      "type": "text",
+      "heading": "Fitting replacement filters in the right direction and resealing housings",
+      "body": "Match replacement part numbers using your VIN and compare the new filter side by side with the old one. On a cool engine airbox, release the metal clips or screws gently without tugging nearby airflow sensor wires, and wipe loose sand and leaves from the bottom tray without pushing grit into the clean intake pipe. Seat the new rubber rim flat all around and lock every tab and clip tightly—any gap lets dusty air bypass directly into the engine.\n\nFor the cabin filter, read the printed side arrow carefully: AIR FLOW must match the blower's airflow direction (often downward behind the glovebox), whereas UP points upward. Slide the filter straight in without crushing pleats, latch the cover cleanly so air cannot whistle out, and verify strong airflow on every fan speed."
+    },
+    {
+      "type": "diagram",
+      "heading": "Correct versus incorrect filter seating and airflow direction",
+      "spec": {
+        "type": "compare",
+        "right": {
+          "type": "flow",
+          "direction": "horizontal",
+          "nodes": [
+            { "id": "r-in", "label": "Dusty outside air", "kind": "source" },
+            { "id": "r-filt", "label": "Sealed filter arrow aligned", "kind": "control" },
+            { "id": "r-out", "label": "Clean engine or cabin air", "kind": "outlet" }
+          ],
+          "edges": [
+            { "from": "r-in", "to": "r-filt", "kind": "air" },
+            { "from": "r-filt", "to": "r-out", "kind": "air" }
+          ]
+        },
+        "wrong": {
+          "type": "flow",
+          "direction": "horizontal",
+          "nodes": [
+            { "id": "w-in", "label": "Dusty air + loose lid", "kind": "source" },
+            { "id": "w-filt", "label": "Reversed or pinched filter", "kind": "part" },
+            { "id": "w-out", "label": "Grit bypasses pleats", "kind": "outlet" }
+          ],
+          "edges": [
+            { "from": "w-in", "to": "w-filt", "kind": "air" },
+            { "from": "w-filt", "to": "w-out", "kind": "air" }
+          ]
+        },
+        "reason": "An unsealed housing lid or reversed airflow arrow lets dust bypass the pleats or forces debris against the wrong side of the filter."
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Clean replacement order for an engine or cabin air filter",
+      "items": [
+        "Park a cool car on level ground, switch off the ignition, and verify the exact filter locations and replacement part numbers in the owner manual.",
+        "Open the airbox clips or cabin filter access door gently without straining nearby electrical sensor wires or plastic glovebox dampers.",
+        "Note the orientation and printed airflow arrow on the old filter as you slide it out, and compare its dimensions and gasket shape with the new filter.",
+        "Wipe loose leaves and dust out of the dirty side of the housing without pushing grit into the clean downstream intake or blower fan.",
+        "Seat the new filter with its airflow arrow aligned properly and rubber seal flat, refit the lid squarely, lock every clip, and verify clean operation."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Comparing the old filter and new filter side by side for exact length, width, and rubber seal shape before installation.",
+        "Wiping loose sand and dry leaves out of the lower airbox tray before fitting the new engine filter.",
+        "Checking whether the printed arrow on a cabin filter says AIR FLOW (match fan direction) or UP (point arrow upward).",
+        "Confirming all rear tabs and front latches of the engine airbox lid sit flat and tight with zero gap."
+      ],
+      "bad": [
+        "Blowing high-pressure compressed air through a paper filter to reuse it, which punches microscopic holes in the fibres.",
+        "Forcing the airbox lid down over a pinched corner of the filter gasket, leaving an unfiltered air gap.",
+        "Tugging on the airflow sensor cable attached to the airbox lid instead of supporting the lid gently.",
+        "Cramming a cabin filter sideways or upside down so the pleats crush and let dust bypass."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never run the engine with the air filter removed or the airbox unlatched, and never blast compressed air into an open intake pipe. When working behind the glovebox for a cabin filter, watch for yellow SRS passenger-airbag wiring nearby and leave any yellow connectors completely untouched."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Airbox",
+          "original": "Engine air filter housing",
+          "meaning": "The sealed plastic box under the bonnet that holds the engine air filter and connects to the intake duct."
+        },
+        {
+          "term": "Cabin filter",
+          "original": "Cabin / Pollen air filter",
+          "meaning": "The pleated filter that cleans air entering the passenger cabin heating and air-conditioning vents."
+        },
+        {
+          "term": "Airflow arrow",
+          "original": "AIR FLOW direction arrow",
+          "meaning": "A marking printed on the side of a filter frame showing which way air must pass through the filter layers."
+        },
+        {
+          "term": "Activated carbon filter",
+          "original": "Activated charcoal cabin filter",
+          "meaning": "An upgraded cabin filter coated with fine carbon granules to trap exhaust odours as well as dust and pollen."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Engine air filters protect cylinders from abrasive grit, while cabin filters keep cabin air fresh and windscreen demisting strong.",
+    "Always clean loose debris out of the housing tray before fitting the new filter, keeping grit out of the clean side.",
+    "Check printed arrows carefully—distinguishing AIR FLOW direction from UP markings—and seat rubber gaskets completely flat.",
+    "Ensure every airbox tab and clip locks cleanly with no gap, and stay clear of nearby sensor wires and yellow SRS wiring."
+  ],
+  "exercise": {
+    "title": "Inspect your engine airbox and locate your cabin filter access",
+    "steps": [
+      "Park a completely cool car on level ground, switch off the ignition, and look up both the engine air filter and cabin filter sections in your owner manual.",
+      "Open the bonnet, locate the engine airbox, and note how the lid fastens (metal spring clips or screws) and whether an airflow sensor wire sits nearby.",
+      "If your manual shows tool-free clips, carefully inspect the air filter condition in bright light without pulling any wires, then seat the filter flat and latch every clip cleanly.",
+      "Inside the cabin, read the manual's glovebox or footwell access instructions to locate the cabin filter cover, check whether any yellow SRS harness runs nearby, and note the replacement interval for your driving climate."
+    ],
+    "doneWhen": "You have verified how both filters are accessed on your vehicle, checked the engine filter condition cleanly, and recorded your exact replacement schedule.",
+    "safety": [
+      "Confirm the engine is off and completely cold before opening the bonnet or engine airbox.",
+      "Never disconnect or pull on yellow SRS airbag wiring or engine sensor looms behind the glovebox or airbox.",
+      "Double-check that every airbox clip and tab is fully locked before closing the bonnet."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why is it important to verify that every rear tab and front latch of the engine airbox lid sits completely flat after fitting a new filter?",
+      "options": [
+        "To keep rainwater out of the fuel tank",
+        "Because any unsealed gap lets unfiltered dusty air bypass the filter directly into the engine cylinders and past the airflow sensor",
+        "Because the latches hold the windscreen wipers down",
+        "To prevent the battery from losing charge overnight"
+      ],
+      "answer": 1,
+      "explanation": "Engine vacuum pulls air through the easiest path. Even a small gap in a misaligned airbox lid admits abrasive grit and disturbs airflow readings."
+    },
+    {
+      "id": "q2",
+      "question": "What common cabin symptoms often improve immediately after replacing a heavily clogged cabin pollen filter?",
+      "options": [
+        "Tyre wear on the rear wheels",
+        "Brake pedal travel",
+        "Weak vent airflow, slow windscreen demisting, and musty cabin odours",
+        "Engine oil pressure on start-up"
+      ],
+      "answer": 2,
+      "explanation": "A clogged cabin filter chokes the heating and A/C blower fan, reducing vent airflow, slowing demisting, and trapping damp dust and leaves."
+    },
+    {
+      "id": "q3",
+      "question": "Why should you NOT blow high-pressure compressed air through an old pleated paper engine air filter to clean and reuse it?",
+      "options": [
+        "Compressed air can tear microscopic holes in the paper media, letting fine abrasive dust pass straight into the engine",
+        "Compressed air melts the plastic airbox clips",
+        "Paper filters work better when completely blocked with dirt",
+        "Compressed air reverses the printed airflow arrow"
+      ],
+      "answer": 0,
+      "explanation": "Paper filter fibres are delicate; high-pressure air blasts open tiny invisible gaps that destroy filtration efficiency."
+    },
+    {
+      "id": "q4",
+      "question": "Before fitting a replacement cabin filter behind the glovebox, you see an arrow printed on its side. How do you make sure it goes in the right way?",
+      "options": [
+        "Always point every arrow upward toward the roof regardless of wording",
+        "Ignore the arrow because cabin filters work identically both ways",
+        "Cut off the arrow tab so it slides in faster",
+        "Read whether the label says AIR FLOW (align with the blower's airflow direction) or UP (point upward), matching the old filter and manual"
+      ],
+      "answer": 3,
+      "explanation": "Some manufacturers print an AIR FLOW arrow (which often points downward into the blower motor), while others print UP; reading the wording prevents reversed installation."
+    },
+    {
+      "id": "q5",
+      "question": "While replacing a cabin filter behind the passenger glovebox, you spot a bright yellow electrical connector near the panel. What should you do?",
+      "options": [
+        "Unplug it to give yourself more working space",
+        "Leave it completely untouched because yellow connectors belong to the SRS passenger airbag system",
+        "Wrap it tightly around the blower motor housing",
+        "Test it with a screwdriver to see if it is loose"
+      ],
+      "answer": 1,
+      "explanation": "Yellow looms identify SRS airbag circuits behind the glovebox and must never be unplugged or strained during routine filter replacement."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
new file mode 100644
index 0000000..292084b
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 14,
+  "recap": "في درس سلامة العمل حول السيارات تعلّمت تجهيز مكان عمل ثابت ومنظم وارتداء النظارات الواقية والحذاء المغلق والقفازات المناسبة قبل الاقتراب من المركبة. وتمتد عادات السلامة أيضًا إلى الأدوات اليدوية التي تمسكها. فاختيار الأداة المطابقة لكل برغي أو مشبك بلاستيكي يحمي يديك ومثبتات السيارة معًا.",
+  "objectiveBlocks": [0, 1],
+  "intro": "ينبع نصف إحباط المبتدئين في صيانة السيارات من استخدام الأداة الخطأ: تآكل رأس برغي سداسي بكماشة مرتخية، أو كسر مشبك ديكور بلاستيكي بمفك معدني، أو إجبار مفتاح بوصي على برغي متري. لست بحاجة إلى خزانة ورشة ضخمة لإنجاز الصيانة الدورية بنظافة؛ بل تكفي مجموعة صغيرة من الأدوات اليدوية المحكمة ومعرفة تمييز أنواع المثبتات لجعل كل مهمة أهدأ وأكثر أمانًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "اختيار الحبة أو المفتاح أو المفك المطابق تمامًا",
+      "body": "تستخدم معظم سيارات الركاب الحديثة حول العالم مثبتات مترية تُقاس بالمليمتر، مع وجود مقاسات بوصية في بعض المركبات القديمة أو الخاصة. لا تُجبر أبدًا مفتاحًا مرتخيًا قليلًا على رأس برغي؛ لأن أي فراغ بسيط يركز القوة على الزوايا ويدوّر الرأس حتى يعجز عن الدوران. جرّب الأداة باليد أولًا حتى تستقر بإحكام دون اهتزاز.\n\nللبراغي المشدودة أو العنيدة، تتفوق الحبة السداسية ذات الستة أضلاع أو المفتاح الحلقي السداسي بوضوح على المفتاح المفتوح أو الحبة ذات الاثني عشر ضلعًا لأنها تمسك الجوانب المسطحة الستة للبرغي لا الزوايا فقط. ويتيح مقبض السقاطة (الراشت) التدوير بسلاسة في الأماكن الضيقة؛ وتذكّر استخدام ذراع فك صلبة بدل السقاطة الدقيقة لفك البراغي شديدة الشد، مع مراجعة الكتيّب قبل لمس أي برغي هيكلي حساس.\n\nوتحتاج المفكات أيضًا لمطابقة دقيقة؛ إذ تستخدم السيارات براغي مسطحة ومصلّبة إضافة إلى براغي توركس النجمية والبراغي السداسية الداخلية. اضغط باستقامة على محور البرغي أثناء التدوير البطيء لمنع انزلاق الرأس وتخريب التجويف. وعند الشد أو الفك بقوة، اسحب المفتاح نحوك براحة يد مفتوحة بدل الدفع بقبضة مغلقة حتى لا ترتطم مفاصل يدك فجأة بمعدن حاد."
+    },
+    {
+      "type": "text",
+      "heading": "تمييز البراغي والمشابك الشائعة وأدوات ضبط العزم",
+      "body": "تجمع السيارات الحديثة الأغطية وعلب الفلاتر وواقيات الأسفل بمزيج من المثبتات المعدنية والبلاستيكية. تثبّت البراغي والصواميل السداسية القواعد ومشابك البطارية والأغطية، وتأتي البراغي ذات الشفة المدمجة لتوزيع الضغط بانتظام. أما مسامير توركس فتمتاز بتجويف نجمي سداسي يقاوم الانزلاق ويكثر وجودها في علب فلاتر الهواء والمصابيح والديكور الداخلي. بينما تثبّت المشابك البلاستيكية—مثل دبابيس الضغط ومشابك ربع الدورة—الواقيات دون صدأ، وتُفك بنظافة باستخدام أداة فك ديكور عريضة من النايلون بدل مفك معدني ضيق يكسرها.\n\nعند إعادة تركيب أي برغي، ابدأ تعشيق أسنانه بيدك عدة لفات كاملة قبل وضع السقاطة أو المفتاح. فإذا شعرت بمقاومة فورية في البداية، توقف وأخرجه فورًا؛ لأن إجبار برغي مائل يسبب تلف الأسنان اللولبية داخل أغطية المحرك المصنوعة من الألمنيوم. وللمثبتات الحرجة للسلامة مثل براغي العجلات أو سدادات تصريف الزيت، لا يكفي التقدير باليد؛ بل يضمن مفتاح العزم المعايَر المضبوط على القيمة المذكورة في الكتيّب (عادةً بالنيوتن متر مع ذكر القدم-رطل أحيانًا) إحكامًا سليمًا دون ارتخاء أو كسر."
+    },
+    {
+      "type": "diagram",
+      "heading": "مطابقة المثبتات الشائعة مع الأداة المناسبة",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "hex", "label": "برغي أو صامولة سداسية مترية", "shape": "bolt", "note": "استخدم حبة سداسية محكمة أو مفتاحًا حلقيًا" },
+          { "id": "torx", "label": "مسمار توركس بنجمة سداسية", "shape": "bolt", "note": "طابق لقمة توركس بدقة وتجنب المفك المسطح" },
+          { "id": "clip", "label": "مشبك ديكور بلاستيكي بدبوس", "shape": "seal", "note": "ارفع الدبوس الأوسط أولًا بأداة نايلون" },
+          { "id": "critical", "label": "براغي العجلة أو سدادة الزيت", "shape": "ring", "note": "تحقق من العزم بمفتاح عزم وفق الكتيّب" }
+        ],
+        "notes": {
+          "hex": "ابدأ ربط الأسنان باليد قبل استخدام السقاطة.",
+          "torx": "شائع في علب الفلاتر والمصابيح والديكور.",
+          "clip": "احتفظ ببعض المشابك الاحتياطية لهشاشة القديم.",
+          "critical": "لا تستخدم مفتاح العزم أبدًا لفك البراغي العالقة."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "الطريقة السليمة لفك أي مثبت وإعادة تركيبه",
+      "items": [
+        "تأكد أن المهمة ضمن أعمال المالك الآمنة وراجع الكتيّب لأي تنبيه حول براغٍ أحادية الاستخدام أو عزم محدد قبل فك أي شيء.",
+        "نظّف الأتربة من رأس البرغي أو التجويف النجمي، وجرّب الحبة أو المفتاح أو اللقمة باليد لضمان ثبات تام دون ارتخاء.",
+        "فكّ بثبات بسحب اليد المفتوحة نحوك، وضع البراغي والمشابك المفكوكة في طبق مغناطيسي أو أوعية موسومة حسب موقعها.",
+        "عند إعادة التركيب نظّف الأسنان وابدأ تدوير كل برغي أو صامولة باستقامة باليد عدة لفات لمنع تلف الأسنان.",
+        "أحكم الشد بانتظام وأنهِ المثبتات الحرجة بمفتاح عزم معايَر مطابق للمواصفة المذكورة في كتيّب المركبة."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "بدء ربط كل برغي وصامولة باستقامة باليد قبل وضع السقاطة أو المفتاح عليه.",
+        "استخدام حبة سداسية محكمة على البراغي المترية المشدودة وأداة نايلون على مشابك الديكور البلاستيكية.",
+        "تنظيم المثبتات المفكوكة في طبق مغناطيسي أو أوعية منفصلة حتى لا تختلط أطوال البراغي.",
+        "إعادة مفتاح العزم إلى أدنى تدريج عند التخزين لحماية دقة نابضه الداخلي."
+      ],
+      "bad": [
+        "استخدام كماشة لتدوير برغي سداسي مما يتلف زواياه خلال ثوانٍ.",
+        "استخدام مفتاح العزم المعايَر كذراع فك لتحرير براغٍ صدئة أو شديدة الشد.",
+        "إجبار برغي مقاوم على الدخول باستخدام السقاطة مما يخرّب أسنان الألمنيوم اللينة.",
+        "ترك الأدوات المعدنية فوق حجرة المحرك أو قرب أقطاب البطارية حيث قد تسبب شررًا أو تسقط قرب السيور."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تضع المفاتيح أو السقاطات المعدنية أبدًا قرب أقطاب البطارية؛ فملامسة القطب الموجب بهيكل السيارة المعدني تنتج شررًا عنيفًا وحروقًا فورية. وارتدِ النظارات الواقية دائمًا عند فك المثبتات تحسبًا لتطاير الصدأ أو انكسار مشبك بلاستيكي هش."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "حبة سداسية (6 أضلاع)",
+          "original": "6-point socket",
+          "meaning": "لقمة سداسية تلامس الجوانب المسطحة الستة لرأس البرغي مما يقلل خطر تآكل الزوايا."
+        },
+        {
+          "term": "مسمار توركس",
+          "original": "Torx (star-drive) screw",
+          "meaning": "مسمار بتجويف نجمي سداسي مصمم لنقل قوة التدوير بفعالية دون انزلاق المفك."
+        },
+        {
+          "term": "تلف الأسنان اللولبية (تداخل السن)",
+          "original": "Cross-threading",
+          "meaning": "إدخال البرغي بشكل مائل فيقطع الأخاديد اللولبية الأصلية ويتلفها."
+        },
+        {
+          "term": "مفتاح العزم",
+          "original": "Calibrated torque wrench",
+          "meaning": "أداة شد دقيقة تعطي إشارة واضحة عند بلوغ المثبت درجة الشد المحددة في الكتيّب."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "طابق دائمًا المقاس المتري الدقيق للحبة أو المفتاح أو اللقمة باليد قبل بذل القوة حتى لا تتآكل رؤوس البراغي.",
+    "استخدم حبات سداسية للبراغي المشدودة وأدوات نايلون للمشابك البلاستيكية واسحب براحة يد مفتوحة لحماية يديك.",
+    "ابدأ ربط كل برغي وصامولة باستقامة باليد عدة لفات قبل استخدام الأدوات لمنع تلف الأسنان اللولبية.",
+    "استخدم مفتاح العزم المعايَر للشد النهائي وفق مواصفة الكتيّب فقط ولا تستخدمه أبدًا لفك البراغي العالقة."
+  ],
+  "exercise": {
+    "title": "جرد عدتك اليدوية وتمييز المثبتات أسفل الغطاء",
+    "steps": [
+      "اعرض الأدوات اليدوية الأساسية التي تمتلكها على طاولة نظيفة وتحقق هل مقاساتها مترية أم بوصية وهل الحبات سداسية أم ذات اثني عشر ضلعًا.",
+      "أوقف سيارة باردة على أرض مستوية، وافتح غطاء المحرك بأمان، وحدد بعينيك—دون فك أي شيء—برغيًا سداسيًا ومشبك ديكور بلاستيكيًا ومسمار توركس أو مصلّبًا.",
+      "تأمل بنية أحد المشابك البلاستيكية القريبة لترى هل يحتوي على دبوس أوسط قابل للرفع أم فتحة ربع دورة.",
+      "اكتب قائمة مختصرة بالأدوات الأساسية المتوفرة لديك وأهم إضافتين مفيدتين لمستقبل الصيانة الدورية مثل أداة فك الديكور أو الطبق المغناطيسي."
+    ],
+    "doneWhen": "تكون قد جردت أدواتك المترية وميّزت بصريًا ثلاثة أنواع مختلفة من المثبتات على سيارة حقيقية وحددت ما ينقص عدتك الأساسية.",
+    "safety": [
+      "لا تفك أي براغٍ أو مشابك خلال هذا التمرين التعريفي البصري.",
+      "أبقِ جميع الأدوات المعدنية بعيدة تمامًا عن بطارية السيارة وتأكد من برودة المحرك وإطفائه.",
+      "احصِ جميع أدواتك عند الانتهاء حتى لا تُنسى أي أداة داخل حجرة المحرك."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا تُعد الحبة السداسية المحكمة أكثر أمانًا للبرغي المشدود مقارنة بالمفتاح المفتوح أو الكماشة؟",
+      "options": [
+        "لأنها تدير البراغي بسرعة مضاعفة دون مقبض",
+        "لأنها تمسك الجوانب المسطحة الستة لرأس البرغي بانتظام مما يقلل كثيرًا خطر تآكل الزوايا",
+        "لأنها تقيس عزم الشد المصنعي تلقائيًا",
+        "لأن الحبات السداسية تناسب المشابك البلاستيكية أيضًا"
+      ],
+      "answer": 1,
+      "explanation": "تحيط الحبة السداسية برأس البرغي بالكامل وتضغط على أضلاعه المسطحة بدل الضغط على زاويتين فقط."
+    },
+    {
+      "id": "q2",
+      "question": "ما أفضل طريقة لمنع تلف الأسنان اللولبية عند إعادة تركيب برغي معدني في قاعدة أو غطاء محرك؟",
+      "options": [
+        "شده فورًا باستخدام ذراع فك طويلة",
+        "طرقه بلطف ليستقيم قبل التدوير",
+        "تنظيف الأسنان وبدء تدوير البرغي باستقامة باليد عدة لفات سلسة قبل وضع السقاطة",
+        "استخدام حبة بوصية أكبر قليلًا"
+      ],
+      "answer": 2,
+      "explanation": "تشعر الأصابع فورًا بأي ميل أو مقاومة في السن، بينما قد تخرب السقاطة أسنان الألمنيوم اللينة قبل أن تنتبه."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا يجب عدم استخدام مفتاح العزم المعايَر أبدًا لفك برغي صدئ أو شديد الالتصاق؟",
+      "options": [
+        "لأن قوى الفك العالية قد تتلف آلية المعايرة الداخلية فتصبح قراءات الشد المستقبلية غير دقيقة",
+        "لأن مفاتيح العزم لا تدور إلا عكس عقارب الساعة",
+        "لأن ذلك يمغنط البرغي بشكل دائم",
+        "لأنه يزيد شد البرغي بدل فكه"
+      ],
+      "answer": 0,
+      "explanation": "مفتاح العزم أداة قياس دقيقة للشد النهائي فقط، أما فك البراغي العنيدة فيتطلب ذراع فك صلبة."
+    },
+    {
+      "id": "q4",
+      "question": "ما الطريقة الأنظف لفك مشبك ديكور بلاستيكي بدبوس أوسط يثبّت غطاءً أسفل غطاء المحرك؟",
+      "options": [
+        "سحب الغطاء البلاستيكي كله للأعلى بقوة حتى تتحرر المشابك",
+        "إمساك رأس المشبك بكماشة مسننة ولفه بقوة",
+        "تسخين المشبك بلهب حتى يلين",
+        "استخدام أداة فك ديكور عريضة من النايلون لرفع الدبوس الأوسط بلطف أولًا ثم سحب جسم المشبك باستقامة"
+      ],
+      "answer": 3,
+      "explanation": "تتمدد أرجل المشبك عند ضغط الدبوس الأوسط، لذا فإن رفع الدبوس بأداة نايلون يحرره بنظافة دون خدش أو كسر."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يكون سحب المفتاح نحوك براحة يد مفتوحة أكثر أمانًا من دفعه بقوة بقبضة مغلقة؟",
+      "options": [
+        "لأن السحب يضاعف عزم الشد دائمًا",
+        "لأنه عند تحرر البرغي فجأة أو انزلاق الأداة يقل جدًا خطر ارتطام مفاصل يدك بأجزاء معدنية حادة",
+        "لأن الدفع يعكس اتجاه الأسنان المترية",
+        "لأن المفاتيح مصممة لتنثني عند الدفع فقط"
+      ],
+      "answer": 1,
+      "explanation": "التحرر المفاجئ أثناء الدفع يقذف القبضة نحو الحواف المعدنية الحادة، بينما يمنحك السحب المنضبط تحكمًا وحماية أفضل."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
new file mode 100644
index 0000000..fb293f9
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 14,
+  "recap": "In the workshop safety lesson, you learned to prepare a stable, clear workspace and wear eye protection, sturdy shoes, and suitable gloves before working near a vehicle. Safe habits also extend to the hand tools you pick up. Choosing the right tool profile for each automotive bolt or plastic clip protects both your knuckles and the car's hardware.",
+  "objectiveBlocks": [0, 1],
+  "intro": "Half of all beginner frustration on a car comes from using the wrong tool—rounding off a rusty hex bolt with loose pliers, snapping a brittle bumper clip with a metal screwdriver, or forcing an imperial spanner onto a metric bolt. You do not need a giant workshop chest to handle routine maintenance cleanly. A small set of well-fitted basic hand tools and the habit of recognising fastener types make every job calmer and safer.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Choosing the right socket, spanner, or screwdriver profile",
+      "body": "Almost all modern cars use metric fasteners in millimetres, though some older vehicles use imperial sizes. Never force a loose spanner onto a bolt—even a small gap rounds off the corners. Always test-fit by hand for a zero-wobble seat.\n\nFor tight bolts, a six-point socket or ring spanner beats an open-ended spanner or twelve-point socket because it grips all six flat sides evenly. Use a solid breaker bar—never a ratchet's delicate teeth—to crack stubborn bolts loose, and verify critical bolts in the manual first.\n\nMatch screwdriver tips accurately across slotted, Phillips, Pozidriv, Torx, and hex recesses, pressing straight along the axis while turning slowly. Pull spanners toward yourself with an open palm rather than pushing with a closed fist so a sudden slip cannot slam your knuckles into sharp metal."
+    },
+    {
+      "type": "text",
+      "heading": "Recognising common automotive bolts, clips, and torque tools",
+      "body": "Cars combine metal and plastic hardware. Hex bolts and flanged nuts secure brackets and covers, while six-pointed star Torx screws resist slipping on airboxes, light clusters, and interior trim. Plastic trim clips—push-pin rivets, fir-tree plugs, and quarter-turn retainers—hold liners without rusting and lift out cleanly with a wide nylon trim pry tool instead of a metal blade that snaps them.\n\nWhen reassembling, always start every bolt straight by hand for several full turns before touching a ratchet. If threads resist immediately, stop and back out to avoid cross-threading soft aluminium housings. For safety-critical fasteners such as wheel nuts or sump plugs, verify exact tightness with a calibrated torque wrench matched to the vehicle manual (usually newton-metres, N·m, with foot-pounds, ft-lb, sometimes listed alongside)."
+    },
+    {
+      "type": "diagram",
+      "heading": "Matching common automotive fasteners to the right tool",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "hex", "label": "Metric hex bolt or nut", "shape": "bolt", "note": "Use snug 6-point socket or ring spanner" },
+          { "id": "torx", "label": "Six-point star Torx screw", "shape": "bolt", "note": "Match exact Torx bit; avoid flat blades" },
+          { "id": "clip", "label": "Plastic push-pin trim clip", "shape": "seal", "note": "Lift centre pin first with nylon pry tool" },
+          { "id": "critical", "label": "Wheel nut or sump plug", "shape": "ring", "note": "Verify exact manual spec with torque wrench" }
+        ],
+        "notes": {
+          "hex": "Start threads by hand before using a ratchet.",
+          "torx": "Common on airboxes, headlights, and interior trim.",
+          "clip": "Keep a few spare clips; old plastic gets brittle.",
+          "critical": "Never use a torque wrench to loosen stuck bolts."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Clean habit for removing and refitting any fastener",
+      "items": [
+        "Confirm the work is a safe owner-level task and check the manual for any single-use bolt or torque notice before loosening anything.",
+        "Clean dirt out of the bolt head or star recess and test-fit your socket, spanner, or bit by hand to ensure a tight, zero-wobble fit.",
+        "Loosen steadily using a pulled open-palm grip, placing removed bolts and clips into a labelled magnetic tray or small cups by location.",
+        "When refitting, wipe threads clean and start every bolt or nut straight by hand for several turns so cross-threading is impossible.",
+        "Snug evenly and finish critical fasteners with a calibrated torque wrench matched to the vehicle manual's specification."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Starting every nut and bolt straight by hand before placing a ratchet or spanner on it.",
+        "Using a snug six-point socket on tight metric bolts and a plastic trim pry tool on bumper clips.",
+        "Organising removed fasteners in a magnetic dish or labelled cups so different bolt lengths never get mixed up.",
+        "Storing a click-type torque wrench wound back to its lowest scale setting after use so its internal spring stays accurate."
+      ],
+      "bad": [
+        "Grabbing adjustable pliers to turn a hex bolt, which chews the corners smooth in seconds.",
+        "Using a calibrated torque wrench as a breaker bar to crack loose rusted or overtightened bolts.",
+        "Forcing a slightly stiff bolt straight in with a ratchet, stripping soft aluminium threads.",
+        "Leaving loose tools resting on top of the engine bay or battery terminals where they can short out or fall into belts."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never rest metal spanners or ratchets near battery terminals—bridging the positive post to the metal car body creates violent sparks and instant red-hot burns. Also wear safety glasses whenever loosening tight fasteners in case rust flakes drop or a brittle plastic clip snaps."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Six-point socket",
+          "original": "6-point socket",
+          "meaning": "A hexagonal socket that contacts all six flat sides of a bolt head, reducing the risk of rounding corners."
+        },
+        {
+          "term": "Torx fastener",
+          "original": "Torx (star-drive) screw",
+          "meaning": "A screw or bolt with a six-lobed star recess engineered to transfer turning force cleanly without the bit slipping out."
+        },
+        {
+          "term": "Cross-threading",
+          "original": "Cross-threading",
+          "meaning": "Starting a bolt crookedly so it cuts across the existing spiral grooves, jamming and damaging the threads."
+        },
+        {
+          "term": "Torque wrench",
+          "original": "Calibrated torque wrench",
+          "meaning": "A precision tightening tool that signals when a fastener reaches the exact rotational tightness specified in the manual."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Always match the exact metric socket, ring spanner, or bit profile by hand before applying force so fasteners do not round off.",
+    "Use six-point sockets on tight bolts, nylon pry tools on plastic trim clips, and open-palm pulling grips to protect your hands.",
+    "Start every nut and bolt straight by hand for several turns before using tools to prevent cross-threading.",
+    "Use a calibrated torque wrench only for final tightening to the manual's specification—never as a breaker bar."
+  ],
+  "exercise": {
+    "title": "Home tool kit audit and under-bonnet fastener spotting",
+    "steps": [
+      "Lay out any basic hand tools you already own (spanners, sockets, screwdrivers, torch, gloves, and safety glasses) on a clean table and check whether they are metric or imperial and six-point or twelve-point.",
+      "Park a cool car on level ground, open the bonnet securely, and—without loosening anything—visually identify one hex bolt, one plastic push-pin clip, and one Torx or cross-head screw.",
+      "Check how a nearby plastic trim clip is structured (whether it has a centre pop-up pin or a quarter-turn slot).",
+      "Write a short checklist of the essential basic tools you have versus the one or two useful additions (such as a nylon trim tool or magnetic parts tray) for future routine maintenance."
+    ],
+    "doneWhen": "You have inventoried your metric tools, visually identified three different fastener types on a real vehicle, and listed any gaps in your basic kit.",
+    "safety": [
+      "Do not loosen any bolts, clamps, or trim clips during this identification exercise.",
+      "Keep all metal tools completely away from the car battery and confirm the engine is cold and switched off.",
+      "Count every tool at the end so nothing is ever left resting in the engine bay."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why is a snug six-point socket generally safer on a tight automotive hex bolt than an open-ended spanner or pliers?",
+      "options": [
+        "Because it turns bolts twice as fast without needing a handle",
+        "Because it grips all six flat sides of the bolt head evenly, greatly reducing the risk of rounding the corners",
+        "Because it automatically measures the factory torque value",
+        "Because six-point sockets fit plastic trim clips as well"
+      ],
+      "answer": 1,
+      "explanation": "A six-point socket surrounds the entire bolt head and presses on the flat faces rather than pinching only two corners."
+    },
+    {
+      "id": "q2",
+      "question": "What is the single best way to prevent cross-threading when refitting a metal bolt into an engine bracket or housing?",
+      "options": [
+        "Tighten it immediately with a long breaker bar",
+        "Hammer the bolt straight before turning it",
+        "Clean the threads and start the bolt straight by hand for several smooth turns before touching any ratchet",
+        "Use a slightly larger imperial socket"
+      ],
+      "answer": 2,
+      "explanation": "Your fingers feel immediately if a thread catches crookedly, whereas a ratchet provides so much leverage that it can destroy soft threads before you notice."
+    },
+    {
+      "id": "q3",
+      "question": "Why should you NEVER use a calibrated click-type torque wrench to crack loose a rusted or tightly seized bolt?",
+      "options": [
+        "High breaking loads can damage the internal calibration mechanism so future tightening readings become inaccurate",
+        "Torque wrenches only turn anti-clockwise",
+        "It will magnetise the bolt permanently",
+        "It makes the bolt tighter instead of looser"
+      ],
+      "answer": 0,
+      "explanation": "A torque wrench is a precision measuring instrument meant for final tightening only; use a rigid breaker bar to loosen stubborn fasteners."
+    },
+    {
+      "id": "q4",
+      "question": "What is the cleanest way to remove a plastic push-pin trim clip holding an under-bonnet plastic cover?",
+      "options": [
+        "Yank the entire plastic panel upward until the clips break free",
+        "Grip the clip head with toothed pliers and twist hard",
+        "Heat the clip with a flame until it softens",
+        "Use a wide nylon trim pry tool to lift the centre pin gently first, then lift the outer clip body straight out"
+      ],
+      "answer": 3,
+      "explanation": "Push-pin clips expand their legs when the centre pin is pushed down; raising the centre pin with a nylon tool releases the clip without scratching paint or snapping plastic."
+    },
+    {
+      "id": "q5",
+      "question": "Why is pulling a spanner toward yourself with an open palm safer than pushing hard with a closed fist?",
+      "options": [
+        "Pulling always doubles the tightening torque",
+        "If the bolt suddenly breaks free or the tool slips, an open-palm pull is far less likely to slam your knuckles into sharp metal parts",
+        "Pushing reverses the direction of metric threads",
+        "Spanners are engineered to bend only when pushed"
+      ],
+      "answer": 1,
+      "explanation": "Sudden bolt release while pushing sends fists straight into sharp edges and brackets; controlled pulling keeps your hands safer."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
new file mode 100644
index 0000000..7546963
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
@@ -0,0 +1,175 @@
+{
+  "minutes": 15,
+  "recap": "في درسي سلامة العمل والأجزاء الرئيسية في السيارة تعلّمت إبعاد الأدوات المعدنية والمجوهرات عن أقطاب البطارية، ورأيت كيف تعمل بطارية التشغيل بالتكامل مع المولّد. كما تعلم أن الكابلات الهجينة البرتقالية مناطق ممنوعة تمامًا. والآن ستتعلّم فحص بطارية التشغيل منخفضة الجهد بأمان واتباع التسلسل الدقيق لتوصيل وفصل كابلات الاشتراك.",
+  "objectiveBlocks": [0, 1],
+  "intro": "ضعف بطارية التشغيل أو فراغها هو السبب الأكثر شيوعًا لعدم دوران سيارة سليمة في صباح بارد أو بعد نسيان مصابيح المقصورة مضاءة. ومع ذلك تحتوي بطاريات السيارات على حمض كبريتيك كاوٍ وتنتج غاز هيدروجين قابلًا للاشتعال أثناء الشحن، وتستطيع تمرير تيارات قصر هائلة تصهر المفاتيح المعدنية في لحظة. ويحفظ الفحص الهادئ والتسلسل الدقيق للاشتراك سلامتك وحواسيب السيارة الحديثة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "فحص أقطاب البطارية ومثبتها وحالة جسمها بأمان",
+      "body": "حدّد موقع بطارية التشغيل منخفضة الجهد عبر كتيّب المالك؛ فهي توجد غالبًا في حجرة المحرك، بينما تضعها بعض الطرازات في الصندوق الخلفي أو أسفل المقعد الخلفي مع تخصيص أقطاب اشتراك عن بُعد أسفل الغطاء. أطفئ المحرك والمفتاح دائمًا، وانزع الخواتم والأساور والساعات المعدنية، وارتدِ النظارات الواقية والقفازات المقاومة للمواد الكيميائية قبل الانحناء فوق البطارية.\n\nافحص أربعة أمور بصريًا أولًا دون ملامسة بأدوات مكشوفة. تفقد الجسم البلاستيكي بحثًا عن شروخ أو رشح حمض أو انتفاخ في الجوانب؛ فالبطارية المنتفخة أو المتجمدة أو المشروخة يُمنع تمامًا شحنها أو تشغيلها بالاشتراك لأنها قد تنفجر بعنف. وتفقد المثبت المعدني العلوي أو السفلي للبطارية؛ لأن البطارية غير المثبتة تهتز فوق المطبات فتتلف ألواحها الداخلية وتهدد بحدوث قصر كهربائي مع غطاء المحرك.\n\nبعد ذلك افحص القطب الموجب المعلّم بإشارة الزائد والمغطى عادةً بغطاء بلاستيكي أحمر، والقطب السالب المعلّم بإشارة الناقص والمتصل بكابل سميك إلى هيكل السيارة المعدني. يشير المسحوق الأبيض أو الأخضر أو المزرق حول المشابك إلى تآكل حمضي يرفع المقاومة ويضعف التدوير. تأكد من ثبات المشبكين دون ارتخاء، وإذا وُجدت عدسة مؤشر حالة أعلى البطارية فاقرأ دلالة لونها من الملصق المطبوع عليها."
+    },
+    {
+      "type": "text",
+      "heading": "اتباع التسلسل الدقيق لتوصيل وفصل كابلات الاشتراك",
+      "body": "قبل توصيل كابلات الاشتراك اقرأ قسم التشغيل بالاشتراك في كتيّبي المالك لكلتا السيارتين. فكثير من السيارات الهجينة والكهربائية وسيارات التشغيل والإطفاء التلقائي تخصص نقاط اشتراك محددة أسفل الغطاء وتمنع استخدام بطاريتها المساعدة الصغيرة لتشغيل سيارة أخرى؛ ولا تشغّل أبدًا بطارية مشروخة أو متسربة أو متجمدة، وأبعد أي لهب أو شرر تمامًا.\n\nأوقف السيارة المساندة بالقرب الكافي لوصول كابلات اشتراك جيدة وسميكة بارتياح دون تلامس هيكلي السيارتين، واسحب مكبحي اليد، وأطفئ المفتاحين والأنوار والمكيف والمذياع. تذكّر القاعدة الذهبية: صِل الموجب أولًا، واجعل الوصلة السالبة الرابعة والأخيرة على دعامة معدنية صلبة غير مطلية في المحرك أو مسمار التأريض المخصص في السيارة الفارغة بعيدًا عن البطارية نفسها وعن خطوط الوقود والسيور. لماذا؟ لأن المشبك الأخير يُحدث غالبًا شرارة صغيرة، وإبعادها عن أعلى البطارية يمنع اشتعال غاز الهيدروجين غير المرئي المتصاعد من الخلايا.\n\nشغّل السيارة المساندة ودعها تدور بهدوء بضع دقائق لرفع شحنة البطارية الفارغة تدريجيًا، ثم جرّب تشغيل السيارة الفارغة. وبعد أن تعمل بسلاسة افصل المشابك بالترتيب العكسي الدقيق تمامًا: انزع السالب من نقطة التأريض المعدنية للسيارة التي عملت أولًا، ثم السالب من البطارية المساندة، ثم الموجب من البطارية المساندة، وأخيرًا الموجب من السيارة التي عملت، مع منع تلامس المشبكين الأحمر والأسود أو الهيكل أبدًا."
+    },
+    {
+      "type": "diagram",
+      "heading": "الترتيب الآمن من أربع خطوات لتوصيل كابلات الاشتراك",
+      "spec": {
+        "type": "sequence",
+        "boxes": [
+          { "id": "c1", "label": "1. الأحمر على موجب الفارغة (+)" },
+          { "id": "c2", "label": "2. الأحمر على موجب المساندة (+)" },
+          { "id": "c3", "label": "3. الأسود على سالب المساندة (-)" },
+          { "id": "c4", "label": "4. الأسود على معدن تأريض الفارغة" }
+        ],
+        "notes": {
+          "c1": "تحقق من علامة الزائد والغطاء الأحمر أولًا.",
+          "c2": "أبقِ المشبكين السوداوين بعيدين عن المعدن.",
+          "c3": "ثبّته بإحكام على القطب السالب للمساندة.",
+          "c4": "اختر دعامة غير مطلية أو مسمار تأريض بعيدًا عن البطارية."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "التسلسل الدقيق لتوصيل وفصل كابلات الاشتراك",
+      "items": [
+        "راجع كتيّبي السيارتين للتأكد من السماح بالاشتراك ومواقع نقاط الاشتراك، وافحص البطارية الفارغة من الشروخ أو التجمد، وأطفئ المفتاحين وارتدِ النظارات والقفازات.",
+        "ثبّت المشبك الأحمر على القطب الموجب (+) أو نقطة الاشتراك الموجبة للسيارة الفارغة، ثم ثبّت المشبك الأحمر الآخر على القطب الموجب (+) للسيارة المساندة.",
+        "ثبّت المشبك الأسود على القطب السالب (-) للسيارة المساندة، ثم ثبّت المشبك الأسود الأخير على مسمار تأريض أو دعامة معدنية غير مطلية في السيارة الفارغة بعيدًا عن البطارية.",
+        "شغّل السيارة المساندة ودعها تعمل بهدوء بضع دقائق قبل تدوير السيارة الفارغة، وتوقف واطلب فحصًا إذا لم تدر بعد محاولات وجيزة.",
+        "بينما يعمل المحركان افصل الكابلات بالترتيب العكسي تمامًا: الأسود من نقطة تأريض السيارة التي عملت، ثم الأسود من المساندة، ثم الأحمر من المساندة، وأخيرًا الأحمر من السيارة التي عملت."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "مراجعة كتيّب المالك أولًا لمعرفة نقاط الاشتراك المخصصة، خاصة في السيارات الهجينة والبطاريات الخلفية.",
+        "جعل الوصلة الرابعة والأخيرة على نقطة تأريض معدنية نظيفة غير مطلية بعيدًا عن قمة البطارية الفارغة.",
+        "إبقاء المشابك الحمراء والسوداء منفصلة دائمًا وفصلها بالترتيب العكسي الدقيق.",
+        "فحص البطارية ونظام الشحن قريبًا بعد نفاد الشحن لمعرفة السبب الحقيقي."
+      ],
+      "bad": [
+        "تثبيت المشبك السالب الأخير مباشرة على القطب السالب للبطارية الفارغة حيث قد يتجمع غاز الهيدروجين.",
+        "عكس القطبية بتوصيل الأحمر بالسالب والأسود بالموجب مما يحرق الفيوزات الرئيسية ويتلف وحدات التحكم.",
+        "محاولة تشغيل بطارية مشروخة أو متسربة الحمض أو متجمدة بالاشتراك.",
+        "استخدام كابلات رفيعة رديئة تسخن بسرعة أو ترك مجوهرات معدنية متدلية فوق البطارية."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "تحتوي البطاريات على حمض كبريتيك كاوٍ وقد تطلق غاز هيدروجين متفجرًا؛ ارتدِ النظارات الواقية دائمًا وأبعد الشرر واللهب تمامًا. ولا تلمس الكابلات البرتقالية عالية الجهد في السيارات الهجينة أثناء البحث عن بطارية التشغيل، ولا تستخدم الاشتراك إذا منع كتيّب المالك ذلك."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "تآكل أقطاب البطارية (التمليح)",
+          "original": "Terminal sulphation / corrosion",
+          "meaning": "مسحوق أبيض أو أخضر أو مزرق يتكون على مشابك البطارية من أبخرة الحمض فيعيق مرور التيار الكهربائي."
+        },
+        {
+          "term": "مثبّت البطارية",
+          "original": "Battery hold-down bracket",
+          "meaning": "القضيب أو المشبك المعدني الذي يربط البطارية بقوة إلى قاعدتها حتى لا تتلف الاهتزازات ألواحها الداخلية."
+        },
+        {
+          "term": "نقطة الاشتراك عن بُعد",
+          "original": "Under-bonnet jump-start terminal",
+          "meaning": "قطب موجب مخصص ومسمار تأريض أسفل غطاء المحرك عندما تكون البطارية الأصلية في الصندوق أو تحت المقعد."
+        },
+        {
+          "term": "عكس القطبية",
+          "original": "Reverse-polarity connection",
+          "meaning": "توصيل الموجب بالسالب عن طريق الخطأ مما يسبب شررًا شديدًا ويتلف الفيوزات والمولد ووحدات التحكم."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "ارتدِ النظارات الواقية دائمًا وانزع المجوهرات المعدنية وافحص جسم البطارية ومثبّتها وأقطابها قبل أي خطوة.",
+    "لا تشحن ولا تشغّل بالاشتراك بطارية مشروخة أو منتفخة أو متسربة أو متجمدة، وراجع كتيّب المالك للسيارات الهجينة ونقاط الاشتراك.",
+    "صِل كابلات الاشتراك بالترتيب الصارم: موجب الفارغة، موجب المساندة، سالب المساندة، ثم نقطة تأريض معدنية غير مطلية في الفارغة بعيدًا عن البطارية.",
+    "افصل الكابلات بالترتيب العكسي الدقيق تمامًا حتى لا تتلامس المشابك أو تتولد شرارة قرب فتحات البطارية."
+  ],
+  "exercise": {
+    "title": "تدقيق موقع البطارية وحالتها ونقاط الاشتراك",
+    "steps": [
+      "افتح كتيّب المالك لسيارتك على صفحتي البطارية والتشغيل الطارئ بالاشتراك وحدد موقع بطارية التشغيل أو نقاط الاشتراك عن بُعد.",
+      "مع إطفاء المحرك وبرودته، ارتدِ النظارات الواقية والقفازات وافحص بصريًا قاعدة البطارية ومثبتها وجوانب جسمها وغطاءي القطبين.",
+      "حدّد القطب الموجب (+) المغطى بالأحمر ونقطة التأريض المعدنية الموضحة في الكتيّب دون توصيل أي كابلات أو فك أي مشابك.",
+      "اكتب تسلسل التوصيل الرباعي وتسلسل الفصل العكسي على بطاقة صغيرة واحفظها داخل حافظة كتيّب المالك في سيارتك."
+    ],
+    "doneWhen": "تكون قد فحصت ثبات بطاريتك وحالتها بصريًا وحفظت بطاقة واضحة وموثّقة من الكتيّب لتسلسل الاشتراك داخل درج السيارة.",
+    "safety": [
+      "انزع جميع الخواتم والساعات والمجوهرات المتدلية قبل الانحناء فوق حجرة المحرك.",
+      "لا تفصل كابلات البطارية ولا توصّل كابلات اشتراك خلال هذا التمرين البصري.",
+      "في السيارات الهجينة أو الكهربائية ابتعد تمامًا عن الكابلات البرتقالية واتبع مخطط نقاط الاشتراك منخفضة الجهد في الكتيّب فقط."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يجب تثبيت المشبك الرابع والأخير من كابلات الاشتراك على نقطة تأريض معدنية غير مطلية بعيدًا عن البطارية الفارغة بدل قطبها السالب مباشرة؟",
+      "options": [
+        "لأن القطب السالب مصنوع من البلاستيك",
+        "لأن الوصلة الأخيرة تصدر غالبًا شرارة صغيرة، وإبعادها عن البطارية يقلل خطر اشتعال غاز الهيدروجين",
+        "لأن الدعامة المعدنية تضاعف سرعة الشحن",
+        "لأن القطب السالب يعمل للمذياع فقط"
+      ],
+      "answer": 1,
+      "explanation": "تطلق بطاريات الرصاص الحمضية غاز هيدروجين غير مرئي قابلًا للاشتعال، لذا فإن إبعاد الشرارة الأخيرة إلى نقطة تأريض بعيدة يحمي من الاشتعال."
+    },
+    {
+      "id": "q2",
+      "question": "قبل تشغيل بطارية فارغة بالاشتراك في الشتاء لاحظت أن جوانبها البلاستيكية منتفخة للخارج وتبدو متجمدة. ما القرار الآمن الوحيد؟",
+      "options": [
+        "توصيل الكابلات بسرعة حتى يسخنها المولد الكهربائي",
+        "سكب ماء مغلي فوق الغلاف البلاستيكي أولًا",
+        "الامتناع التام عن شحنها أو تشغيلها بالاشتراك لأن البطارية المتجمدة أو المنتفخة قد تنفجر بعنف وتحتاج استبدالًا مختصًا",
+        "الطرق اللطيف على الغلاف بمطرقة مطاطية"
+      ],
+      "answer": 2,
+      "explanation": "البطارية المتجمدة أو المنتفخة أو المشروخة مهددة بالانفجار وتناثر الحمض فور دفع تيار عالٍ إليها."
+    },
+    {
+      "id": "q3",
+      "question": "بأي ترتيب يجب فصل كابلات الاشتراك بعد أن تعمل السيارة الفارغة بسلاسة؟",
+      "options": [
+        "العكس الدقيق للتوصيل: السالب من نقطة تأريض السيارة التي عملت أولًا، ثم سالب المساندة، ثم موجب المساندة، وأخيرًا موجب السيارة التي عملت",
+        "نزع المشبكين الأحمرين أولًا مع بقاء الأسودين متصلين",
+        "نزع المشابك الأربعة بأي ترتيب بأسرع ما يمكن",
+        "فصل المشبك الموجب للسيارة التي عملت أثناء ملامسته للرفرف"
+      ],
+      "answer": 0,
+      "explanation": "فصل نقطة التأريض البعيدة أولًا يقطع الدائرة بأمان بعيدًا عن فتحات البطارية ويمنع تلامس مشبك موجب حي مع المعدن."
+    },
+    {
+      "id": "q4",
+      "question": "لماذا يُعد فقدان أو ارتخاء مثبّت البطارية أخطر من مجرد صوت قرقعة مزعج؟",
+      "options": [
+        "لأنه يمنع مساحات الزجاج من التوقف",
+        "لأنه يوقف فتح غطاء خزان الوقود",
+        "لأنه يسبب تعليق ثرموستات التبريد",
+        "لأن اهتزاز الطريق قد يكسر الألواح الداخلية للبطارية ويجعل القطب الموجب يلامس غطاء المحرك مسببًا قصرًا كهربائيًا"
+      ],
+      "answer": 3,
+      "explanation": "ترتطم البطارية الثقيلة غير المثبتة فوق المطبات فتتلف بنيتها الداخلية وقد يلامس قطبها الموجب المعدن القريب."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يجب مراجعة كتيّب المالك دائمًا قبل تشغيل سيارة هجينة بالاشتراك أو استخدامها لتشغيل سيارة صديق؟",
+      "options": [
+        "لأن السيارات الهجينة بلا مكابح عند التوقف",
+        "لأن السيارات الهجينة تضم غالبًا نقاط اشتراك منخفضة الجهد مخصصة، وكثير من الشركات تمنع استخدام بطاريتها المساعدة الصغيرة لتشغيل سيارات أخرى",
+        "لأنه يجب توصيل المشابك مباشرة على الكابلات البرتقالية",
+        "لأن الاشتراك يعيد ضبط ضغط الإطارات"
+      ],
+      "answer": 1,
+      "explanation": "البطارية المساعدة في السيارات الهجينة صغيرة وتحمي إلكترونيات حساسة، لذا فإن اتباع مخطط نقاط الاشتراك في الكتيّب يمنع تلفها ومخاطر الجهد العالي."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
new file mode 100644
index 0000000..3421b62
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
@@ -0,0 +1,175 @@
+{
+  "minutes": 15,
+  "recap": "In the workshop safety and main car parts lessons, you learned to keep metal tools and jewellery away from battery terminals and saw how the starter battery works alongside the alternator. You also know why bright orange hybrid cables are strict no-touch zones. Now you will learn how to inspect a vehicle's low-voltage starter battery safely and follow the exact jump-lead connection sequence.",
+  "objectiveBlocks": [0, 1],
+  "intro": "A weak or flat starter battery is the single most common reason a healthy car fails to start on a cold morning or after interior lights are left on. Yet car batteries contain corrosive sulphuric acid, produce flammable hydrogen gas while charging, and can deliver huge short-circuit currents that melt metal spanners instantly. Calm inspection and the right jump-starting sequence keep both you and modern onboard computers safe.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Inspecting battery terminals, hold-down clamps, and case condition safely",
+      "body": "Locate the low-voltage starter battery in your owner manual—usually under the bonnet, or in the boot or under a rear seat with remote under-bonnet jump posts. Switch the ignition off, remove rings, watches, and metal jewellery, and wear safety glasses and chemical-resistant gloves.\n\nInspect four items visually first. Check the plastic casing for cracks, acid leaks, or bulging sides—NEVER charge or jump-start a cracked, swollen, or frozen battery. Check the hold-down bracket: a loose battery vibrates over bumps, shattering internal plates and risking a bonnet short circuit.\n\nInspect the red-covered positive (+) post and body-connected negative (-) post. Powdery white, green, or bluish crust is acid corrosion that causes slow cranking. Confirm clamps sit snug, and read any charge-eye window using the top label."
+    },
+    {
+      "type": "text",
+      "heading": "Following the exact jump-lead connection and disconnection sequence",
+      "body": "Read the jump-starting section of BOTH owner manuals first. Many hybrids, EVs, and start-stop cars specify remote jump posts and forbid jump-starting another vehicle; never jump a cracked or frozen battery, and keep sparks and flames far away.\n\nPark the booster car close without bodies touching, set both parking brakes, and switch both ignitions and lights off. Connect POSITIVE first, and make the FINAL negative connection onto a clean unpainted metal engine bracket or earth stud on the dead car—well away from the battery so any final spark cannot ignite invisible hydrogen gas.\n\nRun the booster car gently for a few minutes, then start the flat car. Once running, disconnect in EXACT REVERSE order—revived car earth first, booster negative, booster positive, then revived positive—never letting red and black clamps touch."
+    },
+    {
+      "type": "diagram",
+      "heading": "Safe four-step jump-lead connection order",
+      "spec": {
+        "type": "sequence",
+        "boxes": [
+          { "id": "c1", "label": "1. Red to dead positive (+)" },
+          { "id": "c2", "label": "2. Red to booster positive (+)" },
+          { "id": "c3", "label": "3. Black to booster negative (-)" },
+          { "id": "c4", "label": "4. Black to dead metal earth" }
+        ],
+        "notes": {
+          "c1": "Verify plus symbol and red cover first.",
+          "c2": "Keep black clamps clear of metal while clipping.",
+          "c3": "Attach firmly to booster negative post.",
+          "c4": "Use unpainted engine bracket or jump earth stud."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Exact jump-starting connection and removal sequence",
+      "items": [
+        "Check both owner manuals for jump-start approval and remote jump posts, inspect the flat battery for cracks or freezing, switch off both ignitions, and wear safety glasses and gloves.",
+        "Clip the RED clamp onto the positive (+) post or jump terminal of the flat car, then clip the other RED clamp onto the positive (+) post of the booster car.",
+        "Clip the BLACK clamp onto the negative (-) post of the booster car, then clip the final BLACK clamp onto a solid unpainted metal earth stud or engine bracket on the flat car away from the battery.",
+        "Start the booster vehicle and let it run gently for a few minutes before cranking the flat vehicle; stop if the engine does not start after brief tries and seek workshop help.",
+        "With both engines running, disconnect in exact reverse order: black off revived earth point, black off booster negative, red off booster positive, then red off revived positive."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Checking the owner manual first for dedicated jump terminals, especially on hybrids and cars with boot-mounted batteries.",
+        "Making the fourth and final connection onto a clean unpainted metal earth point away from the dead battery top.",
+        "Keeping red and black clamps separated at all times and disconnecting in exact reverse order.",
+        "Having a battery and charging-system test performed soon after a flat battery to find out why it went flat."
+      ],
+      "bad": [
+        "Clipping the final negative jump lead directly onto the dead battery's negative post where hydrogen gas may collect.",
+        "Connecting red to negative and black to positive, which can instantly blow main fuses and damage expensive control modules.",
+        "Attempting to jump-start a battery that is cracked, leaking acid, or frozen solid in winter.",
+        "Using thin cheap leads that overheat rapidly or letting loose metal jewellery hang over the battery."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Batteries contain corrosive sulphuric acid and can vent explosive hydrogen gas—always wear safety glasses and keep sparks and flames far away. Never touch orange high-voltage hybrid cables when searching for a starter battery, and never jump-start a vehicle if your owner manual prohibits it."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Battery terminal corrosion",
+          "original": "Terminal sulphation / corrosion",
+          "meaning": "Powdery white, green, or bluish crust forming on battery clamps from acid vapour, blocking smooth current flow."
+        },
+        {
+          "term": "Hold-down clamp",
+          "original": "Battery hold-down bracket",
+          "meaning": "The metal bar or foot clamp bolting the battery firmly to its tray so vibration cannot damage internal plates."
+        },
+        {
+          "term": "Remote jump post",
+          "original": "Under-bonnet jump-start terminal",
+          "meaning": "A marked positive terminal and metal earth stud under the bonnet provided when the main battery sits in the boot or under a seat."
+        },
+        {
+          "term": "Reverse polarity",
+          "original": "Reverse-polarity connection",
+          "meaning": "Accidentally connecting positive to negative, which causes severe sparks and can destroy fuses, alternators, and control computers."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Always wear safety glasses, remove metal jewellery, and inspect the battery case, hold-down clamp, and terminals before doing anything.",
+    "Never charge or jump-start a cracked, bulging, leaking, or frozen battery, and always check the owner manual for hybrid or remote-post rules.",
+    "Connect jump leads in strict order: dead positive, booster positive, booster negative, then dead car unpainted metal earth away from the battery.",
+    "Remove jump leads in exact reverse order so clamps never touch each other or create sparks near battery vents."
+  ],
+  "exercise": {
+    "title": "Battery location, condition, and jump-point audit",
+    "steps": [
+      "Open your vehicle's owner manual to the Battery and Emergency Jump-Starting pages and confirm where your starter battery or remote jump posts sit.",
+      "With the engine switched off and cold, wear safety glasses and gloves and visually inspect the battery tray, hold-down clamp, case walls, and both terminal covers.",
+      "Identify the positive (+) red-covered post and the factory-specified metal earth point shown in the manual—without clipping any leads or loosening clamps.",
+      "Write down the exact four-step connection sequence and four-step reverse removal sequence on a small card to keep inside your owner manual wallet."
+    ],
+    "doneWhen": "You have visually inspected your battery's physical security and condition and stored a clear, handbook-verified jump-start sequence card in your glovebox.",
+    "safety": [
+      "Remove all rings, watches, and hanging jewellery before leaning over the engine bay.",
+      "Do not disconnect battery cables or clip jump leads during this visual inspection exercise.",
+      "If your car is a hybrid or EV, stay completely away from bright orange cabling and follow only the handbook's low-voltage jump-post diagram."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why should the fourth and final jump-lead clamp be attached to a clean unpainted metal earth point away from the flat battery rather than directly to its negative post?",
+      "options": [
+        "Because the negative post is made of plastic",
+        "Because the final connection often creates a tiny spark, and keeping that spark away from the battery reduces the risk of igniting hydrogen gas",
+        "Because the metal bracket doubles the charging speed",
+        "Because the negative post only works for the radio"
+      ],
+      "answer": 1,
+      "explanation": "Lead-acid batteries can vent invisible flammable hydrogen gas; placing the final spark-producing connection on a distant solid earth stud keeps sparks away from the vents."
+    },
+    {
+      "id": "q2",
+      "question": "Before jump-starting a flat battery in winter, you notice the plastic battery sides are visibly bulging outward and look frozen. What is the only safe decision?",
+      "options": [
+        "Connect the jump leads quickly so the alternator warms it up",
+        "Pour boiling water over the plastic casing first",
+        "Do NOT attempt to charge or jump-start it—a frozen or bulging battery can explode violently and requires professional replacement",
+        "Tap the casing gently with a rubber mallet"
+      ],
+      "answer": 2,
+      "explanation": "A frozen, swollen, or cracked battery carries a severe risk of violent rupture and acid spray if high current is pushed into it."
+    },
+    {
+      "id": "q3",
+      "question": "In what order should jump leads be REMOVED once the dead vehicle has started smoothly?",
+      "options": [
+        "Exact reverse of connection: negative off the revived car's metal earth first, then booster negative, then booster positive, and revived positive last",
+        "Pull both red clamps off first while the black clamps stay attached",
+        "Pull all four clamps off in any order as fast as possible",
+        "Disconnect the revived positive clamp while touching it to the fender"
+      ],
+      "answer": 0,
+      "explanation": "Removing the revived car's distant earth clamp first immediately breaks the circuit safely away from battery vents and prevents short-circuiting a live positive clamp to metal."
+    },
+    {
+      "id": "q4",
+      "question": "Why is a missing or loose battery hold-down clamp more serious than just an annoying rattle?",
+      "options": [
+        "It prevents the windscreen wipers from parking",
+        "It stops the fuel filler flap from opening",
+        "It causes the coolant thermostat to jam",
+        "Road vibration can shatter internal battery plates and let the positive terminal short-circuit against the metal bonnet"
+      ],
+      "answer": 3,
+      "explanation": "A heavy unsecured battery bounces on bumps, destroying its internal structure and risking a dangerous electrical short against nearby metal."
+    },
+    {
+      "id": "q5",
+      "question": "Why should you always check the owner manual before jump-starting a hybrid vehicle or using a hybrid to jump-start a friend's car?",
+      "options": [
+        "Because hybrid cars have no brakes while parked",
+        "Because hybrids often have dedicated low-voltage jump terminals and many manufacturers prohibit using a hybrid's small auxiliary battery to jump-start other cars",
+        "Because you must clip jump leads directly onto orange cables",
+        "Because jump-starting a hybrid resets the tyre pressures"
+      ],
+      "answer": 1,
+      "explanation": "Hybrid auxiliary batteries are compact and protect sensitive power electronics; following the exact handbook jump-post instructions avoids costly electrical damage and high-voltage hazards."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
new file mode 100644
index 0000000..7063179
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 12,
+  "recap": "في درسي سلامة العمل والأجزاء الرئيسية في السيارة تعلّمت الانتظار حتى يبرد المحرك تمامًا ويتوقف قبل الاقتراب من البكرات والمراوح وخراطيم المبرد الساخنة. كما رأيت أن المولد ونظام التبريد يعتمدان على سيور حركة ميكانيكية وخراطيم مطاطية محكمة. الآن ستتعلم رصد العلامات المبكرة لتآكل السيور والخراطيم قبل أن يتعطل بك الطريق فجأة.",
+  "objectiveBlocks": [0, 1],
+  "intro": "تعمل سيور المحرك المطاطية وخراطيم التبريد يوميًا في بيئة قاسية من الحرارة العالية والاهتزاز ورذاذ الزيت المحتمل. وعندما ينقطع سير الملحقات قد تفقد شحن البطارية ودوران مضخة الماء والتوجيه الهيدروليكي في ثانية واحدة، وإذا انفجر خرطوم مبرد ترتفع حرارة المحرك خلال لحظات. ويكفي فحص بصري هادئ على محرك بارد لاكتشاف التآكل قبل حدوث العطل بوقت طويل.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تمييز تآكل سيور المحرك بأمان",
+      "body": "انظر إلى جانب المحرك—غالبًا في المقدمة بسيارات الدفع الخلفي أو على أحد الجانبين بسيارات الدفع الأمامي—لتحديد سير الملحقات المطاطي المضلّع الملتف حول البكرات المعدنية والبلاستيكية. وتأكد دائمًا من إطفاء المحرك ونزع المفتاح أو إبعاد المفتاح الذكي عن السيارة وبرودة المحرك تمامًا قبل الفحص، لأن مروحة التبريد الكهربائية قد تعمل تلقائيًا على محرك دافئ.\n\nسلّط مصباحًا ساطعًا على الظهر الأملس للسير وعلى الوجه المضلّع السفلي حيث يجلس في أخاديد البكرات. يبدو السير السليم أسود غير لامع ونظيفًا ومستقرًا في منتصف كل بكرة دون تنسيل في الحواف. وتشمل علامات التحذير المبكرة التلميع اللامع على الأضلاع الذي يسبب صفيرًا في الصباح البارد أو الرطب، وتنسيل الخيوط على الحواف الجانبية، وفقدان قطع من الأضلاع المطاطية، والتشققات العميقة، أو تلوث السير بالزيت المتسرب الذي يطري المطاط ويتلفه سريعًا. وتجدر الإشارة إلى أن بعض السيور الحديثة تتآكل بعمق داخل الأخاديد دون تشققات ظاهرة، لذا تفحصها الورش أيضًا بمقياس خاص أثناء الصيانة الدورية."
+    },
+    {
+      "type": "text",
+      "heading": "اكتشاف الخراطيم اللينة أو المنتفخة أو المتصلبة أو المتسربة",
+      "body": "بعد ذلك تتبع خرطومي المبرد العلوي والسفلي السميكين اللذين يربطان المحرك بالمبرد الأمامي، إضافةً إلى خراطيم التدفئة الأصغر المتجهة نحو المقصورة وخراطيم السحب والتخلخل قرب علبة فلتر الهواء. ولا تضغط أبدًا على خراطيم التبريد أو تفحصها باللمس إلا بعد أن يبرد المحرك تمامًا وتشعر ببرودتها عبر القفازات.\n\nيكون خرطوم التبريد البارد السليم متماسكًا ومرنًا ومتجانسًا على طوله. أما إذا شعرت عند الضغط الخفيف بأصابع مرتدية قفازات أن الخرطوم طري جدًا أو إسفنجي—خاصة قرب مشبك معدني سقط عليه زيت—فهذا يدل على تلفه من الداخل للخارج. وعلى العكس، فإن الخرطوم شديد الصلابة أو الهش أو الذي يصدر صوت تكسّر خفيف يكون قديمًا وقد ينشق فجأة تحت ضغط الحرارة.\n\nافحص بعناية محيط كل مشبك خرطوم وكل وصلة بلاستيكية بحثًا عن ترسبات قشرية بيضاء أو خضراء أو وردية. فحتى لو بدا المكان جافًا الآن، فإن هذه الآثار القشرية تثبت أن سائل التبريد كان يرشح ببطء كلما سخن النظام وارتفع ضغطه. وراقب أيضًا أي انتفاخ قرب أطراف الخرطوم لأنه ينبه إلى تمزق النسيج المقوّي الداخلي."
+    },
+    {
+      "type": "diagram",
+      "heading": "نقاط فحص السيور والخراطيم على محرك بارد",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "belt-ribs", "label": "أضلاع وحواف سير المحرك", "shape": "ring", "note": "ابحث عن التنسيل والتلميع والأجزاء الناقصة" },
+          { "id": "pulleys", "label": "البكرات واستقامة الشداد", "shape": "cylinder", "note": "يجب أن يستقر السير مستقيمًا بالمنتصف" },
+          { "id": "coolant-hose", "label": "خراطيم المبرد العلوية والسفلية", "shape": "pipe", "note": "متماسكة ومرنة باردة بلا انتفاخ أو طراوة" },
+          { "id": "clamps", "label": "مشابك الخراطيم والوصلات", "shape": "seal", "note": "افحص آثار القشور الجافة أو الرطوبة" }
+        ],
+        "notes": {
+          "belt-ribs": "لا تفحص السير أبدًا أثناء دوران المحرك.",
+          "pulleys": "غبار الصدأ حول بكرة ينذر بتآكل رولمانها.",
+          "coolant-hose": "انتظر البرودة التامة قبل لمس أي خرطوم.",
+          "clamps": "الآثار القشرية تكشف تسربًا بطيئًا مع الحرارة."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "خطوات الفحص البصري للسيور والخراطيم على محرك بارد",
+      "items": [
+        "أوقف السيارة على أرض مستوية، وأطفئ المحرك، وانزع مفتاح الإشعال، وانتظر حتى تبرد حجرة المحرك تمامًا.",
+        "افتح غطاء المحرك وثبّته جيدًا، وارتدِ النظارات الواقية والقفازات، وأبعد الأكمام والشعر والمجوهرات عن الحجرة.",
+        "استخدم مصباحًا ساطعًا لفحص الأجزاء الظاهرة من سير المحرك بحثًا عن التلميع أو التنسيل أو الزيت أو نقص الأضلاع أو الانحراف على البكرات.",
+        "تتبع خرطومي المبرد العلوي والسفلي وخراطيم التدفئة ببصرك والمصباح، وتفقد كل مشبك ووصلة بلاستيكية بحثًا عن آثار قشرية أو تشققات أو انتفاخ.",
+        "اضغط برفق على خراطيم التبريد الباردة المتاحة للتأكد من تماسكها المتجانس دون طراوة أو تصلب، وسجّل أي ملاحظة لاستبدالها في الورشة."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "التأكد من نزع مفتاح الإشعال وبرودة المحرك تمامًا قبل فحص أي سير أو خرطوم.",
+        "فحص جسم الخرطوم المطاطي والمشابك المعدنية معًا بحثًا عن آثار جافة لتسرب سائل التبريد.",
+        "إصلاح تسرب الزيت بالتزامن مع استبدال سير ملوث بالزيت حتى لا يتلف السير الجديد أيضًا.",
+        "مراجعة ملصق مسار السير أسفل الغطاء أو كتيّب المالك لمعرفة الملحقات التي يشغّلها السير."
+      ],
+      "bad": [
+        "الاقتراب باليد من السيور أو البكرات أو مراوح التبريد أثناء دوران المحرك للاستماع إلى صفير.",
+        "الضغط على خراطيم تبريد ساخنة ومضغوطة بعد القيادة مباشرة مما يعرضك للحروق أو انفجار خرطوم ضعيف.",
+        "رش مواد كيميائية على سير متآكل لإسكات صفيره بدل استبدال السير أو الشداد التالف.",
+        "تجاهل خرطوم مبرد طري أو منتفخ لمجرد أنه لم يبدأ بالتقطير على الأرض بعد."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تضع يديك أو أصابعك أو قطع القماش أو الأدوات قرب سيور المحرك أو البكرات أو المراوح الكهربائية أثناء دوران المحرك أو حتى عند فتح المفتاح. وانتظر دائمًا برودة المحرك تمامًا قبل لمس خراطيم التبريد لأن الخرطوم الضعيف الساخن قد ينفجر ويرش سائلًا حارقًا."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "تلميع السير",
+          "original": "Glazed belt surface",
+          "meaning": "طبقة صلبة لامعة تتكون على أضلاع السير بسبب الانزلاق والحرارة فتضعف تماسكه وتسبب الصفير."
+        },
+        {
+          "term": "شدّاد السير التلقائي",
+          "original": "Automatic belt tensioner",
+          "meaning": "ذراع وبكرة مزودة بنابض تحافظ على شد السير بالدرجة المناسبة مع تمدده بمرور الوقت."
+        },
+        {
+          "term": "ترشيح سائل التبريد",
+          "original": "Weeping / Coolant seepage",
+          "meaning": "تسرب بطيء يتبخر على الأسطح الساخنة تاركًا آثارًا معدنية قشرية بيضاء أو ملونة حول المشابك."
+        },
+        {
+          "term": "خرطوم مقوّى بالنسيج",
+          "original": "Fabric-reinforced radiator hose",
+          "meaning": "خرطوم تبريد مطاطي متعدد الطبقات يحتوي داخله على خيوط منسوجة لمقاومة الحرارة والضغط."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "انزع المفتاح دائمًا وانتظر برودة المحرك تمامًا قبل فحص السيور والخراطيم.",
+    "تنسيل الحواف أو نقص الأضلاع أو تلوث الزيت أو اللمعان تشير إلى حاجة سير المحرك للاستبدال القريب.",
+    "خراطيم التبريد الباردة السليمة تكون متماسكة بانتظام؛ أما الطراوة أو الانتفاخ أو التصلب فتنذر بقرب التمزق.",
+    "الآثار القشرية البيضاء أو الملونة حول المشابك تكشف تسربات تبريد بطيئة تحدث أثناء السخونة والضغط."
+  ],
+  "exercise": {
+    "title": "فحص السيور والخراطيم بالمصباح على محرك بارد",
+    "steps": [
+      "أوقف سيارة باردة تمامًا على أرض مستوية، وانزع المفتاح، واسحب مكبح اليد، وثبّت غطاء المحرك بأمان.",
+      "مع ارتداء النظارات الواقية والقفازات وحمل مصباح، حدّد موقع سير الملحقات وافحص حوافه وظهره وأضلاعه الظاهرة.",
+      "تتبع خرطوم المبرد العلوي وخراطيم التدفئة المرئية على امتدادها وتفقد كل مشبك ووصلة بحثًا عن قشور أو رطوبة.",
+      "اضغط برفق على خرطوم مبرد بارد متاح لتشعر بالتماسك الطبيعي، ثم دوّن ملاحظاتك في دفتر الصيانة."
+    ],
+    "doneWhen": "تكون قد فحصت سير المحرك وخراطيم التبريد المرئية على محرك بارد وسجّلت ما إذا كان أي جزء يظهر عليه تآكل مبكر.",
+    "safety": [
+      "تأكد من إغلاق الإشعال تمامًا ونزع المفتاح قبل فتح غطاء المحرك.",
+      "تحقق من البرودة التامة للمحرك والخراطيم قبل لمس أي خرطوم للتحقق من تماسكه.",
+      "أبقِ الملابس الفضفاضة والشعر والأدوات بعيدة عن المراوح والبكرات وأقطاب البطارية."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "أثناء فحص محرك بارد تمامًا بالمصباح لاحظت ترسبات قشرية جافة بلون أبيض ووردي حول المشبك المعدني لخرطوم المبرد العلوي. ماذا يعني ذلك غالبًا؟",
+      "options": [
+        "غبار طريق عادي من السير على الشوارع المعبّدة",
+        "أن سائل التبريد كان يرشح ببطء من ذلك المشبك أو طرف الخرطوم كلما سخن المحرك وارتفع الضغط",
+        "أن سير المحرك رُكّب بالمقلوب",
+        "أن خزان ماء المساحات ممتلئ تمامًا"
+      ],
+      "answer": 1,
+      "explanation": "غالبًا ما تتبخر تسربات التبريد البطيئة فورًا على الأسطح الساخنة تاركة ترسبات قشرية مميزة عند موضع التسرب بالضبط."
+    },
+    {
+      "id": "q2",
+      "question": "لماذا يجب استبدال خرطوم تبريد بارد يبدو طريًا جدًا أو منتفخًا قرب المشبك في وقت قريب حتى لو لم يقطر بعد؟",
+      "options": [
+        "لأن الخراطيم الطرية تبرد المحرك أسرع من اللازم",
+        "لأن المطاط الطري يرفع صوت مدفأة المقصورة",
+        "لأن تدهور المطاط الداخلي أو انتفاخه بالزيت يضعف جدار الخرطوم ويعرضه للانفجار المفاجئ تحت ضغط التشغيل الساخن",
+        "لأنه يمنع المولد الكهربائي من الشحن"
+      ],
+      "answer": 2,
+      "explanation": "تتلف خراطيم التبريد غالبًا من الداخل للخارج أو بسبب الزيت، وتشير الطراوة أو الانتفاخ إلى ضعف النسيج المقوّي وخطر التمزق المفاجئ."
+    },
+    {
+      "id": "q3",
+      "question": "ما خطوة السلامة الأساسية قبل الانحناء فوق حجرة المحرك لفحص سير الملحقات؟",
+      "options": [
+        "إطفاء المحرك ونزع مفتاح الإشعال والانتظار حتى يبرد المحرك تمامًا",
+        "ترك المحرك يدور ببطء لمراقبة حركة السير أمام المصباح",
+        "فك غطاء خزان سائل المكابح",
+        "رش مزلق سيليكون على البكرات أولًا"
+      ],
+      "answer": 0,
+      "explanation": "تشكل المحركات الدائرة خطر تشابك شديدًا، وحتى المحرك المطفأ الدافئ قد يشغّل مروحته الكهربائية فجأة."
+    },
+    {
+      "id": "q4",
+      "question": "اكتشفت أن تسرب زيت محرك قد بلّل سير الملحقات فأصبح يصفر ويبدو لامعًا. ما الإصلاح السليم؟",
+      "options": [
+        "مسح سطحه الخارجي بخرقة والاستمرار في استخدامه لعام آخر",
+        "رش مادة لاصقة للسيور فوق الزيت لزيادة تماسكه",
+        "شد غطاء المبرد أكثر",
+        "إصلاح تسرب الزيت واستبدال السير الملوث معًا حتى لا يتلف الزيت السير الجديد أيضًا"
+      ],
+      "answer": 3,
+      "explanation": "يفكك الزيت مطاط السير كيميائيًا ويسبب الانزلاق؛ وتبديل السير دون معالجة تسرب الزيت سيتلف السير الجديد سريعًا."
+    },
+    {
+      "id": "q5",
+      "question": "ما الوظائف الحيوية التي قد تتوقف فجأة إذا انقطع سير الملحقات أثناء القيادة؟",
+      "options": [
+        "الأقفال الميكانيكية للأبواب وأحزمة الأمان",
+        "شحن البطارية من المولد، وفي سيارات كثيرة دوران مضخة ماء التبريد أو مضخة التوجيه الهيدروليكي",
+        "غطاء فتحة خزان الوقود",
+        "تظليل الزجاج الخلفي"
+      ],
+      "answer": 1,
+      "explanation": "بحسب تصميم السيارة يشغّل السير عادةً المولد وضاغط المكيف وغالبًا مضخة الماء أو التوجيه الهيدروليكي، مما يجعل انقطاعه حالة توقف آمن فورية."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
new file mode 100644
index 0000000..be0c78f
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 12,
+  "recap": "In the workshop safety and main car parts lessons, you learned to wait until the engine is completely cold and switched off before leaning near pulleys, fans, and hot radiator hoses. You also saw how the alternator and cooling system depend on mechanical drive components and sealed rubber hoses. Now you will learn how to spot early belt and hose wear before a roadside failure strands you.",
+  "objectiveBlocks": [0, 1],
+  "intro": "Rubber drive belts and coolant hoses work hard every day in an unforgiving environment of intense engine heat, vibration, ozone, and occasional oil drips. When a serpentine belt snaps, you can lose battery charging, water-pump circulation, and hydraulic power steering in a single second; when a radiator hose splits, the engine can overheat within moments. A calm visual check on a cold engine catches wear long before failure.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Recognising wear on serpentine drive belts safely",
+      "body": "Locate the flat ribbed serpentine belt looping over pulleys on the front or side of the engine. Always remove the ignition key (or keep a smart key well away) and confirm the engine is completely cold before inspecting, as electric cooling fans can start unexpectedly on a warm car.\n\nShine a torch across both the smooth back and ribbed underside. A healthy belt looks matte black and tracks straight on every pulley. Warning signs include shiny glazed ribs (causing wet-morning squeals), frayed edges, missing rib chunks, deep cracking, or oil soaking from a nearby leak that softens rubber fast. Modern EPDM belts can wear deep in the grooves without obvious surface cracks, so workshops also check rib wear with a gauge during services."
+    },
+    {
+      "type": "text",
+      "heading": "Spotting soft, swollen, brittle, or weeping engine hoses",
+      "body": "Next, trace the thick upper and lower radiator hoses, smaller heater hoses leading to the cabin bulkhead, and intake hoses near the airbox—only after the engine is stone cold to a gloved hand.\n\nA healthy cold coolant hose feels uniformly firm and springy. A mushy, swollen hose—especially near a clamp exposed to oil drips—is failing internally, while a rock-hard, brittle, or crunching hose can split abruptly under operating pressure.\n\nScan every clamp and plastic tee for white, pink, green, or crusty chalky deposits. Even when dry today, crusty mineral trails prove coolant has been seeping while hot and pressurised. Bulges near hose ends also warn of broken internal reinforcing cords."
+    },
+    {
+      "type": "diagram",
+      "heading": "Belt and hose inspection checkpoints on a cold engine",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "belt-ribs", "label": "Serpentine belt ribs and edges", "shape": "ring", "note": "Look for fraying, glazing, or missing chunks" },
+          { "id": "pulleys", "label": "Pulleys and tensioner alignment", "shape": "cylinder", "note": "Belt must sit straight and centred" },
+          { "id": "coolant-hose", "label": "Upper and lower radiator hoses", "shape": "pipe", "note": "Firm and springy cold; no bulges or mushiness" },
+          { "id": "clamps", "label": "Hose clamps and plastic junctions", "shape": "seal", "note": "Check for crusty coolant residue or dampness" }
+        ],
+        "notes": {
+          "belt-ribs": "Never inspect with the engine running.",
+          "pulleys": "Rust dust around a pulley hints at bearing wear.",
+          "coolant-hose": "Wait until completely cold before touching.",
+          "clamps": "Crusty trails reveal slow leaks under heat."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Cold-engine belt and hose visual check routine",
+      "items": [
+        "Park on level ground, switch the engine off, remove the ignition key, and wait until the engine bay is completely cold.",
+        "Open and secure the bonnet, put on safety glasses and gloves, and keep sleeves, hair, and jewellery well clear of the bay.",
+        "Use a bright torch to inspect the visible sections of the serpentine belt for glazing, fraying, oil contamination, missing ribs, or misalignment on pulleys.",
+        "Follow the upper and lower radiator hoses and smaller heater hoses with your eyes and torch, scanning every clamp and plastic fitting for crusty residue, cracks, or bulges.",
+        "Gently squeeze accessible cold coolant hoses to verify they feel evenly firm rather than mushy or rock-hard, and note any concern for timely workshop replacement."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Confirming the ignition key is removed and the engine is cold before inspecting any belt or hose.",
+        "Checking both the rubber hose surface and the metal clamps for crusty dry coolant trails.",
+        "Having oil leaks repaired alongside replacing an oil-soaked serpentine belt so the new belt is not ruined too.",
+        "Checking the under-bonnet belt-routing sticker or owner manual so you know which accessories the belt drives."
+      ],
+      "bad": [
+        "Reaching near drive belts, pulleys, or cooling fans while the engine is idling to listen for a squeak.",
+        "Squeezing hot pressurised coolant hoses right after driving, which risks burns or bursting a weak hose.",
+        "Spraying belt-dressing chemicals onto a worn noisy belt instead of replacing the failing belt or tensioner.",
+        "Ignoring a soft, swollen radiator hose because it has not started dripping onto the driveway yet."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never place hands, fingers, cloths, or tools near drive belts, pulleys, or electric cooling fans while the engine is running or even while the ignition is switched on. Always wait for a completely cold engine before touching coolant hoses—a weakened hot hose can burst and spray scalding liquid."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Belt glazing",
+          "original": "Glazed belt surface",
+          "meaning": "A hard, glossy shine on rubber belt ribs caused by slipping and heat, reducing grip and often producing squealing."
+        },
+        {
+          "term": "Belt tensioner",
+          "original": "Automatic belt tensioner",
+          "meaning": "A spring-loaded arm and pulley that keeps the serpentine belt at the proper tightness as it stretches with age."
+        },
+        {
+          "term": "Coolant seepage",
+          "original": "Weeping / Coolant seepage",
+          "meaning": "A slow leak that evaporates on hot engine parts, leaving white or coloured crusty mineral marks around clamps and joints."
+        },
+        {
+          "term": "Reinforced hose",
+          "original": "Fabric-reinforced radiator hose",
+          "meaning": "A layered rubber coolant hose with woven internal cords that resist high temperature and internal pressure."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Always remove the key and wait for a completely cold engine before inspecting belts and hoses.",
+    "Frayed edges, missing rib chunks, oil soaking, or shiny glazing indicate a serpentine belt needs timely replacement.",
+    "Healthy cold coolant hoses feel evenly firm; mushy, swollen, bulged, or brittle hoses warn of impending failure.",
+    "Crusty white or coloured trails around hose clamps reveal slow coolant leaks that occur while the system is hot and pressurised."
+  ],
+  "exercise": {
+    "title": "Cold-engine belt and hose torch inspection",
+    "steps": [
+      "Park a completely cold car on level ground, remove the ignition key, set the parking brake, and prop the bonnet securely.",
+      "With safety glasses, gloves, and a torch, locate the serpentine drive belt and inspect its edges, backing, and visible ribs.",
+      "Trace the upper radiator hose and visible heater hoses along their full reach, inspecting every clamp and junction for crusty marks or dampness.",
+      "Gently squeeze an accessible cold radiator hose to feel normal firmness, then record your observations in your maintenance notebook."
+    ],
+    "doneWhen": "You have visually inspected the drive belt and visible cooling hoses on a cold engine and noted whether any part shows early wear.",
+    "safety": [
+      "Ensure the ignition is completely off and the key is removed before opening the bonnet.",
+      "Confirm the engine and hoses are fully cold to the touch before gently checking hose firmness.",
+      "Keep loose clothing, hair, and tools well clear of fans, pulleys, and battery terminals."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "While inspecting a completely cold engine with a torch, you see white-and-pink crusty dried residue around the metal clamp on the upper radiator hose. What does this usually mean?",
+      "options": [
+        "Normal road dust from driving on paved streets",
+        "Coolant has been slowly seeping past that clamp or hose end whenever the engine is hot and pressurised",
+        "The serpentine belt was fitted backwards",
+        "The windscreen washer fluid is full"
+      ],
+      "answer": 1,
+      "explanation": "Slow coolant leaks often evaporate immediately on hot engine surfaces, leaving distinctive white or coloured crusty deposits at the exact leak spot."
+    },
+    {
+      "id": "q2",
+      "question": "Why should a cold coolant hose that feels unusually soft, mushy, or swollen near the clamp be replaced soon—even if it is not dripping yet?",
+      "options": [
+        "Because soft hoses cool the engine too quickly",
+        "Because soft rubber makes the cabin heater louder",
+        "Because internal rubber degradation and oil swelling weaken the hose wall, risking a sudden burst under hot operating pressure",
+        "Because it stops the alternator from charging"
+      ],
+      "answer": 2,
+      "explanation": "Cooling hoses often deteriorate from the inside out or from oil contact; mushiness or swelling signals weakened fabric reinforcement that can rupture suddenly on the road."
+    },
+    {
+      "id": "q3",
+      "question": "What important safety step comes BEFORE leaning over the engine bay to inspect a serpentine belt?",
+      "options": [
+        "Switch off the engine, remove the ignition key, and wait until the engine is completely cold",
+        "Let the engine idle slowly so you can watch the belt move past the torch",
+        "Disconnect the brake fluid reservoir cap",
+        "Spray silicone lubricant onto the pulleys first"
+      ],
+      "answer": 0,
+      "explanation": "Running engines create severe entanglement hazards, and even a warm switched-off car can start its electric cooling fan unexpectedly."
+    },
+    {
+      "id": "q4",
+      "question": "You find that an engine oil leak has soaked the serpentine drive belt, which is now squealing and looking shiny. What is the best fix?",
+      "options": [
+        "Wipe the outside with a rag and keep using the belt for another year",
+        "Spray sticky belt dressing over the oil so it grips better",
+        "Tighten the radiator cap",
+        "Have both the oil leak repaired and the contaminated belt replaced so oil does not ruin the new belt too"
+      ],
+      "answer": 3,
+      "explanation": "Oil breaks down belt rubber chemically and causes slipping; replacing the belt without stopping the oil leak will quickly ruin the replacement belt."
+    },
+    {
+      "id": "q5",
+      "question": "Which major vehicle functions can be lost suddenly if a serpentine drive belt snaps while driving?",
+      "options": [
+        "The mechanical door locks and seatbelts",
+        "Battery charging from the alternator, and on many cars water-pump coolant circulation or hydraulic power steering",
+        "The fuel tank filler cap",
+        "The rear window glass tint"
+      ],
+      "answer": 1,
+      "explanation": "Depending on the vehicle layout, the serpentine belt commonly drives the alternator, A/C compressor, and often the water pump or hydraulic steering pump—making a snapped belt an immediate stop-safely situation."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
new file mode 100644
index 0000000..87b01f2
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 16,
+  "recap": "في درس فك وتركيب العجلة بأمان درست لماذا تحمي الأرض الصلبة المستوية ومصدات العجلات ونقاط التدعيم المعتمدة وعزم البراغي الصحيح كل من يعمل حول العجلات. كما رأيت أن الاستعانة بمختص هي القرار الصحيح دائمًا متى غابت ظروف الأمان. الآن ستتعلّم رصد تآكل تيل المكابح وتلف الأقراص وتشقق الخراطيم وعلامات التحذير الهيدروليكية التي تستوجب التوقف الفوري.",
+  "objectiveBlocks": [0, 1],
+  "intro": "المكابح هي أهم نظام أمان على الإطلاق في أي مركبة؛ فعطل المحرك يوقف السيارة فقط، بينما يحرمك عطل المكابح من تفادي الاصطدام. ولحسن الحظ يمنحك تآكل المكابح إشارات بصرية وحسية واضحة قبل تلاشي قدرة التوقف بوقت طويل. ومعرفة شكل التيل والأقراص والخراطيم السليمة—ومتى تتوقف فورًا وتطلب فنيًا مختصًا—تحمي الجميع على الطريق.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تمييز تآكل التيل وتخدد الأقراص وتشقق الخراطيم بصريًا",
+      "body": "في معظم السيارات الحديثة المزودة بجنوط ذات فتحات واسعة يمكنك معاينة تيل المكابح الخارجي وقرص المكابح المعدني اللامع بمصباح ساطع بينما تبقى العجلات الأربع ثابتة على الأرض، وذلك بعد الانتظار حتى تبرد الصرر والأقراص تمامًا لأن الكبح يولّد حرارة شديدة. انظر عبر نافذة الفحص في كاليبر المكابح: يتكون كل تيل من لوح فولاذي خلفي ملتصقة به طبقة احتكاك رمادية داكنة تضغط على القرص. قارن سمك مادة الاحتكاك بسمك اللوح الفولاذي؛ فإذا بدت البطانة أرق بوضوح من لوحها المعدني أو اقتربت من الحد الأدنى المذكور في دليل الصيانة، فاحجز صيانة مكابح لدى مختص قريبًا. وتذكّر أن التيل الداخلي المخفي خلف القرص قد يتآكل أسرع إذا علقت مسامير انزلاق الكاليبر، لذا يفحص المختص الجهتين معًا.\n\nبعد ذلك عاين وجه قرص المكابح المعدني الدائري. يبدو القرص السليم فضيًا أملس بانتظام، ولا بأس بطبقة صدأ سطحي برتقالي خفيف بعد المطر إذ تزول بأول بضع توقفات لطيفة. أما الأخاديد الدائرية العميقة الواضحة أو البقع الزرقاء الداكنة من فرط السخونة أو الشقوق الممتدة عبر وجه القرص أو الشفة الحادة البارزة على الحافة الخارجية فتدل جميعها على تآكل أو سخونة مفرطة تتطلب قياس القرص في الورشة مقابل الحد الأدنى للسمك المطبوع.\n\nوأخيرًا انظر خلف العجلتين الأماميتين—مع تدوير المقود والسيارة متوقفة لتحسين الرؤية—لمعاينة خراطيم المكابح المطاطية السوداء المرنة التي تصل هيكل السيارة بكل كاليبر. يجب أن تبدو الخراطيم ملساء وجافة، وأي تشقق سطحي أو انتفاخ أو آثار احتكاك أو رطوبة زيتية حول الوصلات المعدنية المكبوسة تستدعي استبدالًا فوريًا في الورشة."
+    },
+    {
+      "type": "text",
+      "heading": "تمييز أعراض الدواسة الإسفنجية والتسرب التي توجب التوقف الفوري",
+      "body": "تعمل المكابح بضغط هيدروليكي مغلق: يدفع الضغط على الدواسة سائل مكابح غير قابل للانضغاط عبر أنابيب فولاذية صلبة وخراطيم مرنة ليضغط مكابس الكاليبر بسلاسة. ولأن السائل لا ينضغط، تكون دواسة المكابح السليمة متماسكة وثابتة وتتوقف بارتفاع واضح فوق أرضية السيارة.\n\nتشير عدة أعراض حمراء خطيرة إلى تضرر نظام المكابح ووجوب عدم قيادة السيارة مطلقًا، بل التوقف الآمن فورًا وطلب سحب مختص. أولًا: دواسة طرية إسفنجية أو غائصة تهبط أكثر نحو الأرضية—أو تغوص ببطء أثناء تثبيت قدمك عليها عند الإشارة—تنذر بدخول هواء في الدائرة الهيدروليكية أو غليان سائل مشبع بالرطوبة أو تلف أختام الأسطوانة الرئيسية أو تسرب نشط. ثانيًا: أي بلل زيتي خفيف صافٍ أو كهرماني يقطر على الجدار الداخلي للإطار أو حول مسمار تنفيس الكاليبر أو أسفل علبة المكابح الرئيسية يُعد تسربًا هيدروليكيًا نشطًا.\n\nثالثًا: صوت احتكاك معدني خشن عند الكبح يعني نفاد مادة الاحتكاك واحتكاك المعدن بالقرص. رابعًا: بقاء لمبة المكابح الحمراء مضاءة بعد تحرير مكبح اليد بالكامل، أو انحراف قوي مفاجئ نحو أحد الجانبين عند الكبح، يستوجب فحصًا فوريًا لدى مختص. ولأن صيانة المكابح وتبديل التيل والأقراص والخراطيم وتنفيس السائل تشمل مثبتات حرجة للسلامة وغبارًا ضارًا واختبارات دقيقة، يجب تركها لفني مؤهل ما لم تكن مدرّبًا ومجهّزًا بشكل احترافي."
+    },
+    {
+      "type": "diagram",
+      "heading": "الأجزاء المرئية الرئيسية في مجموعة مكابح القرص",
+      "spec": {
+        "type": "assembly",
+        "axis": "horizontal",
+        "parts": [
+          { "id": "hose", "label": "خرطوم المكابح المطاطي المرن", "shape": "pipe", "note": "افحصه من التشقق والانتفاخ أو بلل الوصلات" },
+          { "id": "caliper", "label": "جسم كاليبر المكابح", "shape": "box", "note": "انظر عبر الفتحة لمراقبة سمك البطانة" },
+          { "id": "pad", "label": "بطانة تيل المكابح ولوحه", "shape": "plate", "note": "قارن سمك البطانة باللوح الفولاذي الخلفي" },
+          { "id": "disc", "label": "قرص المكابح المعدني", "shape": "ring", "note": "ابحث عن الأخاديد العميقة أو البقع الزرقاء" }
+        ],
+        "notes": {
+          "hose": "أي رطوبة سائل هنا تمنع قيادة السيارة فورًا.",
+          "caliper": "انتظر البرودة التامة قبل تقريب المصباح.",
+          "pad": "يجب فحص التيل الداخلي أيضًا داخل الورشة.",
+          "disc": "يُتحقق من الحد الأدنى لسمك القرص من الدليل."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "خطوات الفحص البصري الآمن لمؤشرات المكابح على سيارة متوقفة",
+      "items": [
+        "أوقف السيارة على أرض صلبة ومستوية بعيدًا عن المرور، وأطفئ المحرك، واسحب مكبح اليد، وانتظر حتى تبرد العجلات وأقراص المكابح تمامًا.",
+        "افتح غطاء المحرك وراقب خزان سائل المكابح شبه الشفاف من الخارج دون فتح غطائه للتأكد من وقوع المستوى بين علامتي الحد الأدنى والأقصى.",
+        "سلّط مصباحًا ساطعًا عبر فتحات الجنط في كل زاوية لملاحظة سمك بطانة التيل الخارجي وفحص سطح القرص من الأخاديد العميقة أو الشقوق أو البقع الزرقاء.",
+        "أدِر المقود بلطف والسيارة متوقفة لمعاينة خراطيم المكابح المرنة خلف الإطارين الأماميين بحثًا عن تشققات أو انتفاخات أو ترشيح زيتي.",
+        "توقف عن القيادة واطلب سحبًا مختصًا فورًا إذا لاحظت تسرب سائل أو دواسة طرية غائصة أو احتكاكًا معدنيًا أو استمرار لمبة المكابح الحمراء."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "معاينة سمك التيل الخارجي وحالة القرص وجفاف الخراطيم عبر فتحات الجنط على سيارة باردة متوقفة.",
+        "حجز موعد لدى ورشة مختصة فور ترقّق بطانة التيل أو سماع صفير المؤشر أو هبوط مستوى سائل المكابح.",
+        "التوقف الآمن وطلب السحب فورًا عند الشعور بدواسة إسفنجية أو رؤية تسرب سائل أو سماع احتكاك معدني.",
+        "تجديد سائل المكابح في الورشة وفق الجدول الزمني للكتيّب حتى لا تخفض الرطوبة نقطة غليانه."
+      ],
+      "bad": [
+        "تزويد خزان سائل المكابح المنخفض مرارًا دون التحقق من تآكل التيل أو وجود تسرب في خرطوم.",
+        "مواصلة القيادة بدواسة طرية أو مع إضاءة لمبة المكابح الحمراء أملًا في الوصول إلى المنزل.",
+        "فتح خطوط المكابح الهيدروليكية أو تفكيك الكاليبر دون تأهيل وبيانات عزم وتنفيس هيدروليكي معتمد.",
+        "نفخ غبار المكابح الجاف بهواء مضغوط بدل الحرص على عدم استنشاقه."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "المكابح نظام حرج للسلامة. يُمنع فتح خطوط المكابح الهيدروليكية أو فك خراطيمها أو صيانة الكاليبر دون تدريب مؤهل وإجراءات مصنعية وتنفيس معتمد. لا تستنشق غبار المكابح ولا تلمس أقراصًا ساخنة بعد القيادة لأنها تسبب حروقًا فورية شديدة، ولا تقد أبدًا مركبة بها تسرب هيدروليكي أو دواسة إسفنجية."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "كاليبر المكابح",
+          "original": "Hydraulic brake caliper",
+          "meaning": "وحدة معدنية تشبه الملزمة تحيط بقرص المكابح وتستخدم مكابس هيدروليكية لضغط التيل على القرص."
+        },
+        {
+          "term": "قرص المكابح (الهوب)",
+          "original": "Brake disc / Rotor",
+          "meaning": "القرص المعدني الدائري الثقيل الذي يدور مع العجلة ويبطئ السيارة عبر الاحتكاك مع التيل."
+        },
+        {
+          "term": "خرطوم المكابح المرن",
+          "original": "Rubber braided brake hose",
+          "meaning": "خرطوم ضغط قصير ومرن يتيح للعجلة الالتفاف والحركة فوق المطبات مع بقائها متصلة بالأنبوب الفولاذي الصلب."
+        },
+        {
+          "term": "الدواسة الإسفنجية",
+          "original": "Soft / Spongy brake pedal",
+          "meaning": "دواسة مكابح تبدو طرية أو تغوص نحو الأرضية نتيجة وجود هواء في الخطوط أو سائل متدهور بالرطوبة أو تسرب هيدروليكي."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "يتيح الفحص البصري عبر فتحات الجنط على سيارة باردة رصد ترقّق التيل الخارجي وتخدد الأقراص وتشقق أو ترشيح الخراطيم مبكرًا.",
+    "دع الورشة تفحص التيل الداخلي وتقيس سمك الأقراص مقابل الحد الأدنى المصنعي.",
+    "الدواسة الإسفنجية أو الغائصة، أو بلل سائل المكابح، أو الاحتكاك المعدني الخشن، أو لمبة المكابح الحمراء المستمرة تعني التوقف الفوري وطلب السحب.",
+    "اترك إصلاحات المكابح الهيدروليكية وتبديل التيل والأقراص وتنفيس السائل للفنيين المؤهلين."
+  ],
+  "exercise": {
+    "title": "ملاحظة بصرية فقط للمكابح وخزان السائل",
+    "steps": [
+      "أوقف مركبة باردة تمامًا على أرض صلبة ومستوية مع شدّ مكبح اليد وبقاء العجلات الأربع ثابتة على الأرض.",
+      "افتح غطاء المحرك وراقب خزان سائل المكابح شبه الشفاف من الخارج دون فتح غطائه، ودوّن موقع المستوى بين علامتي الحد الأدنى والأقصى.",
+      "باستخدام مصباح ساطع، انظر عبر فتحات الجنط إلى كل قرص مكابح مرئي وفتحة الكاليبر لملاحظة هل سطح القرص أملس وهل بطانة التيل الخارجي واضحة.",
+      "اكتب ملاحظة قصيرة عمّا شاهدته، واذكر أربع علامات كبح تستوجب التوقف الفوري والاتصال بفني مؤهل أو خدمة السحب."
+    ],
+    "doneWhen": "تكون قد راقبت خزان سائل المكابح وأسطح الأقراص المرئية بصريًا دون لمس أي جزء من المكابح وسجّلت علامات التوقف الفوري الأربع.",
+    "safety": [
+      "أبقِ هذا التمرين بصريًا وشرحيًا فقط، مع بقاء العجلات مثبتة وجميع أغطية وخراطيم ومكونات المكابح دون أي لمس.",
+      "تأكد من برودة العجلات وأقراص المكابح تمامًا قبل تقريب المصباح من فتحات الجنط.",
+      "تجنب تمامًا أي تفكيك هيدروليكي للمكابح وأحل أي تآكل أو تسرب أو تغير في الدواسة مباشرة إلى فني مؤهل."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "عند تسليط المصباح عبر فتحات جنط سيارة باردة، ما العلامة البصرية في تيل المكابح الخارجي التي تنبهك لحجز فحص قريب في الورشة؟",
+      "options": [
+        "طبقة صدأ برتقالي خفيف على القرص بعد ليلة ممطرة",
+        "أن تبدو طبقة الاحتكاك الداكنة أرق بوضوح من اللوح المعدني الخلفي المثبتة عليه",
+        "أن يبدو خرطوم المكابح جافًا وأسود غير لامع",
+        "أن يحتوي الجنط على أربعة براغٍ بدل خمسة"
+      ],
+      "answer": 1,
+      "explanation": "مقارنة سمك مادة الاحتكاك بسمك اللوح المعدني الخلفي تمنحك إنذارًا بصريًا سريعًا باقتراب التيل من حد الاستبدال المصنعي."
+    },
+    {
+      "id": "q2",
+      "question": "أثناء التوقف عند إشارة مرور مع ضغط ثابت للقدم، لاحظت أن دواسة المكابح تغوص ببطء نحو الأرضية. ماذا يستدعي هذا العَرض؟",
+      "options": [
+        "الضغط على دواسة الوقود لاستعادة ضغط السائل",
+        "القيادة بسرعة أكبر لتبريد أقراص المكابح",
+        "التوقف الآمن فورًا وطلب سحب مختص لاحتمال وجود تسرب هيدروليكي أو عطل داخلي في أختام الأسطوانة الرئيسية",
+        "الانتظار حتى موعد تغيير الزيت القادم"
+      ],
+      "answer": 2,
+      "explanation": "غوص الدواسة يدل على فقدان الضغط الهيدروليكي داخل نظام المكابح المغلق وهو حالة طوارئ توجب التوقف الفوري."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا لا تغني النظرة السريعة على تيل المكابح الخارجي عبر فتحات الجنط عن فحص شامل في الورشة؟",
+      "options": [
+        "لأن التيل الداخلي قد يتآكل أسرع بوضوح من الخارجي إذا علقت مسامير انزلاق الكاليبر، كما يلزم قياس سمك القرص بدقة",
+        "لأن السيارات تحتوي على تيل مكابح في الجهة الخارجية للقرص فقط",
+        "لأن جنوط الألمنيوم تثني تيل المكابح",
+        "لأن أقراص المكابح لا تتآكل أبدًا"
+      ],
+      "answer": 0,
+      "explanation": "تعليق مسامير الانزلاق أو عدم توازن المكبس قد ينهي التيل الداخلي المخفي حتى المعدن بينما يبدو الخارجي مقبولًا."
+    },
+    {
+      "id": "q4",
+      "question": "لاحظت بللًا زيتيًا خفيفًا صافيًا أو كهرمانيًا حول الوصلة المعدنية لخرطوم مكابح أمامي مرن خلف الإطار. ماذا تفعل؟",
+      "options": [
+        "مسحه بقطعة قماش ولف شريط لاصق كهربائي حول الخرطوم",
+        "تزويد الخزان والقيادة بهدوء إلى العمل",
+        "رش الماء فوق الكاليبر لاختبار وجود فقاعات",
+        "عدم قيادة السيارة مطلقًا وترتيب سحبها لورشة مختصة لاستبدال الخرطوم وتنفيس النظام الهيدروليكي بشكل سليم"
+      ],
+      "answer": 3,
+      "explanation": "قد ينفجر خرطوم المكابح الراشح فجأة عند الكبح الطارئ القوي مما يؤدي لفقدان فوري لقوة التوقف."
+    },
+    {
+      "id": "q5",
+      "question": "بعد توقف السيارة ليلة ممطرة لاحظت طبقة خفيفة من الصدأ البرتقالي السطحي على وجهي أقراص المكابح. ماذا يعني ذلك عادةً؟",
+      "options": [
+        "يجب استبدال الأقراص الأربعة قبل تحريك السيارة",
+        "الصدأ السطحي الخفيف على أقراص الحديد المكشوفة أمر طبيعي في الطقس الرطب ويزول مع أول بضع توقفات لطيفة، بخلاف الأخاديد العميقة والشقوق",
+        "تسرب سائل المكابح إلى جميع العجلات",
+        "ذوبان خراطيم المكابح المطاطية المرنة"
+      ],
+      "answer": 1,
+      "explanation": "تتكوّن طبقة صدأ سطحية غير ضارة سريعًا على الحديد الزهر المكشوف في الرطوبة وتُمسح بأول كبح خفيف، بخلاف التآكل والأخاديد والشقوق."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
new file mode 100644
index 0000000..0bca23f
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 16,
+  "recap": "In the safe wheel removal lesson, you studied why flat solid ground, wheel chocks, approved support points, and proper wheel torque protect anyone working around a vehicle's wheels. You also saw why calling a professional is always right when safety conditions are uncertain. Now you will learn how to spot worn brake pads, damaged discs, cracked brake hoses, and stop-immediately hydraulic warning symptoms.",
+  "objectiveBlocks": [0, 1],
+  "intro": "Brakes are the single most critical safety system on any vehicle—an engine failure simply stops the car, whereas a brake failure stops you from avoiding a collision. Fortunately, early brake wear gives clear visual and physical warnings long before stopping power vanishes. Learning what healthy pads, rotors, and hoses look like—and when to stop driving immediately and call a qualified mechanic—protects everyone on the road.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Spotting worn brake pads, scored discs, and cracked hoses visually",
+      "body": "Through open alloy wheel spokes on a cool parked car, shine a bright torch into the brake caliper window to inspect the outer pad and brake disc (rotor). Each pad bonds darker friction lining to a flat steel backing plate; when friction lining looks noticeably thinner than its steel plate, or nears the factory manual's minimum limit, book professional brake service promptly. Because hidden inner pads can wear faster if slide pins stick, workshops always inspect both inner and outer pads.\n\nCheck the circular metal disc face next. Light orange surface rust after rain wipes off cleanly on gentle stops, whereas deep circular grooves, blue heat spots, cracks, or a sharp outer lip require workshop thickness measurement.\n\nTurn the front steering wheel while parked to inspect the flexible rubber brake hoses behind the tyres: any cracking, bulging, chafing, or oily wetness around metal crimps requires immediate workshop replacement."
+    },
+    {
+      "type": "text",
+      "heading": "Recognising spongy pedal and leak symptoms that mean stop immediately",
+      "body": "Brakes rely on sealed hydraulic pressure pushing incompressible brake fluid to every caliper, so a healthy pedal feels firm well above the floor.\n\nFour red-flag symptoms mean STOP driving immediately and call professional recovery: first, a soft, spongy, or slowly sinking pedal warning of air, moisture-boiled fluid, a master-cylinder seal failure, or a leak; second, clear-to-amber oily brake fluid weeping near a wheel, bleed nipple, or master cylinder; third, harsh metal-on-metal grinding; and fourth, a red brake dashboard warning staying lit with the parking brake released, or sudden pulling under braking.\n\nBrake repairs involve safety-critical fasteners, dust hazards, and exact hydraulic bleeding verification—leave pad, disc, hose, and fluid servicing to a qualified technician."
+    },
+    {
+      "type": "diagram",
+      "heading": "Main visible parts of a disc brake corner",
+      "spec": {
+        "type": "assembly",
+        "axis": "horizontal",
+        "parts": [
+          { "id": "hose", "label": "Flexible rubber brake hose", "shape": "pipe", "note": "Check for cracks, bulges, or damp fittings" },
+          { "id": "caliper", "label": "Brake caliper housing", "shape": "box", "note": "Look through window at friction lining" },
+          { "id": "pad", "label": "Brake pad lining and plate", "shape": "plate", "note": "Compare friction lining to steel backing" },
+          { "id": "disc", "label": "Metal brake disc (rotor)", "shape": "ring", "note": "Check for deep grooves, heat spots, or cracks" }
+        ],
+        "notes": {
+          "hose": "Any damp fluid here means do not drive.",
+          "caliper": "Wait until fully cool before shining a torch close.",
+          "pad": "Inner pads must also be checked by a workshop.",
+          "disc": "Minimum disc thickness is verified in the manual."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Safe visual-only brake awareness check on a parked car",
+      "items": [
+        "Park on flat, solid ground away from traffic, switch off the engine, set the parking brake, and wait until the wheels and brake discs are completely cool.",
+        "Open the bonnet and inspect the translucent brake fluid reservoir from outside—never unscrewing the cap—to check whether the level sits between the minimum and maximum marks.",
+        "Shine a bright torch through the wheel spokes at each corner to observe the outer brake pad lining thickness and check the disc surface for deep grooves, cracks, or blue heat discolouration.",
+        "Turn the front steering wheel carefully while parked to look cleanly at the flexible rubber brake hoses behind the front tyres for cracks, bulges, or oily seepage.",
+        "Stop driving and arrange professional recovery immediately if you spot a hydraulic leak, a soft or sinking pedal, metal grinding, or a persistent red brake warning light."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Observing pad thickness, disc condition, and hose dryness through open wheel spokes on a cold parked car.",
+        "Booking a qualified workshop promptly when pad friction lining wears thin, an acoustic squealer sounds, or the brake fluid level drops noticeably.",
+        "Stopping safely and calling recovery immediately for a spongy pedal, visible brake fluid leak, or metal-on-metal grinding.",
+        "Having brake fluid renewed on the owner manual's time schedule so absorbed moisture cannot lower boiling point."
+      ],
+      "bad": [
+        "Topping up a dropping brake fluid reservoir repeatedly without finding whether pads are worn out or a hose is leaking.",
+        "Continuing to drive with a spongy pedal or persistent red brake dashboard light hoping to reach home.",
+        "Opening hydraulic brake lines or disassembling calipers without proper training, exact torque data, and hydraulic bleeding verification.",
+        "Blowing dry brake dust off wheels with compressed air instead of keeping dust out of your lungs."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Brakes are a safety-critical system. Never attempt to open hydraulic lines, disconnect brake hoses, or service brake calipers without proper training, factory procedures, and professional bleeding verification. Never breathe brake dust or touch recently driven brake rotors, which can cause severe instant burns—and never drive a vehicle showing a hydraulic leak or spongy pedal."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Brake caliper",
+          "original": "Hydraulic brake caliper",
+          "meaning": "The clamp-like metal housing straddling the brake disc that uses hydraulic pistons to squeeze the brake pads against the rotor."
+        },
+        {
+          "term": "Brake disc (rotor)",
+          "original": "Brake disc / Rotor",
+          "meaning": "The heavy circular metal disc spinning with the wheel hub that slows the car through friction with the brake pads."
+        },
+        {
+          "term": "Flexible brake hose",
+          "original": "Rubber braided brake hose",
+          "meaning": "The short flexible pressure hose allowing each front or rear wheel to turn and move over bumps while staying sealed to the rigid steel brake pipe."
+        },
+        {
+          "term": "Spongy pedal",
+          "original": "Soft / Spongy brake pedal",
+          "meaning": "A brake pedal that feels soft, springy, or sinks toward the floor because of air in the lines, moisture-degraded fluid, or a hydraulic leak."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Visual inspection through wheel spokes on a cool car lets you spot thin outer pads, deeply scored discs, and cracked or weeping flexible hoses early.",
+    "Always let a workshop inspect inner pads and measure disc thickness against the manufacturer's minimum specification.",
+    "A spongy or sinking pedal, visible brake fluid wetness, harsh metal grinding, or a persistent red brake warning light means stop driving immediately and arrange recovery.",
+    "Leave hydraulic brake repairs, pad and rotor replacement, and bleeding to qualified technicians."
+  ],
+  "exercise": {
+    "title": "Visual-only brake and fluid reservoir observation",
+    "steps": [
+      "Park a completely cold vehicle on flat, solid ground with the parking brake firmly set and all four tyres staying planted on the ground.",
+      "Open the bonnet and observe the translucent brake fluid reservoir from the outside without removing its cap, noting where the level sits between the minimum and maximum lines.",
+      "With a bright torch, peer through the wheel spokes at each visible brake disc and caliper window to note whether the disc surface looks smooth and whether the outer pad lining is easily visible.",
+      "Write a short observation note recording what you saw, plus list the four stop-immediately braking symptoms that would require calling a qualified professional or recovery service."
+    ],
+    "doneWhen": "You have visually observed the brake fluid reservoir and accessible outer disc surfaces without touching any brake parts, and listed the four stop-immediately brake fault signs.",
+    "safety": [
+      "Keep this exercise strictly visual and explanatory; leave all wheels bolted on and all brake caps, hoses, and calipers completely untouched.",
+      "Confirm the wheels and brake rotors are completely cold before shining a torch close to the wheel spokes.",
+      "Never attempt any hydraulic brake disassembly; refer any wear, leak, or pedal concern straight to a qualified technician."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "While shining a torch through a cool car's alloy wheel spokes, what visual clue on the outer brake pad tells you it is time to book a workshop inspection promptly?",
+      "options": [
+        "Light orange surface dust on the disc after a rainy night",
+        "The dark friction lining looks noticeably thinner than its flat metal backing plate",
+        "The brake hose looks dry and matte black",
+        "The wheel rim has four studs instead of five"
+      ],
+      "answer": 1,
+      "explanation": "Comparing the friction lining thickness to its metal backing plate gives a quick visual warning that pads are nearing the manufacturer's replacement limit."
+    },
+    {
+      "id": "q2",
+      "question": "While stopped at traffic lights with steady foot pressure, you notice the brake pedal slowly sinking closer to the floor. What does this symptom require?",
+      "options": [
+        "Pumping the accelerator to restore fluid pressure",
+        "Driving faster to cool the brake discs",
+        "Pulling over safely immediately and calling professional recovery because a hydraulic leak or internal master-cylinder seal failure may be present",
+        "Waiting until the next scheduled oil change"
+      ],
+      "answer": 2,
+      "explanation": "A sinking pedal indicates hydraulic pressure loss inside the sealed braking system and is a serious stop-immediately emergency."
+    },
+    {
+      "id": "q3",
+      "question": "Why does a quick glance at the OUTER brake pad through the wheel spokes not replace a full workshop brake inspection?",
+      "options": [
+        "Because inner brake pads can wear noticeably faster than outer pads if caliper slide pins stick, and disc thickness must be measured accurately",
+        "Because cars only have brake pads on the outside of each disc",
+        "Because alloy wheels bend the brake pads",
+        "Because brake discs never wear down"
+      ],
+      "answer": 0,
+      "explanation": "Sticky slide pins or uneven pistons can wear the hidden inner pad down to metal while the visible outer pad still looks decent."
+    },
+    {
+      "id": "q4",
+      "question": "You spot wet, clear-to-amber oily fluid around the crimped metal fitting of a flexible front brake hose behind the tyre. What should you do?",
+      "options": [
+        "Wipe it dry with a cloth and wrap electrical tape around the hose",
+        "Top up the reservoir and drive to work gently",
+        "Spray water over the caliper to test for bubbles",
+        "Do NOT drive the vehicle; arrange professional recovery so a qualified mechanic can replace the hose and bleed the brake system properly"
+      ],
+      "answer": 3,
+      "explanation": "A weeping flexible brake hose can burst suddenly under hard emergency braking, causing immediate loss of stopping force."
+    },
+    {
+      "id": "q5",
+      "question": "After parking overnight in heavy rain, you notice a thin film of light orange surface rust across the shiny faces of the brake discs. What does this typically mean?",
+      "options": [
+        "All four brake discs must be scrapped before moving the car",
+        "Light surface flash rust on bare iron discs is normal in damp weather and normally cleans off during the first few gentle stops, unlike deep grooves or cracks",
+        "The brake fluid has leaked onto every wheel",
+        "The flexible rubber hoses have melted"
+      ],
+      "answer": 1,
+      "explanation": "Unpainted cast-iron rotors develop harmless surface flash rust overnight in damp air, whereas deep scoring, cracks, or blue heat spots indicate real wear or overheating."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
new file mode 100644
index 0000000..f818634
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 14,
+  "recap": "في دروس سابقة تعلّمت تنفيذ جولة فحص شاملة للأنوار الخارجية والتحقق من فيوز الإنارة قبل افتراض تلف المصباح أو الدائرة. كما رأيت كيفية استخراج المواصفات الدقيقة من كتيّب المالك بدل التخمين. الآن ستتعلّم تبديل المصابيح الخارجية المتاحة بنظافة وحماية زجاج الهالوجين الحساس وتمييز وحدات الليد المغلقة ومصابيح التفريغ عالية الجهد المخصصة للورش.",
+  "objectiveBlocks": [0, 1],
+  "intro": "يقلل احتراق مصباح أمامي أو ضوء مكابح من الرؤية الليلية فورًا ويعرّضك لمخالفات مرورية. وفي كثير من السيارات يكون تبديل لمبة هالوجين عادية أو لمبة خلفية مهمة بسيطة تستغرق دقائق معدودة بشرط اتباع قواعد نظيفة تمنع تلف اللمبة الجديدة سريعًا وتحفظ عزل الفانوس من الماء. وفي المقابل تضم السيارات الحديثة وحدات ليد مغلقة أو مصابيح تفريغ عالية الجهد تتطلب فنيًا مختصًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تبديل المصابيح الخارجية المتاحة بنظافة دون إتلاف زجاج الهالوجين",
+      "body": "تحقق دائمًا من أمرين قبل فتح بيت المصباح: أولًا راجع مخطط الفيوزات للتأكد من سلامة فيوز الدائرة، وثانيًا استخرج رمز اللمبة الدقيق من جدول المصابيح في كتيّب المالك، فهذه الرموز القياسية تحدد شكل القاعدة وتوزيع الفتائل والاستطاعة المعتمدة—ولا تخمّن أبدًا أو تركّب لمبة أعلى استطاعة قد تذيب العاكس البلاستيكي والفيش الكهربائي. أغلق الإشعال وجميع الأنوار تمامًا، وانتظر حتى تبرد المصابيح المستخدمة حديثًا لأن لمبات الهالوجين تبلغ حرارة حارقة.\n\nصل إلى خلف بيت المصباح وفق تعليمات كتيّب المالك، عادةً عبر نزع غطاء الغبار المطاطي خلف الفانوس الأمامي أو فتح باب خدمة صغير في بطانة الصندوق الخلفي خلف الفانوس الخلفي. افصل الفيش الكهربائي بالضغط اللطيف على لسان التحرير دون شد الأسلاك، ثم حرر مشبك التثبيت السلكي أو لف قاعدة اللمبة عكس عقارب الساعة واسحب اللمبة القديمة باستقامة.\n\nعند إمساك لمبة هالوجين جديدة أمسكها فقط من قاعدتها المعدنية أو البلاستيكية ولا تلمس زجاج الكوارتز الشفاف بالأصابع العارية أبدًا. فزيوت البشرة الطبيعية تترك طبقة خفية على الزجاج تحبس حرارة شديدة عند الإضاءة وتضعف جدار الزجاج فتنتفخ اللمبة وتحترق مبكرًا. وإذا لمست الزجاج خطأً، امسحه تمامًا بقماش خالٍ من الوبر مبلل بكحول طبي واتركه يجف كليًا قبل التركيب. وأخيرًا طابق سنّ التوجيه باستقامة ليبقى توجيه الشعاع صحيحًا، وأعد غطاء الغبار المطاطي بإحكام لمنع الضباب داخل العدسة ثم اختبر الأنوار."
+    },
+    {
+      "type": "text",
+      "heading": "التمييز بين المصابيح القابلة للتبديل ووحدات الليد والزينون عالية الجهد",
+      "body": "لا تحتوي كل السيارات الحديثة على لمبات أمامية قابلة للتبديل المنزلي، ومراجعة كتيّب المالك أولًا تحمي سلامتك والقطع باهظة الثمن. فمصابيح الهالوجين القياسية ولمبات الفتيل الزجاجية الخلفية والإشارات مصممة لتبديل مباشر، بل يُستحسن تبديل المصباحين الأماميين معًا كزوج عند احتراق أحدهما بسبب العمر لتبقى الإضاءة متساوية السطوع واللون.\n\nفي المقابل، تعمل مصابيح التفريغ عالية الشدة (الزينون / HID) عبر وحدة إشعال ومحول عالي الجهد قادر على إحداث صعقة كهربائية خطيرة وربما قاتلة حتى بعد إغلاق مفتاح الأنوار بفترة وجيزة، وتحمل ملصقات تحذير صفراء برمز البرق خلف الفانوس مباشرة. وتنص كتيّبات المالك صراحةً على منع المالك من محاولة تبديل لمبات الزينون وتركها لفنيين مدرّبين فقط. وبالمثل، تدمج وحدات الليد (LED) المصنعية المغلقة شرائح إضاءة ومشتتات حرارة ولوحات إلكترونية داخل وحدة غير قابلة للتفكيك، وعند تعطلها تفحص الورشة التغذية وتبدل الوحدة المعتمدة.\n\nوحتى مع لمبات سليمة، تقلل عدسات المصابيح البلاستيكية المعتمة أو المصفّرة من وضوح الرؤية ليلًا بشكل كبير. حافظ على نظافتها بصابون سيارات لطيف وقماش ناعم وتجنب الإسفنج الخشن، ويمكن ترميم العدسات شديدة الأكسدة في مركز مختص أو بعدة ترميم مزودة بطبقة حماية من الأشعة فوق البنفسجية ليبقى الضوء صافيًا دون تشتيت يبهر السائقين المقابلين."
+    },
+    {
+      "type": "diagram",
+      "heading": "تقنيات المصابيح الثلاث وحدود صيانة المالك",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "halogen", "label": "لمبة هالوجين قياسية", "shape": "cylinder", "note": "قابلة لتبديل المالك؛ لا تلمس زجاجها" },
+          { "id": "filament", "label": "لمبة خلفية أو إشارة زجاجية", "shape": "cylinder", "note": "طابق رمز الكتيّب وشكل مسامير القاعدة" },
+          { "id": "hid", "label": "مصباح تفريغ زينون (HID)", "shape": "box", "note": "ملصق تحذير جهد عالٍ؛ للورشة فقط" },
+          { "id": "led", "label": "وحدة ليد مصنعية مغلقة", "shape": "plate", "note": "إلكترونيات مدمجة؛ تشخيص مختص" }
+        ],
+        "notes": {
+          "halogen": "أعد غطاء الغبار المطاطي الخلفي بإحكام.",
+          "filament": "افحص أطراف الفيش من الرطوبة أو الصدأ.",
+          "hid": "خطر صعقة شديدة من محول الإشعال.",
+          "led": "افحص الفيوز أولًا ولا تفتح الوحدة المغلقة."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "الخطوات النظيفة لتبديل مصباح خارجي قابل لصيانة المالك",
+      "items": [
+        "أغلق الإشعال والأنوار وانتظر حتى يبرد المصباح تمامًا، وتأكد من رمز اللمبة وطريقة الوصول في كتيّب المالك مع التحقق من أنها ليست زينون أو وحدة ليد مغلقة.",
+        "انزع غطاء الغبار المطاطي الخلفي أو افتح غطاء بطانة الصندوق الخلفي بنظافة مع حفظ أي مشابك بلاستيكية.",
+        "اضغط لسان القفل لفصل الفيش الكهربائي بلطف، وحرر مشبك اللمبة أو لف القاعدة، وتفقد اللمبة القديمة والفيش بحثًا عن ذوبان أو تآكل.",
+        "أمسك اللمبة البديلة المطابقة تمامًا لرمز الكتيّب من قاعدتها فقط مع ارتداء قفازات نظيفة، وثبّت سنّ المحاذاة باستقامة وأغلق المشبك وأعد توصيل الفيش بثبات.",
+        "اضغط غطاء الغبار المطاطي العازل في مكانه بإحكام لمنع الرطوبة، وشغّل الأنوار للتحقق من استقامة الشعاع وسطوعه وزوال تنبيه اللوحة."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "مراجعة كتيّب المالك أولًا لتحديد نوع المصابيح: هالوجين أم زينون (HID) أم وحدة ليد مغلقة.",
+        "ارتداء قفازات نظيفة وإمساك لمبة الهالوجين من قاعدتها فقط حتى لا تلامس زيوت اليد الزجاج.",
+        "مطابقة رمز اللمبة الدقيق من الكتيّب وإعادة إحكام غطاء الغبار المطاطي لمنع التكثيف الداخلي.",
+        "التحقق من استقامة شعاع المصباح على جدار مستوٍ بعدها حتى لا تبهر لمبة مائلة السائقين المقابلين."
+      ],
+      "bad": [
+        "فتح بيت مصباح يحمل ملصق تحذير أصفر للجهد العالي الخاص بمصابيح الزينون (HID).",
+        "إمساك لمبة هالوجين جديدة من زجاجها بأصابع عارية دهنية.",
+        "تركيب لمبة غير معتمدة باستطاعة أعلى تذيب الفيش البلاستيكية وتبهر مستخدمي الطريق.",
+        "ترك غطاء الغبار المطاطي الخلفي مفكوكًا بعد التبديل مما يسمح لمياه المطر بتغبيش العدسة من الداخل."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تفتح ولا تصن أبدًا مصابيح التفريغ عالية الشدة (الزينون / HID) لأن محولات الإشعال تولد جهدًا عاليًا خطيرًا قد يسبب صعقة كهربائية قاتلة حتى بعد الإطفاء بفترة وجيزة. وأغلق الأنوار دائمًا ودع لمبات الهالوجين الساخنة تبرد قبل لمسها، ولا تركّب لمبات غير معتمدة في فوانيس الهالوجين لتجنب إبهار السائقين."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "لمبة الهالوجين",
+          "original": "Quartz halogen headlight bulb",
+          "meaning": "مصباح أمامي متوهج قابل للاستبدال ذو زجاج كوارتز صغير يعمل بحرارة عالية ويجب بقاؤه خاليًا تمامًا من زيوت الجلد."
+        },
+        {
+          "term": "مصباح الزينون عالي التفريغ",
+          "original": "High-Intensity Discharge (HID / Xenon)",
+          "meaning": "مصباح تفريغ غازي يعمل بمحول عالي الجهد يحمل تحذير صعقة ويختص بصيانته الفنيون المدربون فقط."
+        },
+        {
+          "term": "غطاء الغبار المطاطي",
+          "original": "Headlight rubber weather cover / Dust boot",
+          "meaning": "غطاء مطاطي أو بلاستيكي دائري يغلق ظهر الفانوس لإبعاد الرطوبة والغبار عن العاكس والوصلات."
+        },
+        {
+          "term": "استقامة شعاع المصباح",
+          "original": "Headlight aim / cut-off line",
+          "meaning": "زاوية توجيه الضوء المصممة لإنارة الطريق أمامك بوضوح دون توجيه الضوء للأعلى نحو عيون السائقين المقابلين."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "راجع كتيّب المالك دائمًا أولًا لمعرفة رموز اللمبات الدقيقة والتأكد هل المصابيح هالوجين أم زينون (HID) أم وحدات ليد مغلقة.",
+    "لا تلمس زجاج الكوارتز للمبة الهالوجين بأصابع عارية أبدًا لأن زيوت البشرة تسبب نقاط سخونة واحتراقًا مبكرًا.",
+    "ثبّت سنّ المحاذاة لكل لمبة باستقامة وأحكم إغلاق غطاء الغبار الخلفي لمنع الضباب الداخلي وانحراف الإضاءة.",
+    "اترك وحدات الزينون عالية الجهد ووحدات الليد المغلقة للفنيين المؤهلين حصرًا."
+  ],
+  "exercise": {
+    "title": "التحقق من تقنية إنارة سيارتك وجدول مصابيحها",
+    "steps": [
+      "افتح كتيّب المالك لسيارتك على قسم المصابيح الخارجية وحدد هل المصابيح الأمامية هالوجين أم زينون (HID) أم ليد مغلقة.",
+      "انسخ رموز اللمبات المصنعية الدقيقة للضوء القريب والإشارة الأمامية وضوء المكابح الخلفي ولمبة لوحة الأرقام في بطاقتك المرجعية.",
+      "مع إغلاق المفتاح وبرودة المحرك، عاين بصريًا ظهر أحد الفوانيس الأمامية المتاحة وباب الخدمة داخل الصندوق خلف الفانوس الخلفي دون فصل أي فيش.",
+      "افحص العدسات البلاستيكية الأمامية في ضوء النهار بحثًا عن ضبابية أو اصفرار أو شقوق أو قطرات ماء داخلية وسجّل ما يحتاج عناية."
+    ],
+    "doneWhen": "تعرف بدقة تقنية المصابيح في سيارتك، ودوّنت كل رموز اللمبات القابلة للتبديل من الكتيّب، وعاينت العدسات من الاصفرار أو الرطوبة.",
+    "safety": [
+      "أبقِ الأنوار والمفتاح مغلقين وتأكد من برودة حجرة المحرك قبل النظر خلف الفوانيس.",
+      "إذا رأيت ملصق برق أصفر للجهد العالي على بيت المصباح، فاكتفِ بالملاحظة ولا تفتح غطاءه الخلفي أبدًا.",
+      "لا تضغط بقوة على مشابك بطانة الصندوق البلاستيكية خلال هذا التمرين البصري."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يُمنع تمامًا لمس زجاج الكوارتز الشفاف للمبة هالوجين جديدة بالأصابع العارية؟",
+      "options": [
+        "لأن زجاج الهالوجين لزج ويلتصق بالجلد",
+        "لأن زيوت البشرة تترك أثرًا يكوّن نقطة سخونة شديدة عند اشتعال اللمبة مما يسبب احتراقها مبكرًا",
+        "لأن لمس الزجاج يغيّر لون الضوء من أبيض إلى أصفر",
+        "لأن الأصابع العارية تحرق الفيوز الداخلي فورًا"
+      ],
+      "answer": 1,
+      "explanation": "تعمل لمبات الهالوجين بحرارة عالية جدًا، وتؤدي آثار بصمات الأصابع إلى تسخين غير متساوٍ يضعف الزجاج ويقصّر عمر اللمبة."
+    },
+    {
+      "id": "q2",
+      "question": "عند فحص ظهر المصباح الأمامي أسفل الغطاء رأيت ملصق تحذير أصفر بعلامة برق يدل على مصباح تفريغ زينون (HID). ماذا تفعل؟",
+      "options": [
+        "فك الغطاء الخلفي بسرعة مع ارتداء قفازات قطنية",
+        "رش الماء حول الغطاء لتفريغ أي كهرباء",
+        "إبقاء الوحدة مغلقة وتسليمها لفني مؤهل لأن محولات الزينون تحمل خطر صعقة كهربائية عالية الجهد",
+        "استبدالها بأي لمبة هالوجين عادية من محطة الوقود"
+      ],
+      "answer": 2,
+      "explanation": "تولّد محولات الزينون جهد إشعال قاتلًا ولا يجوز صيانتها إلا بواسطة فنيين مدربين وفق إجراءات العزل المصنعية."
+    },
+    {
+      "id": "q3",
+      "question": "بعد تبديل لمبة هالوجين متاحة لاحظت ليلًا أن الإضاءة مائلة وأن السائقين المقابلين يومضون لك بالضوء. ما الخطأ الشائع الذي تتحقق منه أولًا؟",
+      "options": [
+        "أن قاعدة اللمبة رُكّبت مائلة قليلًا بدل استقرار سنّ المحاذاة باستقامة في مجراه",
+        "أن ضغط الإطارات فُحص وهي باردة",
+        "أن خزان ماء المساحات ممتلئ",
+        "أن باب درج التابلوه بقي مغلقًا"
+      ],
+      "answer": 0,
+      "explanation": "أي ميل بسيط في جلوس قاعدة اللمبة يزيح الفتيل عن بؤرة العاكس فيشتت الضوء للأعلى ويبهر السائقين المقابلين."
+    },
+    {
+      "id": "q4",
+      "question": "ما المشكلة التي تظهر غالبًا إذا نسيت إحكام غطاء الغبار المطاطي الخلفي بعد تبديل لمبة أمامية؟",
+      "options": [
+        "تفرغ البطارية فورًا أثناء القيادة",
+        "يتوقف المقود عن الالتفاف يسارًا",
+        "ينسد فلتر هواء المحرك",
+        "تدخل الرطوبة والغبار إلى داخل الفانوس مسببة تكثيفًا كثيفًا على العدسة وتآكل العاكس أو التلامسات الكهربائية"
+      ],
+      "answer": 3,
+      "explanation": "يعزل الغطاء المطاطي الخلفي الفانوس عن رذاذ الطريق والرطوبة، وتركه مرتخيًا يسبب ضبابًا داخليًا وتآكلًا كهربائيًا."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يجب دائمًا تركيب لمبة بديلة بنفس رمز الكتيّب الدقيق بدل لمبة غير معتمدة أعلى استطاعة؟",
+      "options": [
+        "لأن اللمبات الأعلى استطاعة تومض دائمًا عند الكبح",
+        "لأن اللمبات غير المعتمدة تسحب تيارًا وحرارة زائدة قد تذيب العواكس البلاستيكية والفيش وتسبب إبهارًا غير قانوني",
+        "لأن رموز الكتيّب تشير فقط إلى لون الزجاج",
+        "لأن اللمبات الأعلى لا تناسب علبة الفيوزات"
+      ],
+      "answer": 1,
+      "explanation": "صُممت الفوانيس والأسلاك والفيوزات بدقة للاستطاعة المعتمدة في كتيّب المالك، وتجاوزها يهدد بإذابة القطع وإبهار الآخرين."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
new file mode 100644
index 0000000..eb4ac15
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
@@ -0,0 +1,176 @@
+{
+  "minutes": 14,
+  "recap": "In earlier lessons, you learned how to perform a complete walk-around check of exterior lights and how to verify a lighting fuse before assuming a bulb or circuit has failed. You also saw how to look up exact specifications in the owner manual rather than guessing. Now you will learn how to replace accessible exterior bulbs cleanly, protect delicate halogen glass, and recognise modern high-voltage or sealed headlight assemblies that belong in a workshop.",
+  "objectiveBlocks": [0, 1],
+  "intro": "A burnt-out headlight or brake lamp reduces night visibility immediately and attracts roadside penalties. On many cars, swapping an ordinary halogen headlight bulb or rear tail bulb is a straightforward ten-minute job—provided you follow a few clean rules so the new bulb does not fail early and the headlight housing stays watertight. At the same time, modern vehicles increasingly fit sealed LED units or high-voltage discharge lamps that require specialist service.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Replacing accessible exterior bulbs cleanly without damaging halogen glass",
+      "body": "Before opening a lamp housing, verify the lighting fuse is intact and look up the exact bulb code in your owner manual—never fit an unapproved higher-power bulb that melts reflectors or plugs. Switch the ignition and lights off and wait until hot bulbs cool.\n\nFollow the manual to remove the rear rubber dust boot behind a headlight or open the interior boot flap behind a tail cluster. Press the connector latch gently to unplug, release the retaining clip or twist socket, and withdraw the old bulb straight out.\n\nHold a new halogen bulb ONLY by its base—NEVER touch the quartz glass with bare fingers, because skin oils create hot spots that cause premature failure (wipe accidental smudges with isopropyl alcohol and let dry). Align the locating notch squarely so beam aim stays safe, refit the rubber weather boot tightly against moisture, and test the lights."
+    },
+    {
+      "type": "text",
+      "heading": "Distinguishing owner-serviceable bulbs from sealed LED and HID units",
+      "body": "Not every modern headlight has user-replaceable bulbs. Standard halogen bulbs and glass rear filament bulbs are owner-serviceable (replacing aged headlights in pairs keeps brightness even).\n\nBy contrast, High-Intensity Discharge (HID or Xenon) headlights use a high-voltage igniter and ballast capable of lethal electric shock even briefly after switching off—marked by yellow lightning warnings on the housing. Owner manuals explicitly restrict HID/Xenon replacement to trained technicians. Similarly, sealed factory LED headlight assemblies integrate non-serviceable electronics requiring workshop diagnosis and approved module replacement.\n\nCloudy, yellowed plastic lenses also cut night light output sharply. Wash lenses gently with car soap and microfibre cloths, and have heavily oxidised lenses restored professionally with UV protection so beams shine cleanly without dazzling oncoming traffic."
+    },
+    {
+      "type": "diagram",
+      "heading": "Three headlight technologies and owner service boundaries",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "halogen", "label": "Standard halogen bulb", "shape": "cylinder", "note": "Owner serviceable; never touch quartz glass" },
+          { "id": "filament", "label": "Rear/indicator glass bulb", "shape": "cylinder", "note": "Match exact handbook code and base pins" },
+          { "id": "hid", "label": "HID / Xenon discharge lamp", "shape": "box", "note": "High-voltage warning label; workshop only" },
+          { "id": "led", "label": "Sealed factory LED unit", "shape": "plate", "note": "Integrated electronics; specialist diagnosis" }
+        ],
+        "notes": {
+          "halogen": "Refit rear rubber dust seal squarely.",
+          "filament": "Check connector pins for moisture or rust.",
+          "hid": "Severe shock hazard from igniter ballast.",
+          "led": "Check fuse first; do not pry sealed housing."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Clean steps to replace an owner-serviceable exterior bulb",
+      "items": [
+        "Switch off the ignition and lights, wait until the lamp cools completely, and confirm the bulb type and access instructions in the owner manual (verifying it is not HID or sealed LED).",
+        "Remove the rear rubber weather boot or interior boot trim flap cleanly, keeping track of any plastic clips.",
+        "Press the connector latch to unplug the wiring harness gently, release the bulb clip or twist socket, and inspect the old bulb and socket for melted plastic or corrosion.",
+        "Hold the exact handbook-matched replacement bulb by its base only (wearing clean nitrile gloves), seat its alignment notch squarely, lock the clip, and reconnect the plug firmly.",
+        "Press the weatherproof rubber dust cover tightly back into place so moisture cannot enter, switch the lights on to confirm correct beam alignment and brightness, and verify the dashboard warning clears."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Checking the owner manual first to confirm whether your headlights are halogen, HID/Xenon, or sealed LED.",
+        "Wearing clean nitrile gloves and holding a halogen bulb strictly by its base so skin oils never touch the glass.",
+        "Matching the exact handbook bulb code and refitting the rear rubber dust boot cleanly to stop condensation.",
+        "Checking that a headlight beam shines evenly on a flat wall afterward so a crooked bulb does not dazzle oncoming drivers."
+      ],
+      "bad": [
+        "Opening a headlight housing marked with a yellow high-voltage HID/Xenon shock symbol.",
+        "Handling a new halogen bulb by the glass with bare oily fingers.",
+        "Installing an unapproved higher-power bulb that melts wiring connectors and blinds other road users.",
+        "Leaving the rear rubber dust cap off after changing a bulb, letting rainwater fog the inside of the lens."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never open or service HID/Xenon discharge headlights—their igniters generate dangerous high voltage capable of causing lethal electric shock, even briefly after switching off. Always switch lights off and let hot halogen bulbs cool before touching them, and never fit illegal unapproved bulbs into halogen housings where beam glare endangers oncoming drivers."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Halogen bulb",
+          "original": "Quartz halogen headlight bulb",
+          "meaning": "A replaceable incandescent headlight bulb with a small quartz glass envelope that runs very hot and must stay completely free of skin oils."
+        },
+        {
+          "term": "HID / Xenon lamp",
+          "original": "High-Intensity Discharge headlight",
+          "meaning": "A gas-discharge headlight powered by a high-voltage ballast carrying a shock warning; strictly for trained workshop service."
+        },
+        {
+          "term": "Dust boot",
+          "original": "Headlight rubber weather cover",
+          "meaning": "The circular rubber or plastic cap sealing the rear of a headlight assembly to keep moisture and dust out of the reflector."
+        },
+        {
+          "term": "Beam alignment",
+          "original": "Headlight aim / cut-off line",
+          "meaning": "The angled light projection designed to illuminate the road ahead without shining upward into oncoming drivers' eyes."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Always consult the owner manual first to identify your exact bulb codes and confirm whether your headlights are halogen, HID/Xenon, or sealed LED.",
+    "Never touch a halogen bulb's quartz glass with bare fingers; skin oils cause hot spots and early failure.",
+    "Seat every bulb's locating notch squarely and reseal the rear dust cover tightly to prevent condensation and misaligned glare.",
+    "Leave high-voltage HID/Xenon assemblies and sealed LED modules strictly to qualified technicians."
+  ],
+  "exercise": {
+    "title": "Verify your vehicle's lighting technology and bulb chart",
+    "steps": [
+      "Open your vehicle's owner manual to the Exterior Bulbs section and identify whether your headlights are halogen, HID/Xenon, or sealed LED.",
+      "Copy the exact factory bulb codes for your dipped beam, front indicator, rear tail/brake lamp, and registration-plate lamp into your vehicle reference card.",
+      "With the ignition off and engine cold, visually inspect the rear of one accessible headlight housing under the bonnet and the inner boot flap behind one rear tail cluster—without unplugging anything.",
+      "Check the outside plastic headlight lenses in daylight for hazing, yellowing, cracks, or trapped water droplets, and note whether any bulb or lens care is needed."
+    ],
+    "doneWhen": "You know your car's exact headlight technology, have recorded every owner-serviceable bulb code from the handbook, and inspected your lenses for cloudiness or moisture.",
+    "safety": [
+      "Keep lights and ignition switched off and confirm the engine bay is cool before looking behind headlight housings.",
+      "If you see a yellow high-voltage lightning symbol on the headlight housing, observe only and never open its rear cover.",
+      "Do not force brittle plastic trim clips inside the boot during this visual orientation check."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why should you NEVER touch the clear quartz glass of a new halogen headlight bulb with bare fingers?",
+      "options": [
+        "Because halogen glass is sticky and glues itself to skin",
+        "Because skin oils leave a residue that creates an intense hot spot when the bulb heats up, causing premature bulb failure",
+        "Because touching the glass reverses the headlight beam from white to amber",
+        "Because bare fingers blow the interior fuse immediately"
+      ],
+      "answer": 1,
+      "explanation": "Halogen bulbs operate at extremely high glass temperatures; oil from fingerprints cooks onto the quartz surface, creating uneven heating that weakens the glass and shortens bulb life."
+    },
+    {
+      "id": "q2",
+      "question": "When checking behind your vehicle's headlight under the bonnet, you spot a yellow lightning-bolt warning label indicating an HID/Xenon discharge lamp. What should you do?",
+      "options": [
+        "Twist the back cover off quickly while wearing cotton gloves",
+        "Spray water around the seal to discharge any electricity",
+        "Leave the unit closed and have a qualified technician service it because HID igniters carry a dangerous high-voltage shock hazard",
+        "Replace it with any ordinary halogen bulb from a petrol station"
+      ],
+      "answer": 2,
+      "explanation": "HID/Xenon ballasts generate lethal starting voltages and must be serviced only by trained technicians following manufacturer isolation rules."
+    },
+    {
+      "id": "q3",
+      "question": "After replacing an accessible halogen headlight bulb, you notice that night illumination looks crooked and oncoming drivers flash their lights at you. What is a common installation error to check first?",
+      "options": [
+        "The bulb base locating tab was seated slightly crooked inside the holder instead of sitting flat in its notch",
+        "The tyre pressures were checked while cold",
+        "The windscreen washer tank is full",
+        "The glovebox door was left closed"
+      ],
+      "answer": 0,
+      "explanation": "A bulb seated even slightly off its alignment notch shifts the filament out of the reflector's focal point, scattering glare upward into oncoming traffic."
+    },
+    {
+      "id": "q4",
+      "question": "What problem usually develops if you forget to refit the rubber rear dust boot tightly after changing a headlight bulb?",
+      "options": [
+        "The battery drains instantly while driving",
+        "The steering wheel stops turning left",
+        "The engine air filter gets blocked",
+        "Moisture and dust enter the headlight assembly, causing heavy condensation inside the lens and corroded reflector or plug contacts"
+      ],
+      "answer": 3,
+      "explanation": "The rear rubber boot keeps road spray and damp air out of the lamp body; leaving it loose quickly leads to fogged lenses and electrical corrosion."
+    },
+    {
+      "id": "q5",
+      "question": "Why should you always fit a replacement bulb with the exact handbook code rather than an unapproved higher-power bulb?",
+      "options": [
+        "Because higher-power bulbs always flicker when braking",
+        "Because unapproved higher-power bulbs draw excess heat and current that can melt plastic reflectors, overheat wiring plugs, and create illegal glare",
+        "Because handbook codes only refer to glass colour",
+        "Because higher-power bulbs cannot fit inside any fuse box"
+      ],
+      "answer": 1,
+      "explanation": "Headlight housings, wiring harnesses, and fuses are engineered specifically for the approved bulb rating in the owner manual."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
new file mode 100644
index 0000000..06c8c11
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
@@ -0,0 +1,184 @@
+{
+  "minutes": 15,
+  "recap": "في درسي البطارية والفيوزات تعلّمت كيف تنطلق الطاقة الكهربائية منخفضة الجهد من القطب الموجب عبر الفيوزات والمرحلات لتغذية المصابيح والمحركات والحساسات حول السيارة. ولا تعمل الكهرباء إلا حين تكمل دائرة مغلقة عائدة إلى القطب السالب. والآن سترى كيف يشكّل هيكل السيارة المعدني مسار العودة هذا، ولماذا تسبب وصلات التأريض الضعيفة أغرب أعطال السيارات.",
+  "objectiveBlocks": [0, 1],
+  "intro": "إذا فتحت غطاء المحرك وتتبعت الأسلاك المتجهة إلى مصباح أو بوق فقد تلاحظ سلك تغذية ملونًا واحدًا فقط—فأين سلك العودة إلى البطارية؟ تعتمد معظم السيارات على هيكلها الفولاذي وكتلة المحرك كمسار عودة سالب مشترك يُعرف بتأريض الهيكل. وحين يصدأ كابل التأريض أو يرتخي، تعجز حتى بطارية جديدة وفيوزات سليمة عن تقديم طاقة مستقرة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "كيف يعمل الهيكل المعدني للسيارة كمسار عودة نحو البطارية",
+      "body": "لكي يعمل أي مكوّن كهربائي—مثل مصباح أمامي أو بادئ تشغيل أو مروحة مقصورة—يجب أن يتدفق التيار من القطب الموجب (+) للبطارية، عبر فيوز ومفتاح أو مرحّل، ليمر بالمكوّن ثم يعود دون انقطاع إلى القطب السالب (-) للبطارية. ولو مدّت الشركات سلكين نحاسيين معزولين كاملين من البطارية إلى كل لمبة ومحرك وحساس لامتلأت السيارة بضفائر ثقيلة ومكلفة.\n\nوبدلًا من ذلك يعتمد مهندسو السيارات تصميم تأريض الهيكل. إذ يمتد كابل سالب سميك من القطب السالب للبطارية ويُربط مباشرة بمعدن نظيف مكشوف في هيكل السيارة، ويربط شريط نحاسي مجدول أو كابل سميك آخر بين هيكل السيارة وكتلة المحرك المعدنية لأن قواعد المحرك المطاطية تعزل المحرك كهربائيًا عن الهيكل. وبذلك يتحول كامل الهيكل الفولاذي والمحرك إلى موصل عودة مشترك ضخم.\n\nوعليه لا يحتاج المصباح الخلفي سوى سلك تغذية موجب قادم من علبة الفيوزات وسلك تأريض أسود أو بني قصير مربوط بمسمار تأريض نظيف بجانب الفانوس الخلفي، ليعود التيار بسلاسة عبر معدن الهيكل إلى القطب السالب للبطارية ما دامت كل وصلة معدنية نظيفة ومشدودة."
+    },
+    {
+      "type": "text",
+      "heading": "رصد نقاط التأريض المتآكلة أو المرتخية أو المطلية التي تسبب أعطالًا غريبة",
+      "body": "لأن نقاط التأريض تُربط مباشرة بفولاذ الهيكل أسفل غطاء المحرك وخلف المصابيح وقرب قاعدة البطارية وفي زوايا الصندوق الخلفي، فهي تتعرض للرطوبة وأملاح الطرق والاهتزاز وأحيانًا لطلاء ورش السمكرة. ويولّد برغي تأريض واحد صدئ أو مرتخٍ مقاومة كهربائية عالية على مسار العودة تشبه خرطوم ماء مثنيًا يخنق التدفق.\n\nوتنتج وصلات التأريض السيئة أعراضًا مميزة كثيرًا ما تخدع المبتدئين فيشترون قطعًا مكلفة بلا داعٍ. ومن أشهر العلامات اضطراب الأنوار الخلفية: حين تضغط المكابح أو تشغّل الإشارة تضيء اللمبات المجاورة بخفوت أو تومض معًا بإيقاع غريب لأن الكهرباء تتسلل عكسيًا عبر فتائل اللمبات المجاورة بحثًا عن طريق بديل للتأريض. وتشمل العلامات الشائعة الأخرى بطء دوران بادئ التشغيل رغم سلامة البطارية (وغالبًا بسبب شريط تأريض محرك متآكل أخضر أو متنسّل)، وخفوت أو رعشة المصابيح الأمامية، وتخبط عدادات اللوحة، أو تعطل عدة ملحقات في الزاوية نفسها.\n\nأثناء الفحص البصري البارد أسفل الغطاء افحص القطب السالب للبطارية وبرغي تأريض الهيكل الرئيسي وشريط تأريض المحرك المجدول بحثًا عن أكسدة خضراء أو قشور بيضاء أو خيوط مقطوعة أو براغٍ مرتخية أو طلاء حديث سميك غطّى حلقة التأريض بعد إصلاح هيكل. وانتبه لعدم العبث أبدًا بمسامير تأريض الوسائد الصفراء أو أشرطة تأريض الجهد العالي البرتقالية في السيارات الهجينة."
+    },
+    {
+      "type": "diagram",
+      "heading": "الحلقة الكاملة للتغذية الكهربائية وتأريض الهيكل في السيارة",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "pos", "label": "القطب الموجب (+) للبطارية", "kind": "source" },
+          { "id": "fuse", "label": "الفيوز والمفتاح والمرحّل", "kind": "control" },
+          { "id": "load", "label": "المصباح أو بادئ التشغيل", "kind": "part" },
+          { "id": "chassis", "label": "تأريض الهيكل والمحرك النظيف", "kind": "part" },
+          { "id": "neg", "label": "القطب السالب (-) للبطارية", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "pos", "to": "fuse", "label": "سلك تغذية", "kind": "power" },
+          { "from": "fuse", "to": "load", "label": "تغذية متحكم بها", "kind": "power" },
+          { "from": "load", "to": "chassis", "label": "مسمار التأريض", "kind": "power" },
+          { "from": "chassis", "to": "neg", "label": "كابل التأريض", "kind": "power" }
+        ],
+        "notes": {
+          "pos": "بداية الدائرة منخفضة الجهد.",
+          "fuse": "يحمي السلك الموجب من القصر الكهربائي.",
+          "load": "يحتاج تغذية نظيفة وتأريضًا نظيفًا معًا.",
+          "chassis": "الصدأ والارتخاء والطلاء تخنق مرور التيار.",
+          "neg": "يغلق الحلقة الكهربائية بالكامل."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "ترتيب الفحص البصري الآمن لكابلات تأريض البطارية والمحرك",
+      "items": [
+        "أوقف السيارة على أرض مستوية، وأغلق الإشعال، وانزع المفتاح، وانتظر حتى تبرد حجرة المحرك تمامًا.",
+        "ارتدِ النظارات الواقية وانزع المجوهرات المعدنية، وحدد أولًا موقع القطب السالب (-) للبطارية.",
+        "تتبع الكابل السالب السميك من قطب البطارية إلى نقطة ربطه بالبرغي على الرفرف الداخلي أو الهيكل، وتفقد وجود صدأ أو قشور خضراء أو ارتخاء.",
+        "حدّد موقع شريط التأريض النحاسي المجدول أو الكابل الأسود السميك الذي يصل كتلة المحرك بالهيكل، وافحصه من الخيوط المقطوعة أو تلوث الزيت أو التآكل الأخضر.",
+        "دوّن أي نقاط تأريض متآكلة أو مرتخية أو أعراض تداخل أنوار بوضوح، واستعن بكهربائي سيارات عند وجود أعطال معقدة أو قرب ضفائر حساسة."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "فحص أشرطة تأريض البطارية والمحرك الرئيسية كلما تباطأ دوران بادئ التشغيل أو تصرفت الأنوار بغرابة.",
+        "ضمان تلامس معدني نظيف خالٍ من الطلاء عند حلقات التأريض مع حمايتها لاحقًا بعد الشد بطبقة واقية خفيفة.",
+        "فصل الكابل السالب أولًا وإعادة توصيله أخيرًا فقط عندما يتطلب إجراء ورشة عزل البطارية بعد مراجعة ملاحظات الكتيّب.",
+        "تمييز الوميض المتداخل الغريب للمصابيح الخلفية كعلامة كلاسيكية لضعف تأريض الفانوس الخلفي."
+      ],
+      "bad": [
+        "تبديل بادئ تشغيل أو مولد أو بطارية دون فحص شريط تأريض محرك شديد التآكل.",
+        "ربط حلقة تأريض مباشرة فوق طلاء هيكل حديث سميك يعزل التلامس المعدني.",
+        "العبث بمسامير تأريض الوسائد الهوائية الصفراء أو أشرطة تأريض الجهد العالي البرتقالية.",
+        "الظن بأن الكهرباء تحتاج فيوزًا موجبًا سليمًا فقط وتجاهل مسار العودة إلى القطب السالب."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تفصل كابلات البطارية عشوائيًا في السيارات الحديثة دون مراجعة كتيّب المالك أولًا، إذ تتطلب بعض الطرازات أوقات انتظار لخمول الحواسيب أو إجراءات خاصة، كما تفرض السيارات الهجينة قواعد عزل صارمة. وابتعد تمامًا عن الكابلات البرتقالية عالية الجهد والأسلاك الصفراء للوسائد، ولا تدع مفتاحًا معدنيًا يصل القطب الموجب بالهيكل المعدني أبدًا."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "تأريض الهيكل",
+          "original": "Chassis ground / Earth return",
+          "meaning": "استخدام هيكل السيارة الفولاذي وكتلة المحرك كمسار عودة كهربائي مشترك نحو القطب السالب للبطارية."
+        },
+        {
+          "term": "شريط تأريض المحرك",
+          "original": "Engine-to-body braided ground strap",
+          "meaning": "شريط نحاسي مجدول مرن أو كابل سميك يتجاوز قواعد المحرك المطاطية لمرور تيارات التشغيل والشحن بسلاسة."
+        },
+        {
+          "term": "مسمار التأريض",
+          "original": "Body earthing / grounding point",
+          "meaning": "مسمار معدني ملحوم بالهيكل تُربط عليه حلقات أسلاك التأريض السوداء أو البنية بتلامس معدني مباشر."
+        },
+        {
+          "term": "المقاومة الكهربائية",
+          "original": "Electrical resistance",
+          "meaning": "إعاقة مرور التيار الكهربائي الناتجة عن الصدأ أو ارتخاء البراغي أو تقطع الأسلاك فتضعف الإنارة وعزم المحركات."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تحتاج كل دائرة كهربائية في السيارة إلى حلقة مكتملة: تغذية موجبة عبر الفيوز والمفتاح، ومسار عودة نظيف عبر الهيكل المعدني إلى سالب البطارية.",
+    "لأن القواعد المطاطية تعزل المحرك، يربط شريط تأريض مخصص كتلة المحرك بهيكل السيارة لنقل تيارات بادئ التشغيل والمولد.",
+    "تسبب وصلات التأريض الصدئة أو المقطوعة أو المطلية خفوتًا بالأنوار وتداخلًا بالمصابيح الخلفية وبطئًا بالتشغيل وأعطالًا محيرة.",
+    "افحص أشرطة تأريض البطارية والمحرك المرئية على سيارة باردة مع الابتعاد التام عن أسلاك الوسائد الصفراء وكابلات الهجين البرتقالية."
+  ],
+  "exercise": {
+    "title": "تتبع الكابل السالب للبطارية ونقاط تأريض الهيكل",
+    "steps": [
+      "أوقف سيارة باردة تمامًا على أرض مستوية، وانزع المفتاح، واخلع المجوهرات المعدنية، وافتح غطاء المحرك بأمان.",
+      "حدّد القطب السالب (-) للبطارية (أو مسمار التأريض أسفل الغطاء إذا كانت البطارية في الصندوق) وتتبع كابله السميك بصريًا حتى نقطة ربطه بهيكل السيارة.",
+      "سلّط مصباحًا ساطعًا على الرفارف الداخلية قرب المصابيح الأمامية ومحيط قواعد المحرك لرصد مسمار تأريض واحد على الأقل وشريط تأريض المحرك بالهيكل.",
+      "دوّن حالة كل نقطة تأريض مرئية (نظيفة ومشدودة، مغبّرة، أو بها تآكل أخضر أو أبيض) في دفتر صيانتك دون فك أي برغي."
+    ],
+    "doneWhen": "تكون قد تتبعت بصريًا مسار العودة السالب من البطارية إلى الهيكل وكتلة المحرك ووثّقت الحالة الظاهرة لكل نقطة تأريض.",
+    "safety": [
+      "أبقِ جميع الأدوات المعدنية بعيدة عن البطارية ولا تفك أي براغي تأريض أو مشابك بطارية خلال هذا الفحص البصري.",
+      "تأكد من إطفاء المحرك وبرودته تمامًا قبل تسليط المصباح قرب قواعد المحرك أو السيور.",
+      "لا تلمس أبدًا موصلات الوسائد الهوائية الصفراء أو الكابلات البرتقالية عالية الجهد وأشرطة التأريض الهجينة."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا تحتاج السيارة إلى شريط تأريض سميك ومجدول بين كتلة المحرك المعدنية وهيكل السيارة المعدني؟",
+      "options": [
+        "لتعليق المحرك في الهواء إذا انكسر أحد براغيه",
+        "لأن قواعد المحرك المطاطية تعزل المحرك كهربائيًا عن الهيكل، فتحتاج تيارات بادئ التشغيل والمولد إلى جسر عودة موثوق",
+        "لإعادة سائل التبريد إلى المبرد الأمامي",
+        "لإبقاء قفل غطاء المحرك مغلقًا على الطريق السريع"
+      ],
+      "answer": 1,
+      "explanation": "تمتص القواعد المطاطية الاهتزازات لكنها لا توصل الكهرباء؛ لذا يؤمّن شريط تأريض المحرك مسار العودة للتيارات العالية."
+    },
+    {
+      "id": "q2",
+      "question": "عند الضغط على دواسة المكابح وتشغيل الإشارة اليمنى يضعف ضوء المكابح الأيمن ويومض ضوء الرجوع بخفوت بالتزامن معه. ما السبب الأكثر شيوعًا؟",
+      "options": [
+        "قرب نفاد الوقود من الخزان",
+        "ارتفاع ضغط الإطار الخلفي الأيمن",
+        "تآكل أو ارتخاء وصلة تأريض الفانوس الخلفي الأيمن مما يجبر تيار العودة على المرور عبر فتائل اللمبات المجاورة",
+        "انسداد فلتر هواء المحرك"
+      ],
+      "answer": 2,
+      "explanation": "عندما يفقد الفانوس الخلفي تأريضه النظيف تبحث الكهرباء عن مسار بديل عكسي عبر اللمبات المجاورة مسببة وميضًا متداخلًا غريبًا."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا قد يؤدي رش طلاء سميك جديد فوق نقطة تأريض بالهيكل أثناء أعمال السمكرة إلى تعطل ملحقات كهربائية؟",
+      "options": [
+        "لأن الطلاء يعمل كعازل كهربائي يمنع التلامس المعدني المباشر اللازم لعودة التيار إلى البطارية",
+        "لأن الطلاء يذيب الأسلاك النحاسية فورًا",
+        "لأن الطلاء يعكس قطبية البطارية",
+        "لأن الطلاء يحوّل الفيوزات إلى مرحلات"
+      ],
+      "answer": 0,
+      "explanation": "تعتمد مسامير التأريض على تلامس معدن نظيف مع معدن؛ ووجود طلاء سميك بين الحلقة والهيكل يخلق مقاومة عالية أو يقطع الدائرة."
+    },
+    {
+      "id": "q4",
+      "question": "يدور بادئ التشغيل ببطء شديد رغم أن الورشة أكدت أن البطارية جديدة ومشحونة بالكامل. ما الفحص البصري المنطقي قبل شراء بادئ تشغيل جديد؟",
+      "options": [
+        "فحص اتجاه فوهات غسيل الزجاج الأمامي",
+        "تفقد سهم اتجاه فلتر هواء المقصورة",
+        "قياس عمق مداس الإطار الاحتياطي",
+        "فحص مشابك البطارية وشريط تأريض المحرك بالهيكل بحثًا عن ارتخاء أو تآكل أخضر أو خيوط مقطوعة"
+      ],
+      "answer": 3,
+      "explanation": "يسحب بادئ التشغيل تيارًا عاليًا جدًا؛ وأي مشبك متآكل أو شريط تأريض مقطوع يخنق التيار فيبدو العطل وكأنه بطارية ضعيفة أو بادئ تشغيل تالف."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يولّد تلامس مفتاح معدني بين القطب الموجب (+) للبطارية والرفرف المعدني غير المطلي شرارة عنيفة فورية؟",
+      "options": [
+        "لأن الرفرف المعدني يختزن كهرباء ساكنة من الإطارات",
+        "لأن كامل الهيكل المعدني للسيارة متصل مباشرة بالقطب السالب (-) للبطارية، فيحدث قصر كهربائي مباشر على البطارية",
+        "لأن المفاتيح المعدنية ممغنطة بطبيعتها",
+        "لأن مروحة المبرد تعمل عند لمس الرفرف"
+      ],
+      "answer": 1,
+      "explanation": "مع نظام تأريض الهيكل يصبح كل سطح فولاذي مكشوف في السيارة هو القطب السالب للبطارية، لذا فإن وصله بالموجب يحدث قصرًا مباشرًا."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
new file mode 100644
index 0000000..d133c1a
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
@@ -0,0 +1,184 @@
+{
+  "minutes": 15,
+  "recap": "In the battery care and fuses lessons, you learned how low-voltage electrical power leaves the positive battery post, passes through protective fuses and relays, and feeds lamps, motors, and sensors around the car. Electricity only works when it can complete a closed loop back to the negative terminal. Now you will see how the car's metal body forms that return highway—and why poor earth connections cause some of the strangest faults in automotive repair.",
+  "objectiveBlocks": [0, 1],
+  "intro": "Open the bonnet and trace the thick wires running to a headlight or horn and you might notice only a single coloured feed wire reaching some components—where is the return wire back to the battery? Almost every vehicle uses its own steel chassis and engine block as the shared negative return path, called chassis ground or earth. When an earth strap rusts or loosens, even a brand-new battery and fresh fuses cannot deliver steady power.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "How the vehicle metal body acts as the return path to the battery",
+      "body": "For any lamp, starter motor, or sensor to work, current must flow from the battery's positive (+) terminal through a fuse and switch, pass through the component, and return uninterrupted to the battery's negative (-) terminal. Running two full-length copper wires to every accessory would add massive weight and cost.\n\nInstead, vehicles use chassis earth (chassis ground). A thick negative battery cable bolts directly to bare steel on the body shell, and a heavy braided copper earth strap links the body to the engine block (bridging across insulating rubber engine mounts). That turns the steel body and engine into one shared return highway, so a rear tail light only needs a positive supply wire and a short earth wire bolted to a clean body stud beside the cluster."
+    },
+    {
+      "type": "text",
+      "heading": "Spotting corroded, loose, or painted earth points that cause strange faults",
+      "body": "Because earth studs bolt to body steel exposed to rain, road salt, vibration, and body-shop paint, a single rusty or loose bolt adds high resistance that chokes current like a kinked hose.\n\nPoor earth connections create classic baffling clues: 'disco' rear lighting where pressing the brakes makes neighbouring lamps dim or blink oddly as current sneaks backward through adjacent filaments; slow starter cranking despite a healthy battery (often a green, frayed engine earth strap); flickering headlights; or multiple accessories failing on one corner.\n\nOn a cold engine, visually inspect the negative battery clamp, main body earth bolt, and braided engine earth strap for green oxidation, fray, looseness, or thick paint sprayed over an eyelet—while leaving yellow SRS earthing studs and orange hybrid bonding straps completely untouched."
+    },
+    {
+      "type": "diagram",
+      "heading": "Complete automotive power feed and chassis earth loop",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "pos", "label": "Battery positive (+) post", "kind": "source" },
+          { "id": "fuse", "label": "Fuse, switch, and relay", "kind": "control" },
+          { "id": "load", "label": "Lamp, starter, or sensor", "kind": "part" },
+          { "id": "chassis", "label": "Clean body and engine earth", "kind": "part" },
+          { "id": "neg", "label": "Battery negative (-) post", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "pos", "to": "fuse", "label": "Feed wire", "kind": "power" },
+          { "from": "fuse", "to": "load", "label": "Switched feed", "kind": "power" },
+          { "from": "load", "to": "chassis", "label": "Earth stud", "kind": "power" },
+          { "from": "chassis", "to": "neg", "label": "Earth strap", "kind": "power" }
+        ],
+        "notes": {
+          "pos": "Start of the low-voltage circuit.",
+          "fuse": "Protects the positive wire from shorts.",
+          "load": "Needs both clean feed AND clean earth.",
+          "chassis": "Rust, loose bolts, or paint choke current.",
+          "neg": "Completes the closed electrical loop."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Safe visual inspection order for main battery and engine earth straps",
+      "items": [
+        "Park on flat ground, switch off the ignition, remove the key, and wait until the engine bay is completely cold.",
+        "Wear safety glasses, remove metal jewellery, and locate the battery's negative (-) terminal first.",
+        "Follow the thick negative cable from the battery post to its bolted attachment point on the inner wing or body frame, inspecting for rust, green crust, or looseness.",
+        "Locate the braided copper or heavy black earth strap linking the metal engine block to the car body, checking for frayed broken strands, oil soaking, or green corrosion.",
+        "Record any corroded or loose earth points (or weird shared-light symptoms) clearly; if cleaning a simple non-SRS body earth is outside your comfort or near complex harnesses, book an automotive electrician."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Checking main battery and engine earth straps whenever a car cranks slowly or lights behave strangely.",
+        "Ensuring any metal-to-metal earth lug makes clean bare-metal contact (protected lightly with dielectric or battery terminal grease AFTER tightening).",
+        "Disconnecting the negative battery cable FIRST—and reconnecting it LAST—if a workshop procedure calls for battery isolation (checking manual radio/memory notes first).",
+        "Recognising sympathetic blinking rear lights as a classic bad tail-cluster earth clue."
+      ],
+      "bad": [
+        "Replacing a starter motor, alternator, or battery without checking a heavily corroded engine earth strap.",
+        "Bolting an earth eyelet directly over thick fresh body paint, which insulates the metal contact.",
+        "Disturbing yellow SRS airbag ground bolts or orange hybrid high-voltage bonding straps.",
+        "Assuming electricity only needs a good positive fuse and ignoring the return path back to negative."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never disconnect battery cables casually on modern vehicles without reading the owner manual first—some cars require specific sleep-wait times or memory procedures, and hybrid vehicles have strict isolation rules. Stay strictly clear of bright orange high-voltage cables and yellow SRS wiring, and never let a spanner bridge the positive battery terminal to the metal chassis."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Chassis earth (ground)",
+          "original": "Chassis ground / Earth return",
+          "meaning": "Using the vehicle's steel body frame and engine block as the shared electrical return path back to the negative battery terminal."
+        },
+        {
+          "term": "Engine earth strap",
+          "original": "Engine-to-body braided ground strap",
+          "meaning": "A flexible woven copper or heavy cable bridging across rubber engine mounts so high starter and alternator currents reach the body smoothly."
+        },
+        {
+          "term": "Earth stud",
+          "original": "Body earthing / grounding point",
+          "meaning": "A threaded metal post welded to the body where multiple black or brown earth eyelets bolt tightly to bare steel."
+        },
+        {
+          "term": "Resistance",
+          "original": "Electrical resistance",
+          "meaning": "Opposition to current flow caused by rust, loose bolts, or frayed wire strands, dimming lights and robbing motors of power."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Every vehicle electrical circuit needs a complete loop: positive supply through fuse and switch to the component, and a clean earth return through the metal body back to battery negative.",
+    "Because rubber mounts isolate the engine, a dedicated braided earth strap connects the engine block to the body shell for starter and alternator currents.",
+    "Corroded, frayed, loose, or painted-over earth connections cause dim flickering lights, 'disco' rear lamps, slow cranking, and baffling multi-circuit faults.",
+    "Always inspect visible battery and engine earth straps on a cold car while staying clear of yellow SRS and orange hybrid wiring."
+  ],
+  "exercise": {
+    "title": "Trace your main battery negative and body earth points",
+    "steps": [
+      "Park a completely cold car on flat ground, remove the ignition key, remove metal jewellery, and open the bonnet securely.",
+      "Locate the negative (-) battery terminal (or under-bonnet jump earth stud if the battery sits in the boot) and follow its thick cable visually to where it bolts onto the painted metal body.",
+      "With a bright torch, scan the inner wings near the headlights and the engine mounting area to spot at least one body earth stud and the engine-to-body earth strap.",
+      "Record the condition of each visible earth point (clean and tight, dusty, or showing green/white corrosion) in your maintenance notebook without loosening any bolts."
+    ],
+    "doneWhen": "You have visually traced the negative return path from the battery to the chassis and engine block and recorded the visible condition of each earth point.",
+    "safety": [
+      "Keep all metal tools away from the battery and do not loosen any earth bolts or battery clamps during this visual inspection.",
+      "Confirm the engine is completely cold and switched off before shining a torch near engine mounts or belts.",
+      "Never touch yellow SRS connectors or orange high-voltage hybrid cables and bonding straps."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why does a car need a dedicated thick braided earth strap between the metal engine block and the metal car body?",
+      "options": [
+        "To hold the engine up if a bolt breaks",
+        "Because rubber engine mounts insulate the engine electrically from the chassis, so starter and alternator currents need a reliable return bridge",
+        "To carry engine coolant back to the radiator",
+        "To keep the bonnet latch closed at highway speed"
+      ],
+      "answer": 1,
+      "explanation": "Rubber mounts absorb vibration but do not conduct electricity; the engine earth strap completes the heavy-current return path for the starter motor and alternator."
+    },
+    {
+      "id": "q2",
+      "question": "When you press the brake pedal and signal right, the right rear brake lamp dims while the reverse lamp flickers dimly in rhythm. What is the most classic cause?",
+      "options": [
+        "The fuel tank is nearly empty",
+        "The tyre pressure is too high on the right rear wheel",
+        "A corroded or loose earth connection at the right rear light cluster is forcing return current through neighbouring bulb filaments",
+        "The engine air filter is clogged"
+      ],
+      "answer": 2,
+      "explanation": "When a shared rear lamp cluster loses its clean earth return, electricity seeks an alternate ground path backward through adjacent bulbs, causing strange dim flickering."
+    },
+    {
+      "id": "q3",
+      "question": "Why can fresh thick paint sprayed over a chassis earth point during body-shop work cause electrical accessories to fail?",
+      "options": [
+        "Paint acts as an electrical insulator, blocking clean metal-to-metal contact needed for current to return to the battery",
+        "Paint melts copper wires immediately",
+        "Paint reverses the battery polarity",
+        "Paint turns the fuses into relays"
+      ],
+      "answer": 0,
+      "explanation": "Chassis earth studs rely on clean bare metal-to-metal contact under the eyelet; thick paint between the eyelet and body steel creates high resistance or an open circuit."
+    },
+    {
+      "id": "q4",
+      "question": "A car cranks very sluggishly even though a workshop confirmed the battery itself is brand new and fully charged. Which simple visual check makes great logical sense before buying a new starter motor?",
+      "options": [
+        "Checking the windscreen washer nozzle aim",
+        "Inspecting the cabin pollen filter arrow",
+        "Measuring the spare tyre tread depth",
+        "Inspecting the battery clamps and the engine-to-body earth strap for looseness, green corrosion, or frayed broken strands"
+      ],
+      "answer": 3,
+      "explanation": "The starter draws very heavy current; a corroded clamp or frayed engine earth strap chokes that flow and mimics a dead battery or failing starter."
+    },
+    {
+      "id": "q5",
+      "question": "Why does touching a metal spanner between the battery's positive (+) terminal and the unpainted metal wing of the car create an immediate violent spark?",
+      "options": [
+        "Because the metal wing stores static electricity from tyres",
+        "Because the entire metal car body is connected directly to the battery's negative (-) terminal, creating a dead short circuit across the battery",
+        "Because spanners are naturally magnetic",
+        "Because the radiator fan switches on when metal touches the wing"
+      ],
+      "answer": 1,
+      "explanation": "With chassis earth, every bare steel surface on the car IS battery negative—so bridging positive to nearby metal shorts the battery directly."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
new file mode 100644
index 0000000..7b1dc6c
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
@@ -0,0 +1,185 @@
+{
+  "minutes": 15,
+  "recap": "في درس فحص مستوى السوائل تعلّمت فحص سائل التبريد عبر القربة شبه الشفافة على محرك بارد تمامًا ومطابقة التركيبة المصنعية الدقيقة للكتيّب. كما عرفت لماذا يعرّضك فتح غطاء تبريد ساخن لحروق شديدة. الآن ستتتبع دورة نظام التبريد بالكامل للحفاظ على حرارة مستقرة للمحرك وترصد علامات الخراطيم والترشيح وأعطال الثرموستات مبكرًا.",
+  "objectiveBlocks": [0, 1],
+  "intro": "يولّد الاحتراق الداخلي حرارة هائلة داخل كل أسطوانة تكفي لفتل رأس المحرك المصنوع من الألمنيوم أو إتلاف وجه الرأس خلال دقائق إذا لم تُصرف الحرارة بانتظام. ويحافظ نظام التبريد على المحرك فلا يسخن أكثر من اللازم ولا يبرد أكثر من اللازم، فيسخّنه سريعًا ليعمل بكفاءة نظيفة ثم يثبت حرارته في زحام الصيف. وتتبع دورته يجعل فهم أعراض ارتفاع الحرارة أسهل بكثير.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تتبع دورة سائل التبريد عبر المبرد والمضخة والثرموستات ومبادل التدفئة",
+      "body": "عند تشغيل المحرك تضخ مضخة الماء—التي تدار غالبًا بسير المحرك أو سير التوقيت أو بمحرك كهربائي في الطرازات الحديثة والهجينة—سائل التبريد باستمرار عبر قنوات مجوفة محيطة بالأسطوانات ورأس المحرك. وفي التشغيل الصباحي البارد يحتاج المحرك للوصول إلى حرارته بسرعة لينساب الزيت ويحترق الوقود بنظافة؛ وخلال هذه المرحلة يبقى صمام حساس للحرارة يُسمى الثرموستات مغلقًا، فيدور السائل في حلقة قصيرة داخل المحرك وعبر مبادل التدفئة الصغير خلف لوحة القيادة.\n\nوبمجرد بلوغ المحرك حرارته المصممة يفتح الثرموستات بسلاسة ويوجه السائل الساخن عبر خرطوم المبرد العلوي السميك إلى المبرد المثبت في مقدمة السيارة. وداخل المبرد يتوزع السائل على عشرات الأنابيب المعدنية الدقيقة المحاطة بزعانف ألمنيوم رقيقة، فيطرد تيار الهواء المار عبر الشبك الأمامي أثناء السير—أو المسحوب عبر مروحة التبريد الكهربائية عند التوقف في الزحام—الحرارة إلى الجو. ثم يعود السائل المبرّد من أسفل المبرد عبر الخرطوم السفلي إلى مضخة الماء لتتكرر الدورة.\n\nويحافظ غطاء الضغط المحكم على المبرد أو القربة الشفافة على رفع الضغط الداخلي عند السخونة، مما يرفع نقطة غليان السائل تمامًا مثل قدر الضغط المنزلي ويسمح للسائل المتمدد بالانتقال بأمان إلى القربة ثم العودة عند البرودة."
+    },
+    {
+      "type": "text",
+      "heading": "رصد انتفاخ الخراطيم وآثار التهريب وأعراض عطل الثرموستات",
+      "body": "تبدأ معظم أعطال التبريد بإشارات دقيقة يمكنك رصدها على محرك بارد تمامًا أو ملاحظتها على مؤشر الحرارة في لوحة العدادات. وتحت غطاء المحرك تفقد جوانب المبرد البلاستيكية ومشابك الخراطيم ومحيط مضخة الماء ولحام القربة بمصباح ساطع، باحثًا عن خراطيم منتفخة أو طرية أو شقوق شعرية في البلاستيك أو بقع رطبة أسفل السيارة أو آثار قشرية جافة بيضاء أو وردية أو خضراء أو برتقالية تكشف ترشيحًا بطيئًا تحت ضغط التشغيل. وانظر أيضًا عبر الشبك الأمامي للتأكد من عدم انسداد زعانف المبرد بالطين أو الأوراق أو الأكياس البلاستيكية.\n\nوتكشف أعطال الثرموستات نفسها مباشرة عبر مؤشر الحرارة وتدفئة المقصورة. فإذا علق الثرموستات مفتوحًا يندفع السائل عبر المبرد منذ لحظة التشغيل البارد؛ فيسخن المحرك ببطء شديد، ويهبط مؤشر الحرارة في المنحدرات والطرق السريعة، وتبقى تدفئة المقصورة فاترة في الشتاء، ويزيد استهلاك الوقود. وعلى العكس، إذا علق الثرموستات مغلقًا يُحبس السائل الساخن داخل المحرك؛ فيرتفع مؤشر الحرارة بسرعة نحو المنطقة الحمراء بعد الإحماء بوقت قصير، وقد يبقى خرطوم المبرد العلوي أبرد بوضوح من المحرك الساخن بينما تدور مروحة التبريد بأقصى سرعة.\n\nوإذا ارتفع مؤشر الحرارة عن الطبيعي أو أضاءت لمبة الحرارة الحمراء، فأطفئ المكيف وتوقف بأمان فورًا وأطفئ المحرك وانتظر برودته التامة قبل أي فحص أو اطلب سحبًا مختصًا لحماية رأس المحرك."
+    },
+    {
+      "type": "diagram",
+      "heading": "مسار الدورة المغلقة لسائل تبريد المحرك",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "pump", "label": "مضخة سائل التبريد", "kind": "source" },
+          { "id": "engine", "label": "كتلة ورأس المحرك", "kind": "part" },
+          { "id": "thermostat", "label": "صمام الثرموستات", "kind": "control" },
+          { "id": "radiator", "label": "المبرد الأمامي والمروحة", "kind": "outlet" },
+          { "id": "heater", "label": "مبادل تدفئة المقصورة", "kind": "part" }
+        ],
+        "edges": [
+          { "from": "pump", "to": "engine", "label": "سائل بارد", "kind": "water" },
+          { "from": "engine", "to": "thermostat", "label": "سائل ساخن", "kind": "water" },
+          { "from": "thermostat", "to": "radiator", "label": "يفتح ساخنًا", "kind": "water" },
+          { "from": "engine", "to": "heater", "label": "تدفئة المقصورة", "kind": "water" },
+          { "from": "radiator", "to": "pump", "label": "عودة مبردة", "kind": "water" }
+        ],
+        "notes": {
+          "pump": "تدوّر سائل التبريد باستمرار أثناء العمل.",
+          "engine": "يمتص الحرارة من الأسطوانات والصمامات.",
+          "thermostat": "يبقى مغلقًا باردًا ويفتح لضبط الحرارة.",
+          "radiator": "يطرد الحرارة إلى الهواء عبر الزعانف الرقيقة.",
+          "heater": "يستفيد من حرارة السائل لتدفئة هواء المقصورة."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "ترتيب الفحص الآمن لنظام التبريد على محرك بارد",
+      "items": [
+        "أوقف السيارة على أرض صلبة ومستوية، وأطفئ المحرك، وانزع مفتاح الإشعال، وانتظر حتى يبرد المحرك والمبرد والخراطيم تمامًا.",
+        "تحقق من مستوى سائل التبريد من خارج القربة الشفافة مقابل علامتي الحد الأدنى والأقصى الباردين دون فتح غطاء الضغط.",
+        "تتبع خرطومي المبرد العلوي والسفلي وخراطيم التدفئة والوصلات البلاستيكية بالمصباح بحثًا عن انتفاخات أو شقوق أو آثار قشرية ملونة.",
+        "عاين الشبك الأمامي ووجه المبرد المرئي من الخارج للتأكد من عدم انسداد تدفق الهواء بالأوراق أو الأوساخ أو انثناء الزعانف.",
+        "راجع مواصفة سائل التبريد وفترة تبديله في كتيّب المالك، واحجز فحص ضغط في الورشة إذا استمر نقص السائل أو تذبذبت الحرارة."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "فحص مستوى سائل التبريد عبر جدار القربة الشفافة فقط عندما يكون المحرك باردًا تمامًا.",
+        "مطابقة التركيبة المصنعية لسائل التبريد واستخدام ماء مقطر عند تخفيف المركّز وفق الكتيّب.",
+        "التوقف الآمن فورًا وإطفاء المحرك عند ارتفاع مؤشر الحرارة فوق الطبيعي أو إضاءة لمبة التحذير الحمراء.",
+        "إجراء فحص ضغط لنظام التبريد في الورشة كلما نقص السائل دون بقعة واضحة على الأرض."
+      ],
+      "bad": [
+        "فتح غطاء مبرد أو قربة ساخن باستخدام خرقة مما يعرضك لبخار منفجر وحروق شديدة.",
+        "استخدام ماء صنبور عادي لفترة طويلة بدل سائل التبريد المعتمد مما يسبب صدأً وتكلسًا وتجمدًا شتاءً.",
+        "سكب ماء بارد في محرك شديد السخونة مما قد يشق رأس المحرك المصنوع من الألمنيوم بالصدمة الحرارية.",
+        "تجاهل بطء إحماء المحرك أو ضعف تدفئة المقصورة شتاءً بسبب تعليق الثرموستات مفتوحًا."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تفتح غطاء المبرد أو قربة سائل التبريد أبدًا بينما المحرك ساخن أو دافئ؛ لأن الضغط المخزن يبقي السائل فوق درجة الغليان وقد يندفع بخار وسائل حارق نحو وجهك ويديك فور فتحه. وأبعد سائل التبريد تمامًا عن الأطفال والحيوانات لأن طعمه حلو وهو شديد السمّية."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "الثرموستات (منظم الحرارة)",
+          "original": "Engine coolant thermostat",
+          "meaning": "صمام يتحكم به تغير الحرارة يبقى مغلقًا لتسريع إحماء المحرك ثم يفتح لتمرير السائل الساخن إلى المبرد."
+        },
+        {
+          "term": "مبادل التدفئة (ثلاجة التدفئة)",
+          "original": "Cabin heater matrix / core",
+          "meaning": "مبرد صغير مخفي خلف لوحة القيادة يستفيد من حرارة سائل التبريد لتدفئة المقصورة وإزالة ضباب الزجاج."
+        },
+        {
+          "term": "غطاء الضغط",
+          "original": "Radiator / Expansion tank pressure cap",
+          "meaning": "غطاء إغلاق مزود بصمام نابضي يحافظ على ضغط نظام التبريد لرفع نقطة الغليان ومنع الفوران."
+        },
+        {
+          "term": "مروحة التبريد الكهربائية",
+          "original": "Electric radiator cooling fan",
+          "meaning": "مروحة خلف المبرد تعمل تلقائيًا حسب الحرارة لسحب الهواء عبر الزعانف عند بطء السير أو الوقوف."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تضخ مضخة الماء سائل التبريد عبر المحرك ومبادل التدفئة والثرموستات والمبرد الأمامي في دورة مغلقة مضغوطة.",
+    "تعليق الثرموستات مفتوحًا يبطئ الإحماء ويضعف التدفئة، بينما يسبب تعليقه مغلقًا ارتفاع حرارة سريعًا.",
+    "افحص الخراطيم والقربة والمشابك والشبك الأمامي على محرك بارد تمامًا بحثًا عن انتفاخات أو آثار ترشيح قشرية.",
+    "لا تفتح غطاء تبريد ساخنًا أبدًا، ولا تخلط تركيبات تبريد غير متوافقة، وتوقف فورًا إذا ارتفعت الحرارة فوق الطبيعي."
+  ],
+  "exercise": {
+    "title": "تتبع دورة التبريد على محرك بارد وفحص الشبك الأمامي",
+    "steps": [
+      "أوقف سيارة باردة تمامًا على أرض صلبة ومستوية مع ثبات الإطارات الأربع على الأرض، وانزع المفتاح وافتح غطاء المحرك بأمان.",
+      "حدّد موقع المبرد خلف الشبك الأمامي وقربة سائل التبريد الشفافة وخرطوم المبرد العلوي السميك وخرطومي التدفئة الأصغر المتجهين إلى المقصورة.",
+      "سلّط المصباح حول كل مشبك خرطوم ووصلة بلاستيكية مرئية للبحث عن آثار قشرية جافة أو انتفاخات أو أوراق تسد الشبك الأمامي للمبرد.",
+      "دوّن مستوى سائل التبريد البارد مقارنة بعلامات القربة، وانسخ المواصفة المصنعية الدقيقة لسائل التبريد من كتيّب المالك إلى سجل الصيانة."
+    ],
+    "doneWhen": "تستطيع تتبع المبرد والقربة والخراطيم الرئيسية وخراطيم التدفئة بصريًا على سيارتك وهي باردة، وقد وثّقت معيار سائل التبريد الرسمي من الكتيّب.",
+    "safety": [
+      "تأكد من برودة المحرك وخراطيم المبرد تمامًا باللمس قبل فتح غطاء المحرك.",
+      "أبقِ غطاء ضغط المبرد وغطاء القربة مغلقين تمامًا طوال هذا الفحص البصري.",
+      "أبقِ اليدين والملابس الفضفاضة والأدوات بعيدة عن مراوح التبريد الكهربائية حتى عندما يكون المحرك مطفأً."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يستخدم نظام تبريد المحرك ثرموستات بدل تمرير سائل التبريد مباشرة عبر المبرد منذ لحظة التشغيل البارد؟",
+      "options": [
+        "لتمكين المحرك من الإحماء سريعًا إلى حرارة التشغيل الفعالة قبل توجيه السائل الساخن للمبرد لتثبيت الحرارة",
+        "لضخ سائل التبريد نحو خزان ماء المساحات",
+        "لإبقاء المبرد فارغًا تمامًا أثناء القيادة على الطرق السريعة",
+        "لمنع مدفأة المقصورة من التسخين نهائيًا"
+      ],
+      "answer": 0,
+      "explanation": "إغلاق الثرموستات باردًا يسرّع إحماء المحرك لاحتراق أنظف وتآكل أقل، ثم يفتح ليحافظ على حرارة تشغيل مستقرة."
+    },
+    {
+      "id": "q2",
+      "question": "في الصباحات الباردة تستغرق سيارتك وقتًا طويلًا جدًا لتسخن، ويهبط مؤشر الحرارة في المنحدرات، وتنفخ المدفأة هواءً فاترًا فقط. ما السبب الكلاسيكي لذلك؟",
+      "options": [
+        "زيادة مستوى سائل المكابح في الخزان",
+        "تعليق الثرموستات مفتوحًا مما يسمح بمرور السائل عبر المبرد باستمرار حتى قبل إحماء المحرك",
+        "طلاء الشبك الأمامي بلون غير مناسب",
+        "ارتخاء مثبّت البطارية المعدني"
+      ],
+      "answer": 1,
+      "explanation": "الثرموستات العالق مفتوحًا يبرد المحرك باستمرار فوق اللازم فيمنع الإحماء الطبيعي ويحرم مبادل التدفئة من السائل الساخن."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا يؤدي غطاء الضغط المحكم على المبرد أو القربة دورًا مهمًا في منع فوران سائل التبريد؟",
+      "options": [
+        "لأنه يضيف وقودًا مباشرًا إلى سائل التبريد",
+        "لأنه يدير مضخة الماء ميكانيكيًا",
+        "لأن إبقاء الدائرة المغلقة تحت ضغط مضبوط يرفع نقطة غليان السائل فيبقى سائلًا عند درجات حرارة التشغيل المرتفعة",
+        "لأنه ينقي غبار الطريق من مدخل هواء المحرك"
+      ],
+      "answer": 2,
+      "explanation": "رفع ضغط السائل يرفع درجة غليانه؛ والغطاء الضعيف أو المشروخ يسمح بغليان السائل وفورانه مبكرًا."
+    },
+    {
+      "id": "q4",
+      "question": "أثناء السير البطيء في زحام صيفي خانق ارتفع مؤشر الحرارة فجأة قرب المنطقة الحمراء. ما التصرف الفوري الأكثر أمانًا؟",
+      "options": [
+        "مواصلة القيادة بسرعة عالية لإدخال هواء أكثر للمحرك",
+        "التوقف وفك غطاء سائل التبريد فورًا باستخدام منشفة سميكة",
+        "سكب ماء مثلج مباشرة فوق كتلة المحرك الساخنة",
+        "إطفاء المكيف والتوقف بأمان فورًا وإطفاء المحرك وتركه يبرد تمامًا قبل الفحص أو طلب السحب"
+      ],
+      "answer": 3,
+      "explanation": "التوقف الآمن والإطفاء الفوري يمنعان فتل رأس المحرك، والانتظار حتى البرودة التامة يجنبك حروق البخار المنفجر."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يجب عدم ملء نظام تبريد المحرك بماء صنبور عادي غني بالأملاح لفترات طويلة بدل سائل التبريد المعتمد؟",
+      "options": [
+        "لأن ماء الصنبور يسبب تآكلًا غير متساوٍ في الإطارات",
+        "لأن ماء الصنبور يفتقر لموانع التآكل ويرسّب الأملاح في القنوات الضيقة ويغلي أسرع وقد يتجمد ويشق كتلة المحرك شتاءً",
+        "لأن ماء الصنبور يذيب جنوط العجلات المعدنية",
+        "لأن الماء العادي يوقف دوران المروحة الكهربائية"
+      ],
+      "answer": 1,
+      "explanation": "يحمي سائل التبريد المعتمد من الصدأ الداخلي والتكلس المعدني ويرفع مقاومة الغليان والتجمد."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
new file mode 100644
index 0000000..50899d9
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
@@ -0,0 +1,185 @@
+{
+  "minutes": 15,
+  "recap": "In the fluid level checks lesson, you learned to check coolant through the translucent expansion tank on a completely cold engine and match the exact factory coolant formula. You also learned why opening a hot coolant cap risks severe scalds. Now you will trace how the entire cooling system circulates liquid to hold steady engine temperature and spot early hose, seepage, and thermostat clues.",
+  "objectiveBlocks": [0, 1],
+  "intro": "Internal combustion produces tremendous heat inside every cylinder—enough to warp an aluminium cylinder head or destroy a head gasket in minutes if heat is not carried away steadily. The cooling system keeps the engine neither too hot nor too cold, warming it briskly for clean efficiency and then holding a stable temperature in heavy summer traffic. Tracing its loop makes overheating clues far easier to understand.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Tracing coolant circulation through the radiator, pump, thermostat, and heater core",
+      "body": "A belt-driven or electric water pump pushes liquid coolant continuously through passages around the hot cylinders and cylinder head. On a cold start, a heat-sensitive valve called the thermostat stays closed so coolant circulates in a short engine bypass and through the cabin heater core, letting the engine warm up briskly.\n\nOnce warm, the thermostat opens and sends hot coolant through the upper hose to the front radiator. Inside narrow finned tubes, airflow from driving—or from the electric radiator cooling fan in traffic—carries heat away before cooled liquid returns through the lower hose to the water pump.\n\nA sealed pressure cap holds the hot circuit under pressure, raising the boiling point like a kitchen pressure cooker while the translucent expansion tank absorbs normal liquid expansion."
+    },
+    {
+      "type": "text",
+      "heading": "Spotting swollen hoses, seepage marks, and thermostat failure symptoms",
+      "body": "Most cooling troubles show early clues on a cold engine or the dashboard gauge. Shine a torch over radiator end tanks, hose clamps, the water-pump area, and expansion tank seams looking for swollen or mushy hoses, hairline cracks, puddles, or crusty white, pink, green, or orange mineral seepage trails. Also check the front grille for leaves or mud blocking airflow.\n\nThermostat faults show clearly on the gauge. Stuck OPEN, the engine warms painfully slowly, cools down on hills or highways, and blows lukewarm cabin heat. Stuck CLOSED, hot coolant stays trapped in the engine, pushing the temperature gauge rapidly toward red while the cooling fan roars.\n\nIf temperature climbs above normal or a red coolant lamp lights, turn off the A/C, pull over safely, shut off the engine, and wait until stone cold—or call recovery to protect the cylinder head."
+    },
+    {
+      "type": "diagram",
+      "heading": "Closed-loop engine coolant circulation path",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "pump", "label": "Water pump", "kind": "source" },
+          { "id": "engine", "label": "Engine block and head", "kind": "part" },
+          { "id": "thermostat", "label": "Thermostat valve", "kind": "control" },
+          { "id": "radiator", "label": "Front radiator and fan", "kind": "outlet" },
+          { "id": "heater", "label": "Cabin heater core", "kind": "part" }
+        ],
+        "edges": [
+          { "from": "pump", "to": "engine", "label": "Coolant in", "kind": "water" },
+          { "from": "engine", "to": "thermostat", "label": "Hot liquid", "kind": "water" },
+          { "from": "thermostat", "to": "radiator", "label": "Opens warm", "kind": "water" },
+          { "from": "engine", "to": "heater", "label": "Cabin warmth", "kind": "water" },
+          { "from": "radiator", "to": "pump", "label": "Cooled return", "kind": "water" }
+        ],
+        "notes": {
+          "pump": "Circulates coolant continuously when running.",
+          "engine": "Absorbs heat from cylinders and valves.",
+          "thermostat": "Stays shut cold; opens to regulate operating heat.",
+          "radiator": "Releases heat to airflow through thin fins.",
+          "heater": "Uses hot coolant to warm cabin air."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Safe cold-engine cooling system inspection order",
+      "items": [
+        "Park on flat, solid ground, switch off the engine, remove the ignition key, and wait until the engine, radiator, and hoses are completely cold.",
+        "Check the translucent expansion tank level from outside against the cold minimum and maximum markings without removing the pressure cap.",
+        "Trace the upper and lower radiator hoses, heater hoses, and plastic junctions with a torch looking for bulges, cracks, or crusty coloured seepage trails.",
+        "Inspect the front grille and visible radiator face from outside to make sure airflow is not blocked by leaves, debris, or bent fins.",
+        "Review your owner manual's exact coolant specification and change interval, and book a workshop pressure test if the level keeps dropping or temperature fluctuates abnormally."
+      ]
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Checking the coolant level through the translucent tank wall only when the engine is stone cold.",
+        "Matching exact factory coolant chemistry and using distilled water if mixing concentrate per the manual.",
+        "Pulling over promptly and shutting off the engine if the temperature gauge climbs above normal or the red warning lights up.",
+        "Having a workshop pressure-test the cooling system whenever coolant disappears without an obvious puddle."
+      ],
+      "bad": [
+        "Twisting open a hot radiator or expansion cap with a rag, risking explosive steam and severe scalds.",
+        "Running plain tap water long-term instead of proper antifreeze-coolant, causing internal rust, scale, and winter freeze cracks.",
+        "Pouring cold water into a boiling-hot engine, which can crack a hot aluminium cylinder head from thermal shock.",
+        "Ignoring a sluggish warm-up or weak winter cabin heater caused by a thermostat stuck open."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never open a radiator cap or coolant expansion cap while the engine is hot or warm—stored pressure keeps coolant above boiling and opening it can spray scalding steam and liquid across your face and hands. Keep coolant strictly away from children and pets because traditional ethylene glycol coolant tastes sweet and is highly poisonous."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Thermostat",
+          "original": "Engine coolant thermostat",
+          "meaning": "A temperature-controlled valve that stays shut for fast cold warm-up and opens to route hot coolant through the radiator."
+        },
+        {
+          "term": "Heater core",
+          "original": "Cabin heater matrix / core",
+          "meaning": "A miniature radiator tucked behind the dashboard that uses hot engine coolant to warm cabin air and demist the windscreen."
+        },
+        {
+          "term": "Pressure cap",
+          "original": "Radiator / Expansion tank pressure cap",
+          "meaning": "A spring-valved sealing cap that keeps the cooling circuit pressurised to raise the boiling point and prevent boil-over."
+        },
+        {
+          "term": "Cooling fan",
+          "original": "Electric radiator cooling fan",
+          "meaning": "A temperature-controlled fan mounted behind the radiator that pulls cooling air through the fins when the car moves slowly or idles."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "The water pump circulates coolant through the engine, heater core, thermostat, and front radiator in a closed pressurised loop.",
+    "A stuck-open thermostat causes slow warm-up and weak heating; a stuck-closed thermostat causes rapid overheating.",
+    "Inspect hoses, plastic tanks, clamps, and the front grille only when the engine is completely cold, looking for bulges or crusty seepage trails.",
+    "Never open a hot coolant cap, never mix incompatible coolant types, and stop promptly if the temperature climbs above normal."
+  ],
+  "exercise": {
+    "title": "Cold-engine cooling loop trace and grille check",
+    "steps": [
+      "Park a completely cold car on flat, solid ground with all four tyres on the ground, remove the ignition key, and open the bonnet securely.",
+      "Locate the radiator behind the front grille, the translucent coolant expansion tank, the thick upper radiator hose, and the two smaller heater hoses entering the cabin bulkhead.",
+      "Shine a torch around every visible hose clamp and plastic junction to check for dry crusty seepage marks, hose bulges, or debris blocking the front radiator grille.",
+      "Record your cold coolant level relative to the tank markings and copy the exact factory coolant specification from your owner manual into your service log."
+    ],
+    "doneWhen": "You can trace the radiator, expansion tank, main hoses, and heater hoses visually on your own cold car and have recorded the exact manual coolant standard.",
+    "safety": [
+      "Confirm the engine and radiator hoses are completely cold to the touch before opening the bonnet.",
+      "Leave the radiator and expansion tank pressure caps completely closed during this visual check.",
+      "Keep hands, loose clothing, and tools well clear of electric cooling fans even when the engine is off."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why does an engine cooling system use a thermostat instead of sending coolant straight through the radiator from the moment you start cold?",
+      "options": [
+        "To let the engine warm up briskly to its efficient operating temperature before routing hot coolant through the radiator to hold steady heat",
+        "To pump coolant into the windscreen washer tank",
+        "To keep the radiator completely empty while driving on highways",
+        "To stop the cabin heater from ever getting warm"
+      ],
+      "answer": 0,
+      "explanation": "A closed thermostat warms the engine quickly for clean combustion and lower wear, then opens to maintain steady operating temperature."
+    },
+    {
+      "id": "q2",
+      "question": "On cool mornings, your car takes a very long time to warm up, the temperature needle drops while cruising downhill, and the cabin heater blows only lukewarm air. What is a classic cause?",
+      "options": [
+        "The brake fluid reservoir is overfilled",
+        "The thermostat has stuck open, letting coolant flow through the radiator constantly even before the engine is warm",
+        "The radiator grille is painted the wrong colour",
+        "The battery hold-down bracket is loose"
+      ],
+      "answer": 1,
+      "explanation": "A stuck-open thermostat over-cools the engine continuously, preventing normal warm-up and starving the cabin heater of hot coolant."
+    },
+    {
+      "id": "q3",
+      "question": "Why does a sealed radiator or expansion-tank pressure cap play such an important role in preventing boil-over?",
+      "options": [
+        "It adds fuel directly to the coolant",
+        "It drives the water pump mechanically",
+        "Holding the sealed circuit under controlled pressure raises the coolant's boiling point so it stays liquid at hot operating temperatures",
+        "It filters road dust out of the engine intake"
+      ],
+      "answer": 2,
+      "explanation": "Pressurising liquid coolant raises its boiling temperature; a weak or cracked pressure cap lets coolant boil and escape early."
+    },
+    {
+      "id": "q4",
+      "question": "While driving slowly in heavy summer traffic, the temperature gauge suddenly climbs near the red zone. What is the safest immediate action?",
+      "options": [
+        "Keep driving at highway speed to blow air over the engine",
+        "Pull over and unscrew the coolant cap right away with a thick towel",
+        "Pour ice-cold water straight onto the hot engine block",
+        "Switch off the air conditioning, pull over safely promptly, shut off the engine, and let it cool completely before inspecting or calling recovery"
+      ],
+      "answer": 3,
+      "explanation": "Stopping safely and shutting off promptly prevents warping the cylinder head, and waiting until completely cold avoids explosive steam scalds."
+    },
+    {
+      "id": "q5",
+      "question": "Why should you NOT fill an engine's cooling system with plain mineral-rich tap water long-term instead of proper coolant?",
+      "options": [
+        "Tap water makes the tyres wear unevenly",
+        "Plain tap water lacks corrosion inhibitors, leaves mineral scale deposits in narrow passages, boils sooner, and can freeze and crack the engine block in cold weather",
+        "Tap water dissolves metal wheel rims",
+        "Plain water stops the electric fan from spinning"
+      ],
+      "answer": 1,
+      "explanation": "Proper manufacturer-specified coolant prevents internal rust, stops mineral scale, raises boiling resistance, and protects against freezing."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
new file mode 100644
index 0000000..e7c9fd0
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
@@ -0,0 +1,181 @@
+{
+  "minutes": 12,
+  "recap": "في الدرس السابق تعرفت على الأنظمة الرئيسية أسفل غطاء محرك بارد، بما فيها المحرك ونظام التبريد والمكابح والبطارية. كما رأيت كيف يوضح كتيّب المالك مواقع المكونات ويفصل بين فحوصات المالك وأعمال المختصين. ويساعدك استحضار هذه الأنظمة على ربط كل رمز في لوحة العدادات بالجزء الذي يطلب الانتباه.",
+  "objectiveBlocks": [0, 1],
+  "intro": "تراقب سيارتك أنظمتها الحيوية باستمرار عبر الحساسات والمفاتيح، وتُعد لوحة العدادات وسيلتها للتحدث إليك أثناء القيادة. وعند إضاءة لمبة تحذير لا يفيد الذعر ولا التخمين. إن فهم لغة الألوان المعتمدة في لوحة العدادات ومعرفة الإشارات التي تستوجب التوقف الفوري يحميك ويحمي أجزاء السيارة المكلفة من التلف المفاجئ.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "قراءة لغة الألوان في لوحة العدادات",
+      "body": "تعتمد رموز لوحة العدادات منطقًا شبيهًا بإشارات المرور في أغلب السيارات. فالأضواء الخضراء والزرقاء إعلامية فقط؛ إذ تؤكد أن ميزة اخترتها—مثل المصابيح الأمامية أو الضوء العالي أو إشارات الانعطاف أو مثبت السرعة—قيد التشغيل حاليًا، ولا تشير إلى وجود عطل.\n\nأما الأضواء الصفراء أو البرتقالية فتنبه إلى نظام يحتاج إلى فحص قريب أو إلى توقف ميزة مساعدة تلقائية. ومن أمثلتها الشائعة لمبة فحص المحرك وتنبيه ضغط الإطارات ونقص ماء المساحات أو تنبيه نظام مانع الانغلاق. ويمكنك غالبًا مواصلة القيادة بحذر إلى مكان آمن أو حجز موعد فحص قريب طالما أن التوجيه والمكابح وصوت السيارة طبيعية.\n\nبينما تعني الأضواء الحمراء خطرًا فوريًا على السلامة أو على مكونات ميكانيكية أساسية. وتشمل التحذيرات الحمراء الشهيرة انخفاض ضغط زيت المحرك برمز إبريق الزيت، وارتفاع حرارة سائل التبريد برمز ميزان الحرارة، وتحذير نظام المكابح، ولمبة شحن البطارية، أو عطل الوسائد الهوائية. كذلك فإن وميض لمبة المحرك الصفراء يشير إلى تقطيع شديد ونشط قد يرفع حرارة المحول الحفاز بسرعة، ولذلك يُعامل كتحذير عاجل يستوجب التوقف الآمن."
+    },
+    {
+      "type": "text",
+      "heading": "متى تتوقف فورًا ومتى تحجز موعد فحص",
+      "body": "معرفة لون الإشارة ليست سوى نصف المهارة؛ فالربط بين الرمز وما تسمعه وتشعر به وتشمّه يحدد درجة الاستعجال. إذا أضاءت لمبة ضغط الزيت الحمراء أو لمبة حرارة المحرك أثناء السير، فلا تحاول إيصال السيارة إلى المنزل. أعطِ إشارة الانعطاف بهدوء، واتجه إلى كتف طريق آمن أو موقف مستوٍ، وأطفئ المحرك فورًا، واترك كل شيء يبرد تمامًا قبل فتح غطاء المحرك. فمواصلة السير دون ضغط زيت أو مع ارتفاع الحرارة قد تتلف الأجزاء المعدنية الداخلية خلال مسافة قصيرة جدًا.\n\nوإذا بقيت لمبة المكابح الحمراء مضاءة رغم إنزال مكبح اليد بالكامل، اختبر استجابة الدواسة بلطف مع ترك مسافة أمان أكبر وتوقف في أول مكان آمن. فنقص سائل المكابح أو خلل الدائرة الهيدروليكية يضعف قدرة التوقف بشدة، ويجب سحب السيارة بدل قيادتها. في المقابل، تسمح لك لمبة المحرك الصفراء الثابتة—إذا كان المحرك يعمل بسلاسة والحرارة والمكابح طبيعية—بالعودة بهدوء، والتحقق من أمور بسيطة مثل إحكام غطاء الوقود بعد التوقف، ثم ترتيب فحص تشخيصي قريب.\n\nارجع دائمًا إلى جدول الرموز في كتيّب المالك لأن الشركات تضيف أيقونات خاصة بالسيارات الهجينة وفلاتر الديزل وكاميرات مساعدة السائق، ولا تعتمد على الذاكرة وحدها."
+    },
+    {
+      "type": "diagram",
+      "heading": "كيف تتصرف حسب لون إشارة التحذير",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
````

Cut off after 3000 of 11750 lines. See the rest with: git show 734102a
