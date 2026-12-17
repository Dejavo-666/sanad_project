# Senior tester findings, sanad/16-visuals, round 1

## Summary
The visuals task is broadly solid: the six diagram types, annotated photos, manual pages, illustrations, comparisons, private access and tool-picture reuse are implemented and mostly covered. The fresh pass adds 28 tests across four new files and finds 5 problems: concurrent step/make-all plan requests are swallowed by one dedupe key, the step illustrate job path ignores the 8-illustration guide limit, an illustration job can overwrite a non-illustration visual, object-form allowed numbers are ignored, and full-width/zero-width unit look-alikes are rejected.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | medium | A queued `visuals.plan` job dedupes every plan request for the guide, including make-all and single-step requests, so opening a later step or pressing "Make pictures for all steps" while the initial plan is active returns the initial job instead of planning the rest. | Start `requestVisualsPlan(userId, projectId, { guideId, mode: 'initial' })`; while queued call `requestAllStepVisuals(userId, projectId, guideId)` or `requestVisualsPlan(..., { guideId, mode: 'step', stepKey: fourthStepKey })`. | Brief Approach 6: the initial job covers the first 3 steps, and the rest are planned when the user opens the step or presses "Make pictures for all steps"; those requests must create their own jobs with `mode: 'all'` / `mode: 'step'` and the requested step key. | tests/unit/senior/16-visuals/fresh-service-jobs.test.ts: "creates a separate make-all plan job while the initial plan job is still active" and "creates a separate step plan job while another plan job is active" |
| 2 | medium | `runVisualsIllustrateJob` with `{ projectId, guideId, stepKey }` inserts and generates a ninth illustration even when the guide already has eight, bypassing the limit enforced by `requestIllustration`. | Seed 8 `visuals` rows of kind `illustration` for the guide, then call `runVisualsIllustrateJob({ projectId, guideId, stepKey: firstStepKey }, handle, { db, ai, storage })`. | Brief Approach 1d: "At most 8 for each guide"; the job should be refused with `bad_request` (400), leave 8 rows and make no AI image call. | tests/unit/senior/16-visuals/fresh-service-jobs.test.ts: "refuses a step illustration job that would exceed eight illustrations for a guide" |
| 3 | high | An illustration job by `visualId` accepts any visual kind and overwrites a `diagram` row's spec with illustration fields and a new upload, losing the diagram and its data. | Insert a diagram visual with a `sequence` spec, then call `runVisualsIllustrateJob({ visualId: diagramId }, handle, { db, ai, storage })`. | The job is only for illustrations; a non-illustration `visualId` must be refused with `bad_request` (400) and the row's kind, spec and `uploadId` must remain unchanged. | tests/unit/senior/16-visuals/fresh-service-jobs.test.ts: "refuses an illustration job aimed at a non-illustration visual and leaves it unchanged" |
| 4 | medium | `normalizeDiagramSources` drops AllowedNumber entries supplied in the object form `{ allowed: [...] }` because it asks them for an `id`/`name` they do not have, so sourced diagram labels are falsely reported as unsourced numbers. | `validateDiagramSpec(flow with a node label "Tighten to 25 Nm", { allowed: [{ value: 25, unit: 'Nm', source: 'fact' }] })` and `normalizeDiagramSources({ allowed: [...] })`. | Public type `DiagramSourceInput` explicitly accepts object-form `allowed: readonly AllowedNumber[]`, and the array form already accepts the same entry; normalization must keep it (length 1) and validation must return `ok: true`. | tests/unit/senior/16-visuals/fresh-types.test.ts: "keeps allowed numbers supplied in the object form of diagram sources" |
| 5 | medium | Dimension side units containing full-width Latin characters or zero-width spaces are not normalized to the matching source unit and are rejected as a source value/unit mismatch. | Dimension side value `230` unit `'Ｖ'` (U+FF36) against a fact `230 V`; and unit `'V\u200b'` against `230 V`. | The edge-case list requires Unicode look-alikes (NFKC forms, full-width characters, zero-width spaces) to be handled; both units should compare equal to `V` and validation should return `ok: true`. | tests/unit/senior/16-visuals/fresh-types.test.ts: "treats a full-width Latin unit as the same unit as its NFKC form" and "ignores a zero-width space inside a unit" |

## Brief items not covered by the code
- `dimension` sources from a calculation: `validateDiagramSpec` accepts `{ kind: 'calculation', id }` sources, but `runVisualsPlanJob` and `saveDiagramForProject` only load facts and measurements, so no project calculation source is available to planned or saved diagrams.
- Done when live check with `.env` key (two illustrations and one annotated photo): not run here; tests use the scripted/fake AI only.
- Done when `npm run e2e`: the visuals e2e spec exists, but `wf-check` does not run Playwright e2e, so the browser flows were not executed in this check.

## Report claims that do not hold
- None found: the two fixed issues named in the worker report (case-sensitive unknown units and picture attachment validation) have their named tests passing in the latest full run, and the report openly states its check was a quick subset.

## Questions for the supervisor
- How should a photo box coordinate written as the string `"1,000"` be read? `sanitizePhotoMarks` turns it into `1` (decimal comma) while `parseNumericValue` for diagram values treats `1,000` as one thousand; the edge-case list says it may be a thousand or one.
- Should a `manual_page` visual whose spec has no `mime` field be rendered? `ManualPage` only rejects a present non-PDF mime, so an absent mime currently renders an iframe; the brief says "Only for PDF documents".
- Where should project calculation values come from for dimension diagrams in this release? The types support `calculation`, but there is no calculation source loader in the visuals service yet.

## Tests written
- tests/unit/senior/16-visuals/fresh-types.test.ts: 9 tests, covering object-form allowed numbers, calculation/decimal-comma sources, Arabic-Indic digits in labels, full-width and zero-width unit look-alikes, unsourced numbers across diagram types/notes/compare, and malformed specs (Approach 3/4, Done when unsourced number refused; edge-case lists for numbers/units/Unicode).
- tests/unit/senior/16-visuals/fresh-service-jobs.test.ts: 12 tests, covering automatic initial plan after guide ready and no plan without AI, plan-job dedupe for make-all and step requests, 8-illustration limit in the step illustrate job path, non-illustration visualId refusal, professional_only illustration job refusal, tool picture jobs for two users through the queue, 4:3 illustration and check prompt/purpose arguments, annotated photo box refusal/6 mark cap, and Arabic figure page with tatweel/Persian digits (Approach 1/2/3/6/7, Done when bounds/limit/tool reuse/illustration check).
- tests/unit/senior/16-visuals/fresh-ui.test.ts: 4 tests, covering all six Diagram types in Arabic with linked title/description ids and token colours, a pending illustration while a ready diagram stays usable, English/Arabic AI illustration labels on cards and shared tool pictures, and Arabic manual page label/title/page (Approach 3/4/5/6/7/9, Arabic screen coverage).
- tests/unit/senior/16-visuals/fresh-lesson-diagram.test.ts: 3 tests, covering the default `renderDiagram` use in the lesson reader for Arabic compare and English flow diagrams, the screen-reader text fallback, and the custom renderer override (brief files "renderDiagram use in the lesson page", Approach 3/4).

## Check results
Run 3 (`wf-check`, product folder as of 2026-12-17 16:18:01 UTC):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1)
- `npm run build`: passed
RESULT: FAILED

Our failing tests (first line of error):
- `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > "creates a separate make-all plan job while the initial plan job is still active"`: AssertionError: expected '5fd5b454-1caf-4a76-a0bd-e39f4e747649' not to be '5fd5b454-1caf-4a76-a0bd-e39f4e747649' // Object.is equality
- `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > "creates a separate step plan job while another plan job is active"`: AssertionError: expected 'ba722f50-ba4e-44b7-9367-e440d03fd8b6' not to be 'ba722f50-ba4e-44b7-9367-e440d03fd8b6' // Object.is equality
- `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > "refuses a step illustration job that would exceed eight illustrations for a guide"`: AssertionError: expected null to match object { code: 'bad_request', status: 400 }
- `tests/unit/senior/16-visuals/fresh-service-jobs.test.ts > "refuses an illustration job aimed at a non-illustration visual and leaves it unchanged"`: AssertionError: expected null to match object { code: 'bad_request', status: 400 }
- `tests/unit/senior/16-visuals/fresh-types.test.ts > "keeps allowed numbers supplied in the object form of diagram sources"`: AssertionError: expected [] to have a length of 1 but got +0
- `tests/unit/senior/16-visuals/fresh-types.test.ts > "treats a full-width Latin unit as the same unit as its NFKC form"`: AssertionError: expected false to be true // Object.is equality
- `tests/unit/senior/16-visuals/fresh-types.test.ts > "ignores a zero-width space inside a unit"`: AssertionError: expected false to be true // Object.is equality

Failures outside our tests:
- `tests/unit/academy/content.test.ts > "checks every starter lesson and the starting outlines"`: failed at line 65 (starter lesson content issues not empty).
- `tests/unit/senior/62-lesson-media/starter-lessons.test.ts > "has 2 to 4 picture slots in every starter lesson file"`: AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2.
