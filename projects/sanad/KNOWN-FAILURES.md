# Known failures that do not count

Tests listed here fail on main for a reason outside the task being checked. A failure of one of these exact tests does not
make the automatic checks fail (scripts/wf.sh, run_checks); PRECHECK.md still names them. Every other failure counts.
Remove a line as soon as the task named in it is approved (the orchestrator does this; workers cannot).

Owner's decision, 17 December 2026 06:33 UTC ("Skip the 2 picture tests"): lessons 30 and 32 were approved before task 62
added picture slots, so these two content checks fail until 65-lesson-picture-slots adds the pictures.


Owner's decision, 17 December 2026 13:24 UTC: browser tests that also fail on main do not count either (checked with a
full run of main on 17 December: 7 failed after 2 retries, 3 flaky). The Arabic academy flow expects a lesson that
lesson task 30 has since written; the identification flow (task 10) and the manual-search flows that use it are flaky.
18 December 2026: all five cleared by the follow-up fix of task 10 (tasks/10-identification/FOLLOW-UP-FIX.md).

