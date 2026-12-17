Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 3

### What the task is for
While working, the user can ask "this does not look like the picture" or send a progress photo, and gets an answer that knows the product, the guide, the step and everything that happened before, including a clear "go on" or "stop".
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/messages/ar/assistant.json
- projects/sanad/product/messages/en/assistant.json
- projects/sanad/product/src/app/api/projects/[id]/assistant/route.ts
- projects/sanad/product/src/modules/assistant/components/AssistantMessageCard.tsx
- projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx
- projects/sanad/product/src/modules/assistant/components/AssistantText.tsx
- projects/sanad/product/src/modules/assistant/components/DecisionBand.tsx
- projects/sanad/product/src/modules/assistant/context.ts
- projects/sanad/product/src/modules/assistant/http.ts
- projects/sanad/product/src/modules/assistant/jobs.ts
- projects/sanad/product/src/modules/assistant/prompts.ts
- projects/sanad/product/src/modules/assistant/service.ts
- projects/sanad/product/src/modules/assistant/types.ts
- projects/sanad/product/src/modules/guides/components/slots/StepAssistant.tsx
- projects/sanad/product/src/modules/guides/service.ts
- projects/sanad/product/src/modules/projects/components/sections/AssistantSection.tsx
- projects/sanad/product/tests/e2e/assistant.spec.ts
- projects/sanad/product/tests/fixtures/ai/assistant.answer.json
- projects/sanad/product/tests/fixtures/ai/assistant.check.json
- projects/sanad/product/tests/fixtures/ai/assistant.summarize.json
- projects/sanad/product/tests/unit/assistant/context.test.ts
- projects/sanad/product/tests/unit/assistant/helpers.ts
- projects/sanad/product/tests/unit/assistant/rules.test.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/context.edge.test.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/emergency.edge.test.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/helpers.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/http.edge.test.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/prompts-and-ui.edge.test.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/rules.edge.test.ts
- projects/sanad/product/tests/unit/senior/17-live-assistant/service.edge.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat a passing decisionReason that says it cannot see any problems as a photo problem (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:219:36): AssertionError: expected false to be true // Object.is equality
F2. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not add a passing check decisionReason as a guide instruction (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:268:6): AssertionError: promise resolved "{ ok: true, guide: { …(11) }, …(5) }" instead of rejecting
F3. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat unrelated leak or bleach safety wording as an emergency (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:278:7): AssertionError: expected [ 'gasSmell' ] to deeply equal []
F4. test: tests/unit/senior/17-live-assistant/fix-a2.test.ts > senior assistant fix attempt 2 edge checks > does not treat a past fire alarm test as a fire emergency (at tests/unit/senior/17-live-assistant/fix-a2.test.ts:285:71): AssertionError: expected [ 'fire' ] to deeply equal []

From the senior tester (T = tester finding; its tests are in its folder):
T1. | medium | The new `detectPhotoProblem(decisionReason)` scan treats a positive "cannot see any problems" reason as a bad photo, forcing `canJudge: false` and `check_first`. | Check `canJudge: true`, `decision: 'continue'`, `decisionReason: 'I cannot see any problems; everything looks right.'` | `canJudge: true`, `decision: 'continue'` | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not treat a passing decisionReason that says it cannot see any problems as a photo problem` (failed: `expected false to be true`) |
T2. | medium | "Add this to my guide" on a passing check with no wrong/missing/look-closer items now falls back to `decisionReason` and writes the passing reason into the step instructions as a correction. | Check `decision: 'continue'`, `decisionReason: 'Everything matches the step, so you can go on.'`, empty `incorrect`/`missing`/`inspectCloser`; then `addAssistantChangeToGuide(..., { kind: 'correction' })` | Rejected with `bad_request` `nothing_to_add` (no correction to add), not a new version containing that sentence | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not add a passing check decisionReason as a guide instruction` (failed: promise resolved with version 2) |
T3. | medium | The new gas-leak proximity rule (gas word near leak/smell within 6 tokens, either direction) raises a gas emergency on an unrelated water leak near a gas appliance. The same test also checks the new chemical proximity rule on safe eyewash wording. | `There is a water leak near the gas stove.` | No emergency (`[]`) | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not treat unrelated leak or bleach safety wording as an emergency` (failed: returned `['gasSmell']`) |
T4. | medium | T4 remainder: the fire-alarm exception lists miss the past-tense "tested the fire alarm" form, so it still raises a fire emergency. | `We tested the fire alarm today.` | No emergency (`[]`) | `tests/unit/senior/17-live-assistant/fix-a2.test.ts > does not treat a past fire alarm test as a fire emergency` (failed: returned `['fire']`) |
still open: | F1 / T4 | partly | `emergency.edge.test.ts > does not treat testing the fire alarm as a fire emergency` passed for the reported sentences. But `fix-a2.test.ts > does not treat a past fire alarm test as a fire emergency` failed: `detectEmergencyActions('We tested the fire alarm today.')` returned `['fire']`, expected `[]`. |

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
