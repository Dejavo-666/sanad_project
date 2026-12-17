# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `9eaf177`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0063_lesson_editor.sql                 |    9 +
 projects/sanad/product/messages/ar/lessonEditor.json                        |  292 ++++
 projects/sanad/product/messages/en/lessonEditor.json                        |  292 ++++
 .../product/src/app/[locale]/(app)/academy/lesson/[slug]/edit/page.tsx      |   63 +
 .../product/src/app/[locale]/(app)/academy/lesson/[slug]/history/page.tsx   |  454 ++++++
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |   27 +-
 .../sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx     |  108 ++
 projects/sanad/product/src/app/api/admin/lesson-pictures/route.ts           |   54 +
 projects/sanad/product/src/app/api/admin/lessons/[slug]/restore/route.ts    |   25 +
 projects/sanad/product/src/app/api/admin/lessons/[slug]/route.ts            |   51 +
 projects/sanad/product/src/app/api/admin/lessons/[slug]/versions/route.ts   |   15 +
 projects/sanad/product/src/db/schema/index.ts                               |    1 +
 projects/sanad/product/src/db/schema/learning.ts                            |    7 +
 projects/sanad/product/src/modules/academy/loader.ts                        |   79 +-
 projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx |  941 ++++++++++++
 .../sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx     | 1106 ++++++++++++++
 .../product/src/modules/lesson-editor/components/PictureSlotEditor.tsx      |  261 ++++
 .../product/src/modules/lesson-editor/components/PicturesWantedClient.tsx   |  285 ++++
 .../product/src/modules/lesson-editor/components/RestoreVersionButton.tsx   |  108 ++
 .../sanad/product/src/modules/lesson-editor/components/diagram-fields.ts    |  120 ++
 projects/sanad/product/src/modules/lesson-editor/components/issue-text.ts   |   93 ++
 projects/sanad/product/src/modules/lesson-editor/components/media-upload.ts |  130 ++
 projects/sanad/product/src/modules/lesson-editor/diff.ts                    |  270 ++++
 projects/sanad/product/src/modules/lesson-editor/service.ts                 | 2768 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/lesson-editor/types.ts                   |  686 +++++++++
 projects/sanad/product/src/modules/uploads/service.ts                       |   27 +
 projects/sanad/product/tests/e2e/lesson-editor.spec.ts                      |  283 ++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/lesson-editor/routes.test.ts              |  225 +++
 projects/sanad/product/tests/unit/lesson-editor/service.test.ts             |  445 ++++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/helpers.edge.test.ts   |  302 ++++
 .../product/tests/unit/senior/63-lesson-editor/persistence.edge.test.ts     |  426 ++++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts  |  190 +++
 .../sanad/product/tests/unit/senior/63-lesson-editor/round2.edge.test.ts    |  543 +++++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts    |  285 ++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/routes.edge.test.ts    |  209 +++
 .../product/tests/unit/senior/63-lesson-editor/validation.edge.test.ts      |  494 +++++++
 37 files changed, 11669 insertions(+), 6 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/lesson-editor/service.ts b/projects/sanad/product/src/modules/lesson-editor/service.ts
index 5818f56..4167e41 100644
--- a/projects/sanad/product/src/modules/lesson-editor/service.ts
+++ b/projects/sanad/product/src/modules/lesson-editor/service.ts
@@ -209,10 +209,9 @@ function normalizeBlock(raw: unknown): Block {
             return item as unknown as NonNullable<typeof block.pictures>[number];
           }
           return {
-            step:
-              typeof item.step === 'number' && Number.isFinite(item.step)
-                ? item.step
-                : 0,
+            // Keep the supplied step as-is so validation reports a malformed
+            // step at `.step` instead of silently moving the picture to step 0.
+            step: item.step as number,
             picture: normalizePicture(item.picture),
           };
         });
@@ -322,13 +321,21 @@ function normalizeContent(raw: unknown, fallback: LessonContent): LessonContent
             title: stringValue(exerciseRaw.title),
             steps: stringArray(exerciseRaw.steps, ['']),
             doneWhen: stringValue(exerciseRaw.doneWhen),
-            safety: stringArray(exerciseRaw.safety, []),
+            safety:
+              exerciseRaw.safety === undefined
+                ? []
+                : Array.isArray(exerciseRaw.safety)
+                  ? stringArray(exerciseRaw.safety, [])
+                  : (exerciseRaw.safety as unknown as string[]),
           }
         : (source.exercise as unknown as LessonContent['exercise']);
 
-  const quiz = Array.isArray(source.quiz)
-    ? source.quiz.map((item, index) => normalizeQuizQuestion(item, index))
-    : cloneLessonContent(fallback).quiz;
+  const quiz =
+    source.quiz === undefined
+      ? cloneLessonContent(fallback).quiz
+      : Array.isArray(source.quiz)
+        ? source.quiz.map((item, index) => normalizeQuizQuestion(item, index))
+        : [];
 
   const objectiveBlocks =
     source.objectiveBlocks === undefined
@@ -337,16 +344,17 @@ function normalizeContent(raw: unknown, fallback: LessonContent): LessonContent
 
   return {
     minutes:
-      typeof source.minutes === 'number' && Number.isFinite(source.minutes)
-        ? source.minutes
-        : fallback.minutes,
-    recap: stringValue(source.recap, fallback.recap),
+      source.minutes === undefined ? fallback.minutes : (source.minutes as number),
+    recap: source.recap === undefined ? fallback.recap : (source.recap as string),
     objectiveBlocks,
-    intro: stringValue(source.intro, fallback.intro),
+    intro: source.intro === undefined ? fallback.intro : stringValue(source.intro),
     blocks,
-    keyPoints: Array.isArray(source.keyPoints)
-      ? stringArray(source.keyPoints, [''])
-      : cloneLessonContent(fallback).keyPoints,
+    keyPoints:
+      source.keyPoints === undefined
+        ? cloneLessonContent(fallback).keyPoints
+        : Array.isArray(source.keyPoints)
+          ? stringArray(source.keyPoints, [''])
+          : [],
     exercise,
     quiz,
   };
@@ -490,14 +498,28 @@ function normalizeEditorInput(
   for (const locale of LOCALES) {
     const directTitle = isRecord(body.title) ? body.title[locale] : undefined;
     const nestedTitle = localeFieldFromInput(body, locale, 'title');
-    if (typeof directTitle === 'string') title[locale] = directTitle;
-    else if (isRecord(directTitle)) {
+    let titleFound = false;
+    if (typeof directTitle === 'string') {
+      title[locale] = directTitle;
+      titleFound = true;
+    } else if (isRecord(directTitle)) {
       const value = directTitle[locale];
-      if (typeof value === 'string') title[locale] = value;
+      if (typeof value === 'string') {
+        title[locale] = value;
+        titleFound = true;
+      }
     }
-    if (typeof nestedTitle === 'string') title[locale] = nestedTitle;
-    else if (isRecord(nestedTitle) && typeof nestedTitle[locale] === 'string') {
+    if (typeof nestedTitle === 'string') {
+      title[locale] = nestedTitle;
+      titleFound = true;
+    } else if (isRecord(nestedTitle) && typeof nestedTitle[locale] === 'string') {
       title[locale] = nestedTitle[locale] as string;
+      titleFound = true;
+    }
+    // A supplied title that is not text is cleared so validation reports
+    // `title.<locale>` instead of silently keeping the published title.
+    if (!titleFound && (directTitle !== undefined || nestedTitle !== undefined)) {
+      title[locale] = '';
     }
   }
 
@@ -508,6 +530,28 @@ function normalizeEditorInput(
 
   const enRaw = localeContentFromInput(body, 'en');
   const arRaw = localeContentFromInput(body, 'ar');
+  const contentIssues: LessonEditorIssue[] = [];
+  for (const [locale, raw] of [['en', enRaw], ['ar', arRaw]] as const) {
+    if (raw !== undefined && !isRecord(raw)) {
+      contentIssues.push({
+        severity: 'error',
+        path: locale,
+        field: locale,
+        locale,
+        code: 'content_invalid',
+        message: `${locale}: Lesson content must be an object.`,
+      });
+    }
+  }
+  if (contentIssues.length > 0) {
+    throw new AppError('bad_request', 400, {
+      fields: contentIssues,
+      errors: contentIssues,
+      warnings: [],
+      errorCount: contentIssues.length,
+      warningCount: 0,
+    });
+  }
   const content = {
     en: enRaw === undefined ? cloneLessonContent(fallback.content.en) : normalizeContent(enRaw, fallback.content.en),
     ar: arRaw === undefined ? cloneLessonContent(fallback.content.ar) : normalizeContent(arRaw, fallback.content.ar),
@@ -1205,7 +1249,6 @@ function validateLessonEditorContent(
             });
           }
         });
-        const currentDiagramIndices = new Set(currentDiagrams.map((item) => item.index));
         const usedPrevious = new Set<number>();
         const exactMatched = new Set<number>();
         for (const current of currentDiagrams) {
@@ -1220,19 +1263,26 @@ function validateLessonEditorContent(
             exactMatched.add(current.index);
           }
         }
+        // A diagram that stays at its old index with its old heading is the
+        // same diagram, so a different shape there is a shape change.
         for (const current of currentDiagrams) {
           if (exactMatched.has(current.index)) continue;
-          // A diagram block may be moved to a new index (its shape moves with
-          // its heading, or its old index no longer holds a diagram). Swapping
-          // two shapes while keeping their headings at the same indices is not
-          // a move: each heading would receive the other diagram's shape.
-          const moved = previousDiagrams.find(
-            (item) =>
-              !usedPrevious.has(item.index) &&
-              item.key === current.key &&
-              (item.heading === current.heading ||
-                !currentDiagramIndices.has(item.index)),
+          const samePlace = previousDiagrams.find(
+            (item) => item.index === current.index && item.heading === current.heading,
+          );
+          if (samePlace) diagramShapeErrorIndices.add(current.index);
+        }
+        // Any other diagram was moved (and may have a new heading): it must
+        // take the shape of a previous diagram not used by another block.
+        for (const current of currentDiagrams) {
+          if (exactMatched.has(current.index) || diagramShapeErrorIndices.has(current.index)) {
+            continue;
+          }
+          const candidates = previousDiagrams.filter(
+            (item) => !usedPrevious.has(item.index) && item.key === current.key,
           );
+          const moved =
+            candidates.find((item) => item.heading === current.heading) ?? candidates[0];
           if (moved) {
             usedPrevious.add(moved.index);
           } else {
````
