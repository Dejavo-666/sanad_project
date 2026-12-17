# Report: 18-records-memory, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 18-records-memory, round 1

## Result in one sentence
The records work builds and passes every check except one real gap: the AI-refusal filter for record summaries still misses common Arabic refusals with an attached pronoun ("لا أستطيع مساعدته", "لا يمكنني مساعدتك"), so a refusal can be saved as the record's summary; the fixer must close it for every form, not one word.

## Checks I ran
Work commit b8f7833a84222654793cd5ecd7f03e0da90a07c0, Node 24.22.3. PRECHECK.md (GitHub) and my own run agree.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | passed |
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed (0 errors, 19 warnings; one is new in this task, see Required change 2) |
| Unit tests | `npx vitest run` | 1320 passed, 3 failed. Two are in KNOWN-FAILURES.md (academy content check and the 62 picture-slot check, both "until 65-lesson-picture-slots") and do not count. One is real: `tests/unit/senior/18-records-memory/fix-a4.test.ts` > "replaces an Arabic refusal with an attached pronoun on مساعدة" |
| Build | `npm run build` | passed |
| Browser tests | `npx playwright test --retries=2` with Microsoft Edge on GitHub (temporary workflow on branch `cloud/sanad/18-records-memory/r1/e2e`, run 50096150708; this machine has no browser) | 87 passed, 4 failed, 4 flaky, 20 skipped. All 4 failures (Arabic academy flow on phone, tablet and desktop; Arabic identification flow on desktop) and all 4 flaky tests (identification and manual-search flows) are in KNOWN-FAILURES.md. The task's own test `records.spec.ts` "finish a project, see the earlier repair on a new project, and start from it" passed. |

Judging the findings: FINDINGS.md's N1 is a real problem in the work, not a wrong test. With a pronoun the final ة of مساعدة becomes ت (مساعدته، مساعدتك، مساعدتها), and the pattern only allows a suffix after the bare form, so the refusal is stored as the record summary. The test is right and must stay as it is. (FINDINGS also names "الإجابته", which is not a real Arabic form, ال and a pronoun do not go together; the real forms are إجابته، إجابتك. The test does not use it, so nothing to change in the test.)

## Reviewer fixes
None.

## Required changes
1. `src/modules/records/service.ts`, `AI_REFUSAL_PATTERNS` and `containsAiRefusal` (about lines 1146-1160). Arabic refusals with an attached pronoun, and refusals written with harakat, tatweel, other alef forms or hidden marks, are not detected, so the AI's refusal is saved as the record summary (and indexed for "similar" search) instead of the code-built fallback. This is MISTAKES-TO-AVOID items 5, 7 and 8. Fix it once, for every form:
   - In `containsAiRefusal`, normalise the text first with the existing shared `normalizeSafetyText` from `src/modules/safety/rules.ts` (NFKC, lower case, harakat and tatweel removed, zero-width and bidi marks removed, أ إ آ ٱ to ا, ى to ي, ة to ه). Rewrite the Arabic patterns in that normalised form (for example `لا استطيع`, `عذرا`, `اسف`, `اعتذر`), keeping the letter look-arounds so that "اسفل" is still not a refusal. Do not write a second normaliser.
   - The verb-phrase pattern must accept, after لا استطيع / لا يمكنني / لا اقدر (optionally with "ان"): the bare noun (مساعده، المساعده، الاجابه، تقديم، فعل ذلك) and the ت-form with an attached pronoun (مساعدت + ك|ه|ها|هم|هن|كم|كما|كن|ي|نا, اجابت + the same suffixes, تقديم + the same suffixes), and the verb forms "ان اساعد" / "اساعد" with or without a pronoun (اساعدك، اساعده، اساعدكم).
   - Add one test file of the fixer's own (for example `tests/unit/records/refusal.test.ts`, calling the job as `fix-a4.test.ts` does, or `containsAiRefusal` if you export it for tests) with these inputs, each as an Arabic record whose summary must fall back to the code-built text holding the project title: "لا أستطيع مساعدته." ; "لا يمكنني مساعدتك في هذا." ; "لا أستطيع أن أساعدك." ; "لا أستطيعُ تقديمَ ذلك." (harakat) ; "لا أستـطيع مساعدتكم." (tatweel) ; "لا أستطيع\u200f مساعدتك." (bidi mark). And these must be KEPT (not treated as refusals): "نظفت المصفاة في الأسفل." and "قدمت المساعدة للجار في تركيب المصفاة." (no "لا أستطيع/لا يمكنني" before it). Keep `fix-a2`, `fix-a3` and `fix-a4` unchanged and passing.
   - Search the whole product for other places that detect AI refusals the same way (`grep -rn "أعتذر\|أستطيع\|I'm sorry\|as an ai" src`) and, where one belongs to this task's files, use the same fixed function; report any outside this task's files in REPORT.md instead of changing them.
2. `src/modules/records/service.ts`, line 1485: `const problemsFromInput = problems;` is never used (new lint warning from this task). Delete the line.

Before handing back: run the full checks (typecheck, lint, all unit tests, build, and every browser test on phone, tablet and desktop), as MISTAKES-TO-AVOID item 6 says. Only the tests in KNOWN-FAILURES.md may fail.

## Suggestions
- `tests/e2e/records.spec.ts` covers the English desktop path only. An Arabic run of "You repaired this before" and "Start from this" would catch right-to-left and translation slips. For the final review.
- `tests/unit/records/export.test.ts` skips the `python -m zipfile -t` check without a word when no Python is found. A visible skip reason, or a check that fails in CI when Python is missing, would make sure the "opens with a standard tool" proof really runs.
- The temporary branch `cloud/sanad/18-records-memory/r1/e2e` (browser-test workflow) is left on GitHub; deleting it was refused from this cloud session. The owner can delete it.

## New mistakes to avoid
- Arabic words ending in ة change it to ت before an attached pronoun (مساعدة, مساعدته, مساعدتك): matching the bare word plus a suffix misses them. Normalise with the shared `normalizeSafetyText` and list the ت-forms with every pronoun (ك ه ها هم هن كم كما كن ي نا), with tests for each. [18]

Run usage: model=claude-opus-5-5 tokens_in=~420000 tokens_out=~14000 paid_by="Duet credit" minutes=~25

VERDICT: CHANGES REQUIRED
