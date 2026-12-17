Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 3

### What the task is for
A user describes a piece of land and gets a calculated irrigation design with assumptions shown, a drawing, a list of materials, and from there a normal project guide. The numbers come from tested formulas, not from the AI.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/content/farm/crops.json
- projects/sanad/product/content/farm/pipes.json
- projects/sanad/product/content/farm/soils.json
- projects/sanad/product/messages/ar/farm.json
- projects/sanad/product/messages/en/farm.json
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/farm/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx
- projects/sanad/product/src/app/api/farm/calculate/route.ts
- projects/sanad/product/src/app/api/projects/[id]/farm-design/route.ts
- projects/sanad/product/src/app/api/projects/[id]/farm-plan/route.ts
- projects/sanad/product/src/lib/hydraulics/crop-water.ts
- projects/sanad/product/src/lib/hydraulics/emitters.ts
- projects/sanad/product/src/lib/hydraulics/pipes.ts
- projects/sanad/product/src/lib/hydraulics/pumps.ts
- projects/sanad/product/src/lib/hydraulics/storage.ts
- projects/sanad/product/src/lib/hydraulics/units.ts
- projects/sanad/product/src/modules/expert/service.ts
- projects/sanad/product/src/modules/farm/bom.ts
- projects/sanad/product/src/modules/farm/components/FarmCostSheet.tsx
- projects/sanad/product/src/modules/farm/components/FarmLayout.tsx
- projects/sanad/product/src/modules/farm/components/FarmMaterials.tsx
- projects/sanad/product/src/modules/farm/components/FarmPlanPanel.tsx
- projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx
- projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx
- projects/sanad/product/src/modules/farm/cost.ts
- projects/sanad/product/src/modules/farm/design.ts
- projects/sanad/product/src/modules/farm/jobs.ts
- projects/sanad/product/src/modules/farm/layout.ts
- projects/sanad/product/src/modules/farm/prompts.ts
- projects/sanad/product/src/modules/farm/service.ts
- projects/sanad/product/src/modules/farm/types.ts
- projects/sanad/product/src/modules/farm/user-data.ts
- projects/sanad/product/src/modules/guides/service.ts
- projects/sanad/product/src/modules/projects/components/sections/FarmSection.tsx
- projects/sanad/product/tests/e2e/farm.spec.ts
- projects/sanad/product/tests/unit/farm/design.test.ts
- projects/sanad/product/tests/unit/farm/service.test.ts
- projects/sanad/product/tests/unit/hydraulics/hydraulics.test.ts
- projects/sanad/product/tests/unit/senior/19-irrigation/design.edge.test.ts
- projects/sanad/product/tests/unit/senior/19-irrigation/fix-a2.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width, area and a cut-out length (at tests/unit/senior/19-irrigation/fix-a2.test.ts:36:32): AssertionError: expected 1050 to be close to 1000, received difference is 50, but expected 5e-7
F2. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > preserves the entered area for an L-shape given width, area and a cut-out width (at tests/unit/senior/19-irrigation/fix-a2.test.ts:51:32): AssertionError: expected 958.3333333333333 to be close to 1000, received difference is 41.66666666666674, but expected 5e-7
F3. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > flags an explicit grid connection when the text says it is not off-grid (at tests/unit/senior/19-irrigation/fix-a2.test.ts:60:42): AssertionError: expected false to be true // Object.is equality
F4. test: tests/unit/senior/19-irrigation/fix-a2.test.ts > senior farm fix attempt 2 checks > does not treat feminine and attached Arabic off-grid wordings as a grid connection (at tests/unit/senior/19-irrigation/fix-a2.test.ts:76:19): AssertionError: expected [ true, true, true ] to deeply equal [ false, false, false ]

From the senior tester (T = tester finding; its tests are in its folder):

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests.
   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says "Still running"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
