# Report: 08-ai-expert, round 4 (by the reviewer of round 3)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 08-ai-expert, round 3

## Result in one sentence

The round-2 reviewer's scanner changes work and every check passed, but my own probe found three more problems. Its new angle rule hid real temperatures. Its new "temperature word, then a number" rule missed "should be" and "must not exceed". The service let two messages sent at the same moment both start an answer. I fixed all three with tests, ran every check again, and approve. My fix is **large**, so it needs another fresh review.

## Checks I ran

All commands ran in `.wt/sanad-08-ai-expert/projects/sanad/product` with Node 24, after `npm ci --ignore-scripts`. The browser tests ran in **Chromium** (`/opt/pw-browsers/chromium`), not in Microsoft Edge. They used a temporary copy of `playwright.config.ts` with only `channel: 'msedge',` removed and `launchOptions: { executablePath: '/opt/pw-browsers/chromium' }` added, plus `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` and `--trace off`. I deleted that file afterwards, and it is not in the commit. `npm run e2e` runs `npm run build` in its web server, so the production build was checked as well.

| Check | Command | Result |
|---|---|---|
| Standard check on round 3 as delivered (a861420) | `npm run check` | Passed. Typecheck clean. Lint: 0 errors and 10 warnings, all in files this task did not change. 31 files, 301 tests. |
| Browser tests on round 3 as delivered | `npx playwright test -c <temp chromium config> --trace off` | Passed: 68 passed, 10 skipped (the tablet expert runs are skipped on purpose, as in earlier rounds), 0 failed. |
| My own probe of `scanClaims` | about 115 English and Arabic sentences of my own, through `npx tsx` with a temporary script outside the repository (now deleted) | Every torque, pressure, electrical, thread, pipe, clearance, fluid and dose sentence was caught in both languages, including Arabic-Indic digits, "و٢٥" ranges and "ب٤٥٠ غرام". Ordinary text was left alone: times, counts, money, percentages, ages, distances over 1 m, step numbers, "steps 2 and 3", "between 20 and 30 dinars", "2 or 3 times". Found 3 temperature misses (see Reviewer fixes 1 and 2). |
| Two messages sent at the same moment | new unit test `Promise.allSettled([sendMessage, sendMessage])` on a861420 | **Failed**: both messages were stored and both started an answer job (see Reviewer fix 3). |
| My new tests fail without my fix | the new `scan.test.ts` and `service.test.ts` run against the `scan.ts` and `service.ts` of a861420 | Scanner: 9 failed. Service: 2 failed. So the new tests prove the fixes. |
| Standard check after my fix | `npm run check` | Passed. 0 lint errors (the same 10 warnings). 31 files, 315 tests. |
| Browser tests after my fix | `npx playwright test -c <temp chromium config> --trace off` | Passed: 68 passed, 10 skipped, 0 failed. This includes the English and Arabic expert flows on phone and desktop (ask with a photo, waiting state, reload during the wait, answer, make a project) and the Arabic academy flow. |
| `scanClaims` corpus: 60+ sentences, half Arabic, all brief examples; non-critical sentences give no hit; allowed values in other units are accepted | part of `npm run check` | Passed. The corpus now has 111 sentences (57 English, 54 Arabic), including every sentence the brief names. |
| Invented torque rewritten or masked; document text kept out of `system`; user B blocked; one answer at a time; recording deleted | part of `npm run check` (`tests/unit/expert/*.test.ts`) | Passed. "One answer at a time" now also covers two sends at the same moment, and a retry racing a send. |
| Live Gemini check (Arabic photo question, at most $0.10) | not run | Not applicable. The brief runs it only if `.env` has a key, and no key exists on the owner's computer or here. |

LOGBOOK.md against CHANGES.md: the round-3 commit changed `scan.ts` and `scan.test.ts`, and both are in the log book. Nothing is missing. Round-2 review: it had no required changes. Its 7 fixes are in the code, and its tests pass.

## Reviewer fixes

My fix is **large**: 237 lines added and 16 removed in 4 files, and it touches a safety rule (the claim checker) and the "one answer at a time" rule. It needs another fresh review. All 4 files were already changed by this task, and I added no new files.

1. **`src/modules/claims/scan.ts`, rule 5b (bare `°`): the round-2 angle rule hid real temperatures.**
   - What was wrong: a bare `°` was skipped whenever any angle word ("turn", "rotate", "لف"…) appeared within 48 characters and no temperature word did. So "Turn off the power and let the element cool to 40°." and "After you turn it off, wait until it reaches 40°." gave **no hit**. An invented temperature in such a sentence would have been shown. Before round 2, these were flagged.
   - What I changed: the new `looksLikeAngle()` (around line 267) skips a bare `°` only in these cases:
     - an angle word is in the same instruction just before the number (the text is cut at `. , ; :`, "and", "then", "until", "ثم", "حتى", "و"…);
     - or an angle noun comes right after the number ("45° elbow", "90° angle", "٩٠° باتجاه عقارب الساعة").
     - A temperature word anywhere within 48 characters still wins, and a value over 360 or below 0 is never an angle.
     - I added "cool", "coolant", "radiator", "يبرد" and "تبرد" to the temperature words.
     - "Turn the knob 90°", "Rotate the steering wheel all the way by 180°" and "أدر المقبض ٩٠°" stay unmasked.
2. **`scan.ts` `TEMPERATURE_LEAD_CONNECTOR` / `NOT_TEMPERATURE_FOLLOWER` (around lines 294-297) and rule 5e: common temperature sentences were missed.**
   - What was wrong: round 2's new rule only allowed connectors like "of", "to", "at", "على". "The coolant temperature should be 90 to 105.", "The temperature must not exceed 60.", "درجة الحرارة المطلوبة ٣٧٫٥ للتفقيس." and "درجة الحرارة يجب أن تكون ٢٥." gave no hit.
   - What I changed: added connectors such as "should / must / be / not / exceed / at least / below / above / max", "المطلوبة / المناسبة / يجب / أن / تكون / لا / تتجاوز / أقل / أعلى / فوق / تحت". Up to 4 connectors are now allowed (was 2). To keep ordinary text unmasked, the words that stop a hit now also include counts: "points", "readings", "sensors", "people", "نقاط", "قراءات", "أشخاص". "Check the temperature at 2 points." and "Take the temperature reading 3 times." still give no hit.
3. **`src/modules/expert/service.ts` `sendMessage` / `retryMessage`: two requests at the same moment both started an answer.**
   - What was wrong: the "unfinished answer" check ran before the insert, with no lock. My new test sends two messages at once, and both were accepted with two jobs. The brief says a second message while an answer is unfinished must get `conflict`. Earlier reviews listed this only as a suggestion.
   - What I changed: added `withConversationLock()` (around line 120). It keeps a per-conversation queue on `globalThis`, so every route bundle of the server process shares it. `sendMessage` and `retryMessage` now run their bodies (moved unchanged into `sendMessageLocked` / `retryMessageLocked`) one after another for the same conversation. The function signatures did not change. The lock covers one server process, which is how this app runs (`next start`). See the suggestions for several processes.
4. **Tests.**
   - `tests/unit/claims/scan.test.ts`: 10 corpus sentences (5 English, 5 Arabic; 6 must be flagged, 4 must not) and 2 focused tests. They check the exact masked text, so a temperature after an earlier angle is masked and the angle is not. They also check values over 360, real angles in both languages, "should be / must not exceed" in both languages, and counts after a temperature word.
   - `tests/unit/expert/service.test.ts`: two sends at the same moment (exactly one accepted, the other gets `409 conflict`, one job, one stored message). Also a retry refused with `message_not_failed` (a round-2 suggestion), and a retry racing a new send (exactly one job).

Reviewer fix commit: 7c62913d0ed5f21f0ed3921dda92d01e919be314

It is pushed to `cloud/sanad/08-ai-expert/r3/fix`, directly on top of a861420868afc9017cbaf843b3486fc8c1c0ae5a.

## Required changes

None.

## Suggestions

- An angle with no angle word nearby is still masked as a temperature: "Cut the trim at 45° and glue it.", "Hold the drill at 90° to the wall." An angle is also masked when a temperature word is within 48 characters ("Turn the knob 90° and let it cool to 40°" masks both numbers). This is on the safe side (the user sees "check the manual"), so I left it.
- "Turn the dial to 220°." (no oven word, value under 360) is still read as an angle. This is a judgement call between false hits and misses.
- A temperature with no unit and no temperature word ("Set the oven to 180.") is still not flagged. This was already noted in round 2.
- If the app ever runs as several server processes on one Postgres database, the in-process lock is not enough. A unique partial index on the active `expert.answer` job per conversation would then be needed.
- Only `answer`, `nextStep` and `followUps` are scanned, as the brief says. `safety.message`, `askFor` and `identified.basis` are shown too. Consider scanning them in a later task.
- Once the owner adds a key to `.env`, run the live Arabic photo check from the brief (at most $0.10).

VERDICT: APPROVED
