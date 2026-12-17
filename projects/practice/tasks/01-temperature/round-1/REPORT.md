# Report: 01-temperature

## Summary
I created the PowerShell 5.1 temperature converter script (`convert.ps1`) and its automated test script (`test.ps1`) inside `projects/practice/product`. Both files use pure ASCII characters and follow the brief's formulas, rounding, absolute-zero validation, and process-isolated testing requirements. Because shell commands other than `git --version` are disallowed in this run, the test script was not executed here and is listed under **Checks not run** for the supervisor to run.

## Steps

1. **Read the task brief and checked existing product files**
   - *What*: Read `.handoff/PROMPT.md` and checked whether `projects/practice/product/convert.ps1`, `projects/practice/product/test.ps1`, or `.handoff/REVIEW.md` already existed.
   - *Why*: To confirm all requirements, constraints (especially PowerShell 5.1 ASCII-only compatibility and the shell command restriction), and starting state.
   - *Result*: Confirmed this is a fresh round with no existing product files or review notes.

2. **Implemented `projects/practice/product/convert.ps1`**
   - *What*: Wrote `convert.ps1` with mandatory `[double]$Value` and `[ValidateSet('C', 'F')][string]$To` parameters. Added strict below-absolute-zero checks (`< -273.15` for Celsius input when `-To F`, `< -459.67` for Fahrenheit input when `-To C`) that write a clear error message via `Write-Error` and exit with code `1`, while allowing exact absolute zero. Implemented the conversion formulas (`$Value * 9 / 5 + 32` and `($Value - 32) * 5 / 9`), rounded to 2 decimal places (`[System.MidpointRounding]::AwayFromZero`), normalized `-0.0` to `0.0`, formatted with `InvariantCulture` so the decimal separator is always `.`, wrote only the number to stdout, and exited `0`.
   - *Why*: Matches every specification item while remaining locale-safe and compatible with Windows PowerShell 5.1.
   - *Result*: Created `projects/practice/product/convert.ps1` (pure ASCII, 32 lines) and re-read it to verify syntax and logic.

3. **Implemented `projects/practice/product/test.ps1`**
   - *What*: Wrote `test.ps1` using `$PSScriptRoot` to locate `convert.ps1` and quoting the script path so spaces in the folder path work reliably. Launched a separate `powershell.exe` process (`-NoProfile -NonInteractive -ExecutionPolicy Bypass -File ...`) via `System.Diagnostics.Process` for each of the 11 required test cases, reading stdout and stderr asynchronously to avoid pipe deadlocks. Added checks for exit code, stdout, and stderr across all required cases (0 C, 100 C, -40 both ways, 98.6 F, 36.6 C, exact absolute zero both ways, below absolute zero both ways, and invalid `-To K`). Printed one `PASS:` or `FAIL:` line per case and exited `1` if any case failed, otherwise `0`.
   - *Why*: Meets the brief's process-isolation, space-in-path, coverage, output format, and exit-code requirements for PowerShell 5.1.
   - *Result*: Created `projects/practice/product/test.ps1` (pure ASCII, 122 lines) and re-read it to verify syntax, ASCII-only content, and edge cases.

## Checks
No shell checks were executed in this run due to the run's shell command restriction (`# LIMITS FOR THIS RUN`).

## Checks not run
The supervisor should run the following check from `projects/practice/product` (or with the path to `test.ps1`):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File test.ps1
```

(Or from the workspace root:)

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "projects/practice/product/test.ps1"
```

Expected result: 11 `PASS:` lines printed (one per test case) and exit code `0`.

## Unfinished, uncertain, or different from the brief
- **Checks not executed**: Because running PowerShell commands is disallowed in this run, `test.ps1` has only been statically audited, not executed.
- **Rounding and culture choices**: Used `[System.MidpointRounding]::AwayFromZero` and `[System.Globalization.CultureInfo]::InvariantCulture` for formatting the numeric output so results always use `.` as the decimal separator regardless of OS regional settings.
- **Error-stream line wrapping**: In `test.ps1`, whitespace is stripped when matching `absolute zero` in stderr so PowerShell 5.1's 80-column error line-wrapping cannot cause a false failure when a long path wraps the error text across lines.

## Review fixes
Not applicable (no prior review in this round).
