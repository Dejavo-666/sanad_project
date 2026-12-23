# Report: 27-studio-plans, round 3 (by the reviewer of round 2)

The reviewer of round 2 fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below.

# Review: 27-studio-plans, round 2

## Result in one sentence

The fix of round 1 does what its list says and passed every check, but a guide that readers had reported and that was hidden became readable again as soon as a reviewer edited it; that and three related gaps are repaired in one small commit, and the full checks pass on it.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Test summary of round 1 | job log of run 51264248077 | RESULT: PASSED; its product folder is the same tree as commit 1050c7c (03d0cfa) |
| Full checks on GitHub on my fix (typecheck, lint, unit tests, build, all browser tests, habit checks, lint warnings and repeated mistakes compared with main) | `WF_E2E=1 bash scripts/wf.sh ci-checks`, run 51273897915 | RESULT: PASSED, every line passed, no new lint warning; its product folder is the same tree as my fix commit (ad0062f) |
| Affected unit tests, local | `npx vitest run` on studio, the task's senior tests, db, moderation, fixes, plans, regions, messages | 330 passed. An earlier run beside the typecheck had 10 failures; the ones I looked at were 5-second time limits. This run was alone, with a longer time limit |
| Typecheck and lint of the changed parts, local | `npx tsc --noEmit`, `npx eslint` | no error |
| Migrations by three roads: new database; 0001 to 0065 first and then 0027 and 0066; the same with 0027 before 0066 | a temporary test, not kept | all three end with the same constraints; 0029 and 0064 equal main's files |

This was a lean re-review: I read the review of round 1, its fix and the code around it, not the whole task.

**The points looked at hardest**
- Migrations: right on all three roads; the test of round 1 also shows that existing rows are kept.
- Limits: the fix does not change how an amount is charged or given back; it only adds the time zone to the message and stops counting a document twice when it is stored again.
- Emergency box: the flag travels with the answer and with the limit error, on sending and on trying again.
- Publishing: a lesson and its academy page are one transaction. Hiding had the faults repaired below.
- Two reviewers at once: publish, send back, hide, show, edit and restore all check the version the person saw.
- Groups and manufacturer websites: right. Paused people: visible to nobody, with one point left (see Suggestions).
- Arabic: I read all changed texts. They are natural and match the English; plural forms are complete.
- Tests: none is weaker. The library link in `admin.spec.ts` now opens the academy page, and the test checks that page and its quiz.

## Reviewer fixes

1. `src/modules/studio/versions.ts`: when a hidden piece was edited or restored it went to "waiting for review", and its old, reported text could be opened by readers again. Now nothing is public until somebody publishes again. The edit form says so for a hidden piece (`PieceEditForm.tsx`, the piece page, `versions.editHidden` in both languages).
2. `src/modules/studio/review-actions.ts`, `StudioReviewActions.tsx`: a published piece could not be hidden while the AI wrote it again, nor after that had failed, although readers still saw it. It can now be hidden and shown again.
3. `src/modules/studio/versions.ts`: after a failed rewrite the edit form was shown but saving always answered "somebody else has changed this". The last text can now be improved by hand; while a rewrite is waiting or running it is still refused.
4. `src/modules/studio/fixes-checks.ts`, `fixes-versions.ts`: an earlier version of a shared fix could not be restored when a number in it had been edited away. It can now; the checks for private details, links, safety and fixed parts still run.
5. Tests: 6 new cases in `publication-rules.test.ts` and `fix-rules.test.ts`. Before the fix, a temporary test showed faults 1, 2 and 4.

Reviewer fix commit: 6c10fd088887e515cd3279c4371bfe76234f8d53

## Required changes

None

## Suggestions

For the final review:
- `src/modules/moderation/sharing.ts`: pausing somebody who never opened the community makes a profile with their account name. The comment there says they still choose a name on their first visit, but nothing asks for it: the profile form only opens when there is no profile. Nobody can see the profile, but if they comment after the pause, their account name stands beside the comment. Ask for the name first when the profile was made by a pause. A locked test expects the account name, so this needs a small design choice.
- From reading the code: a studio lesson that is hidden in the academy stays in the lists on the library and field pages, so its link leads to a lesson that cannot be opened.
- `src/modules/studio/lesson-sync.ts`: the check for an open draft takes no lock, so two replacements of the same lesson published in the same moment could both pass it.
- `src/modules/studio/status.ts`: food preserving starts at "low" risk. Home canning can make people ill, so "caution" may fit better. Automatic publishing is a setting an administrator controls.
- When a reviewer marks the last report on a hidden piece as looked at, it is shown again, as a locked test requires. A sentence beside the button would prevent surprises.

## New mistakes to avoid

- A hidden item must stay hidden through every action that changes its state (edit, restore, write again): test after each one what a reader can open, not only the status.
- When an action is allowed only in some states, compare that list with the states in which readers can see the item; hiding must work in all of them.

Run usage: model=claude-opus-5-6 tokens_in=~4000000 cache_read=~3600000 tokens_out=~40000 paid_by="Claude plan (Project Sanad thread)" minutes=75 started="2026-12-23 07:03 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/27-studio-plans] round 2: review fixes

A hidden piece stays away from readers when it is edited or restored, a
published piece can also be hidden while its rewrite runs or has failed, the
last text can be improved by hand after a failed rewrite, and an earlier
version of a shared fix can be restored when its numbers were edited away.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapa1AAjVreuioerxsB

