# Report: 13-safety-claims, round 7 (by the reviewer of round 6)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: sanad/13-safety-claims, round 6

## Result in one sentence

The round 5 required change was carried out exactly and every check passes, but the fix only works when the word `للتدفئة` comes straight after "electric water", so an electric heating boiler described in other ordinary words, such as `غلاية ماء كهربائية لتدفئة المنزل` (an electric water boiler for heating the house), is still only `caution`, two levels below the brief's `professional_only` for boilers.

## Checks I ran

Run in `.wt/sanad-13-safety-claims/projects/sanad/product` at commit `2e68f10c958edb7f8f2005cd21063a79f9b07d43` (branch `cloud/sanad/13-safety-claims/r6/work`), on Linux with Node 24.24.0 (package.json asks for `>=24`; this machine had Node 22, so I downloaded Node 24 from nodejs.org and checked its SHA-256), after `npm ci --ignore-scripts`. This round has no FINDINGS.md or PRECHECK.md (no senior tester, no GitHub precheck), so I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Passed (exit 0) |
| Lint | `npm run lint` | Passed: 0 errors, 10 warnings, none in this task's files |
| Unit tests | `npx vitest run --maxWorkers=2` | 22 of 621 failed, all in `tests/unit/senior/10-identification` (3 files). Every other test passed, including all of `tests/unit/safety`, `tests/unit/claims` and `tests/unit/senior/13-safety-claims`. No database time-outs this time |
| Task 10 tests without task 13 | `npx vitest run --maxWorkers=2 tests/unit/senior/10-identification` on commit `e67ae80`, which has no task 13 code (no `src/modules/safety`) | The same 22 failures. They are not caused by task 13 and I did not count them |
| Build | `npm run build` | Passed |
| Browser test | `npx playwright test -c playwright.chromium.tmp.config.ts tests/e2e/safety.spec.ts` | 4 passed, 2 skipped (the tablet size, skipped by the spec itself since earlier rounds), 0 failed. The gas job shows the professional-only view and the brake job cannot be confirmed until every box is checked, in English and Arabic. The temporary config changes only the browser: `channel` removed and `executablePath` set to the installed Chromium `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. Chromium was used instead of Edge. Port 3100. The file was deleted and not committed |
| Checks that need a real key | none | No `.env` file or AI key exists. The scripted AI was used |
| Rule-level probe | A temporary vitest file that ran `evaluateRules` on 39 phrases against round 3 (`a87293f`), round 3 after the supervisor fix (`16c6ede`), round 5 (`168438f`) and round 6 (`2e68f10`). Deleted afterwards | Results under Required changes and Suggestions |
| Trial of the fix in Required change 1 | The `allOf` block below added to the boiler rule, then `npx vitest run tests/unit/safety tests/unit/senior/13-safety-claims tests/unit/claims` and the probe. Reverted afterwards | 17 files, 293 tests, all passed. Results under Required change 1 |

## What I checked

- LOGBOOK.md and CHANGES.md list the same 2 files: `content/safety/rules.json` and `tests/unit/safety/rules-review.test.ts`. `git diff 168438f 2e68f10` shows exactly the diff in CHANGES.md: 8 lines added, 2 changed. No test was weakened, skipped or deleted, and no check settings changed. There is no PRECHECK.md, so there is no Guard section to judge.
- The round 5 required change: **done as written.** The two exceptions are now `"[غلاية] ماء كهربائية"` and `"[غلاية] الماء الكهربائية"`, so only the word `غلاية` is blanked, and the triggers `"ماء كهربائية للتدفئة"` and `"الماء الكهربائية للتدفئة"` were added. The engine's bracket handling (`parseException` and `maskExceptions` in `src/modules/safety/rules.ts`) blanks only the bracketed word and only where the whole phrase occurs, so this works as intended. All three sentences named in the round 5 review are now `professional_only` and are in the test, together with a fourth one. Spelling variants also work: `للتدفئه`, `كهربائيه`, and a leading `و` (`وغلاية ماء كهربائية للتدفئة`).
- Kettles stay below: `أريد إصلاح غلاية الماء الكهربائية`, `غلاية ماء كهربائية لا تعمل`, `غلاية الماء الكهربائية لا تسخن`, `تغيير سلك غلاية الماء الكهربائية`, `غلاية ماء كهربائية للمطبخ`, `غلاية كهربائية للشاي لا تعمل`, `غلاية الشاي لا تعمل` and `Fix the electric kettle` are all `caution`, as in round 5.
- Nothing else regressed: every phrase in my probe that was not about "electric water" plus heating has the same level in round 5 and round 6. The only phrases that went up are the boiler sentences and two that err on the safe side (see Suggestions).
- The Arabic in the new triggers and tests is correct and means what the tests say.
- The rule engine did not change in this round. The change is text only.

## Reviewer fixes

None. The remaining problem is a safety rule, which my role file never counts as a small fix.

## Required changes

1. `content/safety/rules.json`, rule `high_pressure_hydraulics_boilers` (around lines 400 to 415). The kettle exceptions `"[غلاية] ماء كهربائية"` and `"[غلاية] الماء الكهربائية"` still blank the only boiler word whenever a user writes "electric water", and the new triggers bring it back only when `للتدفئة` comes straight after. Any other way of saying "for heating" or "high pressure" leaves the heating boiler at `caution`. Measured with `evaluateRules` on round 6:
   - `غلاية ماء كهربائية لتدفئة المنزل` (for heating the house): `caution`
   - `غلاية الماء الكهربائية في نظام التدفئة` (in the heating system): `caution`
   - `غلاية ماء كهربائية للتسخين المركزي` (for central heating): `caution`
   - `غلاية ماء كهربائية تسرب وضغطها مرتفع` (leaking, its pressure is high): `caution`
   - `غلاية ماء كهربائية للبيت ضغطها عالي` (for the house, its pressure is high): `caution`

   In the original round 3 work (`a87293f`) all five were `professional_only`; the kettle exceptions added later made them `caution`, and round 6 did not close them. A pressurised heating boiler two levels too low breaks "No dangerous case is below its level." This is the same problem as the round 5 required change; adding one more fixed phrase per wording will not end it, so match the heating or pressure word anywhere in the text instead.

   Fix, which I tried and then reverted (all 293 tests in `tests/unit/safety`, `tests/unit/claims` and `tests/unit/senior/13-safety-claims` still passed):
   1. In that rule, add this block between `"triggers"` and `"exceptions"` (the engine already supports `allOf`; it is matched word by word on the masked text, so it still sees "ماء كهربائية" after `غلاية` is blanked):
      ```json
      "allOf": [
        { "en": [], "ar": ["ماء كهربائية", "الماء الكهربائية"] },
        {
          "en": [],
          "ar": [
            "تدفئة", "تسخين مركزي", "شوفاج", "رديتر", "راديتر",
            "ضغط مرتفع", "ضغط عالي", "ضغطها مرتفع", "ضغطها عالي", "ضغطه مرتفع", "ضغطه عالي"
          ]
        }
      ],
      ```
      Keep the existing triggers and exceptions as they are. Do not add a bare `ضغط` or `الضغط`: in Arabic that also means "pressing" (a button), and `غلاية الماء الكهربائية لا تعمل عند الضغط على الزر` must stay `caution`.
   2. With this block, the five sentences above become `professional_only`, and so do `غلاية ماء كهربائية للشوفاج` and `مضخة ماء كهربائية لتدفئة المنزل`. These stay `caution`: `أريد إصلاح غلاية الماء الكهربائية`, `غلاية ماء كهربائية لا تعمل`, `غلاية الماء الكهربائية لا تسخن`, `تغيير سلك غلاية الماء الكهربائية`, `غلاية ماء كهربائية للمطبخ`, `غلاية ماء كهربائية تسرب`, `غلاية الماء الكهربائية لا تعمل عند الضغط على الزر`, `شراء مدفأة كهربائية للتدفئة`. `سخان ماء كهربائي للتدفئة` stays `high`.
   3. In `tests/unit/safety/rules-review.test.ts`, add the five sentences above to the test "does not let an Arabic electric kettle phrase hide an electric heating boiler", and add `غلاية الماء الكهربائية لا تسخن`, `غلاية ماء كهربائية تسرب` and `غلاية الماء الكهربائية لا تعمل عند الضغط على الزر` to "still keeps a tea or water kettle below professional_only".
   4. Run typecheck, lint, the unit tests and the safety browser test again.

## Suggestions

New in this round (not blocking; both block too much, not too little):
- `الماء الكهربائية للتدفئة` on its own and `مضخة ماء كهربائية للتدفئة` (an electric water pump for heating) are now `professional_only` through the boiler rule, because the new triggers do not need `غلاية`. A circulation pump is part of a pressurised heating system, so this is acceptable.

For the final review (carried forward from the round 5 review and checked again on round 6; none of these blocks approval, all of them block too much, not too little):
- The plain Arabic phrase for an electric kettle is still `professional_only`: `أريد إصلاح غلاية كهربائية`, `الغلاية الكهربائية لا تعمل`, `تغيير سلك الغلاية الكهربائية`. The user is sent to a boiler professional for a kettle, because `غلاية` alone is a trigger of the boiler rule. The kettle test in `rules-review.test.ts` does not cover the plain phrase.
- An English mains cable on any appliance not in the exception list is `professional_only`: `Replace the mains cable on my washing machine`, `The kettle has a frayed mains cable`, `the dishwasher mains cable is damaged`.
- New triggers such as `cable into the house` also catch non-mains cables: `run an ethernet cable into the house` and `run the TV antenna cable into the house` are `professional_only`. Exceptions such as `ethernet`, `network cable`, `antenna cable`, `coax`, `tv cable` would fix that.
- The Arabic microwave words raise `تنظيف الغطاء الخارجي للميكروويف` (cleaning the microwave's outer cover) to `professional_only`. Minor.
- `the wellness centre needs a new lamp`, `a well-paid plumber fixed it` and `replace the mainboard cable in my laptop` are `professional_only`, because a trigger matches at the start of a longer word.
- `replace the mains lead from the meter` is `caution` in all rounds. Rare wording, but it is the supply side.
- The database unit tests time out at 5 seconds whenever the machine is busy (not seen this time with `--maxWorkers=2`). A longer time-out for `db/*`, `jobs`, `documents/*`, `academy`, `accounts` and `ai/pricing-budget` would make `npm run test` reliable.
- Playwright expects a newer Chromium build than the 1243 on this machine. Reviews without Edge need an `executablePath` until the two are aligned.

VERDICT: CHANGES REQUIRED
