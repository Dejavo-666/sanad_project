# Report: 28-hardening, round 7 (by the reviewer of round 6)

The Opus fixer (or the reviewer) made this fix from the review below.

# Review: 28-hardening, round 6 (lean re-review of the merge with main)

## Result in one sentence
The merge b0318d72 is right: both sides' work is kept, the two changed documents describe the new limits correctly, and nothing in task 28's code uses the changed functions in the old way; one older point about stored visitor addresses is left for the final review.

## Checks I ran
No code was changed in this review, so the full checks were not repeated: the message of commit b0318d723b0a6c4c6e71f2cff7f4ce255fb0a836 gives them for exactly this code.

| Check | Command | Result |
|---|---|---|
| Types, lint, unit, build, browser | summary in the message of b0318d72, not run again | types and build passed; lint 0 errors, 17 warnings; unit 3307 passed; browser 211 passed, 1 flaky (passed on its retry), 61 skipped, 0 failed |
| Rate limits and accounts, documents, authorization, verify page, log privacy, settings, start-up (Node 24) | `npx vitest run tests/unit/accounts tests/unit/docs tests/unit/authorization.test.ts tests/unit/senior/22-skills tests/unit/log-privacy.test.ts tests/unit/env.test.ts tests/unit/start-up.test.ts --testTimeout=60000` | 196 passed in 37 files |
| What is stored of a visitor's address at sign-up | throwaway unit test, removed again | the limit stores only a hash; the session stores a plain address (suggestion 1) |

I did not open the app in a browser. This is Linux, not Windows.

## What I found
I read the merge as `git show --remerge-diff b0318d72`. It decides three files; everything else was joined by git.

1. **The clash in `verify/[code]/page.tsx`: right.** The page has task 28's title (`DocumentTitle`) and main's count per visitor (`addressRateLimit` with the request's headers). The old calls are gone, and both tests of this page use main's new function.
2. **The two documents: true and clear.** I compared each statement with `src/server/rate-limit.ts`, the sign-in route and `.env.example`: which limits count per address, the last address of a list, the /64 network, IPv4 inside IPv6, the keyed hash, the 20 times higher shared limit, the single log line on an `https://` address and its two reason codes. One sentence holds for the limits only (suggestion 1).
3. **Files both sides changed.** There are two: the page above and `src/server/rate-limit.ts`. Task 28 added the shared per-user keys and the limit on reports; main changed the counting per address. The two do not touch each other.
   - Task 28's other code calls only `rateLimit`, `enforceRateLimit`, `deleteRateLimitKeys` and the per-user keys, and these work as before. Nothing calls `getClientAddressKey` in the old way or builds a shared key itself.
   - Task 28's stricter log filter lets main's reason codes through.
4. **The flaky browser test.** The explanation fits the code: the app has `icon.svg` and `apple-icon.png` but no `favicon.ico`, and `src/proxy.ts` leaves that address alone, so it answers 404. I did not repeat the failure. The cure is a new file, so it is not a small fix (suggestion 2). The test was not loosened.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
1. **The sign-in library stores a visitor's plain address.** `docs/SECURITY.md` now says the address "is read only from the header named in `CLIENT_IP_HEADER`". That is true for the limits, not for the whole app.
   - Proved: with `CLIENT_IP_HEADER=x-real-ip` and a different address in `x-forwarded-for`, a sign-up saved the `x-forwarded-for` address in plain text in `session.ip_address`. Better Auth reads that header by itself (`src/server/auth-instance.ts` does not set `advanced.ipAddress`).
   - Why it does not block: it is older than this merge, and it matters only online, behind a proxy that passes this header on. I did not change it, because personal data is outside a small fix.
   - How to fix: nothing in `src` reads this column, so set `advanced.ipAddress.disableIpTracking: true`, with a test that the column stays empty. If the address should be kept, say so in `docs/SECURITY.md`. Until then, begin the sentence with "For these limits,".
2. **Add a real `favicon.ico`** (for example `src/app/favicon.ico`, made from `icon.svg`). Cause: the browser now and then asks for `/favicon.ico` by itself, gets a 404, and "journey 1 repair" in `tests/e2e/full.spec.ts` rightly counts that as a console error. Do not loosen the test. Then run this journey several times without retries.
3. The open points in the reviews of rounds 3, 4 and 5 still stand.

## New mistakes to avoid
- A document that says what the app stores or reads about a person must also cover the libraries: check what the sign-in library saves (address, browser name) before writing "only" or "never".

Run usage: model=claude-opus-5-6 tokens_in=~600000 tokens_out=~12000 paid_by="Claude plan" minutes=5 started="2026-12-25 03:23 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/28-hardening] three files split to pass the file-size check, no behaviour changed

The file-size check refused the merge of the approved work (b0318d72). Code was only moved:
- src/modules/safety/service.ts (1375 to 891 lines), into three new files:
  - ai-answer.ts (134): the shape of an AI safety answer and how it is read
  - ask-ai.ts (120): the hourly limit, the prompt and the call to the AI
  - build-assessment.ts (269): one assessment from the written rules, the AI's answer and what the AI said earlier
  service.ts still exports everything it exported, so no import elsewhere changed. The new files import nothing from service.ts, and each has 'server-only'.
- src/modules/guides/components/GuideSectionClient.tsx (414 to 367 lines): the list of guide versions is now GuideVersionsList.tsx (71). The type GuideSectionGuideItem moved with it and is still exported from the old place.
- tests/unit/safety/risk-follows-job.test.ts (701 to 216 lines): split into that file (guides asked for and written), risk-judged-again.test.ts (207) and risk-readers.test.ts (150); the shared set-up is in risk-job-helpers.ts (233).

How it was made sure that nothing changed: a script moved the text, and a line-by-line comparison of the old files with the new ones shows only imports, exports, comments and the wrapping of the new component and test helper as differences. In one test two lines that change the environment became one call of the shared helper (setup.useEnv), which does the same. The list of test names is the same before and after, 36 of them from the split file.

Checks on this exact code (Node 24):
- habit check with outside links, against main's product: passed, no failure. The 5 addresses it fetched, all emergency-number sources that main already has, could not be reached from this computer, so they are not checked here (warnings only)
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found
- typecheck: passed
- lint: passed, 0 errors, 17 warnings
- unit tests: 3307 passed in 375 files, the same number as before (60 s limit per test)
- build: passed
- browser tests (phone, tablet, desktop; up to 2 retries): 212 passed, 0 flaky, 0 failed, 61 skipped, the same number of skips as before

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapKYznPcHYcm2WRqYy
Run usage: model=claude-opus-5-6 tokens_in=~900000 tokens_out=~20000 paid_by="Claude plan" minutes=53 started="2026-12-25 04:31 UTC"

