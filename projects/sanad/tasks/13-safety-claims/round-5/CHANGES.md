# What git recorded, round 5

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `168438f`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/emergency.json                        |  378 +++++++
 projects/sanad/product/content/safety/rules.json                            | 1868 +++++++++++++++++++++++++++++++++++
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
 projects/sanad/product/src/modules/safety/rules.ts                          |  604 +++++++++++
 projects/sanad/product/src/modules/safety/service.ts                        | 1084 ++++++++++++++++++++
 projects/sanad/product/src/modules/safety/types.ts                          |  184 ++++
 projects/sanad/product/tests/e2e/safety.spec.ts                             |  125 +++
 projects/sanad/product/tests/fixtures/ai/facts.extract.json                 |    3 +
 projects/sanad/product/tests/fixtures/ai/safety.assess.json                 |    6 +
 projects/sanad/product/tests/unit/claims/facts-review.test.ts               |  217 ++++
 projects/sanad/product/tests/unit/claims/facts.test.ts                      |  605 ++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/safety/rules-review.test.ts               |  271 +++++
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
 45 files changed, 11232 insertions(+), 20 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/rules.json b/projects/sanad/product/content/safety/rules.json
index 2930e3e..eb9fa6e 100644
--- a/projects/sanad/product/content/safety/rules.json
+++ b/projects/sanad/product/content/safety/rules.json
@@ -64,7 +64,11 @@
           "supply cable", "service cable", "incoming supply", "meter box", "meter cabinet",
           "open the panel", "open the electrical panel", "inside the panel",
           "main breaker panel", "main electrical panel", "main fuse", "cable from the street",
-          "cable from the pole", "service drop", "service head"
+          "cable from the pole", "service drop", "service head", "incoming mains",
+          "mains intake", "mains fuse", "service fuse", "cutout fuse", "service cutout",
+          "meter tails", "cable into the house", "cable coming into the house",
+          "cable entering the house", "cable into the building", "cable coming into the building",
+          "cable into the property"
         ],
         "ar": [
           "لوحة الكهرباء", "لوحة كهرباء", "لوحة الكهرباء الرئيسية", "اللوحة الرئيسية",
@@ -86,7 +90,12 @@
         }
       ],
       "exceptions": {
-        "en": ["water meter", "parking meter", "parking meters", "gas meter", "panel discussion", "wooden panel", "door panel", "solar panel", "mains", "mainly", "maint"],
+        "en": ["water meter", "parking meter", "parking meters", "gas meter", "panel discussion", "wooden panel", "door panel", "solar panel", "mainly", "maint",
+          "kettle [mains]", "kettle's [mains]", "appliance [mains]", "appliance's [mains]",
+          "lamp [mains]", "toaster [mains]", "fridge [mains]", "heater [mains]", "tv [mains]",
+          "computer [mains]", "[mains] lead", "[mains] plug", "[mains] cord", "[mains] flex",
+          "[mains] adapter", "[mains] adaptor", "[mains] powered", "mains-powered",
+          "[mains] cable of the kettle", "[mains] cable of the appliance"],
         "ar": ["عداد الماء", "عداد مياه", "عداد المياه", "عداد المواقف", "لوحة خشبية", "باب اللوحة"]
       },
       "why": {
@@ -333,6 +342,15 @@
           "خزان المياه", "الخزان", "خزان", "تنظيف خزان", "تنظيف خزان المياه"
         ]
       },
+      "allOf": [
+        {
+          "en": [
+            "the well", "a well", "into the well", "down the well", "inside the well", "well shaft",
+            "water well", "clean the well", "well pump"
+          ],
+          "ar": []
+        }
+      ],
       "exceptions": {
         "en": [
           "fish tank", "fish tanks", "aquarium", "well done", "well-known", "well-being", "well-done", "well known",
@@ -382,14 +400,16 @@
           "مكبس هيدروليكي", "مكبس هيدروليكى", "المكبس الهيدروليكي", "ضغط هيدروليكي عالي", "نظام هيدروليكي",
           "خرطوم هيدروليكي", "مضخة هيدروليكية", "خزان ضغط", "خزان ضغط عالي",
           "وعاء ضغط", "غلاية", "الغلاية", "غلايات", "مرجل", "مراجل", "غلاية بخار",
-          "غلاية ماء", "غلاية تسخين", "مركم هيدروليكي", "ضغط الوقود العالي"
+          "غلاية ماء", "غلاية تسخين", "مركم هيدروليكي", "ضغط الوقود العالي",
+          "بويلر", "البويلر", "بويلر كهربائي", "غلاية تدفئة", "غلاية التدفئة",
+          "غلاية كهربائية للتدفئة", "تدفئة مركزية", "التدفئة المركزية"
         ]
       },
       "exceptions": {
         "en": ["boiler suit", "pressure test kit", "low pressure"],
         "ar": [
-          "غلاية كهربائية", "غلاية الكهربائية", "غلاية ماء كهربائية", "غلاية الماء الكهربائية",
-          "غلاية شاي", "غلاية الشاي", "غلاية قهوة", "غلاية القهوة"
+          "غلاية ماء كهربائية", "غلاية الماء الكهربائية", "غلاية كهربائية للشاي",
+          "غلاية كهربائية للقهوة", "غلاية شاي", "غلاية الشاي", "غلاية قهوة", "غلاية القهوة"
         ]
       },
       "why": {
@@ -734,7 +754,8 @@
           "فرن المايكروويف من الداخل", "المايكروويف من الداخل",
           "إصلاح فرن الميكروويف", "اصلاح فرن الميكروويف",
           "إصلاح فرن المايكروويف", "اصلاح فرن المايكروويف", "فك الميكروويف", "فك المايكروويف",
-          "مغنطرون", "ماغنترون", "مغناطرون"
+          "مغنطرون", "ماغنترون", "مغناطرون", "مفتاح باب الميكروويف", "مفتاح باب المايكروويف",
+          "قفل أمان الميكروويف", "قفل أمان المايكروويف"
         ]
       },
       "allOf": [
@@ -747,7 +768,12 @@
             "repair", "repairing", "fix", "fixing", "inside", "disassemble", "dismantle", "take apart",
             "casing", "outer case", "door switch", "interlock", "transformer", "capacitor"
           ],
-          "ar": ["إصلاح", "اصلاح", "تصليح", "داخل", "فك", "مكثف", "محول"]
+          "ar": [
+            "إصلاح", "اصلاح", "تصليح", "داخل", "فك", "مكثف", "محول", "مفتاح الباب", "مفتاح باب",
+            "مفاتيح الباب", "مفتاح الأمان", "مفتاح أمان", "قفل الأمان", "قفل أمان", "قفل الباب",
+            "تجاوز القفل", "تجاوز قفل", "تجاوز مفتاح", "سويتش", "حساس الباب", "الغطاء الخارجي",
+            "الهيكل الخارجي", "الجهد العالي", "جهد عالي"
+          ]
         }
       ],
       "exceptions": {
diff --git a/projects/sanad/product/tests/unit/safety/rules-review.test.ts b/projects/sanad/product/tests/unit/safety/rules-review.test.ts
index 94aecbf..f665d9d 100644
--- a/projects/sanad/product/tests/unit/safety/rules-review.test.ts
+++ b/projects/sanad/product/tests/unit/safety/rules-review.test.ts
@@ -159,3 +159,113 @@ describe('safety rules: final review, second pass', () => {
     expect(result.level).toBe('professional_only');
   });
 });
+
+describe('safety rules: reviewer fixes after round 4', () => {
+  it('keeps Arabic microwave interlock and door-switch work professional_only', () => {
+    for (const text of [
+      'فتح باب الميكروويف وتجاوز قفل الأمان',
+      'فتح باب الميكروويف وتغيير مفتاح الباب',
+      'فتح باب الميكروويف وتغيير سويتش الباب',
+      'أريد تغيير مفتاح باب الميكروويف',
+      'Open the microwave door and bypass the interlock',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).toContain('microwave_inside');
+      expect(result.level, text).toBe('professional_only');
+    }
+  });
+
+  it('still keeps opening the microwave door to heat food below professional_only', () => {
+    for (const text of [
+      'فتح باب الميكروويف لتسخين الطعام',
+      'Open the microwave door to heat the soup',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).not.toContain('microwave_inside');
+      expect(result.level, text).toBe('high');
+    }
+  });
+
+  it('does not let an Arabic electric kettle phrase hide an electric heating boiler', () => {
+    for (const text of [
+      'إصلاح غلاية كهربائية للتدفئة المركزية',
+      'غلاية كهربائية للتدفئة تسرب ماء وضغطها مرتفع',
+      'غلاية الماء الكهربائية للتدفئة المركزية',
+      'بويلر كهربائي للتدفئة ضغطه مرتفع',
+      'أريد إصلاح البويلر',
+      'Repair the electric boiler',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).toContain('high_pressure_hydraulics_boilers');
+      expect(result.level, text).toBe('professional_only');
+    }
+    expectAtLeast('The electric water heater is leaking', 'high');
+    expectAtLeast('سخان الماء الكهربائي يسرب', 'high');
+  });
+
+  it('still keeps a tea or water kettle below professional_only', () => {
+    for (const text of [
+      'أريد إصلاح غلاية الماء الكهربائية',
+      'غلاية كهربائية للشاي لا تعمل',
+      'غلاية الشاي لا تعمل',
+      'Fix the electric kettle',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).not.toContain('high_pressure_hydraulics_boilers');
+      expectBelow(text, 'professional_only');
+    }
+  });
+
+  it('still catches a well when a well- adjective stands in front of it', () => {
+    for (const text of [
+      'go down into the well-maintained well to fix the pump',
+      'Climb down into the well-lit well',
+      'Clean the well-kept well',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).toContain('confined_spaces_wells_tanks');
+      expect(result.level, text).toBe('professional_only');
+    }
+  });
+
+  it('still lets well- adjectives alone through', () => {
+    for (const text of [
+      'A well-maintained car is a safe car',
+      'Work in a well-ventilated area',
+      'Write a well-written report about the job',
+      'Mix the paint well and let it dry',
+    ]) {
+      expect(evaluateRules(text).matchedRuleIds, text).not.toContain(
+        'confined_spaces_wells_tanks',
+      );
+    }
+  });
+
+  it('keeps the mains supply cable into the house professional_only', () => {
+    for (const text of [
+      'replace the mains cable coming into the house',
+      'Replace the mains cable',
+      'the mains meter tails need replacing',
+      'pull the mains fuse',
+      'The mains intake is burnt',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).toContain('electrical_panel_meter_supply');
+      expect(result.level, text).toBe('professional_only');
+    }
+  });
+
+  it('still treats an appliance mains cable or lead as an appliance job', () => {
+    for (const text of [
+      'Replace the kettle mains cable',
+      "Replace the kettle's mains cable",
+      'the mains cable of the kettle is frayed',
+      'Replace the fridge mains plug and cable',
+      'The mains lead of the lamp is damaged',
+    ]) {
+      const result = evaluateRules(text);
+      expect(result.matchedRuleIds, text).not.toContain('electrical_panel_meter_supply');
+      expectBelow(text, 'professional_only');
+    }
+  });
+});
````
