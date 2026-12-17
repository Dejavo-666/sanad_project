# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `03c0d0a`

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
 .../product/tests/unit/senior/30-lessons-automotive-1-2/content.test.ts     |  282 ++++++++
 .../tests/unit/senior/30-lessons-automotive-1-2/quiz-quality.test.ts        |  143 ++++
 .../product/tests/unit/senior/30-lessons-automotive-1-2/safety.test.ts      |   96 +++
 65 files changed, 12047 insertions(+), 114 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
index 50276e4..fcfe256 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
@@ -128,60 +128,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا من المهم التأكد من استواء جميع الألسنة الخلفية والمشابك الأمامية لغطاء علبة فلتر المحرك بعد تركيب فلتر جديد؟",
+      "question": "لماذا يجب أن يستوي كل لسان خلفي ومشبك أمامي في غطاء علبة فلتر المحرك بعد تركيب فلتر جديد؟",
       "options": [
-        "لمنع دخول مياه الأمطار إلى خزان الوقود",
-        "لأن أي فجوة غير محكمة تسمح بتسلل هواء مغبر غير مفلتر مباشرة إلى أسطوانات المحرك وتؤثر على قراءة حساس الهواء",
-        "لأن المشابك تثبّت أذرع مساحات الزجاج",
-        "لمنع البطارية من فقدان الشحن ليلًا"
+        "الغطاء المائل يحبس هواء المبرد الساخن داخل الصندوق ويشوّه العلبة",
+        "أي فجوة غير محكمة تسمح بتسلل هواء مغبر غير مفلتر إلى المحرك",
+        "المشابك المرتخية تسمح بهروب بخار الوقود المضغوط من مجرى السحب",
+        "الغطاء المائل يمنع بوابة الخانق من الإغلاق الكامل أثناء الخمول"
       ],
       "answer": 1,
       "explanation": "يسحب المحرك الهواء من المسار الأسهل؛ وحتى فجوة صغيرة في غطاء غير محكم تدخل غبارًا كاشطًا وتربك قياس تدفق الهواء."
     },
     {
       "id": "q2",
-      "question": "ما الأعراض الشائعة داخل المقصورة التي تتحسن فورًا بعد تبديل فلتر مقصورة شديد الانسداد؟",
+      "question": "أي مجموعة أعراض داخل المقصورة تتحسن غالبًا فور تبديل فلتر مقصورة شديد الانسداد؟",
       "options": [
-        "تآكل الإطارات الخلفية",
-        "مسافة حركة دواسة المكابح",
-        "ضعف تدفق هواء الفتحات وبطء إزالة ضباب الزجاج والروائح المكتومة",
-        "ضغط زيت المحرك عند التشغيل"
+        "خشونة دوران المحرك في الصباح البارد وبطء التسارع على المرتفعات",
+        "صفير عالٍ من سير الملحقات عند تشغيل ضاغط مكيف الهواء",
+        "ضعف تدفق هواء الفتحات وبطء إزالة الضباب والروائح المكتومة",
+        "بطء ارتفاع حرارة سائل التبريد عند رفع درجة التدفئة في المقصورة"
       ],
       "answer": 2,
       "explanation": "يخنق فلتر المقصورة المسدود مروحة التكييف والتدفئة فيضعف الهواء ويبطئ إزالة الضباب ويحبس الغبار الرطب."
     },
     {
       "id": "q3",
-      "question": "لماذا يُنصح بعدم نفخ فلتر هواء محرك ورقي قديم بهواء مضغوط عالي الضغط لتنظيفه وإعادة استخدامه؟",
+      "question": "لماذا لا ينبغي تنظيف فلتر هواء محرك ورقي قديم بهواء مضغوط عالي الضغط وإعادة استخدامه؟",
       "options": [
-        "لأن الهواء المضغوط يمزق ثقوبًا مجهرية في ألياف الورق فتمر حبيبات الغبار الدقيقة مباشرة إلى المحرك",
-        "لأن الهواء المضغوط يذيب مشابك العلبة البلاستيكية",
-        "لأن الفلاتر الورقية تعمل بكفاءة أعلى عندما تنسد بالكامل",
-        "لأن الهواء المضغوط يعكس سهم التدفق المطبوع"
+        "اندفاع الهواء القوي قد يمزق ثقوبًا دقيقة في ألياف الورق",
+        "الهواء المضغوط يزيل الطبقة الزيتية اللازمة على طيات الورق الجاف",
+        "ضغط الهواء يقلص الحشية المطاطية المحيطية فلا تعود تحكم الإغلاق",
+        "نفخ الهواء يعكس الشحنة الساكنة للورق فيجذب أوراق الشجر إليه"
       ],
       "answer": 0,
       "explanation": "ألياف الورق دقيقة وهشة؛ ونفخها بهواء عالي الضغط يفتح فجوات غير مرئية تبطل كفاءة التنقية."
     },
     {
       "id": "q4",
-      "question": "قبل تركيب فلتر مقصورة جديد خلف درج التابلوه رأيت سهمًا مطبوعًا على جانبه. كيف تتأكد من تركيبه بالاتجاه الصحيح؟",
+      "question": "يحمل فلتر المقصورة البديل سهمًا مطبوعًا على جانبه. كيف تتأكد من اتجاه التركيب الصحيح؟",
       "options": [
-        "توجيه كل سهم للأعلى دائمًا بغض النظر عن الكلمات المطبوعة بجانبه",
-        "تجاهل السهم لأن فلاتر المقصورة تعمل بالطريقة نفسها من الجهتين",
-        "قص طرف السهم لتسهيل إدخال الفلتر بسرعة",
-        "قراءة هل النص يقول AIR FLOW لمطابقته مع اتجاه هواء المروحة أم UP لتوجيهه للأعلى، ومطابقته مع الفلتر القديم والكتيّب"
+        "توجيه كل سهم مطبوع للأعلى نحو فتحات التابلوه بشكل تلقائي دائمًا",
+        "توجيه السهم نحو الصدام الأمامي ليستقبل الهواء الخارجي أولًا",
+        "وضع الجهة الداكنة من الطيات للأعلى بغض النظر عن اتجاه السهم",
+        "قراءة هل النص AIR FLOW أم UP ومطابقته مع اتجاه المروحة والكتيّب"
       ],
       "answer": 3,
       "explanation": "بعض الشركات تطبع سهم تدفق الهواء (وغالبًا يشير للأسفل نحو المروحة) وأخرى تطبع كلمة للأعلى، لذا تمنع قراءة النص التركيب المعكوس."
     },
     {
       "id": "q5",
-      "question": "أثناء تبديل فلتر المقصورة خلف درج الراكب لاحظت فيشًا كهربائيًا أصفر زاهيًا قرب الغطاء. ماذا تفعل؟",
+      "question": "أثناء فك غطاء درج الراكب للوصول إلى فلتر المقصورة لاحظت فيشًا كهربائيًا أصفر قريبًا. ماذا تفعل؟",
       "options": [
-        "فصله لتوسيع مساحة العمل قليلًا",
-        "تركه دون أي لمس تمامًا لأن الفيش الصفراء تخص نظام الوسادة الهوائية للراكب",
-        "لفه بإحكام حول جسم مروحة المقصورة",
-        "فحصه بمفك للتأكد من ثباته"
+        "فصله بلطف بعد إغلاق مفتاح الإشعال للحصول على مساحة أوسع",
+        "تركه دون لمس لأن الضفائر الصفراء تخص نظام الوسائد الهوائية (SRS)",
+        "فك مشبك تثبيته بعناية ثم إعادته لمكانه فور انتهاء التركيب",
+        "إبعاد الفيش الأصفر خلف علبة المروحة أثناء سحب غطاء الفلتر"
       ],
       "answer": 1,
       "explanation": "تميّز الأسلاك والفيش الصفراء دوائر الوسائد الهوائية خلف الدرج ولا يجوز فصلها أو شدّها أثناء تبديل الفلتر."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
index 01607b5..f6e1a8d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
@@ -128,60 +128,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why is it important to verify that every rear tab and front latch of the engine airbox lid sits completely flat after fitting a new filter?",
+      "question": "Why must every rear tab and front latch of the engine airbox lid sit flat after fitting a new air filter?",
       "options": [
-        "To keep rainwater out of the fuel tank",
-        "Because any unsealed gap lets unfiltered dusty air bypass the filter directly into the engine cylinders and past the airflow sensor",
-        "Because the latches hold the windscreen wipers down",
-        "To prevent the battery from losing charge overnight"
+        "An uneven lid traps hot radiator air inside the tray and warps the housing",
+        "Any unsealed gap lets unfiltered dusty air bypass directly into the engine",
+        "Loose clips allow pressurised fuel vapour to escape out of the intake duct",
+        "A tilted cover blocks the throttle butterfly from closing fully during idle"
       ],
       "answer": 1,
       "explanation": "Engine vacuum pulls air through the easiest path. Even a small gap in a misaligned airbox lid admits abrasive grit and disturbs airflow readings."
     },
     {
       "id": "q2",
-      "question": "What common cabin symptoms often improve immediately after replacing a heavily clogged cabin pollen filter?",
+      "question": "Which set of cabin symptoms most commonly improves right after replacing a heavily clogged cabin filter?",
       "options": [
-        "Tyre wear on the rear wheels",
-        "Brake pedal travel",
-        "Weak vent airflow, slow windscreen demisting, and musty cabin odours",
-        "Engine oil pressure on start-up"
+        "Rough engine idling on cold mornings and slow acceleration on hills",
+        "High-pitched squealing from the serpentine belt when the A/C runs",
+        "Weak vent airflow, slow windscreen demisting, and musty odours",
+        "Engine coolant warming up slowly when cabin heating is turned high"
       ],
       "answer": 2,
       "explanation": "A clogged cabin filter chokes the heating and A/C blower fan, reducing vent airflow, slowing demisting, and trapping damp dust and leaves."
     },
     {
       "id": "q3",
-      "question": "Why should you NOT blow high-pressure compressed air through an old pleated paper engine air filter to clean and reuse it?",
+      "question": "Why should you not clean and reuse an old pleated paper engine air filter with high-pressure compressed air?",
       "options": [
-        "Compressed air can tear microscopic holes in the paper media, letting fine abrasive dust pass straight into the engine",
-        "Compressed air melts the plastic airbox clips",
-        "Paper filters work better when completely blocked with dirt",
-        "Compressed air reverses the printed airflow arrow"
+        "High-pressure blasts can tear tiny holes in the paper media fibres",
+        "Compressed air strips off the oil coating required on dry paper pleats",
+        "Air pressure shrinks the rubber perimeter gasket so it no longer seals",
+        "Blowing air across the paper reverses static charge and attracts leaves"
       ],
       "answer": 0,
       "explanation": "Paper filter fibres are delicate; high-pressure air blasts open tiny invisible gaps that destroy filtration efficiency."
     },
     {
       "id": "q4",
-      "question": "Before fitting a replacement cabin filter behind the glovebox, you see an arrow printed on its side. How do you make sure it goes in the right way?",
+      "question": "A replacement cabin filter has an arrow printed along its side. How do you verify the right orientation?",
       "options": [
-        "Always point every arrow upward toward the roof regardless of wording",
-        "Ignore the arrow because cabin filters work identically both ways",
-        "Cut off the arrow tab so it slides in faster",
-        "Read whether the label says AIR FLOW (align with the blower's airflow direction) or UP (point upward), matching the old filter and manual"
+        "Point every printed arrow upward toward the dashboard vents automatically",
+        "Point the arrow toward the front bumper so incoming road air enters first",
+        "Face the darker pleated side upward regardless of which way the arrow runs",
+        "Check whether it reads AIR FLOW or UP, matching blower flow and the manual"
       ],
       "answer": 3,
       "explanation": "Some manufacturers print an AIR FLOW arrow (which often points downward into the blower motor), while others print UP; reading the wording prevents reversed installation."
     },
     {
       "id": "q5",
-      "question": "While replacing a cabin filter behind the passenger glovebox, you spot a bright yellow electrical connector near the panel. What should you do?",
+      "question": "While removing the glovebox panel to access the cabin filter, you spot a bright yellow electrical connector nearby. What should you do?",
       "options": [
-        "Unplug it to give yourself more working space",
-        "Leave it completely untouched because yellow connectors belong to the SRS passenger airbag system",
-        "Wrap it tightly around the blower motor housing",
-        "Test it with a screwdriver to see if it is loose"
+        "Unplug it gently after switching the ignition off to gain extra room",
+        "Leave it untouched because yellow looms belong to the SRS airbag system",
+        "Unclip its retaining bracket carefully and snap it back once the job ends",
+        "Tuck the yellow plug behind the blower housing while sliding the cover out"
       ],
       "answer": 1,
       "explanation": "Yellow looms identify SRS airbag circuits behind the glovebox and must never be unplugged or strained during routine filter replacement."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
index 292084b..3cad48d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
@@ -114,36 +114,36 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا تُعد الحبة السداسية المحكمة أكثر أمانًا للبرغي المشدود مقارنة بالمفتاح المفتوح أو الكماشة؟",
+      "question": "لماذا تُعد الحبة السداسية المحكمة أفضل عمومًا للبرغي المتري المشدود مقارنة بالمفتاح المفتوح؟",
       "options": [
-        "لأنها تدير البراغي بسرعة مضاعفة دون مقبض",
-        "لأنها تمسك الجوانب المسطحة الستة لرأس البرغي بانتظام مما يقلل كثيرًا خطر تآكل الزوايا",
-        "لأنها تقيس عزم الشد المصنعي تلقائيًا",
-        "لأن الحبات السداسية تناسب المشابك البلاستيكية أيضًا"
+        "تعمل أسرع في الفراغات الضيقة لأنها تحتاج نصف مساحة التأرجح فقط",
+        "تمسك الأضلاع المسطحة الستة بانتظام مما يقلل احتمال تآكل الزوايا",
+        "تتوقف عن الدوران تلقائيًا فور بلوغ البرغي شد المصنع المقرر",
+        "تتكيف بنظافة مع مقاسات البراغي المترية والبوصية القريبة معًا"
       ],
       "answer": 1,
       "explanation": "تحيط الحبة السداسية برأس البرغي بالكامل وتضغط على أضلاعه المسطحة بدل الضغط على زاويتين فقط."
     },
     {
       "id": "q2",
-      "question": "ما أفضل طريقة لمنع تلف الأسنان اللولبية عند إعادة تركيب برغي معدني في قاعدة أو غطاء محرك؟",
+      "question": "ما الطريقة الأكثر موثوقية لمنع تلف الأسنان عند إعادة تركيب برغي في جسم ألمنيوم لين؟",
       "options": [
-        "شده فورًا باستخدام ذراع فك طويلة",
-        "طرقه بلطف ليستقيم قبل التدوير",
-        "تنظيف الأسنان وبدء تدوير البرغي باستقامة باليد عدة لفات سلسة قبل وضع السقاطة",
-        "استخدام حبة بوصية أكبر قليلًا"
+        "بدء تدوير البرغي بسقاطة قصيرة ببطء لتحافظ الحبة على استقامته",
+        "طلاء طرف البرغي بشحم ثقيل لتقطع الأسنان الضيقة مسارًا مستقيمًا",
+        "تنظيف الأسنان وتدوير البرغي مستقيمًا باليد عدة لفات أولًا",
+        "طرق رأس البرغي بلطف بمطرقة مطاطية حتى يمسك أول سن باستقامة"
       ],
       "answer": 2,
       "explanation": "تشعر الأصابع فورًا بأي ميل أو مقاومة في السن، بينما قد تخرب السقاطة أسنان الألمنيوم اللينة قبل أن تنتبه."
     },
     {
       "id": "q3",
-      "question": "لماذا يجب عدم استخدام مفتاح العزم المعايَر أبدًا لفك برغي صدئ أو شديد الالتصاق؟",
+      "question": "لماذا يجب عدم استخدام مفتاح العزم ذي الطقة المعايَر لفك برغي صدئ أو شديد الالتصاق؟",
       "options": [
-        "لأن قوى الفك العالية قد تتلف آلية المعايرة الداخلية فتصبح قراءات الشد المستقبلية غير دقيقة",
-        "لأن مفاتيح العزم لا تدور إلا عكس عقارب الساعة",
-        "لأن ذلك يمغنط البرغي بشكل دائم",
-        "لأنه يزيد شد البرغي بدل فكه"
+        "قوى الفك العالية قد تُخرج آلية المعايرة الداخلية عن دقتها",
+        "مفاتيح العزم مصممة لتعمل في اتجاه الشد مع عقارب الساعة فقط",
+        "الضغط العكسي يمدد أسنان المقبض ويقفل حلقة التدريج نهائيًا",
+        "تسمع طقة التحذير مبكرًا في العكس فتمنع إتمام فك البرغي"
       ],
       "answer": 0,
       "explanation": "مفتاح العزم أداة قياس دقيقة للشد النهائي فقط، أما فك البراغي العنيدة فيتطلب ذراع فك صلبة."
@@ -152,10 +152,10 @@
       "id": "q4",
       "question": "ما الطريقة الأنظف لفك مشبك ديكور بلاستيكي بدبوس أوسط يثبّت غطاءً أسفل غطاء المحرك؟",
       "options": [
-        "سحب الغطاء البلاستيكي كله للأعلى بقوة حتى تتحرر المشابك",
-        "إمساك رأس المشبك بكماشة مسننة ولفه بقوة",
-        "تسخين المشبك بلهب حتى يلين",
-        "استخدام أداة فك ديكور عريضة من النايلون لرفع الدبوس الأوسط بلطف أولًا ثم سحب جسم المشبك باستقامة"
+        "الرفع التدريجي أسفل حافة الغطاء البلاستيكي لتتحرر المشابك معًا",
+        "إمساك الشفة الخارجية بكماشة دقيقة وتدويرها ربع دورة للخارج",
+        "ضغط الدبوس الأوسط كاملًا للأسفل حتى يسقط المشبك حرًا من الخلف",
+        "رفع الدبوس الأوسط أولًا بأداة ديكور نايلون عريضة ثم سحب المشبك"
       ],
       "answer": 3,
       "explanation": "تتمدد أرجل المشبك عند ضغط الدبوس الأوسط، لذا فإن رفع الدبوس بأداة نايلون يحرره بنظافة دون خدش أو كسر."
@@ -164,10 +164,10 @@
       "id": "q5",
       "question": "لماذا يكون سحب المفتاح نحوك براحة يد مفتوحة أكثر أمانًا من دفعه بقوة بقبضة مغلقة؟",
       "options": [
-        "لأن السحب يضاعف عزم الشد دائمًا",
-        "لأنه عند تحرر البرغي فجأة أو انزلاق الأداة يقل جدًا خطر ارتطام مفاصل يدك بأجزاء معدنية حادة",
-        "لأن الدفع يعكس اتجاه الأسنان المترية",
-        "لأن المفاتيح مصممة لتنثني عند الدفع فقط"
+        "السحب يطبّق قوة دوران أكثر استقامة على أضلاع رأس البرغي",
+        "عند تحرر البرغي فجأة تتجنب ارتطام مفاصل يدك بحواف معدنية حادة",
+        "السحب براحة مفتوحة يحافظ على استقامة المعصم ويمنع ميل الحبة",
+        "الدفع للأمام يضع حملًا جانبيًا غير متوازن على أسنان السقاطة"
       ],
       "answer": 1,
       "explanation": "التحرر المفاجئ أثناء الدفع يقذف القبضة نحو الحواف المعدنية الحادة، بينما يمنحك السحب المنضبط تحكمًا وحماية أفضل."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
index fb293f9..ef0fd52 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
@@ -114,48 +114,48 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why is a snug six-point socket generally safer on a tight automotive hex bolt than an open-ended spanner or pliers?",
+      "question": "Why is a snug six-point socket generally better on a tight metric hex bolt than an open-ended spanner?",
       "options": [
-        "Because it turns bolts twice as fast without needing a handle",
-        "Because it grips all six flat sides of the bolt head evenly, greatly reducing the risk of rounding the corners",
-        "Because it automatically measures the factory torque value",
-        "Because six-point sockets fit plastic trim clips as well"
+        "It engages faster in tight gaps because it needs half as much swing room",
+        "It grips all six flat sides evenly, reducing the chance of rounding",
+        "It automatically stops turning once the bolt reaches factory tightness",
+        "It adapts cleanly to both metric and nearby imperial bolt head sizes"
       ],
       "answer": 1,
       "explanation": "A six-point socket surrounds the entire bolt head and presses on the flat faces rather than pinching only two corners."
     },
     {
       "id": "q2",
-      "question": "What is the single best way to prevent cross-threading when refitting a metal bolt into an engine bracket or housing?",
+      "question": "What is the most reliable way to prevent cross-threading when refitting a bolt into a soft aluminium housing?",
       "options": [
-        "Tighten it immediately with a long breaker bar",
-        "Hammer the bolt straight before turning it",
-        "Clean the threads and start the bolt straight by hand for several smooth turns before touching any ratchet",
-        "Use a slightly larger imperial socket"
+        "Start the bolt with a short ratchet on low speed so the socket keeps it square",
+        "Coat the bolt tip with heavy grease so tight threads cut straight on their own",
+        "Clean the threads and turn the bolt straight by hand for several turns first",
+        "Tap the head gently with a rubber mallet until the first thread grips squarely"
       ],
       "answer": 2,
       "explanation": "Your fingers feel immediately if a thread catches crookedly, whereas a ratchet provides so much leverage that it can destroy soft threads before you notice."
     },
     {
       "id": "q3",
-      "question": "Why should you NEVER use a calibrated click-type torque wrench to crack loose a rusted or tightly seized bolt?",
+      "question": "Why should you never use a calibrated click-type torque wrench to break loose a seized or rusted bolt?",
       "options": [
-        "High breaking loads can damage the internal calibration mechanism so future tightening readings become inaccurate",
-        "Torque wrenches only turn anti-clockwise",
-        "It will magnetise the bolt permanently",
-        "It makes the bolt tighter instead of looser"
+        "Heavy loosening loads can knock its internal calibration out of accuracy",
+        "Click-type torque wrenches are built to engage clockwise tightening only",
+        "Reverse leverage stretches the handle threads and locks the scale ring shut",
+        "The click warning sounds too early in reverse and prevents full loosening"
       ],
       "answer": 0,
       "explanation": "A torque wrench is a precision measuring instrument meant for final tightening only; use a rigid breaker bar to loosen stubborn fasteners."
     },
     {
       "id": "q4",
-      "question": "What is the cleanest way to remove a plastic push-pin trim clip holding an under-bonnet plastic cover?",
+      "question": "What is the cleanest way to remove a plastic push-pin trim clip holding an under-bonnet cover?",
       "options": [
-        "Yank the entire plastic panel upward until the clips break free",
-        "Grip the clip head with toothed pliers and twist hard",
-        "Heat the clip with a flame until it softens",
-        "Use a wide nylon trim pry tool to lift the centre pin gently first, then lift the outer clip body straight out"
+        "Pry steadily under the edge of the plastic cover so all clips pop out evenly",
+        "Grip the outer flange with needle-nose pliers and twist a quarter-turn out",
+        "Press the centre pin all the way downward until the clip drops free below",
+        "Lift the centre pin first with a wide nylon trim tool, then pull the clip"
       ],
       "answer": 3,
       "explanation": "Push-pin clips expand their legs when the centre pin is pushed down; raising the centre pin with a nylon tool releases the clip without scratching paint or snapping plastic."
@@ -164,10 +164,10 @@
       "id": "q5",
       "question": "Why is pulling a spanner toward yourself with an open palm safer than pushing hard with a closed fist?",
       "options": [
-        "Pulling always doubles the tightening torque",
-        "If the bolt suddenly breaks free or the tool slips, an open-palm pull is far less likely to slam your knuckles into sharp metal parts",
-        "Pushing reverses the direction of metric threads",
-        "Spanners are engineered to bend only when pushed"
+        "Pulling applies straighter rotational force along the bolt head flats",
+        "If the bolt breaks free suddenly, you avoid slamming knuckles into metal",
+        "Open-palm pulling keeps your wrist aligned so the socket cannot tilt off",
+        "Pushing forward puts uneven side load on fine ratchet teeth and slips them"
       ],
       "answer": 1,
       "explanation": "Sudden bolt release while pushing sends fists straight into sharp edges and brackets; controlled pulling keeps your hands safer."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
index 7546963..c554e82 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
@@ -113,60 +113,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا يجب تثبيت المشبك الرابع والأخير من كابلات الاشتراك على نقطة تأريض معدنية غير مطلية بعيدًا عن البطارية الفارغة بدل قطبها السالب مباشرة؟",
+      "question": "لماذا يجب تثبيت المشبك الرابع على نقطة تأريض معدنية غير مطلية بعيدًا عن البطارية الفارغة بدل قطبها السالب مباشرة؟",
       "options": [
-        "لأن القطب السالب مصنوع من البلاستيك",
-        "لأن الوصلة الأخيرة تصدر غالبًا شرارة صغيرة، وإبعادها عن البطارية يقلل خطر اشتعال غاز الهيدروجين",
-        "لأن الدعامة المعدنية تضاعف سرعة الشحن",
-        "لأن القطب السالب يعمل للمذياع فقط"
+        "لأن دعامة المحرك تنقل تيار تشغيل أعلى بكثير من قطب الرصاص",
+        "لأن أي شرارة أخيرة تبقى بعيدة عن غاز الهيدروجين قرب البطارية",
+        "لأن التوصيل بالقطب السالب يربك مقياس جهد المولد الكهربائي",
+        "لأن التوصيل بالقطب السالب يعكس القطبية عند تشغيل السيارة المساندة"
       ],
       "answer": 1,
       "explanation": "تطلق بطاريات الرصاص الحمضية غاز هيدروجين غير مرئي قابلًا للاشتعال، لذا فإن إبعاد الشرارة الأخيرة إلى نقطة تأريض بعيدة يحمي من الاشتعال."
     },
     {
       "id": "q2",
-      "question": "قبل تشغيل بطارية فارغة بالاشتراك في الشتاء لاحظت أن جوانبها البلاستيكية منتفخة للخارج وتبدو متجمدة. ما القرار الآمن الوحيد؟",
+      "question": "قبل تشغيل سيارة فارغة بالاشتراك في الشتاء لاحظت انتفاخ جوانب البطارية وتجمدها. ماذا يجب أن تفعل؟",
       "options": [
-        "توصيل الكابلات بسرعة حتى يسخنها المولد الكهربائي",
-        "سكب ماء مغلي فوق الغلاف البلاستيكي أولًا",
-        "الامتناع التام عن شحنها أو تشغيلها بالاشتراك لأن البطارية المتجمدة أو المنتفخة قد تنفجر بعنف وتحتاج استبدالًا مختصًا",
-        "الطرق اللطيف على الغلاف بمطرقة مطاطية"
+        "توصيل الكابلات ببطء عند الخمول ليذيب الشحن الخفيف السائل الداخلي",
+        "سكب ماء دافئ ببطء فوق الغلاف العلوي قبل تركيب مشابك الاشتراك",
+        "عدم شحنها أو تشغيلها بالاشتراك وطلب استبدالها عبر مختص",
+        "فك أغطية البطارية أولًا لتنفيس الضغط قبل محاولة التشغيل بالاشتراك"
       ],
       "answer": 2,
       "explanation": "البطارية المتجمدة أو المنتفخة أو المشروخة مهددة بالانفجار وتناثر الحمض فور دفع تيار عالٍ إليها."
     },
     {
       "id": "q3",
-      "question": "بأي ترتيب يجب فصل كابلات الاشتراك بعد أن تعمل السيارة الفارغة بسلاسة؟",
+      "question": "بأي ترتيب يجب فصل كابلات الاشتراك بعد أن تعمل السيارة الفارغة بثبات؟",
       "options": [
-        "العكس الدقيق للتوصيل: السالب من نقطة تأريض السيارة التي عملت أولًا، ثم سالب المساندة، ثم موجب المساندة، وأخيرًا موجب السيارة التي عملت",
-        "نزع المشبكين الأحمرين أولًا مع بقاء الأسودين متصلين",
-        "نزع المشابك الأربعة بأي ترتيب بأسرع ما يمكن",
-        "فصل المشبك الموجب للسيارة التي عملت أثناء ملامسته للرفرف"
+        "بالعكس: تأريض السيارة التي عملت، سالب المساندة، موجب المساندة، موجب التي عملت",
+        "الموجب أولًا: موجب التي عملت، موجب المساندة، ثم المشبكين السوداوين للتأريض",
+        "المساندة أولًا: نزع المشبكين عن السيارة المساندة الدائرة قبل لمس السيارة الأخرى",
+        "التي عملت أولًا: نزع مشبكي السيارة التي عملت معًا بينما تدور المساندة"
       ],
       "answer": 0,
       "explanation": "فصل نقطة التأريض البعيدة أولًا يقطع الدائرة بأمان بعيدًا عن فتحات البطارية ويمنع تلامس مشبك موجب حي مع المعدن."
     },
     {
       "id": "q4",
-      "question": "لماذا يُعد فقدان أو ارتخاء مثبّت البطارية أخطر من مجرد صوت قرقعة مزعج؟",
+      "question": "لماذا يُعد فقدان أو ارتخاء مثبّت البطارية خطرًا حقيقيًا وليس مجرد صوت قرقعة؟",
       "options": [
-        "لأنه يمنع مساحات الزجاج من التوقف",
-        "لأنه يوقف فتح غطاء خزان الوقود",
-        "لأنه يسبب تعليق ثرموستات التبريد",
-        "لأن اهتزاز الطريق قد يكسر الألواح الداخلية للبطارية ويجعل القطب الموجب يلامس غطاء المحرك مسببًا قصرًا كهربائيًا"
+        "تمنع الكابلات المرتخية ملف بادئ التشغيل من الفصل بعد الدوران",
+        "تمنع قاعدة البطارية المائلة غطاء مروحة التبريد من الإغلاق المحكم",
+        "تطلق حركة البطارية تحذيرات شحن كاذبة في شاشة لوحة العدادات",
+        "قد يكسر الاهتزاز الألواح الداخلية ويسبب تلامس القطب الموجب بالمعدن"
       ],
       "answer": 3,
       "explanation": "ترتطم البطارية الثقيلة غير المثبتة فوق المطبات فتتلف بنيتها الداخلية وقد يلامس قطبها الموجب المعدن القريب."
     },
     {
       "id": "q5",
-      "question": "لماذا يجب مراجعة كتيّب المالك دائمًا قبل تشغيل سيارة هجينة بالاشتراك أو استخدامها لتشغيل سيارة صديق؟",
+      "question": "لماذا يجب مراجعة كتيّب المالك قبل تشغيل سيارة هجينة بالاشتراك أو استخدامها لتشغيل مركبة أخرى؟",
       "options": [
-        "لأن السيارات الهجينة بلا مكابح عند التوقف",
-        "لأن السيارات الهجينة تضم غالبًا نقاط اشتراك منخفضة الجهد مخصصة، وكثير من الشركات تمنع استخدام بطاريتها المساعدة الصغيرة لتشغيل سيارات أخرى",
-        "لأنه يجب توصيل المشابك مباشرة على الكابلات البرتقالية",
-        "لأن الاشتراك يعيد ضبط ضغط الإطارات"
+        "تستخدم بطاريات التشغيل الهجينة ألوانًا معكوسة للكابلات أسفل الغطاء",
+        "تضم الهجينة غالبًا نقاط اشتراك منخفضة الجهد وتقيّد تشغيل سيارات أخرى",
+        "يتطلب تشغيل الهجينة بالاشتراك عزل كابلات الجهد البرتقالية مؤقتًا",
+        "يعيد تشغيل الهجينة بالاشتراك ضبط صمامات المكابح المتجددة تلقائيًا"
       ],
       "answer": 1,
       "explanation": "البطارية المساعدة في السيارات الهجينة صغيرة وتحمي إلكترونيات حساسة، لذا فإن اتباع مخطط نقاط الاشتراك في الكتيّب يمنع تلفها ومخاطر الجهد العالي."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
index 3421b62..536ac20 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
@@ -113,60 +113,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why should the fourth and final jump-lead clamp be attached to a clean unpainted metal earth point away from the flat battery rather than directly to its negative post?",
+      "question": "Why should the fourth jump-lead clamp attach to an unpainted metal earth point away from the flat battery rather than directly to its negative post?",
       "options": [
-        "Because the negative post is made of plastic",
-        "Because the final connection often creates a tiny spark, and keeping that spark away from the battery reduces the risk of igniting hydrogen gas",
-        "Because the metal bracket doubles the charging speed",
-        "Because the negative post only works for the radio"
+        "The engine bracket conducts far higher starter current than a lead battery post",
+        "Any final spark stays clear of hydrogen gas venting near the battery top",
+        "Clipping directly to the negative post can confuse the alternator voltage gauge",
+        "Connecting to the negative post reverses polarity when the booster engine runs"
       ],
       "answer": 1,
       "explanation": "Lead-acid batteries can vent invisible flammable hydrogen gas; placing the final spark-producing connection on a distant solid earth stud keeps sparks away from the vents."
     },
     {
       "id": "q2",
-      "question": "Before jump-starting a flat battery in winter, you notice the plastic battery sides are visibly bulging outward and look frozen. What is the only safe decision?",
+      "question": "Before jump-starting a flat car in winter, you see the battery's plastic sides bulging outward and looking frozen. What must you do?",
       "options": [
-        "Connect the jump leads quickly so the alternator warms it up",
-        "Pour boiling water over the plastic casing first",
-        "Do NOT attempt to charge or jump-start it—a frozen or bulging battery can explode violently and requires professional replacement",
-        "Tap the casing gently with a rubber mallet"
+        "Connect jump leads briefly at low idle so gentle charging thaws the electrolyte",
+        "Pour warm water slowly across the top casing before attaching the booster leads",
+        "Do not charge or jump-start it; arrange professional battery replacement",
+        "Remove the battery caps first to relieve pressure before attempting a jump-start"
       ],
       "answer": 2,
       "explanation": "A frozen, swollen, or cracked battery carries a severe risk of violent rupture and acid spray if high current is pushed into it."
     },
     {
       "id": "q3",
-      "question": "In what order should jump leads be REMOVED once the dead vehicle has started smoothly?",
+      "question": "In what order should jump leads be disconnected once the flat car is running steadily?",
       "options": [
-        "Exact reverse of connection: negative off the revived car's metal earth first, then booster negative, then booster positive, and revived positive last",
-        "Pull both red clamps off first while the black clamps stay attached",
-        "Pull all four clamps off in any order as fast as possible",
-        "Disconnect the revived positive clamp while touching it to the fender"
+        "Reverse order: revived earth, booster negative, booster positive, revived positive",
+        "Positive leads first: revived positive, booster positive, then both black earth clamps",
+        "Booster car first: remove both clamps on the running donor car before touching the other",
+        "Revived car first: remove both clamps on the revived car together while the donor idles"
       ],
       "answer": 0,
       "explanation": "Removing the revived car's distant earth clamp first immediately breaks the circuit safely away from battery vents and prevents short-circuiting a live positive clamp to metal."
     },
     {
       "id": "q4",
-      "question": "Why is a missing or loose battery hold-down clamp more serious than just an annoying rattle?",
+      "question": "Why is a missing or loose battery hold-down bracket a serious hazard rather than just a rattle?",
       "options": [
-        "It prevents the windscreen wipers from parking",
-        "It stops the fuel filler flap from opening",
-        "It causes the coolant thermostat to jam",
-        "Road vibration can shatter internal battery plates and let the positive terminal short-circuit against the metal bonnet"
+        "Loose battery cables stop the starter motor solenoid from disengaging at idle",
+        "A tilted battery tray prevents the cooling fan shroud from sealing tightly",
+        "Battery movement triggers false low-charge warnings on the dashboard cluster",
+        "Vibration can break internal plates and let the positive post short to metal"
       ],
       "answer": 3,
       "explanation": "A heavy unsecured battery bounces on bumps, destroying its internal structure and risking a dangerous electrical short against nearby metal."
     },
     {
       "id": "q5",
-      "question": "Why should you always check the owner manual before jump-starting a hybrid vehicle or using a hybrid to jump-start a friend's car?",
+      "question": "Why must you consult the owner manual before jump-starting a hybrid car or using one to boost another vehicle?",
       "options": [
-        "Because hybrid cars have no brakes while parked",
-        "Because hybrids often have dedicated low-voltage jump terminals and many manufacturers prohibit using a hybrid's small auxiliary battery to jump-start other cars",
-        "Because you must clip jump leads directly onto orange cables",
-        "Because jump-starting a hybrid resets the tyre pressures"
+        "Hybrid starter batteries use reversed red and black cable markings under the hood",
+        "Hybrids often use remote low-voltage jump posts and restrict boosting other cars",
+        "Jump-starting a hybrid requires temporarily isolating the orange traction cables",
+        "Boosting any hybrid automatically resets the regenerative braking hydraulic valves"
       ],
       "answer": 1,
       "explanation": "Hybrid auxiliary batteries are compact and protect sensitive power electronics; following the exact handbook jump-post instructions avoids costly electrical damage and high-voltage hazards."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
index 7063179..4e9bb89 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "أثناء فحص محرك بارد تمامًا بالمصباح لاحظت ترسبات قشرية جافة بلون أبيض ووردي حول المشبك المعدني لخرطوم المبرد العلوي. ماذا يعني ذلك غالبًا؟",
+      "question": "على محرك بارد تمامًا، لاحظت ترسبات قشرية جافة بيضاء ووردية حول مشبك خرطوم المبرد العلوي. علامَ يدل ذلك غالبًا؟",
       "options": [
-        "غبار طريق عادي من السير على الشوارع المعبّدة",
-        "أن سائل التبريد كان يرشح ببطء من ذلك المشبك أو طرف الخرطوم كلما سخن المحرك وارتفع الضغط",
-        "أن سير المحرك رُكّب بالمقلوب",
-        "أن خزان ماء المساحات ممتلئ تمامًا"
+        "تكثيف جاف طبيعي تجمع من الهواء الرطب المحيط بالمبرد الأمامي",
+        "رشح بطيء لسائل التبريد عند تلك الوصلة أثناء السخونة والضغط",
+        "شحم مطاطي مصنعي زائد خرج مع انضغاط المشبك بمرور الوقت",
+        "بقايا أملاح كلسية غير ضارة بعد غسيل حجرة المحرك من الخارج"
       ],
       "answer": 1,
       "explanation": "غالبًا ما تتبخر تسربات التبريد البطيئة فورًا على الأسطح الساخنة تاركة ترسبات قشرية مميزة عند موضع التسرب بالضبط."
     },
     {
       "id": "q2",
-      "question": "لماذا يجب استبدال خرطوم تبريد بارد يبدو طريًا جدًا أو منتفخًا قرب المشبك في وقت قريب حتى لو لم يقطر بعد؟",
+      "question": "لماذا يجب استبدال خرطوم تبريد بارد يبدو طريًا جدًا أو منتفخًا قرب المشبك قريبًا حتى دون تقطير؟",
       "options": [
-        "لأن الخراطيم الطرية تبرد المحرك أسرع من اللازم",
-        "لأن المطاط الطري يرفع صوت مدفأة المقصورة",
-        "لأن تدهور المطاط الداخلي أو انتفاخه بالزيت يضعف جدار الخرطوم ويعرضه للانفجار المفاجئ تحت ضغط التشغيل الساخن",
-        "لأنه يمنع المولد الكهربائي من الشحن"
+        "لأن الجدران الطرية تعيق تدفق السائل بانكماشها عند التشغيل البارد",
+        "لأن المطاط المنتفخ يمتص إضافات مانع التجمد ويخفض درجة الغليان",
+        "لأن ضعف النسيج المقوّي الداخلي يعرضه للانفجار تحت الضغط الساخن",
+        "لأن الخراطيم الطرية تمنع صمام غطاء المبرد من حفظ الفراغ ليلًا"
       ],
       "answer": 2,
       "explanation": "تتلف خراطيم التبريد غالبًا من الداخل للخارج أو بسبب الزيت، وتشير الطراوة أو الانتفاخ إلى ضعف النسيج المقوّي وخطر التمزق المفاجئ."
     },
     {
       "id": "q3",
-      "question": "ما خطوة السلامة الأساسية قبل الانحناء فوق حجرة المحرك لفحص سير الملحقات؟",
+      "question": "أي احتياط يجب اتخاذه قبل الانحناء فوق حجرة المحرك لفحص سير الملحقات؟",
       "options": [
-        "إطفاء المحرك ونزع مفتاح الإشعال والانتظار حتى يبرد المحرك تمامًا",
-        "ترك المحرك يدور ببطء لمراقبة حركة السير أمام المصباح",
-        "فك غطاء خزان سائل المكابح",
-        "رش مزلق سيليكون على البكرات أولًا"
+        "إطفاء المحرك ونزع المفتاح والانتظار حتى يبرد كل شيء تمامًا",
+        "ترك المحرك يدور بخمول ثابت لمراقبة ما إذا كان السير يترنح",
+        "ترك الإشعال مفتوحًا لسماع ما إذا كان مرحّل المروحة يصدر صوتًا",
+        "إرخاء غطاء قربة التبريد أولًا لتصبح الخراطيم المجاورة أقل صلابة"
       ],
       "answer": 0,
       "explanation": "تشكل المحركات الدائرة خطر تشابك شديدًا، وحتى المحرك المطفأ الدافئ قد يشغّل مروحته الكهربائية فجأة."
     },
     {
       "id": "q4",
-      "question": "اكتشفت أن تسرب زيت محرك قد بلّل سير الملحقات فأصبح يصفر ويبدو لامعًا. ما الإصلاح السليم؟",
+      "question": "بلّل تسرب زيت محرك سير الملحقات فأصبح يبدو لامعًا ويصدر صفيرًا عند التشغيل. ما الإصلاح السليم؟",
       "options": [
-        "مسح سطحه الخارجي بخرقة والاستمرار في استخدامه لعام آخر",
-        "رش مادة لاصقة للسيور فوق الزيت لزيادة تماسكه",
-        "شد غطاء المبرد أكثر",
-        "إصلاح تسرب الزيت واستبدال السير الملوث معًا حتى لا يتلف الزيت السير الجديد أيضًا"
+        "غسل أخاديد السير بماء وصابون خفيف وإعادة تركيب السير نفسه",
+        "رش بخاخ تماسك السيور التجاري على الأضلاع لاستعادة الاحتكاك",
+        "تركيب سير جديد فورًا مع مسح جسم المحرك من الخارج مرة شهريًا",
+        "إصلاح تسرب الزيت وتبديل السير المبلل بالزيت ليدوم السير الجديد"
       ],
       "answer": 3,
       "explanation": "يفكك الزيت مطاط السير كيميائيًا ويسبب الانزلاق؛ وتبديل السير دون معالجة تسرب الزيت سيتلف السير الجديد سريعًا."
     },
     {
       "id": "q5",
-      "question": "ما الوظائف الحيوية التي قد تتوقف فجأة إذا انقطع سير الملحقات أثناء القيادة؟",
+      "question": "ما الأنظمة التي قد تتوقف فجأة أثناء القيادة إذا انقطع سير الملحقات؟",
       "options": [
-        "الأقفال الميكانيكية للأبواب وأحزمة الأمان",
-        "شحن البطارية من المولد، وفي سيارات كثيرة دوران مضخة ماء التبريد أو مضخة التوجيه الهيدروليكي",
-        "غطاء فتحة خزان الوقود",
-        "تظليل الزجاج الخلفي"
+        "الكبح الهيدروليكي وحساسات مانع الانغلاق وأسلاك مكبح اليد",
+        "شحن المولّد، وغالبًا دوران مضخة الماء أو التوجيه الهيدروليكي",
+        "توقيت صمامات عمود الكامات وتزييت الدفرنس الخلفي للمحور",
+        "مضخة خزان الوقود الإلكترونية وملفات الإشعال والوسائد الهوائية"
       ],
       "answer": 1,
       "explanation": "بحسب تصميم السيارة يشغّل السير عادةً المولد وضاغط المكيف وغالبًا مضخة الماء أو التوجيه الهيدروليكي، مما يجعل انقطاعه حالة توقف آمن فورية."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
index be0c78f..ac74f6b 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "While inspecting a completely cold engine with a torch, you see white-and-pink crusty dried residue around the metal clamp on the upper radiator hose. What does this usually mean?",
+      "question": "On a completely cold engine, you spot white-and-pink crusty dried deposits around the upper radiator hose clamp. What does this usually signal?",
       "options": [
-        "Normal road dust from driving on paved streets",
-        "Coolant has been slowly seeping past that clamp or hose end whenever the engine is hot and pressurised",
-        "The serpentine belt was fitted backwards",
-        "The windscreen washer fluid is full"
+        "Normal dried condensation collected from humid air around the radiator",
+        "Slow coolant seepage escaping at that joint whenever hot and pressurised",
+        "Excess factory rubber grease pushed out as the clamp tightened with age",
+        "Harmless calcium residue left behind after washing the engine bay outside"
       ],
       "answer": 1,
       "explanation": "Slow coolant leaks often evaporate immediately on hot engine surfaces, leaving distinctive white or coloured crusty deposits at the exact leak spot."
     },
     {
       "id": "q2",
-      "question": "Why should a cold coolant hose that feels unusually soft, mushy, or swollen near the clamp be replaced soon—even if it is not dripping yet?",
+      "question": "Why should a cold coolant hose that feels unusually soft, mushy, or swollen near a clamp be replaced soon, even without active drips?",
       "options": [
-        "Because soft hoses cool the engine too quickly",
-        "Because soft rubber makes the cabin heater louder",
-        "Because internal rubber degradation and oil swelling weaken the hose wall, risking a sudden burst under hot operating pressure",
-        "Because it stops the alternator from charging"
+        "Soft hose walls restrict coolant flow by collapsing during cold start-ups",
+        "Swollen rubber absorbs antifreeze additives and lowers the boiling point",
+        "Weakened internal reinforcement can burst suddenly under hot pressure",
+        "Mushy hoses prevent the radiator cap valve from holding vacuum overnight"
       ],
       "answer": 2,
       "explanation": "Cooling hoses often deteriorate from the inside out or from oil contact; mushiness or swelling signals weakened fabric reinforcement that can rupture suddenly on the road."
     },
     {
       "id": "q3",
-      "question": "What important safety step comes BEFORE leaning over the engine bay to inspect a serpentine belt?",
+      "question": "Which precaution belongs BEFORE leaning over an engine bay to inspect a serpentine belt?",
       "options": [
-        "Switch off the engine, remove the ignition key, and wait until the engine is completely cold",
-        "Let the engine idle slowly so you can watch the belt move past the torch",
-        "Disconnect the brake fluid reservoir cap",
-        "Spray silicone lubricant onto the pulleys first"
+        "Shut off the engine, remove the key, and wait until everything is cold",
+        "Let the engine idle steadily so you can watch whether the belt wobbles",
+        "Leave the ignition switched ON so you can hear if the fan relay clicks",
+        "Loosen the coolant expansion cap first so nearby hoses feel less stiff"
       ],
       "answer": 0,
       "explanation": "Running engines create severe entanglement hazards, and even a warm switched-off car can start its electric cooling fan unexpectedly."
     },
     {
       "id": "q4",
-      "question": "You find that an engine oil leak has soaked the serpentine drive belt, which is now squealing and looking shiny. What is the best fix?",
+      "question": "An engine oil leak has soaked the serpentine belt, which now looks glossy and squeals on start-up. What is the proper fix?",
       "options": [
-        "Wipe the outside with a rag and keep using the belt for another year",
-        "Spray sticky belt dressing over the oil so it grips better",
-        "Tighten the radiator cap",
-        "Have both the oil leak repaired and the contaminated belt replaced so oil does not ruin the new belt too"
+        "Wash the belt grooves with mild soapy water and refit the original belt",
+        "Apply commercial belt-dressing spray across the ribs to restore traction",
+        "Install a new belt straight away and wipe the engine block clean once a month",
+        "Fix the oil leak and replace the oil-soaked belt so the new one lasts"
       ],
       "answer": 3,
       "explanation": "Oil breaks down belt rubber chemically and causes slipping; replacing the belt without stopping the oil leak will quickly ruin the replacement belt."
     },
     {
       "id": "q5",
-      "question": "Which major vehicle functions can be lost suddenly if a serpentine drive belt snaps while driving?",
+      "question": "Which vehicle systems can fail abruptly while driving if the serpentine drive belt snaps?",
       "options": [
-        "The mechanical door locks and seatbelts",
-        "Battery charging from the alternator, and on many cars water-pump coolant circulation or hydraulic power steering",
-        "The fuel tank filler cap",
-        "The rear window glass tint"
+        "Hydraulic foot braking, anti-lock wheel sensors, and parking brake cables",
+        "Alternator charging, and often water-pump flow or hydraulic steering",
+        "Internal camshaft valve timing and rear differential axle lubrication",
+        "Electronic fuel tank pumping, ignition coil firing, and cabin airbags"
       ],
       "answer": 1,
       "explanation": "Depending on the vehicle layout, the serpentine belt commonly drives the alternator, A/C compressor, and often the water pump or hydraulic steering pump—making a snapped belt an immediate stop-safely situation."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
index 87b01f2..0a3b80d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "عند تسليط المصباح عبر فتحات جنط سيارة باردة، ما العلامة البصرية في تيل المكابح الخارجي التي تنبهك لحجز فحص قريب في الورشة؟",
+      "question": "عند تسليط المصباح عبر فتحات جنط سيارة باردة، ما العلامة البصرية في تيل المكابح الخارجي التي توجب حجز فحص قريب؟",
       "options": [
-        "طبقة صدأ برتقالي خفيف على القرص بعد ليلة ممطرة",
-        "أن تبدو طبقة الاحتكاك الداكنة أرق بوضوح من اللوح المعدني الخلفي المثبتة عليه",
-        "أن يبدو خرطوم المكابح جافًا وأسود غير لامع",
-        "أن يحتوي الجنط على أربعة براغٍ بدل خمسة"
+        "طبقة رقيقة من الصدأ البرتقالي الخفيف على سطح القرص الحديدي المكشوف",
+        "أن تبدو طبقة الاحتكاك أرق من اللوح المعدني الخلفي المسطح",
+        "غبار مكابح داكن ناعم يغطي الجهة الداخلية لأذرع الجنط بانتظام",
+        "شريط تآكل أملس ولامع يمتد بنظافة على طول سطح القرص المعدني"
       ],
       "answer": 1,
       "explanation": "مقارنة سمك مادة الاحتكاك بسمك اللوح المعدني الخلفي تمنحك إنذارًا بصريًا سريعًا باقتراب التيل من حد الاستبدال المصنعي."
     },
     {
       "id": "q2",
-      "question": "أثناء التوقف عند إشارة مرور مع ضغط ثابت للقدم، لاحظت أن دواسة المكابح تغوص ببطء نحو الأرضية. ماذا يستدعي هذا العَرض؟",
+      "question": "أثناء الانتظار عند الإشارة مع ضغط ثابت على الدواسة، تشعر بدواسة المكابح تغوص ببطء نحو الأرضية. ماذا تفعل؟",
       "options": [
-        "الضغط على دواسة الوقود لاستعادة ضغط السائل",
-        "القيادة بسرعة أكبر لتبريد أقراص المكابح",
-        "التوقف الآمن فورًا وطلب سحب مختص لاحتمال وجود تسرب هيدروليكي أو عطل داخلي في أختام الأسطوانة الرئيسية",
-        "الانتظار حتى موعد تغيير الزيت القادم"
+        "ضغط الدواسة ثلاث مرات متتالية والعودة بهدوء مباشرة إلى المنزل",
+        "تزويد خزان سائل المكابح في أقرب محطة وإعادة اختبار إحساس الدواسة",
+        "التوقف بأمان فورًا وطلب السحب لاحتمال وجود عطل هيدروليكي",
+        "الاعتماد على كبح المحرك في الغيارات المنخفضة حتى موعد الورشة القادم"
       ],
       "answer": 2,
       "explanation": "غوص الدواسة يدل على فقدان الضغط الهيدروليكي داخل نظام المكابح المغلق وهو حالة طوارئ توجب التوقف الفوري."
     },
     {
       "id": "q3",
-      "question": "لماذا لا تغني النظرة السريعة على تيل المكابح الخارجي عبر فتحات الجنط عن فحص شامل في الورشة؟",
+      "question": "لماذا لا يغني الفحص البصري لتيل المكابح الخارجي عبر فتحات الجنط عن فحص شامل في الورشة؟",
       "options": [
-        "لأن التيل الداخلي قد يتآكل أسرع بوضوح من الخارجي إذا علقت مسامير انزلاق الكاليبر، كما يلزم قياس سمك القرص بدقة",
-        "لأن السيارات تحتوي على تيل مكابح في الجهة الخارجية للقرص فقط",
-        "لأن جنوط الألمنيوم تثني تيل المكابح",
-        "لأن أقراص المكابح لا تتآكل أبدًا"
+        "قد يتآكل التيل الداخلي أسرع عند تعليق المسامير وتحتاج الأقراص لقياس",
+        "التيل الخارجي الأمامي يعمل عند الرجوع فقط بينما الداخلي للتوقف للأمام",
+        "تتآكل الأقراص على الحافة الخارجية فقط حيث تحجب أذرع الجنط الضوء",
+        "تضغط مكابس الكاليبر الهيدروليكية على أحذية الطبلة الخلفية وحدها"
       ],
       "answer": 0,
       "explanation": "تعليق مسامير الانزلاق أو عدم توازن المكبس قد ينهي التيل الداخلي المخفي حتى المعدن بينما يبدو الخارجي مقبولًا."
     },
     {
       "id": "q4",
-      "question": "لاحظت بللًا زيتيًا خفيفًا صافيًا أو كهرمانيًا حول الوصلة المعدنية لخرطوم مكابح أمامي مرن خلف الإطار. ماذا تفعل؟",
+      "question": "لاحظت بللًا زيتيًا صافيًا أو كهرمانيًا حول الطرف المعدني المكبوس لخرطوم مكابح أمامي مرن خلف الإطار. ماذا تفعل؟",
       "options": [
-        "مسحه بقطعة قماش ولف شريط لاصق كهربائي حول الخرطوم",
-        "تزويد الخزان والقيادة بهدوء إلى العمل",
-        "رش الماء فوق الكاليبر لاختبار وجود فقاعات",
-        "عدم قيادة السيارة مطلقًا وترتيب سحبها لورشة مختصة لاستبدال الخرطوم وتنفيس النظام الهيدروليكي بشكل سليم"
+        "مسح الوصلة جيدًا ومراقبة مستوى الخزان خلال الأسبوع القادم",
+        "شد صامولة وصلة الخرطوم قليلًا بمفتاح لإيقاف الرشح البطيء",
+        "القيادة ببطء مع مسافة أمان كبيرة مباشرة إلى مركز إطارات قريب",
+        "عدم قيادة السيارة وترتيب سحبها لاستبدال الخرطوم بشكل سليم"
       ],
       "answer": 3,
       "explanation": "قد ينفجر خرطوم المكابح الراشح فجأة عند الكبح الطارئ القوي مما يؤدي لفقدان فوري لقوة التوقف."
     },
     {
       "id": "q5",
-      "question": "بعد توقف السيارة ليلة ممطرة لاحظت طبقة خفيفة من الصدأ البرتقالي السطحي على وجهي أقراص المكابح. ماذا يعني ذلك عادةً؟",
+      "question": "بعد الوقوف ليلة ممطرة غزيرة، غطّت طبقة صدأ برتقالي خفيفة وجهي أقراص المكابح. علامَ يدل ذلك عادة؟",
       "options": [
-        "يجب استبدال الأقراص الأربعة قبل تحريك السيارة",
-        "الصدأ السطحي الخفيف على أقراص الحديد المكشوفة أمر طبيعي في الطقس الرطب ويزول مع أول بضع توقفات لطيفة، بخلاف الأخاديد العميقة والشقوق",
-        "تسرب سائل المكابح إلى جميع العجلات",
-        "ذوبان خراطيم المكابح المطاطية المرنة"
+        "تسرّب الرطوبة داخل سائل المكابح وخروجها على أسطح الأقراص",
+        "صدأ سطحي غير ضار على الحديد المكشوف يزول مع أول توقفات لطيفة",
+        "سخونة زائدة في التيل أفقدته طبقته الواقية من التآكل السطحي",
+        "تآكل الأقراص دون الحد الأدنى للسمك ووجوب استبدالها بشكل عاجل"
       ],
       "answer": 1,
       "explanation": "تتكوّن طبقة صدأ سطحية غير ضارة سريعًا على الحديد الزهر المكشوف في الرطوبة وتُمسح بأول كبح خفيف، بخلاف التآكل والأخاديد والشقوق."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
index 0bca23f..1f50413 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "While shining a torch through a cool car's alloy wheel spokes, what visual clue on the outer brake pad tells you it is time to book a workshop inspection promptly?",
+      "question": "Shining a torch through a cool car's wheel spokes, what visual clue on the outer brake pad means you should book a workshop inspection promptly?",
       "options": [
-        "Light orange surface dust on the disc after a rainy night",
-        "The dark friction lining looks noticeably thinner than its flat metal backing plate",
-        "The brake hose looks dry and matte black",
-        "The wheel rim has four studs instead of five"
+        "A thin film of light orange rust sitting across the exposed iron disc face",
+        "Friction lining looking thinner than its flat metal backing plate",
+        "Fine dark brake dust dusting the inside of the alloy wheel spokes evenly",
+        "A shiny mirror-smooth wear band running cleanly across the rotor surface"
       ],
       "answer": 1,
       "explanation": "Comparing the friction lining thickness to its metal backing plate gives a quick visual warning that pads are nearing the manufacturer's replacement limit."
     },
     {
       "id": "q2",
-      "question": "While stopped at traffic lights with steady foot pressure, you notice the brake pedal slowly sinking closer to the floor. What does this symptom require?",
+      "question": "While waiting at traffic lights with steady pressure on the pedal, you feel the brake pedal slowly sinking toward the floor. What must you do?",
       "options": [
-        "Pumping the accelerator to restore fluid pressure",
-        "Driving faster to cool the brake discs",
-        "Pulling over safely immediately and calling professional recovery because a hydraulic leak or internal master-cylinder seal failure may be present",
-        "Waiting until the next scheduled oil change"
+        "Pump the brake pedal firmly three times and drive gently straight home",
+        "Top up the brake fluid tank at the next petrol station and retest the feel",
+        "Pull over safely now and call recovery for a possible hydraulic failure",
+        "Use engine braking in lower gears gently until your next workshop visit"
       ],
       "answer": 2,
       "explanation": "A sinking pedal indicates hydraulic pressure loss inside the sealed braking system and is a serious stop-immediately emergency."
     },
     {
       "id": "q3",
-      "question": "Why does a quick glance at the OUTER brake pad through the wheel spokes not replace a full workshop brake inspection?",
+      "question": "Why does checking the outer brake pad visually through wheel spokes not replace a full workshop brake inspection?",
       "options": [
-        "Because inner brake pads can wear noticeably faster than outer pads if caliper slide pins stick, and disc thickness must be measured accurately",
-        "Because cars only have brake pads on the outside of each disc",
-        "Because alloy wheels bend the brake pads",
-        "Because brake discs never wear down"
+        "Inner pads can wear faster if pins stick, and discs require measuring",
+        "Front outer pads wear only during reversing, whereas inner pads do forward stops",
+        "Brake discs wear only on the outer rim lip where wheel spokes block the light",
+        "Hydraulic caliper pistons apply pressure solely to the rear drum brake shoes"
       ],
       "answer": 0,
       "explanation": "Sticky slide pins or uneven pistons can wear the hidden inner pad down to metal while the visible outer pad still looks decent."
     },
     {
       "id": "q4",
-      "question": "You spot wet, clear-to-amber oily fluid around the crimped metal fitting of a flexible front brake hose behind the tyre. What should you do?",
+      "question": "You spot damp, clear-to-amber oily fluid around the crimped metal end of a flexible front brake hose behind the tyre. What should you do?",
       "options": [
-        "Wipe it dry with a cloth and wrap electrical tape around the hose",
-        "Top up the reservoir and drive to work gently",
-        "Spray water over the caliper to test for bubbles",
-        "Do NOT drive the vehicle; arrange professional recovery so a qualified mechanic can replace the hose and bleed the brake system properly"
+        "Wipe the fitting clean and monitor the reservoir level over the next week",
+        "Tighten the hose union nut slightly with a spanner to stop the slow seep",
+        "Drive slowly with extra following distance directly to a nearby tyre shop",
+        "Do not drive the car; arrange recovery for proper hose replacement"
       ],
       "answer": 3,
       "explanation": "A weeping flexible brake hose can burst suddenly under hard emergency braking, causing immediate loss of stopping force."
     },
     {
       "id": "q5",
-      "question": "After parking overnight in heavy rain, you notice a thin film of light orange surface rust across the shiny faces of the brake discs. What does this typically mean?",
+      "question": "After sitting overnight in heavy rain, a thin orange rust film coats the shiny faces of the brake discs. What does this usually indicate?",
       "options": [
-        "All four brake discs must be scrapped before moving the car",
-        "Light surface flash rust on bare iron discs is normal in damp weather and normally cleans off during the first few gentle stops, unlike deep grooves or cracks",
-        "The brake fluid has leaked onto every wheel",
-        "The flexible rubber hoses have melted"
+        "Moisture has entered the brake fluid and is seeping out across the rotors",
+        "Harmless flash rust on bare iron that clears after gentle initial stops",
+        "The brake pads have overheated and lost their anti-corrosion coating layer",
+        "The discs have worn past their minimum thickness and need urgent replacing"
       ],
       "answer": 1,
       "explanation": "Unpainted cast-iron rotors develop harmless surface flash rust overnight in damp air, whereas deep scoring, cracks, or blue heat spots indicate real wear or overheating."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
index f818634..f3d805e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا يُمنع تمامًا لمس زجاج الكوارتز الشفاف للمبة هالوجين جديدة بالأصابع العارية؟",
+      "question": "لماذا يجب عدم لمس زجاج الكوارتز الشفاف للمبة هالوجين جديدة بالأصابع العارية؟",
       "options": [
-        "لأن زجاج الهالوجين لزج ويلتصق بالجلد",
-        "لأن زيوت البشرة تترك أثرًا يكوّن نقطة سخونة شديدة عند اشتعال اللمبة مما يسبب احتراقها مبكرًا",
-        "لأن لمس الزجاج يغيّر لون الضوء من أبيض إلى أصفر",
-        "لأن الأصابع العارية تحرق الفيوز الداخلي فورًا"
+        "تقطع الكهرباء الساكنة من الجلد الجاف فتيل التنغستن الدقيق بسهولة",
+        "تكوّن زيوت البشرة بقع سخونة عند التشغيل فتتلف اللمبة مبكرًا",
+        "تعكّر بصمات الأصابع صفاء الزجاج وتشتت الضوء نحو السيارات المقابلة",
+        "تتفاعل رطوبة الأصابع مع الكوارتز وتذيب غطاء الغبار المطاطي الخلفي"
       ],
       "answer": 1,
       "explanation": "تعمل لمبات الهالوجين بحرارة عالية جدًا، وتؤدي آثار بصمات الأصابع إلى تسخين غير متساوٍ يضعف الزجاج ويقصّر عمر اللمبة."
     },
     {
       "id": "q2",
-      "question": "عند فحص ظهر المصباح الأمامي أسفل الغطاء رأيت ملصق تحذير أصفر بعلامة برق يدل على مصباح تفريغ زينون (HID). ماذا تفعل؟",
+      "question": "عند النظر خلف المصباح الأمامي أسفل الغطاء رأيت ملصق برق أصفر يميز مصباح زينون (HID). ماذا تفعل؟",
       "options": [
-        "فك الغطاء الخلفي بسرعة مع ارتداء قفازات قطنية",
-        "رش الماء حول الغطاء لتفريغ أي كهرباء",
-        "إبقاء الوحدة مغلقة وتسليمها لفني مؤهل لأن محولات الزينون تحمل خطر صعقة كهربائية عالية الجهد",
-        "استبدالها بأي لمبة هالوجين عادية من محطة الوقود"
+        "فصل قطب البطارية السالب أولًا والانتظار دقيقة ثم فتح الغطاء الخلفي",
+        "سحب فيش الضفيرة الخلفي بلطف بقفازات مطاطية جافة لفحص التلامس",
+        "ترك الوحدة مغلقة لفني مدرّب بسبب خطر الجهد العالي القاتل",
+        "تبديل المصباح فقط عندما يكون المحرك باردًا تمامًا والمفتاح مغلقًا"
       ],
       "answer": 2,
       "explanation": "تولّد محولات الزينون جهد إشعال قاتلًا ولا يجوز صيانتها إلا بواسطة فنيين مدربين وفق إجراءات العزل المصنعية."
     },
     {
       "id": "q3",
-      "question": "بعد تبديل لمبة هالوجين متاحة لاحظت ليلًا أن الإضاءة مائلة وأن السائقين المقابلين يومضون لك بالضوء. ما الخطأ الشائع الذي تتحقق منه أولًا؟",
+      "question": "بعد تركيب لمبة هالوجين متاحة بدت الإضاءة الليلية مائلة وومض لك السائقون المقابلون. ما الخطأ الشائع الذي تفحصه أولًا؟",
       "options": [
-        "أن قاعدة اللمبة رُكّبت مائلة قليلًا بدل استقرار سنّ المحاذاة باستقامة في مجراه",
-        "أن ضغط الإطارات فُحص وهي باردة",
-        "أن خزان ماء المساحات ممتلئ",
-        "أن باب درج التابلوه بقي مغلقًا"
+        "أن سنّ محاذاة قاعدة اللمبة جالس مائلًا بدل استوائه في مجراه",
+        "أن غطاء الغبار المطاطي ضُغط بقوة زائدة فأمال العاكس الداخلي",
+        "أن اللمبة الجديدة أحدث وأقوى سطوعًا قليلًا من الجهة المقابلة",
+        "أن فيوز الإنارة يحتاج لإعادة ضبط حتى يعاير موازن المصابيح نفسه"
       ],
       "answer": 0,
       "explanation": "أي ميل بسيط في جلوس قاعدة اللمبة يزيح الفتيل عن بؤرة العاكس فيشتت الضوء للأعلى ويبهر السائقين المقابلين."
     },
     {
       "id": "q4",
-      "question": "ما المشكلة التي تظهر غالبًا إذا نسيت إحكام غطاء الغبار المطاطي الخلفي بعد تبديل لمبة أمامية؟",
+      "question": "ما المشكلة التي تظهر عادةً إذا بقي غطاء الغبار المطاطي الخلفي مرتخيًا أو مفقودًا بعد تبديل لمبة أمامية؟",
       "options": [
-        "تفرغ البطارية فورًا أثناء القيادة",
-        "يتوقف المقود عن الالتفاف يسارًا",
-        "ينسد فلتر هواء المحرك",
-        "تدخل الرطوبة والغبار إلى داخل الفانوس مسببة تكثيفًا كثيفًا على العدسة وتآكل العاكس أو التلامسات الكهربائية"
+        "يدخل هواء زائد إلى الفانوس فيبرد فتيل الهالوجين بسرعة مفرطة",
+        "يرتخي نابض تثبيت اللمبة فوق المطبات دون الغطاء الذي يسنده",
+        "تليّن حرارة حجرة المحرك عدسة البلاستيك الخارجية من الخلف فورًا",
+        "تدخل الرطوبة والغبار فتسبب تكثيفًا بالعدسة وتآكلًا بالتلامسات"
       ],
       "answer": 3,
       "explanation": "يعزل الغطاء المطاطي الخلفي الفانوس عن رذاذ الطريق والرطوبة، وتركه مرتخيًا يسبب ضبابًا داخليًا وتآكلًا كهربائيًا."
     },
     {
       "id": "q5",
-      "question": "لماذا يجب دائمًا تركيب لمبة بديلة بنفس رمز الكتيّب الدقيق بدل لمبة غير معتمدة أعلى استطاعة؟",
+      "question": "لماذا يجب أن تطابق اللمبة البديلة رمز كتيّب المالك تمامًا بدل تركيب لمبة غير معتمدة أعلى استطاعة؟",
       "options": [
-        "لأن اللمبات الأعلى استطاعة تومض دائمًا عند الكبح",
-        "لأن اللمبات غير المعتمدة تسحب تيارًا وحرارة زائدة قد تذيب العواكس البلاستيكية والفيش وتسبب إبهارًا غير قانوني",
-        "لأن رموز الكتيّب تشير فقط إلى لون الزجاج",
-        "لأن اللمبات الأعلى لا تناسب علبة الفيوزات"
+        "تعمل اللمبات الأعلى استطاعة ببرودة أكبر وتتأخر في بلوغ سطوعها",
+        "قد تذيب الحرارة والتيار الزائدان العواكس والفيش وتسبب إبهارًا خطرًا",
+        "تسحب اللمبات الأعلى استطاعة طاقتها مباشرة من فيوز أضواء المكابح",
+        "تضمن رموز الكتيّب اشتراك المصباحين الأيمن والأيسر في علبة فيوز واحدة"
       ],
       "answer": 1,
       "explanation": "صُممت الفوانيس والأسلاك والفيوزات بدقة للاستطاعة المعتمدة في كتيّب المالك، وتجاوزها يهدد بإذابة القطع وإبهار الآخرين."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
index eb4ac15..d87433f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why should you NEVER touch the clear quartz glass of a new halogen headlight bulb with bare fingers?",
+      "question": "Why should you never touch the clear quartz glass of a new halogen headlight bulb with bare fingers?",
       "options": [
-        "Because halogen glass is sticky and glues itself to skin",
-        "Because skin oils leave a residue that creates an intense hot spot when the bulb heats up, causing premature bulb failure",
-        "Because touching the glass reverses the headlight beam from white to amber",
-        "Because bare fingers blow the interior fuse immediately"
+        "Static electricity from dry skin can snap the delicate tungsten filament",
+        "Skin oils create hot spots when heated, causing early bulb failure",
+        "Natural fingerprints cloud the glass and scatter light toward oncoming cars",
+        "Moisture on fingertips reacts with quartz and melts the rear rubber dust boot"
       ],
       "answer": 1,
       "explanation": "Halogen bulbs operate at extremely high glass temperatures; oil from fingerprints cooks onto the quartz surface, creating uneven heating that weakens the glass and shortens bulb life."
     },
     {
       "id": "q2",
-      "question": "When checking behind your vehicle's headlight under the bonnet, you spot a yellow lightning-bolt warning label indicating an HID/Xenon discharge lamp. What should you do?",
+      "question": "Looking behind your headlight under the bonnet, you see a yellow lightning-bolt label marking an HID/Xenon lamp. What should you do?",
       "options": [
-        "Twist the back cover off quickly while wearing cotton gloves",
-        "Spray water around the seal to discharge any electricity",
-        "Leave the unit closed and have a qualified technician service it because HID igniters carry a dangerous high-voltage shock hazard",
-        "Replace it with any ordinary halogen bulb from a petrol station"
+        "Disconnect the negative battery post first, wait a minute, and open the cover",
+        "Unplug the rear harness gently with dry rubber gloves to check the connector",
+        "Leave the unit closed for a trained technician due to high-voltage risk",
+        "Swap the lamp only when the engine is stone cold and the light switch is off"
       ],
       "answer": 2,
       "explanation": "HID/Xenon ballasts generate lethal starting voltages and must be serviced only by trained technicians following manufacturer isolation rules."
     },
     {
       "id": "q3",
-      "question": "After replacing an accessible halogen headlight bulb, you notice that night illumination looks crooked and oncoming drivers flash their lights at you. What is a common installation error to check first?",
+      "question": "After fitting an accessible halogen headlight bulb, night beams look crooked and oncoming drivers flash you. What common mistake should you check first?",
       "options": [
-        "The bulb base locating tab was seated slightly crooked inside the holder instead of sitting flat in its notch",
-        "The tyre pressures were checked while cold",
-        "The windscreen washer tank is full",
-        "The glovebox door was left closed"
+        "The bulb locating tab sits crooked rather than flat inside its notch",
+        "The rear rubber dust boot was pressed on too tightly and tilted the reflector",
+        "The replacement bulb is slightly newer and brighter than the opposite lamp",
+        "The lighting fuse needs resetting so the automatic headlamp leveller calibrates"
       ],
       "answer": 0,
       "explanation": "A bulb seated even slightly off its alignment notch shifts the filament out of the reflector's focal point, scattering glare upward into oncoming traffic."
     },
     {
       "id": "q4",
-      "question": "What problem usually develops if you forget to refit the rubber rear dust boot tightly after changing a headlight bulb?",
+      "question": "What problem commonly appears if the rear rubber dust boot is left loose or missing after changing a headlight bulb?",
       "options": [
-        "The battery drains instantly while driving",
-        "The steering wheel stops turning left",
-        "The engine air filter gets blocked",
-        "Moisture and dust enter the headlight assembly, causing heavy condensation inside the lens and corroded reflector or plug contacts"
+        "Excess airflow enters the housing and cools the halogen filament too rapidly",
+        "The bulb retaining spring loosens over bumps without the boot holding it in",
+        "Engine bay heat softens the outer polycarbonate lens from behind immediately",
+        "Moisture and dust enter, causing lens condensation and terminal corrosion"
       ],
       "answer": 3,
       "explanation": "The rear rubber boot keeps road spray and damp air out of the lamp body; leaving it loose quickly leads to fogged lenses and electrical corrosion."
     },
     {
       "id": "q5",
-      "question": "Why should you always fit a replacement bulb with the exact handbook code rather than an unapproved higher-power bulb?",
+      "question": "Why must a replacement exterior bulb match the exact owner-manual code rather than an unapproved higher-power bulb?",
       "options": [
-        "Because higher-power bulbs always flicker when braking",
-        "Because unapproved higher-power bulbs draw excess heat and current that can melt plastic reflectors, overheat wiring plugs, and create illegal glare",
-        "Because handbook codes only refer to glass colour",
-        "Because higher-power bulbs cannot fit inside any fuse box"
+        "Higher-power bulbs run cooler and take longer to reach full brightness cold",
+        "Excess heat and current can melt reflectors, plugs, and cause unsafe glare",
+        "Unapproved higher-power bulbs draw power directly from the brake-light fuse",
+        "Handbook codes ensure both left and right headlights share the same fuse box"
       ],
       "answer": 1,
       "explanation": "Headlight housings, wiring harnesses, and fuses are engineered specifically for the approved bulb rating in the owner manual."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
index 06c8c11..8f3ccdf 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
@@ -122,60 +122,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا تحتاج السيارة إلى شريط تأريض سميك ومجدول بين كتلة المحرك المعدنية وهيكل السيارة المعدني؟",
+      "question": "لماذا تحتاج السيارة إلى شريط تأريض سميك مجدول يربط كتلة المحرك المعدنية بهيكل السيارة الفولاذي؟",
       "options": [
-        "لتعليق المحرك في الهواء إذا انكسر أحد براغيه",
-        "لأن قواعد المحرك المطاطية تعزل المحرك كهربائيًا عن الهيكل، فتحتاج تيارات بادئ التشغيل والمولد إلى جسر عودة موثوق",
-        "لإعادة سائل التبريد إلى المبرد الأمامي",
-        "لإبقاء قفل غطاء المحرك مغلقًا على الطريق السريع"
+        "لتفريغ الكهرباء الساكنة المتولدة من سير الملحقات المطاطي",
+        "لأن قواعد المحرك المطاطية تعزله وتحتاج التيارات لجسر عودة",
+        "لتزويد بادئ التشغيل بطاقة موجبة احتياطية عند ضعف الكابل الرئيسي",
+        "لعزل حساسات حرارة المحرك عن أي تداخل كهربائي من البطارية"
       ],
       "answer": 1,
       "explanation": "تمتص القواعد المطاطية الاهتزازات لكنها لا توصل الكهرباء؛ لذا يؤمّن شريط تأريض المحرك مسار العودة للتيارات العالية."
     },
     {
       "id": "q2",
-      "question": "عند الضغط على دواسة المكابح وتشغيل الإشارة اليمنى يضعف ضوء المكابح الأيمن ويومض ضوء الرجوع بخفوت بالتزامن معه. ما السبب الأكثر شيوعًا؟",
+      "question": "عند الكبح وتشغيل الإشارة اليمنى يضعف ضوء المكابح الأيمن ويومض ضوء الرجوع بخفوت بالتزامن. ما السبب الشائع؟",
       "options": [
-        "قرب نفاد الوقود من الخزان",
-        "ارتفاع ضغط الإطار الخلفي الأيمن",
-        "تآكل أو ارتخاء وصلة تأريض الفانوس الخلفي الأيمن مما يجبر تيار العودة على المرور عبر فتائل اللمبات المجاورة",
-        "انسداد فلتر هواء المحرك"
+        "احتراق فيوز الإنارة الرئيسي داخل علبة التوزيع أسفل غطاء المحرك",
+        "تعليق مرحّل وميض الإشارات وإرسال جهد مضاعف إلى الضفيرة الخلفية",
+        "ضعف تأريض الفانوس الخلفي مما يجبر التيار على المرور باللمبات المجاورة",
+        "انزلاق سير المولد الكهربائي عند تشغيل دائرتي إنارة خلفيتين معًا"
       ],
       "answer": 2,
       "explanation": "عندما يفقد الفانوس الخلفي تأريضه النظيف تبحث الكهرباء عن مسار بديل عكسي عبر اللمبات المجاورة مسببة وميضًا متداخلًا غريبًا."
     },
     {
       "id": "q3",
-      "question": "لماذا قد يؤدي رش طلاء سميك جديد فوق نقطة تأريض بالهيكل أثناء أعمال السمكرة إلى تعطل ملحقات كهربائية؟",
+      "question": "لماذا قد يسبب رش طلاء سميك جديد فوق مسمار تأريض الهيكل توقف ملحقات مجاورة عن العمل؟",
       "options": [
-        "لأن الطلاء يعمل كعازل كهربائي يمنع التلامس المعدني المباشر اللازم لعودة التيار إلى البطارية",
-        "لأن الطلاء يذيب الأسلاك النحاسية فورًا",
-        "لأن الطلاء يعكس قطبية البطارية",
-        "لأن الطلاء يحوّل الفيوزات إلى مرحلات"
+        "يعزل الطلاء الفولاذ ويمنع التلامس المعدني النظيف لعودة التيار",
+        "تتسرب أبخرة الطلاء إلى الغطاء المطاطي وتليّن تلامسات علبة الفيوزات",
+        "يغيّر الطلاء السميك قطبية مسمار التأريض السالب عند تجمع المطر",
+        "تتمدد البراغي المطلية بشكل غير متساوٍ بالحرارة فترتخي من مكانها"
       ],
       "answer": 0,
       "explanation": "تعتمد مسامير التأريض على تلامس معدن نظيف مع معدن؛ ووجود طلاء سميك بين الحلقة والهيكل يخلق مقاومة عالية أو يقطع الدائرة."
     },
     {
       "id": "q4",
-      "question": "يدور بادئ التشغيل ببطء شديد رغم أن الورشة أكدت أن البطارية جديدة ومشحونة بالكامل. ما الفحص البصري المنطقي قبل شراء بادئ تشغيل جديد؟",
+      "question": "يدور بادئ التشغيل ببطء شديد رغم تأكيد الورشة أن البطارية جديدة ومشحونة تمامًا. أي فحص بصري منطقي قبل تبديل بادئ التشغيل؟",
       "options": [
-        "فحص اتجاه فوهات غسيل الزجاج الأمامي",
-        "تفقد سهم اتجاه فلتر هواء المقصورة",
-        "قياس عمق مداس الإطار الاحتياطي",
-        "فحص مشابك البطارية وشريط تأريض المحرك بالهيكل بحثًا عن ارتخاء أو تآكل أخضر أو خيوط مقطوعة"
+        "فحص فيوز مقبس ملحقات المقصورة بحثًا عن أي أثر احتراق داكن",
+        "معاينة أغطية الغبار الخلفية للمصابيح بحثًا عن تكثيف رطوبة ليلي",
+        "التحقق من إضاءة لمبة تحذير المولد بوضوح عند فحص اللمبات",
+        "فحص مشابك البطارية وشريط تأريض المحرك من الصدأ أو التلف أو الارتخاء"
       ],
       "answer": 3,
       "explanation": "يسحب بادئ التشغيل تيارًا عاليًا جدًا؛ وأي مشبك متآكل أو شريط تأريض مقطوع يخنق التيار فيبدو العطل وكأنه بطارية ضعيفة أو بادئ تشغيل تالف."
     },
     {
       "id": "q5",
-      "question": "لماذا يولّد تلامس مفتاح معدني بين القطب الموجب (+) للبطارية والرفرف المعدني غير المطلي شرارة عنيفة فورية؟",
+      "question": "لماذا يولّد وصل مفتاح معدني بين قطب البطارية الموجب (+) وبرغي رفرف غير مطلي شرارة عنيفة؟",
       "options": [
-        "لأن الرفرف المعدني يختزن كهرباء ساكنة من الإطارات",
-        "لأن كامل الهيكل المعدني للسيارة متصل مباشرة بالقطب السالب (-) للبطارية، فيحدث قصر كهربائي مباشر على البطارية",
-        "لأن المفاتيح المعدنية ممغنطة بطبيعتها",
-        "لأن مروحة المبرد تعمل عند لمس الرفرف"
+        "يجمع الرفرف المعدني شحنة عالية الجهد من مجموعة ملفات الإشعال",
+        "يتصل الهيكل المعدني بسالب البطارية فيحدث قصر كهربائي مباشر",
+        "يتفاعل فولاذ المفتاح كيميائيًا مع طلاء قطب الرصاص عند الضغط",
+        "ينشط مرحّل مروحة المبرد فورًا عبر لوح الرفرف المعدني المطلي"
       ],
       "answer": 1,
       "explanation": "مع نظام تأريض الهيكل يصبح كل سطح فولاذي مكشوف في السيارة هو القطب السالب للبطارية، لذا فإن وصله بالموجب يحدث قصرًا مباشرًا."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
index d133c1a..8c8e370 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
@@ -122,60 +122,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why does a car need a dedicated thick braided earth strap between the metal engine block and the metal car body?",
+      "question": "Why does a car need a thick braided earth strap linking the metal engine block to the steel car body?",
       "options": [
-        "To hold the engine up if a bolt breaks",
-        "Because rubber engine mounts insulate the engine electrically from the chassis, so starter and alternator currents need a reliable return bridge",
-        "To carry engine coolant back to the radiator",
-        "To keep the bonnet latch closed at highway speed"
+        "To drain static electricity built up by the rubber serpentine drive belt",
+        "Rubber mounts insulate the engine, so heavy currents need a return bridge",
+        "To supply positive backup power to the starter whenever the main cable dips",
+        "To keep engine temperature sensors isolated from interference by the battery"
       ],
       "answer": 1,
       "explanation": "Rubber mounts absorb vibration but do not conduct electricity; the engine earth strap completes the heavy-current return path for the starter motor and alternator."
     },
     {
       "id": "q2",
-      "question": "When you press the brake pedal and signal right, the right rear brake lamp dims while the reverse lamp flickers dimly in rhythm. What is the most classic cause?",
+      "question": "When you brake and signal right, the right rear brake lamp dims while the reverse lamp blinks faintly in rhythm. What is the classic cause?",
       "options": [
-        "The fuel tank is nearly empty",
-        "The tyre pressure is too high on the right rear wheel",
-        "A corroded or loose earth connection at the right rear light cluster is forcing return current through neighbouring bulb filaments",
-        "The engine air filter is clogged"
+        "A blown main lighting fuse inside the under-bonnet power distribution box",
+        "A sticking indicator flasher relay sending double voltage to the rear loom",
+        "A poor rear cluster earth forcing return current through nearby bulbs",
+        "An alternator belt slipping whenever two rear lighting circuits run at once"
       ],
       "answer": 2,
       "explanation": "When a shared rear lamp cluster loses its clean earth return, electricity seeks an alternate ground path backward through adjacent bulbs, causing strange dim flickering."
     },
     {
       "id": "q3",
-      "question": "Why can fresh thick paint sprayed over a chassis earth point during body-shop work cause electrical accessories to fail?",
+      "question": "Why can fresh thick body-shop paint sprayed over a chassis earth stud cause nearby accessories to stop working?",
       "options": [
-        "Paint acts as an electrical insulator, blocking clean metal-to-metal contact needed for current to return to the battery",
-        "Paint melts copper wires immediately",
-        "Paint reverses the battery polarity",
-        "Paint turns the fuses into relays"
+        "Paint insulates the steel, blocking clean metal-to-metal return contact",
+        "Paint fumes seep into the rubber boot and soften nearby fuse-box contacts",
+        "Thick paint shifts the polarity of the negative stud whenever rain collects",
+        "Painted steel bolts expand unevenly in heat and back out of their threads"
       ],
       "answer": 0,
       "explanation": "Chassis earth studs rely on clean bare metal-to-metal contact under the eyelet; thick paint between the eyelet and body steel creates high resistance or an open circuit."
     },
     {
       "id": "q4",
-      "question": "A car cranks very sluggishly even though a workshop confirmed the battery itself is brand new and fully charged. Which simple visual check makes great logical sense before buying a new starter motor?",
+      "question": "A car cranks very slowly even though a workshop confirmed the battery is new and fully charged. Which visual check makes strong sense before replacing the starter?",
       "options": [
-        "Checking the windscreen washer nozzle aim",
-        "Inspecting the cabin pollen filter arrow",
-        "Measuring the spare tyre tread depth",
-        "Inspecting the battery clamps and the engine-to-body earth strap for looseness, green corrosion, or frayed broken strands"
+        "Checking whether the cabin accessory-socket fuse shows any dark scorch mark",
+        "Inspecting the headlight rear dust boots for trapped overnight condensation",
+        "Verifying that the alternator warning lamp glows cleanly during bulb-check",
+        "Checking battery clamps and the engine earth strap for rust, fray, or play"
       ],
       "answer": 3,
       "explanation": "The starter draws very heavy current; a corroded clamp or frayed engine earth strap chokes that flow and mimics a dead battery or failing starter."
     },
     {
       "id": "q5",
-      "question": "Why does touching a metal spanner between the battery's positive (+) terminal and the unpainted metal wing of the car create an immediate violent spark?",
+      "question": "Why does bridging a metal spanner between the battery positive (+) post and an unpainted wing bolt create a violent spark?",
       "options": [
-        "Because the metal wing stores static electricity from tyres",
-        "Because the entire metal car body is connected directly to the battery's negative (-) terminal, creating a dead short circuit across the battery",
-        "Because spanners are naturally magnetic",
-        "Because the radiator fan switches on when metal touches the wing"
+        "The metal wing collects high-voltage charge from the ignition coil pack",
+        "The metal body connects to battery negative, creating a dead short",
+        "Tool steel reacts chemically with the lead post coating when pressed tight",
+        "The radiator fan relay energises instantly through the painted wing panel"
       ],
       "answer": 1,
       "explanation": "With chassis earth, every bare steel surface on the car IS battery negative—so bridging positive to nearby metal shorts the battery directly."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
index 7b1dc6c..7b94854 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
@@ -123,60 +123,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا يستخدم نظام تبريد المحرك ثرموستات بدل تمرير سائل التبريد مباشرة عبر المبرد منذ لحظة التشغيل البارد؟",
+      "question": "لماذا تستخدم دورة التبريد ثرموستات بدل تمرير سائل التبريد عبر المبرد الأمامي فور التشغيل البارد؟",
       "options": [
-        "لتمكين المحرك من الإحماء سريعًا إلى حرارة التشغيل الفعالة قبل توجيه السائل الساخن للمبرد لتثبيت الحرارة",
-        "لضخ سائل التبريد نحو خزان ماء المساحات",
-        "لإبقاء المبرد فارغًا تمامًا أثناء القيادة على الطرق السريعة",
-        "لمنع مدفأة المقصورة من التسخين نهائيًا"
+        "ليحمي المحرك سريعًا قبل أن ينظّم المبرد حرارة التشغيل الثابتة",
+        "لتبقى مضخة الماء مفصولة حتى يبلغ سائل التبريد درجة الغليان",
+        "لتبني خراطيم المبرد ضغطًا قبل وصول السائل الساخن إلى المقدمة",
+        "لتعكس مروحة التبريد اتجاهها وتساعد في تسخين المحرك مبكرًا"
       ],
       "answer": 0,
       "explanation": "إغلاق الثرموستات باردًا يسرّع إحماء المحرك لاحتراق أنظف وتآكل أقل، ثم يفتح ليحافظ على حرارة تشغيل مستقرة."
     },
     {
       "id": "q2",
-      "question": "في الصباحات الباردة تستغرق سيارتك وقتًا طويلًا جدًا لتسخن، ويهبط مؤشر الحرارة في المنحدرات، وتنفخ المدفأة هواءً فاترًا فقط. ما السبب الكلاسيكي لذلك؟",
+      "question": "في الصباح البارد يسخن المحرك ببطء شديد، ويهبط المؤشر في المنحدرات، وتنفخ المدفأة هواءً فاترًا. ما السبب الشائع؟",
       "options": [
-        "زيادة مستوى سائل المكابح في الخزان",
-        "تعليق الثرموستات مفتوحًا مما يسمح بمرور السائل عبر المبرد باستمرار حتى قبل إحماء المحرك",
-        "طلاء الشبك الأمامي بلون غير مناسب",
-        "ارتخاء مثبّت البطارية المعدني"
+        "ثرموستات عالق مغلقًا يحبس سائل التبريد داخل قلب المبرد الأمامي",
+        "ثرموستات عالق مفتوحًا يمرر سائل التبريد عبر المبرد دون توقف",
+        "غطاء ضغط مبرد يحتجز ضغطًا زائدًا داخل قربة التمدد البلاستيكية",
+        "وحدة تبخير مكيف مسدودة بأوراق الشجر خلف لوحة التابلوه"
       ],
       "answer": 1,
       "explanation": "الثرموستات العالق مفتوحًا يبرد المحرك باستمرار فوق اللازم فيمنع الإحماء الطبيعي ويحرم مبادل التدفئة من السائل الساخن."
     },
     {
       "id": "q3",
-      "question": "لماذا يؤدي غطاء الضغط المحكم على المبرد أو القربة دورًا مهمًا في منع فوران سائل التبريد؟",
+      "question": "كيف يساعد غطاء الضغط المحكم على المبرد أو القربة في منع فوران سائل التبريد؟",
       "options": [
-        "لأنه يضيف وقودًا مباشرًا إلى سائل التبريد",
-        "لأنه يدير مضخة الماء ميكانيكيًا",
-        "لأن إبقاء الدائرة المغلقة تحت ضغط مضبوط يرفع نقطة غليان السائل فيبقى سائلًا عند درجات حرارة التشغيل المرتفعة",
-        "لأنه ينقي غبار الطريق من مدخل هواء المحرك"
+        "يضخ الهواء باستمرار داخل القربة لتبريد الخرطوم العلوي سريعًا",
+        "يعزل مبادل التدفئة كلما تحولت مروحة التبريد إلى السرعة العالية",
+        "الضغط المضبوط في الدورة المغلقة يرفع درجة غليان سائل التبريد",
+        "ينقّي الأملاح الذائبة من السائل قبل دخولها إلى كتلة المحرك"
       ],
       "answer": 2,
       "explanation": "رفع ضغط السائل يرفع درجة غليانه؛ والغطاء الضعيف أو المشروخ يسمح بغليان السائل وفورانه مبكرًا."
     },
     {
       "id": "q4",
-      "question": "أثناء السير البطيء في زحام صيفي خانق ارتفع مؤشر الحرارة فجأة قرب المنطقة الحمراء. ما التصرف الفوري الأكثر أمانًا؟",
+      "question": "في زحام صيفي بطيء يصعد مؤشر الحرارة سريعًا نحو المنطقة الحمراء. ما التصرف الفوري الأكثر أمانًا؟",
       "options": [
-        "مواصلة القيادة بسرعة عالية لإدخال هواء أكثر للمحرك",
-        "التوقف وفك غطاء سائل التبريد فورًا باستخدام منشفة سميكة",
-        "سكب ماء مثلج مباشرة فوق كتلة المحرك الساخنة",
-        "إطفاء المكيف والتوقف بأمان فورًا وإطفاء المحرك وتركه يبرد تمامًا قبل الفحص أو طلب السحب"
+        "التسارع في مسار مفتوح فورًا ليبرد تيار الهواء السريع الشبك الأمامي",
+        "التوقف وفك غطاء القربة ببطء بقطعة قماش سميكة لتنفيس البخار",
+        "ترك المحرك يدور مع رفع الغطاء وسكب ماء بارد فوق الخراطيم",
+        "إطفاء المكيف والتوقف بأمان وإطفاء المحرك وتركه يبرد تمامًا"
       ],
       "answer": 3,
       "explanation": "التوقف الآمن والإطفاء الفوري يمنعان فتل رأس المحرك، والانتظار حتى البرودة التامة يجنبك حروق البخار المنفجر."
     },
     {
       "id": "q5",
-      "question": "لماذا يجب عدم ملء نظام تبريد المحرك بماء صنبور عادي غني بالأملاح لفترات طويلة بدل سائل التبريد المعتمد؟",
+      "question": "لماذا ينبغي تجنب استخدام ماء الصنبور العادي طويلًا بدل سائل التبريد الموصى به؟",
       "options": [
-        "لأن ماء الصنبور يسبب تآكلًا غير متساوٍ في الإطارات",
-        "لأن ماء الصنبور يفتقر لموانع التآكل ويرسّب الأملاح في القنوات الضيقة ويغلي أسرع وقد يتجمد ويشق كتلة المحرك شتاءً",
-        "لأن ماء الصنبور يذيب جنوط العجلات المعدنية",
-        "لأن الماء العادي يوقف دوران المروحة الكهربائية"
+        "يتدفق الماء العادي بكثافة عالية داخل أنابيب المبرد الضيقة باردًا",
+        "يسبب ماء الصنبور الصدأ والتكلس ويغلي أسرع وقد يتجمد شتاءً",
+        "يتمدد الماء العادي أقل بكثير فيطلق تحذيرات انخفاض المستوى",
+        "يذيب الماء العادي أختام السيليكون المطاطية داخل بكرة مضخة الماء"
       ],
       "answer": 1,
       "explanation": "يحمي سائل التبريد المعتمد من الصدأ الداخلي والتكلس المعدني ويرفع مقاومة الغليان والتجمد."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
index 50899d9..87f2f5e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
@@ -123,60 +123,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why does an engine cooling system use a thermostat instead of sending coolant straight through the radiator from the moment you start cold?",
+      "question": "Why does an engine cooling loop use a thermostat instead of routing coolant through the front radiator immediately on a cold start?",
       "options": [
-        "To let the engine warm up briskly to its efficient operating temperature before routing hot coolant through the radiator to hold steady heat",
-        "To pump coolant into the windscreen washer tank",
-        "To keep the radiator completely empty while driving on highways",
-        "To stop the cabin heater from ever getting warm"
+        "So the engine warms up briskly before the radiator regulates steady heat",
+        "So the water pump stays disengaged until the coolant reaches boiling point",
+        "So radiator hoses can build pressure before hot liquid reaches the front",
+        "So the electric cooling fan can reverse direction and pre-heat the engine"
       ],
       "answer": 0,
       "explanation": "A closed thermostat warms the engine quickly for clean combustion and lower wear, then opens to maintain steady operating temperature."
     },
     {
       "id": "q2",
-      "question": "On cool mornings, your car takes a very long time to warm up, the temperature needle drops while cruising downhill, and the cabin heater blows only lukewarm air. What is a classic cause?",
+      "question": "On cool mornings, the engine warms very slowly, the gauge drops on long downhills, and the cabin heater blows barely lukewarm. What is a classic cause?",
       "options": [
-        "The brake fluid reservoir is overfilled",
-        "The thermostat has stuck open, letting coolant flow through the radiator constantly even before the engine is warm",
-        "The radiator grille is painted the wrong colour",
-        "The battery hold-down bracket is loose"
+        "A thermostat stuck closed, trapping coolant inside the radiator core",
+        "A thermostat stuck open, sending coolant through the radiator nonstop",
+        "A radiator pressure cap holding excess pressure inside the expansion tank",
+        "An air-conditioning evaporator clogged with leaves behind the dashboard"
       ],
       "answer": 1,
       "explanation": "A stuck-open thermostat over-cools the engine continuously, preventing normal warm-up and starving the cabin heater of hot coolant."
     },
     {
       "id": "q3",
-      "question": "Why does a sealed radiator or expansion-tank pressure cap play such an important role in preventing boil-over?",
+      "question": "How does a sealed radiator or expansion-tank pressure cap help prevent coolant from boiling over?",
       "options": [
-        "It adds fuel directly to the coolant",
-        "It drives the water pump mechanically",
-        "Holding the sealed circuit under controlled pressure raises the coolant's boiling point so it stays liquid at hot operating temperatures",
-        "It filters road dust out of the engine intake"
+        "It pumps air continuously into the tank to cool the hot upper hose quickly",
+        "It isolates the heater core whenever the cooling fan switches to high speed",
+        "Controlled pressure in the sealed loop raises the coolant boiling point",
+        "It filters dissolved minerals out of the coolant before they enter the block"
       ],
       "answer": 2,
       "explanation": "Pressurising liquid coolant raises its boiling temperature; a weak or cracked pressure cap lets coolant boil and escape early."
     },
     {
       "id": "q4",
-      "question": "While driving slowly in heavy summer traffic, the temperature gauge suddenly climbs near the red zone. What is the safest immediate action?",
+      "question": "In slow summer traffic, the temperature needle climbs rapidly toward the red zone. What is the safest immediate action?",
       "options": [
-        "Keep driving at highway speed to blow air over the engine",
-        "Pull over and unscrew the coolant cap right away with a thick towel",
-        "Pour ice-cold water straight onto the hot engine block",
-        "Switch off the air conditioning, pull over safely promptly, shut off the engine, and let it cool completely before inspecting or calling recovery"
+        "Accelerate into an open lane quickly so faster wind cools the front grille",
+        "Pull over and crack the expansion cap slowly with a thick rag to vent steam",
+        "Keep the engine idling with the bonnet raised and pour cool water over hoses",
+        "Turn off the A/C, pull over safely, shut off the engine, and let it cool"
       ],
       "answer": 3,
       "explanation": "Stopping safely and shutting off promptly prevents warping the cylinder head, and waiting until completely cold avoids explosive steam scalds."
     },
     {
       "id": "q5",
-      "question": "Why should you NOT fill an engine's cooling system with plain mineral-rich tap water long-term instead of proper coolant?",
+      "question": "Why should you avoid running plain mineral-rich tap water long-term instead of factory-specified coolant?",
       "options": [
-        "Tap water makes the tyres wear unevenly",
-        "Plain tap water lacks corrosion inhibitors, leaves mineral scale deposits in narrow passages, boils sooner, and can freeze and crack the engine block in cold weather",
-        "Tap water dissolves metal wheel rims",
-        "Plain water stops the electric fan from spinning"
+        "Plain water flows too thick through narrow radiator tubes on cold starts",
+        "Tap water causes rust and mineral scale, boils sooner, and can freeze",
+        "Tap water expands far less than antifreeze and triggers low-level warnings",
+        "Plain water dissolves silicone rubber seals inside the water pump pulley"
       ],
       "answer": 1,
       "explanation": "Proper manufacturer-specified coolant prevents internal rust, stops mineral scale, raises boiling resistance, and protects against freezing."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
index e7c9fd0..566ce5d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
@@ -121,58 +121,58 @@
       "id": "q1",
       "question": "أثناء القيادة على طريق سريع أضاءت لمبة إبريق الزيت الحمراء بثبات. ما التصرف الأكثر أمانًا؟",
       "options": [
-        "القيادة بهدوء حتى أقرب محطة وقود لشراء زيت محرك",
-        "التوقف في مكان آمن بأسرع وقت ممكن وإطفاء المحرك فورًا",
-        "التبديل إلى غيار أدنى لرفع دوران المحرك واستعادة الضغط",
-        "الانتظار بضع دقائق لمعرفة إن كانت ستتحول إلى اللون الأصفر"
+        "تخفيف السرعة والقيادة بهدوء إلى أقرب محطة وقود لتزويد الزيت",
+        "التوقف في مكان آمن فورًا وإطفاء المحرك دون أي تأخير",
+        "التبديل إلى غيار أدنى لرفع دوران المحرك ومساعدة الضغط على التعافي",
+        "مراقبة مؤشر الحرارة أولًا والتوقف فقط إذا بدأت حرارة المحرك ترتفع"
       ],
       "answer": 1,
       "explanation": "تحذر لمبة ضغط الزيت الحمراء من انقطاع أو هبوط خطير في التزييت، ومواصلة القيادة قد تتلف المحرك سريعًا، لذا يلزم التوقف الآمن وإطفاء المحرك فورًا."
     },
     {
       "id": "q2",
-      "question": "علامَ يدل وميض لمبة فحص المحرك الصفراء مقارنة بإضاءتها الثابتة؟",
+      "question": "كيف يختلف وميض لمبة فحص المحرك الصفراء عن إضاءتها الثابتة؟",
       "options": [
-        "قرب نفاد ماء مساحات الزجاج الأمامي",
-        "إجراء فحص اعتيادي بعد التزود بالوقود",
-        "وجود تقطيع نشط وشديد قد يتلف المحول الحفاز إذا واصلت القيادة",
-        "تحوّل المصابيح الأمامية تلقائيًا إلى الضوء العالي"
+        "يعني الوميض أن موعد الصيانة الدورية المبرمج قد حان للتو",
+        "يعني الوميض أن غطاء فتحة الوقود لم يُغلق بإحكام بعد التزود بالوقود",
+        "ينذر الوميض بتقطيع شديد ونشط يستدعي التوقف الآمن العاجل",
+        "يشير الوميض إلى أن حاسوب السيارة يجري فحصًا ذاتيًا مؤقتًا"
       ],
       "answer": 2,
       "explanation": "تسمح اللمبة الصفراء الثابتة غالبًا بالقيادة الحذرة لترتيب الفحص، بينما يشير الوميض إلى عطل نشط خطير يستدعي التوقف الآمن فورًا."
     },
     {
       "id": "q3",
-      "question": "ما الهدف من فحص اللمبات الوجيز عند إدارة المفتاح إلى وضع التشغيل قبل تدوير المحرك؟",
+      "question": "لماذا تضيء جميع لمبات التحذير للحظات عند إدارة المفتاح إلى وضع التشغيل قبل تدوير المحرك؟",
       "options": [
-        "التأكد من أن لمبات التحذير نفسها تعمل وليست محترقة أو مخفية",
-        "تسخين سائل المكابح قبل الانطلاق بالسيارة",
-        "إعادة ضبط تذكير الصيانة الدورية تلقائيًا",
-        "اختبار ما إذا كانت الإطارات منفوخة بشكل سليم"
+        "لإثبات أن كل لمبة تحذير تعمل وليست محترقة أو مغطاة",
+        "لإظهار أن كل حساس قد سجل عطلًا نشطًا يحتاج إلى مسح",
+        "لإتاحة الوقت لمضخة الوقود والمولد لإتمام بناء الضغط اللازم",
+        "لإعادة ضبط التنبيهات الصفراء البسيطة تلقائيًا قبل بدء التشغيل"
       ],
       "answer": 0,
       "explanation": "إضاءة جميع لمبات التحذير للحظات تثبت أن مؤشرات السلامة الحيوية مثل الزيت والمكابح والوسائد الهوائية صالحة للعمل."
     },
     {
       "id": "q4",
-      "question": "أضاءت لمبة ضغط الإطارات الصفراء بثبات بينما تبدو السيارة متزنة وتوجيهها مستقيم. ماذا تفعل بعد ذلك؟",
+      "question": "أضاءت لمبة ضغط الإطارات الصفراء بثبات بينما تبدو السيارة متزنة وتوجيهها مستقيم. ماذا تفعل؟",
       "options": [
-        "الضغط بقوة على المكابح فورًا وسط مسار السير",
-        "تجاهلها حتى الصيانة السنوية القادمة لأن الأضواء الصفراء اختيارية",
-        "فصل البطارية لإخفاء الإشارة من اللوحة",
-        "التوقف في مكان آمن قريبًا لفحص الإطارات الأربعة بصريًا والتحقق من ضغطها وفق ملصق السيارة"
+        "مواصلة القيادة حتى موعد تغيير الزيت القادم ما دام الإطار يبدو ممتلئًا",
+        "الضغط على زر إعادة الضبط في اللوحة أولًا ليعاود الحساس المعايرة",
+        "التوقف الفوري في المسار الحالي دون تحريك السيارة مترًا إضافيًا",
+        "التوقف في مكان آمن قريبًا لفحص الإطارات وقياس ضغطها البارد"
       ],
       "answer": 3,
       "explanation": "يشير التنبيه الأصفر الثابت إلى ضرورة الفحص القريب؛ ومعاينة الإطارات في مكان آمن تمنع القيادة على إطار ناقص الضغط أو مثقوب."
     },
     {
       "id": "q5",
-      "question": "بعد تحرير مكبح اليد بالكامل بقيت لمبة المكابح الحمراء مضاءة. لماذا يجب عدم متابعة الرحلة؟",
+      "question": "بعد تحرير مكبح اليد بالكامل بقيت لمبة المكابح الحمراء مضاءة. لماذا يجب التوقف عن القيادة؟",
       "options": [
-        "لأن ذلك يعني توقف مدفأة المقصورة عن العمل",
-        "لأنها تشير إلى نقص سائل المكابح أو خلل في النظام الهيدروليكي يضعف قدرة التوقف",
-        "لأنها تعني فقط أن مزيل ضباب الزجاج الخلفي يعمل",
-        "لأنها تحذر من زيادة شحن البطارية"
+        "لأن كابل مكبح اليد عالق وقد يسبب تآكلًا بسيطًا في الإطارات الخلفية",
+        "لأن نقص سائل المكابح أو خللًا هيدروليكيًا قد يضعف قدرة التوقف بشدة",
+        "لأن ميزة منع الانغلاق متوقفة مع بقاء الكبح الهيدروليكي العادي سليمًا",
+        "لأن تيل المكابح يقترب من حد التآكل ويحتاج إلى حجز موعد الشهر القادم"
       ],
       "answer": 1,
       "explanation": "استمرار إضاءة لمبة المكابح الحمراء مع تحرير مكبح اليد يدل على مشكلة خطيرة في السائل أو الدائرة الهيدروليكية، ويجب فحص المركبة أو سحبها قبل قيادتها."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
index fda7790..5b9127d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
@@ -121,58 +121,58 @@
       "id": "q1",
       "question": "While cruising on a highway, the red oil-can warning light illuminates steadily. What is the safest action?",
       "options": [
-        "Drive gently to the next service station to buy engine oil",
-        "Pull over to a safe spot as soon as possible and switch the engine off promptly",
-        "Shift to a lower gear to raise engine speed and restore pressure",
-        "Wait to see if the light turns amber after a few minutes"
+        "Reduce speed and drive gently to the nearest fuel station to top up the oil",
+        "Pull over to a safe spot promptly and switch the engine off straight away",
+        "Downshift briefly to raise engine speed and help oil pressure recover",
+        "Watch the temperature gauge first and stop only if the engine begins to warm"
       ],
       "answer": 1,
       "explanation": "A red oil pressure lamp warns that engine lubrication has failed or dropped dangerously. Continuing to drive can destroy the engine quickly, so pulling over safely and shutting off immediately is essential."
     },
     {
       "id": "q2",
-      "question": "What does a flashing amber engine management light typically indicate compared with a steady one?",
+      "question": "How does a flashing amber engine light differ from a steady amber engine light?",
       "options": [
-        "The windscreen washer reservoir is nearly empty",
-        "A normal system check is running after refuelling",
-        "An active severe misfire that can damage the catalytic converter if you keep driving",
-        "The headlights have switched automatically to main beam"
+        "A flashing light means an upcoming routine service interval has just elapsed",
+        "A flashing light means the fuel cap was left slightly loose after refuelling",
+        "A flashing light warns of an active severe misfire needing an urgent stop",
+        "A flashing light shows the diagnostic computer is running a temporary self-test"
       ],
       "answer": 2,
       "explanation": "A steady amber engine light usually allows cautious driving to arrange a scan, whereas a flashing engine light signals an active severe fault that requires stopping safely right away."
     },
     {
       "id": "q3",
-      "question": "What is the purpose of the brief ignition bulb-check when you turn the key to ON before starting?",
+      "question": "Why do all dashboard warning lamps light up briefly when you turn the ignition to ON before starting?",
       "options": [
-        "To confirm that the warning lamps themselves are working and not burnt out or hidden",
-        "To warm up the brake fluid before moving off",
-        "To reset the scheduled maintenance reminder automatically",
-        "To test whether the tyres are properly inflated"
+        "To prove each warning lamp works and is not burnt out or covered",
+        "To show that every sensor has detected an active fault to clear",
+        "To allow the fuel pump and alternator to finish building pressure",
+        "To reset minor amber reminders automatically before the engine starts"
       ],
       "answer": 0,
       "explanation": "Illuminating every warning lamp briefly proves that vital safety indicators—such as oil pressure, airbag, and brake lights—are functional."
     },
     {
       "id": "q4",
-      "question": "A steady amber tyre pressure light comes on, and the car feels stable and steers straight. What should you do next?",
+      "question": "A steady amber tyre pressure light comes on, yet the car steers straight and feels stable. What should you do?",
       "options": [
-        "Slam the brakes immediately in the active traffic lane",
-        "Ignore it until the next annual service because amber lights are optional",
-        "Disconnect the battery to make the light disappear",
-        "Pull into a safe spot soon to visually inspect all four tyres and check pressures against the vehicle placard"
+        "Continue driving until the next routine oil service if no tyre looks flat",
+        "Press the dashboard reset button first so the sensor recalibrates itself",
+        "Stop immediately in the nearest lane without moving the car any further",
+        "Pull into a safe spot soon to inspect all tyres and check cold pressures"
       ],
       "answer": 3,
       "explanation": "A steady amber alert means the system needs timely attention. Checking all tyres safely soon prevents driving on an underinflated or punctured tyre."
     },
     {
       "id": "q5",
-      "question": "When you release the parking brake fully, the red brake warning light stays on. Why should you not continue your journey?",
+      "question": "After releasing the parking brake fully, the red brake warning lamp stays lit. Why should you stop driving?",
       "options": [
-        "It means the cabin heater will stop working",
-        "It indicates low brake fluid or a hydraulic braking fault that can compromise stopping ability",
-        "It only shows that the rear window demister is active",
-        "It warns that the battery is overcharging"
+        "The parking brake cable is stuck and will wear down the rear tyres slightly",
+        "Low brake fluid or a hydraulic fault may seriously reduce stopping power",
+        "The anti-lock feature is disabled, though normal hydraulic braking is unaffected",
+        "The brake pads are approaching their wear limit and need booking next month"
       ],
       "answer": 1,
       "explanation": "A red brake warning that remains lit with the parking brake released signals a critical hydraulic or fluid-level issue; the vehicle should be inspected or recovered before further driving."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
index a736296..2b4cba9 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
@@ -116,58 +116,58 @@
       "id": "q1",
       "question": "لماذا يجب مسح مقياس زيت المحرك وإعادة إدخاله بالكامل قبل قراءة المستوى؟",
       "options": [
-        "لتسخين القضيب المعدني قبل أخذ القياس",
-        "لأن الزيت المتناثر على المقياس أثناء القيادة قد يُظهر مستوى الزيت ممتلئًا على غير الحقيقة",
-        "لتصريف الزيت القديم من حوض المحرك",
-        "لأن المقياس لا يعطي قراءة إلا على الوجه الثاني"
+        "لأن المسح يزيل الرواسب المؤكسدة العالقة بشكل دائم عند العلامة السفلية",
+        "لأن الزيت المتناثر في الأنبوب أثناء السير قد يُظهر المستوى المنخفض ممتلئًا",
+        "لأن السحبة الأولى تجذب الزيت للأسفل قبل أن يستقر مستواه داخل الحوض",
+        "لأن إعادة الإدخال تبرّد الطرف المعدني ليلتصق أثر الزيت عليه بانتظام أكبر"
       ],
       "answer": 1,
       "explanation": "يتناثر الزيت داخل أنبوب المقياس أثناء السير؛ لذا فإن مسحه وتجفيفه ثم إعادة إدخاله يمنحك القراءة الحقيقية لمستوى الزيت في الحوض."
     },
     {
       "id": "q2",
-      "question": "عرض عليك صديق سائل تبريد أخضر متبقيًا لديه لأن السائل في قربة سيارتك يبدو أخضر أيضًا. ما التصرف الأسلم؟",
+      "question": "عرض عليك صديق سائل تبريد أخضر متبقيًا لديه لأن السائل في قربتك أخضر أيضًا. ما الذي يجب التحقق منه أولًا؟",
       "options": [
-        "سكبه فورًا لأن تطابق اللون يعني دائمًا تطابق التركيبة الكيميائية",
-        "التحقق أولًا من المواصفة الدقيقة لسائل التبريد في كتيّب المالك لأن اللون وحده لا يضمن التوافق",
-        "خلطه بماء الصنبور أولًا ليتجانس مع أي نوع آخر",
-        "فتح غطاء المبرد أثناء دوران المحرك وتزويده من الأعلى"
+        "معرفة إن كانت العبوة المتبقية مخففة بماء الصنبور أم مركّزة",
+        "التأكد من أن السائلين يحملان درجة الانزلاق نفسها بين الأصابع بالقفازات",
+        "التأكد من دفء غطاء المبرد بدرجة تسمح بامتزاج السائلين بانتظام",
+        "التحقق من المعيار الكيميائي الدقيق لسائل التبريد في كتيّب المالك"
       ],
-      "answer": 1,
+      "answer": 3,
       "explanation": "تختلف الصبغات بين الشركات المصنّعة، وخلط تركيبات تبريد غير متوافقة قد يسبب ترسبات تسد المبرد وتضر بالنظام."
     },
     {
       "id": "q3",
-      "question": "ماذا تعني قراءة منخفضة لزيت المحرك إذا كانت السيارة متوقفة على منحدر واضح؟",
+      "question": "فحصت زيت المحرك أثناء الوقوف على منحدر واضح فظهرت علامة منخفضة. ماذا تخبرك هذه القراءة؟",
       "options": [
-        "أن المحرك يحتاج حتمًا إلى تغيير زيت كامل فورًا",
-        "أن القراءة غير موثوقة ويجب نقل السيارة إلى أرض مستوية قبل الاعتماد على مقياس الزيت",
-        "أن سائل التبريد قد تسرب إلى حوض الزيت",
-        "أن أنبوب مقياس الزيت مسدود"
+        "القراءة غير موثوقة حتى تعيد الفحص على أرض مستوية تمامًا",
+        "المحرك ينقصه الزيت ويحتاج إلى تزويد قبل تشغيله",
+        "فلتر الزيت يحتجز كمية إضافية في الجهة المنخفضة من جسم المحرك",
+        "ينبغي الاعتماد على الجهة الأعلى من طرف المقياس لتعويض الميل"
       ],
-      "answer": 1,
+      "answer": 0,
       "explanation": "يميل الزيت داخل الحوض بعيدًا عن طرف المقياس أو نحوه على المنحدرات؛ لذا تشترط القراءة الصحيحة أرضًا مستوية."
     },
     {
       "id": "q4",
-      "question": "لماذا لا ينبغي الاكتفاء بتزويد خزان سائل المكابح المنخفض ونسيان الأمر؟",
+      "question": "لماذا لا ينبغي الاكتفاء بتزويد خزان سائل المكابح المنخفض ومواصلة القيادة؟",
       "options": [
-        "لأن سائل المكابح يتبخر بسرعة كل أسبوع",
-        "لأن سائل المكابح يُستخدم لسلك مكبح اليد فقط",
-        "لأن هبوط مستوى السائل يدل عادةً على تآكل تيل المكابح أو تسرب هيدروليكي يتطلب فحصًا",
-        "لأن تزويده يعطل عمل مساحات الزجاج"
+        "لأن السائل الجديد يحتاج إلى تنفيس في الورشة قبل أن يمتزج بالسائل القديم",
+        "لأن سائل المكابح يتبخر طبيعيًا كل موسم ويحتاج إلى تبديل كامل بدل التزويد",
+        "لأن انخفاض المستوى يدل عادة على تآكل التيل أو تسرب هيدروليكي يستوجب الفحص",
+        "لأن الزيادة البسيطة تجعل مفتاح التحذير يقفل مكبح اليد تلقائيًا"
       ],
       "answer": 2,
       "explanation": "نظام المكابح دائرة مغلقة؛ وانخفاض السائل يعني تآكل التيل أو وجود تسرب، مما يستوجب فحص المكابح بشكل سليم."
     },
     {
       "id": "q5",
-      "question": "ما الضرر الذي قد يحدث عند ملء زيت المحرك فوق علامة الحد الأقصى بكثير؟",
+      "question": "ما الخطر الرئيسي لملء زيت المحرك فوق علامة الحد الأقصى بكثير على المقياس؟",
       "options": [
-        "يعمل المحرك ببرودة أكبر ويقل استهلاك الوقود",
-        "يخفق عمود المرفق الزيت الزائد فيكوّن رغوة تضعف التزييت وتهدد صوف المحرك بالتسرب",
-        "يتصرف الزيت الزائد تلقائيًا إلى خزان ماء المساحات",
-        "لا يحدث أي ضرر لأن الزيت الإضافي يزيد الحماية دائمًا"
+        "يبطئ الزيت الكثيف مروحة التبريد ويرفع ضغط المبرد عند التوقف",
+        "تخفق الأجزاء المتحركة الزيت ليصبح رغوة تضر بالتزييت والأختام",
+        "يغمر الزيت الزائد علبة فلتر الهواء فور بدء تشغيل المحرك",
+        "يمنع حجم الزيت الزائد سدادة أنبوب المقياس من الإغلاق بإحكام"
       ],
       "answer": 1,
       "explanation": "الزيت الزائد يتعرض للخفق من الأجزاء الدوارة فيتحول إلى رغوة لا تزيّت جيدًا وقد يضغط على الأختام ويسبب تسربات."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
index a4b033e..fa08a66 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
@@ -116,58 +116,58 @@
       "id": "q1",
       "question": "Why must you wipe the engine oil dipstick clean and reinsert it fully before reading the level?",
       "options": [
-        "To warm the metal rod before measuring",
-        "Because oil splashed onto the blade while driving can make a low oil level look falsely full",
-        "To remove old oil from the engine sump",
-        "Because dipsticks only show a reading on the second side"
+        "Wiping clears oxidized residue that sticks permanently near the lower notch",
+        "Oil splashed up the tube while driving can make a low level appear full",
+        "The first withdrawal pulls oil downward until the sump level finishes settling",
+        "Reinserting the blade cools the metal tip so the oil mark clings more evenly"
       ],
       "answer": 1,
       "explanation": "Driving splashes oil up the dipstick tube. Wiping the rod dry and reinserting it gives a true measurement of the resting oil level in the sump."
     },
     {
       "id": "q2",
-      "question": "A friend offers you leftover green coolant because the liquid in your expansion tank looks greenish. What is the safest response?",
+      "question": "A friend offers leftover green coolant because the liquid in your tank looks green too. What should you check first?",
       "options": [
-        "Pour it in immediately because matching dye colours are always chemically identical",
-        "Check the exact coolant specification in your owner manual first because dye colour alone does not prove compatibility",
-        "Mix it with tap water first so it blends with any formula",
-        "Open the radiator cap while the engine is running and top up from the top"
+        "Confirm whether the leftover bottle is mixed with tap water or concentrated",
+        "Check that both liquids feel equally slippery between two gloved fingertips",
+        "Check that the radiator cap is warm enough for the two fluids to blend evenly",
+        "Verify the exact coolant chemistry standard listed in your owner manual"
       ],
-      "answer": 1,
+      "answer": 3,
       "explanation": "Manufacturers use dyes differently across brands; mixing incompatible coolant chemistries can create sludge and damage cooling components."
     },
     {
       "id": "q3",
-      "question": "What does a noticeably low engine oil reading on a steep driveway tell you?",
+      "question": "You check engine oil while parked on a noticeable driveway slope and see a low mark. What does that reading tell you?",
       "options": [
-        "The engine definitely needs a full oil change immediately",
-        "Nothing reliable yet—you must move the car to flat, level ground before trusting the dipstick reading",
-        "The coolant has leaked into the sump",
-        "The dipstick tube is blocked"
+        "The reading is unreliable until you recheck on flat, level ground",
+        "The engine is low on oil and needs a top-up before starting the car",
+        "The oil filter is retaining extra oil on the downhill side of the block",
+        "You should read only the higher side of the dipstick blade to compensate"
       ],
-      "answer": 1,
+      "answer": 0,
       "explanation": "A slope tilts the oil inside the sump away from or towards the dipstick tip, so accurate checks always require level ground."
     },
     {
       "id": "q4",
-      "question": "Why should you NOT simply top up a low brake fluid reservoir and forget about it?",
+      "question": "Why should you not simply top up a low brake fluid reservoir and continue driving?",
       "options": [
-        "Because brake fluid evaporates rapidly every week",
-        "Because brake fluid is only used for the parking brake cable",
-        "Because dropping brake fluid usually signals worn brake pads or a hydraulic leak that needs inspection",
-        "Because topping up brake fluid disables the windscreen washers"
+        "Fresh brake fluid requires workshop bleeding before it can mix with older fluid",
+        "Brake fluid evaporates normally each season and needs a full flush rather than topping up",
+        "A falling level usually signals worn brake pads or a hydraulic leak needing inspection",
+        "Overfilling slightly causes the brake warning switch to lock the parking brake shut"
       ],
       "answer": 2,
       "explanation": "The brake circuit is sealed. Fluid level falls as pads wear down or if a line or caliper leaks, so low fluid requires a proper brake inspection."
     },
     {
       "id": "q5",
-      "question": "What happens if you accidentally overfill engine oil far past the maximum mark on the dipstick?",
+      "question": "What is the main risk of overfilling engine oil well past the maximum mark on the dipstick?",
       "options": [
-        "The engine runs noticeably cooler and uses less fuel",
-        "The spinning crankshaft can whip the oil into foam, harming lubrication and risking seal leaks",
-        "The extra oil automatically drains into the washer reservoir",
-        "Nothing happens because extra oil simply improves protection"
+        "Thick oil slows the cooling fan and raises radiator pressure at idle",
+        "Moving parts can whip the oil into foam, harming lubrication and seals",
+        "Excess oil floods the air filter housing as soon as you start the engine",
+        "Higher oil volume prevents the dipstick seal from closing tightly again"
       ],
       "answer": 1,
       "explanation": "Overfilled oil can be aerated by moving engine parts into foam that lubricates poorly and can force oil past seals or into the intake."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
index d8fba91..75ec1d1 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
@@ -112,60 +112,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "في أي شوط من أشواط المحرك الرباعي يكون صماما السحب والعادم مغلقين معًا بينما يتحرك المكبس للأعلى؟",
+      "question": "في أي شوط من دورة الأشواط الأربعة يكون صماما السحب والعادم مغلقين معًا بينما يتحرك المكبس للأعلى؟",
       "options": [
         "شوط السحب",
         "شوط الانضغاط",
-        "شوط العادم",
-        "شوط التبريد"
+        "شوط القدرة والتمدد",
+        "شوط طرد العادم"
       ],
       "answer": 1,
       "explanation": "في شوط الانضغاط يُغلق الصمامان بإحكام ليضغط المكبس الصاعد الهواء أو خليط الوقود والهواء قبل الإشعال."
     },
     {
       "id": "q2",
-      "question": "كيف يختلف محرك الديزل رباعي الأشواط عن محرك البنزين عند بداية شوط القدرة؟",
+      "question": "كيف يختلف الإشعال في بداية شوط القدرة بين محرك الديزل رباعي الأشواط ومحرك البنزين؟",
       "options": [
-        "يتخطى محرك الديزل شوط الانضغاط تمامًا",
-        "يستخدم محرك الديزل شمعتي إشعال في كل أسطوانة بدل واحدة",
-        "يحقن محرك الديزل الوقود في هواء مضغوط شديد السخونة فيشتعل ذاتيًا دون شمعة إشعال",
-        "لا يحتوي محرك الديزل على عمود مرفق"
+        "يشغل محرك الديزل شمعتي إشعال معًا لتحقيق احتراق أنظف",
+        "يسحب محرك الديزل خليطًا ممزوجًا قبل إغلاق صمام السحب",
+        "يحقن محرك الديزل الوقود في هواء مضغوط ساخن دون شمعة إشعال",
+        "يؤخر محرك الديزل إغلاق صمام العادم لإعادة تدوير الحرارة للشوط التالي"
       ],
       "answer": 2,
       "explanation": "يعتمد محرك البنزين على شرارة شمعة الإشعال، بينما يضغط محرك الديزل الهواء حتى تشتعل دفعة الوقود المحقونة بحرارته مباشرة."
     },
     {
       "id": "q3",
-      "question": "ما الوظيفة الميكانيكية الرئيسية لعمود المرفق داخل المحرك؟",
+      "question": "ما الوظيفة الميكانيكية الرئيسية لعمود المرفق في أسفل المحرك؟",
       "options": [
-        "تحويل حركة المكابس المستقيمة صعودًا وهبوطًا إلى حركة دورانية سلسة",
-        "تنقية الهواء الداخل للمحرك من الغبار",
-        "فتح قفل غطاء المحرك من داخل المقصورة",
-        "ضخ سائل غسيل الزجاج الأمامي"
+        "تحويل أشواط المكابس المستقيمة إلى حركة دورانية مستمرة",
+        "فتح وإغلاق صمامات السحب والعادم داخل رأس الأسطوانات",
+        "تنظيم سرعة فتح بخاخات الوقود أثناء التسارع الشديد",
+        "تشغيل صمام تجاوز فلتر الزيت عند ارتفاع سرعة المحرك فجأة"
       ],
       "answer": 0,
       "explanation": "يرتبط عمود المرفق بالمكابس عبر أذرع التوصيل ليحوّل حركتها الخطية إلى دوران مستمر ينتقل إلى ناقل الحركة."
     },
     {
       "id": "q4",
-      "question": "لماذا قد يسبب انقطاع سير التوقيت ضررًا أفدح بكثير من انقطاع سير الملحقات الخارجي؟",
+      "question": "لماذا قد يسبب انقطاع سير التوقيت الداخلي ضررًا أفدح بكثير من انقطاع سير الملحقات الخارجي؟",
       "options": [
-        "لأن سير التوقيت يشغّل المذياع ومدفأة المقصورة",
-        "لأن سير التوقيت يحبس زيت المحرك داخل الحوض",
-        "لأن سير التوقيت يضبط استقامة العجلات الأمامية",
-        "لأن فقدان التزامن بين عمود المرفق وعمود الكامات قد يجعل المكابس الصاعدة تصطدم بالصمامات المفتوحة"
+        "لأن انقطاعه يفرّغ زيت الحوض عبر أختام البكرات الأمامية",
+        "لأن انقطاعه يقفل عمود خروج الجير بينما العجلات ما زالت تدور",
+        "لأن انقطاعه يقطع الكهرباء عن البخاخات ويغرق العادم بالوقود",
+        "لأن فقدان التزامن قد يجعل المكابس الصاعدة تصطدم بالصمامات المفتوحة"
       ],
       "answer": 3,
       "explanation": "في كثير من المحركات تشترك المكابس والصمامات المفتوحة في الحيز نفسه، فإذا انقطع التزامن تصطدم ببعضها محدثة تلفًا شديدًا."
     },
     {
       "id": "q5",
-      "question": "لماذا يدور عمود الكامات بنصف سرعة عمود المرفق في المحرك رباعي الأشواط؟",
+      "question": "لماذا يُصمَّم عمود الكامات ليدور بنصف سرعة عمود المرفق؟",
       "options": [
-        "لتقليل استهلاك المولد الكهربائي",
-        "لأن كل صمام يحتاج أن يفتح مرة واحدة فقط خلال دورة الأشواط الأربعة التي تستغرق دورتين كاملتين لعمود المرفق",
-        "لأن صمام العادم لا يحتاج للفتح عند السرعات العالية",
-        "لأن المكابس لا تتحرك إلا في دورة بعد أخرى"
+        "لأن الدوران الأبطأ يقلل حرارة الاحتكاك على شدّاد السير الخارجي",
+        "لأن كل صمام يفتح مرة واحدة خلال دورتي عمود المرفق في الدورة",
+        "لأن نصف السرعة يبقي صمام السحب مفتوحًا طوال شوطين متتاليين",
+        "لأن بطء الكامات يمنع المكابس من بلوغ أعلى نقطة في الأسطوانة"
       ],
       "answer": 1,
       "explanation": "تستغرق دورة الأشواط الأربعة دورتين كاملتين لعمود المرفق، ولا يُفتح كل صمام سحب أو عادم سوى مرة واحدة في هذه الدورة."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
index c9d99ac..4fed2a0 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
@@ -112,60 +112,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "During which stroke of a four-stroke engine are BOTH the intake valve and exhaust valve closed while the piston moves upward?",
+      "question": "During which stroke of a four-stroke cycle are both the intake valve and exhaust valve closed while the piston moves upward?",
       "options": [
-        "Intake stroke",
-        "Compression stroke",
-        "Exhaust stroke",
-        "Cooling stroke"
+        "The intake stroke",
+        "The compression stroke",
+        "The power expansion stroke",
+        "The exhaust clearing stroke"
       ],
       "answer": 1,
       "explanation": "On the compression stroke, both valves seal tightly so the rising piston squeezes the trapped air or air-fuel charge before ignition."
     },
     {
       "id": "q2",
-      "question": "How does a four-stroke diesel engine differ from a four-stroke petrol engine at the start of the power stroke?",
+      "question": "How does ignition at the start of the power stroke differ between a four-stroke diesel engine and a petrol engine?",
       "options": [
-        "A diesel engine skips the compression stroke entirely",
-        "A diesel engine uses two spark plugs per cylinder instead of one",
-        "A diesel engine injects fuel into intensely hot compressed air so it ignites without a spark plug",
-        "A diesel engine does not use a crankshaft"
+        "A diesel engine fires two timed spark plugs together for cleaner burning",
+        "A diesel engine draws premixed fuel and air in before the intake valve shuts",
+        "A diesel engine injects fuel into hot compressed air with no spark plug",
+        "A diesel engine delays exhaust valve closing to recycle heat into the next stroke"
       ],
       "answer": 2,
       "explanation": "Petrol engines rely on a spark plug to ignite a compressed air-fuel mixture, whereas diesel engines compress air until it is hot enough to ignite injected fuel directly."
     },
     {
       "id": "q3",
-      "question": "What is the main mechanical job of the crankshaft inside an engine?",
+      "question": "What is the main mechanical job of the crankshaft at the bottom of the engine?",
       "options": [
-        "To convert the pistons' straight up-and-down strokes into smooth rotational motion",
-        "To filter dust out of incoming air",
-        "To open the bonnet latch from inside the cabin",
-        "To pump windscreen washer fluid"
+        "Converting straight piston strokes into continuous rotational motion",
+        "Opening and closing the intake and exhaust valves in the cylinder head",
+        "Regulating how quickly fuel injectors open during heavy acceleration",
+        "Driving the oil filter bypass valve whenever engine speed rises rapidly"
       ],
       "answer": 0,
       "explanation": "Connected to the pistons by connecting rods, the crankshaft transforms linear piston movement into continuous rotation for the transmission."
     },
     {
       "id": "q4",
-      "question": "Why can a snapped timing belt cause far worse damage than a snapped exterior accessory drive belt?",
+      "question": "Why can a snapped internal timing belt cause far worse damage than a snapped external serpentine belt?",
       "options": [
-        "Because the timing belt drives the radio and cabin heater",
-        "Because the timing belt holds the engine oil inside the sump",
-        "Because the timing belt keeps the front wheels aligned",
-        "Because losing synchronisation between the crankshaft and camshaft can let rising pistons collide with open valves"
+        "A broken timing belt empties the sump oil out across the front pulley seals",
+        "A broken timing belt locks the gearbox output shaft while the wheels still roll",
+        "A broken timing belt cuts off power to the fuel injectors and floods the exhaust",
+        "Lost shaft synchronisation can allow rising pistons to hit open metal valves"
       ],
       "answer": 3,
       "explanation": "In interference engines, pistons and open valves occupy the same cylinder space at different times; if timing is lost, they can smash together and cause severe engine damage."
     },
     {
       "id": "q5",
-      "question": "Why does the camshaft rotate at half the speed of the crankshaft in a four-stroke engine?",
+      "question": "Why is the camshaft geared to rotate at half the speed of the crankshaft?",
       "options": [
-        "To save wear on the alternator",
-        "Because each valve needs to open only once during a four-stroke cycle that takes two complete turns of the crankshaft",
-        "Because the exhaust valve never needs to open at highway speeds",
-        "Because pistons only move on alternate turns"
+        "Turning slower reduces friction heat on the external serpentine tensioner",
+        "Each valve opens just once across the two crankshaft turns per cycle",
+        "Half speed keeps the intake valve open continuously through two strokes",
+        "Lower camshaft speed prevents pistons from reaching the top of each bore"
       ],
       "answer": 1,
       "explanation": "One complete four-stroke cycle takes two full crankshaft revolutions, during which each intake and exhaust valve opens just once."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
index fbd4951..1711dea 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
@@ -122,60 +122,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا يسبب تشقق خرطوم السحب المطاطي الواقع بعد حساس تدفق الهواء اضطرابًا في عمل المحرك أو إضاءة لمبة التحذير؟",
+      "question": "لماذا يسبب تشقق خرطوم السحب المطاطي الواقع بعد حساس تدفق الهواء اضطرابًا في المحرك أو إضاءة لمبة التحذير؟",
       "options": [
-        "لأنه يمنع وصول سائل التبريد إلى المبرد",
-        "لأنه يسمح بدخول هواء إضافي غير محسوب وغير مفلتر إلى المحرك مما يفسد توازن خليط الهواء والوقود",
-        "لأنه يسبب تسربًا في خزان ماء المساحات",
-        "لأنه يفصل كاتم الصوت الخلفي للعادم"
+        "لأنه يسرّب ضغط العادم عكسيًا نحو عنصر فلتر الهواء الأمامي",
+        "لأنه يدخل هواءً غير محسوب وغير مفلتر يفسد توازن الخليط",
+        "لأنه يخفض ضغط مضخة الوقود الكهربائية على خط التغذية السفلي",
+        "لأنه يمنع بوابة جسم الخانق من الفتح فوق سرعة الخمول"
       ],
       "answer": 1,
       "explanation": "يحسب كمبيوتر المحرك الوقود بناءً على قراءة حساس الهواء؛ لذا فإن الهواء المتسلل بعد الحساس يربك النسبة ويدخل غبارًا."
     },
     {
       "id": "q2",
-      "question": "ما الوظيفة الرئيسية للمحول الحفاز المثبت على خط العادم؟",
+      "question": "ما الدور الأساسي للمحول الحفاز داخل نظام العادم؟",
       "options": [
-        "تبريد زيت المحرك أثناء الرحلات الطويلة",
-        "زيادة سرعة شحن البطارية عند التوقف",
-        "تحويل غازات الاحتراق الضارة إلى انبعاثات أنظف عبر تفاعلات كيميائية داخل قلبه الساخن",
-        "ضخ الوقود للأمام من الخزان الخلفي"
+        "كتم نبضات صوت العادم العالية قبل وصول الغازات إلى طرف الأنبوب",
+        "تبريد غازات العادم حتى تعود بأمان إلى مشعب سحب الهواء",
+        "تحويل غازات العادم الضارة كيميائيًا إلى انبعاثات أنظف",
+        "فصل الوقود السائل غير المحترق وإعادة ضخه إلى الخزان الخلفي"
       ],
       "answer": 2,
       "explanation": "تحتوي خلية المحول الحفاز على طلاء يحوّل الغازات السامة مثل أول أكسيد الكربون والهيدروكربونات إلى غازات أقل ضررًا."
     },
     {
       "id": "q3",
-      "question": "عبّأت بنزينًا بالخطأ في سيارة ديزل داخل المحطة وانتبهت قبل تشغيل المحرك. ما التصرف الصحيح فورًا؟",
+      "question": "عبّأت بنزينًا بالخطأ في سيارة ديزل داخل المحطة وانتبهت قبل التشغيل. ماذا يجب أن تفعل؟",
       "options": [
-        "عدم فتح المفتاح وعدم تشغيل المحرك، وترك السيارة متوقفة وطلب مختص لتفريغ الخزان",
-        "تشغيل المحرك بسرعة لحرق الوقود الخاطئ قبل أن يترسب",
-        "القيادة ببطء إلى المنزل ثم التزود بالديزل في اليوم التالي",
-        "فك علبة فلتر الهواء لتهوية خزان الوقود"
+        "ترك الإشعال مغلقًا تمامًا والاتصال بمختص لتفريغ الخزان",
+        "فتح المفتاح للحظة للتحقق من ظهور تنبيه الوقود في اللوحة",
+        "إكمال بقية الخزان بالديزل لتخفيف الخليط والسير بأمان",
+        "القيادة بهدوء وبسرعة منخفضة إلى ورشة قريبة لتنظيف الخزان"
       ],
       "answer": 0,
       "explanation": "حتى مجرد فتح المفتاح قد يشغّل مضخة الوقود الكهربائية ويدفع الوقود الخاطئ إلى المضخات والبخاخات الحساسة متسببًا في تلف كبير."
     },
     {
       "id": "q4",
-      "question": "ما الذي يفعله جسم الخانق عند الضغط على دواسة الوقود؟",
+      "question": "كيف يستجيب جسم الخانق عند الضغط على دواسة الوقود؟",
       "options": [
-        "يفتح كاتم الصوت الخلفي للعادم",
-        "يضغط على أقراص المكابح الأمامية",
-        "يحوّل مساحات الزجاج إلى السرعة العالية",
-        "يفتح صمامًا دوّارًا للسماح بدخول كمية أكبر من الهواء إلى مشعب السحب ليولّد المحرك قدرة أعلى"
+        "يرفع ضغط مسطرة الوقود مباشرة داخل مضخة الخزان الخلفي",
+        "يفتح منفذ تجاوز إضافيًا داخل الدرع الحراري لمشعب العادم",
+        "يعدّل زاوية عمود كامات السحب لرفع الصمامات لمسافة أكبر",
+        "يفتح بوابة دوّارة لإدخال هواء أكثر فتزيد الوحدة كمية الوقود"
       ],
       "answer": 3,
       "explanation": "الضغط على الدواسة يفتح بوابة الخانق لإدخال هواء أكثر، فتزيد وحدة التحكم رش الوقود بالتناسب لرفع القدرة."
     },
     {
       "id": "q5",
-      "question": "لماذا ينبغي تجنب إيقاف سيارة سارت للتو مباشرة فوق أعشاب أو أوراق شجر جافة وطويلة؟",
+      "question": "لماذا ينبغي تجنب إيقاف مركبة سارت للتو مباشرة فوق أعشاب جافة وطويلة؟",
       "options": [
-        "لأن الأعشاب الجافة تسد خزان ماء المساحات",
-        "لأن المحول الحفاز وأنابيب العادم أسفل السيارة تبقى شديدة السخونة وقد تشعل الأعشاب الجافة",
-        "لأن الأعشاب تثني شفرات المساحات المطاطية",
-        "لأن الأوراق تبرد العادم بسرعة زائدة"
+        "لأن السيقان الجافة قد تعلق في حساسات العجلات الخلفية وتطلق أعطالًا",
+        "لأن المحول الحفاز وأنابيب العادم الساخنة أسفلها قد تشعل العشب",
+        "لأن الأعشاب الطويلة تمنع الهواء النقي عن فتحة الشبك الأمامي",
+        "لأن الأعشاب تضغط على حوامل كاتم الصوت المطاطية وتسحبها للأسفل"
       ],
       "answer": 1,
       "explanation": "يعمل المحول الحفاز بحرارة مرتفعة جدًا ويبقى ساخنًا بعد الإطفاء، مما يجعل ملامسته للأعشاب الجافة خطر حريق حقيقيًا."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
index a34ef10..0ff0ad0 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
@@ -122,60 +122,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why does a split rubber intake hose located AFTER the airflow sensor cause rough running or warning lights?",
+      "question": "Why does a cracked rubber intake hose located AFTER the airflow sensor cause rough running or warning lights?",
       "options": [
-        "It stops coolant from reaching the radiator",
-        "It lets extra unmeasured, unfiltered air sneak into the engine, throwing off the computer's air-fuel balance",
-        "It causes the windscreen washers to leak",
-        "It disconnects the rear exhaust silencer"
+        "It vents exhaust pressure back toward the front air filter element",
+        "It admits unmeasured, unfiltered air that upsets the air-fuel mix",
+        "It lowers electric fuel pump pressure along the underbody supply line",
+        "It prevents the throttle butterfly flap from opening past idle speed"
       ],
       "answer": 1,
       "explanation": "The engine computer calculates fuel from the airflow sensor reading. Air sneaking in downstream of that sensor is unmeasured and unfiltered, creating a lean mixture and letting dust enter."
     },
     {
       "id": "q2",
-      "question": "What is the main purpose of the catalytic converter fitted along the exhaust pipe?",
+      "question": "What is the primary role of the catalytic converter inside the exhaust system?",
       "options": [
-        "To cool the engine oil on long trips",
-        "To boost battery charging speed at idle",
-        "To convert harmful combustion gases into cleaner emissions using chemical reactions inside its hot core",
-        "To pump fuel forward from the rear tank"
+        "To muffle loud engine exhaust pulses before gas reaches the tailpipe",
+        "To cool exhaust gases down so they can return safely to the intake",
+        "To convert harmful exhaust gases into cleaner emissions chemically",
+        "To separate unburnt liquid fuel and pump it back to the rear tank"
       ],
       "answer": 2,
       "explanation": "The catalytic converter's coated ceramic honeycomb transforms toxic exhaust compounds like carbon monoxide and unburnt hydrocarbons into far less harmful gases."
     },
     {
       "id": "q3",
-      "question": "You accidentally put petrol into a diesel vehicle at the filling station and realise before starting the car. What is the right immediate action?",
+      "question": "You accidentally fill a diesel car with petrol at the station and notice before starting. What should you do?",
       "options": [
-        "Do NOT turn the ignition on or start the engine; leave the car parked and call a fuel-drain specialist",
-        "Start the engine quickly to burn off the wrong fuel before it settles",
-        "Drive home slowly and top up with diesel tomorrow",
-        "Disconnect the air filter housing to vent the tank"
+        "Leave the ignition completely off and call a fuel-drain specialist",
+        "Switch the ignition on briefly to check whether a fuel warning appears",
+        "Top the remaining tank space with diesel so the mixture dilutes safely",
+        "Drive gently at low speed to a nearby workshop to have the tank flushed"
       ],
       "answer": 0,
       "explanation": "Even turning the ignition on can prime the electric fuel pump and send the wrong fuel through delicate high-pressure pumps and injectors, causing major damage."
     },
     {
       "id": "q4",
-      "question": "What does the throttle body do when you press down on the accelerator pedal?",
+      "question": "How does the throttle body respond when you press down on the accelerator pedal?",
       "options": [
-        "It opens the rear tailpipe silencer",
-        "It squeezes the front brake discs",
-        "It shifts the windscreen wipers to high speed",
-        "It opens a pivoting valve to allow more air into the intake manifold so the engine can produce more power"
+        "It raises fuel rail pressure directly inside the rear fuel tank pump",
+        "It opens an extra bypass port inside the exhaust manifold heat shield",
+        "It adjusts the intake camshaft lobe angle to lift the valves higher",
+        "It pivots a flap open to admit more air so the ECU matches more fuel"
       ],
       "answer": 3,
       "explanation": "Pressing the accelerator opens the throttle flap to admit more air, and the engine control unit injects matching fuel to raise power output."
     },
     {
       "id": "q5",
-      "question": "Why should you avoid parking a recently driven car directly over tall dry grass or dry leaves?",
+      "question": "Why should you avoid parking a recently driven vehicle directly over tall dry grass?",
       "options": [
-        "Dry grass blocks the windscreen washer tank",
-        "The underbody catalytic converter and exhaust pipes stay extremely hot and can ignite dry vegetation",
-        "Grass bends the rubber wiper blades",
-        "Leaves cool the exhaust too quickly"
+        "Dry blades can wedge into the rear wheel sensors and trigger fault codes",
+        "The hot catalytic converter and exhaust beneath can ignite dry grass",
+        "Tall grass blocks fresh air from reaching the front radiator grille duct",
+        "Stalks can press up against the rear silencer rubber hangers and pull them"
       ],
       "answer": 1,
       "explanation": "Catalytic converters operate at very high temperatures and remain hot after shutdown, making contact with dry grass or brush a real fire hazard."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
index 104ac48..4b38088 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
@@ -122,60 +122,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا يُعد تركيب فيوز بتصنيف أعلى في خانة يتكرر احتراق فيوزها الأصلي أمرًا بالغ الخطورة؟",
+      "question": "لماذا يُعد تركيب فيوز بتصنيف أعلى في خانة يتكرر احتراق فيوزها الأصلي خطرًا جسيمًا؟",
       "options": [
-        "لأن الفيوزات الأعلى تصنيفًا لا تركب في المشابك البلاستيكية",
-        "لأن الفيوز معايَر لحماية سمك الأسلاك في تلك الدائرة، ورفع تصنيفه يسمح بسخونة الضفيرة واشتعال حريق",
-        "لأن الفيوزات الأعلى ترفع صوت المذياع بشكل مزعج",
-        "لأنه يعكس اتجاه التيار في البطارية"
+        "يرفع الفيوز الأعلى تصنيفًا جهد الشحن عبر الملحقات المجاورة",
+        "قد تسخن أسلاك الدائرة وتشتعل قبل أن ينصهر الفيوز الأكبر حجمًا",
+        "تحمل الفيوزات الأكبر شفرات أعرض تثني أطراف علبة الفيوزات نهائيًا",
+        "يفعّل الفيوز الأكبر مانع التشغيل في اللوحة ويقفل بادئ التشغيل"
       ],
       "answer": 1,
       "explanation": "يُختار تصنيف كل فيوز بما يناسب سمك السلك والحمل؛ واستبداله بأعلى منه يسمح بارتفاع حرارة الأسلاك المخفية بدل فصل الدائرة بأمان."
     },
     {
       "id": "q2",
-      "question": "استبدلت فيوزًا محترقًا لمقبس الملحقات بفيوز جديد مطابق تمامًا لتصنيف الكتيّب، وعند فتح المفتاح احترق فورًا مجددًا. ماذا تفعل تاليًا؟",
+      "question": "ركّبت فيوزًا جديدًا مطابقًا لتصنيف الكتيّب في خانة مقبس الملحقات، وعند فتح المفتاح احترق فورًا مجددًا. ماذا تفعل؟",
       "options": [
-        "تجربة المقاس الأمبيري الأكبر التالي لمعرفة إن كان سيصمد",
-        "لف ورق قصدير بإحكام حول طرفي الفيوز المحترق",
-        "التوقف عن تبديل الفيوزات لأن هناك عطلًا أو قصرًا نشطًا، وفصل أي شاحن معطوب وترتيب فحص كهربائي سليم",
-        "فك مثبّت البطارية المعدني"
+        "تجربة مقاس أعلى بدرجة واحدة لاختبار ما إذا كان المقبس سيعمل",
+        "تبديل مرحّل متماثل من خانة مجاورة داخل دائرة مقبس الملحقات",
+        "التوقف عن تبديل الفيوزات وفصل أي شاحن وترتيب فحص كهربائي",
+        "تنظيف طرفي الفيوز بورق صنفرة معدني وضغط الاحتياطي بقوة أكبر"
       ],
       "answer": 2,
       "explanation": "الاحتراق الفوري المتكرر يثبت وجود عطل مستمر—مثل شاحن هاتف به قصر أو سلك متضرر—يجب عزله وإصلاحه لا إجباره."
     },
     {
       "id": "q3",
-      "question": "ما الوظيفة الأساسية للمرحّل (الكتاوت) الموجود داخل علبة الفيوزات؟",
+      "question": "ما الوظيفة الرئيسية للمرحّل (الكتاوت) الموجود داخل علبة الفيوزات؟",
       "options": [
-        "تمكين مفتاح صغير منخفض التيار في المقصورة أو وحدة تحكم من تشغيل وفصل حمل كهربائي ثقيل كالمروحة أو المصابيح بأمان",
-        "تخزين كهرباء احتياطية عند فك البطارية",
-        "تنقية الغبار من فتحات هواء المقصورة",
-        "قياس ضغط الهواء داخل الإطارات"
+        "تمكين مفتاح صغير منخفض التيار من تشغيل حمل كهربائي ثقيل بأمان",
+        "تحويل التيار المتردد من المولد إلى تيار مستمر ثابت للبطارية",
+        "تخزين شحنة احتياطية مؤقتة عند تشغيل عدة أحمال ثقيلة في آن واحد",
+        "إعادة ضبط الفيوزات الشفرية المفصولة تلقائيًا بعد برودة الأسلاك"
       ],
       "answer": 0,
       "explanation": "يحصر المرحّل التيار الثقيل في أسلاك سميكة قصيرة قرب البطارية بينما تمر إشارة تحكم صغيرة فقط عبر مفاتيح المقصورة."
     },
     {
       "id": "q4",
-      "question": "ما العلامة البصرية التي تؤكد احتراق فيوز سيارة شفري شبه شفاف؟",
+      "question": "أي علامة بصرية داخل فيوز سيارة شفري شبه شفاف تؤكد احتراقه؟",
       "options": [
-        "وجود قليل من الغبار على غلافه البلاستيكي الخارجي",
-        "أن تكون أطرافه مصنوعة من معدن لامع",
-        "وقوعه بجانب مرحّل أسود مكعب",
-        "انقطاع أو انصهار الجسر المعدني الدقيق داخل النافذة الشفافة، وغالبًا مع أثر احتراق داكن"
+        "بهتان طفيف في لون الغلاف البلاستيكي قرب الرقم المطبوع عليه",
+        "خدوش دقيقة على طول الشفرتين المعدنيتين من إدخاله في القاعدة",
+        "صوت نقرة معدنية خافتة عند طرق جسمه البلاستيكي بلطف على طاولة",
+        "انقطاع أو فجوة منصهرة في الجسر المعدني المقوّس داخل النافذة"
       ],
       "answer": 3,
       "explanation": "رفع الفيوز الشفري أمام الضوء يكشف فورًا إن كان الجسر المعدني الأوسط سليمًا متصلًا أم منصهرًا ومقطوعًا."
     },
     {
       "id": "q5",
-      "question": "لماذا يجب إحكام قفل غطاء علبة الفيوزات أسفل غطاء المحرك على حشيته بعد معاينتها؟",
+      "question": "لماذا يجب إحكام غطاء علبة الفيوزات أسفل غطاء المحرك على حشيته بعد المعاينة؟",
       "options": [
-        "لأن الغطاء يثبّت فلتر هواء المحرك في مكانه",
-        "لمنع دخول رذاذ الماء والغبار والرطوبة إلى أطراف الفيوزات والمرحلات وتجنب التآكل والأعطال الكهربائية المتقطعة",
-        "لأن المصابيح الأمامية لا تعمل إذا كان الغطاء مفتوحًا",
-        "لتبريد خزان سائل المكابح"
+        "يضغط السطح الداخلي للغطاء على المرحلات لتبقى ثابتة في مكانها",
+        "لمنع رذاذ الماء والغبار عن التلامسات وتجنب أعطال التآكل",
+        "يسمح الغطاء المفتوح لحرارة المحرك بفصل القواطع الحرارية بالفيوزات",
+        "يسمح الغطاء المرتخي لهواء المروحة بهز الفيوزات وإخراجها من أماكنها"
       ],
       "answer": 1,
       "explanation": "تقع علبة الفيوزات الخارجية في حجرة محرك معرضة للرطوبة والغبار، ودخول الماء من غطاء غير محكم يسبب تآكل التلامسات وأعطالًا محيرة."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
index 8bad09d..75b10e3 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
@@ -122,24 +122,24 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why is fitting a higher-rated fuse into a slot whose original fuse keeps blowing extremely dangerous?",
+      "question": "Why is fitting a higher-rated fuse into a slot whose original fuse keeps blowing a serious hazard?",
       "options": [
-        "Because higher-rated fuses do not fit into plastic clips",
-        "Because the fuse is calibrated to protect the thin wiring in that circuit; upsizing lets excessive current overheat the wiring harness and start a fire",
-        "Because higher-rated fuses make the radio play louder",
-        "Because it reverses the direction of current in the battery"
+        "A higher-rated fuse raises battery charging voltage across nearby accessories",
+        "The circuit wires can overheat and ignite before the oversized fuse melts",
+        "Oversized fuses have wider blades that bend the fuse-box terminals permanently",
+        "A bigger fuse triggers the dashboard immobiliser and locks out the starter"
       ],
       "answer": 1,
       "explanation": "Each fuse is sized specifically for the wire thickness and load on that circuit. A bigger fuse allows dangerous heat buildup in hidden wires instead of opening safely."
     },
     {
       "id": "q2",
-      "question": "You replace a blown accessory-socket fuse with a brand-new fuse of the exact manual rating, turn the ignition on, and it blows again immediately. What should you do next?",
+      "question": "You install a fresh fuse of the exact handbook rating in the accessory-socket slot, switch the ignition on, and it blows again right away. What next?",
       "options": [
-        "Try the next larger fuse size to see if it holds",
-        "Wrap foil tightly around the blown fuse prongs",
-        "Stop replacing fuses because an active fault or short circuit is present—unplug any faulty charger and arrange a proper electrical check",
-        "Remove the battery hold-down bracket"
+        "Try one fuse size higher for a brief test to see whether the socket works",
+        "Swap an identical relay from a neighbouring slot into the accessory circuit",
+        "Stop replacing fuses, unplug any charger, and arrange an electrical check",
+        "Clean the fuse prongs with metal sandpaper and press the spare fuse firmer"
       ],
       "answer": 2,
       "explanation": "An immediate repeat blow proves an ongoing fault (such as a shorted phone charger or pinched wire) that must be isolated rather than forced."
@@ -148,34 +148,34 @@
       "id": "q3",
       "question": "What is the main purpose of an automotive relay sitting inside the fuse box?",
       "options": [
-        "To let a small low-current dashboard switch or control module safely turn a heavy-current device (like a cooling fan or headlight) on and off",
-        "To store spare electricity when the battery is removed",
-        "To filter dust out of the cabin air vents",
-        "To measure tyre air pressure"
+        "To let a small low-current switch control a heavy-current device safely",
+        "To convert alternating alternator current into steady direct battery power",
+        "To store reserve charge briefly when several heavy loads switch on at once",
+        "To reset tripped blade fuses automatically once the wiring cools back down"
       ],
       "answer": 0,
       "explanation": "Relays keep heavy current along short thick wires near the battery while delicate cabin switches carry only a tiny control current."
     },
     {
       "id": "q4",
-      "question": "What visual sign confirms that a translucent automotive blade fuse has blown?",
+      "question": "Which visual sign inside a translucent automotive blade fuse confirms that it has blown?",
       "options": [
-        "Its plastic casing is slightly dusty on the outside",
-        "Its prongs are made of shiny metal",
-        "It sits next to a black square relay",
-        "The thin curved metal bridge inside the clear window is broken or melted apart, often with a dark scorch mark"
+        "A slight colour fade on the outer plastic housing near the stamped number",
+        "Tiny scratch marks along the two metal prongs from sliding into the socket",
+        "A faint metallic click when you tap the plastic body lightly on a bench",
+        "A broken or melted gap in the thin curved metal bridge inside the window"
       ],
       "answer": 3,
       "explanation": "Holding a blade fuse toward good light reveals whether the thin central metal arch is intact or melted open."
     },
     {
       "id": "q5",
-      "question": "Why should you snap the under-bonnet fuse-box lid completely back onto its seal after inspecting the layout?",
+      "question": "Why must you snap the under-bonnet fuse-box lid cleanly back onto its weather seal after inspecting fuses?",
       "options": [
-        "Because the lid holds the engine air filter in place",
-        "To keep water spray, dust, and humidity out of the metal fuse and relay terminals, preventing corrosion and erratic electrical faults",
-        "Because the headlights will not turn on with the lid open",
-        "To cool the brake fluid reservoir"
+        "The underside of the lid presses down on relays so they stay seated tightly",
+        "To keep water spray and dust out of terminals, preventing corrosion faults",
+        "An open lid allows engine heat to trip thermal switches inside blade fuses",
+        "A loose lid lets cooling-fan airflow vibrate blade fuses out of their slots"
       ],
       "answer": 1,
       "explanation": "Under-bonnet fuse boxes sit in an exposed engine bay; moisture entering an unlatched lid corrodes contacts and causes intermittent electrical failures."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
index cf0475b..efe4943 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "لماذا يُمنع المبتدئ تمامًا من الاقتراب أو العبث بالكابلات البرتقالية المضلّعة أسفل غطاء سيارة هجينة حتى عندما تكون صامتة ومطفأة؟",
+      "question": "لماذا يُمنع المبتدئ من العبث بالكابلات البرتقالية المضلّعة أسفل غطاء سيارة هجينة حتى عندما تكون صامتة ومطفأة؟",
       "options": [
-        "لأن الكابلات البرتقالية تنقل سائل غسيل الزجاج الأمامي",
-        "لأنها تميز دوائر الجهد العالي القاتل التي قد تظل مشحونة أو تحتفظ بطاقة خطيرة حتى عند صمت السيارة",
-        "لأنها مجرد أغطية تزيينية لهوائي المذياع",
-        "لأن لمسها يلغي ضمان الطلاء الخارجي فقط"
+        "تحمل سائل تبريد هجين مضغوطًا يبقى ساخنًا طويلًا بعد الإطفاء",
+        "تميّز دوائر جهد عالٍ قاتل قد تحتفظ بشحنة مخزنة أثناء الإطفاء",
+        "تحريك الأغلفة البرتقالية يعطل عزل الإشارة ويفعّل قفل التشغيل",
+        "عازلها الخارجي يتصلب سريعًا ويجب أن يبقى محميًا من الغبار"
       ],
       "answer": 1,
       "explanation": "يمثل اللون البرتقالي عالميًا دوائر الجهد العالي في السيارات الهجينة والكهربائية، ويمكن أن يبقى الجهد القاتل والشحنة المخزنة موجودين حتى مع إطفاء المركبة."
     },
     {
       "id": "q2",
-      "question": "أثناء تنظيف أرضية السيارة أسفل المقعد الأمامي لاحظت فيشًا كهربائيًا أصفر زاهيًا مثبتًا أسفل إطار المقعد. لأي نظام ينتمي غالبًا وكيف تتعامل معه؟",
+      "question": "أثناء تنظيف أسفل مقعد أمامي لاحظت فيشًا كهربائيًا أصفر زاهيًا مثبتًا بإطار المقعد. ما هو وكيف تتعامل معه؟",
       "options": [
-        "مصابيح لوحة الأرقام الخلفية—قم بسحبه للتجربة",
-        "مضخة ماء المساحات—رش بداخله منظف نقاط تلامس",
-        "نظام التقييد التكميلي للوسادة الجانبية أو حزام الشد المسبق—اتركه دون أي عبث تمامًا",
-        "حساس مقياس زيت المحرك—أحكم شده بالكماشة"
+        "خط تغذية تدفئة المقعد—افصله فقط بعد إطفاء مفتاح الإشعال",
+        "حساس موضع المقعد الكهربائي—تأكد من قفله إذا تحرك المقعد ببطء",
+        "دائرة وسادة هوائية أو شدّاد حزام (SRS)—اتركه دون أي لمس تمامًا",
+        "فيش سماعة المقصورة السفلية—لف أطرافه المرتخية بشريط عازل"
       ],
       "answer": 2,
       "explanation": "تحدد الأسلاك والفيش الصفراء دوائر الوسائد الهوائية وأحزمة الشد المسبق، والعبث بها يعرضك لخطر الانتشار المفاجئ أو تعطل حماية التصادم."
     },
     {
       "id": "q3",
-      "question": "لماذا يُعد إطلاق غاز التكييف في الهواء من أنبوب متسرب أمرًا خطيرًا وممنوعًا في معظم الدول؟",
+      "question": "لماذا يجب التعامل مع دائرة تكييف متسربة باستخدام أجهزة استرداد غاز مرخّصة فقط؟",
       "options": [
-        "لأن الغاز المضغوط يسبب عضة صقيع سريعة للجلد والعينين ويضر بالغلاف الجوي مما يتطلب أجهزة استرداد مرخّصة",
-        "لأن غاز التكييف يتحول فورًا إلى زيت محرك كثيف",
-        "لأن تفريغه يفرغ خزان الوقود في اللحظة نفسها",
-        "لأنه يصدر رائحة حلوة فقط"
+        "الغاز المضغوط يسبب عضة صقيع فورية ويضر بالغلاف الجوي عند تنفيسه",
+        "بخار غاز التبريد المفتوح يشتعل بسهولة عند دوران مروحة المبرد",
+        "تنفيس الغاز يسحب زيت المحرك من الضاغط ويسبب تيبس سير المحرك",
+        "الأجهزة المرخصة وحدها قادرة على رفع ضغط الأنابيب لكشف التسرب"
       ],
       "answer": 0,
       "explanation": "يحمل نظام التكييف غازًا مضغوطًا قد يجمد الجلد والعينين فورًا ويضر بالبيئة، لذلك يسحبه الفنيون المرخّصون داخل أسطوانات مغلقة."
     },
     {
       "id": "q4",
-      "question": "لماذا يتطلب تفكيك مساعد تعليق ذي نابض لولبي معدات ورشة متخصصة بدل المفاتيح اليدوية العادية؟",
+      "question": "لماذا يجب ألا يفك المبتدئ الصامولة العلوية الوسطى لمساعد تعليق بنابض لولبي باستخدام مفاتيح يدوية عادية؟",
       "options": [
-        "لأن براغي التعليق لا تحتوي على أسنان لولبية",
-        "لأن نوابض التعليق مصنوعة من البلاستيك المجوف",
-        "لأن المساعد متصل مباشرة بوحدة الوسادة الهوائية",
-        "لأن النابض اللولبي المضغوط يختزن طاقة ميكانيكية هائلة قد تقذف القطع بعنف إذا تحرر دون مكبس نوابض مناسب"
+        "الصامولة ملحومة مصنعيًا وتكسر عمود المساعد إذا أُديرت وهي باردة",
+        "فكها يطلق زيتًا هيدروليكيًا مضغوطًا مباشرة من داخل المساعد",
+        "تضم القاعدة العلوية حساس زاوية التوجيه الذي يفقد معايرته فورًا",
+        "النابض اللولبي المضغوط يختزن طاقة عنيفة قد تقذف القطع بقوة"
       ],
       "answer": 3,
       "explanation": "تختزن نوابض التعليق المضغوطة طاقة كافية لإحداث إصابات قاتلة عند فك صامولة التثبيت دون مكبس ورشة معتمد."
     },
     {
       "id": "q5",
-      "question": "بقيت لمبة تحذير الوسائد الهوائية (SRS) مضاءة في لوحة العدادات بعد تشغيل السيارة. ما التصرف الصحيح؟",
+      "question": "بقيت لمبة تحذير الوسائد الهوائية (SRS) مضاءة بعد تشغيل المحرك. ما التصرف الصحيح؟",
       "options": [
-        "تحريك وفصل الفيش الصفراء أسفل التابلوه حتى تنطفئ اللمبة",
-        "ترك جميع أسلاك الوسائد دون عبث وحجز فحص لدى فني مدرّب يتبع إجراءات التشخيص المصنعية",
-        "وضع شريط أسود فوق رمز التحذير ما دامت المكابح تعمل",
-        "الطرق بقوة على منتصف عجلة القيادة لإيقاظ الحساس"
+        "فصل البطارية المساعدة لفترة وجيزة لمعرفة إن كان التحذير سيختفي",
+        "ترك أسلاك الوسائد دون لمس وحجز فحص لدى فني مدرّب",
+        "فحص الفيش الصفراء أسفل المقعدين الأماميين للتأكد من إحكامها",
+        "مواصلة القيادة العادية حتى تغيير الزيت القادم ما دام البوق يعمل"
       ],
       "answer": 1,
       "explanation": "تشير إضاءة لمبة الوسائد إلى احتمال عدم عمل أنظمة الحماية عند التصادم، وتستدعي تشخيصًا آمنًا لدى فني مؤهل."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
index e980752..7202487 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Why must a beginner NEVER handle or disturb bright orange corrugated cables under the bonnet of a hybrid car—even when the car is completely silent and switched off?",
+      "question": "Why must a beginner never disturb bright orange corrugated cables under a hybrid bonnet, even when the car is silent and switched off?",
       "options": [
-        "Because orange cables carry windscreen washer liquid",
-        "Because orange cables mark lethal high-voltage propulsion circuits that can remain energised or hold dangerous stored charge even when quiet",
-        "Because orange cables are only decorative covers for the radio aerial",
-        "Because touching them voids only the paint warranty"
+        "They carry high-pressure hybrid coolant that stays hot long after shutdown",
+        "They mark lethal high-voltage circuits that can retain stored charge off",
+        "Moving the orange sleeves disrupts radio shielding and triggers immobilisers",
+        "Their outer insulation turns brittle quickly and must stay sealed from dust"
       ],
       "answer": 1,
       "explanation": "Orange conduit universally marks high-voltage hybrid and EV wiring; lethal voltage and charged capacitors can still be present when the vehicle is silent or switched off."
     },
     {
       "id": "q2",
-      "question": "While vacuuming under a front seat, you notice a bright yellow electrical connector clipped under the seat frame. What system does it almost certainly belong to, and how should you treat it?",
+      "question": "While cleaning beneath a front seat, you notice a bright yellow electrical connector clipped to the seat frame. What is it and how should you treat it?",
       "options": [
-        "The rear registration-plate lights—unplug it to test it",
-        "The windscreen washer pump—spray contact cleaner inside",
-        "The Supplemental Restraint System (side airbag or seatbelt pretensioner)—leave it completely undisturbed",
-        "The engine oil dipstick sensor—tighten it with pliers"
+        "A heated-seat power feed—unplug it only after turning the ignition key off",
+        "A power-seat position sensor—check its latch firmly if the seat moves slow",
+        "An SRS airbag or pretensioner circuit—leave it completely untouched",
+        "An under-seat cabin speaker plug—wrap loose wire ends with insulating tape"
       ],
       "answer": 2,
       "explanation": "Yellow looms and plugs identify SRS airbag and pretensioner circuits; disturbing or probing them risks accidental deployment or disabling crash protection."
     },
     {
       "id": "q3",
-      "question": "Why is venting air-conditioning refrigerant into the open air from a leaking car pipe both dangerous and prohibited in most regions?",
+      "question": "Why must a leaking automotive air-conditioning circuit be handled only with licensed refrigerant recovery equipment?",
       "options": [
-        "Pressurised refrigerant causes rapid cryogenic frostbite to eyes and skin and damages the atmosphere, so licensed recovery equipment is required",
-        "Refrigerant turns instantly into thick engine oil",
-        "Venting refrigerant drains the fuel tank at the same time",
-        "It only matters because refrigerant smells sweet"
+        "Pressurised gas causes instant frostbite and harms the atmosphere if vented",
+        "Open refrigerant vapour ignites readily whenever the radiator cooling fan runs",
+        "Venting gas draws engine oil out of the compressor and seizes the drive belt",
+        "Only licensed machines can pressurise the pipes high enough to locate leaks"
       ],
       "answer": 0,
       "explanation": "A/C systems hold pressurised refrigerant that can freeze skin and eyes on release and harms the environment; licensed technicians recover it into sealed cylinders."
     },
     {
       "id": "q4",
-      "question": "Why does disassembling a car's coil-spring suspension strut require specialist workshop equipment rather than ordinary hand spanners?",
+      "question": "Why should a beginner never loosen the centre top nut of a coil-spring suspension strut with ordinary hand tools?",
       "options": [
-        "Because suspension bolts have no threads",
-        "Because coil springs are made of hollow plastic",
-        "Because the strut is connected directly to the airbag module",
-        "Because the heavily compressed coil spring stores enormous mechanical energy that can launch parts violently if released without a proper spring press"
+        "The centre nut is factory-welded and snaps the piston shaft if turned cold",
+        "Loosening it releases pressurised hydraulic oil straight out of the damper",
+        "The strut top mount contains the steering angle sensor that loses alignment",
+        "The compressed coil spring stores violent energy that can launch parts"
       ],
       "answer": 3,
       "explanation": "Compressed suspension springs hold enough stored energy to cause fatal impact injuries if the top retainer nut is loosened without a rated workshop compressor."
     },
     {
       "id": "q5",
-      "question": "An SRS airbag warning light stays illuminated on your dashboard after starting the car. What is the correct action?",
+      "question": "An SRS airbag warning light stays lit on the dashboard after starting the engine. What is the right action?",
       "options": [
-        "Unplug yellow connectors under the dashboard until the light resets",
-        "Leave all SRS wiring untouched and book an inspection with a trained technician who uses manufacturer diagnostic procedures",
-        "Put black tape over the warning symbol because the brakes still work",
-        "Tap firmly on the steering-wheel centre pad to wake the sensor"
+        "Disconnect the auxiliary battery briefly to see whether the warning clears",
+        "Leave SRS wiring untouched and book a trained technician to inspect it",
+        "Check the yellow connectors under both front seats to ensure they clicked shut",
+        "Continue normal driving until the next oil service if the horn still works"
       ],
       "answer": 1,
       "explanation": "An illuminated SRS lamp means crash-protection systems may not deploy properly in a collision and require safe diagnosis by a trained technician."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
index a9b3ea7..277bdba 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
@@ -119,60 +119,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "بعد إيقاف السيارة في يوم حار ورطب كان فيه المكيف يعمل، لاحظت بقعة صغيرة من ماء صافٍ عديم الرائحة تمامًا أسفل جهة الراكب. ما التفسير الأرجح؟",
+      "question": "بعد إيقاف السيارة في يوم رطب كان فيه المكيف يعمل، شاهدت ماءً صافيًا عديم الرائحة أسفل جهة الراكب. ما المصدر الأرجح؟",
       "options": [
-        "شرخ خطير في حوض زيت المحرك",
+        "شرخ في قربة سائل التبريد يفيض عبر خرطوم التهوية الجانبي",
         "تكثيف طبيعي يتصرف من وحدة تبخير مكيف الهواء",
-        "تسرب في خرطوم مكابح العجلة",
-        "تسرب سائل تبريد من المحور الخلفي"
+        "سائل مكابح شفاف يرشح من أسطوانة العجلة الأمامية اليمنى",
+        "ماء مساحات مخفف يتسرب من أنبوب التوصيل قرب الحاجز"
       ],
       "answer": 1,
       "explanation": "يسحب المكيف الرطوبة من هواء المقصورة ويصرف ماءً صافيًا عديم الرائحة بأمان أسفل جهة الراكب."
     },
     {
       "id": "q2",
-      "question": "أي مجموعة مؤشرات تسرب تستوجب التوقف عن القيادة فورًا وطلب سحب المركبة؟",
+      "question": "أي ملاحظة أسفل السيارة توجب التوقف الفوري وطلب السحب بدل قيادتها إلى الورشة؟",
       "options": [
-        "تقطير ماء مساحات أزرق رغوي قرب الخزان بعد ملئه بزيادة",
-        "ماء صافٍ أسفل جهة الراكب بعد استخدام المكيف",
-        "سائل زيتي خفيف صافٍ أو كهرماني يرشح قرب عجلة أو رائحة بنزين حادة أسفل السيارة",
-        "طبقة غبار فوق الغطاء البلاستيكي للمحرك"
+        "بضع قطرات زرقاء رغوية أسفل خزان ماء المساحات بعد ملئه مباشرة",
+        "لطخة شحم جافة قديمة على ذراع التعليق السفلي دون أي تقطير حديث",
+        "سائل زيتي خفيف صافٍ أو كهرماني قرب عجلة أو رائحة وقود حادة",
+        "ماء صافٍ عديم الرائحة يقطر أسفل جهة الراكب بعد قيادة في جو رطب"
       ],
       "answer": 2,
       "explanation": "يهدد تسرب سائل المكابح قدرة التوقف فورًا، ويشكل تسرب الوقود خطر حريق مباشرًا؛ ولا يجوز قيادة السيارة في أي منهما."
     },
     {
       "id": "q3",
-      "question": "تسمع صوت احتكاك معدني خشن ومرتفع كلما ضغطت على دواسة المكابح. علامَ يدل ذلك غالبًا؟",
+      "question": "يصدر صوت احتكاك معدني خشن كلما ضغطت على دواسة المكابح. علامَ يدل ذلك عادة؟",
       "options": [
-        "احتمال انتهاء بطانة تيل المكابح بالكامل ووجوب عدم قيادة السيارة قبل فحصها",
-        "أن تيل المكابح الجديد قد تطبّع للتو بشكل ممتاز",
-        "أن قربة سائل التبريد تحتاج إلى ماء مقطر",
-        "أن مساحات الزجاج في وضع الصيانة"
+        "ربما انتهت بطانة التيل بالكامل ويجب عدم قيادة السيارة",
+        "لسان التآكل الصوتي يعطي تنبيهه المبكر الأول للشهر القادم",
+        "طبقة صدأ سطحية ليلية تزول عن الأقراص مع أول توقف",
+        "مضخة مانع الانغلاق تعمل بنمطها الاعتيادي عند التوقف على طريق جاف"
       ],
       "answer": 0,
       "explanation": "بينما ينبه الصفير الخفيف إلى قرب انتهاء التيل، يشير الاحتكاك المعدني الخشن إلى تآكل كامل يتلف الأقراص ويهدد سلامة الكبح."
     },
     {
       "id": "q4",
-      "question": "شممت رائحة حلوة خفيفة قرب الشبك الأمامي ومن فتحات التهوية بعد القيادة. أي نظام يجب فحصه بعد أن تبرد السيارة تمامًا؟",
+      "question": "لاحظت رائحة حلوة خفيفة قرب الشبك الأمامي وفتحات التهوية بعد القيادة. أي نظام تفحصه بعد البرودة؟",
       "options": [
-        "شفرات مساحات الزجاج الأمامي",
-        "إبر صمامات الإطارات",
-        "حامل أنبوب العادم الخلفي",
-        "نظام تبريد المحرك وقربة سائل التبريد"
+        "خزان ماء المساحات وأنابيب التغذية المطاطية قرب الحاجز",
+        "خطوط تبريد ناقل الحركة الأوتوماتيكي الممتدة بجانب الحوض",
+        "خرطوم تصريف وحدة تبخير المكيف المثبت أسفل التابلوه",
+        "نظام تبريد المحرك وخراطيم المبرد وقربة سائل التبريد"
       ],
       "answer": 3,
       "explanation": "يتميز سائل التبريد برائحة حلوة واضحة عندما يرشح على أسطح المحرك أو المبرد الساخنة أو من مبادل التدفئة."
     },
     {
       "id": "q5",
-      "question": "أي وصف يمنح فني الورشة أنفع بداية لتشخيص صوت جديد في السيارة؟",
+      "question": "أي ملاحظة تمنح الفني أفضل خيط بداية لتشخيص صوت جديد في مقدمة السيارة؟",
       "options": [
-        "هناك شيء مكسور في الأمام ويحتاج إلى رولمان عجلة جديد",
-        "صوت طقطقة واحدة واضحة من الجهة الأمامية اليسرى عند عبور المطبات ببطء، وقد بدأ قبل يومين",
-        "السيارة تصدر صوتًا مزعجًا كلما قدتها في أي مكان",
-        "أظن أن صديقي واجه المشكلة نفسها في الشتاء الماضي"
+        "رولمان العجلة الأمامية اليسرى تالف ويحتاج إلى تبديل في هذه الصيانة",
+        "طقطقة واحدة حادة من الجهة الأمامية اليسرى فوق المطبات ببطء منذ الثلاثاء",
+        "التعليق الأمامي يبدو صاخبًا على الطرق الخشنة مقارنة بإطارات العام الماضي",
+        "يظهر صوت طرق عشوائيًا داخل المدينة وربما يحتاج إلى مساعدات جديدة"
       ],
       "answer": 1,
       "explanation": "تحديد نوع الصوت وموقعه والسرعة والمحفز وتاريخ بدايته يساعد الفني على إعادة إظهار العطل والتحقق منه بدقة."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
index 866eb45..302f480 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
@@ -119,60 +119,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "After parking on a hot humid afternoon with the air conditioning running, you notice a small puddle of clear, completely odourless water under the passenger side of the dashboard. What is the most likely explanation?",
+      "question": "After parking on a humid afternoon with the air conditioning running, you see clear, odourless water under the passenger side. What is the likeliest source?",
       "options": [
-        "A severe engine oil sump crack",
+        "A cracked coolant expansion tank overflowing through its vent hose",
         "Normal condensation draining from the air-conditioning evaporator",
-        "A leaking brake caliper hose",
-        "Coolant escaping from the rear axle"
+        "Clear brake fluid seeping from the front passenger wheel cylinder",
+        "Diluted windscreen washer fluid leaking from the bulkhead tubing"
       ],
       "answer": 1,
       "explanation": "Air conditioners remove moisture from cabin air and drain clean, odourless water safely beneath the passenger side of the bulkhead."
     },
     {
       "id": "q2",
-      "question": "Which combination of leak clues should make you stop driving immediately and arrange professional recovery?",
+      "question": "Which driveway finding requires stopping immediately and arranging recovery rather than driving to a workshop?",
       "options": [
-        "Blue soapy washer fluid dripping near the windscreen bottle after overfilling",
-        "Clear water beneath the passenger side after running the air conditioner",
-        "Clear-to-amber thin oily fluid weeping near a wheel or a sharp petrol smell under the car",
-        "Dust on top of the plastic engine cover"
+        "A few blue soapy drops beneath the windscreen washer bottle right after refilling",
+        "A single dry grease smudge on the lower control arm with no fresh fluid dripping",
+        "Thin clear-to-amber oily fluid near a wheel or a sharp raw petrol smell beneath",
+        "Clear odourless water dripping beneath the passenger floor after a humid drive"
       ],
       "answer": 2,
       "explanation": "Brake fluid leaks near a wheel threaten stopping power, and raw fuel leaks present an immediate fire risk—neither should ever be driven."
     },
     {
       "id": "q3",
-      "question": "You hear a sharp, harsh metal-on-metal grinding sound whenever you press the brake pedal. What does this usually indicate?",
+      "question": "A harsh metal-on-metal grinding sound happens whenever you press the brake pedal. What does this usually signal?",
       "options": [
-        "The brake pad friction lining may be completely worn through and the car should not be driven until inspected",
-        "The brake pads have just broken in nicely",
-        "The coolant expansion tank needs distilled water",
-        "The windscreen wipers are in service mode"
+        "Pad friction material may be gone, so the car should not be driven",
+        "The acoustic wear tab is giving its first early warning for next month",
+        "Light overnight surface rust is clearing off the discs on the first stop",
+        "The anti-lock braking pump is cycling normally on dry pavement stops"
       ],
       "answer": 0,
       "explanation": "While a light high squeal often warns that pads are wearing thin, harsh metal-on-metal grinding indicates severe wear that damages discs and risks braking failure."
     },
     {
       "id": "q4",
-      "question": "You smell a faint sweet, syrupy odour near the front grille and inside the cabin vents after driving. Which system should you inspect once the car is completely cold?",
+      "question": "You notice a faint sweet, syrupy smell near the front grille and cabin vents after driving. Which system should you check once cold?",
       "options": [
-        "The windscreen washer blades",
-        "The tyre valve cores",
-        "The exhaust tailpipe mount",
-        "The engine cooling system and coolant expansion reservoir"
+        "The windscreen washer tank and its rubber feed lines near the cowl",
+        "The automatic transmission cooler lines running beside the sump",
+        "The air-conditioning evaporator drain hose beneath the dashboard",
+        "The engine cooling system, radiator hoses, and expansion tank"
       ],
       "answer": 3,
       "explanation": "Engine coolant has a distinctive sweet odour when it seeps onto hot engine or radiator surfaces or leaks from the cabin heater core."
     },
     {
       "id": "q5",
-      "question": "Which description gives a workshop technician the most useful starting information about a new noise?",
+      "question": "Which note gives a mechanic the best starting clue for diagnosing a new front-end noise?",
       "options": [
-        "Something under the front is broken and needs a new wheel bearing",
-        "A single sharp clunk comes from the front left when driving slowly over speed bumps, starting two days ago",
-        "The car sounds bad whenever I drive it somewhere",
-        "I think a friend had the same problem last winter"
+        "The front left wheel bearing is worn out and needs replacing at this service",
+        "A single sharp clunk from the front left over slow speed bumps since Tuesday",
+        "The front suspension feels noisy on rough roads compared with last year's tyres",
+        "A knocking noise appears randomly during city trips and probably needs new shocks"
       ],
       "answer": 1,
       "explanation": "Stating the sound type, corner, speed, trigger (bumps), and when it began helps a technician reproduce and verify the actual fault accurately."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
index 59a18ab..8af5b6f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "عند تشغيل إشارة الانعطاف اليسرى يومض السهم الأخضر في اللوحة بسرعة مضاعفة، بينما تعمل الجهة اليمنى بشكل طبيعي. ما السبب الأرجح؟",
+      "question": "عند تشغيل إشارة الانعطاف اليسرى يومض السهم الأخضر في اللوحة بسرعة مضاعفة، بينما تعمل الجهة اليمنى بانتظام. ما السبب الأرجح؟",
       "options": [
-        "بداية تآكل محرك المساحات",
-        "احتراق إحدى لمبات الإشارة الخارجية في الجهة اليسرى أو ضعف توصيلها",
-        "ترك المصابيح الأمامية المنخفضة قيد التشغيل",
-        "اختلاف بسيط في ضغط الإطارات بالجهة اليسرى"
+        "تعليق ذراع مفتاح الإشارات في عمود المقود في منتصف المسار",
+        "احتراق إحدى لمبات الإشارة الخارجية اليسرى أو ضعف توصيلها",
+        "انخفاض طفيف في جهد البطارية أدى إلى تسريع مرحّل الوميض",
+        "نشاط جزئي لدائرة أضواء التحذير الرباعية في جهة السائق فقط"
       ],
       "answer": 1,
       "explanation": "تتسارع دائرة الوميض بوضوح عند تعطل لمبة في ذلك الجانب لتنبيه السائق إلى فحص الإشارات الأمامية والجانبية والخلفية."
     },
     {
       "id": "q2",
-      "question": "لماذا يُنصح بوضع منشفة مطوية فوق الزجاج الأمامي قبل رفع ذراع المساحة لفحص الشفرة؟",
+      "question": "لماذا يجب وضع منشفة سميكة مطوية فوق الزجاج الأمامي قبل رفع ذراع المساحة لفحص الشفرة؟",
       "options": [
-        "لمنع سقوط المطر على غطاء المحرك",
-        "لتلميع الزجاج أثناء العمل",
-        "لأن الذراع المعدنية المزودة بنابض قد ترتد بقوة كافية لكسر الزجاج إذا ارتطمت عن طريق الخطأ",
-        "لمنع فوهات الغسيل من الرش تلقائيًا"
+        "لمنع بقايا المطاط من ترك بقع داكنة على الحافة السفلية للزجاج",
+        "لامتصاص قطرات سائل الغسيل التي تنساب أثناء إمالة الشفرة لأعلى",
+        "لحماية الزجاج إذا ارتدت الذراع المعدنية المزودة بنابض فجأة",
+        "لتثبيت وصلة المساحة حتى لا يعيد المحرك الكهربائي الذراع أثناء الفحص"
       ],
       "answer": 2,
       "explanation": "تضغط نوابض قوية ذراع المساحة نحو الزجاج، وفي غياب الشفرة أو عند الاصطدام العرضي قد يهشم طرفها المعدني الزجاج."
     },
     {
       "id": "q3",
-      "question": "كيف يمكنك فحص أضواء المكابح بنفسك بأمان في غياب شخص مساعد؟",
+      "question": "كيف يستطيع شخص واحد فحص جميع أضواء المكابح الخلفية بأمان دون مساعد؟",
       "options": [
-        "الوقوف بظهر السيارة قرب جدار أو باب مرآب وشدّ مكبح اليد ومراقبة الانعكاس الأحمر في المرايا عند الضغط على الدواسة",
-        "وضع حجر ثقيل على دواسة المكابح والسيارة في غيار",
-        "الاكتفاء بمراقبة لمبات لوحة العدادات لأنها تكشف دائمًا أي لمبة مكابح محترقة",
-        "افتراض أنها تعمل ما دامت الأنوار الخلفية مضاءة"
+        "الوقوف بظهر السيارة نحو جدار وشدّ مكبح اليد ومراقبة الانعكاسات",
+        "مراجعة لوحة العدادات لأن كل لمبة مكابح محترقة تشعل تحذيرًا أحمر",
+        "التأكد من إضاءة الأنوار الخلفية مع الضوء المنخفض لاشتراكهما في لمبة واحدة",
+        "ترك ناقل الحركة في وضع القيادة أمام مصد عجلات والمشي سريعًا للخلف"
       ],
       "answer": 0,
       "explanation": "مراقبة الانعكاس الأحمر على جدار أو نافذة تتيح لشخص واحد التأكد من عمل أضواء المكابح الثلاثة بأمان من مقعد السائق."
     },
     {
       "id": "q4",
-      "question": "في بعض السيارات الحديثة، لماذا تصطدم ذراع المساحة بحافة غطاء المحرك عند محاولة رفعها مباشرة؟",
+      "question": "في كثير من السيارات الحديثة، لماذا تصطدم ذراع المساحة الأمامية بحافة غطاء المحرك عند سحبها لأعلى مباشرة؟",
       "options": [
-        "لأن قفل غطاء المحرك مكسور",
-        "لأن شفرات المساحات رُكّبت بالمقلوب",
-        "لأن السيارة لا تحتوي على شفرات قابلة للتبديل",
-        "لأن الأذرع تستقر في موضع مخفي ويجب تحريكها أولًا إلى وضع صيانة المساحات المذكور في الكتيّب"
+        "لأن مصدات مفصل الغطاء تبقى مقفلة حتى تفك قفل غطاء المحرك أولًا",
+        "لأن المالك السابق ركّب شفرات أطول بمقاس واحد من المواصفة المصنعية",
+        "لأن الأذرع تقفل على الحافة تلقائيًا كلما كان مكبح اليد محررًا",
+        "لأن الأذرع تستقر في موضع مخفي ويجب ضبطها على وضع الصيانة أولًا"
       ],
       "answer": 3,
       "explanation": "تخفي كثير من السيارات أذرع المساحات أسفل حافة الغطاء لتحسين الانسيابية، ويوضح الكتيّب طريقة رفعها إلى وضع الصيانة."
     },
     {
       "id": "q5",
-      "question": "أي عادة تتلف شفرات المساحات المطاطية وتخدش الزجاج الأمامي بأسرع وقت؟",
+      "question": "أي ممارسة تتلف الحافة المطاطية لشفرات المساحات وتعرض الزجاج الأمامي للخدش بأسرع وقت؟",
       "options": [
-        "مسح الحافة المطاطية أحيانًا بقطعة قماش مبللة",
-        "تشغيل المساحات فوق غبار جاف أو حصى دقيق أو زجاج متجمد دون سائل غسيل",
-        "التحقق من نوع مشبك المساحة قبل شراء شفرات جديدة",
-        "اختبار المساحة الخلفية بعد رش سائل الغسيل"
+        "تنظيف الحافة المطاطية بلطف بقطعة قماش مبللة أثناء الغسيل الدوري",
+        "تشغيل الشفرات فوق غبار جاف أو حصى دقيق أو صقيع دون سائل غسيل",
+        "استخدام سائل غسيل مخصص للطقس البارد خلال المواسم المعتدلة",
+        "تبديل الشفرتين الأماميتين فقط مع الإبقاء على شفرة خلفية سليمة"
       ],
       "answer": 1,
       "explanation": "يعمل الغبار الجاف كالورق الكاشط تحت حافة المطاط فيمزق الشفة ويترك خدوشًا قوسية دائمة على الزجاج."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
index 78dc319..5229df7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
@@ -114,60 +114,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "When you signal to turn left, the green dashboard arrow flashes twice as fast as usual, while turning right flashes normally. What is the most likely cause?",
+      "question": "When signalling left, the green dashboard arrow flashes twice as fast as normal, while signalling right flashes steadily. What is the likeliest cause?",
       "options": [
-        "The wiper motor is starting to wear out",
-        "One of the left-side exterior indicator bulbs has blown or lost connection",
-        "The dipped headlights have been left switched on",
-        "The tyre pressure is slightly uneven on the left side"
+        "The steering-column indicator stalk switch is sticking halfway engaged",
+        "A left-side exterior indicator bulb has blown or lost electrical contact",
+        "The main battery voltage has dropped slightly and sped up the flasher relay",
+        "The hazard warning circuit is partially active on the driver's side only"
       ],
       "answer": 1,
       "explanation": "Indicator flasher circuits speed up noticeably when a bulb on that side fails, alerting the driver to inspect the front, side, and rear lamps on that side."
     },
     {
       "id": "q2",
-      "question": "Why is it good practice to lay a folded towel across the windscreen before lifting a wiper arm to inspect the blade?",
+      "question": "Why should you lay a thick folded towel across the windscreen before lifting a wiper arm to check the blade?",
       "options": [
-        "To keep rain from landing on the bonnet",
-        "To polish the glass while you work",
-        "Because the spring-loaded metal arm can snap back hard enough to crack the glass if knocked",
-        "To stop the washer nozzles from spraying automatically"
+        "To prevent rubber residue from staining the lower edge of the windscreen glass",
+        "To absorb stray washer fluid that drips down while the blade is tilted upward",
+        "To cushion the glass if the spring-loaded metal arm accidentally snaps back",
+        "To hold the wiper linkage steady so the electric motor cannot park mid-check"
       ],
       "answer": 2,
       "explanation": "Wiper arms are held against the glass by strong springs; without the rubber blade or if bumped accidentally, the bare metal tip can shatter a windscreen."
     },
     {
       "id": "q3",
-      "question": "How can you check your own brake lights safely if no helper is around?",
+      "question": "How can a single person check all rear brake lights safely without a helper?",
       "options": [
-        "Reverse near a plain wall or garage door, set the parking brake, and watch the red reflections in your mirrors as you press the brake pedal",
-        "Wedge a heavy brick on the brake pedal while the car is in gear",
-        "Look only at the dashboard warning lights because they always detect blown brake bulbs",
-        "Assume they work if the tail lights glow"
+        "Park facing away from a plain wall, set the parking brake, and watch reflections",
+        "Check the dashboard cluster because every blown brake bulb lights a red warning",
+        "Confirm the rear tail lights glow with dipped beam on, since they share one bulb",
+        "Leave the transmission in Drive against a wheel chock and walk quickly behind"
       ],
       "answer": 0,
       "explanation": "Watching the reflected glow against a wall or window lets one person check all three brake lights safely without leaving the driver's seat."
     },
     {
       "id": "q4",
-      "question": "On some modern cars, why does a wiper arm hit the edge of the bonnet if you try to lift it straight up?",
+      "question": "On many modern cars, why does a front wiper arm hit the bonnet edge if you pull it straight up?",
       "options": [
-        "The bonnet latch is broken",
-        "The wiper blades were fitted upside down",
-        "The car has no replaceable wiper blades",
-        "The arms park in a recessed aero position and must be moved to the handbook's wiper service position first"
+        "The windscreen hinge stops are set tightly until you unlock the bonnet latch first",
+        "The previous owner installed blades one size longer than the factory specification",
+        "The arms lock against the cowl automatically whenever the parking brake is released",
+        "The arms park in a recessed position and must be set to service mode first"
       ],
       "answer": 3,
       "explanation": "Many vehicles tuck wiper arms below the bonnet edge for airflow and noise reduction; the owner manual explains the switch sequence to raise them into service mode."
     },
     {
       "id": "q5",
-      "question": "Which habit damages rubber wiper blades and scratches the windscreen fastest?",
+      "question": "Which routine action wears out rubber wiper edges and risks scratching the windscreen fastest?",
       "options": [
-        "Wiping the rubber edge occasionally with a damp cloth",
-        "Running the wipers across dry dust, grit, or frozen glass without washer fluid",
-        "Checking the wiper clip style before buying new blades",
-        "Testing the rear wiper after spraying washer liquid"
+        "Cleaning the rubber lip gently with a damp cloth during regular car washes",
+        "Sweeping the blades across dry dust, grit, or frost without washer fluid",
+        "Using automotive screenwash formulated for low temperatures during mild seasons",
+        "Replacing only the front pair of blades while keeping an intact rear blade"
       ],
       "answer": 1,
       "explanation": "Dry grit acts like sandpaper under the rubber edge, tearing the wiping lip and leaving permanent arc scratches across the windscreen."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
index 43c3a42..af38aac 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
@@ -119,60 +119,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "أي مكوّن يحافظ على شحن البطارية ويغذي الأجهزة الكهربائية بعد أن يعمل المحرك؟",
+      "question": "بعد دوران المحرك، أي مكوّن يغذي الملحقات الكهربائية ويعيد شحن البطارية؟",
       "options": [
-        "بادئ التشغيل",
-        "المبرّد",
-        "المولّد الكهربائي (الدينامو)",
-        "ناقل الحركة"
+        "بادئ التشغيل المثبت في الجزء السفلي من جسم المحرك",
+        "علبة الفيوزات الرئيسية المثبتة بالقرب من قاعدة البطارية",
+        "المولّد الكهربائي (الدينامو) المدار بسير على المحرك",
+        "منظم البطارية المثبت داخل الجدار الفاصل للمقصورة"
       ],
       "answer": 2,
       "explanation": "يعمل بادئ التشغيل لحظة الإقلاع فقط، وبعد دوران المحرك يتولى المولّد تغذية النظام الكهربائي وإعادة شحن البطارية."
     },
     {
       "id": "q2",
-      "question": "ما الوظيفة الرئيسية للمبرّد المثبت في مقدمة السيارة؟",
+      "question": "ما الدور الرئيسي للمبرّد ذي الزعانف المثبت خلف الشبكة الأمامية؟",
       "options": [
-        "تنقية الهواء الداخل إلى المحرك من الغبار",
-        "تبديد حرارة سائل التبريد القادم من المحرك إلى الهواء المار",
-        "تخزين ماء مساحات الزجاج",
-        "ضخ سائل المكابح إلى العجلات"
+        "تبريد الهواء الداخل إلى المحرك قبل وصوله إلى علبة الفلتر",
+        "نقل الحرارة من سائل تبريد المحرك إلى تيار الهواء المار",
+        "تنقية الشوائب من الزيت الدائر قبل إعادته إلى حوض المحرك",
+        "تنظيم حرارة السائل الهيدروليكي داخل دائرة المكابح"
       ],
       "answer": 1,
       "explanation": "يمر سائل التبريد الساخن عبر زعانف المبرد في المقدمة ليتخلص من الحرارة الزائدة عبر تيار الهواء."
     },
     {
       "id": "q3",
-      "question": "ما الدور الأساسي لنوابض وممتصات الصدمات في نظام التعليق؟",
+      "question": "ما الوظيفة الأساسية لنوابض وممتصات الصدمات في نظام التعليق أسفل السيارة؟",
       "options": [
-        "إيقاف العجلات عن الدوران عند الكبح",
-        "امتصاص مطبات الطريق وإبقاء الإطارات متماسكة مع سطح الطريق",
-        "شحن البطارية أثناء التوقف",
-        "تنقية الزيت قبل وصوله إلى المحرك"
+        "تخفيف المطبات وإبقاء الإطارات متماسكة مع سطح الطريق",
+        "نقل عزم المحرك الدوراني من ناقل الحركة إلى كل عجلة",
+        "إبقاء وسادات المكابح قريبة من الأقراص المعدنية عند الانعطاف",
+        "ربط عمود المقود مباشرة بمفاصل العجلات الأمامية للتوجيه"
       ],
-      "answer": 1,
+      "answer": 0,
       "explanation": "يخفف نظام التعليق الصدمات ويضبط حركة الهيكل لتبقى الإطارات ثابتة على الطريق من أجل توجيه وكبح آمنين."
     },
     {
       "id": "q4",
-      "question": "ماذا يجب على المبتدئ فعله عند رؤية كابلات برتقالية زاهية أسفل غطاء سيارة هجينة؟",
+      "question": "ماذا يجب فعله عند ملاحظة كابلات برتقالية زاهية أسفل غطاء سيارة هجينة؟",
       "options": [
-        "مسحها بقطعة قماش مبللة",
-        "لمسها للتأكد إن كانت دافئة",
-        "تركها دون لمس مطلقًا لأنها تحمل جهدًا كهربائيًا عاليًا وخطيرًا",
-        "فصلها قبل فحص ماء المساحات"
+        "فحص عازلها الخارجي بلطف بحثًا عن تشققات بعد إطفاء المفتاح",
+        "فصل البطارية المساعدة العادية أولًا قبل مسح الغبار عنها",
+        "ارتداء قفازات عمل مطاطية عازلة عند الحاجة لإزاحتها قليلًا",
+        "تركها دون لمس مطلقًا لأنها تنتمي إلى دوائر الجهد العالي"
       ],
-      "answer": 2,
+      "answer": 3,
       "explanation": "تشير الكابلات البرتقالية إلى دوائر الجهد العالي في السيارات الهجينة والكهربائية، وهي مخصصة للمختصين المعتمدين فقط."
     },
     {
       "id": "q5",
-      "question": "لماذا تحتوي السيارة على علبة فيوزات؟",
+      "question": "لماذا تمر الدوائر الكهربائية في السيارة عبر علبة فيوزات مغطاة؟",
       "options": [
-        "لتخزين مصابيح احتياطية للأنوار الأمامية",
-        "لحماية الدوائر الكهربائية عبر قطع المسار بأمان عند حدوث عطل أو حمل زائد",
-        "لقياس لزوجة زيت المحرك",
-        "لتبريد زيت ناقل الحركة"
+        "لرفع جهد البطارية عند تشغيل عدة مصابيح خارجية في وقت واحد",
+        "لفصل الدائرة بأمان إذا سحب عطل ما تيارًا زائدًا",
+        "لتخزين طاقة احتياطية عندما يبدأ سير المولد بالانزلاق",
+        "لعزل حساسات المحرك عن الرطوبة داخل حجرة المحرك"
       ],
       "answer": 1,
       "explanation": "تعمل الفيوزات كنقطة حماية تفصل الدائرة الكهربائية قبل أن يسخن السلك أو يتلف بسبب عطل."
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
index 90a85d4..c992306 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
@@ -119,60 +119,60 @@
   "quiz": [
     {
       "id": "q1",
-      "question": "Which component keeps the battery charged and supplies electricity once the engine is running?",
+      "question": "Once the engine is running, which component powers electrical accessories and recharges the battery?",
       "options": [
-        "The starter motor",
-        "The radiator",
-        "The alternator",
-        "The transmission"
+        "The starter motor attached to the lower engine housing",
+        "The main engine fuse box mounted near the battery tray",
+        "The belt-driven alternator mounted on the engine",
+        "The battery regulator mounted inside the cabin bulkhead"
       ],
       "answer": 2,
       "explanation": "The starter motor only cranks the engine to start it. Once running, the belt-driven alternator powers the electrical system and recharges the battery."
     },
     {
       "id": "q2",
-      "question": "What is the main job of the radiator at the front of the car?",
+      "question": "What is the main role of the finned radiator mounted behind the front grille?",
       "options": [
-        "To clean incoming dust out of engine air",
-        "To release heat from circulating engine coolant into the passing air",
-        "To store windscreen washer liquid",
-        "To pump brake fluid to the wheels"
+        "It cools the incoming engine air before the air filter housing",
+        "It transfers heat from engine coolant into the passing airflow",
+        "It filters particles from circulating oil before returning it",
+        "It regulates hydraulic fluid temperature for the brake circuit"
       ],
       "answer": 1,
       "explanation": "Hot liquid coolant flows from the engine through the radiator fins so airflow carries excess heat away."
     },
     {
       "id": "q3",
-      "question": "What do the suspension springs and shock absorbers mainly do?",
+      "question": "What is the primary job of suspension springs and shock absorbers beneath the car?",
       "options": [
-        "Stop the wheels from spinning when you brake",
-        "Absorb road bumps and keep the tyres in steady contact with the road",
-        "Recharge the battery while coasting",
````

Cut off after 3000 of 5963 lines. See the rest with: git show 03c0d0a
