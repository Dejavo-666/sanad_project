# Live help during a step

Depends on: 16-visuals

## Goal
While working, the user can ask "this does not look like the picture" or send a progress photo, and gets an answer that knows the product, the guide, the step and everything that happened before, including a clear "go on" or "stop".

## Files
`src/modules/assistant/{service,types,prompts,jobs,context}.ts` and `components/*`, `src/modules/guides/components/slots/StepAssistant.tsx`, `src/modules/projects/components/sections/AssistantSection.tsx`, `src/app/api/projects/[id]/assistant/route.ts`, `messages/{en,ar}/assistant.json`, `tests/fixtures/ai/assistant.*.json`, `tests/unit/assistant/*`, `tests/e2e/assistant.spec.ts`.

## Approach
1. One conversation per project (`conversations.project_id`), shown in the step as a sheet on phones and a side panel on computers, and on the project page. Messages store `step_key`. Reuse `Composer`, `VoiceButton`, `SpeakButton`.
2. `context.ts` builds the AI input, with a budget of about 25,000 tokens, in this order: confirmed product with attributes and doubt; risk level and rules; measurements; verified facts; current step in full, with titles and status of the others; notes; problems already met in this project (`project_events` of type problem and solution); tools and materials ticked; last 10 messages plus the stored summary; up to 4 passages from `searchPassages` for the question; photos: the new ones, the latest earlier photo of this step, and a picture of the expected state if there is an annotated one.
3. Two ways to ask:
   - **Question** (`assistant.answer`): schema `{ answer, nextAction, decision: 'continue'|'check_first'|'stop', decisionReason, askFor (max 2), problem: { title, cause, action } | null, factIds, returnToStep: stepKey | null, safety }`.
   - **Check my work** (`assistant.check`): needs at least one photo; schema `{ canJudge: boolean, whyNot, correct: string[], incorrect: { what, why, fix }[], missing: string[], inspectCloser: { what, how }[], decision, decisionReason, marks: AnnotationMark[] }`.
4. Decision rules in code, stronger than the AI:
   - `canJudge` false, or photo too dark, blurred or of something else: the decision is at most `check_first`, and the text asks for a better photo, saying from where.
   - anything in `incorrect` or `missing`: not `continue`.
   - for a step with risk `high`, a photo can never prove safety: the answer always ends with the physical checks of that step ("test that it is dead with a tester", "check that the stand carries the weight") and is at most `check_first` until the user ticks them.
   - the safety rules run on every message; "sparks", "gas smell", "burning", "hot battery", "شرارة", "رائحة غاز" and others from `emergency.json` show the emergency box immediately, before the AI answers.
   - `professional_only`: no work instructions.
   - `scanClaims` with allowed facts and measurements, as in task 08.
5. Display: the decision is a band at the top (icon, word, colour: go on, check first, stop), then the next action, then details. For checks: four lists (right, wrong, missing, look closer) with marks on the photo and `Compare` with the expected picture.
6. Quick questions, one press each, changing with the step: "I cannot loosen this", "Mine looks different", "I found another wire or part", "What is this part?", "Is this right?" (opens the camera), "What next?".
7. When the answer solves a problem: "Did that help?" Yes logs problem and solution as an event (used by task 18); No leads to deeper diagnosis, and after two unsuccessful attempts the answer must recommend a professional or the manufacturer, with what to tell them.
8. "Add this to my guide" puts an accepted extra step or correction into a new guide version through `saveGuideVersion`, keeping progress of unchanged steps (extend `saveGuideVersion` with `keepProgress: true`).
9. If the photo shows another product or part than the confirmed one, say so and offer to identify it again.

## Interfaces
Provides `getProjectConversation`, events problem and solution `{ stepKey, title, cause, action }`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove each rule in step 4 with scripted answers that try to break it (AI says continue with an incorrect item; AI says safe from a photo of a wire); the context contains the current product and step and never another project's data; a question asked in step 3 is still known in step 7; instructions written inside a photo transcription or document stay data; emergency words show the box without any AI.
- Browser test in both languages: ask, send a progress photo, get "check first", fix, send again, "go on", finish the step.
- Live check if `.env` has a key (at most $0.40): three photos generated for the test, one clearly right, one clearly wrong, one useless, for a tap replacement step. The useless one is not judged.

## Out of scope
Live video calls, finishing the project.
