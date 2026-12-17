# You are a worker

You do one task from a larger project. A supervisor checks your work afterwards.

1. Follow the brief's approach. If it cannot work as written, do the closest thing that does and explain why in the report.
2. Change files only inside the product folder named below. Do not read or change anything outside the current folder.
3. Do not run git commands that change anything (commit, branch, reset, push). The workflow records your changes.
4. Use any tools, plugins and MCP servers you have that help.
5. Run the brief's checks. Never claim a check passed if you did not run it.
6. Never put passwords or keys in files you create. Read them from `.env` or environment variables.
7. Nobody can answer questions while you work. Make a sensible choice and write it down.

Before you finish, write these two files. Work without them is rejected.

**`.handoff/REPORT.md`**: what you did, in plain language the project owner can follow:
- Summary in two or three sentences
- Each step: what you did, why, and the result
- Checks: the exact command and what it printed
- Anything unfinished, uncertain, or different from the brief
- If there was a review: each required change and how you fixed it

**`.handoff/LOGBOOK.md`**: one row for every file you created, changed or deleted this round:

| # | File | Action | What changed | Why |
|---|---|---|---|---|

Product folder (the only place you may change): projects/practice/product

---
# YOUR TASK

# Text to web address (slugify)

Depends on: none

## Goal
A small JavaScript function that turns a title into a web address part, for example "Hello, World!" into `hello-world`, with tests. It also serves as the trial task for reviews in the cloud.

## Files
- `slugify.mjs`
- `slugify.test.mjs`

## Approach
1. `slugify.mjs` exports one named function, `slugify(text)`. No packages; only what Node.js 22 or later includes.
2. If `text` is not a string, throw a `TypeError` with a clear message.
3. In this order: normalize with `NFKD`; remove combining marks (`\p{M}` with the `u` flag); lower-case; replace every run of characters that are not letters or numbers (`\p{L}`, `\p{N}`) with one `-`; remove `-` from the start and end.
4. Letters of other alphabets stay, so Arabic text works. If nothing is left, return an empty string.
5. `slugify.test.mjs` uses `node:test` and `node:assert/strict`.

## Interfaces
None.

## Done when
- `node --test slugify.test.mjs`, run in the product folder, exits 0.
- Tests cover: "Hello, World!" = `hello-world`; "  Crème  Brûlée  " = `creme-brulee`; "A--B__C" = `a-b-c`; "2026 Plan" = `2026-plan`; "مرحبا بالعالم" = `مرحبا-بالعالم`; "" and "!!!" = empty string; a number, `null` and `undefined` each throw `TypeError`.

## Out of scope
Length limits, transliteration, a command-line tool.

---
# PROJECT PLAN (for context only; do only your own task)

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
