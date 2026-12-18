# REPORT.md — farm planner fix, attempt 4

## Summary
The automatic checks failed four tests in `tests/unit/senior/19-irrigation/fix-a3.test.ts`, all in the shared
grid-connection detector `detectGridConnection` in `src/modules/farm/design.ts`. I fixed the one shared helper and
its word/pattern lists: Arabic double negation ("not disconnected from the grid" is connected), feminine and
colloquial Arabic no-grid wordings, and two English negation gaps ("main", "actually"). The quick check passed;
the full check result is recorded below.

## Steps

1. **Located the failures.** The four failures (F1-F4) all call `calculateDesign` with an `energySource` string and
   check `design.inputs.gridConnection` and the `grid_connection` safety flag. Both call sites of grid detection
   (`calculateDesign` around line 1285 and `farmSafetySummaryFromRaw` around line 2168) use the same helper
   `detectGridConnection` in `src/modules/farm/design.ts`. I searched the whole product folder for the same logic
   (`gridConnection`, `ARABIC_GRID_PATTERN`, `ARABIC_OFF_GRID_PATTERNS`, `ENGLISH_LINKING_WORDS`, "شبك", "off-grid"):
   the detection exists only in that one helper, so I fixed the shared place once.

2. **F1 — Arabic "not disconnected from the grid" was treated as off-grid.**
   `غير منفصل عن الشبكة` / `ليست منفصلة عن الشبكة` / `مش منفصل عن الشبكة` matched the off-grid patterns
   (pattern 0 contained `منفصل|مفصول` after a negation, and pattern 1 matched `منفصلة عن الشبكة` as a substring),
   so `gridConnection` was cleared. Fix: added `ARABIC_NEGATED_DISCONNECT_PATTERN`
   (`غير|ليست|مش` + `منفصل|مفصول|منقطع|بعيد|مستقل` + `عن/من` + grid word) checked **before** the off-grid patterns,
   returning `true` (connected); removed `مفصول|منفصل` from pattern 0 (negation + "connected" words only).

3. **F2 — feminine/colloquial Arabic no-grid wordings were flagged as grid connections.**
   `ليست هناك شبكة كهرباء`, `ليست هناك أي شبكة كهرباء`, `ما فيها شبكة كهرباء` did not match the off-grid patterns
   (only `ليس` and `ما في|فيه` were listed) and fell through to the positive `ARABIC_GRID_PATTERN`. Fix: in the
   no-grid pattern, `ليس` -> `ليس(?:ت)?` and added `فيها` to the `ما` alternatives.

4. **F3 — "not connected to the main grid" was treated as a grid connection.**
   The English negation scan (`isNegatedBeforeEnglish`) stops at any word not in `ENGLISH_LINKING_WORDS`; "main"
   stopped it before reaching "not". Fix: added `main` to `ENGLISH_LINKING_WORDS`, so the scan walks back to "not"
   and the positive "grid" match is skipped.

5. **F4 — "grid connection, not actually off-grid" lost the grid connection.**
   The same scan stopped at "actually", so the "off-grid" match was treated as a real off-grid claim and returned
   `false`. Fix: added `actually` to `ENGLISH_LINKING_WORDS`; "not actually off-grid" is now a negated off-grid
   claim, `sawNegatedOffGrid` becomes true and the detector returns `true` (grid connection).

6. **Verified no other places needed the fix.** Re-searched the product folder after the edits: the old pattern
   (`متصل|موصول|مربوط|مرتبط|مفصول|منفصل` after a negation) no longer exists anywhere; the only remaining
   `ليس\s*` regex is the unrelated deep-well check ("ليس عميق"). No other file (routes, components, user-data,
   prompts) duplicates the detection.

7. **Quick check.** Wrote `.handoff/QUICK-TESTS.txt` with the failing test file and the tests of the changed code
   (all senior 19-irrigation files plus `tests/unit/farm/design.test.ts`, `tests/unit/farm/service.test.ts`,
   `tests/unit/hydraulics/hydraulics.test.ts`) and ran `wf-check`. Result: PASSED.

8. **Full checks.** Emptied `.handoff/QUICK-TESTS.txt` and ran `wf-check` (typecheck, lint, every unit test, build,
   every browser test on phone, tablet and desktop). Result below.

## Checks

Quick check (run 1):

```
QUICK CHECK: typecheck, lint and only these test files: tests/unit/senior/19-irrigation/fix-a3.test.ts tests/unit/senior/19-irrigation/fix-a2.test.ts tests/unit/senior/19-irrigation/design.edge.test.ts tests/unit/senior/19-irrigation/service.edge.test.ts tests/unit/senior/19-irrigation/hydraulics.edge.test.ts tests/unit/senior/19-irrigation/routes.edge.test.ts tests/unit/farm/design.test.ts tests/unit/farm/service.test.ts tests/unit/hydraulics/hydraulics.test.ts. No build and no other tests; the full checks run again at the end.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

RESULT: PASSED
```

Full check (run 2):

```
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > Arabic manual search shows the nothing-found path plainly with upload and general guidance

RESULT: PASSED
```

The two e2e failures listed are known failures from `KNOWN-FAILURES.md`, not caused by this fix.

## Every place of the problem, and how it was fixed

Search before fixing (whole product folder) showed the grid-connection text detection exists in exactly one place,
shared by both call sites:

1. `src/modules/farm/design.ts` — `detectGridConnection` helper: fixed (see steps 2-5). Called by
   `calculateDesign` (line ~1292) and `farmSafetySummaryFromRaw` (line ~2175), so both produce the same corrected
   result. No other file (API routes, components, user-data, prompts) duplicates the detection.
2. `src/modules/farm/design.ts` — pattern 0 of `ARABIC_OFF_GRID_PATTERNS`: removed `مفصول|منفصل` (a negation +
   "disconnected" word means connected; it is now caught by the new `ARABIC_NEGATED_DISCONNECT_PATTERN`).
3. `src/modules/farm/design.ts` — no-grid pattern (`ما/ليس`): `ليس` -> `ليس(?:ت)?`, added `فيها`.
4. `src/modules/farm/design.ts` — `ENGLISH_LINKING_WORDS`: added `actually` and `main`.

Search after fixing: no occurrence of the old `متصل|موصول|مربوط|مرتبط|مفصول|منفصل` alternation remains; the only
other `ليس\s*` regex in the product is the unrelated deep-well check (`ليس عميق`) in `normalizeWaterSource`, which
is not part of this problem.

## Anything unfinished, uncertain, or different from the brief

- The brief's approach for the whole task stands; I only fixed the four named failures, as instructed by the
  hand-off note ("Fix only the problems above").
- I did not change the senior tester's tests; the four tests pass against the fixed code.
- I verified the fixed detector against 19 phrases (the failing tests, the previous attempt's tests, existing edge
  tests, and extra sanity cases) with an independent re-implementation of the logic; all matched expectation.

## Checks not run

None: `wf-check` (quick and full) is the only check available in this run and both were run.

