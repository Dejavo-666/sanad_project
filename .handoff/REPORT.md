# Report — attempt 3

## Summary
Fixed both listed failures. Unknown units are now compared with case preserved so `MF` and `mF` are not treated as the same unit, and lesson validation no longer scans opaque `uploadId` strings as lesson text so random UUIDs cannot trigger false claim errors during picture attachment.

## Steps

### F1 — case-distinct unknown units accepted
- **What I did:** Changed `normalizeFallbackUnit` in `src/modules/visuals/types.ts` to stop lower-casing unknown units. It still normalizes Unicode with NFKC, folds `µ`/`μ` to `u`, and removes whitespace.
- **Why:** `sameNumberAndUnit` falls back to this normalizer for units that are not in the claim scanner's unit table. Lower-casing made `MF` and `mF` compare equal, contradicting SI prefix case rules.
- **Result:** The dimension source check now reports `source_value_mismatch` for `470 MF` against a fact of `470 mF`, while still accepting `µF` / `uF` equivalents.

### F2 — attaching a picture from Pictures wanted failed validation
- **What I did:** Updated `validateLessonEditorContent` in `src/modules/lesson-editor/service.ts` to exclude object keys ending in `uploadId` from `collectStrings` when running `scanClaims` / `claimsLite` over lesson content.
- **Why:** The failing test passed in isolation, showing the error was intermittent. Picture attachment writes a random UUID into `picture.uploadId`; `collectStrings` scanned every string in the content object, including that UUID. A random UUID segment can look like a number followed by a unit (for example an uppercase `A`), causing a false `claim` error at `en.blocks[...]`. Upload ids are opaque identifiers, not visible lesson text.
- **Result:** Attaching pictures no longer scans random upload identifiers, while visible text fields such as picture briefs still get claim checks. The lesson-editor persistence and service test suites pass.

## Checks
Command:
```
wf-check
```
Last quick-check output:
```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

RESULT: PASSED
```
Quick check ran: `tests/unit/senior/16-visuals/fix-a2.test.ts`, `tests/unit/senior/16-visuals/types.edge.test.ts`, `tests/unit/visuals/types.test.ts`, `tests/unit/senior/63-lesson-editor/persistence.edge.test.ts`, and `tests/unit/lesson-editor/service.test.ts`.

## Not run / notes
- The quick check intentionally skips `npm run build` and the rest of the unit suite; GitHub runs the full checks after this attempt.
- No tester tests were changed.

## Problem list
- **F1:** Fixed by preserving case in `normalizeFallbackUnit`; verified by `fix-a2.test.ts` and `types.edge.test.ts`.
- **F2:** Fixed by skipping `uploadId` fields during lesson claim scanning; verified by `persistence.edge.test.ts` (and `lesson-editor/service.test.ts`).
