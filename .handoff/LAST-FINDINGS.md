# Senior tester findings, 22-skills, round 1

## Summary
The task is solid across its services, routes, print views, pages and both languages: the fresh pass added 26 tests covering the certificate and verify pages, the learning record print view, the practical task and review pages, the home skills slot, level facts from real course progress, and pre-check error paths. All of them pass except one test that proves a real correctness bug: the learning record labels a withdrawn practical task with its original approval date instead of the date the approval was withdrawn.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | medium | `RecordDocument` uses `entry.data.earnedAt` for every date line, including the `withdrawnOn` line of `practicalsWithdrawn`. A withdrawn practical task therefore shows "Withdrawn on" its original approval date instead of its revocation date (`entry.revokedAt`). The test fails in both English and Arabic: the rendered HTML contains "Withdrawn on January 18, 2026" instead of the withdrawal date. | Learning record with a withdrawn practical achievement whose `data.earnedAt` is `2026-01-18T10:00:00.000Z` and `revokedAt` is `2026-01-21T10:00:00.000Z`, rendered by `RecordDocument` in English and Arabic. | The withdrawal line shows the date the approval was withdrawn (`2026-01-21`, i.e. `revokedAt`) in the page language, not the approval date: brief item 5 says the learning record lists entries "each with its date", and builder note section 1 says withdrawing revokes the practical achievement and the record shows it as withdrawn (`record.withdrawnOn` = "Withdrawn on {date}"). | tests/unit/senior/22-skills/fresh-record-document.test.ts: "shows the withdrawal date, not the approval date, for a withdrawn practical task" |

## Brief items not covered by the code
- None found; the missing/wrong behaviour is the withdrawn-date bug above. Every other brief item checked in the fresh pass has code and at least one passing test (see "Tests written").

## Report claims that do not hold
- "F1 / T1 — certificate and learning-record dates" says the learning record displays `data.earnedAt` for its dates as the fix: module/level dates are indeed fixed, but that same rule is also applied to `practicalsWithdrawn`, so the withdrawn line shows the approval date rather than the withdrawal date (`src/modules/skills/components/RecordDocument.tsx`, `renderAchievement`).

## Questions for the supervisor
- When a learner hides one achievement (for example a practical certificate) but another achievement in the same category stays public, `getPublicSkills` still returns the category with the hidden practical task's title and `publicCode` in `approvedTasks` and `competency.tasks`. The brief only says `getPublicSkills` returns "only categories the user makes public" and the switch is described as public verification; should hidden individual achievements also be filtered out of a public category?
- `getPublicSkills` returns the learner's global `experience` totals (completed/solved projects and days worked), including projects in categories that are not public. Should public experience counts be limited to public categories? The brief does not say.

## Tests written
- `tests/unit/senior/22-skills/fresh-record-document.test.ts`: 2 tests. Covers brief item 5 learning-record print view dates for finished, tested-out, level and approved entries, the exact statement, and withdrawn practical dates; the withdrawn-date test fails and is problem 1.
- `tests/unit/senior/22-skills/fresh-certificate-page.test.ts`: 2 tests. Covers brief item 5 certificate page for every kind (module finished, module tested out, level, practical) in both languages: exact statement, holder/title/date/kind labels, code stored without dashes and shown grouped inside `<bdi dir="ltr">`, print classes (`data-print-document`, 12pt/11pt, hide chrome); holder still sees hidden certificate with verification off; missing or revoked certificate gives not-found; service called with the signed-in user's id, code and locale.
- `tests/unit/senior/22-skills/fresh-verify-page.test.ts`: 4 tests. Covers brief item 6 public verify page: 30-per-minute rate limit key `skills-verify:<address>` blocks lookup when exceeded; invalid locale is rejected before rate limit/lookup; holder display name, title, date, kind, reviewer count and exact statement in both languages with no email/reviewer names/feedback/achievement id; unknown code gives not-found; not-found page text in both languages.
- `tests/unit/senior/22-skills/fresh-record-page.test.ts`: 4 tests. Covers brief items 2/3 learner practical task page: returned feedback with form open for resubmission, withdrawn reason with form open for new evidence, submitted and approved lock the form, unknown practical task id gives not-found.
- `tests/unit/senior/22-skills/fresh-review-page.test.ts`: 4 tests. Covers brief item 3 review page gate: non-reviewer gets not-found before queue/history/detail loads; admin sees waiting queue oldest first with the oldest selected by default and history; unknown requested submission gives not-found; Arabic review page labels and task/learner text.
- `tests/unit/senior/22-skills/fresh-review-detail.test.ts`: 3 tests. Covers brief item 3 review detail: pre-check title/summary/evidence/doubts, learner notes, evidence file name, marking list with Met/Not met/Can be seen, feedback field, approve and return controls in English; Arabic detail with no pre-check available, Arabic marking controls and buttons; approved submission shows decision log with date and withdraw form without the marking form.
- `tests/unit/senior/22-skills/fresh-home-slot.test.ts`: 3 tests. Covers brief item 7 home slot top three categories ordered by level then approved tasks with the requested language, experience summary in completed projects and days (no hours), no activity returning null; nav skills item enabled with award icon.
- `tests/unit/senior/22-skills/fresh-level-facts.test.ts`: 2 tests. Covers brief item 1 / builder note section 1: a level stays unfinished until every module of that level is finished and only then gets its level achievement; a module with no written lessons keeps the level unfinished and is named in the next-step missing list as `module_not_written`.
- `tests/unit/senior/22-skills/fresh-precheck-storage.test.ts`: 2 tests. Covers brief item 2 error paths: missing evidence file makes the pre-check fall back to no pre-check and the reviewer can still approve; a pre-check job for a missing submission returns unavailable without throwing.

## Check results
Run 2 (product folder as it was at 2026-12-20 14:27:51 UTC):
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1).
- `npm run build`: passed
RESULT: FAILED

Failing test (my new test, real finding):
- tests/unit/senior/22-skills/fresh-record-document.test.ts > "shows the withdrawal date, not the approval date, for a withdrawn practical task": AssertionError: expected '<div class="mx-auto flex w-full max-w…' to contain 'Withdrawn on January 21, 2026'

Failures outside my tests: none.
