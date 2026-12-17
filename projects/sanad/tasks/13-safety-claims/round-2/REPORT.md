# Report: sanad/13-safety-claims, round 2

## Summary

I fixed all 16 required changes from the round 1 review. The safety rules now export the level helpers and handle the missing trigger wording and trench depths written as words, fact verification checks units and heading lines properly, AI calls use the provided test database, cross-user document links are hidden, conflicts cannot be resolved with unverified facts, and the schema now declares the partial unique index from the migration. The final `wf-check` passed typecheck, lint, unit tests and build.

## Steps

1. **Exported `maxRiskLevel` and `riskLevelRank` from `rules.ts` (required change 1).** Re-exported both helpers from `./types` while keeping the local import. Result: the public export test and build resolve the helpers.
2. **Made extracted fact document id lists readonly (required change 2).** Changed `ExtractFactsArgs.allowedDocumentIds` and the local variable in `parseExtractFactsArguments` to `readonly string[] | undefined`. Result: the three TS2322 errors are gone and typecheck passes.
3. **Used `createAi({ db })` when a database is provided (required change 3).** Updated `assessRisk` in `safety/service.ts` and `extractFacts` in `claims/facts.ts` to use `createAi({ db })` when `opts.db` is supplied, and `getAi()` otherwise. Result: AI answers and AI call logs use the test database, so safety AI-level tests and fact extraction tests work.
4. **Corrected the broken-line quote test (required change 4).** Changed the test quote in `tests/unit/claims/facts.test.ts` to `'Tightening the drain pump screw to 25 Nm before use.'`. Result: the test matches the page text after joining the line-end hyphen.
5. **Stopped linking rejected or foreign documents and filtered document joins by owner (required change 5).** `verifyFact` now returns `documentId: null` for `document_not_allowed`; `extractFacts` stores `page: null` when there is no verified owned document id; `listFacts` joins `documents` only when `ownerId` matches the project owner and hides document metadata otherwise. Result: another user's document id and title never appear on an extracted fact.
6. **Tightened `unitOccursInText` (required change 6).** Letter-only units now match as whole tokens, one-letter units (`A`, `V`, `W`, `m`, `g`) are case-sensitive, ambiguous word units (`a`, `in`, `at`, `m`) are rejected when used as ordinary words, and `in` is accepted only after a number or as the inch symbol. `25 A`, `25A` and `2.5 in` still match. Result: the `A` and `in` false-positive tests pass.
7. **Tightened table heading detection (required change 7).** `unitOccursInHeadingLine` no longer accepts any immediately preceding line. It accepts a previous line with a matching table column layout (2+ cells separated by tabs, `|` or 2+ spaces) and no sentence-ending punctuation, or an explicit heading line immediately above, while keeping the existing `Table 4 ... (V)` test working. Result: the ordinary previous sentence with `230 V` is rejected.
8. **Normalised unit look-alikes (required change 8).** Before/after NFKC I map `u`, `µ` and `μ` before unit letters to `u`, and map `º` and `°` to `°` so spaced and unspaced forms match. Result: `uF` vs `µF` and `°C` vs `º C` tests pass.
9. **Added microwave-inside triggers (required change 9).** Added English triggers for "inside of the microwave", "inside of a microwave", "microwave inside", "repairing the microwave", and Arabic triggers for the microwave-inside/repair phrases including the "المايكروويف" spellings. Result: both microwave-inside tests return `professional_only`.
10. **Added high-voltage hybrid/electric triggers (required change 10).** Added explicit English phrases including "high-voltage parts", "high-voltage parts in a hybrid", hybrid/electric/EV high-voltage combinations, and Arabic high-voltage vehicle phrases, keeping the 12 V exceptions. Result: the hybrid high-voltage test returns `professional_only` and the 12 V battery stays below it.
11. **Added confined-space Arabic triggers and hyphenated exceptions (required change 11).** Added "خزان المياه", "الخزان", bare "خزان", "تنظيف خزان", "تنظيف خزان المياه", and added `well-known`, `well-being`, `well-done` to the exceptions. Result: Arabic water-tank cleaning is `professional_only` and `well-known` no longer matches confined spaces.
12. **Added restricted-pesticide triggers (required change 12).** Added the English licensed-user phrases and Arabic licensed-pesticide phrases suggested in the review. Result: the restricted-pesticide test returns `professional_only`.
13. **Read number words in trench depths (required change 13).** Extended `extractDepthMeters` to read English one-to-ten before length units, Arabic dual forms `متران`/`مترين` as two metres, Arabic word numbers up to ten, and standalone Arabic metre forms as one metre, using the existing unit conversions and Arabic prefix handling. Result: `two meters` and `مترين` trenches become `professional_only`.
14. **Localised the generated professional-only expert message (required change 14).** `applySafetyFloor` now takes the conversation locale and builds an Arabic safety message from `why.ar` and `professional.ar` in Arabic conversations, with English fallback only for English. Result: the Arabic conversation test receives an Arabic message.
15. **Refused invalid conflict resolutions and added unit tests (required change 15).** `resolveFactConflict` now throws `bad_request` when the chosen fact is not verified or when there is no verified conflicting fact with the same name and a different value. Added two unit tests to `tests/unit/claims/facts.test.ts` for both cases. Result: invalid resolutions leave facts unchanged.
16. **Declared the partial unique index in the Drizzle schema (required change 16).** Added `checklist_items_project_kind_key_no_guide_uidx` on `(project_id, kind, item_key) WHERE guide_id IS NULL` in `src/db/schema/documents.ts`, matching `db/migrations/0013_safety.sql`. Result: schema and migration agree.

## Checks

Command run: `wf-check`

Result lines from the last run:

```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED
```

All failures are fixed; no failures remain in the last `wf-check`.

## Anything unfinished, uncertain, or different from the brief

- `npm run e2e` was not run because this run may only run `wf-check`; the browser test should be run where the checks run.
- I did not change any senior tester tests.
- For `high_voltage_battery_solar_dc`, I used explicit trigger phrases (including "high-voltage parts" and hybrid/electric combinations) rather than adding a new `requiresAny` schema field, as the review allowed.
- The owner questions about `1,000` matching `1` and whether service functions should also take a user id were not changed because they were listed as suggestions for the owner.

## Review required changes

1. Exported `maxRiskLevel` and `riskLevelRank` from `src/modules/safety/rules.ts` — done.
2. Changed fact extraction allowed document id types to `readonly string[] | undefined` in `src/modules/claims/facts.ts` — done.
3. Used `createAi({ db })` when `opts.db` is given in `safety/service.ts` and `claims/facts.ts` — done.
4. Changed the broken-line quote in `tests/unit/claims/facts.test.ts` to `Tightening ...` — done.
5. Cleared document id/page for disallowed or unowned documents and joined `documents` by owner in `listFacts` — done.
6. Made `unitOccursInText` whole-token, case-sensitive for one-letter units, and reject ambiguous English word units; kept `25 A`, `25A`, `2.5 in` — done.
7. Required a real table heading layout or explicit heading with no sentence end in `unitOccursInHeadingLine` — done.
8. Normalised `u`/`µ`/`μ` and `º`/`°` unit look-alikes — done.
9. Added microwave-inside triggers in English and Arabic — done.
10. Added high-voltage hybrid/electric car triggers while keeping 12 V exceptions — done.
11. Added Arabic water-tank triggers and hyphenated well-known exceptions — done.
12. Added restricted-pesticide licensed-user triggers in English and Arabic — done.
13. Added English and Arabic number words to `extractDepthMeters` — done.
14. Built the Arabic fallback safety message in `applySafetyFloor` for Arabic conversations — done.
15. Made `resolveFactConflict` refuse unverified chosen facts and cases with no verified conflicting fact, with two unit tests — done.
16. Declared the partial unique index on `checklist_items` in `src/db/schema/documents.ts` — done.
