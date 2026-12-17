# Project workspace: follow the guide step by step

Depends on: 12-manual-search, 14-guide-engine

## Goal
The screen used with a phone in one hand and a tool in the other: what to prepare, one step at a time, what to check, and progress that is never lost.

## Files
`src/modules/guides/components/*`, `src/modules/guides/progress.ts`, `src/modules/guides/components/slots/{StepVisuals,StepAssistant,FinishPanel,GuideNotice}.tsx`, `src/modules/projects/components/sections/GuideSection.tsx`, `src/app/api/projects/[id]/{progress,checklist}/route.ts`, pages `(app)/projects/[id]/guide` and `(app)/projects/[id]/guide/step/[key]`, `messages/{en,ar}/workspace.json`, `tests/unit/guides/progress.test.ts`, `tests/e2e/workspace.spec.ts`. In `guides/service.ts`, switch `documentsForGuide` to `getUsableDocuments` if task 14 left that open. Remove the `guide-preview` page.

## Approach
1. `GuideSection` on the project page: what is still missing before a guide can be made (confirm the product, add a manual, confirm safety), each as a link to that section; then "Create my guide" with an honest waiting time and `StageProgress`; then a summary with "Open" or "Continue at step N". Making a new version asks for confirmation and says that progress starts again; old versions can be read.
2. Guide page, in this order, with a section menu that stays in view on computers and is a drop-down on phones: Overview, Tools, Materials, Preparation, Steps, Problems, Final check, Sources. `RiskBadge`, trust label and the number of values that must be checked in the manual are at the top, with a list of those values.
3. Tools: grouped as in the plan, each with name, size, purpose; opening it shows why, alternatives, buying advice. Tick "I have it". A line shows how many essential tools are missing. Materials: table with quantity, unit, specification, compatibility and tick "I have it". "Copy shopping list" copies plain text of what is not ticked.
4. Before step 1: if `high`, all safety boxes; if essential tools are not ticked, a notice that allows continuing (never for safety equipment in `high`: those must be ticked).
5. Step page: progress ("Step 3 of 12"), title, goal, warnings first, tools for this step, instructions as numbered lines in 18px, `StepVisuals` slot, "You should see", "It is done when" (the box that must be ticked to finish), common mistakes and "If something goes wrong" (closed lists; entries with `stop` open the `StopButton` box), sources for the step, `StepAssistant` slot. Fixed bar at the bottom: Back, "Done, next step" (action colour), 52px high, plus `StopButton` always in view.
6. `{{fact:ID}}` shows `FactChip`; `{{check}}` shows the marker; both through `resolveTokens` and `RichText`.
7. Progress: `PUT .../progress { guideId, stepKey, status, note? }`. Steps open in order; looking ahead is allowed ("preview"), but finishing a step whose earlier steps are open asks for confirmation; a step with kind `make safe` can never be skipped. First "doing" sets the project `active`. Notes and photos for each step (photos are linked with `project_uploads.step_key`). "Done when" ticks are stored in `checklist_items` (inspection).
8. Bad connection: the change is shown at once, sent with up to 5 retries, kept in `localStorage` until confirmed, and marked "not saved yet". When the same step was changed elsewhere, the newest change wins.
9. "Keep the screen on" uses the Wake Lock API where it exists; otherwise the switch is hidden. Text size switch (normal, large). Read the step aloud with `SpeakButton`.
10. Print view with all steps, tools and sources.
11. Slots return `null` with a comment naming the task: StepVisuals 16, StepAssistant 17, FinishPanel 18, GuideNotice 29 (shown at the top of the guide overview, below the title). Each receives `{ project, guide, stepKey? }`.

## Interfaces
Provides `getProgress(projectId)`, `setStepStatus`, the slots, the step page layout and events guide_created, step_done, stopped.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: order rules; a "make safe" step cannot be skipped through the API either; progress of another user's project is 404; a new guide version starts with clean progress and leaves the old one readable.
- Browser tests with the five fixtures: complete one project from the first tool to the last step on a phone in Arabic and on a computer in English; lose the connection during a step and recover; print view has every step. No serious axe violations. With keyboard alone, a step can be finished.
- The supervisor checks screenshots of the tools page and a step page in both languages at 375px: one clear next action, nothing hidden behind the bottom bar.

## Out of scope
Pictures, live help, finishing the project.
