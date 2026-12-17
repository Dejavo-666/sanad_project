Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 4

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
- projects/sanad/product/src/modules/lesson-editor/service.ts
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
- projects/sanad/product/tests/unit/senior/16-visuals/fix-a3.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/fresh-lesson-diagram.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/fresh-service-jobs.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/fresh-types.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/fresh-ui.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/layout.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/panel.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/prompts.edge.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > creates a separate make-all plan job while the initial plan job is still active (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:326:27): AssertionError: expected 'cc7e184d-41fa-45d7-a88f-89cd02747f09' not to be 'cc7e184d-41fa-45d7-a88f-89cd02747f09' // Object.is equality
F2. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > creates a separate step plan job while another plan job is active (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:355:35): AssertionError: expected '4a921ba8-f83d-4939-894b-84b76b0687e0' not to be '4a921ba8-f83d-4939-894b-84b76b0687e0' // Object.is equality
F3. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses a step illustration job that would exceed eight illustrations for a guide (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:401:19): AssertionError: expected null to match object { code: 'bad_request', status: 400 }
F4. test: tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > senior visuals fresh service and job paths > refuses an illustration job aimed at a non-illustration visual and leaves it unchanged (at tests/unit/senior/16-visuals/fresh-service-jobs.test.ts:450:19): AssertionError: expected null to match object { code: 'bad_request', status: 400 }
F5. test: tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > keeps allowed numbers supplied in the object form of diagram sources (at tests/unit/senior/16-visuals/fresh-types.test.ts:41:50): AssertionError: expected [] to have a length of 1 but got +0
F6. test: tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > treats a full-width Latin unit as the same unit as its NFKC form (at tests/unit/senior/16-visuals/fresh-types.test.ts:54:69): AssertionError: expected false to be true // Object.is equality
F7. test: tests/unit/senior/16-visuals/fresh-types.test.ts > senior visuals fresh validation edge cases > ignores a zero-width space inside a unit (at tests/unit/senior/16-visuals/fresh-types.test.ts:63:7): AssertionError: expected false to be true // Object.is equality

From the senior tester (T = tester finding; its tests are in its folder):
T1. | medium | A queued `visuals.plan` job dedupes every plan request for the guide, including make-all and single-step requests, so opening a later step or pressing "Make pictures for all steps" while the initial plan is active returns the initial job instead of planning the rest. | Start `requestVisualsPlan(userId, projectId, { guideId, mode: 'initial' })`; while queued call `requestAllStepVisuals(userId, projectId, guideId)` or `requestVisualsPlan(..., { guideId, mode: 'step', stepKey: fourthStepKey })`. | Brief Approach 6: the initial job covers the first 3 steps, and the rest are planned when the user opens the step or presses "Make pictures for all steps"; those requests must create their own jobs with `mode: 'all'` / `mode: 'step'` and the requested step key. | tests/unit/senior/16-visuals/fresh-service-jobs.test.ts: "creates a separate make-all plan job while the initial plan job is still active" and "creates a separate step plan job while another plan job is active" |
T2. | medium | `runVisualsIllustrateJob` with `{ projectId, guideId, stepKey }` inserts and generates a ninth illustration even when the guide already has eight, bypassing the limit enforced by `requestIllustration`. | Seed 8 `visuals` rows of kind `illustration` for the guide, then call `runVisualsIllustrateJob({ projectId, guideId, stepKey: firstStepKey }, handle, { db, ai, storage })`. | Brief Approach 1d: "At most 8 for each guide"; the job should be refused with `bad_request` (400), leave 8 rows and make no AI image call. | tests/unit/senior/16-visuals/fresh-service-jobs.test.ts: "refuses a step illustration job that would exceed eight illustrations for a guide" |
T3. | high | An illustration job by `visualId` accepts any visual kind and overwrites a `diagram` row's spec with illustration fields and a new upload, losing the diagram and its data. | Insert a diagram visual with a `sequence` spec, then call `runVisualsIllustrateJob({ visualId: diagramId }, handle, { db, ai, storage })`. | The job is only for illustrations; a non-illustration `visualId` must be refused with `bad_request` (400) and the row's kind, spec and `uploadId` must remain unchanged. | tests/unit/senior/16-visuals/fresh-service-jobs.test.ts: "refuses an illustration job aimed at a non-illustration visual and leaves it unchanged" |
T4. | medium | `normalizeDiagramSources` drops AllowedNumber entries supplied in the object form `{ allowed: [...] }` because it asks them for an `id`/`name` they do not have, so sourced diagram labels are falsely reported as unsourced numbers. | `validateDiagramSpec(flow with a node label "Tighten to 25 Nm", { allowed: [{ value: 25, unit: 'Nm', source: 'fact' }] })` and `normalizeDiagramSources({ allowed: [...] })`. | Public type `DiagramSourceInput` explicitly accepts object-form `allowed: readonly AllowedNumber[]`, and the array form already accepts the same entry; normalization must keep it (length 1) and validation must return `ok: true`. | tests/unit/senior/16-visuals/fresh-types.test.ts: "keeps allowed numbers supplied in the object form of diagram sources" |
T5. | medium | Dimension side units containing full-width Latin characters or zero-width spaces are not normalized to the matching source unit and are rejected as a source value/unit mismatch. | Dimension side value `230` unit `'Ｖ'` (U+FF36) against a fact `230 V`; and unit `'V\u200b'` against `230 V`. | The edge-case list requires Unicode look-alikes (NFKC forms, full-width characters, zero-width spaces) to be handled; both units should compare equal to `V` and validation should return `ok: true`. | tests/unit/senior/16-visuals/fresh-types.test.ts: "treats a full-width Latin unit as the same unit as its NFKC form" and "ignores a zero-width space inside a unit" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests. Do not delete the file to get the full checks: GitHub runs every check once more at the end of this attempt.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
