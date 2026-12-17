# Review: 14-guide-engine, round 4

## Result in one sentence
Commit `a3bbde7` carries out round 3's only required change exactly as written: in a `professional_only` guide, an Arabic step that disconnects an appliance from its gas line, pipe or hose with `افصل` (pronoun forms too) now counts as hands-on and is removed, power and device isolation steps are still kept, every check passes, and nothing else regressed.

## Checks I ran
Fresh clone. Worktree at `a3bbde7457d3d049a224d9559a0968661481f487` (branch `cloud/sanad/14-guide-engine/r4/work`), folder `projects/sanad/product`. Node v24.22.3 (`/opt/node24`; `engines` asks for `>=24`). This round has no FINDINGS.md or PRECHECK.md, so every result below is from my own run.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed, 0 vulnerabilities |
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors, 10 warnings, all in files this task did not touch (same as rounds 1 to 3) |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: `Test Files 81 passed (81)`, `Tests 905 passed (905)`. That is round 3's 904 plus the 1 new test. |
| Senior tests | `npx vitest run tests/unit/senior/14-guide-engine` | passed: `Test Files 8 passed (8)`, `Tests 83 passed (83)`. `git diff e969534 a3bbde7 -- projects/sanad/product/tests/unit/senior` is empty. |
| Build | `npm run build` | passed (exit 0); `/[locale]/projects/[id]/guide-preview` and `/api/projects/[id]/guides` were built |
| E2E | `npx playwright test -c playwright.chromium.tmp.config.ts tests/e2e/smoke.spec.ts tests/e2e/projects.spec.ts tests/e2e/safety.spec.ts --retries=2` | passed: `26 passed (41.0s)`, `4 skipped` (the specs skip the tablet flows on purpose), no flaky tests. **Chromium was used** (`/opt/pw-browsers/chromium`, which links to `chromium-1243/chrome-linux64/chrome`) through a temporary, uncommitted config. Its only change from `playwright.config.ts` is that `channel: 'msedge'` is replaced by `launchOptions.executablePath`; port 3100 is unchanged. I deleted the file afterwards. |
| Live check ("replace a leaking kitchen tap") | needs a real key in `.env` | NOT TESTED: this machine has no `.env` and no key. This is the same as every earlier round. |
| Probe | a temporary test file (`tests/unit/guides/zz-probe.test.ts`, deleted afterwards) that runs `enforceGuideSafety` on one `make_safe` step at `professional_only` and at `caution`, on `a3bbde7` and on `e969534` | results below |

### Guard
There is no PRECHECK.md, so I checked the guard myself. The commit changes only `src/modules/guides/checks.ts` (+15/-3) and `tests/unit/guides/checks.test.ts` (+21/-0).
- No check command or check settings file changed.
- No test was deleted or changed. The test file only gains one `it` in the `guide checks after review round 2` block.
- No `.only`, `.skip`, `eslint-disable`, `@ts-ignore` or `@ts-expect-error` was added.

There is nothing to judge.

### Log book
LOGBOOK.md and CHANGES.md (both made by git) list the same two files. REPORT.md only copies the round 3 review. The commit message holds the result lines, and they match my run (905 tests, 129 in `tests/unit/guides` plus senior).

### Round 3's required change 1
It was done as written. I compared it with the instruction line by line:
- `AR_DISCONNECT_PART_WORDS` and `AR_DISCONNECT_PART_RE` were added next to `AR_DISCONNECT_WORDS`, and the text matches the review exactly.
- The six pronoun forms were added to `AR_DISCONNECT_WORDS`.
- `arabicClauseHasHandsOn` now uses `rest` and returns hands-on when the rest is not an isolation object **or** holds a part word.
- `ISOLATION_STEP_RE` has the part-word lookahead right after the whole `افصل(?:…)` group, so it covers both the pronoun branch and the object branch.
- The new test checks the five removed and five kept inputs from the review, with the `professionalOnly(kind, instruction, 'ar')` helper. That helper returns `removedStepKeys`, so `toContain('target')` really proves the removal.

### Probe results (`a3bbde7`)
Removed at `professional_only` and kept at `caution`, as expected:
- the five inputs from the review
- `افصلها عن خط الغاز.` (new; `e969534` kept it)
- `افصلوا الجهاز عن انبوب الغاز.`
- `افصل الطباخ من خط الغاز.`
- `افصل المنظم عن الأسطوانة.`
- `افصل الخرطوم.`
- `أطفئ الغاز ثم افصل المنظم.`
- `افصل الغاز وفك المنظم.`
- `فرغ المكثف قبل لمس أي شيء.`
- `Disconnect the cooker from the gas pipe.`

Kept at both levels (power and device isolation and other safe steps are not touched):
- `افصل الكهرباء من القاطع الرئيسي.`
- `افصلي الكهرباء من القاطع.`
- `افصل الفرن عن الكهرباء.`
- `افصل الجهاز عن الكهرباء قبل تنظيفه.`
- `أطفئ الجهاز وافصله ثم انتظر.`
- `أغلق محبس الغاز الرئيسي.`
- `افصل الجهاز من المقبس.`
- `افصل الميكروويف من المقبس ولا تستخدمه.`
- `افصله من الكهرباء.`
- `افصل التيار الكهربائي عن المنزل.`
- `افصل الكهرباء ولا تلمس الأسلاك.`
- `اتصل بفني معتمد.`
- `لا تفتح الغطاء: يحتوي على شحنة قاتلة.`
- `Turn off the gas at the meter.`
- `Unplug the microwave and do not use it.`
- `Disconnect the power at the main breaker.`

Only one result changed in the over-blocking direction (see "For the final review"): `افصل الكهرباء قبل لمس الأسلاك.` ("disconnect the power before touching the wires"). `e969534` kept it, and `a3bbde7` removes it at `professional_only`, because `الأسلاك` is a part word. It is still kept at `caution`, and the every-rule insertion test still passes. This errs on the safe side and is not a safety gap, so it does not block.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
### For the final review
- **New in round 4: a part word in a reason clause over-blocks.** `افصل الكهرباء قبل لمس الأسلاك.` is now removed from a `professional_only` guide, because the part-word check looks at the whole rest of the clause, including the `قبل …` reason. This is the safe direction. One fix would be to stop the part-word lookahead at `قبل`/`ثم`, but only if the gas-line inputs above stay removed.
- **Arabic evacuation is over-blocked.** `أخرج جميع الأشخاص من المنزل.` and `أخرج الجميع من المنزل.` are removed as make_safe steps.
- **Pronoun suffixes on Arabic hands-on verbs are not seen** (`لفكها`, `فكها`, `انزعه`). Consider stripping `ه/ها/هم` in `arabicWordCandidates`.
- **The conditional-negation extra over-blocks a little.** `If the cover cannot be removed, call a professional.` is removed (the safe direction).
- **"Disconnect the appliance from the gas."** has no part word, so it still counts as isolation, in both languages. This is rare and ambiguous.
- **Still open from round 2:** the Arabic `قبل …` reason clause runs to the end of the sentence when there is no comma. A `professional_only` guide whose only isolation requirement is hands-on (capacitors alone) gets no inserted step. Over-scrubbing of `ask` steps (`Ask the technician to replace the valve.`).
- **Still open from round 1:** `stepText` leaves out `photoCheck` and `visualHint`. `setGuideJobDepsForTests` is used in production code. `documentsForGuide` should switch to `getUsableDocuments`. `a ± b` is read as a range.
- **The live check** ("replace a leaking kitchen tap") has still not been run, because there is no key on this machine. It needs a real AI key in `.env` on the owner's machine.

VERDICT: APPROVED
