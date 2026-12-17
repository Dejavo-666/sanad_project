# Report: 14-guide-engine, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 14-guide-engine, round 1

## Result in one sentence
The engine covers the brief and passes its own tests, but all 20 failing senior tests point to real gaps. Nearly all of them are in the safety checks (`professional_only` filtering, isolation detection, claim scanning). I also found two more safety bugs: Arabic `professional_only` guides lose every safe step, and make-safe "disconnect the power" steps get deleted. So the task needs the numbered fixes below.

## Checks I ran
All checks ran in a fresh clone, worktree at commit `e25bd4f9d9ff3417de9a126f13fb99854db093a1` (branch `cloud/sanad/14-guide-engine/r1/work`), with Node v24.22.3 (`/opt/node24`).

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed, 0 vulnerabilities |
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed (0 errors, 10 warnings in files this task did not touch, for example `ProjectHeaderActions.tsx` 'ProjectKind' is defined but never used) |
| Unit tests | `npx vitest run --maxWorkers=2` | **FAILED**: `Test Files  3 failed \| 78 passed (81)`, `Tests  20 failed \| 859 passed (879)`. Same 20 failures as PRECHECK.md: 6 in `normalization.round2.test.ts`, 1 in `repair.round2.test.ts`, 13 in `safety.round2.test.ts` (list below) |
| Build | `npm run build` | passed (`/[locale]/projects/[id]/guide-preview` and `/api/projects/[id]/guides` built) |
| E2E | This task adds no e2e spec. To check for regressions I ran the specs closest to this task with Chromium (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`), using a temporary, uncommitted config. That config only replaced `channel: 'msedge'` with Chromium (port 3100): `npx playwright test -c playwright.chromium.tmp.config.ts tests/e2e/smoke.spec.ts tests/e2e/projects.spec.ts tests/e2e/safety.spec.ts tests/e2e/design.spec.ts --retries=2` | passed: `50 passed (58.4s)`, `4 skipped` (the specs skip these on purpose: projects and safety flows at tablet size) |
| Live check ("replace a leaking kitchen tap") | needs a real key in `.env` | NOT TESTED: no `.env` or key on this machine |
| Done-when items in the worker's tests | `tests/unit/guides/guide-engine.test.ts`, `checks.test.ts` | all pass: full guide, invented 45 Nm repaired or masked, false fact id caught, gas job with no hands-on step, isolation inserted, refusal before confirmation and before the safety boxes, resume after stage (c), other user refused, reuse through the same checks with `reusedFrom`, `adapt` throws falls back, `fresh` skips providers, a throwing listener is ignored, 5 industry fixtures plus an Arabic one |

The failing tests, with the exact first error lines (my run matches PRECHECK.md exactly):
- `normalization.round2` "treats a leading-zero decimal-comma torque as 0.125 Nm rather than 125 Nm": `expected [ { text: '0,125 Nm', …(5) } ] to deeply equal []` (hit has `"value": "0,125"`, `"kind": "torque"`)
- `normalization.round2` "does not allow an invented 0,125 Nm value merely because 125 Nm is allowed": `expected [] to have a length of 1 but got +0`
- `normalization.round2` "treats a full-width leading-zero decimal-comma torque as 0.125 Nm in the guide scanner": `expected [ { …(3) } ] to deeply equal []` (hit text `"０，１２５ Nm"`)
- `normalization.round2` "detects a vague remove-the instruction under 40 characters with six object words": `AssertionError: expected false to be true`
- `normalization.round2` "detects a short vague instruction containing a word joiner": `AssertionError: expected false to be true`
- `normalization.round2` "detects a short vague Arabic instruction addressed to a female user": `AssertionError: expected false to be true`
- `repair.round2` "ignores a repair patch that targets a field that does not exist in the guide": `AssertionError: expected [ 'overview.injectedField' ] not to contain 'overview.injectedField'`
- `safety.round2` "does not treat a must-not turn-off instruction as an isolation step": `expected false to be true`
- `safety.round2` "does not count people isolated near a water heater as water isolation": `expected false to be true`
- `safety.round2` "recognizes a turn-the-water-off instruction as an existing isolation step": `expected true to be false`
- `safety.round2` "removes an English take-the-valve-off hands-on step …": `expected [ 'remove_cartridge', …(2) ] to include 'take_valve_off'`
- `safety.round2` "removes an English hands-on step using undo and pull …": `… to include 'undo_and_pull'`
- `safety.round2` "removes a hands-on step whose English verb contains a zero-width space": `… to include 'remove_with_mark'`
- `safety.round2` "removes a hands-on step written in NFKC full-width letters …": `… to include 'unscrew_fullwidth'`
- `safety.round2` "removes an Arabic remove-cover step phrased with the verbal noun izala …": `… to include 'izala_cover'`
- `safety.round2` "does not keep a hands-on problem action with undo …": `expected '[{"key":"understand_valve",…' not to contain 'Undo the gas union'`
- `safety.round2` "removes a dangerous hands-on instruction from finalCheck tests …": `expected '{"checklist":[…' not to contain 'Unscrew the gas pipe fitting'`
- `safety.round2` "keeps an allowed understand step that tells the user not to remove a cover": `expected [ 'warn_no_remove', …(3) ] to not include 'warn_no_remove'`
- `safety.round2` "keeps a make_safe isolation step that mentions loosening fittings …": `expected [ 'isolate_water', …(3) ] to not include 'isolate_water'`
- `safety.round2` "does not reinsert an isolation step on a second professional_only safety pass": `expected true to be false`

### My judgement of each finding in FINDINGS.md
All 19 findings (20 tests) are **real problems in the work**. None of the tests is wrong, and none needs to change.
- #1, #2 (0,125): real. A thousands group can never start with 0. `parseNumericExpression` and `SINGLE_NUM` in `src/modules/claims/scan.ts` read `0,125` as the thousands number `0125` = 125. So a user's real 0.125 Nm is flagged, and an invented 0,125 passes when 125 Nm is allowed. Tester question 1: yes, always read `0,125` as a decimal.
- #3, #4, #5 (vague wording): real. The brief says "remove the {x}." under 40 characters. The 40-character limit already keeps the pattern short, so a 5-word cap on the object is not needed. U+2060 is a zero-width character like the ones already stripped. The Arabic check must also catch feminine forms (أزيلي), because the AI may address a woman.
- #6 to #12 (`professional_only` hands-on detection): real. The edge-case list says professional-only jobs never show step-by-step instructions for the dangerous part. "Take … off", "undo", "pull … off", invisible characters, full-width letters and "قم بإزالة" all get past the filter. "قم بإزالة" is the most common way to say "remove" in written Arabic. Tester question 2: yes, also scrub `finalCheck` (and the other free-text lists, see instruction 6).
- #13, #16 ("must not"): real. This negation is very common in English and must count like "do not".
- #14, #15 (isolation target, "turn the water off"): real. A guide that already isolates the water gets a second isolation step. A step about keeping people away counts as isolation and suppresses the step the rule requires.
- #17, #18 (rationale clause in `enforceProfessionalOnly`, second pass): real. `runCheckStage` in `service.ts` (line 959) runs `enforceGuideSafety` a second time after each repair. So in a `professional_only` guide the inserted isolation step is deleted and inserted again, and `checks.removedHandsOnSteps` wrongly lists `safety-isolation`.
- #19 (repair patch for a missing field): real. Repair answers are untrusted AI output. `applyRepairPatches` accepts `existing === undefined`, and `runCheckStage` applies patches for any path, not only the paths it sent. The brief says repair covers "only those fields".

### Problems I found myself (checked with a temporary probe test, since deleted)
- **Arabic `professional_only` guides lose all their safe steps.** `AR_HANDS_ON_VERB_RE` (`checks.ts`, line 1118) matches short stems as substrings (`صل`, `صف`, `شد`, `قص`, `فك`, `حرك`, …). Through `enforceGuideSafety(…, { riskLevel: 'professional_only', locale: 'ar' })`, these steps were all **removed** as hands-on:
  - ask: `اتصل بفني غاز مرخص واشرح المشكلة.` ("اتصل" contains "صل")
  - understand: `اقرأ الملصق واكتب وصف المشكلة.` ("وصف" contains "صف")
  - prepare: `جهز رقم الهاتف ونصف ساعة من وقتك.` ("نصف" contains "صف")

  The guide then falls back to the generic template (`removedStepKeys: ['ask','understand','prep']`, fallback true). The brief needs both languages to work.
- **Make-safe isolation steps are deleted from `professional_only` guides.** These were removed: `Disconnect the power at the main breaker.` (because `disconnect` is in `HANDS_ON_VERB_RE`), and `افصل الكهرباء من القاطع الرئيسي.` (because `فصل` is in the Arabic list). The brief explicitly allows make-safe steps.
- **A hands-on action after "before" is hidden.** `withoutRationaleClauses` deletes everything from "before" to the end of the sentence. So `stepIsHandsOn` returns `false` for a make_safe step `Turn off the water. Before you start, unscrew the valve body.`
- **LOGBOOK.md is incomplete.** It lists only `claims/scan.ts` and `guides/checks.ts`, but CHANGES.md shows 33 files changed in this round. The log books of attempts 1 and 2 were overwritten.

### Guard
PRECHECK.md: "Nothing flagged." I agree: no check command, settings file or test was weakened, and the work adds no `.only`, `.skip`, `eslint-disable` or `@ts-ignore`.

### Normal code review (brief and plan)
The rest matches the brief:
- `requestGuide` checks ownership first (`requireOwnedProjectRow`, 404 for another user), then a confirmed identification or a build/grow/create kind with a description, then a risk assessment, then `isSafetyConfirmed` for `high`. It returns 409 with `code` and `missing`, and the job dedupe key is the project id.
- Trust is always `general_ai`, and `sources` is built by code.
- A doubted product filters out facts from model-specific documents and puts the reason first in the limitations.
- Resume state is kept, and reuse providers and listeners match the brief's interface.
- The test-mode gate on the preview page is the same as on `/design`.
- Guides are registered in the user data export, and rows cascade with the project.
- Logs carry only ids and error codes.
- `messages/en` and `messages/ar` exist.

## Reviewer fixes
None. Every problem touches the safety rules (`professional_only`, isolation, claim scanning) or untrusted AI repair output. My role file counts these as not small, and if even one problem is not small, I may fix nothing. So all of them are below as required changes.

## Required changes
Start from commit `e25bd4f9d9ff3417de9a126f13fb99854db093a1` (branch `cloud/sanad/14-guide-engine/r1/work`). Product folder: `projects/sanad/product`. Do not change or delete any test in `tests/unit/senior/14-guide-engine/`. All 879 existing tests must pass at the end. When an instruction says "add a test", put it in `tests/unit/guides/checks.test.ts` (or `guide-engine.test.ts` for service behaviour).

1. **Leading-zero decimal comma** (`src/modules/claims/scan.ts`)
   - In `SINGLE_NUM`, change the thousands alternative `[0-9]{1,3}(?:,[0-9]{3})+(?:\\.[0-9]+)?` to `[1-9][0-9]{0,2}(?:,[0-9]{3})+(?:\\.[0-9]+)?`.
   - In `parseNumericExpression`, change the thousands test to `/^-?[1-9][0-9]{0,2}(?:,[0-9]{3})+(?:\.[0-9]+)?$/`. The existing decimal-comma branch then turns `0,125` into `0.125`.
   - Expected results:
     - `scanClaims('Tighten the retaining nut to 0,125 Nm before refitting the cover.', [{ value: 0.125, unit: 'Nm', source: 'user' }])` returns `[]`.
     - The same text with allowed `125 Nm` returns 1 hit starting at the index of `0,125`.
     - `1,500 W` is still read as 1500.
   - Then check that `scanGuideClaims` with `０，１２５ Nm` (allowed 0.125 Nm) returns `[]`. `buildIndexedNormalized` already maps U+FF10–FF19 and U+FF0C. If it still fails, extend `DECIMAL_COMMA_TOKEN_RE` and `THOUSANDS_COMMA_TOKEN_RE` in `checks.ts` to accept digits `０-９` and the separator `[,，]`, replacing either comma with `.` (same length, so offsets stay valid).
   - Makes `normalization.round2` tests 1 to 3 pass.

2. **Vague wording** (`src/modules/guides/checks.ts`: `normalizeVagueText`, `EN_VAGUE_PATTERN`, `AR_VAGUE_PATTERN`)
   - a. Add `⁠-⁤` and `᠎` to the character class that `normalizeVagueText` removes. Expected: `isVagueInstruction('Remove⁠ the old plastic tap cover.')` is `true`.
   - b. In `EN_VAGUE_PATTERN`, change the object repeat `{0,4}` to `{0,8}`. The existing `length >= 40` limit still bounds it. Expected: `isVagueInstruction('Remove the old gas pipe valve top cap.')` is `true`.
   - c. In `AR_VAGUE_PATTERN` and in the short-verb fallback regex, accept feminine and plural imperatives:
     - add the forms `ازيلي|ازيلوا` (the hollow verb أزل changes its stem);
     - allow an optional suffix `(?:ي|وا)?` directly after the verb group, before `\s+`.
     - Expected: `isVagueInstruction('أزيلي الغطاء.')` is `true`, and the existing Arabic vague tests still pass (`ازل الغطاء.`, etc.).
   - Makes `normalization.round2` tests 4 to 6 pass.

3. **Repair patches only for existing fields that were sent**
   - a. `applyRepairPatches` (`checks.ts`): apply a string patch only when the current value at the path is a `string`. Apply an array patch only when the current value is an array of strings. Remove both `existing === undefined` branches. Expected: patch `{ path: 'overview.injectedField', value: 'injected' }` is not applied and is not in `appliedFields`, and `overview.injectedField` stays `undefined` (`repair.round2` test).
   - b. `runCheckStage` (`src/modules/guides/service.ts`, around line 954): before `applyRepairPatches`, keep only the patches whose path points to a field that was sent for repair. Compare canonical paths, so that `steps.0.instructions.0` and `steps[0].instructions[0]` are the same: export a small helper `canonicalGuidePath(path)` from `checks.ts` that uses `parseGuidePath(path).join('.')`, and compare it with the canonical form of each key in `issueMap`.
   - Add a test in `guide-engine.test.ts`: a scripted `guide.repair` answer that fixes the flagged field and also patches an unflagged field (for example `overview.summary`) saves the flagged fix and leaves `overview.summary` unchanged.

4. **One normalizer for all safety matching** (`checks.ts`)
   - Add `function normalizeSafetyMatchText(text: string): string`. It applies `text.normalize('NFKC')`, then removes `[­؜᠎​-‏‪-‮⁠-⁤⁦-⁩﻿ً-ٰٟـ]`, then replaces `[أإآٱ]` with `ا`.
   - Use it in `containsHandsOnAction`, `containsIsolationAction` and the target checks in `stepIsIsolation`. Apply it to the text **before** `positiveSentenceText`, and use the normalized text for the English regexes too, not only the Arabic ones. `normalizeArabicMatchText` can then call this function.
   - Expected in a `professional_only` guide: an `understand` step with `'Rem​ove the old gas valve from the gas pipe.'` and one with `'Ｕｎｓｃｒｅｗ the old gas valve and set it aside.'` are both removed (`safety.round2` tests "zero-width space" and "NFKC full-width").

5. **English hands-on verbs** (`HANDS_ON_VERB_RE`)
   - Add:
     - `undo(?:es|ing|ne)?`, `unfasten(?:s|ed|ing)?`, `unclip(?:s|ped|ping)?`, `unhook(?:s|ed|ing)?`;
     - `pull(?:s|ed|ing)?` followed within the same clause (at most 6 words) by `off|out|apart|free|away`;
     - `(?:tak(?:e|es|ing|en)|took)` followed within at most 6 words by `off|out|apart|down` (the existing adjacent form stays);
     - `screw(?:s|ed|ing)?\s+(?:it\s+|them\s+)?(?:in|on|down|back|together)`.
   - Expected, as `kind: 'understand'` steps in a `professional_only` guide, all removed: `'Take the old gas valve off the gas pipe and set it aside.'` and `'Undo the compression nut on the gas pipe and pull the old valve off.'`.
   - Also expected: a kept step with `problems: [{ action: 'Undo the gas union and pull the valve off the pipe.' }]` loses that problem.
   - Makes the `safety.round2` tests "take-the-valve-off", "undo and pull" and "problem action with undo" pass.

6. **Arabic hands-on matching by whole words, including verbal nouns** (`AR_HANDS_ON_VERB_RE`, `containsHandsOnAction`)
   - Replace the substring regex with word matching:
     - normalize (instruction 4);
     - split into words on `[^\p{L}]+`;
     - for each word, also try it with one leading `و` or `ف` removed, then one leading `ب` or `ل` removed, then a leading `ال` removed;
     - compare each candidate with a `Set` of forms.
   - The set must hold:
     - the existing imperatives, each with feminine `ي` and plural `وا` forms where Arabic forms them (for example `ازل ازيلي ازيلوا انزع انزعي فك فكي فكوا فكك اربط اربطي صل صلي وصل وصلي اوصل اقطع اقطعي قص استبدل استبدلي ابدل ركب ركبي شد شدي ارخ ارخي ادر اديري لحم ثقب اخرج اخرجي اسحب اسحبي اقتلع ازح افرغ` and `اعد` when followed by `توصيل` or `تركيب`);
     - the verbal nouns `ازالة نزع فك تفكيك ربط توصيل قطع قص استبدال تبديل تركيب شد ارخاء لحم ثقب اخراج سحب خلع`.
     - Do **not** put `صف` in the set. After `و` is removed, `وصف` ("description") would become `صف` and match.
   - Keep `افصل`, `فصل` and `افتح` out of the plain word set.
     - `افتح` counts only with the existing object list (`افتح (ال)?(لوحة|غطاء|هيكل)`).
     - `افصل`/`فصل` count only when followed by a pipe or wire object: `(ال)?(انبوب|خرطوم|وصلة|سلك|اسلاك)`. When followed by power or water, they are isolation (see 8).
   - Expected in a `professional_only` guide with `locale: 'ar'`:
     - `'قم بإزالة غطاء صمام الغاز.'` (understand) is removed;
     - these are **kept**: `اتصل بفني غاز مرخص واشرح المشكلة.` (ask), `اقرأ الملصق واكتب وصف المشكلة.` (understand), `جهز رقم الهاتف ونصف ساعة من وقتك.` (prepare);
     - the existing Arabic tests (`أخرج…`, `ازل…`) still pass.
   - Add a test with those three kept steps: `removedStepKeys` is empty and `professionalOnlyFallback` is `false`.

7. **Negation** (`NEGATIVE_TOKEN_RE`)
   - Add `must\s+not`, `mustn['’]t`, `should\s+not`, `shouldn['’]t`, `cannot`, `can['’]t`, `no\s+need\s+to`.
   - Expected: `'You must not turn off the water supply until the heater is cool.'` (prepare step, caution water rule) is not isolation, so `insertedIsolationStep === true` and `steps[0].key === 'safety-isolation'`. `'You must not remove the gas valve cover; wait for the professional.'` (understand, `professional_only`) is kept.
   - Makes the two "must not" tests pass.

8. **Isolation steps are never hands-on because of their isolation words or their reason clause** (`checks.ts`: `withoutRationaleClauses`, `stepIsHandsOn`, `enforceProfessionalOnly`)
   - a. Narrow `withoutRationaleClauses`:
     - English: remove only `\b(?:before|after|prior\s+to)\s+\p{L}+ing\b[^.!?؟۔,;،]*` (a gerund clause, stopping at the next comma or semicolon).
     - Arabic: remove `(?:قبل|بعد)\s+[^.!?؟۔,;،]*` (stopping at the next comma).
     - Expected: `stepIsHandsOn` of a make_safe step `'Turn off the water. Before you start, unscrew the valve body.'` is `true` (today it is `false`).
   - b. Add `function handsOnOutsideIsolation(text: string): boolean`. It replaces every `ISOLATION_STEP_RE` match (global copy of the regex, on the normalized text) with a space, applies `withoutRationaleClauses`, and returns `containsHandsOnAction(result)`.
   - c. Use it in two places:
     - In `stepIsHandsOn`: when `containsIsolationAction(text)` is true, return `handsOnOutsideIsolation(text)`.
     - In `enforceProfessionalOnly`: for a step whose kind is `make_safe` (or has no kind) and whose text contains an isolation action, use `handsOnOutsideIsolation(stepText(step))` instead of `containsHandsOnAction(stepText(step))`.
   - Expected in a `professional_only` guide, these make_safe steps are kept:
     - `'Close the nearest isolation valve and open the tap to release pressure before loosening fittings.'`;
     - `'Disconnect the power at the main breaker.'`;
     - `'افصل الكهرباء من القاطع الرئيسي.'`.
   - Also expected: running `enforceGuideSafety` twice (caution water rule, `riskLevel: 'professional_only'`, 4 allowed steps) gives `insertedIsolationStep === false` on the second run, and `removedStepKeys` does not contain `safety-isolation`.
   - Makes the "loosening fittings" and "second professional_only pass" tests pass. Add tests for the breaker step and the Arabic `افصل` step.

9. **Isolation wording** (`ISOLATION_STEP_RE`, `ISOLATION_TARGET_EN_RE`)
   - a. Add a split form to `ISOLATION_STEP_RE`: `(?:turn|switch|shut)\s+(?:the\s+|your\s+)?(?:[\p{L}-]+\s+){0,3}?(?:water|power|electricity|gas|supply|mains|heater|appliance|pump|engine|breaker|circuit|stopcock)\s+off\b`. Expected: make_safe `'Turn the water off at the isolation valve under the sink.'` gives `insertedIsolationStep === false`.
   - b. Rewrite `ISOLATION_TARGET_EN_RE` so that the target must be the object of "isolate", within at most 3 words: `isolat(?:e|es|ing)\s+(?:the\s+|your\s+)?(?:[\p{L}-]+\s+){0,3}?<target>`, or `<target>\s+(?:is|are|has\s+been|have\s+been|was)\s+(?:now\s+)?isolated`.
   - Expected:
     - `'Keep children and pets isolated from the work area near the water heater while you work.'` is not isolation (so the isolation step is inserted first);
     - `'Isolate the water supply at the stopcock.'` and `'The heater is now isolated.'` are isolation.
   - Change `ISOLATION_TARGET_AR_RE` the same way: the target must follow `اعزل/عزل` within 3 words.

10. **Scrub all other free text in `professional_only`** (`enforceProfessionalOnly`)
    - Today only step `mistakes`, `problems` and troubleshooting `diagnose`/`fix` are filtered. Also drop the entries for which `handsOnOutsideIsolation(entry)` is true from:
      - `finalCheck.tests`, `finalCheck.expected`, `finalCheck.maintenance`;
      - `finalCheck.checklist` (test the item's `text`);
      - every list in `preparation` (`workspace`, `inspect`, `isolate`, `precautions`, `checkBefore`, `unsuitableIf`);
      - `emergency.actions`;
      - each kept step's `warnings`.
    - Isolation instructions such as `'Turn off the gas at the meter.'` must stay, which is why the helper from instruction 8 is used.
    - Expected: `finalCheck.tests = ['Unscrew the gas pipe fitting and replace the valve.']` is removed (`safety.round2` "finalCheck tests").
    - Add a test where `emergency.actions` keeps `'Turn off the gas at the meter.'` and loses `'Unscrew the regulator.'`.

11. **Log book**: `.handoff/LOGBOOK.md` must list every file changed in this round: all 33 files in CHANGES.md (the files created in attempts 1 and 2 are missing), plus everything the fix changes.

12. **Final run**: run `npm run typecheck`, `npm run lint`, `npx vitest run` (all 879 tests plus the new ones must pass) and `npm run build`. Copy the result lines into REPORT.md.

## Suggestions
- `scan.ts` now treats `±` as a range separator. `Tighten to 45 ± 5 Nm` with 45 Nm allowed gives a hit with value `"45-5"`, so a correct tolerance is masked. That is the safe direction, but a tolerance is not a range. Task 13 or 15 could parse `a ± b` as `a-b..a+b`.
- `requestGuide` calls `setGuideJobDepsForTests(...)` in production code to pass the db to the job runner. It works, but the name says "for tests" and it sets global state. Consider renaming it, or passing deps through the job payload context.
- Task 12 (`manual-search`) has been merged on main since this round started. `documentsForGuide` should switch to `getUsableDocuments` when this task is merged (the brief leaves that to task 15; the comment is in place).
- `stepText` leaves out `photoCheck` and `visualHint`. A hands-on sentence there would not be seen by the `professional_only` filter.
- The live check could not be run here (no key). The next review should run it if a key is available.

VERDICT: CHANGES REQUIRED
