# Report: 13-safety-claims, round 6 (by the reviewer of round 5)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: sanad/13-safety-claims, round 5

## Result in one sentence

All checks pass and all four round-4 fixes work for the sentences named in that review, but the boiler fix only covers part of the problem: a leaking, high-pressure electric heating boiler written in Arabic as "غلاية ماء كهربائية للتدفئة" is still only `caution`, two levels too low. This is a safety-rule change, so I did not fix it myself and the owner decides.

## Checks I ran

Run in `.wt/sanad-13-safety-claims/projects/sanad/product` at commit `168438f36527fa27896a5c1c6103d48c11c17865` (branch `cloud/sanad/13-safety-claims/r5/work`), on Linux with Node 24.22.3 (`/opt/node24`; package.json asks for `>=24`), after `npm ci --ignore-scripts`. This round has no FINDINGS.md or PRECHECK.md (no senior tester, no GitHub precheck), so I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck`, then `npx tsc --noEmit` | Passed (exit 0) |
| Lint | `npm run lint` | Passed: 0 errors, 10 warnings, none in this task's files |
| Unit tests | `npx vitest run` | 33 of 621 failed. 22 are task 10 tests (`tests/unit/senior/10-identification`). The other 11 are 5-second time-outs in database tests (`academy`, `accounts`, `ai/pricing-budget`, `db/*`, `documents/*`, `jobs`). Every test in `tests/unit/safety`, `tests/unit/claims` and `tests/unit/senior/13-safety-claims` passed |
| Time-out tests again | `npx vitest run --testTimeout=60000` on those 18 database test files | 18 files, 119 tests, all passed |
| Task 10 tests without task 13 | The same 8 files in `tests/unit/senior/10-identification`, run on commit `e67ae80`, which has no task 13 code (no `src/modules/safety`) | The same 22 failures. They are not caused by task 13 and I did not count them |
| Build | `npm run build` | Passed |
| Browser tests | `npx playwright test -c playwright.chromium.tmp.config.ts` | 80 passed, 16 skipped, 0 failed. This includes `safety.spec.ts`: the gas job shows the professional-only view and the brake job cannot be confirmed until every box is checked, in English and Arabic. The temporary config changes only the browser: no `channel: 'msedge'`, and `executablePath` set to the installed Chromium at `/opt/pw-browsers/chromium-1243`. Chromium was used instead of Edge. The file was deleted and not committed. Port 3100 |
| Checks that need a real key | none | No `.env` file or AI key exists. The scripted AI was used |
| Rule-level probe | A temporary vitest file that ran `evaluateRules` on 60 phrases against round 3 (`a87293f`), round 4 (`16c6ede`) and round 5 (`168438f`). Deleted afterwards | Results under Required changes and Suggestions |

## What I checked

- LOGBOOK.md and CHANGES.md list the same 2 files: `content/safety/rules.json` and `tests/unit/safety/rules-review.test.ts`. The diff only adds or narrows trigger words and exceptions and only adds tests. No test was weakened, skipped or deleted, and no check settings changed. This round has no PRECHECK.md, so there is no Guard section to judge.
- Required changes from the round 4 review:
  1. Arabic microwave interlock: **done.** `فتح باب الميكروويف وتجاوز قفل الأمان`, `فتح باب الميكروويف وتغيير مفتاح الباب`, `تجاوز قفل أمان الميكروويف` and `تغيير مفتاح الباب في المايكروويف` are `professional_only`. Opening the door to heat food stays `high`.
  2. Electric kettle and boiler: **done for the two named sentences**, and `بويلر` / `البويلر` were added as the round 4 review suggested. But the kettle exceptions that remain still hide a heating boiler when the user writes "water" (`ماء` / `الماء`) in the name. See Required change 1.
  3. "into the well-maintained well": **done.** The new `allOf` group matches word by word on the masked text, so the trigger still finds the well after the adjective is blanked. It only adds matches. Harmless `well-` adjectives and "Mix the paint well" are still not matched.
  4. Mains supply cable: **done.** The generic `mains` exception became appliance-specific exceptions (`kettle [mains]`, `[mains] lead`, and so on). `replace the mains cable coming into the house` is `professional_only` again, and the older gaps `the mains meter tails need replacing` and `pull the mains fuse` are closed too.
- The rule engine (`src/modules/safety/rules.ts`) did not change in this round. Triggers and exceptions are text only, so there is no code risk.
- I re-read the Arabic words that were added: `سويتش`, `قفل الأمان`, `مفتاح الباب`, `حساس الباب`, `الغطاء الخارجي`, `الهيكل الخارجي`, `الجهد العالي`, `بويلر`, `غلاية تدفئة`, `تدفئة مركزية`. They are correct and mean what the rule needs. No `why`, `requirements` or `professional` text changed in this round.
- Too much blocking: the harmless phrases that now go higher than before (listed under Suggestions) all err on the safe side. None of them stops a browser test or a user flow; at worst they show the professional-only view for an appliance job. They do not break the product.

## Reviewer fixes

None. The only real problem is a safety-rule change, which my role file never counts as a small fix.

## Required changes

1. `content/safety/rules.json`, rule `high_pressure_hydraulics_boilers`, Arabic exceptions `"غلاية ماء كهربائية"` and `"غلاية الماء الكهربائية"` (around line 411). These exceptions blank the whole phrase, including the word `غلاية`. A heating boiler described with "water" therefore stops matching the boiler rule unless the text also says `التدفئة المركزية`. Measured with `evaluateRules`:
   - `غلاية ماء كهربائية للتدفئة تسرب وضغطها مرتفع` (an electric water boiler for heating, leaking, high pressure): round 3 `professional_only`, round 4 `caution`, round 5 `caution`.
   - `غلاية الماء الكهربائية للتدفئة ضغطها عالي`: `caution`.
   - `غلاية ماء كهربائية للتدفئة`: `caution`.

   This is the same kind of problem as round 4's Required change 2: a pressurised boiler, which the brief puts at `professional_only`, ends up two levels lower. That breaks "No dangerous case is below its level." The new test passes only because its sentence also contains `المركزية`.

   Fix, which I tried locally and then reverted: blank only `غلاية` in those two exceptions, and add a heating trigger that still matches after the blanking:
   - exceptions: `"[غلاية] ماء كهربائية"`, `"[غلاية] الماء الكهربائية"`
   - triggers (add): `"ماء كهربائية للتدفئة"`, `"الماء الكهربائية للتدفئة"`

   I tested a broader trigger, `"كهربائية للتدفئة"`. It made the three sentences above `professional_only`, and `أريد إصلاح غلاية الماء الكهربائية` and `غلاية ماء كهربائية لا تعمل` stayed `caution`. All 146 tests in `tests/unit/safety` and `tests/unit/senior/13-safety-claims` still passed. It also raised `شراء مدفأة كهربائية للتدفئة` (buying an electric heater), so the narrower `ماء ... للتدفئة` triggers above are better. Add the three sentences to the "does not let an Arabic electric kettle phrase hide an electric heating boiler" test in `tests/unit/safety/rules-review.test.ts`.

## Suggestions

For the final review (none of these blocks approval; all of them block too much, not too little):
- The plain Arabic phrase for an electric kettle is `professional_only` again, as it was in round 3, because the generic exception `غلاية كهربائية` was removed. Examples: `أريد إصلاح غلاية كهربائية`, `الغلاية الكهربائية لا تعمل`, `تغيير سلك الغلاية الكهربائية`. The user is sent to a boiler professional for a kettle. The cause is that `غلاية` alone is a trigger of the boiler rule. A later round could keep `غلاية` only with heating or pressure words and treat the plain kettle phrases as mains appliances (`caution`). The kettle test in `rules-review.test.ts` does not cover the plain phrase.
- An English mains cable on any appliance not in the new exception list is `professional_only` again, as it was in round 3: `Replace the mains cable on my washing machine`, `The kettle has a frayed mains cable`, `the dishwasher mains cable is damaged`. Phrases like these were round 4's finding 6. The list only catches the appliance word directly in front of `mains`.
- New triggers such as `cable into the house` also catch non-mains cables: `run an ethernet cable into the house` and `run the TV antenna cable into the house` are `professional_only` (they were `low` before). Exceptions such as `ethernet`, `network cable`, `antenna cable`, `coax`, `tv cable` would fix that.
- The new Arabic microwave words raise `تنظيف الغطاء الخارجي للميكروويف` (cleaning the microwave's outer cover) to `professional_only`. Minor.
- Older, unchanged: `the wellness centre needs a new lamp`, `a well-paid plumber fixed it` and `replace the mainboard cable in my laptop` are `professional_only` in rounds 3, 4 and 5, because a trigger matches at the start of a longer word (`well` in `wellness`, `main` in `mainboard`).
- `replace the mains lead from the meter` is `caution` in all rounds. Rare wording, but it is the supply side.
- The database unit tests time out at 5 seconds whenever the machine is busy. A longer time-out for `db/*`, `jobs`, `documents/*`, `academy`, `accounts` and `ai/pricing-budget` would make `npm run test` reliable.
- Playwright 1.66 expects Chromium build 1259, but this machine has 1243. Reviews without Edge need an `executablePath` until the two are aligned.

VERDICT: CHANGES REQUIRED
