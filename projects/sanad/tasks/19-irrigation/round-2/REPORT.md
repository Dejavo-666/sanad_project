# Report: 19-irrigation, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 19-irrigation, round 1

## Result in one sentence
The hydraulics are right (every reference value and one complete design recalculated by hand match), but four real problems remain: wrong FAO-56 crop coefficients for olives, apples and wheat, a guide that is never told the design or its material list, an AI safety call made inside the database transaction of every save, and crop default spacing shown as "measured".

## Checks I ran
Work commit e321e689ab685c70243d2b20de8af9b082b8bfa2, Node 24.22.3. GitHub's PRECHECK.md: typecheck, lint, unit tests, build and the full browser set all passed; the only browser failures (Arabic academy flow, English identification flow) are in KNOWN-FAILURES.md. There is no FINDINGS.md: the extra fresh tester pass stopped on a DeepSeek "Insufficient Balance" error before writing anything, so I looked hardest at what it would have covered (MISTAKES-TO-AVOID items 2, 4, 15, 17, 18, 19).

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed |
| Lint warnings vs main | `npx eslint . -f json` | 0 errors, 18 warnings, none in this task's files (same count as main) |
| Hand recalculation | independent Python script (Hazen-Williams, velocity, Christiansen, pump, crop water, zones, hours; pipe sizes from content/farm/pipes.json) against `calculateDesign` for the e2e case: 50 x 100 m olives, well, 5 m3/h, mild ETo, 10 h | all values match: refs 2.105 m / 1.089 m/s, 1.234 / 0.913, 3.805 / 1.068; pump 0.953 / 1.589 kW; F 0.4568 / 0.4022 / 0.3760; design 128 trees, 512 emitters, 2.048 m3/h, 1 zone, 8.816 h, laterals PE 16 (loss 0.914 m, F 0.3585), main and submain PE 32 (0.979 m/s, 1.230 m and 2.049 m), total head 21.804 m, 0.1216 kW hydraulic, 0.2027 kW shaft, motor 0.37 kW |
| FAO-56 Table 12 | read on fao.org (x0490e0b.htm) | olives, apples and wheat end differ from the table (Required change 1); the other 22 crops match |
| Other checks | PRECHECK.md (GitHub) | not re-run, no code changed in this review |

Guard: nothing flagged.

## Reviewer fixes
None.

## Required changes
1. `content/farm/crops.json`: three crops do not match FAO-56 Table 12, the source the file names. Olives (40 to 60% ground cover) are 0.65 / 0.70 / 0.70, not 0.60 / 0.65 / 0.60, so every olive design (the main use case and the e2e field) understates water by about 7%. Apples (no ground cover, no frosts) are 0.60 / 0.95 / 0.75, not 0.50 / 0.95 / 0.75. Wheat end is 0.25-0.40, so use 0.40, not 0.45. Fix the three entries, name the table row in their note (ground cover, frost), and update `tests/unit/farm/design.test.ts` (Kc 0.70 for olives) and any other test that pins the old values. Add one test that checks these three crops against the table values.
2. `src/modules/guides/service.ts` and `src/modules/guides/prompts.ts`: the guide writer never sees the farm design. Only the design's numbers are passed (as allowed numbers for the claim check); the plan and write prompts get the project goal alone, so the guide's materials are invented by the AI and do not match `bom.ts` (brief item 8: "Feeds the guide's materials directly"). When the project has a saved feasible farm design, give the plan and write prompts a short design block built in code: method, zones, hours per zone, pipe sizes and lengths, filter, pump motor, and every BOM line with its quantity and unit, with the instruction to use exactly these materials and quantities. Add a unit test that the write prompt for a project with a design contains every BOM line and quantity, and that a project without a design gets no such block.
3. `src/modules/farm/service.ts`, `saveFarmDesign`: `assessRisk` (which calls the AI when it is available) runs inside `db.transaction` with the project row locked. On PGlite, the default database, a transaction holds the only connection, so every other request waits for the AI answer; and a database error inside `assessRisk` aborts the transaction, so the catch cannot save the design. Commit the design first, then run `assessRisk` after the transaction, keeping the try/catch and log. Add a test that the design is saved when `assessRisk` throws.
4. `src/modules/farm/components/FarmPlanner.tsx`, `buildInputs`: tree spacing, row spacing and emitters per plant are prefilled from the crop table, but they are sent without a source, so the result labels them "measured" (brief item 6: show what is measured, assumed or typical). When these three values still equal the chosen crop's defaults, send `sources[field] = 'typical'`; only a value the user changed is measured. Add a unit test for `buildInputs` (export it for tests) or for the saved design's assumption sources.

## Suggestions
For the final review:
- `src/modules/farm/design.ts`, `selectDistributionPipes`: if no submain fits on the first pass, the problem returned is `no_main_pipe`, naming the main instead of the submain that blocks.
- `tests/e2e/farm.spec.ts` runs on phone only (as the brief asks); an English desktop or tablet run would catch layout slips (MISTAKES-TO-AVOID item 19).
- Laterals below 0.6 m/s get velocity status "warning"; low velocity is normal in drip laterals, so the label may worry users.

## New mistakes to avoid
- Data said to come from a named table (FAO-56 crop coefficients) must be checked row by row against that table, with the row named (ground cover, frost); a value near the right one is still wrong. [19]
- Never call the AI inside a database transaction or while holding a row lock: on PGlite the whole app waits. Save first, then call the AI. [19]

Run usage: model=claude-opus-5-5 tokens_in=~450000 tokens_out=~30000 paid_by="Duet credit" minutes=~30

VERDICT: CHANGES REQUIRED
