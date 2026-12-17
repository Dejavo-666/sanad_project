# Report: 63-lesson-editor, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 63-lesson-editor, round 1

## Result in one sentence
All ten failing senior tests point to real problems in `src/modules/lesson-editor/service.ts`. Nine come from malformed editor input that is quietly swapped for the published value, or quietly changed, instead of being refused. One is a valid diagram move plus heading rename that is wrongly refused. The fix is about 80 changed lines in that one file, which is more than a small reviewer fix, so it goes to the fixer with the exact patch below.

## Checks I ran
PRECHECK.md is GitHub's final run and I go by it: typecheck, lint and build passed, and `npm run test` FAILED with 10 failures, all in `tests/unit/senior/63-lesson-editor/round3.edge.test.ts`. FINDINGS.md agrees with it. I did not change any committed code. To make sure the instructions below work, I tried them as a temporary local patch, ran these checks against it, and then threw the patch away.

| Check | Command | Result |
|---|---|---|
| Lesson editor unit tests, with my trial patch applied (Node 24.22.3) | `npx vitest run tests/unit/senior/63-lesson-editor tests/unit/lesson-editor` | 93 of 93 passed, including all 10 that failed before |
| Typecheck, with my trial patch applied | `npm run typecheck` | passed |
| Lint on the changed file, with my trial patch applied | `npx eslint src/modules/lesson-editor/service.ts` | 0 errors (4 old warnings about unused `_sort*` names, not new) |
| Browser test for this task on the unchanged work, run on the installed Chromium (instead of Edge) through a temporary config, deleted afterwards | `npx playwright test -c <temp config> tests/e2e/lesson-editor.spec.ts --retries=2` | passed on desktop; phone and tablet were skipped by the spec itself, as other specs also do |
| Full `npm run e2e` | not run | not needed for this verdict; the next review must run it |

## Reviewer fixes
None. The patch is larger than "a few lines", and one part touches how exercise safety text is handled, so under the rules it goes to the fixer.

## Required changes
How I judged the findings: the editor's normalisation already follows a clear rule. A field that is missing keeps the published value. A field that is present but has the wrong type is kept as it is, so validation names it. This round, the worker applied that rule to `blocks`, `exercise` and `objectiveBlocks`. Findings 1 to 9 are the fields where the rule is still broken. The API then publishes, and writes an audit entry for, a new version that quietly did not apply what the caller sent. Finding 8 is the serious one: a `safety` value that is not a list is turned into `[]`, so the exercise's safety text is quietly dropped from the published lesson. Finding 10 refuses an edit the brief allows ("blocks can be moved"; "heading and labels can be edited"). None of the tests is wrong. All of them, plus the earlier senior and unit tests, pass with the patch below.

All changes are in `projects/sanad/product/src/modules/lesson-editor/service.ts`. Line numbers are those of commit f7f7d52.

1. **Non-object locale content (finding 1).** In `normalizeEditorInput` (about line 509), right after `const arRaw = localeContentFromInput(body, 'ar');`: for each of `en`/`ar`, if the raw value is not `undefined` and `!isRecord(raw)`, build a `LessonEditorIssue` `{ severity: 'error', path: locale, field: locale, locale, code: 'content_invalid', message: `${locale}: Lesson content must be an object.` }`. If there are any such issues, `throw new AppError('bad_request', 400, { fields, errors, warnings: [], errorCount, warningCount: 0 })`. The thrown error has the same shape as `publishLesson`'s validation error, and it applies to draft saves too. Expected result: `publishLesson` with `content.en = null` throws a 400 with an error at path `en`.
2. **Non-string title (finding 2).** In `normalizeEditorInput`, title loop (about lines 490-502): track `titleFound`, set to true whenever a string is assigned. After both branches, if `!titleFound && (directTitle !== undefined || nestedTitle !== undefined)`, set `title[locale] = ''`. Expected result: `title.en = null` gives a `required` error at `title.en`.
3. **intro, recap, minutes, quiz, keyPoints (findings 3-7).** In `normalizeContent` (about lines 329-350), use the published value only when the field is `undefined`:
   - `intro: source.intro === undefined ? fallback.intro : stringValue(source.intro)` gives a `required` error at `en.intro`.
   - `recap: source.recap === undefined ? fallback.recap : (source.recap as string)` keeps the raw value; `lessonContentSchema` reports it at `en.recap`. Do not turn it into `''`, because an empty recap is valid for lessons with no prerequisites and would publish.
   - `minutes: source.minutes === undefined ? fallback.minutes : (source.minutes as number)` keeps the raw value; the schema reports it at `en.minutes`.
   - `quiz`: `undefined` gives the published quiz, an array is mapped as now, and anything else gives `[]`. The result is a `quiz_count` error at `en.quiz`. Do not keep the raw value, because validation reads `quiz.length`.
   - `keyPoints`: `undefined` gives the published key points, an array is handled as now, and anything else gives `[]`. The result is a `key_points_required` error at `en.keyPoints`.
4. **Exercise safety that is not a list (finding 8).** In `normalizeContent`, exercise object (about line 325): replace `safety: stringArray(exerciseRaw.safety, [])` with `undefined` giving `[]`, an array giving `stringArray(exerciseRaw.safety, [])`, and anything else kept raw (`as unknown as string[]`). The existing check at about line 1119 then reports `exercise_safety_invalid` at `en.exercise.safety`.
5. **Step number that is not a number (finding 9).** In `normalizeBlock`, steps/order pictures (about lines 211-215): replace the `typeof item.step === 'number' ... : 0` fallback with `step: item.step as number`. The existing check reports `picture_step` at `en.blocks[i].pictures[j].step`. The client always sends whole numbers (BlockEditor.tsx lines 299 and 348), so the editor's normal use does not change.
6. **Diagram move plus heading rename (finding 10).** In `validateLessonEditorContent`, diagram matching (about lines 1208-1236): keep the first pass (same index and same shape key counts as an exact match). Then replace the second loop with two loops:
   (a) For each current diagram that is not exactly matched, if a previous diagram has the same index **and** the same trimmed heading, mark the current index as `diagram_shape_changed`. It is the same diagram with a new shape. This keeps the round-2 test "refuses swapping the shapes of two diagrams while keeping their headings" passing.
   (b) For each current diagram that is neither exactly matched nor marked, find the unused previous diagrams with the same shape key. Prefer the one with the same heading, otherwise take the first. Mark it used. If there is none, mark `diagram_shape_changed`.
   Remove the now-unused `currentDiagramIndices`, or lint fails.
   Expected result: the round-3 test "allows reordering a diagram block while renaming its heading" publishes version + 1. The tests that refuse swapping two shapes, copying one diagram's shape onto another, and adding a new diagram shape still pass.
7. Change no test file. Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` and `npm run e2e`.

This is the exact patch I checked (against f7f7d52). It passes all 93 lesson-editor unit and senior tests, typecheck, and lint on the file:

```diff
@@ normalizeBlock, steps/order pictures
-            step:
-              typeof item.step === 'number' && Number.isFinite(item.step)
-                ? item.step
-                : 0,
+            // Keep the supplied step as-is so validation reports a malformed
+            // step at `.step` instead of silently moving the picture to step 0.
+            step: item.step as number,
@@ normalizeContent, exercise
-            safety: stringArray(exerciseRaw.safety, []),
+            safety:
+              exerciseRaw.safety === undefined
+                ? []
+                : Array.isArray(exerciseRaw.safety)
+                  ? stringArray(exerciseRaw.safety, [])
+                  : (exerciseRaw.safety as unknown as string[]),
@@ normalizeContent, quiz
-  const quiz = Array.isArray(source.quiz)
-    ? source.quiz.map((item, index) => normalizeQuizQuestion(item, index))
-    : cloneLessonContent(fallback).quiz;
+  const quiz =
+    source.quiz === undefined
+      ? cloneLessonContent(fallback).quiz
+      : Array.isArray(source.quiz)
+        ? source.quiz.map((item, index) => normalizeQuizQuestion(item, index))
+        : [];
@@ normalizeContent, return
-    minutes:
-      typeof source.minutes === 'number' && Number.isFinite(source.minutes)
-        ? source.minutes
-        : fallback.minutes,
-    recap: stringValue(source.recap, fallback.recap),
+    minutes:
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
@@ normalizeEditorInput, title loop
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
@@ normalizeEditorInput, after enRaw/arRaw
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
@@ validateLessonEditorContent, diagram matching
-        const currentDiagramIndices = new Set(currentDiagrams.map((item) => item.index));
         const usedPrevious = new Set<number>();
 ...(first exact-match loop unchanged)...
+        // A diagram that stays at its old index with its old heading is the
+        // same diagram, so a different shape there is a shape change.
         for (const current of currentDiagrams) {
           if (exactMatched.has(current.index)) continue;
-          // A diagram block may be moved ... (old comment)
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
             diagramShapeErrorIndices.add(current.index);
           }
         }
```

## Suggestions
- Guard: PRECHECK.md flags nothing. The `test.skip` for non-desktop projects in `tests/e2e/lesson-editor.spec.ts` is new, but it only runs the long flow once, on desktop, the same pattern used in eight other specs. It is acceptable.
- LOGBOOK.md lists only the last attempt's change (`service.ts`), while CHANGES.md covers the whole task (about 38 files). This comes from each automatic attempt rewriting the log book, not from a hidden change. The fixer's own log book should list its change.
- Answers to the tester's questions. (1) Restore publishes a copy of a version that already passed the checks when it was published, and the brief does not ask to re-check it. Re-running `scanClaims` on restore would be a sensible hardening for task 27. (2) "Pictures wanted" keeps any open draft untouched. A later publish of an old draft can drop the attached picture. Consider copying the attached picture into open drafts in a later task. (3) Keeping draft title and objectives under a private key in the draft JSON is acceptable: drafts are never served to learners, and the key is removed on read.
- Draft saves still store wrong-type values kept by normalisation (blocks/exercise since this round, recap/minutes/safety after this fix). A later improvement is to refuse wrong-type input on draft save as well, so the editor never loads a malformed draft.

VERDICT: CHANGES REQUIRED
