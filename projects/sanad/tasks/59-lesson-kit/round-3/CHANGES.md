# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `cf3bae6`

## Files changed by this task so far

```
 projects/sanad/product/content/academy/dangerous-topics.json                |  99 +++++++
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json |  47 ++-
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json |  47 ++-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json |  34 ++-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json |  34 ++-
 .../product/content/academy/lessons/appliances/appl-rating-plate.ar.json    |  34 ++-
 .../product/content/academy/lessons/appliances/appl-rating-plate.en.json    |  34 ++-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.ar.json  |  34 ++-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.en.json  |  34 ++-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |  43 ++-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |  43 ++-
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |  32 ++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |  32 ++
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json    |  52 +++-
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.en.json    |  52 +++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.ar.json      |  50 +++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.en.json      |  48 ++-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json  |  36 ++-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json  |  34 ++-
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json   |  32 ++
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json   |  32 ++
 projects/sanad/product/messages/ar/academy.json                             |   2 +
 projects/sanad/product/messages/en/academy.json                             |   2 +
 projects/sanad/product/scripts/academy/check.ts                             |  40 +++
 projects/sanad/product/src/lib/claims-lite.ts                               |  70 +++++
 projects/sanad/product/src/lib/diagram-spec.ts                              | 230 ++++++++++++++
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |  52 +++-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   4 +-
 projects/sanad/product/src/modules/academy/content-checks.ts                | 576 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/loader.ts                        | 122 +++++++-
 projects/sanad/product/src/modules/academy/quiz.ts                          |   2 +
 projects/sanad/product/src/modules/academy/sample.ts                        |  58 ++++
 projects/sanad/product/src/modules/academy/types.ts                         |  29 +-
 projects/sanad/product/tests/e2e/academy.spec.ts                            |  49 +++
 projects/sanad/product/tests/fixtures/academy/good/courses.json             |  33 +++
 projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json    |   5 +
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json  | 108 +++++++
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json  | 116 ++++++++
 projects/sanad/product/tests/unit/academy/content.test.ts                   | 519 ++++++++++++++------------------
 projects/sanad/product/tests/unit/academy/kit.test.ts                       | 233 +++++++++++++++
 40 files changed, 2742 insertions(+), 391 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
index dfd83f4..aa64f33 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
@@ -18,23 +18,24 @@
       "type": "diagram",
       "heading": "تسلسل المكونات في شبكة الري بالتنقيط",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "source", "label": "مصدر المياه ومحبس الإغلاق" },
-          { "id": "backflow", "label": "صمام منع الارتداد" },
-          { "id": "filter", "label": "الفلتر الشبكي أو القرصي" },
-          { "id": "regulator", "label": "منظم الضغط" },
-          { "id": "mainline", "label": "الخط الرئيسي والمشعب" },
-          { "id": "laterals", "label": "الخطوط الفرعية والنقاطات" },
-          { "id": "ends", "label": "سدادات النهاية القابلة للغسل" }
+          { "id": "source", "label": "مصدر المياه ومحبس الإغلاق", "kind": "source" },
+          { "id": "backflow", "label": "صمام منع الارتداد", "kind": "control" },
+          { "id": "filter", "label": "الفلتر الشبكي أو القرصي", "kind": "part" },
+          { "id": "regulator", "label": "منظم الضغط", "kind": "control" },
+          { "id": "mainline", "label": "الخط الرئيسي والمشعب", "kind": "part" },
+          { "id": "laterals", "label": "الخطوط الفرعية والنقاطات", "kind": "outlet" },
+          { "id": "ends", "label": "سدادات النهاية القابلة للغسل", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "source", "to": "backflow" },
-          { "from": "backflow", "to": "filter" },
-          { "from": "filter", "to": "regulator" },
-          { "from": "regulator", "to": "mainline" },
-          { "from": "mainline", "to": "laterals" },
-          { "from": "laterals", "to": "ends" }
+          { "from": "source", "to": "backflow", "kind": "water" },
+          { "from": "backflow", "to": "filter", "kind": "water" },
+          { "from": "filter", "to": "regulator", "kind": "water" },
+          { "from": "regulator", "to": "mainline", "kind": "water" },
+          { "from": "mainline", "to": "laterals", "kind": "water" },
+          { "from": "laterals", "to": "ends", "kind": "water" }
         ],
         "notes": {
           "source": "ابدأ حيث يمكن عزل التغذية.",
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
index c0efbee..4a88ea3 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
@@ -18,23 +18,24 @@
       "type": "diagram",
       "heading": "Sequence of components in a drip irrigation network",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "source", "label": "Water source and shut-off valve" },
-          { "id": "backflow", "label": "Backflow preventer" },
-          { "id": "filter", "label": "Screen or disc filter" },
-          { "id": "regulator", "label": "Pressure regulator" },
-          { "id": "mainline", "label": "Mainline and manifold" },
-          { "id": "laterals", "label": "Drip laterals and emitters" },
-          { "id": "ends", "label": "Flushable end plugs" }
+          { "id": "source", "label": "Water source and shut-off valve", "kind": "source" },
+          { "id": "backflow", "label": "Backflow preventer", "kind": "control" },
+          { "id": "filter", "label": "Screen or disc filter", "kind": "part" },
+          { "id": "regulator", "label": "Pressure regulator", "kind": "control" },
+          { "id": "mainline", "label": "Mainline and manifold", "kind": "part" },
+          { "id": "laterals", "label": "Drip laterals and emitters", "kind": "outlet" },
+          { "id": "ends", "label": "Flushable end plugs", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "source", "to": "backflow" },
-          { "from": "backflow", "to": "filter" },
-          { "from": "filter", "to": "regulator" },
-          { "from": "regulator", "to": "mainline" },
-          { "from": "mainline", "to": "laterals" },
-          { "from": "laterals", "to": "ends" }
+          { "from": "source", "to": "backflow", "kind": "water" },
+          { "from": "backflow", "to": "filter", "kind": "water" },
+          { "from": "filter", "to": "regulator", "kind": "water" },
+          { "from": "regulator", "to": "mainline", "kind": "water" },
+          { "from": "mainline", "to": "laterals", "kind": "water" },
+          { "from": "laterals", "to": "ends", "kind": "water" }
         ],
         "notes": {
           "source": "Start where the supply can be isolated.",
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
index ce7cf19..667aac1 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
@@ -45,17 +45,18 @@
       "type": "diagram",
       "heading": "كيف ترتبط ملاحظات التربة",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "sample", "label": "عينة منطقة الجذور" },
-          { "id": "feel", "label": "الملمس الرطب" },
-          { "id": "ribbon", "label": "سلوك الشريط" },
-          { "id": "care", "label": "الري والعناية بالتربة" }
+          { "id": "sample", "label": "عينة منطقة الجذور", "kind": "source" },
+          { "id": "feel", "label": "الملمس الرطب", "kind": "sensor" },
+          { "id": "ribbon", "label": "سلوك الشريط", "kind": "sensor" },
+          { "id": "care", "label": "الري والعناية بالتربة", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "sample", "to": "feel" },
-          { "from": "feel", "to": "ribbon" },
-          { "from": "ribbon", "to": "care" }
+          { "from": "sample", "to": "feel", "kind": "signal" },
+          { "from": "feel", "to": "ribbon", "kind": "signal" },
+          { "from": "ribbon", "to": "care", "kind": "signal" }
         ],
         "notes": {
           "sample": "قارن أكثر من موقع ممثل للمنطقة.",
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
index 7c2f739..b0711b8 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
@@ -45,17 +45,18 @@
       "type": "diagram",
       "heading": "How soil observations connect",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "sample", "label": "Root-zone sample" },
-          { "id": "feel", "label": "Moist feel" },
-          { "id": "ribbon", "label": "Ribbon behaviour" },
-          { "id": "care", "label": "Water and soil care" }
+          { "id": "sample", "label": "Root-zone sample", "kind": "source" },
+          { "id": "feel", "label": "Moist feel", "kind": "sensor" },
+          { "id": "ribbon", "label": "Ribbon behaviour", "kind": "sensor" },
+          { "id": "care", "label": "Water and soil care", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "sample", "to": "feel" },
-          { "from": "feel", "to": "ribbon" },
-          { "from": "ribbon", "to": "care" }
+          { "from": "sample", "to": "feel", "kind": "signal" },
+          { "from": "feel", "to": "ribbon", "kind": "signal" },
+          { "from": "ribbon", "to": "care", "kind": "signal" }
         ],
         "notes": {
           "sample": "Compare more than one representative place.",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
index b21775b..41a6f0f 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
@@ -37,17 +37,18 @@
       "type": "diagram",
       "heading": "من لوحة البيانات إلى المرجع الصحيح",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "locate", "label": "العثور على اللوحة" },
-          { "id": "model", "label": "الطراز والإصدار" },
-          { "id": "serial", "label": "الرقم التسلسلي الفردي" },
-          { "id": "reference", "label": "المرجع المطابق" }
+          { "id": "locate", "label": "العثور على اللوحة", "kind": "source" },
+          { "id": "model", "label": "الطراز والإصدار", "kind": "part" },
+          { "id": "serial", "label": "الرقم التسلسلي الفردي", "kind": "part" },
+          { "id": "reference", "label": "المرجع المطابق", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "locate", "to": "model" },
-          { "from": "model", "to": "serial" },
-          { "from": "serial", "to": "reference" }
+          { "from": "locate", "to": "model", "kind": "signal" },
+          { "from": "model", "to": "serial", "kind": "signal" },
+          { "from": "serial", "to": "reference", "kind": "signal" }
         ],
         "notes": {
           "locate": "افحص إطارات الأبواب والجدران الداخلية المتاحة أولًا.",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
index 09b28b3..a17d315 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
@@ -37,17 +37,18 @@
       "type": "diagram",
       "heading": "From rating plate to the right document",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "locate", "label": "Locate the plate" },
-          { "id": "model", "label": "Model and revision" },
-          { "id": "serial", "label": "Individual serial" },
-          { "id": "reference", "label": "Matching reference" }
+          { "id": "locate", "label": "Locate the plate", "kind": "source" },
+          { "id": "model", "label": "Model and revision", "kind": "part" },
+          { "id": "serial", "label": "Individual serial", "kind": "part" },
+          { "id": "reference", "label": "Matching reference", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "locate", "to": "model" },
-          { "from": "model", "to": "serial" },
-          { "from": "serial", "to": "reference" }
+          { "from": "locate", "to": "model", "kind": "signal" },
+          { "from": "model", "to": "serial", "kind": "signal" },
+          { "from": "serial", "to": "reference", "kind": "signal" }
         ],
         "notes": {
           "locate": "Check accessible door frames and inner walls first.",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
index 2996e26..dbcec95 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
@@ -41,17 +41,18 @@
       "type": "diagram",
       "heading": "تسلسل العزل الآمن",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "control", "label": "الإيقاف الطبيعي" },
-          { "id": "unplug", "label": "القابس المفصول الظاهر" },
-          { "id": "settle", "label": "زوال الحرارة والحركة" },
-          { "id": "boundary", "label": "حدود عمل المالك" }
+          { "id": "control", "label": "الإيقاف الطبيعي", "kind": "control" },
+          { "id": "unplug", "label": "القابس المفصول الظاهر", "kind": "control" },
+          { "id": "settle", "label": "زوال الحرارة والحركة", "kind": "part" },
+          { "id": "boundary", "label": "حدود عمل المالك", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "control", "to": "unplug" },
-          { "from": "unplug", "to": "settle" },
-          { "from": "settle", "to": "boundary" }
+          { "from": "control", "to": "unplug", "kind": "power" },
+          { "from": "unplug", "to": "settle", "kind": "signal" },
+          { "from": "settle", "to": "boundary", "kind": "signal" }
         ],
         "notes": {
           "control": "دع الأجزاء المتحركة تتوقف عبر التحكم الطبيعي.",
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
index b66ef1a..c85828e 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
@@ -41,17 +41,18 @@
       "type": "diagram",
       "heading": "The safe-isolation sequence",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "control", "label": "Normal shutdown" },
-          { "id": "unplug", "label": "Visible disconnected plug" },
-          { "id": "settle", "label": "Heat and motion settle" },
-          { "id": "boundary", "label": "Owner work boundary" }
+          { "id": "control", "label": "Normal shutdown", "kind": "control" },
+          { "id": "unplug", "label": "Visible disconnected plug", "kind": "control" },
+          { "id": "settle", "label": "Heat and motion settle", "kind": "part" },
+          { "id": "boundary", "label": "Owner work boundary", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "control", "to": "unplug" },
-          { "from": "unplug", "to": "settle" },
-          { "from": "settle", "to": "boundary" }
+          { "from": "control", "to": "unplug", "kind": "power" },
+          { "from": "unplug", "to": "settle", "kind": "signal" },
+          { "from": "settle", "to": "boundary", "kind": "signal" }
         ],
         "notes": {
           "control": "Let moving parts stop through the normal control.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
index 84a94a0..0f6a791 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
@@ -23,21 +23,22 @@
       "type": "diagram",
       "heading": "نظرة عامة على الأنظمة الرئيسية أسفل الغطاء والهيكل",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "engine", "label": "المحرك" },
-          { "id": "radiator", "label": "المبرد وقربة سائل التبريد" },
-          { "id": "air-filter", "label": "علبة فلتر الهواء" },
-          { "id": "battery", "label": "البطارية وعلبة الفيوزات" },
-          { "id": "brake-fluid", "label": "خزان سائل المكابح" },
-          { "id": "washer-fluid", "label": "خزان ماء المساحات" }
+          { "id": "engine", "label": "المحرك", "kind": "part" },
+          { "id": "radiator", "label": "المبرد وقربة سائل التبريد", "kind": "part" },
+          { "id": "air-filter", "label": "علبة فلتر الهواء", "kind": "part" },
+          { "id": "battery", "label": "البطارية وعلبة الفيوزات", "kind": "source" },
+          { "id": "brake-fluid", "label": "خزان سائل المكابح", "kind": "part" },
+          { "id": "washer-fluid", "label": "خزان ماء المساحات", "kind": "part" }
         ],
         "edges": [
-          { "from": "engine", "to": "radiator" },
-          { "from": "radiator", "to": "air-filter" },
-          { "from": "air-filter", "to": "battery" },
-          { "from": "battery", "to": "brake-fluid" },
-          { "from": "brake-fluid", "to": "washer-fluid" }
+          { "from": "engine", "to": "radiator", "kind": "mechanical" },
+          { "from": "radiator", "to": "air-filter", "kind": "mechanical" },
+          { "from": "air-filter", "to": "battery", "kind": "mechanical" },
+          { "from": "battery", "to": "brake-fluid", "kind": "mechanical" },
+          { "from": "brake-fluid", "to": "washer-fluid", "kind": "mechanical" }
         ],
         "notes": {
           "engine": "حدد الوحدة المركزية قبل تتبع وصلاتها.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
index 54daa77..9732619 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
@@ -23,21 +23,22 @@
       "type": "diagram",
       "heading": "Overview of main under-bonnet and chassis systems",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "engine", "label": "Engine" },
-          { "id": "radiator", "label": "Radiator and coolant reservoir" },
-          { "id": "air-filter", "label": "Air filter box" },
-          { "id": "battery", "label": "Battery and fuse box" },
-          { "id": "brake-fluid", "label": "Brake fluid reservoir" },
-          { "id": "washer-fluid", "label": "Washer fluid tank" }
+          { "id": "engine", "label": "Engine", "kind": "part" },
+          { "id": "radiator", "label": "Radiator and coolant reservoir", "kind": "part" },
+          { "id": "air-filter", "label": "Air filter box", "kind": "part" },
+          { "id": "battery", "label": "Battery and fuse box", "kind": "source" },
+          { "id": "brake-fluid", "label": "Brake fluid reservoir", "kind": "part" },
+          { "id": "washer-fluid", "label": "Washer fluid tank", "kind": "part" }
         ],
         "edges": [
-          { "from": "engine", "to": "radiator" },
-          { "from": "radiator", "to": "air-filter" },
-          { "from": "air-filter", "to": "battery" },
-          { "from": "battery", "to": "brake-fluid" },
-          { "from": "brake-fluid", "to": "washer-fluid" }
+          { "from": "engine", "to": "radiator", "kind": "mechanical" },
+          { "from": "radiator", "to": "air-filter", "kind": "mechanical" },
+          { "from": "air-filter", "to": "battery", "kind": "mechanical" },
+          { "from": "battery", "to": "brake-fluid", "kind": "mechanical" },
+          { "from": "brake-fluid", "to": "washer-fluid", "kind": "mechanical" }
         ],
         "notes": {
           "engine": "Identify the central assembly before tracing its connections.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
index 029e0b6..376aa42 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
@@ -42,17 +42,18 @@
       "type": "diagram",
       "heading": "كيف ترتبط أفكار السلامة الرئيسية",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "surface", "label": "سطح ثابت" },
-          { "id": "support", "label": "تدعيم معتمد" },
-          { "id": "energy", "label": "الحرارة والحركة" },
-          { "id": "protection", "label": "الحماية الشخصية" }
+          { "id": "surface", "label": "سطح ثابت", "kind": "source" },
+          { "id": "support", "label": "تدعيم معتمد", "kind": "control" },
+          { "id": "energy", "label": "الحرارة والحركة", "kind": "part" },
+          { "id": "protection", "label": "الحماية الشخصية", "kind": "control" }
         ],
         "edges": [
-          { "from": "surface", "to": "support" },
-          { "from": "support", "to": "energy" },
-          { "from": "energy", "to": "protection" }
+          { "from": "surface", "to": "support", "kind": "mechanical" },
+          { "from": "support", "to": "energy", "kind": "mechanical" },
+          { "from": "energy", "to": "protection", "kind": "mechanical" }
         ],
         "notes": {
           "surface": "ابدأ بسيارة لا يمكن أن تتدحرج أو تتحرك.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
index f874f9c..38ee4e4 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
@@ -42,17 +42,18 @@
       "type": "diagram",
       "heading": "How the main safety ideas connect",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "surface", "label": "Stable surface" },
-          { "id": "support", "label": "Approved support" },
-          { "id": "energy", "label": "Heat and movement" },
-          { "id": "protection", "label": "Personal protection" }
+          { "id": "surface", "label": "Stable surface", "kind": "source" },
+          { "id": "support", "label": "Approved support", "kind": "control" },
+          { "id": "energy", "label": "Heat and movement", "kind": "part" },
+          { "id": "protection", "label": "Personal protection", "kind": "control" }
         ],
         "edges": [
-          { "from": "surface", "to": "support" },
-          { "from": "support", "to": "energy" },
-          { "from": "energy", "to": "protection" }
+          { "from": "surface", "to": "support", "kind": "mechanical" },
+          { "from": "support", "to": "energy", "kind": "mechanical" },
+          { "from": "energy", "to": "protection", "kind": "mechanical" }
         ],
         "notes": {
           "surface": "Begin with a vehicle that cannot roll or shift.",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
index eb51af7..665e731 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
@@ -32,17 +32,18 @@
       "type": "diagram",
       "heading": "أدوار الحماية في اللوحة",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "supply", "label": "التغذية والعداد" },
-          { "id": "isolation", "label": "العزل الرئيسي" },
-          { "id": "protection", "label": "أجهزة الحماية" },
-          { "id": "circuits", "label": "الدوائر الفرعية" }
+          { "id": "supply", "label": "التغذية والعداد", "kind": "source" },
+          { "id": "isolation", "label": "العزل الرئيسي", "kind": "control" },
+          { "id": "protection", "label": "أجهزة الحماية", "kind": "control" },
+          { "id": "circuits", "label": "الدوائر الفرعية", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "supply", "to": "isolation" },
-          { "from": "isolation", "to": "protection" },
-          { "from": "protection", "to": "circuits" }
+          { "from": "supply", "to": "isolation", "kind": "power" },
+          { "from": "isolation", "to": "protection", "kind": "power" },
+          { "from": "protection", "to": "circuits", "kind": "power" }
         ],
         "notes": {
           "supply": "قد تبقى أجزاء الدخول خطرة مع إيقاف المفتاح الرئيسي.",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
index ed0867b..f8e6f2a 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
@@ -32,17 +32,18 @@
       "type": "diagram",
       "heading": "The panel's protective roles",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "supply", "label": "Supply and meter" },
-          { "id": "isolation", "label": "Main isolation" },
-          { "id": "protection", "label": "Protective devices" },
-          { "id": "circuits", "label": "Branch circuits" }
+          { "id": "supply", "label": "Supply and meter", "kind": "source" },
+          { "id": "isolation", "label": "Main isolation", "kind": "control" },
+          { "id": "protection", "label": "Protective devices", "kind": "control" },
+          { "id": "circuits", "label": "Branch circuits", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "supply", "to": "isolation" },
-          { "from": "isolation", "to": "protection" },
-          { "from": "protection", "to": "circuits" }
+          { "from": "supply", "to": "isolation", "kind": "power" },
+          { "from": "isolation", "to": "protection", "kind": "power" },
+          { "from": "protection", "to": "circuits", "kind": "power" }
         ],
         "notes": {
           "supply": "Incoming parts can remain dangerous with the main switch off.",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
index 55173bb..8dd4f79 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
@@ -37,17 +37,18 @@
       "type": "diagram",
       "heading": "من علامة التحذير إلى الاستجابة الآمنة",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "observe", "label": "علامة تحذير ظاهرة" },
-          { "id": "distance", "label": "حافظ على مسافة آمنة" },
-          { "id": "record", "label": "سجل الظروف" },
-          { "id": "professional", "label": "مختص مرخّص" }
+          { "id": "observe", "label": "علامة تحذير ظاهرة", "kind": "sensor" },
+          { "id": "distance", "label": "حافظ على مسافة آمنة", "kind": "control" },
+          { "id": "record", "label": "سجل الظروف", "kind": "part" },
+          { "id": "professional", "label": "مختص مرخّص", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "observe", "to": "distance" },
-          { "from": "distance", "to": "record" },
-          { "from": "record", "to": "professional" }
+          { "from": "observe", "to": "distance", "kind": "signal" },
+          { "from": "distance", "to": "record", "kind": "signal" },
+          { "from": "record", "to": "professional", "kind": "signal" }
         ],
         "notes": {
           "observe": "تهم علامات الحرارة والتلف والرطوبة والروائح.",
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
index ebd2942..838334e 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
@@ -37,17 +37,18 @@
       "type": "diagram",
       "heading": "From warning sign to safe response",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "observe", "label": "Visible warning sign" },
-          { "id": "distance", "label": "Keep a safe distance" },
-          { "id": "record", "label": "Record the circumstances" },
-          { "id": "professional", "label": "Licensed professional" }
+          { "id": "observe", "label": "Visible warning sign", "kind": "sensor" },
+          { "id": "distance", "label": "Keep a safe distance", "kind": "control" },
+          { "id": "record", "label": "Record the circumstances", "kind": "part" },
+          { "id": "professional", "label": "Licensed professional", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "observe", "to": "distance" },
-          { "from": "distance", "to": "record" },
-          { "from": "record", "to": "professional" }
+          { "from": "observe", "to": "distance", "kind": "signal" },
+          { "from": "distance", "to": "record", "kind": "signal" },
+          { "from": "record", "to": "professional", "kind": "signal" }
         ],
         "notes": {
           "observe": "Heat marks, damage, moisture, and odours all matter.",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
index e9abe58..e2ba8c5 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
@@ -45,17 +45,18 @@
       "type": "diagram",
       "heading": "مسارا التغذية النظيفة والصرف",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "entry", "label": "دخول المياه النظيفة" },
-          { "id": "valves", "label": "محابس الإغلاق الفرعية" },
-          { "id": "fixtures", "label": "التركيبات والسيفونات" },
-          { "id": "drainage", "label": "مخرج الصرف" }
+          { "id": "entry", "label": "دخول المياه النظيفة", "kind": "source" },
+          { "id": "valves", "label": "محابس الإغلاق الفرعية", "kind": "control" },
+          { "id": "fixtures", "label": "التركيبات والسيفونات", "kind": "part" },
+          { "id": "drainage", "label": "مخرج الصرف", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "entry", "to": "valves" },
-          { "from": "valves", "to": "fixtures" },
-          { "from": "fixtures", "to": "drainage" }
+          { "from": "entry", "to": "valves", "kind": "water" },
+          { "from": "valves", "to": "fixtures", "kind": "water" },
+          { "from": "fixtures", "to": "drainage", "kind": "water" }
         ],
         "notes": {
           "entry": "اعرف نقطة العزل الرئيسية قبل أي طارئ.",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
index 747c270..39154da 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
@@ -45,17 +45,18 @@
       "type": "diagram",
       "heading": "Clean supply and drainage routes",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "entry", "label": "Clean water entry" },
-          { "id": "valves", "label": "Local shut-off valves" },
-          { "id": "fixtures", "label": "Fixtures and traps" },
-          { "id": "drainage", "label": "Drainage outlet" }
+          { "id": "entry", "label": "Clean water entry", "kind": "source" },
+          { "id": "valves", "label": "Local shut-off valves", "kind": "control" },
+          { "id": "fixtures", "label": "Fixtures and traps", "kind": "part" },
+          { "id": "drainage", "label": "Drainage outlet", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "entry", "to": "valves" },
-          { "from": "valves", "to": "fixtures" },
-          { "from": "fixtures", "to": "drainage" }
+          { "from": "entry", "to": "valves", "kind": "water" },
+          { "from": "valves", "to": "fixtures", "kind": "water" },
+          { "from": "fixtures", "to": "drainage", "kind": "water" }
         ],
         "notes": {
           "entry": "Know the main isolation point before an emergency.",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
index 47017ef..05060d7 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
@@ -40,17 +40,18 @@
       "type": "diagram",
       "heading": "دلائل التعرف على الأنبوب",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "service", "label": "التغذية أو الصرف" },
-          { "id": "material", "label": "علامات المادة" },
-          { "id": "joint", "label": "شكل الوصلة" },
-          { "id": "fitting", "label": "الوصلة المتوافقة" }
+          { "id": "service", "label": "التغذية أو الصرف", "kind": "source" },
+          { "id": "material", "label": "علامات المادة", "kind": "sensor" },
+          { "id": "joint", "label": "شكل الوصلة", "kind": "part" },
+          { "id": "fitting", "label": "الوصلة المتوافقة", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "service", "to": "material" },
-          { "from": "material", "to": "joint" },
-          { "from": "joint", "to": "fitting" }
+          { "from": "service", "to": "material", "kind": "signal" },
+          { "from": "material", "to": "joint", "kind": "signal" },
+          { "from": "joint", "to": "fitting", "kind": "signal" }
         ],
         "notes": {
           "service": "حدد ما ينقله الأنبوب قبل مقارنة القطع.",
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
index f2d6376..1193e89 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
@@ -40,17 +40,18 @@
       "type": "diagram",
       "heading": "Clues for identifying a pipe",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "service", "label": "Supply or drainage" },
-          { "id": "material", "label": "Material markings" },
-          { "id": "joint", "label": "Joint style" },
-          { "id": "fitting", "label": "Compatible fitting" }
+          { "id": "service", "label": "Supply or drainage", "kind": "source" },
+          { "id": "material", "label": "Material markings", "kind": "sensor" },
+          { "id": "joint", "label": "Joint style", "kind": "part" },
+          { "id": "fitting", "label": "Compatible fitting", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "service", "to": "material" },
-          { "from": "material", "to": "joint" },
-          { "from": "joint", "to": "fitting" }
+          { "from": "service", "to": "material", "kind": "signal" },
+          { "from": "material", "to": "joint", "kind": "signal" },
+          { "from": "joint", "to": "fitting", "kind": "signal" }
         ],
         "notes": {
           "service": "Establish what the pipe carries before comparing parts.",
diff --git a/projects/sanad/product/src/lib/diagram-spec.ts b/projects/sanad/product/src/lib/diagram-spec.ts
index e1e36fd..82710ec 100644
--- a/projects/sanad/product/src/lib/diagram-spec.ts
+++ b/projects/sanad/product/src/lib/diagram-spec.ts
@@ -2,96 +2,206 @@ import { z } from 'zod';
 
 /**
  * Pure diagram data shared by lesson files, scripts and the visual renderer.
- * Lesson readers must not add numeric measurements: `dimension` is reserved for
- * calculated or documented product visuals and is rejected in lesson content.
+ * Task 16 draws this contract; it must not change its shape. Lesson content
+ * additionally rejects `dimension`, including dimensions nested in `compare`.
  */
 const idSchema = z.string().trim().min(1);
 const labelSchema = z.string().trim().min(1).max(40);
-const noteSchema = z.string().trim().min(1);
+const noteSchema = z.string();
 const notesSchema = z.record(idSchema, noteSchema).optional();
 
 const nodeSchema = z
-  .object({ id: idSchema, label: labelSchema })
+  .object({
+    id: idSchema,
+    label: labelSchema,
+    icon: z.string().optional(),
+    kind: z.enum(['source', 'part', 'control', 'sensor', 'outlet']),
+  })
   .strict();
-const partSchema = nodeSchema;
-const edgeSchema = z
+
+const partSchema = z
   .object({
-    from: idSchema,
-    to: idSchema,
-    label: labelSchema.optional(),
+    id: idSchema,
+    label: labelSchema,
+    shape: z.enum(['cylinder', 'ring', 'plate', 'bolt', 'box', 'seal', 'pipe']),
+    note: noteSchema.optional(),
   })
   .strict();
 
 const flowSchema = z
   .object({
-    kind: z.literal('flow'),
-    nodes: z.array(nodeSchema).min(1).max(12),
-    edges: z.array(edgeSchema),
+    type: z.literal('flow'),
+    direction: z.enum(['horizontal', 'vertical']),
+    nodes: z.array(nodeSchema).min(2).max(12),
+    edges: z.array(
+      z
+        .object({
+          from: idSchema,
+          to: idSchema,
+          label: labelSchema.optional(),
+          kind: z.enum(['water', 'power', 'air', 'fuel', 'signal', 'mechanical']),
+        })
+        .strict(),
+    ),
     notes: notesSchema,
   })
   .strict();
 
 const assemblySchema = z
   .object({
-    kind: z.literal('assembly'),
-    parts: z.array(partSchema).min(1).max(10),
+    type: z.literal('assembly'),
+    axis: z.enum(['horizontal', 'vertical']),
+    parts: z.array(partSchema).min(2).max(10),
     notes: notesSchema,
   })
   .strict();
 
 const sectionSchema = z
   .object({
-    kind: z.literal('section'),
-    parts: z.array(partSchema).min(1).max(10),
+    type: z.literal('section'),
+    direction: z.enum(['top_to_bottom', 'left_to_right']),
+    layers: z.array(
+      z
+        .object({
+          id: idSchema,
+          label: labelSchema,
+          thickness: z.enum(['thin', 'medium', 'thick']),
+        })
+        .strict(),
+    ).min(2).max(10),
     notes: notesSchema,
   })
   .strict();
 
 const dimensionSchema = z
   .object({
-    kind: z.literal('dimension'),
-    nodes: z
-      .array(
-        z
-          .object({
-            id: idSchema,
-            label: labelSchema,
-            value: z.number().finite(),
-            unit: z.string().trim().min(1),
-          })
-          .strict(),
-      )
-      .min(1)
-      .max(12),
+    type: z.literal('dimension'),
+    shape: z.enum(['rectangle', 'triangle', 'circle', 'cylinder', 'l_shape']),
+    sides: z.array(
+      z
+        .object({
+          id: idSchema,
+          label: labelSchema,
+          value: z.number().finite(),
+          unit: z.string().trim().min(1),
+          source: z
+            .object({
+              kind: z.enum(['fact', 'measurement', 'calculation']),
+              id: idSchema,
+            })
+            .strict(),
+        })
+        .strict(),
+    ).min(1).max(6),
     notes: notesSchema,
   })
   .strict();
 
-const compareSchema = z
+const sequenceSchema = z
   .object({
-    kind: z.literal('compare'),
-    nodes: z
-      .array(
-        nodeSchema
-          .extend({ side: z.enum(['left', 'right']) })
-          .strict(),
-      )
-      .min(2)
-      .max(12),
+    type: z.literal('sequence'),
+    boxes: z.array(
+      z.object({ id: idSchema, label: labelSchema }).strict(),
+    ).min(3).max(6),
     notes: notesSchema,
   })
   .strict();
 
-const sequenceSchema = z
+const nonCompareDiagramSchema = z.discriminatedUnion('type', [
+  flowSchema,
+  assemblySchema,
+  sectionSchema,
+  dimensionSchema,
+  sequenceSchema,
+]);
+
+const compareSchema = z
   .object({
-    kind: z.literal('sequence'),
-    nodes: z.array(nodeSchema).min(1).max(12),
+    type: z.literal('compare'),
+    right: nonCompareDiagramSchema,
+    wrong: nonCompareDiagramSchema,
+    reason: z.string().trim().min(1).max(200),
     notes: notesSchema,
   })
   .strict();
 
+type DiagramInput = z.input<typeof nonCompareDiagramSchema> | z.input<typeof compareSchema>;
+type IssueContext = z.RefinementCtx;
+
+function itemIds(spec: Exclude<DiagramInput, { type: 'compare' }>): string[] {
+  switch (spec.type) {
+    case 'flow': return spec.nodes.map((item) => item.id);
+    case 'assembly': return spec.parts.map((item) => item.id);
+    case 'section': return spec.layers.map((item) => item.id);
+    case 'dimension': return spec.sides.map((item) => item.id);
+    case 'sequence': return spec.boxes.map((item) => item.id);
+  }
+}
+
+function collectionPath(spec: Exclude<DiagramInput, { type: 'compare' }>): string {
+  switch (spec.type) {
+    case 'flow': return 'nodes';
+    case 'assembly': return 'parts';
+    case 'section': return 'layers';
+    case 'dimension': return 'sides';
+    case 'sequence': return 'boxes';
+  }
+}
+
+function validateIdsAndNotes(
+  ids: string[],
+  notes: Record<string, string> | undefined,
+  pathPrefix: Array<string | number>,
+  collection: string,
+  ctx: IssueContext,
+): void {
+  const seen = new Set<string>();
+  for (const id of ids) {
+    if (seen.has(id)) {
+      ctx.addIssue({
+        code: 'custom',
+        message: `Duplicate diagram id "${id}".`,
+        path: [...pathPrefix, collection],
+      });
+    }
+    seen.add(id);
+  }
+  for (const id of Object.keys(notes ?? {})) {
+    if (!seen.has(id)) {
+      ctx.addIssue({
+        code: 'custom',
+        message: `Diagram note references unknown id "${id}".`,
+        path: [...pathPrefix, 'notes', id],
+      });
+    }
+  }
+}
+
+function validateSingleDiagram(
+  spec: Exclude<DiagramInput, { type: 'compare' }>,
+  pathPrefix: Array<string | number>,
+  ctx: IssueContext,
+): void {
+  const ids = itemIds(spec);
+  validateIdsAndNotes(ids, spec.notes, pathPrefix, collectionPath(spec), ctx);
+  if (spec.type === 'flow') {
+    const known = new Set(ids);
+    for (const [index, edge] of spec.edges.entries()) {
+      for (const key of ['from', 'to'] as const) {
+        if (!known.has(edge[key])) {
+          ctx.addIssue({
+            code: 'custom',
+            message: `Diagram edge references unknown id "${edge[key]}".`,
+            path: [...pathPrefix, 'edges', index, key],
+          });
+        }
+      }
+    }
+  }
+}
+
 export const diagramSpecSchema = z
-  .discriminatedUnion('kind', [
+  .discriminatedUnion('type', [
     flowSchema,
     assemblySchema,
     sectionSchema,
@@ -100,40 +210,19 @@ export const diagramSpecSchema = z
     sequenceSchema,
   ])
   .superRefine((spec, ctx) => {
-    const items = 'nodes' in spec ? spec.nodes : spec.parts;
-    const ids = new Set<string>();
-    for (const item of items) {
-      if (ids.has(item.id)) {
-        ctx.addIssue({
-          code: 'custom',
-          message: `Duplicate diagram id "${item.id}".`,
-          path: ['nodes' in spec ? 'nodes' : 'parts'],
-        });
-      }
-      ids.add(item.id);
-    }
-    for (const id of Object.keys(spec.notes ?? {})) {
-      if (!ids.has(id)) {
-        ctx.addIssue({
-          code: 'custom',
-          message: `Diagram note references unknown id "${id}".`,
-          path: ['notes', id],
-        });
-      }
-    }
-    if (spec.kind === 'flow') {
-      for (const [index, edge] of spec.edges.entries()) {
-        for (const key of ['from', 'to'] as const) {
-          if (!ids.has(edge[key])) {
-            ctx.addIssue({
-              code: 'custom',
-              message: `Diagram edge references unknown id "${edge[key]}".`,
-              path: ['edges', index, key],
-            });
-          }
-        }
-      }
+    if (spec.type !== 'compare') {
+      validateSingleDiagram(spec, [], ctx);
+      return;
     }
+    validateSingleDiagram(spec.right, ['right'], ctx);
+    validateSingleDiagram(spec.wrong, ['wrong'], ctx);
+    validateIdsAndNotes(
+      [...itemIds(spec.right), ...itemIds(spec.wrong)],
+      spec.notes,
+      [],
+      'right',
+      ctx,
+    );
   });
 
 export type DiagramSpec = z.infer<typeof diagramSpecSchema>;
diff --git a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
index cd81798..6ecf410 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
@@ -14,6 +14,28 @@ import { Card, Notice, RichText, Tech, Term } from '@/components/ui';
 import { cn } from '@/lib/cn';
 import type { DiagramSpec, LessonContentPublic } from '../types';
 
+type DiagramListItem = { id: string; label: string; note?: string };
+
+function diagramListItems(spec: DiagramSpec): DiagramListItem[] {
+  if (spec.type === 'compare') {
+    return [...diagramListItems(spec.right), ...diagramListItems(spec.wrong)];
+  }
+  const items = spec.type === 'flow'
+    ? spec.nodes
+    : spec.type === 'assembly'
+      ? spec.parts
+      : spec.type === 'section'
+        ? spec.layers
+        : spec.type === 'dimension'
+          ? spec.sides
+          : spec.boxes;
+  return items.map((item) => ({
+    id: item.id,
+    label: item.label,
+    note: spec.notes?.[item.id] ?? ('note' in item ? item.note : undefined),
+  }));
+}
+
 export type LessonBodyProps = {
   content: LessonContentPublic;
   renderDiagram?: (spec: DiagramSpec, heading: string) => ReactNode;
@@ -268,7 +290,7 @@ export function LessonBody({
             );
 
           case 'diagram': {
-            const diagramItems = 'nodes' in block.spec ? block.spec.nodes : block.spec.parts;
+            const diagramItems = diagramListItems(block.spec);
             return (
               <figure
                 key={blockId}
@@ -288,8 +310,8 @@ export function LessonBody({
                       {diagramItems.map((item) => (
                         <li key={item.id}>
                           <span className="font-medium">{item.label}</span>
-                          {block.spec.notes?.[item.id] ? (
-                            <span className="mt-0.5 block text-muted">{block.spec.notes[item.id]}</span>
+                          {item.note ? (
+                            <span className="mt-0.5 block text-muted">{item.note}</span>
                           ) : null}
                         </li>
                       ))}
diff --git a/projects/sanad/product/src/modules/academy/content-checks.ts b/projects/sanad/product/src/modules/academy/content-checks.ts
index 3ac916c..55083f6 100644
--- a/projects/sanad/product/src/modules/academy/content-checks.ts
+++ b/projects/sanad/product/src/modules/academy/content-checks.ts
@@ -3,6 +3,7 @@ import fs from 'node:fs';
 import path from 'node:path';
 import { z } from 'zod';
 import { claimsLite } from '@/lib/claims-lite';
+import type { DiagramSpec } from '@/lib/diagram-spec';
 import {
   coursesFileSchema,
   lessonContentSchema,
@@ -84,6 +85,21 @@ function readJson(file: string): unknown {
   return JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
 }
 
+function knownCategorySlugs(dir: string, base: CoursesFile): Set<string> {
+  const productCategories = path.resolve(dir, '..', 'categories.json');
+  const localCategories = path.join(dir, 'categories.json');
+  const categoriesFile = fs.existsSync(productCategories) ? productCategories : localCategories;
+  if (!fs.existsSync(categoriesFile)) {
+    return new Set(base.categories.map((category) => category.slug));
+  }
+  try {
+    const parsed = z.array(z.object({ slug: z.string() }).passthrough()).parse(readJson(categoriesFile));
+    return new Set(parsed.map((category) => category.slug));
+  } catch {
+    return new Set();
+  }
+}
+
 function jsonFiles(dir: string, suffix?: RegExp): string[] {
   if (!fs.existsSync(dir)) return [];
   const output: string[] = [];
@@ -254,8 +270,20 @@ function checkSyllabusFile(
 
 function checkPrerequisites(outline: CoursesFile, file: string, issues: AcademyContentIssue[]): void {
   const locations = new Map<string, LessonLocation>();
+  const moduleFields = new Map<string, string>();
   for (const category of outline.categories) {
-    for (const location of categoryLessons(category)) locations.set(location.outline.slug, location);
+    for (const level of category.levels) {
+      for (const courseModule of level.modules) {
+        const previousField = moduleFields.get(courseModule.slug);
+        if (previousField) error(issues, file, `Duplicate module slug "${courseModule.slug}" in fields "${previousField}" and "${category.slug}".`, { field: category.slug });
+        moduleFields.set(courseModule.slug, category.slug);
+      }
+    }
+    for (const location of categoryLessons(category)) {
+      const previous = locations.get(location.outline.slug);
+      if (previous) error(issues, file, `Duplicate lesson slug "${location.outline.slug}" in fields "${previous.field}" and "${location.field}".`, { field: location.field, slug: location.outline.slug });
+      locations.set(location.outline.slug, location);
+    }
   }
   const state = new Map<string, 1 | 2>();
   const visit = (slug: string, trail: string[]): void => {
@@ -315,6 +343,10 @@ function checkClaims(content: LessonContent, file: string, issues: AcademyConten
   }
 }
 
+function hasDimension(spec: DiagramSpec): boolean {
+  return spec.type === 'dimension' || (spec.type === 'compare' && (hasDimension(spec.right) || hasDimension(spec.wrong)));
+}
+
 function checkLessonContent(
   content: LessonContent,
   file: string,
@@ -345,7 +377,7 @@ function checkLessonContent(
   if (!content.blocks.some((block) => block.type === 'terms')) error(issues, file, 'Lesson must include a terms block.', extra);
   const diagrams = content.blocks.filter((block) => block.type === 'diagram');
   if (diagrams.length === 0) error(issues, file, 'Lesson must include at least one diagram.', extra);
-  if (diagrams.some((block) => block.type === 'diagram' && block.spec.kind === 'dimension')) error(issues, file, 'Lesson diagrams may not use dimension specs.', extra);
+  if (diagrams.some((block) => block.type === 'diagram' && hasDimension(block.spec))) error(issues, file, 'Lesson diagrams may not use dimension specs, including inside compare diagrams.', extra);
   if (content.quiz.length < 5 || content.quiz.length > 6) error(issues, file, `Quiz must contain 5-6 questions (found ${content.quiz.length}).`, extra);
   for (const question of content.quiz) {
     if (question.options.length < 3 || question.options.length > 4) error(issues, file, `Quiz question "${question.id}" must have 3-4 options.`, extra);
@@ -403,6 +435,7 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
   if (!base) return { ok: false, issues, lessons: [], notWrittenYet: { count: 0, slugs: [] } };
 
   const baseByField = new Map(base.categories.map((category) => [category.slug, category]));
+  const knownCategories = knownCategorySlugs(dir, base);
   const knownSlugs = new Map<string, { field: string; level: number }>();
   for (const category of base.categories) {
     for (const location of categoryLessons(category)) {
@@ -431,17 +464,17 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
       continue;
     }
     const category = syllabus.categories[0]!;
-    for (const location of categoryLessons(category)) {
-      knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
-    }
     const original = baseByField.get(field);
-    if (!original) {
-      error(issues, relative, `Syllabus field "${field}" is absent from courses.json.`, { field });
+    if (!original && !knownCategories.has(field)) {
+      error(issues, relative, `Syllabus field "${field}" is missing from content/categories.json.`, { field });
       continue;
     }
+    for (const location of categoryLessons(category)) {
+      knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
+    }
     const replacements = new Map(categoryLessons(category).map((location) => [location.outline.slug, location]));
     const missing: string[] = [];
-    for (const old of categoryLessons(original)) {
+    for (const old of original ? categoryLessons(original) : []) {
       const replacement = replacements.get(old.outline.slug);
       if (!replacement) missing.push(old.outline.slug);
       else if (replacement.level !== old.level || replacement.moduleSlug !== old.moduleSlug) {
@@ -451,7 +484,7 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
     if (missing.length > 0) error(issues, relative, `Syllabus drops existing slug(s): ${missing.join(', ')}.`, { field });
     const index = effective.categories.findIndex((item) => item.slug === field);
     if (index >= 0) effective.categories[index] = selectedCategory(category, options);
-    else if (!options.field) effective.categories.push(selectedCategory(category, options));
+    else effective.categories.push(selectedCategory(category, options));
   }
 
   checkPrerequisites(effective, options.field ? `syllabus/${options.field}.json` : 'courses.json + syllabus', issues);
diff --git a/projects/sanad/product/src/modules/academy/loader.ts b/projects/sanad/product/src/modules/academy/loader.ts
index 1e32af8..8a6ec83 100644
--- a/projects/sanad/product/src/modules/academy/loader.ts
+++ b/projects/sanad/product/src/modules/academy/loader.ts
@@ -2,6 +2,7 @@
 import crypto from 'node:crypto';
 import fs from 'node:fs';
 import path from 'node:path';
+import { z } from 'zod';
 import type { Db } from '../../db/client';
 import { resolveProductPath } from '../../db/migrate';
 import {
@@ -226,10 +227,25 @@ type ParsedLessonFile = {
   content: LessonContent;
 };
 
+function knownCategorySlugs(coursesFile: string, base: CoursesFile): Set<string> {
+  const productCategories = path.resolve(path.dirname(coursesFile), '..', 'categories.json');
+  const localCategories = path.join(path.dirname(coursesFile), 'categories.json');
+  const categoriesFile = fs.existsSync(productCategories) ? productCategories : localCategories;
+  if (!fs.existsSync(categoriesFile)) {
+    return new Set(base.categories.map((category) => category.slug));
+  }
+  const parsed = z.array(z.object({ slug: z.string() }).passthrough()).parse(
+    readJsonFile(categoriesFile),
+  );
+  return new Set(parsed.map((category) => category.slug));
+}
+
 function applySyllabusFiles(
   base: CoursesFile,
   syllabusFiles: string[],
+  coursesFile: string,
 ): { outline: CoursesFile; versionByCategory: Map<string, number> } {
+  const knownCategories = knownCategorySlugs(coursesFile, base);
   const categories = new Map(base.categories.map((category) => [category.slug, category]));
   const versionByCategory = new Map(base.categories.map((category) => [category.slug, base.version]));
   for (const syllabusFile of syllabusFiles) {
@@ -242,9 +258,9 @@ function applySyllabusFiles(
     }
     const replacement = parsed.categories[0]!;
     const original = categories.get(expectedField);
-    if (!original) {
+    if (!original && !knownCategories.has(expectedField)) {
       throw new Error(
-        `Syllabus file "${syllabusFile}" has no matching field in the starting courses file.`,
+        `Syllabus file "${syllabusFile}" has field "${expectedField}" which is missing from "${path.resolve(path.dirname(coursesFile), '..', 'categories.json')}".`,
       );
     }
     const replacementLessons = new Map<
@@ -262,18 +278,20 @@ function applySyllabusFiles(
       }
     }
     const missing: string[] = [];
-    for (const oldLevel of original.levels) {
-      for (const oldModule of oldLevel.modules) {
-        for (const oldLesson of oldModule.lessons) {
-          const current = replacementLessons.get(oldLesson.slug);
-          if (!current) missing.push(oldLesson.slug);
-          else if (
-            current.level !== oldLevel.level ||
-            current.moduleSlug !== oldModule.slug
-          ) {
-            throw new Error(
-              `Syllabus file "${syllabusFile}" moves existing lesson "${oldLesson.slug}" from level ${oldLevel.level}, module "${oldModule.slug}".`,
-            );
+    if (original) {
+      for (const oldLevel of original.levels) {
+        for (const oldModule of oldLevel.modules) {
+          for (const oldLesson of oldModule.lessons) {
+            const current = replacementLessons.get(oldLesson.slug);
+            if (!current) missing.push(oldLesson.slug);
+            else if (
+              current.level !== oldLevel.level ||
+              current.moduleSlug !== oldModule.slug
+            ) {
+              throw new Error(
+                `Syllabus file "${syllabusFile}" moves existing lesson "${oldLesson.slug}" from level ${oldLevel.level}, module "${oldModule.slug}".`,
+              );
+            }
           }
         }
       }
@@ -319,6 +337,7 @@ export async function loadAcademyContent(
   const { outline, versionByCategory } = applySyllabusFiles(
     startingOutline,
     syllabusFiles,
+    coursesFile,
   );
 
   const lessonCategoryBySlug = new Map<string, string>();
diff --git a/projects/sanad/product/tests/e2e/academy.spec.ts b/projects/sanad/product/tests/e2e/academy.spec.ts
index 3b44680..804c875 100644
--- a/projects/sanad/product/tests/e2e/academy.spec.ts
+++ b/projects/sanad/product/tests/e2e/academy.spec.ts
@@ -153,7 +153,7 @@ type StarterFormatLesson = {
         type: 'diagram';
         heading: string;
         spec: {
-          kind: string;
+          type: string;
           nodes?: Array<{ id: string; label: string }>;
           notes?: Record<string, string>;
         };
diff --git a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
index 26ef46f..6d4b0c2 100644
--- a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
+++ b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
@@ -13,15 +13,16 @@
       "type": "diagram",
       "heading": "مسار المياه",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "entry", "label": "دخول المياه" },
-          { "id": "valve", "label": "محبس العزل" },
-          { "id": "fixture", "label": "التركيبة" }
+          { "id": "entry", "label": "دخول المياه", "kind": "source" },
+          { "id": "valve", "label": "محبس العزل", "kind": "control" },
+          { "id": "fixture", "label": "التركيبة", "kind": "part" }
         ],
         "edges": [
-          { "from": "entry", "to": "valve" },
-          { "from": "valve", "to": "fixture" }
+          { "from": "entry", "to": "valve", "kind": "water" },
+          { "from": "valve", "to": "fixture", "kind": "water" }
         ],
         "notes": {
           "entry": "نقطة بداية المسار الظاهر.",
diff --git a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
index 7ea786d..03ce92d 100644
--- a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
+++ b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
@@ -13,17 +13,18 @@
       "type": "diagram",
       "heading": "The visible household water route",
       "spec": {
-        "kind": "flow",
+        "type": "flow",
+        "direction": "horizontal",
         "nodes": [
-          { "id": "entry", "label": "Water entry" },
-          { "id": "valve", "label": "Isolation point" },
-          { "id": "fixture", "label": "Fixture" },
-          { "id": "drain", "label": "Drainage" }
+          { "id": "entry", "label": "Water entry", "kind": "source" },
+          { "id": "valve", "label": "Isolation point", "kind": "control" },
+          { "id": "fixture", "label": "Fixture", "kind": "part" },
+          { "id": "drain", "label": "Drainage", "kind": "outlet" }
         ],
         "edges": [
-          { "from": "entry", "to": "valve" },
-          { "from": "valve", "to": "fixture" },
-          { "from": "fixture", "to": "drain" }
+          { "from": "entry", "to": "valve", "kind": "water" },
+          { "from": "valve", "to": "fixture", "kind": "water" },
+          { "from": "fixture", "to": "drain", "kind": "water" }
         ],
         "notes": {
           "entry": "The beginning of the route you can identify.",
diff --git a/projects/sanad/product/tests/unit/academy/content.test.ts b/projects/sanad/product/tests/unit/academy/content.test.ts
index 77d02bf..dcc5ae2 100644
--- a/projects/sanad/product/tests/unit/academy/content.test.ts
+++ b/projects/sanad/product/tests/unit/academy/content.test.ts
@@ -76,6 +76,44 @@ describe('academy content checks', () => {
     expect(claimsLite('3 steps')).toEqual([]);
   });
 
+  it('allows a new category-listed syllabus field and rejects one absent from categories', () => {
+    fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
+    const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', 'academy-new-field-content-'));
+    try {
+      fs.cpSync(fixtureRoot, dir, { recursive: true });
+      writeJson(path.join(dir, 'categories.json'), [{ slug: 'plumbing' }, { slug: 'solar' }]);
+      const source = readJson<CoursesFile>(path.join(dir, 'courses.json'));
+      const template = source.categories[0]!.levels[0]!.modules[0]!.lessons[0]!;
+      const levels = ([1, 2, 3, 4] as const).map((levelNumber) => ({
+        level: levelNumber,
+        modules: Array.from({ length: 3 }, (_, moduleIndex) => {
+          const lessonCount = moduleIndex === 0 ? 4 : 3;
+          return {
+            slug: `fixture-solar-module-${levelNumber}-${moduleIndex}`,
+            title: { en: `Solar module ${levelNumber} ${moduleIndex}`, ar: `وحدة شمسية ${levelNumber} ${moduleIndex}` },
+            summary: { en: 'Observation-only solar learning.', ar: 'تعلم الملاحظة الآمنة للطاقة الشمسية.' },
+            lessons: Array.from({ length: lessonCount }, (__, lessonIndex) => ({
+              ...template,
+              slug: `fixture-solar-${levelNumber}-${moduleIndex}-${lessonIndex}`,
+              title: { en: `Solar awareness topic ${levelNumber} ${moduleIndex} ${lessonIndex}`, ar: `موضوع شمسي ${levelNumber} ${moduleIndex} ${lessonIndex}` },
+              requires: [],
+            })),
+          };
+        }),
+      }));
+      writeJson(path.join(dir, 'syllabus', 'solar.json'), { version: 2, categories: [{ slug: 'solar', levels }] });
+      const accepted = checkAcademyContent(dir, { field: 'solar' });
+      expect(accepted.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+      expect(accepted.notWrittenYet.count).toBe(40);
+
+      writeJson(path.join(dir, 'syllabus', 'unknown.json'), { version: 2, categories: [{ slug: 'unknown', levels }] });
+      const rejected = checkAcademyContent(dir, { field: 'unknown' });
+      expect(rejected.issues.some((issue) => /missing from content\/categories\.json/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+
   const cases: Array<{
     name: string;
     expected: RegExp;
@@ -166,7 +204,29 @@ describe('academy content checks', () => {
       name: 'dimension diagram in lesson',
       expected: /may not use dimension specs/i,
       mutate: (dir) => editLesson(dir, 'en', (lesson) => {
-        diagramBlock(lesson).spec = { kind: 'dimension', nodes: [{ id: 'entry', label: 'Entry', value: 1, unit: 'bar' }] };
+        diagramBlock(lesson).spec = {
+          type: 'dimension',
+          shape: 'rectangle',
+          sides: [{ id: 'entry', label: 'Entry', value: 1, unit: 'bar', source: { kind: 'measurement', id: 'm1' } }],
+        };
+      }),
+    },
+    {
+      name: 'dimension diagram nested in compare',
+      expected: /may not use dimension specs/i,
+      mutate: (dir) => editLesson(dir, 'en', (lesson) => {
+        const original = diagramBlock(lesson).spec;
+        if (original.type !== 'flow') throw new Error('Expected a flow fixture.');
+        diagramBlock(lesson).spec = {
+          type: 'compare',
+          right: original,
+          wrong: {
+            type: 'dimension',
+            shape: 'circle',
+            sides: [{ id: 'width', label: 'Width', value: 1, unit: 'bar', source: { kind: 'fact', id: 'f1' } }],
+          },
+          reason: 'The documented route avoids an unsupported measurement.',
+        };
       }),
     },
     {
diff --git a/projects/sanad/product/tests/unit/academy/kit.test.ts b/projects/sanad/product/tests/unit/academy/kit.test.ts
index 4c67574..adb6ab8 100644
--- a/projects/sanad/product/tests/unit/academy/kit.test.ts
+++ b/projects/sanad/product/tests/unit/academy/kit.test.ts
@@ -44,19 +44,59 @@ function makeSyllabus(dir: string, dropStarter = false): string {
 }
 
 describe('lesson kit primitives', () => {
-  it('supports all six diagram kinds and enforces ids, labels, and collection limits', () => {
+  it('supports all six diagram types and enforces their final contract', () => {
+    const flow = {
+      type: 'flow',
+      direction: 'horizontal',
+      nodes: [
+        { id: 'a', label: 'A', kind: 'source' },
+        { id: 'b', label: 'B', kind: 'outlet' },
+      ],
+      edges: [{ from: 'a', to: 'b', kind: 'water' }],
+      notes: { a: 'First' },
+    };
+    const assembly = {
+      type: 'assembly',
+      axis: 'vertical',
+      parts: [
+        { id: 'a', label: 'A', shape: 'cylinder' },
+        { id: 'b', label: 'B', shape: 'seal', note: 'Second' },
+      ],
+    };
     const specs = [
-      { kind: 'flow', nodes: [{ id: 'a', label: 'A' }], edges: [] },
-      { kind: 'assembly', parts: [{ id: 'a', label: 'A' }] },
-      { kind: 'section', parts: [{ id: 'a', label: 'A' }] },
-      { kind: 'dimension', nodes: [{ id: 'a', label: 'A', value: 1, unit: 'bar' }] },
-      { kind: 'compare', nodes: [{ id: 'a', label: 'A', side: 'left' }, { id: 'b', label: 'B', side: 'right' }] },
-      { kind: 'sequence', nodes: [{ id: 'a', label: 'A' }], notes: { a: 'First' } },
+      flow,
+      assembly,
+      {
+        type: 'section',
+        direction: 'top_to_bottom',
+        layers: [
+          { id: 'a', label: 'A', thickness: 'thin' },
+          { id: 'b', label: 'B', thickness: 'thick' },
+        ],
+      },
+      {
+        type: 'dimension',
+        shape: 'rectangle',
+        sides: [{ id: 'a', label: 'A', value: 1, unit: 'bar', source: { kind: 'measurement', id: 'm1' } }],
+      },
+      {
+        type: 'compare',
+        right: { ...flow, nodes: flow.nodes.map((node) => ({ ...node, id: `right-${node.id}` })), edges: [{ from: 'right-a', to: 'right-b', kind: 'water' }], notes: { 'right-a': 'Correct' } },
+        wrong: { ...assembly, parts: assembly.parts.map((part) => ({ ...part, id: `wrong-${part.id}` })) },
+        reason: 'The right order keeps the seal seated.',
+      },
+      {
+        type: 'sequence',
+        boxes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }],
+        notes: { a: 'First' },
+      },
     ];
     for (const spec of specs) expect(diagramSpecSchema.safeParse(spec).success).toBe(true);
-    expect(diagramSpecSchema.safeParse({ kind: 'flow', nodes: [{ id: 'a', label: 'A'.repeat(41) }], edges: [] }).success).toBe(false);
-    expect(diagramSpecSchema.safeParse({ kind: 'assembly', parts: Array.from({ length: 11 }, (_, i) => ({ id: `p${i}`, label: 'Part' })) }).success).toBe(false);
-    expect(diagramSpecSchema.safeParse({ kind: 'flow', nodes: [{ id: 'a', label: 'A' }], edges: [{ from: 'a', to: 'missing' }] }).success).toBe(false);
+    expect(diagramSpecSchema.safeParse({ ...flow, nodes: [{ ...flow.nodes[0]!, label: 'A'.repeat(41) }, flow.nodes[1]] }).success).toBe(false);
+    expect(diagramSpecSchema.safeParse({ ...assembly, parts: Array.from({ length: 11 }, (_, i) => ({ id: `p${i}`, label: 'Part', shape: 'box' })) }).success).toBe(false);
+    expect(diagramSpecSchema.safeParse({ ...flow, edges: [{ from: 'a', to: 'missing', kind: 'water' }] }).success).toBe(false);
+    expect(diagramSpecSchema.safeParse({ ...flow, notes: { missing: 'Unknown' } }).success).toBe(false);
+    expect(diagramSpecSchema.safeParse({ ...flow, nodes: [flow.nodes[0], flow.nodes[0]] }).success).toBe(false);
   });
 
   it('finds technical claims in Latin and Arabic-Indic digits, not ordinary counts', () => {
@@ -137,6 +177,43 @@ describe('syllabus-aware academy loader', () => {
     }
   });
 
+  it('adds a syllabus-only field listed in categories and rejects an unknown field', async () => {
+    const db = await createTestDb();
+    const dir = temporaryFixture('academy-new-field-');
+    try {
+      fs.writeFileSync(path.join(dir, 'categories.json'), JSON.stringify([{ slug: 'plumbing' }, { slug: 'solar' }]));
+      const source = JSON.parse(fs.readFileSync(path.join(dir, 'courses.json'), 'utf8')) as CoursesFile;
+      const lesson = source.categories[0]!.levels[0]!.modules[0]!.lessons[0]!;
+      const syllabus: CoursesFile = {
+        version: 2,
+        categories: [{
+          slug: 'solar',
+          levels: [{
+            level: 1,
+            modules: [{
+              slug: 'fixture-solar-module',
+              title: { en: 'Solar awareness', ar: 'فهم الطاقة الشمسية' },
+              summary: { en: 'Observe solar equipment safely.', ar: 'ملاحظة معدات الطاقة الشمسية بأمان.' },
+              lessons: [{ ...lesson, slug: 'fixture-solar-awareness', title: { en: 'Solar equipment awareness', ar: 'التعرف على معدات الطاقة الشمسية' }, requires: [] }],
+            }],
+          }],
+        }],
+      };
+      const file = path.join(dir, 'syllabus', 'solar.json');
+      fs.mkdirSync(path.dirname(file), { recursive: true });
+      fs.writeFileSync(file, JSON.stringify(syllabus));
+      await loadAcademyContent(db, { coursesFile: path.join(dir, 'courses.json'), syllabusFiles: [file], lessonFiles: [] });
+      expect(await getLesson('fixture-solar-awareness', 'en', undefined, db)).toMatchObject({ hasContent: false });
+
+      const unknown = { ...syllabus, categories: [{ ...syllabus.categories[0]!, slug: 'unknown-field' }] };
+      const unknownFile = path.join(dir, 'syllabus', 'unknown-field.json');
+      fs.writeFileSync(unknownFile, JSON.stringify(unknown));
+      await expect(loadAcademyContent(db, { coursesFile: path.join(dir, 'courses.json'), syllabusFiles: [unknownFile], lessonFiles: [] })).rejects.toThrow(/missing from.*categories\.json/i);
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+
   it('stops with the file name when a lesson is in another field folder', async () => {
     const db = await createTestDb();
     const dir = temporaryFixture('academy-folder-');
````
