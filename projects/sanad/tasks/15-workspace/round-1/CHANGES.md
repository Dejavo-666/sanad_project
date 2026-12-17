# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `1a1d687`

## Files changed by this task so far

```
 .../content/academy/lessons/automotive/auto-air-cabin-filters.ar.json       |    4 +
 .../content/academy/lessons/automotive/auto-air-cabin-filters.en.json       |    4 +
 .../academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json      |    4 +
 .../academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json      |    4 +
 .../product/content/academy/lessons/automotive/auto-battery-care.ar.json    |    4 +
 .../product/content/academy/lessons/automotive/auto-battery-care.en.json    |    4 +
 .../academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json        |    4 +
 .../academy/lessons/automotive/auto-belts-hoses-visual-check.en.json        |    4 +
 .../content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json   |    4 +
 .../content/academy/lessons/automotive/auto-brake-wear-inspection.en.json   |    4 +
 .../content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json   |    4 +
 .../content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json   |    4 +
 .../academy/lessons/automotive/auto-chassis-ground-connections.ar.json      |    4 +
 .../academy/lessons/automotive/auto-chassis-ground-connections.en.json      |    4 +
 .../content/academy/lessons/automotive/auto-cooling-system-health.ar.json   |    4 +
 .../content/academy/lessons/automotive/auto-cooling-system-health.en.json   |    4 +
 .../academy/lessons/automotive/auto-dashboard-warning-lights.ar.json        |    4 +
 .../academy/lessons/automotive/auto-dashboard-warning-lights.en.json        |    4 +
 .../content/academy/lessons/automotive/auto-fluid-level-checks.ar.json      |    4 +
 .../content/academy/lessons/automotive/auto-fluid-level-checks.en.json      |    4 +
 .../academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json       |    4 +
 .../academy/lessons/automotive/auto-four-stroke-engine-basics.en.json       |    4 +
 .../content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json   |    4 +
 .../content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json   |    4 +
 .../content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json     |    4 +
 .../content/academy/lessons/automotive/auto-fuses-relays-basics.en.json     |    4 +
 .../academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json     |    4 +
 .../academy/lessons/automotive/auto-high-risk-systems-awareness.en.json     |    4 +
 .../content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json     |    4 +
 .../content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json     |    4 +
 .../content/academy/lessons/automotive/auto-lights-and-wipers.ar.json       |    4 +
 .../content/academy/lessons/automotive/auto-lights-and-wipers.en.json       |    4 +
 .../content/academy/lessons/automotive/auto-oil-service-principles.ar.json  |    4 +
 .../content/academy/lessons/automotive/auto-oil-service-principles.en.json  |    4 +
 .../content/academy/lessons/automotive/auto-service-schedules-logs.ar.json  |    4 +
 .../content/academy/lessons/automotive/auto-service-schedules-logs.en.json  |    4 +
 .../content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json |    4 +
 .../content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json |    4 +
 .../content/academy/lessons/automotive/auto-suspension-visual-check.ar.json |    4 +
 .../content/academy/lessons/automotive/auto-suspension-visual-check.en.json |    4 +
 .../academy/lessons/automotive/auto-transmission-clutch-health.ar.json      |    4 +
 .../academy/lessons/automotive/auto-transmission-clutch-health.en.json      |    4 +
 .../academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json  |    4 +
 .../academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json  |    4 +
 .../product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json |    4 +
 .../product/content/academy/lessons/automotive/auto-tyre-inspection.en.json |    4 +
 .../academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json        |    4 +
 .../academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json        |    4 +
 .../academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json      |    4 +
 .../academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json      |    4 +
 .../content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json  |    4 +
 .../content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json  |    4 +
 .../content/academy/lessons/automotive/auto-wheel-change-safety.ar.json     |    4 +
 .../content/academy/lessons/automotive/auto-wheel-change-safety.en.json     |    4 +
 .../content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json  |    4 +
 .../content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json  |    4 +
 projects/sanad/product/db/migrations/0015_workspace.sql                     |    6 +
 projects/sanad/product/messages/ar/projects.json                            |    4 +
 projects/sanad/product/messages/ar/workspace.json                           |  223 +++++
 projects/sanad/product/messages/en/projects.json                            |    4 +
 projects/sanad/product/messages/en/workspace.json                           |  223 +++++
 projects/sanad/product/playwright.config.ts                                 |    3 +
 .../product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx     |  219 -----
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  896 +++++++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx |  636 ++++++++++++++
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |  134 +++
 projects/sanad/product/src/app/api/projects/[id]/checklist/route.ts         |    7 +
 projects/sanad/product/src/app/api/projects/[id]/events/route.ts            |    6 +-
 projects/sanad/product/src/app/api/projects/[id]/progress/route.ts          |    7 +
 projects/sanad/product/src/components/ui/rich-text.tsx                      |   15 +-
 projects/sanad/product/src/db/schema/projects.ts                            |    5 +
 .../sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx     |  389 +++++++++
 projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx |  392 +++++++++
 projects/sanad/product/src/modules/guides/components/GuideText.tsx          |  143 +++
 projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx    |  312 +++++++
 projects/sanad/product/src/modules/guides/components/PrintButton.tsx        |   20 +
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      | 1648 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/components/pending-queue.ts       |  401 +++++++++
 projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx  |   21 +
 projects/sanad/product/src/modules/guides/components/slots/GuideNotice.tsx  |   21 +
 .../sanad/product/src/modules/guides/components/slots/StepAssistant.tsx     |   21 +
 projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx  |   21 +
 projects/sanad/product/src/modules/guides/compose.ts                        |  154 +---
 projects/sanad/product/src/modules/guides/display.ts                        |  109 +++
 projects/sanad/product/src/modules/guides/http.ts                           |  126 +++
 projects/sanad/product/src/modules/guides/progress.ts                       | 1222 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/service.ts                        |   63 +-
 projects/sanad/product/src/modules/guides/tokens.ts                         |  175 ++++
 projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx  |   10 +
 .../sanad/product/src/modules/projects/components/sections/GuideSection.tsx |  189 +++-
 projects/sanad/product/src/modules/projects/http.ts                         |   35 +-
 projects/sanad/product/src/modules/projects/service.ts                      |   25 +-
 projects/sanad/product/src/modules/projects/types.ts                        |    4 +
 projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx        |    4 +-
 projects/sanad/product/src/modules/safety/components/StopButton.tsx         |   19 +-
 projects/sanad/product/src/server/ai/scripted.ts                            |   52 ++
 projects/sanad/product/tests/e2e/workspace.spec.ts                          |  355 ++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/guides/progress.test.ts                   |  437 ++++++++++
 projects/sanad/product/tests/unit/senior/15-workspace/http.edge.test.ts     | 1012 +++++++++++++++++++++
 .../sanad/product/tests/unit/senior/15-workspace/pending-queue.edge.test.ts |  167 ++++
 .../tests/unit/senior/15-workspace/round2.lesson-editor.edge.test.ts        |   50 ++
 .../product/tests/unit/senior/15-workspace/round2.print-page.edge.test.ts   |  241 +++++
 .../product/tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts   |  250 ++++++
 projects/sanad/product/tests/unit/senior/15-workspace/service.edge.test.ts  |  890 +++++++++++++++++++
 .../product/tests/unit/senior/15-workspace/tokens-display.edge.test.ts      |  303 +++++++
 projects/sanad/product/tests/unit/senior/15-workspace/ui.edge.test.ts       |  824 ++++++++++++++++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts  |    9 +-
 108 files changed, 12320 insertions(+), 407 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
index fcfe256..43a1b96 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.ar.json
@@ -50,6 +50,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "الترتيب النظيف لتبديل فلتر المحرك أو فلتر المقصورة",
       "items": [
         "أوقف سيارة باردة على أرض مستوية، وأغلق المفتاح، وتحقق من مواقع الفلاتر وأرقام القطع الدقيقة في كتيّب المالك.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
index f6e1a8d..c7dfe15 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-air-cabin-filters.en.json
@@ -50,6 +50,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Clean replacement order for an engine or cabin air filter",
       "items": [
         "Park a cool car on level ground, switch off the ignition, and verify the exact filter locations and replacement part numbers in the owner manual.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
index cfba9f7..0b2c682 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "الطريقة السليمة لفك أي مثبت وإعادة تركيبه",
       "items": [
         "تأكد أن المهمة ضمن أعمال المالك الآمنة وراجع الكتيّب لأي تنبيه حول براغٍ أحادية الاستخدام أو عزم محدد قبل فك أي شيء.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
index f1e4f76..6fe009a 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-basic-hand-tools-fasteners.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Clean habit for removing and refitting any fastener",
       "items": [
         "Confirm the work is a safe owner-level task and check the manual for any single-use bolt or torque notice before loosening anything.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
index c554e82..ef83a5d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.ar.json
@@ -35,6 +35,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "التسلسل الدقيق لتوصيل وفصل كابلات الاشتراك",
       "items": [
         "راجع كتيّبي السيارتين للتأكد من السماح بالاشتراك ومواقع نقاط الاشتراك، وافحص البطارية الفارغة من الشروخ أو التجمد، وأطفئ المفتاحين وارتدِ النظارات والقفازات.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
index 435a9ab..b78c103 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-battery-care.en.json
@@ -35,6 +35,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Exact jump-starting connection and removal sequence",
       "items": [
         "Check both owner manuals for jump-start approval and remote jump posts, inspect the flat battery for cracks or freezing, switch off both ignitions, and wear safety glasses and gloves.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
index 4e9bb89..917db5c 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات الفحص البصري للسيور والخراطيم على محرك بارد",
       "items": [
         "أوقف السيارة على أرض مستوية، وأطفئ المحرك، وانزع مفتاح الإشعال، وانتظر حتى تبرد حجرة المحرك تمامًا.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
index 4a41719..5767770 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-belts-hoses-visual-check.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Cold-engine belt and hose visual check routine",
       "items": [
         "Park on level ground, switch the engine off, remove the ignition key, and wait until the engine bay is completely cold.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
index 0a3b80d..da03b90 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات الفحص البصري الآمن لمؤشرات المكابح على سيارة متوقفة",
       "items": [
         "أوقف السيارة على أرض صلبة ومستوية بعيدًا عن المرور، وأطفئ المحرك، واسحب مكبح اليد، وانتظر حتى تبرد العجلات وأقراص المكابح تمامًا.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
index eb3e8aa..3dff6a2 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-wear-inspection.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe visual-only brake awareness check on a parked car",
       "items": [
         "Park on flat, solid ground away from traffic, switch off the engine, set the parking brake, and wait until the wheels and brake discs are completely cool.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
index f3d805e..3788efc 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "الخطوات النظيفة لتبديل مصباح خارجي قابل لصيانة المالك",
       "items": [
         "أغلق الإشعال والأنوار وانتظر حتى يبرد المصباح تمامًا، وتأكد من رمز اللمبة وطريقة الوصول في كتيّب المالك مع التحقق من أنها ليست زينون أو وحدة ليد مغلقة.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
index fca2aa0..df21f85 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-bulb-lens-replacement.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Clean steps to replace an owner-serviceable exterior bulb",
       "items": [
         "Switch off the ignition and lights, wait until the lamp cools completely, and confirm the bulb type and access instructions in the owner manual (verifying it is not HID or sealed LED).",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
index 8f3ccdf..6ae0cd1 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.ar.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "ترتيب الفحص البصري الآمن لكابلات تأريض البطارية والمحرك",
       "items": [
         "أوقف السيارة على أرض مستوية، وأغلق الإشعال، وانزع المفتاح، وانتظر حتى تبرد حجرة المحرك تمامًا.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
index 680786e..1324544 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-chassis-ground-connections.en.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe visual inspection order for main battery and engine earth straps",
       "items": [
         "Park on flat ground, switch off the ignition, remove the key, and wait until the engine bay is completely cold.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
index 7b94854..11eb323 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.ar.json
@@ -45,6 +45,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "ترتيب الفحص الآمن لنظام التبريد على محرك بارد",
       "items": [
         "أوقف السيارة على أرض صلبة ومستوية، وأطفئ المحرك، وانزع مفتاح الإشعال، وانتظر حتى يبرد المحرك والمبرد والخراطيم تمامًا.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
index 8018102..115cc2d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-cooling-system-health.en.json
@@ -45,6 +45,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe cold-engine cooling system inspection order",
       "items": [
         "Park on flat, solid ground, switch off the engine, remove the ignition key, and wait until the engine, radiator, and hoses are completely cold.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
index 566ce5d..21a1994 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.ar.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "تسلسل التصرف الآمن عند إضاءة تحذير أحمر",
       "items": [
         "حافظ على هدوئك، وارفع قدمك عن دواسة الوقود، وراقب المرايا، ثم أعطِ إشارة للتوجه نحو أقرب مكان آمن ومستوٍ خارج مسار السير.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
index 5b9127d..f3d8125 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-dashboard-warning-lights.en.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe response sequence when a red warning lights up",
       "items": [
         "Stay calm, ease off the accelerator, check your mirrors, and signal towards the nearest safe, level place off the carriageway.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
index 82de5ce..ff630d6 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "الترتيب النظيف لفحص الزيت وسائل التبريد",
       "items": [
         "أوقف السيارة على أرض مستوية وصلبة، وأطفئ المحرك، واسحب مكبح اليد، وانتظر حتى تبرد حجرة المحرك تمامًا.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
index e4ee497..3c8c02e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fluid-level-checks.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Clean step-by-step routine for checking oil and coolant",
       "items": [
         "Park on flat, solid ground, switch off the engine, engage the parking brake, and wait until the engine bay is completely cold.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
index 75ec1d1..81c656e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.ar.json
@@ -35,6 +35,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "تتبع دورة رباعية كاملة بالترتيب",
       "items": [
         "يفتح صمام السحب أثناء هبوط المكبس فيسحب هواءً نقيًا—ومعه الوقود في بعض المحركات—إلى داخل الأسطوانة.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
index 4fed2a0..6a3f27f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-four-stroke-engine-basics.en.json
@@ -35,6 +35,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Trace one complete four-stroke cycle in order",
       "items": [
         "Intake valve opens while the piston travels down, pulling clean air (and fuel on port-injected engines) into the cylinder.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
index 1711dea..4dae0ea 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.ar.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "تتبع مسار تنفس المحرك بصريًا على سيارة باردة",
       "items": [
         "تأكد من برودة المحرك والعادم تمامًا، وافتح غطاء المحرك بأمان، وحدد فتحة سحب الهواء العريضة قرب الشبك الأمامي.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
index 85b7b29..3032c5f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuel-air-exhaust-path.en.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Follow the engine breathing path visually on a cold car",
       "items": [
         "Confirm the engine and exhaust are completely cold, open the bonnet securely, and locate the wide air intake duct near the front grille.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
index 4b38088..740797d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.ar.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "التسلسل الآمن لفحص الفيوز واستبداله",
       "items": [
         "أوقف السيارة بأمان وأغلق مفتاح الإشعال وجميع الأنوار والملحقات، وافتح كتيّب المالك لتحديد علبة الفيوزات ورقم خانة الملحق المعطل.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
index 75b10e3..61cd3b4 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-fuses-relays-basics.en.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe step-by-step fuse inspection and replacement sequence",
       "items": [
         "Park safely, switch off the ignition and all lights or accessories, and open your owner manual to locate the exact fuse box and slot number for the non-working item.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
index 6a90194..ec5055c 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "كيف تتصرف فور مواجهة تحذير أو كابل عالي الخطورة",
       "items": [
         "توقف فورًا بمجرد ملاحظة كابلات برتقالية زاهية أو فيش وسائد صفراء أو لمبة تحذير وسائد أو جهد عالٍ أو أنبوب مضغوط تالف.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
index 0fb432d..b5dc308 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-high-risk-systems-awareness.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "What to do whenever you encounter a high-risk warning or cable",
       "items": [
         "Pause immediately as soon as you spot bright orange cables, yellow SRS plugs, SRS or high-voltage warning lamps, or a damaged pressurised line.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
index 277bdba..716851f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.ar.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات فحص بقعة أسفل السيارة وتوثيق الأعراض",
       "items": [
         "أوقف السيارة على أرض مستوية جافة بعيدًا عن مصادر الاشتعال، وأطفئ المحرك، واسحب مكبح اليد، وانتظر حتى تبرد.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
index 302f480..ce0284a 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-leaks-sounds-smells.en.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "How to check a driveway puddle and log a symptom",
       "items": [
         "Park on flat, dry ground away from ignition sources, switch off the engine, set the parking brake, and wait until the car cools.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
index 8af5b6f..6000a50 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "جولة فحص سريعة للأنوار والمساحات",
       "items": [
         "أوقف السيارة على أرض مستوية مفتوحة أمام جدار صافٍ أو بوجود مساعد، واسحب مكبح اليد بإحكام وأدر المفتاح إلى وضع التشغيل.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
index d6be74e..6ef3da5 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-lights-and-wipers.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Fast walk-around check for lights and wipers",
       "items": [
         "Park on flat, open ground facing or backing toward a plain wall, apply the parking brake firmly, and switch the ignition on.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json
index e413684..a21bdcf 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.ar.json
@@ -37,6 +37,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات التجهيز والتحقق لتغيير زيت نظيف وآمن",
       "items": [
         "تحقق من درجة اللزوجة ومعيار الاعتماد وسعة التعبئة وعزم سدادة التصريف ونوع الفلتر في كتيّب المركبة، وجهّز وردة سحق جديدة وحوض تصريف واسعًا.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
index 1eca71e..e9c536b 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-oil-service-principles.en.json
@@ -37,6 +37,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Preparation and verification sequence for a clean oil service",
       "items": [
         "Confirm oil grade, approval standard, refill capacity, drain-plug torque, and filter type in the vehicle manual, and gather a new crush washer and large drain pan.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
index 94ad0a7..64512c7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.ar.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات بناء خطة الصيانة السنوية لسيارتك",
       "items": [
         "افتح قسم الصيانة في كتيّب المالك وحدد الجدول المطابق تمامًا لطراز محركك وناقل الحركة.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
index 883857f..d5c7b44 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-service-schedules-logs.en.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "How to build your personal annual vehicle maintenance plan",
       "items": [
         "Open your owner manual's Maintenance section and locate the exact table matching your engine and transmission variant.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json
index cdfa220..1f97f6e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.ar.json
@@ -50,6 +50,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "تسلسل الفحص الآمن لسلامة نظام التوجيه",
       "items": [
         "افتح كتيّب المالك للتحقق مما إذا كانت سيارتك تستخدم توجيهًا كهربائيًا (EPS بلا زيت) أم هيدروليكيًا (HPS بخزان ورمز زيت محدد).",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
index adc4880..f7f2079 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-steering-fluid-and-feel.en.json
@@ -50,6 +50,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe owner check sequence for steering health",
       "items": [
         "Open your owner manual to confirm whether your vehicle uses Electric Power Steering (EPS, no fluid) or Hydraulic Power Steering (HPS, with a reservoir and exact fluid code).",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json
index 24728a7..0d6dda9 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات الفحص البصري الآمن للتعليق من خارج قوس العجلة",
       "items": [
         "أوقف سيارة باردة على أرض صلبة ومستوية بعيدًا عن المرور، واسحب مكبح اليد بإحكام، وابتعد قليلًا للتأكد من تساوي ارتفاع زوايا السيارة الأربع.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
index b5a3764..fba2abf 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-suspension-visual-check.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe outside-the-arch visual chassis inspection routine",
       "items": [
         "Park a cool car on flat, solid ground away from traffic, set the parking brake firmly, and step back to check whether all four corners sit at an even height.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json
index b43d2f3..d917bbf 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات التحقق الآمن من متطلبات العناية بناقل الحركة",
       "items": [
         "افتح كتيّب المالك على قسم زيت ناقل الحركة وتأكد هل تملك سيارتك مقياس زيت للمالك أم وحدة مغلقة تُفحص في الورشة فقط.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
index 6edd877..629cbb0 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-clutch-health.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "How to check your transmission care requirements safely",
       "items": [
         "Open your owner manual to the Transmission Fluid section and verify whether your vehicle has an owner dipstick or a sealed workshop-only unit.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json
index 3fff811..918af33 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.ar.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "كيف تحدد نوع ناقل الحركة وقواعد السحب لسيارتك",
       "items": [
         "افتح كتيّب المالك على قسم المواصفات الفنية وتأكد هل سيارتك بناقل يدوي أم أوتوماتيكي تقليدي أم مزدوج القابض أم متغير باستمرار أم هجين.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json
index 03bd2e9..e8916ae 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-transmission-drivetrain-basics.en.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "How to identify your vehicle's transmission and towing rules",
       "items": [
         "Open your owner manual to the Technical Specifications section and confirm whether the vehicle is manual, conventional automatic, dual-clutch, CVT, or hybrid e-CVT.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
index 679af19..cd65d80 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.ar.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "تسلسل الجولة البصرية لفحص الإطارات",
       "items": [
         "أوقف السيارة على أرض مستوية وصلبة بعيدًا عن حركة المرور، واسحب مكبح اليد، وتأكد من برودة العجلات والمكابح.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
index cde9ec2..390aa32 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-inspection.en.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Walk-around tyre inspection sequence",
       "items": [
         "Park on flat, solid ground away from traffic, engage the parking brake, and confirm the wheel hubs and brakes are cool.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
index cb73062..77e7318 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.ar.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "فحص نصف سنوي لجاهزية الاحتياطي وتخطيط التدوير",
       "items": [
         "افتح كتيّب المالك للتحقق من نمط تدوير الإطارات المصنعي وفترته وضغط الإطار الاحتياطي وأي خطوة لإعادة ضبط حساسات الضغط.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
index dbfb300..ea68136 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-rotation-spare-care.en.json
@@ -41,6 +41,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Twice-yearly spare wheel and rotation readiness check",
       "items": [
         "Open your owner manual to verify the factory tyre rotation pattern, rotation interval, spare-wheel pressure target, and any TPMS relearn step.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
index b2c364c..74f929a 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.ar.json
@@ -37,6 +37,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "تسلسل الفحص الدقيق لضغط الإطارات الباردة",
       "items": [
         "أوقف السيارة على أرض مستوية والإطارات باردة، واسحب مكبح اليد، واقرأ قيم الضغط للأمام والخلف والاحتياطي من ملصق السيارة.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
index bbff6c7..948e1ba 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-tyre-sidewall-and-pressure.en.json
@@ -37,6 +37,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Accurate cold tyre pressure check sequence",
       "items": [
         "Park on level ground when the tyres are cold, set the parking brake, and read the front, rear, and spare pressure targets from the vehicle placard.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json
index 88d43a7..41c2abf 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.ar.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "خطوات التحقق الدقيق من مواصفة قطعة أو سائل",
       "items": [
         "انسخ رقم الهيكل المكوّن من سبعة عشر رمزًا من الزجاج الأمامي أو قائم الباب ودوّن سنة الصنع ونوع المحرك.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json
index 9afa4f7..ed645e7 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-vehicle-id-and-manuals.en.json
@@ -36,6 +36,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "How to verify a part or fluid specification accurately",
       "items": [
         "Copy the seventeen-character VIN from the windscreen corner or door pillar and note the exact model year and engine type.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json
index 13c3cc0..9740567 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.ar.json
@@ -37,6 +37,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "التسلسل النظري الآمن لفك العجلة وإعادة تركيبها",
       "items": [
         "تحقق من استواء وصلابة الأرض وبعدها عن المرور، واسحب مكبح اليد وضع التوقف أو الغيار الأول، وضع مصدات للعجلة المقابلة قطريًا، وحدد نقاط التدعيم الدقيقة من الكتيّب.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json
index 3b7b84c..8bc1089 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wheel-change-safety.en.json
@@ -37,6 +37,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Safe conceptual sequence for wheel removal and refitting",
       "items": [
         "Confirm flat solid ground away from traffic, set the parking brake and Park or first gear, chock the diagonally opposite grounded tyre, and locate the exact handbook support points.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json
index 87a6a8f..7c2aa2b 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.ar.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة التحضير الأولى الآمنة في هذا الدرس، مكان عمل نظيف وجاف وأدوات بسيطة دون أي كتابة ظاهرة في الصورة.", "alt": "خطوة تحضير آمنة." } },
+        { "step": 1, "picture": { "brief": "رسم توضيحي تقني واضح لخطوة الفحص التالية في هذا الدرس، مع إظهار وضع اليدين بحذر على سيارة متوقفة باردة في مساحة عمل جافة ومضاءة جيدًا بأسطح خالية من الكتابة.", "alt": "خطوة فحص دقيقة." } }
+      ],
       "heading": "التسلسل النظيف لتبديل الشفرات وفحص فوهات الغسيل",
       "items": [
         "تحقق من أطوال الشفرات اليسرى واليمنى والخلفية وإجراء وضع الصيانة في كتيّب المالك، ثم أغلق الإشعال ومساحات المطر التلقائية بالكامل.",
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
index 8060b30..24b3b4d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-wiper-washer-servicing.en.json
@@ -44,6 +44,10 @@
     },
     {
       "type": "order",
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Clear technical illustration of the first safe preparation step from this lesson, clean dry workspace, simple tools and no writing anywhere in the scene.", "alt": "Safe preparation step." } },
+        { "step": 1, "picture": { "brief": "Clear technical illustration of the next careful inspection step from this lesson, showing hands working safely on a cool parked vehicle in a dry well-lit workspace with plain surfaces.", "alt": "Careful inspection step." } }
+      ],
       "heading": "Clean wiper replacement and washer check sequence",
       "items": [
         "Verify exact left, right, and rear blade lengths and any wiper service-position procedure in the owner manual, then switch the ignition completely off.",
diff --git a/projects/sanad/product/db/migrations/0015_workspace.sql b/projects/sanad/product/db/migrations/0015_workspace.sql
new file mode 100644
index 0000000..ab1191a
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0015_workspace.sql
@@ -0,0 +1,6 @@
+-- Workspace: link project photos to a guide step and keep progress queries fast.
+
+ALTER TABLE project_uploads ADD COLUMN step_key text;
+
+CREATE INDEX project_uploads_project_id_step_key_idx
+  ON project_uploads(project_id, step_key);
diff --git a/projects/sanad/product/messages/ar/projects.json b/projects/sanad/product/messages/ar/projects.json
index c3b7fb2..8dbe4d5 100644
--- a/projects/sanad/product/messages/ar/projects.json
+++ b/projects/sanad/product/messages/ar/projects.json
@@ -160,6 +160,10 @@
     "identification_proposed_version": "تم اقتراح تعريف المنتج للإصدار {version}",
     "identification_confirmed": "تم تأكيد تعريف المنتج",
     "identification_confirmed_doubt": "تم تأكيد تعريف المنتج رغم عدم اليقين",
+    "guide_created": "تم إنشاء الدليل",
+    "guide_saved": "تم إنشاء الدليل",
+    "step_done": "أُنجزت خطوة",
+    "stopped": "تم التوقف للسلامة",
     "other": "نشاط مسجّل"
   }
 }
diff --git a/projects/sanad/product/messages/ar/workspace.json b/projects/sanad/product/messages/ar/workspace.json
new file mode 100644
index 0000000..61af0dd
--- /dev/null
+++ b/projects/sanad/product/messages/ar/workspace.json
@@ -0,0 +1,223 @@
+{
+  "guideLabel": "الدليل",
+  "backToProject": "العودة إلى المشروع",
+  "backToGuide": "العودة إلى الدليل",
+  "backToGuideOverview": "العودة إلى نظرة الدليل",
+  "versionLabel": "الإصدار {version}",
+  "activeVersion": "الإصدار النشط",
+  "oldVersion": "إصدار قديم",
+  "readOnlyNotice": "أنت تقرأ إصداراً قديماً. يُحتفظ بتقدّمه المحفوظ للاطّلاع فقط.",
+  "readOnlyStep": "هذا الإصدار القديم للقراءة فقط. افتح الإصدار النشط لتغيير التقدّم.",
+  "versionsTitle": "إصدارات الدليل",
+  "openVersion": "افتح الإصدار {version}",
+  "printView": "نسخة الطباعة",
+  "print": "طباعة",
+  "startStep": "ابدأ الخطوة 1",
+  "continueAtStep": "تابع من الخطوة {step}",
+  "openGuide": "افتح",
+  "createGuide": "أنشئ دليلي",
+  "waitingTime": "يستغرق الدليل المفحوص عادةً من 20 إلى 60 ثانية. يمكنك البقاء في هذه الصفحة أو العودة لاحقاً.",
+  "newVersion": "أنشئ إصداراً جديداً",
+  "newVersionConfirmTitle": "هل تريد إنشاء إصدار جديد من الدليل؟",
+  "newVersionConfirmBody": "يبدأ الإصدار الجديد بتقدّم فارغ. ويبقى إصدارك القديم وتقدّمه متاحين للقراءة.",
+  "newVersionConfirmAction": "أنشئ الإصدار الجديد",
+  "missingTitle": "ما يلزم قبل إنشاء الدليل",
+  "missing": {
+    "product": "أكّد هوية المنتج",
+    "manual": "أضف دليلاً (اختياري، يحسّن الدقة)",
+    "safetyCheck": "أجرِ فحص السلامة",
+    "safetyConfirm": "أكّد كل عناصر السلامة"
+  },
+  "aiUnavailable": "المساعد الذكي غير متاح الآن، لذلك لا يمكن إنشاء دليل.",
+  "aiBudget": "انتهت ميزانية الذكاء الاصطناعي لليوم، لذلك لا يمكن إنشاء دليل الآن.",
+  "createFailed": "تعذّر بدء إنشاء الدليل. من فضلك حاول مرة أخرى.",
+  "createBlocked": "أكمل العناصر المطلوبة أعلاه قبل إنشاء الدليل.",
+  "jobFailed": "تعذّر إكمال الدليل. يمكنك المحاولة مرة أخرى وسيكمل من المراحل المنجزة.",
+  "sectionMenu": "أقسام الدليل",
+  "sectionsToggle": "الأقسام",
+  "sections": {
+    "overview": "نظرة عامة",
+    "tools": "الأدوات",
+    "materials": "المواد",
+    "preparation": "التحضير",
+    "steps": "الخطوات",
+    "problems": "المشكلات وحلولها",
+    "finalCheck": "الفحص النهائي",
+    "sources": "المصادر"
+  },
+  "meta": {
+    "risk": "مستوى الخطورة",
+    "trust": "مصدر الدليل",
+    "valuesToCheck": "{count, plural, =0 {لا توجد قيم تحتاج إلى مراجعة في الدليل} one {قيمة واحدة تحتاج إلى مراجعة في الدليل} other {# قيم تحتاج إلى مراجعة في الدليل}}",
+    "valuesLabel": "القيم التي يجب مراجعتها في الدليل",
+    "noValuesToCheck": "لا توجد قيم تحتاج إلى مراجعة في الدليل."
+  },
+  "overview": {
+    "goal": "الهدف",
+    "finalResult": "النتيجة النهائية",
+    "howItWorks": "كيف يعمل",
+    "difficulty": "الصعوبة {level} من 5",
+    "time": "الوقت: {min}–{max} دقيقة",
+    "experience": "الخبرة المطلوبة",
+    "limitations": "الحدود والقيود"
+  },
+  "tools": {
+    "missingEssential": "{count, plural, =0 {كل الأدوات الأساسية جاهزة} one {أداة أساسية واحدة ناقصة} other {# أدوات أساسية ناقصة}}",
+    "haveIt": "عندي",
+    "details": "السبب والبدائل ونصيحة الشراء",
+    "why": "لماذا تحتاجها",
+    "alternatives": "البدائل",
+    "buyingTips": "نصيحة الشراء",
+    "size": "المقاس",
+    "purpose": "الغرض",
+    "empty": "لا توجد أدوات مدرجة لهذا الدليل."
+  },
+  "toolGroups": {
+    "essential": "أساسية",
+    "optional": "اختيارية",
+    "measuring": "قياس",
+    "specialized": "متخصصة",
+    "safety": "تجهيزات السلامة",
+    "consumable": "مستهلكات"
+  },
+  "materials": {
+    "name": "المادة",
+    "quantity": "الكمية",
+    "unit": "الوحدة",
+    "spec": "المواصفات",
+    "compatibility": "التوافق",
+    "haveIt": "عندي",
+    "copyShoppingList": "انسخ قائمة الشراء",
+    "copied": "تم النسخ",
+    "copyFailed": "تعذّر النسخ. حدّد القائمة وانسخها يدوياً.",
+    "shoppingListEmpty": "كل شيء مؤشّر. لم يبقَ شيء للشراء.",
+    "shoppingListTitle": "قائمة الشراء",
+    "note": "ملاحظة",
+    "group": "المجموعة",
+    "empty": "لا توجد مواد مدرجة لهذا الدليل."
+  },
+  "materialGroups": {
+    "material": "مواد",
+    "replacement": "قطع بديلة",
+    "additional": "عناصر إضافية"
+  },
+  "preparation": {
+    "workspace": "مساحة العمل",
+    "inspect": "افحص أولاً",
+    "isolate": "اعزل التغذية",
+    "precautions": "احتياطات",
+    "checkBefore": "تحقق قبل البدء",
+    "unsuitableIf": "لا تتابع إذا"
+  },
+  "steps": {
+    "stepProgress": "الخطوة {current} من {total}",
+    "preview": "معاينة",
+    "started": "قيد التنفيذ",
+    "completed": "مكتمل",
+    "empty": "لا توجد خطوات في هذا الدليل بعد.",
+    "status": {
+      "todo": "لم تبدأ",
+      "doing": "قيد التنفيذ",
+      "done": "منجزة",
+      "skipped": "متجاوزة"
+    }
+  },
+  "step": {
+    "goal": "الهدف",
+    "warnings": "تحذيرات",
+    "tools": "أدوات هذه الخطوة",
+    "materials": "مواد هذه الخطوة",
+    "instructions": "التعليمات",
+    "youShouldSee": "ما يجب أن تراه",
+    "doneWhen": "تكون الخطوة منجزة عندما",
+    "doneWhenTick": "تحققت من ذلك وأنجزت هذه الخطوة",
+    "mistakes": "أخطاء شائعة",
+    "ifSomethingGoesWrong": "إذا حدث خطأ ما",
+    "cause": "السبب",
+    "action": "ما تفعله",
+    "stopAdvice": "توقف واستخدم زر التوقف إذا حدث ذلك.",
+    "sources": "مصادر هذه الخطوة",
+    "noSources": "لا توجد مصادر مسجّلة لهذه الخطوة.",
+    "note": "ملاحظتك لهذه الخطوة",
+    "notePlaceholder": "اكتب ما تلاحظه أو القياسات أو أي شيء تتذكره لهذه الخطوة…",
+    "saveNote": "احفظ الملاحظة",
+    "noteSaved": "تم حفظ الملاحظة",
+    "photos": "صور الخطوة",
+    "photosHint": "أضف صورة لتقدّمك أو لما تراه.",
+    "noPhotos": "لا توجد صور لهذه الخطوة بعد.",
+    "textSize": "حجم النص",
+    "normalText": "عادي",
+    "largeText": "كبير",
+    "keepScreenOn": "أبقِ الشاشة مشتعلة",
+    "keepScreenOnDesc": "يمنع إطفاء الشاشة أثناء العمل.",
+    "back": "رجوع",
+    "next": "أنجزت، الخطوة التالية",
+    "stop": "توقف",
+    "notSavedYet": "لم يُحفظ بعد — محفوظ على هذا الجهاز وسيُرسل عند عودة الاتصال.",
+    "retryNow": "أعد المحاولة الآن",
+    "saveError": "تعذّر حفظ هذا التغيير. من فضلك حاول مرة أخرى.",
+    "earlierOpenTitle": "الخطوات السابقة ما زالت مفتوحة",
+    "earlierOpenBody": "بعض الخطوات السابقة غير منجزة. هل تريد إنهاء هذه الخطوة رغم ذلك؟",
+    "earlierOpenConfirm": "أنهِ هذه الخطوة",
+    "highSafetyTitle": "فحص السلامة قبل الخطوة 1",
+    "highSafetyBody": "راجع كل عنصر سلامة قبل بدء الخطوة 1.",
+    "highSafetyBlocked": "أكّد كل عناصر السلامة قبل بدء الخطوة 1.",
+    "safetyEquipment": "تجهيزات السلامة",
+    "essentialMissingTitle": "بعض الأدوات الأساسية غير مؤكدة",
+    "essentialMissingBody": "يمكنك المتابعة رغم ذلك، لكن تأكد من توفر ما تحتاجه.",
+    "continueAnyway": "تابع على أي حال",
+    "previewMode": "معاينة",
+    "previousStep": "الخطوة السابقة",
+    "nextStep": "الخطوة التالية",
+    "readOnly": "للقراءة فقط"
+  },
+  "problems": {
+    "common": "شائعة",
+    "lessCommon": "أقل شيوعاً",
+    "signs": "العلامات",
+    "causes": "الأسباب",
+    "diagnose": "كيف تشخّص",
+    "fix": "كيف تصلح",
+    "replaceWhen": "استبدله عندما",
+    "professionalWhen": "اتصل بمختص عندما",
+    "emergencyTitle": "الطوارئ",
+    "stopSigns": "علامات التوقف",
+    "emergencyActions": "الإجراءات الأولى",
+    "empty": "لا توجد مشكلات شائعة مدرجة لهذا الدليل."
+  },
+  "finalCheck": {
+    "checklist": "قائمة الفحص",
+    "tests": "الاختبارات",
+    "expected": "النتيجة المتوقعة",
+    "wrongSigns": "علامات الخطأ",
+    "maintenance": "الصيانة",
+    "professionalInspection": "فحص المختص"
+  },
+  "sources": {
+    "title": "المصادر",
+    "pages": "الصفحات: {pages}",
+    "open": "افتح المستند",
+    "noSources": "لا توجد مصادر مسجّلة لهذا الدليل."
+  },
+  "print": {
+    "title": "نسخة الطباعة",
+    "back": "العودة إلى الدليل",
+    "tools": "الأدوات",
+    "materials": "المواد",
+    "steps": "الخطوات",
+    "sources": "المصادر",
+    "printButton": "طباعة"
+  },
+  "photo": {
+    "uploadFailed": "تعذّر رفع هذه الصورة. من فضلك حاول مرة أخرى.",
+    "saveFailed": "رُفعت الصورة، لكن تعذّر ربطها بهذه الخطوة."
+  },
+  "errors": {
+    "generic": "لم نتمكن من إكمال الطلب. من فضلك حاول مرة أخرى.",
+    "newerChange": "لم يُحفظ هذا التغيير لأن تغييراً أحدث أُجري في مكان آخر.",
+    "makeSafeSkip": "لا يمكن تجاوز خطوة تجعل المكان آمناً.",
+    "earlierOpen": "الخطوات السابقة ما زالت مفتوحة.",
+    "guideNotFound": "لم يُعثر على هذا الدليل لهذا المشروع.",
+    "stepNotFound": "لم يُعثر على هذه الخطوة في الدليل."
+  }
+}
diff --git a/projects/sanad/product/messages/en/projects.json b/projects/sanad/product/messages/en/projects.json
index 179579e..368795b 100644
--- a/projects/sanad/product/messages/en/projects.json
+++ b/projects/sanad/product/messages/en/projects.json
@@ -160,6 +160,10 @@
     "identification_proposed_version": "Product identification version {version} suggested",
     "identification_confirmed": "Product identification confirmed",
     "identification_confirmed_doubt": "Product identification confirmed despite uncertainty",
+    "guide_created": "Guide created",
+    "guide_saved": "Guide created",
+    "step_done": "Step completed",
+    "stopped": "Stopped for safety",
     "other": "Activity recorded"
   }
 }
diff --git a/projects/sanad/product/messages/en/workspace.json b/projects/sanad/product/messages/en/workspace.json
new file mode 100644
index 0000000..dc77cd3
--- /dev/null
+++ b/projects/sanad/product/messages/en/workspace.json
@@ -0,0 +1,223 @@
+{
+  "guideLabel": "Guide",
+  "backToProject": "Back to project",
+  "backToGuide": "Back to guide",
+  "backToGuideOverview": "Back to guide overview",
+  "versionLabel": "Version {version}",
+  "activeVersion": "Active",
+  "oldVersion": "Old version",
+  "readOnlyNotice": "You are reading an old version. Its saved progress is kept for reference only.",
+  "readOnlyStep": "This old version is for reading only. Open the active version to change progress.",
+  "versionsTitle": "Guide versions",
+  "openVersion": "Open version {version}",
+  "printView": "Print view",
+  "print": "Print",
+  "startStep": "Start step 1",
+  "continueAtStep": "Continue at step {step}",
+  "openGuide": "Open",
+  "createGuide": "Create my guide",
+  "waitingTime": "A checked guide usually takes 20–60 seconds. You can stay on this page or come back later.",
+  "newVersion": "Make a new version",
+  "newVersionConfirmTitle": "Make a new guide version?",
+  "newVersionConfirmBody": "The new version starts with fresh progress. Your old version and its progress stay readable.",
+  "newVersionConfirmAction": "Make new version",
+  "missingTitle": "Still needed before a guide can be made",
+  "missing": {
+    "product": "Confirm the product identification",
+    "manual": "Add a manual (optional, improves accuracy)",
+    "safetyCheck": "Run the safety check",
+    "safetyConfirm": "Confirm every safety item"
+  },
+  "aiUnavailable": "The AI assistant is not available right now, so a guide cannot be generated.",
+  "aiBudget": "Today's AI spending limit has been reached, so a guide cannot be generated right now.",
+  "createFailed": "We could not start your guide. Please try again.",
+  "createBlocked": "Finish the required items above before making a guide.",
+  "jobFailed": "The guide could not be finished. You can try again and it will continue from the finished stages.",
+  "sectionMenu": "Guide sections",
+  "sectionsToggle": "Sections",
+  "sections": {
+    "overview": "Overview",
+    "tools": "Tools",
+    "materials": "Materials",
+    "preparation": "Preparation",
+    "steps": "Steps",
+    "problems": "Problems and troubleshooting",
+    "finalCheck": "Final check",
+    "sources": "Sources"
+  },
+  "meta": {
+    "risk": "Risk level",
+    "trust": "Guide trust",
+    "valuesToCheck": "{count, plural, =0 {No values need checking in the manual} one {1 value must be checked in the manual} other {# values must be checked in the manual}}",
+    "valuesLabel": "Values to check in the manual",
+    "noValuesToCheck": "No values need checking in the manual."
+  },
+  "overview": {
+    "goal": "Goal",
+    "finalResult": "Final result",
+    "howItWorks": "How it works",
+    "difficulty": "Difficulty {level} of 5",
+    "time": "Time: {min}–{max} minutes",
+    "experience": "Experience needed",
+    "limitations": "Limitations"
+  },
+  "tools": {
+    "missingEssential": "{count, plural, =0 {All essential tools are ready} one {1 essential tool is missing} other {# essential tools are missing}}",
+    "haveIt": "I have it",
+    "details": "Why, alternatives and buying advice",
+    "why": "Why it matters",
+    "alternatives": "Alternatives",
+    "buyingTips": "Buying advice",
+    "size": "Size",
+    "purpose": "Purpose",
+    "empty": "No tools are listed for this guide."
+  },
+  "toolGroups": {
+    "essential": "Essential",
+    "optional": "Optional",
+    "measuring": "Measuring",
+    "specialized": "Specialized",
+    "safety": "Safety equipment",
+    "consumable": "Consumables"
+  },
+  "materials": {
+    "name": "Material",
+    "quantity": "Quantity",
+    "unit": "Unit",
+    "spec": "Specification",
+    "compatibility": "Compatibility",
+    "haveIt": "I have it",
+    "copyShoppingList": "Copy shopping list",
+    "copied": "Copied",
+    "copyFailed": "Could not copy. Select the list and copy it manually.",
+    "shoppingListEmpty": "Everything is ticked. Nothing is left to buy.",
+    "shoppingListTitle": "Shopping list",
+    "note": "Note",
+    "group": "Group",
+    "empty": "No materials are listed for this guide."
+  },
+  "materialGroups": {
+    "material": "Materials",
+    "replacement": "Replacement parts",
+    "additional": "Additional items"
+  },
+  "preparation": {
+    "workspace": "Workspace",
+    "inspect": "Inspect first",
+    "isolate": "Isolate supplies",
+    "precautions": "Precautions",
+    "checkBefore": "Check before you start",
+    "unsuitableIf": "Do not continue if"
+  },
+  "steps": {
+    "stepProgress": "Step {current} of {total}",
+    "preview": "Preview",
+    "started": "In progress",
+    "completed": "Completed",
+    "empty": "This guide has no steps yet.",
+    "status": {
+      "todo": "Not started",
+      "doing": "In progress",
+      "done": "Done",
+      "skipped": "Skipped"
+    }
+  },
+  "step": {
+    "goal": "Goal",
+    "warnings": "Warnings",
+    "tools": "Tools for this step",
+    "materials": "Materials for this step",
+    "instructions": "Instructions",
+    "youShouldSee": "You should see",
+    "doneWhen": "It is done when",
+    "doneWhenTick": "I checked this and it is done",
+    "mistakes": "Common mistakes",
+    "ifSomethingGoesWrong": "If something goes wrong",
+    "cause": "Cause",
+    "action": "What to do",
+    "stopAdvice": "Stop and use the stop button if this happens.",
+    "sources": "Sources for this step",
+    "noSources": "No sources are recorded for this step.",
+    "note": "Your note for this step",
+    "notePlaceholder": "Write what you notice, measurements or anything to remember for this step…",
+    "saveNote": "Save note",
+    "noteSaved": "Note saved",
+    "photos": "Step photos",
+    "photosHint": "Add a photo of your progress or what you see.",
+    "noPhotos": "No photos for this step yet.",
+    "textSize": "Text size",
+    "normalText": "Normal",
+    "largeText": "Large",
+    "keepScreenOn": "Keep the screen on",
+    "keepScreenOnDesc": "Stops the screen from turning off while you work.",
+    "back": "Back",
+    "next": "Done, next step",
+    "stop": "Stop",
+    "notSavedYet": "Not saved yet — kept on this device and will be sent when the connection returns.",
+    "retryNow": "Retry now",
+    "saveError": "We could not save that change. Please try again.",
+    "earlierOpenTitle": "Earlier steps are still open",
+    "earlierOpenBody": "Some earlier steps are not done. Finish this step anyway?",
+    "earlierOpenConfirm": "Finish this step",
+    "highSafetyTitle": "Safety check before step 1",
+    "highSafetyBody": "Check every safety item before you start step 1.",
+    "highSafetyBlocked": "Tick every safety item before starting step 1.",
+    "safetyEquipment": "Safety equipment",
+    "essentialMissingTitle": "Some essential tools are not ticked",
+    "essentialMissingBody": "You can still continue, but check that you have what you need.",
+    "continueAnyway": "Continue anyway",
+    "previewMode": "Preview",
+    "previousStep": "Previous step",
+    "nextStep": "Next step",
+    "readOnly": "Read only"
+  },
+  "problems": {
+    "common": "Common",
+    "lessCommon": "Less common",
+    "signs": "Signs",
+    "causes": "Causes",
+    "diagnose": "How to diagnose",
+    "fix": "How to fix",
+    "replaceWhen": "Replace when",
+    "professionalWhen": "Call a professional when",
+    "emergencyTitle": "Emergency",
+    "stopSigns": "Stop signs",
+    "emergencyActions": "First actions",
+    "empty": "No common problems are listed for this guide."
+  },
+  "finalCheck": {
+    "checklist": "Checklist",
+    "tests": "Tests",
+    "expected": "Expected result",
+    "wrongSigns": "Wrong signs",
+    "maintenance": "Maintenance",
+    "professionalInspection": "Professional inspection"
+  },
+  "sources": {
+    "title": "Sources",
+    "pages": "Pages: {pages}",
+    "open": "Open document",
+    "noSources": "No sources are recorded for this guide."
+  },
+  "print": {
+    "title": "Print view",
+    "back": "Back to guide",
+    "tools": "Tools",
+    "materials": "Materials",
+    "steps": "Steps",
+    "sources": "Sources",
+    "printButton": "Print"
+  },
+  "photo": {
+    "uploadFailed": "We could not upload that photo. Please try again.",
+    "saveFailed": "The photo uploaded, but it could not be linked to this step."
+  },
+  "errors": {
+    "generic": "We could not complete that request. Please try again.",
+    "newerChange": "This change was not saved because a newer change was made elsewhere.",
+    "makeSafeSkip": "A make-safe step cannot be skipped.",
+    "earlierOpen": "Earlier steps are still open.",
+    "guideNotFound": "This guide was not found for this project.",
+    "stepNotFound": "This step was not found in this guide."
+  }
+}
diff --git a/projects/sanad/product/playwright.config.ts b/projects/sanad/product/playwright.config.ts
index 05e75ad..914c436 100644
--- a/projects/sanad/product/playwright.config.ts
+++ b/projects/sanad/product/playwright.config.ts
@@ -15,18 +15,21 @@ export default defineConfig({
       use: {
         viewport: { width: 375, height: 812 },
       },
+      grepInvert: /@workspace-desktop/,
     },
     {
       name: 'tablet',
       use: {
         viewport: { width: 768, height: 1024 },
       },
+      grepInvert: /@workspace-phone|@workspace-desktop/,
     },
     {
       name: 'desktop',
       use: {
         viewport: { width: 1280, height: 800 },
       },
+      grepInvert: /@workspace-phone/,
     },
   ],
   webServer: {
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx
deleted file mode 100644
index 7202d8b..0000000
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx
+++ /dev/null
@@ -1,219 +0,0 @@
-import { hasLocale } from 'next-intl';
-import { getTranslations, setRequestLocale } from 'next-intl/server';
-import { notFound } from 'next/navigation';
-import { Card, CardContent, CardHeader, PageHeader, Section } from '@/components/ui';
-import type { LocaleCode } from '@/db/schema';
-import { routing } from '@/i18n/routing';
-import { getGuideState } from '@/modules/guides/service';
-import { getEnv } from '@/lib/env';
-import { isAppError } from '@/lib/errors';
-import { requirePageUser } from '@/server/auth';
-
-export const dynamic = 'force-dynamic';
-
-type GuidePreviewPageProps = {
-  params: Promise<{ locale: string; id: string }>;
-};
-
-export default async function GuidePreviewPage({ params }: GuidePreviewPageProps) {
-  const isAvailable =
-    process.env.NODE_ENV !== 'production' || getEnv().ALLOW_TEST_AI;
-  if (!isAvailable) {
-    notFound();
-  }
-
-  const { locale, id } = await params;
-  if (!hasLocale(routing.locales, locale)) {
-    notFound();
-  }
-  setRequestLocale(locale);
-  const pageLocale = locale as LocaleCode;
-  const user = await requirePageUser({ locale: pageLocale });
-  const t = await getTranslations('guides');
-
-  let state;
-  try {
-    state = await getGuideState(user.id, id);
-  } catch (error) {
-    if (isAppError(error) && error.code === 'not_found') {
-      notFound();
-    }
-    throw error;
-  }
-
-  const guide = state.activeGuide;
-  if (!guide) {
-    return (
-      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
-        <PageHeader
-          eyebrow={t('title')}
-          title={t('previewTitle')}
-          backHref={`/projects/${id}`}
-          backLabel={t('title')}
-        />
-        <Card padding="lg">
-          <CardContent className="mt-0 text-base text-muted">
-            {t('previewEmpty')}
-          </CardContent>
-        </Card>
-      </div>
-    );
-  }
-
-  const content = guide.content;
-  return (
-    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
-      <PageHeader
-        eyebrow={t('title')}
-        title={t('previewTitle')}
-        description={t('previewReadOnly')}
-        backHref={`/projects/${id}`}
-        backLabel={t('title')}
-      />
-
-      <Section title={t('sections.overview')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
-            <p className="whitespace-pre-line">{content.overview.goal}</p>
-            <p className="whitespace-pre-line">{content.overview.finalResult}</p>
-            <p className="whitespace-pre-line">{content.overview.howItWorks}</p>
-            {content.overview.limitations.length > 0 ? (
-              <ul className="list-disc space-y-1 ps-5">
-                {content.overview.limitations.map((limitation, index) => (
-                  <li key={`limitation-${index}`}>{limitation}</li>
-                ))}
-              </ul>
-            ) : null}
-          </CardContent>
-        </Card>
-      </Section>
-
-      <Section title={t('sections.tools')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-3">
-            {content.tools.map((tool) => (
-              <div key={tool.key} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
-                <p className="font-semibold text-ink">{tool.name}</p>
-                <p className="text-sm text-muted">{tool.purpose}</p>
-              </div>
-            ))}
-          </CardContent>
-        </Card>
-      </Section>
-
-      <Section title={t('sections.materials')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-3">
-            {content.materials.map((material) => (
-              <div key={material.key} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
-                <p className="font-semibold text-ink">
-                  {material.name}{' '}
-                  <span className="font-normal text-muted">
-                    {material.quantity} {material.unit}
-                  </span>
-                </p>
-                {material.note ? <p className="text-sm text-muted">{material.note}</p> : null}
-              </div>
-            ))}
-          </CardContent>
-        </Card>
-      </Section>
-
-      <Section title={t('sections.preparation')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
-            {[
-              ...content.preparation.workspace,
-              ...content.preparation.inspect,
-              ...content.preparation.isolate,
-              ...content.preparation.precautions,
-              ...content.preparation.checkBefore,
-              ...content.preparation.unsuitableIf,
-            ].map((item, index) => (
-              <p key={`preparation-${index}`} className="whitespace-pre-line">
-                {item}
-              </p>
-            ))}
-          </CardContent>
-        </Card>
-      </Section>
-
-      <Section title={t('sections.steps')}>
-        <div className="flex flex-col gap-4">
-          {content.steps.map((step, index) => (
-            <Card key={step.key} padding="lg">
-              <CardHeader>
-                <h2 className="text-lg font-semibold text-ink">
-                  {index + 1}. {step.title}
-                </h2>
-              </CardHeader>
-              <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
-                <p className="whitespace-pre-line">{step.goal}</p>
-                <ul className="list-disc space-y-1 ps-5">
-                  {step.instructions.map((instruction, instructionIndex) => (
-                    <li key={`instruction-${step.key}-${instructionIndex}`} className="whitespace-pre-line">
-                      {instruction}
-                    </li>
-                  ))}
-                </ul>
-                <p className="text-sm text-muted">{step.doneWhen}</p>
-              </CardContent>
-            </Card>
-          ))}
-        </div>
-      </Section>
-
-      <Section title={t('sections.troubleshooting')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
-            {content.troubleshooting.map((item, index) => (
-              <div key={`trouble-${index}`} className="flex flex-col gap-1">
-                <p className="font-semibold">{item.problem}</p>
-                <p className="whitespace-pre-line text-sm text-muted">{item.signs}</p>
-              </div>
-            ))}
-          </CardContent>
-        </Card>
-      </Section>
-
-      <Section title={t('sections.finalCheck')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
-            {content.finalCheck.checklist.map((item) => (
-              <p key={item.key}>{item.text}</p>
-            ))}
-            {content.finalCheck.tests.map((test, index) => (
-              <p key={`test-${index}`}>{test}</p>
-            ))}
-          </CardContent>
-        </Card>
-      </Section>
-
-      <Section title={t('sections.emergency')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
-            {[...content.emergency.stopSigns, ...content.emergency.actions].map(
-              (item, index) => (
-                <p key={`emergency-${index}`} className="whitespace-pre-line">
-                  {item}
-                </p>
-              ),
-            )}
-          </CardContent>
-        </Card>
-      </Section>
-
-      <Section title={t('sections.sources')}>
-        <Card padding="lg">
-          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
-            {content.sources.map((source, index) => (
-              <p key={`source-${index}`} className="whitespace-pre-line">
-                {source.title} — {source.pages}
-              </p>
-            ))}
-          </CardContent>
-        </Card>
-      </Section>
-    </div>
-  );
-}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
new file mode 100644
index 0000000..266225d
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
@@ -0,0 +1,896 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import {
+  Badge,
+  Card,
+  CardContent,
+  CardHeader,
+  LinkButton,
+  Notice,
+  PageHeader,
+  RiskBadge,
+  Section,
+  Tech,
+  TrustBadge,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { listFacts } from '@/modules/claims/facts';
+import {
+  collectManualCheckValues,
+  selectGuideFromState,
+} from '@/modules/guides/display';
+import {
+  getChecklist,
+  getGuideState,
+  getProgress,
+} from '@/modules/guides/service';
+import { GuideMaterialsPanel } from '@/modules/guides/components/GuideMaterialsPanel';
+import { GuideField, GuideText } from '@/modules/guides/components/GuideText';
+import { GuideToolsPanel } from '@/modules/guides/components/GuideToolsPanel';
+import { FinishPanel } from '@/modules/guides/components/slots/FinishPanel';
+import { GuideNotice } from '@/modules/guides/components/slots/GuideNotice';
+import type { GuidePreparation } from '@/modules/guides/types';
+import { getProject } from '@/modules/projects/service';
+import { isAppError } from '@/lib/errors';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type GuidePageProps = {
+  params: Promise<{ locale: string; id: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+const SECTION_IDS = [
+  'overview',
+  'tools',
+  'materials',
+  'preparation',
+  'steps',
+  'problems',
+  'final-check',
+  'sources',
+] as const;
+
+export default async function GuidePage({
+  params,
+  searchParams,
+}: GuidePageProps) {
+  const { locale, id } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+  const t = await getTranslations('workspace');
+
+  let project;
+  let state;
+  try {
+    [project, state] = await Promise.all([
+      getProject(user.id, id),
+      getGuideState(user.id, id),
+    ]);
+  } catch (error) {
+    if (isAppError(error) && error.code === 'not_found') {
+      notFound();
+    }
+    throw error;
+  }
+
+  const selected = selectGuideFromState(state, {
+    guideId: firstParam(query.guideId),
+    version: firstParam(query.version),
+  });
+  if (selected.notFound) {
+    notFound();
+  }
+  const guide = selected.guide;
+  if (!guide) {
+    return (
+      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
+        <PageHeader
+          eyebrow={t('guideLabel')}
+          title={project.title}
+          backHref={`/projects/${project.id}`}
+          backLabel={t('backToProject')}
+        />
+        <Card padding="lg">
+          <CardContent className="mt-0 text-base text-muted">
+            {t('errors.guideNotFound')}
+          </CardContent>
+        </Card>
+      </div>
+    );
+  }
+
+  const [progress, checklist, facts] = await Promise.all([
+    getProgress(project.id, {
+      userId: user.id,
+      guideId: guide.id,
+    }),
+    getChecklist(project.id, { userId: user.id }),
+    listFacts(project.id),
+  ]);
+
+  const content = guide.content;
+  const readOnly = !selected.isActive;
+  const guideQuery = readOnly
+    ? `?guideId=${encodeURIComponent(guide.id)}`
+    : '';
+  const valuesToCheck = collectManualCheckValues(guide);
+  const continueStepKey =
+    progress.continueStepKey ?? content.steps[0]?.key ?? null;
+  const continueStepNumber =
+    progress.continueStepIndex >= 0
+      ? progress.continueStepIndex + 1
+      : content.steps.length > 0
+        ? 1
+        : null;
+  const started = progress.started;
+
+  const preparationGroups: Array<{
+    key: keyof GuidePreparation;
+    label: string;
+  }> = [
+    { key: 'workspace', label: t('preparation.workspace') },
+    { key: 'inspect', label: t('preparation.inspect') },
+    { key: 'isolate', label: t('preparation.isolate') },
+    { key: 'precautions', label: t('preparation.precautions') },
+    { key: 'checkBefore', label: t('preparation.checkBefore') },
+    { key: 'unsuitableIf', label: t('preparation.unsuitableIf') },
+  ];
+
+  return (
+    <div className="flex flex-col gap-6" data-testid="guide-page">
+      <PageHeader
+        eyebrow={t('guideLabel')}
+        title={project.title}
+        backHref={`/projects/${project.id}`}
+        backLabel={t('backToProject')}
+        action={
+          <div className="flex flex-wrap items-center gap-2">
+            {!readOnly && continueStepKey ? (
+              <LinkButton
+                href={`/projects/${project.id}/guide/step/${encodeURIComponent(continueStepKey)}`}
+                variant="action"
+                size="lg"
+                data-testid="guide-continue-button"
+              >
+                {started && continueStepNumber
+                  ? t('continueAtStep', { step: continueStepNumber })
+                  : t('startStep')}
+              </LinkButton>
+            ) : null}
+            <LinkButton
+              href={`/projects/${project.id}/guide/print${guideQuery}`}
+              variant="secondary"
+              data-testid="guide-print-view-link"
+            >
+              {t('printView')}
+            </LinkButton>
+          </div>
+        }
+      />
+
+      <div className="flex flex-col gap-3">
+        <div className="flex flex-wrap items-center gap-2">
+          <Badge tone="primary">
+            {t('versionLabel', { version: guide.version })}
+          </Badge>
+          <RiskBadge level={guide.riskLevel} />
+          <TrustBadge level={guide.trust} />
+          {readOnly ? (
+            <Badge tone="neutral">{t('oldVersion')}</Badge>
+          ) : (
+            <Badge tone="success">{t('activeVersion')}</Badge>
+          )}
+        </div>
+
+        {readOnly ? (
+          <div data-testid="guide-read-only-notice">
+            <Notice tone="info">{t('readOnlyNotice')}</Notice>
+          </div>
+        ) : null}
+
+        <Card padding="md" data-testid="manual-check-values">
+          <div className="flex flex-col gap-2">
+            <p className="text-base font-semibold text-ink">
+              {t('meta.valuesToCheck', { count: valuesToCheck.length })}
+            </p>
+            {valuesToCheck.length === 0 ? (
+              <p className="text-sm text-muted">{t('meta.noValuesToCheck')}</p>
+            ) : (
+              <div className="flex flex-col gap-1">
+                <p className="text-sm font-medium text-muted">
+                  {t('meta.valuesLabel')}
+                </p>
+                <ul
+                  data-testid="manual-check-values-list"
+                  className="flex list-disc flex-col gap-1 ps-5 text-sm text-ink"
+                >
+                  {valuesToCheck.map((value) => (
+                    <li key={value} className="break-words">
+                      <Tech>{value}</Tech>
+                    </li>
+                  ))}
+                </ul>
+              </div>
+            )}
+          </div>
+        </Card>
+
+        {state.guides.length > 1 ? (
+          <details open className="rounded-card border border-line bg-card p-4">
+            <summary className="min-h-11 cursor-pointer text-sm font-semibold text-ink">
+              {t('versionsTitle')}
+            </summary>
+            <ul className="mt-2 flex flex-wrap gap-2">
+              {state.guides.map((version) => (
+                <li key={version.id}>
+                  <Link
+                    href={
+                      state.activeGuide?.id === version.id
+                        ? `/projects/${project.id}/guide`
+                        : `/projects/${project.id}/guide?guideId=${encodeURIComponent(version.id)}`
+                    }
+                    prefetch={false}
+                    className="inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-page px-3 text-sm font-medium text-ink hover:border-primary hover:bg-primary-soft"
+                  >
+                    <span>
+                      {t('versionLabel', { version: version.version })}
+                    </span>
+                    {state.activeGuide?.id === version.id ? (
+                      <Badge tone="success">{t('activeVersion')}</Badge>
+                    ) : (
+                      <Badge tone="neutral">{t('oldVersion')}</Badge>
+                    )}
+                  </Link>
+                </li>
+              ))}
+            </ul>
+          </details>
+        ) : null}
+      </div>
+
+      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
+        <aside className="hidden lg:block lg:w-52 lg:shrink-0 lg:self-stretch">
+          <nav
+            aria-label={t('sectionMenu')}
+            className="sticky top-6 rounded-card border border-line bg-card p-3"
+          >
+            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted">
+              {t('sectionsToggle')}
+            </p>
+            <ul className="flex flex-col gap-1">
+              {SECTION_IDS.map((sectionId) => (
+                <li key={sectionId}>
+                  <a
+                    href={`#${sectionId}`}
+                    className="flex min-h-10 items-center rounded-control px-2 text-sm font-medium text-ink hover:bg-primary-soft hover:text-primary"
+                    data-testid={`section-menu-${sectionId}`}
+                  >
+                    {t(`sections.${sectionId === 'final-check' ? 'finalCheck' : sectionId}`)}
+                  </a>
+                </li>
+              ))}
+            </ul>
+          </nav>
+        </aside>
+
+        <div className="min-w-0 flex-1 flex flex-col gap-8">
+          <details className="rounded-card border border-line bg-card p-4 lg:hidden">
+            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-ink">
+              {t('sectionsToggle')}
+            </summary>
+            <nav aria-label={t('sectionMenu')} className="mt-2">
+              <ul className="flex flex-col gap-1">
+                {SECTION_IDS.map((sectionId) => (
+                  <li key={sectionId}>
+                    <a
+                      href={`#${sectionId}`}
+                      className="flex min-h-11 items-center rounded-control px-2 text-sm font-medium text-ink hover:bg-primary-soft hover:text-primary"
+                      data-testid={`mobile-section-menu-${sectionId}`}
+                    >
+                      {t(`sections.${sectionId === 'final-check' ? 'finalCheck' : sectionId}`)}
+                    </a>
+                  </li>
+                ))}
+              </ul>
+            </nav>
+          </details>
+
+          <Section
+            id="overview"
+            title={t('sections.overview')}
+            className="scroll-mt-24"
+          >
+            <GuideNotice project={project} guide={guide} />
+            <Card padding="lg">
+              <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
+                <div>
+                  <h3 className="text-sm font-semibold text-muted">
+                    {t('overview.goal')}
+                  </h3>
+                  <GuideText
+                    text={content.overview.goal}
+                    facts={facts}
+                    locale={pageLocale}
+                  />
+                </div>
+                {content.overview.finalResult ? (
+                  <div>
+                    <h3 className="text-sm font-semibold text-muted">
+                      {t('overview.finalResult')}
+                    </h3>
+                    <GuideText
+                      text={content.overview.finalResult}
+                      facts={facts}
+                      locale={pageLocale}
+                    />
+                  </div>
+                ) : null}
+                {content.overview.howItWorks ? (
+                  <div>
+                    <h3 className="text-sm font-semibold text-muted">
+                      {t('overview.howItWorks')}
+                    </h3>
+                    <GuideText
+                      text={content.overview.howItWorks}
+                      facts={facts}
+                      locale={pageLocale}
+                    />
+                  </div>
+                ) : null}
+                <div className="flex flex-wrap gap-2">
+                  <Badge tone="neutral">
+                    {t('overview.difficulty', {
+                      level: content.overview.difficulty,
+                    })}
+                  </Badge>
+                  <Badge tone="neutral">
+                    <Tech>
+                      {t('overview.time', {
+                        min: content.overview.timeMinutes[0],
+                        max: content.overview.timeMinutes[1],
+                      })}
+                    </Tech>
+                  </Badge>
+                </div>
+                {content.overview.experience ? (
+                  <div>
+                    <h3 className="text-sm font-semibold text-muted">
+                      {t('overview.experience')}
+                    </h3>
+                    <GuideText
+                      text={content.overview.experience}
+                      facts={facts}
+                      locale={pageLocale}
+                    />
+                  </div>
+                ) : null}
+                {content.overview.limitations.length > 0 ? (
+                  <div>
+                    <h3 className="text-sm font-semibold text-muted">
+                      {t('overview.limitations')}
+                    </h3>
+                    <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
+                      {content.overview.limitations.map((limitation, index) => (
+                        <li key={`limitation-${index}`}>
+                          <GuideText
+                            text={limitation}
+                            facts={facts}
+                            locale={pageLocale}
+                          />
+                        </li>
+                      ))}
+                    </ul>
+                  </div>
+                ) : null}
+              </CardContent>
+            </Card>
+          </Section>
+
+          <Section
+            id="tools"
+            title={t('sections.tools')}
+            className="scroll-mt-24"
+          >
+            <GuideToolsPanel
+              projectId={project.id}
+              guideId={guide.id}
+              tools={content.tools}
+              initialChecklist={checklist}
+              readOnly={readOnly}
+              facts={facts}
+              locale={pageLocale}
+            />
+          </Section>
+
+          <Section
+            id="materials"
+            title={t('sections.materials')}
+            className="scroll-mt-24"
+          >
+            <GuideMaterialsPanel
+              projectId={project.id}
+              guideId={guide.id}
+              materials={content.materials}
+              initialChecklist={checklist}
+              readOnly={readOnly}
+              facts={facts}
+              locale={pageLocale}
+            />
+          </Section>
+
+          <Section
+            id="preparation"
+            title={t('sections.preparation')}
+            className="scroll-mt-24"
+          >
+            <div className="flex flex-col gap-4">
+              {preparationGroups.map((group) => {
+                const items = content.preparation[group.key];
+                if (!items || items.length === 0) {
+                  return null;
+                }
+                return (
+                  <Card key={group.key} padding="md">
+                    <CardHeader>
+                      <h3 className="text-base font-semibold text-ink">
+                        {group.label}
+                      </h3>
+                    </CardHeader>
+                    <CardContent>
+                      <ul className="flex list-disc flex-col gap-1.5 ps-5 text-base text-ink">
+                        {items.map((item, index) => (
+                          <li key={`${group.key}-${index}`}>
+                            <GuideText
+                              text={item}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </CardContent>
+                  </Card>
+                );
+              })}
+            </div>
+          </Section>
+
+          <Section
+            id="steps"
+            title={t('sections.steps')}
+            className="scroll-mt-24"
+          >
+            {content.steps.length === 0 ? (
+              <Card padding="md">
+                <p className="text-sm text-muted">{t('steps.empty')}</p>
+              </Card>
+            ) : (
+              <ol className="flex flex-col gap-3" data-testid="guide-steps-list">
+                {content.steps.map((step, index) => {
+                  const stepProgress = progress.byStepKey[step.key];
+                  const status = stepProgress?.status ?? 'todo';
+                  const isPreview =
+                    progress.currentStepIndex >= 0 &&
+                    index > progress.currentStepIndex &&
+                    status === 'todo';
+                  return (
+                    <li key={step.key}>
+                      <Link
+                        href={`/projects/${project.id}/guide/step/${encodeURIComponent(step.key)}${guideQuery}`}
+                        prefetch={false}
+                        data-testid={`step-link-${step.key}`}
+                        className="flex min-h-11 flex-col gap-2 rounded-card border border-line bg-card p-4 text-start transition-colors duration-150 hover:border-primary"
+                      >
+                        <div className="flex flex-wrap items-start justify-between gap-2">
+                          <div className="min-w-0 flex-1">
+                            <p className="text-sm font-semibold text-primary">
+                              {t('steps.stepProgress', {
+                                current: index + 1,
+                                total: content.steps.length,
+                              })}
+                            </p>
+                            <h3 className="mt-0.5 text-lg font-semibold text-ink">
+                              <GuideText
+                                text={step.title}
+                                facts={facts}
+                                locale={pageLocale}
+                                className="text-lg font-semibold text-ink"
+                              />
+                            </h3>
+                          </div>
+                          <div className="flex flex-wrap items-center gap-1.5">
+                            {isPreview ? (
+                              <Badge tone="info">{t('steps.preview')}</Badge>
+                            ) : null}
+                            <Badge
+                              tone={
+                                status === 'done'
+                                  ? 'success'
+                                  : status === 'doing'
+                                    ? 'primary'
+                                    : 'neutral'
+                              }
+                            >
+                              {t(`steps.status.${status}`)}
+                            </Badge>
+                          </div>
+                        </div>
+                        {step.goal ? (
+                          <div className="text-sm text-muted">
+                            <GuideText
+                              text={step.goal}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </div>
+                        ) : null}
+                      </Link>
+                    </li>
+                  );
+                })}
+              </ol>
+            )}
+          </Section>
+
+          <Section
+            id="problems"
+            title={t('sections.problems')}
+            className="scroll-mt-24"
+          >
+            <div className="flex flex-col gap-4">
+              {content.troubleshooting.length === 0 ? (
+                <Card padding="md">
+                  <p className="text-sm text-muted">{t('problems.empty')}</p>
+                </Card>
+              ) : (
+                <div className="flex flex-col gap-2">
+                  {content.troubleshooting.map((problem, index) => (
+                    <details
+                      key={`trouble-${index}`}
+                      className="rounded-card border border-line bg-card p-4"
+                    >
+                      <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 text-base font-semibold text-ink">
+                        <GuideText
+                          text={problem.problem}
+                          facts={facts}
+                          locale={pageLocale}
+                          className="text-base font-semibold text-ink"
+                        />
+                        <Badge tone={problem.common ? 'warning' : 'neutral'}>
+                          {problem.common
+                            ? t('problems.common')
+                            : t('problems.lessCommon')}
+                        </Badge>
+                      </summary>
+                      <div className="mt-3 flex flex-col gap-3 text-sm text-ink">
+                        {problem.signs ? (
+                          <div>
+                            <h4 className="font-semibold">
+                              {t('problems.signs')}
+                            </h4>
+                            <GuideText
+                              text={problem.signs}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </div>
+                        ) : null}
+                        {problem.causes.length > 0 ? (
+                          <div>
+                            <h4 className="font-semibold">
+                              {t('problems.causes')}
+                            </h4>
+                            <ul className="list-disc space-y-1 ps-5">
+                              {problem.causes.map((cause, causeIndex) => (
+                                <li key={`cause-${causeIndex}`}>
+                                  <GuideText
+                                    text={cause}
+                                    facts={facts}
+                                    locale={pageLocale}
+                                  />
+                                </li>
+                              ))}
+                            </ul>
+                          </div>
+                        ) : null}
+                        {problem.diagnose.length > 0 ? (
+                          <div>
+                            <h4 className="font-semibold">
+                              {t('problems.diagnose')}
+                            </h4>
+                            <ul className="list-disc space-y-1 ps-5">
+                              {problem.diagnose.map((item, itemIndex) => (
+                                <li key={`diagnose-${itemIndex}`}>
+                                  <GuideText
+                                    text={item}
+                                    facts={facts}
+                                    locale={pageLocale}
+                                  />
+                                </li>
+                              ))}
+                            </ul>
+                          </div>
+                        ) : null}
+                        {problem.fix.length > 0 ? (
+                          <div>
+                            <h4 className="font-semibold">
+                              {t('problems.fix')}
+                            </h4>
+                            <ul className="list-disc space-y-1 ps-5">
+                              {problem.fix.map((item, itemIndex) => (
+                                <li key={`fix-${itemIndex}`}>
+                                  <GuideText
+                                    text={item}
+                                    facts={facts}
+                                    locale={pageLocale}
+                                  />
+                                </li>
+                              ))}
+                            </ul>
+                          </div>
+                        ) : null}
+                        {problem.replaceWhen ? (
+                          <div>
+                            <h4 className="font-semibold">
+                              {t('problems.replaceWhen')}
+                            </h4>
+                            <GuideText
+                              text={problem.replaceWhen}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </div>
+                        ) : null}
+                        {problem.professionalWhen ? (
+                          <div>
+                            <h4 className="font-semibold">
+                              {t('problems.professionalWhen')}
+                            </h4>
+                            <GuideText
+                              text={problem.professionalWhen}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </div>
+                        ) : null}
+                      </div>
+                    </details>
+                  ))}
+                </div>
+              )}
+
+              {content.emergency.stopSigns.length > 0 ||
+              content.emergency.actions.length > 0 ? (
+                <Card padding="md">
+                  <CardHeader>
+                    <h3 className="text-base font-semibold text-danger">
+                      {t('problems.emergencyTitle')}
+                    </h3>
+                  </CardHeader>
+                  <CardContent className="flex flex-col gap-3 text-sm text-ink">
+                    {content.emergency.stopSigns.length > 0 ? (
+                      <div>
+                        <h4 className="font-semibold">
+                          {t('problems.stopSigns')}
+                        </h4>
+                        <ul className="list-disc space-y-1 ps-5">
+                          {content.emergency.stopSigns.map((item, index) => (
+                            <li key={`stop-sign-${index}`}>
+                              <GuideText
+                                text={item}
+                                facts={facts}
+                                locale={pageLocale}
+                              />
+                            </li>
+                          ))}
+                        </ul>
+                      </div>
+                    ) : null}
+                    {content.emergency.actions.length > 0 ? (
+                      <div>
+                        <h4 className="font-semibold">
+                          {t('problems.emergencyActions')}
+                        </h4>
+                        <ul className="list-disc space-y-1 ps-5">
+                          {content.emergency.actions.map((item, index) => (
+                            <li key={`emergency-action-${index}`}>
+                              <GuideText
+                                text={item}
+                                facts={facts}
+                                locale={pageLocale}
+                              />
+                            </li>
+                          ))}
+                        </ul>
+                      </div>
+                    ) : null}
+                  </CardContent>
+                </Card>
+              ) : null}
+            </div>
+          </Section>
+
+          <Section
+            id="final-check"
+            title={t('sections.finalCheck')}
+            className="scroll-mt-24"
+          >
+            <div className="flex flex-col gap-4">
+              <Card padding="md">
+                <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
+                  {content.finalCheck.checklist.length > 0 ? (
+                    <div>
+                      <h3 className="text-sm font-semibold text-muted">
+                        {t('finalCheck.checklist')}
+                      </h3>
+                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
+                        {content.finalCheck.checklist.map((item) => (
+                          <li key={item.key}>
+                            <GuideText
+                              text={item.text}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </div>
+                  ) : null}
+                  {content.finalCheck.tests.length > 0 ? (
+                    <div>
+                      <h3 className="text-sm font-semibold text-muted">
+                        {t('finalCheck.tests')}
+                      </h3>
+                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
+                        {content.finalCheck.tests.map((item, index) => (
+                          <li key={`final-test-${index}`}>
+                            <GuideText
+                              text={item}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </div>
+                  ) : null}
+                  {content.finalCheck.expected.length > 0 ? (
+                    <div>
+                      <h3 className="text-sm font-semibold text-muted">
+                        {t('finalCheck.expected')}
+                      </h3>
+                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
+                        {content.finalCheck.expected.map((item, index) => (
+                          <li key={`expected-${index}`}>
+                            <GuideText
+                              text={item}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </div>
+                  ) : null}
+                  {content.finalCheck.wrongSigns.length > 0 ? (
+                    <div>
+                      <h3 className="text-sm font-semibold text-muted">
+                        {t('finalCheck.wrongSigns')}
+                      </h3>
+                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
+                        {content.finalCheck.wrongSigns.map((item, index) => (
+                          <li key={`wrong-${index}`}>
+                            <GuideText
+                              text={item}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </div>
+                  ) : null}
+                  {content.finalCheck.maintenance.length > 0 ? (
+                    <div>
+                      <h3 className="text-sm font-semibold text-muted">
+                        {t('finalCheck.maintenance')}
+                      </h3>
+                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
+                        {content.finalCheck.maintenance.map((item, index) => (
+                          <li key={`maintenance-${index}`}>
+                            <GuideText
+                              text={item}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </div>
+                  ) : null}
+                  {content.finalCheck.professionalInspection ? (
+                    <div>
+                      <h3 className="text-sm font-semibold text-muted">
+                        {t('finalCheck.professionalInspection')}
+                      </h3>
+                      <GuideText
+                        text={content.finalCheck.professionalInspection}
+                        facts={facts}
+                        locale={pageLocale}
+                      />
+                    </div>
+                  ) : null}
+                </CardContent>
+              </Card>
+              <FinishPanel project={project} guide={guide} />
+            </div>
+          </Section>
+
+          <Section
+            id="sources"
+            title={t('sections.sources')}
+            className="scroll-mt-24"
+          >
+            {content.sources.length === 0 ? (
+              <Card padding="md">
+                <p className="text-sm text-muted">{t('sources.noSources')}</p>
+              </Card>
+            ) : (
+              <ul className="flex flex-col gap-2">
+                {content.sources.map((source, index) => (
+                  <li
+                    key={`source-${source.documentId}-${index}`}
+                    className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-card p-4 text-sm"
+                  >
+                    <GuideField
+                      text={source.title}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="span"
+                      className="font-medium text-ink"
+                    />
+                    {source.pages ? (
+                      <span className="text-muted">
+                        <Tech>
+                          <GuideField
+                            text={source.pages}
+                            facts={facts}
+                            locale={pageLocale}
+                            as="span"
+                          />
+                        </Tech>
+                      </span>
+                    ) : null}
+                    <TrustBadge level={source.trust} />
+                    <a
+                      href={`/api/documents/${encodeURIComponent(source.documentId)}/file`}
+                      target="_blank"
+                      rel="noopener noreferrer"
+                      className="inline-flex min-h-11 items-center rounded-control px-2 text-sm font-medium text-primary hover:bg-primary-soft"
+                    >
+                      {t('sources.open')}
+                    </a>
+                  </li>
+                ))}
+              </ul>
+            )}
+          </Section>
+        </div>
+      </div>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
new file mode 100644
index 0000000..5526db9
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
@@ -0,0 +1,636 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import {
+  Badge,
+  Card,
+  CardContent,
+  LinkButton,
+  PageHeader,
+  RiskBadge,
+  Section,
+  Tech,
+  TrustBadge,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { listFacts } from '@/modules/claims/facts';
+import {
+  collectManualCheckValues,
+  selectGuideFromState,
+} from '@/modules/guides/display';
+import { getGuideState } from '@/modules/guides/service';
+import { GuideField, GuideText } from '@/modules/guides/components/GuideText';
+import { PrintButton } from '@/modules/guides/components/PrintButton';
+import type { GuidePreparation } from '@/modules/guides/types';
+import { getProject } from '@/modules/projects/service';
+import { isAppError } from '@/lib/errors';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type GuidePrintPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+export default async function GuidePrintPage({
+  params,
+  searchParams,
+}: GuidePrintPageProps) {
+  const { locale, id } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const query = await searchParams;
+  const t = await getTranslations('workspace');
+
+  let project;
+  let state;
+  try {
+    [project, state] = await Promise.all([
+      getProject(user.id, id),
+      getGuideState(user.id, id),
+    ]);
+  } catch (error) {
+    if (isAppError(error) && error.code === 'not_found') {
+      notFound();
+    }
+    throw error;
+  }
+
+  const selected = selectGuideFromState(state, {
+    guideId: firstParam(query.guideId),
+    version: firstParam(query.version),
+  });
+  if (selected.notFound) {
+    notFound();
+  }
+  const guide = selected.guide;
+  if (!guide) {
+    return (
+      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
+        <PageHeader
+          eyebrow={t('print.title')}
+          title={project.title}
+          backHref={`/projects/${project.id}`}
+          backLabel={t('backToProject')}
+        />
+        <Card padding="lg">
+          <p className="text-base text-muted">{t('errors.guideNotFound')}</p>
+        </Card>
+      </div>
+    );
+  }
+
+  const facts = await listFacts(project.id);
+  const content = guide.content;
+  const guideQuery = selected.isActive
+    ? ''
+    : `?guideId=${encodeURIComponent(guide.id)}`;
+  const valuesToCheck = collectManualCheckValues(guide);
+
+  const prepGroups: Array<{ key: keyof GuidePreparation; label: string }> = [
+    { key: 'workspace', label: t('preparation.workspace') },
+    { key: 'inspect', label: t('preparation.inspect') },
+    { key: 'isolate', label: t('preparation.isolate') },
+    { key: 'precautions', label: t('preparation.precautions') },
+    { key: 'checkBefore', label: t('preparation.checkBefore') },
+    { key: 'unsuitableIf', label: t('preparation.unsuitableIf') },
+  ];
+
+  return (
+    <div
+      className="mx-auto flex w-full max-w-4xl flex-col gap-6"
+      data-testid="print-view"
+    >
+      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
+        <LinkButton
+          href={`/projects/${project.id}/guide${guideQuery}`}
+          variant="secondary"
+        >
+          {t('print.back')}
+        </LinkButton>
+        <PrintButton />
+      </div>
+
+      <PageHeader
+        eyebrow={t('print.title')}
+        title={project.title}
+        description={`${t('versionLabel', { version: guide.version })}`}
+        backHref={`/projects/${project.id}/guide${guideQuery}`}
+        backLabel={t('print.back')}
+      />
+
+      <div className="flex flex-wrap items-center gap-2">
+        <Badge tone="primary">
+          {t('versionLabel', { version: guide.version })}
+        </Badge>
+        <RiskBadge level={guide.riskLevel} />
+        <TrustBadge level={guide.trust} />
+      </div>
+
+      <Card padding="md" data-testid="print-check-values">
+        <p className="text-base font-semibold text-ink">
+          {t('meta.valuesToCheck', { count: valuesToCheck.length })}
+        </p>
+        {valuesToCheck.length === 0 ? (
+          <p className="text-sm text-muted">{t('meta.noValuesToCheck')}</p>
+        ) : (
+          <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+            {valuesToCheck.map((value) => (
+              <li key={value} className="break-words">
+                <Tech>{value}</Tech>
+              </li>
+            ))}
+          </ul>
+        )}
+      </Card>
+
+      <Section title={t('sections.overview')}>
+        <Card padding="lg">
+          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
+            <p>
+              <strong>{t('overview.goal')}:</strong>{' '}
+            </p>
+            <GuideText
+              text={content.overview.goal}
+              facts={facts}
+              locale={pageLocale}
+            />
+            {content.overview.finalResult ? (
+              <>
+                <p className="font-semibold">{t('overview.finalResult')}</p>
+                <GuideText
+                  text={content.overview.finalResult}
+                  facts={facts}
+                  locale={pageLocale}
+                />
+              </>
+            ) : null}
+            {content.overview.howItWorks ? (
+              <>
+                <p className="font-semibold">{t('overview.howItWorks')}</p>
+                <GuideText
+                  text={content.overview.howItWorks}
+                  facts={facts}
+                  locale={pageLocale}
+                />
+              </>
+            ) : null}
+            <div className="flex flex-wrap gap-2">
+              <Badge tone="neutral">
+                {t('overview.difficulty', {
+                  level: content.overview.difficulty,
+                })}
+              </Badge>
+              <Badge tone="neutral">
+                <Tech>
+                  {t('overview.time', {
+                    min: content.overview.timeMinutes[0],
+                    max: content.overview.timeMinutes[1],
+                  })}
+                </Tech>
+              </Badge>
+            </div>
+            {content.overview.limitations.length > 0 ? (
+              <ul className="list-disc space-y-1 ps-5">
+                {content.overview.limitations.map((item, index) => (
+                  <li key={`print-limit-${index}`}>
+                    <GuideText text={item} facts={facts} locale={pageLocale} />
+                  </li>
+                ))}
+              </ul>
+            ) : null}
+          </CardContent>
+        </Card>
+      </Section>
+
+      <Section id="print-tools" title={t('print.tools')}>
+        <Card padding="lg">
+          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
+            {content.tools.length === 0 ? (
+              <p className="text-sm text-muted">{t('tools.empty')}</p>
+            ) : (
+              content.tools.map((tool) => (
+                <div
+                  key={tool.key}
+                  data-testid="print-tool"
+                  className="border-b border-line pb-3 last:border-b-0 last:pb-0"
+                >
+                  <p className="font-semibold">
+                    <GuideField
+                      text={tool.name}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="span"
+                    />
+                    {tool.size ? (
+                      <>
+                        {' '}
+                        <Tech>
+                          <GuideField
+                            text={tool.size}
+                            facts={facts}
+                            locale={pageLocale}
+                            as="span"
+                          />
+                        </Tech>
+                      </>
+                    ) : null}
+                  </p>
+                  <GuideField
+                    text={tool.purpose}
+                    facts={facts}
+                    locale={pageLocale}
+                    as="p"
+                    className="text-sm text-muted"
+                  />
+                  {tool.why ? (
+                    <GuideField
+                      text={tool.why}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="p"
+                      className="text-sm text-muted"
+                    />
+                  ) : null}
+                  {tool.alternatives.length > 0 ? (
+                    <p className="text-sm text-muted">
+                      {t('tools.alternatives')}:{' '}
+                      {tool.alternatives.map((alternative, index) => (
+                        <span key={`${tool.key}-alt-${index}`}>
+                          {index > 0 ? ', ' : null}
+                          <GuideField
+                            text={alternative}
+                            facts={facts}
+                            locale={pageLocale}
+                            as="span"
+                          />
+                        </span>
+                      ))}
+                    </p>
+                  ) : null}
+                  {tool.buyingTips ? (
+                    <GuideField
+                      text={tool.buyingTips}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="p"
+                      className="text-sm text-muted"
+                    />
+                  ) : null}
+                </div>
+              ))
+            )}
+          </CardContent>
+        </Card>
+      </Section>
+
+      <Section title={t('print.materials')}>
+        <Card padding="lg">
+          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
+            {content.materials.length === 0 ? (
+              <p className="text-sm text-muted">{t('materials.empty')}</p>
+            ) : (
+              content.materials.map((material) => (
+                <div
+                  key={material.key}
+                  data-testid="print-material"
+                  className="border-b border-line pb-3 last:border-b-0 last:pb-0"
+                >
+                  <p className="font-semibold">
+                    <GuideField
+                      text={material.name}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="span"
+                    />{' '}
+                    <Tech>
+                      <GuideField
+                        text={String(material.quantity ?? '')}
+                        facts={facts}
+                        locale={pageLocale}
+                        as="span"
+                      />{' '}
+                      <GuideField
+                        text={material.unit}
+                        facts={facts}
+                        locale={pageLocale}
+                        as="span"
+                      />
+                    </Tech>
+                  </p>
+                  {material.spec ? (
+                    <GuideField
+                      text={material.spec}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="p"
+                      className="text-sm text-muted"
+                    />
+                  ) : null}
+                  {material.compatibility ? (
+                    <GuideField
+                      text={material.compatibility}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="p"
+                      className="text-sm text-muted"
+                    />
+                  ) : null}
+                  {material.note ? (
+                    <GuideField
+                      text={material.note}
+                      facts={facts}
+                      locale={pageLocale}
+                      as="p"
+                      className="text-sm text-muted"
+                    />
+                  ) : null}
+                </div>
+              ))
+            )}
+          </CardContent>
+        </Card>
+      </Section>
+
+      <Section title={t('sections.preparation')}>
+        <Card padding="lg">
+          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
+            {prepGroups.map((group) => {
+              const items = content.preparation[group.key];
+              if (!items || items.length === 0) {
+                return null;
+              }
+              return (
+                <div key={group.key}>
+                  <p className="font-semibold">{group.label}</p>
+                  <ul className="list-disc space-y-1 ps-5">
+                    {items.map((item, index) => (
+                      <li key={`print-prep-${group.key}-${index}`}>
+                        <GuideText
+                          text={item}
+                          facts={facts}
+                          locale={pageLocale}
+                        />
+                      </li>
+                    ))}
+                  </ul>
+                </div>
+              );
+            })}
+          </CardContent>
+        </Card>
+      </Section>
+
+      <Section title={t('print.steps')}>
+        <div className="flex flex-col gap-4">
+          {content.steps.length === 0 ? (
+            <p className="text-sm text-muted">{t('steps.empty')}</p>
+          ) : (
+            content.steps.map((step, index) => (
+              <Card
+                key={step.key}
+                padding="lg"
+                data-testid="print-step"
+                data-step-key={step.key}
+              >
+                <div className="flex flex-col gap-3 text-base text-ink">
+                  <div>
+                    <p className="text-sm font-semibold text-primary">
+                      {t('steps.stepProgress', {
+                        current: index + 1,
+                        total: content.steps.length,
+                      })}
+                    </p>
+                    <h3 className="text-xl font-semibold">
+                      <GuideText
+                        text={step.title}
+                        facts={facts}
+                        locale={pageLocale}
+                        className="text-xl font-semibold"
+                      />
+                    </h3>
+                    {step.goal ? (
+                      <GuideText
+                        text={step.goal}
+                        facts={facts}
+                        locale={pageLocale}
+                        className="text-sm text-muted"
+                      />
+                    ) : null}
+                  </div>
+                  {step.warnings.length > 0 ? (
+                    <div>
+                      <p className="font-semibold">{t('step.warnings')}</p>
+                      <ul className="list-disc space-y-1 ps-5">
+                        {step.warnings.map((warning, warningIndex) => (
+                          <li key={`print-warning-${warningIndex}`}>
+                            <GuideText
+                              text={warning}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </div>
+                  ) : null}
+                  <div>
+                    <p className="font-semibold">{t('step.instructions')}</p>
+                    <ol className="list-decimal space-y-2 ps-6">
+                      {step.instructions.map((instruction, instructionIndex) => (
+                        <li key={`print-instruction-${instructionIndex}`}>
+                          <GuideText
+                            text={instruction}
+                            facts={facts}
+                            locale={pageLocale}
+                          />
+                        </li>
+                      ))}
+                    </ol>
+                  </div>
+                  {step.observe ? (
+                    <div>
+                      <p className="font-semibold">{t('step.youShouldSee')}</p>
+                      <GuideText
+                        text={step.observe}
+                        facts={facts}
+                        locale={pageLocale}
+                      />
+                    </div>
+                  ) : null}
+                  <div>
+                    <p className="font-semibold">{t('step.doneWhen')}</p>
+                    <GuideText
+                      text={step.doneWhen}
+                      facts={facts}
+                      locale={pageLocale}
+                    />
+                  </div>
+                  {step.mistakes.length > 0 ? (
+                    <div>
+                      <p className="font-semibold">{t('step.mistakes')}</p>
+                      <ul className="list-disc space-y-1 ps-5">
+                        {step.mistakes.map((mistake, mistakeIndex) => (
+                          <li key={`print-mistake-${mistakeIndex}`}>
+                            <GuideText
+                              text={mistake}
+                              facts={facts}
+                              locale={pageLocale}
+                            />
+                          </li>
+                        ))}
+                      </ul>
+                    </div>
+                  ) : null}
+                  {step.problems.length > 0 ? (
+                    <div>
+                      <p className="font-semibold">
+                        {t('step.ifSomethingGoesWrong')}
+                      </p>
+                      <ul className="flex flex-col gap-2">
+                        {step.problems.map((problem, problemIndex) => (
````

Cut off after 3000 of 13889 lines. See the rest with: git show 1a1d687
