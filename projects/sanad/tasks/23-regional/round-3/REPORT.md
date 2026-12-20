# Report: 23-regional, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 23-regional, round 2

## Result in one sentence

The Opus fix (4806dd4) does all twelve required changes of round 1 correctly, each with a test that proves it, splits the large files without changing behaviour or exported names, and passed the full checks (every browser test on phone, tablet and desktop, and the habit checks) when merged with main, so the task is approved.

Notes on this review:
- Lean re-review (the owner's cost rule): I read round 1's review, the diff 221796d..4806dd4 (with rename and move detection) and the check results; not the whole project or brief.
- The tested commit: GitHub run 50580013591 ran on `2c80137` = merge of `9435eee` with main `8c92488` plus a temporary workflow file. `9435eee` has the same tree as `4806dd4` (`git diff 9435eee 4806dd4` is empty), so the run tested exactly this fix.
- Task 21 was merged into main after that run; merging main into this work now conflicts in two test lines only (the table count in `tests/unit/db/schema.test.ts` and the migration list in `tests/unit/db/migrations.test.ts`). That is for the merge step and is not counted against this round.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Full checks of the fix merged with main (8c92488), all browser tests | read the log of GitHub run 50580013591 (`gh run view --log`) | habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed; typecheck passed; lint passed; unit tests passed; build passed; `npm run e2e` passed (phone, tablet, desktop). `RESULT: PASSED`. Fixer's count: 2,196 unit tests passed, 0 failed (before: 2,191 passed, 2 failed); the 5 more passing = the 2 fixed fix-a2 tests + 3 new tests, which matches the diff. |
| Same tree as tested | `git diff 9435eee 4806dd4`; `git diff 78fc34d 2c80137 --stat` | empty; the temporary commit only adds `.github/workflows/e2e-temp.yml` |
| Moved code kept whole (R12) | sorted multiset of removed vs added lines over `src/` | every removed line is back in a new file except: imports, `function` -> `export function`, `isOwnNote` turned into the shared `isOwnPriceNote`, the shopping-list labels passed as arguments, the clipboard copy moved into `copyText` (now logs the clipboard error before the fallback), the old range regex (R2), the `فدان`/`افدنة` -> acre aliases (R5) and the old blanket per-field catch (R8). No other logic changed. |
| No AI call in a transaction | read `translate.ts` | `translateGuideContentWithAi` runs before `withGuideVersionLock` / `db.transaction`; unchanged |
| No silent catch added | read every `catch` in the new and moved files | UI catches show a message in both languages or fall back to an empty payload that leads to the error message; server catches log (`logEvent`) and rethrow or return null as before |
| Browser tests | `git diff` of `tests/e2e` | no reload, no fixed wait, no retries, no `test.slow`, nothing skipped; no test deleted or weakened (only the source facts that are the content under test changed) |
| Not rerun here | - | I did not rerun unit tests locally: the GitHub run already ran every check on the exact tree, and nothing in the diff contradicts it. Live translation with a real key: not run, as in round 1 (no key on this machine); not a "Done when" item this round's required changes touch. |

## Required changes of round 1, one by one

- **R1 (merge main):** the fix was checked on the work merged with main 8c92488 (word matcher, habit checks); all checks passed there. Done.
- **R2 (minus sign):** `translation-checks.ts` lines 91-96 now use exactly the two-step rule (dash touching a number or unit, or spaces on both sides = range; " -5" stays a minus). Both fix-a2 tests pass; new asserts `'Set 10 - 12 bar'` -> `['10','12']` and `'Between -5 and -10 °C'` -> `['-10','-5']` added. Done.
- **R3 (Jordan source):** `jo.json` now C, F, G; note says C (and A) are most common and F, G also used; source WorldStandards Jordan page, checked on 2026-12-20, certainty "reported", 230 V / 50 Hz unchanged. Both unit tests and the e2e link locator updated to the new facts (not weakened). The plug-list change is stated in the fix commit message, so the owner can see it. Done.
- **R4 (Arabic electricity note):** `notesAr` added to both packs (natural Arabic, same meaning as the English); new unit test checks every pack has an Arabic note; the e2e Arabic region page checks "انظر إلى المقبس الفعلي". Done.
- **R5 (فدان is not acre):** `areaAcre` is "إيكر"; the `فدان` and `افدنة` aliases are gone from `src/lib/unit-defs.ts` (إيكر/أكر still map to acre); tests check the Arabic imperial dunum shows إيكر and not فدان, and "5 فدان" is not converted. Done.
- **R6 (Arabic counts):** both messages have =0/one/two/few/many/other forms exactly as asked; `tests/unit/regions/arabic-plurals.test.ts` renders them with next-intl's own formatter (use-intl) and checks عنصران, "3 عناصر", "11 عنصراً", "100 عنصر لا", جزءان, "3 أجزاء", "11 جزءاً". Done.
- **R7 (licensing Arabic):** `workAr` and `ruleAr` changed in both packs to the given natural wording ("الجهة المحلية المختصة", "أعمال الكهرباء والغاز والآبار والأعمال الإنشائية"). Done.
- **R8 (AI outage):** `translate-ai.ts`: a failed group call is retried once and a second failure is not caught, so the job fails and nothing is saved; the per-field retry now only runs for missing or failed answers, and rethrows `budget_reached` / `ai_unavailable`. New test: an AI that always throws `ai_unavailable` makes `translateGuide` reject, leaves no Arabic guide row, keeps `active_guide_id`, and calls `generate` at most twice. Done.
- **R9 (privacy browser test):** the second person gets JO / عمّان / JOD through `/api/profile` with the origin header; the test expects `suppliers-list-section` visible and not containing the pending shop. Now a leak would show. Done.
- **R10 (account deletion):** `user-data.ts` has a `deleteFiles` hook deleting the three hashed regional rate-limit keys; the every-table test seeds a shop added by the user, a price note, a shop search, a region report and the three rate-limit rows (`tests/unit/accounts/regional-seed.ts`), and checks none of the three keys is left anywhere. Done.
- **R11 (lint):** unused `SavedEnv` import removed; lint passed. Done.
- **R12 (file sizes):** split as asked (translate -> translate-ai / translate-job / translate-shared / guide-switch; data -> data-shared / suppliers / prices; units -> unit-defs / unit-parse; translation-checks -> translation-fields; region page -> RegionStatementMeta / RegionElectricitySection / RegionNotesSections / GuideLanguageLabel; SuppliersPanel -> SupplierSearchPanel / SupplierAddForm; GuideMaterialsPanel -> MaterialPriceCell / MaterialPriceTotal / material-prices / shopping-list; scripted -> scripted-regions). Old names still exported (re-exports from `translate.ts`, `service.ts`, `GuideMaterialsPanel.tsx`); habit checks pass. Done.

Content (English and Arabic): the new and changed texts are accurate to the source, clear and natural; the Arabic says the same as the English. Plug type letters (C, A, F, G) in the Arabic note are names, not units, and are usual in Arabic. The source link was opened and read by round 1's reviewer today (20 Dec 2026) and states 230 V, 50 Hz, C/A most common, F and G also used.

## Reviewer fixes

None.

Reviewer fix commit: none

## Required changes

None.

## Suggestions

- Formatting only (lint passes): `src/modules/regions/material-prices.ts` has `... - notesInCurrency.length;  return {` on one line, and `MaterialPriceTotal.tsx` returns its JSX without indentation; `RegionElectricitySection.tsx` keeps a needless `const pageLocale = locale`. Tidy in a later task that touches these files.
- `tests/unit/regions/arabic-plurals.test.ts` imports `use-intl/core`, which the app gets only through `next-intl` (same version). Works today; if `next-intl` ever stops bringing it, add `use-intl` as a dev dependency.
- Round 1's suggestions still stand (Arabic authority names, task 19's hydraulics units also map فدان to acre — for the final review, test plumbing in `requestGuideTranslation`, `maxOutputTokens` per group, local-term wording).

Run usage: model=claude-opus-5-5 tokens_in=~120000 tokens_out=~8000 paid_by="Duet credit" minutes=6

VERDICT: APPROVED
