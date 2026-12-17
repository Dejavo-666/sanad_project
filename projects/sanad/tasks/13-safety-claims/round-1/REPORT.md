# Report: Task 13 — Safety rules and verified facts

## Summary
I added the fixed bilingual safety rule set with risk assessment, emergency information, the project safety panel with high-risk checklist confirmation, a reusable stop button, and the expert-conversation safety floor. I also added fact extraction, plain-code quote/number/unit/model verification, trust labels, conflict detection, and the fact components for the document section.

## What I did

### Safety rules and emergency data
- Created `content/safety/rules.json` with 41 bilingual rules covering all requested `professional_only`, `high` and `caution` cases. Each rule has an id, minimum level, categories, English/Arabic trigger stems, context exceptions (for example `gas station` and `gasket`), why, requirements and the professional to contact.
- Created `content/safety/emergency.json` with Jordan 911 (police, ambulance, fire, civil defence), EU 112, UK 999/112, US/Canada 911, confirmed sources and dates, a local-number fallback for all other countries, and general first actions for gas smell, electric shock, fire, flooding, chemical contact and carbon monoxide.

### Safety engine and service
- Added `src/modules/safety/types.ts`, `rules.ts` and `service.ts`.
- `evaluateRules` normalises Arabic/Latin text, handles attached Arabic prefixes, word-start stem matching, exceptions and the deeper-than-1.2 m trench check.
- `assessRisk(project, product, extraText?, opts?)` gathers title/description/product/planned actions, applies the rules, asks the AI (`safety.assess`) only to raise or add information, takes the higher level, and stores the assessment as a `project_events` event of type `risk_assessed` (with reasons, hazards, requirements and missing information). If the AI is unavailable it uses the rule result and at least `caution`.
- Added `getRisk`, `getSafetyChecklist`, `isSafetyConfirmed` and checklist item update helpers. `high` risk creates real `checklist_items` rows with kind `safety` and `guide_id = NULL`; confirmed is true only when every item is checked. `professional_only` is never confirmable.
- Added migration `db/migrations/0013_safety.sql` so safety checklist items can exist before a guide is written (`checklist_items.guide_id` nullable + partial unique index), and updated the Drizzle schema and migration test list.

### Safety UI
- Added `EmergencyBox`, `StopButton` and `SafetyPanel`, and replaced the `SafetySection` slot. The panel shows the risk badge, reasons, hazards with what to do, professional to call, high-risk requirement checkboxes with saved state, the confirmation notice, and the emergency box. `StopButton` ("Stop, something is wrong") is reusable and opens the emergency box in a dialog.
- `SafetySection` loads the stored assessment or runs one on first open.

### Expert conversation safety
- `expert/service.ts` now runs the fixed rules on the user's message before the AI call, passes the level and matched rule details into the prompt, and enforces the higher of the two levels on the stored answer. For `professional_only` the prompt allows only explanation, making it safe, and what to ask the professional; the answer is forced to `professional_only` with `stopNow`.
- `expert/prompts.ts` carries the safety pre-check instruction.

### Verified facts
- Added `src/modules/claims/types.ts`, `numbers.ts`, `prompts.ts` and `facts.ts`.
- `extractFacts(project, topics, documentIdsOrOptions?, maybeOptions?)` searches each topic with `searchPassages` restricted to the supplied allowed document ids (falling back to the allowed documents' pages if no chunk matches), calls `facts.extract`, and stores returned facts.
- `verifyFact` normalises both quote and page text (NFKC, whitespace, line-end hyphenation, decimal comma/point, Arabic/Persian digits, dashes and multiplication signs), requires a 15+ character quote on the stated page or one page before/after (correcting the page), checks whole-number value matching, unit in quote or same-table heading line, and model fit when named. Trust follows the document source type (manufacturer/standard/otherwise `user_document`). Failures are stored with `verified: false`.
- `listFacts(projectId, { verified?: boolean, db? })` returns fact views with document title/link and marks conflicting verified facts (same name, different values). `factsToAllowed(facts)` returns only verified, non-conflicting numeric facts as `AllowedNumber[]`. `detectFactConflicts` and `resolveFactConflict` are also exported.
- Added `FactChip` (value/unit in `Tech`, label/trust icon, quote button revealing quote, document, page and source link) and `FactTable` ("Specifications found"), and wired the table into the document/project section. Added matching `messages/en/claims.json` and `messages/ar/claims.json` keys.

### Messages, fixtures and tests
- Added `messages/en/safety.json` and `messages/ar/safety.json` with matching keys/placeholders.
- Added scripted AI fixtures `tests/fixtures/ai/safety.assess.json` and `facts.extract.json` so existing flows without live AI keep working.
- Added `tests/unit/safety/rules.test.ts` with 100 descriptions (50 Arabic, 50 English), exception tests, trench tests, long/empty text and emergency checks; `tests/unit/safety/service.test.ts` for AI-low gas floor, AI raising/rule ids, unavailable AI fallback and high-risk checklist confirmation; `tests/unit/claims/facts.test.ts` for verification normalisation, page correction, wrong page, substring numbers, decimal comma/Arabic digits/broken lines, heading units, model mismatch, trust, deletion, conflict detection and extraction restrictions.
- Added `tests/e2e/safety.spec.ts` covering the gas professional-only view, emergency dialog, and brake checklist confirmation in English and Arabic.

## Checks
Per the run instruction I could not run any shell commands or tests. Checks the supervisor should run in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check`
- `npm run build`
- `npm run e2e`

## Unfinished, uncertain or different from the brief
- No command was run, so typecheck/lint/unit/build/e2e results are unknown.
- To store `checklist_items` for `high` risk before any guide exists, I added `db/migrations/0013_safety.sql` making `checklist_items.guide_id` nullable (the brief's file list did not mention a migration, but the project rules allow a later task to add one when truly needed).
- Risk assessments are stored as `project_events` rows (`type = 'risk_assessed'`) because the shared schema has no separate safety assessment table.
- `SafetySection` runs an assessment on first open when none is stored, so a project page always shows a safety result; this uses the AI when available and falls back to fixed rules.
- I kept the existing project page `FILLED_SECTIONS` flags unchanged so existing project browser tests still see the original saved note.
- Fact conflict resolution is exposed as `resolveFactConflict` in the service, while the UI currently displays the conflict warning and marks the facts; it does not yet include a choose-winner button.
- `extractFacts` currently extracts on the server only; there is no dedicated facts extraction API route in the brief and none was added.
- Emergency numbers for the EU are listed per member state with 112, plus UK, US and Canada; other countries use the required local emergency number fallback.
