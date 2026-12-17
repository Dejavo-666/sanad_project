Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 3

### What the task is for
Each important step has a useful picture, always labelled for what it is: the user's own photo with marks, a technical drawing made by our code, a page of the manual, or an AI illustration.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/db/migrations/0016_visuals.sql
- projects/sanad/product/messages/ar/visuals.json
- projects/sanad/product/messages/en/visuals.json
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
- projects/sanad/product/src/app/api/projects/[id]/visuals/route.ts
- projects/sanad/product/src/db/schema/documents.ts
- projects/sanad/product/src/modules/academy/components/LessonBody.tsx
- projects/sanad/product/src/modules/academy/components/LessonReader.tsx
- projects/sanad/product/src/modules/claims/scan.ts
- projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx
- projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx
- projects/sanad/product/src/modules/uploads/service.ts
- projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx
- projects/sanad/product/src/modules/visuals/components/Compare.tsx
- projects/sanad/product/src/modules/visuals/components/Diagram.tsx
- projects/sanad/product/src/modules/visuals/components/Illustration.tsx
- projects/sanad/product/src/modules/visuals/components/ManualPage.tsx
- projects/sanad/product/src/modules/visuals/components/ToolPicture.tsx
- projects/sanad/product/src/modules/visuals/components/VisualCard.tsx
- projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx
- projects/sanad/product/src/modules/visuals/jobs.ts
- projects/sanad/product/src/modules/visuals/layout.ts
- projects/sanad/product/src/modules/visuals/prompts.ts
- projects/sanad/product/src/modules/visuals/service.ts
- projects/sanad/product/src/modules/visuals/types.ts
- projects/sanad/product/src/server/ai/scripted.ts
- projects/sanad/product/tests/e2e/visuals.spec.ts
- projects/sanad/product/tests/unit/db/migrations.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/components.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/db.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/fix-a2.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/layout.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/panel.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/prompts.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/route.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts
- projects/sanad/product/tests/unit/visuals/components.test.ts
- projects/sanad/product/tests/unit/visuals/layout.test.ts
- projects/sanad/product/tests/unit/visuals/route.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/16-visuals/fix-a2.test.ts > senior visuals fix attempt 2 edge cases > does not treat case-distinct unknown units as the same unit (at tests/unit/senior/16-visuals/fix-a2.test.ts:88:23): AssertionError: expected true to be false // Object.is equality
F2. test: tests/unit/senior/63-lesson-editor/persistence.edge.test.ts > senior lesson editor drafts, restore, attach and loader > keeps a draft row when a picture is attached from Pictures wanted (at attachLessonPicture src/modules/lesson-editor/service.ts:2712:11): AppError: bad_request

From the senior tester (T = tester finding; its tests are in its folder):

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests. Do not delete the file to get the full checks: GitHub runs every check once more at the end of this attempt.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
