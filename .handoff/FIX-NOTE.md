Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
An honest picture of what a person has learned and shown. Practical ability is recognised only after a human has looked at real evidence.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/db/migrations/0022_skills.sql
- projects/sanad/product/messages/ar/skills.json
- projects/sanad/product/messages/en/skills.json
- projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/review/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx
- projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx
- projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
- projects/sanad/product/src/app/api/achievements/route.ts
- projects/sanad/product/src/app/api/admin/reviews/[id]/decision/route.ts
- projects/sanad/product/src/app/api/admin/reviews/[id]/route.ts
- projects/sanad/product/src/app/api/admin/reviews/[id]/withdraw/route.ts
- projects/sanad/product/src/app/api/admin/reviews/route.ts
- projects/sanad/product/src/app/api/practical/[id]/submissions/[submissionId]/route.ts
- projects/sanad/product/src/app/api/practical/[id]/submissions/route.ts
- projects/sanad/product/src/app/api/skills/route.ts
- projects/sanad/product/src/app/globals.css
- projects/sanad/product/src/components/shell/AppShell.tsx
- projects/sanad/product/src/components/shell/BottomNav.tsx
- projects/sanad/product/src/components/shell/SideNav.tsx
- projects/sanad/product/src/components/shell/TestModeBanner.tsx
- projects/sanad/product/src/components/shell/TopBar.tsx
- projects/sanad/product/src/config/nav.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/learning.ts
- projects/sanad/product/src/db/schema/regions.ts
- projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx
- projects/sanad/product/src/modules/skills/achievement-views.ts
- projects/sanad/product/src/modules/skills/components/CertificateVisibilityToggle.tsx
- projects/sanad/product/src/modules/skills/components/MissingRequirementsList.tsx
- projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx
- projects/sanad/product/src/modules/skills/components/PrintButton.tsx
- projects/sanad/product/src/modules/skills/components/RecordDocument.tsx
- projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx
- projects/sanad/product/src/modules/skills/components/ReviewDetail.tsx
- projects/sanad/product/src/modules/skills/components/ReviewEvidence.tsx
- projects/sanad/product/src/modules/skills/components/SkillCategoryCard.tsx
- projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > dates a module certificate from when the module was completed, not from when it was first synchronised (at tests/unit/senior/22-skills/profile-achievements.edge.test.ts:331:44): AssertionError: expected '2026-12-20' to be '2026-03-10' // Object.is equality
F2. test: tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > records a module tested out and later finished as finished in the learning record (at tests/unit/senior/22-skills/profile-achievements.edge.test.ts:351:51): AssertionError: expected 0 to be greater than 0
F3. test: tests/unit/senior/22-skills/ui-and-messages.edge.test.ts > senior skills print documents > shows certificate codes in groups of four on the skills page (at tests/unit/senior/22-skills/ui-and-messages.edge.test.ts:362:18): AssertionError: expected '<article class="rounded-card border b…' to contain 'K7M2-PQ9X-4RTZ'

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | `syncAchievements` stores `data.earnedAt = new Date().toISOString()` for course and skill achievements, so the certificate and learning-record date is the date the achievements were first synchronised, not the date the module was actually finished or tested out. | Module marked tested out with `lessonProgress`/`courseTests` timestamps `2026-03-10T10:00:00.000Z`, then synced on `2026-12-20`; certificate read through `getOwnedCertificateByCode`. | Certificate date is `2026-03-10` (brief item 5: certificates state what was done, when; item 4: learning record lists each with its date, and builder note section 5 requires the date). | tests/unit/senior/22-skills/profile-achievements.edge.test.ts: "dates a module certificate from when the module was completed, not from when it was first synchronised" |
T2. | medium | When a module was first recorded as `tested_out` and the learner later completes all lessons, `getCourseProgress` correctly reports `finished: true, testedOut: false`, but `syncAchievements` leaves the existing course achievement's `data.status` as `tested_out` because of `ON CONFLICT DO NOTHING`. The record still shows it under modules tested out and not under modules finished. | Automotive level 1 marked `tested_out` at `2026-03-10`, synced, then marked `finished` (all lessons completed and test passed) at `2026-04-02`, synced again; `getLearningRecord(userId, 'en')`. | The module appears under modules finished and no longer under modules tested out (brief item 4: module finished is recorded as finished, tested-out modules as tested out; builder note section 1 writes achievements from `getCourseProgress` facts). | tests/unit/senior/22-skills/profile-achievements.edge.test.ts: "records a module tested out and later finished as finished in the learning record" |
T3. | low | The skills category card shows `task.publicCode` raw (12 characters) instead of grouping the code in fours; only the certificate and record pages use the formatted code. | Approved automotive practical task with public code `K7M2PQ9X4RTZ` rendered by `SkillCategoryCard` on the skills page. | Visible code is `K7M2-PQ9X-4RTZ` inside `<bdi dir="ltr">` (builder note section 5: "Show the code in groups of four; store it without dashes"). | tests/unit/senior/22-skills/ui-and-messages.edge.test.ts: "shows certificate codes in groups of four on the skills page" |
T4. | low | Worker unit-test input notes use placeholder/test-label strings instead of words a real learner would type, contrary to M21/M28: for example `"Only one photo"`, `"Duplicate upload ids"`, `"Mixed photos and video"`, `"Someone else photos"`, `"Second open submission..."`, `"Real notes for the tyre practical task in my driveway."`, and helper note `"Seeded approved practical submission with real notes."`. | Notes strings in `tests/unit/skills/submissions.test.ts`, `tests/unit/skills/helpers.ts` and `tests/unit/skills/access.test.ts` (`"My own tyre photo notes for learner A."`). | Example and test input should read like a real person's notes with concrete markings/details (habit rule M21/M28). | tests/unit/skills/submissions.test.ts: "validates evidence, notes, declaration, ownership and project link", "refuses a second open submission, allows resubmission after return or withdrawal, and refuses after approval"; tests/unit/skills/access.test.ts: "lets a reviewer read only submitted evidence of another learner and blocks everyone else" (habit observation, no new product test) |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests.
   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says "Still running"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
6. Your MISTAKES-CHECK.md from the earlier attempt is in .handoff/. Check every fix against the whole mistakes list, update the rows your fixes touch (new proof, new file names), and keep one row for every item: the gate checks it again before the tester.
