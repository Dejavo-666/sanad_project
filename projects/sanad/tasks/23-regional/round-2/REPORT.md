# Report: 23-regional, round 2 (by the reviewer of round 1)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 23-regional, round 1

## Result in one sentence

The regional work is broad and mostly sound (packs, units, prices, suppliers, translation and the language switch all work, and every browser test passed on phone, tablet and desktop with main merged in), but it cannot be approved: one tester test still fails (a lost minus sign is accepted), the Jordan electricity source link no longer opens the page it names, an AI outage would be saved as a "translation", the privacy browser test proves nothing, account deletion leaves new rate-limit rows, a few Arabic content slips remain, and main's new file-size gate fails on 9 files.

Notes on the round itself:
- This round has no `REVIEW-REQUEST.md` (it started before that file was written for it). I followed the request format of earlier rounds (role file, worktree from `cloud/sanad/23-regional/r1/work` = 221796d, review pushed to `cloud/sanad/23-regional/r1/review` from the records branch).
- No `MISTAKES-CHECK.md` and no `GATE.md`: the round started before the mistakes gate existed. I judged the MISTAKES items myself (below).
- `LOGBOOK.md` in the round folder covers attempt 2 only (attempt 1's log book was not kept by the loop). For attempt 2, every file in it matches `CHANGES.md`. Not counted against the worker.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Task unit tests on the work (221796d) | `npx vitest run tests/unit/regions tests/unit/senior/23-regional` (Node 24, PGlite) | 91 passed, 2 failed: `tests/unit/senior/23-regional/fix-a2.test.ts` (both tests) |
| Task + safety unit tests on work merged with main (8e7bd57) | `npx vitest run tests/unit/regions tests/unit/senior/23-regional tests/unit/safety` | 244 passed, 2 failed (same two). The licensing note works with main's new word matcher. |
| Earlier problems F1-F13 / T1-T10 of attempt 1 | the tester's tests in `data-service`, `packs-licensing-prompts`, `translation-checks.edge`, `translation-service`, `ui-and-prices`, `units.edge` + reading `translate.ts`, `units.ts`, `data.ts`, `supplier-search.ts`, `AdminRegionalClient.tsx` | All 23 fixed; their tests pass on the work and on the merge |
| Trial of the minus-sign fix (not kept, see R2) | edited `extractTranslationNumbers`, ran fix-a2, translation-checks (both), translation-job tests | 23 of 23 passed; reverted, nothing pushed |
| Lint warnings vs base | `npx eslint` on every changed .ts/.tsx file | 1 new warning: unused `SavedEnv` (R11); the 4 `ProfileView.tsx` warnings were already on base |
| Full checks of work + main, all browser tests on phone, tablet and desktop | GitHub Actions run 50575057002 on `cloud/sanad/23-regional/r1/e2e` (8e7bd57) | typecheck passed; lint passed; unit tests 2,191 passed, 2 failed (fix-a2); build passed; **`npm run e2e` passed** (counted as the browser-test check; KNOWN-FAILURES.md is empty); **habit checks FAILED** (9 files over the size limit, R12). Run conclusion: failure. |
| Outside link: CIA World Factbook Jordan travel facts | `curl` (blocked by this machine's proxy), then a web fetch of the exact URL, the 2023 archive URL and the Jordan travel-facts PDF | All three now show "Spotlighting The World Factbook as We Bid a Fond Farewell": the Factbook was retired on 4 Feb 2026; the page says nothing about voltage, frequency or plugs (R3). The automatic outside-link check counted the link as fine because the page still answers. |
| Replacement source | web fetch of https://www.worldstandards.eu/electricity/plug-voltage-by-country/jordan/ (20 Dec 2026) | "the voltage in Jordan is 230 volts and the frequency is 50 Hz"; "Hybrid sockets compatible with both plug types C and A are by far the most commonly found"; "Type F and type G plugs are also frequently used". |
| Live translation with a real key (Done when) | - | Not run: no `.env` / key on this machine, as for earlier approved tasks. Not the reason for the verdict. |

## Reviewer fixes

None. One required change (R3, R8, R10, R12) is not small, so per the role file nothing is fixed here and all problems go together to the fixer.

Reviewer fix commit: none

## Required changes

**R1. Start by merging main.** In the task branch (from `cloud/sanad/23-regional/r1/work`, 221796d), first run `git merge origin/main` (it merges cleanly; main has the safety word-list fix `src/modules/safety/word-match.ts` and the new habit checks). Do every change below on the merged tree, and finish with the FULL checks once (typecheck, lint with no new warnings, every unit test, build, every browser test on phone, tablet and desktop, and the habit checks).

**R2. A lost minus sign is accepted by the translation check (failing tester test).**
- File: `src/modules/regions/translation-checks.ts`, `extractTranslationNumbers`, lines 384-388.
- Wrong: the range rule `/(?<=[0-9A-Za-z\u0600-\u06FF°º²³%)])\s*-\s*(?=\d)/g` also matches "at -5" (a space, then a minus that touches the number), so `extractTranslationNumbers('Keep the freezer at -5°C.')` returns `['5']` and a translation that writes 5 instead of -5 passes as correct.
- Fix (tested here): replace the one `.replace(...)` with two, keeping the same character class:
  ```ts
  // A dash right after a number or unit ("10-12", "10 Nm–12"), or with spaces on both
  // sides ("10 - 12"), is a range separator. A dash with a space before it and none
  // after it ("at -5°C") is a minus sign and stays.
  normalized = normalized
    .replace(/(?<=[0-9A-Za-z\u0600-\u06FF°º²³%)])-(?=\s*\d)/g, ' ')
    .replace(/(?<=[0-9A-Za-z\u0600-\u06FF°º²³%)])\s+-\s+(?=\d)/g, ' ');
  ```
- Tests: `tests/unit/senior/23-regional/fix-a2.test.ts` (both tests) must pass, and the range tests in `tests/unit/senior/23-regional/translation-checks.edge.test.ts` and `tests/unit/regions/translation-checks.test.ts` must still pass. Add to `tests/unit/regions/translation-checks.test.ts` (test "checks tokens and numbers..."): `extractTranslationNumbers('Set 10 - 12 bar')` equals `['10','12']` and `extractTranslationNumbers('Between -5 and -10 °C')` equals `['-10','-5']`.

**R3. The Jordan electricity source no longer opens the page it names (content, outside link).**
- File: `content/regions/packs/jo.json`, `electricity`, lines 10-21.
- Wrong: `https://www.cia.gov/the-world-factbook/countries/jordan/travel-facts/` now shows the CIA's farewell article (the World Factbook was retired on 4 Feb 2026); it does not say 230 V, 50 Hz or any plug type. The page shows it as "Reported by CIA World Factbook", which a reader cannot check. The brief's plug list (C, D, F, G, J) came from that page, so it can no longer be sourced.
- Fix: use the page I opened and read on 20 Dec 2026, and state only what it says:
  - `"plugTypes": ["C", "F", "G"]`
  - `"notes": "Sources differ: the most common sockets take type C (and type A) plugs, and type F and G are also used. Look at the actual socket before buying a plug or adapter."`
  - `"notesAr": "تختلف المصادر: أكثر المقابس انتشاراً تقبل القوابس من النوع C (والنوع A)، وتُستخدم أيضاً الأنواع F وG. انظر إلى المقبس الفعلي قبل شراء قابس أو محوّل."`
  - `"source": { "title": "WorldStandards: Power plug, socket and mains voltage in Jordan", "url": "https://www.worldstandards.eu/electricity/plug-voltage-by-country/jordan/" }`, `"checkedOn": "2026-12-20"`, certainty stays `"reported"`; voltage 230 and frequency 50 stay.
  - Update the same facts in `tests/unit/regions/packs.test.ts` lines 73-78, `tests/unit/senior/23-regional/packs-licensing-prompts.test.ts` lines 108-113 (the source and plug list are the content under test, not weakened), and the link locator in `tests/e2e/regions.spec.ts` line 245.
  - Say in REPORT.md that the brief's plug list changed because its only source was retired, so the owner knows.

**R4. The electricity note shows in English on the Arabic region page.**
- Files: `content/regions/packs/jo.json` (line 14) and `content/regions/packs/generic.json` (line 14). The page (`src/app/[locale]/(app)/region/page.tsx` line 230) reads `notesAr`, but neither pack has it, so Arabic readers see the English sentence (MISTAKES 4).
- Fix: jo.json gets the `notesAr` of R3. generic.json gets `"notesAr": "يختلف جهد الكهرباء وترددها وأنواع القوابس من بلد إلى آخر. افحص المقبس الفعلي واسأل كهربائياً محلياً."`.
- Test: in `tests/unit/regions/packs.test.ts`, every pack's `electricity.notesAr` is a non-empty string with Arabic letters; in `tests/e2e/regions.spec.ts` (Arabic region page, after setting Jordan) the region page contains "انظر إلى المقبس الفعلي".

**R5. "فدان" is used for acre (wrong unit name in Arabic).**
- Files: `messages/ar/regions.json` line 166 (`"areaAcre": "فدان"`) and `src/lib/units.ts` line 224 (alias `فدان: 'acre'`).
- Wrong: a فدان (feddan, about 4,200 m²) is not an acre (4,047 m²). 10 dunum shows as "2.47 فدان" on an Arabic page, and an Arabic "5 فدان" is converted as acres.
- Fix: `"areaAcre": "إيكر"`; delete the `فدان: 'acre'` alias line (an Arabic feddan then stays unconverted, which is honest).
- Test (in `tests/unit/regions/units.test.ts`): `formatMeasure(10, 'dunum', { system: 'imperial', locale: 'ar' }).text` contains "إيكر" and not "فدان"; `formatMeasure(5, 'فدان', { system: 'metric', locale: 'ar' }).converted` is null.

**R6. Arabic counts are ungrammatical for 2 and for 11 or more.**
- File: `messages/ar/regions.json` lines 135 and 146. With only `one`/`other`, 2 shows "2 عناصر" and 15 shows "15 عناصر".
- Fix (same pattern as other Arabic messages in the app):
  - line 135: `"{count, plural, =0 {كل عنصر له سعر معروف} one {عنصر واحد لا سعر له} two {عنصران لا سعر لهما} few {# عناصر لا سعر لها} many {# عنصراً لا سعر له} other {# عنصر لا سعر له}}"`
  - line 146: `"{count, plural, =0 {كل الأجزاء مترجمة} one {جزء واحد ما زال باللغة الأصلية} two {جزءان ما زالا باللغة الأصلية} few {# أجزاء ما زالت باللغة الأصلية} many {# جزءاً ما زال باللغة الأصلية} other {# جزء ما زال باللغة الأصلية}}"`
- Test: render each with counts 2, 3 and 11 in Arabic (unit test with the message files) and check "عنصران", "3 عناصر", "11 عنصراً".

**R7. Licensing note in Arabic reads stiffly.**
- Files: `content/regions/packs/jo.json` lines 130 and 132, `content/regions/packs/generic.json` lines 60 and 62. "الأعمال الغازية" is not natural Arabic, and "السلطة المحلية" reads as "local government".
- Fix (same meaning as the English): `"workAr": "أعمال الكهرباء والغاز والآبار والأعمال الإنشائية"`, `"ruleAr": "اسأل الجهة المحلية المختصة أو مختصاً مرخّصاً قبل البدء بأعمال الكهرباء أو الغاز أو الآبار أو الأعمال الإنشائية"`. The test in `tests/unit/regions/regional-data.test.ts` line 314 (`/مرخّص/`) keeps passing.

**R8. A failed AI call is saved as a "translation" (and retries every field).**
- File: `src/modules/regions/translate.ts`, `translateGuideContentWithAi`: the group `catch` at lines 286-296 and the per-field retry `catch` at lines 324-334.
- Wrong: when the AI call itself fails (budget reached, AI unavailable, network or server error), the error is only logged; every field of the group then gets its own retry call (a guide has well over 100 fields, so an outage makes 100+ extra calls), all fail, and the guide is saved as the target-language twin with every field still in the source language, and made active. Later presses of the switch only switch to that twin, so the person can never get a real translation of that version.
- Fix: if `requestTranslationGroup` throws, retry that whole group once; if it throws again, rethrow the error (the job fails, no guide row is saved, the active guide is unchanged, and `GuideLanguageSwitch` shows its existing "could not be translated" message). Keep the per-field retry only for fields whose returned value is missing or fails `validateTranslatedField`. Do the same in the per-field retry: an AppError with code `budget_reached` or `ai_unavailable` is rethrown, not swallowed.
- Test (in `tests/unit/regions/translation-job.test.ts`): an AI whose `generate` always throws `AppError('ai_unavailable', 503)` makes `translateGuide(owner, projectId, 'ar')` reject; afterwards there is no `guides` row with that project, version and `locale = 'ar'`, `projects.active_guide_id` is unchanged, and `generate` was called at most 2 times.

**R9. The browser privacy check proves nothing.**
- File: `tests/e2e/regions.spec.ts` lines 265-276.
- Wrong: the second person has no country, so the region page shows no shop list for Jordan at all; "does not contain the shop name" passes whether or not unapproved shops leak.
- Fix: after `signUp(secondPage, ...)`, PATCH the second person's profile through the app's route exactly like the first person (`/api/profile` with `{ country: 'JO', city: 'عمّان', currency: 'JOD', units: 'metric' }` and the `origin` header), then open `/ar/region`, expect `suppliers-list-section` to be visible, and expect it not to contain `shopName`. Read `SuppliersPanel.tsx` (lines 341-350) for the real test ids. Run this spec on phone, tablet and desktop.

**R10. Account deletion leaves the new rate-limit rows, and the every-table test has no rows for the new data.**
- Files: `src/modules/regions/user-data.ts` and `tests/unit/accounts/account-lifecycle.test.ts` (test "requires the right password to delete an account and leaves no user rows or identifiers in any table", around lines 245-580).
- Wrong: the plan says a task that stores personal data adds a row to the every-table test. Nothing seeds `suppliers` (added_by), `price_notes`, `supplier_searches` or `region_reports`, and the three hashed per-user keys `getSupplierAddRateLimitKey`, `getSupplierSearchRateLimitKey` and `getTranslateGuideRateLimitKey` stay in `rate_limits` after deletion (uploads and expert delete theirs in a `deleteFiles` hook).
- Fix: in `user-data.ts` add `deleteFiles: (userId, db) => deleteRateLimitKeys([getSupplierAddRateLimitKey(userId), getSupplierSearchRateLimitKey(userId), getTranslateGuideRateLimitKey(userId)], db)` (`deleteRateLimitKeys` from `@/server/rate-limit`). In the test, before `deleteAccount`, insert one supplier added by the user, one price note, one supplier search and one region report, and call `rateLimit` once with each of the three keys; add the three keys (lower-cased) to the "leaked" checks next to `hashedUploadKey`.

**R11. New lint warning.**
- File: `tests/unit/senior/23-regional/packs-licensing-prompts.test.ts` line 40: `type SavedEnv` is imported and never used. Remove that import line (MISTAKES 17).

**R12. Main's habit gate fails: files too big, mixing jobs.**
- The run on the merge failed "habit checks" for: `src/app/[locale]/(app)/region/page.tsx` (460 lines), `src/lib/units.ts` (699), `src/modules/guides/components/GuideMaterialsPanel.tsx` (561), `src/modules/guides/components/GuideSectionClient.tsx` (402), `src/modules/regions/components/SuppliersPanel.tsx` (537), `src/modules/regions/data.ts` (696), `src/modules/regions/translate.ts` (895), `src/modules/regions/translation-checks.ts` (561), and `src/server/ai/scripted.ts` (grew by 111 lines over 826). The fix round runs these checks, so it cannot pass without this.
- Fix: move code by job, without changing behaviour or exported names (re-export from the old file where other code imports it):
  - `translate.ts`: AI group calls (`requestTranslationGroup`, `normalizeAiMap`, `translateGuideContentWithAi`) to `regions/translate-ai.ts`; `copyGuideState`, `copyReadyVisuals`, `switchGuideLanguage` to `regions/guide-switch.ts`; job and request (`ensureTranslateGuideJobRegistered`, `runTranslateGuideJob`, `requestGuideTranslation`, job deps) to `regions/translate-job.ts`.
  - `data.ts`: suppliers to `regions/suppliers.ts`, price notes to `regions/prices.ts`, admin review and reports/export stay or go to `regions/admin.ts`.
  - `units.ts`: the unit table and aliases to `src/lib/unit-defs.ts`; parsing (`parseSingleNumber`, `parseValue`, `splitValueAndUnit`) to `src/lib/unit-parse.ts`; `formatMoney` and `formatMeasure` stay.
  - `translation-checks.ts`: path helpers and field collection to `regions/translation-fields.ts`; token/number/field checks stay.
  - `region/page.tsx`: the statement meta and each section to `src/modules/regions/components/` (e.g. `RegionStatementMeta.tsx`, `RegionElectricitySection.tsx`, `RegionNotesSection.tsx`).
  - `SuppliersPanel.tsx`: the online search part to `SupplierSearchPanel.tsx`, the add form to `SupplierAddForm.tsx`.
  - `GuideMaterialsPanel.tsx`: the price column and total to `MaterialPriceCell.tsx` / `MaterialPriceTotal.tsx` (in `regions/components/`).
  - `GuideSectionClient.tsx`: move at least the language-label part added by this task out (2 lines over).
  - `scripted.ts`: the `regions.translate` / `regions.suppliers` fixture readers to `src/server/ai/scripted-regions.ts`.
- Proof: the habit checks pass, and every unit and browser test still passes.

## Suggestions

- Authorities show only English names on the Arabic page (`authority.name`); an optional `nameAr` (e.g. "مؤسسة المواصفات والمقاييس الأردنية", "هيئة تنظيم قطاع الطاقة والمعادن", "مجلس البناء الوطني الأردني", "وزارة الزراعة", "سلطة المياه") would read better.
- `src/lib/hydraulics/units.ts` line 327 (task 19) also treats فدان as acre; send to the final review.
- `requestGuideTranslation` calls `setTranslateGuideJobDepsForTests` on the normal path (harmless with empty options, but test plumbing in production code).
- `maxOutputTokens: 4096` per group may cut a long tools or materials group in Arabic; a cut answer then falls back to one call per field.
- The browser test sets the country through `/api/profile`, not the profile screen; fine for setup, but the profile screen's country field is not exercised here.
- Local terms: all 20 are the brief's list and are common Jordanian usage, correctly paired (حنفية، محبس، بربيش، شاكوش، زرادية، صاروخ، بريزة، فيش، لمبة، سكرو، صامولة، جلدة، رديتر، بواجي، كوشوك، باطون، حصمة، قصارة). For the standard Arabic column, "صمام إيقاف" is more exact than "صمام" for a stop valve, and "مبرّد المحرك" is more usual than "مشعاع".
- `regionContext` points the AI to the region page for climate/water/building notes instead of quoting them; acceptable, as the notes carry no facts the AI needs.

## Mistakes check (no MISTAKES-CHECK.md for this round; judged here)

- 1, 26 (browser tests): `regions.spec.ts` follows the real screens of brief section 9 (createReadyGuide copied from `workspace.spec.ts`, done-when label click, pending-queue wait, switch on step 4, Arabic title wait, `data-step-status` on the guide page). No reload, no fixed wait, no retries, no `test.slow()`. Its `expect.poll` and longer timeouts are the same helpers as `workspace.spec.ts`, as the brief asked, not added to get past this task. The privacy check is hollow (R9).
- 2 (two writers): translation insert under `withGuideVersionLock` + existence check; the parallel test passes; stale-version guard fixed (T4). OK.
- 4, 18 (Arabic, units in Arabic): units use Arabic words; but R4, R5, R6, R7.
- 5 (shared helper): `SearchAnswerView` shared with task 12; `GuideText` takes the guide locale in one place. OK.
- 7, 8, 9 (Arabic and numbers): digit folding, marks and ranges handled; the reverse range/minus case is R2.
- 10 (tokens): tokens checked per field; translated fields go through `GuideText`. OK.
- 12 (scope): files outside the brief are the builder-notes list only. OK.
- 17 (lint): R11.
- 19 (Arabic/phone/tablet): both specs run on all three in the GitHub run and passed.
- 21 (real examples): the e2e goal and shop data read like real input. OK.
- 22 (checked links): R3.
- 23 (bending content): none found.
- 24 (small files, no silent errors): R12; the UI catches all show a message in both languages; the AI catches log but are too wide (R8).
- 25 (app's own path): switch uses `/api/translate/guide`, shops use `/api/suppliers`. OK.
- Prompt numbers: `regionContext` holds no numbers and is tested. OK. AI outside transactions: AI calls run before the lock and transaction. OK. Named tables: none used.

## New mistakes to avoid
- A source page can still answer and yet no longer hold the fact: the CIA World Factbook was retired on 4 Feb 2026 and every page now shows a farewell article. Open each source and read that it states the fact; a link check that only sees the page answer misses it. [23]
- Catching a failed AI call and treating it like a bad answer saves the original text as a "translation" and retries every field: when the call itself fails, retry the call once and then fail the job; retry per field only for answers that fail the checks. [23]
- A dash with a space before it and none after it ("at -5°C") is a minus sign, not a range: a range rule that ignores spaces drops real minus signs. [23]
- فدان (feddan, about 4,200 m²) is not an acre: write إيكر for acre in Arabic and never map one to the other. [23]
- Arabic plural messages need two/few/many forms, not only one/other ("عنصران", "11 عنصراً"). [23]
- A browser privacy check where the second person lacks the filter (country, city) passes without proving anything: give the second person the same filter so a leak would show. [23]
- Every new per-user rate-limit key must be deleted in the module's user-data delete hook and checked in the every-table test. [23]

Run usage: model=claude-opus-5-5 tokens_in=~650000 tokens_out=~30000 paid_by="Duet credit" minutes=45

VERDICT: CHANGES REQUIRED
