# Review: sanad/13-safety-claims, round 1

## Result in one sentence

Typecheck, unit tests and build failed on GitHub; all 11 senior tester findings are real problems in the work, and I found 4 more (the AI calls use the wrong database in tests, three readonly type errors, a wrong worker test, and a trench depth written in words), so the work goes back to the worker.

## Checks I ran

The results of record come from PRECHECK.md (GitHub Linux runner). I changed no code in the round. To judge the findings, I ran the unit tests of this task in a throwaway copy on Linux with Node 22 (the project asks for Node 24 or later) after adding only the two missing exports; those runs are not a check of the round.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | FAILED (PRECHECK): `rules.ts` does not export `maxRiskLevel` / `riskLevelRank` (5 errors); `facts.ts` lines 621, 633, 637: `readonly string[]` assigned to `string[]` |
| Lint | `npm run lint` | Passed (PRECHECK) |
| Unit tests | `npm run test` | FAILED (PRECHECK): 43 failed, 383 passed. With the two exports added (throwaway copy): 19 failed. With the database fix in item 3 below also added: 14 failed, all explained by the items below |
| Build | `npm run build` | FAILED (PRECHECK): `Export riskLevelRank doesn't exist in target module` |
| Browser tests | `npm run e2e` | Not run by PRECHECK, the worker or me; still unverified |

## How I judged the findings and failing tests

- Finding 1 (missing exports): real; it is the root of 29 of the 43 failures and of the build failure.
- Finding 2 (another user's document kept on a rejected fact, its title shown): real. `verifyFact` returns `documentId: fact.documentId` for `document_not_allowed` (facts.ts line 363), `extractFacts` stores it, and `listFacts` left-joins `documents` with no owner check (line 1106). The tester's test passed on GitHub only because extraction returned nothing (see item 3); with item 3 fixed it fails as the tester predicted.
- Findings 3 and 4 (unit `A` from the word "a", `in` from the word "in", unit taken from an ordinary previous sentence): real. Brief step 7 allows the unit only in the quote or the same table's heading line.
- Finding 5 (`uF` vs `µF`, `°C` vs `º C`): real; both pairs are in `projects/sanad/TESTER-EDGE-CASES.md`.
- Findings 6 to 9 (inside of a microwave, high-voltage parts of a hybrid car, Arabic "خزان المياه", pesticides restricted to licensed users): real; each is a `professional_only` case in brief step 1. The triggers simply do not cover this wording (for example the Arabic list has "خزان مياه" and "خزان الماء" but not "خزان المياه" or a bare "خزان"; the English list has no bare "high-voltage" with car words).
- Finding 10 (`well-known`): real; the exception list has `well known` only without the hyphen.
- Finding 11 (English fallback safety message in an Arabic conversation): real; expert/service.ts line 1207-1210 uses `top.why.en` and `top.professional.en` only.
- Tester's plan notes: the missing partial unique index in the Drizzle schema is real (plan: a migration updates the matching schema file). The service functions without a user id are not required here: the brief's Interfaces section fixes `getRisk(projectId)` and `listFacts(projectId, ...)`, and the routes check ownership; see Suggestions.
- Tester questions: `isSafetyConfirmed` may stay true for `low` and `caution` (nothing to confirm); a quote must stand wholly on one page, as the brief says; `resolveFactConflict` must refuse an unverified fact (item 14). The `1,000` question is for the owner (Suggestions).

Problems the tester missed:
- The AI client: `assessRisk` (safety/service.ts line 760) and `extractFacts` (claims/facts.ts line 788) call `getAi()`, which logs each AI call in the app's global database, not in the database passed as `opts.db`. In tests the user does not exist there, the log insert fails with a foreign key error, and the AI answer is thrown away. That is why the worker's own tests "keeps gas work at professional_only even when the AI answers low" (aiLevel null), "lets an AI opinion raise the level..." (caution instead of professional_only), "extracts facts only from allowed documents..." (0 facts), and the tester's "keeps brakes at high..." and "normalises string hazards..." fail, and why the tester's cross-user test passed for the wrong reason.
- The worker's test "accepts decimal commas, Arabic digits and words hyphenated at line ends" is wrong, not the code: page 2 is `Tight-\nening the drain pump screw...`, which joins to "Tightening", but the test quote says "Tighten the drain pump screw...". With the quote corrected to "Tightening ..." the test passes.
- The worker's test "never returns a level below the required minimum" fails on `Dig a trench two meters deep in the garden.` (high, should be professional_only): `extractDepthMeters` (rules.ts line 173) reads digits only.

Safety texts: I read `emergency.json` in both languages (numbers for Jordan 911, EU 112, UK 999/112, US and Canada 911, fallback "Call your local emergency number", and all six first-action lists) and the rule levels and a sample of rule texts in both languages. I found no wrong or unsafe text. The rule gaps are in the trigger words (findings 6 to 10).

## Reviewer fixes

None

## Required changes

1. `src/modules/safety/rules.ts` line 16: re-export the helpers: `export { maxRiskLevel, riskLevelRank } from './types';` (keep the import for local use). Expected: test "exports the risk level helpers from the pure rules module" passes, and `npm run build` no longer fails on `riskLevelRank`.
2. `src/modules/claims/facts.ts`: change the local `allowedDocumentIds` variable in `parseExtractFactsArguments` and the `allowedDocumentIds` field of the `ExtractFactsArgs` type (about line 592) to `readonly string[] | undefined`. Expected: no TS2322 at lines 621, 633, 637 and 643; `npm run typecheck` passes.
3. `src/modules/safety/service.ts` line 760 and `src/modules/claims/facts.ts` line 788: when `opts.db` is given, use `createAi({ db })` instead of `getAi()`, as `resolveAiClient` in `src/modules/expert/service.ts` (line 430) already does; import `createAi` from `@/server/ai`. Expected: in `tests/unit/safety/service.test.ts`, `aiLevel` is `low` for the gas test and the AI-suggested `gas_systems` rule raises the garage job to `professional_only`; in `tests/unit/claims/facts.test.ts` the extraction test returns 2 facts.
4. `tests/unit/claims/facts.test.ts` line 277 (the `brokenLine` case): change the quote to `'Tightening the drain pump screw to 25 Nm before use.'`. The code is right; the test quote does not match the page text after the line-end hyphen is joined.
5. `verifyFact` (facts.ts line 360-366) and `extractFacts`: when a fact is rejected as `document_not_allowed`, or its document is not owned by the project's user, store it with `documentId: null` and `page: null`. In `listFacts` (line 1106), join `documents` only on documents owned by the project's user (add `eq(documents.ownerId, <project's user id>)` to the join condition, as `documents/search.ts` line 298 does). Expected: tester test "never links an extracted fact to another user document or reveals its title" passes (after item 3).
6. `unitOccursInText` (numbers.ts line 165): a unit made only of letters must match as a whole token, case-sensitive for one-letter units (`A`, `V`, `W`, `m`, `g`), and never the English words "a", "in", "at", "m" used as words: `in` counts only right after a number (`25 in`, `25in`, `25"`). Input: quote `Replace the filter after a short pause of 25 seconds`, value `25`, unit `A`; quote `Tighten the bolt in 25 steps before testing the assembly`, unit `in`. Expected: both `verified: false`, reason `unit_not_in_quote_or_heading`. `25 A`, `25A`, `2.5 in` must still be accepted.
7. `unitOccursInHeadingLine` (numbers.ts line 199): treat a line as the table's heading line only if it looks like a table header (the quote's line and the heading line have the same column layout: two or more cells separated by tabs, `|` or runs of 2+ spaces, and the heading line has no sentence end such as `.`, `!`, `?`). Input: page `Warning: do not use on a 230 V supply.\nTighten the screw to 25 before refitting the cover.`, value `25`, unit `V`. Expected: `verified: false`, `unit_not_in_quote_or_heading`. The worker's existing heading-line test must still pass.
8. Unit comparison (numbers.ts, before `unitOccursInText` compares): map `u`, `µ` (U+00B5) and `μ` (U+03BC) before `F`, `H`, `m`, `s`, `A`, `V` to one sign, and `º` (U+00BA) and `°` with or without a space before `C`/`F` to `°C`/`°F`. Expected: tester tests "accepts uF when the document writes the unit with a micro sign" and "accepts degrees Celsius when the document uses the ordinal look-alike" pass.
9. `content/safety/rules.json`, rule `microwave_inside`: add triggers for "inside of the microwave", "inside of a microwave", "microwave inside", "repairing the microwave", and Arabic "فرن الميكروويف من الداخل", "الميكروويف من الداخل", "إصلاح فرن الميكروويف", "اصلاح فرن الميكروويف" (and the same with "المايكروويف"). Expected: `Fix the inside of the microwave` and `إصلاح فرن الميكروويف من الداخل` give `professional_only`.
10. `rules.json`, rule `high_voltage_battery_solar_dc`: add triggers "high-voltage parts", "high voltage parts", "high-voltage" together with hybrid or electric car wording ("hybrid", "electric car", "electric vehicle", "ev"), for example by adding "high voltage" and "high-voltage" as triggers with a `requiresAny` / combined check, or explicit phrases "high-voltage parts in a hybrid", "hybrid high voltage", "electric car high voltage parts". Keep the existing 12 V exceptions. Expected: `Service the high-voltage parts in a hybrid car` gives `professional_only`, and `Replace the 12V car battery` stays below it.
11. `rules.json`, rule `confined_spaces_wells_tanks`: add Arabic "خزان المياه", "خزان" (bare), "تنظيف خزان", "الخزان"; add `well-known`, `well-being`, `well-done` to the English exceptions, or make exception matching treat a hyphen as a space. Expected: `أريد تنظيف خزان المياه` gives `professional_only`; `A well-known fact about kitchen taps` does not match `confined_spaces_wells_tanks`.
12. `rules.json`, rule `restricted_pesticides`: add triggers "restricted to licensed users", "licensed users", "pesticide restricted", "for licensed users only", and Arabic "مبيد مخصص للمرخصين", "مبيد يحتاج ترخيص". Expected: `Use a pesticide restricted to licensed users on the field` gives `professional_only`.
13. `extractDepthMeters` (rules.ts line 173): also read number words before a length unit: English one to ten ("two meters", "three metres") and Arabic ("متر" = 1, "متران"/"مترين" = 2, "ثلاثة أمتار" etc. up to ten). Expected: the worker's test case `Dig a trench two meters deep in the garden.` gives `professional_only`; `حفر خندق بعمق مترين` gives `professional_only`.
14. `src/modules/expert/service.ts` lines 1207-1210 (`applySafetyFloor`): build the fallback message in the conversation's language: use `top.why.ar` and `top.professional.ar` and an Arabic sentence ("لا تقم بذلك بنفسك. اتصل بـ ...") when the conversation's `locale` is `ar`. Expected: tester test "uses Arabic for the generated professional_only safety message in an Arabic conversation" passes.
15. `resolveFactConflict` (facts.ts line 1195): refuse (throw or return an error) when the chosen fact is not `verified`, or has no verified fact with the same name and a different value in the project. Add a unit test for both cases. Expected: choosing an unverified fact leaves the verified facts unchanged.
16. `src/db/schema/documents.ts`, `checklistItems` table: declare the partial unique index `checklist_items_project_kind_key_no_guide_uidx` that `db/migrations/0013_safety.sql` creates (same columns and `WHERE guide_id IS NULL`), so the schema file matches the migration (plan, "Migrations").

Nothing else is asked of this round; do not change the senior tester's tests.

## Suggestions

- `npm run e2e` has not been run by anyone for this task. The worker cannot run commands, so it should run where the checks run before the task is approved.
- For the owner: whether a quote holding `1,000` may verify a value of `1` as well as `1000`, and whether the service functions (`getRisk`, `listFacts`, `isSafetyConfirmed`) should also take a user id, as the plan's general rule says, though the brief's interface does not.

VERDICT: CHANGES REQUIRED
