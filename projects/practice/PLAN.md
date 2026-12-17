# Project plan

A small practice project that proves the workflow works with the real agents.

## What we are building
A PowerShell script that converts temperatures between Celsius and Fahrenheit, with a test script.

## Decisions
- PowerShell 5.1, because it is already on the computer and needs no installs.

## Structure
- `convert.ps1`: the converter
- `test.ps1`: its tests
- `slugify.mjs` and `slugify.test.mjs`: a separate JavaScript helper and its tests

## Tools
None.

## Tasks
| Wave | Task | What it delivers | Depends on |
|---|---|---|---|
| 1 | 01-temperature | Converter and tests | none |
| 2 | 02-slugify | A JavaScript text helper with tests; trial of cloud reviews | none |

## Number of workers
One, because there is one task.

## Final check
Run `test.ps1` in the product folder.
