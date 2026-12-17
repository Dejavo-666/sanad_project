# Report: Guide engine fixes for round-1 automatic check failures

## Summary
I fixed the 17 failing senior guide-engine regression tests by strengthening Unicode and decimal-comma normalization in the shared claim scanner and by hardening guide checks for vague wording, `professional_only` filtering, isolation detection, empty fact tokens, and unsafe repair paths. The standard check now passes all four stages (`typecheck`, `lint`, `test`, `build`).

## Steps
1. Inspected `.handoff/PROMPT.md`, the senior regression tests, `src/modules/guides/checks.ts`, and `src/modules/claims/scan.ts`.
2. Fixed claim scanning in `src/modules/claims/scan.ts`:
   - Applied NFKC normalization per character while preserving original character offsets, so full-width letters/units and compatibility look-alikes are recognized.
   - Expanded invisible-character stripping to include RTL/bidi marks and related zero-width characters.
   - Added decimal-comma support to the numeric matcher and numeric parser while keeping thousands separators such as `1,000` distinct.
3. Fixed `src/modules/guides/checks.ts`:
   - Rejected unsafe prototype-path segments (`__proto__`, `prototype`, `constructor`) in guide path get/set helpers and repair patches.
   - Replaced empty `{{fact:}}` tokens with `{{check}}` during reference sanitation.
   - Normalized vague instruction text with NFKC, Arabic alef folding, and invisible-mark stripping; allowed short vague patterns up to four additional object words.
   - Hardened `professional_only` hands-on detection for English phrasal verbs and Arabic unhamzated verb forms, and filtered dangerous hands-on content from step `mistakes` and `problems[].action`.
   - Made isolation detection ignore negated clauses inside longer sentences, required isolation wording to target energy/water/supply systems rather than people/areas, and avoided classifying isolation steps as hands-on when the only hands-on verb is in a rationale clause such as "before loosening fittings".
4. Ran `wf-check` until the final run passed. No product files were changed after that run started.

## Problems from the earlier automatic checks and fixes
1. Full-width decimal-comma torque `４５，５ Nm` was only partly masked. Fixed by NFKC folding plus decimal-comma parsing in `scanClaims`, so the whole value is detected and masked by `maskGuideClaimFindings`.
2. Right-to-left mark between value and unit hid the torque. Fixed by stripping RTL/bidi marks in the scanner normalization with preserved offsets.
3. NFKC full-width unit `Ｎｍ` was not recognized. Fixed by applying NFKC normalization per character in the scanner.
4. Base `scanClaims` read `45,5 Nm` as `5 Nm`. Fixed by adding decimal-comma numbers to the numeric pattern/parser and keeping thousands commas (`1,000`) separate.
5. Empty `{{fact:}}` survived sanitation. Fixed in `replaceValidFactTokens` by replacing empty fact tokens with `{{check}}`.
6. Repair patch path `__proto__.x` polluted `Object.prototype`. Fixed by rejecting `__proto__`, `prototype`, and `constructor` path segments in path get/set and therefore in `applyRepairPatches`.
7. Short Arabic vague instruction `ازل الغطاء.` was not detected. Fixed by normalizing Arabic alef forms before matching and updating the Arabic vague pattern/short-verb fallback.
8. Short English vague instruction `Remove the old plastic tap cover.` was not detected because of the four-word object. Fixed by allowing more object words in the short vague pattern.
9. NFKC full-width letters in vague instructions were not detected. Fixed by NFKC-normalizing vague instruction text before matching.
10. `professional_only` kept English `Take off...` hands-on step labelled `understand`. Fixed by adding English `take off/out/...` phrasal verbs to the hands-on detector.
11. `professional_only` kept Arabic `أخرج...` hands-on step. Fixed by adding `اخرج` to the Arabic hands-on verb list and alef-normalizing Arabic text before matching.
12. `professional_only` kept unhamzated Arabic `ازل...` remove-cover step. Fixed by alef normalization and adding/normalizing `ازل` in the Arabic hands-on pattern.
13. Dangerous hands-on instruction remained in a `professional_only` step's `problems[].action`. Fixed by filtering step problems whose sign/cause/action contains a hands-on action.
14. Negated turn-off inside a longer sentence counted as isolation. Fixed by splitting sentences into clauses and removing negation tails/negated clauses before checking isolation actions.
15. A `make_safe` step saying people are "isolated from the work area" counted as water isolation. Fixed by requiring "isolate/isolated" wording in the fallback to be associated with an energy/water/supply target.
16. An isolation step mentioning "before loosening fittings" was classified as hands-on. Fixed by ignoring rationale clauses (`before`/`after`/`prior to`, Arabic `قبل`/`بعد`) when checking whether an isolation step also performs hands-on work.
17. Running `enforceGuideSafety` twice inserted a second isolation step. Fixed as a consequence of #16: the previously inserted isolation step is no longer treated as hands-on, so the second pass sees isolation before the first hands-on step and inserts nothing.

## Checks
Last `wf-check` result (run 2, product folder as at 2026-12-16 03:00:28 UTC):

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed

RESULT: PASSED

No failures remain.

## Unfinished / uncertain / differences from the brief
- No product changes outside `src/modules/claims/scan.ts` and `src/modules/guides/checks.ts` were needed for this regression round.
- I did not change any senior tester tests.
- The live AI check was not rerun in this fix round; this round only addressed the failing automated checks.
