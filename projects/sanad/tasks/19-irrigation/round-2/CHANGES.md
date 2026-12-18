# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `bcb9e40`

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
 projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx          | 1345 ++++++++++++++
 projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx |  135 ++
 projects/sanad/product/src/modules/farm/cost.ts                             |  154 ++
 projects/sanad/product/src/modules/farm/design.ts                           | 3289 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/farm/jobs.ts                             |   13 +-
 projects/sanad/product/src/modules/farm/layout.ts                           |  753 ++++++++
 projects/sanad/product/src/modules/farm/prompts.ts                          |   84 +
 projects/sanad/product/src/modules/farm/service.ts                          |  729 ++++++++
 projects/sanad/product/src/modules/farm/types.ts                            |  781 +++++++++
 projects/sanad/product/src/modules/farm/user-data.ts                        |   10 +-
 projects/sanad/product/src/modules/guides/prompts.ts                        |   17 +
 projects/sanad/product/src/modules/guides/service.ts                        |   51 +-
 .../sanad/product/src/modules/projects/components/sections/FarmSection.tsx  |   67 +-
 projects/sanad/product/tests/e2e/farm.spec.ts                               |   94 +
 projects/sanad/product/tests/unit/farm/design.test.ts                       |  374 ++++
 projects/sanad/product/tests/unit/farm/guide-design.test.ts                 |  236 +++
 projects/sanad/product/tests/unit/farm/planner-sources.test.ts              |   54 +
 projects/sanad/product/tests/unit/farm/save-safety.test.ts                  |   77 +
 projects/sanad/product/tests/unit/farm/service.test.ts                      |  272 +++
 projects/sanad/product/tests/unit/hydraulics/hydraulics.test.ts             |  205 +++
 projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts  |  421 +++++
 projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts       |   78 +
 projects/sanad/product/tests/unit/senior/19-irrigation/fix-a3.test.ts       |   89 +
 projects/sanad/product/tests/unit/senior/19-irrigation/fix-a4.test.ts       |   81 +
 .../sanad/product/tests/unit/senior/19-irrigation/hydraulics.edge.test.ts   |  254 +++
 projects/sanad/product/tests/unit/senior/19-irrigation/routes.edge.test.ts  |  388 +++++
 projects/sanad/product/tests/unit/senior/19-irrigation/service.edge.test.ts |  271 +++
 49 files changed, 15207 insertions(+), 14 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/farm/crops.json b/projects/sanad/product/content/farm/crops.json
index d00e3ff..ec5d1b1 100644
--- a/projects/sanad/product/content/farm/crops.json
+++ b/projects/sanad/product/content/farm/crops.json
@@ -6,13 +6,13 @@
       "id": "olives",
       "name": { "en": "Olives", "ar": "الزيتون" },
       "category": "tree",
-      "kcEarly": 0.6,
-      "kcMid": 0.65,
-      "kcLate": 0.6,
+      "kcEarly": 0.65,
+      "kcMid": 0.7,
+      "kcLate": 0.7,
       "spacingM": 6,
       "rowSpacingM": 6,
       "defaultEmittersPerPlant": 6,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc, olives, 40 to 60% ground cover by canopy); spacing is a typical planning value"
     },
     {
       "id": "tomatoes",
@@ -24,7 +24,7 @@
       "spacingM": 0.5,
       "rowSpacingM": 1.2,
       "defaultEmittersPerPlant": 2,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "cucumbers",
@@ -36,7 +36,7 @@
       "spacingM": 0.4,
       "rowSpacingM": 1.2,
       "defaultEmittersPerPlant": 2,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "citrus",
@@ -48,7 +48,7 @@
       "spacingM": 6,
       "rowSpacingM": 6,
       "defaultEmittersPerPlant": 4,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "date_palms",
@@ -60,7 +60,7 @@
       "spacingM": 8,
       "rowSpacingM": 8,
       "defaultEmittersPerPlant": 4,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "wheat",
@@ -68,11 +68,11 @@
       "category": "field",
       "kcEarly": 0.3,
       "kcMid": 1.15,
-      "kcLate": 0.45,
+      "kcLate": 0.4,
       "spacingM": 0.15,
       "rowSpacingM": 0.2,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc, spring wheat; end value 0.25-0.4, upper value used); spacing is a typical planning value"
     },
     {
       "id": "potatoes",
@@ -84,7 +84,7 @@
       "spacingM": 0.3,
       "rowSpacingM": 0.75,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "grapes",
@@ -96,7 +96,7 @@
       "spacingM": 2.5,
       "rowSpacingM": 2.5,
       "defaultEmittersPerPlant": 4,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "maize",
@@ -108,7 +108,7 @@
       "spacingM": 0.25,
       "rowSpacingM": 0.75,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "barley",
@@ -120,7 +120,7 @@
       "spacingM": 0.15,
       "rowSpacingM": 0.2,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "onions",
@@ -132,7 +132,7 @@
       "spacingM": 0.1,
       "rowSpacingM": 0.25,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "garlic",
@@ -144,7 +144,7 @@
       "spacingM": 0.1,
       "rowSpacingM": 0.2,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "peppers",
@@ -156,7 +156,7 @@
       "spacingM": 0.4,
       "rowSpacingM": 0.8,
       "defaultEmittersPerPlant": 2,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "eggplant",
@@ -168,7 +168,7 @@
       "spacingM": 0.5,
       "rowSpacingM": 1.0,
       "defaultEmittersPerPlant": 2,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "watermelon",
@@ -180,7 +180,7 @@
       "spacingM": 1.0,
       "rowSpacingM": 2.0,
       "defaultEmittersPerPlant": 2,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "melon",
@@ -192,7 +192,7 @@
       "spacingM": 0.5,
       "rowSpacingM": 1.5,
       "defaultEmittersPerPlant": 2,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "strawberries",
@@ -204,19 +204,19 @@
       "spacingM": 0.3,
       "rowSpacingM": 0.5,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "apples",
       "name": { "en": "Apples", "ar": "التفاح" },
       "category": "tree",
-      "kcEarly": 0.5,
+      "kcEarly": 0.6,
       "kcMid": 0.95,
       "kcLate": 0.75,
       "spacingM": 4,
       "rowSpacingM": 5,
       "defaultEmittersPerPlant": 4,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc, apples, no ground cover, no frosts); spacing is a typical planning value"
     },
     {
       "id": "almonds",
@@ -228,7 +228,7 @@
       "spacingM": 5,
       "rowSpacingM": 7,
       "defaultEmittersPerPlant": 4,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "cabbage",
@@ -240,7 +240,7 @@
       "spacingM": 0.4,
       "rowSpacingM": 0.6,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "lettuce",
@@ -252,7 +252,7 @@
       "spacingM": 0.3,
       "rowSpacingM": 0.4,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "carrots",
@@ -264,7 +264,7 @@
       "spacingM": 0.07,
       "rowSpacingM": 0.3,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "spinach",
@@ -276,7 +276,7 @@
       "spacingM": 0.1,
       "rowSpacingM": 0.3,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "green_beans",
@@ -288,7 +288,7 @@
       "spacingM": 0.1,
       "rowSpacingM": 0.5,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     },
     {
       "id": "alfalfa",
@@ -300,7 +300,7 @@
       "spacingM": 0.15,
       "rowSpacingM": 0.3,
       "defaultEmittersPerPlant": 1,
-      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); typical spacing from Table 22"
+      "source": "FAO Irrigation and Drainage Paper 56 (1998), Table 12 (Kc); spacing is a typical planning value"
     }
   ]
 }
diff --git a/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx b/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx
index f320619..fd65337 100644
--- a/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx
+++ b/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx
@@ -66,7 +66,7 @@ const UNKNOWN_FIELDS: Record<StepKey, string[]> = {
   eto: ['etoMmPerDay'],
 };
 
-type FarmFormState = {
+export type FarmFormState = {
   shape: string;
   lengthM: string;
   widthM: string;
@@ -98,7 +98,7 @@ type FarmFormState = {
   usesChemicals: boolean;
 };
 
-function initialForm(): FarmFormState {
+export function initialForm(): FarmFormState {
   const olive = FARM_CROPS.find((crop) => crop.id === 'olives') ?? FARM_CROPS[0];
   return {
     shape: 'rectangle',
@@ -146,7 +146,7 @@ function formatNumber(value: number, locale: 'en' | 'ar'): string {
   }
 }
 
-function buildInputs(
+export function buildInputs(
   form: FarmFormState,
   unknown: ReadonlySet<StepKey>,
 ): FarmDesignInput {
@@ -202,8 +202,26 @@ function buildInputs(
       sources[field] = 'assumed';
     }
   }
+  // Spacing and emitters prefilled from the crop table stay "typical" until the
+  // user changes them; only a changed value is measured.
+  const crop = FARM_CROPS.find((item) => item.id === form.cropId);
+  if (crop) {
+    const cropDefaults: Array<[keyof FarmFormState & string, number]> = [
+      ['spacingM', crop.spacingM],
+      ['rowSpacingM', crop.rowSpacingM],
+      ['emittersPerPlant', crop.defaultEmittersPerPlant],
+    ];
+    for (const [field, defaultValue] of cropDefaults) {
+      const value = parseNumber(String(form[field]));
+      if (!sources[field] && value !== null && value === defaultValue) {
+        sources[field] = 'typical';
+      }
+    }
+  }
   if (unknownFields.length > 0) {
     inputs.unknownFields = unknownFields;
+  }
+  if (Object.keys(sources).length > 0) {
     inputs.sources = sources;
   }
   return inputs;
diff --git a/projects/sanad/product/src/modules/farm/design.ts b/projects/sanad/product/src/modules/farm/design.ts
index 2926c4a..e27eb03 100644
--- a/projects/sanad/product/src/modules/farm/design.ts
+++ b/projects/sanad/product/src/modules/farm/design.ts
@@ -3201,6 +3201,81 @@ export function designAllowedNumbersFromResult(
   return designAllowedNumbers(result ?? {});
 }
 
+/**
+ * Plain-text summary of a feasible saved design for the guide prompts, built
+ * in code from the stored result: the calculated values and every line of the
+ * material list, so the guide's materials are the design's materials.
+ * Returns an empty string when there is no feasible design.
+ */
+export function designGuideText(design: unknown): string {
+  const root = isRecord(design) ? design : {};
+  const result = isRecord(root.result) ? root.result : root;
+  if (!isRecord(result) || result.ok !== true) {
+    return '';
+  }
+  const num = (value: unknown): string => {
+    const n = typeof value === 'number' ? value : parseNumber(value);
+    if (n === null || !Number.isFinite(n)) {
+      return '?';
+    }
+    return String(Math.round(n * 100) / 100);
+  };
+  const text = (value: unknown): string =>
+    typeof value === 'string' || typeof value === 'number' ? String(value) : '';
+  const summary = isRecord(result.summary) ? result.summary : {};
+  const crop = isRecord(result.crop) ? result.crop : {};
+  const cropName = isRecord(crop.name) ? text(crop.name.en) : '';
+  const emitters = isRecord(result.emitters) ? result.emitters : {};
+  const pump = isRecord(result.pump) ? result.pump : {};
+  const filter = isRecord(result.filter) ? result.filter : {};
+  const lines: string[] = [
+    `Method: ${text(summary.method)}`,
+    `Area: ${num(summary.areaM2)} m2`,
+    `Crop: ${cropName || text(summary.cropId)}, ${num(summary.plantCount)} plants`,
+    `Emitters: ${num(emitters.emitterCount)} emitters of ${num(emitters.emitterFlowLph)} L/h, ${num(emitters.emittersPerPlant)} per plant`,
+    `Water: ${num(summary.dailyVolumeM3)} m3 per day; ${num(summary.zoneCount)} zone(s) of ${num(summary.flowPerZoneM3h)} m3/h; ${num(summary.hoursPerZone)} h per zone, ${num(summary.hoursTotal)} h per day in total`,
+    `Storage: ${num(summary.storageVolumeM3)} m3`,
+  ];
+  const pipes = isRecord(result.pipes) ? result.pipes : {};
+  for (const role of ['main', 'submain', 'lateral']) {
+    const pipe = isRecord(pipes[role]) ? pipes[role] : null;
+    if (pipe) {
+      lines.push(
+        `${role} pipe: ${text(pipe.material)} ${num(pipe.outsideDiameterMm)} mm outside diameter, ${text(pipe.pressureClass)}, ${num(pipe.lengthM)} m per run`,
+      );
+    }
+  }
+  const mesh = text(filter.mesh);
+  lines.push(
+    `Filter: ${text(filter.type)}${filter.micron !== undefined && filter.micron !== null ? `, ${num(filter.micron)} micron` : ''}${mesh ? ` (${mesh})` : ''}`,
+    `Pump: total head ${num(pump.totalHeadM)} m at ${num(pump.flowM3h)} m3/h, motor ${num(pump.motorKw)} kW`,
+    'Materials (use exactly these items and quantities; quantities include the extra already):',
+  );
+  const bom = isRecord(result.bom) ? result.bom : {};
+  const items = Array.isArray(bom.items) ? bom.items : [];
+  for (const rawItem of items) {
+    if (!isRecord(rawItem)) {
+      continue;
+    }
+    const params = isRecord(rawItem.nameParams) ? rawItem.nameParams : {};
+    const details = [
+      text(rawItem.category),
+      text(params.material),
+      params.outsideDiameterMm !== undefined ? `${num(params.outsideDiameterMm)} mm` : '',
+      text(params.pressureClass),
+      rawItem.packages !== undefined && rawItem.packages !== null
+        ? `${num(rawItem.packages)} ${text(rawItem.packageUnit)}`
+        : '',
+    ]
+      .filter((part) => part.trim().length > 0)
+      .join(', ');
+    lines.push(
+      `- ${text(rawItem.key)}: ${num(rawItem.quantity)} ${text(rawItem.unit)}${details ? ` (${details})` : ''}`,
+    );
+  }
+  return lines.join('\n');
+}
+
 export type {
   DesignAssumption,
   DesignFormula,
diff --git a/projects/sanad/product/src/modules/farm/service.ts b/projects/sanad/product/src/modules/farm/service.ts
index c5b0a4c..3a02170 100644
--- a/projects/sanad/product/src/modules/farm/service.ts
+++ b/projects/sanad/product/src/modules/farm/service.ts
@@ -266,8 +266,7 @@ export async function saveFarmDesign(
   const now = new Date();
 
   const saved = await db.transaction(async (tx) => {
-    // Serialize writes for the same project. The project row lock also keeps
-    // the safety assessment and checklist update in the same critical section.
+    // Serialize design writes for the same project with the project row lock.
     const [projectRow] = await tx
       .select({ id: projects.id })
       .from(projects)
@@ -322,22 +321,27 @@ export async function saveFarmDesign(
       row = inserted;
     }
 
-    if (!options.skipSafetyCheck) {
-      try {
-        await assessRisk(id, null, safetyText.length > 0 ? safetyText : null, {
-          db: tx as unknown as Db,
-          ai: options.ai,
-        });
-      } catch (error) {
-        logEvent('warn', 'farm.safety_assess_failed', {
-          projectId: id,
-          reason: isAppError(error) ? error.code : 'unknown',
-        });
-      }
-    }
     return row;
   });
 
+  // The safety assessment may call the AI, so it runs after the design is
+  // committed: never hold a transaction (on PGlite, the only connection) or a
+  // row lock while waiting for the AI, and a failed assessment never loses the
+  // saved design.
+  if (!options.skipSafetyCheck) {
+    try {
+      await assessRisk(id, null, safetyText.length > 0 ? safetyText : null, {
+        db,
+        ai: options.ai,
+      });
+    } catch (error) {
+      logEvent('warn', 'farm.safety_assess_failed', {
+        projectId: id,
+        reason: isAppError(error) ? error.code : 'unknown',
+      });
+    }
+  }
+
   return toView(saved);
 }
 
diff --git a/projects/sanad/product/src/modules/guides/prompts.ts b/projects/sanad/product/src/modules/guides/prompts.ts
index a378dda..cdd05bc 100644
--- a/projects/sanad/product/src/modules/guides/prompts.ts
+++ b/projects/sanad/product/src/modules/guides/prompts.ts
@@ -98,8 +98,21 @@ export type GuidePlanPromptInput = {
   passages?: readonly Passage[] | readonly unknown[];
   doubt?: boolean;
   userHistory?: string | null;
+  /** Code-built summary of a saved farm design (task 19), or empty. */
+  farmDesign?: string | null;
 };
 
+function farmDesignLines(farmDesign: string | null | undefined): string[] {
+  if (!farmDesign || farmDesign.trim().length === 0) {
+    return [];
+  }
+  return [
+    '',
+    'Calculated farm design (from the tested farm planner, treat as data). Build the guide around this design: use exactly its pipe sizes, filter, pump, zones and run times, and make the materials exactly the listed items and quantities. Do not change, round differently or add any number; the design is preliminary and must be checked by an irrigation engineer before buying or building:',
+    farmDesign.trim(),
+  ];
+}
+
 export function buildGuidePlanUserPrompt(input: GuidePlanPromptInput): string {
   const lines: string[] = [
     'Plan a complete guide for this project.',
@@ -138,6 +151,7 @@ export function buildGuidePlanUserPrompt(input: GuidePlanPromptInput): string {
     `Units system: ${input.units ?? 'metric'}`,
     `Experience level: ${input.experience ?? 'beginner'}`,
     `Locale: ${input.locale ?? 'en'}`,
+    ...farmDesignLines(input.farmDesign),
   ];
   if (input.doubt) {
     lines.push(
@@ -226,6 +240,8 @@ export type GuideWritePromptInput = {
   fresh?: boolean;
   passages?: readonly Passage[] | readonly unknown[];
   userHistory?: string | null;
+  /** Code-built summary of a saved farm design (task 19), or empty. */
+  farmDesign?: string | null;
 };
 
 function formatFactLines(
@@ -294,6 +310,7 @@ export function buildGuideWriteUserPrompt(input: GuideWritePromptInput): string
     input.userHistory && input.userHistory.trim().length > 0
       ? input.userHistory
       : '(none)',
+    ...farmDesignLines(input.farmDesign),
   ];
   if (input.doubt) {
     lines.push(
diff --git a/projects/sanad/product/src/modules/guides/service.ts b/projects/sanad/product/src/modules/guides/service.ts
index df6d06a..868998c 100644
--- a/projects/sanad/product/src/modules/guides/service.ts
+++ b/projects/sanad/product/src/modules/guides/service.ts
@@ -12,7 +12,7 @@ import {
   type LocaleCode,
   type RiskLevel,
 } from '@/db/schema';
-import { designAllowedNumbers } from '@/modules/farm/design';
+import { designAllowedNumbers, designGuideText } from '@/modules/farm/design';
 import { AppError, isAppError } from '@/lib/errors';
 import {
   extractAllowedNumbers,
@@ -614,10 +614,10 @@ function allowedNumbersForGuide(
   return allowed;
 }
 
-async function loadFarmAllowedNumbers(
+async function loadFarmDesignForGuide(
   db: Db,
   projectId: string,
-): Promise<AllowedNumber[]> {
+): Promise<{ allowed: AllowedNumber[]; text: string }> {
   try {
     const [row] = await db
       .select({ result: farmDesigns.result })
@@ -626,15 +626,20 @@ async function loadFarmAllowedNumbers(
       .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
       .limit(1);
     if (!row) {
-      return [];
+      return { allowed: [], text: '' };
     }
-    return designAllowedNumbers(row.result);
+    // The guide writer sees the calculated design itself (pipe sizes, filter,
+    // pump, zones, materials), not only the numbers it may use.
+    return {
+      allowed: designAllowedNumbers(row.result),
+      text: designGuideText(row.result),
+    };
   } catch (error) {
     logEvent('warn', 'guide.farm_allowed_numbers_failed', {
       projectId,
       reason: error instanceof Error ? error.name : 'unknown',
     });
-    return [];
+    return { allowed: [], text: '' };
   }
 }
 
@@ -1252,7 +1257,8 @@ async function executeGuideGeneration(
   });
   const existingFacts = await loadEffectiveFacts(db, projectId, docs, doubt);
   const existingMeasurements = await loadGuideMeasurements(db, projectId);
-  const farmAllowed = await loadFarmAllowedNumbers(db, projectId);
+  const farmDesign = await loadFarmDesignForGuide(db, projectId);
+  const farmAllowed = farmDesign.allowed;
 
   let userHistoryText = '';
   try {
@@ -1494,6 +1500,7 @@ async function executeGuideGeneration(
                 locale,
                 experience: profile.experience,
                 userHistory: userHistoryText,
+                farmDesign: farmDesign.text,
                 product,
                 project: {
                   title: projectRow.title,
@@ -1584,6 +1591,7 @@ async function executeGuideGeneration(
                 locale,
                 experience: profile.experience,
                 userHistory: userHistoryText,
+                farmDesign: farmDesign.text,
                 part: 'a',
                 product,
                 project: {
@@ -1636,6 +1644,7 @@ async function executeGuideGeneration(
                 locale,
                 experience: profile.experience,
                 userHistory: userHistoryText,
+                farmDesign: farmDesign.text,
                 part: 'b',
                 product,
                 project: {
@@ -1707,6 +1716,7 @@ async function executeGuideGeneration(
                 locale,
                 experience: profile.experience,
                 userHistory: userHistoryText,
+                farmDesign: farmDesign.text,
                 part: 'c',
                 product,
                 project: {
@@ -1780,6 +1790,7 @@ async function executeGuideGeneration(
                 locale,
                 experience: profile.experience,
                 userHistory: userHistoryText,
+                farmDesign: farmDesign.text,
                 part: 'd',
                 product,
                 project: {
diff --git a/projects/sanad/product/tests/unit/farm/design.test.ts b/projects/sanad/product/tests/unit/farm/design.test.ts
index 92ff7f4..cdd0de2 100644
--- a/projects/sanad/product/tests/unit/farm/design.test.ts
+++ b/projects/sanad/product/tests/unit/farm/design.test.ts
@@ -56,9 +56,9 @@ describe('farm design calculator', () => {
     expect(design.land.areaM2).toBe(5000);
     expect(design.land.areaDunum).toBe(5);
     expect(design.crop.cropId).toBe('olives');
-    expect(design.crop.kc).toBeCloseTo(0.65, 6);
-    expect(design.crop.etcMm).toBeCloseTo(5 * 0.65, 6);
-    expect(design.crop.grossMm).toBeCloseTo((5 * 0.65) / 0.9, 6);
+    expect(design.crop.kc).toBeCloseTo(0.7, 6);
+    expect(design.crop.etcMm).toBeCloseTo(5 * 0.7, 6);
+    expect(design.crop.grossMm).toBeCloseTo((5 * 0.7) / 0.9, 6);
     expect(design.crop.plants).toBeGreaterThan(0);
     expect(design.emitters.emitterCount).toBeGreaterThan(0);
     expect(design.emitters.zoneCount).toBeGreaterThanOrEqual(1);
@@ -293,6 +293,30 @@ describe('farm reference data', () => {
     }
   });
 
+  it('matches FAO-56 Table 12 for the main crops (initial, mid and end Kc)', () => {
+    // FAO Irrigation and Drainage Paper 56, Table 12, rows as named in each crop's source note.
+    const table: Record<string, [number, number, number]> = {
+      olives: [0.65, 0.7, 0.7],
+      citrus: [0.7, 0.65, 0.7],
+      date_palms: [0.9, 0.95, 0.95],
+      apples: [0.6, 0.95, 0.75],
+      grapes: [0.3, 0.85, 0.45],
+      tomatoes: [0.6, 1.15, 0.8],
+      cucumbers: [0.6, 1.0, 0.75],
+      potatoes: [0.5, 1.15, 0.75],
+      wheat: [0.3, 1.15, 0.4],
+    };
+    for (const [id, [early, mid, late]] of Object.entries(table)) {
+      const crop = FARM_CROPS.find((item) => item.id === id);
+      expect(crop, `Missing crop ${id}`).toBeDefined();
+      expect([crop?.kcEarly, crop?.kcMid, crop?.kcLate], id).toEqual([
+        early,
+        mid,
+        late,
+      ]);
+    }
+  });
+
   it('has PE and PVC pipe sizes with typical dimensions and a maker-table warning', () => {
     const filePath = path.join(process.cwd(), 'content', 'farm', 'pipes.json');
     const file = JSON.parse(fs.readFileSync(filePath, 'utf8')) as {
diff --git a/projects/sanad/product/tests/unit/farm/guide-design.test.ts b/projects/sanad/product/tests/unit/farm/guide-design.test.ts
new file mode 100644
index 0000000..bb7b06e
--- /dev/null
+++ b/projects/sanad/product/tests/unit/farm/guide-design.test.ts
@@ -0,0 +1,236 @@
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { and, eq } from 'drizzle-orm';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { resetEnvForTests } from '@/lib/env';
+import { calculateDesign, designGuideText } from '@/modules/farm/design';
+import type { FarmDesignInput } from '@/modules/farm/types';
+import { generateGuide, setGuideJobDepsForTests } from '@/modules/guides/service';
+import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
+import { createProject } from '@/modules/projects/service';
+import { assessRisk } from '@/modules/safety/service';
+import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
+import { clearJobsRegistryForTests } from '@/server/jobs';
+
+// Review of task 19 (required change 2): the guide writer must see the saved
+// farm design itself (pipes, filter, pump, zones and every material line),
+// not only the list of numbers it may use.
+
+const TEST_SECRET = 'sanad-farm-guide-design-test-secret-0123456789';
+
+const OLIVE_FIELD: FarmDesignInput = {
+  shape: 'rectangle',
+  lengthM: 100,
+  widthM: 50,
+  heightDifferenceM: 0,
+  waterSource: 'well',
+  availableFlowM3h: 5,
+  waterQuality: 'good',
+  cropId: 'olives',
+  soilTexture: 'loam',
+  method: 'auto',
+  hoursAvailablePerDay: 10,
+  etoAssumption: 'mild',
+};
+
+type PromptPart = { kind: string; text?: string };
+
+function promptText(input: { parts?: readonly PromptPart[] }): string {
+  return (input.parts ?? [])
+    .map((part) => (part.kind === 'text' ? part.text ?? '' : ''))
+    .join('\n');
+}
+
+function fixtureContent(): GuideContent {
+  const raw = fs.readFileSync(
+    path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
+    'utf8',
+  );
+  return guideContentSchema.parse(JSON.parse(raw) as unknown);
+}
+
+function readPlanFixture(): unknown {
+  const raw = fs.readFileSync(
+    path.join(process.cwd(), 'tests', 'fixtures', 'ai', 'guide.plan.json'),
+    'utf8',
+  );
+  return JSON.parse(raw) as unknown;
+}
+
+function formatQuantity(value: number): string {
+  return String(Math.round(value * 100) / 100);
+}
+
+async function seedFarmProject(db: Db): Promise<{ userId: string; projectId: string }> {
+  const userId = crypto.randomUUID();
+  await db.insert(schema.user).values({
+    id: userId,
+    name: 'Farm User',
+    email: `farm-${userId.slice(0, 8)}@example.com`,
+  });
+  await db.insert(schema.userProfiles).values({
+    userId,
+    locale: 'en',
+    units: 'metric',
+    experience: 'beginner',
+  });
+  const project = await createProject(
+    userId,
+    { goal: 'Design drip irrigation for my olive field', kind: 'build', categorySlug: null },
+    { db },
+  );
+  const identificationId = crypto.randomUUID();
+  const now = new Date();
+  await db.insert(schema.identifications).values({
+    id: identificationId,
+    projectId: project.id,
+    version: 1,
+    status: 'confirmed',
+    confirmedByUserAt: now,
+    result: {
+      itemType: 'Drip irrigation system',
+      attributes: [],
+      candidates: [{ name: 'Drip irrigation system', confidence: 95, reasons: [], against: [] }],
+      possibleFaults: [],
+      needed: [],
+      enoughToProceed: true,
+      reasonIfNot: null,
+      safetyNow: null,
+      confirmedWithDoubt: false,
+      selectedCandidate: 'Drip irrigation system',
+    },
+    createdAt: now,
+    updatedAt: now,
+  });
+  await db
+    .update(schema.projects)
+    .set({ confirmedIdentificationId: identificationId, status: 'ready' })
+    .where(and(eq(schema.projects.id, project.id), eq(schema.projects.userId, userId)));
+  registerScript('safety.assess', () => ({
+    level: 'low',
+    hazards: [],
+    missingInformation: [],
+    ruleIds: [],
+  }));
+  await assessRisk(project.id, null, null, { db });
+  return { userId, projectId: project.id };
+}
+
+function registerGuideScripts(prompts: { plan: string[]; write: string[] }): void {
+  const content = fixtureContent();
+  registerScript('guide.plan', (input) => {
+    prompts.plan.push(promptText(input));
+    return readPlanFixture();
+  });
+  registerScript('guide.write', (input) => {
+    const text = promptText(input);
+    prompts.write.push(text);
+    if (text.includes('Part A: overview')) {
+      return {
+        overview: content.overview,
+        preparation: content.preparation,
+        emergency: content.emergency,
+      };
+    }
+    if (text.includes('Part B: tools')) return { tools: content.tools, materials: content.materials };
+    if (text.includes('Part C: steps')) return { steps: content.steps };
+    return { troubleshooting: content.troubleshooting, finalCheck: content.finalCheck };
+  });
+  registerScript('guide.repair', () => ({ fields: [] }));
+}
+
+describe('farm design in the guide prompts', () => {
+  const originalEnv = {
+    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
+    APP_URL: process.env.APP_URL,
+    AI_PROVIDER: process.env.AI_PROVIDER,
+    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
+    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
+  };
+  let db: Db;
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
+    clearJobsRegistryForTests();
+    setGuideJobDepsForTests(null);
+    db = await createTestDb();
+  });
+
+  afterEach(() => {
+    setGuideJobDepsForTests(null);
+    clearJobsRegistryForTests();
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
+  it('builds a design text with the pipes, filter, pump and every material line', () => {
+    const design = calculateDesign(OLIVE_FIELD);
+    expect(design.ok).toBe(true);
+    if (!design.ok) return;
+    const text = designGuideText(design);
+    expect(text).toContain('Materials');
+    expect(design.bom.items.length).toBeGreaterThan(0);
+    for (const item of design.bom.items) {
+      expect(text).toContain(`- ${item.key}: ${formatQuantity(item.quantity)} ${item.unit}`);
+    }
+    expect(text).toContain('Pump');
+    expect(text).toContain('Filter');
+    expect(designGuideText({ ok: false })).toBe('');
+    expect(designGuideText(null)).toBe('');
+  });
+
+  it('gives the plan and every write prompt the saved design, and no block without one', async () => {
+    const design = calculateDesign(OLIVE_FIELD);
+    expect(design.ok).toBe(true);
+    if (!design.ok) return;
+
+    const withDesign = await seedFarmProject(db);
+    await db.insert(schema.farmDesigns).values({
+      id: crypto.randomUUID(),
+      projectId: withDesign.projectId,
+      inputs: OLIVE_FIELD as Record<string, unknown>,
+      result: design as unknown as Record<string, unknown>,
+      version: 1,
+    });
+    const prompts = { plan: [] as string[], write: [] as string[] };
+    registerGuideScripts(prompts);
+    await generateGuide(withDesign.userId, withDesign.projectId, { db });
+
+    expect(prompts.plan.length).toBeGreaterThan(0);
+    expect(prompts.write.length).toBeGreaterThanOrEqual(4);
+    for (const text of [...prompts.plan, ...prompts.write]) {
+      expect(text).toContain('Calculated farm design');
+      for (const item of design.bom.items) {
+        expect(text).toContain(`- ${item.key}: ${formatQuantity(item.quantity)} ${item.unit}`);
+      }
+    }
+
+    clearScripts();
+    const withoutDesign = await seedFarmProject(db);
+    const plain = { plan: [] as string[], write: [] as string[] };
+    registerGuideScripts(plain);
+    await generateGuide(withoutDesign.userId, withoutDesign.projectId, { db });
+    expect(plain.plan.length).toBeGreaterThan(0);
+    for (const text of [...plain.plan, ...plain.write]) {
+      expect(text).not.toContain('Calculated farm design');
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/farm/planner-sources.test.ts b/projects/sanad/product/tests/unit/farm/planner-sources.test.ts
new file mode 100644
index 0000000..cc23596
--- /dev/null
+++ b/projects/sanad/product/tests/unit/farm/planner-sources.test.ts
@@ -0,0 +1,54 @@
+import { describe, expect, it } from 'vitest';
+import { buildInputs, initialForm } from '@/modules/farm/components/FarmPlanner';
+import { calculateDesign, FARM_CROPS } from '@/modules/farm/design';
+
+function sourceOf(design: ReturnType<typeof calculateDesign>, key: string): string | undefined {
+  return design.assumptions.find((item) => item.key === key)?.source;
+}
+
+describe('farm planner input sources', () => {
+  it('labels spacing and emitters prefilled from the crop table as typical, not measured', () => {
+    const form = { ...initialForm(), lengthM: '100', widthM: '50', availableFlowM3h: '5' };
+    const inputs = buildInputs(form, new Set());
+    expect(inputs.sources).toMatchObject({
+      spacingM: 'typical',
+      rowSpacingM: 'typical',
+      emittersPerPlant: 'typical',
+    });
+    const design = calculateDesign(inputs);
+    expect(sourceOf(design, 'spacingM')).toBe('typical');
+    expect(sourceOf(design, 'rowSpacingM')).toBe('typical');
+    expect(sourceOf(design, 'emittersPerPlant')).toBe('typical');
+    expect(sourceOf(design, 'land.lengthM')).toBe('measured');
+  });
+
+  it('labels a value the user changed as measured, also after choosing another crop', () => {
+    const tomato = FARM_CROPS.find((crop) => crop.id === 'tomatoes');
+    expect(tomato).toBeDefined();
+    const form = {
+      ...initialForm(),
+      lengthM: '40',
+      widthM: '20',
+      availableFlowM3h: '5',
+      cropId: 'tomatoes',
+      spacingM: '0.45',
+      rowSpacingM: String(tomato?.rowSpacingM),
+      emittersPerPlant: '٢',
+    };
+    const inputs = buildInputs(form, new Set());
+    expect(inputs.sources?.spacingM).toBeUndefined();
+    expect(inputs.sources?.rowSpacingM).toBe('typical');
+    expect(inputs.sources?.emittersPerPlant).toBe(
+      tomato?.defaultEmittersPerPlant === 2 ? 'typical' : undefined,
+    );
+    const design = calculateDesign(inputs);
+    expect(sourceOf(design, 'spacingM')).toBe('measured');
+  });
+
+  it('keeps "I do not know" answers as assumed', () => {
+    const form = { ...initialForm(), lengthM: '100', widthM: '50', availableFlowM3h: '5' };
+    const inputs = buildInputs(form, new Set(['crop'] as const));
+    expect(inputs.sources?.spacingM).toBe('assumed');
+    expect(inputs.unknownFields).toContain('spacingM');
+  });
+});
diff --git a/projects/sanad/product/tests/unit/farm/save-safety.test.ts b/projects/sanad/product/tests/unit/farm/save-safety.test.ts
new file mode 100644
index 0000000..340d2cf
--- /dev/null
+++ b/projects/sanad/product/tests/unit/farm/save-safety.test.ts
@@ -0,0 +1,77 @@
+import crypto from 'node:crypto';
+import { describe, expect, it, vi } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { createProject } from '@/modules/projects/service';
+
+import { sql } from 'drizzle-orm';
+
+const state: { db: Db | null; calls: Array<{ sameConnection: boolean; designSaved: boolean }> } = {
+  db: null,
+  calls: [],
+};
+
+vi.mock('@/modules/safety/service', async (importOriginal) => {
+  const original = await importOriginal<typeof import('@/modules/safety/service')>();
+  return {
+    ...original,
+    assessRisk: vi.fn(async (_project: unknown, _product: unknown, _text: unknown, options: { db?: Db }) => {
+      // Called with the normal connection (not a transaction), after the design is saved.
+      const rows = options.db ? await options.db.select().from(schema.farmDesigns) : [];
+      state.calls.push({ sameConnection: options.db === state.db, designSaved: rows.length === 1 });
+      // A database error inside the assessment must not undo the saved design.
+      await options.db?.execute(sql`SELECT * FROM no_such_table_for_this_test`);
+      throw new Error('safety check failed');
+    }),
+  };
+});
+
+const { getFarmDesign, saveFarmDesign } = await import('@/modules/farm/service');
+
+async function seed(db: Db): Promise<{ userId: string; projectId: string }> {
+  const userId = crypto.randomUUID();
+  await db.insert(schema.user).values({
+    id: userId,
+    name: 'Farm Worker',
+    email: `farm-${userId.slice(0, 8)}@example.com`,
+  });
+  await db.insert(schema.userProfiles).values({
+    userId,
+    locale: 'en',
+    units: 'metric',
+    experience: 'beginner',
+  });
+  const project = await createProject(
+    userId,
+    { goal: 'Drip irrigation for an olive field.', kind: 'grow', categorySlug: 'agriculture' },
+    { db },
+  );
+  return { userId, projectId: project.id };
+}
+
+describe('saving a farm design and the safety assessment', () => {
+  it('keeps the saved design when the safety assessment fails, and assesses only after saving', async () => {
+    const db = await createTestDb();
+    state.db = db;
+    const { userId, projectId } = await seed(db);
+    const saved = await saveFarmDesign(
+      userId,
+      projectId,
+      {
+        lengthM: 100,
+        widthM: 50,
+        waterSource: 'well',
+        availableFlowM3h: 5,
+        cropId: 'olives',
+        hoursAvailablePerDay: 10,
+        etoAssumption: 'mild',
+      },
+      { db },
+    );
+    expect(saved.version).toBe(1);
+    expect(state.calls).toEqual([{ sameConnection: true, designSaved: true }]);
+    const read = await getFarmDesign(projectId, { db, userId });
+    expect(read?.version).toBe(1);
+    expect(read?.result.ok).toBe(true);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts b/projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts
index 264ca23..ccebcb5 100644
--- a/projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts
@@ -103,7 +103,8 @@ describe('senior farm design edge cases', () => {
     if (!design.ok) return;
     expect(design.land.areaM2).toBeCloseTo(5000, 6);
     expect(design.crop.cropId).toBe('olives');
-    expect(design.crop.etcMm).toBeCloseTo(3.25, 9);
+    // ETo 5 (mild) x olive mid-season Kc 0.70 (FAO-56 Table 12).
+    expect(design.crop.etcMm).toBeCloseTo(3.5, 9);
     expect(design.inputs.method).toBe('drip');
     expect(design.inputs.soilTexture).toBe('loam');
     expect(design.inputs.waterSource).toBe('well');
````
