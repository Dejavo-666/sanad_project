# Automatic checks for repeated mistakes

The owner's rule, 22 December 2026 ("Yes, just for the repeated mistakes"). Code: `scripts/repeat-checks.mjs` and
`scripts/repeat-probe.test.ts`. They run with the product's checks (wf-check, GitHub's checks, precheck) from task 27
on. Only what a change adds beyond main counts, so nothing below blocks a task.

## What is checked
| Mistake | Came back in | How it is judged |
|---|---|---|
| Hidden characters get past a word filter (M8) | 10, 12, 13, 14, 26 | Patterns that strip only some of them; every new or changed word filter is run with its own words |
| Arabic word forms (M7) | 12, 13, 18, 26 | Hand-written text search instead of `buildWordTsQuery`; `\b` next to Arabic letters; the filter run also tries tatweel, harakat, plain alef and an attached و |
| Two kinds of digits on one Arabic screen | 26, 64 | Number formats and messages with Arabic-Indic digits |
| Counts without the right Arabic form, `zero {` in English | 22, 23 | The message files are parsed |
| Text in one language only (M4) | 01, 03, 04, 08, 11, 13 | Visible text written in a component |

Already automatic before this: type errors, new lint warnings, reloads and fixed waits in browser tests, empty error
handlers, dead links, quiz balance, weakened checks (the guard), indexes missing from a migration (a unit test).

## Repeated mistakes a program cannot judge reliably (tests and the review still catch these)
- Two writers at once (M2): whether a write needs a guard depends on what it means.
- Browser tests that fail on their own wording (M1): seen only by running them, which every full check does.
- Whether an Arabic or safety phrase list is complete or too broad (M7, M11), and whether Arabic wording is right.
- Fixing one place of many (M5), claims in REPORT.md (M13), tests that check the shape and not the meaning (M15).
- The run of word filters covers functions that take one text and return true/false or a list. Filters with other
  inputs or results get only the pattern checks.

## What main already had on 22 December 2026
Found by `node scripts/repeat-checks.mjs list projects/sanad/product`; for a later clean-up task.

**Update, 22 December 2026 12:15 UTC:** two of these are gone since task 26 (5708dd1): `src/modules/safety/rules.ts:64`
and `detectEmergencyActions()` in `src/modules/assistant/service.ts`. Checked by putting invisible characters at
every place inside the words of 11 English and Arabic emergency sentences: none is missed now. An invisible
character *instead of the space* ("gas" + U+200B + "smell") is seen too since pull request 13 (22 December 2026):
`src/modules/assistant/hidden-spaces.ts` decides whether it separates two words. A long word that starts or ends with an
emergency word and is cut in error goes in the list `WHOLE_WORDS` in `hidden-spaces-words.ts`.

- src/app/[locale]/(app)/academy/lesson/[slug]/history/page.tsx:106: the locale "ar-JO" writes numbers as ٢٥, but the app's messages ("ar") write 25, so one screen shows both. [digits]
- src/db/text.ts:12: a hand-written websearch_to_tsquery finds an Arabic word only in the exact form typed, so "خرطوشة" misses "الخرطوشة" (or the reverse). [arabic-search]
- src/modules/claims/numbers.ts:39: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2060, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/claims/numbers.ts:192: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2060, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/claims/units.ts:811: this pattern strips some invisible characters but leaves U+061C, U+2066, U+2067, U+2068, U+2069, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/community/search-provider.ts:69: a hand-written plainto_tsquery finds an Arabic word only in the exact form typed, so "خرطوشة" misses "الخرطوشة" (or the reverse). [arabic-search]
- src/modules/documents/search.ts:547: a hand-written to_tsquery finds an Arabic word only in the exact form typed, so "خرطوشة" misses "الخرطوشة" (or the reverse). [arabic-search]
- src/modules/farm/components/FarmCostSheet.tsx:38: the locale "ar-JO" writes numbers as ٢٥, but the app's messages ("ar") write 25, so one screen shows both. [digits]
- src/modules/farm/components/FarmLayout.tsx:39: the locale "ar-JO" writes numbers as ٢٥, but the app's messages ("ar") write 25, so one screen shows both. [digits]
- src/modules/farm/components/FarmMaterials.tsx:25: the locale "ar-JO" writes numbers as ٢٥, but the app's messages ("ar") write 25, so one screen shows both. [digits]
- src/modules/farm/components/FarmPlanner.tsx:141: the locale "ar-JO" writes numbers as ٢٥, but the app's messages ("ar") write 25, so one screen shows both. [digits]
- src/modules/farm/components/FarmPlanner.tsx:1015: "mm" is written in the component, so it stays in one language. [screen-text]
- src/modules/farm/components/FarmPlanner.tsx:1038: "m³/day" is written in the component, so it stays in one language. [screen-text]
- src/modules/farm/components/FarmPlanner.tsx:1042: "mm/day" is written in the component, so it stays in one language. [screen-text]
- src/modules/farm/components/FarmPlanner.tsx:1046: "mm/day" is written in the component, so it stays in one language. [screen-text]
- src/modules/farm/components/FarmPlanner.tsx:1095: "kW" is written in the component, so it stays in one language. [screen-text]
- src/modules/fixes/find.ts:182: this pattern strips some invisible characters but leaves U+00AD, U+061C, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/fixes/find.ts:353: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2066, U+2067, U+2068 and 1 more, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/fixes/types.ts:100: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2066, U+2067, U+2068 and 1 more, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/fixes/types.ts:111: this pattern strips some invisible characters but leaves U+00AD, U+061C, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/identification/normalize.ts:59: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2060, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/manual-search/types.ts:247: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2066, U+2067, U+2068 and 1 more, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/manual-search/types.ts:350: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+202A, U+202B, U+202C and 8 more, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/records/similar.ts:414: \b next to an Arabic letter never matches (it knows only Latin letters). [arabic-boundary]
- src/modules/safety/rules.ts:64: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2060, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/skills/rules.ts:164: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2060, so one of them inside a word gets past the check. [hidden-marks]
- src/modules/visuals/types.ts:517: this pattern strips some invisible characters but leaves U+00AD, U+061C, U+2066, U+2067, U+2068 and 1 more, so one of them inside a word gets past the check. [hidden-marks]
- messages/ar/documents.json:46: card.pages: the Arabic count of "count" has no many form, so numbers read wrongly (2 is عنصران, 3 is 3 عناصر, 11 is 11 عنصرًا). [plural]
- messages/ar/documents.json:96: search.resultsCount: the Arabic count of "count" has no many form, so numbers read wrongly (2 is عنصران, 3 is 3 عناصر, 11 is 11 عنصرًا). [plural]
- messages/ar/preferences.json:6: preview: this message has Arabic-Indic digits, but the app shows Latin ones (25), so one screen shows both. [digits]
- messages/ar/projects.json:158: timeline.photos_added: the Arabic count of "count" has no two, few, many form, so numbers read wrongly (2 is عنصران, 3 is 3 عناصر, 11 is 11 عنصرًا). [plural]
- messages/ar/uploads.json:26: grid.pages: the Arabic count of "count" has no many form, so numbers read wrongly (2 is عنصران, 3 is 3 عناصر, 11 is 11 عنصرًا). [plural]
- messages/ar/workspace.json:51: meta.valuesToCheck: the Arabic count of "count" has no two, few, many form, so numbers read wrongly (2 is عنصران, 3 is 3 عناصر, 11 is 11 عنصرًا). [plural]
- messages/ar/workspace.json:65: tools.missingEssential: the Arabic count of "count" has no two, few, many form, so numbers read wrongly (2 is عنصران, 3 is 3 عناصر, 11 is 11 عنصرًا). [plural]
- src/modules/assistant/service.ts:2301: detectEmergencyActions() finds "gas smell" in a sentence, but misses it with a hidden character inside the word (U+2060 word joiner), or with a hidden character inside the word (U+061C Arabic letter mark), or with a hidden character inside the word (U+00AD soft hyphen). [text-filter]
- src/modules/claims/numbers.ts:406: extractNamedModelTokens() finds "model" in a sentence, but misses it with a hidden character inside the word (U+2060 word joiner), or with a hidden character inside the word (U+200B zero-width space), or with a hidden character inside the word (U+061C Arabic letter mark), or with a hidden character inside the word (U+200F direction mark), or with a hidden character inside the word (U+00AD soft hyphen). [text-filter]
- src/modules/records/similar.ts:478: extractConcepts() finds "those" in a sentence, but misses it with a hidden character inside the word (U+2060 word joiner), or with a hidden character inside the word (U+200B zero-width space), or with a hidden character inside the word (U+061C Arabic letter mark), or with a hidden character inside the word (U+200F direction mark), or with a hidden character inside the word (U+00AD soft hyphen). [text-filter]
