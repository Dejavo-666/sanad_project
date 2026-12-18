# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `e321e68`

## Files changed by this task so far

```
 projects/sanad/product/content/farm/crops.json                              |  306 ++++
 projects/sanad/product/content/farm/pipes.json                              |  256 +++
 projects/sanad/product/content/farm/soils.json                              |   69 +
 projects/sanad/product/messages/ar/farm.json                                |  581 +++++++
 projects/sanad/product/messages/en/farm.json                                |  581 +++++++
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/farm/page.tsx   |   81 +
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx        |   11 +-
 projects/sanad/product/src/app/api/farm/calculate/route.ts                  |   26 +
 projects/sanad/product/src/app/api/projects/[id]/farm-design/route.ts       |   54 +
 projects/sanad/product/src/app/api/projects/[id]/farm-plan/route.ts         |   24 +
 projects/sanad/product/src/lib/hydraulics/crop-water.ts                     |  102 ++
 projects/sanad/product/src/lib/hydraulics/emitters.ts                       |  163 ++
 projects/sanad/product/src/lib/hydraulics/pipes.ts                          |  423 +++++
 projects/sanad/product/src/lib/hydraulics/pumps.ts                          |  249 +++
 projects/sanad/product/src/lib/hydraulics/storage.ts                        |   73 +
 projects/sanad/product/src/lib/hydraulics/units.ts                          |  457 +++++
 projects/sanad/product/src/modules/expert/service.ts                        |   26 +
 projects/sanad/product/src/modules/farm/bom.ts                              |  152 ++
 projects/sanad/product/src/modules/farm/components/FarmCostSheet.tsx        |  353 ++++
 projects/sanad/product/src/modules/farm/components/FarmLayout.tsx           |  620 +++++++
 projects/sanad/product/src/modules/farm/components/FarmMaterials.tsx        |  111 ++
 projects/sanad/product/src/modules/farm/components/FarmPlanPanel.tsx        |  181 ++
 projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx          | 1327 +++++++++++++++
 projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx |  135 ++
 projects/sanad/product/src/modules/farm/cost.ts                             |  154 ++
 projects/sanad/product/src/modules/farm/design.ts                           | 3214 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/farm/jobs.ts                             |   13 +-
 projects/sanad/product/src/modules/farm/layout.ts                           |  753 ++++++++
 projects/sanad/product/src/modules/farm/prompts.ts                          |   84 +
 projects/sanad/product/src/modules/farm/service.ts                          |  725 ++++++++
 projects/sanad/product/src/modules/farm/types.ts                            |  781 +++++++++
 projects/sanad/product/src/modules/farm/user-data.ts                        |   10 +-
 projects/sanad/product/src/modules/guides/service.ts                        |   40 +-
 .../sanad/product/src/modules/projects/components/sections/FarmSection.tsx  |   67 +-
 projects/sanad/product/tests/e2e/farm.spec.ts                               |   94 +
 projects/sanad/product/tests/unit/farm/design.test.ts                       |  350 ++++
 projects/sanad/product/tests/unit/farm/service.test.ts                      |  272 +++
 projects/sanad/product/tests/unit/hydraulics/hydraulics.test.ts             |  205 +++
 projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts  |  420 +++++
 projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts       |   78 +
 projects/sanad/product/tests/unit/senior/19-irrigation/fix-a3.test.ts       |   89 +
 projects/sanad/product/tests/unit/senior/19-irrigation/fix-a4.test.ts       |   81 +
 .../sanad/product/tests/unit/senior/19-irrigation/hydraulics.edge.test.ts   |  254 +++
 projects/sanad/product/tests/unit/senior/19-irrigation/routes.edge.test.ts  |  388 +++++
 projects/sanad/product/tests/unit/senior/19-irrigation/service.edge.test.ts |  271 +++
 45 files changed, 14690 insertions(+), 14 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/farm/crops.json b/projects/sanad/product/content/farm/crops.json
new file mode 100644
index 0000000..d00e3ff
--- /dev/null
+++ b/projects/sanad/product/content/farm/crops.json
@@ -0,0 +1,306 @@
+{
+  "source": "FAO Irrigation and Drainage Paper 56 (Allen et al., 1998)",
+  "note": "Crop coefficients are from FAO Irrigation and Drainage Paper 56, Table 12. Spacing and default emitter counts are typical planning values; check your variety label and local extension advice.",
+  "crops": [
+    {
+      "id": "olives",
+      "name": { "en": "Olives", "ar": "الزيتون" },
+      "category": "tree",
+      "kcEarly": 0.6,
+      "kcMid": 0.65,
+      "kcLate": 0.6,
+      "spacingM": 6,
+      "rowSpacingM": 6,
+      "defaultEmittersPerPlant": 6,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "tomatoes",
+      "name": { "en": "Tomatoes", "ar": "الطماطم" },
+      "category": "vegetable",
+      "kcEarly": 0.6,
+      "kcMid": 1.15,
+      "kcLate": 0.8,
+      "spacingM": 0.5,
+      "rowSpacingM": 1.2,
+      "defaultEmittersPerPlant": 2,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "cucumbers",
+      "name": { "en": "Cucumbers", "ar": "الخيار" },
+      "category": "vegetable",
+      "kcEarly": 0.6,
+      "kcMid": 1.0,
+      "kcLate": 0.75,
+      "spacingM": 0.4,
+      "rowSpacingM": 1.2,
+      "defaultEmittersPerPlant": 2,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "citrus",
+      "name": { "en": "Citrus", "ar": "الحمضيات" },
+      "category": "tree",
+      "kcEarly": 0.7,
+      "kcMid": 0.65,
+      "kcLate": 0.7,
+      "spacingM": 6,
+      "rowSpacingM": 6,
+      "defaultEmittersPerPlant": 4,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "date_palms",
+      "name": { "en": "Date palms", "ar": "نخيل التمر" },
+      "category": "tree",
+      "kcEarly": 0.9,
+      "kcMid": 0.95,
+      "kcLate": 0.95,
+      "spacingM": 8,
+      "rowSpacingM": 8,
+      "defaultEmittersPerPlant": 4,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "wheat",
+      "name": { "en": "Wheat", "ar": "القمح" },
+      "category": "field",
+      "kcEarly": 0.3,
+      "kcMid": 1.15,
+      "kcLate": 0.45,
+      "spacingM": 0.15,
+      "rowSpacingM": 0.2,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "potatoes",
+      "name": { "en": "Potatoes", "ar": "البطاطا" },
+      "category": "field",
+      "kcEarly": 0.5,
+      "kcMid": 1.15,
+      "kcLate": 0.75,
+      "spacingM": 0.3,
+      "rowSpacingM": 0.75,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "grapes",
+      "name": { "en": "Grapes", "ar": "العنب" },
+      "category": "vine",
+      "kcEarly": 0.3,
+      "kcMid": 0.85,
+      "kcLate": 0.45,
+      "spacingM": 2.5,
+      "rowSpacingM": 2.5,
+      "defaultEmittersPerPlant": 4,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "maize",
+      "name": { "en": "Maize", "ar": "الذرة" },
+      "category": "field",
+      "kcEarly": 0.3,
+      "kcMid": 1.2,
+      "kcLate": 0.35,
+      "spacingM": 0.25,
+      "rowSpacingM": 0.75,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "barley",
+      "name": { "en": "Barley", "ar": "الشعير" },
+      "category": "field",
+      "kcEarly": 0.3,
+      "kcMid": 1.15,
+      "kcLate": 0.25,
+      "spacingM": 0.15,
+      "rowSpacingM": 0.2,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "onions",
+      "name": { "en": "Onions", "ar": "البصل" },
+      "category": "vegetable",
+      "kcEarly": 0.7,
+      "kcMid": 1.05,
+      "kcLate": 0.75,
+      "spacingM": 0.1,
+      "rowSpacingM": 0.25,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "garlic",
+      "name": { "en": "Garlic", "ar": "الثوم" },
+      "category": "vegetable",
+      "kcEarly": 0.7,
+      "kcMid": 1.0,
+      "kcLate": 0.7,
+      "spacingM": 0.1,
+      "rowSpacingM": 0.2,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "peppers",
+      "name": { "en": "Peppers", "ar": "الفلفل" },
+      "category": "vegetable",
+      "kcEarly": 0.6,
+      "kcMid": 1.05,
+      "kcLate": 0.9,
+      "spacingM": 0.4,
+      "rowSpacingM": 0.8,
+      "defaultEmittersPerPlant": 2,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "eggplant",
+      "name": { "en": "Eggplant", "ar": "الباذنجان" },
+      "category": "vegetable",
+      "kcEarly": 0.6,
+      "kcMid": 1.05,
+      "kcLate": 0.9,
+      "spacingM": 0.5,
+      "rowSpacingM": 1.0,
+      "defaultEmittersPerPlant": 2,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "watermelon",
+      "name": { "en": "Watermelon", "ar": "البطيخ" },
+      "category": "vegetable",
+      "kcEarly": 0.4,
+      "kcMid": 1.0,
+      "kcLate": 0.75,
+      "spacingM": 1.0,
+      "rowSpacingM": 2.0,
+      "defaultEmittersPerPlant": 2,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "melon",
+      "name": { "en": "Melon", "ar": "الشمام" },
+      "category": "vegetable",
+      "kcEarly": 0.5,
+      "kcMid": 1.05,
+      "kcLate": 0.75,
+      "spacingM": 0.5,
+      "rowSpacingM": 1.5,
+      "defaultEmittersPerPlant": 2,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "strawberries",
+      "name": { "en": "Strawberries", "ar": "الفراولة" },
+      "category": "vegetable",
+      "kcEarly": 0.4,
+      "kcMid": 0.85,
+      "kcLate": 0.75,
+      "spacingM": 0.3,
+      "rowSpacingM": 0.5,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "apples",
+      "name": { "en": "Apples", "ar": "التفاح" },
+      "category": "tree",
+      "kcEarly": 0.5,
+      "kcMid": 0.95,
+      "kcLate": 0.75,
+      "spacingM": 4,
+      "rowSpacingM": 5,
+      "defaultEmittersPerPlant": 4,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "almonds",
+      "name": { "en": "Almonds", "ar": "اللوز" },
+      "category": "tree",
+      "kcEarly": 0.4,
+      "kcMid": 0.9,
+      "kcLate": 0.65,
+      "spacingM": 5,
+      "rowSpacingM": 7,
+      "defaultEmittersPerPlant": 4,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "cabbage",
+      "name": { "en": "Cabbage", "ar": "الملفوف" },
+      "category": "vegetable",
+      "kcEarly": 0.7,
+      "kcMid": 1.05,
+      "kcLate": 0.95,
+      "spacingM": 0.4,
+      "rowSpacingM": 0.6,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "lettuce",
+      "name": { "en": "Lettuce", "ar": "الخس" },
+      "category": "vegetable",
+      "kcEarly": 0.7,
+      "kcMid": 1.0,
+      "kcLate": 0.95,
+      "spacingM": 0.3,
+      "rowSpacingM": 0.4,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "carrots",
+      "name": { "en": "Carrots", "ar": "الجزر" },
+      "category": "vegetable",
+      "kcEarly": 0.7,
+      "kcMid": 1.05,
+      "kcLate": 0.95,
+      "spacingM": 0.07,
+      "rowSpacingM": 0.3,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "spinach",
+      "name": { "en": "Spinach", "ar": "السبانخ" },
+      "category": "vegetable",
+      "kcEarly": 0.7,
+      "kcMid": 1.0,
+      "kcLate": 0.95,
+      "spacingM": 0.1,
+      "rowSpacingM": 0.3,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "green_beans",
+      "name": { "en": "Green beans", "ar": "الفاصولياء الخضراء" },
+      "category": "vegetable",
+      "kcEarly": 0.5,
+      "kcMid": 1.05,
+      "kcLate": 0.9,
+      "spacingM": 0.1,
+      "rowSpacingM": 0.5,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    },
+    {
+      "id": "alfalfa",
+      "name": { "en": "Alfalfa", "ar": "البرسيم" },
+      "category": "forage",
+      "kcEarly": 0.4,
+      "kcMid": 0.95,
+      "kcLate": 0.9,
+      "spacingM": 0.15,
+      "rowSpacingM": 0.3,
+      "defaultEmittersPerPlant": 1,
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/farm/pipes.json b/projects/sanad/product/content/farm/pipes.json
new file mode 100644
index 0000000..ccdc393
--- /dev/null
+++ b/projects/sanad/product/content/farm/pipes.json
@@ -0,0 +1,256 @@
+{
+  "source": "Typical irrigation pipe dimensions for planning",
+  "note": "Typical diameters and pressure classes — check the maker's table before buying. Inside diameters vary with wall thickness (SDR/PN).",
+  "pipes": [
+    {
+      "id": "pe_16",
+      "material": "PE",
+      "outsideDiameterMm": 16,
+      "insideDiameterMm": 13.6,
+      "pressureClass": "PN4",
+      "supplyLengthM": 100,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_20",
+      "material": "PE",
+      "outsideDiameterMm": 20,
+      "insideDiameterMm": 17.6,
+      "pressureClass": "PN4",
+      "supplyLengthM": 100,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_25",
+      "material": "PE",
+      "outsideDiameterMm": 25,
+      "insideDiameterMm": 21.2,
+      "pressureClass": "PN6",
+      "supplyLengthM": 100,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_32",
+      "material": "PE",
+      "outsideDiameterMm": 32,
+      "insideDiameterMm": 27.2,
+      "pressureClass": "PN6",
+      "supplyLengthM": 100,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_40",
+      "material": "PE",
+      "outsideDiameterMm": 40,
+      "insideDiameterMm": 34.0,
+      "pressureClass": "PN8",
+      "supplyLengthM": 100,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_50",
+      "material": "PE",
+      "outsideDiameterMm": 50,
+      "insideDiameterMm": 44.0,
+      "pressureClass": "PN8",
+      "supplyLengthM": 100,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_63",
+      "material": "PE",
+      "outsideDiameterMm": 63,
+      "insideDiameterMm": 57.0,
+      "pressureClass": "PN8",
+      "supplyLengthM": 100,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_75",
+      "material": "PE",
+      "outsideDiameterMm": 75,
+      "insideDiameterMm": 67.8,
+      "pressureClass": "PN8",
+      "supplyLengthM": 50,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_90",
+      "material": "PE",
+      "outsideDiameterMm": 90,
+      "insideDiameterMm": 81.4,
+      "pressureClass": "PN8",
+      "supplyLengthM": 50,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_110",
+      "material": "PE",
+      "outsideDiameterMm": 110,
+      "insideDiameterMm": 99.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 50,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_125",
+      "material": "PE",
+      "outsideDiameterMm": 125,
+      "insideDiameterMm": 113.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 50,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_160",
+      "material": "PE",
+      "outsideDiameterMm": 160,
+      "insideDiameterMm": 144.6,
+      "pressureClass": "PN10",
+      "supplyLengthM": 50,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pe_200",
+      "material": "PE",
+      "outsideDiameterMm": 200,
+      "insideDiameterMm": 180.8,
+      "pressureClass": "PN10",
+      "supplyLengthM": 50,
+      "supplyUnit": "coil",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_20",
+      "material": "PVC",
+      "outsideDiameterMm": 20,
+      "insideDiameterMm": 16.6,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_25",
+      "material": "PVC",
+      "outsideDiameterMm": 25,
+      "insideDiameterMm": 21.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_32",
+      "material": "PVC",
+      "outsideDiameterMm": 32,
+      "insideDiameterMm": 27.4,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_40",
+      "material": "PVC",
+      "outsideDiameterMm": 40,
+      "insideDiameterMm": 34.8,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_50",
+      "material": "PVC",
+      "outsideDiameterMm": 50,
+      "insideDiameterMm": 44.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_63",
+      "material": "PVC",
+      "outsideDiameterMm": 63,
+      "insideDiameterMm": 57.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_75",
+      "material": "PVC",
+      "outsideDiameterMm": 75,
+      "insideDiameterMm": 67.8,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_90",
+      "material": "PVC",
+      "outsideDiameterMm": 90,
+      "insideDiameterMm": 81.4,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_110",
+      "material": "PVC",
+      "outsideDiameterMm": 110,
+      "insideDiameterMm": 99.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_140",
+      "material": "PVC",
+      "outsideDiameterMm": 140,
+      "insideDiameterMm": 130.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_160",
+      "material": "PVC",
+      "outsideDiameterMm": 160,
+      "insideDiameterMm": 148.8,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    },
+    {
+      "id": "pvc_200",
+      "material": "PVC",
+      "outsideDiameterMm": 200,
+      "insideDiameterMm": 187.0,
+      "pressureClass": "PN10",
+      "supplyLengthM": 6,
+      "supplyUnit": "bar",
+      "note": "Typical, check the maker's table."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/farm/soils.json b/projects/sanad/product/content/farm/soils.json
new file mode 100644
index 0000000..0ce8baa
--- /dev/null
+++ b/projects/sanad/product/content/farm/soils.json
@@ -0,0 +1,69 @@
+{
+  "source": "Typical ranges from FAO Irrigation and Drainage Paper 56 and extension soil guides",
+  "note": "Ranges are typical. Check your own soil and local extension advice before choosing a design.",
+  "soils": [
+    {
+      "id": "sand",
+      "texture": { "en": "Sand", "ar": "رملية" },
+      "infiltrationRateMmH": { "min": 30, "max": 120, "typical": 50 },
+      "availableWaterMmPerM": { "min": 50, "max": 100, "typical": 70 },
+      "handTest": "It feels gritty, does not hold a ball, and water disappears quickly."
+    },
+    {
+      "id": "loamy_sand",
+      "texture": { "en": "Loamy sand", "ar": "رملية طميية خفيفة" },
+      "infiltrationRateMmH": { "min": 20, "max": 60, "typical": 30 },
+      "availableWaterMmPerM": { "min": 70, "max": 120, "typical": 90 },
+      "handTest": "Mostly gritty with a little dark crumb; a loose ball falls apart easily."
+    },
+    {
+      "id": "sandy_loam",
+      "texture": { "en": "Sandy loam", "ar": "طميية رملية" },
+      "infiltrationRateMmH": { "min": 12, "max": 35, "typical": 20 },
+      "availableWaterMmPerM": { "min": 100, "max": 150, "typical": 120 },
+      "handTest": "You feel sand but it holds a weak ball that crumbles when touched."
+    },
+    {
+      "id": "loam",
+      "texture": { "en": "Loam", "ar": "طميية متوازنة" },
+      "infiltrationRateMmH": { "min": 8, "max": 25, "typical": 15 },
+      "availableWaterMmPerM": { "min": 140, "max": 200, "typical": 170 },
+      "handTest": "It crumbles softly, holds a ball without sticking, and feels like good garden soil."
+    },
+    {
+      "id": "silt_loam",
+      "texture": { "en": "Silt loam", "ar": "طميية غرينية" },
+      "infiltrationRateMmH": { "min": 4, "max": 15, "typical": 8 },
+      "availableWaterMmPerM": { "min": 170, "max": 230, "typical": 200 },
+      "handTest": "Smooth and floury when dry, holds a ball with a slight crust on the surface."
+    },
+    {
+      "id": "clay_loam",
+      "texture": { "en": "Clay loam", "ar": "طميية طينية" },
+      "infiltrationRateMmH": { "min": 1.5, "max": 6, "typical": 3 },
+      "availableWaterMmPerM": { "min": 180, "max": 240, "typical": 210 },
+      "handTest": "Sticky when wet, holds a strong ball, and can be rolled into a short ribbon."
+    },
+    {
+      "id": "silty_clay",
+      "texture": { "en": "Silty clay", "ar": "طينية غرينية" },
+      "infiltrationRateMmH": { "min": 0.5, "max": 3, "typical": 1.5 },
+      "availableWaterMmPerM": { "min": 200, "max": 260, "typical": 230 },
+      "handTest": "Very smooth and sticky; water sits on the surface for a long time."
+    },
+    {
+      "id": "clay",
+      "texture": { "en": "Clay", "ar": "طينية" },
+      "infiltrationRateMmH": { "min": 0.2, "max": 1.5, "typical": 0.6 },
+      "availableWaterMmPerM": { "min": 180, "max": 250, "typical": 220 },
+      "handTest": "Sticky and mouldable, holds a strong ball, and dries into hard clods."
+    },
+    {
+      "id": "rocky",
+      "texture": { "en": "Rocky or shallow soil", "ar": "تربة صخرية أو ضحلة" },
+      "infiltrationRateMmH": { "min": 5, "max": 100, "typical": 30 },
+      "availableWaterMmPerM": { "min": 20, "max": 80, "typical": 45 },
+      "handTest": "Many stones or rock close to the surface; little fine soil between them."
+    }
+  ]
+}
diff --git a/projects/sanad/product/messages/ar/farm.json b/projects/sanad/product/messages/ar/farm.json
new file mode 100644
index 0000000..cb3ab10
--- /dev/null
+++ b/projects/sanad/product/messages/ar/farm.json
@@ -0,0 +1,581 @@
+{
+  "title": "مخطط المزرعة وتصميم الري",
+  "eyebrow": "الزراعة",
+  "intro": "صف أرضك ومصدر المياه بكلمات بسيطة. يحسب التطبيق التصميم ويرسم المخطط ويجهّز قائمة المواد. الأرقام تأتي من معادلات مجرّبة وليست من الذكاء الاصطناعي.",
+  "openFarmPage": "افتح صفحة مخطط المزرعة",
+  "backToProject": "العودة إلى المشروع",
+  "editAnswers": "تغيير الإجابات",
+  "recalculate": "إعادة حساب التصميم",
+  "saving": "جارٍ الحفظ والحساب…",
+  "saveError": "لم نتمكن من حفظ التصميم. تحقق من الأرقام وحاول مرة أخرى.",
+  "loadError": "لم نتمكن من تحميل التصميم. حاول مرة أخرى.",
+  "wizard": {
+    "stepProgress": "الخطوة {current} من {total}",
+    "progressLabel": "تقدّم تخطيط المزرعة",
+    "iDoNotKnow": "لا أعرف",
+    "unknownNotice": "لا بأس. سنستخدم افتراضاً موضّحاً يمكنك تغييره لاحقاً.",
+    "howToFind": "كيف تعرف ذلك",
+    "back": "السابق",
+    "next": "التالي",
+    "calculate": "احسب التصميم",
+    "calculating": "جارٍ الحساب…",
+    "steps": {
+      "land": {
+        "title": "مساحة الأرض وشكلها",
+        "description": "أدخل مساحة الحقل بالمتر المربع أو الدونم أو الهكتار، أو طوله وعرضه.",
+        "howToFind": "قِس الأضلاع بشريط قياس، أو اقرأ المساحة من أوراق الأرض. الدونم الواحد يساوي 1,000 متر مربع والهكتار 10,000 متر مربع.",
+        "shapeLabel": "الشكل التقريبي",
+        "shapes": {
+          "rectangle": "مستطيل",
+          "lShape": "شكل حرف L",
+          "custom": "شكل آخر (استخدم المساحة)"
+        },
+        "lengthLabel": "الطول (م)",
+        "widthLabel": "العرض (م)",
+        "areaLabel": "المساحة (اختياري)",
+        "areaUnitLabel": "وحدة المساحة",
+        "areaUnits": {
+          "m2": "متر مربع",
+          "dunum": "دونم",
+          "hectare": "هكتار"
+        }
+      },
+      "height": {
+        "title": "فرق الارتفاع",
+        "description": "كم يعلو الحقل أو ينخفض عن مصدر المياه؟",
+        "howToFind": "راجع خريطة أو تطبيق ميزان على الهاتف أو اسأل حفّار البئر. أدخل رقماً موجباً إذا كان الحقل أعلى من المصدر وسالباً إذا كان أقل.",
+        "fieldLabel": "فرق الارتفاع (م)"
+      },
+      "source": {
+        "title": "مصدر المياه",
+        "description": "من أين تأتي مياه الري؟",
+        "howToFind": "اختر الأقرب. البئر العميق والدخول إلى الخزان والربط الجديد بالشبكة والمواد الكيميائية تتبع قواعد السلامة وقد تحتاج إلى مختص.",
+        "fieldLabel": "مصدر المياه",
+        "options": {
+          "well": "بئر",
+          "deep_well": "بئر عميق",
+          "mains": "شبكة مياه أو حنفية",
+          "pond": "بركة",
+          "canal": "قناة أو جدول",
+          "tank": "خزان تخزين",
+          "rain": "مياه أمطار",
+          "other": "مصدر آخر"
+        },
+        "tankEntryLabel": "قد أحتاج إلى الدخول إلى الخزان أو تنظيفه",
+        "tankEntryDescription": "الدخول إلى الخزان خطر في أماكن محصورة ويحتاج إلى فريق مدرّب.",
+        "chemicalsLabel": "سأستخدم مبيدات أو مواد كيميائية زراعية",
+        "chemicalsDescription": "استخدام المواد الكيميائية يتبع قواعد السلامة الثابتة ويحتاج إلى معدات حماية.",
+        "energyLabel": "مصدر طاقة المضخة",
+        "energyOptions": {
+          "unspecified": "غير محدد بعد",
+          "mains_socket": "مقبس كهرباء موجود",
+          "grid_connection": "ربط جديد بالشبكة",
+          "solar": "طاقة شمسية",
+          "diesel": "ديزل",
+          "other": "آخر"
+        }
+      },
+      "flow": {
+        "title": "تدفق المياه المقاس",
+        "description": "كم كمية الماء التي يستطيع المصدر إعطاءها في الساعة؟",
+        "howToFind": "املأ دلوًا بحجم معروف وسجّل الوقت اللازم. اقسم اللترات على الثواني واضرب الناتج في 3.6 لتحصل على متر مكعب في الساعة.",
+        "directLabel": "التدفق المتاح (م³/ساعة)",
+        "bucketTitle": "مساعدة الدلو وساعة الإيقاف",
+        "bucketVolumeLabel": "حجم الدلو (لتر)",
+        "bucketTimeLabel": "زمن الملء (ثانية)",
+        "bucketCalculate": "احسب التدفق",
+        "bucketResult": "التدفق المقاس: {flow} م³/ساعة"
+      },
+      "pressure": {
+        "title": "الضغط أو عمق الماء",
+        "description": "أخبرنا بالضغط عند المصدر أو عمق الماء.",
+        "howToFind": "اقرأ مقياس الضغط عند المخرج أو اسأل بائع المضخة عن الضغط. في البئر أنزل حبلاً بثقل وقس الطول المبتل لتعرف العمق إلى الماء.",
+        "pressureLabel": "الضغط عند المصدر (بار، اختياري)",
+        "depthLabel": "العمق إلى الماء (م، اختياري)"
+      },
+      "quality": {
+        "title": "جودة المياه",
+        "description": "هل الماء نظيف أم مالح أم لا تعرف؟",
+        "howToFind": "انظر إلى الماء واسأل مكتب الإرشاد المحلي أو مختبراً إن شككت في الملوحة. قد يفيد جهاز قياس التوصيل الكهربائي البسيط.",
+        "fieldLabel": "جودة المياه",
+        "options": {
+          "good": "ماء جيد ونظيف",
+          "unknown": "لا أعرف",
+          "salty": "مالح أو قليل الملوحة",
+          "other": "مشكلة أخرى"
+        },
+        "salinityLabel": "الملوحة (جزء في المليون، اختياري)"
+      },
+      "crop": {
+        "title": "المحصول والتباعد",
+        "description": "ماذا ستزرع، وما المسافة بين النباتات وبين الصفوف؟",
+        "howToFind": "اقرأ ملصق البذور أو الشتلات، أو اسأل مكتب الإرشاد المحلي عن تباعد النباتات والصفوف.",
+        "cropLabel": "المحصول",
+        "cropPlaceholder": "اختر محصولاً",
+        "spacingLabel": "تباعد النباتات (م)",
+        "rowSpacingLabel": "تباعد الصفوف (م)",
+        "emittersLabel": "عدد النقاطات لكل نبات",
+        "sourceNote": "معاملات المحاصيل من منشور منظمة الأغذية والزراعة 56 للري والصرف. التباعد قيمة نموذجية يمكنك تغييرها."
+      },
+      "soil": {
+        "title": "التربة",
+        "description": "ما نوع التربة في الحقل؟",
+        "howToFind": "خذ حفنة من تربة رطبة واضغطها. إذا تفتت بسهولة فهي طميية متوازنة؛ وإذا بدت خشنة فهي رملية؛ وإذا التصقت وشكّلت شريطاً ففيها طين أكثر.",
+        "soilLabel": "نسيج التربة"
+      },
+      "method": {
+        "title": "طريقة الري",
+        "description": "التنقيط يوفّر الماء أكثر، والرش يناسب محاصيل الحقل، والري السطحي يناسب الحقول المستوية ذات الماء الوفير.",
+        "howToFind": "استخدم توصيتنا أدناه المبنية على المحصول والتربة والماء، أو اختر طريقة بنفسك.",
+        "recommendationLabel": "الطريقة الموصى بها",
+        "recommendationReasons": {
+          "treeDrip": "التنقيط يوصل الماء إلى جذور الأشجار والعنب ويهدر القليل.",
+          "vegetableDrip": "التنقيط يبقي أوراق الخضروات أجف ويستخدم الماء بكفاءة.",
+          "fieldSprinkler": "الرش يغطي محاصيل الحقل والأعلاف بالتساوي.",
+          "defaultDrip": "التنقيط خيار موثوق وقليل الهدر لمعظم المزارع الصغيرة."
+        },
+        "methodLabel": "الطريقة",
+        "options": {
+          "auto": "استخدم التوصية",
+          "drip": "تنقيط",
+          "sprinkler": "رش",
+          "surface": "سطحي أو أخاديد"
+        },
+        "emitterFlowLabel": "تصريف النقّاطة (لتر/ساعة)",
+        "pressureNeededLabel": "الضغط المطلوب عند النقاطات (كيلوباسكال)"
+      },
+      "hours": {
+        "title": "الساعات المتاحة يومياً",
+        "description": "كم ساعة يومياً يستطيع الماء والكهرباء العمل؟",
+        "howToFind": "راجع جدول المضخة وتوفر الكهرباء وعدد الساعات التي يمكن فيها مراقبة الري. أدخل رقماً حتى 24.",
+        "fieldLabel": "ساعات في اليوم"
+      },
+      "eto": {
+        "title": "التبخر-النتح المحلي (ETo)",
+        "description": "ETo هو مقدار ما يسحبه الطقس من الماء من محصول مرجعي كل يوم.",
+        "howToFind": "أدخل قيمة ETo المحلية من محطة طقس أو دائرة إرشاد. إذا لم تعرفها فاختر افتراضاً موضّحاً.",
+        "choiceLabel": "مصدر قيمة ETo",
+        "options": {
+          "hot_dry": "صيف حار جاف — 7 مم/يوم",
+          "mild": "طقس معتدل — 5 مم/يوم",
+          "cool": "طقس بارد — 4 مم/يوم",
+          "typed": "لدي قيمة محلية"
+        },
+        "typedLabel": "قيمة ETo المحلية (مم/يوم)"
+      }
+    }
+  },
+  "inputSources": {
+    "title": "المدخلات ومن أين جاءت",
+    "sourceColumn": "المصدر",
+    "measured": "قاسه أو أدخله المستخدم",
+    "assumed": "افتراض — غيّره إن كنت تعرف أفضل",
+    "typical": "قيمة نموذجية من جدول البيانات"
+  },
+  "formulaInputs": {
+    "etoMmPerDay": "ETo",
+    "kc": "Kc",
+    "etcMm": "ETc",
+    "efficiency": "الكفاءة",
+    "grossMm": "الماء الإجمالي",
+    "areaM2": "المساحة",
+    "plants": "النباتات",
+    "emittersPerPlant": "النقاطات لكل نبات",
+    "emitterCount": "النقاطات",
+    "emitterFlowLph": "تصريف النقّاطة",
+    "totalFlowM3h": "إجمالي التدفق",
+    "availableFlowM3h": "التدفق المتاح",
+    "zoneCount": "المناطق",
+    "dailyVolumeM3": "الحجم اليومي",
+    "reserveDays": "أيام الاحتياطي",
+    "continuousSupplyM3PerDay": "التغذية المستمرة",
+    "lengthM": "الطول",
+    "flowM3h": "التدفق",
+    "diameterMm": "القطر الداخلي",
+    "c": "معامل هازن-ويليامز C",
+    "F": "معامل كريستيانسن F",
+    "outlets": "المخارج",
+    "m": "الأس m",
+    "heightDifferenceM": "فرق الارتفاع",
+    "suctionLiftM": "ارتفاع السحب",
+    "mainFrictionM": "فقد الرئيسي",
+    "submainFrictionM": "فقد الفرعي",
+    "fittingsFactor": "معامل الوصلات",
+    "filterLossM": "فقد الفلتر",
+    "emitterPressureHeadM": "ضغط النقاطات بالأمتار",
+    "headM": "الضغط الكلي",
+    "hydraulicKw": "القدرة الهيدروليكية",
+    "shaftPowerKw": "قدرة العمود",
+    "safetyFactor": "معامل الأمان"
+  },
+  "units": {
+    "dunum": "دونم"
+  },
+  "assumptions": {
+    "landArea": "مساحة الأرض",
+    "landLength": "طول الأرض",
+    "landWidth": "عرض الأرض",
+    "heightDifference": "فرق الارتفاع",
+    "waterSource": "مصدر المياه",
+    "availableFlow": "التدفق المتاح",
+    "suctionLift": "ارتفاع السحب",
+    "waterQuality": "جودة المياه",
+    "crop": "المحصول",
+    "kc": "معامل المحصول (Kc)",
+    "spacing": "تباعد النباتات",
+    "rowSpacing": "تباعد الصفوف",
+    "soil": "التربة",
+    "infiltration": "تسرّب التربة (نموذجي)",
+    "availableWater": "الماء المتاح (نموذجي)",
+    "method": "طريقة الري",
+    "efficiency": "كفاءة الري",
+    "emitterFlow": "تصريف النقّاطة",
+    "emittersPerPlant": "النقاطات لكل نبات",
+    "emitterPressure": "الضغط المطلوب عند النقاطات",
+    "hoursAvailable": "الساعات المتاحة يومياً",
+    "eto": "ETo",
+    "reserveDays": "أيام احتياطي التخزين",
+    "continuousSupply": "التغذية المستمرة",
+    "filterLoss": "فقد الفلتر",
+    "pumpEfficiency": "كفاءة المضخة",
+    "mainLength": "طول الأنبوب الرئيسي"
+  },
+  "result": {
+    "title": "تصميم الري المحسوب",
+    "preliminaryNotice": "تصميم أولي. يجب أن يراجعه مهندس ري قبل الشراء أو التنفيذ.",
+    "summaryTitle": "ملخص التصميم",
+    "formulasTitle": "كيف حُسب كل رقم",
+    "formulasIntro": "كل قيمة تأتي من هذه المعادلات ومن المدخلات أعلاه.",
+    "warningsTitle": "تنبيهات يجب مراجعتها",
+    "errorsTitle": "لا يمكن إكمال هذا التصميم بعد",
+    "errorsIntro": "الرقم الذي يمنع التصميم وما يمكن تغييره موضّح أدناه.",
+    "blockingValue": "الرقم المانع",
+    "limit": "الحد",
+    "whatToChange": "ما يمكنك تغييره",
+    "layoutTitle": "مخطط من الأعلى",
+    "bomTitle": "قائمة المواد",
+    "bomIntro": "تشمل الأنابيب 10% إضافية وتُقرّب إلى لفّات أو قضبان كاملة.",
+    "startGuide": "أنشئ الدليل خطوة بخطوة",
+    "startingGuide": "جارٍ بدء الدليل…",
+    "openGuide": "افتح الدليل",
+    "guideError": "لم نتمكن من بدء الدليل. راجع قسم السلامة وحاول مرة أخرى.",
+    "safetyNote": "يذكر هذا المخطط بئراً عميقاً أو دخول خزان أو ربطاً بالشبكة أو مواد كيميائية. فحص السلامة للمشروع يتبع القواعد الثابتة؛ اقرأه قبل العمل.",
+    "print": "اطبع التصميم",
+    "designVersion": "الإصدار {version}",
+    "designSaved": "تم حفظ التصميم",
+    "inputsTitle": "مدخلات المعادلات",
+    "valueLabel": "القيمة",
+    "summary": {
+      "area": "مساحة الأرض",
+      "crop": "المحصول",
+      "method": "الطريقة",
+      "dailyWater": "الماء المطلوب يومياً",
+      "etc": "استهلاك المحصول المائي (ETc)",
+      "gross": "الماء المطلوب إضافته (إجمالي)",
+      "plants": "النباتات",
+      "emitters": "النقاطات",
+      "emitterFlow": "تصريف النقّاطة",
+      "totalFlow": "إجمالي تدفق النقاطات",
+      "zones": "المناطق",
+      "zoneFlow": "التدفق لكل منطقة",
+      "hoursPerZone": "ساعات كل منطقة",
+      "hoursTotal": "مجموع ساعات المناطق",
+      "hoursAvailable": "الساعات المتاحة",
+      "storage": "حجم خزان التخزين",
+      "mainPipe": "الأنبوب الرئيسي",
+      "submainPipe": "الأنبوب الفرعي",
+      "lateralPipe": "الأنبوب الجانبي",
+      "pump": "محرك المضخة",
+      "filter": "الفلتر"
+    }
+  },
+  "formulaWords": {
+    "etc": "استهلاك المحصول المائي (ETc) يساوي ETo مضروباً في معامل المحصول Kc.",
+    "grossWater": "الماء الإجمالي يساوي ETc مقسوماً على كفاءة الري.",
+    "dailyVolume": "حجم الماء اليومي يساوي العمق الإجمالي بالمليمتر مضروباً في المساحة بالمتر المربع مقسوماً على 1,000.",
+    "emitterCount": "عدد النقاطات يساوي عدد النباتات مضروباً في النقاطات لكل نبات.",
+    "totalFlow": "إجمالي تدفق النقاطات يساوي عدد النقاطات مضروباً في تصريف النقّاطة مقسوماً على 1,000.",
+    "zones": "عدد المناطق يساوي إجمالي تدفق النقاطات مقسوماً على التدفق المتاح ومقرّباً إلى أعلى.",
+    "hours": "مجموع ساعات التشغيل يساوي الحجم اليومي مقسوماً على تدفق أكثر منطقة ازدحاماً.",
+    "storage": "حجم التخزين يساوي الحجم اليومي مضروباً في أيام الاحتياطي ناقص التغذية المستمرة خلال تلك الأيام.",
+    "hazenWilliams": "فقد الضغط بحسب هازن-ويليامز: 10.67 × الطول × التدفق^1.852 ÷ (C^1.852 × القطر^4.8704).",
+    "hazenWilliamsMain": "فقد الضغط في الأنبوب الرئيسي بحسب هازن-ويليامز: 10.67 × الطول × التدفق^1.852 ÷ (C^1.852 × القطر^4.8704).",
+    "hazenWilliamsSubmain": "فقد الضغط في الأنبوب الفرعي بحسب هازن-ويليامز: 10.67 × الطول × التدفق^1.852 ÷ (C^1.852 × القطر^4.8704).",
+    "hazenWilliamsLateral": "فقد الضغط في الأنبوب الجانبي بحسب هازن-ويليامز مضروباً في معامل كريستيانسن لتعدد المخارج.",
+    "christiansen": "معامل كريستيانسن F = 1/(m+1) + 1/(2n) + الجذر(m-1)/(6n²)، حيث m = 1.852.",
+    "velocity": "السرعة تساوي التدفق مقسوماً على مساحة مقطع الأنبوب. نطاق التصميم 0.6 إلى 1.5 م/ث؛ وما فوق 2.0 م/ث مرفوض.",
+    "velocityMain": "سرعة الأنبوب الرئيسي تساوي التدفق مقسوماً على مساحة مقطع الأنبوب. نطاق التصميم 0.6 إلى 1.5 م/ث؛ وما فوق 2.0 م/ث مرفوض.",
+    "velocitySubmain": "سرعة الأنبوب الفرعي تساوي التدفق مقسوماً على مساحة مقطع الأنبوب. نطاق التصميم 0.6 إلى 1.5 م/ث؛ وما فوق 2.0 م/ث مرفوض.",
+    "velocityLateral": "سرعة الأنبوب الجانبي تساوي التدفق مقسوماً على مساحة مقطع الأنبوب. نطاق التصميم 0.6 إلى 1.5 م/ث؛ وما فوق 2.0 م/ث مرفوض.",
+    "totalHead": "الضغط الكلي يساوي فرق الارتفاع + ارتفاع السحب + (فقد الرئيسي + فقد الفرعي) × 1.10 للوصلات + فقد الفلتر + الضغط المطلوب عند النقاطات.",
+    "pumpHydraulic": "القدرة الهيدروليكية تساوي 1,000 × 9.80665 × التدفق بالمتر المكعب في الثانية × الضغط بالأمتار ÷ 1,000.",
+    "pumpShaft": "قدرة العمود تساوي القدرة الهيدروليكية مقسومة على كفاءة المضخة.",
+    "pumpMotor": "المحرك الموصى به هو أول مقاس قياسي أكبر من قدرة العمود × 1.2."
+  },
+  "errors": {
+    "invalidInput": "لم تصل أي مدخلات للتصميم. صف الأرض والماء والمحصول لحساب التصميم.",
+    "tooManyCorners": "يمكن أن يكون للحدود حتى 8 زوايا. بسّط الشكل أو أدخل المساحة والشكل التقريبي.",
+    "invalidLandSides": "أطوال الأضلاع لا تغلق مستطيلاً أو شكل L. أدخل أضلاعاً مغلقة صحيحة أو الطول والعرض أو المساحة.",
+    "invalidArea": "مساحة الأرض ناقصة أو غير صحيحة. أدخل طولاً وعرضاً موجبين أو مساحة موجبة أو 3 إلى 8 زوايا.",
+    "areaTooLarge": "مساحة الأرض كبيرة جداً للمخطط.",
+    "invalidFlow": "التدفق المتاح للماء ناقص أو يجب أن يكون أكبر من 0 م³/ساعة.",
+    "invalidSuctionLift": "عمق ارتفاع السحب لا يمكن أن يكون سالباً.",
+    "invalidContinuousSupply": "التغذية المستمرة لا يمكن أن تكون سالبة.",
+    "missingCrop": "اختر محصولاً أو أدخل معامل المحصول والتباعد.",
+    "unknownCrop": "المحصول غير موجود في جدول المحاصيل. اختر محصولاً من القائمة أو أدخل Kc وتباعداً مخصصين.",
+    "invalidKc": "معامل المحصول Kc يجب أن يكون بين 0 و2.5.",
+    "invalidSpacing": "التباعد يجب أن يكون أكبر من 0 متر.",
+    "invalidMethod": "اختر التنقيط أو الرش أو الري السطحي، أو اترك الطريقة للتوصية.",
+    "invalidEfficiency": "كفاءة الري يجب أن تكون بين 0 و1 (أو 0 و100 بالمئة).",
+    "invalidEmitterFlow": "تصريف النقّاطة يجب أن يكون أكبر من 0 لتر في الساعة.",
+    "invalidEmittersPerPlant": "عدد النقاطات لكل نبات يجب أن يكون أكبر من 0.",
+    "invalidPressure": "الضغط المطلوب عند النقاطات يجب أن يكون أكبر من 0 كيلوباسكال.",
+    "invalidHours": "الساعات المتاحة يومياً يجب أن تكون أكبر من 0 ولا تزيد على 24.",
+    "invalidEto": "قيمة ETo المحلية يجب أن تكون أكبر من 0 ولا تزيد على 30 مم يومياً.",
+    "invalidReserveDays": "أيام احتياطي التخزين لا يمكن أن تكون سالبة.",
+    "invalidFilterLoss": "فقد الفلتر لا يمكن أن يكون سالباً.",
+    "invalidPumpEfficiency": "كفاءة المضخة يجب أن تكون بين 0 و1 (أو 0 و100 بالمئة).",
+    "invalidMainLength": "طول الأنبوب الرئيسي لا يمكن أن يكون سالباً.",
+    "invalidCropWater": "لم نتمكن من حساب احتياج المحصول للماء من ETo وKc والمساحة المعطاة.",
+    "hoursExceeded": "الماء المطلوب ({dailyVolumeM3} م³/يوم) يحتاج {hoursNeeded} ساعة مع {zones} منطقة، أكثر من {hoursAvailable} ساعة متاحة يومياً. ارفع الساعات اليومية إلى {hoursNeeded} على الأقل أو قلّل المساحة المزروعة أو اختر طريقة أكثر كفاءة.",
+    "noLateralPipe": "لا يوجد أنبوب مدرج يحفظ سرعة وفقد الأنبوب الجانبي ضمن الحدود لتدفق {flowM3h} م³/ساعة على طول {lengthM} م. قسّم الأنابيب الجانبية أو قلّل تصريف النقاطات أو اطلب ضغطاً أعلى عند النقاطات.",
+    "noMainPipe": "لا يوجد أنبوب مدرج يحفظ سرعة الأنبوب الرئيسي عند 1.5 م/ث أو أقل وفقد الرئيسي عند 10% من الضغط الكلي أو أقل لتدفق {flowM3h} م³/ساعة على طول {lengthM} م. استخدم مناطق أكثر أو قلّل التدفق أو استخدم أنبوباً أكبر من جدول المصنّع.",
+    "nonPositiveHead": "الضغط الكلي صفر أو سالب. تحقق من فرق الارتفاع وارتفاع السحب.",
+    "noMotorSize": "قدرة العمود المحسوبة × 1.2 أكبر من أكبر محرك مدرج (22 كيلوواط). استخدم أنابيب أكبر لتقليل الضغط أو اسأل مختصاً عن مضخة أكبر.",
+    "noSoilData": "لا تتوفر بيانات تربة.",
+    "tooManyZones": "التدفق المتاح ({availableFlowM3h} م³/ساعة) صغير جداً لهذا الحقل: سيحتاج {zones} منطقة (الحد الأقصى 500). ارفع التدفق إلى {minFlowM3h} م³/ساعة على الأقل أو قسّم الحقل إلى أجزاء أصغر.",
+    "tooManyLaterals": "هذا الحقل يحتاج {laterals} أنبوباً جانبياً (الحد الأقصى 20,000). ارفع تباعد الصفوف أو قسّم الحقل إلى أجزاء أصغر."
+  },
+  "suggestions": {
+    "checkInputs": "تحقق من الأرقام والوحدات.",
+    "increaseFlow": "ارفع تدفق المياه المتاح أو استخدم مصدراً أكبر.",
+    "useAreaShape": "أدخل المساحة واختر شكلاً تقريبياً بدلاً من ذلك.",
+    "checkSides": "تأكد من أن أطوال الأضلاع تغلق الشكل.",
+    "enterDimensions": "قِس الطول والعرض أو اقرأ المساحة من أوراق الأرض.",
+    "splitField": "قسّم الحقل إلى أجزاء أصغر.",
+    "measureFlow": "قِس التدفق بمساعدة الدلو وساعة الإيقاف.",
+    "checkFlow": "تأكد من أن مصدر المياه يعطي تدفقاً موجباً.",
+    "checkDepth": "قِس العمق إلى الماء مرة أخرى أو أدخل صفراً إن لم يكن هناك سحب.",
+    "chooseCrop": "اختر محصولاً من القائمة أو أدخل Kc والتباعد.",
+    "checkSpacing": "قِس المسافة بين النباتات وبين الصفوف.",
+    "chooseMethod": "اختر التنقيط أو الرش أو الري السطحي أو استخدم التوصية.",
+    "checkEmitter": "تحقق من تصريف النقّاطة وعدد النقاطات لكل نبات.",
+    "checkHours": "أدخل الساعات يومياً بين 0 و24.",
+    "checkEto": "أدخل ETo محلية بين 0 و30 مم/يوم أو اختر افتراضاً.",
+    "checkReserve": "أدخل صفراً أو أكثر لأيام الاحتياطي.",
+    "checkHeights": "تحقق إن كان الحقل أعلى أو أخفض من مصدر المياه وقِس ارتفاع السحب.",
+    "checkPipeTable": "استخدم أنبوباً أكبر مدرجاً أو اسأل المورّد عن مقاس أكبر.",
+    "increaseHours": "ارفع الساعات المتاحة يومياً.",
+    "reduceArea": "قلّل المساحة المزروعة أو قسّمها إلى مراحل أصغر.",
+    "chooseEfficientMethod": "اختر التنقيط أو طريقة أخرى أكثر كفاءة.",
+    "splitLaterals": "استخدم أنابيب جانبية أقصر أو مناطق أكثر.",
+    "reduceEmitterFlow": "استخدم نقاطات أصغر أو نقاطات أقل لكل نبات.",
+    "increaseEmitterPressure": "اختر نقاطات تحتاج ضغطاً أعلى ضمن نطاق المصنّع.",
+    "useMoreZones": "قسّم الحقل إلى مناطق أكثر ليكون تدفق الرئيسي أقل.",
+    "reduceFlow": "استخدم نقاطات أقل أو قسّم إلى مناطق أكثر.",
+    "increasePipeSize": "استخدم مقاس أنبوب أكبر لتقليل فقد الاحتكاك والضغط.",
+    "askSpecialist": "اسأل مهندس ري أو مورّد مضخات عن مضخة أكبر."
+  },
+  "warnings": {
+    "unknownSoil": "التربة \"{soil}\" غير موجودة في جدول التربة؛ نستخدم قيم التربة الطميية النموذجية.",
+    "suctionLiftHigh": "ارتفاع السحب {value} م، أعلى من حد التحذير 6 م. يلزم مضخة ذاتية التحضير أو غاطسة ومركّب مؤهل.",
+    "salinityHigh": "ملوحة الماء {value} جزء في المليون. اختر محصولاً يتحمّل الملوحة وتحقّق من الغسل وانسداد النقاطات.",
+    "waterTreatment": "الماء السطحي أو المخزّن يحتاج إلى ترشيح وقد يحتاج إلى معالجة معتمدة. اتبع ملصق المنتج وقواعد السلامة لأي مادة كيميائية.",
+    "mainsPressureLow": "ضغط الشبكة ({pressureKpa} كيلوباسكال) أقل من ضغط النقاطات المطلوب ({neededKpa} كيلوباسكال)؛ تم تضمين مضخة معزّزة.",
+    "velocityWarning": "سرعة الماء في الأنبوب {role} هي {value} م/ث، أعلى من حد التصميم 1.5 م/ث."
+  },
+  "filter": {
+    "types": {
+      "disc": "فلتر قرصي",
+      "screen": "فلتر شبكي",
+      "sand": "فلتر رمل"
+    },
+    "ratings": {
+      "disc130": "130 ميكرون",
+      "sand": "فلتر رمل",
+      "screen40": "شبكة 40",
+      "screen30": "شبكة 30"
+    },
+    "reasons": {
+      "sand": "يُستخدم فلتر الرمل لمياه البرك أو القنوات.",
+      "drip": "التنقيط يحتاج فلتراً قرصياً 130 ميكرون أو فلتر شبكي 120 شبكة.",
+      "sprinkler": "الرش يحتاج فلتراً شبكياً لالتقاط الأوساخ.",
+      "surface": "الري السطحي يحتاج فلتراً شبكياً خشناً."
+    },
+    "notes": {
+      "sand": "نظّف فلتر الرمل واغسله عكسياً حسب تعليمات المصنّع.",
+      "drip": "الفلتر الشبكي 120 شبكة بديل للفلتر القرصي 130 ميكرون.",
+      "screen": "نظّف الشبكة بانتظام."
+    }
+  },
+  "layout": {
+    "ariaLabel": "مخطط الري من الأعلى",
+    "legendTitle": "المفتاح",
+    "tableTitle": "كميات المخطط",
+    "legend": {
+      "boundary": "حدود الحقل",
+      "source": "مصدر المياه",
+      "pump": "المضخة",
+      "filter": "الفلتر",
+      "main": "الأنبوب الرئيسي",
+      "submain": "الأنبوب الفرعي",
+      "lateral": "الأنبوب الجانبي",
+      "groupedLateral": "أنابيب جانبية مجمّعة",
+      "zone": "منطقة",
+      "valve": "صمام",
+      "mainValve": "الصمام الرئيسي",
+      "zoneValve": "صمام المنطقة",
+      "gauge": "مقياس الضغط",
+      "airValve": "صمام هواء عند أعلى نقطة",
+      "slopeUp": "سهم الميل: صاعد",
+      "slopeDown": "سهم الميل: هابط",
+      "slopeLevel": "سهم الميل: مستوٍ",
+      "north": "سهم الشمال",
+      "scaleBar": "مقياس الرسم"
+    },
+    "symbols": {
+      "source": "مصدر المياه",
+      "pump": "المضخة",
+      "filter": "الفلتر",
+      "gaugeBefore": "مقياس قبل الفلتر",
+      "gaugeAfter": "مقياس بعد الفلتر",
+      "mainValve": "الصمام الرئيسي",
+      "zoneValve": "صمام المنطقة",
+      "airValve": "صمام الهواء"
+    },
+    "roles": {
+      "main": "رئيسي",
+      "submain": "فرعي",
+      "lateral": "جانبي"
+    },
+    "pipeLabel": "{role}: {diameter} مم",
+    "pipeSizeLabel": "{role}: \u200E{diameter} مم\u200E",
+    "pipeListTitle": "مقاسات الأنابيب في هذا المخطط",
+    "pipeSpec": "أنبوب {material}: خارجي \u200E{outsideDiameterMm} مم\u200E، داخلي \u200E{insideDiameterMm} مم\u200E، {pressureClass}، \u200E{lengthM} م\u200E",
+    "zoneLabel": "منطقة {index}",
+    "slopeLabel": "فرق الارتفاع: {value} م",
+    "northLabel": "الشمال {angle}°",
+    "scaleLabel": "{length} م",
+    "tableHeaders": {
+      "item": "البند",
+      "value": "القيمة"
+    },
+    "table": {
+      "area": "المساحة",
+      "zones": "المناطق",
+      "plants": "النباتات",
+      "emitters": "النقاطات",
+      "pipeLength": "مجموع طول الأنابيب",
+      "valves": "الصمامات",
+      "tees": "الوصلات الثلاثية",
+      "elbows": "الأكواع",
+      "reducers": "المخفضات",
+      "endCaps": "السدادات النهائية",
+      "gauges": "مقاييس الضغط",
+      "airValve": "صمامات الهواء",
+      "filter": "الفلاتر",
+      "pump": "المضخات"
+    }
+  },
+  "bom": {
+    "items": {
+      "pipe": "أنبوب {material} قطر خارجي {outsideDiameterMm} مم (داخلي {insideDiameterMm} مم، {pressureClass})",
+      "tee": "وصلة ثلاثية",
+      "elbow": "كوع",
+      "reducer": "مخفض",
+      "endCap": "سدادة نهاية",
+      "mainValve": "صمام إغلاق رئيسي",
+      "zoneValve": "صمام منطقة",
+      "filter": "فلتر",
+      "gauge": "مقياس ضغط",
+      "airValve": "صمام تصريف هواء عند أعلى نقطة",
+      "pump": "مضخة ومحرك",
+      "emitter": "نقاطات"
+    },
+    "specs": {
+      "pipeTypical": "مقاس أنبوب نموذجي؛ راجع جدول المصنّع. أُضيف 10% وقُرّب إلى لفّات أو قضبان كاملة.",
+      "filterDisc": "فلتر قرصي 130 ميكرون (أو فلتر شبكي 120 شبكة).",
+      "filterSand": "فلتر رمل لمياه البرك أو القنوات.",
+      "filterScreen": "فلتر شبكي يناسب الطريقة.",
+      "gaugePair": "مقياس قبل الفلتر ومقياس بعده.",
+      "pumpMotor": "المحرك الموصى به: {motorKw} كيلوواط."
+    },
+    "headers": {
+      "item": "البند",
+      "quantity": "الكمية",
+      "note": "المواصفة"
+    },
+    "packages": "{packages} × {packageLengthM} م {packageUnit}",
+    "drawingQuantity": "طول المخطط",
+    "purchaseLength": "طول الشراء",
+    "units": {
+      "piece": "قطعة",
+      "m": "م",
+      "coil": "لفة",
+      "bar": "قضيب"
+    }
+  },
+  "cost": {
+    "title": "ورقة تكاليف المزرعة",
+    "description": "استخدم أسعارك وكمياتك ومحصولك. تُحسب المجاميع والتكلفة للوحدة ونقطة التعادل من أرقامك.",
+    "currencyLabel": "العملة",
+    "addItem": "أضف بند تكلفة",
+    "removeItem": "احذف البند",
+    "itemNameLabel": "اسم البند",
+    "categoryLabel": "الفئة",
+    "quantityLabel": "الكمية",
+    "unitLabel": "الوحدة",
+    "unitCostLabel": "التكلفة للوحدة",
+    "categories": {
+      "feed": "علف",
+      "seed": "بذور أو شتلات",
+      "fertilizer": "سماد",
+      "labour": "عمالة",
+      "water": "ماء",
+      "energy": "طاقة",
+      "equipment": "معدات",
+      "other": "أخرى"
+    },
+    "yieldsTitle": "المحصول وسعر البيع",
+    "addYield": "أضف بند محصول",
+    "yieldNameLabel": "اسم المحصول",
+    "yieldQuantityLabel": "الكمية",
+    "yieldUnitLabel": "الوحدة",
+    "pricePerUnitLabel": "السعر للوحدة",
+    "otherCostsLabel": "تكاليف أخرى",
+    "totalCost": "إجمالي التكلفة",
+    "totalYield": "إجمالي المحصول",
+    "totalRevenue": "إجمالي الإيراد",
+    "profit": "الربح",
+    "costPerUnit": "التكلفة لكل وحدة محصول",
+    "breakEvenQuantity": "كمية التعادل",
+    "breakEvenPrice": "سعر التعادل للوحدة",
+    "empty": "أضف بنود التكلفة والمحصول المتوقع لرؤية المجاميع ونقطة التعادل.",
+    "errors": {
+      "invalid": "تأكد من أن الكميات والأسعار صفر أو أكثر."
+    }
+  },
+  "plan": {
+    "title": "مخطط مشاريع المزرعة الأخرى",
+    "description": "للدفيئات والزراعة المائية والدواجن والبساتين والمحاصيل والمواشي. يسأل المساعد أسئلة تناسب مشروعك ثم تنتقل إلى دليل عادي.",
+    "typeLabel": "نوع المشروع",
+    "types": {
+      "greenhouse": "دفيئة",
+      "hydroponics": "زراعة مائية",
+      "poultry": "دواجن",
+      "orchard": "بستان",
+      "crops": "محاصيل حقلية",
+      "livestock": "مواشي",
+      "irrigation": "ري"
+    },
+    "getQuestions": "احصل على أسئلة التخطيط",
+    "loading": "جارٍ تحضير الأسئلة…",
+    "error": "لم نتمكن من إعداد أسئلة التخطيط. حاول مرة أخرى.",
+    "summaryTitle": "ملخص التخطيط",
+    "questionsTitle": "أسئلة للإجابة عنها",
+    "whyLabel": "لماذا تهم",
+    "howToFindLabel": "كيف تعرف ذلك",
+    "numbersTitle": "أرقام يجب البحث عنها",
+    "safetyTitle": "ملاحظات السلامة"
+  }
+}
diff --git a/projects/sanad/product/messages/en/farm.json b/projects/sanad/product/messages/en/farm.json
new file mode 100644
index 0000000..c979324
--- /dev/null
+++ b/projects/sanad/product/messages/en/farm.json
@@ -0,0 +1,581 @@
+{
+  "title": "Farm planner and irrigation design",
+  "eyebrow": "Agriculture",
+  "intro": "Describe your land and water in plain words. The app calculates the design, draws the layout and lists the materials. Numbers come from tested formulas, not from the AI.",
+  "openFarmPage": "Open the farm planner page",
+  "backToProject": "Back to project",
+  "editAnswers": "Change answers",
+  "recalculate": "Recalculate design",
+  "saving": "Saving and calculating…",
+  "saveError": "We could not save the design. Check the numbers and try again.",
+  "loadError": "We could not load the design. Please try again.",
+  "wizard": {
+    "stepProgress": "Step {current} of {total}",
+    "progressLabel": "Farm planning progress",
+    "iDoNotKnow": "I do not know",
+    "unknownNotice": "That is fine. We will use a labelled assumption you can change later.",
+    "howToFind": "How to find out",
+    "back": "Back",
+    "next": "Next",
+    "calculate": "Calculate design",
+    "calculating": "Calculating…",
+    "steps": {
+      "land": {
+        "title": "Land size and shape",
+        "description": "Tell us the field size in square metres, dunums or hectares, or its length and width.",
+        "howToFind": "Measure the sides with a tape measure, or read the area from your land papers. One dunum is 1,000 square metres and one hectare is 10,000 square metres.",
+        "shapeLabel": "Rough shape",
+        "shapes": {
+          "rectangle": "Rectangle",
+          "lShape": "L-shape",
+          "custom": "Other shape (use area)"
+        },
+        "lengthLabel": "Length (m)",
+        "widthLabel": "Width (m)",
+        "areaLabel": "Area (optional)",
+        "areaUnitLabel": "Area unit",
+        "areaUnits": {
+          "m2": "Square metres (m²)",
+          "dunum": "Dunums",
+          "hectare": "Hectares"
+        }
+      },
+      "height": {
+        "title": "Height difference",
+        "description": "How much higher or lower is the field than the water source?",
+        "howToFind": "Check a map, a phone level app or ask the well driller. Enter a positive number when the field is higher than the source and a negative number when it is lower.",
+        "fieldLabel": "Height difference (m)"
+      },
+      "source": {
+        "title": "Water source",
+        "description": "Where does the irrigation water come from?",
+        "howToFind": "Choose the closest match. A deep well, entering a tank, a new grid connection or chemicals follow the safety rules and may need a professional.",
+        "fieldLabel": "Water source",
+        "options": {
+          "well": "Well",
+          "deep_well": "Deep well",
+          "mains": "Mains tap or network",
+          "pond": "Pond",
+          "canal": "Canal or stream",
+          "tank": "Storage tank",
+          "rain": "Rainwater",
+          "other": "Other source"
+        },
+        "tankEntryLabel": "I may need to enter or clean the tank",
+        "tankEntryDescription": "Entering a tank is a confined-space hazard and needs a trained team.",
+        "chemicalsLabel": "I will use pesticides or other farm chemicals",
+        "chemicalsDescription": "Chemical use follows the fixed safety rules and needs protective equipment.",
+        "energyLabel": "Pump power source",
+        "energyOptions": {
+          "unspecified": "Not sure yet",
+          "mains_socket": "Existing mains socket",
+          "grid_connection": "New grid connection",
+          "solar": "Solar",
+          "diesel": "Diesel",
+          "other": "Other"
+        }
+      },
+      "flow": {
+        "title": "Measured water flow",
+        "description": "How much water can the source give per hour?",
+        "howToFind": "Fill a bucket of known size and time how long it takes. Divide litres by seconds and multiply by 3.6 to get cubic metres per hour.",
+        "directLabel": "Available flow (m³/h)",
+        "bucketTitle": "Bucket and stopwatch helper",
+        "bucketVolumeLabel": "Bucket volume (litres)",
+        "bucketTimeLabel": "Fill time (seconds)",
+        "bucketCalculate": "Calculate flow",
+        "bucketResult": "Measured flow: {flow} m³/h"
+      },
+      "pressure": {
+        "title": "Pressure or water depth",
+        "description": "Tell us the pressure at the source or the depth to the water.",
+        "howToFind": "Read a pressure gauge at the outlet, or ask the pump supplier for the pressure. For a well, lower a rope with a weight and measure the wet length to find the depth to water.",
+        "pressureLabel": "Pressure at source (bar, optional)",
+        "depthLabel": "Depth to water (m, optional)"
+      },
+      "quality": {
+        "title": "Water quality",
+        "description": "Is the water clean, salty or unknown?",
+        "howToFind": "Look at the water and ask your local extension office or a lab if you suspect salt. A simple electrical conductivity meter can help.",
+        "fieldLabel": "Water quality",
+        "options": {
+          "good": "Good, clean water",
+          "unknown": "I do not know",
+          "salty": "Salty or brackish",
+          "other": "Other problem"
+        },
+        "salinityLabel": "Salinity (ppm, optional)"
+      },
+      "crop": {
+        "title": "Crop and spacing",
+        "description": "What will you grow, and how far apart are the plants and rows?",
+        "howToFind": "Read the seed or seedling label, or ask your local extension office for plant spacing and row spacing.",
+        "cropLabel": "Crop",
+        "cropPlaceholder": "Choose a crop",
+        "spacingLabel": "Plant spacing (m)",
+        "rowSpacingLabel": "Row spacing (m)",
+        "emittersLabel": "Emitters per plant",
+        "sourceNote": "Crop coefficients are from FAO Irrigation and Drainage Paper 56. Spacing is a typical value you can change."
+      },
+      "soil": {
+        "title": "Soil",
+        "description": "What kind of soil is in the field?",
+        "howToFind": "Take a handful of moist soil and squeeze it. If it crumbles easily it is loam; if it feels gritty it is sandy; if it sticks into a ribbon it has more clay.",
+        "soilLabel": "Soil texture"
+      },
+      "method": {
+        "title": "Irrigation method",
+        "description": "Drip saves the most water, sprinklers suit field crops, and surface irrigation suits flat fields with plenty of water.",
+        "howToFind": "Use our recommendation below, which is based on the crop, soil and water, or choose a method yourself.",
+        "recommendationLabel": "Recommended method",
+        "recommendationReasons": {
+          "treeDrip": "Drip puts water at the roots of trees and vines and wastes little water.",
+          "vegetableDrip": "Drip keeps vegetable leaves drier and uses water efficiently.",
+          "fieldSprinkler": "Sprinklers cover field and forage crops evenly.",
+          "defaultDrip": "Drip is a reliable low-waste choice for most small farms."
+        },
+        "methodLabel": "Method",
+        "options": {
+          "auto": "Use the recommendation",
+          "drip": "Drip",
+          "sprinkler": "Sprinkler",
+          "surface": "Surface or furrow"
+        },
+        "emitterFlowLabel": "Emitter flow (L/h)",
+        "pressureNeededLabel": "Pressure needed at emitters (kPa)"
+      },
+      "hours": {
+        "title": "Available hours per day",
+        "description": "How many hours each day can the water and electricity run?",
+        "howToFind": "Check your pump schedule, electricity supply and how many hours someone can watch the irrigation. Enter a number up to 24.",
+        "fieldLabel": "Hours per day"
+      },
+      "eto": {
+        "title": "Local evapotranspiration (ETo)",
+        "description": "ETo is how much water the weather draws from a reference crop each day.",
+        "howToFind": "Type your local ETo from a weather station or extension service. If you do not know it, choose a labelled assumption.",
+        "choiceLabel": "Where your ETo comes from",
+        "options": {
+          "hot_dry": "Hot dry summer — 7 mm/day",
+          "mild": "Mild weather — 5 mm/day",
+          "cool": "Cool weather — 4 mm/day",
+          "typed": "I have a local value"
+        },
+        "typedLabel": "Local ETo (mm/day)"
+      }
+    }
+  },
+  "inputSources": {
+    "title": "Inputs and where they come from",
+    "sourceColumn": "Where it comes from",
+    "measured": "Measured or entered by you",
+    "assumed": "Assumed — change it if you know better",
+    "typical": "Typical value from the data table"
+  },
+  "formulaInputs": {
+    "etoMmPerDay": "ETo",
+    "kc": "Kc",
+    "etcMm": "ETc",
+    "efficiency": "Efficiency",
+    "grossMm": "Gross water",
+    "areaM2": "Area",
+    "plants": "Plants",
+    "emittersPerPlant": "Emitters per plant",
+    "emitterCount": "Emitters",
+    "emitterFlowLph": "Emitter flow",
+    "totalFlowM3h": "Total flow",
+    "availableFlowM3h": "Available flow",
+    "zoneCount": "Zones",
+    "dailyVolumeM3": "Daily volume",
+    "reserveDays": "Reserve days",
+    "continuousSupplyM3PerDay": "Continuous supply",
+    "lengthM": "Length",
+    "flowM3h": "Flow",
+    "diameterMm": "Inside diameter",
+    "c": "Hazen-Williams C",
+    "F": "Christiansen F",
+    "outlets": "Outlets",
+    "m": "Exponent m",
+    "heightDifferenceM": "Height difference",
+    "suctionLiftM": "Suction lift",
+    "mainFrictionM": "Main friction",
+    "submainFrictionM": "Submain friction",
+    "fittingsFactor": "Fittings factor",
+    "filterLossM": "Filter loss",
+    "emitterPressureHeadM": "Emitter pressure head",
+    "headM": "Total head",
+    "hydraulicKw": "Hydraulic power",
+    "shaftPowerKw": "Shaft power",
+    "safetyFactor": "Safety factor"
+  },
+  "units": {
+    "dunum": "dunum"
+  },
+  "assumptions": {
+    "landArea": "Land area",
+    "landLength": "Land length",
+    "landWidth": "Land width",
+    "heightDifference": "Height difference",
+    "waterSource": "Water source",
+    "availableFlow": "Available flow",
+    "suctionLift": "Suction lift",
+    "waterQuality": "Water quality",
+    "crop": "Crop",
+    "kc": "Crop coefficient (Kc)",
+    "spacing": "Plant spacing",
+    "rowSpacing": "Row spacing",
+    "soil": "Soil",
+    "infiltration": "Soil infiltration (typical)",
+    "availableWater": "Available water (typical)",
+    "method": "Irrigation method",
+    "efficiency": "Irrigation efficiency",
+    "emitterFlow": "Emitter flow",
+    "emittersPerPlant": "Emitters per plant",
+    "emitterPressure": "Pressure needed at emitters",
+    "hoursAvailable": "Hours available per day",
+    "eto": "ETo",
+    "reserveDays": "Storage reserve days",
+    "continuousSupply": "Continuous supply",
+    "filterLoss": "Filter loss",
+    "pumpEfficiency": "Pump efficiency",
+    "mainLength": "Main pipe length"
+  },
+  "result": {
+    "title": "Calculated irrigation design",
+    "preliminaryNotice": "Preliminary design. Have it checked by an irrigation engineer before you buy or build",
+    "summaryTitle": "Design summary",
+    "formulasTitle": "How each number was calculated",
+    "formulasIntro": "Every value comes from these formulas and the inputs above.",
+    "warningsTitle": "Warnings to check",
+    "errorsTitle": "This design cannot be completed yet",
+    "errorsIntro": "The blocking number and what you can change are shown below.",
+    "blockingValue": "Blocking value",
+    "limit": "Limit",
+    "whatToChange": "What you can change",
+    "layoutTitle": "Layout drawing from above",
+    "bomTitle": "Materials list",
+    "bomIntro": "Pipes include 10% extra and are rounded up to whole coils or bars.",
+    "startGuide": "Create the step-by-step guide",
+    "startingGuide": "Starting the guide…",
+    "openGuide": "Open the guide",
+    "guideError": "We could not start the guide. Check the safety section and try again.",
+    "safetyNote": "This plan mentions a deep well, a tank entry, a grid connection or chemicals. The project safety check follows the fixed safety rules; read it before work.",
+    "print": "Print design",
+    "designVersion": "Version {version}",
+    "designSaved": "Design saved",
+    "inputsTitle": "Formula inputs",
+    "valueLabel": "Value",
+    "summary": {
+      "area": "Land area",
+      "crop": "Crop",
+      "method": "Method",
+      "dailyWater": "Water needed each day",
+      "etc": "Crop water use (ETc)",
+      "gross": "Water to apply (gross)",
+      "plants": "Plants",
+      "emitters": "Emitters",
+      "emitterFlow": "Emitter flow",
+      "totalFlow": "Total emitter flow",
+      "zones": "Zones",
+      "zoneFlow": "Flow per zone",
+      "hoursPerZone": "Hours per zone",
+      "hoursTotal": "Total hours all zones",
+      "hoursAvailable": "Hours available",
+      "storage": "Storage tank volume",
+      "mainPipe": "Main pipe",
+      "submainPipe": "Submain pipe",
+      "lateralPipe": "Lateral pipe",
+      "pump": "Pump motor",
+      "filter": "Filter"
+    }
+  },
+  "formulaWords": {
+    "etc": "Crop water use (ETc) equals ETo multiplied by the crop coefficient Kc.",
+    "grossWater": "Gross water equals ETc divided by the irrigation efficiency.",
+    "dailyVolume": "Daily water volume equals gross depth in millimetres multiplied by area in square metres, divided by 1,000.",
+    "emitterCount": "Number of emitters equals number of plants multiplied by emitters per plant.",
+    "totalFlow": "Total emitter flow equals emitter count multiplied by emitter flow, divided by 1,000.",
+    "zones": "Zones equal total emitter flow divided by available flow, rounded up.",
+    "hours": "Total operating hours equal daily volume divided by the flow of the busiest zone.",
+    "storage": "Storage volume equals daily volume multiplied by reserve days, less continuous supply during those days.",
+    "hazenWilliams": "Head loss uses Hazen-Williams: 10.67 × length × flow^1.852 ÷ (C^1.852 × diameter^4.8704).",
+    "hazenWilliamsMain": "Main head loss uses Hazen-Williams: 10.67 × length × flow^1.852 ÷ (C^1.852 × diameter^4.8704).",
+    "hazenWilliamsSubmain": "Submain head loss uses Hazen-Williams: 10.67 × length × flow^1.852 ÷ (C^1.852 × diameter^4.8704).",
+    "hazenWilliamsLateral": "Lateral head loss uses Hazen-Williams multiplied by the Christiansen factor for many outlets.",
+    "christiansen": "Christiansen factor F = 1/(m+1) + 1/(2n) + sqrt(m-1)/(6n²), with m = 1.852.",
+    "velocity": "Velocity equals flow divided by pipe cross-section area. Design range is 0.6 to 1.5 m/s; above 2.0 m/s is refused.",
+    "velocityMain": "Main velocity equals flow divided by pipe cross-section area. Design range is 0.6 to 1.5 m/s; above 2.0 m/s is refused.",
+    "velocitySubmain": "Submain velocity equals flow divided by pipe cross-section area. Design range is 0.6 to 1.5 m/s; above 2.0 m/s is refused.",
+    "velocityLateral": "Lateral velocity equals flow divided by pipe cross-section area. Design range is 0.6 to 1.5 m/s; above 2.0 m/s is refused.",
+    "totalHead": "Total head equals height difference + suction lift + (main loss + submain loss) × 1.10 for fittings + filter loss + pressure needed at emitters.",
+    "pumpHydraulic": "Hydraulic power equals 1,000 × 9.80665 × flow in m³/s × head in metres ÷ 1,000.",
+    "pumpShaft": "Shaft power equals hydraulic power divided by pump efficiency.",
+    "pumpMotor": "Recommended motor is the next standard size above shaft power × 1.2."
+  },
+  "errors": {
+    "invalidInput": "No design inputs were received. Describe the land, water and crop to calculate a design.",
+    "tooManyCorners": "A boundary can have up to 8 corners. Simplify the shape or enter its area and rough shape.",
+    "invalidLandSides": "The side lengths do not close into a rectangle or L-shape. Enter valid closed sides, length and width, or area.",
+    "invalidArea": "Land size is missing or invalid. Enter positive length and width, a positive area, or 3 to 8 boundary corners.",
+    "areaTooLarge": "This land area is too large for the planner.",
+    "invalidFlow": "Available water flow is missing or must be greater than 0 m³/h.",
+    "invalidSuctionLift": "Suction lift depth cannot be negative.",
+    "invalidContinuousSupply": "Continuous supply cannot be negative.",
+    "missingCrop": "Choose a crop or provide its crop coefficient and spacing.",
+    "unknownCrop": "The crop is not in the crop table. Choose a listed crop or enter a custom Kc and spacing.",
+    "invalidKc": "The crop coefficient Kc must be between 0 and 2.5.",
+    "invalidSpacing": "Spacing must be greater than 0 metres.",
+    "invalidMethod": "Choose drip, sprinkler, surface, or leave the method to the recommendation.",
+    "invalidEfficiency": "Irrigation efficiency must be between 0 and 1 (or 0 and 100 percent).",
+    "invalidEmitterFlow": "Emitter flow must be greater than 0 litres per hour.",
+    "invalidEmittersPerPlant": "Emitters per plant must be greater than 0.",
+    "invalidPressure": "Pressure needed at the emitters must be greater than 0 kPa.",
+    "invalidHours": "Available hours per day must be greater than 0 and no more than 24.",
+    "invalidEto": "Local ETo must be greater than 0 and no more than 30 mm per day.",
+    "invalidReserveDays": "Storage reserve days cannot be negative.",
+    "invalidFilterLoss": "Filter loss cannot be negative.",
+    "invalidPumpEfficiency": "Pump efficiency must be between 0 and 1 (or 0 and 100 percent).",
+    "invalidMainLength": "Main pipe length cannot be negative.",
+    "invalidCropWater": "The crop water requirement could not be calculated from the given ETo, Kc and area.",
+    "hoursExceeded": "The water needed ({dailyVolumeM3} m³/day) needs {hoursNeeded} hours with {zones} zone(s), more than the {hoursAvailable} hours available per day. Increase daily hours to at least {hoursNeeded}, reduce the planted area, or choose a more efficient method.",
+    "noLateralPipe": "No listed pipe keeps the lateral velocity and loss within limits for {flowM3h} m³/h over {lengthM} m. Split laterals, reduce emitter flow, or ask for a higher emitter pressure.",
+    "noMainPipe": "No listed pipe keeps the main velocity at or below 1.5 m/s and main loss at or below 10% of total head for {flowM3h} m³/h over {lengthM} m. Use more zones, reduce the flow, or use a larger pipe from the maker's table.",
+    "nonPositiveHead": "The total head is zero or negative. Check the height difference and suction lift.",
+    "noMotorSize": "The calculated shaft power × 1.2 is above the largest listed motor (22 kW). Increase pipe sizes to reduce head, or ask a specialist for a larger pump.",
+    "noSoilData": "No soil data is available.",
+    "tooManyZones": "The available flow ({availableFlowM3h} m³/h) is too small for this field: it would need {zones} zones (maximum 500). Increase the flow to at least {minFlowM3h} m³/h or split the field into smaller parts.",
+    "tooManyLaterals": "This field needs {laterals} laterals (maximum 20,000). Increase the row spacing or split the field into smaller parts."
+  },
+  "suggestions": {
+    "checkInputs": "Check the numbers and units.",
+    "increaseFlow": "Increase the available water flow or use a larger supply.",
+    "useAreaShape": "Enter the area and choose a rough shape instead.",
+    "checkSides": "Check that the side lengths close the shape.",
+    "enterDimensions": "Measure the length and width, or read the area from your land papers.",
+    "splitField": "Split the field into smaller parts.",
+    "measureFlow": "Measure the flow with the bucket and stopwatch helper.",
+    "checkFlow": "Check that the water source can give a positive flow.",
+    "checkDepth": "Measure the depth to water again or enter zero if there is no suction lift.",
+    "chooseCrop": "Choose a crop from the list or enter its Kc and spacing.",
+    "checkSpacing": "Measure the distance between plants and between rows.",
+    "chooseMethod": "Choose drip, sprinkler, surface, or use the recommendation.",
+    "checkEmitter": "Check the emitter flow and number of emitters per plant.",
+    "checkHours": "Enter the hours per day between 0 and 24.",
+    "checkEto": "Enter a local ETo between 0 and 30 mm/day, or choose an assumption.",
+    "checkReserve": "Enter zero or more reserve days.",
+    "checkHeights": "Check whether the field is higher or lower than the water source and measure the suction lift.",
+    "checkPipeTable": "Use a larger listed pipe or ask a supplier for a larger size.",
+    "increaseHours": "Increase the available hours per day.",
+    "reduceArea": "Reduce the planted area or split it into smaller stages.",
+    "chooseEfficientMethod": "Choose drip or another more efficient method.",
+    "splitLaterals": "Use shorter laterals or more zones.",
+    "reduceEmitterFlow": "Use smaller emitters or fewer emitters per plant.",
+    "increaseEmitterPressure": "Choose emitters that need more pressure (within the maker's range).",
+    "useMoreZones": "Split the field into more zones so the main carries less flow.",
+    "reduceFlow": "Use fewer emitters or split into more zones.",
+    "increasePipeSize": "Use a larger pipe size to reduce friction loss and head.",
+    "askSpecialist": "Ask an irrigation engineer or pump supplier for a larger pump."
+  },
+  "warnings": {
+    "unknownSoil": "Soil \"{soil}\" is not in the soil table; using loam typical values.",
+    "suctionLiftHigh": "Suction lift is {value} m, above the 6 m warning limit. A self-priming or submersible pump and a qualified installer are needed.",
+    "salinityHigh": "Water salinity is {value} ppm. Choose a salt-tolerant crop and check leaching and emitter clogging.",
+    "waterTreatment": "Surface or stored water needs filtration and may need approved treatment. Follow the product label and safety rules for any chemical.",
+    "mainsPressureLow": "The mains pressure ({pressureKpa} kPa) is lower than the emitter pressure ({neededKpa} kPa); a booster pump is included.",
+    "velocityWarning": "Velocity in the {role} pipe is {value} m/s, above the 1.5 m/s design limit."
+  },
+  "filter": {
+    "types": {
+      "disc": "Disc filter",
+      "screen": "Screen filter",
+      "sand": "Sand filter"
+    },
+    "ratings": {
+      "disc130": "130 micron",
+      "sand": "Sand filter",
+      "screen40": "40 mesh",
+      "screen30": "30 mesh"
+    },
+    "reasons": {
+      "sand": "A sand filter is used for pond or canal water.",
+      "drip": "Drip needs a 130 micron disc filter or a 120 mesh screen filter.",
+      "sprinkler": "Sprinklers need a screen filter to catch debris.",
+      "surface": "Surface irrigation needs a coarse screen filter."
+    },
+    "notes": {
+      "sand": "Clean and backflush the sand filter as the maker instructs.",
+      "drip": "A 120 mesh screen filter is an alternative to the 130 micron disc filter.",
+      "screen": "Clean the screen regularly."
+    }
+  },
+  "layout": {
+    "ariaLabel": "Irrigation layout drawing from above",
+    "legendTitle": "Legend",
+    "tableTitle": "Drawing quantities",
+    "legend": {
+      "boundary": "Field boundary",
+      "source": "Water source",
+      "pump": "Pump",
+      "filter": "Filter",
+      "main": "Main pipe",
+      "submain": "Submain",
+      "lateral": "Lateral",
+      "groupedLateral": "Grouped laterals",
+      "zone": "Zone",
+      "valve": "Valve",
+      "mainValve": "Main valve",
+      "zoneValve": "Zone valve",
+      "gauge": "Pressure gauge",
+      "airValve": "Air valve at high point",
+      "slopeUp": "Slope arrow: uphill",
+      "slopeDown": "Slope arrow: downhill",
+      "slopeLevel": "Slope arrow: level",
+      "north": "North arrow",
+      "scaleBar": "Scale bar"
+    },
+    "symbols": {
+      "source": "Water source",
+      "pump": "Pump",
+      "filter": "Filter",
+      "gaugeBefore": "Gauge before filter",
+      "gaugeAfter": "Gauge after filter",
+      "mainValve": "Main valve",
+      "zoneValve": "Zone valve",
+      "airValve": "Air valve"
+    },
+    "roles": {
+      "main": "Main",
+      "submain": "Submain",
+      "lateral": "Lateral"
+    },
+    "pipeLabel": "{role}: {diameter} mm",
+    "pipeSizeLabel": "{role}: {diameter} mm",
+    "pipeListTitle": "Pipe sizes in this drawing",
+    "pipeSpec": "{material} pipe: outside {outsideDiameterMm} mm, inside {insideDiameterMm} mm, {pressureClass}, {lengthM} m",
+    "zoneLabel": "Zone {index}",
+    "slopeLabel": "Height difference: {value} m",
+    "northLabel": "North {angle}°",
+    "scaleLabel": "{length} m",
+    "tableHeaders": {
+      "item": "Item",
+      "value": "Value"
+    },
+    "table": {
+      "area": "Area",
+      "zones": "Zones",
+      "plants": "Plants",
+      "emitters": "Emitters",
+      "pipeLength": "Total pipe length",
+      "valves": "Valves",
+      "tees": "Tees",
+      "elbows": "Elbows",
+      "reducers": "Reducers",
+      "endCaps": "End caps",
+      "gauges": "Pressure gauges",
+      "airValve": "Air valves",
+      "filter": "Filters",
+      "pump": "Pumps"
+    }
+  },
+  "bom": {
+    "items": {
+      "pipe": "Pipe {material} OD {outsideDiameterMm} mm (ID {insideDiameterMm} mm, {pressureClass})",
+      "tee": "Tee fitting",
+      "elbow": "Elbow fitting",
+      "reducer": "Reducer fitting",
+      "endCap": "End cap",
+      "mainValve": "Main shut-off valve",
+      "zoneValve": "Zone valve",
+      "filter": "Filter",
+      "gauge": "Pressure gauge",
+      "airValve": "Air release valve at high point",
+      "pump": "Pump and motor",
+      "emitter": "Emitters"
+    },
+    "specs": {
+      "pipeTypical": "Typical pipe size; check the maker's table. Extra 10% included and rounded up to whole coils or bars.",
+      "filterDisc": "130 micron disc filter (or 120 mesh screen filter).",
+      "filterSand": "Sand filter for pond or canal water.",
+      "filterScreen": "Screen filter suited to the method.",
+      "gaugePair": "One gauge before the filter and one after it.",
+      "pumpMotor": "Recommended motor: {motorKw} kW."
+    },
+    "headers": {
+      "item": "Item",
+      "quantity": "Quantity",
+      "note": "Specification"
+    },
+    "packages": "{packages} × {packageLengthM} m {packageUnit}",
+    "drawingQuantity": "Drawing length",
+    "purchaseLength": "Purchase length",
+    "units": {
+      "piece": "pcs",
+      "m": "m",
+      "coil": "coil",
+      "bar": "bar"
+    }
+  },
+  "cost": {
+    "title": "Farm cost sheet",
+    "description": "Use your own prices, quantities and yields. Totals, cost per unit and break-even are calculated from your numbers.",
+    "currencyLabel": "Currency",
+    "addItem": "Add cost line",
+    "removeItem": "Remove line",
+    "itemNameLabel": "Item name",
+    "categoryLabel": "Category",
+    "quantityLabel": "Quantity",
+    "unitLabel": "Unit",
+    "unitCostLabel": "Cost per unit",
+    "categories": {
+      "feed": "Feed",
+      "seed": "Seed or seedlings",
+      "fertilizer": "Fertilizer",
+      "labour": "Labour",
+      "water": "Water",
+      "energy": "Energy",
+      "equipment": "Equipment",
+      "other": "Other"
+    },
+    "yieldsTitle": "Yield and selling price",
+    "addYield": "Add yield line",
+    "yieldNameLabel": "Yield name",
+    "yieldQuantityLabel": "Quantity",
+    "yieldUnitLabel": "Unit",
+    "pricePerUnitLabel": "Price per unit",
+    "otherCostsLabel": "Other costs",
+    "totalCost": "Total cost",
+    "totalYield": "Total yield",
+    "totalRevenue": "Total revenue",
+    "profit": "Profit",
+    "costPerUnit": "Cost per unit of yield",
+    "breakEvenQuantity": "Break-even quantity",
+    "breakEvenPrice": "Break-even price per unit",
+    "empty": "Add your own cost lines and expected yield to see totals and break-even.",
+    "errors": {
+      "invalid": "Check that quantities and prices are zero or more."
+    }
+  },
+  "plan": {
+    "title": "Other farm project planner",
+    "description": "For greenhouses, hydroponics, poultry, orchards, crops or livestock. The assistant asks questions suited to your project, then you continue to a normal guide.",
+    "typeLabel": "Project type",
+    "types": {
+      "greenhouse": "Greenhouse",
+      "hydroponics": "Hydroponics",
+      "poultry": "Poultry",
+      "orchard": "Orchard",
+      "crops": "Field crops",
+      "livestock": "Livestock",
+      "irrigation": "Irrigation"
+    },
+    "getQuestions": "Get planning questions",
+    "loading": "Preparing questions…",
+    "error": "We could not make planning questions. Please try again.",
+    "summaryTitle": "Planning summary",
+    "questionsTitle": "Questions to answer",
+    "whyLabel": "Why it matters",
+    "howToFindLabel": "How to find out",
+    "numbersTitle": "Numbers to look up",
+    "safetyTitle": "Safety notes"
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/farm/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/farm/page.tsx
new file mode 100644
index 0000000..40b672b
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/farm/page.tsx
@@ -0,0 +1,81 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader, Section } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { isAppError } from '@/lib/errors';
+import { FarmCostSheet } from '@/modules/farm/components/FarmCostSheet';
+import { FarmPlanPanel } from '@/modules/farm/components/FarmPlanPanel';
+import { FarmPlanner } from '@/modules/farm/components/FarmPlanner';
+import { getFarmDesign } from '@/modules/farm/service';
+import { getGuideState } from '@/modules/guides/service';
+import { getProject } from '@/modules/projects/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type FarmPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+};
+
+export default async function FarmPage({ params }: FarmPageProps) {
+  const { locale, id } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const t = await getTranslations('farm');
+
+  let project;
+  let design;
+  try {
+    [project, design] = await Promise.all([
+      getProject(user.id, id),
+      getFarmDesign(id, { userId: user.id }),
+    ]);
+  } catch (error) {
+    if (isAppError(error) && error.code === 'not_found') {
+      notFound();
+    }
+    throw error;
+  }
+  const guideState = await getGuideState(user.id, id).catch(() => ({
+    guide: null,
+    activeGuide: null,
+    latest: null,
+    guides: [],
+  }));
+  const activeGuide = guideState.activeGuide
+    ? {
+        id: guideState.activeGuide.id,
+        version: guideState.activeGuide.version,
+      }
+    : null;
+
+  return (
+    <div className="flex flex-col gap-8" data-testid="farm-page">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={project.title}
+        backHref={`/projects/${project.id}`}
+        backLabel={t('backToProject')}
+      />
+
+      <Section id="farm-planner" title={t('title')} description={t('intro')}>
+        <FarmPlanner
+          projectId={project.id}
+          locale={pageLocale}
+          initialDesign={design}
+          activeGuide={activeGuide}
+        />
+      </Section>
+
+      <FarmCostSheet locale={pageLocale} />
+
+      <FarmPlanPanel projectId={project.id} locale={pageLocale} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
index 6f68311..cb5f7e6 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
@@ -48,7 +48,7 @@ const FILLED_SECTIONS = {
   guide: false, // task 15-workspace
   assistant: false, // task 17-live-assistant
   record: false, // task 18-records-memory
-  farm: false, // task 19-irrigation
+  farm: true, // task 19-irrigation
 } as const;
 
 type ProjectPageProps = {
@@ -93,7 +93,14 @@ export default async function ProjectPage({ params }: ProjectPageProps) {
   const expertEnabled =
     NAV_ITEMS.find((item) => item.key === 'expert')?.enabled === true;
 
-  const anySectionFilled = Object.values(FILLED_SECTIONS).some(Boolean);
+  const anySectionFilled =
+    FILLED_SECTIONS.identification ||
+    FILLED_SECTIONS.documents ||
+    FILLED_SECTIONS.safety ||
+    FILLED_SECTIONS.guide ||
+    FILLED_SECTIONS.assistant ||
+    FILLED_SECTIONS.record ||
+    (isAgriculture && FILLED_SECTIONS.farm);
   const statusTone = PROJECT_STATUS_TONES[project.status];
 
   return (
diff --git a/projects/sanad/product/src/app/api/farm/calculate/route.ts b/projects/sanad/product/src/app/api/farm/calculate/route.ts
new file mode 100644
index 0000000..69f4d1b
--- /dev/null
+++ b/projects/sanad/product/src/app/api/farm/calculate/route.ts
@@ -0,0 +1,26 @@
+import 'server-only';
+import { calculateDesign } from '@/modules/farm/service';
+import { farmCalculateBodySchema } from '@/modules/farm/types';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null && !Array.isArray(value);
+}
+
+export const POST = apiRoute(
+  { auth: 'user', body: farmCalculateBodySchema },
+  async ({ body }) => {
+    const raw =
+      isRecord(body) &&
+      isRecord(body.inputs) &&
+      !('land' in body) &&
+      !('lengthM' in body) &&
+      !('waterSource' in body) &&
+      !('cropId' in body)
+        ? body.inputs
+        : body;
+    return calculateDesign(raw);
+  },
+);
diff --git a/projects/sanad/product/src/app/api/projects/[id]/farm-design/route.ts b/projects/sanad/product/src/app/api/projects/[id]/farm-design/route.ts
new file mode 100644
index 0000000..4ac2a03
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/farm-design/route.ts
@@ -0,0 +1,54 @@
+import 'server-only';
+import { getDb } from '@/db/client';
+import { AppError } from '@/lib/errors';
+import {
+  getFarmDesign,
+  saveFarmDesign,
+} from '@/modules/farm/service';
+import {
+  farmDesignPutBodySchema,
+} from '@/modules/farm/types';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+function requireProjectId(params: Record<string, string>): string {
+  const id = params.id?.trim();
+  if (!id) {
+    throw new AppError('not_found', 404);
+  }
+  return id;
+}
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null && !Array.isArray(value);
+}
+
+export const GET = apiRoute(
+  { auth: 'user' },
+  async ({ user, params }) => {
+    const db = await getDb();
+    const design = await getFarmDesign(requireProjectId(params), {
+      db,
+      userId: user.id,
+    });
+    return { design };
+  },
+);
+
+export const PUT = apiRoute(
+  { auth: 'user', body: farmDesignPutBodySchema },
+  async ({ user, params, body }) => {
+    const db = await getDb();
+    const projectId = requireProjectId(params);
+    const rawInputs =
+      isRecord(body) && isRecord(body.inputs) ? body.inputs : body;
+    const design = await saveFarmDesign(
+      user.id,
+      projectId,
+      rawInputs as Record<string, unknown>,
+      { db },
+    );
+    return { design };
+  },
+);
diff --git a/projects/sanad/product/src/app/api/projects/[id]/farm-plan/route.ts b/projects/sanad/product/src/app/api/projects/[id]/farm-plan/route.ts
new file mode 100644
index 0000000..9fa7dd1
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/farm-plan/route.ts
@@ -0,0 +1,24 @@
+import 'server-only';
+import { getDb } from '@/db/client';
+import { AppError } from '@/lib/errors';
+import { generateFarmPlan } from '@/modules/farm/service';
+import { farmPlanRequestSchema } from '@/modules/farm/types';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+function requireProjectId(params: Record<string, string>): string {
+  const id = params.id?.trim();
+  if (!id) {
+    throw new AppError('not_found', 404);
+  }
+  return id;
+}
+
+export const POST = apiRoute(
+  { auth: 'user', body: farmPlanRequestSchema },
+  async ({ user, params, body }) => {
+    const db = await getDb();
+    return generateFarmPlan(user.id, requireProjectId(params), body, { db });
+  },
+);
diff --git a/projects/sanad/product/src/lib/hydraulics/crop-water.ts b/projects/sanad/product/src/lib/hydraulics/crop-water.ts
new file mode 100644
index 0000000..2c1585d
--- /dev/null
+++ b/projects/sanad/product/src/lib/hydraulics/crop-water.ts
@@ -0,0 +1,102 @@
+// Pure crop water requirement formulas (FAO-56 Kc method).
+// Units: ETo and ETc in mm/day, area in m², gross depth in mm/day, volume in m³/day.
+
+export const METHOD_EFFICIENCY = {
+  drip: 0.9,
+  sprinkler: 0.75,
+  surface: 0.6,
+} as const;
+
+export type IrrigationMethod = keyof typeof METHOD_EFFICIENCY;
+
+export function isIrrigationMethod(value: unknown): value is IrrigationMethod {
+  return (
+    typeof value === 'string' &&
+    Object.prototype.hasOwnProperty.call(METHOD_EFFICIENCY, value)
+  );
+}
+
+export function methodEfficiency(method: string): number {
+  return isIrrigationMethod(method) ? METHOD_EFFICIENCY[method] : Number.NaN;
+}
+
+export function etcMm(etoMmPerDay: number, kc: number): number {
+  if (
+    !Number.isFinite(etoMmPerDay) ||
+    !Number.isFinite(kc) ||
+    etoMmPerDay < 0 ||
+    kc < 0
+  ) {
+    return Number.NaN;
+  }
+  return etoMmPerDay * kc;
+}
+
+export function grossMm(
+  etcInputMm: number,
+  efficiencyOrMethod: number | string,
+): number {
+  const efficiency =
+    typeof efficiencyOrMethod === 'string'
+      ? methodEfficiency(efficiencyOrMethod)
+      : efficiencyOrMethod;
+  if (
+    !Number.isFinite(etcInputMm) ||
+    !Number.isFinite(efficiency) ||
+    etcInputMm < 0 ||
+    efficiency <= 0 ||
+    efficiency > 1
+  ) {
+    return Number.NaN;
+  }
+  return etcInputMm / efficiency;
+}
+
+export function dailyVolumeM3(grossDepthMm: number, areaM2: number): number {
+  if (
+    !Number.isFinite(grossDepthMm) ||
+    !Number.isFinite(areaM2) ||
+    grossDepthMm < 0 ||
+    areaM2 < 0
+  ) {
+    return Number.NaN;
+  }
+  return (grossDepthMm * areaM2) / 1000;
+}
+
+export type CropWaterInput = {
+  etoMmPerDay: number;
+  kc: number;
+  areaM2: number;
+  method?: string;
+  efficiency?: number;
+};
+
+export type CropWaterResult = {
+  etcMm: number;
+  grossMm: number;
+  dailyVolumeM3: number;
+  efficiency: number;
+};
+
+export function cropWaterRequirement(input: CropWaterInput): CropWaterResult {
+  const efficiency =
+    input.efficiency !== undefined
+      ? input.efficiency
+      : input.method !== undefined
+        ? methodEfficiency(input.method)
+        : 1;
+  const etc = etcMm(input.etoMmPerDay, input.kc);
+  const gross = grossMm(etc, efficiency);
+  const daily = dailyVolumeM3(gross, input.areaM2);
+  return {
+    etcMm: etc,
+    grossMm: gross,
+    dailyVolumeM3: daily,
+    efficiency,
+  };
+}
+
+export const cropEvapotranspirationMm = etcMm;
+export const grossIrrigationMm = grossMm;
+export const cropDailyVolumeM3 = dailyVolumeM3;
diff --git a/projects/sanad/product/src/lib/hydraulics/emitters.ts b/projects/sanad/product/src/lib/hydraulics/emitters.ts
new file mode 100644
index 0000000..f9f85a6
--- /dev/null
+++ b/projects/sanad/product/src/lib/hydraulics/emitters.ts
@@ -0,0 +1,163 @@
+// Pure emitter, zoning and operating-hours helpers.
+
+export function numberOfEmitters(
+  plants: number,
+  emittersPerPlant = 1,
+): number {
+  if (
+    !Number.isFinite(plants) ||
+    !Number.isFinite(emittersPerPlant) ||
+    plants < 0 ||
+    emittersPerPlant < 0
+  ) {
+    return Number.NaN;
+  }
+  return Math.round(plants * emittersPerPlant);
+}
+
+export function emitterFlowPerPlantLph(
+  emitterFlowLph: number,
+  emittersPerPlant = 1,
+): number {
+  if (
+    !Number.isFinite(emitterFlowLph) ||
+    !Number.isFinite(emittersPerPlant) ||
+    emitterFlowLph < 0 ||
+    emittersPerPlant < 0
+  ) {
+    return Number.NaN;
+  }
+  return emitterFlowLph * emittersPerPlant;
+}
+
+export function totalEmitterFlowM3h(
+  emitterCount: number,
+  emitterFlowLph: number,
+): number {
+  if (
+    !Number.isFinite(emitterCount) ||
+    !Number.isFinite(emitterFlowLph) ||
+    emitterCount < 0 ||
+    emitterFlowLph < 0
+  ) {
+    return Number.NaN;
+  }
+  return (emitterCount * emitterFlowLph) / 1000;
+}
+
+export function zonesNeeded(
+  neededFlowM3h: number,
+  availableFlowM3h: number,
+): number {
+  if (
+    !Number.isFinite(neededFlowM3h) ||
+    !Number.isFinite(availableFlowM3h) ||
+    neededFlowM3h <= 0 ||
+    availableFlowM3h <= 0
+  ) {
+    return Number.NaN;
+  }
+  return Math.max(1, Math.ceil(neededFlowM3h / availableFlowM3h - 1e-9));
+}
+
+export type HoursResult = {
+  zoneCount: number;
+  flowPerZoneM3h: number;
+  hoursPerZone: number;
+  totalHoursAllZones: number;
+  fitsAvailableHours: boolean;
+};
+
+export function operatingHours(input: {
+  dailyVolumeM3: number;
+  totalEmitterFlowM3h: number;
+  availableFlowM3h: number;
+  availableHoursPerDay: number;
+  zoneCount?: number;
+  zoneFlowsM3h?: readonly number[];
+}): HoursResult {
+  const {
+    dailyVolumeM3,
+    totalEmitterFlowM3h,
+    availableFlowM3h,
+    availableHoursPerDay,
+  } = input;
+  if (
+    !Number.isFinite(dailyVolumeM3) ||
+    !Number.isFinite(totalEmitterFlowM3h) ||
+    !Number.isFinite(availableFlowM3h) ||
+    !Number.isFinite(availableHoursPerDay) ||
+    dailyVolumeM3 < 0 ||
+    totalEmitterFlowM3h <= 0 ||
+    availableFlowM3h <= 0 ||
+    availableHoursPerDay <= 0
+  ) {
+    return {
+      zoneCount: Number.NaN,
+      flowPerZoneM3h: Number.NaN,
+      hoursPerZone: Number.NaN,
+      totalHoursAllZones: Number.NaN,
+      fitsAvailableHours: false,
+    };
+  }
+  const zoneCount =
+    input.zoneCount && Number.isFinite(input.zoneCount) && input.zoneCount >= 1
+      ? Math.max(1, Math.round(input.zoneCount))
+      : zonesNeeded(totalEmitterFlowM3h, availableFlowM3h);
+  const flowPerZoneM3h = totalEmitterFlowM3h / zoneCount;
+  const zoneFlows =
+    input.zoneFlowsM3h && input.zoneFlowsM3h.length === zoneCount
+      ? input.zoneFlowsM3h
+      : null;
+  if (zoneFlows) {
+    const zoneVolumeM3 = dailyVolumeM3 / zoneCount;
+    const zoneHours = zoneFlows.map((flow) =>
+      flow > 0 ? zoneVolumeM3 / flow : Number.POSITIVE_INFINITY,
+    );
+    const totalHoursAllZones = zoneHours.reduce((sum, hours) => sum + hours, 0);
+    const hoursPerZone =
+      zoneHours.length > 0 ? Math.max(...zoneHours) : Number.NaN;
+    return {
+      zoneCount,
+      flowPerZoneM3h,
+      hoursPerZone,
+      totalHoursAllZones,
+      fitsAvailableHours:
+        Number.isFinite(totalHoursAllZones) &&
+        totalHoursAllZones <= availableHoursPerDay + 1e-9,
+    };
+  }
+  const hoursPerZone = dailyVolumeM3 / zoneCount / flowPerZoneM3h;
+  const totalHoursAllZones = hoursPerZone * zoneCount;
+  return {
+    zoneCount,
+    flowPerZoneM3h,
+    hoursPerZone,
+    totalHoursAllZones,
+    fitsAvailableHours: totalHoursAllZones <= availableHoursPerDay + 1e-9,
+  };
+}
+
+export function hoursPerDay(input: {
+  dailyVolumeM3: number;
+  totalEmitterFlowM3h: number;
+  zoneCount: number;
+}): number {
+  if (
+    !Number.isFinite(input.dailyVolumeM3) ||
+    !Number.isFinite(input.totalEmitterFlowM3h) ||
+    !Number.isFinite(input.zoneCount) ||
+    input.dailyVolumeM3 < 0 ||
+    input.totalEmitterFlowM3h <= 0 ||
+    input.zoneCount <= 0
+  ) {
+    return Number.NaN;
+  }
+  const zoneFlow = input.totalEmitterFlowM3h / input.zoneCount;
+  return input.dailyVolumeM3 / zoneFlow;
+}
+
+export const emitterCountForPlants = numberOfEmitters;
+export const emitterFlowTotalM3h = totalEmitterFlowM3h;
+export const zonesRequired = zonesNeeded;
+export const irrigationHours = operatingHours;
diff --git a/projects/sanad/product/src/lib/hydraulics/pipes.ts b/projects/sanad/product/src/lib/hydraulics/pipes.ts
new file mode 100644
index 0000000..9491af1
--- /dev/null
+++ b/projects/sanad/product/src/lib/hydraulics/pipes.ts
@@ -0,0 +1,423 @@
+// Pure Hazen-Williams friction, velocity, Christiansen factor and pipe catalogue helpers.
+// SI units inside: length in m, diameter in m, flow in m³/s, head loss in m.
+import pipesJson from '../../../content/farm/pipes.json';
+import { m3hToM3s } from './units';
+
+export const HAZEN_WILLIAMS_EXPONENT_FLOW = 1.852;
+export const HAZEN_WILLIAMS_EXPONENT_DIAMETER = 4.8704;
+export const HAZEN_WILLIAMS_CONSTANT = 10.67;
+
+export const HAZEN_WILLIAMS_C = {
+  PE: 150,
+  PVC: 150,
+  newSteel: 140,
+  oldSteel: 100,
+  new_steel: 140,
+  old_steel: 100,
+} as const;
+
+export const DESIGN_VELOCITY_MIN_MS = 0.6;
+export const DESIGN_VELOCITY_MAX_MS = 1.5;
+export const REFUSED_VELOCITY_MAX_MS = 2.0;
+
+export type PipeMaterial = 'PE' | 'PVC';
+
+export type PipeCatalogueEntry = {
+  id: string;
+  material: string;
+  outsideDiameterMm: number;
+  insideDiameterMm: number;
+  pressureClass: string;
+  supplyLengthM: number;
+  supplyUnit: string;
+  note: string;
+};
+
+type PipesFile = {
+  source: string;
+  note: string;
+  pipes: PipeCatalogueEntry[];
+};
+
+const PIPES_FILE = pipesJson as unknown as PipesFile;
+
+export const PIPE_CATALOGUE_NOTE = PIPES_FILE.note;
+export const PIPE_CATALOG: readonly PipeCatalogueEntry[] = PIPES_FILE.pipes;
+
+export function listPipes(material?: string): PipeCatalogueEntry[] {
+  if (!material) {
+    return [...PIPE_CATALOG];
+  }
+  const wanted = material.trim().toUpperCase();
+  return PIPE_CATALOG.filter((pipe) => pipe.material.toUpperCase() === wanted);
+}
+
+export function getPipeById(id: string): PipeCatalogueEntry | null {
+  return PIPE_CATALOG.find((pipe) => pipe.id === id) ?? null;
+}
+
+export function getHazenWilliamsC(material?: string, kind?: string): number {
+  if (kind === 'new_steel' || kind === 'newSteel') {
+    return HAZEN_WILLIAMS_C.newSteel;
+  }
+  if (kind === 'old_steel' || kind === 'oldSteel') {
+    return HAZEN_WILLIAMS_C.oldSteel;
+  }
+  const key = (material ?? 'PE').trim().toLowerCase();
+  if (key === 'pvc') {
+    return HAZEN_WILLIAMS_C.PVC;
+  }
+  if (key === 'steel' || key === 'new steel' || key === 'new_steel') {
+    return HAZEN_WILLIAMS_C.newSteel;
+  }
+  if (key === 'old steel' || key === 'old_steel') {
+    return HAZEN_WILLIAMS_C.oldSteel;
+  }
+  return HAZEN_WILLIAMS_C.PE;
+}
+
+export type HazenWilliamsObjectInput = {
+  lengthM: number;
+  c: number;
+  flowM3s?: number;
+  flowM3h?: number;
+  diameterM?: number;
+  diameterMm?: number;
+};
+
+function readNumber(value: unknown): number {
+  if (typeof value === 'number') {
+    return value;
+  }
+  if (typeof value === 'string' && value.trim().length > 0) {
+    const parsed = Number(value);
+    return Number.isFinite(parsed) ? parsed : Number.NaN;
+  }
+  return Number.NaN;
+}
+
+export function hazenWilliamsHeadLoss(lengthM: number, flowM3s: number, diameterM: number, c: number): number;
+export function hazenWilliamsHeadLoss(input: HazenWilliamsObjectInput): number;
+export function hazenWilliamsHeadLoss(
+  lengthOrInput: number | HazenWilliamsObjectInput,
+  flowM3sInput?: number,
+  diameterMInput?: number,
+  cInput?: number,
+): number {
+  let lengthM: number;
+  let flowM3s: number;
+  let diameterM: number;
+  let c: number;
+  if (typeof lengthOrInput === 'number') {
+    lengthM = lengthOrInput;
+    flowM3s = flowM3sInput ?? Number.NaN;
+    diameterM = diameterMInput ?? Number.NaN;
+    c = cInput ?? Number.NaN;
+  } else {
+    if (!lengthOrInput || typeof lengthOrInput !== 'object') {
+      return Number.NaN;
+    }
+    lengthM = readNumber(lengthOrInput.lengthM);
+    flowM3s =
+      lengthOrInput.flowM3s !== undefined
+        ? readNumber(lengthOrInput.flowM3s)
+        : lengthOrInput.flowM3h !== undefined
+          ? m3hToM3s(readNumber(lengthOrInput.flowM3h))
+          : Number.NaN;
+    diameterM =
+      lengthOrInput.diameterM !== undefined
+        ? readNumber(lengthOrInput.diameterM)
+        : lengthOrInput.diameterMm !== undefined
+          ? readNumber(lengthOrInput.diameterMm) / 1000
+          : Number.NaN;
+    c = readNumber(lengthOrInput.c);
+  }
+
+  if (
+    !Number.isFinite(lengthM) ||
+    !Number.isFinite(flowM3s) ||
+    !Number.isFinite(diameterM) ||
+    !Number.isFinite(c) ||
+    lengthM < 0 ||
+    flowM3s < 0 ||
+    diameterM <= 0 ||
+    c <= 0
+  ) {
+    return Number.NaN;
+  }
+  if (lengthM === 0 || flowM3s === 0) {
+    return 0;
+  }
+  return (
+    (HAZEN_WILLIAMS_CONSTANT *
+      lengthM *
+      Math.pow(flowM3s, HAZEN_WILLIAMS_EXPONENT_FLOW)) /
+    (Math.pow(c, HAZEN_WILLIAMS_EXPONENT_FLOW) *
+      Math.pow(diameterM, HAZEN_WILLIAMS_EXPONENT_DIAMETER))
+  );
+}
+
+export const hazenWilliamsLoss = hazenWilliamsHeadLoss;
+export const headLossHazenWilliams = hazenWilliamsHeadLoss;
+
+export function headLossFromM3h(
+  lengthM: number,
+  flowM3h: number,
+  diameterMm: number,
+  c = 150,
+): number {
+  return hazenWilliamsHeadLoss({
+    lengthM,
+    flowM3h,
+    diameterMm,
+    c,
+  });
+}
+
+export function pipeAreaM2(diameterM: number): number {
+  if (!Number.isFinite(diameterM) || diameterM < 0) {
+    return Number.NaN;
+  }
+  return (Math.PI * diameterM * diameterM) / 4;
+}
+
+export type VelocityObjectInput = {
+  flowM3s?: number;
+  flowM3h?: number;
+  diameterM?: number;
+  diameterMm?: number;
+};
+
+export function pipeVelocity(flowM3s: number, diameterM: number): number;
+export function pipeVelocity(input: VelocityObjectInput): number;
+export function pipeVelocity(
+  flowOrInput: number | VelocityObjectInput,
+  diameterInput?: number,
+): number {
+  let flowM3s: number;
+  let diameterM: number;
+  if (typeof flowOrInput === 'number') {
+    flowM3s = flowOrInput;
+    diameterM = diameterInput ?? Number.NaN;
+  } else {
+    if (!flowOrInput || typeof flowOrInput !== 'object') {
+      return Number.NaN;
+    }
+    flowM3s =
+      flowOrInput.flowM3s !== undefined
+        ? readNumber(flowOrInput.flowM3s)
+        : flowOrInput.flowM3h !== undefined
+          ? m3hToM3s(readNumber(flowOrInput.flowM3h))
+          : Number.NaN;
+    diameterM =
+      flowOrInput.diameterM !== undefined
+        ? readNumber(flowOrInput.diameterM)
+        : flowOrInput.diameterMm !== undefined
+          ? readNumber(flowOrInput.diameterMm) / 1000
+          : Number.NaN;
+  }
+  if (
+    !Number.isFinite(flowM3s) ||
+    !Number.isFinite(diameterM) ||
+    flowM3s < 0 ||
+    diameterM <= 0
+  ) {
+    return Number.NaN;
+  }
+  const area = pipeAreaM2(diameterM);
+  return area > 0 ? flowM3s / area : Number.NaN;
+}
+
+export const velocity = pipeVelocity;
+export const flowVelocity = pipeVelocity;
+
+export function velocityFromM3h(flowM3h: number, diameterMm: number): number {
+  return pipeVelocity({
+    flowM3h,
+    diameterMm,
+  });
+}
+
+export type VelocityStatus = 'ok' | 'warning' | 'refused';
+
+export type VelocityAssessment = {
+  velocityMs: number;
+  status: VelocityStatus;
+  ok: boolean;
+  warning: boolean;
+  refused: boolean;
+  belowDesignRange: boolean;
+  messageKey: string;
+};
+
+export function assessVelocity(velocityMs: number): VelocityAssessment {
+  if (!Number.isFinite(velocityMs) || velocityMs < 0) {
+    return {
+      velocityMs,
+      status: 'refused',
+      ok: false,
+      warning: false,
+      refused: true,
+      belowDesignRange: false,
+      messageKey: 'invalidVelocity',
+    };
+  }
+  if (velocityMs > REFUSED_VELOCITY_MAX_MS) {
+    return {
+      velocityMs,
+      status: 'refused',
+      ok: false,
+      warning: false,
+      refused: true,
+      belowDesignRange: false,
+      messageKey: 'velocityRefused',
+    };
+  }
+  if (velocityMs > DESIGN_VELOCITY_MAX_MS) {
+    return {
+      velocityMs,
+      status: 'warning',
+      ok: true,
+      warning: true,
+      refused: false,
+      belowDesignRange: false,
+      messageKey: 'velocityWarning',
+    };
+  }
+  if (velocityMs > 0 && velocityMs < DESIGN_VELOCITY_MIN_MS) {
+    return {
+      velocityMs,
+      status: 'warning',
+      ok: true,
+      warning: true,
+      refused: false,
+      belowDesignRange: true,
+      messageKey: 'velocityLow',
+    };
+  }
+  return {
+    velocityMs,
+    status: 'ok',
+    ok: true,
+    warning: false,
+    refused: false,
+    belowDesignRange: false,
+    messageKey: 'velocityOk',
+  };
+}
+
+export const velocityStatus = assessVelocity;
+export const checkVelocity = assessVelocity;
+
+export const CHRISTIANSEN_M = 1.852;
+
+export function christiansenF(
+  outlets: number,
+  m: number = CHRISTIANSEN_M,
+): number {
+  if (!Number.isFinite(outlets) || outlets <= 0 || !Number.isFinite(m) || m <= 0) {
+    return Number.NaN;
+  }
+  if (outlets === 1) {
+    return 1;
+  }
+  return (
+    1 / (m + 1) +
+    1 / (2 * outlets) +
+    Math.sqrt(m - 1) / (6 * outlets * outlets)
+  );
+}
+
+export const multipleOutletFactor = christiansenF;
+export const fChristiansen = christiansenF;
+
+export type PipeSelectionOptions = {
+  material?: string;
+  maxVelocityMs?: number;
+  headLossLimitM?: number;
+  lengthM?: number;
+  c?: number;
+  multipleOutletFactor?: number;
+  pipes?: readonly PipeCatalogueEntry[];
+};
+
+export type PipeDutySelection = {
+  pipe: PipeCatalogueEntry;
+  velocityMs: number;
+  headLossM: number;
+  fullHeadLossM: number;
+  velocityAssessment: VelocityAssessment;
+};
+
+export function findSmallestPipeForVelocity(
+  flowM3h: number,
+  options: PipeSelectionOptions = {},
+): PipeCatalogueEntry | null {
+  const maxVelocity = options.maxVelocityMs ?? DESIGN_VELOCITY_MAX_MS;
+  const material = options.material?.trim().toUpperCase();
+  const candidates = (options.pipes ?? PIPE_CATALOG)
+    .filter((pipe) => !material || pipe.material.toUpperCase() === material)
+    .filter((pipe) => pipe.insideDiameterMm > 0)
+    .sort((a, b) => a.insideDiameterMm - b.insideDiameterMm);
+
+  for (const pipe of candidates) {
+    const v = velocityFromM3h(flowM3h, pipe.insideDiameterMm);
+    if (Number.isFinite(v) && v <= maxVelocity + 1e-9) {
+      return pipe;
+    }
+  }
+  return null;
+}
+
+export function selectPipeForDuty(
+  flowM3h: number,
+  options: PipeSelectionOptions = {},
+): PipeDutySelection | null {
+  if (!Number.isFinite(flowM3h) || flowM3h <= 0) {
+    return null;
+  }
+  const maxVelocity = options.maxVelocityMs ?? DESIGN_VELOCITY_MAX_MS;
+  const lengthM = options.lengthM ?? 0;
+  const c = options.c ?? getHazenWilliamsC(options.material);
+  const material = options.material?.trim().toUpperCase();
+  const candidates = (options.pipes ?? PIPE_CATALOG)
+    .filter((pipe) => !material || pipe.material.toUpperCase() === material)
+    .filter((pipe) => pipe.insideDiameterMm > 0)
+    .sort((a, b) => a.insideDiameterMm - b.insideDiameterMm);
+
+  for (const pipe of candidates) {
+    const v = velocityFromM3h(flowM3h, pipe.insideDiameterMm);
+    if (!Number.isFinite(v) || v > maxVelocity + 1e-9) {
+      continue;
+    }
+    const fullHeadLossM = headLossFromM3h(
+      lengthM,
+      flowM3h,
+      pipe.insideDiameterMm,
+      c,
+    );
+    const factor = options.multipleOutletFactor ?? 1;
+    const headLossM = fullHeadLossM * factor;
+    if (
+      options.headLossLimitM === undefined ||
+      headLossM <= options.headLossLimitM + 1e-9
+    ) {
+      return {
+        pipe,
+        velocityMs: v,
+        headLossM,
+        fullHeadLossM,
+        velocityAssessment: assessVelocity(v),
+      };
+    }
+  }
+  return null;
+}
+
+export { selectPipeForDuty as choosePipe };
+export { findSmallestPipeForVelocity as selectPipeByVelocity };
+export const hazenWilliams = hazenWilliamsHeadLoss;
+export const frictionLossM = hazenWilliamsHeadLoss;
+export const hazenWilliamsHeadLossFromM3h = headLossFromM3h;
+export const velocityFromFlow = pipeVelocity;
+export const christiansenFactor = christiansenF;
diff --git a/projects/sanad/product/src/lib/hydraulics/pumps.ts b/projects/sanad/product/src/lib/hydraulics/pumps.ts
new file mode 100644
index 0000000..092964c
--- /dev/null
+++ b/projects/sanad/product/src/lib/hydraulics/pumps.ts
@@ -0,0 +1,249 @@
+// Pure pump power, total dynamic head and standard motor selection helpers.
+import { GRAVITY, kpaToMetersHead, m3hToM3s } from './units';
+
+export const DEFAULT_PUMP_EFFICIENCY = 0.6;
+export const MOTOR_SAFETY_FACTOR = 1.2;
+export const DEFAULT_FILTER_LOSS_M = 5;
+export const DEFAULT_FITTINGS_FACTOR = 1.1;
+export const SUCTION_LIFT_WARNING_M = 6;
+
+export const STANDARD_MOTOR_KW = [
+  0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22,
+] as const;
+
+type NumberLike = number | string;
+
+function num(value: NumberLike | undefined): number {
+  if (typeof value === 'number') {
+    return value;
+  }
+  if (typeof value === 'string' && value.trim().length > 0) {
+    const parsed = Number(value);
+    return Number.isFinite(parsed) ? parsed : Number.NaN;
+  }
+  return Number.NaN;
+}
+
+export type HydraulicPowerInput = {
+  flowM3s?: number;
+  flowM3h?: number;
+  headM: number;
+};
+
+export function hydraulicPowerKw(flowM3s: number, headM: number): number;
+export function hydraulicPowerKw(input: HydraulicPowerInput): number;
+export function hydraulicPowerKw(
+  flowOrInput: NumberLike | HydraulicPowerInput,
+  headInput?: NumberLike,
+): number {
+  let flowM3s: number;
+  let headM: number;
+  if (typeof flowOrInput === 'object' && flowOrInput !== null) {
+    headM = num(flowOrInput.headM);
+    flowM3s =
+      flowOrInput.flowM3s !== undefined
+        ? num(flowOrInput.flowM3s)
+        : flowOrInput.flowM3h !== undefined
+          ? m3hToM3s(num(flowOrInput.flowM3h))
+          : Number.NaN;
+  } else {
+    flowM3s = num(flowOrInput);
+    headM = num(headInput);
+  }
+  if (
+    !Number.isFinite(flowM3s) ||
+    !Number.isFinite(headM) ||
+    flowM3s < 0 ||
+    headM < 0
+  ) {
+    return Number.NaN;
+  }
+  // 1000 * 9.80665 * Q * H / 1000 = 9.80665 * Q * H (kW)
+  return (1000 * GRAVITY * flowM3s * headM) / 1000;
+}
+
+export function shaftPowerKw(
+  hydraulicKw: number,
+  efficiency: number = DEFAULT_PUMP_EFFICIENCY,
+): number {
+  if (
+    !Number.isFinite(hydraulicKw) ||
+    !Number.isFinite(efficiency) ||
+    hydraulicKw < 0 ||
+    efficiency <= 0 ||
+    efficiency > 1
+  ) {
+    return Number.NaN;
+  }
+  return hydraulicKw / efficiency;
+}
+
+export function nextStandardMotorKw(requiredKw: number): number | null {
+  if (!Number.isFinite(requiredKw) || requiredKw < 0) {
+    return null;
+  }
+  for (const size of STANDARD_MOTOR_KW) {
+    if (size > requiredKw + 1e-9) {
+      return size;
+    }
+  }
+  return null;
+}
+
+export function recommendedMotorKw(
+  shaftPowerKwInput: number,
+  safetyFactor: number = MOTOR_SAFETY_FACTOR,
+): number | null {
+  if (
+    !Number.isFinite(shaftPowerKwInput) ||
+    !Number.isFinite(safetyFactor) ||
+    shaftPowerKwInput < 0 ||
+    safetyFactor <= 0
+  ) {
+    return null;
+  }
+  return nextStandardMotorKw(shaftPowerKwInput * safetyFactor);
+}
+
+export function isSuctionLiftHigh(suctionLiftM: number): boolean {
+  return Number.isFinite(suctionLiftM) && suctionLiftM > SUCTION_LIFT_WARNING_M;
+}
+
+export type TotalHeadInput = {
+  heightDifferenceM?: number;
+  suctionLiftM?: number;
+  mainFrictionM?: number;
+  submainFrictionM?: number;
+  lateralFrictionM?: number;
+  fittingsFactor?: number;
+  filterLossM?: number;
+  emitterPressureHeadM?: number;
+  emitterPressureKpa?: number;
+  pressureNeededKpa?: number;
+};
+
+export type TotalHeadBreakdown = {
+  heightDifferenceM: number;
+  suctionLiftM: number;
+  pipeFrictionM: number;
+  fittingsLossM: number;
+  filterLossM: number;
+  emitterPressureHeadM: number;
+  totalHeadM: number;
+  fittingsFactor: number;
+  suctionLiftHigh: boolean;
+};
+
+export function totalHeadBreakdown(input: TotalHeadInput): TotalHeadBreakdown {
+  const heightDifferenceM = input.heightDifferenceM ?? 0;
+  const suctionLiftM = input.suctionLiftM ?? 0;
+  const mainFrictionM = input.mainFrictionM ?? 0;
+  const submainFrictionM = input.submainFrictionM ?? 0;
+  const lateralFrictionM = input.lateralFrictionM ?? 0;
+  const fittingsFactor = input.fittingsFactor ?? DEFAULT_FITTINGS_FACTOR;
+  const filterLossM = input.filterLossM ?? DEFAULT_FILTER_LOSS_M;
+  const emitterPressureKpa =
+    input.emitterPressureHeadM !== undefined
+      ? undefined
+      : input.emitterPressureKpa ?? input.pressureNeededKpa;
+  const emitterPressureHeadM =
+    input.emitterPressureHeadM !== undefined
+      ? input.emitterPressureHeadM
+      : emitterPressureKpa !== undefined
+        ? kpaToMetersHead(emitterPressureKpa)
+        : 0;
+  const values = [
+    heightDifferenceM,
+    suctionLiftM,
+    mainFrictionM,
+    submainFrictionM,
+    lateralFrictionM,
+    fittingsFactor,
+    filterLossM,
+    emitterPressureHeadM,
+  ];
+  if (values.some((value) => !Number.isFinite(value))) {
+    return {
+      heightDifferenceM: Number.NaN,
+      suctionLiftM: Number.NaN,
+      pipeFrictionM: Number.NaN,
+      fittingsLossM: Number.NaN,
+      filterLossM: Number.NaN,
+      emitterPressureHeadM: Number.NaN,
+      totalHeadM: Number.NaN,
+      fittingsFactor: Number.NaN,
+      suctionLiftHigh: false,
+    };
+  }
+  const pipeFrictionM = mainFrictionM + submainFrictionM + lateralFrictionM;
+  const fittingsLossM = (mainFrictionM + submainFrictionM) * (fittingsFactor - 1);
+  // Brief formula: elevation + suction + (main + submain) x fitting factor
+  // + filter loss + pressure needed at emitters.
+  const totalHeadM =
+    heightDifferenceM +
+    suctionLiftM +
+    (mainFrictionM + submainFrictionM) * fittingsFactor +
+    filterLossM +
+    emitterPressureHeadM;
+  return {
+    heightDifferenceM,
+    suctionLiftM,
+    pipeFrictionM,
+    fittingsLossM,
+    filterLossM,
+    emitterPressureHeadM,
+    totalHeadM,
+    fittingsFactor,
+    suctionLiftHigh: isSuctionLiftHigh(suctionLiftM),
+  };
+}
+
+export function totalHeadM(input: TotalHeadInput): number {
+  return totalHeadBreakdown(input).totalHeadM;
+}
+
+export type PumpSelectionInput = TotalHeadInput & {
+  flowM3h: number;
+  efficiency?: number;
+  motorSafetyFactor?: number;
+};
+
+export type PumpSelection = {
+  flowM3h: number;
+  totalHeadM: number;
+  breakdown: TotalHeadBreakdown;
+  hydraulicKw: number;
+  shaftPowerKw: number;
+  efficiency: number;
+  motorKw: number | null;
+  suctionLiftHigh: boolean;
+};
+
+export function selectPump(input: PumpSelectionInput): PumpSelection {
+  const efficiency = input.efficiency ?? DEFAULT_PUMP_EFFICIENCY;
+  const breakdown = totalHeadBreakdown(input);
+  const hydraulicKw = hydraulicPowerKw({
+    flowM3h: input.flowM3h,
+    headM: breakdown.totalHeadM,
````

Cut off after 3000 of 15064 lines. See the rest with: git show e321e68
