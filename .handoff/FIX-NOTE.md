Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 3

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
F1. test: tests/unit/senior/22-skills/fresh-record-document.test.ts > senior fresh learning record dates and statement > shows the withdrawal date, not the approval date, for a withdrawn practical task (at tests/unit/senior/22-skills/fresh-record-document.test.ts:133:20): AssertionError: expected '<div class="mx-auto flex w-full max-w…' to contain 'Withdrawn on January 21, 2026'

From the senior tester (T = tester finding; its tests are in its folder):
T1. | medium | `RecordDocument` uses `entry.data.earnedAt` for every date line, including the `withdrawnOn` line of `practicalsWithdrawn`. A withdrawn practical task therefore shows "Withdrawn on" its original approval date instead of its revocation date (`entry.revokedAt`). The test fails in both English and Arabic: the rendered HTML contains "Withdrawn on January 18, 2026" instead of the withdrawal date. | Learning record with a withdrawn practical achievement whose `data.earnedAt` is `2026-01-18T10:00:00.000Z` and `revokedAt` is `2026-01-21T10:00:00.000Z`, rendered by `RecordDocument` in English and Arabic. | The withdrawal line shows the date the approval was withdrawn (`2026-01-21`, i.e. `revokedAt`) in the page language, not the approval date: brief item 5 says the learning record lists entries "each with its date", and builder note section 1 says withdrawing revokes the practical achievement and the record shows it as withdrawn (`record.withdrawnOn` = "Withdrawn on {date}"). | tests/unit/senior/22-skills/fresh-record-document.test.ts: "shows the withdrawal date, not the approval date, for a withdrawn practical task" |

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
