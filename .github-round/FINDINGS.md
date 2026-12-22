# Senior tester fix, sanad/26-moderation, round 1

## Summary
Fixed all 10 reported problems: 7 unit-test failures in the tester's edge tests and 3 Arabic browser-test failures. The browser failure was traced to a worker test title that triggered the Arabic boiler safety rule while the English title did not; I corrected that worker test's Arabic title and fixed the product code for every other problem. Full checks (run 2, typecheck, lint, unit tests, build and all browser tests) passed.

## Problems
| # | Fixed? | What was wrong (cause) | What you changed (files) | Evidence (test and its last result) |
|---|---|---|---|---|
| F1 | yes | `normalizeSafetyText` removed zero-width/bidi marks but not U+2060–U+2065 or U+061C, so invisible characters split banned words. | `src/modules/safety/rules.ts` | `tests/unit/senior/26-moderation/quick-rules.edge.test.ts`: passed in quick check run 1; `fix-1.test.ts` covers the shared normaliser. |
| F2 | yes | A `review_request` case stores `quick: {}`; the queue returned all human actions because `allowedActionsForQuick(null)` returned the unrestricted list instead of recomputing the target's safety level. | `src/modules/moderation/queue-view.ts` (recompute fallback quick for post/comment/fix) | `tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts`: passed in quick check run 1; `fix-1.test.ts` covers comment and fix review requests. |
| F3 | yes | `moderatePostDirect` directly updated the post without checking safety when no waiting case existed, allowing a limited `professional_only` post to be published again. | `src/modules/moderation/decision-direct.ts` | `tests/unit/senior/26-moderation/reports-and-queue.edge.test.ts`: passed in quick check run 1; `fix-1.test.ts` covers pending professional-only refusal. |
| F4 | yes | The generic `fix` branch of `/api/reports` inserted a report directly without checking that the fix exists and is `active`, creating orphan reports. | `src/app/api/reports/route.ts` now calls `reportFix` from `src/modules/fixes/service.ts` | `tests/unit/senior/26-moderation/reports-route.edge.test.ts`: passed in quick check run 1. |
| F5 | yes | `QueueEvidence` mixed `Intl.NumberFormat('ar-JO')` (Arabic-Indic) with raw Latin digits in the technical claim and message literals. | `src/modules/moderation/format.ts`, `src/modules/moderation/components/ModerationQueueParts.tsx`, `src/modules/moderation/components/ModerationQueueClient.tsx` | `tests/unit/senior/26-moderation/ui.edge.test.ts`: passed in quick check run 1; `fix-1.test.ts` checks Arabic evidence with report counts too. |
| F6 | yes | `AuthorModerationPanel` rendered the reason box only for `rejected`, `limited` and `waiting`, hiding the reason from an author whose post was `removed`. | `src/modules/moderation/components/AuthorModerationPanel.tsx` | `tests/unit/senior/26-moderation/ui.edge.test.ts`: passed in quick check run 1. |
| F7 | yes | The SQL `to_tsquery` prefilter in the verified-community similar provider used only the article-stripped query token (`خرطوشه`) while `sanad_search_normalize` keeps `ال`, so a definite-article post was dropped before JS scoring. | `src/modules/community/similar-provider.ts` | `tests/unit/senior/26-moderation/verified-community.test.ts`: passed in quick check run 1; `fix-1.test.ts` also checks a bare query against a definite-article post. |
| F8 | yes | Worker browser test data: the Arabic `dangerousTitle` contained `الغلاية` (boiler trigger, `professional_only`) while the English title did not, so the corrected Arabic post stayed waiting instead of publishing. | `tests/e2e/moderation.spec.ts` (worker test title corrected to match the English title; see Wrong tests) | Full check run 2: `npm run e2e`: passed (Arabic phone journey). |
| F9 | yes | Same as F8, tablet browser project. | `tests/e2e/moderation.spec.ts` | Full check run 2: `npm run e2e`: passed (Arabic tablet journey). |
| F10 | yes | Same as F8, desktop browser project. | `tests/e2e/moderation.spec.ts` | Full check run 2: `npm run e2e`: passed (Arabic desktop journey). |

## Wrong tests
- `tests/e2e/moderation.spec.ts` (worker's own test, not a locked senior test): brief section 12 line 710 says "she corrects it and it is published (if the corrected text's own safety level is high, the journey includes Huda publishing it from the queue; check the level with evaluateRules in a unit test first and say which)". The Arabic fixture title `القاطع التفاضلي يفصل عند تشغيل الغلاية والدفاية` triggered the `high_pressure_hydraulics_boilers` `professional_only` rule through `الغلاية`, while the English title `My RCD kept tripping` did not; a `professional_only` post cannot be published even by a reviewer, so the test could not publish the corrected post. I corrected the Arabic worker test title to `القاطع التفاضلي يفصل باستمرار` (matching the English title); the dangerous tip body remains the brief's exact Arabic sentence.

## Needs the review
- Live AI check with `.env` key and web access was not run because this run has no web/key; only `wf-check` is permitted.
- Pre-existing habit notes remain for `src/modules/assistant/context.ts` (1313 lines) and `src/server/ai/scripted.ts` (868 lines), both over the 400-line limit; this run did not change them.

## Tests added
- `tests/unit/senior/26-moderation/fix-1.test.ts`: covers invisible-mark stripping through `normalizeSafetyText`, recomputing queue actions for review-requested comments and fixes, refusing direct publish of a pending professional-only post, Arabic bare-query verified search against a definite-article post, and one-digit-system Arabic queue evidence with report counts.

## Check results
Run 2 (full check, product snapshot 2026-12-22 04:25:04 UTC):
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: passed
- lint warnings compared with main: no new warnings

RESULT: PASSED
