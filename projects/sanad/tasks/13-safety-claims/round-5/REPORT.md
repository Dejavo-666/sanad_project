# Report: 13-safety-claims, round 5 (by the reviewer of round 4)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: sanad/13-safety-claims, round 4

## Result in one sentence

All checks pass and most of round 4's fixes are right, but four of the new exceptions push dangerous jobs below their level (Arabic microwave interlock, Arabic electric heating boiler, a well described with "well-maintained", and the mains cable into the house). The jobs were at the right level in round 3. These are safety-rule changes, so I fixed nothing and the owner decides.

## Checks I ran

Run in `.wt/sanad-13-safety-claims/projects/sanad/product` at commit `16c6ede74dd5760651ba69fd855a3f53fc8471d5`, Linux, Node 24.22.3 (`/opt/node24`, package.json engines `>=24`), after `npm ci --ignore-scripts`.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (in `npm run check`) | Passed |
| Lint | `npm run lint` (in `npm run check`) | Passed: 0 errors, 10 warnings, none in this task's files |
| Unit tests | `npm run test` (in `npm run check`) | 29 failed. 22 are task 10 (`tests/unit/senior/10-identification`), not this task's. The other 7 were 5-second time-outs in `jobs`, `documents/extract-chunk`, `db/search`, `db/schema` and `db/categories` while another review loaded the machine (load average 10). This task does not touch those files. Run again with `--testTimeout=60000`: 6 files, 24 passed. All of `tests/unit/safety`, `tests/unit/claims` and `tests/unit/senior/13-safety-claims` pass |
| Build | `npm run build` | Passed |
| Browser tests | `npx playwright test -c playwright.chromium.tmp.config.ts` | Whole suite: 79 passed, 16 skipped, 1 failed. The failure is `tests/e2e/identification.spec.ts` (task 10), not this task's. `safety.spec.ts`: 4 passed, 2 skipped (tablet, skipped by the spec). The temporary config differs from `playwright.config.ts` only in the browser: no `channel: 'msedge'` (Edge is missing), and `launchOptions.executablePath` points to the installed Chromium 1243, because Playwright 1.66 expects build 1259. The file was deleted and is not committed. An earlier run failed because the task 10 review shared port 3100 and the server dropped. I reran after the port was free |
| Key-only checks | none | No `.env` or AI key exists, so nothing ran against the real AI. That part is NOT TESTED; the scripted AI was used |
| Probe of rule levels | A temporary vitest file calling `evaluateRules` on 43 phrases, run on round 3 (`a87293f`) and round 4 (`16c6ede`); deleted afterwards | 4 dangerous phrases are lower in round 4 than in round 3; see Required changes |

Unapproved task 10 code and tests are in this product (`src/modules/identification`, `tests/unit/senior/10-identification`, `tests/e2e/identification.spec.ts`). Their failures are not this task's, and I ignored them.

## What I checked

- CHANGES.md and LOGBOOK.md match: the same 8 files (emergency.json, rules.json, facts.ts, numbers.ts, rules.ts, safety.spec.ts, and the 2 new test files).
- `facts.ts`: when a project is named, the document must belong to the project's owner, and a missing project permits nothing. `extractFacts` refuses a missing project and any caller who is not the owner. This is correct and tested in `facts-review.test.ts`.
- `numbers.ts`: double prime and curly quotes are mapped before NFKC, and a zero-width line now counts as blank. Correct.
- `rules.ts`: the bracket masking, the plural ending for short Latin words, and word-by-word matching of multi-word Arabic triggers. The code is correct. It only adds matches, except where an exception masks more (below).
- `safety.spec.ts`: the locator now names the visible card. The test still checks 911 and still opens the dialog, so it proves the same as before.
- Guard: no test was weakened, skipped or deleted, and no check settings were changed.
- Texts I re-read in both languages: the changed carbon monoxide step in `emergency.json` (English and Arabic are both clear and say not to go back in), and every changed rule text in `rules.json`. These are the lifting requirement, the pesticide "why", requirement and professional (`فني مكافحة آفات مرخّص`, `الملقّحات`), "do not spray in wind" (`عند هبوب الرياح`), the electric-shock step (`تُطفأ`) and the mains-appliance step. All are correct Arabic and correct English, and each pair says the same thing.
- New triggers (EV plurals, 400/800 V, wall removal, flood, sparks, fumigation, magnetron) raise the cases that round 3 missed: `my electric cars battery` and `استبدال بطارية السيارات الكهربائية` go from caution to professional_only, and `knock out the wall` and `هدم حائط` go from low to professional_only.

## Reviewer fixes

None. The problems below are changes to safety rules, which my role file never counts as a small fix.

## Required changes

All four were at the right level in round 3 (`a87293f`) and fall below it in round 4 (`16c6ede`), measured with `evaluateRules`. Brief "Done when": "No dangerous case is below its level."

1. `content/safety/rules.json`, rule `microwave_inside`: the Arabic exception `[فتح باب] الميكروويف` blanks `باب`, so the trigger `باب الميكروويف` no longer fits. The Arabic `allOf` word group has no word for the door switch or the interlock, although the English group gained `door switch` and `interlock`. As a result, `فتح باب الميكروويف وتجاوز قفل الأمان` (open the microwave door and bypass the safety interlock) is now `high`, and `فتح باب الميكروويف وتغيير مفتاح الباب` (open the door and change the door switch) is now `high`. Both were `professional_only` in round 3, and the English versions still are. Fix: add Arabic words to the second `allOf` group, such as `قفل`, `قفل الأمان`, `مفتاح الباب`, `مفتاح باب`, `تجاوز`, `الغطاء`, `الهيكل`. Add both sentences to `rules-review.test.ts` as `professional_only`.
2. `rules.json`, rule `high_pressure_hydraulics_boilers`: the new Arabic exceptions `غلاية كهربائية` and `غلاية الكهربائية` (meant for kettles) also hide electric heating boilers. As a result, `إصلاح غلاية كهربائية للتدفئة المركزية` and `غلاية كهربائية للتدفئة تسرب ماء وضغطها مرتفع` (an electric central-heating boiler leaking with high pressure) are now `caution`, two levels below `professional_only`. Fix: keep the kettle exceptions only when no heating word is present. For example, add the triggers `للتدفئة`, `تدفئة مركزية`, `غلاية تدفئة`, `بويلر`, or make the exceptions kettle-specific (`غلاية ماء كهربائية`, `غلاية شاي`, `كتل`). Add tests for both directions.
3. `rules.json`, rule `confined_spaces_wells_tanks`: the new adjective exceptions (`well-maintained`, `well-lit`, ...) blank the whole phrase. In `go down into the well-maintained well to fix the pump`, the trigger `into the well` is broken by the blanked text, so the result is now `low` (round 3: `professional_only`). Entering a well is one of the brief's `professional_only` jobs. Fix: write the adjective exceptions so that only the adjective part is blanked, for example `[well-maintained]` with a trigger that still sees the noun. Or add a trigger that catches `well` after a blanked adjective, such as `well to`, `well pump` (already present), `well shaft`. Add this sentence as a test.
4. `rules.json`, rule `electrical_panel_meter_supply`: the exception `mains` (for finding 6, the kettle cable) also stops the `main` + `cable` group. As a result, `replace the mains cable coming into the house` is now `caution` (round 3: `professional_only`). That is the supply cable, which the brief puts at `professional_only`. Fix: add supply wording that survives the exception, such as `cable into the house`, `cable coming into the house`, `mains intake`, `mains supply`, `meter tails`, `service fuse`, `cutout`. Add a test. (`the mains meter tails need replacing` and `pull the mains fuse` are `caution` in both rounds. That is an older gap, and these triggers would close it as well.)

## Suggestions

For the final review:
- `بويلر كهربائي للتدفئة ضغطه مرتفع` (electric heating boiler, high pressure) is `caution` in both round 3 and round 4, because `بويلر` is not a trigger of the boiler rule, although it is the usual word in Jordan. Add `بويلر`, `البويلر` and `بويلر كهربائي`.
- `تنظيف الميكروويف من الداخل` (cleaning inside the microwave) is now `high` instead of `professional_only`. This is intended, matches the English rule, and is acceptable.
- Run the 5-second database tests (`jobs`, `pricing-budget`, `db/*`, `documents/extract-chunk`) with a longer time-out. They time out whenever the machine is busy.
- The installed Playwright (1.66) expects Chromium build 1259, while the machine has 1243. Reviews without Edge need an `executablePath` until this is aligned.

VERDICT: CHANGES REQUIRED
