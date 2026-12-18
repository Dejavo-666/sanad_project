# Report: 19-irrigation, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 19-irrigation, round 2

## Result in one sentence
All four required changes from round 1 were made correctly and in every place, with tests that fail on the old code; I found one small side effect of the guide change (the pipe pressure classes the guide is told to use were flagged by the guide's own claim check) and fixed it myself, and every check passes.

## Checks I ran
Work commit bcb9e4010a0b77855e1c73aa629727989eea56d9 (fix by the round 1 reviewer), then my fix commit 63c7d833428aa43f992e904afa7c26075670633a on top of it; Node 24, product folder `projects/sanad/product`. The unit tests, typecheck, lint and build below were run after my fix.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed |
| Lint | `npx eslint . -f json` (same as `npm run lint`) | 0 errors, 18 warnings, the same count as main; none in this task's files |
| Unit tests | `npx vitest run` | 160 files, 1638 tests, all passed (382 s); no failures, known or other |
| Build | `npm run build` | passed |
| Browser tests | GitHub run 50229047173 ("E2E (temporary)"), read with `gh api` | Head 6e2e699120b4b2b217546ac8068021327b5c577d, whose only parent is bcb9e40 and which only adds `.github/workflows/e2e-temp.yml`. The job ran `wf.sh ci-checks` with `WF_E2E=1` (Edge, phone/tablet/desktop projects in `playwright.config.ts`). Its PRECHECK.md in the log: typecheck, lint, test, build passed; `npm run e2e` passed except one known failure (Arabic academy flow, listed in KNOWN-FAILURES.md); RESULT: PASSED. Note: the step ends in `|| true`, so the job's "success" alone proves nothing; the PRECHECK.md text is what counts. My fix changes no screen (server-side allowed numbers and a unit test), so this run still covers the browser side. |
| Hand recalculation | independent Python script against `calculateDesign` for the e2e field (50 x 100 m olives, well, 5 m3/h, mild ETo 5, loam, 10 h, 6 emitters of 4 L/h per tree) with the new Kc | all match: ETc 3.5 mm, gross 3.889 mm, 19.444 m3/day; 128 trees, 768 emitters, 3.072 m3/h, 1 zone, 6.3296 h; main PE 40 (ID 34) 30 m: 0.8788 m, 0.9399 m/s; submain 50 m: 1.4646 m; laterals PE 16 (ID 13.6) 100 m, 96 outlets, F 0.3559: 1.9215 m, 0.7343 m/s; total head 20.7749 m; 0.1739 kW hydraulic, 0.2898 kW shaft, x1.2 = 0.348 kW, motor 0.37 kW |
| FAO-56 Table 12 | all 25 rows of `content/farm/crops.json` against the table | all match now: olives (40-60% ground cover) 0.65/0.70/0.70, apples (no ground cover, no frosts) 0.60/0.95/0.75, spring wheat end 0.40 (top of 0.25-0.40); the other 22 unchanged and correct |

Guard: there is no PRECHECK.md for this round, so no guard list. I checked the diff myself: no `.only`, `.skip`, `eslint-disable` or `@ts-ignore` added, no test deleted, no check command or check settings changed.

### Round 1's required changes
1. Crop coefficients: made. Olives, apples and wheat fixed, each note names its table row. The new test in `tests/unit/farm/design.test.ts` pins nine crops to the table and fails on the old values. The senior tester's olive ETc changed from 3.25 to 3.5: that is ETo 5 (mild) x Kc mid 0.70 = 3.5, the correct consequence of the fix, still checked to 9 decimals, so it is not a weaker test.
2. Guide gets the design: made. `designGuideText` (design.ts) builds the block in code from the saved result (method, area, plants, emitters, water, zones, hours, storage, each pipe with size, class and length, filter, pump head and motor, and every BOM line with quantity, unit and coils). `guides/service.ts` loads it with the allowed numbers and passes it to the plan prompt and all four write prompts (parts a-d); there are no other call sites of the two prompt builders. A project without a feasible design gets no block. `tests/unit/farm/guide-design.test.ts` runs a whole scripted guide and checks every prompt for every BOM line, and checks that a project without a design gets none; it cannot pass on the old code (no `designGuideText`).
3. Safety check after the transaction: made. `assessRisk` now runs after the commit with the normal connection, inside the same try/catch and log. `tests/unit/farm/save-safety.test.ts` mocks `assessRisk` to check it gets the normal connection after the design is saved, then make a real database error and throw; on the old code it got the transaction (and the database error would abort it), so the test fails there.
4. Typical spacing: made. `buildInputs` (now exported with `initialForm`) marks spacing, row spacing and emitters per plant as `typical` while they equal the chosen crop's defaults, keeps "I do not know" as `assumed`, and leaves a changed value as measured. `tests/unit/farm/planner-sources.test.ts` covers all three, including Arabic digits and another crop.

## Reviewer fixes
1. `src/modules/farm/design.ts`, `designAllowedNumbers` (pipes loop, about line 3132): the new design block tells the guide writer to use each pipe's pressure class ("PE 40 mm, PN8"; "PN4" for laterals), but the allowed numbers did not list pressure classes. The claim scanner treats `PN8` as a critical pipe value, so a guide that followed the design would get "Invented or unverified pipe value PN8" and a repair asking the AI to remove it, contradicting the design (I confirmed with `scanClaims`: 7 hits, all PN, on the design text plus sample guide sentences; no other number in the block was flagged). I added each chosen pipe's PN class to the allowed numbers (only the exact classes of this design).
   `tests/unit/farm/guide-design.test.ts`: added that the whole design text has no claim hits with the design's allowed numbers, and that another class (PN16) is still caught. It fails without the fix (5 hits) and passes with it.

Reviewer fix commit: 63c7d833428aa43f992e904afa7c26075670633a

## Required changes
None.

## Suggestions
For the final review:
- `src/modules/farm/service.ts`, `saveFarmDesign`: with `assessRisk` now outside the row lock (as required), two saves of the same project at the same moment can run `syncSafetyChecklist` (delete, then insert) side by side. The unique index on safety checklist items stops duplicates, but the checklist may end up from the older design's assessment while the newest risk event is from the newer one (MISTAKES-TO-AVOID item 2). A per-project advisory lock or a transaction inside `syncSafetyChecklist` (no AI call inside it) would close this for every caller.
- `designGuideText` puts a custom crop's name (user text) into the guide prompt; it is the user's own project and the block is marked as data, but a length cap on custom crop names would be tidy.
- From round 1, still open: `selectDistributionPipes` reports `no_main_pipe` when the submain is the blocker; the farm browser test runs on phone only; laterals below 0.6 m/s are labelled "warning", which is normal for drip laterals.

## New mistakes to avoid
- Every number a code-built prompt block tells the AI to use (pipe classes such as PN8 included) must also be in that guide's allowed numbers, or the claim check flags it and the repair removes it; test by scanning the block with the allowed numbers. [19]

Run usage: model=claude-opus-5-5 tokens_in=~400000 tokens_out=~20000 paid_by="Duet credit" minutes=~40

VERDICT: APPROVED
