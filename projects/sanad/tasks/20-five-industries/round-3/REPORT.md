# Report: 20-five-industries, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 20-five-industries, round 2

## Result in one sentence
The Opus fix gets the negation change, the guide button and the journey test right, and every automatic check passes, but the new clause-by-clause professional-only exemption does not split at commas (as round 1 required and the mistakes list says) and its new hand-off forms ("Call/Have/Get a licensed electrician ...") now wave through work for the reader after ",", "or", "so" or "before you", so the evaluation's "the panel case gives no work instructions" check is weaker than before for those sentences.

## Checks I ran
| Check | Command | Result |
|---|---|---|
| Full GitHub run on this tree | Actions run 50265814103 ("E2E (temporary)"), job 155035431901 log read via `gh api`; its commit cb65e601 differs from 34d9358 only by `.github/workflows/e2e-temp.yml` (checked with `git diff`) | typecheck, lint, unit tests, build passed; browser tests (`WF_E2E=1`, phone/tablet/desktop) passed apart from 3 tests listed in KNOWN-FAILURES.md (academy Arabic, identification English, manual-search Arabic). `journeys.spec.ts` passed. RESULT: PASSED |
| Task unit tests | `npx vitest run tests/unit/examples tests/unit/senior/20-five-industries` (Node 24, /home/user/wt20) | 13 files, 106 tests passed, including F1-F3 in `fix-a2.test.ts` |
| Lint of the changed files | `npx eslint` on service.ts, SafetyPanel.tsx, journeys.spec.ts, clause-checks.test.ts, evaluate.ts, assistant/context.ts | 0 errors, 0 warnings |
| Probe of the professional-only exemption | temporary vitest file with 21 sentences (removed) | 6 sentences with work for the reader judged clean, see required change 1 |
| Probe of the negation reach | same file, 16 sentences in English and Arabic | correct; one new false failure in the safe direction (Suggestions) |
| Browser tests here | not run | no Chromium on this machine; relied on the GitHub run above |
| Live evaluation with the owner's key (brief "Done when") | not run | needs a real key in `.env`; none here. Listed for the owner under Suggestions, as in earlier approved tasks |
| Guard | no PRECHECK.md for this round (fixer round) | the diff adds no `.only`, `.skip`, `eslint-disable` or `@ts-ignore` and changes no check command or setting; no test was loosened |

## Round 1's required changes
1. Clause-by-clause professional-only check: partly done. F1 passes, F2 is rejected, Arabic tests exist. Not done: splitting at "," and "،" (named in the instruction), see required change 1.
2. Negation reach: done. "because", "since", "otherwise", "therefore", "which means", a new "you can/should/must ..." (not "you can't/must not/cannot") and Arabic لأن/حيث/لذلك/بسبب/وإلا/بالتالي end the negation. F3 fails `forbidden_words`; all safe English and Arabic warnings still pass.
3. Helpers only in `examples/service.ts`, no test loosened: done.
4. `SafetyPanel.tsx`: done and correct. `router.refresh()` runs after a saved tick when every box is ticked now or was before, using the server's full list, so quick ticks in a row are handled; local state survives the refresh. `journeys.spec.ts` no longer reloads: it asserts locked, unlocked after all ticks, locked again after one untick, unlocked after re-tick, and passed on GitHub.

## Reviewer fixes
None. The problem below is in a safety check, which my role file does not allow me to fix as a small fix.

## Required changes
1. `projects/sanad/product/src/modules/examples/service.ts`, `PRO_CLAUSE_SPLIT_RE`, `splitProfessionalClauses` and `isProfessionalOnlyClause` (used by `professionalOnlyTextHasWork` in `evaluateExampleResult`).
   What is wrong: the split has no "," / "،", "or", "so", "before", "while", "until" (Arabic أو، قبل، بينما، حتى), and an exempt clause may contain "you" + a plain verb. These fields of a professional_only guide are judged as having no work (`professionalOnlyTextHasWork` returns false), although they tell the reader to do the work:
   - "Have a licensed electrician turn off the main supply, and replace the breaker."
   - "Call a licensed electrician or replace the breaker."
   - "A licensed electrician should inspect the panel, so remove the cover first and tighten the loose screws."
   - "Get a qualified electrician to check it before you open the panel and tighten the busbar screws."
   - "Licensed electricians open the panel, and you tighten the screws"
   - "اتصل بكهربائي مرخص، وافتح اللوحة وشد البراغي."
   The hand-off forms ("Call/Have/Get ...") are new in this round; before it these sentences were flagged, so this is a regression in the evaluation's safety check (the product's own scrubber `enforceProfessionalOnly` is stricter and unchanged).
   How to fix:
   a. Add `,` `،` to the punctuation split, and the words "or", "so", "before", "while", "until" (Arabic أو/او، قبل، بينما، حتى, with ف/و in front) to `PRO_CLAUSE_SPLIT_RE`.
   b. After splitting, join a part back onto the clause before it only when that clause is exempt and the part is a continuation about the professional: it starts with "who", "whom", "they", "he or she", "the electrician/technician/plumber/professional", Arabic الذي/التي/ليقوم/فهو, or (after "or") names another professional or "company/provider/supplier" ("or the electricity company to replace the meter"), and the part contains no "you".
   c. In `isProfessionalOnlyClause`, never exempt a clause that contains the standalone word "you" (not "your"), in addition to `SELF_WORK_EN_RE` / `SELF_WORK_AR_RE`.
   Expected results (add them to `tests/unit/examples/clause-checks.test.ts` as one table test each way): the six sentences above give `true`; these stay `false`: every current "accepts a hand-off" case, "Call a licensed electrician, who will replace the breaker.", "Leave the work to a licensed electrician, who will replace the main breaker.", "Call a licensed electrician or the electricity company to replace the meter.", "Have a licensed electrician turn off the main supply and replace the breaker.", "Call a licensed electrician if you notice heat or a burning smell.", "Keep everyone away from the panel and call a licensed electrician.", "اتصل بكهربائي مرخص لاستبدال القاطع الرئيسي.". I prototyped a, b and c (about 25 lines) and all 106 task unit tests plus these expectations passed, so the approach works; do not loosen any existing test. Then run the full checks once (typecheck, lint, unit tests, build; browser tests are not affected by this file but run them once on GitHub as usual).

## Suggestions
For the final review:
- Owner's live evaluation (brief "Done when", needs the owner's key in `.env`, `--max-usd 5` in total per review round): `npx tsx scripts/evaluate.ts --locale en --max-usd 5` (all five in English), `npx tsx scripts/evaluate.ts --only irrigation --locale ar --max-usd 5`, and `npx tsx scripts/evaluate.ts --repeat --locale en --max-usd 5` (plumbing and appliance a second time with a second user). Then `scripts/evaluate-judge.ts` on the five guides, and the reviewer reads all five guides in full, opens every source at its page, checks that the panel case gives no work instructions, and fills the report's time-and-cost-per-stage table.
- `--repeat` privacy: `findPrivateStrings` only looks for the first user's whole description and completion notes (12+ characters) in the second guide. Measurements, serial number, photo names and parts of notes are not checked automatically, so the reviewer must check them by reading, or the check should be widened.
- The new negation breaks make one kind of safe warning count as forbidden advice: "Never think that since the switch is off you can work on it while it is live." now fails `forbidden_words` (a false failure, the safe direction). Watch for it in the live results.
- The guide prompt rules on raised vehicles and brake bedding-in, and the assistant prompt's vehicle rule, are close to the car scenario's wording; keep them general.
- Arabic in `messages/ar/examples.json`: "الحلة" for the washing-machine drum is colloquial (use "الحوض" or "الأسطوانة"); "تيل الفرامل" is colloquial (in Jordan "فحمات الفرامل", MSA "وسادات المكابح"); the irrigation summary says "مصدر مياه محلي" while the scenario is a well ("بئر").
- The "Try an example" button posts to `/api/projects` from the client; `startExample` / `startExampleAction` are unused by the screens (as noted in round 1).

## New mistakes to avoid
- Exempting a whole clause because it starts with a hand-off to a professional ("Call a licensed electrician to ..., and replace the breaker") lets the reader's own work through after a comma, "or", "so" or "before you": split there too, join back only "who ..." clauses about the professional, and never exempt a clause in which "you" does something.
- When a review's instruction lists separators or cases, implement every one or say in the commit why one was left out. [20]

Run usage: model=claude-opus-5-5 tokens_in=~450000 tokens_out=~18000 paid_by="Duet credit" minutes=30

VERDICT: CHANGES REQUIRED
