# Report: 27-studio-plans, round 2 (by the reviewer of round 1)

The reviewer of round 1 fixed what it found itself (the owner's rule of 20 December 2026). Every fix and its test summary are in its review below.

# Review: 27-studio-plans, round 1

## Result in one sentence

The plans, limits and groups were sound, but the content studio could not write a single text and several paths could lose or publish unread work; all of it is repaired in one fix commit and every "Done when" check passes on it.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Full checks on GitHub (typecheck, lint, unit tests, build, all browser tests, habit checks with outside links, lint warnings and repeated mistakes compared with main) | `WF_E2E=1 bash scripts/wf.sh ci-checks` on the fix commit, run 51264248077 | RESULT: PASSED, every line passed |
| Typecheck and lint, local | `npx tsc --noEmit`, `npm run lint` | no error; 17 warnings, none new compared with main |
| Affected unit tests, local | `npx vitest run` on studio, plans, expert, moderation, db, documents, uploads, accounts, guides, visuals, jobs, lesson-editor, community, assistant, academy, manual-search, fixes and the task's senior tests | all passed |
| The 7 browser tests that failed, local | `tests/e2e/admin.spec.ts` on phone, tablet and desktop | all passed; also expert, journeys, documents and manual-search on phone and desktop |
| Upgrade of a database that already holds data | new test `tests/unit/db/studio-plans-upgrade.test.ts` | passed: only 0027 and 0066 run, rows are kept |
| Merge with today's main | `git merge-tree`, then typecheck and 196 unit tests on the merged code | no conflict, all passed |

Local browser tests used Chromium instead of Edge; the GitHub run is the one that counts.

This is the second full run. The first (51254538867, on an earlier version of the fix) passed everything except one file size check: my temporary workflow compared with the list of 18 December instead of main's product. Repeating the comparisons the way the repository's own workflows do them showed one new lint warning, with a real fault behind it (fix 15). So the fix was changed and everything ran again.

**Why the 7 browser tests failed**
- Lesson journey (4: English and Arabic, phone and desktop): a fault in the app. The shape asked from the AI contained a transform, which cannot be turned into a JSON schema, so every studio writing job stopped before the AI was called. No studio text could have been written with the real AI either.
- Arabic limit notice (3 sizes): a fault in the test. It took the first emergency box on the page, which is the one inside the closed Stop dialog. The test now checks the visible box in the safety section, then presses Stop and checks the box and the country there.

**Guard check: done.** (1) The 9 locked test files are unchanged and match TESTER-GUARD.md. (2) The worker's changes to existing tests are right: `journeys.spec.ts` uses a new account for each journey because the free plan now has a monthly guide limit, `lock.test.ts` expects the 5 plans of the brief, and `publishing.test.ts` proves no less than before. PRECHECK's Guard section flags nothing. (3) The fixes were checked in the code, not from the report.

**Mistakes check: done.** Checked against the code: M2, R9, R13, R37 and R48 are true. M5 was only partly true (the expert chat had no emergency box at a limit; fixed). M12 calls changes to two already applied migrations "order edits"; that would have stopped the live app from starting (fixed). M6 and M13 say everything passed, while 7 browser tests failed. The n/a rows are right.

**Log book.** Missing from it: `src/i18n/request.ts`, `src/i18n/time-zone.ts`, `content-check-lesson.ts`, `content-check-syllabus.ts`, `share-video.ts`, `GuideNotice.tsx`, `journeys.spec.ts`, `lock.test.ts` and the tester's own test files. I read each of these changes; all are needed and correct. This list completes the log book.

**Files over the size limit.** Eight older files grew by 23 to 91 lines. Each only gained its own small part of the limits, refunds or the emergency box, so nothing has to move now.

## Reviewer fixes

1. `db/migrations/0029_fix_library.sql`, `0064_academy_full_reports.sql`: already applied files had been edited; the live app refuses to start when that happens. Both are back to their old text, and the new `0066_studio_plans_links.sql` adds the two links.
2. `src/modules/studio/ai-schema.ts` (new), `generation-run.ts`, `critic.ts`: the AI is asked with a shape that can be sent, and it can never point at a stored file. Answer length limits fit a whole lesson in two languages.
3. `generation-core.ts`, `jobs.ts`: a piece whose job died stayed "checking" for ever. It is now released and can be started again.
4. `lesson-sync.ts` (new), `reviews.ts`, `generation-persist.ts`: a lesson was put into the academy outside the publish step, so one could exist without the other. Both now happen together or not at all. A replacement becomes a draft in the lesson editor, never overwrites an open draft, and is never published automatically.
5. `status.ts` (new), `review-actions.ts`, `reports.ts`: showing a hidden piece again could publish a version nobody had read; it now goes back to review. Subjects such as electricity and gas start at "caution".
6. `versions.ts`, `fixes-versions.ts` and the two admin routes: two people could overwrite each other. The version the person saw must match, and a fix with an open moderation case is decided only there.
7. `fixes-checks.ts`: numbers that already stood in a fix no longer block every edit; a new number is still refused.
8. `list-pieces.ts`, `lessons.ts`, `overview.ts`: the waiting list left out reported pieces, pieces hidden by reports and failed ones. They are shown, and the number on the admin page is the same as the lists.
9. Studio pages and components: comparing versions, editing a piece, reports, quiz answers, "still correct" with a date, page numbers, and clear messages when something is refused. A published lesson has one address; its library link opens the academy page.
10. `src/modules/expert/emergency.ts`, `ExpertEmergency.tsx` (new) and the expert routes: somebody who writes "I smell gas" sees the emergency box at once, also when the message limit is reached or the AI fails.
11. `src/modules/plans`: a group member could also create a group, and two codes used at once could collide; one lock now covers both. Storage is measured without reading whole files, and a document stored again is not counted twice. Dates always name their time zone, and sizes read the same everywhere.
12. `moderation/sharing.ts`, `admin/users.ts`: pausing somebody without a community profile made a visible one. It is now visible to nobody, and the person is told the reason. A pause that is over is not shown as a pause.
13. `src/db/seed.ts`: a manufacturer website removed by an administrator came back at every start. It stays removed.
14. Texts from pull request #12: all 12 files were checked for keys, placeholders, plurals and numbers against `content/plans.json`. They are used with a few corrections and with the extra sentences the new screens need. In `documents` only the limit sentences were taken.
15. `src/modules/documents/components/DocumentCard.tsx`, `src/modules/plans/limit-error.ts`: when a document stops because the storage is full, the card shows the numbers of the storage limit under the right title, and it no longer adds a lint warning.
16. Tests: 7 new files with 28 tests for the points above, and `tests/e2e/admin.spec.ts` as described.

Reviewer fix commit: 1050c7cddc77822e812f99164901e9ad09573f0a

## Required changes

None

## Suggestions

- The numbers in the emergency box are plain text, as before this task. Making them links that start a call would help on a phone.
- `src/modules/visuals/service.ts`, `guides/service.ts` and `expert/service.ts` are far over the size limit; splitting them deserves its own task.

## New mistakes to avoid

- Never edit a migration file that was already applied, not even to repair its order; add a new file, and test it on a database that already holds data.
- Test a job that calls the AI through the real AI wrapper with the scripted provider; a hand-made AI object in a test hides a schema that cannot be sent.
- A Playwright `.first()` can pick an element inside a closed dialog; start from the visible section.

Run usage: model=claude-opus-5-6 tokens_in=~7800000 cache_read=~7300000 tokens_out=~160000 paid_by="Claude plan (Project Sanad thread)" minutes=163 started="2026-12-23 04:18 UTC"

VERDICT: APPROVED

## Fix commit message

[sanad/27-studio-plans] round 1: review fixes

Studio texts can be written again (the AI schema could not be sent), a published
lesson and its academy page are one transaction, reviewers cannot overwrite a
version they have not seen, already applied migrations are unchanged and a new
one adds the links, emergency help stays open in the expert at every limit,
sharing pauses tell the person why, and the checked texts of pull request 12.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RsLnapa1AAjVreuioerxsB

