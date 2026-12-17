# Report — 16-visuals fix attempt 4

## Summary
Fixed all seven reported failures and the five senior tester findings in the visuals plan/illustration service and diagram validation/unit normalization. Plan requests now dedupe only within the same scope, illustration jobs enforce the guide limit and kind check, object-form allowed numbers are kept, and Unicode look-alike units normalize correctly. The quick check passed typecheck, lint and all 11 selected test files.

## Steps and fixes

### F1 / T1 — make-all plan deduped with active initial plan
- **What was wrong:** `requestVisualsPlan` used `visuals.plan:${guideRow.id}` for every request, so a queued initial plan swallowed later make-all and step requests.
- **What I did:** In `src/modules/visuals/service.ts`, the plan job dedupe key now includes the request scope: `step:<stepKey>`, `steps:<sorted stepKeys>`, `initial`, or `all`. The guide-ready listener's automatic initial plan uses the matching `:initial` key.
- **Result:** A make-all or step request while an initial job is active creates its own job with the expected payload, while identical active requests in the same scope still dedupe.

### F2 / T1 — step plan deduped with active plan
- Same fix as F1; covered by the scope suffix `step:<stepKey>`.

### F3 / T2 — step illustration job exceeded 8 illustrations per guide
- **What was wrong:** The `{ projectId, guideId, stepKey }` path inserted a new illustration without checking the per-guide limit.
- **What I did:** Before inserting a new step illustration in `runVisualsIllustrateJob`, count existing illustration rows for the project/guide and throw `AppError('bad_request', 400, { detail: 'illustration_limit_reached' })` when the count is already at `MAX_ILLUSTRATIONS_PER_GUIDE` (8). These checks run before any insert or AI image call.
- **Result:** The job is refused with 400, leaves the 8 existing rows untouched and makes no image call.

### F4 / T3 — illustration job by visualId could overwrite a non-illustration
- **What was wrong:** The `visualId` path accepted any visual row and overwrote its spec/upload with illustration data.
- **What I did:** In `runVisualsIllustrateJob`, after ownership is checked, the row's kind must be `'illustration'`; otherwise throw `AppError('bad_request', 400, { detail: 'not_illustration' })` before reading guide data or calling generation.
- **Result:** A diagram visual is refused with 400 and its kind, spec and uploadId remain unchanged, with no AI call.

### F5 / T4 — object-form allowed numbers were dropped
- **What was wrong:** `normalizeDiagramSources` required `id` or `name` on entries in `{ allowed: [...] }`, but `AllowedNumber` has neither, so the entry was skipped.
- **What I did:** In `src/modules/visuals/types.ts`, the object-form `allowed` branch now uses the same fallback as the array form: `id` if present, else `name` if present, else `allowed-${result.length}`.
- **Result:** `normalizeDiagramSources({ allowed: [...] })` keeps the entry and `validateDiagramSpec` accepts the sourced `25 Nm` label.

### F6 / F7 / T5 — full-width and zero-width units were rejected
- **What was wrong:** Unit normalization did not apply NFKC or strip zero-width characters before lookup/comparison.
- **What I did:** In `src/modules/claims/units.ts`, added NFKC normalization and removal of invisible characters (zero-width spaces/joiners, bidi marks, soft hyphen, BOM) in `cleanUnitKey`, `lookupUnitSpec` and `normalizeUnit`. Also strip those invisible characters in the visual fallback unit normalizer in `src/modules/visuals/types.ts`.
- **Result:** `Ｖ` (U+FF36) and `V\u200b` both normalize to `V` and match a fact with unit `V`; validation returns `ok: true`.

## Checks
Ran exactly `wf-check` (quick check with `.handoff/QUICK-TESTS.txt` containing 11 test files):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- RESULT: PASSED

### Checks not run
- Full `npm run check` over all unit tests, `npm run build`, and `npm run e2e` were not run in this quick fix attempt; the workflow's full checks run them afterwards.
- Live AI check was not run (no paid live check in this fix attempt).

## Unfinished / uncertain / differences from the brief
- No tester tests were changed or deleted.
- No known unfinished items for the listed problems. The failures previously noted in other tasks' starter-lesson tests are outside this task's files and were not touched.
