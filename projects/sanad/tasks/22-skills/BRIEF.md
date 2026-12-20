# Skill profile, practical assessment and certificates

Depends on: 21-academy-full

## Goal
An honest picture of what a person has learned and shown. Practical ability is recognised only after a human has looked at real evidence.

## Files
`src/modules/skills/{service,types,rules,user-data}.ts` and `components/*`, `src/modules/home/components/slots/SkillsSlot.tsx`, `src/app/api/{skills,achievements}/route.ts`, `src/app/api/practical/[id]/submissions/route.ts`, `src/app/api/admin/reviews/**`, pages `(app)/skills`, `(app)/skills/record`, `(app)/skills/certificate/[code]`, `(app)/review`, `(public)/verify/[code]`, skills line in `nav.ts`, `messages/{en,ar}/skills.json`, `tests/unit/skills/*`, `tests/e2e/skills.spec.ts`.

## Approach
1. `rules.ts`, levels for each category, calculated from stored facts and never stored as a fixed claim:
   - Not started: nothing.
   - Beginner: 1 finished lesson or 1 project started.
   A level of a field counts as done when every module of that level is finished or tested out (task 21's `getCourseProgress`).
   - Developing: level 1 done, or 3 lessons and 1 completed project.
   - Intermediate: levels 1 and 2 done and 2 completed projects with outcome solved.
   - Advanced: levels 1-3 done, 4 solved projects, and 1 approved practical task.
   - Competency demonstrated: at least 3 approved practical tasks in this category, one of them from level 2 or above, approved by at least 2 different reviewers where more than one exists; shown for the named tasks, not for the whole trade.
   Lessons and quizzes alone can never go beyond Developing. The page explains what is missing for the next level.
2. Submission: choose a practical task, 2-10 photos (before, during, after) or a video, description, link to a project, declaration "This is my own work". The AI gives the reviewer a private pre-check (`skills.precheck`: which marking points can be seen, doubts). It never decides and the learner does not see it as a result.
3. Review screen for reviewers and administrators: queue, oldest first; evidence, marking list with met, not met, cannot be seen; feedback required when returned; nobody reviews their own work (checked on the server). Decisions are logged. The learner may submit again.
4. Achievements: module finished and level done (`learning record`; a tested-out module is recorded as "tested out", not as finished), practical task approved (`practical task confirmed`), both with a random public code of 12 characters without look-alikes.
5. Certificate and full learning record are web pages designed for A4 printing, with a "Print or save as PDF" button (browser print gives correct Arabic). They state what was done, when, by whom it was reviewed, the code, and in clearly readable type: "Issued by Sanad. This is not a government licence or a recognised vocational qualification." in the page's language.
6. `verify/[code]`: public page with holder's display name, title, date, kind and the same statement. The holder can switch it off. Codes are rate-limited and do not reveal other data.
7. Skills page: categories with level, finished and tested-out modules, projects, approved tasks, "next step" link. Experience: number of projects and hours from the user's own records. Home slot with the top three.

## Interfaces
Provides `getSkillProfile(userId)`, `getPublicSkills(userId)` (for task 25: only categories the user makes public), `listReviewQueue`.

## Done when
- The standard check and `npm run e2e` pass.
- Tests prove: a user with every lesson and quiz finished but no approved practical is not above Developing; self-review is refused through the API; a user without the role cannot open the queue or the evidence files, a reviewer can open only files that were submitted; withdrawing an approval lowers the level; a hidden certificate does not verify; the statement is on every certificate in both languages.
- Browser test: submit as learner, approve as reviewer, see the level change, open the certificate. The supervisor checks the print view in both languages (PDF made by the browser test).

## Out of scope
Paid or accredited certificates, video interviews.

## Builder notes (from Opus, 20 Dec)

Added after reading main and task 21's round-1 code (branch `cloud/sanad/21-academy-full/r1/result`) on 20 Dec. They do not change the goal or scope above; where they settle a choice the brief left open, follow them. Where a note names a file outside "Files", the work needs it; list each such change in REPORT.md.

### 0. Rules for this task (read first, and again before you hand back)
- Every item of MISTAKES-TO-AVOID.md is shown at the top and end of your prompt; answer each id in MISTAKES-CHECK.md with a file or test as proof, or why it does not apply. A missing or vague answer fails the round before the tester. The items that bite here most: M1 (browser locators), M2 (two writers: approvals, achievements, codes), M4/M7/M18 (Arabic), M12 (no edits to other tasks' files beyond those named here), M19 (Arabic, phone and tablet), M24 (small files, no silent catch), M25 (use the app's own routes), M26 (no reload or fixed wait), and the review-added items on rate-limit keys in the delete hook and on privacy tests where the second person has the same data.
- While fixing, rerun only the failing tests; run the FULL checks once at the end (typecheck, lint with no new warnings, every unit test, every browser test on phone, tablet and desktop).
- Before writing a browser test, read the code of every screen and gate the journey passes (sign-up, onboarding, the academy pages, the upload control, the review screen) so the test follows the real flow.

### 1. Decisions this brief left open (settled here)
- **Competency is a badge beside the level, not a sixth step.** Levels are Not started, Beginner, Developing, Intermediate, Advanced, worked out per category. "Competency demonstrated" is shown separately, with the names of the approved tasks it covers ("Competency demonstrated: tyre sidewall record, fuse map, tread depth"). Reason: the brief says it is shown for named tasks, not for the trade.
- **"More than one reviewer exists"** means: at least two users other than the learner have role `reviewer` or `admin` (`user_profiles.role`, `UserRole` in `src/db/schema/types.ts`). Count at the time the profile is worked out.
- **Level of a practical task** = the `level` field of its entry in `content/academy/practicals.json` (only levels 1 and 2 exist today, 56 tasks in the five launch fields).
- **A level of a field is done** when every module of that field and level that the loader stored in `courses` (`category_slug`, `level`) is `finished` or `testedOut` in `getCourseProgress(userId).bySlug`. A module with no written lessons cannot be finished, so the level is not done; the page names those modules as "lessons not written yet" in the missing list. Today only automotive and plumbing levels 1-2 are fully written (4 modules each).
- **Projects count for a category** through `projects.category_slug`; a subcategory counts for its top category (walk `categories.parent_slug` to the root). "Completed" = `projects.status = 'completed'`; "solved" = also `projects.outcome = 'solved'` (values in `RECORD_OUTCOMES`, `src/modules/records/types.ts`). "Project started" (Beginner) = any project of that category that is not `draft`.
- **Hours are not recorded anywhere** in the app. Do not invent them. Show "Completed projects: N" and "Days worked on projects: N" = number of distinct calendar days (UTC) with a `project_events` row on the user's own projects. Say "days", never "hours".
- **Withdrawing an approval:** a reviewer or admin (not the learner, not the original approver's own work) can withdraw an approved submission with a required reason. The submission becomes `withdrawn`, its `practical` achievement is revoked, the certificate stops verifying, and the level is worked out again.
- **Achievements are written from facts, not on events.** `syncAchievements(userId)` runs inside `getSkillProfile` and after each review decision: it inserts any missing module, level and practical achievement with `ON CONFLICT (user_id, kind, ref_id) DO NOTHING`, so two tabs never create two (M2). Achievement kinds use the existing check list: module finished or tested out -> `course` (data `{ status: 'finished' | 'tested_out', earnedAt }`), level done -> `skill` (ref `<field>:<level>`), approved practical -> `practical` (ref = submission id). `lesson` and `certificate` stay unused.

### 2. Data: migration `db/migrations/0022_skills.sql` and `src/db/schema/learning.ts`
Not in "Files", needed. Task 21 already uses `0021_academy_full.sql` and `0064_academy_full_reports.sql`; task 23 uses `0023_regional.sql`.
- `practical_submissions`: allow status `withdrawn` (drop and re-add the check), add `project_id text null REFERENCES projects(id) ON DELETE SET NULL`, `own_work_confirmed_at timestamptz not null`, `precheck jsonb null` (reviewer-only), `locale text not null default 'en'`, `decided_at timestamptz null`. Update `PracticalSubmissionStatus`.
- New `practical_reviews` (id, submission_id FK cascade, reviewer_id FK set null, decision `approved|returned|withdrawn`, marking jsonb `[{ index, result: 'met'|'not_met'|'cannot_see' }]`, feedback text null, created_at): the decision log. One row per decision; never updated.
- `achievements`: add `revoked_at timestamptz null`, `public boolean not null default true` (the holder's on/off switch), and a unique index on `(user_id, kind, ref_id)`.
- Seed `practical_tasks` from `practicals.json`: today nothing writes that table, and `practical_submissions.task_id` must reference it. In `src/modules/skills/service.ts` add `ensurePracticalTasks(db)` (called from the submission path and the skills page, cached per process like `listPracticals`'s cache): upsert one row per entry with `id` = the practical's `id`, `course_id` = the `courses.id` whose slug is `moduleSlug`, `title`, `instructions` (both languages), `rubric` = `markingList`. Skip and log an entry whose module is not in `courses`. Do not edit task 21's loader.
- Add `tests/unit/db/migrations.test.ts`/`schema.test.ts` entries the way task 21 did (one line each).

### 3. Reuse, do not duplicate
- Academy facts: `getCourseProgress(userId)` (`finishedModules`, `testedOutModules`, `bySlug[slug].finished/testedOut/writtenLessons/totalLessons`) and `listPracticals(courseIdOrSlug)` from `src/modules/academy/service.ts`. Practical type `PracticalTask` (fields `id, field, level, moduleSlug, title, description, instructions, requiredPhotos, markingList`, each text `{ en, ar }`, lists `{ en: string[], ar: string[] }`).
- Uploads: the learner uploads evidence with the existing upload control and `POST /api/uploads` (images and video already allowed; limits in `src/modules/uploads/types.ts`). Evidence files are read through `/api/uploads/[id]`. Reviewer access: add `practicalEvidenceUploadAccessRule` in a new `src/modules/skills/upload-access.ts` and append it to `uploadAccessRules` in `src/modules/uploads/service.ts` (one import, one array entry; nothing else in that file). It allows a user with role `reviewer`/`admin` to read an upload only if that upload id is in `upload_ids` of a submission that is `submitted`, `approved` or `withdrawn` and that user is not its learner. Validate at submission that every upload id belongs to the learner and is an image (2-10) or one video.
- AI pre-check: follow `runIdentificationJob` in `src/modules/identification/service.ts`: `toAiParts(userId, uploadIds)` from uploads, then `getAi().generate({ userId, purpose: 'skills.precheck' }, { schema, system, parts, tier: 'main', maxOutputTokens: 1024 })`. Run it as a job `skills.precheck` (register in `src/modules/skills/jobs.ts`, imported from `src/server/jobs-runner.ts` like the other modules; that file is outside "Files": one import line). Never inside a transaction (save the submission first, then enqueue). Scripted answer in `tests/fixtures/ai/skills.precheck.json` like the other fixtures. If AI is off or fails, the reviewer sees "No pre-check available" and can still decide.
- Roles: `requireRole('reviewer')` from `src/server/auth.ts` for API routes (admin passes too); pages use `requirePageUser` and then check the role and show not-found for others.
- Names: the holder's name is `user.name`. Brand in the statement: `getBrandName(locale)` (`src/config/brand.ts`: "Sanad" / "سند").
- Print: reuse the pattern of `src/modules/guides/components/PrintButton.tsx` (`window.print()`, `print:hidden` on the button) and `projects/[id]/guide/print/page.tsx`.
- Rate limits: `enforceRateLimit` from `src/server/rate-limit.ts`. Submissions: 10 per user per day, key `skills-submit:<userId>`; verify page: 30 per minute per address via `getClientAddressKey()`. Delete the per-user key in `src/modules/skills/user-data.ts` (replace its stub: `registerUserData({ key: 'skills', export, deleteFiles })`, see `src/modules/records/user-data.ts` and `deleteRateLimitKeys` in `uploads/service.ts`) and add it to the every-table account test.
- Home slot: `SkillsSlot.tsx` exists as a stub returning null; fill it (top three categories by level, then by approved tasks). Nav: `src/config/nav.ts` has `skills` with `enabled: false`; set it to `true`.
- Audit: decisions also write `auditLog` (`src/db/schema/shared.ts`) with action `practical_reviewed`.

### 4. Guards and edge cases (write the tests first)
- Self-review refused on the server: reviewer id equal to the submission's user id -> 403, even for admins. Withdrawing: not by the learner.
- One decision at a time: decide with a conditional `UPDATE practical_submissions SET status = ... WHERE id = $1 AND status = 'submitted'` (withdraw: `WHERE status = 'approved'`); zero rows -> 409 "Already decided". Two reviewers pressing at once record one decision.
- Returned requires feedback (trimmed, at least 10 characters); approved requires every marking point answered.
- Resubmission: a learner may submit the same task again only after a `returned` or `withdrawn` decision; while one is `submitted` the button is disabled and the API refuses (unique partial index `WHERE status = 'submitted'` on `(task_id, user_id)`).
- Public codes: 12 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (no 0/O, 1/I/L), `crypto.randomInt`, retry on the unique-index clash up to 5 times. Lookup is case-insensitive and ignores spaces and dashes. Unknown, revoked, hidden and malformed codes all give the same "No certificate with this code" page and status 404, so a code never tells whether it exists.
- `verify/[code]` shows only display name, title, date, kind, reviewer count ("reviewed by 2 reviewers", no names) and the statement. Never email, user id, other achievements, evidence or feedback.
- Lessons-only cap: a user with every automotive lesson and quiz finished and every module test passed, but no project and no approved practical, is Developing, not higher. Table-test every level boundary with fixed facts (one fact short of each level stays below it).
- Withdrawing the only approved practical of an Advanced user brings them back to Intermediate; the practical achievement shows as withdrawn on their record and its code no longer verifies.
- Privacy test with the same data on both sides: two learners each submit the same practical task; reviewer access to learner A's files works, learner B cannot open A's files, a plain user cannot open either, and a reviewer cannot open an upload that was never submitted.

### 5. Certificate and statement text (both languages, exact)
- EN: "Issued by Sanad. This is not a government licence or a recognised vocational qualification."
- AR: "صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به."
- Use `getBrandName(locale)` for the name inside the message. Body text at least 12 pt in print, statement at least 11 pt, never grey on grey. The certificate says what was done ("Practical task confirmed: Photograph a tyre sidewall and record its size and date codes"), the date, "reviewed by N reviewer(s)" (Arabic plural forms: واحد، اثنان، 3-10 مراجعين، 11+ مراجعًا via ICU plural in the message files), and the code. The learning record lists modules finished, modules tested out (labelled as tested out), levels done and approved practicals, each with its date.
- Print view in Arabic: the page is `dir="rtl"`, numbers and the code inside `<bdi>` so a code such as `K7M2-PQ9X-4RTZ` is not reversed. Show the code in groups of four; store it without dashes.

### 6. Screens and gates the browser test passes
- Learner: `signUp(page, { locale })` from `tests/e2e/helpers.ts` -> `/<locale>/academy` -> the automotive field -> module `auto-l1-basics` -> "Do this practical task" on `auto-l1-basics-tyre-sidewall-record` (read the id and texts from `practicals.json`, never from memory) -> submit form: 2 photos from `tests/fixtures` images, description, the "This is my own work" box -> "Submitted, waiting for review".
- Reviewer: seed with role `reviewer` the way `tests/e2e/lesson-editor.spec.ts` seeds an admin (`seedUser`), sign in in a second browser context, open `/<locale>/review`, the oldest item first, open each photo, mark every point, approve.
- Level change: before the learner submits, seed in the spec's database helper (as `lesson-editor.spec.ts` seeds users): two approved submissions of other automotive practicals for this learner, one of them level 2, approved by a second seeded reviewer B (with their `practical_reviews` rows). After reviewer A approves the third, the learner's skills page shows "Competency demonstrated" with the three task names (three approved, one at level 2, two reviewers). Before the approval the badge is absent. Assert the badge text and task names, not a colour.
- Certificate: open the new achievement's certificate, press "Print or save as PDF" (stub `window.print` in the test), save a PDF with `page.pdf()` in both languages into the test's output folder for the reviewer, then open `/<locale>/verify/<code>` signed out and see the name, title and statement; switch the certificate off as the holder and see the not-found page.
- Run in English and Arabic, on phone, tablet and desktop, with the existing axe and no-overflow checks on every new screen.

### 7. Content quality
- All new visible text in `messages/{en,ar}/skills.json` (new file) and `nav.json` where needed; written naturally in Arabic, not word for word, with the same meaning in both. Level names: Beginner مبتدئ، Developing في طور التعلّم، Intermediate متوسط، Advanced متقدّم، Competency demonstrated كفاءة مُثبتة.
- The "what is missing for the next level" list uses real counts ("Finish 1 more solved project in plumbing", "أنهِ مشروعًا محلولًا واحدًا آخر في السباكة") and links each item to where it can be done.
- The pre-check is shown only to reviewers, labelled "AI pre-check, not a decision". The learner never sees it, in the UI or in any API response (test: the learner's GET of their own submission has no `precheck` key).

### 8. Rechecked on merged main (20 Dec, after tasks 21 and 23 merged)
- `PracticalTask` and the practicals file schema now live in `src/modules/academy/types-practicals.ts`; import them from there (not from `types.ts`).
- `content/academy/practicals.json`: 56 tasks; ids, `moduleSlug` and `level` are unchanged by 21's fixes, only wording. `auto-l1-basics-tyre-sidewall-record` still exists.
- `getCourseProgress(userId)` still returns `modules`, `bySlug`, `byCourseId`, `finishedModules`, `testedOutModules`; `course_tests` as described.
- Migrations on main: `0021_academy_full.sql`, `0023_regional.sql`, `0064_academy_full_reports.sql`; `0022_skills.sql` is free. Neither 21 nor 23 touched `practical_submissions` or `achievements`.
- `uploadAccessRules` in `uploads/service.ts` still holds the three rules listed in section 3.

### 9. Sources, examples and the adult learner (the owner's rule, 20 Dec; M27-M29)
- **Source (opened 20 Dec 2026), the only outside link this task needs:** Kia owner's manual, "Tire sidewall labeling", https://ownersmanual.kia.com/full_webhelp/NQ5a/2027/en_US/topics/t00798.html. It states: in a size code the first number is the width in millimetres, the second the sidewall height as a percentage of the width, R means radial, the next number is the rim diameter in inches, then the load index and the speed rating (V = 240 km/h); the last four digits of the DOT code are the week and year of manufacture (its example: 1626 = 16th week of 2026). Use it for the learner's notes in the tests and the pre-check fixture; the reviewer checks those notes against it. The certificate, record and verify pages link only inside the app: add no outside link, and never a home page.
- **Learner example (browser test and unit fixtures), first person with real markings:**
  - EN: "Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019."
  - AR: "الإطار الأمامي الأيسر في سيارتي هيونداي إلنترا موديل 2016، وهي مركونة على أرض مستوية وفرامل اليد مشدودة. المقاس 205/55 R16 91V: العرض 205 مم، وارتفاع الجدار الجانبي 55% من العرض، والإطار شعاعي ويركب على جنط 16 إنش، ومؤشر الحمل 91، ورمز السرعة V. آخر أربعة أرقام من رمز DOT هي 2319، أي أنه صُنع في الأسبوع 23 من عام 2019."
  - Returned-with-feedback example (the reviewer's words, at least 10 characters): "The date code is cut off at the right edge of the close-up. Retake it so all four digits can be read." / "رمز التاريخ مقطوع عند الحافة اليمنى في الصورة القريبة. أعد التصوير لتظهر الأرقام الأربعة كاملة."
  - The pre-check fixture names what it saw in the same concrete way ("size 205/55 R16 91V readable; DOT date 2319 readable; wide photo shows the front-left wheel"), never "looks fine".
- **Adult learner:** the learner is an adult checking their own car or home. Reviewer feedback, the pre-check prompt and the "what is missing" list never say "ask an adult" and never treat an ordinary owner's task (reading a tyre sidewall or the fuse box cover, checking tyre pressure or coolant on a cold engine, resetting a tripped breaker) as off-limits. The pre-check may raise a real hazard it can see as a doubt for the reviewer (a car on a jack with nobody using axle stands, work under a raised car). Do not change any safety rule, word list or lesson.
