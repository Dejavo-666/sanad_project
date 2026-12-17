# Known failures that do not count

Tests listed here fail on main for a reason outside the task being checked. A failure of one of these exact tests does not
make the automatic checks fail (scripts/wf.sh, run_checks); PRECHECK.md still names them. Every other failure counts.
Remove a line as soon as the task named in it is approved (the orchestrator does this; workers cannot).

Owner's decision, 17 December 2026 06:33 UTC ("Skip the 2 picture tests"): lessons 30 and 32 were approved before task 62
added picture slots, so these two content checks fail until 65-lesson-picture-slots adds the pictures.

- tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines | until 65-lesson-picture-slots
- tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file | until 65-lesson-picture-slots

Owner's decision, 17 December 2026 13:24 UTC: browser tests that also fail on main do not count either (checked with a
full run of main on 17 December: 7 failed after 2 retries, 3 flaky). The Arabic academy flow expects a lesson that
lesson task 30 has since written; the identification flow (task 10) and the manual-search flows that use it are flaky.

- e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick | until a follow-up task updates the test
- e2e: tests/e2e/identification.spec.ts > English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms | until task 10's flaky step is fixed
- e2e: tests/e2e/identification.spec.ts > Arabic identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms | until task 10's flaky step is fixed
- e2e: tests/e2e/manual-search.spec.ts > English manual search flow: search, open direct links, add with checks, wrong-model warning | until task 10's flaky step is fixed
- e2e: tests/e2e/manual-search.spec.ts > Arabic manual search shows the nothing-found path plainly with upload and general guidance | until task 10's flaky step is fixed
