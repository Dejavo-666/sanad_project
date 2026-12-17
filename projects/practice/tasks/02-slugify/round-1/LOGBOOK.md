# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/practice/product/slugify.mjs` | Created | Added named export `slugify(text)` with string type check, NFKD normalization, combining mark removal, lower-casing, non-alphanumeric hyphen collapsing, and edge hyphen trimming. | Implement the text-to-slug helper specified in the task brief using only Node.js built-ins. |
| 2 | `projects/practice/product/slugify.test.mjs` | Created | Added `node:test` and `node:assert/strict` unit tests covering Latin punctuation, diacritics, repeated separators, digits, Arabic text, empty/punctuation-only inputs, combining marks, and `TypeError` on number/`null`/`undefined`. | Verify `slugify` against all required test cases in the task brief. |
