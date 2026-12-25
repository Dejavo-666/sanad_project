# Review: 28-hardening, round 7 (lean re-review of the file split)

## Result in one sentence
Commit f34dbae3 only moves code: the safety service, the guide versions list and the tests do the same as in b0318d72, and the three files that stopped the merge now pass the file-size check.

## Checks I ran
No code was changed in this review. The full checks (lint, all unit tests, build, browser tests) are therefore taken from the message of commit f34dbae325d241cde9a55a9c3658632b1ccb9249, which gives them for exactly this code. The others I ran myself, on Node 24.24.0.

| Check | Command | Result |
|---|---|---|
| Habit check, against main's product | `wf.sh habits-baseline`, then `habit-checks.mjs check <product> --links`, as `scripts/wf.sh` calls it | passed, no failure; the 5 emergency-number links could not be opened from here (network blocked), so they are not checked |
| Types | `npm run typecheck` | passed |
| Safety, guide and task 28 unit tests | `npx vitest run tests/unit/safety tests/unit/guides tests/unit/senior/28-hardening --testTimeout=60000` | 317 passed in 19 files |
| The split test file, before and after | the old file and the three new ones, each run on this code (temporary copy, removed again) | 36 and 36 tests, same names, all passed |
| Lint, all unit tests, build, browser | summary in the commit message, not run again | lint 0 errors, 17 warnings; unit 3307 passed; build passed; browser 212 passed, 0 flaky, 0 failed, 61 skipped |

This is Linux, not Windows. I did not open the app in a browser.

## What I found
I compared the old and new files by script, both by content and by the order of the lines, and read every line that is not a pure move.

1. **Safety service: only moved.**
   - `assessRisk`, the lock, the repeat when a job changes meanwhile, and the saving stayed in `service.ts` and are not in the diff.
   - The moved functions are the same line for line, in the same order. That includes what keeps the AI's earlier level, rules, hazards and questions; the "caution" minimum without an AI answer; the hourly limit; and the handling of a failed AI call.
   - The only differences are imports, comments and the word `export`.
2. **Imports and visibility: right.**
   - No circular import: the new files use only `rules`, `types` and, for two of them, `ai-answer`; none imports `service.ts`.
   - All three new files start with `server-only`, and `service.ts` still has it.
   - `service.ts` exports the same names as before. The functions that are now exported from the new files are imported only inside the safety folder.
3. **Guide versions list: same screen.** The new component gets the same project, language and list, uses the same messages (`workspace`), and shows nothing when the list is empty, as before. The props of `GuideSectionClient` did not change.
4. **Tests: all kept.**
   - All 25 test blocks (36 tests when run) are there. 24 are identical. In "the written rules decide without any AI", two lines became `setup.useEnv(...)`, which does the same two things; its assertions are unchanged.
   - Every test still gets its own database, person, settings and scripted AI, and the clean-up after each test is the same.
5. **Log book:** it lists the same 10 files as the commit. No user-facing text changed.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
For the final review:
- The open points of rounds 3 to 6 still stand.

Run usage: model=claude-opus-5-6 tokens_in=~400000 tokens_out=~11000 paid_by="Claude plan" minutes=7 started="2026-12-25 05:24 UTC"

VERDICT: APPROVED
