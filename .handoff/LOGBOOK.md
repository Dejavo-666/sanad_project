# Logbook — task 22 skills

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/db/migrations/0022_skills.sql` | created | Added submission columns/status/index, `practical_reviews` table, achievement `revoked_at`/`public`/unique index | Task 22 data model |
| 2 | `projects/sanad/product/src/db/schema/learning.ts` | changed | Updated submission/review/achievement schema, practical task JSON types | Match migration 0022 |
| 3 | `projects/sanad/product/src/db/schema/regions.ts` | created | Moved unchanged supplier/price tables out of `learning.ts` | Keep schema files under 400 lines |
| 4 | `projects/sanad/product/src/db/schema/index.ts` | changed | Exported `practicalReviews` and relocated regional tables/types | Match schema split |
| 5 | `projects/sanad/product/src/modules/skills/types.ts` | created | Skill/profile/review/certificate types and Zod schemas | Shared contracts |
| 6 | `projects/sanad/product/src/modules/skills/rules.ts` | created | Pure level, competency, code normalisation/formatting and ordering rules | Testable level logic |
| 7 | `projects/sanad/product/src/modules/skills/practical-definitions.ts` | created | Cached loader for `practicals.json` definitions | Seed tasks and validate marking counts |
| 8 | `projects/sanad/product/src/modules/skills/skills-copy.ts` | created | Reads `skills.json` messages and builds the exact statement with brand | Shared localized statement/title helper |
| 9 | `projects/sanad/product/src/modules/skills/service-helpers.ts` | created | DB/options normalisation, localization parsers, unique-violation helper | Shared service helpers |
| 10 | `projects/sanad/product/src/modules/skills/level-facts.ts` | created | Per-field level completion from course progress | Reused by sync and profile |
| 11 | `projects/sanad/product/src/modules/skills/service-tasks.ts` | created | `ensurePracticalTasks`, practical task views/marking lists/project choices | Seed and read practical tasks |
| 12 | `projects/sanad/product/src/modules/skills/achievement-views.ts` | created | Builds localized achievement views and reviewer counts | Record/certificate display data |
| 13 | `projects/sanad/product/src/modules/skills/service-certificates.ts` | created | Verification lookup, holder lookup, visibility toggle, learning record | Public/private certificate logic |
| 14 | `projects/sanad/product/src/modules/skills/service-achievements.ts` | created | Idempotent achievement sync, public codes, revocation | Achievements from facts |
| 15 | `projects/sanad/product/src/modules/skills/profile-missing.ts` | created | Missing next-step/competency requirements with links and counts | Explain next level |
| 16 | `projects/sanad/product/src/modules/skills/profile-builders.ts` | created | Approved-task loader, module summaries, next-step assembly | Split profile service |
| 17 | `projects/sanad/product/src/modules/skills/service-profile.ts` | created | `getSkillProfile` and `getPublicSkills` | Required interfaces |
| 18 | `projects/sanad/product/src/modules/skills/service-submissions.ts` | created | Submission validation, rate limit, enqueue pre-check, learner views | Practical submission flow |
| 19 | `projects/sanad/product/src/modules/skills/service-precheck.ts` | created | AI pre-check job and prompt | Reviewer-only pre-check |
| 20 | `projects/sanad/product/src/modules/skills/jobs.ts` | created | Registers `skills.precheck` job | Background pre-check |
| 21 | `projects/sanad/product/src/modules/skills/service-review-view.ts` | created | Review queue/detail/history views | Review screens |
| 22 | `projects/sanad/product/src/modules/skills/service-reviews.ts` | created | Decide/withdraw with guards, log, audit, achievements | Human review flow |
| 23 | `projects/sanad/product/src/modules/skills/service-export.ts` | created | Account export for skills data without pre-check | User data export |
| 24 | `projects/sanad/product/src/modules/skills/upload-access.ts` | created | Reviewer evidence upload access rule | Private evidence access |
| 25 | `projects/sanad/product/src/modules/skills/service.ts` | created | Service barrel exports | Public module interface |
| 26 | `projects/sanad/product/src/modules/skills/http.ts` | created | API route factories for skills/achievements/practical/reviews | HTTP layer |
| 27 | `projects/sanad/product/src/modules/skills/user-data.ts` | changed | Replaced stub with export and delete hook (rate-limit key + audit cleanup) | Account lifecycle |
| 28 | `projects/sanad/product/src/modules/skills/format.ts` | created | Locale date formatter | Display dates |
| 29 | `projects/sanad/product/src/modules/skills/components/PrintButton.tsx` | created | Print/save-as-PDF button | A4 printing |
| 30 | `projects/sanad/product/src/modules/skills/components/CertificateVisibilityToggle.tsx` | created | Holder public-verification switch | Switch certificate off |
| 31 | `projects/sanad/product/src/modules/skills/components/MissingRequirementsList.tsx` | created | Localized linked missing requirements | Next-step UI |
| 32 | `projects/sanad/product/src/modules/skills/components/SkillCategoryCard.tsx` | created | Category level, modules, projects, tasks, competency, next step | Skills page UI |
| 33 | `projects/sanad/product/src/modules/skills/components/PracticalSubmissionForm.tsx` | created | Evidence upload, notes, project, declaration, submit states | Learner submission UI |
| 34 | `projects/sanad/product/src/modules/skills/components/ReviewEvidence.tsx` | created | Reviewer photo viewer and video evidence | Review evidence UI |
| 35 | `projects/sanad/product/src/modules/skills/components/ReviewDecisionForm.tsx` | created | Marking radios, feedback, approve/return actions | Reviewer decision UI |
| 36 | `projects/sanad/product/src/modules/skills/components/WithdrawForm.tsx` | created | Withdrawal reason form | Withdraw approval UI |
| 37 | `projects/sanad/product/src/modules/skills/components/RecordDocument.tsx` | created | Printable full learning record | A4 learning record |
| 38 | `projects/sanad/product/src/modules/skills/components/ReviewDetail.tsx` | created | Review detail, notes, pre-check, decisions | Review screen UI |
| 39 | `projects/sanad/product/messages/en/skills.json` | created | English skills/certificate/review messages | Localized visible text |
| 40 | `projects/sanad/product/messages/ar/skills.json` | created | Arabic messages with full plural categories | Localized visible text |
| 41 | `projects/sanad/product/src/app/api/skills/route.ts` | created | `GET /api/skills` | Skills API |
| 42 | `projects/sanad/product/src/app/api/achievements/route.ts` | created | `GET`/`PATCH` achievements API | Achievements + visibility API |
| 43 | `projects/sanad/product/src/app/api/practical/[id]/submissions/route.ts` | created | Practical submit/list route | Practical API |
| 44 | `projects/sanad/product/src/app/api/practical/[id]/submissions/[submissionId]/route.ts` | created | Single learner submission GET | Learner-safe GET |
| 45 | `projects/sanad/product/src/app/api/admin/reviews/route.ts` | created | Reviewer queue GET | Review API |
| 46 | `projects/sanad/product/src/app/api/admin/reviews/[id]/route.ts` | created | Reviewer detail GET, decision POST/PATCH/PUT | Review API |
| 47 | `projects/sanad/product/src/app/api/admin/reviews/[id]/decision/route.ts` | created | Decision POST/PATCH alias | Review API |
| 48 | `projects/sanad/product/src/app/api/admin/reviews/[id]/withdraw/route.ts` | created | Withdrawal POST | Review API |
| 49 | `projects/sanad/product/src/app/[locale]/(app)/skills/page.tsx` | created | Skills overview page | Skills screen |
| 50 | `projects/sanad/product/src/app/[locale]/(app)/skills/record/page.tsx` | created | Practical submission form + learning record page | Skills record screen |
| 51 | `projects/sanad/product/src/app/[locale]/(app)/skills/certificate/[code]/page.tsx` | created | Printable certificate page | Certificate screen |
| 52 | `projects/sanad/product/src/app/[locale]/(app)/review/page.tsx` | created | Reviewer queue/detail page with role gate | Review screen |
| 53 | `projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx` | created | Public verification page with rate limit | Verify screen |
| 54 | `projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx` | created | Shared 404 verification page | Uniform not-found response |
| 55 | `projects/sanad/product/src/modules/home/components/slots/SkillsSlot.tsx` | changed | Filled home slot with top three active categories | Home skills summary |
| 56 | `projects/sanad/product/src/config/nav.ts` | changed | Enabled Skills nav item | Navigation |
| 57 | `projects/sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx` | changed | Added “Do this practical task” link per practical | Reach submission flow from academy |
| 58 | `projects/sanad/product/src/modules/uploads/service.ts` | changed | Imported and appended practical evidence access rule | Reviewer evidence access |
| 59 | `projects/sanad/product/src/server/jobs-runner.ts` | changed | Imported `../modules/skills/jobs` | Register pre-check job |
| 60 | `projects/sanad/product/src/app/globals.css` | changed | Added A4 print page rules and minimum print font sizes | Correct A4 printing |
| 61 | `projects/sanad/product/src/components/shell/TopBar.tsx` | changed | Added `print:hidden` | Hide app chrome in print |
| 62 | `projects/sanad/product/src/components/shell/SideNav.tsx` | changed | Added `print:hidden` | Hide app chrome in print |
| 63 | `projects/sanad/product/src/components/shell/BottomNav.tsx` | changed | Added `print:hidden` | Hide app chrome in print |
| 64 | `projects/sanad/product/src/components/shell/TestModeBanner.tsx` | changed | Added `print:hidden` | Hide test banner in print |
| 65 | `projects/sanad/product/src/components/shell/AppShell.tsx` | changed | Added print padding/max-width classes | Clean print layout |
| 66 | `projects/sanad/product/tests/fixtures/ai/skills.precheck.json` | created | Concrete AI pre-check fixture | Scripted pre-check test data |
| 67 | `projects/sanad/product/tests/unit/db/migrations.test.ts` | changed | Added `0022_skills.sql` expected migration line | Migration test |
| 68 | `projects/sanad/product/tests/unit/db/schema.test.ts` | changed | Updated expected table count to 58 | Schema test |
| 69 | `projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts` | changed | Seeded and checked `skills-submit:<userId>` deletion | Every-table/rate-limit test |
| 70 | `projects/sanad/product/tests/unit/skills/helpers.ts` | created | Shared unit test seeding/evidence helpers | Unit test support |
| 71 | `projects/sanad/product/tests/unit/skills/rules.test.ts` | created | Level/competency/code/ordering table tests | Rule proofs |
| 72 | `projects/sanad/product/tests/unit/skills/submissions.test.ts` | created | Submission validation, rate limit, resubmission, pre-check API tests | Submission proofs |
| 73 | `projects/sanad/product/tests/unit/skills/reviews.test.ts` | created | Review guards, queue, withdrawal, competency tests | Review proofs |
| 74 | `projects/sanad/product/tests/unit/skills/achievements.test.ts` | created | Achievement sync, public verification, record, export tests | Achievement proofs |
| 75 | `projects/sanad/product/tests/unit/skills/access.test.ts` | created | Reviewer/learner evidence privacy tests | Privacy proof |
| 76 | `projects/sanad/product/tests/e2e/skills-helpers.ts` | created | Self-managed e2e server/seeding/message helpers | E2E support |
| 77 | `projects/sanad/product/tests/e2e/skills.spec.ts` | created | Full learner/reviewer/certificate/verify flow in en/ar with axe/no-overflow/PDF | Browser test |
| 78 | `.handoff/REPORT.md` | created | Task report | Required handoff |
| 79 | `.handoff/LOGBOOK.md` | created | File logbook | Required handoff |
| 80 | `.handoff/MISTAKES-CHECK.md` | created | Mistakes checklist answers | Required handoff |
