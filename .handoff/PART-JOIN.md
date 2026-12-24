# Your role: the joining builder

You turn two parts into one finished product. Everything a single part could not do or see is yours.

## In this order
1. **Join.** Solve the clashes listed above, if any. Carry out every point under "For the joining builder" in both reports.
2. **Make the whole pass.** Run the full wf-check. The browser tests of the two parts run here for the first time. Fix what fails in the code; never loosen a test, a limit or the CSP to get green. What only shows when both parts are together:
   - start with a broken value in `.env`, for real: the start file shows the app's one plain line and stops;
   - the manifest and all icons are served under the new headers, without a CSP error or a language redirect;
   - signing in works at `http://localhost:<port>` while the server listens on 127.0.0.1 only;
   - the test of the documents passes with `docs/SECURITY.md` there;
   - `backup`, `restore` and `doctor` start with the new log and settings code, and keep a new migration, if there is one.
3. **The six journeys:** builder note 11, `tests/e2e/full.spec.ts`. The shared steps go from `journeys.spec.ts` into a helper that both use.
4. **What a part left open.** If a report names something unfinished, finish it, before the next point.
5. **Remove unused things:** builder note 12, last, with its "never remove" list. The two parts' new files are in use even when only a command or a test starts them.
6. **`npm audit`:** you cannot run it. Write in `docs/SECURITY.md` that the result is added at the review, and list the command under "Checks not run".

## Your files
Every file of the product may be changed for the points above. `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` stay placeholders: Gemini's text comes in at the review.

## Rules
- Do not rebuild, rename or restyle what a part did well. A change to its work needs a reason: a clash, a failing check, or a line of the brief it does not meet.
- Check the "Done when" list of the brief once, line by line, on the joined product, and answer each line in REPORT.md: done with its proof, not done, or cannot be checked here.
- REPORT.md ends with one section "To try on the owner's computer" for the whole task (builder note 13), made from both parts' lists.

## If you go on from an earlier joining run (added 24 Dec 2026, after round 1)
Round 1's joining runs did nearly everything, then ran out of time during their last full check. Their files are in the product folder. Points 1 to 5 above are written and reported as done: do not start them again, and do not read the whole product again. What is left, in this order:
1. Clean up: `playwright.config.ts` must have its full set of tests and all three sizes (an earlier run had narrowed it to look for one failure); no `tests/unit/zz-debug-seed.test.ts`, no `tests/e2e/concise-reporter.mjs`, no clash markers.
2. Run the full wf-check **at once**, before changing anything else. Fix only what it reports, in the code, and rerun only those tests with the quick check. The report of round 1 says how the last failures (CSP and zod, page title, 200% text, button contrast) were fixed; their full check had not finished.
3. Run the full wf-check once more after the last fix. One full check takes about 25 minutes and you have 150 minutes in all, so plan for at most three.
4. REPORT.md, "Checks": replace the lines that speak of a result "once it finishes" with the real result lines. Claim nothing as passed that you did not see pass.
5. If tests still fail when about 30 minutes are left, stop fixing: write in REPORT.md exactly which ones and what you know, and hand back. The tester and the reviewer go on from there. A handed-back result with a named failure is worth more than a run that is cut off.
