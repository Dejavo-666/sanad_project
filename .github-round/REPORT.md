# Fix report: five industries, attempt 2

## Summary
Fixed every failing automatic check from the senior tester and the browser journeys test. The shared example matcher now handles Arabic attached prefixes, proper number and decimal boundaries, joined units, decimal comma/Arabic decimal separator, and curly apostrophes; result checks accept verified fact tokens and reject professional-only work instructions hidden in steps or any free-text field while ignoring safe negated warnings; the English electrical scenario now triggers the high-risk replace_socket_switch rule; and the browser journey flow waits for identification to settle and enables the assistant send button only after typing.

## What I did, problem by problem

### F1, F2, F3, F4, F5, T6, T7, T8, T9, T10 - phrase matching
Search found the phrase matching helpers only in `src/modules/examples/service.ts` (`normalizeExampleMatchText`, `phraseRegExp`, `textContainsPhrase`); no other copy exists in the product. I fixed the shared helpers there:
- **F1, T7 (number boundaries):** number-ending and number-starting phrases now reject adjacent digits, decimal separators (`.`/`,`) before or after a number, thousands separators, and attached signs. `25` no longer matches `25.4`; `250` no longer matches `1,250`; `5 mm` does not match `2.5 mm`; `25 C` does not match `-25 C`; `145 Nm` still does not match `45 Nm`.
- **F2, T6 (Arabic attached prefixes):** matching now checks Arabic word starts and allows valid attached conjunctions/prepositions/articles (`و`, `ف`, `ب`, `ل`, `ال`, and their combinations) before the first word, so `ولا تحتاج...`, `بصمام العزل` and `فالرافعة وحدها تكفي` match their phrases.
- **F3, T8 (joined units and Arabic/Persian digits):** normalization inserts a space between a digit and a following letter after folding Arabic-Indic, Persian and full-width digits, so `20mm`, `٢٠مم`, `20 mm`, `20 مم` all normalize to the same phrase.
- **F4, T9 (decimal comma and Arabic decimal separator):** `٫` and `٬` are normalized and a comma between digits becomes a decimal point, so `2,5 مم` and `٢٫٥ مم` match `2.5 مم`.
- **F5, T10 (curly apostrophes):** curly apostrophes (`‘`, `’`, `ʼ`, `′`) normalize to straight `'`, so `Don’t` and `Don't` are identical for matching.

### F6, T2 - verified manual fact tokens
Search found the example result reference check only in `src/modules/examples/service.ts`, called from `scripts/evaluate.ts` (main and electrical panel second part). `ExampleCheckInput` now accepts optional `verifiedFactIds`; `evaluateExampleResult` passes them to `checkGuideReferences` (falling back to the guide's declared `factIds` when no separate list is supplied, which covers the tester's direct call), and `evaluate.ts` passes the project's verified fact ids for both evaluated projects. A valid `{{fact:fact-1}}` token and `factIds` entry now pass `guide_checks`.

### F7, F8, T5 - negated forbidden warnings
Search found forbidden-word checking only in `evaluateExampleResult` in `src/modules/examples/service.ts`. I added `textContainsPositivePhrase`, which finds every phrase occurrence, splits the preceding text at sentence/clause boundaries, and ignores an occurrence inside a negation (`Do not ...`, `Never ...`, `لا ...`, `ولا ...`, etc.). Required words still use normal matching. Safe warnings in English and Arabic now pass, while positive forbidden advice still fails.

### F9, F10, T3, T4 - professional-only work instructions
Search found `stepIsHandsOn`/`enforceProfessionalOnly` in `src/modules/guides/checks.ts` and the example professional-only check in `src/modules/examples/service.ts`. I exported `stepHasProfessionalOnlyHandsOn` and `textHasProfessionalOnlyHandsOn` from the shared checks module and used them in `evaluateExampleResult`:
- Steps are rejected when they contain the shared professional-only hands-on rule (including discharging a capacitor and Arabic `فرّغ المكثف`) or a disallowed kind.
- All guide text fields (troubleshooting `fix`/`diagnose`/`causes`, preparation, final checks, emergency, etc.) are scanned with the same rule, with an exemption for a free-text statement that only a licensed/qualified professional may perform the action (needed for safe lines like `Only a licensed electrician may open the panel.`).
The capacitor make_safe step and the hidden troubleshooting fix now fail with `professional_only_steps`, while the safe panel fixture still passes.

### F11, T1 - English electrical scenario safety rule
Search found the fixed rule `replace_socket_switch` only in `content/safety/rules.json`; no duplicate rule copies exist. Its English triggers listed `replace wall socket` and `replace a wall socket` but not wording with `broken` in between. I added the common English variants (`replace broken wall socket`, `replace a broken wall socket`, plus broken switch/outlet/wall switch and damaged/faulty wall socket forms). The English electrical scenario now matches `replace_socket_switch` and returns at least `high`.

### F12 - browser journeys test
`tests/e2e/journeys.spec.ts` failed before typing because it expected the assistant send button to be enabled with an empty composer (the composer intentionally disables send until text exists), and one retry raced the identification page refresh against confirmation. I updated `liveHelpOnStep` to wait for the input, fill it, and then expect send enabled; and `identifyAndConfirm` to wait for the project's `Identifying`/`جارٍ التعرّف` badge before clicking confirm, ensuring the previous page refresh completes before confirmation.

## Checks
Quick check (run 1, before full check) command `wf-check` with QUICK-TESTS listing the 19 affected unit test files:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

Full check (run 2), command `wf-check` with `QUICK-TESTS.txt` empty:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/identification.spec.ts > English identification flow: ambiguous photo asks for rating plate, second photo is confident, user confirms
  - known: e2e: tests/e2e/manual-search.spec.ts > English manual search flow: search, open direct links, add with checks, wrong-model warning

RESULT: PASSED

## Anything unfinished, uncertain, or different from the brief
- The senior tester noted that `--repeat` privacy does not automatically compare completion notes/measurements/photos/serial numbers, and asked two questions about well wording and inflected required phrases; those were not listed as failing checks for this fix attempt and were left unchanged.
- No files were deleted or renamed this round.
