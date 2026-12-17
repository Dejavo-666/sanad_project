# Report: 14-guide-engine, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 14-guide-engine, round 2

## Result in one sentence
The fixer's commit `594ed38` carries out round 1's instructions 1 to 10, and all checks pass, including the 20 senior tests, which are unchanged. But five of its safety changes let dangerous hands-on text back into `professional_only` guides that round 1 removed. The worst: a microwave guide now keeps, and even inserts on its own, "discharge the capacitor". So the task needs the numbered fixes below.

## Checks I ran
Fresh clone. Worktree at `594ed3844390242488e34986295c71242e0ec66c` (branch `cloud/sanad/14-guide-engine/r2/work`), folder `projects/sanad/product`. Node v24.22.3 (`/opt/node24`; `engines` asks for `>=24`). This round has no FINDINGS.md or PRECHECK.md, so every result below is from my own run.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed, 0 vulnerabilities |
| Typecheck | `npm run typecheck` | passed (exit 0) |
| Lint | `npm run lint` | passed: 0 errors, 10 warnings, all in files this task did not touch (same as round 1) |
| Unit tests | `npx vitest run --maxWorkers=2` | passed: `Test Files 81 passed (81)`, `Tests 895 passed (895)` |
| Senior tests | `tests/unit/senior/14-guide-engine/*` (part of the run above) | all pass. `git diff e25bd4f 594ed38 -- tests/unit/senior` is empty, so they are unchanged |
| Build | `npm run build` | passed; `/[locale]/projects/[id]/guide-preview` and `/api/projects/[id]/guides` built |
| E2E | `npx playwright test -c playwright.chromium.tmp.config.ts tests/e2e/smoke.spec.ts tests/e2e/projects.spec.ts tests/e2e/safety.spec.ts --retries=2` | passed: `26 passed (41.5s)`, `4 skipped` (the specs skip the tablet flows on purpose). **Chromium was used** (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`), through a temporary, uncommitted config. Its only change from `playwright.config.ts` is that `channel: 'msedge'` is replaced by that `executablePath` (port 3100 unchanged). The file is deleted. |
| Live check ("replace a leaking kitchen tap") | needs a real key in `.env` | NOT TESTED: this machine has no `.env` and no key |
| Probe | a temporary test file (`tests/unit/guides/zz-probe.test.ts`, deleted afterwards) that runs `enforceGuideSafety` on the inputs named under Required changes | results quoted below |

### Guard
This round has no PRECHECK.md. I checked the guard myself:
- No check command or check settings file changed.
- No test was deleted or changed. The senior tests are unchanged.
- The work adds no `.only`, `.skip`, `eslint-disable` or `@ts-ignore`.

Nothing to judge.

### Round 1's instructions
- 1 (`0,125`): done in `SINGLE_NUM` and `parseNumericExpression`. `1,500 W` still reads as 1500, and the full-width senior test passes.
- 2 (vague wording): done. The word joiner and U+180E are stripped, the object takes up to 8 words, and the Arabic feminine and plural forms are matched.
- 3 (repair): done.
  - `applyRepairPatches` now only replaces an existing string, or an existing array of strings.
  - `runCheckStage` filters the patches by `canonicalGuidePath` against `issueMap`.
  - The new service test proves that `overview.goal` and `overview.injectedField` are ignored.
  - Safety runs again after the repair.
- 4 (one normalizer): done (`normalizeSafetyMatchText`).
- 5 (English verbs): done.
- 6 (Arabic whole words): done. The three safe Arabic steps are kept. But `افصل` became unsafe; see required change 3.
- 7 (negations): done.
- 8 (`handsOnOutsideIsolation`, narrowed "before"): done. Using it also opened the gaps in required changes 1 to 3: any wording that `ISOLATION_STEP_RE` matches is now deleted before the hands-on check.
- 9 (isolation wording and target): done.
- 10 (scrubbing free text): done, plus step `warnings`.
- 11 (log book): LOGBOOK.md for this round is made by git and lists the same 5 files as CHANGES.md.
- 12 (REPORT.md with the result lines): not done. REPORT.md only copies the round 1 review. I ran every check myself, so this does not block.

### The fixer's extras
- "after" clauses are kept as instructions: good and stricter. `Isolate the power after removing the cover.` is removed.
- Negation carried across "or": good. `Do not force a seized valve or old plastic fitting` is kept, and `Don't touch the wires, or else unscrew the fuse` is still removed.
- The inserted isolation step in `professional_only` keeps no hands-on text: good idea, but `discharge` gets past it (required change 1).
- A test over every safety rule: good. It proves the isolation step is inserted only once, for every rule in both languages.
- Evacuation advice is not hands-on (`PEOPLE_OBJECT`, `AR_EXIT_FOLLOWERS`, `AR_SAFE_REMOVAL_OBJECTS`): the Arabic part is fine. The English part is too wide (required change 4).
- New isolation forms (`cut off the …`, `discharge the capacitor`, split `turn the water off`): the first two let hands-on work pass as isolation (required changes 1 and 2).

## Reviewer fixes
None. Every problem below is in the `professional_only` safety rules. My role file says safety-rule changes are not small, so they go back as required changes.

## Required changes
Start from commit `594ed3844390242488e34986295c71242e0ec66c`. All paths are under `projects/sanad/product`.
- Do not change or delete any test in `tests/unit/senior/14-guide-engine/`.
- Add each expected result below as a test in `tests/unit/guides/checks.test.ts`. Use `enforceGuideSafety(content, { riskLevel: 'professional_only', locale })` with one `safeStep(...)` of the given kind, as the existing tests do.
- "Removed" means `removedStepKeys` contains the key. "Kept" means it does not.
- The test "inserts the isolation step only once for every safety rule…" must still pass.

1. **Capacitor discharge counts as isolation** (`src/modules/guides/checks.ts`: `ISOLATION_STEP_RE`, `handsOnOutsideIsolation`, `enforceProfessionalOnly`, `insertIsolationStepIfNeeded`)
   - What is wrong: this round added `discharge\s+(?:the\s+)?capacitors?` to `ISOLATION_STEP_RE`. `handsOnOutsideIsolation` deletes isolation wording before it checks for hands-on work, so in a `professional_only` guide:
     - the make_safe step `Discharge the capacitor with an insulated screwdriver.` is **kept**;
     - so is `Unplug the microwave and discharge the capacitor.`;
     - and so is the Arabic `فرّغ المكثف بمفك معزول.`, because `فرغ` (the normalized `فرّغ`) is not in the word set.
   - Worse, when a risk carries both the `microwave_inside` and `capacitors` rules (the trigger "microwave capacitor" matches both), the step the code inserts itself reads `Switch off and unplug the device, then discharge the capacitor safely with an insulated resistor.` (Arabic: `أطفئ الجهاز وافصله ثم فرّغ المكثف بأمان بمقاومة معزولة.`). That is the lethal part of a professional-only job. Round 1 removed all of these.
   - How to fix: keep `ISOLATION_STEP_RE` and `stepIsHandsOn` as they are, so caution and high capacitor guides still insert their step once. Then:
     - Add `const PRO_ONLY_HANDS_ON_RE = /\bdischarg(?:e|es|ed|ing)\b|(?<![\p{L}])[وف]?(?:ا?فرغ(?:ي|وا)?|تفريغ)\s+(?:ال)?مكثف/iu;`.
     - Add `function professionalOnlyHandsOn(text: string): boolean`. It returns `entryIsHandsOn(text) || positiveClauses(normalizeSafetyMatchText(text)).some((c) => PRO_ONLY_HANDS_ON_RE.test(c))`.
     - In `enforceProfessionalOnly`, use it for the step test: `hasHandsOnText` is also true when `PRO_ONLY_HANDS_ON_RE` matches a positive clause of `stepText(step)`. Also use it in `keepSafeEntries`, the `problems` filter and the `checklist` filter.
     - In `insertIsolationStepIfNeeded`, use it in the `professional_only` filter of `requiredTexts`.
   - Expected:
     - The three steps above are removed.
     - With a risk whose requirements are those of `microwave_inside` plus `capacitors` (`riskLevel: 'professional_only'`, 4 steps without isolation, as in the every-rule test), the inserted step's instructions contain `Unplug the oven and stop using it…` and contain neither `discharge` nor `فرّغ`/`فرغ`.

2. **"Cut/disconnect … supply pipe" counts as isolation** (`ISOLATION_STEP_RE`, the `disconnect\s+…` and `cut\s+…` parts)
   - What is wrong: the lookahead `(?!\s+(?:pipe|hose|line|…)s?\b)` only checks the next word, and the regex backtracks past the optional `supply`. So these make_safe steps are **kept** in a `professional_only` guide:
     - `Cut the gas supply line below the valve.`;
     - `Cut the water supply pipe below the valve.`;
     - `Turn off the gas. Cut the gas supply pipe.`;
     - `Disconnect the heater supply pipe.`;
     - `Disconnect the appliance from the gas pipe.`
   - How to fix: in both alternatives, replace that lookahead with one over the rest of the clause: `(?![^.!?;:,\n]*\b(?:pipe|hose|line|cable|wire|lead|fitting|connection|union|regulator|tube)s?\b)`.
   - Expected:
     - The five steps above are removed.
     - `Disconnect the power at the main breaker.` and `Cut off the gas supply at the meter.` (make_safe) are kept.

3. **Arabic `افصل` is never hands-on** (`ISOLATION_STEP_RE`, `arabicClauseHasHandsOn`, `AR_DISCONNECT_WORDS`)
   - What is wrong:
     - `ISOLATION_STEP_RE` treats `افصل` followed by anything except a pipe or wire word as isolation.
     - `arabicClauseHasHandsOn` treats it as hands-on only before a pipe or wire word.
     - So `افصل المنظم عن الأسطوانة.` ("disconnect the regulator from the cylinder") is **kept** even as an `understand` step, and so are `افصل الصمام عن أنبوب الغاز.` and `افصل خط الغاز عن الجهاز.`
     - The English `Disconnect the regulator from the cylinder.` is removed, and round 1 removed the Arabic ones too.
   - How to fix: turn the rule around, so that `افصل` is isolation only for a power, water or gas object, a device, a pronoun, or no object.
     - Define `AR_DISCONNECT_ISOLATION_RE`, matched on the words after the verb: `^(?:(?:ال)?(?:كهرباء|تيار|طاقة|مقبس|قابس|ماء|مياه|غاز|امداد|مصدر|جهاز|فرن|سخان|مضخة|الة|غسالة|ثلاجة|ميكروويف|مايكروويف|مكيف|مروحة|قاطع|مفتاح)(?![\p{L}])|(?:قبل|ثم)(?![\p{L}])|$)`.
     - Also treat a pronoun suffix (`افصله`, `افصلها`) as isolation.
     - In `ISOLATION_STEP_RE`, replace `افصل(?!…)` with `افصل(?:ي|وا)?(?:(?:ه|ها)(?![\p{L}])|(?=\s+(?:ال)?(?:<same list>)(?![\p{L}])|\s+(?:قبل|ثم)\s|\s*(?:[.,،؛!؟]|$)))`.
     - In `arabicClauseHasHandsOn`, return `true` for an `AR_DISCONNECT_WORDS` word unless `next` is empty or matches the same list.
   - Expected:
     - Removed (with `locale: 'ar'`, as `understand` and as `make_safe`): `افصل المنظم عن الأسطوانة.`, `افصل الصمام عن أنبوب الغاز.`, `افصل خط الغاز عن الجهاز.`
     - Kept (make_safe): `افصل الكهرباء من القاطع الرئيسي.`, `افصلي الكهرباء من القاطع.`, `افصل الفرن عن الكهرباء.`
     - The rule texts `أطفئ الجهاز وافصله ثم …` and `أطفئ وافصل قبل لمس …` are still isolation (the every-rule test passes).

4. **The English "people and flames" exemption hides real parts** (`PEOPLE_OBJECT`)
   - What is wrong: the exemption ends with a bare `\b`. So `flames?`, `ignition source`, `flammable` and `combustible` exempt any noun phrase that starts with them. These steps are **kept** as `understand` steps in a `professional_only` guide:
     - `Take the flame failure device out of the burner.`;
     - `Remove the flame sensor.`;
     - `Remove the ignition source cover.`;
     - `Remove the combustible gas detector housing.`;
     - `Remove any flammable gas fittings from the cooker.`
   - How to fix: let the exemption apply only when the noun phrase ends there. Replace the object list and its final `\b` with:
     ```
     (?:yourself|everyone|everybody|people|persons?|children|kids|pets|animals|anyone|family|others|occupants|ignition\s+sources?|sources?\s+of\s+ignition|(?:naked|open)\s+flames?|flames|(?:flammable|combustible)(?:\s+(?:materials?|items?|liquids?|things|objects|rags?|waste|products?))?)(?=\s*(?:$|[.,;:!?]|(?:from|away|out|outside|and|to|before|first|now|immediately|nearby)\b))
     ```
   - Expected:
     - The five steps above are removed.
     - `Take everyone out of the house.`, `Remove flammable materials from the area.`, `Remove all ignition sources.` and `Remove the children from the room.` are kept.

5. **A colon or a dash does not end a negated clause** (`CLAUSE_BREAK_RE`)
   - What is wrong: `positiveClauses` cuts a clause at its negation, and `:`, `—` and `–` do not end a clause. So these `understand` steps are **kept**:
     - `Never touch the wires: unscrew the fuse holder instead.`;
     - `You cannot skip this: unscrew the valve.`;
     - `Do not panic — unscrew the valve.`
   - How to fix: change the character class in `CLAUSE_BREAK_RE` from `[,;،؛]` to `[,;:،؛—–]`.
   - Expected: the three steps above are removed, and every existing test passes.

6. **Final run**: run `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (all 895 tests plus the new ones must pass) and `npm run build`, and copy the result lines into the commit message or REPORT.md.

## Suggestions
### For the final review
- **Conditional negations without a comma**: `If the nut cannot be turned by hand use a wrench to undo it.` is kept as an `understand` step in `professional_only`. The negation cuts the whole clause, so the hands-on part after it is hidden. This was already true for "never" and "do not"; instruction 7 widened it. One possible rule: in a negated clause, the negation covers only the first hands-on verb after it, and a later hands-on verb in the same clause still counts. Weigh this against losing warnings such as `Never loosen the nut to remove the cap.`
- **Over-scrubbing of safe steps** (the safe direction, but it can trigger the generic fallback). These are removed:
  - `Ask the technician to replace the valve.` (ask);
  - `اسأل الفني عن تكلفة التركيب.` (ask);
  - `جهز قائمة القطع المطلوبة.` (prepare).

  The cause is that verbal nouns with `ال` and "ask … to <verb>" count as hands-on. Consider not counting a hands-on verb after "ask/call … to" in `ask` steps.
- `SAFETY_MATCH_STRIP_RE` uses the range `ً-ٰ` (taken from round 1's instruction 4). That range also removes the Arabic-Indic digits ٠-٩ and ٪ (U+0660–U+066A) before vague and safety matching. Use `ً-ٰٟ`. It does not affect claim scanning (that path does not call this function).
- The Arabic reason-clause removal `قبل …` runs to the end of the sentence when there is no comma. English needs a gerund. Arabic writing often leaves out commas, so a hands-on action could be hidden after `قبل البدء`.
- After change 1, a `professional_only` guide whose only isolation requirement is hands-on gets no inserted step at all. Consider a fixed, code-written "switch off and unplug" text instead.
- From round 1, still open: `stepText` leaves out `photoCheck` and `visualHint`; `setGuideJobDepsForTests` is used in production code; `documentsForGuide` should switch to `getUsableDocuments` (task 12 is merged); `a ± b` is read as a range.
- The live check ("replace a leaking kitchen tap") has still not been run: no key on this machine.

VERDICT: CHANGES REQUIRED
