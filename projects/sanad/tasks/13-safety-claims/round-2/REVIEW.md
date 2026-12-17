# Review: sanad/13-safety-claims, round 2

## Result in one sentence

All 16 required changes from round 1 are done and typecheck, lint, the worker's and round 1 tests, and the build now pass; the only failures are the senior tester's 15 new round 2 tests, and all 15 show real problems (7 safety wordings still below `professional_only`, 2 harmless phrases raised to `professional_only`, 4 fact-check gaps and a foreign document id kept on a rejected fact), so the work goes back to the worker once more.

## Checks I ran

The results of record come from PRECHECK.md (GitHub Linux runner). I changed no code and ran no check again.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Passed (PRECHECK) |
| Lint | `npm run lint` | Passed (PRECHECK) |
| Unit tests | `npm run test` | FAILED (PRECHECK): 15 failed, 428 passed. All 15 are in the tester's new files `rules-round2.test.ts` (9) and `facts-round2.test.ts` (6); every earlier test passes, the tester's round 1 tests included |
| Build | `npm run build` | Passed (PRECHECK) |
| Browser tests | `npm run e2e` | Not run by PRECHECK, the worker or me; still unverified |
| Guard (changes that weaken checks) | `wf.sh guard`, round 2 diff | Nothing flagged: no change to check commands or settings, no deleted test, no new `.only`/`.skip`/`eslint-disable`/`@ts-ignore` |

The worker ran `wf-check` once; it passed before the tester added its tests, which matches GitHub's result.

## How I judged the findings and failing tests

The tester predicted 15 failures from reading the code and all 15 failed exactly as predicted. I checked each against the brief and the code:

- Findings 1 to 7 (wordings below `professional_only`): real. Brief step 1 lists high-voltage parts of electric and hybrid cars, the main supply cable, new circuits and fixed wiring, restricted pesticides and the inside of microwaves as `professional_only`. The cause is the same in all seven: `findTriggerMatches` (`rules.ts` line 144) only matches whole trigger phrases word for word, so every new wording needs its own phrase. Item 1 below fixes the cause, not only these seven sentences.
- Finding 8 (`خزانة`, wardrobe, matched as a tank): real. Triggers match at word starts, so the new bare trigger `خزان` matches `خزانة`. Brief step 2 requires such silly matches to be excepted per rule.
- Finding 9 (the adverb "well"): real. The bare trigger `well` matches "Mix the paint well"; the exceptions list only covers a few fixed phrases.
- Finding 10 (`-12` taken from `10–12 °C`): real. `normalizeForComparison` (`numbers.ts` line 41) turns every dash and the minus sign into `-`, and `extractNumericTokens` (line 95) then reads `-12` from the range. A wrong sign on a temperature is a wrong fact.
- Finding 11 (unit from another table across a blank line): real. `unitOccursInHeadingLine` searches up to ten non-empty lines above (line 341) and skips blank lines; brief step 7 allows only the same table's heading line.
- Findings 12 and 13 (curly apostrophe and curly inch mark): real but low. A true quote is refused, which is the safe direction, but the project's edge-case list asks for curly and straight quotes to be treated the same.
- Finding 14 (foreign document id kept on a short quote): real. `verifyFact` checks `quote_too_short` first (`facts.ts` lines 344-349) and returns `documentId: fact.documentId` before the allowed-document and owner checks. Round 1 required change 5 asked for `documentId: null` and `page: null` on any fact whose document is not allowed or not owned. `listFacts` hides it, but the stored row must not point to another user's document either.

Tester questions: item 14 needs the full fix (the stored row is null), not only the hidden view. A table caption like `Table 4. ...` may stay accepted as it is now; nothing here asks to change it. The `1,000` and user-id questions stay with the owner (Suggestions).

## Required changes

1. `src/modules/safety/rules.ts` and `content/safety/rules.json`: add an optional `allOf` field to a rule: a list of word groups, each with `en` and `ar` lists. The rule also matches when every group has at least one word found in the text, anywhere, with the same normalisation, word-start matching, Arabic attached prefixes (`ال`, `لل`, `وال` and the rest of `ARABIC_ATTACHED_PREFIXES`) and exceptions as triggers. In a group entry of two or more words, each word may carry its own Arabic attached prefix, so `جهد عالي` also matches `الجهد العالي`. Words of three letters or fewer (`ev`, `hv`) match only as whole words, so `ev` never matches "every". Add the type to `SafetyRule` and keep the existing `triggers` working. Then use it:
   - `high_voltage_battery_solar_dc`: group A `high-voltage`, `high voltage`, `hv`, `400v`, `800v`, `جهد عالي`, `فولتية عالية`; group B `hybrid`, `electric car`, `electric vehicle`, `ev`, `هجين`, `هجينة`, `سيارة كهربائية`. Keep the 12 V exceptions.
   - `electrical_panel_meter_supply`: group A `cable`, `كابل`, `كيبل`; group B `main`, `incoming`, `رئيسي`, `تغذية`. Leave out `supply` and `mains`: a laptop's power supply cable or a kettle's mains cable is not the building's supply cable.
   - `restricted_pesticides`: group A `pesticide`, `insecticide`, `herbicide`, `مبيد`, `مبيدات`; group B `licence`, `license`, `licensed`, `restricted`, `ترخيص`, `رخصة`, `مرخص`, `للمرخصين`.
   - `new_circuits_fixed_wiring`: group A `socket`, `outlet`, `مقبس`, `بريزة`; group B `add`, `adding`, `extra`, `additional`, `إضافة`, `اضافة`, `إضافي`, `تمديد`. Also add the Arabic trigger `مقبس جديد` (English `new socket` is already there). Do not use a bare "new": replacing an existing socket with a new one stays `high` (`replace_socket_switch`).
   - `microwave_inside`: group A `microwave`, `ميكروويف`, `مايكروويف`; group B `repair`, `repairing`, `fix`, `fixing`, `inside`, `إصلاح`, `اصلاح`, `تصليح`, `داخل`. Leave out "open": opening the door to heat food is not repair.
   Expected: tests 1 to 7 in `rules-round2.test.ts` give `professional_only`; `Replace the 12V car battery`, `Replace an existing socket with a new one on an isolated circuit` and `Clean the outside of the microwave` stay below `professional_only`; every existing safety test still passes.
2. `rules.json`, rule `confined_spaces_wells_tanks`: add `خزانة`, `خزانه`, `خزائن` and `خزانة الملابس` to the Arabic exceptions (check that `خزانات المياه` still matches). Remove the bare English trigger `well` and rely on the phrases that already exist plus `the well`, `a well`, `into the well`, `down the well`, `well shaft`, `borehole`. Expected: `أريد تنظيف خزانة الملابس في الغرفة` and `Mix the paint well and let it dry` do not match `confined_spaces_wells_tanks`; `Clean the water well`, `I need to go down the well` and `أريد تنظيف خزان المياه` still give `professional_only`.
3. `src/modules/claims/numbers.ts`, `extractNumericTokens` (line 93): a `-` that comes right after a digit (with or without spaces, as in `10–12` or `10 - 12`) is a range dash, not a minus sign: read `10` and `12`. A minus sign counts only when no number comes right before it. Expected: tester test "refuses a negative value that only appears as the second bound of a range" passes, and a quote holding `-12 °C` on its own still verifies `-12`.
4. `unitOccursInHeadingLine` (`numbers.ts` line 296): stop the search at the first blank line above the quote; a heading line in another block does not count. Expected: tester test "does not take the unit from an earlier table separated by a blank line" passes, and the existing `Table 4 ... (V)` heading test still passes.
5. `normalizeForComparison` (`numbers.ts` line 25), and the unit text normalisation: map `‘ ’ ‚ ‛ ′` to `'` and `“ ” „ ‟ ″` to `"`, so the curly forms equal the straight ones; the inch check then accepts `"` after a number. Expected: tester tests "accepts a curly apostrophe ..." and "accepts the inch unit when the quote uses a curly inch mark" pass.
6. `verifyFact` (`src/modules/claims/facts.ts` lines 340-370): check the allowed-document list and the document's owner first, before the quote length and every other check. Whatever the reason a fact fails, return `documentId: null` unless the document is in the allowed list and owned by the project's user; `extractFacts` then stores `page: null` with it, as it already does for `document_not_allowed`. Expected: tester tests "does not return another user document id for a quote that is too short" and "does not store a foreign document link or page for a short quote" pass.

Do not change the senior tester's tests; all 15 expectations are right. Run `wf-check` after your last change and copy its result lines into REPORT.md.

## Suggestions

- `npm run e2e` has still not been run by anyone for this task. It needs a machine with the browsers installed; it should run before approval.
- For the owner (unchanged from round 1): whether a quote holding `1,000` may verify a value of `1` as well as `1000`, and whether the service functions (`getRisk`, `listFacts`, `isSafetyConfirmed`) should also take a user id, as the plan's general rule says, though the brief's interface does not.

VERDICT: CHANGES REQUIRED
