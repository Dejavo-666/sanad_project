# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `ec50db0`

## Files changed by this task so far

```
 projects/sanad/product/content/academy/practicals.json                      | 2805 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/db/migrations/0021_academy_full.sql                  |   23 +
 projects/sanad/product/db/migrations/0064_academy_full_reports.sql          |    7 +
 projects/sanad/product/messages/ar/academy.json                             |   67 +-
 projects/sanad/product/messages/en/academy.json                             |   67 +-
 projects/sanad/product/scripts/academy/critic.ts                            |  184 +++
 .../sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx     |  179 ++-
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |    9 -
 projects/sanad/product/src/app/[locale]/(app)/academy/page.tsx              |   12 +
 projects/sanad/product/src/app/api/courses/[id]/test/route.ts               |   36 +
 projects/sanad/product/src/app/api/lessons/[id]/report/route.ts             |   25 +
 projects/sanad/product/src/app/api/reports/route.ts                         |   59 +
 projects/sanad/product/src/db/schema/community.ts                           |    2 +-
 projects/sanad/product/src/db/schema/index.ts                               |    2 +
 projects/sanad/product/src/db/schema/learning.ts                            |   31 +
 projects/sanad/product/src/modules/academy/components/CourseCard.tsx        |   36 +-
 .../sanad/product/src/modules/academy/components/InteractiveDiagram.tsx     |  268 ++++
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |   36 +-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   18 +-
 projects/sanad/product/src/modules/academy/components/LessonReportForm.tsx  |   97 ++
 projects/sanad/product/src/modules/academy/components/ModuleTest.tsx        |  324 ++++
 projects/sanad/product/src/modules/academy/components/OrderPractice.tsx     |  168 +++
 projects/sanad/product/src/modules/academy/content-check-exercises.ts       |   98 ++
 projects/sanad/product/src/modules/academy/content-check-lesson.ts          |  171 +++
 projects/sanad/product/src/modules/academy/content-check-pictures.ts        |  150 ++
 projects/sanad/product/src/modules/academy/content-check-practicals.ts      |  171 +++
 projects/sanad/product/src/modules/academy/content-check-syllabus.ts        |  262 ++++
 projects/sanad/product/src/modules/academy/content-check-types.ts           |   46 +
 projects/sanad/product/src/modules/academy/content-check-utils.ts           |  184 +++
 projects/sanad/product/src/modules/academy/content-checks.ts                |  779 +---------
 projects/sanad/product/src/modules/academy/critic-lessons.ts                |  139 ++
 projects/sanad/product/src/modules/academy/critic-prompts.ts                |   78 +
 projects/sanad/product/src/modules/academy/critic-report.ts                 |   99 ++
 projects/sanad/product/src/modules/academy/critic-run.ts                    |  293 ++++
 projects/sanad/product/src/modules/academy/critic-text.ts                   |   80 +
 projects/sanad/product/src/modules/academy/critic-types.ts                  |  122 ++
 projects/sanad/product/src/modules/academy/critic.ts                        |   36 +
 projects/sanad/product/src/modules/academy/loader.ts                        |  105 +-
 projects/sanad/product/src/modules/academy/module-test.ts                   |  219 +++
 projects/sanad/product/src/modules/academy/practice.ts                      |  143 ++
 projects/sanad/product/src/modules/academy/service-academy-progress.ts      |  312 ++++
 projects/sanad/product/src/modules/academy/service-approval.ts              |  118 ++
 projects/sanad/product/src/modules/academy/service-catalog.ts               |  244 +++
 projects/sanad/product/src/modules/academy/service-data.ts                  |  329 ++++
 projects/sanad/product/src/modules/academy/service-field-map.ts             |  165 +++
 projects/sanad/product/src/modules/academy/service-helpers.ts               |   62 +
 projects/sanad/product/src/modules/academy/service-lesson.ts                |  227 +++
 projects/sanad/product/src/modules/academy/service-module-test.ts           |  285 ++++
 projects/sanad/product/src/modules/academy/service-practicals.ts            |   37 +
 projects/sanad/product/src/modules/academy/service-progress.ts              |  140 ++
 projects/sanad/product/src/modules/academy/service-quiz.ts                  |  238 +++
 projects/sanad/product/src/modules/academy/service-recommendations.ts       |  224 +++
 projects/sanad/product/src/modules/academy/service.ts                       | 1432 +-----------------
 projects/sanad/product/src/modules/academy/types-practicals.ts              |   92 ++
 projects/sanad/product/src/modules/academy/types.ts                         |   77 +-
 projects/sanad/product/src/modules/visuals/components/Diagram.tsx           |   27 +-
 projects/sanad/product/src/server/ai/index.ts                               |    2 +-
 projects/sanad/product/src/server/ai/types.ts                               |    2 +
 projects/sanad/product/tests/e2e/academy-full.spec.ts                       |  285 ++++
 projects/sanad/product/tests/e2e/academy.spec.ts                            |   15 +-
 projects/sanad/product/tests/fixtures/ai/academy.critic.json                |   49 +
 projects/sanad/product/tests/fixtures/ai/critic.findings.json               |   16 +
 projects/sanad/product/tests/fixtures/ai/critic.quiz.json                   |    9 +
 projects/sanad/product/tests/unit/academy/content.test.ts                   |    6 +-
 projects/sanad/product/tests/unit/academy/full-critic.test.ts               |  201 +++
 projects/sanad/product/tests/unit/academy/full-service.test.ts              |  330 +++++
 projects/sanad/product/tests/unit/academy/practice.test.ts                  |  212 +++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   24 +
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    2 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |    2 +-
 .../senior/21-academy-full/approval-practicals-recommendations.edge.test.ts |  341 +++++
 .../unit/senior/21-academy-full/content-checks-practicals.edge.test.ts      |  425 ++++++
 .../tests/unit/senior/21-academy-full/critic-normalization.edge.test.ts     |  100 ++
 .../sanad/product/tests/unit/senior/21-academy-full/critic-run.edge.test.ts |  389 +++++
 projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts     |  391 +++++
 .../tests/unit/senior/21-academy-full/module-test-service.edge.test.ts      |  423 ++++++
 .../product/tests/unit/senior/21-academy-full/practice-ui.edge.test.ts      |  281 ++++
 77 files changed, 12911 insertions(+), 2233 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/practicals.json b/projects/sanad/product/content/academy/practicals.json
index 318b108..c569963 100644
--- a/projects/sanad/product/content/academy/practicals.json
+++ b/projects/sanad/product/content/academy/practicals.json
@@ -66,12 +66,12 @@
       },
       "instructions": {
         "en": [
-          "With the car parked safely, look at the dashboard while the engine is off and write down every warning symbol you can see.",
+          "With the car parked safely and the engine not running, turn the ignition on without starting the engine, look at the dashboard and write down every warning symbol that lights up.",
           "Take clear photographs of the instrument cluster and compare each symbol with the owner's handbook entry.",
           "Sort the symbols into red warnings that mean stop safely and amber alerts that mean arrange a check, and explain your reasoning for each one."
         ],
         "ar": [
-          "والسيارة متوقفة بأمان، انظر إلى لوحة العدادات والمحرك مطفأ وسجّل كل رمز تحذير تراه.",
+          "والسيارة متوقفة بأمان، شغّل الإشعال من دون تشغيل المحرك وانظر إلى لوحة العدادات وسجّل كل رمز تحذير يضيء.",
           "التقط صورًا واضحة لمجموعة العدادات وقارن كل رمز بما ورد في كتيّب المالك.",
           "صنّف الرموز إلى تحذيرات حمراء تعني التوقف بأمان وتنبيهات صفراء تعني ترتيب فحص، مع شرح سبب تصنيفك لكل رمز."
         ]
@@ -322,7 +322,7 @@
         ],
         "ar": [
           "والسيارة متوقفة ومطفأة، افحص قائم باب السائق وغطاء الوقود والكتيّب بحثًا عن ملصق ضغط الإطارات.",
-          "صوّر الملصق مباشرة بحيث يُقرأ كل صف وعمود، ثم خذ صورة أوسع تُظهر مكان تثبيته.",
+          "صوّر الملصق من الأمام مباشرة بحيث يُقرأ كل صف وعمود، ثم خذ صورة أوسع تُظهر مكان تثبيته.",
           "انسخ قيم ضغط الأمام والخلف الموصى بها في الملاحظات واذكر وحدة القياس المستخدمة في الملصق."
         ]
       },
@@ -332,7 +332,7 @@
           "A wider photo showing where the placard is located on the car"
         ],
         "ar": [
-          "صورة مباشرة للملصق تُظهر جميع الكتابة بوضوح",
+          "صورة للملصق من الأمام مباشرة تُظهر جميع الكتابة بوضوح",
           "صورة أوسع تُظهر مكان وجود الملصق في السيارة"
         ]
       },
@@ -362,7 +362,7 @@
       },
       "description": {
         "en": "I want to recognise which tool fits which fastener before I start work. I will look at exposed bolts and screws on my parked car and on a household bracket, match each with the correct spanner or screwdriver from my toolbox, and photograph the matches.",
-        "ar": "أريد أن أتعرّف على الأداة المناسبة لكل مبرغمة قبل بدء العمل. سأنظر إلى البراغي والمسامير الظاهرة في سيارتي المتوقفة وفي حامل منزلي، وأطابق كل واحدة مع المفتاح أو المفك المناسب من صندوق أدواتي، وأصوّر المطابقات."
+        "ar": "أريد أن أتعرّف على الأداة المناسبة لكل مثبّت قبل بدء العمل. سأنظر إلى البراغي والمسامير الظاهرة في سيارتي المتوقفة وفي حامل منزلي، وأطابق كلًّا منها مع المفتاح أو المفك المناسب من صندوق أدواتي، وأصوّر المطابقات."
       },
       "instructions": {
         "en": [
@@ -438,13 +438,13 @@
       },
       "markingList": {
         "en": [
-          "The filter and housing are clearly photographed before and after closing.",
+          "The filter and open housing are photographed, and the housing is photographed again once closed.",
           "The airflow arrow direction matches the original position in the notes.",
           "The decision to keep or replace is supported by visible dirt or damage in the photo.",
           "The housing clips or screws are shown fully refitted."
         ],
         "ar": [
-          "صُوّر الفلتر والعلبة بوضوح قبل الإغلاق وبعده.",
+          "صُوّر الفلتر والعلبة مفتوحة، ثم صُوّرت العلبة مجددًا بعد إغلاقها.",
           "اتجاه سهم تدفق الهواء يطابق الوضع الأصلي في الملاحظات.",
           "قرار الإبقاء أو الاستبدال مدعوم بالغبار أو الضرر الظاهر في الصورة.",
           "تظهر مشابك العلبة أو براغيها معادة بالكامل."
@@ -545,7 +545,7 @@
         ],
         "ar": [
           "لكل إطار من الإطارات الأربعة قراءات مسجلة من المقياس الظاهر في الصورة.",
-          "تقارن نتيجة التآكل بشكل صحيح أي تآكل غير متساوٍ في الداخل أو الخارج.",
+          "تُحدّد مقارنة التآكل بشكل صحيح أي تآكل غير متساوٍ في الجهة الداخلية أو الخارجية.",
           "العجلة ذات أقل قراءة محدّدة بوضوح في الصورة والملاحظات.",
           "يوصي السجل بفحص مختص إذا بدا أي إطار متآكلًا أو تالفًا."
         ]
@@ -622,7 +622,7 @@
         ],
         "ar": [
           "مع إطفاء الإشعال والسيارة متوقفة، افتح غطاء صندوق الفيوزات بحذر وافحص المخطط المطبوع في داخله.",
-          "اختر دائرتين مذكورتين مثل الإنارة ومرحة المقصورة، وحدّد موضعي فيوزيهما وصوّر خريطة الغطاء بجانب الصندوق مع إظهار الموضعين.",
+          "اختر دائرتين مذكورتين مثل الإنارة ومروحة المقصورة، وحدّد موضعي فيوزيهما وصوّر خريطة الغطاء بجانب الصندوق مع إظهار الموضعين.",
           "اكتب أسماء الدائرتين وموضعي الفيوزين والقيم المطبوعة على الخريطة، واشرح لماذا يجب البحث عن سبب احتراق الفيوز لا استبداله بفيوز أعلى تصنيفًا."
         ]
       },
@@ -708,11 +708,11 @@
       "moduleSlug": "auto-l2-drivetrain-suspension-care",
       "title": {
         "en": "Create a wheel-by-wheel condition record for tyre rotation planning",
-        "ar": "أنشئ سجلًا لحالة كل عجلة لتخطيط تبديل الإطارات"
+        "ar": "أنشئ سجلًا لحالة كل عجلة لتخطيط تدوير الإطارات"
       },
       "description": {
         "en": "I want to plan when to rotate my tyres. I will photograph each wheel and tread from a safe standing position, note the wear pattern and tread read from my gauge, and write a recommendation for which wheels should be swapped.",
-        "ar": "أريد أن أخطّط موعد تبديل إطارات سيارتي. سأصوّر كل عجلة ومداسها من وضعية وقوف آمنة، وأسجّل نمط التآكل وقراءة المداس من المقياس، وأكتب توصية بأي العجلات يجب تبديلها."
+        "ar": "أريد أن أخطّط موعد تدوير إطارات سيارتي. سأصوّر كل عجلة ومداسها من وضعية وقوف آمنة، وأسجّل نمط التآكل وقراءة المداس من المقياس، وأكتب توصية بالعجلات التي يجب تبديل مواقعها."
       },
       "instructions": {
         "en": [
@@ -723,7 +723,7 @@
         "ar": [
           "أوقف السيارة على أرض مستوية واستخدم مصباحًا لفحص الإطارات الأربعة من دون رفع السيارة أو استخدام رافعة.",
           "صوّر موقع كل عجلة وقراءة مقياس المداس لكل إطار.",
-          "أنشئ سجلًا بسيطًا لتآكل الأمام والخلف، ثم اقترح نمط تبديل مناسبًا بناءً على الفروقات التي تراها."
+          "أنشئ سجلًا بسيطًا لتآكل الأمام والخلف، ثم اقترح نمط تدوير مناسبًا بناءً على الفروقات التي تراها."
         ]
       },
       "requiredPhotos": {
@@ -746,7 +746,7 @@
         "ar": [
           "حُدّدت مواضع العجلات الأربع مع صورة لكل منها.",
           "سُجّلت أنماط التآكل وقراءات المقياس لكل إطار.",
-          "توصية التبديل مبنية على الفروقات المسجلة.",
+          "توصية التدوير مبنية على الفروقات المسجلة.",
           "تؤكد الملاحظات عدم رفع السيارة وأن الفحص بقي آمنًا."
         ]
       }
@@ -818,12 +818,12 @@
         "en": [
           "Ask where the main water entry is, then locate the stop valve and photograph it with enough surrounding pipework to recognise the place again.",
           "Check whether the valve handle turns freely by hand; if it feels stiff, stop and photograph it as found.",
-          "Record its location, handle shape and the direction shown for closing it, and test that a nearby tap runs dry only if the valve turns safely."
+          "Record its location, handle shape and the closing direction shown on it. Only if the valve turns freely, close it, check that a nearby tap runs dry, then open the valve fully again."
         ],
         "ar": [
           "اسأل عن مكان دخول المياه الرئيسي ثم حدّد محبس الإغلاق وصوّره مع كمية كافية من الأنابيب المحيطة للتعرف على المكان مرة أخرى.",
           "تحقق هل يدور مقبض المحبس بحرية باليد؛ وإذا بدا متصلبًا فتوقف وصوّره كما هو.",
-          "سجّل موقعه وشكل المقبض والاتجاه الموضح للإغلاق، وتأكد من توقف حنفية قريبة فقط إذا دار المحبس بأمان."
+          "سجّل موقعه وشكل المقبض واتجاه الإغلاق الموضّح عليه. وإذا دار المحبس بسهولة فأغلقه وتأكد من توقف الماء في حنفية قريبة، ثم أعد فتحه بالكامل."
         ]
       },
       "requiredPhotos": {
@@ -932,20 +932,20 @@
           "An after photo of the cleaned aerator refitted on the tap"
         ],
         "ar": [
-          "صورة قبلية للمصفاة وشبكتها بعد الفك",
-          "صورة بعدية للمصفاة النظيفة بعد إعادة تركيبها على الحنفية"
+          "صورة قبل التنظيف للمصفاة وشبكتها بعد الفك",
+          "صورة بعد التنظيف للمصفاة النظيفة بعد إعادة تركيبها على الحنفية"
         ]
       },
       "markingList": {
         "en": [
-          "The local valve is shown closed before the aerator is removed.",
+          "The notes say the local valve was closed and no water flowed before the aerator was removed.",
           "Before and after photos clearly show the removed screen and cleaned part.",
           "The notes record debris or damage found and whether the flow improved.",
           "The tap is shown refitted with no visible leak around the aerator."
         ],
         "ar": [
-          "يظهر المحبس الفرعي مغلقًا قبل فك المصفاة.",
-          "الصورتان القبلية والبعدية تُظهران الشبكة المفكوكة والجزء النظيف بوضوح.",
+          "تذكر الملاحظات أن المحبس الفرعي أُغلق ولم يجرِ الماء قبل فك المصفاة.",
+          "صورتا ما قبل التنظيف وما بعده تُظهران الشبكة المفكوكة والجزء النظيف بوضوح.",
           "تذكر الملاحظات الشوائب أو التلف الذي وُجد وهل تحسّن التدفق.",
           "تظهر الحنفية بعد إعادة التركيب من دون تسرب ظاهر حول المصفاة."
         ]
@@ -961,7 +961,7 @@
         "ar": "افحص وصوّر سيفون الحوض والحشيات المحيطة"
       },
       "description": {
-        "en": "There is a slow smell under my bathroom sink. I will look at the trap and seals with a torch, photograph any damp marks or cracks, and record what I see before deciding whether to call a plumber.",
+        "en": "There is a faint smell under my bathroom sink. I will look at the trap and seals with a torch, photograph any damp marks or cracks, and record what I see before deciding whether to call a plumber.",
         "ar": "توجد رائحة خفيفة تحت حوض الحمام. سأنظر إلى السيفون والحشيات بمصباح وأصوّر أي آثار رطوبة أو تشققات وأسجّل ما أراه قبل أن أقرر الاتصال بسبّاك."
       },
       "instructions": {
@@ -1062,7 +1062,7 @@
       },
       "description": {
         "en": "My showerhead sprays weakly and the hose looks worn. I will photograph the showerhead face, the hose and both connections, run the shower briefly to watch for leaks, and write what I observe.",
-        "ar": "رأس الدش يرشّ المياه بضعف والخرطوم يبدو مستهلكًا. سأصوّر وجه رأس الدش والخرطوم ووصليته وأشغّل الدش لحظات لمراقبة التسريب وأكتب ما ألاحظه."
+        "ar": "رأس الدش يرشّ المياه بضعف والخرطوم يبدو مستهلكًا. سأصوّر وجه رأس الدش والخرطوم ووصلتَيه وأشغّل الدش لحظات لمراقبة التسريب وأكتب ما ألاحظه."
       },
       "instructions": {
         "en": [
@@ -1238,13 +1238,13 @@
       },
       "markingList": {
         "en": [
-          "The isolating valves are shown closed before the tap is opened.",
+          "The notes say the isolating valves were closed and no water flowed before the tap was opened.",
           "Handle parts are photographed in a clear removal order.",
           "The cartridge seals are visible before and after cleaning.",
           "The tap is refitted and shown running without a drip."
         ],
         "ar": [
-          "تظهر محابس العزل مغلقة قبل فتح الحنفية.",
+          "تذكر الملاحظات أن محابس العزل أُغلقت ولم يجرِ الماء قبل فتح الحنفية.",
           "أجزاء المقبض مصوّرة بترتيب فك واضح.",
           "حشيات القلب ظاهرة قبل التنظيف وبعده.",
           "الحنفية معادة التركيب وتظهر تعمل من دون تنقيط."
@@ -1317,12 +1317,12 @@
       "instructions": {
         "en": [
           "Locate the angle valve behind the toilet and photograph it with the flexible hose and wall pipe visible.",
-          "Turn the handle gently by hand to close it, watch the cistern refill stop, and photograph the handle in the closed position.",
+          "Flush the toilet once, then turn the handle gently by hand to close it, watch the cistern stop refilling, and photograph the handle in the closed position.",
           "Open the valve slowly, check the connection and cistern for leaks, and record the handle direction and any stiffness you felt."
         ],
         "ar": [
           "حدّد محبس الزاوية خلف المرحاض وصوّره مع ظهور الخرطوم المرن وأنبوب الجدار.",
-          "أدر المقبض برفق باليد لإغلاقه ولاحظ توقف تعبئة صندوق الطرد وصوّر المقبض في وضع الإغلاق.",
+          "اسحب الماء مرة واحدة ثم أدر المقبض برفق باليد لإغلاقه ولاحظ توقف امتلاء صندوق الطرد وصوّر المقبض في وضع الإغلاق.",
           "افتح المحبس ببطء وافحص الوصلة وصندوق الطرد من التسرب وسجّل اتجاه المقبض وأي صلابة شعرت بها."
         ]
       },
@@ -1345,7 +1345,7 @@
         ],
         "ar": [
           "يمكن تمييز محبس الزاوية والخرطوم وأنبوب الجدار في الصور.",
-          "وُصف موضع المقبض المغلق.",
+          "يظهر موضع المقبض المغلق في الصورة وهو موصوف في الملاحظات.",
           "تؤكد الملاحظات أن المحبس أُدير باليد برفق فقط.",
           "سُجّل عودة تعبئة صندوق الطرد وفحص التسرب بعد إعادة الفتح."
         ]
@@ -1361,28 +1361,28 @@
         "ar": "سجّل حالة صمام العوامة في خزان السطح من موضع آمن"
       },
       "description": {
-        "en": "My roof tank seems to overflow sometimes. Without climbing on the roof, I will use a safe ladder or window viewpoint to photograph the float valve and overflow pipe during and after filling, and write when the water stops.",
-        "ar": "يبدو أن خزان السطح يفيض أحيانًا. من دون الصعود على السطح، سأستخدم سلمًا آمنًا أو نافذة لتصوير صمام العوامة وأنبوب الفائض أثناء التعبئة وبعدها وأكتب متى يتوقف الماء."
+        "en": "My roof tank seems to overflow sometimes. Without climbing on the roof or a ladder, I will watch from the ground or a window to photograph the float valve and overflow pipe during and after filling, and write when the water stops.",
+        "ar": "يبدو أن خزان السطح يفيض أحيانًا. من دون الصعود على السطح أو على سلم، سأراقب من الأرض أو من نافذة لتصوير صمام العوامة وأنبوب الفائض أثناء التعبئة وبعدها وأكتب متى يتوقف الماء."
       },
       "instructions": {
         "en": [
           "Choose a safe viewpoint from the ground or a stable window where the tank top and overflow outlet are visible.",
-          "Watch the tank fill after normal use and photograph the float arm and overflow outlet while water is running and once it stops.",
+          "Watch the tank fill after normal use and photograph the float arm (only if it can be seen without opening the tank lid) and the overflow outlet while water is running and once it stops.",
           "Record how long the overflow continued after the tank filled and whether the float arm looks bent, jammed or leaking."
         ],
         "ar": [
           "اختر موضع مشاهدة آمنًا من الأرض أو من نافذة ثابتة يظهر منه أعلى الخزان ومخرج الفائض.",
-          "راقب تعبئة الخزان بعد الاستخدام المعتاد وصوّر ذراع العوامة ومخرج الفائض أثناء جريان الماء وبعد توقفه.",
+          "راقب تعبئة الخزان بعد الاستخدام المعتاد وصوّر ذراع العوامة (إذا كان ظاهرًا من دون فتح غطاء الخزان) ومخرج الفائض أثناء جريان الماء وبعد توقفه.",
           "سجّل كم استمر الفائض بعد امتلاء الخزان وهل يبدو ذراع العوامة منحنيًا أو عالقًا أو راشحًا."
         ]
       },
       "requiredPhotos": {
         "en": [
-          "A photo of the tank top and float arm during filling",
+          "A photo of the tank top during filling, showing the float arm if it can be seen without opening the lid",
           "A photo of the overflow outlet after filling stops"
         ],
         "ar": [
-          "صورة لأعلى الخزان وذراع العوامة أثناء التعبئة",
+          "صورة لأعلى الخزان أثناء التعبئة يظهر فيها ذراع العوامة إذا أمكن رؤيته من دون فتح الغطاء",
           "صورة لمخرج الفائض بعد توقف التعبئة"
         ]
       },
@@ -1568,12 +1568,12 @@
         "en": [
           "From the doorway or another safe distance, photograph the heater and all stored items around its base and sides.",
           "List each nearby item by type and note whether the manual marks its material or position as unsafe.",
-          "Copy the manual's clearance advice without moving heavy items yourself, and ask an adult to clear the area safely if the manual requires it."
+          "Copy the manual's clearance advice without moving heavy items yourself, and ask another household member to help clear the area safely if the manual requires it."
         ],
         "ar": [
           "من مدخل الغرفة أو أي مسافة آمنة أخرى، صوّر السخان وكل الأغراض المخزنة حول قاعدته وجانبيه.",
           "اسرد كل غرض قريب بنوعه واذكر هل يحدّده الكتيّب كمادة أو موضع غير آمن.",
-          "انسخ إرشادات الكتيّب عن المسافات من دون تحريك الأغراض الثقيلة بنفسك واطلب من شخص بالغ إخلاء المنطقة بأمان إذا طلب الكتيّب ذلك."
+          "انسخ إرشادات الكتيّب عن المسافات من دون تحريك الأغراض الثقيلة بنفسك واطلب من أحد أفراد البيت المساعدة في إخلاء المنطقة بأمان إذا طلب الكتيّب ذلك."
         ]
       },
       "requiredPhotos": {
@@ -1612,7 +1612,7 @@
       },
       "description": {
         "en": "I want to know how to find model information for my washing machine. I will photograph the rating plate, copy the model and serial references exactly, and record where the plate is fixed on the appliance.",
-        "ar": "أريد أن أعرف كيف أجد بيانات الطراز لغسالة الملابس. سأصوّر لوحة البيانات وأنسخ مرجع الطراز والرقم التسلسلي بدقة وأسجّل مكان تثبيت اللوحة على الجهاز."
+        "ar": "أريد أن أعرف كيف أجد بيانات الطراز لغسالة الملابس. سأصوّر لوحة البيانات وأنسخ رقم الطراز والرقم التسلسلي بدقة وأسجّل مكان تثبيت اللوحة على الجهاز."
       },
       "instructions": {
         "en": [
@@ -1622,8 +1622,8 @@
         ],
         "ar": [
           "والجهاز مطفأ ومفصول عن الكهرباء، ابحث عن لوحة البيانات داخل الباب أو في الخلف أو قرب سلك الكهرباء.",
-          "صوّر اللوحة مباشرة وصوّر صورة أوسع تُظهر مكانها على الجهاز.",
-          "انسخ مرجع الطراز والرقم التسلسلي وأي رموز سلامة في الملاحظات واذكر أي الرموز تحتاج إلى البحث في الدليل."
+          "صوّر اللوحة من الأمام مباشرة وصوّر صورة أوسع تُظهر مكانها على الجهاز.",
+          "انسخ رقم الطراز والرقم التسلسلي وأي رموز سلامة في الملاحظات واذكر أي الرموز تحتاج إلى البحث في الدليل."
         ]
       },
       "requiredPhotos": {
@@ -1632,7 +1632,7 @@
           "A wider photo showing the plate's location on the appliance"
         ],
         "ar": [
-          "صورة مباشرة للوحة البيانات تُظهر جميع الكتابة بوضوح",
+          "صورة للوحة من الأمام مباشرة البيانات تُظهر جميع الكتابة بوضوح",
           "صورة أوسع تُظهر مكان اللوحة على الجهاز"
         ]
       },
@@ -1645,7 +1645,7 @@
         ],
         "ar": [
           "صورة لوحة البيانات واضحة وسهلة القراءة.",
-          "مرجع الطراز والرقم التسلسلي المنسوخان يطابقان اللوحة بدقة.",
+          "رقم الطراز والرقم التسلسلي المنسوخان يطابقان اللوحة بدقة.",
           "وُصف مكان اللوحة وأُظهر في الصورة الأوسع.",
           "تؤكد الملاحظات فصل الجهاز عن الكهرباء قبل التعامل معه."
         ]
@@ -1732,8 +1732,8 @@
           "An after photo of the clean filter refitted and the area checked"
         ],
         "ar": [
-          "صورة قبلية للفلتر يظهر فيها الوبر المجمع",
-          "صورة بعدية للفلتر النظيف بعد إعادة تركيبه والمنطقة المفحوصة"
+          "صورة قبل التنظيف للفلتر يظهر فيها الوبر المجمع",
+          "صورة بعد التنظيف للفلتر النظيف بعد إعادة تركيبه والمنطقة المفحوصة"
         ]
       },
       "markingList": {
@@ -1745,7 +1745,7 @@
         ],
         "ar": [
           "الفلتر ظاهر بوضوح قبل التنظيف مع ظهور ما جمعه.",
-          "الفلتر النظيف بعد إعادة التركيب ظاهر في الصورة البعدية.",
+          "الفلتر النظيف بعد إعادة التركيب ظاهر في صورة ما بعد التنظيف.",
           "تذكر الملاحظات هل كان الوبر أو جسم ما يسد الفلتر.",
           "تظهر الغسالة مفصولة عن الكهرباء أثناء التنظيف ومفحوصة بعده."
         ]
@@ -1762,7 +1762,7 @@
       },
       "description": {
         "en": "My fridge door does not seem to close tightly. I will place a sheet of paper at several points around the door seal, check whether it pulls out easily, photograph the seal and write down where the grip is weak.",
-        "ar": "يبدو أن باب الثلاجة لا يُغلق بإحكام. سأضع ورقة صغيرة في عدة نقاط حول جلد الباب وأتحقق هل تنسحب بسهولة وأصوّر الجلد وأكتب أين تضعف قبضته."
+        "ar": "يبدو أن باب الثلاجة لا يُغلق بإحكام. سأضع ورقة صغيرة في عدة نقاط حول الحشية المطاطية للباب وأتحقق هل تنسحب بسهولة وأصوّر الحشية وأكتب أين يضعف إحكامها."
       },
       "instructions": {
         "en": [
@@ -1771,9 +1771,9 @@
           "Record the weak spots on a small door sketch and clean the seal with a soft cloth and mild soap solution."
         ],
         "ar": [
-          "افتح باب الثلاجة وافحص الجلد المطاطي بحثًا عن تشققات أو عفن وصوّر أي جزء تالف.",
-          "أغلق الباب على ورقة صغيرة في عدة نقاط حول الجلد وتحقق من مدى قوة تثبيت كل ورقة.",
-          "سجّل المواضع الضعيفة في رسم صغير للباب ونظّف الجلد بقماش ناعم ومحلول صابون خفيف."
+          "افتح باب الثلاجة وافحص الحشية المطاطية بحثًا عن تشققات أو عفن وصوّر أي جزء تالف.",
+          "أغلق الباب على ورقة صغيرة في عدة نقاط حول الحشية وتحقق من مدى قوة تثبيت كل ورقة.",
+          "سجّل المواضع الضعيفة في رسم صغير للباب ونظّف الحشية بقماش ناعم ومحلول صابون خفيف."
         ]
       },
       "requiredPhotos": {
@@ -1782,7 +1782,7 @@
           "A photo of the paper slip test and the written door sketch"
         ],
         "ar": [
-          "صورة قريبة لجلد الباب حول الموضع الضعيف",
+          "صورة قريبة لالحشية المطاطية للباب حول الموضع الضعيف",
           "صورة لاختبار الورقة والرسم المكتوب للباب"
         ]
       },
@@ -1794,10 +1794,10 @@
           "The notes confirm the seal was cleaned gently without sharp tools."
         ],
         "ar": [
-          "صورة الجلد تُظهر حالة المطاط بوضوح.",
+          "صورة الحشية تُظهر حالة المطاط بوضوح.",
           "سُجّلت نتائج اختبار الورقة في عدة نقاط حول الباب.",
           "المواضع الضعيفة محددة في رسم الباب.",
-          "تؤكد الملاحظات تنظيف الجلد بلطف من دون أدوات حادة."
+          "تؤكد الملاحظات تنظيف الحشية بلطف من دون أدوات حادة."
         ]
       }
     },
@@ -1812,16 +1812,16 @@
       },
       "description": {
         "en": "The washing machine is not draining fully. I will unplug it, carefully drain the small access hose into a low tub, clean the drain pump filter, photograph what came out, and check that the door lock releases correctly afterwards.",
-        "ar": "غسالة الملابس لا تصرّف الماء كاملًا. سأفصلها عن الكهرباء وأصرّف الماء من الخرطوم الصغير إلى وعاء منخفض وأأنظف فلتر مضخة التصريف وأصوّر ما خرج وأتحقق لاحقًا من فتح قفل الباب بشكل صحيح."
+        "ar": "غسالة الملابس لا تصرّف الماء كاملًا. سأفصلها عن الكهرباء وأصرّف الماء من الخرطوم الصغير إلى وعاء منخفض وأنظّف فلتر مضخة التصريف وأصوّر ما خرج وأتحقق لاحقًا من فتح قفل الباب بشكل صحيح."
       },
       "instructions": {
         "en": [
-          "Unplug the machine, wait for it to stop, place towels and a shallow tub beside the lower service flap and open the flap.",
+          "Unplug the machine, wait for it to stop and, if a hot wash ran, for the water to cool, place towels and a shallow tub beside the lower service flap and open the flap.",
           "Pull out the small drain hose, let the water run into the tub gradually, then unscrew the filter cap and photograph the filter and any trapped items.",
           "Rinse the filter, remove hair or coins, refit and tighten the cap, run a short drain test and photograph the dry area and open door."
         ],
         "ar": [
-          "افصل الغسالة عن الكهرباء وانتظر توقفها وضع مناشف ووعاءً ضحلًا بجانب الفتحة السفلية وافتحها.",
+          "افصل الغسالة عن الكهرباء وانتظر توقفها، وإذا كانت الدورة ساخنة فانتظر حتى يبرد الماء، وضع مناشف ووعاءً ضحلًا بجانب الفتحة السفلية وافتحها.",
           "اسحب الخرطوم الصغير ودع الماء يتدفق إلى الوعاء تدريجيًا ثم فك غطاء الفلتر وصوّر الفلتر وأي أجسام عالقة.",
           "اشطف الفلتر وأزل الشعر أو العملات المعدنية وأعد الغطاء وأحكم إغلاقه وشغّل اختبار تصريف قصير وصوّر المنطقة الجافة والباب المفتوح."
         ]
@@ -1847,7 +1847,7 @@
           "خرطوم التصريف والفلتر ظاهران بوضوح قبل الفك.",
           "الشوائب الموجودة مصوّرة وموصوفة.",
           "تذكر الخطوات فصل الغسالة وتصريف الماء تدريجيًا.",
-          "الصورة البعدية تُظهر الفلتر معادًا والفتحة مغلقة ومن دون تسرب."
+          "صورة ما بعد التنظيف تُظهر الفلتر معادًا والفتحة مغلقة ومن دون تسرب."
         ]
       }
     },
@@ -1872,7 +1872,7 @@
         ],
         "ar": [
           "افصل الغسالة عن الكهرباء أو أطفئها وتأكد من خلوها ثم ضع ميزان الماء على سطحها في اتجاهين.",
-          "صوّر كل رجل ضبط وملامستها للأرض واذكر أي رجل طائرة أو صدئة.",
+          "صوّر كل رجل ضبط وملامستها للأرض واذكر أي رجل لا تلامس الأرض أو أصابها الصدأ.",
           "أدر الأرجل الملولبة باليد أو بمفتاح كما يذكر الدليل وأحكم صواميل القفل ثم شغّل عصرًا فارغًا قصيرًا وسجّل أي حركة متبقية."
         ]
       },
@@ -1908,11 +1908,11 @@
       "moduleSlug": "appl-l2-cooling-air",
       "title": {
         "en": "Clear and photograph the refrigerator defrost drain",
-        "ar": "سلك وصوّر مصارف إذابة الثلج في الثلاجة"
+        "ar": "نظّف مصرف ماء الإذابة في الثلاجة من الانسداد وصوّره"
       },
       "description": {
-        "en": "There is a pool of water at the bottom of my fridge. I will unplug it, remove the shelves to reach the defrost drain outlet at the back, photograph the blockage, clear it gently with a soft pipe cleaner and check the drip collects correctly.",
-        "ar": "تتجمع مياه في أسفل الثلاجة. سأفصلها عن الكهرباء وأزل الرفوف للوصول إلى مخرج مصرف الإذابة في الخلف وأصوّر الانسداد وأزيله برفق بأداة تنظيف ناعمة وأتحقق من تجمع القطران بشكل صحيح."
+        "en": "There is a pool of water at the bottom of my fridge. I will unplug it, remove the shelves to reach the defrost drain outlet at the back, photograph the blockage, clear it gently with a soft pipe cleaner and check that the drip water reaches its collection tray.",
+        "ar": "تتجمع مياه في أسفل الثلاجة. سأفصلها عن الكهرباء وأُزيل الرفوف للوصول إلى مخرج مصرف الإذابة في الخلف وأصوّر الانسداد وأزيله برفق بأداة تنظيف ناعمة وأتحقق من وصول الماء المتقطّر إلى مكان تجمّعه بشكل صحيح."
       },
       "instructions": {
         "en": [
@@ -1971,7 +1971,7 @@
           "Rinse dust from the filter with cool water, dry it in the shade, refit it with the clips seated and photograph the closed cover."
         ],
         "ar": [
-          "أطفئ المكيف من القاطع المخصص وانتظر إغلاق الستائر الهوائية وصوّر القاطع في وضع الإطفاء.",
+          "أطفئ المكيف من القاطع المخصص وانتظر إغلاق شفرات توجيه الهواء وصوّر القاطع في وضع الإطفاء.",
           "افتح اللوحة الأمامية كما يذكر الدليل وأخرج الفلتر المنزلق وصوّر وجهيه قبل التنظيف.",
           "اشطف الغبار عن الفلتر بماء بارد وجففه في الظل وأعد تركيبه مع تثبيت المشابك وصوّر الغطاء المغلق."
         ]
@@ -2018,12 +2018,12 @@
         "en": [
           "Walk through rooms and look only with your eyes and a torch for damaged cables, cracked sockets, overloaded adapters, water near sockets and missing covers.",
           "Photograph each hazard from a safe distance without moving furniture or reaching behind appliances.",
-          "Write a short card for each photo that names the location, what you see and which adult or licensed electrician should be asked to inspect it."
+          "Write a short card for each photo that names the location, what you see and that a licensed electrician should be asked to inspect it."
         ],
         "ar": [
-          "تجوّل في الغرف وانظر بالعين والمصباح فقط بحثًا عن كابلات تالفة أو مقابس متشققة أو وصلات محمّلة أو ماء قرب المقابس أو أغطية مفقودة.",
+          "تجوّل في الغرف وانظر بالعين والمصباح فقط بحثًا عن كابلات تالفة أو مقابس متشققة أو مقابس متعددة محمّلة فوق طاقتها أو ماء قرب المقابس أو أغطية مفقودة.",
           "صوّر كل خطر من مسافة آمنة من دون تحريك الأثاث أو الوصول خلف الأجهزة.",
-          "اكتب بطاقة قصيرة لكل صورة تذكر الموقع وما تراه ومن الشخص البالغ أو الكهربائي المرخص الذي يجب أن يفحصه."
+          "اكتب بطاقة قصيرة لكل صورة تذكر الموقع وما تراه وأن الفحص يحتاج إلى كهربائي مرخص."
         ]
       },
       "requiredPhotos": {
@@ -2040,13 +2040,13 @@
         "en": [
           "Five distinct hazards are photographed and located in writing.",
           "The explanation of each risk matches the photographic evidence.",
-          "The record recommends a qualified adult or electrician for every repair.",
+          "The record recommends a licensed electrician for every repair.",
           "The notes confirm the learner did not touch or cover any hazard."
         ],
         "ar": [
           "صُوّرت خمسة مخاطر مختلفة وحُدّد موقع كل منها كتابةً.",
           "شرح كل خطر يطابق الدليل في الصورة.",
-          "يوصي السجل بشخص مؤهل بالغ أو كهربائي لكل إصلاح.",
+          "يوصي السجل بكهربائي مرخص لكل إصلاح.",
           "تؤكد الملاحظات عدم لمس المتعلّم أي خطر أو تغطيته."
         ]
       }
@@ -2116,12 +2116,12 @@
       },
       "instructions": {
         "en": [
-          "Stand at a safe distance from the closed breaker board and look at the labels with your eyes only.",
+          "Stand at a safe distance from the closed breaker board and look at the labels with your eyes only. If the labels are hidden behind the cover, photograph the closed board only and note that the labels were not visible.",
           "Take clear photos of the labels from the front and copy each room or circuit name into a table as written.",
           "Mark any label that is missing or hard to read and write that a licensed electrician should be called for all work on the board."
         ],
         "ar": [
-          "قف على مسافة آمنة من لوحة القواطع المغلقة وانظر إلى التسميات بعينيك فقط.",
+          "قف على مسافة آمنة من لوحة القواطع المغلقة وانظر إلى التسميات بعينيك فقط. وإذا كانت التسميات مخفية خلف الغطاء، فصوّر اللوحة مغلقة فقط واذكر أن التسميات لم تكن ظاهرة.",
           "التقط صورًا واضحة للتسميات من الأمام وانسخ اسم كل غرفة أو دائرة في جدول كما هو مكتوب.",
           "أشِر إلى أي تسمية مفقودة أو غير مقروءة واكتب أن يُستدعى كهربائي مرخص لكل عمل على اللوحة."
         ]
@@ -2216,12 +2216,12 @@
       },
       "instructions": {
         "en": [
-          "Look at the closed distribution board and find the device marked as an RCD or residual current device while the cover stays closed.",
+          "Look at the closed distribution board and find the device marked as an RCD or residual current device while the cover stays closed. If the labels are hidden behind the cover, photograph the closed board only and note that the labels were not visible.",
           "Photograph the bit of the board with the test button and the printed instruction label, and copy the label text into your notes.",
           "Record how often the sticker says to test it, who to call if it trips, and arrange for a licensed electrician or building manager to demonstrate the safe test."
         ],
         "ar": [
-          "انظر إلى لوحة التوزيع المغلقة وحدّد الجهاز المكتوب عليه أنه قاطع تسريب أو RCD مع إبقاء الغطاء مغلقًا.",
+          "انظر إلى لوحة التوزيع المغلقة وحدّد الجهاز المكتوب عليه أنه قاطع تسريب أو RCD مع إبقاء الغطاء مغلقًا. وإذا كانت التسميات مخفية خلف الغطاء، فصوّر اللوحة مغلقة فقط واذكر أن التسميات لم تكن ظاهرة.",
           "صوّر الجزء الذي يظهر فيه زر الاختبار وملصق الإرشادات المطبوع وانسخ نص الملصق في الملاحظات.",
           "سجّل كم مرة يوصي الملصق بالاختبار ومن يُستدعى إذا فصل القاطع واتفق مع كهربائي مرخص أو مسؤول المبنى على شرح الاختبار الآمن."
         ]
@@ -2262,7 +2262,7 @@
       },
       "description": {
         "en": "I want to be able to read electrical warning signs quickly. Without touching equipment, I will photograph warning labels on the distribution board, meter cupboard and any outdoor cabinet, and write what each symbol and instruction tells me to do.",
-        "ar": "أريد أن أقرأ إشارات التحذير الكهربائية بسرعة. من دون لمس أي معدات، سأصوّر ملصقات التحذير على لوحة التوزيع وخزانة العداد وأي خزانة خارجية وأكتب ما يطلبه مني كل رمز أو تعليم."
+        "ar": "أريد أن أقرأ إشارات التحذير الكهربائية بسرعة. من دون لمس أي معدات، سأصوّر ملصقات التحذير على لوحة التوزيع وخزانة العداد وأي خزانة خارجية وأكتب ما يطلبه مني كل رمز أو تعليمات."
       },
       "instructions": {
         "en": [
@@ -2308,11 +2308,11 @@
       "moduleSlug": "elec-l2-fault-triage",
       "title": {
         "en": "Write a clear record of what happened when a breaker tripped",
-        "ar": "اكتب سجلًا واضحًا لما حدث عندما توقف قاطع كهربائي"
+        "ar": "اكتب سجلًا واضحًا لما حدث عندما فصل قاطع كهربائي"
       },
       "description": {
         "en": "A breaker tripped in our kitchen yesterday and I want to report it clearly. I will photograph the closed board from a distance, write down which rooms lost power, what appliances were running and what we did, and note that resetting it is not something I should try myself.",
-        "ar": "توقف قاطع كهربائي في مطبخنا أمس وأريد أن أبلغ عن الحادث بوضوح. سأصوّر اللوحة المغلقة من مسافة وأكتب الغرف التي انقطعت عنها الكهرباء والأجهزة التي كانت تعمل وما فعلناه وأذكر أن إعادة تشغيل القاطع ليست من مسؤوليتي."
+        "ar": "فصل قاطع كهربائي في مطبخنا أمس وأريد أن أبلغ عن الحادث بوضوح. سأصوّر اللوحة المغلقة من مسافة وأكتب الغرف التي انقطعت عنها الكهرباء والأجهزة التي كانت تعمل وما فعلناه، وأذكر أن إعادة تشغيل القاطع ليست أمرًا أحاوله بنفسي."
       },
       "instructions": {
         "en": [
@@ -2321,7 +2321,7 @@
           "List the questions a licensed electrician should answer and the safety rule that the panel cover stays closed for the learner."
         ],
         "ar": [
-          "من مسافة آمنة، صوّر لوحة التوزيع المغلقة واذكر تسمية القاطع الذي قيل إنه توقف.",
+          "من مسافة آمنة، صوّر لوحة التوزيع المغلقة واذكر تسمية القاطع الذي قيل إنه فصل.",
           "اكتب تسلسلًا زمنيًا: ما كان يعمل قبل انقطاع الكهرباء وأي الغرف أظلمت وأي رائحة أو صوت ظهر وما فعل أفراد البيت بعده.",
           "اسرد الأسئلة التي يجب أن يجيب عنها كهربائي مرخص واذكر قاعدة السلامة بأن يبقى غطاء اللوحة مغلقًا دائمًا."
         ]
@@ -2347,7 +2347,7 @@
           "صورة اللوحة تحدد القاطع المسمّى مع بقاء الغطاء مغلقًا.",
           "يفصل التسلسل الزمني ما سُمع أو شُمّ أو رُئي عن التخمين.",
           "الأسئلة الموجّهة للكهربائي تطابق الحادث الموصوف.",
-          "يذكر السجل عدم إعادة تشغيل أي شيء أو الوصول إلى داخله من المتعلّم."
+          "يذكر السجل عدم إعادة المتعلّم تشغيل أي شيء وعدم مدّ يده إلى داخل اللوحة."
         ]
       }
     },
@@ -2361,8 +2361,8 @@
         "ar": "سجّل علامات التحذير على أسلاك الأجهزة في البيت"
       },
       "description": {
-        "en": "I want to spot damaged cords before they become dangerous. I will look at cords of appliances in several rooms without unplugging or moving live equipment, photograph any fraying, twisted heat damage or taped joins, and write a report for an electrician.",
-        "ar": "أريد اكتشاف الأسلاك التالفة قبل أن تصبح خطرة. سأنظر إلى أسلاك الأجهزة في عدة غرف مع إبقاء الأجهزة موصولة بالكهرباء وعدم تحريكها وأصوّر أي تهترئ أو ضرر حراري ملتوٍ أو وصلات بشريط لاصق وأكتب تقريرًا للكهربائي."
+        "en": "I want to spot damaged cords before they become dangerous. I will look at cords of appliances in several rooms without unplugging or moving live equipment, photograph any fraying, kinks, heat damage or taped joins, and write a report for an electrician.",
+        "ar": "أريد اكتشاف الأسلاك التالفة قبل أن تصبح خطرة. سأنظر إلى أسلاك الأجهزة في عدة غرف مع إبقاء الأجهزة موصولة بالكهرباء وعدم تحريكها وأصوّر أي اهتراء أو التواء أو أثر حرارة أو وصلات بشريط لاصق وأكتب تقريرًا للكهربائي."
       },
       "instructions": {
         "en": [
@@ -2388,7 +2388,7 @@
       },
       "markingList": {
         "en": [
-          "Each photographed cord shows a clear hazard or safe concern.",
+          "Each photographed cord shows a clear hazard or a safety concern.",
           "The location and surroundings are identifiable in the wider photos.",
           "The report explains the risk without suggesting the learner should fix it alone.",
           "The notes confirm live equipment was not moved or touched."
@@ -2521,7 +2521,7 @@
           "Photograph the finished seedbed from above and from the side, then sketch the planned plant rows and how you will reach them to water."
         ],
         "ar": [
-          "اختر مكانًا مشمسًا جيد التصريف وأزل الحجارة والأعشاب باليد وفكّك الطبقة السطحية بمذراة الحديقة.",
+          "اختر مكانًا مشمسًا جيد التصريف وأزل الحجارة والأعشاب باليد وفكّك الطبقة السطحية بشوكة الحديقة.",
           "سوِّ الحوض برفق واكسر الكتل الكبيرة ورشّه بالماء قليلًا حتى يصبح السطح رطبًا لا غارقًا.",
           "صوّر حوض البذار النهائي من الأعلى ومن الجانب ثم ارسم صفوف الزراعة المخططة وكيف ستصل إليها للسقي."
         ]
@@ -2541,13 +2541,13 @@
           "The bed photos show a cleared, loosened and roughly level surface.",
           "Weeds and stones have been removed without using herbicide.",
           "The watering check shows moist soil without standing water.",
-          "The sketch marks rows, spacing words and a reachable watering path."
+          "The sketch marks the rows, describes the spacing in words and shows a reachable watering path."
         ],
         "ar": [
           "صور الحوض تُظهر سطحًا منظفًا ومفككًا ومستويًا تقريبًا.",
           "أُزيلت الأعشاب والحجارة من دون استخدام مبيدات.",
           "فحص السقي يُظهر تربة رطبة من دون ماء راكد.",
-          "يحدد الرسم الصفوف وكلمات المسافة ومسارًا يمكن الوصول منه للسقي."
+          "يحدد الرسم الصفوف ويصف المسافات بينها بالكلمات ويُظهر مسارًا للسقي يسهل الوصول منه."
         ]
       }
     },
@@ -2562,7 +2562,7 @@
       },
       "description": {
         "en": "My hand trowel, hoe and pruners are dirty and rusty. I will brush off soil, wash and dry the tools, check edges and handles for looseness, photograph before and after and store them safely out of reach of children.",
-        "ar": "مجرفتي اليدوية والعزاقة والمقصات متسخة وصدئة. سأزيل التراب بالفرشاة وأغسل الأدوات وأجففها وأفحص الحدود والمقابض بحثًا عن ارتخاء وأصوّرها قبل وبعد وأخزنها بأمان بعيدًا عن متناول الأطفال."
+        "ar": "مجرفتي اليدوية والعزاقة ومقص التقليم متسخة وصدئة. سأزيل التراب بالفرشاة وأغسل الأدوات وأجففها وأفحص الحواف القاطعة والمقابض بحثًا عن ارتخاء وأصوّرها قبل وبعد وأخزنها بأمان بعيدًا عن متناول الأطفال."
       },
       "instructions": {
         "en": [
@@ -2571,9 +2571,9 @@
           "Check each handle, rivet and cutting edge for cracks or looseness, photograph the clean tools and store them with blades covered and handles up."
         ],
         "ar": [
-          "البس قفازات البستنة وافرش التراب السائب عن كل أداة فوق سلة وصوّر الأدوات قبل التنظيف.",
+          "البس قفازات البستنة وأزل التراب السائب عن كل أداة بالفرشاة فوق سلة وصوّر الأدوات قبل التنظيف.",
           "اغسل الأجزاء المعدنية بالماء وفرشاة خشنة وجففها جيدًا وامسح الأسطح المعدنية بقماش خفيف وقطرة زيت منزلي.",
-          "افحص كل مقبض وبرشام وحد قطع بحثًا عن تشققات أو ارتخاء وصوّر الأدوات النظيفة وخزّنها والحدود مغطاة والمقابض لأعلى."
+          "افحص كل مقبض وبرشام وحافة قاطعة بحثًا عن تشققات أو ارتخاء وصوّر الأدوات النظيفة وخزّنها والحواف القاطعة مغطاة والمقابض لأعلى."
         ]
       },
       "requiredPhotos": {
@@ -2582,8 +2582,8 @@
           "After photos of the cleaned tools and any damaged handle or edge"
         ],
         "ar": [
-          "صور قبلية للأدوات الثلاث المتسخة",
-          "صور بعدية للأدوات النظيفة وأي مقبض أو حد تالف"
+          "صور قبل التنظيف للأدوات الثلاث المتسخة",
+          "صور بعد التنظيف للأدوات النظيفة وأي مقبض أو حد تالف"
         ]
       },
       "markingList": {
@@ -2594,10 +2594,10 @@
           "Storage shows sharp edges covered and tools away from children."
         ],
         "ar": [
-          "الأدوات الثلاث كلها ظاهرة في الصور القبلية والبعدية.",
-          "التراب والصدأ أقل وضوحًا في الصور البعدية.",
+          "الأدوات الثلاث كلها ظاهرة في صور ما قبل التنظيف وما بعده.",
+          "يظهر التراب والصدأ أقل بوضوح في صور ما بعد التنظيف.",
           "تصف ملاحظات الفحص أي ارتخاء أو ضرر بدقة.",
-          "التخزين يُظهر حدود القطع مغطاة والأدوات بعيدة عن الأطفال."
+          "التخزين يُظهر الحواف القاطعة مغطاة والأدوات بعيدة عن الأطفال."
         ]
       }
     },
@@ -2611,8 +2611,8 @@
         "ar": "اغسل فلتر الري بالتنقيط وصوّر الرواسب المجمعة"
       },
       "description": {
-        "en": "My drip lines have slowed down and I think the filter needs flushing. I will close the pump and main valve, open the filter flush valve into a white bucket, photograph the sediment, clean the screen and reopen the system slowly.",
-        "ar": "تباطأ تدفق خطوط التنقيط وأظن أن الفلتر يحتاج غسلًا. سأغلق المضخة والمحبس الرئيسي وأفتح محبس غسل الفلتر في دلو أبيض وأصوّر الرواسب وأنظف الشبكة وأعيد فتح النظام ببطء."
+        "en": "My drip lines have slowed down and I think the filter needs flushing. I will switch off the pump, close the main valve, open the filter flush valve into a white bucket, photograph the sediment, clean the screen and reopen the system slowly.",
+        "ar": "تباطأ تدفق خطوط التنقيط وأظن أن الفلتر يحتاج غسلًا. سأطفئ المضخة وأغلق المحبس الرئيسي وأفتح محبس غسل الفلتر في دلو أبيض وأصوّر الرواسب وأنظف الشبكة وأعيد فتح النظام ببطء."
       },
       "instructions": {
         "en": [
@@ -2672,7 +2672,7 @@
         ],
         "ar": [
           "تأكد من ظهور محابس المنطقة والنقاطات وصوّر النباتات والتربة الجافة قبل البدء ثم افتح المنطقة المختارة فقط.",
-          "قِس مدة التشغيل بهاتف أو ساعة وأغلق محبس المنطقة وصوّر نمط البلل حول أول نقاطة ووسطها وآخرها من موضع محدد.",
+          "قِس مدة التشغيل بهاتف أو ساعة وأغلق محبس المنطقة وصوّر نمط البلل حول النقاطة الأولى والوسطى والأخيرة من موضع محدد.",
           "سجّل أي النقاطات تُظهر مساحة بلل متشابهة وأيها جافة وأين يجري الماء وقرر هل تنظّف الخط أم تطلب من فني فحصه."
         ]
       },
@@ -2694,7 +2694,7 @@
           "The next action is safe and matches the observations."
         ],
         "ar": [
-          "تستخدم الصور القبلية والبعدية زوايا متقاربة.",
+          "تستخدم صور ما قبل التنظيف وما بعده زوايا متقاربة.",
           "سُجّلت مدة التشغيل والمنطقة المختارة.",
           "حُدّدت النقاطات الجافة أو مناطق الجريان بدليل من الصور.",
           "الخطوة التالية آمنة ومتوافقة مع الملاحظات."
@@ -2722,7 +2722,7 @@
         ],
         "ar": [
           "اختر خمس نباتات في الحوض وافحص الأوراق والسيقان والقِمم النامية صباحًا عندما تكون الأوراق جافة.",
-          "صوّر أي ورقة مبقعّة أو ملتفة أو مأكولة من وجهيها مع ورقة سليمة بجانبها للمقارنة.",
+          "صوّر أي ورقة مبقّعة أو ملتفة أو مأكولة من وجهيها مع ورقة سليمة بجانبها للمقارنة.",
           "سجّل اسم النبات والجزء المصاب وأي حشرات ظهرت تحت الورقة وهل المشكلة في نبات واحد أم عدة نباتات."
         ]
       },
diff --git a/projects/sanad/product/messages/ar/academy.json b/projects/sanad/product/messages/ar/academy.json
index 2a81dd1..8f60bbc 100644
--- a/projects/sanad/product/messages/ar/academy.json
+++ b/projects/sanad/product/messages/ar/academy.json
@@ -43,7 +43,7 @@
     "inProgress": "قيد القراءة",
     "bestScore": "الأفضل {score}%",
     "nothingLockedHint": "يمكنك فتح أي درس مكتوب مباشرة بالترتيب الذي يناسبك.",
-    "testedOut": "متجاوز بالاختبار",
+    "testedOut": "اجتيزت بالاختبار",
     "moduleFinished": "الوحدة منجزة"
   },
   "course": {
@@ -63,9 +63,9 @@
     "totalTimeLabel": "الوقت المقدّر: {minutes} دقيقة",
     "entryAdviceLabel": "قبل أن تبدأ",
     "moduleFinished": "الوحدة منجزة",
-    "testedOut": "متجاوز بالاختبار",
-    "moduleTestTitle": "هل تعرف هذا مسبقًا؟ اجتز اختبار الوحدة",
-    "moduleTestDescription": "اجتز اختبار الوحدة لتُسجَّل هذه الوحدة كمتجاوزة بالاختبار، وتبقى الدروس مفتوحة.",
+    "testedOut": "اجتيزت بالاختبار",
+    "moduleTestTitle": "هل تعرف هذا مسبقًا؟ خُض اختبار الوحدة",
+    "moduleTestDescription": "إذا نجحت في اختبار الوحدة تُسجَّل الوحدة على أنها اجتيزت بالاختبار، وتبقى الدروس مفتوحة.",
     "moduleTestStart": "ابدأ اختبار الوحدة",
     "moduleTestLoading": "جارٍ تحميل الأسئلة...",
     "moduleTestUnavailableTitle": "اختبار الوحدة غير متاح بعد",
@@ -76,13 +76,13 @@
     "moduleTestAnswerAllError": "يرجى اختيار إجابة لكل سؤال قبل الإرسال.",
     "moduleTestError": "تعذّر تصحيح اختبار الوحدة الآن. يرجى المحاولة مرة أخرى.",
     "moduleTestPassedTitle": "نجحت في الاختبار — {score}%",
-    "moduleTestPassedBody": "أجبت بشكل صحيح عن {correct} من أصل {total}. سُجّلت الوحدة الآن كمتجاوزة بالاختبار.",
+    "moduleTestPassedBody": "أجبت بشكل صحيح عن {correct} من أصل {total}. سُجّلت الوحدة الآن على أنها اجتيزت بالاختبار.",
     "moduleTestFailedTitle": "النتيجة: {score}% — حاول مجددًا",
     "moduleTestFailedBody": "أجبت بشكل صحيح عن {correct} من أصل {total}. تحتاج إلى 75% للنجاح.",
     "moduleTestTryAgain": "أعد محاولة اختبار الوحدة",
     "moduleTestBestScore": "أفضل نتيجة لاختبار الوحدة: {score}%",
     "practicalsHeading": "المهام العملية",
-    "practicalsDescription": "مهام تطبيقية لهذه الوحدة. يمكن تحويل كل مهمة إلى مشروع حقيقي تسجّله وتكمله.",
+    "practicalsDescription": "مهام حقيقية يمكنك تنفيذها وتصويرها في بيتك ضمن هذه الوحدة، ويمكن تحويل كل مهمة إلى مشروع حقيقي تسجّله وتكمله.",
     "practicalInstructionsHeading": "التعليمات",
     "practicalPhotosHeading": "الصور المطلوبة",
     "practicalMarkingHeading": "معايير التقييم",
@@ -172,7 +172,7 @@
     "reportMistakePlaceholder": "ما الخطأ؟ (اختياري)",
     "reportMistakeSubmit": "إرسال البلاغ",
     "reportMistakeSending": "جارٍ الإرسال...",
-    "reportMistakeSent": "شكرًا لك. أُرسل الدرس للمراجعة.",
+    "reportMistakeSent": "شكرًا لك. وصل بلاغك وسيراجع مشرف هذا الدرس.",
     "reportMistakeError": "تعذّر إرسال البلاغ. يرجى المحاولة مرة أخرى."
   },
   "quiz": {
diff --git a/projects/sanad/product/messages/en/academy.json b/projects/sanad/product/messages/en/academy.json
index 7b24acd..30f925f 100644
--- a/projects/sanad/product/messages/en/academy.json
+++ b/projects/sanad/product/messages/en/academy.json
@@ -82,7 +82,7 @@
     "moduleTestTryAgain": "Try the module test again",
     "moduleTestBestScore": "Best module test score: {score}%",
     "practicalsHeading": "Practical tasks",
-    "practicalsDescription": "Hands-on tasks for this module. Each one can become a real project you record and complete.",
+    "practicalsDescription": "Real tasks for this module that you can do and photograph at home. Each one can become a real project you record and complete.",
     "practicalInstructionsHeading": "Instructions",
     "practicalPhotosHeading": "Required photos",
     "practicalMarkingHeading": "How it will be marked",
diff --git a/projects/sanad/product/src/modules/academy/components/ModuleTest.tsx b/projects/sanad/product/src/modules/academy/components/ModuleTest.tsx
index ede830d..d71bb20 100644
--- a/projects/sanad/product/src/modules/academy/components/ModuleTest.tsx
+++ b/projects/sanad/product/src/modules/academy/components/ModuleTest.tsx
@@ -10,7 +10,7 @@ import { cn } from '@/lib/cn';
 import type {
   ModuleTestQuestionPublic,
   ModuleTestResult,
-} from '../types';
+} from '../types-practicals';
 
 export type ModuleTestProps = {
   courseId: string;
@@ -124,7 +124,7 @@ export function ModuleTest({
           };
           if (payload.error?.message) message = payload.error.message;
         } catch {
-          // Use the localized fallback message.
+          // wf-ok: the error response had no JSON body; the localized fallback message set above is shown.
         }
         setError(message);
         setSubmitting(false);
diff --git a/projects/sanad/product/src/modules/academy/content-check-practicals.ts b/projects/sanad/product/src/modules/academy/content-check-practicals.ts
index cb38650..f33b7e3 100644
--- a/projects/sanad/product/src/modules/academy/content-check-practicals.ts
+++ b/projects/sanad/product/src/modules/academy/content-check-practicals.ts
@@ -4,7 +4,8 @@ import { claimsLite } from '@/lib/claims-lite';
 import { scanClaims } from '@/modules/claims/scan';
 import { textHasProfessionalOnlyHandsOn } from '@/modules/guides/checks';
 import { normalizeSafetyText } from '@/modules/safety/rules';
-import { practicalsFileSchema, type CoursesFile } from './types';
+import type { CoursesFile } from './types';
+import { practicalsFileSchema } from './types-practicals';
 import type {
   AcademyCheckOptions,
   AcademyContentIssue,
@@ -17,8 +18,16 @@ const AR_UNCLEAR_NORMALIZED_RE = /(?<![\p{L}])غير\s+الواضحه(?![\p{L}])
 
 const GAS_OBJECT_EN =
   '(?:gas|lpg|propane|butane|valve|pilot|burner|flame|regulator|heater)';
+// A gas verb counts only when its object follows within two words ("open the
+// gas valve", "light the pilot burner"), not anywhere later in the sentence:
+// "Start your observation at the gas meter" and "the open meter cupboard
+// beside the gas valve" are observe-only. "Turn/switch ... on" is caught in both
+// word orders ("turn on the heater", "turn the gas valve on").
+const EN_WORD = "[a-z'-]+";
 const GAS_ACTION_EN_RE = new RegExp(
-  `\\b(?:open(?:s|ed|ing)?|turn(?:s|ed|ing)?\\s+on|switch(?:es|ed|ing)?\\s+on|light(?:s|ed|ing)?|ignit(?:e|es|ed|ing)|relight(?:s|ed|ing)?|operat(?:e|es|ed|ing)|start(?:s|ed|ing)?|repair(?:s|ed|ing)?|replac(?:e|es|ed|ing)|install(?:s|ed|ing)?|connect(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|adjust(?:s|ed|ing)?|test(?:s|ed|ing)?|bleed(?:s|ing)?|bled)\\b(?=[^.!?;,\\n]*${GAS_OBJECT_EN})`,
+  `\\b(?:open(?:s|ed|ing)?|light(?:s|ed|ing)?|ignit(?:e|es|ed|ing)|relight(?:s|ed|ing)?|operat(?:e|es|ed|ing)|start(?:s|ed|ing)?|repair(?:s|ed|ing)?|replac(?:e|es|ed|ing)|install(?:s|ed|ing)?|connect(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|adjust(?:s|ed|ing)?|test(?:s|ed|ing)?|bleed(?:s|ing)?|bled)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}\\b)` +
+    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\s+on\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}\\b)` +
+    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:\\s+${EN_WORD})?\\s+on\\b)`,
   'g',
 );
 
@@ -26,8 +35,9 @@ const GAS_OBJECT_AR =
   '(?:ال)?(?:غاز|صمام|محبس|موقد|سخان|شعله|لهب|مدخنه|منظم|خرطوم|انبوب|وقود)';
 const GAS_ACTION_AR =
   '(?:[وفبلك]?)(?:افتح|فتح|يفتح|تفتح|نفتح|افتحي|افتحوا|اشعل|شعل|يشعل|تشعل|نشعل|اشعلي|اشعلوا|اشعال|اشتعال|اوقد|يوقد|توقد|ايقاد|ولع|يولع|تولع|توليع|شغل|يشغل|تشغل|شغلي|شغلوا|تشغيل|اشتغل|يشتغل|اصلح|يصلح|تصليح|استبدل|يستبدل|استبدال|بدل|يبدل|تبديل|ركب|يركب|تركيب|فك|يفك|تفك|فكي|فكوا|فكك|افصل|يفصل|فصل|وصل|يوصل|توصيل|اوصل|اختبر|يختبر|اختبار|اضبط|يضبط|ضبط|عدل|يعدل|تعديل|ادير|يدير|تدير|تنفس|ينفس|تنفيس|اسحب|يسحب|سحب|نظف|ينظف|تنظيف|غسل|يغسل|غسيل)';
+// Same distance rule in Arabic: the gas object within two words of the verb.
 const GAS_ACTION_AR_RE = new RegExp(
-  `(?<![\\p{L}])${GAS_ACTION_AR}(?![\\p{L}])(?=[^.!?؟،؛\\n]*${GAS_OBJECT_AR})`,
+  `(?<![\\p{L}])${GAS_ACTION_AR}(?![\\p{L}])(?=\\s+(?:[^\\s.!?؟،؛]+\\s+){0,2}[وفبلك]?${GAS_OBJECT_AR})`,
   'gu',
 );
 
diff --git a/projects/sanad/product/src/modules/academy/service-module-test.ts b/projects/sanad/product/src/modules/academy/service-module-test.ts
index f8bec77..3a0abef 100644
--- a/projects/sanad/product/src/modules/academy/service-module-test.ts
+++ b/projects/sanad/product/src/modules/academy/service-module-test.ts
@@ -17,12 +17,14 @@ import {
   maybeRecordCourseFinished,
 } from './service-data';
 import type {
-  ModuleTestQuestionPublic,
-  ModuleTestResponse,
-  ModuleTestResult,
   ModuleTestSubmitInput,
   QuizQuestion,
 } from './types';
+import type {
+  ModuleTestQuestionPublic,
+  ModuleTestResponse,
+  ModuleTestResult,
+} from './types-practicals';
 
 async function resolveCourseRow(
   db: Db,
diff --git a/projects/sanad/product/src/modules/academy/service-practicals.ts b/projects/sanad/product/src/modules/academy/service-practicals.ts
index ed1bd21..79d351f 100644
--- a/projects/sanad/product/src/modules/academy/service-practicals.ts
+++ b/projects/sanad/product/src/modules/academy/service-practicals.ts
@@ -3,7 +3,7 @@ import { eq, or } from 'drizzle-orm';
 import practicalsJson from '../../../content/academy/practicals.json';
 import { getDb, type Db } from '@/db/client';
 import { courses } from '@/db/schema';
-import { practicalsFileSchema, type PracticalTask } from './types';
+import { practicalsFileSchema, type PracticalTask } from './types-practicals';
 
 let cachedPracticals: PracticalTask[] | null = null;
 
diff --git a/projects/sanad/product/src/modules/academy/types-practicals.ts b/projects/sanad/product/src/modules/academy/types-practicals.ts
new file mode 100644
index 0000000..ea77b25
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/types-practicals.ts
@@ -0,0 +1,92 @@
+// Practical tasks (practicals.json) and module-test shapes, task 21. Kept apart from
+// types.ts so each file keeps one job; types.ts must not import this file.
+import { z } from 'zod';
+import type { LocalizedText } from '@/db/schema';
+import {
+  localizedTextSchema,
+  nonEmptyString,
+  slugSchema,
+  type AcademyLevelNumber,
+  type QuizQuestionPublic,
+} from './types';
+
+export type PracticalLocalizedList = {
+  en: string[];
+  ar: string[];
+};
+
+export type PracticalTask = {
+  id: string;
+  field: string;
+  level: AcademyLevelNumber;
+  moduleSlug: string;
+  title: LocalizedText;
+  description: LocalizedText;
+  instructions: PracticalLocalizedList;
+  requiredPhotos: PracticalLocalizedList;
+  markingList: PracticalLocalizedList;
+};
+
+export const PRACTICAL_FIELDS = [
+  'automotive',
+  'plumbing',
+  'appliances',
+  'electrical',
+  'agriculture',
+] as const;
+
+export const practicalListSchema = z
+  .object({
+    en: z.array(nonEmptyString).min(1),
+    ar: z.array(nonEmptyString).min(1),
+  })
+  .strict();
+
+export const practicalTaskSchema = z
+  .object({
+    id: slugSchema,
+    field: z.enum(PRACTICAL_FIELDS),
+    level: z.union([z.literal(1), z.literal(2)]),
+    moduleSlug: slugSchema,
+    title: localizedTextSchema,
+    description: localizedTextSchema,
+    instructions: practicalListSchema,
+    requiredPhotos: practicalListSchema,
+    markingList: practicalListSchema,
+  })
+  .strict();
+
+export const practicalsFileSchema = z
+  .object({
+    version: z.number().int().min(1),
+    practicals: z.array(practicalTaskSchema).min(1),
+  })
+  .strict();
+
+export type PracticalsFile = z.infer<typeof practicalsFileSchema>;
+
+export type ModuleTestQuestionPublic = QuizQuestionPublic & {
+  lessonId: string;
+};
+
+export type ModuleTestResponse = {
+  testId: string;
+  questions: ModuleTestQuestionPublic[];
+};
+
+export type ModuleTestResult = {
+  testId: string;
+  score: number;
+  passed: boolean;
+  correctCount: number;
+  totalCount: number;
+  results: Array<{
+    questionId: string;
+    lessonId: string;
+    selectedDisplayIndex: number;
+    correctDisplayIndex: number;
+    correctAnswerText: string;
+    correct: boolean;
+    explanation: string;
+  }>;
+};
diff --git a/projects/sanad/product/src/modules/academy/types.ts b/projects/sanad/product/src/modules/academy/types.ts
index e817199..861edb7 100644
--- a/projects/sanad/product/src/modules/academy/types.ts
+++ b/projects/sanad/product/src/modules/academy/types.ts
@@ -7,6 +7,8 @@ import type {
 } from '@/db/schema';
 import { diagramSpecSchema } from '@/lib/diagram-spec';
 import type { DiagramSpec } from '@/lib/diagram-spec';
+// Type-only import (erased at runtime), so types-practicals.ts may import values from this file.
+import type { PracticalTask } from './types-practicals';
 
 export type { DiagramSpec } from '@/lib/diagram-spec';
 
@@ -136,7 +138,7 @@ export type LessonContentPublic = Omit<LessonContent, 'quiz'> & {
   quiz: QuizQuestionPublic[];
 };
 
-const nonEmptyString = z.string().trim().min(1);
+export const nonEmptyString = z.string().trim().min(1);
 
 export const localizedTextSchema = z
   .object({
@@ -323,7 +325,7 @@ export const lessonContentSchema: z.ZodType<LessonContent> = z
   })
   .strict();
 
-const slugSchema = z
+export const slugSchema = z
   .string()
   .trim()
   .min(1)
@@ -677,84 +679,3 @@ export type CourseProgressResult = {
   finishedModules: string[];
   testedOutModules: string[];
 };
-
-export type PracticalLocalizedList = {
-  en: string[];
-  ar: string[];
-};
-
-export type PracticalTask = {
-  id: string;
-  field: string;
-  level: AcademyLevelNumber;
-  moduleSlug: string;
-  title: LocalizedText;
-  description: LocalizedText;
-  instructions: PracticalLocalizedList;
-  requiredPhotos: PracticalLocalizedList;
-  markingList: PracticalLocalizedList;
-};
-
-export const PRACTICAL_FIELDS = [
-  'automotive',
-  'plumbing',
-  'appliances',
-  'electrical',
-  'agriculture',
-] as const;
-
-export const practicalListSchema = z
-  .object({
-    en: z.array(nonEmptyString).min(1),
-    ar: z.array(nonEmptyString).min(1),
-  })
-  .strict();
-
-export const practicalTaskSchema = z
-  .object({
-    id: slugSchema,
-    field: z.enum(PRACTICAL_FIELDS),
-    level: z.union([z.literal(1), z.literal(2)]),
-    moduleSlug: slugSchema,
-    title: localizedTextSchema,
-    description: localizedTextSchema,
-    instructions: practicalListSchema,
-    requiredPhotos: practicalListSchema,
-    markingList: practicalListSchema,
-  })
-  .strict();
-
-export const practicalsFileSchema = z
-  .object({
-    version: z.number().int().min(1),
-    practicals: z.array(practicalTaskSchema).min(1),
-  })
-  .strict();
-
-export type PracticalsFile = z.infer<typeof practicalsFileSchema>;
-
-export type ModuleTestQuestionPublic = QuizQuestionPublic & {
-  lessonId: string;
-};
-
-export type ModuleTestResponse = {
-  testId: string;
-  questions: ModuleTestQuestionPublic[];
-};
-
-export type ModuleTestResult = {
-  testId: string;
-  score: number;
-  passed: boolean;
-  correctCount: number;
-  totalCount: number;
-  results: Array<{
-    questionId: string;
-    lessonId: string;
-    selectedDisplayIndex: number;
-    correctDisplayIndex: number;
-    correctAnswerText: string;
-    correct: boolean;
-    explanation: string;
-  }>;
-};
diff --git a/projects/sanad/product/tests/e2e/academy-full.spec.ts b/projects/sanad/product/tests/e2e/academy-full.spec.ts
index 13af66a..17a62e3 100644
--- a/projects/sanad/product/tests/e2e/academy-full.spec.ts
+++ b/projects/sanad/product/tests/e2e/academy-full.spec.ts
@@ -268,7 +268,7 @@ for (const locale of ['en', 'ar'] as const) {
       'true',
     );
     await expect(page.getByTestId('module-test-passed-badge')).toContainText(
-      isAr ? 'متجاوز بالاختبار' : 'Tested out',
+      isAr ? 'اجتيزت بالاختبار' : 'Tested out',
     );
     await expect(page.getByTestId('module-status-badge')).toHaveAttribute(
       'data-module-status',
diff --git a/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts b/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts
index 03fd3ab..17649e5 100644
--- a/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts
+++ b/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts
@@ -259,6 +259,13 @@ describe('senior academy fix attempt 2 edge cases', () => {
             'Switch the gas heater on before taking the photo.';
         },
       },
+      {
+        label: 'turn on the gas heater',
+        edit: (practical) => {
+          practical.instructions.en[0] =
+            'Turn on the gas heater and photograph the flame.';
+        },
+      },
     ];
     const accepted: string[] = [];
     for (const item of cases) {
@@ -293,6 +300,13 @@ describe('senior academy fix attempt 2 edge cases', () => {
             'A photo of the open meter cupboard beside the gas valve';
         },
       },
+      {
+        label: 'open the window, then photograph the heater (Arabic)',
+        edit: (practical) => {
+          practical.instructions.ar[0] =
+            'افتح النافذة للتهوية ثم صوّر السخان من بعيد.';
+        },
+      },
     ];
     const rejected: string[] = [];
     for (const item of cases) {
diff --git a/projects/sanad/product/tests/unit/senior/21-academy-full/module-test-service.edge.test.ts b/projects/sanad/product/tests/unit/senior/21-academy-full/module-test-service.edge.test.ts
index 054411d..70c97a6 100644
--- a/projects/sanad/product/tests/unit/senior/21-academy-full/module-test-service.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/21-academy-full/module-test-service.edge.test.ts
@@ -21,11 +21,8 @@ import {
   submitLessonQuiz,
   submitModuleTest,
 } from '@/modules/academy/service';
-import type {
-  LessonContent,
-  ModuleTestResponse,
-  QuizQuestion,
-} from '@/modules/academy/types';
+import type { LessonContent, QuizQuestion } from '@/modules/academy/types';
+import type { ModuleTestResponse } from '@/modules/academy/types-practicals';
 
 async function createUser(
   db: Db,
````
