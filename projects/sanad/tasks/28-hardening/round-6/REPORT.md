# Report: 28-hardening, round 6 (by the reviewer of round 5)

The Opus fixer (or the reviewer) made this fix from the review below.

# Review: 28-hardening, round 5 (lean re-review)

## Result in one sentence
Both items of round 4 are done and right: every way to instructions now uses the safety level of the job as it is now, and a late answer can no longer save an older judgement; one very unlikely gap in the order of reading is left for the final review.

## Checks I ran
No code was changed in this review. The full checks were not repeated: the message of commit ffd3b3b5930e7b0a419a8404729170df662188c0 gives them for exactly this code.

| Check | Command | Result |
|---|---|---|
| Types, lint, unit, build, browser | summary in the message of ffd3b3b5, not run again | types and build clean; lint 0 errors, 17 warnings, none new; unit 3299 passed; browser 212 passed, 61 skipped, 0 failed |
| Safety, guide, farm and document tests (Node 24) | `npx vitest run tests/unit/safety tests/unit/guides tests/unit/farm tests/unit/docs --testTimeout=60000` | 321 passed in 16 files |
| Order of reading in the guide job, AI failing once, ticks made before the new check | throwaway unit tests with a scripted AI, removed again | ticks made before the new check do not count; the two weaknesses found are suggestions 1 and 2 |

A fourth throwaway test, about products with several candidates, stopped on a mistake in its own set-up. I judged that point by reading the code. I did not open the app in a browser. This is Linux, not Windows.

## What I found on the five points
1. **Round 4's two items: done.**
   - The level is judged again after a confirmed product, an edited description and a changed irrigation plan. I followed it in the code for the guide request, the guide job (before writing and before saving, also for a reused saved fix), the farm guide, the project, guide, step and print pages, the assistant and its photo checks, final checks and records, pictures, captured fixes and moderation. A project started from an old record is judged when one of its pages is opened.
   - A late answer is not saved: the fingerprint is compared again under the project lock, and the AI is called outside every lock and transaction.
   - An unchanged job does not ask the AI again, and requests at the same moment share one call.
   - No dead end: without a key, over the limit or with a failing AI the written rules decide. After three changes in a row the project page shows **Check again**; the guide, step and print pages show the general error page with its retry button.
2. **The fixer's departures: safe.**
   - Judged are the item type, the chosen product (every candidate when none was chosen), all attributes, the possible faults with their signs, and the urgent safety text. Left out are only the app's questions, its reasons and evidence, and candidates that were not chosen. Masking serial numbers is right, because this text goes to the AI.
   - Half-written text is dropped only when the job's fingerprint changed.
   - Unticking every box after any change of the text costs a few ticks after a spelling correction. The app cannot know which change matters, so this is the right side.
3. **Changed tests: none proves less.**
   - The assistant helper saves the fingerprint, as round 4 asked. The moderation test makes the function fail that is used now. The two page tests replace the level by a stand-in, and the print page test gained a case.
   - The two replaced cases ("stored", "assessed once") are now tested on the real service with the AI calls counted, which proves more than the stand-ins did.
4. **Texts: true, clear and right in safety.** The English and Arabic say the same, and the Arabic is natural. The names in the guides are the ones on the screen. One sentence is not exact in rare cases (suggestion 4).
5. **The rule of round 3 holds.** Without an AI answer the AI's earlier level, hazards and named rules stay, also for a changed job. The quick reading without the AI takes the higher of the saved level and the written rules, never a lower one.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
1. **The guide job reads the job before it judges it** (`src/modules/guides/service.ts`, `executeGuideGeneration`: `projectRow` and `product` are read before `riskForGuideJob`).
   - Proved: the job starts with "replace the gas pipe"; while the safety check waits for the AI, the description is changed to a picture shelf. The level becomes "low", but the guide is planned from the gas text. The check before saving sees no change, because it compares only the fingerprints of the two judgements.
   - Why it does not block: it needs a change to dangerous work after the guide was asked for, and a change back within the few seconds of the safety check. Not new: before this fix no change at all was noticed.
   - How to fix: read `projectRow` and `product` again after `riskForGuideJob`, then compare the fingerprint of the present job (`readJobText`) with `risk.basis`; when it differs, judge again. Test it with the case above. I did not do it, because a reviewer may not change safety rules as a small fix.
2. **After a failed AI call a job is not judged by the AI again until its text changes.** Proved: the AI had said "professional only", the description was corrected while the AI failed, and the level stays "professional only" also when the AI works again. This is the safe side, but no button helps the person. A **Check again** button for results made without the AI would.
3. When a guide written at "high" belongs to a job that is now "professional only", step 1 shows the stop notice but no longer its boxes, so the step can be marked as done. Blocking the step would be clearer.
4. `errors.safetyLevelChanged` ("its safety level is higher now") is shown for every "conflict" of a guide job, also when only boxes must be ticked again or the job changed three times. Send the exact code with the failed job.
5. When the assistant refuses to add an answer to a guide because the job became "professional only", the person sees only a general message. Name the reason.
6. The points for the final review and for the owner in the reviews of rounds 3 and 4 that this fix did not settle still stand.

## New mistakes to avoid
- Judge and use the same text: read the project after its safety level was judged, or compare the fingerprint of the text that is really used. A check that only compares two judgements misses a change between reading and judging.

Run usage: model=claude-opus-5-6 tokens_in=~900000 tokens_out=~22000 paid_by="Claude plan" minutes=6 started="2026-12-25 02:11 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/28-hardening] main merged into the work

Merges main (e8b708df) into the approved work of task 28 (ffd3b3b5).

What clashed: only the import lines of src/app/[locale]/(public)/verify/[code]/page.tsx. Both sides stay: the page title of task 28 (DocumentTitle) and main's count per visitor (headers from next/headers, addressRateLimit).

Other changes made in this merge, because the texts no longer fitted main's new limits:
- docs/SECURITY.md: how sign-up, sign-in and certificate checks are counted per visitor address, what CLIENT_IP_HEADER does, the shared count with a 20 times higher limit while the address is unknown, and the log line rate_limit.address_unknown.
- docs/GOING-ONLINE.md: a new step 6 under HTTPS: set CLIENT_IP_HEADER, when to leave it empty, and which address of a list counts, as .env.example explains it.

Looked at and left as they are: doctor lists the settings from .env.example, so it names the new one by itself; the start-up check validates it through getEnv; the reason codes of rate_limit.address_unknown pass task 28's stricter log filter; the tests that search the source for rate-limit keys; the lesson counts.

Test summary (Node 24, on this exact code):
- typecheck: passed
- lint: passed, 0 errors, 17 warnings
- unit tests: 3307 passed in 373 files (60 s limit per test)
- build: passed
- browser tests (phone, tablet, desktop; up to 2 retries): 211 passed, 1 flaky, 61 skipped, 0 failed
- the flaky one: full.spec.ts "journey 1 repair" (English, desktop) failed once and passed on its retry. Cause found by repeating it: the browser now and then asks for /favicon.ico by itself, the app has none, and the test counts the 404 in the console as an error. This merge changes no icon, layout or guide file, so it is left as it is.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapKYznPcHYcm2WRqYy
Run usage: model=claude-opus-5-6 tokens_in=~1200000 tokens_out=~16000 paid_by="Claude plan" minutes=66 started="2026-12-25 02:18 UTC"

