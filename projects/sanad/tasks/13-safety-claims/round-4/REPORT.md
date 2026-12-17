# Report: 13-safety-claims, round 4 (by the reviewer of round 3)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: sanad/13-safety-claims, round 3

## Result in one sentence

All 14 senior tester findings were real; as this is the task's one final review, I fixed them and the further problems I found myself (rules, facts ownership, safety texts and a wrong browser-test locator), and every check of this task now passes.

## Checks I ran

Run on the fixed work in `.wt/sanad-13-safety-claims/projects/sanad/product`, Linux, Node 24.22.3 (package.json asks for Node 24 or later). `node_modules` was already installed.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Passed (run again after the last change) |
| Lint | `npm run lint` | Passed: 0 errors, 10 warnings, none in this task's files (accounts, home slots, project header) |
| Unit tests | `npm run test` (inside `npm run check`) | 588 passed, 25 failed of 613. Every test of this task passes: `tests/unit/safety`, `tests/unit/claims`, `tests/unit/senior/13-safety-claims` (all 36 round 3 tester tests included). The 25 failures are not this task's: 22 in `tests/unit/senior/10-identification` (task 10, the same 22 as in PRECHECK), and 3 time-outs at 5 s in `tests/unit/ai/pricing-budget.test.ts` (2) and `tests/unit/jobs/jobs.test.ts` (1) while the 4-core machine was busy; both files pass when run again (`npx vitest run tests/unit/ai/pricing-budget.test.ts tests/unit/jobs/jobs.test.ts`: 10 passed), this task does not touch them, and they passed on GitHub |
| Build | `npm run build` | Passed |
| Browser tests | `npx playwright test -c playwright.chromium.tmp.config.ts` (same as `playwright.config.ts`, but local Chromium instead of Edge, which is not installed here) | Whole suite: 73 passed, 16 skipped, 7 failed. 4 of the failures were this task's safety test (fixed, see Reviewer fix 12); after the fix `tests/e2e/safety.spec.ts` gives 4 passed and 2 skipped (tablet, skipped by the spec). The other 3 are in `tests/e2e/identification.spec.ts` (task 10: upload input never appears, 30 s time-out); not this task's, left alone |
| Guard | PRECHECK.md "Guard" section | Nothing flagged. My fixes add tests and change one locator; no test was weakened, skipped or deleted |

Unapproved task 10 code and tests are in the product (`src/modules/identification`, `tests/unit/senior/10-identification`, `tests/e2e/identification.spec.ts`). Their failures belong to task 10; I left them as they are.

## How I judged the findings

All 14 findings in FINDINGS.md are real and all tester expectations are right; I changed none of the tester's tests.

- Findings 1 to 3 (plural `electric cars`, Arabic plural `السيارات الكهربائية`, spaced `400 V`): real gaps below `professional_only`.
- Findings 6 to 11 (kettle mains cable, open microwave door, microwave-safe bowl in English and Arabic, "well-written", `خزانتي`): real silly matches; brief step 2 asks for per-rule exceptions.
- Findings 12 to 14 (zero-width blank line, double prime `″`): real; round 2 required changes 4 and 5 were not complete.
- Findings 4 and 5 (document of user B accepted into user A's project): real and the most serious claims problem. Tester question answered: the project decides. When a project is named, the document must belong to that project's owner, and `extractFacts` refuses a caller who is not the project's owner.
- Tester question on short quotes keeping `documentId`: allowed only for an allowed document owned by the project's owner, as now.

Round 2 required changes 1 to 6: all made by the worker in round 3, and items 4, 5 and 6 completed by my fixes 7 to 9. LOGBOOK.md matches what git recorded for round 3 (types, rules, rules.json, numbers, facts).

Safety texts: I read every rule in `rules.json` (all 39 rules: level, `why`, requirements and professional, English and Arabic) and all of `emergency.json` (sources, Jordan 911, the 27 EU members on 112, UK 999 and 112, US and Canada 911, the fallback "Call your local emergency number", and the six first-action lists in both languages). Every `professional_only` and `high` item of brief step 1 has its rule at the right level. The wrong or unclear texts I found are fixed below (fixes 10 and 11).

## Reviewer fixes

1. `content/safety/rules.json`, `high_voltage_battery_solar_dc`; `src/modules/safety/rules.ts` `tokenContainsWord`: short words such as `car` and `ev` matched only as whole words, so `electric cars` and `EVs` were missed (finding 1). Short Latin words now also take the plural ending `s`/`es`; the groups gained `400 v`, `800 v`, `400 volt`, `battery`, `phev`, `bev`, Arabic `سيارات كهربائية`, `مركبة كهربائية`, `سيارتي الكهربائية`, `400 فولت` and more, plus triggers for a 400 V or 800 V battery without a car word. The `car battery` exception was removed (it hid `hybrid car battery`); the 12 V exceptions stay.
2. `src/modules/safety/rules.ts` `evaluateRules`: a multi-word Arabic trigger only matched when the later words had no article, so `بالمنشار الجنزيري` and `السيارات الكهربائية` were missed (finding 2). Multi-word Arabic triggers now also match word by word with attached prefixes; this only adds matches.
3. `rules.json`, `electrical_panel_meter_supply`: `main` matched `mains` (finding 6). `mains`, `mainly`, `maint` are now exceptions; triggers `cable from the street`, `cable from the pole`, `service drop`, `service head`, `فتح عداد` were added so the real supply cable is still `professional_only`.
4. `rules.ts` `maskExceptions` and `rules.json`, `microwave_inside`: an exception blanked its whole phrase, so `open the microwave door` hid the word "microwave" and `Open the microwave door switch` or `...door interlock and bypass it` fell to `high`. A part of an exception in square brackets is now the only part blanked (`[open] the microwave door`). Opening the door or cleaning inside stays `high` (findings 7 to 9); a door switch, interlock, capacitor or removed cover is `professional_only`. Added exceptions for microwave-safe and microwaveable forms in both languages and triggers for `magnetron`, `فك الميكروويف`, removing the cover.
5. `rules.json`, `confined_spaces_wells_tanks`: "well-written" and similar adjectives, and the Arabic possessive `خزانتي`, matched wells and tanks (findings 10 and 11). Added the `well-...` adjective exceptions and `خزانت`; real wells and `خزان المياه` still match.
6. `rules.json`, other gaps found while reading: wall removal wording (`knock out the wall`, `إزالة حائط`, `هدم حائط`, `كسر جدار`), flooding and sparks (`flood`, `فيضان`, `الماء يغمر`, `sparking`, `شرار`), restricted fumigation (`التبخير بالغاز`), and false matches on `gastric`, Arabic soft drinks, electric kettles as boilers, and floodlights.
7. `src/modules/claims/numbers.ts`: NFKC splits `″` into two primes before the quote mapping ran, so the inch mark failed (findings 13 and 14). Curly double quotes and `″` are now mapped to `"` before NFKC, also for unit text.
8. `numbers.ts` `unitOccursInHeadingLine`: a line holding only a zero-width or non-breaking space did not count as blank (finding 12). The normalised line is now checked.
9. `src/modules/claims/facts.ts` `verifyFact` and `extractFacts`: the document owner was compared only with the caller's `userId` (findings 4 and 5). When a project is named, the document must belong to that project's owner, and a named project that does not exist permits nothing; `extractFacts` returns nothing when the project is missing or the caller is not its owner, and searches documents as the project's owner.
10. `content/safety/emergency.json`, carbon monoxide step 4 (both languages): "turn off appliances ... when you are outside" could send people back in. Now: only if it can be done quickly on the way out, and do not go back in until the building is checked.
11. `rules.json` texts: Arabic lifting requirement repeated "حبالاً" twice; Arabic pesticide texts used "مستخدم" (user) for the licensed applicator and "المتلقيحات" (not a word); "do not spray in the air" was wrong for "in wind"; the English mains-appliance step said "if the cord, plug, smoke or a burning smell is damaged"; Arabic electric-shock step had a gender error ("يُطفأ الكهرباء"). All corrected.
12. `tests/e2e/safety.spec.ts` line 66: `#project-safety` `emergency-box` matched two elements (the visible card and the Stop button's closed dialog), so the safety browser test failed in strict mode on phone and desktop. The locator now names `safety-emergency-card`; the test still checks the visible box shows 911 and still opens the dialog.

New tests for these fixes: `tests/unit/safety/rules-review.test.ts` (every trigger of every rule matches on its own; EV, 400/800 V, Arabic prefixes, wall, flood, spark, microwave door and cleaning cases, harmless phrases, real gas, well and boiler jobs) and `tests/unit/claims/facts-review.test.ts` (double prime, zero-width blank line, foreign document with only the project named, owner document with another caller, missing project, extraction by a non-owner and by the owner).

Reviewer fix commit: 16c6ede74dd5760651ba69fd855a3f53fc8471d5

## Required changes

None

## Suggestions

- For the owner (unchanged): whether a quote with `1,000` may verify a value of `1` as well as `1000` (it does now, because decimal comma and point are treated alike).
- The Arabic trigger `باب الميكروويف` makes any sentence about the microwave door, for example cleaning it, `professional_only`. Safe, but stricter than needed.
- The safety browser test skips the tablet size; running it there too would cost little.
- Run the 5-second database tests (`pricing-budget`, `jobs`) with a longer time-out, as they time out on a busy machine.

VERDICT: APPROVED
