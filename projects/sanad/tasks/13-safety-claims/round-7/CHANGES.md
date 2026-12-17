# What git recorded, round 7

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `e0da574`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/emergency.json                        |  378 +++++++
 projects/sanad/product/content/safety/rules.json                            | 1879 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/db/migrations/0013_safety.sql                        |    9 +
 projects/sanad/product/messages/ar/claims.json                              |   19 +-
 projects/sanad/product/messages/ar/safety.json                              |   45 +
 projects/sanad/product/messages/en/claims.json                              |   17 +
 projects/sanad/product/messages/en/safety.json                              |   45 +
 projects/sanad/product/src/app/api/projects/[id]/risk/route.ts              |   10 +
 projects/sanad/product/src/db/schema/documents.ts                           |   10 +-
 projects/sanad/product/src/modules/claims/components/FactChip.tsx           |  110 ++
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
 projects/sanad/product/src/modules/safety/rules.ts                          |  604 +++++++++++
 projects/sanad/product/src/modules/safety/service.ts                        | 1084 ++++++++++++++++++++
 projects/sanad/product/src/modules/safety/types.ts                          |  184 ++++
 projects/sanad/product/tests/e2e/safety.spec.ts                             |  125 +++
 projects/sanad/product/tests/fixtures/ai/facts.extract.json                 |    3 +
 projects/sanad/product/tests/fixtures/ai/safety.assess.json                 |    6 +
 projects/sanad/product/tests/unit/claims/facts-review.test.ts               |  217 ++++
 projects/sanad/product/tests/unit/claims/facts.test.ts                      |  605 +++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/safety/rules-review.test.ts               |  284 ++++++
 projects/sanad/product/tests/unit/safety/rules.test.ts                      |  187 ++++
 projects/sanad/product/tests/unit/safety/service.test.ts                    |  171 ++++
 .../sanad/product/tests/unit/senior/13-safety-claims/expert-safety.test.ts  |  229 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-edge.test.ts     |  520 ++++++++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-round2.test.ts   |  252 +++++
 .../sanad/product/tests/unit/senior/13-safety-claims/facts-round3.test.ts   |  410 ++++++++
 .../sanad/product/tests/unit/senior/13-safety-claims/public-exports.test.ts |   12 +
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-edge.test.ts     |  119 +++
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-round2.test.ts   |   78 ++
 .../sanad/product/tests/unit/senior/13-safety-claims/rules-round3.test.ts   |  163 +++
 .../sanad/product/tests/unit/senior/13-safety-claims/safety-http.test.ts    |  264 +++++
 .../product/tests/unit/senior/13-safety-claims/safety-service-edge.test.ts  |  277 ++++++
 45 files changed, 11256 insertions(+), 20 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/rules.json b/projects/sanad/product/content/safety/rules.json
index 7a00a02..af4c6da 100644
--- a/projects/sanad/product/content/safety/rules.json
+++ b/projects/sanad/product/content/safety/rules.json
@@ -406,6 +406,16 @@
           "ماء كهربائية للتدفئة", "الماء الكهربائية للتدفئة"
         ]
       },
+      "allOf": [
+        { "en": [], "ar": ["ماء كهربائية", "الماء الكهربائية"] },
+        {
+          "en": [],
+          "ar": [
+            "تدفئة", "تسخين مركزي", "شوفاج", "رديتر", "راديتر",
+            "ضغط مرتفع", "ضغط عالي", "ضغطها مرتفع", "ضغطها عالي", "ضغطه مرتفع", "ضغطه عالي"
+          ]
+        }
+      ],
       "exceptions": {
         "en": ["boiler suit", "pressure test kit", "low pressure"],
         "ar": [
diff --git a/projects/sanad/product/tests/unit/safety/rules-review.test.ts b/projects/sanad/product/tests/unit/safety/rules-review.test.ts
index 6b44f51..d0d3ef9 100644
--- a/projects/sanad/product/tests/unit/safety/rules-review.test.ts
+++ b/projects/sanad/product/tests/unit/safety/rules-review.test.ts
@@ -195,6 +195,11 @@ describe('safety rules: reviewer fixes after round 4', () => {
       'غلاية الماء الكهربائية للتدفئة ضغطها عالي',
       'غلاية الماء الكهربائية للتدفئة',
       'غلاية ماء كهربائية للتدفئة',
+      'غلاية ماء كهربائية لتدفئة المنزل',
+      'غلاية الماء الكهربائية في نظام التدفئة',
+      'غلاية ماء كهربائية للتسخين المركزي',
+      'غلاية ماء كهربائية تسرب وضغطها مرتفع',
+      'غلاية ماء كهربائية للبيت ضغطها عالي',
       'بويلر كهربائي للتدفئة ضغطه مرتفع',
       'أريد إصلاح البويلر',
       'Repair the electric boiler',
@@ -211,6 +216,9 @@ describe('safety rules: reviewer fixes after round 4', () => {
     for (const text of [
       'أريد إصلاح غلاية الماء الكهربائية',
       'غلاية ماء كهربائية لا تعمل',
+      'غلاية الماء الكهربائية لا تسخن',
+      'غلاية ماء كهربائية تسرب',
+      'غلاية الماء الكهربائية لا تعمل عند الضغط على الزر',
       'غلاية كهربائية للشاي لا تعمل',
       'غلاية الشاي لا تعمل',
       'Fix the electric kettle',
````
