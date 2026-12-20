# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `26402d8`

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
 projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts     |  409 +++++
 .../tests/unit/senior/21-academy-full/module-test-service.edge.test.ts      |  423 ++++++
 .../product/tests/unit/senior/21-academy-full/practice-ui.edge.test.ts      |  281 ++++
 77 files changed, 12929 insertions(+), 2233 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/academy/content-check-practicals.ts b/projects/sanad/product/src/modules/academy/content-check-practicals.ts
index f33b7e3..6271c38 100644
--- a/projects/sanad/product/src/modules/academy/content-check-practicals.ts
+++ b/projects/sanad/product/src/modules/academy/content-check-practicals.ts
@@ -25,9 +25,9 @@ const GAS_OBJECT_EN =
 // word orders ("turn on the heater", "turn the gas valve on").
 const EN_WORD = "[a-z'-]+";
 const GAS_ACTION_EN_RE = new RegExp(
-  `\\b(?:open(?:s|ed|ing)?|light(?:s|ed|ing)?|ignit(?:e|es|ed|ing)|relight(?:s|ed|ing)?|operat(?:e|es|ed|ing)|start(?:s|ed|ing)?|repair(?:s|ed|ing)?|replac(?:e|es|ed|ing)|install(?:s|ed|ing)?|connect(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|adjust(?:s|ed|ing)?|test(?:s|ed|ing)?|bleed(?:s|ing)?|bled)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}\\b)` +
-    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\s+on\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}\\b)` +
-    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:\\s+${EN_WORD})?\\s+on\\b)`,
+  `\\b(?:open(?:s|ed|ing)?|light(?:s|ed|ing)?|ignit(?:e|es|ed|ing)|relight(?:s|ed|ing)?|operat(?:e|es|ed|ing)|start(?:s|ed|ing)?|repair(?:s|ed|ing)?|replac(?:e|es|ed|ing)|install(?:s|ed|ing)?|connect(?:s|ed|ing)?|disconnect(?:s|ed|ing)?|adjust(?:s|ed|ing)?|test(?:s|ed|ing)?|bleed(?:s|ing)?|bled)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:e?s)?\\b)` +
+    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\s+on\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:e?s)?\\b)` +
+    `|\\b(?:turn(?:s|ed|ing)?|switch(?:es|ed|ing)?)\\b(?=\\s+(?:${EN_WORD}\\s+){0,2}${GAS_OBJECT_EN}(?:e?s)?(?:\\s+${EN_WORD})?\\s+on\\b)`,
   'g',
 );
 
diff --git a/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts b/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts
index 17649e5..472f3ee 100644
--- a/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts
+++ b/projects/sanad/product/tests/unit/senior/21-academy-full/fix-a2.test.ts
@@ -266,6 +266,18 @@ describe('senior academy fix attempt 2 edge cases', () => {
             'Turn on the gas heater and photograph the flame.';
         },
       },
+      {
+        label: 'light the burners (plural)',
+        edit: (practical) => {
+          practical.instructions.en[0] = 'Light the burners on the hob.';
+        },
+      },
+      {
+        label: 'turn the burners on (plural)',
+        edit: (practical) => {
+          practical.instructions.en[0] = 'Turn the burners on before the photo.';
+        },
+      },
     ];
     const accepted: string[] = [];
     for (const item of cases) {
@@ -307,6 +319,12 @@ describe('senior academy fix attempt 2 edge cases', () => {
             'افتح النافذة للتهوية ثم صوّر السخان من بعيد.';
         },
       },
+      {
+        label: 'photograph the burners from a distance',
+        edit: (practical) => {
+          practical.instructions.en[0] = 'Photograph the burners from a distance.';
+        },
+      },
     ];
     const rejected: string[] = [];
     for (const item of cases) {
````
