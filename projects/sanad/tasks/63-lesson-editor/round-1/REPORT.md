# Report

## Summary
I fixed all seven failures reported by the senior tester in the lesson editor service normalization and diagram-shape validation. The product now rejects malformed step-picture entries, term entries, objective mappings, non-array blocks and null exercises with field-level errors, trims valid picture upload ids, and rejects swapping two diagrams' shapes while still allowing a diagram block to move. The full `wf-check` run passed.

## Steps
1. **Problem 1 — diagram shape swap:** Updated the diagram-shape comparison in `validateLessonEditorContent` so a changed shape is accepted only when the diagram block moved with its heading, or when its old index no longer holds a diagram. Swapping two shapes while keeping their headings at the same indices now marks both `diagram_shape_changed`. Moving a diagram block to a new index remains allowed.
2. **Problem 2 — malformed step-picture entry:** `normalizeBlock` no longer filters non-object entries out of `pictures`; it preserves them so validation reports the bad entry. Added guards in validation, picture collection and step-picture keying so null entries produce a field error under `.pictures` instead of crashing or being dropped.
3. **Problem 3 — malformed term item:** `normalizeBlock` now preserves non-object entries in a terms block's `items`, and validation reports the malformed entry at `.items[...]` instead of dropping it.
4. **Problem 4 — malformed objectiveBlocks entry:** `normalizeContent` now keeps the supplied `objectiveBlocks` array as-is (only missing values use the fallback), and validation rejects non-integer/non-number entries under `objectiveBlocks`.
5. **Problem 5 — non-array blocks:** `normalizeContent` distinguishes a missing `blocks` field from a supplied malformed value, preserving non-array values so validation reports `en.blocks` / `ar.blocks`. Added validation guards so the rest of the checks do not crash when blocks are malformed.
6. **Problem 6 — null exercise:** `normalizeContent` now preserves a supplied non-object `exercise` instead of reusing the published exercise. Validation reports `en.exercise` / `ar.exercise` and skips dependent exercise checks safely.
7. **Problem 7 — padded picture uploadId:** `normalizePicture` trims string upload ids before storing them, while still keeping empty/whitespace strings and non-string values so their exact field errors remain. The stored published id now matches the trimmed upload id.

## Checks
Last `wf-check` run (product folder as it was at 2026-12-16 04:47:35 UTC):

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED

## Anything unfinished, uncertain, or different from the brief
No failures remain. Only `src/modules/lesson-editor/service.ts` was changed in this round. No senior tests were modified.

The hand-off files were written to the current working folder's `.handoff/` directory because the external absolute `.wt` path was not writable from this session's permitted file area.
