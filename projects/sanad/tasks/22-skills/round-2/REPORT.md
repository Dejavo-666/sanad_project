# Report: 22-skills, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 22-skills, round 1

> Reviewed on commit 871d25b (attempt 2 after the fresh tester pass), alongside DeepSeek's quick-fix attempt 3, to save time. The round's final work (ba0ec28) differs from it only by the RecordDocument fix (a withdrawn practical now shows its withdrawal date, from `revokedAt`; checked, correct) and 9 new fresh-tester test files under tests/unit/senior/22-skills/fresh-*.test.ts; GitHub's full checks on ba0ec28 passed (run 50642319932). None of the required changes below is affected.

Review started: 2026-12-20 15:16:20 UTC (worktree /tmp/wt22, commit 871d25b, diff against c93aabe).

## Result in one sentence

The skills profile, practical assessment, certificates and verify page are mostly well built and well tested: level rules, the lessons-only cap, self-review refusal, the one-decision guard, evidence access, codes, rate limits, the delete hook and the statement all hold. But two privacy gaps (a reviewer who is also a learner sees the AI pre-check of their own work, and `getPublicSkills` exposes reviewer user ids and hidden certificates) plus some wrong or misleading text mean the round needs one more pass.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (Node 24.24.0) | Passed |
| Lint | `npm run lint` | 0 errors, 21 warnings. 3 of them are new, all in the senior tester's 22-skills test files (see required change 6). Main has 18. |
| Unit tests, full suite | `npx vitest run` | 2349 passed. 7 failed, all with "Test timed out in 5000ms" because this 4-core machine was loaded (15-workspace ui, academy service, 22-skills profile-achievements, 21 critic-run, ai-wrapper, 63 round3, extract-chunk). |
| Unit tests, the 7 timed-out files again | `npx vitest run <7 files> --maxWorkers=2`, then `profile-achievements.edge.test.ts --maxWorkers=1` | All passed: 74 of 75 on the first rerun, and the last one (22-skills "requires two distinct reviewers…") passed alone with 15/15. So all are load timeouts, not real failures (see suggestion 1). |
| Known RecordDocument failure | n/a | Left out as instructed. A separate quick fix is handling the withdrawn practical whose "Withdrawn on" date comes from `data.earnedAt` instead of `revokedAt`. The fresh-pass test `tests/unit/senior/22-skills/fresh-record-document.test.ts` is not in commit 871d25b, so it did not run here. |
| Build | `npm run build` | Could not run here. Turbopack refuses the `node_modules` symlinked from /tmp/rev ("files outside of the workspace root are not compiled"). This is an environment problem, not the code. It passed on GitHub in runs 50628484947 and 50634740220. |
| Habit checks | `node scripts/habit-checks.mjs check projects/sanad/product` | Passed (exit 0). The only file this task grew past a limit is `tests/unit/accounts/account-lifecycle.test.ts` (696 to 747 lines, the every-table test the brief asks for). All other notes are on main already. |
| Browser tests (phone, tablet, desktop; EN and AR) | n/a (no Chromium here) | Passed on GitHub in runs 50628484947 and 50634740220 (`WF_E2E=1`, every browser test). |
| Print view PDFs | `gh api …/runs/50634740220/artifacts` | Not reachable. The run only has `checks` (3.8 KB), `tester` and `worker` artifacts, and their download host is blocked here. The certificate PDFs from `page.pdf()` are not uploaded by the workflow anyway. I judged the print view by reading the code: `@page A4`, body text forced to 12pt, statement 11pt+ and dark (`text-ink`), shell hidden with `print:hidden`, code inside `<bdi dir="ltr">` in groups of four, `dir="auto"` on names and titles. |
| Outside link | WebFetch of the Kia "Tire sidewall labeling" page | It opens the right page. It states width in mm, aspect ratio as a % of width, R = radial, rim in inches, load index, V = 240 km/h, and the last four DOT digits = week and year (1626 = week 16 of 2026). The learner notes (205/55 R16 91V, DOT 2319 = week 23 of 2019) and the pre-check fixture match it. The certificate, record, verify and review pages have no outside links. |
| Arabic plurals | `intl-messageformat` on `reviewedBy` for 0, 1, 2, 3, 11 and 100 | Arabic forms are right (مراجع واحد، مراجعان، 3 مراجعين، 11 مراجعًا). English 0 gives "Reviewed by 0 reviewers" (required change 3). |

## Reviewer fixes

None. I found problems that are not small, so by the rules I fixed nothing and left no patch.

## Required changes

1. **A reviewer who is also a learner sees the AI pre-check, and the decision form, for their own submission.**
   - **Where:** `src/modules/skills/service-review-view.ts` (`listReviewQueue`, `listReviewHistory`, `getReviewSubmission`), `src/app/[locale]/(app)/review/page.tsx` (lines 52-68), `src/modules/skills/http.ts` (`createReviewQueueGetRoute`, `createReviewDetailGetRoute`).
   - **What goes wrong:** the queue and history list every submission, the reviewer's own included, and the detail returns `precheck` without checking who is asking. A reviewer or admin who submits a practical task finds it in `/review`, often as the selected "oldest" item. They see "AI pre-check, not a decision" with the marking notes and doubts. `GET /api/admin/reviews` and `GET /api/admin/reviews/<own id>` return it too. Brief section 7 says the learner never sees the pre-check "in the UI or in any API response". The decision form is also shown, and the server then refuses it with 403.
   - **How to fix:**
     - Add a `viewerId` argument to `listReviewQueue` and `listReviewHistory`, and filter with `ne(practicalSubmissions.userId, viewerId)`.
     - Make the reviewer-facing detail throw `not_found` (404) when `submission.userId === viewerId`. For example, add `getReviewSubmissionForReviewer(viewerId, id)` and use it in the page and the GET route. The internal calls at the end of `decideSubmission` and `withdrawSubmission` can keep the plain version.
     - Pass `user.id` from the page and from both API routes. Keep `listReviewQueue`'s exported signature usable for task 25 (an optional first argument is fine).
   - **Tests:**
     - Unit: a reviewer with their own `submitted` practical, plus another learner's submission. Their queue holds only the other learner's item. `GET /api/admin/reviews/<own id>` gives 404, and its body has no `precheck` key.
     - Page: `ReviewPage` with `?submission=<own id>` calls `notFound()`.

2. **`getPublicSkills` (the interface for task 25's public profile) leaks reviewer user ids and hidden certificates.**
   - **Where:** `src/modules/skills/service-profile.ts` lines 283-293, using `ApprovedTaskSummary` from `profile-builders.ts`.
   - **What goes wrong:**
     - Every public category is returned with `approvedTasks[].reviewerIds` and `competency.tasks[].reviewerIds`. These are internal user ids of the reviewers, but the verify page rule is "reviewer count, no names".
     - A practical certificate the holder switched off still appears, with its title and `publicCode`, whenever any other achievement in the same category is public (for example a finished-module certificate). The senior tester raised this as a question. The only test (`certificates.edge.test.ts:306`) covers just the case where the hidden practical is the category's only achievement.
   - **How to fix:** build a separate public shape in `getPublicSkills`:
     - Replace `reviewerIds` with `reviewerCount`.
     - Keep only approved tasks whose achievement is public and not revoked, and only then give their `publicCode`. Apply the same filter to `competency.tasks`.
     - Show `competency.demonstrated` as true only if it still holds when counted on those public tasks.
     - Put the public types in `types.ts`.
   - **Test:** a learner with a public finished-module certificate and a hidden practical certificate in automotive. `getPublicSkills` still lists automotive, but `JSON.stringify(result)` contains neither the hidden task's title, its code, nor any reviewer's user id.

3. **Module and level certificates say "Reviewed by 0 reviewers" in English and "لم يراجعه أي مراجع بعد" ("not reviewed by any reviewer yet") in Arabic.**
   - **Where:** `src/app/[locale]/(app)/skills/certificate/[code]/page.tsx` lines 115-122, `src/app/[locale]/(public)/verify/[code]/page.tsx` lines 97-104, and `reviewedBy` in `messages/{en,ar}/skills.json`.
   - **What goes wrong:** English ICU has no `zero` category, so the `zero {…}` branch never fires in English. The two languages say different things, and the Arabic wrongly suggests a review is pending on a certificate that never needs one.
   - **How to fix:**
     - Show the "Review" row (`certificate.reviewLabel` + `reviewedBy`) only when `certificate.kindKey === 'practical'`, on both pages.
     - Change `zero {…}` to `=0 {…}` in both message files, so a 0 can never print "0 reviewers".
   - **Test:** certificate and verify page render tests for a `course_finished` certificate in EN and AR have no review row and no "0 reviewers". A practical certificate shows "Reviewed by 1 reviewer" / "راجعه مراجع واحد".

4. **Arabic text that is wrong or does not say what the English says** (`messages/ar/skills.json`):
   - a. `practical.withdrawnTitle` "سُحب الموافقة على العمل" breaks gender agreement (الموافقة is feminine). Write "سُحبت الموافقة على العمل".
   - b. `missing.reviewers` reads as a past-tense statement ("راجع عملك مراجع مختلف…" = "a different reviewer reviewed your work"). It also says "reviewed" where the English says "approved". Rewrite it as an instruction with the same meaning as the English, keeping every plural form:
     - zero: «اطلب موافقة مراجعين مختلفين على عملك في {category}»
     - one: «اطلب موافقة مراجع آخر مختلف على عملك في {category}»
     - two: «اطلب موافقة مراجعَين آخرَين مختلفَين على عملك في {category}»
     - few: «اطلب موافقة # مراجعين آخرين مختلفين على عملك في {category}»
     - many: «اطلب موافقة # مراجعًا آخر مختلفًا على عملك في {category}»
     - other: «اطلب موافقة # مراجع آخر مختلف على عملك في {category}»
   - c. `record.approvedOn` "وُوفق عليه في {date}" is awkward. Write "تمت الموافقة عليه في {date}".
   - d. `page.description` Arabic says "after a person reviews your evidence", but the English says "after a reviewer confirms your evidence". Write "…لا تُحتسب القدرة العملية إلا بعد أن يؤكد مراجع دليلك."
   - e. `review.feedbackHint` / `review.returnRequiresFeedback`: "عند إعادة الإرسال" reads as "when resubmitting". Write "اكتب 10 أحرف على الأقل عند إعادة الإرسال إلى المتعلّم لتعديله" and "اكتب 10 أحرف على الأقل قبل إعادته إلى المتعلّم".
   - **Test:** a small test in `tests/unit/senior/22-skills/ui-and-messages.edge.test.ts` that formats `missing.reviewers` for 1, 2 and 3 in Arabic and checks the instruction wording, and checks the `withdrawnTitle` text. The messages parity test must still pass.

5. **The schema and the migration disagree.**
   - **Where:** `src/db/schema/learning.ts` declares `index('practical_submissions_project_id_idx').on(t.projectId)`, but `db/migrations/0022_skills.sql` never creates it.
   - **What goes wrong:** the real database has no index for the new foreign key, and a later schema diff will show drift.
   - **How to fix:** add `CREATE INDEX practical_submissions_project_id_idx ON practical_submissions(project_id);` to 0022_skills.sql. The migration is not merged yet, so editing it is safe.
   - **Test:** in `tests/unit/db/migrations.test.ts` (or a 22-skills test), query `pg_indexes` for `practical_submissions_project_id_idx`.

6. **Three new lint warnings** (M17; MISTAKES-CHECK row M17 says "no new warnings", which is not true).
   - **Where:** `tests/unit/senior/22-skills/precheck.edge.test.ts:169` (`reviewer` unused), `privacy-lifecycle.edge.test.ts:26` and `review-access-queue.edge.test.ts:16` (`saveEnv` imported, never used).
   - **How to fix:** remove the unused import and binding. Keep the `seedSkillsUser(db, { role: 'reviewer' })` call if the test needs a reviewer to exist, without assigning it. Lint must go back to 18 warnings (main's count).

7. **Specific conflict and evidence messages are written but never shown.**
   - **Where:** `skills.errors.alreadySubmitted/alreadyApproved/alreadyDecided/invalidUploads` in both message files, used nowhere. `ReviewDecisionForm.tsx` (lines 66-83), `WithdrawForm.tsx` and `PracticalSubmissionForm.tsx` (lines 96-108) show the generic `errors.conflict` text instead.
   - **What goes wrong:** when two reviewers press Approve at once, the second sees "This change conflicts with existing data. Refresh the page and try again.", not "This submission has already been decided" (the brief's 409 "Already decided").
   - **How to fix:** map `error.details.reason` (`already_decided`, `already_submitted`, `already_approved`) and `details.detail` (`invalid_evidence_count`, `invalid_evidence_type`, `duplicate_upload`) to these messages in both languages, keeping the generic text as the fallback.
   - **Test:** a component test (renderToStaticMarkup with mocked fetch, the way the existing UI edge tests do it) or a unit test of the mapping helper.

8. **The report does not list every file changed outside "Files"** (M12 and M13).
   - **Missing from REPORT.md, LOGBOOK.md and MISTAKES-CHECK.md:**
     - `src/components/shell/{AppShell,BottomNav,SideNav,TopBar,TestModeBanner}.tsx` (`print:hidden`)
     - `src/app/globals.css` (A4 print rules)
     - `src/db/schema/regions.ts` (new) and `src/db/schema/index.ts` (task 23's four tables moved out of `learning.ts`)
     - `tests/unit/accounts/account-lifecycle.test.ts`, `tests/unit/db/migrations.test.ts`, `tests/unit/db/schema.test.ts`
     - `src/app/[locale]/(app)/academy/course/[slug]/page.tsx` (the "Do this practical task" button)
   - **My judgement of these changes:**
     - Each is needed (print view, file size, brief section 3 and section 6) and harmless.
     - I compared the moved region tables with main's `learning.ts`, and they are identical.
     - The course page change only adds a button that links to `/skills/record?task=<id>`.
   - **How to fix:** the fixer lists every one of them in its report with this reason, so the record is complete. No code change is needed.

## Suggestions

1. Each test in `tests/unit/senior/22-skills/profile-achievements.edge.test.ts` (for example line 224) builds a new database with `createTestDb()` inside the default 5 s test timeout. It took 5.7 s on a loaded machine. Reuse the suite's database with fresh users instead, rather than raising the timeout.
2. `insertAchievementIfMissing` retries a `public_code` clash by catching the unique violation. Inside `decideSubmission` and `withdrawSubmission` it runs within a transaction, where Postgres aborts the whole transaction after the error, so the retry cannot work there. The chance is about 1 in 10^17, but a `SAVEPOINT` (nested `tx.transaction`) around each attempt would make the retry real.
3. The "what is missing" list shows alternatives as if all were required. For Beginner: "level 1 done OR 3 lessons + 1 completed project". For Not started: "1 lesson OR 1 started project". Add an "or" heading, or list only the shorter path.
4. The learner's own `GET /api/skills` and the data export also contain reviewers' user ids (`reviewerIds`). Counts would do.
5. When a reviewer's account is deleted, `reviewer_id` becomes null and `distinctReviewers` drops. A learner can then lose "Competency demonstrated" without any change in their own work. Consider counting from a stored number, or keeping the row with an anonymous marker.
6. `listByStatuses` makes several queries per submission and the queue has no limit. Fine for now, but batch it before the queue grows.
7. The browser test waits for the background pre-check with `expect.poll` on the reviewer API. I accept it: it waits for a real background job, with no reload or retry, and the app does not refresh the review page by itself. Note that the test then depends on the job runner finishing within 30 s.
8. For the orchestrator: the checks job does not upload `test-results/` (the certificate PDFs from `page.pdf()`), so the review cannot see the print view the brief asks it to check. Uploading `projects/sanad/product/test-results/**/*.pdf` as an artifact would fix that.
9. `PATCH`/`PUT` duplicates of the same handler in `api/achievements` and `api/admin/reviews/[id]` add surface without need. One method each is enough.
10. The senior tester also asked whether `getPublicSkills.experience` should count only public categories. That is the owner's call for task 25. Today it counts all projects.

## Mistakes check (spot-checked against the code)

- **M1, avoided: holds.** Locators are scoped to their form or card and use test ids and roles. There is no reload or fixed wait.
- **M2, avoided: holds.**
  - Conditional `UPDATE … WHERE status='submitted'/'approved'` inside a transaction, with a 409 when no row changed.
  - Partial unique index for one open submission.
  - `ON CONFLICT (user_id, kind, ref_id) DO NOTHING` for achievements, plus a guarded data update.
  - Concurrency tests exist (`reviews.edge.test.ts:431`).
- **M12, avoided: incomplete.** The list of files outside "Files" leaves several out (required change 8).
- **M17, avoided: does not hold.** There are 3 new warnings (required change 6).
- **M24, avoided: holds.**
  - Files are split by job, the largest new file is 376 lines, and habit checks pass.
  - Every catch logs, returns a handled fallback or rethrows. The `wf-ok` empty catches are real (an error body that is not JSON).
  - The AI pre-check failure is logged and leads to "No pre-check available".
- **M25, avoided: holds.** The forms post to `/api/practical/[id]/submissions`, `/api/admin/reviews/[id]/decision`, `/withdraw` and `/api/achievements`. Evidence uses the existing upload control and `/api/uploads/[id]`.
- **M26, avoided: holds.** There is no reload or `waitForTimeout`. `test.setTimeout(360_000)` carries a `wf-ok` reason (a full two-user journey with a server restart for seeding), which I accept.
- **M28 and M29: hold.**
  - Notes are the brief's first-person Elantra example, plus a realistic Corolla example.
  - The pre-check prompt treats the learner as a capable adult and allows real hazards only as doubts.
  - No "ask an adult" anywhere.

## New mistakes to avoid
- A reviewer screen that lists every submission also shows reviewers who are learners their own work, including private reviewer-only data (AI pre-check). Leave the viewer's own items out of the list and give 404 on their detail, not only refuse the decision. [22]
- A "public" interface built by filtering whole categories still carries private parts inside them (reviewer user ids, items the holder hid). Build a separate public shape, field by field. [22]
- An ICU `zero {…}` branch never fires in English. Use `=0 {…}` when a zero message is needed, and check both languages give the same meaning for 0. [22]
- An index declared in the Drizzle schema must also be created in the migration. Tests run on the migrations, so a missing index goes unnoticed. [22]

Run usage: model=claude-opus-5-5 tokens_in=~230000 tokens_out=~14000 paid_by="Duet credit" minutes=22 started=2026-12-20T15:16:20Z

VERDICT: CHANGES REQUIRED
