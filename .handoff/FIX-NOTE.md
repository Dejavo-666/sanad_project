Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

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
- projects/sanad/product/tests/unit/senior/16-visuals/layout.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/panel.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/prompts.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/route.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/service.edge.test.ts
- projects/sanad/product/tests/unit/senior/16-visuals/types.edge.test.ts
- projects/sanad/product/tests/unit/visuals/components.test.ts
- projects/sanad/product/tests/unit/visuals/layout.test.ts
- projects/sanad/product/tests/unit/visuals/route.test.ts
- projects/sanad/product/tests/unit/visuals/service.test.ts
- projects/sanad/product/tests/unit/visuals/types.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/16-visuals/panel.edge.test.ts > senior VisualsPanel edge cases > keeps the budget explanation visible when the step already has a non-AI diagram (at tests/unit/senior/16-visuals/panel.edge.test.ts:105:18): AssertionError: expected '<section data-testid="step-visuals" c…' to contain 'spending limit'
F2. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > keeps both marks hidden when two different marks are hidden at the same time (at tests/unit/senior/16-visuals/service.edge.test.ts:431:37): AssertionError: expected [ 1 ] to deeply equal [ +0, 1 ]
F3. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > refuses an annotated photo for a project photo the planner never received (at tests/unit/senior/16-visuals/service.edge.test.ts:535:57): AssertionError: expected [ 'annotated_photo' ] to deeply equal []
F4. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > accepts a manual page when the page text writes "Figures" in the plural (at tests/unit/senior/16-visuals/service.edge.test.ts:566:28): AssertionError: expected [] to have a length of 1 but got +0
F5. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > treats a check response missing safe and hasText as failed and tries twice (at tests/unit/senior/16-visuals/service.edge.test.ts:738:27): AssertionError: expected 'ready' to be 'failed' // Object.is equality
F6. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > does not leave a pending illustration when the AI budget is already exhausted (at tests/unit/senior/16-visuals/service.edge.test.ts:810:7): AssertionError: no picture may stay pending when no job can run: expected [ { …(16) } ] to deeply equal []
F7. test: tests/unit/senior/16-visuals/service.edge.test.ts > senior visuals service edge cases > creates only one illustration row when two requests for the same step arrive at the same time (at tests/unit/senior/16-visuals/service.edge.test.ts:1155:18): AssertionError: expected [ { …(12) }, { …(12) } ] to have a length of 1 but got 2
F8. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > rejects an unsourced number hidden inside fact braces in a diagram label (at tests/unit/senior/16-visuals/types.edge.test.ts:131:23): AssertionError: expected true to be false // Object.is equality
F9. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > rejects an unsourced lowercase 230v voltage in a diagram label (at tests/unit/senior/16-visuals/types.edge.test.ts:139:23): AssertionError: expected true to be false // Object.is equality
F10. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side in an equivalent unit converted from the source (0.23 kV = 230 V) (at tests/unit/senior/16-visuals/types.edge.test.ts:183:23): AssertionError: expected false to be true // Object.is equality
F11. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension side whose exact source unit is outside the claim scanner list (µF) (at tests/unit/senior/16-visuals/types.edge.test.ts:203:23): AssertionError: expected false to be true // Object.is equality
F12. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > accepts a dimension source unit written as uF when the fact uses µF (at tests/unit/senior/16-visuals/types.edge.test.ts:223:23): AssertionError: expected false to be true // Object.is equality
F13. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat an illustration check missing safety and text confirmation as passed (at tests/unit/senior/16-visuals/types.edge.test.ts:357:22): AssertionError: expected true to be false // Object.is equality
F14. test: tests/unit/senior/16-visuals/types.edge.test.ts > senior visuals types and validation edge cases > does not treat a non-boolean hasText answer as "no text" (at tests/unit/senior/16-visuals/types.edge.test.ts:367:22): AssertionError: expected true to be false // Object.is equality

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | An illustration check with only a positive field is treated as fully passed (missing `safe`/`hasText` default to true/false), and a non-boolean `hasText` string is ignored as "no text"; the image is saved and shown without confirmation that it is safe, matching and text-free. | `visuals.check` returns `{"matches":true}` (also `{"ok":true,"matches":true,"safe":true,"hasText":"yes"}`) | Brief item 6: the check must answer match, safety and text; missing/wrong-typed answers must fail the attempt, try once more, then hide the illustration. | tests/unit/senior/16-visuals/service.edge.test.ts: "treats a check response missing safe and hasText as failed and tries twice"; tests/unit/senior/16-visuals/types.edge.test.ts: "does not treat an illustration check missing safety and text confirmation as passed", "does not treat a non-boolean hasText answer as \"no text\"" |
T2. | high | `validateDiagramSpec` accepts an unsourced critical number hidden inside `{{...}}` because `scanClaims` skips protected fact-token spans, but `Diagram` renders labels literally without substituting fact tokens. | Flow node label `Tighten to {{25 Nm}}`, no sources | Brief: no invented specifications; "a number without a source in a diagram is refused"; raw braces are not a fact reference in `Diagram`. | tests/unit/senior/16-visuals/types.edge.test.ts: "rejects an unsourced number hidden inside fact braces in a diagram label" |
T3. | medium | A bare lowercase `230v` with no electrical trigger word nearby is not reported by `scanClaims`, so an unsourced voltage passes diagram validation. | Flow node label `Connect 230v`, no sources | Edge-case list: units written in many ways include `230v`; the brief says specification numbers in diagrams are scanned with `scanClaims`. | tests/unit/senior/16-visuals/types.edge.test.ts: "rejects an unsourced lowercase 230v voltage in a diagram label" |
T4. | medium | A dimension side in an equivalent unit with a scale conversion does not match its source because `sameNumberAndUnit` requires identical normalized unit strings before calling `sameValue`. | Dimension side `value: 230, unit: "V"`, source fact `id: "f1", value: 0.23, unit: "kV"` | Brief: the number comes from that source; edge-case list treats `0.23 kV` and `230 V` as the same quantity (and `sameValue` itself converts units). | tests/unit/senior/16-visuals/types.edge.test.ts: "accepts a dimension side in an equivalent unit converted from the source (0.23 kV = 230 V)" |
T5. | medium | Dimension source matching rejects units outside the claim scanner unit list even when the diagram and source have the same unit (`µF`), and rejects `uF` versus `µF`. | Dimension side `470 "µF"` source fact `470 "µF"`; dimension side `470 "uF"` source fact `470 "µF"` | Brief: a diagram number may come from a fact/measurement/calculation; identification module already normalizes `µF`/`uF` and edge-case list says `µF` and `uF` are the same. | tests/unit/senior/16-visuals/types.edge.test.ts: "accepts a dimension side whose exact source unit is outside the claim scanner list (µF)", "accepts a dimension source unit written as uF when the fact uses µF" |
T6. | medium | When the AI budget is already exhausted, `requestIllustration` creates a pending illustration row before checking availability, then throws; the row stays pending with no job, so the step says "being made" forever instead of explaining the budget. | `requestIllustration(..., { db, aiStatusOverride: { available: false, reason: "budget_reached", testMode: false } })` | Brief item 9: without budget the illustration place explains it and the step stays usable; no picture should remain pending without a job. | tests/unit/senior/16-visuals/service.edge.test.ts: "does not leave a pending illustration when the AI budget is already exhausted" |
T7. | medium | Two simultaneous `requestIllustration` calls for the same step both see no existing row and insert two illustration rows (and call the image model twice) instead of reusing one pending row. | Two concurrent `requestIllustration(userId, projectId, guideId, stepKey, ...)` calls for the same step | Brief: one illustration per step/job; edge-case list: two requests at once on the same project must be handled safely. | tests/unit/senior/16-visuals/service.edge.test.ts: "creates only one illustration row when two requests for the same step arrive at the same time" |
T8. | medium | `hidePhotoMark` is a read-modify-write without locking; two simultaneous hides of different marks each write their own `hiddenMarks`, so the last write drops the other mark (data loss). | Annotated photo with two marks; simultaneous `hidePhotoMark(..., 0)` and `hidePhotoMark(..., 1)` | Brief item 2: the user can say "mark is wrong", which hides it; both marks must stay hidden. | tests/unit/senior/16-visuals/service.edge.test.ts: "keeps both marks hidden when two different marks are hidden at the same time" |
T9. | medium | The planner only attaches the first four project photos as image parts, but still lists all photos and accepts an `annotated_photo` candidate for the fifth photo the AI never received; marks are generated for an unseen photo. | Project with five photos ordered by time; planner AI receives four image parts and returns `annotated_photo` for the fifth `uploadId` | Brief item 1a: an annotated photo is used when a project photo shows the part and AI marks are placed on that photo; marks for an unseen image must be refused. | tests/unit/senior/16-visuals/service.edge.test.ts: "refuses an annotated photo for a project photo the planner never received" |
T10. | medium | Figure detection only matches singular `Fig.`/`Figure`, not `Figures`/`Figs.`, so a PDF page mentioning figures in the plural is rejected as a manual page source. | Ready PDF page 1 text `Figures 1 and 2 show the cartridge seal and valve seat.`, AI returns `manual_page` page 1 | Brief item 1b: manual page from a page that mentions a figure ("Fig.", "Figure", "الشكل"); plural "Figures" still mentions a figure. | tests/unit/senior/16-visuals/service.edge.test.ts: "accepts a manual page when the page text writes \"Figures\" in the plural" |
T11. | low | When a step already has a non-AI picture (a diagram) and the daily AI budget is exhausted, `VisualsPanel` hides the budget explanation while still disabling the "Make pictures for all steps" button, leaving a disabled button with no reason. | `VisualsPanel` with a ready diagram visual, `aiAvailable: false`, `aiReason: "budget_reached"` | Brief item 9: without budget the illustration place explains it; product promise: no unexplained/dead controls. | tests/unit/senior/16-visuals/panel.edge.test.ts: "keeps the budget explanation visible when the step already has a non-AI diagram" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests. Do not delete the file to get the full checks: GitHub runs every check once more at the end of this attempt.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
