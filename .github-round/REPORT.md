# Report (task 26-moderation)

## Summary

Moderation and verified community knowledge are implemented end to end: posts, edits and comments go through the `community.moderate` job (quick rules first, then the AI check) before others see them; reports open holds and a reviewer queue; reviewers can decide cases, suspend sharing and verify exact project versions; and verified solutions appear as their own community source in similar solutions, guide prompts and assistant context. The earlier run of this round had already written most files; this run audited them against the brief, finished the missing hand-off files, and tightened several edge cases before passing `wf-check`.

## Steps

1. **Checked the existing product state against the brief.**
   - Read the full `.handoff/PROMPT.md` (906 lines), the content brief, the migration/schema, moderation modules, routes, UI components, messages, policy content and unit tests.
   - Confirmed the previous run had already created the moderation module, migration, routes, pages, messages/policy content, fixtures, unit tests and browser spec.
   - Ran `wf-check` on the inherited state: **run 1 passed** typecheck, lint, unit tests, build, habit checks and lint-warning comparison.

2. **Finished and tightened the implementation.**
   - Added the computed `score` to verified community similar-provider results (`src/modules/community/similar-provider.ts`), so callers/tests see the documented `0.55 + 0.45 × share + 0.1 × product match` score capped at 1.
   - Tightened author edits (`src/modules/moderation/edit.ts`): video edits now enforce the same 10–1000 character description rule as creating; tip/progress bodies cannot be emptied; editing a title no longer adds a new `title` key to a snapshot that did not have one.
   - Made the moderation AI result handling safe for fake/invalid providers (`src/modules/moderation/job-ai.ts`): an invalid result becomes `ai_unavailable` with an `invalid_result` error instead of being stored as valid AI evidence.
   - Moved the user-controlled title inside the untrusted-text markers in the moderation prompt (`src/modules/moderation/prompts.ts`).
   - Made duplicate unverify taps idempotent and guarded (`src/modules/moderation/verify.ts`).
   - Added post body text to recent-text duplicate detection (`src/modules/moderation/db.ts`).
   - Updated Arabic plural strings for report counts and suspension days so one/two branches show the number itself (`messages/ar/moderation.json`), matching R71/the content brief.
   - Replaced the raw AI error code shown in queue evidence with the translated `reasons.ai_unavailable` message (`src/modules/moderation/components/ModerationQueueParts.tsx`).

3. **Wrote the required hand-off files.**
   - `.handoff/REPORT.md`, `.handoff/LOGBOOK.md` and `.handoff/MISTAKES-CHECK.md`.
   - No files were deleted or renamed, so no `.handoff/DELETE.txt` was needed.

## Keys added (moderation messages, both languages)

`messages/en/moderation.json` and `messages/ar/moderation.json` keep every skeleton key and add these keys the code needed:

- `author.saveEdit`
- `queue.typeFilterLabel`
- `queue.reasonFilterLabel`
- `queue.loading`
- `queue.commentOn`

`messages/{en,ar}/community.json` only add `report.reasons.copyright`; the values delegated to the content lane were left for Gemini to reword.

## Files changed outside the brief's "Files" list (builder notes section 15 and needed extras)

- Migration/schema: `db/migrations/0026_moderation.sql`, `src/db/schema/community.ts`, `src/db/schema/moderation.ts` (new split file re-exported from `src/db/schema/index.ts`), `src/db/schema/index.ts`.
- Community integration: `src/modules/community/{hooks,jobs,feed,comments,post-create,types,http-posts,http,schemas,service,user-data,post-read,post-extra,view-helpers,video,search-provider,similar-provider,reports}.ts`; components `ShareForm.tsx`, `CommentSection.tsx`, `CommentItem.tsx`, `PostCard.tsx`, `PostContent.tsx`, `share-form-utils.ts`; new `PATCH` exports in `src/app/api/community/posts/[id]/route.ts` and `src/app/api/community/comments/[id]/route.ts`; `src/app/api/community/rules/accept/route.ts`; `src/app/api/moderation/requests/route.ts`; `src/app/api/moderation/notices/[id]/seen/route.ts`; `src/app/api/admin/moderation/**`; `src/app/api/reports/route.ts`; plus the legacy lesson/fix report routes `src/app/api/lessons/[id]/report/route.ts` and `src/app/api/fixes/[id]/report/route.ts` so reports there also call `afterReport` once.
- Pages/headers: `src/app/[locale]/(app)/moderation/page.tsx`, `src/app/[locale]/(app)/community/rules/page.tsx`, `src/app/[locale]/(app)/community/page.tsx`, `src/app/[locale]/(app)/community/[id]/page.tsx`, `src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx` (held notice), `src/app/[locale]/(app)/fixes/[id]/page.tsx` and `src/modules/fixes/held.ts` (held fix notice).
- Search/records/assistant/fixes/academy: `src/modules/search/providers/lessons.ts` (exclude held lessons), `src/modules/records/{similar,prompts,types,service,export}.ts`, `src/modules/records/components/RecordClient.tsx`, `src/modules/assistant/context.ts`, `src/modules/academy/service-approval.ts`, `src/modules/projects/components/SimilarPanel.tsx`, `src/server/ai/scripted.ts`.
- Extra moderation helper files split out of the named moderation files to keep each under 400 lines (M24): `banned-words.ts`, `policy-content.ts`, `db.ts`, `job-support.ts`, `job.ts`, `job-ai.ts`, `register.ts`, `edit.ts`, `author.ts`, `reports.ts`, `verify.ts`, `verify-hash.ts`, `decision.ts`, `decision-targets.ts`, `decision-direct.ts`, `queue.ts`, `queue-view.ts`, `queue-target.ts`, `http.ts`, `format.ts`.
- Content/messages: `content/safety/community-policy.{en,ar}.json`, `messages/{en,ar}/moderation.json`, `messages/{en,ar}/community.json`.
- Tests/fixtures: `tests/fixtures/ai/moderation.{check,cases}.json`, `tests/unit/moderation/*` (7 files), `tests/e2e/moderation.spec.ts`, `tests/e2e/moderation-seed.ts`, `tests/unit/db/{migrations,schema}.test.ts`, `tests/unit/accounts/account-lifecycle.test.ts`.

## Task 25 tests changed on purpose (section 13)

- `tests/e2e/community.spec.ts`: accepts the rules prompt and uses a goal text that mentions the water heater so the post waits for a person; the admin publish step still exercises task 25's publish path. The comment uses realistic measurement text and is checked after the moderation job publishes it.
- `tests/unit/community/helpers.ts`: `seedProfile` sets the current rules acceptance/version so existing fixtures start eligible to post.
- `tests/unit/community/routes-privacy.test.ts`: accepts rules before creating a post.
- `tests/unit/community/account-delete.test.ts`: accepts rules before creating content and also asserts the new `community-edit:<userId>` rate-limit key is deleted.
- `tests/unit/community/share-privacy.test.ts`: rules acceptance setup / expectations for the new rules gate.
- `tests/unit/senior/25-community/route-access.test.ts`: uses a separate admin account for publishing because own posts can no longer be self-approved.
- `tests/unit/senior/25-community/share-privacy.test.ts`: sets accepted rules in its setup.

## Browser journey notes

- `tests/e2e/moderation.spec.ts` runs the full journey in English and Arabic: rules acceptance, dangerous RCD/isolator tip rejected with reason and AI suggestion, correction, publication, three reports hiding the thread, reviewer dismissal, verification of Rana's project post, and Omar's new project showing the verified community match/label/badge.
- The corrected tips in both languages are below high risk: `tests/unit/moderation/policy.test.ts` asserts `evaluateRules` gives `low` or `caution` (with the `electrician`/`كهربائي` triggers giving `caution`) and not `high`/`professional_only`, so the job publishes the corrected post without a reviewer step.

## Checks

Command run (the only command allowed in this run):

```
wf-check
```

Last run (run 2) result lines:

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/assistant/context.ts:1: grew from 1244 to 1313 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: src/server/ai/scripted.ts:1: grew from 835 to 868 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- lint warnings compared with main: no new warnings

RESULT: PASSED
```

No failure remains in the automatic checks. (Run 1, before the edge-case edits, also passed with the same result lines.)

### Checks not run

- `npm run e2e` (phone, tablet and desktop browser specs in both languages): not run because this run permits only the single `wf-check` command, whose checks here were install, habit checks, typecheck, lint, lint-warning comparison, unit tests and build; `wf-check` did not include the Playwright suite. The browser spec was read and checked by hand against the real screen/gate flow, but must be executed by the supervisor.
- Live AI check with `.env` key (five short posts, two subtly dangerous): not run because this environment either has no usable key or cannot call the web, and only `wf-check` is permitted.

## Anything unfinished, uncertain or different from the brief

- No review was attached to this run (the previous attempt merely stopped before writing the hand-off files).
- The split of moderation logic into small helper files under `src/modules/moderation/` was kept for M24 file-size hygiene; the named public files (`service.ts`, `types.ts`, `prompts.ts`, `policy.ts`) still exist and export the public contracts.
- `src/db/schema/moderation.ts` holds the two new tables and re-exports through `@/db/schema`; `src/db/schema/community.ts` holds the new columns/types, as required.
- `src/modules/fixes/held.ts` and fix-page notice were added so held fixes show `moderation.heldNotice.fix`; the fix library queries already filtered `status = 'active'`.
- Browser test execution and the live AI check remain for the supervisor because of the run's command/web limits.
