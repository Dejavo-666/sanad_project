# Fix report: task 29 shared fix library (attempt 2)

## Summary
I fixed the ten failing automatic and senior-tester checks in the shared fix library: phone removal now handles Arabic-Indic and Persian digits, measurement and fact masking respect longer and localized numbers, bare disallowed domains are removed, Arabic product and manufacturer matching folds letter and diacritic variants, hidden zero-width characters no longer break fix matching, and the first-guide sharing notice appears on the earliest ready guide. All required checks now pass, including the full unit test suite, build and browser tests on phone, tablet and desktop.

## Steps and fixes
I searched the product folder for each affected helper/pattern before editing. The searches found the affected code only in `src/modules/fixes/capture.ts`, `src/modules/fixes/types.ts`, `src/modules/fixes/find.ts` and `src/modules/fixes/service.ts` (plus the existing exports in `service.ts`/`types.ts`); no other product locations were found.

| Problem | What I did | Why / result |
|---|---|---|
| F1, T1 | In `src/modules/fixes/capture.ts`, rewrote `stripEmailsAndPhones` so phone patterns accept Arabic-Indic (`٠-٩`) and Persian (`۰-۹`) digits, zeros in any digit script, international `+`/two-zero prefixes in those scripts, and Arabic separators. | Local numbers such as `٠٧٩١٢٣٤٥٦٧` and `۰۷۹۱۲۳۴۵۶۷` are now removed. |
| F2, T2 | In `maskMeasurementText` in `capture.ts`, changed unit-pattern boundaries from `\p{L}`/`\d` to `\p{L}\p{N}` and updated decimal-digit matching to include Arabic-Indic/Persian digits. | `45 cm` no longer matches the tail of `١٤٥ سم` or `۱۴۵ سم`; longer localized numbers stay intact. |
| F3, T3 | In `capture.ts`, allowed one-character fact values in `factValues` (filter is now length >= 1) and removed the `length < 2` skip in `cleanTextWithSensitive`. | Single-digit values such as `7` are masked as `{{check}}` and no longer travel into a shared fix. |
| F4, T4 | Added `foldDigitsToAscii` in `capture.ts` and folded fact values before numeric detection and localized-number pattern construction. | An Arabic-Indic fact value such as `٢٥` now matches and masks `25` in the guide text too. |
| F5, T5 | In `stripUrls` in `capture.ts`, `cleanUrl` now supports schemeless hosts, and added a bare-domain pattern that removes non-allowed domains with optional port/path while keeping allowed manufacturer domains. | `evil.example/private` without `http://` or `www.` is removed. |
| F6, T6 | In `src/modules/fixes/types.ts`, `normalizeFixProductType` now folds Arabic taa marbuta `ة` to haa `ه` (and related Arabic letter variants). | `حنفية مطبخ` and `حنفيه مطبخ` normalize to the same product type, so `same_type` is found. |
| F7, T7 | In `types.ts`, `normalizeFixProductType` strips Arabic diacritics, tatweel and invisible marks before replacing punctuation with spaces. | Vowel marks no longer turn one Arabic word into separated letters; `حَنَفِيَّة مَطْبَخ` matches `حنفية مطبخ`. |
| F8, T8 | The same shared `normalizeFixProductType` change (used by `normalizeFixManufacturer`) folds `أ/إ/آ/ٱ` to `ا` (and `ى` to `ي`, Persian yeh/kaf, hamza forms). | Manufacturers such as `أكوا` and `اكوا` now match, returning `same_type` when the models differ. |
| F9, T9 | In `src/modules/fixes/find.ts`, added `stripInvisibleFixMarks` (NFKC plus zero-width/bidi removal) and applied it in concept extraction, semantic similarity word tokenization and project query text. | `lea\u200bking` is treated as `leaking`, so the same-model leak is found. |
| F10, T10 | In `src/modules/fixes/service.ts`, changed `shouldShowFirstGuideShareNotice` to select the user's earliest ready guide ordered by `createdAt` then `id`, and return true only for that guide's project. | The first ready guide shows the notice once; later ready guides do not, even when the user has multiple guides. |

No senior-tester tests were changed or deleted.

## Checks
Quick check (with `.handoff/QUICK-TESTS.txt` listing the fix-library tests):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed

RESULT: PASSED

Full check (`.handoff/QUICK-TESTS.txt` emptied; command `wf-check`):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed, except known failures that do not count (projects/<project>/KNOWN-FAILURES.md):
  - known: e2e: tests/e2e/academy.spec.ts > Arabic academy flow: field map, jump straight to written lesson, good-to-know list, quiz without leaked answers, reload persistence, and map tick
  - known: e2e: tests/e2e/manual-search.spec.ts > Arabic manual search shows the nothing-found path plainly with upload and general guidance

RESULT: PASSED

## Unfinished, uncertain, or different from the brief
- Nothing required is left unfinished. The two e2e failures listed above are the documented known failures and are unrelated to this task.
- No live AI check was run in this environment; the scripted provider and the repository's full check passed.
- No files were deleted or renamed.
