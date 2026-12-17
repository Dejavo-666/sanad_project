# Review: 01-temperature, round 1

## Result in one sentence
The converter and its tests do everything the brief asks, and all 11 tests pass when run for real.

## Checks I ran
All commands were run in the worktree's product folder, on PowerShell 5.1.26100.

| Check | Command | Result |
|---|---|---|
| The brief's "Done when" check | `powershell -NoProfile -ExecutionPolicy Bypass -File test.ps1` | Passed: 11 PASS lines, exit code 0 |
| Works when started from another folder | Same command from `C:\Windows`, with the full path to `test.ps1` | Passed: 11 PASS lines |
| Every case the brief lists is tested | Read the case list in `test.ps1` | Passed: all are present |
| The tests can fail | Ran four altered copies of `test.ps1` in memory: wrong expected number, valid value in a "below absolute zero" case, valid `-To` in the invalid case, wrong expected error text | Passed: each printed FAIL for the affected cases and exited 1 |
| Below absolute zero | `convert.ps1` with `-273.16 -To F`, `-459.68 -To C`, `-273.150001 -To F` | Passed: clear message, no number printed, exit code 1 |
| Bad or missing input | `-To K`, `-Value abc`, `-To` missing, `-Value` missing (with `-NonInteractive`) | Passed: error message, exit code 1 |
| Rounding near zero | `-17.7778 -To F` and `31.999 -To C` | Passed: prints `0`, not `-0` |
| Comma-decimal regional settings | `36.6 -To F` with the culture set to `de-DE` | Passed: prints `97.88` |
| ASCII only | Searched both files for non-ASCII characters | Passed: none found |
| Log book matches git | Compared `LOGBOOK.md` with `CHANGES.md` and the commit | Passed: the same two files, nothing missing |
| Secrets | Read both files | Passed: none |

The worker could not run commands and said so honestly in the report. There was no earlier review to follow up.

## Required changes
None

## Suggestions
1. `convert.ps1`, before line 11: `-Value NaN` prints `NaN` and `-Value Infinity` prints `Infinity`, both with exit code 0. The brief does not cover these inputs, but rejecting them with an error would be tidier.
2. `test.ps1`, line 53: the invalid `-To` case accepts any error. Checking that the message mentions `To` would prove that it failed for the right reason. I confirmed by hand that it does today.

VERDICT: APPROVED
