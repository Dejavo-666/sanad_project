# Senior tester findings, sanad/62-lesson-media, round 2

## Summary
The worker fixed the four round-2 failures for their specific cases, and the previous suite now passes. The forbidden-word matcher still has four distinct gaps: it misses Arabic dual forms of the trigger words, still falsely warns on the masculine Arabic digital adjective "رقمي", misses an English word split by an invisible combining mark, and counts picture text length in UTF-16 code units so emoji are counted twice. 17 new tests were added: 8 pass and 9 fail across these four problems.

## Problems found
| # | Severity | What goes wrong | Exact input | Expected | Test (file and test name) |
|---|---|---|---|---|---|
| 1 | low | The Arabic forbidden-word matcher still falsely warns on the masculine adjective "رقمي" (digital): it matches the base trigger word "رقم" plus the possessive suffix "ي". | Arabic brief: `لقطة قريبة لجهاز رقمي صغير مثبت على الحائط مع يد جافة وخلفية بسيطة وإضاءة متساوية.` | No forbidden-word warning — from the brief (warn only when a brief asks for text, numbers, brands or logos) and the edge-case list (words containing a trigger word but meaning something else). | `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts`: "does not warn for an Arabic brief describing a digital device" |
| 2 | medium | Arabic dual forms of the forbidden trigger words are not recognized, so no warning is emitted. Only pronoun suffixes and some listed plural/accusative forms are accepted; "ان"/"ين" dual endings are not. | Arabic briefs with: `تحمل رقمين محفورين`; `يظهر عليها نصان محفوران`; `يظهر عليه شعارين مطبوعين`; `تظهر عليهما علامتان تجاريتان`. | Forbidden-word warning — from the brief ("look for the words ... 'نص', 'شعار', 'علامة تجارية', 'رقم' in Arabic: warning only") and the edge-case list (Arabic inflected forms, diacritics and attached suffixes). | `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts`: "warns when an Arabic brief uses the dual form of the word for number"; "warns when an Arabic brief uses the dual form of the word for text"; "warns when an Arabic brief uses the dual form of the word for logo"; "warns when an Arabic brief uses the dual form of the brand phrase" |
| 3 | medium | The English matcher removes format controls (`\p{Cf}`) but not combining marks, unlike the Arabic tokenizer which removes `\p{M}`. An English forbidden word split by an invisible combining grapheme joiner is not detected. | English brief: `Close view of a dry hand beside a pipe with te\u034Fxt clearly visible on the nearby surface.` | Warning for "text" — from the brief ("look for the words 'text' ... in English: warning only") and the edge-case list (diacritics and Unicode look-alikes/invisible marks). | `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts`: "warns when a combining grapheme joiner splits the English word for text" |
| 4 | medium | Picture brief, alt and caption length checks use JavaScript `.length`, which counts UTF-16 code units. Astral characters such as emoji count as two characters: a 19-emoji brief passes the 20-300 check, a 4-emoji alt passes the 5-150 check, and a 151-emoji brief is rejected as 302 characters. | Brief `'😀'.repeat(19)`; alt `'😀'.repeat(4)`; brief `'😀'.repeat(151)`. | Brief/alt length measured in characters: 19 emoji is below 20 and errors; 4 emoji is below 5 and errors; 151 emoji is within 20-300 and is accepted — from the brief ("every `brief` 20-300 characters, `alt` 5-150, `caption` 0-200") and the edge-case list (emoji). | `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts`: "rejects a picture brief of 19 emoji characters as shorter than 20 characters"; "rejects a picture alt text of 4 emoji characters as shorter than 5 characters"; "accepts a picture brief of 151 emoji characters as within 20-300 characters" |

## Brief items not covered by the code
- "look for the words ... 'نص', 'شعار', 'علامة تجارية', 'رقم' in Arabic: warning only" : dual forms (`نصان`, `شعارين`, `رقمين`, `علامتان تجاريتان`) are missed, and the masculine adjective `رقمي` (digital) is a false positive.
- "look for the words 'text', 'label', 'logo', 'brand', 'number' in English ... warning only" : a word split by an invisible combining mark such as U+034F is not recognized.
- "every `brief` 20-300 characters, `alt` 5-150, `caption` 0-200" : emoji and other astral characters are counted as two characters by the length checks.

## Report claims that do not hold
- "removed the redundant derived adjective entries (`نصي`, `شعاري`, `رقمي`), since those are already covered by matching the base word plus possessive `ي`" : matching the base word plus `ي` means the masculine digital adjective `رقمي` still triggers a false forbidden-word warning, the same class of false positive as the fixed `الرقمية`.
- "The standard `wf-check` now passes completely" : it passes the pre-existing tests, but 9 new senior tests fail in run 1 (see Check results).

## Questions for the supervisor
- The earlier open questions remain: should lesson media access use the injected `db` instead of global `getDb()`; should picture `alt` text and image `caption` count toward the English 800-1400 word count; should a video block whose upload is missing/unreadable/not a video show the unavailable card on the first server render; should deleting an upload used by a published lesson be blocked with `upload_in_use`?
- The Arabic word `رقمي` can mean both "my number" (which should warn) and "digital" (which should not). Is a warning-only false positive on the masculine digital adjective acceptable, or should the matcher distinguish them?
- For picture text length limits, should "characters" mean Unicode code points or user-perceived grapheme clusters (for example, emoji with variation selectors or joined sequences)?

## Tests written
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts`: 17 tests (8 passing, 9 failing), covering Arabic masculine digital false positive, Arabic dual forms of the four trigger words/phrases, Arabic preposition+definite-article and plural-possessive positives, Arabic mark-without-brand guard, English combining-grapheme-joiner split, English inflected forms and "context" guard, and emoji brief/alt length boundaries.

## Check results
wf-check run 1, product snapshot 2026-12-15 20:24:59 UTC:
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:
- `npm run build`: passed
RESULT: FAILED

Test run summary: 1 failed file | 53 passed files (54); 9 failed tests | 588 passed tests (597).

My failing tests (all shown failing in run 1):
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "does not warn for an Arabic brief describing a digital device": `AssertionError: expected true to be false // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "warns when an Arabic brief uses the dual form of the word for number": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "warns when an Arabic brief uses the dual form of the word for text": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "warns when an Arabic brief uses the dual form of the word for logo": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "warns when an Arabic brief uses the dual form of the brand phrase": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "warns when a combining grapheme joiner splits the English word for text": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "rejects a picture brief of 19 emoji characters as shorter than 20 characters": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "rejects a picture alt text of 4 emoji characters as shorter than 5 characters": `AssertionError: expected false to be true // Object.is equality`
- `tests/unit/senior/62-lesson-media/content-checks.forbidden.edge.test.ts` > "accepts a picture brief of 151 emoji characters as within 20-300 characters": `AssertionError: expected [ Array(1) ] to deeply equal []`

Failures outside my tests: none.
