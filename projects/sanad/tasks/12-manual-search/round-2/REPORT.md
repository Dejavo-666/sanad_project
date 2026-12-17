# Report: 12-manual-search, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 12-manual-search, round 1

## Result in one sentence
Typecheck, lint, build and the task's own browser tests pass, but 12 senior unit tests still fail: some addresses, a phone number and a punctuation-joined name still reach the search queries, Arabic manufacturer matching misses some common spelling variants, and the stored result can be lost behind 20 newer rows. Every failing test checks something real, so the work goes back once with the exact instructions below.

## Checks I ran
Worktree: `.wt/sanad-12-manual-search/projects/sanad/product` at commit `5fb9ec6866bb55a28a748fe04ae577bd3febabfb`. Node v24.24.0 (the project asks for `>=24`). Dependencies: `npm ci --ignore-scripts`.

| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | passed |
| Lint | `npm run lint` | passed (0 errors, 10 warnings, none in this task's files) |
| Unit tests | `npx vitest run` | FAILED: 14 failed, 562 passed (576). 12 failures are the senior round-2 tests below, the same 12 that GitHub's PRECHECK.md reports. The other 2 (`tests/unit/ai/ai-wrapper.test.ts` "repairs a bad answer once ..." and `tests/unit/db/lock.test.ts` "opens PGlite in a DATA_DIR containing spaces ...") were 5-second timeouts caused by load on this machine. They pass when run alone (`npx vitest run tests/unit/ai/ai-wrapper.test.ts tests/unit/db/lock.test.ts`: 6 passed), they passed on GitHub, and this task does not touch them. |
| Build | `npm run build` | passed |
| Browser tests, full suite | `npx playwright test` with a temporary uncommitted config that uses only Chromium (`/opt/pw-browsers/chromium`) instead of Edge, on port 3100 | 77 passed, 16 skipped, 3 failed: `identification.spec.ts` English and Arabic on phone, and `manual-search.spec.ts` Arabic on desktop. All 3 failed inside the identification steps (task 10's flow), for example `Expected substring: "97%" Received string: "Likely·60%"` and `identification-upload-panel ... element(s) not found`. |
| Same identification test on main, without this task (commit 46ce4ce) | `npx playwright test tests/e2e/identification.spec.ts --repeat-each=2` | 6 of 8 failed with the same errors (`"محتمل·60%"` instead of `97%`, upload panel not found, `setInputFiles` timeout). So this flakiness already exists on main on this Linux machine and does not come from this task. |
| This task's browser tests on their own | `npx playwright test tests/e2e/manual-search.spec.ts --project=phone --project=desktop` (Chromium) | passed: 4 of 4 (English: search, open, add, wrong-model warning; Arabic: nothing found), on phone and desktop. In one earlier repeat, the phone tests timed out at `expect(panel).toBeVisible()` right after the product was confirmed (see Suggestions). |
| Live check (Bosch WAN28281GB) | not run | Needs a real key in `.env`, and none was uploaded. The brief only asks for it "if `.env` has a key", so it does not block approval. |

Chromium was used in place of Microsoft Edge for every browser test. The temporary config was deleted and not committed.

GitHub's PRECHECK.md and the tester's FINDINGS.md agree: the same 12 tests fail.

### The 12 failing tests (exact output from PRECHECK.md / my run)
```
hardening-round2-types.test.ts > removes an English street address whose suffix abbreviation has no period
  AssertionError: expected 'Bosch WAN28281GB 44 Main St Washing m…' not to contain 'Main'
hardening-round2-types.test.ts > removes an English street address whose suffix is Drive
  AssertionError: expected 'Bosch WAN28281GB 12 Oak Drive Washing…' not to contain 'Oak'
hardening-round2-types.test.ts > removes a postal box address
  AssertionError: expected 'Bosch WAN28281GB P.O. Box 1234 Washin…' not to contain 'Box'
hardening-round2-types.test.ts > removes an Arabic building address written with عمارة
  AssertionError: expected 'Bosch عمارة النور 12 Washing machine …' not to contain 'عمارة'
hardening-round2-types.test.ts > removes an Arabic neighbourhood address written with the definite article
  AssertionError: expected 'Bosch الحي الشرقي 12 Washing machine …' not to contain 'الشرقي'
hardening-round2-types.test.ts > never includes a personal name joined to a model code with punctuation in one search term
  AssertionError: expected 'Layla-Ali-WAN2828 Washing machine ser…' not to contain 'Layla'
hardening-round2-types.test.ts > never includes a phone number from search terms
  AssertionError: expected '+962 79 123 4567 service manual/n+962…' not to contain '962'
hardening-round2-types.test.ts > matches an Arabic manufacturer when the document writes alef without hamza      (line 132) expected false to be true
hardening-round2-types.test.ts > matches an Arabic manufacturer when the document writes alef maqsura instead of yaa (line 141) expected false to be true
hardening-round2-types.test.ts > matches an Arabic manufacturer when the document writes haa instead of taa marbuta (line 150) expected false to be true
hardening-round2-types.test.ts > matches an Arabic manufacturer written with a zero-width space inside the name     (line 159) expected false to be true
hardening-round2-service.test.ts > returns the stored result for the current product even when 21 newer results exist for other products
  AssertionError: expected undefined to be 'Matching product result' (line 187)
```

### My judgement of the findings
All 12 are real problems in the work. None of the tests is wrong.
- Findings 1 to 7 (queries): the brief says names and addresses are never sent. `searchTerms` and the model come from text the AI read off photos (`buildSearchTermsFromResult` in `src/modules/identification/normalize.ts`), so a sticker or label with an address or phone number can reach the queries. The tests only check that the personal data is gone, which is a fair expectation.
- Findings 8 to 11 (Arabic matching): alef forms, yaa and alef maqsura, taa marbuta and haa, and zero-width characters are all on the project's edge-case list (`projects/sanad/TESTER-EDGE-CASES.md`). Brief Approach 1 needs this matching to work.
- Finding 12: within the limits (5 searches a day for 7 days), more than 20 newer rows can exist, and then Approach 8 ("same product within 7 days shows the stored result") stops working.
- Answers to the tester's questions: (a) when a masked serial's visible tail is exactly the model, keep rejecting it; the brief puts "serials are never sent" first. (b) Keep rejecting any 17-character VIN-shaped code. (c) Phone numbers need a specific pattern; see instruction 3.

### Guard
PRECHECK.md flags nothing for the last attempt. Earlier attempts in this round were flagged, and the code that was flagged is still in the work, so I judged each one:
- Two `// eslint-disable-next-line react-hooks/exhaustive-deps` lines (`ManualSearchPanel.tsx:127`, `ManualSearchResult.tsx:233`). Kept: each effect must run only when the job status changes. The existing `AddManualDialog.tsx:146` uses the same pattern, and no check is weakened.
- Two `test.skip(testInfo.project.name === 'tablet', ...)` lines in `tests/e2e/manual-search.spec.ts`. Kept: they skip only the tablet size, six other e2e specs already do the same, the brief does not ask for tablet, and both tests still run on phone and desktop.
- `vitest.config.ts` changed: it adds aliases and a `next-intl` stub so component tests can render. Kept: `include` and `environment` are unchanged, so no test runs less. On main, no unit test used `next-intl`, so the stub only affects this task's tests.

## Reviewer fixes
None. Instructions 1 to 4 concern personal data in outgoing queries, which my role file says I must not fix myself.

## Required changes
All code changes go in `projects/sanad/product/src/modules/manual-search/types.ts` and `.../service.ts`. Do not edit or delete any file in `tests/unit/senior/12-manual-search/`. Every instruction must make the senior test named in it pass, and all earlier tests must stay green.

1. **English street address and postal box (findings 1, 2, 3).** File `types.ts`, `buildManualSearchQueries`, array `sensitivePatterns`. Add these two patterns (they are tested against `normalizeSafetyText(term)`, as now):
   - `/(?:^|[^a-z0-9])\d{1,5}[a-z]?\s+(?:[a-z\u00c0-\u024f'.-]+\s+){1,3}(?:st|street|rd|road|ave|avenue|dr|drive|ln|lane|blvd|boulevard|way|ct|court|pl|place|sq|square|hwy|highway)\.?(?![a-z0-9])/i` (house number + 1 to 3 words + street suffix, with or without a period)
   - `/(?:^|[^a-z0-9])(?:p\.?\s*o\.?\s*box|post\s*office\s*box)(?![a-z0-9])/i`

   Do not add bare words such as `drive` or `box` to the existing word list, because they would drop real item types such as "Hard drive" or "Gear box". Expected: for model `'WAN28281GB 44 Main St'`, `'WAN28281GB 12 Oak Drive'` or `'WAN28281GB P.O. Box 1234'` (manufacturer Bosch, item type Washing machine), the model is dropped and every query is `Bosch Washing machine ...`. Add a test in `tests/unit/manual-search/` showing that item type `'Hard drive'`, item type `'Gear box'` and model `'KD-55X85J'` still appear in the queries.

2. **Arabic building, definite-article neighbourhood and Arabic P.O. box (findings 4, 5).** Same array. Replace the Arabic pattern with
   `/شارع|(?:^|[^\u0600-\u06FF])(?:ال)?حي(?![\u0600-\u06FF])|مدينة|بناية|عمارة|شقة|(?:^|[^\u0600-\u06FF])ص\.\s*ب(?![\u0600-\u06FF])|صندوق\s*بريد|رمز\s*بريدي/`.
   Expected: model `'عمارة النور 12'` or `'الحي الشرقي 12'` is dropped, so no query contains `عمارة`, `النور` or `الشرقي`. `'ص.ب 1234'` is dropped. `'حي الرابية 12'` and `'حيّ الرابية 12'` are still dropped, and `'بوش'` and `'غسالة صحون'` are not matched.

3. **Phone numbers (finding 7).** Same array. Add `/(?:^|[^a-z0-9])\+?\d{1,4}(?:[\s().-]+\d{2,5}){2,}(?![a-z0-9])/i` (three or more groups of digits separated by spaces, dots, dashes or brackets, with an optional `+`). Expected: `searchTerms: ['+962 79 123 4567']` with empty item type and no manufacturer or model gives `[]`, and no query contains `962` or `4567`. `'WAN28281GB'`, `'60 x 85 cm'` and `'M8 x 1.25'` are not matched. Add a unit test for these three.

4. **Name joined to a model code with punctuation (finding 6).** File `types.ts`, `extractFallbackProductTerm`. Before the `tokens.length <= 1` early return, split an unlabelled term (one without `manufacturer`/`brand`) into segments on `/[\s\-_./]+/`. Keep a segment only if it contains a digit (after `normalizeDigits`) or is 1 to 4 uppercase Latin letters (`/^[A-Z]{1,4}$/`). If every segment is kept, return the term unchanged, so `'WAN-2828'` and `'KD-55X85J'` stay as they are. If some segments are dropped, return the kept segments joined with one space, or `null` if none are left. Expected: `searchTerms: ['Layla-Ali-WAN2828']` (manufacturer and model null, item type Washing machine) gives queries containing `WAN2828` and neither `Layla` nor `Ali`. The existing `'Layla Ali WAN2828'` test still gives `WAN2828` only.

5. **Arabic manufacturer spelling variants (findings 8 to 11).** File `types.ts`, `normalizeMatchText`. After `stripArabicMarks` and before the `[^a-z0-9\u0600-\u06FF]` replacement, add:
   - remove invisible characters: `.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '')`. This must come before the replacement, or a zero-width space turns into a space and splits the word.
   - `.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')` (آ أ إ ٱ become ا)
   - `.replace(/\u0649/g, '\u064a')` (ى becomes ي)
   - `.replace(/\u0629/g, '\u0647')` (ة becomes ه)

   Expected: `documentMatchesConfirmedProduct` returns `true` for manufacturer `'إل جي'` with publisher `'ال جي'`, `'هيتاشي'` with `'هيتاشى'`, `'مؤسسة النور'` with `'مؤسسه النور'`, and `'بوش'` with `'بو\u200bش'`.

6. **Stored result lost behind newer rows (finding 12).** File `service.ts`, `getLatestManualSearch` (around line 315). When `storedQuery` is not null, add `eq(manualSearches.query, storedQuery)` to the `where(and(...))` and use `.limit(1)`, then take `rows[0]`. Remove the in-memory `rows.find(...)` and the `.limit(20)`. Keep the current behaviour when `storedQuery` is null. Expected: with 1 matching row from 1 hour ago and 21 newer unexpired rows for other queries, the function returns the matching row (`answer.text === 'Matching product result'`).

7. **Log book.** `.handoff/LOGBOOK.md` lists only `types.ts` and `service.ts`, but CHANGES.md shows 37 files changed by this task (for example the migration `0012_manual_search.sql`, `documents/service.ts`, `vitest.config.ts`, the components, messages and tests). In the next round's log book, add one row for every file in CHANGES.md's file list that is not listed yet, saying what changed and why.

After these changes, run `wf-check` and make sure all 576 tests pass, including the two senior round-2 files.

I tried instructions 1 to 6 on a scratch copy of the worktree. With them, `npx vitest run tests/unit/manual-search tests/unit/senior/12-manual-search` passed 85 of 85, and `tsc --noEmit` and `eslint src/modules/manual-search` were clean. I then reverted the scratch changes; nothing was committed.

## Suggestions
- `tests/e2e/manual-search.spec.ts:113` and `:263`: `await expect(panel).toBeVisible()` uses the default 5 seconds right after the product is confirmed. In one of my repeats the panel was not there yet (even though the product showed as confirmed), while the other repeats passed. Use `{ timeout: 15_000 }` on these two waits, or wait for `router.refresh()` to finish.
- The identification flow that both e2e specs use is flaky on main as well (60% instead of 97% after the second photo). That belongs to task 10, not to this task, but it is worth a separate look.
- The concurrency lock in `startManualSearch` only works inside one process (the worker says so too). If the app ever runs more than one server process, move it into the database.

VERDICT: CHANGES REQUIRED
