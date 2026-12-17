# Review: 65-lesson-picture-slots, round 1

## Result in one sentence
Every level 1 and 2 automotive and plumbing lesson now has 2 or 3 picture slots at the same places in English and Arabic, the two picture tests listed "until 65-lesson-picture-slots" in KNOWN-FAILURES.md now pass, no lesson text, quiz or other field changed, and every check passes apart from tests listed as known, so the task is approved.

## Checks I ran
Work commit 06e844c0b9486918b6536370b98025e4cb446d3a, Node 24.24.0 (the project asks for Node 24 or newer). I ran every check myself, as the orchestrator asked, though PRECHECK.md already shows GitHub's own passing run.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci` | passed |
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed |
| Unit tests | `npx vitest run` | 115 files, 1291 tests, all passed, the tester's 21 new tests included |
| The two picture tests | `npx vitest run tests/unit/academy/content.test.ts tests/unit/senior/62-lesson-media/starter-lessons.test.ts --reporter=verbose` | both pass: "checks every starter lesson and the starting outlines" and "has 2 to 4 picture slots in every starter lesson file" |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test --retries=2` with Microsoft Edge on GitHub (this machine has no browser; temporary workflow on branch `cloud/sanad/65-lesson-picture-slots/r1/e2e`, run 50112296065, the same workflow earlier reviews used) | 86 passed, 3 failed, 5 flaky, 20 skipped. The 3 failures are the Arabic academy flow on phone, tablet and desktop, listed in KNOWN-FAILURES.md; it still fails for that listed reason (it expects `auto-dashboard-warning-lights` to be unwritten, and task 30 wrote it), not because of pictures. The 5 flaky tests are the identification and manual-search flows, all listed. |

My own scan of the 58 lessons in scope (every level 1 and 2 lesson in `content/academy/syllabus/automotive.json` and `plumbing.json`, both languages, against the base commit dae9db7):
- Slots per file: 2 in 112 files, 3 in 4 files; none below 2 or above 4 (task 62's limit).
- English and Arabic have the same picture places in every lesson (same block index, same step numbers).
- Every `steps` or `order` block with 3 or more items has at least one step picture; no step has two pictures; every step number points at a real item.
- Every brief is 20-300 characters and every alt 5-150; Arabic briefs and alts hold no English words; no `uploadId` or `credit` anywhere.
- With pictures and image blocks taken out, every file is identical to the base: no text, quiz, exercise, objective, recap or term changed. No image block was added, so `objectiveBlocks` did not need to move.
- Plumbing lessons already had their picture slots on main; this round only made two plumbing briefs safer (gloves and glasses at the sink trap and toilet-seat steps). All 30 automotive lessons got their slots here.

I read every new automotive brief in English and several in Arabic against the picture rule: each says what is seen and from where, asks for no writing, numbers or brands (gauge dials are kept out of focus, manual pages unreadable, the VIN plate angled away), shows gloves and glasses where a step needs them, and shows no dangerous action as correct (cold engines, ignition off, cars on axle stands with chocks, no one under a car on a jack). The Arabic briefs describe the same pictures in natural Arabic.

Guard: nothing flagged. One test file of another task changed, judged here: `tests/unit/senior/63-lesson-editor/pictures.edge.test.ts` got `pageSize: 200` on one call. That test compared all filtered automotive slots with one default page of 50, which can never hold once task 65 gives the 30 automotive lessons 61 slots, so the test's expectation was wrong, not the work. The change keeps every assertion and proves the same thing on a page large enough (the service allows up to 200). I accept it, though the brief said not to change tests, because the attempt 2 hand-off allowed correcting a test that contradicts the brief.

Tester's questions, judged: all three picture questions are about plumbing pictures that were already on main (kitchen drain joint wiped with a bare hand on a clean dry joint; sealant applied with a dry hand where the lesson asks only for ventilation; a close-up of a roof-tank float without the roof safety around it). None shows a dangerous action as correct or breaks the lesson's own safety text, so none is a required change; see suggestions.

LOGBOOK.md lists only attempt 2's fixes (4 lesson pairs and the task 63 test), not attempt 1's slots in the 30 automotive lessons, because the loop keeps only the last attempt's log book. CHANGES.md is the truth here, and I checked every file it lists. That is a gap in the loop, not in this work, so it does not block.

## Reviewer fixes
None.

## Required changes
None.

## Suggestions
- For the final review or when pictures are made: `plumb-roof-tank-float` step 1 could show the guardrail or safe footing at the edge of the frame, as `plumb-storage-tanks-basics` does, and `plumb-kitchen-drain-seals` step 4 could show a gloved hand like its step 1, for consistency.
- Workflow: keep each attempt's LOGBOOK.md (or join them) in a round that took more than one attempt, so the review can match the log book against CHANGES.md as the role file asks.
- Temporary branch left on GitHub for these browser tests: `cloud/sanad/65-lesson-picture-slots/r1/e2e` (I delete it after this review if GitHub allows).

Run usage: model=claude-opus-5-5 tokens_in=~2400000 tokens_out=~25000 paid_by="Duet credit" minutes=~30

VERDICT: APPROVED
