# Report: 26-moderation, round 3 (by the reviewer of round 2)

The reviewer of round 2 fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below.

# Review: 26-moderation, round 2

## Result in one sentence

17 of the 18 fixes from round 1 do what they say; fix 7 was incomplete, I completed it with a small change, every check passes on the final commit, and the work is approved.

This was a lean re-review. I read the review of round 1, the fix (`git diff b316e0a HEAD`), the code directly next to it, and the test summary.

## Checks I ran

The test summary of round 1 is right: GitHub run 51019404225 ended in `RESULT: PASSED`. Its commit adds one temporary workflow file to 5708dd1 and nothing else, so it ran on the same product files.

I changed code, so I ran every check again on my final commit, on GitHub, with the same script as the normal checks (`scripts/wf.sh ci-checks`). I read its log.

| Check | Command | Result |
|---|---|---|
| Habit checks (file size, empty error handlers, waits, links) | `wf.sh ci-checks` | Passed |
| Types | `npm run typecheck` | Passed |
| Lint | `npm run lint` | Passed: 0 errors, 17 warnings, the same number as before my change |
| Unit tests | `npm run test` | Passed: 323 files, 2,940 tests |
| Build | `npm run build` | Passed |
| Browser tests, all sizes | `npm run e2e` | Passed: 154 tests. 28 are skipped, the same number as before |
| Whole run | GitHub run 51036359723 | RESULT: PASSED |
| New test on the code before my fix | `npx vitest run tests/unit/moderation/queue-decisions.test.ts` (local) | Fails there, as it should |
| Merge with main | `git merge-tree` with today's main | No conflict |
| Live AI check | needs a key in `.env` | Does not apply: there is no key |

An earlier full run of mine (51029036018) ended in `RESULT: FAILED`. Every product check passed in it, but my change had made `policy.ts` 409 lines long and the limit is 400. I moved the new function to `decision-targets.ts` and ran everything again. The table shows that second run.

## Reviewer fixes

Paths are inside `projects/sanad/product/`.

1. `src/modules/moderation/decision-targets.ts`, `decision.ts`, `policy.ts`, `queue-view.ts`: fix 7 says that "dismiss" and "release" are refused for content that was never published. They were refused only while the content was waiting. When the author of a turned-down post or comment asked for a review, the queue still offered both:
   - "Show again" on a post closed the author's only review request and deleted the reason, but the post stayed hidden.
   - "Dismiss reports" on a comment published the turned-down comment.

   Both are now refused there, in the queue and in the decision itself. "Publish", "limit", "reject" and "remove" work as before. A comment hidden by reports can still be shown again.
2. `tests/unit/moderation/queue-decisions.test.ts`: a new test for item 1. The test for a double tap also passed when two warnings were sent, so it proved nothing about that. It now requires exactly one, and it fails when I take the protection out.

Reviewer fix commit: a17479dafc8b03516e341743977422f5231ec473

## What I checked most closely

- **Decision transaction (8):** every write of a decision, the audit record included, is inside the transaction. The test breaks the last write and finds nothing left behind. Cases of deleted or older content are closed outside it, so that closing is kept when the reviewer gets "already decided".
- **Who can open held items (11, 12):** only reviewers and administrators can read a held fix; others see its title and a notice, as before. Reviewers can open waiting and held posts. The reason, the review request and the project link are still sent only to the author. Reviewers do not see evidence or report texts about their own content.
- **Invisible characters (1):** the shared pattern covers everything the old one did and more, and removes no visible letter, digit or space in the tests. No safety rule became weaker.
- **Closing cases (6):** an edit closes only the cases of older versions. Deleting closes the cases of the post, its comments and the replies. The check that runs in the background leaves a closed case alone.
- **Arabic text (5):** I read `moderation.json` and the policy in both languages, and the changed lines of `community.json`. The keys match, the meaning is the same, and the Arabic reads naturally.
- **Tests:** the fix removes, skips or weakens no test.

## Required changes

None

## Suggestions

### For the final review

1. **Two open cases for one comment.** A limited comment is hidden by reports, and its author also asks for a review. If one reviewer turns it down through the request, the reports case stays open. A second reviewer who then chooses "warn" or "dismiss reports" there puts the comment back, with the warning. I confirmed this with a test. A final decision should also close the other open cases of the same content, in a way that two reviewers deciding at once cannot block each other.
2. **Turned-down posts cannot be opened from the queue.** The queue links to the post when its author asks for a review, but a reviewer gets "not found". The queue itself shows the content, so a decision is possible. A test of round 1 expects this on purpose, so opening it is a decision about access.
3. **Editing or deleting is not one transaction.** Saving a corrected post or comment, closing its old case and starting the new check are separate writes, and so are the two steps of deleting a comment. A failure in between could leave a corrected post waiting without a check.
4. **Wrong heading in one case.** A limited post that is then hidden by reports is headed "Why it was not published" (`AuthorModerationPanel.tsx`).
5. The five suggestions of round 1 are still open.

## New mistakes to avoid

- When an action is refused for one state ("waiting"), list every other state of the same content (turned down, removed, hidden by reports) and test the action in each.
- A test about two actions at once must require the exact number that may succeed, never compare the result with itself.

Run usage: model=claude-opus-5-6 tokens_in=~3000000 tokens_out=~45000 cache_read=~2700000 paid_by="Claude plan (Project Sanad thread)" minutes=86 started="2026-12-22 09:52 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/26-moderation] round 2: lean re-review fix

- moderation/decision-targets.ts, decision.ts, policy.ts, queue-view.ts: "dismiss" and "release" are
  also refused for a post or comment that was turned down and whose author asks
  for a review. Before, "show again" closed a post's only review request without
  showing it, and "dismiss reports" published a turned-down comment.
- queue-decisions.test.ts: a test for this, and the double-tap test now requires
  exactly one accepted warning.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapa1AAjVreuioerxsB

