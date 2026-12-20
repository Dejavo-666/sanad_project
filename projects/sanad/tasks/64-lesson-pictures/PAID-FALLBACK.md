# Paid fallback (not built; only if the owner asks and agrees to the cost)

This was task 64's brief until 20 December 2026, when the owner chose Gemini in Antigravity, on their Google AI plan, to make the pictures (see BRIEF.md). It stays here as a fallback: if the Gemini picture lane cannot keep up or its pictures fail review too often, the orchestrator may turn this into its own task, but only after the owner agrees to the cost its dry run shows. Pictures it makes would be saved and attached in the database with `attachLessonPicture(..., 'ai_illustration')` and source `ai_pictures`, never replacing a picture already attached.

---

# AI pictures for lesson picture slots

Depends on: 16-visuals, 63-lesson-editor

## Goal
Every lesson has 2-6 picture slots, each with a brief (task 62). This task adds a script and an admin button that make an AI illustration for slots that still have no picture, with the same prompt rules and quality check as task 16, so the owner does not have to make about 2,700 pictures by hand. It spends money on the app's Gemini API key, so **the full run happens only after the owner has agreed to the cost shown by the dry run**. Pictures the owner uploaded are never replaced.

## Files
`scripts/academy/illustrate.ts`, `src/modules/lesson-editor/illustrate.ts`, the "Make AI picture" button on the pictures-wanted page and in the editor's picture slot (only that button), `messages/{en,ar}/lessonEditor.json` (new keys only), `tests/unit/lesson-editor/illustrate.test.ts`.

## Approach
1. `src/modules/lesson-editor/illustrate.ts`: `illustrateSlot(slug, slot)` makes one 4:3 picture from the English brief with task 16's illustration prompt and model (`AI_MODEL_IMAGE`), runs task 16's check (`visuals.check`: matches the brief, nothing unsafe or wrong, no text), one more try if it fails, then gives up and leaves the slot empty (reported). Saved with `saveGeneratedImage` under the administrator who started it, attached with `attachLessonPicture(..., credit 'ai_illustration')` as a version with source `ai_pictures`. Uses the AI interface of task 06, so every call counts against the daily budget and is in `ai_calls` with purpose `lesson.picture`.
2. `npx tsx scripts/academy/illustrate.ts --dry-run [--field <slug>]`: counts slots without a picture and prints the estimated cost from the price per picture (average of `ai_calls` for `visuals.illustrate` when there are 10 or more, else the setting `AI_PICTURE_USD_ESTIMATE`, default 0.05) times 1.3 for retries and checks. Spends nothing.
3. `npx tsx scripts/academy/illustrate.ts --max-usd <n> [--field <slug>] [--limit <k>]`: fills slots in field order (launch fields first, as in the plan), stops before the next picture would pass `--max-usd` or the daily budget, can be stopped and run again (continues where it stopped), and prints made, failed and money spent. Raises the daily budget for this run only if `--max-usd` is higher, never above `--max-usd`.
4. Admin button "Make AI picture" on one slot: one picture, cost shown before, same check.
5. Without a key, the script and button explain what is missing and stop.

## Interfaces
Uses task 16's illustration prompt, model and check, task 63's `listMissingPictures` and `attachLessonPicture`, task 06's AI interface and budget.

## Done when
- The standard check passes. Unit tests with the scripted AI provider prove: the dry run spends nothing and counts correctly; the run stops at `--max-usd`; a slot with an uploaded photo is never replaced; a picture failing the check twice leaves the slot empty; a second run continues without repeating.
- Live check only with the owner's agreement and a key: 3 pictures, at most $0.50; the supervisor looks at them for match, safety and no text.

## Out of scope
Running the full paid run (the owner starts it after agreeing to the cost), videos, diagrams.

