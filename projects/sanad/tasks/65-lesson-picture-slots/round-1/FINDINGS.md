# Senior tester findings, 65-lesson-picture-slots, round 1

## Summary
The work looks solid: all 56 newly pictured lessons (and the two already-pictured starter lessons) have 2–4 localized picture slots in matching English/Arabic places, and the four earlier safety fixes are present in both languages. The fresh pass added 21 tests covering previously untested safety/PPE details in 14 more lessons, bilingual safety-equipment parity, image-block captions, objective-block integrity, and absence of uploadId/credit keys anywhere; all passed in full `wf-check` run 1, so no new problems were found.

## Problems found
No new problems found by the fresh tests.

| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| — | — | None found | — | — | — |

## Brief items not covered by the code
- None found. All Approach items 1–7 are covered by the existing tests and the new fresh tests listed below.

## Report claims that do not hold
- None. The four reported fixes (wheel chocks/parking brake in `auto-workshop-safety`, gloved hand in `plumb-toilet-seat-seal-care`, gloves/eye protection in `plumb-clearing-sink-trap`, gloved hand in `auto-basic-hand-tools-fasteners`) are present in both English and Arabic and verified by tests. The task 63 test change (`pageSize: 200`) is really in `tests/unit/senior/63-lesson-editor/pictures.edge.test.ts` and its grouping assertions remain intact.

## Questions for the supervisor
- `plumb-kitchen-drain-seals` step 4 shows a bare hand wiping a dry tissue around a clean white trap joint, while step 1 shows a gloved hand and the exercise safety says "Wear gloves if handling greasy under-sink drain joints". Since the picture specifies a clean, non-greasy joint, the brief does not clearly require gloves; should all drain-joint pictures show gloves anyway for consistency?
- `plumb-pipe-insulation-sealing` step 3 still shows a dry hand applying silicone sealant while the lesson only requires ventilation (no glove/eye PPE is stated in the lesson); this was already an open question in the previous review. Should the brief show gloves or eye protection as safe practice?
- `plumb-roof-tank-float` step 1 is a close-up of a dry hand lifting a float arm inside a roof tank, but it does not show the safe roof access, guardrail, or dry footing that the lesson says must exist before inspecting; unlike `plumb-storage-tanks-basics`, which shows sturdy shoes and a guardrail. Should the roof-tank float pictures also include that safety context?
- The original task brief says "Do not change any test, check or code file", while the attempt-2 hand-off permitted correcting a tester test that plainly contradicts the brief. The worker changed `tests/unit/senior/63-lesson-editor/pictures.edge.test.ts` by adding `pageSize: 200`; please confirm that this correction is accepted (the conflicting assertion compared 61 automotive missing slots with a default 50-item page).

## Tests written
- `projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-picture-rule-coverage.test.ts`: 14 tests, covering Approach 1/6/7 and the picture rule for previously untested safety details: wheel-change pictures (brake/chocks/gloves/eye protection/axle stand/jack lowered/person outside arch), workshop-safety axle-stand picture (glasses/closed shoes/dry level concrete), chassis earth pictures (glasses/gloves/no tools on terminals), cooling-system pictures (cold engine/closed pressure cap/gloves for hose check), tyre inspection (torch/gloves/glasses/no tool touching nail), tyre pressure/inflation (gloves/glasses/side not above), brake inspection (wheel fitted/gloves/glasses/no tools), air/cabin filters (gloves/glasses/cold engine/sensor wiring), suspension inspection (glasses/gloves/hands clear/no tools/engine off/level ground), intake and leak checks (gloves/glasses/no touching/outside car/no one underneath), roof tank base picture (sturdy shoes/dry feet/guardrail), gas flue photo (safe ground outside/dry hand/phone/no ladder), and filter cartridge hygiene (dry hands/bucket/clean O-ring/food-grade grease).
- `projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-bilingual-picture-parity.test.ts`: 3 tests, covering Approach 1/3/6: matching glove and eye-protection signals in English and Arabic briefs at every picture place, Arabic-only brief/alt text, and non-empty localized image-block headings and captions within the 200-character limit.
- `projects/sanad/product/tests/unit/senior/65-lesson-picture-slots/fresh-objective-and-metadata.test.ts`: 4 tests, covering Approach 1/3/4: objectiveBlocks point to existing non-image blocks in both languages, English/Arabic objective mappings and block types match, no `uploadId` or `credit` key exists anywhere in the scoped lesson files, and every picture slot sits on a real block index with a non-empty brief and alt.
- Kept earlier tests unchanged: `picture-metadata.test.ts`, `picture-rule.test.ts`, `scope-and-slots.test.ts`.

## Check results
wf-check run 1 (2026-12-17 16:46:44 UTC):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED
