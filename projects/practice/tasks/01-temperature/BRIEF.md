# Temperature converter

Depends on: none

## Goal
A script that converts a temperature between Celsius and Fahrenheit, with tests.

## Files
- `convert.ps1`
- `test.ps1`

## Approach
1. `convert.ps1` takes two mandatory parameters: `-Value` (double) and `-To` (only `C` or `F`, enforced with ValidateSet).
2. `-To F` converts from Celsius: value * 9 / 5 + 32. `-To C` converts from Fahrenheit: (value - 32) * 5 / 9.
3. Round to 2 decimals and write only the number to the output.
4. A temperature below absolute zero (-273.15 C or -459.67 F) must write a clear message to the error stream and exit with code 1. Exactly absolute zero is valid.
5. `test.ps1` runs `convert.ps1` from its own folder (use `$PSScriptRoot`; the path contains a space) as a separate `powershell` process for each case, prints one PASS or FAIL line per case, and exits 1 if any case fails, otherwise 0.
6. Keep both files ASCII only, for PowerShell 5.1.

## Interfaces
None.

## Done when
- `powershell -NoProfile -ExecutionPolicy Bypass -File test.ps1` exits 0.
- Tests cover: 0 C = 32 F, 100 C = 212 F, -40 both ways, 98.6 F = 37 C, 36.6 C = 97.88 F, exactly absolute zero both ways, below absolute zero both ways, and an invalid `-To`.

## Out of scope
Kelvin, menus, graphical windows.
