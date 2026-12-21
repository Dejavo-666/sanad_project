# Report: 25-community, round 2 (by the reviewer of round 1)

The reviewer of round 1 fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below.

# Review: sanad/25-community, round 1

Reviewer: Opus 5.5 (main-chat helper, Claude Duet), started 2026-12-21 19:41 UTC. Under the owner's rule of 20 December 2026 the reviewer fixed its own findings; the fix is larger than a small fix, so it becomes a BY-REVIEWER round for a lean re-review.

## What the round delivered
DeepSeek V4.1 Flash on OpenCode Go built the task once (one restart at the 90-minute limit, one mistakes-gate send-back for 14 vague proofs); the senior tester wrote 11 test files (45 tests) and found 10 problems; the tester's fix run then changed the code and timed out at 90 minutes without writing FINDINGS.md. GitHub's checks (PRECHECK.md): habits, typecheck, lint, build and lint warnings passed; `npm run test` stopped at the old 20-minute limit (exit 124, no failing test; main's own suite has outgrown 20 minutes, the limit is 40 since 18:07 UTC); `npm run e2e` stopped at 40 minutes because the community journey timed out (6 minutes x 6 tries) while every other browser test that ran passed.

## Findings and what I did
1. **Real bug, fixed: the community profile form was nested inside the share form** (`ShareForm.tsx`). Browsers drop a nested `<form>`, so "Save profile" submitted the share form again, got 409 `profile_required`, and the profile was never saved. A first-time sharer could never post. This is why the browser journey hung at "wait for POST /api/community/posts 201". The profile form now renders next to the share form. Proven by the browser journey (see test summary).
2. **Real bug, fixed: the activity badge showed no number in Arabic for 2 new items.** SideNav and MoreSheet printed the whole `activity.badge` sentence; Arabic's dual form is "جديدان" with no digit. The badge now shows the number (aria-hidden) with the sentence in an `sr-only` span; BottomNav's phone badge got the same sentence for screen readers. New test `tests/unit/community/activity-badge.test.ts` (en and ar, 1, 2, 3, 11).
3. **Content lane joined (Gemini, pull request #5):** Gemini's `messages/{en,ar}/community.json` have exactly the 206 skeleton keys and placeholders; DeepSeek's have the same plus `profile.noSkills` (needed for finding T10). I took Gemini's text, kept `profile.noSkills`, and edited Arabic: `post.unfollow` تتابعه, `profile.noPosts` (منشور, not مشاركات), `handleReserved` لسند, `privacyNote` names بريد حسابك, and the safety guideline in imperatives (افصل التيار، اعزل، أمّن التهوية) naming المقود ونظام التوجيه. Fixed wordings from CONTENT-BRIEF.md are word for word. Content quality: accurate, plain, honest about pending publishing, not-verified label and what blocking does; no links; no "ask an adult".
4. **Tester findings T1-T10:** all ten are fixed in the code the tester left (its tests pass): T1 the video length is read again from the stored file when the post is made; T2 sub-second clips keep their duration; T3-T6 community search uses the shared Arabic and digit normaliser, searches values not JSON keys, pages by cursor, and filters the pending tab; T7 an unknown category is a 400; T8 user text goes through RichText; T9 skill levels come from `skills.levels.*`; T10 the empty skills section has its own text.
5. **Import attributes in 25 files outside the task** (`with { type: 'json' }` on JSON imports): the tester added them so the browser test can seed a project through the app's own services in a Node subprocess (`tests/e2e/community-seed.ts`). Standard syntax, typecheck and build pass; kept, and listed here as files outside "Files" (M12, M13).
6. Checked and fine: share snapshot built from an allow-list (no serials, VINs, city, notes or quotes unless chosen; recursive test), pending/rejected/removed posts and their files 404 for others (direct file and thumb routes tested), follower-only and block rules in feed, post, comments, search, profile and Saved, copies of photos survive the project's delete, account delete leaves nothing, video 61 s refused, HTML in comments shown as text, reports route sends post/comment/profile to the community service.

## Guard check (TESTER-GUARD.md)
(1) All 11 locked test files have their listed ids at the round's commit (checked with git rev-parse). (2) The tester's changes to the worker's tests: `tests/e2e/community.spec.ts` +38 lines (seeding moved to a subprocess), `community-seed.ts`; no assertion or test removed; a correction. (3) The fixes are real; no test-only branches in product code (the community DB resolver uses the project's existing test-database global, as task 22 does).

## Mistakes check and habits
MISTAKES-CHECK.md answers every item (the gate passed on the second try). Habit checks passed; ShareForm.tsx kept at 399 lines.

## For the final review
- `academy.search_index_enqueue_failed` warnings in browser runs (task 24's loader enqueue in the test setup).
- Admins see published posts of hidden profiles in the Newest tab (by design for moderation, but the feed could keep them to the pending tab).
- Badge digits follow `String(count)` (Latin digits in Arabic), as elsewhere in the shell.
- The unit suite takes over 20 minutes on GitHub; several older tests sit near their 5-second limits.

## Test summary
Full checks on GitHub on the fix merged with main (branch cloud/sanad/25-community/r1/e2e, commit a857889, run 50889894495, Node 24, every browser test on phone, tablet and desktop, 40-minute unit-test limit):
- habit checks: passed (notes only: older files over the size limit that this task did not touch; account-lifecycle.test.ts grew by the task's account-delete lines)
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed (the community journey in English and Arabic included)
- lint warnings compared with main: not compared in that run; ESLint on every file I changed gave no warning, and GitHub's round checks found no new warnings
Before the fix, a probe run of only the community journey (run 50888709799) passed 3 of 4 and failed the Arabic desktop badge, which finding 2 fixed. On this computer every unit test that failed did so only on the 5-second limit under load; the same files pass on GitHub.

Reviewer fix commit: 5f3c6bdaa1dcd056e8b949fe052f6fbbc36111f8

## New mistakes to avoid
- A form component (such as a profile form shown on demand) rendered inside another `<form>`: the browser drops the inner form and its button submits the outer one. Render it next to the outer form, and cover the flow with a browser test.
- A badge or counter that shows a plural sentence: Arabic dual and singular forms carry no digit. Show the number itself and give the sentence to screen readers.

Run usage: model=claude-opus-5-5 tokens_in=~7000000 tokens_out=~60000 paid_by="Duet credit" minutes=82 started="2026-12-21 19:41 UTC"
VERDICT: APPROVED

## Fix commit message

[sanad/25-community] round 1: reviewer fixes (share form, activity badge, Gemini's text)

- ShareForm: the community profile form was rendered inside the share form. Browsers drop a nested
  form, so "Save profile" submitted the share form again, got 409 profile_required and never saved
  the profile; the browser journey hung there for 6 minutes in every run. The profile form now sits
  next to the share form (file kept under 400 lines).
- Activity badge (SideNav, MoreSheet, BottomNav): the badge showed the plural sentence, and the
  Arabic dual form has no number ("جديدان"), so two new items showed no count. The badge now shows
  the number (aria-hidden) and the sentence goes to screen readers (sr-only). Test:
  tests/unit/community/activity-badge.test.ts (en and ar, counts 1, 2, 3, 11).
- messages/{en,ar}/community.json: Gemini's text from content pull request #5 (same 206 keys and
  placeholders), plus profile.noSkills (added by the tester fix), with Arabic edits: unfollow
  "تتابعه", noPosts, handleReserved "لسند", privacyNote names the account email, and the safety
  guideline as imperatives (افصل التيار، اعزل، أمّن التهوية) naming المقود ونظام التوجيه.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

