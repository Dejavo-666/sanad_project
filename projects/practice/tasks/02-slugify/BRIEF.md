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
