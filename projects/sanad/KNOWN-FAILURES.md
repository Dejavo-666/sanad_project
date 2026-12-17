# Known failures that do not count

Tests listed here fail on main for a reason outside the task being checked. A failure of one of these exact tests does not
make the automatic checks fail (scripts/wf.sh, run_checks); PRECHECK.md still names them. Every other failure counts.
Remove a line as soon as the task named in it is approved (the orchestrator does this; workers cannot).

Owner's decision, 17 December 2026 06:33 UTC ("Skip the 2 picture tests"): lessons 30 and 32 were approved before task 62
added picture slots, so these two content checks fail until 65-lesson-picture-slots adds the pictures.

- tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines | until 65-lesson-picture-slots
- tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file | until 65-lesson-picture-slots
