# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `d704bc1`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0016_visuals.sql                       |    7 +
 projects/sanad/product/messages/ar/visuals.json                             |   68 +
 projects/sanad/product/messages/en/visuals.json                             |   68 +
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |    7 +-
 projects/sanad/product/src/app/api/projects/[id]/visuals/route.ts           |  196 +++
 projects/sanad/product/src/db/schema/documents.ts                           |    9 +-
 projects/sanad/product/src/lib/diagram-spec.ts                              |    3 +
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |   72 +-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   19 +-
 projects/sanad/product/src/modules/claims/scan.ts                           |   12 +-
 projects/sanad/product/src/modules/claims/units.ts                          |   16 +-
 projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx    |   11 +
 projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx  |   37 +-
 projects/sanad/product/src/modules/lesson-editor/service.ts                 |    6 +-
 projects/sanad/product/src/modules/uploads/service.ts                       |   26 +-
 projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx    |  243 +++
 projects/sanad/product/src/modules/visuals/components/Compare.tsx           |  235 +++
 projects/sanad/product/src/modules/visuals/components/Diagram.tsx           |  594 ++++++++
 projects/sanad/product/src/modules/visuals/components/Illustration.tsx      |   70 +
 projects/sanad/product/src/modules/visuals/components/ManualPage.tsx        |   70 +
 projects/sanad/product/src/modules/visuals/components/ToolPicture.tsx       |  234 +++
 projects/sanad/product/src/modules/visuals/components/VisualCard.tsx        |  152 ++
 projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx      |  231 +++
 projects/sanad/product/src/modules/visuals/jobs.ts                          |   22 +-
 projects/sanad/product/src/modules/visuals/layout.ts                        | 1673 +++++++++++++++++++++
 projects/sanad/product/src/modules/visuals/prompts.ts                       |  249 ++++
 projects/sanad/product/src/modules/visuals/service.ts                       | 2765 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/visuals/types.ts                         |  985 +++++++++++++
 projects/sanad/product/src/server/ai/scripted.ts                            |  167 ++-
 projects/sanad/product/tests/e2e/visuals.spec.ts                            |  171 +++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/senior/16-visuals/components.edge.test.ts |  424 ++++++
 projects/sanad/product/tests/unit/senior/16-visuals/db.edge.test.ts         |   58 +
 projects/sanad/product/tests/unit/senior/16-visuals/fix-a2.test.ts          |   90 ++
 projects/sanad/product/tests/unit/senior/16-visuals/fix-a3.test.ts          |   38 +
 projects/sanad/product/tests/unit/senior/16-visuals/fix-a4.test.ts          |   73 +
 .../sanad/product/tests/unit/senior/16-visuals/fresh-lesson-diagram.test.ts |  214 +++
 .../sanad/product/tests/unit/senior/16-visuals/fresh-service-jobs.test.ts   |  791 ++++++++++
 projects/sanad/product/tests/unit/senior/16-visuals/fresh-types.test.ts     |  224 +++
 projects/sanad/product/tests/unit/senior/16-visuals/fresh-ui.test.ts        |  242 +++
 projects/sanad/product/tests/unit/senior/16-visuals/layout.edge.test.ts     |  393 +++++
 projects/sanad/product/tests/unit/senior/16-visuals/panel.edge.test.ts      |  139 ++
 projects/sanad/product/tests/unit/senior/16-visuals/prompts.edge.test.ts    |  112 ++
 projects/sanad/product/tests/unit/senior/16-visuals/route.edge.test.ts      |  635 ++++++++
 projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts    | 1158 +++++++++++++++
 projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts      |  440 ++++++
 projects/sanad/product/tests/unit/visuals/components.test.ts                |  342 +++++
 projects/sanad/product/tests/unit/visuals/layout.test.ts                    |  364 +++++
 projects/sanad/product/tests/unit/visuals/route.test.ts                     |  301 ++++
 projects/sanad/product/tests/unit/visuals/service.test.ts                   |  412 ++++++
 projects/sanad/product/tests/unit/visuals/types.test.ts                     |  199 +++
 51 files changed, 15007 insertions(+), 61 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/lib/diagram-spec.ts b/projects/sanad/product/src/lib/diagram-spec.ts
index 82710ec..b47f153 100644
--- a/projects/sanad/product/src/lib/diagram-spec.ts
+++ b/projects/sanad/product/src/lib/diagram-spec.ts
@@ -90,6 +90,9 @@ const dimensionSchema = z
               id: idSchema,
             })
             .strict(),
+          // Optional: which side of a rectangle or L shape this measures, so
+          // its marker points at the real side. Without it, list order is used.
+          edge: z.enum(['top', 'right', 'bottom', 'left']).optional(),
         })
         .strict(),
     ).min(1).max(6),
diff --git a/projects/sanad/product/src/modules/claims/scan.ts b/projects/sanad/product/src/modules/claims/scan.ts
index 235884f..46569ba 100644
--- a/projects/sanad/product/src/modules/claims/scan.ts
+++ b/projects/sanad/product/src/modules/claims/scan.ts
@@ -251,11 +251,6 @@ const CHEMICAL_PPM_CONTEXT_RE = new RegExp(
   'u',
 );
 
-const ELECTRICAL_CONTEXT_RE = new RegExp(
-  `(?:^|[^\\p{L}])(?:volts?|voltage|battery|batteries|power|supply|adapter|charger|motor|circuit|outlet|socket|mains|breaker|fuse|wire|cable|dc|ac|panel|inverter|solar|relay|switch|coil|heater|pump|lamp|led|terminal|multimeter|electrical|electric|${AR_PREFIX}(?:فولت|جهد|بطارية|بطاريات|كهرباء|كهربائي|كهربائية|طاقة|محول|شاحن|محرك|موتور|دائرة|مقبس|بريز|قاطع|فيوز|سلك|كابل|كيبل|لوحة|إنفرتر|شمسي|شمسية|مرحل|مفتاح|ملف|سخان|مضخة|مصباح|أفوميتر|ملتيميتر))(?:$|[^\\p{L}])`,
-  'u',
-);
-
 const TEMPERATURE_CONTEXT_RE = new RegExp(
   `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|fri(?:ed|es)|deep[-\\s]?fry(?:ing)?|cool(?:s|ed|ing|er)?|coolant|radiator|oil|milk|chicken|poultry|eggs?|fish|incubat(?:e|ed|ion|or|ing)|compost|pasteuri[sz](?:e|ed|ation|ing)|sterili[sz](?:e|ed|ation|ing)|yog(?:h)?urt|syrup|candy|jam|canning|brew(?:ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة|قلي|زيت|حليب|لبن|زبادي|دجاج|بيض|سمك|حضانة|تفقيس|سماد|كمبوست|تعقيم|بسترة|مربى|قطر)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ|اقل|اقلي|يقلى|تقلى|مقلي|مقلية|يبرد|تبرد)(?:$|[^\\p{L}])`,
   'u',
diff --git a/projects/sanad/product/src/modules/visuals/components/Diagram.tsx b/projects/sanad/product/src/modules/visuals/components/Diagram.tsx
index 36c8465..6979c6b 100644
--- a/projects/sanad/product/src/modules/visuals/components/Diagram.tsx
+++ b/projects/sanad/product/src/modules/visuals/components/Diagram.tsx
@@ -6,6 +6,7 @@ import { cn } from '@/lib/cn';
 import type { DiagramSpec } from '../types';
 import {
   layoutDiagram,
+  lShapeThickness,
   type DiagramLayout,
   type LayoutLabel,
   type LayoutShape,
@@ -49,6 +50,8 @@ const LAYER_FILLS = [
   'var(--color-page)',
 ];
 
+const EDGE_LABEL_BG_PAD = 3;
+
 function edgeColor(kind: string): string {
   return EDGE_COLORS[kind] ?? 'var(--color-ink)';
 }
@@ -72,6 +75,20 @@ function SvgLabel({
       data-label-role={label.role ?? ''}
       data-label-rect={`${label.x} ${label.y} ${label.width} ${label.height}`}
     >
+      {label.role === 'edge' ? (
+        // Edge labels sit in the gap where their arrow runs; a card-coloured
+        // background keeps the line from crossing out the text. Labels are
+        // drawn after every edge path, so this rect covers the line.
+        <rect
+          data-edge-label-bg=""
+          x={label.x - EDGE_LABEL_BG_PAD}
+          y={label.y - EDGE_LABEL_BG_PAD}
+          width={label.width + EDGE_LABEL_BG_PAD * 2}
+          height={label.height + EDGE_LABEL_BG_PAD * 2}
+          rx={3}
+          fill="var(--color-card)"
+        />
+      ) : null}
       <text
         x={anchorX}
         y={label.y + label.fontSize}
@@ -293,7 +310,7 @@ function DimensionForm({ shape }: { shape: LayoutShape }) {
       const y = rect.y;
       const w = rect.width;
       const h = rect.height;
-      const thick = Math.min(w, h) * 0.36;
+      const thick = lShapeThickness(rect);
       return (
         <polygon
           points={`${x},${y} ${x + thick},${y} ${x + thick},${y + h - thick} ${x + w},${y + h - thick} ${x + w},${y + h} ${x},${y + h}`}
diff --git a/projects/sanad/product/src/modules/visuals/layout.ts b/projects/sanad/product/src/modules/visuals/layout.ts
index 7ef134d..30f3f8c 100644
--- a/projects/sanad/product/src/modules/visuals/layout.ts
+++ b/projects/sanad/product/src/modules/visuals/layout.ts
@@ -1172,6 +1172,54 @@ function layoutSection(
   };
 }
 
+type DimensionEdge = 'top' | 'right' | 'bottom' | 'left';
+
+const DIMENSION_MARKER_INSET = 6;
+const DIMENSION_DEFAULT_EDGES: DimensionEdge[] = ['top', 'right', 'bottom', 'left'];
+// First marker on an edge sits at its middle, a second at the quarter point,
+// a third at the three-quarter point.
+const DIMENSION_EDGE_FRACTIONS = [0.5, 0.25, 0.75];
+
+/** Thickness of the arms of an L shape drawn inside `rect` (shared with Diagram). */
+export function lShapeThickness(rect: LayoutRect): number {
+  return Math.min(rect.width, rect.height) * 0.36;
+}
+
+/**
+ * A point on the named outer edge of a rectangle or L shape, `fraction` of the
+ * way along it (left to right, top to bottom), moved inside by the marker inset.
+ * For an L shape the top edge is the top of the upright arm and the right edge
+ * is the end of the bottom arm, so the marker stays on the drawn shape.
+ */
+function dimensionEdgePoint(
+  rect: LayoutRect,
+  shape: string,
+  edge: DimensionEdge,
+  fraction: number,
+): LayoutPoint {
+  const inset = DIMENSION_MARKER_INSET;
+  const left = rect.x;
+  const top = rect.y;
+  const right = rect.x + rect.width;
+  const bottom = rect.y + rect.height;
+  const thick = shape === 'l_shape' ? lShapeThickness(rect) : 0;
+  switch (edge) {
+    case 'top': {
+      const end = shape === 'l_shape' ? left + thick : right;
+      return { x: left + (end - left) * fraction, y: top + inset };
+    }
+    case 'right': {
+      const start = shape === 'l_shape' ? bottom - thick : top;
+      return { x: right - inset, y: start + (bottom - start) * fraction };
+    }
+    case 'bottom':
+      return { x: left + (right - left) * fraction, y: bottom - inset };
+    case 'left':
+    default:
+      return { x: left + inset, y: top + (bottom - top) * fraction };
+  }
+}
+
 function layoutDimension(
   spec: Extract<DiagramSpec, { type: 'dimension' }>,
   locale: string | undefined,
@@ -1223,20 +1271,38 @@ function layoutDimension(
     },
   ];
   const markers: Array<{ index: number; x: number; y: number }> = [];
-  const count = spec.sides.length;
-  for (let index = 0; index < count; index += 1) {
-    const angle = (Math.PI * 2 * index) / Math.max(1, count) - Math.PI / 2;
-    markers.push({
-      index,
-      x:
-        shapeRect.x +
-        shapeRect.width / 2 +
-        Math.cos(angle) * (shapeRect.width / 2 - 6),
-      y:
-        shapeRect.y +
-        shapeRect.height / 2 +
-        Math.sin(angle) * (shapeRect.height / 2 - 6),
+  if (spec.shape === 'rectangle' || spec.shape === 'l_shape') {
+    // Each marker points at the side it measures: the side's own `edge`, or
+    // top, right, bottom, left by list order. Never mirrored in Arabic.
+    const usedPerEdge = new Map<DimensionEdge, number>();
+    spec.sides.forEach((side, index) => {
+      const edge = side.edge ?? DIMENSION_DEFAULT_EDGES[index % 4]!;
+      const occurrence = usedPerEdge.get(edge) ?? 0;
+      usedPerEdge.set(edge, occurrence + 1);
+      const point = dimensionEdgePoint(
+        shapeRect,
+        spec.shape,
+        edge,
+        DIMENSION_EDGE_FRACTIONS[occurrence] ?? (occurrence + 1) / (occurrence + 2),
+      );
+      markers.push({ index, ...point });
     });
+  } else {
+    const count = spec.sides.length;
+    for (let index = 0; index < count; index += 1) {
+      const angle = (Math.PI * 2 * index) / Math.max(1, count) - Math.PI / 2;
+      markers.push({
+        index,
+        x:
+          shapeRect.x +
+          shapeRect.width / 2 +
+          Math.cos(angle) * (shapeRect.width / 2 - DIMENSION_MARKER_INSET),
+        y:
+          shapeRect.y +
+          shapeRect.height / 2 +
+          Math.sin(angle) * (shapeRect.height / 2 - DIMENSION_MARKER_INSET),
+      });
+    }
   }
   return {
     type: 'dimension',
diff --git a/projects/sanad/product/src/modules/visuals/prompts.ts b/projects/sanad/product/src/modules/visuals/prompts.ts
index df9f757..8964e59 100644
--- a/projects/sanad/product/src/modules/visuals/prompts.ts
+++ b/projects/sanad/product/src/modules/visuals/prompts.ts
@@ -64,7 +64,7 @@ export function buildVisualsPlanSystemPrompt(options?: {
     'Choose at most 2 pictures per step, in this order of preference:',
     '1. annotated_photo: use only when one of the supplied project photos shows the part this step is about. Return uploadId and at most 6 marks. Each mark is { label, box: [y0, x0, y1, x1], kind }. Box coordinates are integers from 0 to 1000 of the photo width and height. y0 < y1 and x0 < x1. The box area must be at least 1.5% and at most 90% of the photo. kind is one of part, look_here, danger, direction. Labels are short and plain, in the user language.',
     '2. manual_page: use only a supplied PDF document page that mentions a figure ("Fig.", "Figure", "الشكل") or an exploded view. Return documentId and page.',
-    '3. diagram: use for connections, order of parts, sizes, water or current flow, or right and wrong. Return a valid diagram object matching the supplied diagram schema. Use only the six allowed types: flow, assembly, section, dimension, sequence, compare. Labels are at most 40 characters. At most 12 nodes or 10 parts. Every number in a diagram must come from a supplied verified fact, measurement or calculation; in a dimension side put source: { kind: "fact"|"measurement"|"calculation", id: "<source id>" } and set value and unit to that source. Never invent a number or a source id.',
+    '3. diagram: use for connections, order of parts, sizes, water or current flow, or right and wrong. Return a valid diagram object matching the supplied diagram schema. Use only the six allowed types: flow, assembly, section, dimension, sequence, compare. Labels are at most 40 characters. At most 12 nodes or 10 parts. Every number in a diagram must come from a supplied verified fact, measurement or calculation; in a dimension side put source: { kind: "fact"|"measurement"|"calculation", id: "<source id>" } and set value and unit to that source; for a rectangle or l_shape also set edge: "top"|"right"|"bottom"|"left" to the side it measures (width on top or bottom, height on left or right). Never invent a number or a source id.',
     '4. illustration: use for a hand position, a movement, or what a tool looks like in use. Return brief and alt in the user language. Never choose an illustration to show an exact product.',
     `The guide risk level is ${riskLevel}. Never choose an illustration when the risk level is professional_only.`,
     'Do not choose a picture for a step when no kind fits. Never return more than 2 pictures per step.',
diff --git a/projects/sanad/product/tests/unit/visuals/components.test.ts b/projects/sanad/product/tests/unit/visuals/components.test.ts
index 2ab8cf4..3bf09e7 100644
--- a/projects/sanad/product/tests/unit/visuals/components.test.ts
+++ b/projects/sanad/product/tests/unit/visuals/components.test.ts
@@ -309,4 +309,34 @@ describe('visual components', () => {
     expect(tool).toContain('AI illustration, not your exact model');
     expect(tool).toContain('/api/uploads/tool-upload');
   });
+
+  it('draws a card-coloured background behind every flow edge label, after all edge lines', () => {
+    for (const direction of ['horizontal', 'vertical'] as const) {
+      const spec: DiagramSpec = {
+        type: 'flow',
+        direction,
+        nodes: [
+          { id: 'a', label: 'Water valve', kind: 'source' },
+          { id: 'b', label: 'Mixer', kind: 'part' },
+          { id: 'c', label: 'Tap outlet', kind: 'outlet' },
+        ],
+        edges: [
+          { from: 'a', to: 'b', kind: 'water', label: 'Cold water' },
+          { from: 'b', to: 'c', kind: 'water', label: 'Warm water' },
+        ],
+      };
+      for (const locale of ['en', 'ar'] as const) {
+        const html = wrap(createElement(Diagram, { spec, locale }), locale);
+        const backgrounds = html.match(/data-edge-label-bg=""/g) ?? [];
+        expect(backgrounds).toHaveLength(2);
+        const firstBackground = html.indexOf('data-edge-label-bg');
+        const edgeLines = [...html.matchAll(/<(?:path|line)[^>]*data-edge-index=/g)];
+        expect(edgeLines).toHaveLength(2);
+        for (const line of edgeLines) {
+          expect(line.index!).toBeLessThan(firstBackground);
+        }
+        expect(html).toMatch(/<rect data-edge-label-bg=""[^>]*fill="var\(--color-card\)"/);
+      }
+    }
+  });
 });
diff --git a/projects/sanad/product/tests/unit/visuals/layout.test.ts b/projects/sanad/product/tests/unit/visuals/layout.test.ts
index 0551b0a..1d9b67a 100644
--- a/projects/sanad/product/tests/unit/visuals/layout.test.ts
+++ b/projects/sanad/product/tests/unit/visuals/layout.test.ts
@@ -316,4 +316,49 @@ describe('diagram layout', () => {
       });
     }
   });
+
+  it('points each dimension marker at the side it measures, by edge or by list order', () => {
+    function rectangle(heightEdge?: 'left'): DiagramSpec {
+      return {
+        type: 'dimension',
+        shape: 'rectangle',
+        sides: [
+          {
+            id: 'w',
+            label: 'Width',
+            value: 40,
+            unit: 'cm',
+            source: { kind: 'measurement', id: 'm1' },
+          },
+          {
+            id: 'h',
+            label: 'Height',
+            value: 25,
+            unit: 'cm',
+            source: { kind: 'measurement', id: 'm2' },
+            ...(heightEdge ? { edge: heightEdge } : {}),
+          },
+        ],
+      };
+    }
+
+    const byOrder = layoutDiagram(rectangle(), { locale: 'en' });
+    const shape = byOrder.shapes[0]!.rect;
+    const middleY = shape.y + shape.height / 2;
+    expect(byOrder.markers[0]).toMatchObject({ x: shape.x + shape.width / 2, y: shape.y + 6 });
+    expect(byOrder.markers[1]).toMatchObject({ x: shape.x + shape.width - 6, y: middleY });
+
+    const byEdge = layoutDiagram(rectangle('left'), { locale: 'en' });
+    const edgeShape = byEdge.shapes[0]!.rect;
+    expect(byEdge.markers[1]).toMatchObject({
+      x: edgeShape.x + 6,
+      y: edgeShape.y + edgeShape.height / 2,
+    });
+
+    for (const spec of [rectangle(), rectangle('left')]) {
+      expect(layoutDiagram(spec, { locale: 'ar' }).markers).toEqual(
+        layoutDiagram(spec, { locale: 'en' }).markers,
+      );
+    }
+  });
 });
````
