# Round 2 Report: 08-ai-expert

## Summary

All four required changes from the round 1 review have been fixed, along with four of the review's optional suggestions (torque `N m` and lowercase `v` detection, refusing retries on already-answered messages, showing "Make this a project" whenever a conversation has no linked project, and truncating long read-aloud text at sentence boundaries). No shell commands were run in this round per the run limits; all checks for the supervisor are listed under **Checks not run** below.

## Review Required Changes

1. **Remove unused `answer.explanation` key from `messages/en/expert.json` and `messages/ar/expert.json`**
   - Deleted `"explanation": "Explanation"` from `messages/en/expert.json` and `"explanation": "الشرح"` from `messages/ar/expert.json`.
   - Verified no component or service references `answer.explanation`, both files stay valid JSON with identical keys, and `tests/e2e/academy.spec.ts` was left untouched.

2. **Fix the reload-during-wait race in `tests/e2e/expert.spec.ts`**
   - Updated `runExpertFlow` in `tests/e2e/expert.spec.ts` so that after verifying the `/expert` landing heading and running `expectAccessibleAndNoOverflow(page)`, the test creates the conversation via `POST /api/conversations` with the page's `Origin` header (`new URL(page.url()).origin`), navigates to `/${locale}/expert/${conversationId}`, attaches the photo, installs the `**/api/jobs/*` running-state hold, sends the message, asserts `expert-waiting` is visible without racing a server redirect, unroutes the hold, reloads, and verifies the answer card, accessibility/overflow, and project creation with the attached photo.

3. **Fix colour contrast on the "Next step" label in `src/modules/expert/components/AnswerCard.tsx`**
   - Changed the "Next step" label class on line 160 from `text-action` (`#c2410c`) to `text-action-hover` (`#9a340a`) on `bg-action-soft` (`#fdebe1`), matching `src/components/ui/badge.tsx` so contrast exceeds 4.5:1.

4. **Catch bare and context-dependent temperature forms in `src/modules/claims/scan.ts` (and conversion support in `src/modules/claims/units.ts`)**
   - Added `TEMPERATURE_CONTEXT_RE` covering English and Arabic temperature terms (`oven`, `bake`, `cook`, `roast`, `heat`, `temperature`, `thermostat`, `soil`, `water`, `iron`, `solder`, `فرن`, `خبز`, `طهي`, `شوي`, `حرارة`, `ترموستات`, `تربة`, `ماء`, plus inflections and Arabic prefixes such as `الفرن`, `اخبز`, `سخن`, `الحرارة`).
   - Added three temperature rules below the explicit `°C`/`°F` rule (priority 90):
     - Bare `°` (priority 84), always flagged as a temperature (`°C`), including ranges like `180°-200°`.
     - `degrees`/`degree`/`deg` and `درجة`/`درجه`/`درجات` (priority 82) when a temperature context word is near, leaving angle phrases (`turn 90 degrees`, `زاوية ٩٠ درجة`) unflagged.
     - Standalone uppercase `C`/`F` (priority 82, case-sensitive) when a temperature context word is near (e.g., `Set the iron to 350 C.`, `Preheat the oven to 350 F.`).
   - Added `'°'`, `'deg'`, `'degree'`, `'degrees'`, `'درجة'`, `'درجه'`, `'درجات'`, `'درجات مئوية'` as aliases of `'°C'` and uppercase `'C'`/`'F'` handling in `src/modules/claims/units.ts` so user-supplied values like `"اضبط الفرن على ١٨٠ درجة."` allow converted equivalents such as `"356 °F"`.
   - Expanded `tests/unit/claims/scan.test.ts` (to 83 corpus sentences: 43 English, 40 Arabic) and `tests/unit/claims/units.test.ts` with all review examples, angle non-hits, and cross-unit temperature allowance tests.

## Additional Improvements (from Review Suggestions)

- **Torque space-only SI form and lowercase `v` in electrical context (`src/modules/claims/scan.ts`)**: Added `n\s+m` / `kgf\s+m` to the torque rule (catches `110 N m`) and a context-gated lowercase `v` rule with `ELECTRICAL_CONTEXT_RE` (catches `12v battery` / `230v mains`). Added both to `tests/unit/claims/scan.test.ts`.
- **Guard `retryMessage` against retrying non-failed or already-answered messages (`src/modules/expert/service.ts`)**: `retryMessage` now rejects with `AppError('conflict', 409)` if an assistant reply with `inReplyToMessageId === messageId` already exists or if the latest `expert.answer` job for that message is not in `failed` status. Added a regression assertion in `tests/unit/expert/service.test.ts`.
- **Show "Make this a project" whenever a conversation has no linked project (`AnswerCard.tsx`, `MessageList.tsx`, `ExpertWorkspace.tsx`)**: Widened `onMakeProject` to accept `ExpertSuggestProject | null`, rendered the project promotion box whenever `!linkedProjectId && onMakeProject`, and sent `{}` when `suggestProject` is `null` so `promoteConversationToProject` derives defaults automatically.
- **Trim long read-aloud text on sentence boundaries (`src/modules/expert/components/SpeakButton.tsx`)**: Added `trimToSentenceLimit` so texts longer than 1,500 characters cut at the last sentence terminator (`.`, `!`, `?`, `؟`, `。`) or word boundary instead of mid-sentence.

## Checks

No commands were executed in this round because shell commands are disallowed by the run limits.

### Checks not run (for the supervisor to run)

- `npm ci --ignore-scripts` (in `projects/sanad/product`)
- `npm run check` (typecheck, lint, unit tests including expanded `tests/unit/claims/scan.test.ts`, `tests/unit/claims/units.test.ts`, `tests/unit/expert/service.test.ts`, and `tests/unit/messages.test.ts`)
- `npm run build`
- `npm run e2e` (verifying `tests/e2e/expert.spec.ts` in English and Arabic at phone and desktop viewports, and `tests/e2e/academy.spec.ts` across all viewports)
- Live Gemini check with an Arabic photo question (at most $0.10) once a `.env` with `GEMINI_API_KEY` is available

## Unfinished, Uncertain, or Deferred Items

- **`sendMessage` concurrent double-submit guard** (optional review suggestion): Left unchanged in this round to avoid adding an untested database migration while shell commands cannot be run.
- **Live Gemini API check**: Still requires an environment with `GEMINI_API_KEY` set, as noted in the round 1 review.
