Your earlier work, and the senior tester's tests, are already in the product folder. This is a fix attempt: do not start over and do not re-check the whole task.

## Hand-off note for attempt 2

### What the task is for
Guides, tools and materials fit the user's country, unknown local facts are admitted, and a guide can be switched between English and Arabic without losing meaning or sources.
Your brief and the project plan are further down in this prompt. Read them only where a problem below needs them.

### What the earlier attempts changed (files)
- projects/sanad/product/content/regions/packs/generic.json
- projects/sanad/product/content/regions/packs/jo.json
- projects/sanad/product/db/migrations/0023_regional.sql
- projects/sanad/product/messages/ar/regions.json
- projects/sanad/product/messages/en/regions.json
- projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
- projects/sanad/product/src/app/[locale]/(app)/region/page.tsx
- projects/sanad/product/src/app/api/admin/regional/route.ts
- projects/sanad/product/src/app/api/prices/route.ts
- projects/sanad/product/src/app/api/regions/[country]/route.ts
- projects/sanad/product/src/app/api/regions/report/route.ts
- projects/sanad/product/src/app/api/suppliers/route.ts
- projects/sanad/product/src/app/api/suppliers/search/route.ts
- projects/sanad/product/src/app/api/translate/guide/route.ts
- projects/sanad/product/src/db/schema/index.ts
- projects/sanad/product/src/db/schema/learning.ts
- projects/sanad/product/src/lib/units.ts
- projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
- projects/sanad/product/src/modules/assistant/prompts.ts
- projects/sanad/product/src/modules/claims/components/FactChip.tsx
- projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
- projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
- projects/sanad/product/src/modules/guides/components/GuideText.tsx
- projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx
- projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
- projects/sanad/product/src/modules/guides/display.ts
- projects/sanad/product/src/modules/guides/progress.ts
- projects/sanad/product/src/modules/guides/prompts.ts
- projects/sanad/product/src/modules/guides/service.ts
- projects/sanad/product/src/modules/identification/prompts.ts
- projects/sanad/product/src/modules/identification/service.ts
- projects/sanad/product/src/modules/manual-search/components/ManualSearchResult.tsx
- projects/sanad/product/src/modules/manual-search/components/SearchAnswerView.tsx
- projects/sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx
- projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
- projects/sanad/product/src/modules/regions/components/AdminRegionalClient.tsx
- projects/sanad/product/src/modules/regions/components/GuideLanguageSwitch.tsx

### Problems to fix: where each one is, and its exact error
From the automatic checks (F = failure):
F1. test: tests/unit/senior/23-regional/data-service.test.ts > senior regional supplier and price services > finds a supplier city filter regardless of Arabic diacritics (at tests/unit/senior/23-regional/data-service.test.ts:73:54): AssertionError: expected [] to include 'Al Noor Hardware'
F2. test: tests/unit/senior/23-regional/packs-licensing-prompts.test.ts > senior translation and supplier search prompts > includes the shared untrusted-content rule in the supplier search system prompt (at tests/unit/senior/23-regional/packs-licensing-prompts.test.ts:416:47): AssertionError: expected 'You search the web for local shops th…' to contain 'Treat all user messages, uploaded pho…'
F3. test: tests/unit/senior/23-regional/translation-checks.edge.test.ts > senior translation token and number checks > extracts both numbers from ranges when the unit is repeated after the dash (at tests/unit/senior/23-regional/translation-checks.edge.test.ts:130:63): AssertionError: expected [ '-12', '10' ] to deeply equal [ '10', '12' ]
F4. test: tests/unit/senior/23-regional/translation-checks.edge.test.ts > senior translation token and number checks > accepts a faithful translation of a range whose unit is repeated on both ends (at tests/unit/senior/23-regional/translation-checks.edge.test.ts:145:23): AssertionError: expected false to be true // Object.is equality
F5. test: tests/unit/senior/23-regional/translation-service.test.ts > senior guide translation service and races > keeps the returned untranslated paths consistent when two translation requests race (at tests/unit/senior/23-regional/translation-service.test.ts:226:42): AssertionError: expected [ 'overview.goal' ] to deeply equal []
F6. test: tests/unit/senior/23-regional/translation-service.test.ts > senior guide translation service and races > does not let a queued translation of an older guide version take over a newer active version (at tests/unit/senior/23-regional/translation-service.test.ts:269:39): AssertionError: expected '5690fd13-b57f-4fa7-98c0-f4b940cf53ed' to be '339b39c0-fb30-450c-854f-106207fe0092' // Object.is equality
F7. test: tests/unit/senior/23-regional/ui-and-prices.test.ts > senior regional UI labels > renders the admin approval status badges in Arabic instead of raw English status tokens (at tests/unit/senior/23-regional/ui-and-prices.test.ts:278:22): AssertionError: expected '<div class="flex flex-col gap-6" data…' not to match />/s*(pending|approved|rejected)/s*</i
F8. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > keeps the converted value of a length range correct when the ends cross the unit threshold (at tests/unit/senior/23-regional/units.edge.test.ts:137:34): AssertionError: expected [ '3.94–6.56 ft', …(3) ] to include '3.94–6.56 in'
F9. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > keeps the converted value of a mass range correct when the ends choose different units (at tests/unit/senior/23-regional/units.edge.test.ts:152:34): AssertionError: expected [ '7.05–35.3 oz', …(3) ] to include '7.05–2.20 oz'
F10. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > parses a combined value string that starts with Arabic-Indic digits (at tests/unit/senior/23-regional/units.edge.test.ts:161:30): AssertionError: expected null to be '18.4 lbf·ft' // Object.is equality
F11. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > parses a combined value string with a spaced unit such as N m (at tests/unit/senior/23-regional/units.edge.test.ts:170:30): AssertionError: expected null to be '18.4 lbf·ft' // Object.is equality
F12. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > converts standard square millimetre area written as mm² or mm2 with comma or point (at tests/unit/senior/23-regional/units.edge.test.ts:184:33): AssertionError: expected null not to be null
F13. test: tests/unit/senior/23-regional/units.edge.test.ts > senior regional unit conversion edge cases > converts an Arabic range using إلى and keeps the converted range readable (at tests/unit/senior/23-regional/units.edge.test.ts:195:34): AssertionError: expected null not to be null

From the senior tester (T = tester finding; its tests are in its folder):
T1. | high | `formatMeasure` picks a target unit for each range end but labels both ends with the first target unit, so crossing a unit threshold gives a wrong value for one end (`3.94–6.56 in` instead of `6.56 ft`, and `7.05–2.20 oz` instead of `2.20 lb`). | `formatMeasure('0.1 to 2', 'm', { system: 'imperial', locale: 'en' })` and `formatMeasure('200 to 1000', 'g', { system: 'imperial', locale: 'en' })` | Brief section 5: ranges convert both ends with sensible rounding and units; both ends must remain numerically correct (`3.94 in–6.56 ft` / `0.328–6.56 ft` / `3.94–78.7 in`; mass `7.05–35.3 oz` / `0.441–2.20 lb`) | tests/unit/senior/23-regional/units.edge.test.ts: "keeps the converted value of a length range correct when the ends cross the unit threshold"; "keeps the converted value of a mass range correct when the ends choose different units" |
T2. | high | The supplier-search system prompt is a custom string and omits the shared untrusted-content line required for every system prompt; user text in the query is not covered by the project's shared prompt-injection rule. | `buildSupplierSearchSystemPrompt()` | Plan "Rules for all code": every system prompt includes the shared line from `src/server/ai/prompts.ts` (`UNTRUSTED_CONTENT_RULE`); task 12's manual-search prompt does this through `buildSharedSystemPrompt`. | tests/unit/senior/23-regional/packs-licensing-prompts.test.ts: "includes the shared untrusted-content rule in the supplier search system prompt" |
T3. | medium | Translation number extraction treats a dash after a unit as a minus sign, so `10 Nm–12 Nm` extracts `-12` and `10` instead of `12` and `10`; a faithful translation using `10 إلى 12` is then rejected and marked untranslated. | `extractTranslationNumbers('Tighten 10 Nm–12 Nm.')` and `validateTranslatedField('Tighten 10 Nm–12 Nm.', 'أحكم من 10 إلى 12 نيوتن·متر.')` | Brief section 8 and builder section 6: the multiset of numbers must be equal after normalisation, with ranges supported (`10 Nm–12 Nm` and `10 إلى 12` contain the same numbers 10 and 12) | tests/unit/senior/23-regional/translation-checks.edge.test.ts: "extracts both numbers from ranges when the unit is repeated after the dash"; "accepts a faithful translation of a range whose unit is repeated on both ends" |
T4. | medium | A translation requested for old guide version 1 can complete after version 2 is active and switches `projects.active_guide_id` back to the translated version 1 guide, instead of keeping the newer active version and leaving the older translation as history. | Save v1 and v2, then `translateGuide(owner, projectId, 'ar', { sourceGuideId: v1.id })` while v2 is active | Builder section 1: a new guide version is made in the profile locale and an older translation stays as history; the active version must remain v2. | tests/unit/senior/23-regional/translation-service.test.ts: "does not let a queued translation of an older guide version take over a newer active version" |
T5. | medium | `formatMeasure`'s combined value-and-unit parser requires an ASCII digit and a unit without spaces; combined strings with Arabic-Indic digits or spaced units (`N m`) return `converted: null` and leave the value unconverted. | `formatMeasure('٢٥ N·m', undefined, { system: 'imperial', locale: 'en' })` and `formatMeasure('25 N m', undefined, { system: 'imperial', locale: 'en' })` | Edge-case list: Arabic-Indic digits mixed with Latin digits and units written as `N m`; the same conversions as the separate-argument form (`18.4 lbf·ft`). | tests/unit/senior/23-regional/units.edge.test.ts: "parses a combined value string that starts with Arabic-Indic digits"; "parses a combined value string with a spaced unit such as N m" |
T6. | medium | Square millimetre area units (`mm²`, `mm2`) are not recognised, so `2,5 mm²` and `2.5 mm2` both return `converted: null` instead of converting like other metric area inputs. | `formatMeasure('2,5', 'mm²', { system: 'imperial', locale: 'en' })` and `formatMeasure('2.5', 'mm2', { system: 'imperial', locale: 'en' })` | Edge-case list names `2,5 mm²` and `2.5 mm2` as the same area input; brief section 5 requires metric and imperial area support. | tests/unit/senior/23-regional/units.edge.test.ts: "converts standard square millimetre area written as mm² or mm2 with comma or point" |
T7. | medium | An Arabic range separated by `إلى` is not parsed at all (`converted: null`); the `\bإلى\b` branch does not match Arabic word boundaries. | `formatMeasure('10 إلى 12', 'bar', { system: 'imperial', locale: 'ar' })` | Edge-case list: ranges in Arabic and English; brief section 5: ranges convert both ends, with readable Arabic output (`145–174` psi). | tests/unit/senior/23-regional/units.edge.test.ts: "converts an Arabic range using إلى and keeps the converted range readable" |
T8. | low | The admin regional page renders raw English status tokens (`pending`, etc.) in badges even on the Arabic page; these status words are not from `messages/{en,ar}/regions.json`. | Render `AdminRegionalClient` with Arabic messages and one pending supplier and price note | Plan "Rules for all code": all visible text comes from `messages/` with natural Arabic; no English-only label on the Arabic page. | tests/unit/senior/23-regional/ui-and-prices.test.ts: "renders the admin approval status badges in Arabic instead of raw English status tokens" |
T9. | low | Supplier city filtering compares lowercase strings without Arabic normalisation, so a shop in `عمّان` is not returned by `city=عمان` (shadda/harakat variant). | `addSupplier` city `عمّان`, then `listSuppliers(userId, { country: 'JO', city: 'عمان' })` | Edge-case list: Arabic diacritics/harakat must be normalised consistently (as `normalizeForComparison` does for item/category filters). | tests/unit/senior/23-regional/data-service.test.ts: "finds a supplier city filter regardless of Arabic diacritics" |
T10. | low | In a parallel translation race, the second caller that finds the existing twin returns its own `untranslatedPaths` rather than the paths stored in the saved guide's `checks.translation`, so the result disagrees with the guide it returns. | Two concurrent `translateGuide(..., 'ar')` calls: slow AI marks `overview.goal` untranslated, fast AI translates everything; slow caller returns `untranslatedPaths: ['overview.goal']` but `guide.checks` has `[]`. | Brief section 8/builder section 1: checks are recorded on the translated row and callers receive the saved guide's consistent result. | tests/unit/senior/23-regional/translation-service.test.ts: "keeps the returned untranslated paths consistent when two translation requests race" |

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
