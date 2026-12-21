# Review: sanad/25-community, round 2

Lean re-review (the owner's rule of 20 December 2026) of the round-1 reviewer's fix, commit 5f3c6bdaa1dcd056e8b949fe052f6fbbc36111f8. I read only round-1/REVIEW.md, the fix diff (`git diff 507f6d4 HEAD`) and its test summary, plus the few lines next to the changed code needed to judge it.

## Result in one sentence
Every fix the round-1 review lists is done, correct and complete, nothing next to it broke and no test, check or safety rule was weakened; I made one small content fix (a misleading empty-preview text and one unclear Arabic word) and approve.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Full checks on the fix | round-1 test summary: GitHub run 50889894495 on a857889 (5f3c6bd merged with main, the fix unchanged): habits, typecheck, lint, unit tests, build, all browser tests on phone/tablet/desktop in en and ar | Passed. I accept it as covering 5f3c6bd: the merge holds the fix commit unchanged, and the only difference is newer main code |
| Message keys, placeholders, ICU syntax (en/ar community.json, after my fix) | node script with intl-messageformat | 207 keys in both, same placeholders, every message parses in en and ar |
| Typecheck (after my fix) | `npm run typecheck` | Passed |
| ESLint on the changed code files | `npx eslint BottomNav.tsx MoreSheet.tsx SideNav.tsx ShareForm.tsx activity-badge.test.ts` | Passed, no warnings |
| Unit tests: messages, community, senior/25-community (after my fix) | `npx vitest run --maxWorkers=1 tests/unit/messages.test.ts tests/unit/community tests/unit/senior/25-community` | 63-68 of 73 passed; every failure was `TestTimeoutError` at 5 s (database tests, a different set in each run) on this slow machine. The same run with `--testTimeout=60000` (only to confirm, not committed): 73/73 passed |
| Unit test: global search messages | `npx vitest run tests/unit/senior/24-global-search/ui-and-messages.test.ts` | 7/7 passed |
| Browser tests after my fix | not run | This machine has no browser. My fix changes only two message strings; no test refers to `share.previewEmpty` or `share.video.tooBig` (grep), so the browser results of a857889 still apply |

## Step 7: each fix of the round-1 review
1. **Profile form nested inside the share form** (`ShareForm.tsx`): done and right. `ProfileForm` is now rendered before the `<form data-testid="share-form">` inside a fragment, so "Save profile" submits only its own form; `onSaved` still sets the saved profile and calls `submitPost()`. The parent page is a `flex flex-col gap-8` column, so the fragment's two siblings lay out cleanly. The share form's content is unchanged apart from indentation (same fields, preview, submit button, test ids). File is 399 lines.
2. **Activity badge without a number in Arabic** (SideNav, MoreSheet, BottomNav): done and right. Each badge shows `communityActivityCount` with `aria-hidden="true"` and the plural sentence in an `sr-only` span; the phone badge keeps its number and gained the screen-reader sentence. The browser test still finds the badges by their test ids and a digit. New test `tests/unit/community/activity-badge.test.ts` checks en and ar for 1, 2, 3 and 11 on all three badges, and that the sentence is kept for screen readers. It passes.
3. **Gemini's text joined, Arabic edits**: done. Both files have the same 207 keys (the 206 skeleton keys plus `profile.noSkills`) and placeholders. Fixed wordings are word for word (`post.notVerified`, `share.photoReminder`, `share.neverShared` list and order, `profileSetup.privacyNote`), and the safety guideline keeps every required step and topic in both languages (Arabic: افصل التيار أو أغلق المصدر، واعزل الجزء، وأمّن التهوية، واستخدم الحماية المناسبة، ولا تدعُ أحدًا إلى تخطّيها; المقود ونظام التوجيه), with no "ask an adult". Visibility words match the brief (الجميع، المتابِعون، لا أحد). Plural messages have zero/one/two/few/many/other in Arabic. Sanad is now masculine throughout (لم يتحقّق منه سند، تعذّر على سند), consistent with the fixed wording.
4. Tester findings T1-T10 and items 5-6 of round 1 were not part of this fix's diff, so they are outside this lean review.

## Content quality in the changed lines
Accurate, plain and honest: posts wait for an administrator, are not checked by Sanad, links show as plain text, blocking hides both ways and removes follows. Error texts say what to do next. No links. Examples are realistic (Bosch E18 drain filter, 35 or 40 mm mixer cartridge, a bio of family car, plumbing, appliances and an olive grove). Arabic is natural Modern Standard Arabic and says the same as the English. Two problems, fixed below.

## Mistakes check (changed lines only)
Item 4 (Arabic slips): one unclear word fixed below. Plural forms in Arabic (two/few/many) present. Item 166 (mixed digit styles): the badge prints `String(count)`, already listed by round 1 for the final review. No other item applies to these lines.

## Reviewer fixes
1. `messages/en/community.json` and `messages/ar/community.json`, `share.previewEmpty`: this text shows only when there is no project preview yet (kind "project" with no project chosen, or while the preview loads; `SharePreview.tsx` line 47). It said "Only your title and result will appear. Switch on any other details above…", which is wrong at that moment. Now: "The preview appears here once you choose a project, with the result and any details you switch on." / "تظهر المعاينة هنا بعد أن تختار مشروعًا، مع النتيجة وأي تفاصيل تفعّلها."
2. `messages/ar/community.json`, `share.video.tooBig`: "اضغط الملف" reads first as "press the file"; now "قلّل حجم الملف أو قصّه وحاول مرة أخرى."

Reviewer fix commit: 29e441aff8cfbfa9bf28d7eb707f2055ebb912b9

## Required changes
None.

## Suggestions
For the final review:
- `post.unfollow` is now "Following" / "تتابعه"; the content brief asked for "Following (tap to stop)". The button has `aria-pressed`, so it is a common, valid pattern, but people may not know that a tap unfollows. Consider restoring the hint.
- `status.pendingNote` says "Only you can see this for now" while an administrator can also see it; the next sentence names the administrator, so this is minor.
- The community database unit tests take more than 5 seconds each on a slow machine (they pass with a longer limit); same note as round 1 on test time.

Run usage: model=claude-opus-5-5 tokens_in=~450000 tokens_out=~12000 paid_by="Duet credit" minutes=~16 started="2026-12-21 21:02 UTC"
VERDICT: APPROVED
