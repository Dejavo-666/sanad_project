# Report: 26-moderation, round 2 (by the reviewer of round 1)

The reviewer of round 1 fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below.

# Review: 26-moderation, round 1

## Result in one sentence

The moderation work does what the brief asks, and after the fixes below, which an earlier Opus 5.5 reviewer began and I (claude-opus-5-6) checked and extended, every check passes, so it is approved.

## Checks I ran

I ran these on the final fix commit. The full checks ran on GitHub through a temporary workflow that calls the same script as the normal checks (`scripts/wf.sh ci-checks`). I read its log.

| Check | Command | Result |
|---|---|---|
| Habit checks (file size, empty error handlers, fixed waits, links) | `wf.sh ci-checks` | Passed |
| Types | `npm run typecheck` | Passed |
| Lint | `npm run lint` | Passed, 0 errors, 17 warnings |
| Unit tests | `npm run test` | Passed: 323 files, 2,939 tests |
| Build | `npm run build` | Passed |
| Browser tests, all sizes | `npm run e2e` | Passed: 154 tests. 28 are skipped, as in the runs before: they sit in other tasks' files and limit a test to one screen size. The moderation browser test skips nothing |
| Whole run | GitHub run 51019404225 | RESULT: PASSED |
| New lint warnings against main | ESLint on both, compared (local) | None: 17 and 17. I compared before the last test-file split; after it, lint on that test folder gives 0 warnings |
| Policy table | `npx vitest run tests/unit/moderation/policy.test.ts` | 26 of its rows are Arabic, and a test holds the table to at least 40 cases, half Arabic |
| Merge with main | `git merge-tree` with today's main | No conflict |
| Live AI check | needs a key in `.env` | Does not apply: the brief asks for it only if there is a key, and there is none |

An earlier full run of mine (51011448126) ended in `RESULT: FAILED`. Every product check passed in it, but my own new test file had 746 lines and the limit is 600. I split it into three test files and one helper file, changed no test, and ran everything again. The table shows that second run.

## Reviewer fixes

Items 1 to 5 were begun by the earlier Opus 5.5 reviewer, whose session stopped before a verdict. I checked each one: it is right, small, and weakens no test or safety rule. Items 6 to 18 are mine. Paths are inside `projects/sanad/product/`.

1. `src/modules/safety/rules.ts`, `src/modules/moderation/policy.ts`: some invisible characters (a soft hyphen, for example) still hid a dangerous word, a link or a phone number from the rules. Now every invisible character is removed, by one shared pattern.
2. `src/modules/search/suggestions.ts`: a field whose name holds the typed word could drop out of the eight suggestions. It now keeps its place, and the test builds its own crowded case.
3. `src/modules/community/similar-provider.ts`, `src/modules/search/word-query.ts`: the similar-problem search had its own hand-written query. It now uses the shared one, with the same word forms.
4. `src/modules/moderation/format.ts`: Arabic dates and numbers used a different locale from the rest of the app. They now use `ar`.
5. `messages/{en,ar}/moderation.json`, `messages/{en,ar}/community.json`, `content/safety/community-policy.{en,ar}.json`: the final text from pull request #11 (see "Content").
6. `src/modules/moderation/case-cleanup.ts` (new), `edit.ts`, `decision.ts`, `src/modules/community/post-admin.ts`, `src/modules/community/comments.ts`: when content was corrected or deleted, its old case stayed in the queue and nobody could decide it. Those cases now close.
7. `src/modules/moderation/decision.ts`, `decision-targets.ts`, `policy.ts`, `queue-view.ts`, `components/ModerationQueueClient.tsx`: a warning or a suspension on a waiting item closed its case, so the item waited for ever. It now stays in the queue, and a double tap sends one warning. "Dismiss" and "release" are refused for content that was never published. "Reject" or "remove" on a held lesson put it back live; lessons now take only "dismiss" and "release".
8. `decision.ts`, `decision-direct.ts`: a decision was several separate writes, so a failure could leave half of it. It is now one transaction.
9. `src/modules/community/components/CommentItem.tsx`, `src/modules/moderation/author.ts`: "Limit" on a comment showed it with no warning, even for work only a professional may do. The warning is now shown, stays after a dismissed report, and the author may ask for one review.
10. `src/modules/moderation/verify-hash.ts` and the decision files: limiting, rejecting or removing a post left its "Reviewed by an expert" mark on. The mark is now taken off.
11. `src/modules/community/post-read.ts`, `src/modules/fixes/held.ts`, `src/app/[locale]/(app)/fixes/[id]/page.tsx`: the queue linked reviewers to waiting and held items, but the page answered "not found". Reviewers can open them now; nobody else can.
12. `src/modules/moderation/queue-view.ts`: a reviewer saw the evidence and report texts about their own post. These are now hidden from them.
13. `src/modules/moderation/prompts.ts`, `job-ai.ts`, `job-support.ts`: the AI was not told the author's language, so an Arabic author could get an English explanation. It is told now. User text can also no longer contain the markers that fence it off from the instructions.
14. `src/modules/moderation/db.ts`: a project risk that could not be read counted as "no risk". It now sends the post to a person. Title and body are also no longer checked twice.
15. `src/modules/moderation/policy.ts`: ordinary posts were called repetitive because of words like "the" and "في". Those now count only when repeated in a row; other words keep the old limit.
16. `src/modules/moderation/components/PostEditForm.tsx`, `AuthorModerationPanel.tsx`, `src/modules/community/components/PostCard.tsx`: every field in the correction form had the same label. Each now has its own, and only shared fields are shown. A limited post is no longer headed "Why it was not published".
17. `src/modules/moderation/reports.ts`, `src/modules/fixes/held.ts`: product code behaved differently under test (`NODE_ENV === 'test'`). Those branches are gone. `src/modules/community/user-data.ts`: the author's data export held the reviewer's account id. It no longer does.
18. `tests/unit/moderation/queue-decisions.test.ts`, `limited-and-visible.test.ts`, `checks-and-form.test.ts` and `decision-helpers.ts` (new): 23 tests for items 6 to 17. On the code before my fixes, 22 of them fail; the last one checks that something still works.

Reviewer fix commit: 5708dd1dbe32a3bbb554d130f9b41bdc045a7c84

## Findings F1 to F10

- F1 (hidden characters): the tester's fix was not complete. Item 1 completes it.
- F2, F3, F4, F6: fixed by the tester. I agree with each.
- F5 (dates and numbers): fixed by the tester; item 4 corrects the locale.
- F7 (similar problems): the tester's fix covered part of it. Item 3 completes it.
- F8, F9, F10 (one cause): the Arabic browser test's title did not match its English twin. Only the title changed, and the test proves as much as before.

None is still open.

## Guard and tests

- PRECHECK.md's guard section says "Nothing flagged". The 10 locked test files still hold their listed content, and my commit does not touch them.
- The changed tests of tasks 21 and 25 follow the brief's new rules (for example, one report per person) and keep or strengthen what they check.
- No test was skipped, deleted or weakened.

## Log book

Five changed files are missing from the worker's log book. I read each one, and all are correct and needed, so I record them here instead of sending the work back:

- `src/components/ui/notice.tsx`: a test id property.
- `src/modules/community/upload-access.ts`: reviewers may see the pictures of a post they must judge.
- `tests/e2e/skills-helpers.ts`: a parameter for the message file.
- `tests/unit/senior/21-academy-full/approval-practicals-recommendations.edge.test.ts`: follows the brief.
- `tests/unit/senior/25-community/profile-social.test.ts`: a second report now answers "already reported".

## Mistakes and habits

- Three answers in MISTAKES-CHECK.md were wrong or incomplete: R47 (reviewers saw evidence on their own items), R54 (Arabic locale) and M8 (invisible characters). All three are fixed above.
- `src/modules/assistant/context.ts` (1313 lines) and `src/server/ai/scripted.ts` (868 lines) grew a little. Both were already far over the limit, so splitting them belongs to a clean-up task.

## Content

Pull request #11 gave the final text of `moderation.json`, the reworded values of `community.json` and both policy files. I checked it against CONTENT-BRIEF.md in both languages. I kept five extra keys the code needs, and changed these points:

- `report.sent` said that one report goes to a reviewer. One report alone does not, so the text no longer says so.
- "Serial numbers" is out of the privacy rule, because the brief does not name it.
- The Arabic for "flagged by AI" and "flagged by the rules" and two Arabic policy points are clearer.
- The Arabic plural forms show the number, as the content brief requires.

Its `AGENT-RUNS.md` and agent-runs files are left out.

## Required changes

None

## Suggestions

1. The queue's filter button is labelled "Confirm"; "Show" or "Filter" would be clearer.
2. Arabic reviewers see rule names and the AI's confidence as raw English words.
3. The check for "three reports hide a post" runs after the report is saved. If it fails at that moment, the post is not hidden until the next report.
4. Suspending a person who has no community profile has no effect.
5. `src/modules/community/search-provider.ts` still uses main's older word search; the planned clean-up can move it to the shared one.

## New mistakes to avoid

- Do not close a queue item without settling its content: a warning on a waiting post must leave it in the queue, and correcting or deleting content must close its old cases.
- Do not offer an action for a type of content that cannot show its effect (for example, "limit" on a comment that has no place for the warning).
- Do not give every field of a form the same label; test the labels by name.
- When the AI writes text a person will read, tell it that person's language.
- When counting repeated words, leave out filler words and count copied text once.
- Product code never checks whether it runs under a test.

Run usage: model=claude-opus-5-6 tokens_in=~500000 tokens_out=~130000 cache_read=~15000000 paid_by="Duet credit" minutes=~105 started="2026-12-22 08:07 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/26-moderation] round 1: reviewer fixes

Begun by an earlier Opus 5.5 review session, checked and extended by this one.

- safety/rules.ts: normalizeSafetyText strips every format and default-ignorable
  character; the moderation link and contact patterns share INVISIBLE_MARKS_RE.
- search/suggestions.ts: a field whose name holds the typed words keeps its place
  in the eight suggestions.
- community/similar-provider.ts: shared buildWordTsQuery and word-form counting.
- moderation/format.ts: Arabic dates and numbers with the app's "ar" locale.
- Content from pull request #11, checked against CONTENT-BRIEF.md.
- Moderation cases close when their content is corrected or deleted; a warning or
  a pause leaves a waiting item in the queue; a held lesson is only released.
- A decision is one transaction; limiting, turning down or removing a post takes
  its reviewed mark off; limited comments carry the warning.
- Reviewers can open waiting and held posts and held fixes, and no longer see the
  evidence about their own content.
- The AI explains in the author's language, user text cannot close its markers,
  and an unreadable project risk sends the post to a person.
- Glue words and copied snapshot text no longer count as repeated words; the
  correction form names its fields; no test-only branches in product code.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapa1AAjVreuioerxsB

