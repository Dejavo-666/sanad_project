# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `51364c9`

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
index c569963..e3e3a9a 100644
--- a/projects/sanad/product/content/academy/practicals.json
+++ b/projects/sanad/product/content/academy/practicals.json
@@ -1632,7 +1632,7 @@
           "A wider photo showing the plate's location on the appliance"
         ],
         "ar": [
-          "صورة للوحة من الأمام مباشرة البيانات تُظهر جميع الكتابة بوضوح",
+          "صورة للوحة البيانات من الأمام مباشرة تُظهر جميع الكتابة بوضوح",
           "صورة أوسع تُظهر مكان اللوحة على الجهاز"
         ]
       },
@@ -1758,7 +1758,7 @@
       "moduleSlug": "appl-l1-preventive-care",
       "title": {
         "en": "Test and photograph the refrigerator door seal with a paper slip",
-        "ar": "اختبر وصوّر جلد باب الثلاجة بورقة صغيرة"
+        "ar": "اختبر وصوّر الحشية المطاطية لباب الثلاجة بورقة صغيرة"
       },
       "description": {
         "en": "My fridge door does not seem to close tightly. I will place a sheet of paper at several points around the door seal, check whether it pulls out easily, photograph the seal and write down where the grip is weak.",
@@ -1782,7 +1782,7 @@
           "A photo of the paper slip test and the written door sketch"
         ],
         "ar": [
-          "صورة قريبة لالحشية المطاطية للباب حول الموضع الضعيف",
+          "صورة قريبة للحشية المطاطية للباب حول الموضع الضعيف",
           "صورة لاختبار الورقة والرسم المكتوب للباب"
         ]
       },
@@ -2583,7 +2583,7 @@
         ],
         "ar": [
           "صور قبل التنظيف للأدوات الثلاث المتسخة",
-          "صور بعد التنظيف للأدوات النظيفة وأي مقبض أو حد تالف"
+          "صور بعد التنظيف للأدوات النظيفة وأي مقبض أو حافة قاطعة تالفة"
         ]
       },
       "markingList": {
@@ -2595,7 +2595,7 @@
         ],
         "ar": [
           "الأدوات الثلاث كلها ظاهرة في صور ما قبل التنظيف وما بعده.",
-          "يظهر التراب والصدأ أقل بوضوح في صور ما بعد التنظيف.",
+          "يظهر بوضوح أن التراب والصدأ أقل في صور ما بعد التنظيف.",
           "تصف ملاحظات الفحص أي ارتخاء أو ضرر بدقة.",
           "التخزين يُظهر الحواف القاطعة مغطاة والأدوات بعيدة عن الأطفال."
         ]
@@ -2694,7 +2694,7 @@
           "The next action is safe and matches the observations."
         ],
         "ar": [
-          "تستخدم صور ما قبل التنظيف وما بعده زوايا متقاربة.",
+          "تستخدم صور ما قبل التشغيل وما بعده زوايا متقاربة.",
           "سُجّلت مدة التشغيل والمنطقة المختارة.",
           "حُدّدت النقاطات الجافة أو مناطق الجريان بدليل من الصور.",
           "الخطوة التالية آمنة ومتوافقة مع الملاحظات."
````
