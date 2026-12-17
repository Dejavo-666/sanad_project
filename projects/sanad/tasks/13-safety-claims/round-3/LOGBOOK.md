# Logbook

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/safety/types.ts | changed | Added optional `allOf` word groups to `SafetyRule`. | Review required change 1. |
| 2 | projects/sanad/product/src/modules/safety/rules.ts | changed | Added token-based `allOf` matching with Arabic prefixes, exceptions and whole-word handling for words of 3 letters or fewer. | Review required change 1; fixes seven safety wording gaps. |
| 3 | projects/sanad/product/content/safety/rules.json | changed | Added `allOf` groups to five rules, added Arabic socket trigger, removed bare `well` and added named well triggers, added Arabic wardrobe exceptions. | Review required changes 1 and 2. |
| 4 | projects/sanad/product/src/modules/claims/numbers.ts | changed | Fixed range-dash token parsing, stopped heading lookup at blank lines, normalised curly quotes and primes in comparison/unit text. | Review required changes 3, 4 and 5. |
| 5 | projects/sanad/product/src/modules/claims/facts.ts | changed | Resolved allowed/owner document checks before other checks and made failed results null their document link unless permitted/owned. | Review required change 6. |
| 6 | .handoff/REPORT.md | created | Wrote hand-off report with checks and explanations. | Required hand-off file. |
| 7 | .handoff/LOGBOOK.md | created | Wrote file change log. | Required hand-off file. |
