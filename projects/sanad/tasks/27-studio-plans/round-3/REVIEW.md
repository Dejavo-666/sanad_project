# Review: 27-studio-plans, round 3

## Result in one sentence

All four fixes of round 2 do what they say, their new tests fail on the old code and pass on the new, and nothing next to them is broken or weakened; the points left are small and go to the final review.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Full checks, browser tests included | summary in the review of round 2, GitHub run 51273897915 | RESULT: PASSED (the orchestrator confirmed this on GitHub); its product tree ad0062fc is the tree of 6c10fd0, checked here with `git rev-parse`. It counts as my run; not repeated |
| The two changed test files on 6c10fd0 | `npx vitest run` on `publication-rules.test.ts` and `fix-rules.test.ts` | all passed |
| The same tests on the code before the fix (`src` of 1050c7c) | the same command | the 6 new cases fail, the 9 older ones pass, so the new tests prove the fixes |
| What a reader can open when a hidden piece has a newer waiting version | a temporary test, not kept | hidden: nothing; edited while hidden: nothing; "Show again": the old published text (see Suggestions, 1) |

This was a lean re-review: the review of round 2, the fix, the functions it changes and their callers.

**The four fixes**
1. Hidden piece edited or restored: right. Both go through `saveStudioVersion`, which clears the published version under the row lock, also when the third report arrives while the reviewer is typing.
2. Hiding during or after a rewrite: right. The hide rule now covers every state in which readers can see a piece. A rewrite that ends after the hiding cannot save its text or change the status.
3. Editing after a failed rewrite: right. It is refused while a rewrite waits or runs, and a late job cannot overwrite the saved text.
4. Restoring a shared fix: right. Stored versions are only ever texts that were live before, and only the "new number" check is relaxed. Private details, links, raw codes, fixed parts and the risk level are still checked.

**Other ways to an old text.** Only `reader.ts` gives studio pieces to readers (library list, field page, piece page), in both languages, and each of its two queries needs a published version and a status other than hidden. The search does not cover studio pieces, no page or answer of theirs is cached, there is no offline copy, and old versions are only given to reviewers and administrators. Shared fixes keep their own status when they are edited or restored.

**Guard, tests and wording.** The fix only adds tests; no skip, no switched-off rule. The new sentence is clear in English and natural and faithful in Arabic.

## Reviewer fixes

None

## Required changes

None

## Suggestions

For the final review:
1. `components/StudioReviewActions.tsx` (`showsAgainAs`) and `status.ts` (`statusAfterShow`): when a hidden piece has a newer version that nobody published yet, "Show again" makes the old, possibly reported text readable again, but the message only says "It is waiting for review again." A hidden piece cannot be published directly (409), so a reviewer who wants to publish the newer text is led to press this button. It was so before this fix, and a person has to press "Show again", so it does not block. Best repair: allow publishing the newest version directly from hidden, and say in the message that readers see the earlier version again. Until then, editing and saving the hidden piece keeps the old text away. Marking the last report as looked at has the same effect, as a locked test requires.
2. `components/PieceEditForm.tsx`: the choice of sentence looks only at "hidden". For a piece that was never published, or that waits for review after being edited while hidden, it still says "Readers keep seeing the published version until then", although readers see nothing. Choose the sentence by whether readers can open a published version.
3. `admin/content/[id]/page.tsx`: while a rewrite waits in the queue (status draft, no error) the edit form and "Use this version" are still shown, and saving answers "Somebody else has already changed this". Hide them in that state, as is done while the AI is writing.
4. `review-actions.ts` (`retryPiece`), from reading the code: hide a piece with a newer waiting version while the AI writes, show it again and press "Write again" before the old job ends. The new request gets the old job's id, that job then stops with a conflict, and the piece stays a draft without a job or an error message. Pressing "Write again" once more repairs it.
5. With automatic publishing switched on, a piece that was reported, edited while hidden and then written again by AI can be published without a person if its risk is low. The text is new, not the reported one, but a piece with open reports should wait for a person.
6. The five points under Suggestions in the review of round 2 are still open.

## New mistakes to avoid

- When a fix changes who can see something, read every sentence and message on that screen again: a note such as "readers keep seeing the published version" must follow what readers can really open, not only the status.

Run usage: model=claude-opus-5-6 tokens_in=~600000 cache_read=~470000 tokens_out=~14000 paid_by="Claude plan (Project Sanad thread)" minutes=6 started="2026-12-23 08:14 UTC"

VERDICT: APPROVED
