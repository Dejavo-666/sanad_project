# Review: 26-moderation, round 3

## Result in one sentence

The fix is right: a turned-down post or comment can no longer be "shown again" or have its "reports dismissed" by mistake, nothing a reviewer needs is refused, every check passed on the same product files, and the work is approved.

This was a lean re-review. I read the review of round 2, the fix (`git diff 5708dd1 a17479d`), the code directly next to it, and the test summary.

## Checks I ran

The full checks are those of GitHub run 51036359723. I read its job log. Its commit (ecfa633) adds one temporary workflow file to a17479d and nothing else; the product folder is identical in both (tree `bbf5dec8`).

| Check | Command | Result |
|---|---|---|
| Habit checks | `wf.sh ci-checks` (GitHub) | Passed |
| Types, lint, build | `npm run typecheck`, `lint`, `build` (GitHub) | Passed |
| Unit tests | `npm run test` (GitHub) | Passed: 323 files, 2,940 tests |
| Browser tests | `npm run e2e` (GitHub) | Passed: 154 tests, 28 skipped |
| Whole run | GitHub run 51036359723 | RESULT: PASSED |
| Moderation tests | `npx vitest run --testTimeout=60000 --hookTimeout=60000 tests/unit/moderation tests/unit/senior/26-moderation` (local) | Passed: 252 tests |
| New test on the code before the fix | the same test file with `src/modules/moderation` of 5708dd1 (local) | Fails there, as it should |
| Every state with every action | temporary test, not committed (local) | See below |
| Merge with main | `git merge-tree` with today's main | No conflict |
| Live AI check | needs a key in `.env` | Does not apply: there is no key |

My first two local runs, with the normal limit of 5 seconds per test, had 5 and 8 failed tests. In the second run all 8 were timeouts; I did not keep the details of the first. This machine is slower and has Node 22, not 24. With a longer limit all 252 pass, and on GitHub they pass with the normal limit.

## Reviewer fixes

None

## What I checked most closely

I tried seven actions (all except "suspend") on posts and comments in 12 combinations of state and case, and compared what the queue offers with what the decision accepts. They agreed in every case.

- **Posts:** "dismiss" and "release" are refused while a post waits and after it was turned down. A published or limited post held by reports can still be shown again.
- **Comments:** the same. A comment hidden by reports can still come back, and a limited one comes back with its warning.
- **Lessons:** unchanged. They take only "dismiss" and "release" (read in the code; the test for held lessons passes).
- **Solutions:** unchanged. The new rule leaves them out on purpose, because "release" really does show a held solution again (read in the code).
- **Nothing needed is refused:** "publish", "limit", "reject", "remove" and "warn" work in every state where they worked before. A reviewer who agrees with the first decision uses "reject". Work only a professional may do still takes only "limit", "reject" and "remove".
- **Tests and rules:** no test, check or safety rule is weaker. The double-tap test is stricter than before.
- **Log book:** it lists the same five files as `CHANGES.md`.

## Required changes

None

## Suggestions

### For the final review

The whole list "For the final review" in `round-2/REVIEW.md` (items 1 to 5) is still open. New points, all older than this fix:

1. **A limited post loses its reason.** "Dismiss reports" and "Show again" on a limited post leave it limited but delete the reason the author sees (`decision-targets.ts`, the post part of `applyDecisionToTarget`). When the case is the author's review request, that request is also closed and cannot be made again. Readers still see the warning, and the case and decision records remain. Suggested fix: keep the reason of a limited post, as comments already do, and do not offer the two actions on a review request.
2. **A warning closes a review request.** "Warn" on a turned-down or limited post or comment whose author asks for a review closes the request without deciding on it. By the code, "suspend" does the same. The case should stay open, as it does for waiting content.
3. **A wrong word in the record.** "Dismiss reports" or "warn" on the review request of a limited comment records the result "published", but the comment stays limited.
4. **Removed content with a second open case.** "Dismiss reports" there deletes the reason of a removed post, and "publish" or "limit" shows the content again. Item 1 of the round 2 list (close the other open cases) would also solve this.

## New mistakes to avoid

- An action that leaves the content in the same state must not delete the reason for that state or use up the author's only review request.

Run usage: model=claude-opus-5-6 tokens_in=~600000 tokens_out=~17000 cache_read=~480000 paid_by="Claude plan (Project Sanad thread)" minutes=~9 started="2026-12-22 11:20 UTC"

VERDICT: APPROVED
