# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `bc7f4cf`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0016_visuals.sql                       |    7 +
 projects/sanad/product/messages/ar/visuals.json                             |   68 +
 projects/sanad/product/messages/en/visuals.json                             |   68 +
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |    7 +-
 projects/sanad/product/src/app/api/projects/[id]/visuals/route.ts           |  196 +++
 projects/sanad/product/src/db/schema/documents.ts                           |    9 +-
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |   72 +-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   19 +-
 projects/sanad/product/src/modules/claims/scan.ts                           |    7 +-
 projects/sanad/product/src/modules/claims/units.ts                          |   16 +-
 projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx    |   11 +
 projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx  |   37 +-
 projects/sanad/product/src/modules/lesson-editor/service.ts                 |    6 +-
 projects/sanad/product/src/modules/uploads/service.ts                       |   26 +-
 projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx    |  243 +++
 projects/sanad/product/src/modules/visuals/components/Compare.tsx           |  235 +++
 projects/sanad/product/src/modules/visuals/components/Diagram.tsx           |  577 ++++++++
 projects/sanad/product/src/modules/visuals/components/Illustration.tsx      |   70 +
 projects/sanad/product/src/modules/visuals/components/ManualPage.tsx        |   70 +
 projects/sanad/product/src/modules/visuals/components/ToolPicture.tsx       |  234 +++
 projects/sanad/product/src/modules/visuals/components/VisualCard.tsx        |  152 ++
 projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx      |  231 +++
 projects/sanad/product/src/modules/visuals/jobs.ts                          |   22 +-
 projects/sanad/product/src/modules/visuals/layout.ts                        | 1607 ++++++++++++++++++++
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
 projects/sanad/product/tests/unit/visuals/components.test.ts                |  312 ++++
 projects/sanad/product/tests/unit/visuals/layout.test.ts                    |  319 ++++
 projects/sanad/product/tests/unit/visuals/route.test.ts                     |  301 ++++
 projects/sanad/product/tests/unit/visuals/service.test.ts                   |  412 ++++++
 projects/sanad/product/tests/unit/visuals/types.test.ts                     |  199 +++
 50 files changed, 14846 insertions(+), 56 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0016_visuals.sql b/projects/sanad/product/db/migrations/0016_visuals.sql
new file mode 100644
index 0000000..baed030
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0016_visuals.sql
@@ -0,0 +1,7 @@
+-- Visuals: allow shared tool pictures (project_id null) and a unique name key.
+
+ALTER TABLE visuals ALTER COLUMN project_id DROP NOT NULL;
+ALTER TABLE visuals ADD COLUMN name_key text;
+
+CREATE UNIQUE INDEX visuals_name_key_uidx ON visuals(name_key);
+CREATE INDEX visuals_guide_step_key_idx ON visuals(guide_id, step_key);
diff --git a/projects/sanad/product/messages/ar/visuals.json b/projects/sanad/product/messages/ar/visuals.json
new file mode 100644
index 0000000..faac8c7
--- /dev/null
+++ b/projects/sanad/product/messages/ar/visuals.json
@@ -0,0 +1,68 @@
+{
+  "title": "صور هذه الخطوة",
+  "makeAll": "أنشئ صوراً لكل الخطوات",
+  "makeAllFailed": "تعذّر بدء إنشاء الصور. من فضلك حاول مرة أخرى.",
+  "empty": "لم تُنشأ صور لهذه الخطوة بعد.",
+  "pending": "جارٍ إنشاء هذه الصورة. يمكنك متابعة استخدام الخطوة.",
+  "failed": "تعذّر إنشاء هذه الصورة.",
+  "budgetExplanation": "الصور التي تستخدم الذكاء الاصطناعي متوقفة لأن حدّ الإنفاق اليومي على الذكاء الاصطناعي قد بلغ أقصاه. المخططات وصفحات الدليل ما زالت تعمل.",
+  "aiUnavailable": "صور الذكاء الاصطناعي غير متاحة لأن خدمة الذكاء الاصطناعي غير متصلة. المخططات وصفحات الدليل ما زالت تعمل.",
+  "kinds": {
+    "annotated_photo": "صورتك",
+    "manual_page": "من المستند الذي أضفته",
+    "diagram": "مخطط",
+    "illustration": "رسم توضيحي بالذكاء الاصطناعي"
+  },
+  "annotatedPhoto": {
+    "caption": "صورتك. وضع الذكاء الاصطناعي العلامات وقد تكون غير دقيقة قليلاً.",
+    "alt": "صورتك مع علامات الذكاء الاصطناعي",
+    "markWrong": "العلامة غير صحيحة",
+    "hideFailed": "تعذّر إخفاء هذه العلامة. من فضلك حاول مرة أخرى."
+  },
+  "markKinds": {
+    "part": "قطعة",
+    "look_here": "انظر هنا",
+    "danger": "خطر",
+    "direction": "اتجاه"
+  },
+  "illustration": {
+    "label": "رسم توضيحي بالذكاء الاصطناعي، ليس طرازك بالضبط",
+    "altFallback": "رسم توضيحي بالذكاء الاصطناعي لهذه الخطوة",
+    "failed": "تعذّر إنشاء رسم توضيحي آمن وصحيح، لذلك لا يظهر."
+  },
+  "manualPage": {
+    "label": "من المستند الذي أضفته",
+    "page": "الصفحة {page}",
+    "documentFallback": "مستندك",
+    "format": "PDF",
+    "open": "افتح المستند"
+  },
+  "compare": {
+    "right": "الصحيح",
+    "wrong": "الخطأ",
+    "reason": "السبب",
+    "before": "قبل",
+    "after": "بعد",
+    "expected": "المتوقع",
+    "own": "صورتك",
+    "sliderLabel": "موضع المقارنة"
+  },
+  "diagram": {
+    "types": {
+      "flow": "مخطط التدفق",
+      "assembly": "مخطط تفكيك الأجزاء",
+      "section": "مخطط المقطع",
+      "dimension": "رسم الأبعاد",
+      "sequence": "مخطط التسلسل",
+      "compare": "مقارنة الصحيح والخطأ"
+    },
+    "description": "{title}. {items}",
+    "noItems": "لا توجد تسميات."
+  },
+  "toolPicture": {
+    "failed": "تعذّر إنشاء صورة لهذه الأداة. من فضلك حاول مرة أخرى.",
+    "loading": "جارٍ إنشاء صورة الأداة…",
+    "make": "أنشئ صورة لهذه الأداة",
+    "retry": "أعد محاولة صورة الأداة"
+  }
+}
diff --git a/projects/sanad/product/messages/en/visuals.json b/projects/sanad/product/messages/en/visuals.json
new file mode 100644
index 0000000..288e67d
--- /dev/null
+++ b/projects/sanad/product/messages/en/visuals.json
@@ -0,0 +1,68 @@
+{
+  "title": "Pictures for this step",
+  "makeAll": "Make pictures for all steps",
+  "makeAllFailed": "We could not start making pictures. Please try again.",
+  "empty": "No pictures have been made for this step yet.",
+  "pending": "This picture is being made. You can keep using the step.",
+  "failed": "This picture could not be made.",
+  "budgetExplanation": "Pictures that use AI are paused because today's AI spending limit has been reached. Diagrams and manual pages still work.",
+  "aiUnavailable": "AI pictures are unavailable because the AI service is not connected. Diagrams and manual pages still work.",
+  "kinds": {
+    "annotated_photo": "Your photo",
+    "manual_page": "From the document you added",
+    "diagram": "Diagram",
+    "illustration": "AI illustration"
+  },
+  "annotatedPhoto": {
+    "caption": "Your photo. Marks were placed by AI and can be slightly off.",
+    "alt": "Your photo with AI marks",
+    "markWrong": "Mark is wrong",
+    "hideFailed": "We could not hide that mark. Please try again."
+  },
+  "markKinds": {
+    "part": "Part",
+    "look_here": "Look here",
+    "danger": "Danger",
+    "direction": "Direction"
+  },
+  "illustration": {
+    "label": "AI illustration, not your exact model",
+    "altFallback": "AI illustration for this step",
+    "failed": "An illustration could not be made safely and correctly, so it is not shown."
+  },
+  "manualPage": {
+    "label": "From the document you added",
+    "page": "Page {page}",
+    "documentFallback": "Your document",
+    "format": "PDF",
+    "open": "Open the document"
+  },
+  "compare": {
+    "right": "Right",
+    "wrong": "Wrong",
+    "reason": "Reason",
+    "before": "Before",
+    "after": "After",
+    "expected": "Expected",
+    "own": "Your photo",
+    "sliderLabel": "Compare position"
+  },
+  "diagram": {
+    "types": {
+      "flow": "Flow diagram",
+      "assembly": "Exploded assembly diagram",
+      "section": "Section diagram",
+      "dimension": "Dimension drawing",
+      "sequence": "Sequence diagram",
+      "compare": "Right and wrong comparison"
+    },
+    "description": "{title}. {items}",
+    "noItems": "No labels."
+  },
+  "toolPicture": {
+    "failed": "We could not make a picture of this tool. Please try again.",
+    "loading": "Making the tool picture…",
+    "make": "Make a picture of this tool",
+    "retry": "Try the tool picture again"
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
index 78b2d6c..6235fd4 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
@@ -124,7 +124,12 @@ export default async function GuideStepPage({
       safetyItems={safetyItems}
       readOnly={readOnly}
       visualsSlot={
-        <StepVisuals project={project} guide={guide} stepKey={step.key} />
+        <StepVisuals
+          project={project}
+          guide={guide}
+          stepKey={step.key}
+          readOnly={readOnly}
+        />
       }
       assistantSlot={
         <StepAssistant project={project} guide={guide} stepKey={step.key} />
diff --git a/projects/sanad/product/src/app/api/projects/[id]/visuals/route.ts b/projects/sanad/product/src/app/api/projects/[id]/visuals/route.ts
new file mode 100644
index 0000000..6f05d78
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/visuals/route.ts
@@ -0,0 +1,196 @@
+import 'server-only';
+import { NextResponse } from 'next/server';
+import { z } from 'zod';
+import { getDb } from '@/db/client';
+import { AppError } from '@/lib/errors';
+import { apiRoute, resolveRequestLocale } from '@/server/http';
+import {
+  enqueueToolPictureJob,
+  getGuideVisuals,
+  getToolPicture,
+  getVisual,
+  hidePhotoMark,
+  listProjectVisuals,
+  requestIllustration,
+  requestVisualsPlan,
+} from '@/modules/visuals/service';
+import { visualsPostBodySchema } from '@/modules/visuals/types';
+
+export const dynamic = 'force-dynamic';
+
+const visualsGetQuerySchema = z
+  .object({
+    guideId: z.string().trim().min(1).max(200).optional(),
+    stepKey: z.string().trim().min(1).max(200).optional(),
+    visualId: z.string().trim().min(1).max(200).optional(),
+    toolKey: z.string().trim().min(1).max(200).optional(),
+    toolName: z.string().trim().min(1).max(300).optional(),
+    locale: z.string().trim().max(10).optional(),
+  })
+  .passthrough();
+
+function requireProjectId(params: Record<string, string>): string {
+  const id = params.id?.trim();
+  if (!id) {
+    throw new AppError('not_found', 404);
+  }
+  return id;
+}
+
+export const GET = apiRoute(
+  { auth: 'user', query: visualsGetQuerySchema },
+  async ({ user, params, query }) => {
+    const db = await getDb();
+    const projectId = requireProjectId(params);
+    const projectVisuals = await listProjectVisuals(user.id, projectId, { db });
+
+    if (query.visualId) {
+      const visual = await getVisual(user.id, projectId, query.visualId, {
+        db,
+      });
+      return { visual, visuals: [visual] };
+    }
+
+    if (query.toolKey && query.toolName) {
+      const toolPicture = await getToolPicture(query.toolKey, query.toolName, {
+        db,
+      });
+      return {
+        visuals: [],
+        toolPicture,
+        visual: toolPicture,
+      };
+    }
+
+    if (query.guideId) {
+      const guideVisuals = await getGuideVisuals(projectId, query.guideId, {
+        db,
+        userId: user.id,
+      });
+      const visuals = query.stepKey
+        ? guideVisuals.filter((item) => item.stepKey === query.stepKey)
+        : guideVisuals;
+      return {
+        projectId,
+        guideId: query.guideId,
+        stepKey: query.stepKey ?? null,
+        visuals,
+        items: visuals,
+      };
+    }
+
+    return {
+      projectId,
+      visuals: projectVisuals,
+      items: projectVisuals,
+    };
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'user', body: visualsPostBodySchema },
+  async ({ user, params, body, req }) => {
+    const db = await getDb();
+    const projectId = requireProjectId(params);
+    const locale = resolveRequestLocale(req, user);
+    const action = body.action;
+    const actionKey = (action ?? '').trim().toLowerCase();
+
+    const isHideAction =
+      actionKey === 'hide_mark' ||
+      actionKey === 'dismiss_mark' ||
+      actionKey === 'mark_wrong' ||
+      actionKey === 'hide' ||
+      actionKey === 'dismiss' ||
+      actionKey.includes('mark_wrong') ||
+      actionKey.includes('hide_mark') ||
+      (Boolean(body.visualId) &&
+        (body.markIndex !== undefined || body.index !== undefined));
+    if (isHideAction) {
+      if (!body.visualId) {
+        throw new AppError('bad_request', 400, { detail: 'visual_required' });
+      }
+      const markIndex = body.markIndex ?? body.index ?? 0;
+      const visual = await hidePhotoMark(
+        user.id,
+        projectId,
+        body.visualId,
+        markIndex,
+        { db },
+      );
+      return { visual, ok: true };
+    }
+
+    const isToolAction =
+      actionKey === 'tool_picture' ||
+      actionKey === 'request_tool_picture' ||
+      actionKey === 'tool' ||
+      actionKey.includes('tool_picture') ||
+      (Boolean(body.toolKey) && Boolean(body.toolName) && !body.guideId);
+    if (isToolAction) {
+      if (!body.toolKey || !body.toolName) {
+        throw new AppError('bad_request', 400, { detail: 'tool_required' });
+      }
+      const result = await enqueueToolPictureJob(
+        user.id,
+        projectId,
+        {
+          toolKey: body.toolKey,
+          toolName: body.toolName,
+          locale,
+        },
+        { db },
+      );
+      return NextResponse.json(result, { status: 202 });
+    }
+
+    if (!body.guideId) {
+      throw new AppError('bad_request', 400, { detail: 'guide_required' });
+    }
+
+    if (actionKey === 'illustrate' || actionKey === 'request_illustration' || actionKey.includes('illustrat')) {
+      if (!body.stepKey) {
+        throw new AppError('bad_request', 400, { detail: 'step_required' });
+      }
+      const result = await requestIllustration(
+        user.id,
+        projectId,
+        body.guideId,
+        body.stepKey,
+        { db },
+      );
+      return NextResponse.json(result, {
+        status: result.jobId ? 202 : 200,
+      });
+    }
+
+    const isAll =
+      actionKey === 'plan_all' ||
+      actionKey === 'make_all' ||
+      actionKey === 'make_pictures' ||
+      actionKey === 'all' ||
+      actionKey.includes('all') ||
+      (actionKey.includes('make') && actionKey.includes('picture')) ||
+      (action === undefined && body.mode === 'all');
+    const mode = isAll
+      ? 'all'
+      : body.stepKey
+        ? 'step'
+        : body.mode ?? 'initial';
+    const result = await requestVisualsPlan(
+      user.id,
+      projectId,
+      {
+        guideId: body.guideId,
+        ...(body.stepKey ? { stepKey: body.stepKey } : {}),
+        ...(body.stepKeys ? { stepKeys: body.stepKeys } : {}),
+        mode,
+      },
+      { db },
+    );
+    return NextResponse.json(result, { status: 202 });
+  },
+);
+
+export const PATCH = POST;
+export const PUT = POST;
diff --git a/projects/sanad/product/src/db/schema/documents.ts b/projects/sanad/product/src/db/schema/documents.ts
index 734676b..4ad1b62 100644
--- a/projects/sanad/product/src/db/schema/documents.ts
+++ b/projects/sanad/product/src/db/schema/documents.ts
@@ -331,9 +331,9 @@ export const visuals = pgTable(
   'visuals',
   {
     id: text('id').primaryKey(),
-    projectId: text('project_id')
-      .notNull()
-      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
+    projectId: text('project_id').references((): AnyPgColumn => projects.id, {
+      onDelete: 'cascade',
+    }),
     guideId: text('guide_id').references(() => guides.id, {
       onDelete: 'cascade',
     }),
@@ -344,6 +344,7 @@ export const visuals = pgTable(
     }),
     spec: jsonb('spec').$type<Record<string, unknown>>().notNull().default({}),
     label: text('label'),
+    nameKey: text('name_key'),
     status: text('status').$type<VisualStatus>().notNull().default('pending'),
     createdAt: timestamp('created_at', { withTimezone: true })
       .notNull()
@@ -356,5 +357,7 @@ export const visuals = pgTable(
     index('visuals_project_id_idx').on(t.projectId),
     index('visuals_guide_id_idx').on(t.guideId),
     index('visuals_upload_id_idx').on(t.uploadId),
+    index('visuals_guide_step_key_idx').on(t.guideId, t.stepKey),
+    uniqueIndex('visuals_name_key_uidx').on(t.nameKey),
   ],
 );
diff --git a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
index dd732a9..8ad41a9 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
@@ -354,6 +354,39 @@ export function LessonBody({
 
           case 'diagram': {
             const list = diagramList(block.spec);
+            const listView = (
+              <div className="flex flex-col gap-3">
+                {list.sections.map((section, sectionIndex) => (
+                  <div
+                    key={`${blockId}-list-${sectionIndex}`}
+                    data-diagram-side={section.side}
+                    className="flex flex-col gap-1.5"
+                  >
+                    {section.side ? (
+                      <p className="text-sm font-semibold text-ink">
+                        {t(section.side === 'right' ? 'diagramRight' : 'diagramWrong')}
+                      </p>
+                    ) : null}
+                    <ol aria-label={t('diagramItemsLabel')} className="list-decimal space-y-2 ps-6 text-sm text-ink">
+                      {section.items.map((item) => (
+                        <li key={item.id}>
+                          <span className="font-medium">{item.label}</span>
+                          {item.note ? (
+                            <span className="mt-0.5 block text-muted">{item.note}</span>
+                          ) : null}
+                        </li>
+                      ))}
+                    </ol>
+                  </div>
+                ))}
+                {list.reason ? (
+                  <p className="text-sm text-ink">
+                    <span className="font-semibold">{t('diagramReason')}</span>{' '}
+                    {list.reason}
+                  </p>
+                ) : null}
+              </div>
+            );
             return (
               <figure
                 key={blockId}
@@ -367,39 +400,14 @@ export function LessonBody({
                     {block.heading}
                   </figcaption>
                   {renderDiagram ? (
-                    renderDiagram(block.spec, block.heading)
+                    <>
+                      {renderDiagram(block.spec, block.heading)}
+                      <div className="sr-only" data-testid="lesson-diagram-text-fallback">
+                        {listView}
+                      </div>
+                    </>
                   ) : (
-                    <div className="flex flex-col gap-3">
-                      {list.sections.map((section, sectionIndex) => (
-                        <div
-                          key={`${blockId}-list-${sectionIndex}`}
-                          data-diagram-side={section.side}
-                          className="flex flex-col gap-1.5"
-                        >
-                          {section.side ? (
-                            <p className="text-sm font-semibold text-ink">
-                              {t(section.side === 'right' ? 'diagramRight' : 'diagramWrong')}
-                            </p>
-                          ) : null}
-                          <ol aria-label={t('diagramItemsLabel')} className="list-decimal space-y-2 ps-6 text-sm text-ink">
-                            {section.items.map((item) => (
-                              <li key={item.id}>
-                                <span className="font-medium">{item.label}</span>
-                                {item.note ? (
-                                  <span className="mt-0.5 block text-muted">{item.note}</span>
-                                ) : null}
-                              </li>
-                            ))}
-                          </ol>
-                        </div>
-                      ))}
-                      {list.reason ? (
-                        <p className="text-sm text-ink">
-                          <span className="font-semibold">{t('diagramReason')}</span>{' '}
-                          {list.reason}
-                        </p>
-                      ) : null}
-                    </div>
+                    listView
                   )}
                 </Card>
               </figure>
diff --git a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
index 8c6a872..46d35a7 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
@@ -1,6 +1,12 @@
 'use client';
 
-import { useCallback, useMemo, useRef, useState } from 'react';
+import {
+  useCallback,
+  useMemo,
+  useRef,
+  useState,
+  type ReactNode,
+} from 'react';
 import {
   ArrowLeft,
   ArrowRight,
@@ -20,7 +26,8 @@ import {
 } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { useRouter } from '@/i18n/navigation';
-import type { Block, LessonViewData } from '../types';
+import { Diagram } from '@/modules/visuals/components/Diagram';
+import type { Block, DiagramSpec, LessonViewData } from '../types';
 import { GoodToKnow } from './GoodToKnow';
 import { LessonBody } from './LessonBody';
 import { ProgressBar } from './ProgressBar';
@@ -30,6 +37,7 @@ export type LessonReaderProps = {
   lesson: LessonViewData;
   locale: LocaleCode;
   isAdmin?: boolean;
+  renderDiagram?: (spec: DiagramSpec, heading: string) => ReactNode;
 };
 
 function getBlockLabel(
@@ -59,6 +67,7 @@ export function LessonReader({
   lesson,
   locale,
   isAdmin = false,
+  renderDiagram,
 }: LessonReaderProps) {
   const t = useTranslations('academy.lesson');
   const router = useRouter();
@@ -259,6 +268,12 @@ export function LessonReader({
               void handleReachBlock(index);
             }}
             isAdmin={isAdmin}
+            renderDiagram={
+              renderDiagram ??
+              ((spec, heading) => (
+                <Diagram spec={spec} heading={heading} locale={locale} />
+              ))
+            }
           />
 
           {lesson.quizState.hasQuiz ? (
diff --git a/projects/sanad/product/src/modules/claims/scan.ts b/projects/sanad/product/src/modules/claims/scan.ts
index 9b7a9f9..235884f 100644
--- a/projects/sanad/product/src/modules/claims/scan.ts
+++ b/projects/sanad/product/src/modules/claims/scan.ts
@@ -529,7 +529,8 @@ function buildPatternRules(): PatternRule[] {
     },
   });
 
-  // Electrical: lowercase 'v' (e.g. "12v battery", "230v mains") when an electrical word is near
+  // Electrical: lowercase 'v' (e.g. "12v battery", "230v") is a voltage
+  // without needing an electrical word nearby.
   rules.push({
     kind: 'electrical',
     priority: 82,
@@ -540,10 +541,6 @@ function buildPatternRules(): PatternRule[] {
       if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
         return null;
       }
-      const ctx = extractWindowContext(norm, start, end);
-      if (!ELECTRICAL_CONTEXT_RE.test(ctx)) {
-        return null;
-      }
       const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'V');
       if (!parsed) {
         return null;
diff --git a/projects/sanad/product/src/modules/claims/units.ts b/projects/sanad/product/src/modules/claims/units.ts
index c1bbb76..f6082f5 100644
--- a/projects/sanad/product/src/modules/claims/units.ts
+++ b/projects/sanad/product/src/modules/claims/units.ts
@@ -807,6 +807,9 @@ const UNIT_SPECS: readonly UnitSpec[] = [
 const ARABIC_DIACRITICS =
   /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
 
+const INVISIBLE_UNIT_CHARS =
+  /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;
+
 export function normalizeDigits(text: string): string {
   let out = '';
   for (let i = 0; i < text.length; i += 1) {
@@ -826,8 +829,9 @@ export function normalizeDigits(text: string): string {
 
 function cleanUnitKey(unit: string): string {
   return normalizeDigits(unit)
+    .normalize('NFKC')
+    .replace(INVISIBLE_UNIT_CHARS, '')
     .replace(ARABIC_DIACRITICS, '')
-    .replace(/\u200f|\u200e/g, '')
     .replace(/[−–—]/g, '-')
     .replace(/\s+/g, ' ')
     .trim()
@@ -848,7 +852,10 @@ for (const spec of UNIT_SPECS) {
 // Preserve case sensitivity for units where case distinguishes scale:
 // mW vs MW (milliwatt vs megawatt), MΩ vs mΩ, M (thread) vs m (metre).
 function lookupUnitSpec(rawUnit: string): UnitSpec | null {
-  const trimmed = rawUnit.trim();
+  const trimmed = rawUnit
+    .normalize('NFKC')
+    .replace(INVISIBLE_UNIT_CHARS, '')
+    .trim();
   if (trimmed.length === 0) {
     return null;
   }
@@ -895,7 +902,10 @@ function lookupUnitSpec(rawUnit: string): UnitSpec | null {
 }
 
 export function normalizeUnit(unit: string): string | null {
-  const trimmed = unit.trim();
+  const trimmed = unit
+    .normalize('NFKC')
+    .replace(INVISIBLE_UNIT_CHARS, '')
+    .trim();
   if (/^M:[0-9]+(?:\.[0-9]+)?$/.test(trimmed)) {
     return trimmed;
   }
diff --git a/projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx b/projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx
index 231341e..7a025e3 100644
--- a/projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx
+++ b/projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx
@@ -12,6 +12,7 @@ import {
 } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import type { FactView } from '@/modules/claims/types';
+import { ToolPicture } from '@/modules/visuals/components/ToolPicture';
 import type { ChecklistItemView } from '../progress';
 import { flattenTokens } from '../tokens';
 import type { GuideTool } from '../types';
@@ -248,6 +249,16 @@ export function GuideToolsPanel({
                     />
                   </div>
 
+                  <ToolPicture
+                    projectId={projectId}
+                    guideId={guideId}
+                    toolKey={tool.key}
+                    toolName={tool.name}
+                    locale={locale}
+                    readOnly={readOnly}
+                    className="flex flex-col items-start gap-2"
+                  />
+
                   <details className="rounded-control border border-line bg-page p-3">
                     <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-primary">
                       <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
diff --git a/projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx b/projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx
index 56ab8d7..459d521 100644
--- a/projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx
+++ b/projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx
@@ -1,21 +1,46 @@
 import type { ProjectDetailView } from '@/modules/projects/types';
+import { aiStatus } from '@/server/ai';
+import { getStepVisuals } from '@/modules/visuals/service';
+import { VisualsPanel } from '@/modules/visuals/components/VisualsPanel';
+import type { VisualView } from '@/modules/visuals/types';
 import type { GuideView } from '../../types';
 
 export type StepVisualsProps = {
   project: ProjectDetailView;
   guide: GuideView;
   stepKey?: string;
+  readOnly?: boolean;
 };
 
 // Slot for task 16-visuals: annotated photos, diagrams, illustrations and
-// manual pages for a step. Returns null until that task fills it.
+// manual pages for a step.
 export async function StepVisuals({
   project,
   guide,
   stepKey,
-}: StepVisualsProps): Promise<null> {
-  void project;
-  void guide;
-  void stepKey;
-  return null;
+  readOnly = false,
+}: StepVisualsProps) {
+  if (!stepKey) {
+    return null;
+  }
+  let visuals: VisualView[] = [];
+  try {
+    visuals = await getStepVisuals(project.id, guide.id, stepKey);
+  } catch {
+    return null;
+  }
+  const status = aiStatus();
+  return (
+    <VisualsPanel
+      projectId={project.id}
+      guideId={guide.id}
+      stepKey={stepKey}
+      visuals={visuals}
+      locale={guide.locale}
+      readOnly={readOnly}
+      aiAvailable={status.available}
+      aiReason={status.reason ?? null}
+      canAutoRequest={!readOnly && guide.status === 'ready'}
+    />
+  );
 }
diff --git a/projects/sanad/product/src/modules/lesson-editor/service.ts b/projects/sanad/product/src/modules/lesson-editor/service.ts
index 4167e41..5582f70 100644
--- a/projects/sanad/product/src/modules/lesson-editor/service.ts
+++ b/projects/sanad/product/src/modules/lesson-editor/service.ts
@@ -942,7 +942,11 @@ function validateLessonEditorContent(
         });
       }
     };
-    const claimsSourceEntries = collectStrings(lessonContent);
+    const claimsSourceEntries = collectStrings(lessonContent).filter(
+      // Upload ids are opaque random identifiers, not lesson text. Scanning
+      // them can turn a UUID segment such as "123A" into a false claim.
+      (entry) => !/(?:^|\.)uploadId$/.test(entry.path),
+    );
     for (const entry of claimsSourceEntries) {
       addClaimErrors(`${locale}.${entry.path}`, entry.text);
     }
diff --git a/projects/sanad/product/src/modules/uploads/service.ts b/projects/sanad/product/src/modules/uploads/service.ts
index 59051f2..3a9a562 100644
--- a/projects/sanad/product/src/modules/uploads/service.ts
+++ b/projects/sanad/product/src/modules/uploads/service.ts
@@ -1,6 +1,6 @@
 import 'server-only';
 import crypto from 'node:crypto';
-import { and, asc, eq, inArray, sql } from 'drizzle-orm';
+import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';
 import sharp from 'sharp';
 import { getDocumentProxy } from 'unpdf';
 import arUploads from '../../../messages/ar/uploads.json';
@@ -66,9 +66,33 @@ export const lessonMediaUploadAccessRule: UploadAccessRule = async (user, upload
   }
 };
 
+// Shared tool illustrations have project_id = null and may be shown to any
+// signed-in user. Project pictures always keep project_id set and remain
+// private to their owner.
+export const sharedToolPictureUploadAccessRule: UploadAccessRule = async (
+  user,
+  upload,
+) => {
+  if (!user.id) {
+    return false;
+  }
+  try {
+    const db = await getDb();
+    const [row] = await db
+      .select({ id: visuals.id })
+      .from(visuals)
+      .where(and(eq(visuals.uploadId, upload.id), isNull(visuals.projectId)))
+      .limit(1);
+    return Boolean(row);
+  } catch {
+    return false;
+  }
+};
+
 export const uploadAccessRules: UploadAccessRule[] = [
   ownerUploadAccessRule,
   lessonMediaUploadAccessRule,
+  sharedToolPictureUploadAccessRule,
 ];
 
 export async function canReadUpload(
diff --git a/projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx b/projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx
new file mode 100644
index 0000000..4e68799
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx
@@ -0,0 +1,243 @@
+'use client';
+
+/* eslint-disable @next/next/no-img-element */
+// Photos are served from the authenticated /api/uploads routes.
+
+import { useState } from 'react';
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import { getUploadUrl } from '@/modules/uploads/types';
+import {
+  isValidPhotoBox,
+  sanitizePhotoMarks,
+  type AnnotatedPhotoSpec,
+  type PhotoMark,
+  type PhotoMarkKind,
+  type VisualView,
+} from '../types';
+
+export type AnnotatedPhotoProps = {
+  uploadId?: string;
+  marks?: readonly PhotoMark[];
+  spec?: Partial<AnnotatedPhotoSpec>;
+  visual?: Pick<VisualView, 'id' | 'uploadId' | 'spec' | 'hiddenMarks'>;
+  hiddenMarks?: readonly number[];
+  locale?: string;
+  projectId?: string;
+  visualId?: string;
+  readOnly?: boolean;
+  alt?: string;
+  className?: string;
+  onHideMark?: (index: number) => void;
+};
+
+const MARK_COLORS: Record<PhotoMarkKind, string> = {
+  part: 'var(--color-primary)',
+  look_here: 'var(--color-info)',
+  danger: 'var(--color-danger)',
+  direction: 'var(--color-action)',
+};
+
+const MARK_BADGES: Record<PhotoMarkKind, string> = {
+  part: 'bg-primary text-on-solid',
+  look_here: 'bg-info text-on-solid',
+  danger: 'bg-danger text-on-solid',
+  direction: 'bg-action text-on-solid',
+};
+
+export function AnnotatedPhoto({
+  uploadId,
+  marks,
+  spec,
+  visual,
+  hiddenMarks,
+  locale = 'en',
+  projectId,
+  visualId,
+  readOnly = false,
+  alt,
+  className,
+  onHideMark,
+}: AnnotatedPhotoProps) {
+  const t = useTranslations('visuals');
+  const visualSpec = visual?.spec as Partial<AnnotatedPhotoSpec> | undefined;
+  const resolvedUploadId = uploadId ?? visual?.uploadId ?? '';
+  const resolvedMarks: readonly PhotoMark[] =
+    marks ??
+    (Array.isArray(spec?.marks)
+      ? sanitizePhotoMarks(spec.marks)
+      : Array.isArray(visualSpec?.marks)
+        ? sanitizePhotoMarks(visualSpec.marks)
+        : []);
+  const resolvedHiddenMarks =
+    hiddenMarks ??
+    spec?.hiddenMarks ??
+    visual?.hiddenMarks ??
+    visualSpec?.hiddenMarks ??
+    [];
+  const resolvedVisualId = visualId ?? visual?.id;
+  const [hidden, setHidden] = useState<Set<number>>(
+    () => new Set(resolvedHiddenMarks),
+  );
+  const [hideError, setHideError] = useState<string | null>(null);
+  const visible = resolvedMarks
+    .map((mark, index) => ({ mark, index }))
+    .filter(
+      (entry) =>
+        !hidden.has(entry.index) &&
+        isValidPhotoBox(entry.mark.box) &&
+        entry.mark.label.trim().length > 0,
+    );
+  const isRtl = locale.toLowerCase().startsWith('ar');
+  const canHide = !readOnly && Boolean(projectId && resolvedVisualId);
+  if (!resolvedUploadId) {
+    return null;
+  }
+
+  const hideMark = async (index: number) => {
+    if (!projectId || !resolvedVisualId) {
+      return;
+    }
+    setHideError(null);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/visuals`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale === 'ar' ? 'ar' : 'en',
+          },
+          body: JSON.stringify({
+            action: 'hide_mark',
+            visualId: resolvedVisualId,
+            markIndex: index,
+          }),
+        },
+      );
+      if (!response.ok) {
+        setHideError(t('annotatedPhoto.hideFailed'));
+        return;
+      }
+    } catch {
+      setHideError(t('annotatedPhoto.hideFailed'));
+      return;
+    }
+    setHidden((previous) => {
+      const next = new Set(previous);
+      next.add(index);
+      return next;
+    });
+    onHideMark?.(index);
+  };
+
+  return (
+    <figure
+      data-testid="visual-annotated-photo"
+      className={cn('flex flex-col gap-3', className)}
+    >
+      <div className="relative w-full overflow-hidden rounded-card border border-line bg-page">
+        <img
+          src={getUploadUrl(resolvedUploadId)}
+          alt={alt?.trim() || t('annotatedPhoto.alt')}
+          className="block h-auto w-full"
+        />
+        <svg
+          viewBox="0 0 1000 1000"
+          preserveAspectRatio="none"
+          aria-hidden="true"
+          className="pointer-events-none absolute inset-0 h-full w-full"
+        >
+          {visible.map(({ mark, index }) => {
+            const [y0, x0, y1, x1] = mark.box;
+            const color = MARK_COLORS[mark.kind];
+            return (
+              <rect
+                key={`box-${index}`}
+                data-mark-index={index}
+                data-mark-kind={mark.kind}
+                x={x0}
+                y={y0}
+                width={Math.max(0, x1 - x0)}
+                height={Math.max(0, y1 - y0)}
+                fill="none"
+                stroke={color}
+                strokeWidth={3}
+                vectorEffect="non-scaling-stroke"
+                rx={8}
+              />
+            );
+          })}
+        </svg>
+        {visible.map(({ mark, index }) => {
+          const [y0, x0] = mark.box;
+          return (
+            <span
+              key={`badge-${index}`}
+              data-mark-badge={index}
+              aria-hidden="true"
+              className={cn(
+                'absolute inline-flex h-7 min-w-7 -translate-y-1/2 translate-x-[-50%] items-center justify-center rounded-full px-1.5 text-xs font-semibold shadow-[var(--shadow-float)]',
+                MARK_BADGES[mark.kind],
+              )}
+              style={{ left: `${x0 / 10}%`, top: `${y0 / 10}%` }}
+            >
+              {index + 1}
+            </span>
+          );
+        })}
+      </div>
+
+      <figcaption className="text-sm text-muted">
+        {t('annotatedPhoto.caption')}
+      </figcaption>
+
+      {visible.length > 0 ? (
+        <ol
+          data-testid="annotated-photo-legend"
+          className="flex flex-col gap-2"
+          dir={isRtl ? 'rtl' : 'ltr'}
+        >
+          {visible.map(({ mark, index }) => (
+            <li
+              key={`legend-${index}`}
+              data-legend-mark={index}
+              className="flex flex-wrap items-center gap-2 text-sm text-ink"
+            >
+              <span
+                aria-hidden="true"
+                className={cn(
+                  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
+                  MARK_BADGES[mark.kind],
+                )}
+              >
+                {index + 1}
+              </span>
+              <span className="rounded-full border border-line bg-page px-2 py-0.5 text-xs font-medium text-muted">
+                {t(`markKinds.${mark.kind}`)}
+              </span>
+              <span className="min-w-0 flex-1 break-words">{mark.label}</span>
+              {canHide ? (
+                <button
+                  type="button"
+                  onClick={() => void hideMark(index)}
+                  data-testid={`hide-mark-${index}`}
+                  className="inline-flex min-h-11 shrink-0 items-center rounded-control border border-line bg-card px-3 text-xs font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
+                >
+                  {t('annotatedPhoto.markWrong')}
+                </button>
+              ) : null}
+            </li>
+          ))}
+        </ol>
+      ) : null}
+      {hideError ? (
+        <p role="alert" className="text-sm text-danger">
+          {hideError}
+        </p>
+      ) : null}
+    </figure>
+  );
+}
+
+export default AnnotatedPhoto;
diff --git a/projects/sanad/product/src/modules/visuals/components/Compare.tsx b/projects/sanad/product/src/modules/visuals/components/Compare.tsx
new file mode 100644
index 0000000..1328c55
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/Compare.tsx
@@ -0,0 +1,235 @@
+'use client';
+
+/* eslint-disable @next/next/no-img-element */
+// Comparison pictures are served from the authenticated /api/uploads routes.
+
+import { useState } from 'react';
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import { getUploadUrl } from '@/modules/uploads/types';
+
+export type CompareSide =
+  | string
+  | {
+      src?: string;
+      uploadId?: string;
+      alt?: string;
+      label?: string;
+    };
+
+export type CompareProps = {
+  before?: CompareSide;
+  after?: CompareSide;
+  beforeImage?: CompareSide;
+  afterImage?: CompareSide;
+  first?: CompareSide;
+  second?: CompareSide;
+  expected?: CompareSide;
+  own?: CompareSide;
+  left?: CompareSide;
+  right?: CompareSide;
+  mode?: 'side_by_side' | 'side' | 'slider';
+  slider?: boolean;
+  layout?: 'side_by_side' | 'side' | 'slider';
+  locale?: string;
+  labels?: {
+    before?: string;
+    after?: string;
+    expected?: string;
+    own?: string;
+    slider?: string;
+  };
+  className?: string;
+};
+
+type ResolvedSide = {
+  src: string;
+  alt: string;
+  label: string;
+};
+
+function resolveSide(
+  side: CompareSide | undefined,
+  fallbackLabel: string,
+): ResolvedSide | null {
+  if (!side) {
+    return null;
+  }
+  if (typeof side === 'string') {
+    const trimmed = side.trim();
+    if (!trimmed) {
+      return null;
+    }
+    const src =
+      trimmed.startsWith('/') ||
+      trimmed.startsWith('http://') ||
+      trimmed.startsWith('https://') ||
+      trimmed.startsWith('data:')
+        ? trimmed
+        : getUploadUrl(trimmed);
+    return { src, alt: fallbackLabel, label: fallbackLabel };
+  }
+  const src =
+    side.src?.trim() ||
+    (side.uploadId ? getUploadUrl(side.uploadId) : '');
+  if (!src) {
+    return null;
+  }
+  const label = side.label?.trim() || fallbackLabel;
+  return { src, alt: side.alt?.trim() || label, label };
+}
+
+export function Compare({
+  before,
+  after,
+  beforeImage,
+  afterImage,
+  first: firstAlias,
+  second: secondAlias,
+  expected,
+  own,
+  left,
+  right,
+  mode,
+  slider,
+  layout,
+  locale = 'en',
+  labels,
+  className,
+}: CompareProps) {
+  const t = useTranslations('visuals');
+  const isRtl = locale.toLowerCase().startsWith('ar');
+  const firstInput =
+    before ?? beforeImage ?? expected ?? firstAlias ?? left;
+  const secondInput = after ?? afterImage ?? own ?? secondAlias ?? right;
+  const firstFallback = before || beforeImage
+    ? t('compare.before')
+    : expected
+      ? t('compare.expected')
+      : t('compare.before');
+  const secondFallback = after || afterImage
+    ? t('compare.after')
+    : own
+      ? t('compare.own')
+      : t('compare.after');
+  const first = resolveSide(firstInput, labels?.before ?? labels?.expected ?? firstFallback);
+  const second = resolveSide(secondInput, labels?.after ?? labels?.own ?? secondFallback);
+  const effectiveMode =
+    mode ??
+    layout ??
+    (slider === true ? 'slider' : slider === false ? 'side_by_side' : 'slider');
+  const [value, setValue] = useState(50);
+
+  if (!first || !second) {
+    return null;
+  }
+
+  const sliderValue = Math.max(0, Math.min(100, value));
+  const clipStyle = isRtl
+    ? { clipPath: `inset(0 0 0 ${100 - sliderValue}%)` }
+    : { clipPath: `inset(0 ${100 - sliderValue}% 0 0)` };
+  const sliderLabel = labels?.slider ?? t('compare.sliderLabel');
+
+  if (effectiveMode === 'slider') {
+    return (
+      <figure
+        data-testid="visual-compare"
+        data-mode="slider"
+        dir={isRtl ? 'rtl' : 'ltr'}
+        className={cn('flex flex-col gap-3', className)}
+      >
+        <div className="relative overflow-hidden rounded-card border border-line bg-page">
+          <img
+            src={second.src}
+            alt={second.alt}
+            className="block aspect-[4/3] w-full object-cover"
+          />
+          <div className="absolute inset-0" style={clipStyle}>
+            <img
+              src={first.src}
+              alt={first.alt}
+              className="block aspect-[4/3] h-full w-full object-cover"
+            />
+          </div>
+          <span className="absolute bottom-2 start-2 rounded-full border border-line bg-card/95 px-2.5 py-1 text-xs font-medium text-ink">
+            {first.label}
+          </span>
+          <span className="absolute bottom-2 end-2 rounded-full border border-line bg-card/95 px-2.5 py-1 text-xs font-medium text-ink">
+            {second.label}
+          </span>
+          <div
+            aria-hidden="true"
+            className="pointer-events-none absolute inset-y-0 w-0.5 bg-card"
+            style={isRtl ? { right: `${sliderValue}%` } : { left: `${sliderValue}%` }}
+          />
+        </div>
+        <label className="flex flex-col gap-1.5 text-sm text-ink">
+          <span>{sliderLabel}</span>
+          <input
+            type="range"
+            min={0}
+            max={100}
+            step={1}
+            value={sliderValue}
+            dir={isRtl ? 'rtl' : 'ltr'}
+            aria-label={sliderLabel}
+            aria-valuemin={0}
+            aria-valuemax={100}
+            aria-valuenow={sliderValue}
+            data-testid="compare-slider"
+            onChange={(event) => setValue(Number(event.target.value))}
+            onKeyDown={(event) => {
+              const step = event.shiftKey ? 10 : 5;
+              let next: number | null = null;
+              if (event.key === 'Home') {
+                next = 0;
+              } else if (event.key === 'End') {
+                next = 100;
+              } else if (event.key === 'ArrowRight') {
+                next = isRtl ? sliderValue - step : sliderValue + step;
+              } else if (event.key === 'ArrowLeft') {
+                next = isRtl ? sliderValue + step : sliderValue - step;
+              } else if (event.key === 'ArrowUp') {
+                next = sliderValue + step;
+              } else if (event.key === 'ArrowDown') {
+                next = sliderValue - step;
+              }
+              if (next !== null) {
+                event.preventDefault();
+                setValue(Math.max(0, Math.min(100, next)));
+              }
+            }}
+            className="h-11 w-full accent-[var(--color-primary)]"
+          />
+        </label>
+      </figure>
+    );
+  }
+
+  return (
+    <figure
+      data-testid="visual-compare"
+      data-mode="side_by_side"
+      dir={isRtl ? 'rtl' : 'ltr'}
+      className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2', className)}
+    >
+      {[first, second].map((side, index) => (
+        <div
+          key={`${side.src}-${index}`}
+          className="flex flex-col gap-2 overflow-hidden rounded-card border border-line bg-card p-2"
+        >
+          <img
+            src={side.src}
+            alt={side.alt}
+            className="block aspect-[4/3] w-full rounded-control object-cover"
+          />
+          <span className="text-center text-sm font-medium text-ink">
+            {side.label}
+          </span>
+        </div>
+      ))}
+    </figure>
+  );
+}
+
+export default Compare;
diff --git a/projects/sanad/product/src/modules/visuals/components/Diagram.tsx b/projects/sanad/product/src/modules/visuals/components/Diagram.tsx
new file mode 100644
index 0000000..36c8465
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/Diagram.tsx
@@ -0,0 +1,577 @@
+'use client';
+
+import { useId } from 'react';
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import type { DiagramSpec } from '../types';
+import {
+  layoutDiagram,
+  type DiagramLayout,
+  type LayoutLabel,
+  type LayoutShape,
+} from '../layout';
+
+export type DiagramProps = {
+  spec: DiagramSpec;
+  locale?: string;
+  heading?: string;
+  title?: string;
+  description?: string;
+  className?: string;
+};
+
+const NODE_STYLES: Record<
+  string,
+  { fill: string; stroke: string }
+> = {
+  source: { fill: 'var(--color-primary-soft)', stroke: 'var(--color-primary)' },
+  part: { fill: 'var(--color-info-soft)', stroke: 'var(--color-info)' },
+  control: { fill: 'var(--color-warning-soft)', stroke: 'var(--color-warning)' },
+  sensor: { fill: 'var(--color-success-soft)', stroke: 'var(--color-success)' },
+  outlet: { fill: 'var(--color-page)', stroke: 'var(--color-muted)' },
+};
+
+const EDGE_COLORS: Record<string, string> = {
+  water: 'var(--color-info)',
+  power: 'var(--color-action)',
+  air: 'var(--color-muted)',
+  fuel: 'var(--color-warning)',
+  signal: 'var(--color-primary)',
+  mechanical: 'var(--color-ink)',
+  axis: 'var(--color-line)',
+};
+
+const LAYER_FILLS = [
+  'var(--color-primary-soft)',
+  'var(--color-info-soft)',
+  'var(--color-warning-soft)',
+  'var(--color-success-soft)',
+  'var(--color-page)',
+];
+
+function edgeColor(kind: string): string {
+  return EDGE_COLORS[kind] ?? 'var(--color-ink)';
+}
+
+function SvgLabel({
+  label,
+  isRtl,
+}: {
+  label: LayoutLabel;
+  isRtl: boolean;
+}) {
+  const anchorX =
+    label.anchor === 'middle'
+      ? label.x + label.width / 2
+      : label.anchor === 'end'
+        ? label.x + label.width
+        : label.x;
+  return (
+    <g
+      data-label-id={label.id}
+      data-label-role={label.role ?? ''}
+      data-label-rect={`${label.x} ${label.y} ${label.width} ${label.height}`}
+    >
+      <text
+        x={anchorX}
+        y={label.y + label.fontSize}
+        textAnchor={label.anchor}
+        fontSize={label.fontSize}
+        fill="var(--color-ink)"
+        style={{
+          direction: isRtl ? 'rtl' : 'ltr',
+          unicodeBidi: 'plaintext',
+        }}
+      >
+        {label.lines.map((line, index) => (
+          <tspan
+            key={`${label.id}-line-${index}`}
+            x={anchorX}
+            dy={index === 0 ? 0 : label.lineHeight}
+          >
+            {line}
+          </tspan>
+        ))}
+      </text>
+    </g>
+  );
+}
+
+function PartShape({ shape }: { shape: LayoutShape }) {
+  const { rect } = shape;
+  const cx = rect.x + rect.width / 2;
+  const cy = rect.y + rect.height / 2;
+  switch (shape.shape) {
+    case 'cylinder':
+      return (
+        <g>
+          <rect
+            x={rect.x}
+            y={rect.y}
+            width={rect.width}
+            height={rect.height}
+            rx={rect.height / 3}
+            fill="var(--color-info-soft)"
+            stroke="var(--color-info)"
+            strokeWidth={1.5}
+          />
+          <ellipse
+            cx={cx}
+            cy={rect.y + 6}
+            rx={rect.width / 2 - 3}
+            ry={5}
+            fill="var(--color-card)"
+            stroke="var(--color-info)"
+            strokeWidth={1}
+          />
+        </g>
+      );
+    case 'ring':
+      return (
+        <ellipse
+          cx={cx}
+          cy={cy}
+          rx={Math.max(4, rect.width / 2 - 5)}
+          ry={Math.max(4, rect.height / 2 - 5)}
+          fill="none"
+          stroke="var(--color-primary)"
+          strokeWidth={7}
+        />
+      );
+    case 'plate':
+      return (
+        <rect
+          x={rect.x}
+          y={rect.y}
+          width={rect.width}
+          height={rect.height}
+          rx={3}
+          fill="var(--color-info-soft)"
+          stroke="var(--color-info)"
+          strokeWidth={1.5}
+        />
+      );
+    case 'bolt':
+      return (
+        <g>
+          <rect
+            x={rect.x}
+            y={rect.y}
+            width={rect.width}
+            height={rect.height}
+            rx={3}
+            fill="var(--color-card)"
+            stroke="var(--color-ink)"
+            strokeWidth={1.5}
+          />
+          <line
+            x1={rect.x + 8}
+            y1={rect.y + 6}
+            x2={rect.x + 8}
+            y2={rect.y + rect.height - 6}
+            stroke="var(--color-ink)"
+            strokeWidth={1}
+          />
+          <line
+            x1={rect.x + rect.width - 12}
+            y1={rect.y + 4}
+            x2={rect.x + rect.width - 12}
+            y2={rect.y + rect.height - 4}
+            stroke="var(--color-ink)"
+            strokeWidth={1}
+          />
+        </g>
+      );
+    case 'seal':
+      return (
+        <ellipse
+          cx={cx}
+          cy={cy}
+          rx={Math.max(4, rect.width / 2 - 4)}
+          ry={Math.max(4, rect.height / 2 - 4)}
+          fill="var(--color-warning-soft)"
+          stroke="var(--color-warning)"
+          strokeWidth={5}
+        />
+      );
+    case 'pipe':
+      return (
+        <rect
+          x={rect.x}
+          y={rect.y}
+          width={rect.width}
+          height={rect.height}
+          rx={rect.height / 2}
+          fill="var(--color-info-soft)"
+          stroke="var(--color-info)"
+          strokeWidth={1.5}
+        />
+      );
+    case 'box':
+      return (
+        <rect
+          x={rect.x}
+          y={rect.y}
+          width={rect.width}
+          height={rect.height}
+          rx={4}
+          fill="var(--color-primary-soft)"
+          stroke="var(--color-primary)"
+          strokeWidth={1.5}
+        />
+      );
+    default:
+      return (
+        <rect
+          x={rect.x}
+          y={rect.y}
+          width={rect.width}
+          height={rect.height}
+          rx={4}
+          fill="var(--color-page)"
+          stroke="var(--color-line)"
+          strokeWidth={1.5}
+        />
+      );
+  }
+}
+
+function DimensionForm({ shape }: { shape: LayoutShape }) {
+  const { rect } = shape;
+  const cx = rect.x + rect.width / 2;
+  const cy = rect.y + rect.height / 2;
+  const fill = 'var(--color-primary-soft)';
+  const stroke = 'var(--color-primary)';
+  switch (shape.shape) {
+    case 'triangle':
+      return (
+        <polygon
+          points={`${cx},${rect.y} ${rect.x},${rect.y + rect.height} ${rect.x + rect.width},${rect.y + rect.height}`}
+          fill={fill}
+          stroke={stroke}
+          strokeWidth={2}
+        />
+      );
+    case 'circle':
+      return (
+        <ellipse
+          cx={cx}
+          cy={cy}
+          rx={rect.width / 2}
+          ry={rect.height / 2}
+          fill={fill}
+          stroke={stroke}
+          strokeWidth={2}
+        />
+      );
+    case 'cylinder':
+      return (
+        <g>
+          <rect
+            x={rect.x}
+            y={rect.y}
+            width={rect.width}
+            height={rect.height}
+            rx={rect.height / 4}
+            fill={fill}
+            stroke={stroke}
+            strokeWidth={2}
+          />
+          <ellipse
+            cx={cx}
+            cy={rect.y + rect.height * 0.15}
+            rx={rect.width / 2 - 4}
+            ry={rect.height * 0.12}
+            fill="var(--color-card)"
+            stroke={stroke}
+            strokeWidth={1.5}
+          />
+        </g>
+      );
+    case 'l_shape': {
+      const x = rect.x;
+      const y = rect.y;
+      const w = rect.width;
+      const h = rect.height;
+      const thick = Math.min(w, h) * 0.36;
+      return (
+        <polygon
+          points={`${x},${y} ${x + thick},${y} ${x + thick},${y + h - thick} ${x + w},${y + h - thick} ${x + w},${y + h} ${x},${y + h}`}
+          fill={fill}
+          stroke={stroke}
+          strokeWidth={2}
+        />
+      );
+    }
+    default:
+      return (
+        <rect
+          x={rect.x}
+          y={rect.y}
+          width={rect.width}
+          height={rect.height}
+          rx={6}
+          fill={fill}
+          stroke={stroke}
+          strokeWidth={2}
+        />
+      );
+  }
+}
+
+function renderShape(shape: LayoutShape, index: number) {
+  const { rect } = shape;
+  if (shape.category === 'node') {
+    const style = NODE_STYLES[shape.shape] ?? NODE_STYLES.part!;
+    return (
+      <rect
+        key={`shape-${shape.id}`}
+        data-shape-id={shape.id}
+        data-shape-category="node"
+        x={rect.x}
+        y={rect.y}
+        width={rect.width}
+        height={rect.height}
+        rx={10}
+        fill={style.fill}
+        stroke={style.stroke}
+        strokeWidth={1.5}
+      />
+    );
+  }
+  if (shape.category === 'box') {
+    return (
+      <rect
+        key={`shape-${shape.id}`}
+        data-shape-id={shape.id}
+        data-shape-category="box"
+        x={rect.x}
+        y={rect.y}
+        width={rect.width}
+        height={rect.height}
+        rx={10}
+        fill="var(--color-primary-soft)"
+        stroke="var(--color-primary)"
+        strokeWidth={1.5}
+      />
+    );
+  }
+  if (shape.category === 'layer') {
+    return (
+      <rect
+        key={`shape-${shape.id}`}
+        data-shape-id={shape.id}
+        data-shape-category="layer"
+        x={rect.x}
+        y={rect.y}
+        width={rect.width}
+        height={rect.height}
+        fill={LAYER_FILLS[index % LAYER_FILLS.length]}
+        stroke="var(--color-line)"
+        strokeWidth={1.5}
+      />
+    );
+  }
+  if (shape.category === 'panel') {
+    return (
+      <rect
+        key={`shape-${shape.id}`}
+        data-shape-id={shape.id}
+        data-shape-category="panel"
+        x={rect.x}
+        y={rect.y}
+        width={rect.width}
+        height={rect.height}
+        rx={12}
+        fill="var(--color-page)"
+        stroke="var(--color-line)"
+        strokeWidth={1}
+      />
+    );
+  }
+  if (shape.category === 'form') {
+    return (
+      <g key={`shape-${shape.id}`} data-shape-id={shape.id} data-shape-category="form">
+        <DimensionForm shape={shape} />
+      </g>
+    );
+  }
+  return (
+    <g key={`shape-${shape.id}`} data-shape-id={shape.id} data-shape-category="part">
+      <PartShape shape={shape} />
+    </g>
+  );
+}
+
+function renderLayout(
+  layout: DiagramLayout,
+  spec: DiagramSpec,
+  options: {
+    isRtl: boolean;
+    markerPrefix: string;
+  },
+) {
+  const { isRtl, markerPrefix } = options;
+  const parts = layout.shapes.filter((shape) => shape.category === 'part');
+  const axisLine =
+    spec.type === 'assembly' && parts.length >= 2
+      ? {
+          x1: parts[0]!.rect.x + parts[0]!.rect.width / 2,
+          y1: parts[0]!.rect.y + parts[0]!.rect.height / 2,
+          x2:
+            parts[parts.length - 1]!.rect.x +
+            parts[parts.length - 1]!.rect.width / 2,
+          y2:
+            parts[parts.length - 1]!.rect.y +
+            parts[parts.length - 1]!.rect.height / 2,
+        }
+      : null;
+
+  return (
+    <g>
+      {axisLine ? (
+        <line
+          x1={axisLine.x1}
+          y1={axisLine.y1}
+          x2={axisLine.x2}
+          y2={axisLine.y2}
+          stroke="var(--color-line)"
+          strokeWidth={2}
+          strokeDasharray="6 6"
+        />
+      ) : null}
+      {layout.edges.map((edge) => (
+        <path
+          key={`edge-${edge.index}-${edge.from ?? ''}-${edge.to ?? ''}`}
+          data-edge-index={edge.index}
+          d={edge.path}
+          fill="none"
+          stroke={edgeColor(edge.kind)}
+          strokeWidth={2}
+          strokeDasharray={edge.kind === 'signal' ? '5 4' : undefined}
+          markerEnd={`url(#${markerPrefix}-${edge.kind})`}
+        />
+      ))}
+      {layout.shapes.map((shape, index) => renderShape(shape, index))}
+      {layout.markers.map((marker) => (
+        <g key={`marker-${marker.index}`}>
+          <circle
+            cx={marker.x}
+            cy={marker.y}
+            r={10}
+            fill="var(--color-card)"
+            stroke="var(--color-primary)"
+            strokeWidth={1.5}
+          />
+          <text
+            x={marker.x}
+            y={marker.y + 4}
+            textAnchor="middle"
+            fontSize={11}
+            fill="var(--color-primary)"
+          >
+            {marker.index + 1}
+          </text>
+        </g>
+      ))}
+      {layout.labels.map((label) => (
+        <SvgLabel
+          key={label.id}
+          label={label}
+          isRtl={isRtl}
+        />
+      ))}
+    </g>
+  );
+}
+
+export function Diagram({
+  spec,
+  locale = 'en',
+  heading,
+  title,
+  description,
+  className,
+}: DiagramProps) {
+  const t = useTranslations('visuals');
+  const rawId = useId();
+  const baseId = `diagram-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
+  const titleId = `${baseId}-title`;
+  const descId = `${baseId}-desc`;
+  const isRtl = locale.toLowerCase().startsWith('ar');
+  const layout = layoutDiagram(spec, {
+    locale,
+    labels: {
+      right: t('compare.right'),
+      wrong: t('compare.wrong'),
+      reason: t('compare.reason'),
+    },
+  });
+  const titleText =
+    title?.trim() ||
+    heading?.trim() ||
+    t(`diagram.types.${spec.type}`);
+  const itemsText = layout.labels
+    .map((label) => label.text.replace(/\s+/g, ' ').trim())
+    .filter(Boolean)
+    .join('; ');
+  const descriptionText =
+    description?.trim() ||
+    t('diagram.description', {
+      title: titleText,
+      items: itemsText || t('diagram.noItems'),
+    });
+  const markerPrefix = `${baseId}-marker`;
+  const kinds = new Set<string>(['water', 'power', 'air', 'fuel', 'signal', 'mechanical']);
+
+  return (
+    <div
+      data-testid="visual-diagram"
+      data-diagram-type={spec.type}
+      data-diagram-width={layout.width}
+      data-diagram-height={layout.height}
+      className={cn('w-full max-w-full overflow-hidden', className)}
+    >
+      <svg
+        role="img"
+        aria-labelledby={titleId}
+        aria-describedby={descId}
+        viewBox={layout.viewBox}
+        width={layout.width}
+        height={layout.height}
+        preserveAspectRatio="xMidYMid meet"
+        className="block h-auto w-full max-w-full"
+        style={{ fontFamily: 'var(--font-sans)' }}
+      >
+        <title id={titleId}>{titleText}</title>
+        <desc id={descId}>{descriptionText}</desc>
+        <defs>
+          {Array.from(kinds).map((kind) => (
+            <marker
+              key={kind}
+              id={`${markerPrefix}-${kind}`}
+              viewBox="0 0 10 10"
+              refX={9}
+              refY={5}
+              markerWidth={7}
+              markerHeight={7}
+              orient="auto-start-reverse"
+            >
+              <path d="M 0 0 L 10 5 L 0 10 z" fill={edgeColor(kind)} />
+            </marker>
+          ))}
+        </defs>
+        <rect
+          x={0}
+          y={0}
+          width={layout.width}
+          height={layout.height}
+          fill="var(--color-card)"
+        />
+        {renderLayout(layout, spec, { isRtl, markerPrefix })}
+      </svg>
+    </div>
+  );
+}
+
+export default Diagram;
diff --git a/projects/sanad/product/src/modules/visuals/components/Illustration.tsx b/projects/sanad/product/src/modules/visuals/components/Illustration.tsx
new file mode 100644
index 0000000..142b42f
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/Illustration.tsx
@@ -0,0 +1,70 @@
+'use client';
+
+/* eslint-disable @next/next/no-img-element */
+// Illustrations are served from the authenticated /api/uploads routes.
+
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import { getUploadUrl } from '@/modules/uploads/types';
+import type { VisualStatus } from '../types';
+
+export type IllustrationProps = {
+  uploadId?: string | null;
+  alt?: string;
+  status?: VisualStatus;
+  errorCode?: string | null;
+  locale?: string;
+  className?: string;
+};
+
+export function Illustration({
+  uploadId,
+  alt,
+  status = uploadId ? 'ready' : 'pending',
+  errorCode,
+  className,
+}: IllustrationProps) {
+  const t = useTranslations('visuals');
+  if (status === 'ready' && uploadId) {
+    return (
+      <figure
+        data-testid="visual-illustration"
+        className={cn('flex flex-col gap-2', className)}
+      >
+        <div className="overflow-hidden rounded-card border border-line bg-page">
+          <img
+            src={getUploadUrl(uploadId)}
+            alt={alt?.trim() || t('illustration.altFallback')}
+            loading="lazy"
+            className="block aspect-[4/3] w-full object-cover"
+          />
+        </div>
+        <figcaption className="text-sm text-muted">
+          {t('illustration.label')}
+        </figcaption>
+      </figure>
+    );
+  }
+  const explanation =
+    errorCode === 'budget_reached'
+      ? t('budgetExplanation')
+      : errorCode === 'ai_unavailable' || errorCode === 'no_key'
+        ? t('aiUnavailable')
+        : status === 'failed'
+          ? t('illustration.failed')
+          : t('pending');
+  return (
+    <div
+      data-testid="visual-illustration-placeholder"
+      data-status={status}
+      className={cn(
+        'flex min-h-28 items-center justify-center rounded-card border border-dashed border-line bg-page p-4 text-center text-sm text-muted',
+        className,
+      )}
+    >
+      {explanation}
+    </div>
+  );
+}
+
+export default Illustration;
diff --git a/projects/sanad/product/src/modules/visuals/components/ManualPage.tsx b/projects/sanad/product/src/modules/visuals/components/ManualPage.tsx
new file mode 100644
index 0000000..9c07753
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/ManualPage.tsx
@@ -0,0 +1,70 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import { getDocumentFileUrl } from '@/modules/documents/types';
+import { Tech } from '@/components/ui';
+
+export type ManualPageProps = {
+  documentId: string;
+  page: number;
+  title?: string;
+  mime?: string;
+  className?: string;
+};
+
+export function ManualPage({
+  documentId,
+  page,
+  title,
+  mime,
+  className,
+}: ManualPageProps) {
+  const t = useTranslations('visuals');
+  if (mime && !mime.toLowerCase().includes('pdf')) {
+    return null;
+  }
+  const fileUrl = getDocumentFileUrl(documentId, page);
+  const headingTitle = title?.trim() || t('manualPage.documentFallback');
+  return (
+    <figure
+      data-testid="visual-manual-page"
+      className={cn(
+        'flex flex-col overflow-hidden rounded-card border border-line bg-card',
+        className,
+      )}
+    >
+      <figcaption className="flex flex-col gap-1 border-b border-line bg-page px-4 py-3">
+        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
+          {t('manualPage.label')}
+        </span>
+        <span className="text-base font-semibold text-ink">{headingTitle}</span>
+        <span className="text-sm text-muted">
+          {t('manualPage.page', { page })}
+        </span>
+      </figcaption>
+      <div className="bg-page">
+        <iframe
+          src={fileUrl}
+          title={`${headingTitle} — ${t('manualPage.page', { page })}`}
+          className="h-[min(70vh,640px)] min-h-80 w-full border-0 bg-card"
+        />
+      </div>
+      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-sm">
+        <span className="text-muted">
+          <Tech>{t('manualPage.format')}</Tech>
+        </span>
+        <a
+          href={fileUrl}
+          target="_blank"
+          rel="noopener noreferrer"
+          className="inline-flex min-h-11 items-center rounded-control px-2 font-medium text-primary hover:bg-primary-soft"
+        >
+          {t('manualPage.open')}
+        </a>
+      </div>
+    </figure>
+  );
+}
+
+export default ManualPage;
diff --git a/projects/sanad/product/src/modules/visuals/components/ToolPicture.tsx b/projects/sanad/product/src/modules/visuals/components/ToolPicture.tsx
new file mode 100644
index 0000000..1607c1e
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/ToolPicture.tsx
@@ -0,0 +1,234 @@
+'use client';
+
+import { useEffect, useRef, useState } from 'react';
+import { useTranslations } from 'next-intl';
+import { Button, Notice } from '@/components/ui';
+import { useJob } from '@/lib/use-job';
+import type { LocaleCode } from '@/db/schema';
+import type { VisualView } from '../types';
+import { Illustration } from './Illustration';
+
+export type ToolPictureProps = {
+  projectId?: string;
+  toolKey: string;
+  toolName: string;
+  guideId?: string;
+  locale?: LocaleCode;
+  initialVisual?: VisualView | null;
+  visual?: VisualView | null;
+  readOnly?: boolean;
+  className?: string;
+};
+
+type ToolJobResult = {
+  visualId?: string;
+  status?: string;
+  uploadId?: string | null;
+};
+
+export function ToolPicture({
+  projectId = '',
+  toolKey,
+  toolName,
+  guideId,
+  locale = 'en',
+  initialVisual = null,
+  visual: visualProp = null,
+  readOnly = false,
+  className,
+}: ToolPictureProps) {
+  const t = useTranslations('visuals');
+  const [visual, setVisual] = useState<VisualView | null>(
+    initialVisual ?? visualProp,
+  );
+  const [jobId, setJobId] = useState<string | null>(null);
+  const [starting, setStarting] = useState(false);
+  const [error, setError] = useState<string | null>(null);
+  const handledJobRef = useRef<string | null>(null);
+  const job = useJob<ToolJobResult>(jobId);
+  const requestedInitialRef = useRef(false);
+
+  const query = new URLSearchParams({ toolKey, toolName });
+  if (guideId) {
+    query.set('guideId', guideId);
+  }
+
+  const refreshVisual = async () => {
+    if (!projectId) {
+      return;
+    }
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/visuals?${query.toString()}`,
+        { cache: 'no-store' },
+      );
+      if (!response.ok) {
+        return;
+      }
+      const payload = (await response.json()) as {
+        toolPicture?: VisualView | null;
+        visual?: VisualView | null;
+      };
+      const found = payload.toolPicture ?? payload.visual ?? null;
+      if (found) {
+        setVisual(found);
+      }
+    } catch {
+      // Ignore refresh failures; the current picture stays visible.
+    }
+  };
+
+  useEffect(() => {
+    if (
+      initialVisual ||
+      visualProp ||
+      requestedInitialRef.current ||
+      readOnly ||
+      !projectId
+    ) {
+      return;
+    }
+    requestedInitialRef.current = true;
+    void refreshVisual();
+    // eslint-disable-next-line react-hooks/exhaustive-deps
+  }, [initialVisual, projectId, toolKey, toolName, readOnly]);
+
+  useEffect(() => {
+    if (!jobId || (job.status !== 'done' && job.status !== 'failed')) {
+      return;
+    }
+    const key = `${jobId}:${job.status}:${job.error ?? ''}`;
+    if (handledJobRef.current === key) {
+      return;
+    }
+    handledJobRef.current = key;
+    const timer = window.setTimeout(() => {
+      setStarting(false);
+      setJobId(null);
+      if (job.status === 'done') {
+        setError(null);
+        void refreshVisual();
+        return;
+      }
+      setError(
+        job.error === 'budget_reached'
+          ? t('budgetExplanation')
+          : job.error === 'ai_unavailable'
+            ? t('aiUnavailable')
+            : t('toolPicture.failed'),
+      );
+    }, 0);
+    return () => window.clearTimeout(timer);
+    // eslint-disable-next-line react-hooks/exhaustive-deps
+  }, [jobId, job.status, job.error]);
+
+  const requestPicture = async () => {
+    if (starting || jobId !== null || readOnly || !projectId) {
+      return;
+    }
+    setError(null);
+    setStarting(true);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/visuals`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale === 'ar' ? 'ar' : 'en',
+          },
+          body: JSON.stringify({
+            action: 'tool_picture',
+            toolKey,
+            toolName,
+            ...(guideId ? { guideId } : {}),
+          }),
+        },
+      );
+      let payload: { jobId?: string; error?: { message?: string; code?: string } } = {};
+      try {
+        payload = (await response.json()) as typeof payload;
+      } catch {
+        payload = {};
+      }
+      if (!response.ok) {
+        setStarting(false);
+        setError(
+          payload.error?.code === 'budget_reached'
+            ? t('budgetExplanation')
+            : payload.error?.code === 'ai_unavailable'
+              ? t('aiUnavailable')
+              : t('toolPicture.failed'),
+        );
+        return;
+      }
+      if (payload.jobId) {
+        handledJobRef.current = null;
+        setJobId(payload.jobId);
+      } else {
+        setStarting(false);
+        void refreshVisual();
+      }
+    } catch {
+      setStarting(false);
+      setError(t('toolPicture.failed'));
+    }
+  };
+
+  const busy =
+    starting ||
+    (jobId !== null &&
+      (job.status === null ||
+        job.status === 'queued' ||
+        job.status === 'running'));
+  const ready = visual?.status === 'ready' && Boolean(visual.uploadId);
+  const failedVisual = visual?.status === 'failed';
+  const visualError =
+    failedVisual && visual?.errorCode === 'budget_reached'
+      ? t('budgetExplanation')
+      : failedVisual && visual?.errorCode === 'ai_unavailable'
+        ? t('aiUnavailable')
+        : null;
+
+  return (
+    <div
+      data-testid={`tool-picture-${toolKey}`}
+      className={className ?? 'flex flex-col gap-2'}
+    >
+      {ready && visual ? (
+        <Illustration
+          uploadId={visual.uploadId}
+          alt={toolName}
+          status="ready"
+          locale={locale}
+        />
+      ) : null}
+      {busy || visual?.status === 'pending' ? (
+        <p className="text-sm text-muted">{t('toolPicture.loading')}</p>
+      ) : null}
+      {visualError ? (
+        <Notice tone="warning">{visualError}</Notice>
+      ) : null}
+      {error ? (
+        <Notice tone="danger" live>
+          {error}
+        </Notice>
+      ) : null}
+      {!ready && !readOnly ? (
+        <Button
+          type="button"
+          variant="secondary"
+          size="md"
+          loading={busy}
+          disabled={busy}
+          onClick={() => void requestPicture()}
+          data-testid={`tool-picture-request-${toolKey}`}
+        >
+          {failedVisual ? t('toolPicture.retry') : t('toolPicture.make')}
+        </Button>
+      ) : null}
+    </div>
+  );
+}
+
+export default ToolPicture;
diff --git a/projects/sanad/product/src/modules/visuals/components/VisualCard.tsx b/projects/sanad/product/src/modules/visuals/components/VisualCard.tsx
new file mode 100644
index 0000000..93d8845
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/VisualCard.tsx
@@ -0,0 +1,152 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import { Badge, Notice } from '@/components/ui';
+import { cn } from '@/lib/cn';
+import {
+  diagramSpecSchema,
+  sanitizePhotoMarks,
+  type IllustrationSpec,
+  type ManualPageSpec,
+  type VisualView,
+} from '../types';
+import { AnnotatedPhoto } from './AnnotatedPhoto';
+import { Diagram } from './Diagram';
+import { Illustration } from './Illustration';
+import { ManualPage } from './ManualPage';
+
+export type VisualCardProps = {
+  visual: VisualView;
+  projectId?: string;
+  readOnly?: boolean;
+  locale?: string;
+  className?: string;
+};
+
+const KIND_TONE = {
+  annotated_photo: 'info',
+  manual_page: 'primary',
+  diagram: 'primary',
+  illustration: 'neutral',
+} as const;
+
+export function VisualCard({
+  visual,
+  projectId,
+  readOnly = false,
+  locale = 'en',
+  className,
+}: VisualCardProps) {
+  const t = useTranslations('visuals');
+  const kindLabel = t(`kinds.${visual.kind}`);
+  const headingId = `visual-${visual.id}-heading`;
+  const errorCode = visual.errorCode;
+  const failureText =
+    errorCode === 'budget_reached'
+      ? t('budgetExplanation')
+      : errorCode === 'ai_unavailable' || errorCode === 'no_key'
+        ? t('aiUnavailable')
+        : visual.kind === 'illustration'
+          ? t('illustration.failed')
+          : t('failed');
+
+  let content = null;
+  if (visual.status === 'pending') {
+    content = (
+      <div
+        data-testid="visual-pending"
+        className="flex min-h-24 items-center justify-center rounded-control border border-dashed border-line bg-page p-4 text-center text-sm text-muted"
+      >
+        {t('pending')}
+      </div>
+    );
+  } else if (visual.status === 'failed') {
+    content = (
+      <Notice tone={errorCode === 'budget_reached' ? 'warning' : 'danger'}>
+        {failureText}
+      </Notice>
+    );
+  } else if (visual.kind === 'annotated_photo') {
+    const uploadId = visual.uploadId;
+    const marks = sanitizePhotoMarks(
+      (visual.spec as { marks?: unknown } | null)?.marks,
+    );
+    content =
+      uploadId && marks.length > 0 ? (
+        <AnnotatedPhoto
+          uploadId={uploadId}
+          marks={marks}
+          hiddenMarks={visual.hiddenMarks}
+          locale={locale}
+          projectId={projectId}
+          visualId={visual.id}
+          readOnly={readOnly}
+        />
+      ) : (
+        <Notice tone="warning">{t('failed')}</Notice>
+      );
+  } else if (visual.kind === 'diagram') {
+    const parsed = diagramSpecSchema.safeParse(visual.spec);
+    content = parsed.success ? (
+      <Diagram
+        spec={parsed.data}
+        locale={locale}
+        heading={visual.label ?? undefined}
+      />
+    ) : (
+      <Notice tone="danger">{t('failed')}</Notice>
+    );
+  } else if (visual.kind === 'manual_page') {
+    const spec = (visual.spec ?? {}) as Partial<ManualPageSpec>;
+    content =
+      typeof spec.documentId === 'string' &&
+      typeof spec.page === 'number' &&
+      Number.isInteger(spec.page) &&
+      spec.page >= 1 ? (
+        <ManualPage
+          documentId={spec.documentId}
+          page={spec.page}
+          title={spec.title ?? visual.label ?? undefined}
+          mime={spec.mime}
+        />
+      ) : (
+        <Notice tone="warning">{t('failed')}</Notice>
+      );
+  } else if (visual.kind === 'illustration') {
+    const spec = (visual.spec ?? {}) as Partial<IllustrationSpec>;
+    content = (
+      <Illustration
+        uploadId={visual.uploadId}
+        alt={spec.alt}
+        status={visual.status}
+        errorCode={errorCode}
+        locale={locale}
+      />
+    );
+  }
+
+  return (
+    <article
+      data-testid={`visual-card-${visual.kind}`}
+      data-visual-id={visual.id}
+      data-visual-kind={visual.kind}
+      data-visual-status={visual.status}
+      aria-labelledby={headingId}
+      className={cn(
+        'flex flex-col gap-3 rounded-card border border-line bg-card p-4',
+        className,
+      )}
+    >
+      <header className="flex flex-wrap items-center justify-between gap-2">
+        <h3 id={headingId} className="text-base font-semibold text-ink">
+          {visual.label?.trim() ||
+            (visual.kind === 'diagram' ? t('kinds.diagram') : kindLabel)}
+        </h3>
+        <Badge tone={KIND_TONE[visual.kind]}>{kindLabel}</Badge>
+      </header>
+      {content}
+    </article>
+  );
+}
+
+export default VisualCard;
diff --git a/projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx b/projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx
new file mode 100644
index 0000000..25e6f4b
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx
@@ -0,0 +1,231 @@
+'use client';
+
+import { useEffect, useRef, useState } from 'react';
+import { ImagePlus } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Notice } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
+import { useJob } from '@/lib/use-job';
+import type { VisualView } from '../types';
+import { VisualCard } from './VisualCard';
+
+export type VisualsPanelProps = {
+  projectId: string;
+  guideId: string;
+  stepKey: string;
+  visuals: readonly VisualView[];
+  locale: LocaleCode;
+  readOnly?: boolean;
+  aiAvailable: boolean;
+  aiReason: 'no_key' | 'budget_reached' | null;
+  canAutoRequest: boolean;
+};
+
+type VisualJobResult = {
+  visualIds?: string[];
+  planned?: VisualView[];
+};
+
+export function VisualsPanel({
+  projectId,
+  guideId,
+  stepKey,
+  visuals,
+  locale,
+  readOnly = false,
+  aiAvailable,
+  aiReason,
+  canAutoRequest,
+}: VisualsPanelProps) {
+  const t = useTranslations('visuals');
+  const router = useRouter();
+  const [jobId, setJobId] = useState<string | null>(null);
+  const [starting, setStarting] = useState(false);
+  const [error, setError] = useState<string | null>(null);
+  const handledJobRef = useRef<string | null>(null);
+  const autoRequestedRef = useRef(false);
+  const job = useJob<VisualJobResult>(jobId);
+
+  useEffect(() => {
+    if (!jobId || (job.status !== 'done' && job.status !== 'failed')) {
+      return;
+    }
+    const key = `${jobId}:${job.status}:${job.error ?? ''}`;
+    if (handledJobRef.current === key) {
+      return;
+    }
+    handledJobRef.current = key;
+    const timer = window.setTimeout(() => {
+      setStarting(false);
+      setJobId(null);
+      if (job.status === 'done') {
+        setError(null);
+        router.refresh();
+        return;
+      }
+      setError(
+        job.error === 'budget_reached'
+          ? t('budgetExplanation')
+          : job.error === 'ai_unavailable'
+            ? t('aiUnavailable')
+            : t('makeAllFailed'),
+      );
+    }, 0);
+    return () => window.clearTimeout(timer);
+  }, [jobId, job.status, job.error, router, t]);
+
+  const startJob = async (body: Record<string, unknown>) => {
+    if (starting || jobId !== null) {
+      return;
+    }
+    setError(null);
+    setStarting(true);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/visuals`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale === 'ar' ? 'ar' : 'en',
+          },
+          body: JSON.stringify(body),
+        },
+      );
+      let payload: {
+        jobId?: string;
+        error?: { code?: string; message?: string };
+      } = {};
+      try {
+        payload = (await response.json()) as typeof payload;
+      } catch {
+        payload = {};
+      }
+      if (!response.ok) {
+        setStarting(false);
+        setError(
+          payload.error?.code === 'budget_reached'
+            ? t('budgetExplanation')
+            : payload.error?.code === 'ai_unavailable'
+              ? t('aiUnavailable')
+              : t('makeAllFailed'),
+        );
+        return;
+      }
+      if (payload.jobId) {
+        handledJobRef.current = null;
+        setJobId(payload.jobId);
+      } else {
+        setStarting(false);
+        router.refresh();
+      }
+    } catch {
+      setStarting(false);
+      setError(t('makeAllFailed'));
+    }
+  };
+
+  useEffect(() => {
+    if (
+      !canAutoRequest ||
+      readOnly ||
+      !aiAvailable ||
+      autoRequestedRef.current ||
+      visuals.length > 0
+    ) {
+      return;
+    }
+    autoRequestedRef.current = true;
+    const timer = window.setTimeout(() => {
+      void startJob({
+        action: 'plan',
+        guideId,
+        stepKey,
+        mode: 'step',
+      });
+    }, 0);
+    return () => window.clearTimeout(timer);
+    // eslint-disable-next-line react-hooks/exhaustive-deps
+  }, [canAutoRequest, readOnly, aiAvailable, visuals.length, guideId, stepKey]);
+
+  const busy =
+    starting ||
+    (jobId !== null &&
+      (job.status === null ||
+        job.status === 'queued' ||
+        job.status === 'running'));
+  const hasIllustrationFailure = visuals.some(
+    (visual) =>
+      visual.status === 'failed' &&
+      (visual.errorCode === 'budget_reached' ||
+        visual.errorCode === 'ai_unavailable'),
+  );
+  const showAiNotice =
+    !aiAvailable ||
+    (aiReason === 'budget_reached' && hasIllustrationFailure);
+
+  return (
+    <section
+      data-testid="step-visuals"
+      className="flex flex-col gap-4"
+    >
+      <div className="flex flex-wrap items-center justify-between gap-3">
+        <h2 className="text-xl font-semibold text-ink">{t('title')}</h2>
+        {!readOnly ? (
+          <Button
+            type="button"
+            variant="secondary"
+            size="md"
+            loading={busy}
+            disabled={busy || !aiAvailable}
+            onClick={() =>
+              void startJob({
+                action: 'plan_all',
+                guideId,
+                mode: 'all',
+              })
+            }
+            data-testid="make-all-visuals-button"
+          >
+            <ImagePlus aria-hidden="true" className="h-4 w-4 shrink-0" />
+            <span>{t('makeAll')}</span>
+          </Button>
+        ) : null}
+      </div>
+
+      {showAiNotice ? (
+        <Notice tone="warning">
+          {aiReason === 'budget_reached'
+            ? t('budgetExplanation')
+            : t('aiUnavailable')}
+        </Notice>
+      ) : null}
+
+      {error ? (
+        <Notice tone="danger" live>
+          {error}
+        </Notice>
+      ) : null}
+
+      {visuals.length === 0 ? (
+        <p className="text-sm text-muted">{t('empty')}</p>
+      ) : (
+        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
+          {visuals.map((visual) => (
+            <VisualCard
+              key={visual.id}
+              visual={visual}
+              projectId={projectId}
+              readOnly={readOnly}
+              locale={locale}
+              className={visual.kind === 'annotated_photo' ? 'lg:col-span-2' : undefined}
+            />
+          ))}
+        </div>
+      )}
+    </section>
+  );
+}
+
+export default VisualsPanel;
diff --git a/projects/sanad/product/src/modules/visuals/jobs.ts b/projects/sanad/product/src/modules/visuals/jobs.ts
index cb0ff5c..50cfb4b 100644
--- a/projects/sanad/product/src/modules/visuals/jobs.ts
+++ b/projects/sanad/product/src/modules/visuals/jobs.ts
@@ -1 +1,21 @@
-export {};
+import 'server-only';
+import { registerVisualJobs } from './service';
+
+registerVisualJobs();
+
+export {
+  getGuideVisuals,
+  getStepVisuals,
+  hidePhotoMark,
+  listProjectVisuals,
+  registerVisualJobs,
+  requestAllStepVisuals,
+  requestIllustration,
+  requestToolPicture,
+  requestVisualsPlan,
+  runIllustrateJob,
+  runVisualPlanJob,
+  runVisualsIllustrateJob,
+  runVisualsPlanJob,
+  setVisualsJobDepsForTests,
+} from './service';
diff --git a/projects/sanad/product/src/modules/visuals/layout.ts b/projects/sanad/product/src/modules/visuals/layout.ts
new file mode 100644
index 0000000..7ef134d
--- /dev/null
+++ b/projects/sanad/product/src/modules/visuals/layout.ts
@@ -0,0 +1,1607 @@
+// Pure diagram layout and text measurement. Usable in browser and server tests.
+import type { DiagramSpec } from '@/lib/diagram-spec';
+
+export type LayoutRect = {
+  x: number;
+  y: number;
+  width: number;
+  height: number;
+};
+
+export type LayoutPoint = {
+  x: number;
+  y: number;
+};
+
+export type LayoutLabel = {
+  id: string;
+  text: string;
+  lines: string[];
+  x: number;
+  y: number;
+  width: number;
+  height: number;
+  rect: LayoutRect;
+  bbox: LayoutRect;
+  fontSize: number;
+  lineHeight: number;
+  anchor: 'start' | 'middle' | 'end';
+  role?: string;
+  nodeId?: string;
+  edgeIndex?: number;
+};
+
+export type LayoutShape = {
+  id: string;
+  category: 'node' | 'part' | 'layer' | 'box' | 'form' | 'panel';
+  shape: string;
+  rect: LayoutRect;
+  index?: number;
+  side?: 'right' | 'wrong';
+  label?: LayoutLabel;
+};
+
+export type LayoutEdge = {
+  index: number;
+  from?: string;
+  to?: string;
+  kind: string;
+  label?: string;
+  labelLayout?: LayoutLabel;
+  path: string;
+  start: LayoutPoint;
+  end: LayoutPoint;
+};
+
+export type DiagramLayout = {
+  type: DiagramSpec['type'];
+  width: number;
+  height: number;
+  viewBox: string;
+  labels: LayoutLabel[];
+  shapes: LayoutShape[];
+  edges: LayoutEdge[];
+  markers: Array<{ index: number; x: number; y: number }>;
+  axis?: 'horizontal' | 'vertical';
+  direction?: string;
+};
+
+export type DiagramLayoutOptions = {
+  locale?: string;
+  labels?: {
+    right?: string;
+    wrong?: string;
+    reason?: string;
+  };
+};
+
+type SingleDiagram = Exclude<DiagramSpec, { type: 'compare' }>;
+
+const MARGIN = 24;
+const DEFAULT_FONT_SIZE = 14;
+const NODE_PAD_X = 14;
+const NODE_PAD_Y = 10;
+const NODE_MIN_WIDTH = 92;
+const NODE_MIN_HEIGHT = 46;
+const NODE_MAX_LABEL_WIDTH = 160;
+const NODE_GAP = 24;
+const LAYER_GAP = 64;
+const EDGE_LABEL_MAX_WIDTH = 120;
+const EDGE_FONT_SIZE = 12;
+const SECTION_LABEL_MAX_WIDTH = 170;
+const ASSEMBLY_LABEL_MAX_WIDTH = 164;
+const DIMENSION_SHAPE_WIDTH = 220;
+const DIMENSION_SHAPE_HEIGHT = 150;
+const DIMENSION_LABEL_MAX_WIDTH = 190;
+const SEQUENCE_LABEL_MAX_WIDTH = 150;
+const SEQUENCE_GAP = 38;
+const COMPARE_GAP = 28;
+
+function isArabicLocale(locale: string | undefined): boolean {
+  return Boolean(locale && locale.toLowerCase().startsWith('ar'));
+}
+
+export function measureText(text: string, fontSize: number = DEFAULT_FONT_SIZE): number {
+  if (!text) {
+    return 0;
+  }
+  let width = 0;
+  for (const char of text) {
+    const code = char.codePointAt(0) ?? 0;
+    let factor = 0.56;
+    if (/\s/.test(char)) {
+      factor = 0.3;
+    } else if (code >= 0x0660 && code <= 0x0669) {
+      factor = 0.58;
+    } else if (code >= 0x06f0 && code <= 0x06f9) {
+      factor = 0.58;
+    } else if (code >= 0x0600 && code <= 0x06ff) {
+      factor = 0.52;
+    } else if (code >= 0x0750 && code <= 0x077f) {
+      factor = 0.52;
+    } else if (code >= 0x08a0 && code <= 0x08ff) {
+      factor = 0.52;
+    } else if (code >= 0xfb50 && code <= 0xfdff) {
+      factor = 0.52;
+    } else if (code >= 0xfe70 && code <= 0xfeff) {
+      factor = 0.52;
+    } else if (code >= 0x30 && code <= 0x39) {
+      factor = 0.58;
+    } else if (code >= 0x41 && code <= 0x5a) {
+      factor = 0.64;
+    } else if (code >= 0x61 && code <= 0x7a) {
+      factor = 0.53;
+    } else if (
+      char === '.' ||
+      char === ',' ||
+      char === ':' ||
+      char === ';' ||
+      char === '!' ||
+      char === "'" ||
+      char === '|' ||
+      char === '-' ||
+      char === '/' ||
+      char === '(' ||
+      char === ')'
+    ) {
+      factor = 0.3;
+    }
+    width += fontSize * factor;
+  }
+  return Math.ceil(width * 100) / 100;
+}
+
+export function wrapText(
+  text: string,
+  maxWidth: number,
+  fontSize: number = DEFAULT_FONT_SIZE,
+): string[] {
+  const safeWidth = Math.max(24, maxWidth);
+  const paragraphs = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
+  const lines: string[] = [];
+
+  for (const rawParagraph of paragraphs) {
+    const paragraph = rawParagraph.replace(/\s+/g, ' ').trim();
+    if (!paragraph) {
+      continue;
+    }
+    const words = paragraph.split(' ');
+    let current = '';
+
+    const pushCurrent = () => {
+      if (current.length > 0) {
+        lines.push(current);
+        current = '';
+      }
+    };
+
+    for (const word of words) {
+      const candidate = current ? `${current} ${word}` : word;
+      if (measureText(candidate, fontSize) <= safeWidth) {
+        current = candidate;
+        continue;
+      }
+      pushCurrent();
+      if (measureText(word, fontSize) <= safeWidth) {
+        current = word;
+        continue;
+      }
+      // Break a word that is wider than the line, one character at a time.
+      let chunk = '';
+      for (const char of word) {
+        const next = chunk + char;
+        if (chunk.length > 0 && measureText(next, fontSize) > safeWidth) {
+          lines.push(chunk);
+          chunk = char;
+        } else {
+          chunk = next;
+        }
+      }
+      if (chunk.length > 0) {
+        current = chunk;
+      }
+    }
+    pushCurrent();
+  }
+
+  return lines.length > 0 ? lines : [''];
+}
+
+function lineHeightFor(fontSize: number, locale: string | undefined): number {
+  return Math.round(fontSize * (isArabicLocale(locale) ? 1.5 : 1.35));
+}
+
+function makeLabel(input: {
+  id: string;
+  text: string;
+  maxWidth: number;
+  fontSize?: number;
+  locale?: string;
+  role?: string;
+  nodeId?: string;
+  edgeIndex?: number;
+  anchor?: 'start' | 'middle' | 'end';
+}): LayoutLabel {
+  const fontSize = input.fontSize ?? DEFAULT_FONT_SIZE;
+  const lineHeight = lineHeightFor(fontSize, input.locale);
+  const lines = wrapText(input.text, input.maxWidth, fontSize);
+  const width = Math.max(
+    1,
+    ...lines.map((line) => measureText(line, fontSize)),
+  );
+  const height = lines.length * lineHeight;
+  return {
+    id: input.id,
+    text: input.text,
+    lines,
+    x: 0,
+    y: 0,
+    width,
+    height,
+    rect: { x: 0, y: 0, width, height },
+    bbox: { x: 0, y: 0, width, height },
+    fontSize,
+    lineHeight,
+    anchor: input.anchor ?? 'middle',
+    role: input.role,
+    nodeId: input.nodeId,
+    edgeIndex: input.edgeIndex,
+  };
+}
+
+function positionLabel(label: LayoutLabel, x: number, y: number): LayoutLabel {
+  label.x = x;
+  label.y = y;
+  label.rect = { x, y, width: label.width, height: label.height };
+  label.bbox = label.rect;
+  return label;
+}
+
+export function rectsOverlap(a: LayoutRect, b: LayoutRect): boolean {
+  return (
+    a.x < b.x + b.width &&
+    a.x + a.width > b.x &&
+    a.y < b.y + b.height &&
+    a.y + a.height > b.y
+  );
+}
+
+export const rectanglesOverlap = rectsOverlap;
+
+export function labelsOverlap(
+  first: Pick<LayoutLabel, 'rect'>,
+  second: Pick<LayoutLabel, 'rect'>,
+): boolean {
+  return rectsOverlap(first.rect, second.rect);
+}
+
+function labelText(label: string, note?: string): string {
+  const trimmedNote = typeof note === 'string' ? note.trim() : '';
+  return trimmedNote ? `${label}\n${trimmedNote}` : label;
+}
+
+function roundedRect(rect: LayoutRect): LayoutRect {
+  return {
+    x: Math.round(rect.x * 100) / 100,
+    y: Math.round(rect.y * 100) / 100,
+    width: Math.round(rect.width * 100) / 100,
+    height: Math.round(rect.height * 100) / 100,
+  };
+}
+
+function roundLabel(label: LayoutLabel): LayoutLabel {
+  const rect = roundedRect(label.rect);
+  return {
+    ...label,
+    x: rect.x,
+    y: rect.y,
+    width: rect.width,
+    height: rect.height,
+    rect,
+    bbox: rect,
+  };
+}
+
+function translatePoint(point: LayoutPoint, dx: number, dy: number): LayoutPoint {
+  return { x: point.x + dx, y: point.y + dy };
+}
+
+function translatePath(path: string, dx: number, dy: number): string {
+  const numbers = path.match(/-?\d+(?:\.\d+)?/g);
+  if (!numbers) {
+    return path;
+  }
+  let index = 0;
+  return path.replace(/-?\d+(?:\.\d+)?/g, (token) => {
+    const value = Number(token);
+    const shifted = index % 2 === 0 ? value + dx : value + dy;
+    index += 1;
+    return String(Math.round(shifted * 100) / 100);
+  });
+}
+
````

Cut off after 3000 of 15370 lines. See the rest with: git show bc7f4cf
