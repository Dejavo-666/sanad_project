# Report: 14-guide-engine, round 4 (by the reviewer of round 3)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 14-guide-engine, round 3

## Result in one sentence
Commit `e969534` carries out round 2's required changes 1 to 5 as written, plus two good extras, and every check passes. But one serious gap is left: an ordinary Arabic make-safe step that disconnects a gas appliance from its gas line or pipe (`افصل الجهاز عن خط الغاز.`) is still kept in a `professional_only` guide. Round 2 required the English form of this step to be removed. One numbered fix follows.

## Checks I ran
Fresh clone. Worktree at `e96953473988965d04b2832c5efe17361d5ecf7f` (branch `cloud/sanad/14-guide-engine/r3/work`), folder `projects/sanad/product`. Node v24.22.3 (`/opt/node24`; `engines` asks for `>=24`). This round has no FINDINGS.md or PRECHECK.md, so every result below comes from my own run.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed, 0 vulnerabilities |
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors and 10 warnings, all in files this task did not touch (`accounts`, `home`, `projects` components; same as rounds 1 and 2) |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: `Test Files 81 passed (81)`, `Tests 904 passed (904)`. That is round 2's 895 tests plus 9 new ones. |
| Senior tests | `npx vitest run tests/unit/senior/14-guide-engine` | passed: `Test Files 8 passed (8)`, `Tests 83 passed (83)`. `git diff e25bd4f e969534 -- projects/sanad/product/tests/unit/senior` is empty, so the senior tests are unchanged. |
| Build | `npm run build` | passed (exit 0); `/[locale]/projects/[id]/guide-preview` and `/api/projects/[id]/guides` were built |
| E2E | `npx playwright test -c playwright.chromium.tmp.config.ts tests/e2e/smoke.spec.ts tests/e2e/projects.spec.ts tests/e2e/safety.spec.ts --retries=2` | passed: `26 passed (40.8s)`, `4 skipped` (the specs skip the tablet flows on purpose), no flaky tests. **Chromium was used** (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`) through a temporary, uncommitted config. Its only change from `playwright.config.ts` is that `channel: 'msedge'` is replaced by `launchOptions.executablePath` (port 3100 unchanged). I deleted the file afterwards. |
| Live check ("replace a leaking kitchen tap") | needs a real key in `.env` | NOT TESTED: this machine has no `.env` and no key |
| Probe | a temporary test file (`tests/unit/guides/zz-probe.test.ts`, deleted afterwards) that runs `enforceGuideSafety(..., { riskLevel: 'professional_only', locale })` on one step | results below |

### Guard
This round has no PRECHECK.md, so I checked the guard myself. The commit changes only `src/modules/guides/checks.ts` and `tests/unit/guides/checks.test.ts`.
- No check command or check settings file changed.
- No test was deleted or weakened: the test file only gains a new `describe` block.
- No `.only`, `.skip`, `eslint-disable` or `@ts-ignore` was added.

There is nothing to judge.

### Log book
LOGBOOK.md and CHANGES.md (both made by git) list the same two files. REPORT.md only copies the round 2 review, but the commit message has the result lines (instruction 6), and they match my own run (904 tests).

### Round 2's required changes
1. **Capacitor discharge**: done as written.
   - `PRO_ONLY_HANDS_ON_RE` and `professionalOnlyHandsOn` are added.
   - They are used in the step test, `keepSafeEntries`, the `problems` and `checklist` filters, and the `requiredTexts` filter of `insertIsolationStepIfNeeded`.
   - `ISOLATION_STEP_RE` and `stepIsHandsOn` are unchanged, so caution and high guides still insert their isolation step once.
   - The tests cover the three steps, the free-text lists, and the `microwave_inside` + `capacitors` insertion in both languages. The inserted step holds no `discharg`, `فرّغ` or `فرغ`.
   - `Never discharge the capacitor yourself.` is still kept.
2. **Cut/disconnect with a pipe word later in the clause**: done as written. All five steps are removed. `Disconnect the power at the main breaker.` and `Cut off the gas supply at the meter.` are kept.
3. **Arabic `افصل`**: done as written. `AR_DISCONNECT_OBJECTS` and `AR_DISCONNECT_ISOLATION_RE` are added. In `ISOLATION_STEP_RE`, the pronoun branch also accepts `افصليه` and `افصلوه`, which is fine. The three steps are removed and the three safe steps are kept. The rule texts `أطفئ الجهاز وافصله ثم …` and `أطفئ وافصل قبل …` are still isolation, and the every-rule test passes. **But** the object test only looks at the first word after the verb, so a device word followed by a gas line still passes as isolation (required change 1 below).
4. **People and flames exemption**: done as written. All nine inputs give the expected results.
5. **Colon and dashes**: done. Both the em dash and the en dash are tested.

### The extras
- **Conditional negation** (`CONDITION_OPENER_RE`, `CONDITIONAL_NEGATION_RE`, `conditionalNegationCuts: false`). This is only used for hands-on checks. Isolation checks still cut at the negation, so `If you cannot turn off the water call a plumber.` is not taken as isolation. This is a sound design.
  - `If the nut cannot be turned by hand use a wrench to undo it.` is removed.
  - `When the valve does not move never unscrew the body.` and `Never loosen the nut to remove the cap.` are kept.
  - Side effect (the safe direction): `If the cover cannot be removed, call a professional.` is now removed from a `professional_only` guide.
- **Arabic-Indic digits**: `ً-ٰٟ` keeps U+0660 to U+066A, and this is tested. It is correct.

### Safe and make-safe steps are still kept (probe, `professional_only`)
These are all kept:
- `Turn off the gas at the meter.`
- `Switch off the power at the main breaker.`
- `Unplug the microwave and do not use it.`
- `Close the main water valve.`
- `Disconnect the power supply at the consumer unit.`
- `Cut off the water supply at the stopcock under the sink.`
- `Unplug the oven and stop using it.`
- `Do not open the casing: it holds a lethal charge.`
- `If you cannot turn off the gas, leave the house and call the emergency number.`
- `Call a Gas Safe registered engineer.`
- `Take everyone out of the house.`
- `Keep naked flames away from the area.`
- `أغلق محبس الغاز الرئيسي.`
- `افصل الكهرباء من القاطع الرئيسي.`
- `أطفئ الجهاز وافصله ثم انتظر.`
- `اتصل بفني معتمد.`
- `إذا لم تستطع إغلاق الصمام، اتصل بالطوارئ.`
- `لا تفتح الغطاء: يحتوي على شحنة قاتلة.`

These are all removed:
- `Turn off the gas and unscrew the regulator.`
- `Disconnect the cooker from the gas pipe.`
- `Disconnect it from the gas pipe.`
- `Cut off the gas supply and disconnect the hose.`
- `أطفئ الغاز ثم افصل المنظم.`
- `افصل الغاز وفك المنظم.`
- `فرغ المكثف قبل لمس أي شيء.`
- `افصل الميكروويف ثم فرّغ المكثف.`

**Still kept, and this is the gap:** these make_safe steps all disconnect a gas appliance from its gas supply:
- `افصل الجهاز عن خط الغاز.` ("disconnect the appliance from the gas line")
- `افصل السخان عن أنبوب الغاز.` ("disconnect the heater from the gas pipe")
- `افصل الفرن عن خرطوم الغاز.` ("disconnect the oven from the gas hose")
- `افصله عن أنبوب الغاز.` ("disconnect it from the gas pipe")

## Reviewer fixes
None. My role file says a change to a safety rule is not a small fix, so it goes back as a required change.

## Required changes
Start from commit `e96953473988965d04b2832c5efe17361d5ecf7f`. All paths are under `projects/sanad/product`.
- Do not change or delete any test in `tests/unit/senior/14-guide-engine/`.
- Add the expected results below as tests in the `guide checks after review round 2` block of `tests/unit/guides/checks.test.ts`. Use its `professionalOnly(kind, instruction, 'ar')` helper.

1. **Arabic "disconnect the appliance from the gas line" counts as isolation** (`src/modules/guides/checks.ts`: `AR_DISCONNECT_WORDS`, `arabicClauseHasHandsOn`, the `افصل` branch of `ISOLATION_STEP_RE`)
   - **What is wrong:** `ISOLATION_STEP_RE` and `AR_DISCONNECT_ISOLATION_RE` only look at the word right after `افصل`, and the pronoun branch (`افصله`) looks at nothing after it.
     - In `افصل الجهاز عن خط الغاز.` the first word is a device, so the whole verb counts as isolation and is cut out before the hands-on check. The rest has no hands-on verb.
     - `افصله` is not in `AR_DISCONNECT_WORDS`, so `arabicClauseHasHandsOn` never sees it.
   - **What happens:** in a `professional_only` guide, a make_safe step that disconnects a gas appliance from its gas line, pipe or hose is kept. The four inputs are listed above, and the probe shows that round 2's code kept them too. This is the Arabic form of `Disconnect the appliance from the gas pipe.`, which round 2's required change 2 made the code remove. Arabic is a primary language of the product, and this is ordinary wording for the dangerous part of a gas job.
   - **How to fix.** This is the same idea as round 2's change 2: look for a part word in the rest of the clause.
     - Add these constants next to `AR_DISCONNECT_WORDS`:
       ```ts
       const AR_DISCONNECT_PART_WORDS =
         '(?:ال)?(?:انبوب|انابيب|خرطوم|خراطيم|خط|وصلة|وصله|وصلات|سلك|اسلاك|كابل|منظم)';
       const AR_DISCONNECT_PART_RE = new RegExp(
         String.raw`(?<![\p{L}])[وبل]?${AR_DISCONNECT_PART_WORDS}(?![\p{L}])`,
         'u',
       );
       ```
     - Add the pronoun forms to `AR_DISCONNECT_WORDS`: `'افصله', 'افصلها', 'افصليه', 'افصليها', 'افصلوه', 'افصلوها'`.
     - In `arabicClauseHasHandsOn`, change the disconnect test to:
       ```ts
       const rest = words.slice(index + 1).join(' ');
       if (next && (!AR_DISCONNECT_ISOLATION_RE.test(rest) || AR_DISCONNECT_PART_RE.test(rest))) {
         return true;
       }
       ```
     - In `ISOLATION_STEP_RE`, add a lookahead right after the closing bracket of the whole `افصل(?:…)` group, so that it covers both the pronoun branch and the object branch:
       ```
       (?![^.!?؟;:,،؛\n]*(?<![\p{L}])[وبل]?${AR_DISCONNECT_PART_WORDS}(?![\p{L}]))
       ```
     - I tried exactly this change on a scratch copy and did not commit it. The four inputs were removed, all the inputs listed under "Kept" below were kept, and `tests/unit/guides` plus the senior tests passed (129 of 129).
   - **Expected** (with `locale: 'ar'`):
     - Removed as `make_safe` (each one): `افصل الجهاز عن خط الغاز.`, `افصل السخان عن أنبوب الغاز.`, `افصل الفرن عن خرطوم الغاز.`, `افصله عن أنبوب الغاز.`, `أطفئ الطباخ وافصله عن وصلة الغاز.`
     - Kept as `make_safe`: `افصل الكهرباء من القاطع الرئيسي.`, `افصلي الكهرباء من القاطع.`, `افصل الفرن عن الكهرباء.`, `افصل الجهاز عن الكهرباء قبل تنظيفه.`, `أطفئ الجهاز وافصله ثم انتظر.`
     - The every-rule test ("inserts the isolation step only once for every safety rule…") and the round 2 `افصل` test still pass.
   - **Final run:** run `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (all 904 tests plus the new ones) and `npm run build`, and copy the result lines into the commit message.

## Suggestions
### For the final review
- **Arabic evacuation is over-blocked.** `أخرج جميع الأشخاص من المنزل.` and `أخرج الجميع من المنزل.` ("take everyone out of the house") are removed as make_safe steps. Round 2's code did the same. This errs on the safe side, but a key safety instruction is lost from Arabic gas guides.
- **Pronoun suffixes on Arabic hands-on verbs are not seen.** `إذا لم تنفك الصامولة باليد استخدم المفتاح لفكها.` is kept as `understand`, because `لفكها` is not matched (the word set has no suffix forms). The same applies to `فكها`, `انزعه` and so on. Consider stripping `ه/ها/هم` in `arabicWordCandidates`.
- **The conditional-negation extra over-blocks a little.** `If the cover cannot be removed, call a professional.` is now removed (the safe direction).
- **"Disconnect the appliance from the gas."** has no part word, so it still counts as isolation, in both languages. This is rare and ambiguous.
- **Still open from round 2:** the Arabic `قبل …` reason clause runs to the end of the sentence when there is no comma. A `professional_only` guide whose only isolation requirement is hands-on (capacitors alone) gets no inserted step. Over-scrubbing of `ask` steps (`Ask the technician to replace the valve.`).
- **Still open from round 1:** `stepText` leaves out `photoCheck` and `visualHint`. `setGuideJobDepsForTests` is used in production code. `documentsForGuide` should switch to `getUsableDocuments`. `a ± b` is read as a range.
- **The live check** ("replace a leaking kitchen tap") has still not been run, because there is no key on this machine.

VERDICT: CHANGES REQUIRED
