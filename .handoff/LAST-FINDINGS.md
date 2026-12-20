# Senior tester findings, sanad/22-skills, round 1

## Summary

The module is broadly solid: levels follow stored facts, practical evidence and review rules are guarded on the server, privacy boundaries hold in the routes, services and upload access, and the statement matches exactly in both languages. Typecheck, lint and build pass in the final check, and all new tests pass except three that expose three real problems: course/skill certificate dates use the first sync time instead of the completion date, a tested-out module that is later finished stays listed as tested out, and the skills page shows certificate codes without the required groups of four. One low-level test-data habit slip was also found.

## Problems found

| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | high | `syncAchievements` stores `data.earnedAt = new Date().toISOString()` for course and skill achievements, so the certificate and learning-record date is the date the achievements were first synchronised, not the date the module was actually finished or tested out. | Module marked tested out with `lessonProgress`/`courseTests` timestamps `2026-03-10T10:00:00.000Z`, then synced on `2026-12-20`; certificate read through `getOwnedCertificateByCode`. | Certificate date is `2026-03-10` (brief item 5: certificates state what was done, when; item 4: learning record lists each with its date, and builder note section 5 requires the date). | tests/unit/senior/22-skills/profile-achievements.edge.test.ts: "dates a module certificate from when the module was completed, not from when it was first synchronised" |
| 2 | medium | When a module was first recorded as `tested_out` and the learner later completes all lessons, `getCourseProgress` correctly reports `finished: true, testedOut: false`, but `syncAchievements` leaves the existing course achievement's `data.status` as `tested_out` because of `ON CONFLICT DO NOTHING`. The record still shows it under modules tested out and not under modules finished. | Automotive level 1 marked `tested_out` at `2026-03-10`, synced, then marked `finished` (all lessons completed and test passed) at `2026-04-02`, synced again; `getLearningRecord(userId, 'en')`. | The module appears under modules finished and no longer under modules tested out (brief item 4: module finished is recorded as finished, tested-out modules as tested out; builder note section 1 writes achievements from `getCourseProgress` facts). | tests/unit/senior/22-skills/profile-achievements.edge.test.ts: "records a module tested out and later finished as finished in the learning record" |
| 3 | low | The skills category card shows `task.publicCode` raw (12 characters) instead of grouping the code in fours; only the certificate and record pages use the formatted code. | Approved automotive practical task with public code `K7M2PQ9X4RTZ` rendered by `SkillCategoryCard` on the skills page. | Visible code is `K7M2-PQ9X-4RTZ` inside `<bdi dir="ltr">` (builder note section 5: "Show the code in groups of four; store it without dashes"). | tests/unit/senior/22-skills/ui-and-messages.edge.test.ts: "shows certificate codes in groups of four on the skills page" |
| 4 | low | Worker unit-test input notes use placeholder/test-label strings instead of words a real learner would type, contrary to M21/M28: for example `"Only one photo"`, `"Duplicate upload ids"`, `"Mixed photos and video"`, `"Someone else photos"`, `"Second open submission..."`, `"Real notes for the tyre practical task in my driveway."`, and helper note `"Seeded approved practical submission with real notes."`. | Notes strings in `tests/unit/skills/submissions.test.ts`, `tests/unit/skills/helpers.ts` and `tests/unit/skills/access.test.ts` (`"My own tyre photo notes for learner A."`). | Example and test input should read like a real person's notes with concrete markings/details (habit rule M21/M28). | tests/unit/skills/submissions.test.ts: "validates evidence, notes, declaration, ownership and project link", "refuses a second open submission, allows resubmission after return or withdrawal, and refuses after approval"; tests/unit/skills/access.test.ts: "lets a reviewer read only submitted evidence of another learner and blocks everyone else" (habit observation, no new product test) |

## Brief items not covered by the code

- Brief item 5 ("They state what was done, when, by whom it was reviewed, the code") and item 4 (learning-record dates): course and skill certificates/records use the sync time as `data.earnedAt` rather than the completion or test-out date (problem 1).
- Brief item 4 ("module finished ... a tested-out module is recorded as 'tested out', not as finished"): a tested-out module that later becomes finished is never updated to finished (problem 2).
- Builder note section 5 ("Show the code in groups of four; store it without dashes"): the skills category card shows the raw 12-character code (problem 3).

## Report claims that do not hold

- Worker report claim "Tested-out modules are recorded as `tested_out`, finished modules as `finished`": true only at the first sync. A module that is first tested out and later finished stays `tested_out` in its achievement data and learning record (problem 2).
- No other claim in the worker report was contradicted by the tests. The worker's own `wf-check` pass claim holds for its tests; the final run with the added senior tests fails only on the three findings above.

## Questions for the supervisor

- Should `getPublicSkills` omit a hidden or withdrawn practical task and its code from a category that stays public because another achievement is public? The brief only defines category-level filtering and the verification 404; it does not say whether hidden items inside a still-public category must be filtered.
- `getPublicSkills` returns approved task summaries with `reviewerIds` (reviewer user ids) and hidden practical `publicCode` values. The brief says verification must never reveal user ids or other data, but does not define whether these fields are allowed in the public-skills interface for task 25. Should they be stripped?
- For a finished module where the last lesson was completed on one date and the module test was submitted on another, which timestamp should be the certificate/record "when" date (latest lesson completion, test submittedAt, or another rule)? The tests set both to the same date to avoid depending on that choice.
- The missing-next-step lists for `not_started` and `beginner` show both alternative routes (one lesson OR one started project; level 1 done OR 3 lessons plus 1 completed project) as simultaneous missing items. Is that wording acceptable, or should alternatives be presented as either/or?

## Tests written

- `helpers.ts`: shared test support only (0 tests; users, projects, uploads, level completion, approved submissions, env/storage helpers).
- `rules.edge.test.ts`: 14 tests, every level boundary one fact short, lessons-only cap, invalid counts, module completion/test-out, competency reviewer/task/level boundaries, public-code normalisation and validation, top-category sorting and clamping.
- `profile-achievements.edge.test.ts`: 15 tests, subcategory project counts/drafts, UTC days worked/no hours, service level progression, lessons-only cap, reviewer-count rules including learner-role exclusion, concurrent achievement sync and code alphabet, certificate completion date (finding), tested-out to finished record update (finding), public skills visibility and revoked achievements, missing next-step counts/links.
- `profile-links.edge.test.ts`: 2 tests, practical link selection for unapproved/level-2/unknown categories, approved task and withdrawal consistency.
- `submissions.edge.test.ts`: 6 tests, 2/10-photo and video limits, mixed/document/duplicate/foreign upload rejection, notes/declaration/project and deleted-project handling, 10/day isolation between learners, learner lists/project choices/wrong-type ids, upload deletion guard.
- `reviews.edge.test.ts`: 7 tests, marking validation and feedback boundaries, self-review/non-reviewer refusals, withdrawal transitions and immutable decision log, concurrent mixed decisions and withdrawals, level drop/revocation/new code after resubmission.
- `review-access-queue.edge.test.ts`: 2 tests, reviewer/admin/owner/other-learner/unsubmitted/returned/withdrawn evidence access matrix, oldest-first queue and decided-item removal.
- `certificates.edge.test.ts`: 6 tests, code verification with spaces/dashes/full-width/Arabic/Persian digits and invisible marks, visibility toggles and ownership, exact statement on course/skill/practical certificates in both languages, no email/user-id/reviewer-id leak, learning-record sections, public-skills hiding and isolation.
- `precheck.edge.test.ts`: 6 tests, malformed/empty/refusal/wrong-type/timeout AI fallback with reviewer decision still allowed, extra fields stripped and learner privacy, unavailable AI, skip/discard when decided before or during AI, prompt safety/adult/Arabic task-marking-notes inputs, strict stored pre-check parsing.
- `routes-privacy.edge.test.ts`: 6 tests, anonymous 401 on all routes, learner forbidden on reviewer routes, reviewer detail with pre-check, cross-origin rejection, practical POST/GET privacy and pre-check hiding, achievement visibility ownership and validation, own skills profile without pre-check.
- `privacy-lifecycle.edge.test.ts`: 3 tests, account registry skills export without pre-check, delete hook rate-limit/audit cleanup leaving another learner intact, upload route access privacy.
- `ui-and-messages.edge.test.ts`: 7 tests, message key parity and nav labels, exact statements/level names/Arabic plural categories, English and Arabic learning-record rendering with escaped text/bdi code/print classes, skills-page code grouping (finding), A4 print CSS and chrome hiding.

## Check results

Final `wf-check` run 2 (product snapshot 2026-12-20 09:36:46 UTC):

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1).
- `npm run build`: passed

RESULT: FAILED

Failing tests from run 2:
- tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > dates a module certificate from when the module was completed, not from when it was first synchronised — AssertionError: expected '2026-12-20' to be '2026-03-10' // Object.is equality
- tests/unit/senior/22-skills/profile-achievements.edge.test.ts > senior skill profile facts > records a module tested out and later finished as finished in the learning record — AssertionError: expected 0 to be greater than 0
- tests/unit/senior/22-skills/ui-and-messages.edge.test.ts > senior skills print documents > shows certificate codes in groups of four on the skills page — AssertionError: expected '<article class="rounded-card border b…' to contain 'K7M2-PQ9X-4RTZ'

No failures outside the senior tests (2350 tests passed, 241 test files passed; typecheck, lint and build passed).
