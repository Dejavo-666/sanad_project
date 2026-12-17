| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/practice/product/convert.ps1` | Created | Added PowerShell 5.1 Celsius/Fahrenheit converter with mandatory `-Value` and `ValidateSet('C','F')` `-To` parameters, absolute-zero checks writing to the error stream with exit code 1, 2-decimal rounding, and ASCII-only formatting | Delivers the temperature converter script required by the task brief |
| 2 | `projects/practice/product/test.ps1` | Created | Added PowerShell 5.1 test runner using `$PSScriptRoot` (quoted for spaces) that spawns a separate `powershell.exe` process for all 11 required cases, prints one PASS/FAIL line per case, and exits 0 on all pass or 1 on any failure | Delivers the automated test suite required by the task brief |
