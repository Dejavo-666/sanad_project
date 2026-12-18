# Report: 29-fix-library, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 29-fix-library, round 1

## Result in one sentence
Typecheck, lint, the build and every browser test pass, but three senior-tester tests fail on real problems made by attempt 3's own fixes: the negation handling in `find.ts` throws away every fault that is itself described with "not" (English and Arabic), and short fact quotes are cut out of the middle of longer words in the shared copy.

## Checks I ran
Work commit 736c11f28e4c0de3fc4bbb1b296dd5f140798eeb, Node 24.24.0. I did not change code in this review, so I go by PRECHECK.md (GitHub's own final run), as the review request says; I read the three failing tests and the code behind them.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` (PRECHECK.md) | passed |
| Lint | `npm run lint` (PRECHECK.md) | passed |
| Unit tests | `npm run test` (PRECHECK.md) | 1641 passed, 3 failed, all in `tests/unit/senior/29-fix-library/fix-a3.test.ts` (F1, F2, F3 below) |
| Build | `npm run build` (PRECHECK.md) | passed |
| Browser tests | `npm run e2e` (PRECHECK.md) | passed; the only failure is the Arabic academy flow listed in KNOWN-FAILURES.md |
| Guard | PRECHECK.md | nothing flagged |

Judging the findings (FINDINGS.md N1-N3, PRECHECK F1-F3): all three are real problems in the work, and the three tests are right and must stay as they are.
- F1 and F2: `stripNegatedClauses` in `src/modules/fixes/find.ts` keeps only the words before the first negation word of each clause. "The kitchen sink is not draining." and the saved fault "kitchen sink not draining" both lose "draining", so nothing of the fault is left to match and the same fault on the same model is never reused. The Arabic "المغسلة لا تصرف الماء" loses "تصرف الماء" the same way. Deleting the negated words was the wrong fix for F9: a negated fault is a fault ("does not drain"), and only a negated fault must not match the same fault said plainly ("not leaking" against "leaking").
- F3: `removeLiteralCaseInsensitive` in `src/modules/fixes/capture.ts` first does `text.split(literal).join('')`, a plain removal inside any word, before its whole-word regex runs, so the quote "ali" turns "quality" into "quty". The same plain removal hurts every longer quote and every note too (a quote "seal" would cut "sealant" to "ant").

## Reviewer fixes
None.

## Required changes
1. `src/modules/fixes/find.ts`, `stripNegatedClauses` and `semanticFixSimilarity` (about lines 210-260). Do not delete negated words; keep them with their polarity, in this one shared helper (both `find.ts` and `service.ts` call `semanticFixSimilarity`/`fixMeaningSimilarity`, and capture's duplicate check calls `fixMeaningSimilarity`, so all three get the fix from one place):
   - Split each clause (keep `FIX_CLAUSE_BREAK_RE`) into a positive part (before the first match of `FIX_NEGATION_RE`) and a negated part (from that match to the end of the clause; also end the negated part at a standalone "and"/"or", so in "the tap is not leaking and the handle is stiff" only "leaking" is negated).
   - Concepts: concepts of the positive part as now; concepts of the negated part (including the negation words themselves, so the Arabic forms like "ما ينقط" that hold the verb count) as `not:<concept>`. Words: tokens of the negated part after the negation words, as `not:<token>`.
   - A shared `not:<fault concept>` counts as a fault match, the same as a shared plain fault concept. `not:leak` never matches `leak`.
   - Expected results: "The kitchen sink is not draining." finds the fix "kitchen sink not draining" on the same model with `same_model` (F1); "المغسلة لا تصرف الماء." finds "مغسلة لا تصرف الماء" with `same_model` (F2); "The kitchen mixer tap is not leaking. The handle is stiff and hard to turn." still does not find the leaking-tap fix (`fresh-find-outcomes.test.ts`); "the tap is not leaking and the handle is stiff" against a fix "kitchen tap handle stiff" still counts "stiff" as a shared fault.
   - Add tests of your own in `tests/unit/fixes/negation.test.ts` for `semanticFixSimilarity`: the four cases above, plus "the sink is not draining" against "the sink is draining slowly" scoring below `FIX_SAME_MODEL_SIMILARITY`.
2. `src/modules/fixes/capture.ts`, `removeLiteralCaseInsensitive` (about lines 712-736). Remove the `text.split(literal).join('')` line. Build one case-insensitive regex per variant in which whitespace runs in the literal match `\s+`, and add `(?<![\p{L}\p{N}])` before the literal when its first character is a letter or digit and `(?![\p{L}\p{N}])` after it when its last character is a letter or digit, for every length (not only up to 3 letters). Notes, fact quotes and the privacy model's quotes all use this function, so all three are fixed at once. Expected: quote "ali" in "Ask ali to check the quality of the seal." gives a goal that holds "quality" and not "ali" (F3); quote "seal" in "Use sealant on the seal." keeps "sealant"; a quote "Ali Hassan" with two spaces or a line break between the words in the text is still removed. Add these as tests in `tests/unit/fixes/quotes.test.ts` (through `saveGuideVersion` as `fix-a3.test.ts` does). Keep every existing capture test passing (the privacy and short-quote tests of attempts 2 and 3).
3. Search the module once more for the same two mistakes (`grep -n "split(" src/modules/fixes`, and any other place that drops text after a negation word) and fix any copy of them in this task's files.

Before handing back: run the FULL checks (typecheck, lint, every unit test, the build and every browser test on phone, tablet and desktop), as MISTAKES-TO-AVOID item 6 says. Only the tests in KNOWN-FAILURES.md may fail. Keep `fix-a2.test.ts` and `fix-a3.test.ts` unchanged.

## Suggestions
None for now; the fresh review of the fix does the final check of the whole task against the brief.

## New mistakes to avoid
- Do not handle "not" by deleting the words after it: a fault is often described with a negation ("does not drain", "لا تصرف"). Keep negated words with a "not:" mark so "not draining" matches "not draining" but never "draining" or "leaking". [29]
- Removing a quoted name or value from text: never `split(literal).join('')` or an unanchored regex; anchor both ends on letter/digit boundaries so "ali" does not cut "quality" and "seal" does not cut "sealant". [29]

Run usage: model=claude-opus-5-5 tokens_in=~250000 tokens_out=~6000 paid_by="Duet credit" minutes=~12

VERDICT: CHANGES REQUIRED
