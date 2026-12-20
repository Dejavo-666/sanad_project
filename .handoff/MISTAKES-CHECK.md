# MISTAKES-CHECK — task 22 skills

| Item | Status | Proof or reason |
|---|---|---|
| M1 | avoided | `tests/e2e/skills.spec.ts` scopes locators to `practical-submission-form`, `review-detail`, `skill-category-automotive` and `verify-certificate`, uses roles/test ids, waits for responses/state with `expect`/`expect.poll`, and has no fixed waits, reloads or retries. |
| M2 | avoided | `src/modules/skills/service-reviews.ts` uses conditional `UPDATE ... WHERE status = 'submitted'/'approved'` in a transaction; `db/migrations/0022_skills.sql` adds the one-open-submission partial unique index and the achievement unique index; `src/modules/skills/service-achievements.ts` uses `ON CONFLICT DO NOTHING` with code-clash retries; concurrency tests are in `tests/unit/skills/reviews.test.ts` and `tests/unit/skills/submissions.test.ts`. |
| M3 | avoided | All tests are TypeScript checked; final `wf-check` run 4 passed `npm run typecheck`, and `tests/unit/skills/*` and `tests/e2e/skills.spec.ts` typecheck with the product. |
| M4 | avoided | Every new visible string is in `messages/en/skills.json` and `messages/ar/skills.json` (matching keys checked by `tests/unit/messages.test.ts`); user-written notes, titles, feedback and pre-check text use `dir="auto"` or localized messages. |
| M5 | avoided | Shared helpers are used instead of repeated spot fixes: `src/modules/skills/skills-copy.ts` builds statements/titles, `MissingRequirementsList.tsx` renders all missing items, `RecordDocument.tsx` renders all record entries, and `service-certificates.ts` is the single verification path. |
| M6 | avoided | Full `wf-check` was run at the end (typecheck, lint, all unit tests, build); the browser test is present in `tests/e2e/skills.spec.ts` and is listed under “Checks not run” in `REPORT.md` because this run permits only `wf-check`. |
| M7 | avoided | No Arabic substring/word matcher was added; Arabic UI text uses explicit complete words and ICU plural categories in `messages/ar/skills.json`; public-code normalisation is whole-string and covered in `tests/unit/skills/rules.test.ts`. |
| M8 | avoided | `src/modules/skills/rules.ts` `normalizePublicCode` applies NFKC, strips zero-width/bidi marks, folds Arabic-Indic and Persian digits, normalises dashes/spaces; `tests/unit/skills/rules.test.ts` tests these forms. |
| M9 | n/a | This task does not parse or compare physical units or numeric ranges; project/lesson counts are read as stored integer facts and shown in localized messages. |
| M10 | n/a | This task stores no `{{fact:ID}}` or `{{check}}` tokens; practical titles/instructions/marking lists are plain JSON content rendered as React text, and certificates/records show only computed titles and statements. |
| M11 | n/a | No safety word list or safety rule is added or changed by this task; existing safety content is untouched. |
| M12 | avoided | Only task-22 product files and the explicitly required shared files are changed; no other task's tests or lessons were edited, and the exact list outside the brief’s file list is in `.handoff/REPORT.md`. |
| M13 | avoided | `.handoff/REPORT.md` lists each file outside the brief’s file list and the exact changes; `.handoff/LOGBOOK.md` has one row per created/changed file. |
| M14 | avoided | No `.skip`, `eslint-disable`, `@ts-ignore` or lowered limit was added in product code or `tests/unit/skills/*`/`tests/e2e/skills.spec.ts`; the only `wf-ok` comments are the explained long self-hosted test timeout in `tests/e2e/skills.spec.ts` and the localized fallback comments inside JSON-error catches that display a translated message. |
| M15 | avoided | Tests assert meaning, not shapes: exact statement text, named approved task titles in competency, level change after withdrawal, 404 privacy outcomes, marking/feedback validation and pre-check visibility in `tests/unit/skills/*` and `tests/e2e/skills.spec.ts`. |
| M16 | avoided | `tests/unit/skills/rules.test.ts` has table tests for every level boundary and competency combination; Arabic plural messages include all zero/one/two/few/many/other branches in `messages/ar/skills.json`; `tests/unit/skills/achievements.test.ts` covers missing-item variants. |
| M17 | avoided | Final `wf-check` run 4 passed `npm run lint`; no new unused variables or lint warnings remain from new modules (fixed earlier `module` variable and unused import findings). |
| M18 | avoided | Codes/counts in RTL screens are wrapped with `Tech`/`bdi dir="ltr"` (`SkillCategoryCard.tsx`, certificate/record pages), dates and numbers use localized messages, and Arabic plural wording is in `messages/ar/skills.json`. |
| M19 | avoided | `tests/e2e/skills.spec.ts` loops `en` and `ar`, passes the project viewport to every new browser context, and runs accessibility/no-overflow checks on all new screens in every Playwright project. |
| M20 | avoided | `tests/e2e/skills.spec.ts` has no skips; pre-check uses the committed scripted fixture `tests/fixtures/ai/skills.precheck.json`, so missing Python or external tools cannot silently skip it. |
| M21 | avoided | Learner examples in `tests/e2e/skills.spec.ts` and `tests/unit/skills/reviews.test.ts` are the full first-person tyre-sidewall examples with 205/55 R16 91V and DOT 2319; the pre-check fixture names those concrete markings. |
| M22 | avoided | No outside link was added in content, src, messages or tests; `wf-check` run 4 habit checks reported the 5 existing outside links checked and no new failing link. |
| M23 | avoided | The exact English/Arabic statement and learner examples were kept faithful to the brief; cards, records and fixtures use the task’s real practical texts from `content/academy/practicals.json` without bending content. |
| M24 | avoided | Large modules were split (`achievement-views.ts`, `service-profile.ts`, `profile-builders.ts`, `service-certificates.ts`, `src/db/schema/regions.ts`) and run 4 habit checks passed; catches either log, return a handled fallback, rethrow or are explicitly marked `wf-ok` in test helpers. |
| M25 | avoided | UI and tests use the app’s own paths (`submitPractical`, `decideSubmission`, `withdrawSubmission`, `/api/practical/...`, `/api/admin/reviews/...`, `/api/achievements`, academy course page links) rather than shortcuts. |
| M26 | avoided | Browser test waits for real API responses and page state; it uses no `page.reload`, no `page.waitForTimeout`, no retry loop around a hidden app bug, and verifies updated states after submit/approve/visibility changes. |
| M27 | n/a | This task adds no outside source link; it only uses the already-checked Kia manual facts supplied in the brief for the learner example and pre-check fixture, and all product links are internal. |
| M28 | avoided | Tests use first-person realistic learner notes with model/year/markings (“2016 Hyundai Elantra… 205/55 R16 91V… DOT 2319”) and concrete reviewer feedback/pre-check observations in `tests/e2e/skills.spec.ts`, `tests/unit/skills/submissions.test.ts`, `tests/unit/skills/reviews.test.ts`, and `tests/fixtures/ai/skills.precheck.json`. |
| M29 | avoided | `src/modules/skills/service-precheck.ts` treats the learner as a capable adult and allows ordinary owner tasks; `messages/*/skills.json` contain no “ask an adult” wording, and no safety rule/content was changed. |
| R1 | n/a | This task does not add or change safety word matching and does not use `normalizeSafetyText`; no ة/ت suffix rule applies. |
| R2 | n/a | No Arabic safety phrase check starting with لا/لم is added or changed by this task. |
| R3 | n/a | No diagram labels or diagram rendering were added; the task has no diagram components. |
| R4 | n/a | No measured-shape picture or measurement marker was added; no geometry rendering exists in this task. |
| R5 | n/a | No fault-text negation matcher was added or changed in this task. |
| R6 | n/a | No quoted-name/value removal helper was added; public-code normalisation operates on the whole code string, not a text redaction. |
| R7 | n/a | No safety word-window matcher was widened or added in this task. |
| R8 | n/a | This task uses no FAO-56 crop coefficient or agricultural table data. |
| R9 | avoided | `src/modules/skills/service-submissions.ts` saves the submission first and only enqueues the `skills.precheck` job afterwards; `src/modules/skills/service-precheck.ts` calls the AI in the background job, never inside a DB transaction or row lock. |
| R10 | n/a | No safety matcher skip rule was added or changed in this task. |
| R11 | n/a | No safety word rule was changed in either language; messages are matching localized UI strings, not safety matchers. |
| R12 | n/a | This task adds no code-built guide prompt block with pipe classes or unallowed numeric constants; the pre-check prompt only refers to the task’s existing marking points. |
| R13 | avoided | Merged interfaces were wired explicitly: `getCourseProgress` and `PracticalTask` from `src/modules/academy/types-practicals.ts`, `listPracticals` course page link, `uploadAccessRules` in `src/modules/uploads/service.ts`, `skills/jobs` in `src/server/jobs-runner.ts`, `SkillsSlot`, and `nav.ts`; listed in `REPORT.md`. |
| R14 | n/a | No “exempt this safe sentence” regex or safety clause exemption was added in this task. |
| R15 | n/a | No negation reach check was added or changed in this task. |
| R16 | avoided | `tests/unit/skills/submissions.test.ts` and `tests/unit/skills/reviews.test.ts` assert state changes from API/service calls without reload; `tests/e2e/skills.spec.ts` asserts submitted/approved/visibility updates without page reload. |
| R17 | avoided | While fixing I reran only `wf-check` as allowed; the final `wf-check` run 4 ran the full available check set (typecheck, lint, unit tests, build) once at the end. |
| R18 | avoided | Before writing the browser test I read the academy field/course pages, `UploadButton`, practical form flow, review pages/routes and auth/onboarding flow; `tests/e2e/skills.spec.ts` follows the real `signUp` → academy → practical → upload → submit → review → certificate → verify journey. |
| R19 | n/a | No professional hand-off exemption was added or changed in this task. |
| R20 | n/a | No review instruction list was received in this round; this is the initial implementation. |
| R21 | n/a | No exception pattern for professionals was added or changed in this task. |
| R22 | avoided | `PracticalSubmissionForm.tsx`, `ReviewDecisionForm.tsx`, `ReviewEvidence.tsx`, `CertificateVisibilityToggle.tsx` keep stable task/submission/achievement keys or no server-data keys; `router.refresh()` after decisions/submissions does not remount forms on server-data keys. |
| R23 | n/a | No lesson is asserted as “not written yet”; the browser test uses practical tasks from `content/academy/practicals.json`. |
| R24 | n/a | No safety-rule exception was added in this task. |
| R25 | n/a | No accepted safety word list was added; localized labels are complete words in message files. |
| R26 | n/a | No safety trigger word matcher was added or changed in this task. |
| R27 | n/a | No safety rule exception blanking was added or changed in this task. |
| R28 | avoided | `src/modules/skills/skills-copy.ts` builds the exact statement with `getBrandName(locale)` and both `messages/*/skills.json` statements match the brief word for word; pre-check fixture notes repeat the source facts without changing who does what. |
| R29 | n/a | No verb/object word-distance safety rule was added in this task. |
| R30 | n/a | This task consumes existing `content/academy/practicals.json` unchanged and adds no practical task or marking point. |
| R31 | n/a | No source page link was added; only the facts already supplied in the brief’s checked source note were used. |
| R32 | avoided | `src/modules/skills/service-precheck.ts` treats an AI call failure as unavailable: it logs `skills.precheck_failed` and leaves `precheck` null; it never saves original text as a result or retries per field. |
| R33 | n/a | No temperature/range minus-sign parsing was added in this task. |
| R34 | n/a | No area-unit conversion (feddan/acre) was added in this task. |
| R35 | avoided | `messages/ar/skills.json` uses full `zero`/`one`/`two`/`few`/`many`/`other` ICU plural branches for `reviewedBy`, missing-count messages and `homeSlot.approvedTasksCount`; `tests/unit/messages.test.ts` checks key/placeholder parity. |
| R36 | avoided | `tests/unit/skills/access.test.ts` has two learners submit the same practical task with their own uploads, then checks reviewer access to A, denial for learner B and plain users, and denial for an unsubmitted upload. |
| R37 | avoided | `src/modules/skills/user-data.ts` deletes the `skills-submit:<userId>` rate-limit key via `deleteRateLimitKeys` and cleans practical audit targets; `tests/unit/accounts/account-lifecycle.test.ts` seeds that key and scans every table/column for it after deletion. |
| R38 | n/a | No find-and-replace wording change was made across a content file; content files are unchanged by this task. |
| R39 | avoided | `normalizePublicCode` was extended while preserving the old lowercase/space/dash cases and adding Arabic/Persian digits, en dash and invisible marks in `tests/unit/skills/rules.test.ts`; all previous rule cases remain table-tested. |
| R40 | n/a | No reviewer changes or fix commits were pushed in this task run; no review round was present. |
