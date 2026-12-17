# Review: 08-ai-expert, round 4

## Result in one sentence

The round-3 reviewer's changes (stricter angle rule for a bare `°`, more "temperature word, then a number" phrasings, and a per-conversation lock so only one answer can start at a time) are correct, every check passed when I ran it, and I found nothing that needs fixing.

## Checks I ran

All commands ran in `.wt/sanad-08-ai-expert/projects/sanad/product` at commit 7c62913, with Node 24.24.0 first on PATH, after `npm ci --ignore-scripts`. The browser tests ran in **Chromium** (`/opt/pw-browsers/chromium`), not Microsoft Edge. I used a temporary copy of `playwright.config.ts` with only `channel: 'msedge',` removed and `launchOptions: { executablePath: '/opt/pw-browsers/chromium' },` added under `use:`, with `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` and `--trace off`. I deleted the copy afterwards. The web server of `npm run e2e` runs `npm run build`, so the production build was checked too.

| Check | Command | Result |
|---|---|---|
| Standard check | `npm run check` | Passed. Typecheck clean. Lint: 0 errors, 10 warnings (`window.location.assign` and unused names, none in this round's 4 files). 31 test files, 315 tests passed. |
| Browser tests, both languages | `npx playwright test -c <temp chromium config> --trace off` | Passed: 68 passed, 10 skipped, 0 failed. The English and Arabic expert flows (ask with a photo, reload during the wait, receive the answer, make a project) passed on phone and desktop. The tablet expert runs are skipped on purpose by `test.skip` in `expert.spec.ts`, as in earlier rounds. |
| `scanClaims` corpus: 60+ sentences, half Arabic, all brief examples, non-critical ones give no hit, allowed values in other units accepted | part of `npm run check` (`tests/unit/claims/scan.test.ts`) | Passed. 111 sentences (57 English, 54 Arabic). |
| Invented torque rewritten or masked; document text kept out of `system`; user B blocked; one answer at a time; recording deleted | part of `npm run check` (`tests/unit/expert/*.test.ts`) | Passed. |
| The new concurrency tests prove the lock | made `withConversationLock` call `fn()` directly for one run of `npx vitest run tests/unit/expert/service.test.ts`, then put the file back (git shows no change) | Without the lock, the 2 new tests fail (both sends accepted, two jobs). With it, they pass. So the tests really prove the fix. |
| My own probe of the changed scanner rules | about 40 sentences through `npx tsx` with a temporary script outside the repository (deleted) | Real temperatures after an angle word in an earlier part of the sentence are now caught ("Rotate the valve, then heat to 60°", "Turn off the heater and let it drop to 50°", "أطفئ السخان ثم انتظر حتى تصل إلى ٥٠°"). Temperatures next to oven, thermostat and iron words are caught. Real angles stay unmasked ("Bend the pipe to 45°", "Tilt the panel 30° toward the sun", "a quarter turn (90°) clockwise", "اثن الأنبوب ٤٥°"). Counts and times after a temperature word stay unmasked. A few unit-less Arabic and English phrasings are still missed (see Suggestions). The brief does not require these. |
| Log book against CHANGES.md | read both | The commit changed `scan.ts`, `service.ts`, `scan.test.ts` and `service.test.ts`. All 4 are in LOGBOOK.md. Nothing is missing. |
| Earlier review (round 3) | read it | It had no required changes. All 3 of its fixes are in the code as described. |
| Secrets | grep for key-like strings in `src` and `tests` | Only the existing fake `AIzaSyFakeKey...` value in `tests/unit/ai/ai-wrapper.test.ts`, which this round did not touch. No `.env` file. |
| Live Gemini check (Arabic photo question) | not run | Not applicable. The brief runs it only if `.env` has a key, and there is no key. |

Code review notes on `service.ts` `withConversationLock`:
- The chain of promises never rejects, because each link waits only on a `release` that is always called in `finally`.
- The map entry is removed when the last waiter finishes, so the map does not grow.
- The signatures of `sendMessage` and `retryMessage` did not change, and no other code queues `expert.answer` jobs.
- The lock is taken before the ownership check. Another user who knows a conversation id could only make requests to it wait a moment. They cannot read or write anything, because `requireOwnedConversation` still runs inside the lock.

## Reviewer fixes

None.

## Required changes

None.

## Suggestions

### For the final review

- `src/modules/claims/scan.ts`, `TEMPERATURE_LEAD_CONNECTOR`: some temperatures with no unit are still missed. Examples: "درجة الحرارة يجب ألا تزيد عن ٣٠." and "يجب الا تتجاوز ٣٠" (`ألا`/`الا` are not connectors), "The temperature should never exceed 60.", and "should not go above 70" (`never`, `go` are not connectors). The brief only requires numbers next to a °C/°F unit, so these do not block approval. Adding `ألا|الا|never|go` to the connector list would close them.
- The safe-side false hits from round 3 are still there, for example "Hold the drill at 90° to the wall.", "لف المقبض حتى ٦٠°" (`حتى` counts as a clause break) and "The temperature is 1 of 3 readings.". The user sees "check the manual" in these cases, so nothing unsafe is shown.
- The lock in `service.ts` covers one server process only. If the app ever runs more than one process on the same database, a unique partial index on the active `expert.answer` job for each conversation would be needed.
- The lock is keyed only by conversation id and is taken before the ownership check. It is harmless now. Checking ownership first, or keying the lock by user and conversation, would keep one user's requests from ever waiting on another's.
- `safety.message`, `askFor` and `identified.basis` are shown but not scanned. The brief only asks for `answer`, `nextStep` and `followUps`, but consider scanning these later.
- When the owner adds a key to `.env`, run the live Arabic photo check from the brief (at most $0.10).

VERDICT: APPROVED
