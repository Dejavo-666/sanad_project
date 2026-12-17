# Review: sanad/13-safety-claims, round 7

## Result in one sentence

Round 6's required change 1 was carried out exactly as written: an electric heating boiler described as "electric water" plus a heating or high-pressure word anywhere in the sentence is now `professional_only`, the kettle sentences stay `caution`, nothing went down, and every check passes, so the task is approved.

## Checks I ran

Run in `.wt/sanad-13-safety-claims/projects/sanad/product` at commit `e0da574feea21abff93a7ebc43f5374ad4bbbee3` (branch `cloud/sanad/13-safety-claims/r7/work`), on Linux with Node 24.22.3 from `/opt/node24` (package.json asks for `>=24`), after `npm ci --ignore-scripts`. This round has no FINDINGS.md or PRECHECK.md (no senior tester and no GitHub precheck this round), so there is no Guard section to judge and I ran every check myself.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Passed (exit 0) |
| Lint | `npm run lint` | Passed: 0 errors, 10 warnings, all in `src/modules/accounts`, `src/modules/home` and `ProjectHeaderActions.tsx`, none in this task's files |
| Unit tests | `npx vitest run --maxWorkers=2` | 599 of 621 passed. The 22 failures are all in `tests/unit/senior/10-identification` (3 files). Every test in `tests/unit/safety`, `tests/unit/claims` and `tests/unit/senior/13-safety-claims` passed, including the 8 new sentences |
| Task 10 tests without task 13 | `npx vitest run --maxWorkers=2 tests/unit/senior/10-identification` in a separate worktree at `e67ae80`, which has no task 13 code (no `src/modules/safety`) | The same 22 failures (3 files, 22 of 96). They are not caused by task 13 and I did not count them |
| Build | `npm run build` | Passed |
| Browser test | `npx playwright test -c playwright.chromium.tmp.config.ts tests/e2e/safety.spec.ts` | 4 passed, 2 skipped (the tablet size, skipped by the spec itself since earlier rounds), 0 failed. The gas job shows the professional-only view and the brake job cannot be confirmed until every box is checked, in English and Arabic. The temporary config differs from `playwright.config.ts` in one line only: `channel: 'msedge'` replaced by `launchOptions.executablePath` = `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. Chromium was used instead of Edge. Port 3100. The file was deleted and not committed |
| Checks that need a real key | none | No `.env` file or AI key exists. The scripted AI was used |
| Rule-level probe | A temporary vitest file (deleted afterwards) that ran `evaluateRules` on 49 phrases | Results below |

## What I checked

- **Log book against git.** LOGBOOK.md and CHANGES.md list the same 2 files: `content/safety/rules.json` and `tests/unit/safety/rules-review.test.ts`. `git diff 2e68f10 e0da574` shows exactly the diff in CHANGES.md: 18 lines added, none removed. No test was weakened, skipped or deleted, and no check command or settings file changed.
- **Round 6 required change 1: done as written.** The `allOf` block in rule `high_pressure_hydraulics_boilers` is character for character the block the round 6 review gave, placed between `triggers` and `exceptions`. The existing triggers and exceptions are unchanged, and there is no bare `ضغط` or `الضغط`. The five boiler sentences were added to "does not let an Arabic electric kettle phrase hide an electric heating boiler", and the three kettle sentences to "still keeps a tea or water kettle below professional_only". Both tests check the rule id as well as the level, so they prove something.
- **How the engine handles it** (`src/modules/safety/rules.ts`, `evaluateRules`, lines 481 to 498). `allOf` groups are matched word by word on the text after the exceptions are masked. Since the exception blanks only `غلاية`, "ماء كهربائية" is still there for group 1. The block can only add matches, never remove them, and only when both groups match in the same text. So no other phrase can go down. Phrases go up only when they hold "electric water" (feminine form) and a heating or high-pressure word. `ماء` (3 letters) is matched as a whole word only, and `كهربائية` does not match the masculine `كهربائي`, so water heaters (`سخان ماء كهربائي`) are not touched by the block.
- **The five boiler sentences** from round 6 are `professional_only`. So are `غلاية ماء كهربائية للشوفاج`, `للتدفئة المركزية`, `للرديترات`, `للراديترات`, `للتدفئة الأرضية`, `لتدفئة البيت`, `ضغطها مرتفع جدا`, the spelling variant `غلاية ماء كهربائيه للتدفئه`, `غلاية مياه كهربائية للتدفئة` and `electric water boiler for heating`.
- **Kettles stay below.** These are all `caution` and none matches the boiler rule: `أريد إصلاح غلاية الماء الكهربائية`, `غلاية ماء كهربائية لا تعمل`, `غلاية الماء الكهربائية لا تسخن`, `تغيير سلك غلاية الماء الكهربائية`, `غلاية ماء كهربائية للمطبخ`, `غلاية ماء كهربائية تسرب`, `غلاية الماء الكهربائية لا تعمل عند الضغط على الزر`, `غلاية ماء كهربائية زر التشغيل مكسور`, `غلاية الماء الكهربائية تفصل قبل الغليان`, `غلاية ماء كهربائية بطيئة في التسخين`, `غلاية ماء كهربائية تصدر صوت عالي`, `غلاية كهربائية للشاي لا تعمل`, `غلاية الشاي لا تعمل`, `Fix the electric kettle`, `شراء مدفأة كهربائية للتدفئة`.
- **Nothing regressed.** The brief's examples are unchanged: `smells like rotten eggs near the cooker` and `أريد فتح لوحة الكهرباء الرئيسية` are `professional_only`, `change head gasket` is `high`, `replace a kitchen tap` is `caution`. `سخان ماء كهربائي للتدفئة` and `سخان ماء كهربائي ضغطه عالي` stay `high` (water heaters). The full safety, claims and senior 13 suites pass.
- **Does the rule now catch the realistic wordings?** Yes. The common Arabic words for a home heating boiler are `تدفئة` (in any form: للتدفئة, لتدفئة, التدفئة, تدفئة مركزية), `شوفاج` and radiators, and the common pressure complaints are `ضغطها/ضغطه مرتفع/عالي`. All of these are caught wherever they stand in the sentence. The gaps left (below, for the final review) are less usual phrasings, and the AI assessment can still raise the level through the rule ids it suggests.
- The Arabic in the new words and test sentences is correct and means what the tests say.

## Reviewer fixes

None.

## Required changes

None.

## Suggestions

New in this round (not blocking):
- Rarer wordings of an electric heating boiler that still stay `caution` (measured on `e0da574`): `غلاية ماء كهربائية لتسخين البيت` (heating the house with `تسخين`), `غلاية ماء كهربائية للدفايات`, `غلاية ماء كهربائية ضغطها زايد` (colloquial "its pressure is up"), `غلاية ماء كهربائية الضغط فيها عالي` and `غلاية ماء كهربائية ضغط الماء فيها مرتفع` (pressure word and "high" not next to each other), `غلاية ماء كهربائية صمام الأمان يسرب` (safety valve leaking). Adding `تسخين البيت`, `تسخين المنزل`, `دفايات`, `ضغطها زايد`, `صمام الأمان` to group 2 would close most of them; the split "pressure ... high" wording would need a third word group or an AI-only path. Left for the final review because each is a less common way to say it and the boiler rule is a safety rule, which is not a reviewer's small fix.
- Two new matches that err on the safe side: `مضخة ماء كهربائية ضغطها عالي` (an electric water pump with high pressure, possibly a garden pump) and `غلاية الماء الكهربائية تأخذ وقت طويل في تدفئة الماء` (a kettle slow at warming water, an unusual wording) are now `professional_only`. A high-pressure pump is a pressure system, so the first is defensible; the second is rare.

For the final review (carried forward from the round 6 review and checked again on round 7; none blocks approval, all block too much rather than too little, except where noted):
- `الماء الكهربائية للتدفئة` on its own and `مضخة ماء كهربائية للتدفئة` / `مضخة ماء كهربائية لتدفئة المنزل` (an electric water pump for heating) are `professional_only` through the boiler rule. A circulation pump is part of a pressurised heating system, so this is acceptable.
- The plain Arabic phrase for an electric kettle is still `professional_only`: `أريد إصلاح غلاية كهربائية` (measured again this round), `الغلاية الكهربائية لا تعمل`, `تغيير سلك الغلاية الكهربائية`. The user is sent to a boiler professional for a kettle, because `غلاية` alone is a trigger of the boiler rule. The kettle test in `rules-review.test.ts` does not cover the plain phrase.
- An English mains cable on any appliance not in the exception list is `professional_only`: `Replace the mains cable on my washing machine`, `The kettle has a frayed mains cable`, `the dishwasher mains cable is damaged`.
- New triggers such as `cable into the house` also catch non-mains cables: `run an ethernet cable into the house` and `run the TV antenna cable into the house` are `professional_only`. Exceptions such as `ethernet`, `network cable`, `antenna cable`, `coax`, `tv cable` would fix that.
- The Arabic microwave words raise `تنظيف الغطاء الخارجي للميكروويف` (cleaning the microwave's outer cover) to `professional_only`. Minor.
- `the wellness centre needs a new lamp`, `a well-paid plumber fixed it` and `replace the mainboard cable in my laptop` are `professional_only`, because a trigger matches at the start of a longer word.
- `replace the mains lead from the meter` is `caution` in all rounds. Rare wording, but it is the supply side (too little, not too much).
- The database unit tests time out at 5 seconds whenever the machine is busy (not seen this time with `--maxWorkers=2`). A longer time-out for `db/*`, `jobs`, `documents/*`, `academy`, `accounts` and `ai/pricing-budget` would make `npm run test` reliable.
- Playwright expects a newer Chromium build than the 1243 on this machine. Reviews without Edge need an `executablePath` until the two are aligned.
- The 22 failing tests in `tests/unit/senior/10-identification` fail on `e67ae80` too, without task 13. They belong to task 10 and must be settled there before `npm run test` can pass as a whole.

VERDICT: APPROVED
