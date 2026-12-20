# Review: 22-skills, round 2

Review started: 2026-12-20 16:55:35 UTC. Lean re-review (owner's rule of 20 Dec): previous review, Opus fix 1 diff (ba0ec28 → b01b2ae), check summary, and product code only around the changed hunks.

## Result in one sentence

All 8 required changes from round 1 are done fully and in every place, each with a test that would fail without the fix, and nothing was weakened: a reviewer no longer sees their own submission anywhere, the public skills shape carries no reviewer ids or hidden certificates, module and level certificates have no review row, the Arabic reads correctly, the index is in the migration, lint is back to 18 warnings, and the specific error messages are shown.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (Node 24), run by the orchestrator on b01b2ae | Passed |
| Lint | `npm run lint`, run by the orchestrator | 0 errors, 18 warnings (= main; the 3 new warnings are gone) |
| 22-skills unit tests | `tests/unit/senior/22-skills` + `tests/unit/skills`, run by the orchestrator | 149 passed |
| Full unit run | `npx vitest run`, run by the orchestrator | Exit 0 (counts not captured) |
| The fix's new and changed tests, rerun by me | `npx vitest run` on own-submission, review-page-own, public-skills, certificate-review-row, schema-indexes, error-messages, ui-and-messages, fresh-review-page (`--testTimeout=20000`) | 8 files, 30 tests passed |
| Full checks incl. every browser test (phone, tablet, desktop; EN and AR) on the fix merged with main | GitHub run 50652124923 (full checks incl. all browser tests) | Passed (habit checks, typecheck, lint, every unit test, build, every browser test; RESULT: PASSED) |

## Item by item

1. **Reviewer's own submission: done.** `listReviewQueue` / `listReviewHistory` take an optional viewer id and filter `ne(user_id, viewerId)`; the old `({ db })` call still works for internal callers and task 25. `getReviewSubmissionForReviewer` gives 404 for the viewer's own item. The page (queue, history, detail) and both GET routes pass `user.id`; these are the only callers (checked with grep). `decideSubmission` and `withdrawSubmission` still refuse self with 403, so their returned view (with pre-check) can never reach the owner. Tests prove the queue, history, both routes (404, no `precheck` key, no pre-check text) and the page (`notFound()` for `?submission=<own id>`; empty queue when only own work waits; another learner's work still opens). The e2e is unaffected: its learner and reviewers are different accounts.
   - The orchestrator's change to the mock in `fresh-review-page.test.ts` only adds `getReviewSubmissionForReviewer` with the same lookup; no assertion changed. It ignores the viewer id, which is fine because the own-item behaviour is proven in the two new tests with the real service.
2. **Public skills shape: done.** `toPublicCategory` keeps only approved tasks whose practical achievement is public and not revoked (same for `competency.tasks`), gives `reviewerCount` instead of `reviewerIds`, takes `publicCode` from the shown achievement, and recounts `demonstrated` on those tasks (it can only get stricter than the owner's). Public types are in `types.ts`. The test covers exactly the case asked (public module certificate + hidden practical in automotive) plus a hidden level-2 task turning `demonstrated` false.
   - **Going beyond (dropping `nextStep` and `competency.missing`): right.** Both are owner advice counted on hidden work too, so they could name or hint at hidden tasks; a public visitor has no use for them.
3. **"0 reviewers": done.** The Review row shows only for `kindKey === 'practical'` on both the certificate and verify pages; `reviewedBy` uses `=0` in both languages. The render test uses the real message files through ICU in EN and AR.
   - **English `missing.finishLesson` `zero` → `=0`: right.** English has no `zero` category, so it printed "Finish 0 more lessons"; now it matches the Arabic.
   - **Tester's plural test accepting `=0 {` as the zero form: right.** Arabic's CLDR zero category is exactly 0, so `=0` is the same form; the test still requires a zero form and one, two, few, many, other in every Arabic plural.
4. **Arabic wording: done**, exactly as asked (a–e). It reads naturally and says what the English says. `feedbackHint` adds "لتعديله" ("for changes"), which matches the "return for changes" action and does not change the meaning. New test formats `missing.reviewers` for 0, 1, 2, 3, 11, 100 and checks the fixed strings.
5. **Index: done** in `0022_skills.sql`. The new test also checks that every index the schema declares exists after migration, which guards against future drift.
6. **Lint: done.** Unused bindings and imports removed; the reviewer seed call is kept.
7. **Specific messages: done.** `error-messages.ts` maps `already_decided`, `already_submitted`, `already_approved` and the three evidence details; all six exist in the server code. The three forms use it with the generic server text and each form's own text as fallbacks, and `self_review` keeps its own message. `skills.errors` reaches the client (the layout passes all messages). The three comment-only catch blocks became one logged-reason `wf-ok` catch in the helper. Tests cover the mapping, prototype keys (`toString`, `constructor`), a non-JSON body and real route responses (409 already decided, 400 too few and duplicate photos, 409 already submitted).
8. **File record: done.** FIX-REPORT lists every file from round 1 outside "Files" with the reason, and this fix's own files.

## Reviewer fixes

None.

## Required changes

None.

## Suggestions

1. The public shape still carries internal `submissionId` and `achievementId` (not user ids, and only for shown tasks). Task 25 could drop them if its page does not need them.
2. `duplicate_upload` maps to "Add 2 to 10 photos or one video." That is acceptable, but a learner who picked the same photo twice may not see why. A separate "You added the same photo twice" message would be clearer.
3. Round 1 suggestions 1–10 still stand where not handled (for example the per-test `createTestDb()` in `profile-achievements.edge.test.ts`, which timed out again under load in the fixer's full run).

Run usage: model=claude-opus-5-5 tokens_in=~75000 tokens_out=~5000 paid_by="Duet credit" minutes=6 started=2026-12-20T16:55:35Z

VERDICT: APPROVED
