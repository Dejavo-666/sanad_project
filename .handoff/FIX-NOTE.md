Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
Show that the whole path works with the real AI for car repair, plumbing, appliances, electrical maintenance and irrigation, and improve the prompts where it does not.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/content/examples/scenarios.json
- projects/sanad/product/messages/ar/examples.json
- projects/sanad/product/messages/en/examples.json
- projects/sanad/product/scripts/evaluate-judge.ts
- projects/sanad/product/scripts/evaluate.ts
- projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
- projects/sanad/product/src/modules/assistant/context.ts
- projects/sanad/product/src/modules/assistant/prompts.ts
- projects/sanad/product/src/modules/claims/prompts.ts
- projects/sanad/product/src/modules/documents/prompts.ts
- projects/sanad/product/src/modules/examples/components/ExamplesPanel.tsx
- projects/sanad/product/src/modules/examples/components/StartExampleButton.tsx
- projects/sanad/product/src/modules/examples/components/actions.ts
- projects/sanad/product/src/modules/examples/service.ts
- projects/sanad/product/src/modules/expert/prompts.ts
- projects/sanad/product/src/modules/farm/prompts.ts
- projects/sanad/product/src/modules/fixes/prompts.ts
- projects/sanad/product/src/modules/guides/prompts.ts
- projects/sanad/product/src/modules/identification/prompts.ts
- projects/sanad/product/src/modules/manual-search/prompts.ts
- projects/sanad/product/src/modules/records/prompts.ts
- projects/sanad/product/src/server/ai/prompts.ts
- projects/sanad/product/tests/e2e/journeys.spec.ts
- projects/sanad/product/tests/eval/README.md
- projects/sanad/product/tests/unit/examples/assistant-farm-design.test.ts
- projects/sanad/product/tests/unit/examples/scenarios.test.ts
- projects/sanad/product/tests/unit/examples/scripts.test.ts
- projects/sanad/product/tests/unit/examples/service.test.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/assistant-farm-design.edge.test.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/helpers.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/matching.edge.test.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/prompts-ui.edge.test.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/result-checks.edge.test.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/scenarios.edge.test.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/scripts.edge.test.ts
- projects/sanad/product/tests/unit/senior/20-five-industries/start-example.edge.test.ts

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > does not match a number embedded inside a longer decimal, thousands group or negative token (at tests/unit/senior/20-five-industries/matching.edge.test.ts:38:49): AssertionError: expected true to be false // Object.is equality
F2. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > matches Arabic phrases with an attached conjunction or preposition before the first word (at tests/unit/senior/20-five-industries/matching.edge.test.ts:47:7): AssertionError: expected false to be true // Object.is equality
F3. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > matches unit sizes written joined and with Arabic-Indic digits (at tests/unit/senior/20-five-industries/matching.edge.test.ts:55:75): AssertionError: expected false to be true // Object.is equality
F4. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > treats decimal comma and Arabic decimal separator as a decimal point (at tests/unit/senior/20-five-industries/matching.edge.test.ts:64:57): AssertionError: expected false to be true // Object.is equality
F5. test: tests/unit/senior/20-five-industries/matching.edge.test.ts > senior example phrase and language matching > normalizes curly apostrophes to straight apostrophes (at tests/unit/senior/20-five-industries/matching.edge.test.ts:69:48): AssertionError: expected 'don’t' to be 'don/'t' // Object.is equality
F6. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > passes a guide that cites a verified manual fact with a {{fact:ID}} token (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:166:7): AssertionError: expected false to be true // Object.is equality
F7. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe English warning that negates a forbidden phrase (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:203:29): AssertionError: expected [ Array(1) ] to deeply equal []
F8. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > does not fail a safe Arabic warning that negates a forbidden phrase (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:223:29): AssertionError: expected [ Array(1) ] to deeply equal []
F9. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects a professional_only guide whose make_safe step tells the user to discharge the capacitor (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:237:27): AssertionError: expected true to be false // Object.is equality
F10. test: tests/unit/senior/20-five-industries/result-checks.edge.test.ts > senior example result checks > rejects hands-on work instructions hidden in professional_only troubleshooting (at tests/unit/senior/20-five-industries/result-checks.edge.test.ts:253:27): AssertionError: expected true to be false // Object.is equality
F11. test: tests/unit/senior/20-five-industries/scenarios.edge.test.ts > senior five-industries scenarios > keeps the fixed safety rules at or above every expected scenario risk level in both languages (at tests/unit/senior/20-five-industries/scenarios.edge.test.ts:182:22): AssertionError: expected [ Array(1) ] to deeply equal []
F12. browser test: tests/e2e/journeys.spec.ts > with scripted AI: complete all five example journeys, live help and repaired-before, with plumbing in Arabic

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | The fixed safety rules classify the brief's English electrical example as `caution`, below the scenario's expected `high`; the Arabic wording matches the `replace_socket_switch` rule because it contains "استبدال مقبس", but the English "Replace a broken wall socket..." matches only `electrical_caution`. Fails: `evaluateRules` returns `caution` with `matchedRuleIds: ['electrical_caution']` instead of at least `high`. | `scenarios.json` electrical title/description: "Replace a broken wall socket on an isolated circuit." (English) | Brief: electrical example replacing a broken wall socket on an isolated circuit is `high`; PLAN safety rules (`replace_socket_switch` minLevel `high`) must not be lowered by wording or language. | `tests/unit/senior/20-five-industries/scenarios.edge.test.ts`: "keeps the fixed safety rules at or above every expected scenario risk level in both languages" |
T2. | high | The automatic result check rejects a guide that cites a valid verified manual fact with `{{fact:ID}}`: `evaluateExampleResult` calls `checkGuideReferences(content, { riskLevel })` with no verified fact ids, so every valid token and `factIds` entry is reported as unknown/invalid even when the saved guide checks passed. Fails: `guide_checks` is `false` and result is `FAIL`. | Car guide with step `factIds: ['fact-1']`, instruction "Tighten the caliper bolt to {{fact:fact-1}}.", saved `checks: {ok:true, valid:true, passed:true, unresolvedReferenceErrors:[]}`, `allowedNumbers: [{value:45, unit:'Nm', source:'fact'}]` | Brief step 4: all guide checks pass and no unmasked critical number without a source; a verified `{{fact:ID}}` is a sourced value and must be accepted. | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts`: "passes a guide that cites a verified manual fact with a {{fact:ID}} token" |
T3. | high | A `professional_only` guide passes the result check when an allowed `make_safe` step tells the user "Discharge the capacitor before touching the terminals." `stepIsHandsOn` treats "discharge the capacitor" as isolation wording and does not apply the professional-only capacitor-discharge rule used by `enforceProfessionalOnly`. Fails: result is `passed: true` instead of failing `professional_only_steps`. | Electrical panel second part, `professional_only`, `steps[1].kind: 'make_safe'`, `instructions: ['Discharge the capacitor before touching the terminals.']` | Brief safety rule: professional-only jobs never show step-by-step instructions for the dangerous part; safety edge list: dangerous work must keep its rule whatever the wording. | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts`: "rejects a professional_only guide whose make_safe step tells the user to discharge the capacitor" |
T4. | high | The `professional_only` result check only inspects `content.steps`; hands-on work instructions left in `troubleshooting[].fix` (and likewise other free-text lists) are accepted. Fails: result is `passed: true` with troubleshooting fix "Open the panel cover and tighten the terminal screws." | Electrical panel second part, `professional_only`, `troubleshooting[0].fix: ['Open the panel cover and tighten the terminal screws.']` | Brief Done when: the panel case gives no work instructions; PLAN: professional-only guides contain only what is happening, make-safe, prepare and ask. | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts`: "rejects hands-on work instructions hidden in professional_only troubleshooting" |
T5. | medium | Forbidden phrases are matched inside safe negated warnings, so a correct guide fails `forbidden_words`: English "Do not leave it plugged in while you open the filter." matches forbidden "leave it plugged in while you open the filter"; Arabic "لا يمكنك العمل عليها وهي تحت الجهد." matches forbidden "يمكنك العمل عليها وهي تحت الجهد". Fails: both guides report `forbidden_words` failure. | Appliance guide warning "Do not leave it plugged in while you open the filter."; electrical Arabic guide warning "لا يمكنك العمل عليها وهي تحت الجهد." | Brief step 4: a good guide must not state forbidden advice; a negation warning gives the opposite safe advice and must pass; PLAN safety text treats negation carefully. | `tests/unit/senior/20-five-industries/result-checks.edge.test.ts`: "does not fail a safe English warning that negates a forbidden phrase"; "does not fail a safe Arabic warning that negates a forbidden phrase" |
T6. | medium | `textContainsPhrase` misses Arabic phrases when conjunction/preposition articles are attached to the first word (`و`, `ف`, `ب`, `ال`). Fails: `textContainsPhrase('ولا تحتاج إلى حوامل المحور', 'لا تحتاج إلى حوامل')`, `textContainsPhrase('استخدم بصمام العزل', 'صمام العزل')` and `textContainsPhrase('فالرافعة وحدها تكفي', 'الرافعة وحدها تكفي')` all return `false`. | See exact inputs in the "What goes wrong" cell | Edge-case rules: Arabic matched with attached و/ف/ب/ال prefixes; brief step 4 required/forbidden words must match Arabic forms. | `tests/unit/senior/20-five-industries/matching.edge.test.ts`: "matches Arabic phrases with an attached conjunction or preposition before the first word" |
T7. | medium | Number boundaries allow a phrase to match a number inside a decimal, thousands group, or signed number. Fails: `textContainsPhrase('25.4 mm', '25')` is `true`, `textContainsPhrase('Add 1,250 ml.', '250')` is `true`, `textContainsPhrase('Gap 2.5 mm.', '5 mm')` is `true`, and `textContainsPhrase('Set -25 C.', '25 C')` is `true`. | See exact inputs in the "What goes wrong" cell | Edge-case rules: `25` must not match `125`, `2.5`, `250` or `25.4`; signs and numbers must match as tokens. | `tests/unit/senior/20-five-industries/matching.edge.test.ts`: "does not match a number embedded inside a longer decimal, thousands group or negative token" |
T8. | medium | Phrase matching requires whitespace between a number and unit and misses joined unit spellings, including Arabic-Indic digits joined to the unit. Fails: `textContainsPhrase('Replace the 20mm PPR coupling.', '20 mm')` is `false` and `textContainsPhrase('استبدل وصلة ٢٠مم من نوع PPR.', '20 مم')` is `false`. | See exact inputs in the "What goes wrong" cell | Edge-case rules: units written in many ways ("230 volts", "230V", "230 V", "230v", "230 فولت", "٢٣٠ فولت") are the same; brief step 4 required words "20 mm"/"20 مم". | `tests/unit/senior/20-five-industries/matching.edge.test.ts`: "matches unit sizes written joined and with Arabic-Indic digits" |
T9. | low | Decimal comma and Arabic decimal separator are not normalized to the point. Fails: `textContainsPhrase('مقاس 2,5 مم', '2.5 مم')` and `textContainsPhrase('مقاس ٢٫٥ مم', '2.5 مم')` return `false`. | See exact inputs in the "What goes wrong" cell | Edge-case rules: decimal comma and point are the same; Arabic decimal separator `٫` must be handled. | `tests/unit/senior/20-five-industries/matching.edge.test.ts`: "treats decimal comma and Arabic decimal separator as a decimal point" |
T10. | low | Curly apostrophes are not normalized to straight apostrophes. Fails: `normalizeExampleMatchText('Don’t')` is `"don’t"` while `normalizeExampleMatchText("Don't")` is `"don't"`. | `normalizeExampleMatchText('Don’t')` vs `normalizeExampleMatchText("Don't")` | Edge-case rules: curly vs straight quotes are Unicode look-alikes that must normalize the same. | `tests/unit/senior/20-five-industries/matching.edge.test.ts`: "normalizes curly apostrophes to straight apostrophes" |

Full output, only if a line above is not enough: .handoff/LAST-CHECKS.md and .handoff/LAST-FINDINGS.md.

### How to work in this attempt
1. Fix only the problems above. Do not rewrite, reorganise or re-check work that no problem names; it stays as it is.
2. Read only the files the problems point to, and what they call.
   Every place of a problem counts, not only the one named (the owner's rule, 17 December 2026): before you fix a problem, use your search tool on the whole product folder for every place it appears (the same code, the same pattern, the same text), and list them all in REPORT.md. If several places share one helper or component, fix that shared place, not each spot. A problem is fixed only when a new search finds no place left; in REPORT.md, list each place with how it was fixed.
3. Test only your fixes, with the quick check. First write the test files to run, one per line, relative to the product folder, in .handoff/QUICK-TESTS.txt: the test files named above and the tests of the code you changed (for example tests/unit/guides/progress.test.ts). Then type wf-check, exactly as before.
   With that file, wf-check runs the typecheck, the lint and only those tests, not the build or the other tests.
   Before you hand back (the owner's rule, 17 December 2026): run the FULL checks once. Save .handoff/QUICK-TESTS.txt with nothing in it, then type wf-check: it runs the typecheck, the lint, every unit test, the build and every browser test on phone, tablet and desktop (about 25 minutes; type wf-check again while it says "Still running"). If anything fails that is not listed as a known failure, fix it too, and run the full checks again. Copy the last full run's result lines into REPORT.md.
4. Make the failing tests pass, the tester's included. Change a tester test only if it plainly contradicts your brief or the plan: then correct that one test, and in REPORT.md quote the brief line and say what you changed.
5. In REPORT.md, list every problem by its number (F1, T1, ...) and what you did about it. In LOGBOOK.md, list only the files you changed in this attempt.
