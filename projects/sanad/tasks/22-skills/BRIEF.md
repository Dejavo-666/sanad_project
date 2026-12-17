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
