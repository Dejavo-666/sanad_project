# Task 22 — Skill profile, practical assessment and certificates

## Summary

I built the skills module, practical submission and human review flow, achievements with public codes, printable certificates and learning record, public verification, the skills home slot, APIs, screens, and tests in English and Arabic. Levels are calculated from stored academy and project facts, competency is shown as a separate badge for named approved practical tasks, and only a human reviewer can approve or withdraw a submission. The final `wf-check` run passed; the browser tests could not be run in this environment because the run limits allow only `wf-check` (listed under “Checks not run”).

## Steps

1. **Database and schema**
   - Added `db/migrations/0022_skills.sql`: practical submission status `withdrawn`, project link, own-work timestamp, reviewer-only JSON pre-check, locale, decision timestamp, one-open-submission partial unique index, the immutable `practical_reviews` log, and achievement `revoked_at` / `public` with the unique `(user_id, kind, ref_id)` index.
   - Updated `src/db/schema/learning.ts` and `src/db/schema/index.ts`. Because `learning.ts` would exceed the 400-line habit limit, I moved the unchanged regional supplier/price tables into `src/db/schema/regions.ts` and re-exported them from the schema index (no runtime change to those tables).
   - Added the new migration/table expectations to `tests/unit/db/migrations.test.ts` and `tests/unit/db/schema.test.ts`.

2. **Skills rules and profile**
   - Added pure rules (`src/modules/skills/rules.ts`) for levels, module completion, competency, public-code normalisation/formatting and top-category ordering.
   - Added `getSkillProfile` / `getPublicSkills` (`service-profile.ts`, `profile-builders.ts`, `profile-missing.ts`, `level-facts.ts`). Facts come from `getCourseProgress`, `projects`, `project_events`, approved practical submissions/reviews, and `user_profiles`; hours are never invented (days worked are distinct UTC days with project events).
   - The missing-next-step list gives real remaining counts and links to lessons/modules, projects or practical tasks, and names modules with no written lessons as “lessons not written yet”.

3. **Practical submissions and AI pre-check**
   - Added `submitPractical`, learner-safe submission views (`service-submissions.ts`) with evidence validation (2-10 owned images or one owned video), required notes, project ownership, declaration, resubmission rules, 10/day `skills-submit:<userId>` rate limit and the partial unique index guard.
   - Added `ensurePracticalTasks` (per-database process cache) seeding `practical_tasks` from `practicals.json`, skipping and logging entries whose module is missing.
   - Registered the `skills.precheck` job (`jobs.ts`, `service-precheck.ts`, imported in `src/server/jobs-runner.ts`). It runs a scripted-capable AI schema check in a background job after saving, stores concrete observations for reviewers only, and falls back to no pre-check on AI-off/failure. Added `tests/fixtures/ai/skills.precheck.json`.
   - The learner UI, learner service views, learner GET routes and account export never include `precheck`.

4. **Review and withdrawal**
   - Added reviewer queue oldest first, reviewer-only detail with evidence and pre-check, and decision/withdrawal functions (`service-reviews.ts`, `service-review-view.ts`) and API routes under `src/app/api/admin/reviews/**`.
   - Server checks role and self-review (even for admins), conditional updates prevent two decisions, returned requires 10+ characters of feedback, approval requires every marking point, each decision inserts an immutable `practical_reviews` row and `practical_reviewed` audit row. Withdrawal requires a reason, revokes the practical achievement, and recalculates the level.

5. **Achievements, certificates, verification and record**
   - Added `syncAchievements` and achievement public codes (`service-achievements.ts`, `achievement-views.ts`, `service-certificates.ts`) with `ON CONFLICT DO NOTHING`, retry on code clashes and 12-character unambiguous codes. Tested-out modules are recorded as `tested_out`, finished modules as `finished`.
   - Certificate holders can toggle `achievements.public`; hidden, withdrawn, unknown and malformed codes all produce the same 404 verification page. Certificates and the learning record are A4 print pages with the exact statement in both languages, `<bdi dir="ltr">` codes, and print CSS hiding app chrome and enforcing readable print sizes.
   - Added `/skills`, `/skills/record`, `/skills/certificate/[code]`, `/review`, `/verify/[code]` pages and components, enabled the Skills nav item, added the “Do this practical task” link on academy course practical cards using `skills.practical` messages, and filled the home `SkillsSlot` with the top three active categories.

6. **Upload privacy, deletion hook, export and tests**
   - Added `practicalEvidenceUploadAccessRule` (`src/modules/skills/upload-access.ts`) and appended it to `uploadAccessRules` in `src/modules/uploads/service.ts` (one import + one array entry); reviewers/admins only read uploaded evidence attached to submitted/approved/withdrawn work of another learner.
   - Replaced the skills `user-data.ts` stub with export and delete hooks; the delete hook removes the `skills-submit:<userId>` rate-limit key and practical audit targets, and `tests/unit/accounts/account-lifecycle.test.ts` seeds and checks that key.
   - Added unit tests under `tests/unit/skills/` and browser test `tests/e2e/skills.spec.ts` with helper `tests/e2e/skills-helpers.ts` covering English and Arabic on all Playwright projects, sign-up, academy navigation, evidence upload, review approval, competency badge, certificate PDF, public verification, hiding, and accessibility/no-overflow checks.

## Files changed outside the brief’s explicit “Files” list

- `src/db/schema/learning.ts`, `src/db/schema/index.ts`, new `src/db/schema/regions.ts` (schema/migrations and 400-line split).
- `src/modules/uploads/service.ts` (one import and one `uploadAccessRules` entry).
- `src/server/jobs-runner.ts` (one import line for `skills/jobs`).
- `src/config/nav.ts` (skills item enabled).
- `src/modules/home/components/slots/SkillsSlot.tsx` (stub filled).
- `src/modules/skills/user-data.ts` (stub replaced).
- `src/app/[locale]/(app)/academy/course/[slug]/page.tsx` (practical task link).
- `src/app/globals.css` (A4 print rules and minimum print font size).
- `src/components/shell/{TopBar,SideNav,BottomNav,TestModeBanner,AppShell}.tsx` (`print:hidden` / print padding classes so printed certificates and records contain only the document).
- `tests/unit/db/migrations.test.ts`, `tests/unit/db/schema.test.ts`, `tests/unit/accounts/account-lifecycle.test.ts`.

## Checks

Command: `wf-check` (last run: run 4, product snapshot 2026-12-20 08:37:57 UTC)

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED
```

## Checks not run

- `npm run e2e` (Playwright browser tests on phone, tablet and desktop) — not run because this run allows only the exact command `wf-check`, which checked typecheck/lint/unit tests/build. The new `tests/e2e/skills.spec.ts` is written to follow the real flow and saves certificate PDFs for both languages; the supervisor should run `npm run e2e`.
- No other shell command was run.

## Unfinished or uncertain

- The AI pre-check was tested with the scripted AI provider and fixture; no live Gemini call was made (no web/key access in this run).
- E2E browser tests are unverified in this environment for the same command-limit reason; unit/service tests passed.

## Review

No review round for this task was present in the handoff.
