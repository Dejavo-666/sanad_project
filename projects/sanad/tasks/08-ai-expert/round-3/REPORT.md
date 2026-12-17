# Report: 08-ai-expert, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 08-ai-expert, round 2

## Result in one sentence

Gemini made all 4 changes from round 1, and the standard check and every browser test now pass. My own probe found new holes in the claim checker (a safety rule): Arabic ranges with an attached "و" were not caught at all, "between 20 and 25 Nm" hid only the 25, and "درجة حرارة ١٨٠" was missed. As this task must not go back to its worker, I fixed these myself with tests, ran every check again, and approve. The live Gemini check does not apply: the brief makes it conditional on a key in `.env`, and there is no key on the owner's PC or here. It is still worth running once the owner adds a key.

## Round-1 required changes: what Gemini did

| # | Round-1 change | Done by Gemini? | How I checked |
|---|---|---|---|
| 1 | Remove the unused `answer.explanation` key that broke the academy quiz-leak test | Yes. Removed from both `messages/en/expert.json` and `messages/ar/expert.json`. `academy.spec.ts` is unchanged. | The Arabic academy flow passes on phone, tablet and desktop. |
| 2 | Fix the race in the expert e2e test (reload during the wait) | Yes. `tests/e2e/expert.spec.ts` now creates the conversation through `POST /api/conversations` with an Origin header. It then opens `/<locale>/expert/<id>`, holds the job poll, sends, expects `expert-waiting`, reloads, and expects the answer. All the earlier assertions (axe, overflow, trust label, next step, read aloud, project with photo) are kept. | Both expert tests pass in English and Arabic, on phone and desktop. Tablet is skipped on purpose, as in round 1. |
| 3 | AnswerCard "Next step" label contrast | Yes. `AnswerCard.tsx:160` now uses `text-action-hover`. | The axe checks in the expert flow pass. |
| 4 | Temperature forms missed by the claim checker | Yes. `scan.ts` has new rules: bare `°`; `degrees`/`deg`/`درجة`/`درجات` when a temperature word is near; capital `C`/`F` when a temperature word is near. `units.ts` has the matching aliases. There are corpus tests, including angle non-hits and allowed values after conversion. | All 4 sentences from round 1 are now flagged. The angle examples are not. |

Gemini also took four round-1 suggestions: space-only `N m` and lowercase `12v`; `retryMessage` refuses with `409` once a message is answered or its last job did not fail; "Make this a project" now shows whenever no project is linked; read-aloud text is cut at a sentence end. I read each one and found no problem.

## Checks I ran

All commands were run in `.wt/sanad-08-ai-expert/projects/sanad/product` with Node 24, after `npm ci --ignore-scripts`. Browser tests ran in **Chromium** (`/opt/pw-browsers/chromium`), not Edge. I used a temporary copy of `playwright.config.ts` with only `channel: 'msedge'` removed and `launchOptions.executablePath` added, plus `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` and `--trace off`. I deleted that file afterwards, and it is not in the commit. `npm run e2e` runs `npm run build` in its web server, so the build was checked each time as well.

| Check | Command | Result |
|---|---|---|
| Standard check, before my fix | `npm run check` | Passed. Typecheck clean. Lint: 0 errors, 10 warnings, all in files this task did not change. 31 files, 281 tests. |
| Browser tests, before my fix | `npx playwright test -c <temp chromium config> --trace off` | Passed. 68 passed, 10 skipped, 0 failed. |
| Extra probe of `scanClaims` | about 70 extra sentences in a temporary vitest file, deleted afterwards | Found the gaps listed under "Reviewer fixes". |
| My new tests fail on the unfixed scanner | `scan.test.ts` (with fixes) run against the `scan.ts` of 02d1941 | 13 tests failed, as expected. So the new tests do prove the fixes. |
| Standard check, after my fix | `npm run check` | Passed. 0 lint errors (the same 10 warnings). 31 files, 301 tests. |
| Browser tests, after my fix | `npx playwright test -c <temp chromium config> --trace off` | Passed. 68 passed, 10 skipped, 0 failed. Includes the English and Arabic expert flows: photo, waiting state, reload during the wait, answer, make a project. Also includes the Arabic academy quiz-leak flow on all 3 sizes. |
| `scanClaims` corpus: 60+ sentences, half Arabic, all brief examples; non-critical sentences give no hit; allowed values in other units are accepted | part of `npm run check` | Passed. The corpus now has 101 sentences (52 English, 49 Arabic). It includes every sentence the brief names. |
| Invented torque rewritten or masked; document text kept out of `system`; user B blocked; one answer at a time; recording deleted | part of `npm run check` (`tests/unit/expert/*.test.ts`) | Passed. |
| Live Gemini check (Arabic photo question, at most $0.10) | not run | Not applicable: conditional in the brief ('if .env has a key'); no key exists on the owner's PC or here. |

LOGBOOK.md against CHANGES.md: all 13 files in Gemini's commit are in the log book. PRECHECK.md: all passed. No precheck errors needed fixing.

## Reviewer fixes

This fix is **large**: it changes a safety rule, and the diff is 122 inserted and 8 removed lines in 2 files. It should get a fresh review. Both files were already changed by this task, and I added no new files.

1. **`src/modules/claims/scan.ts:104-124` (`hasStartBoundary`) and `:187` (`RANGE_SEP`): Arabic ranges and numbers with an attached "و" or "ب" were not flagged at all.**
   - What was wrong: in Arabic, "and" is written attached to the next word: "بين ٢٠ و٢٥ نيوتن متر". The range rule needed a space after "و". The single number "٢٥" then failed the word-boundary check, because "و" is a letter. As a result, `شد بعزم بين ٢٠ و٢٥ نيوتن متر.` gave **no hit**, and an invented torque would be shown. The same happened to `ب٣٠ نيوتن متر`.
   - What I changed: `RANGE_SEP` now accepts `\s+و\s*`. `hasStartBoundary` now accepts a single attached proclitic letter (و ب ف ك ل) before a digit, when that letter itself starts a word.
2. **`scan.ts:187` (`RANGE_SEP`): "between 20 and 25 Nm", "30 or 32 psi" and "٢٠ أو ٢٥" flagged only the upper number.**
   - What was wrong: masking then left the lower number on screen ("between 20 and {{check}}"). The brief says a range needs both ends checked.
   - What I changed: `and`, `or`, `أو`, `او` (with spaces around them) are now range separators. The whole range becomes one hit, and both ends must be allowed. `extractAllowedNumbers` gets both ends of such a range typed by the user.
3. **`scan.ts:256-260` and new rule 5e at `:634`: a temperature named before a bare number was missed.**
   - What was wrong: "اضبط الفرن على درجة حرارة ١٨٠" and "اخبز على حرارة ٢٠٠" are the most common Arabic oven phrasing, and "a temperature of 180" is common in English. None of them was flagged.
   - What I changed: there is a new rule for a temperature word ("درجة حرارة", "حرارة", "temperature", "temp"), with up to 2 connectors, followed by a number or range. Only the number is masked. It does not fire when the number is followed by a time, count or percent word (minutes, times, ٪, دقائق, مرات…). Rules with an explicit unit still win when they overlap.
4. **`scan.ts:62`: "180ºC" was missed.**
   - What was wrong: the masculine ordinal `º` and the ring `˚` are often typed in place of `°`.
   - What I changed: both are normalised to `°` (one character for one character, so hit positions stay exact).
5. **`scan.ts:245`: bare "degrees" next to common food and plant-care words was missed.**
   - What was wrong: "اقلِ البطاطا على ١٨٠ درجة" (frying), "Store milk below 4 degrees", "Incubate eggs at 37.5 degrees" and "compost … 60 degrees" gave no hit. The brief says food and plant-care temperatures are critical.
   - What I changed: added frying words (fry/fried/deep-fry, قلي, اقل, مقلي), oil, milk, chicken, eggs, fish, incubation, compost, pasteurise and sterilise words, yoghurt, syrup, jam, canning, brewing, and the Arabic equivalents.
6. **`scan.ts:249` and `:569`: a bare "°" angle was flagged as a temperature.**
   - What was wrong: "Turn the knob 90°" and "أدر المقبض ٩٠°" became `{{check}}`, against round-1's "leave angle phrases alone". The user's "90°" also became an allowed 90 °C.
   - What I changed: a bare `°` is skipped when an angle word is near (angle, turn, rotate, bend, clockwise, زاوية, أدر, عقارب…) and no temperature word is near. "Turn the oven to 180°" is still flagged.
7. **`tests/unit/claims/scan.test.ts`: tests for all of the above.**
   - What I changed: added 18 corpus sentences (now 101: 52 English, 49 Arabic), including angle and "temperature 3 times" non-hits. I also added two focused tests (lines 202 and 227). They check that the whole range is masked, that both ends must be allowed, that ranges typed by the user are allowed, that lead-word temperatures are masked with exact text and allowed after conversion (356 °F), and that angles do not become allowed values. I confirmed these tests fail on Gemini's unfixed scanner (13 failures).

Reviewer fix commit: a861420868afc9017cbaf843b3486fc8c1c0ae5a

It was pushed to `cloud/sanad/08-ai-expert/r2/fix`, directly on top of 02d1941823b8a55dd047168da81d41b58562b48e.

## Required changes

None.

## Suggestions

- A temperature with no unit and no temperature word ("Set the oven to 180.") is still not flagged. Catching it would need a rule for "oven/iron/thermostat … to <number>". That is a judgement call between false hits and misses, so I left it out.
- `service.ts` `sendMessage`: two sends at the same instant can both pass the "one answer at a time" check, because it is done before the insert. This is still open from round 1. A unique partial index on the active job per conversation would close it.
- `service.ts` `retryMessage`: the new `message_not_failed` refusal has no test of its own. Only `already_answered` is tested.
- The live Arabic photo check from the brief did not apply now (no key). Once the owner adds a key to `.env`, it is worth running (at most $0.10).

VERDICT: APPROVED
