# Report: task 27 — content studio, plans and administration

## Summary

This round adds the five-plan catalogue and per-person usage limits with atomic counters and job refunds, the studio creation/review/publishing workflow with automatic checks, a critic and version history, groups with email-code invitations and consent, and the administrator pages and routes for users, plans, AI use, suppliers, manufacturer domains, document sources, settings and the app-wide default Arabic font. All visible text is in the English and Arabic message files, and the new screens are covered by unit tests and browser tests on phone, tablet and desktop.

## Steps taken

1. **Data and plans.** Added migration `db/migrations/0027_studio_plans.sql` and Drizzle schema `src/db/schema/studio.ts` for usage charges, organizations, members, invites, studio pieces/versions, fix versions and app settings; added `lesson_contents.outdated_after`, manufacturer-domain check fields and the `piece` report target. `src/db/seed.ts` now reads `content/plans.json` and `content/plan-texts.{en,ar}.json` instead of a hard-coded plan list.
2. **Plan catalogue and entitlements.** Added `content/plans.json` with exactly the five owner-selected plans and their limits, strict Zod validation in `src/modules/plans/limits.ts`, time-zone-aware periods (`Asia/Amman` at the year change and a 23-hour DST day tested), own/group entitlement calculation in `src/modules/plans/entitlements.ts`, and the payment provider interface with no implementation in `src/modules/plans/payments.ts`.
3. **Counters, totals and refunds.** `consume` uses one guarded SQL upsert per period, one charge row per job (unique metric/job), returns `limit_reached` with metric, limit, used and restart time, and leaves administrators unlimited. `assertWithinTotal` guards documents, storage and members under the `plan-total:<metric>:<user>` advisory lock. Failed, invalid, stale and post-error jobs refund their charges once through `onJobFailed` and the runner-start sweep; refunds lower the charge's own old period.
4. **Every limit entry point.** Charged guide requests, expert and assistant messages, manual searches, illustrations, the document total and storage; removed the old manual-search rate limit and the 50-document constant; added the shared `LimitNotice` and `readLimitError` to the guide, farm, reused-fix, expert, assistant, manual-search, visuals, uploads, documents, sharing and group screens. Manual pictures skipped at the limit are deleted quietly and noted on the guide, without failing the guide; emergency paths and active high/professional-only assistant chats are never refused or charged.
5. **Plans page and groups.** Added `/plans` and `/api/plans` with own plan, own use bars, restart dates, all five plan cards, price-not-set and no-payment wording, and links from the profile page and limit notice. Added `/api/plans/group/**`: one group per owner, 14-day hashed 10-character invite codes shown once (no email sent), 20 invites/day and 10 join tries/hour, full-group limit notice, consent tick before joining, first-members-by-join-date retention after a downgrade, removal, leave, group deletion, and the owner progress view containing only display name, finished courses and approved practical tasks.
6. **Account data.** Registered the `plans` user-data area exporting own use, charges, group membership and invites without code hashes; deletion removes invites addressed to the deleted email, usage charges, rate-limit keys and audit entries targeting `user:<id>`.
7. **Studio.** Added the admin-only new-piece form and batch list with expected cost from `ai_calls` (rough estimate when fewer than three pieces), draft/checking/review/published/returned/hidden states, write/translate/repair/critic jobs outside transactions, automatic checks, risk raising only, low-risk automatic publishing behind the off-by-default setting, human publish/approve-with-five-checks/send-back/hide/show/still-correct actions, versions with comparison and restore, and lesson publication through `createLessonForStudio` or draft saving through `saveLessonDraft` for replacements.
8. **Content list, reader and studio reports.** Added reviewer/admin content tabs for waiting pieces, all pieces, lessons (reported/outdated) and shared fixes with readable-field-only editing, checks, versions, hide/approve/queue actions, outdated computation in SQL and mark-still-correct dates. Published pieces are readable at `/library/[slug]` and listed up to six per field on `/explore/[slug]`, with on-page reporting; three distinct reporters hide a published piece until a reviewer looks. Lesson/fix reports with an open moderation case link to `/moderation` instead of deciding locally.
9. **Administration.** Added the admin hub and pages/routes for users (search, role, plan, pause/resume sharing with the shared moderation function, last-admin protection), usage (30-day SVG bars and tables below, budget, project states/outcomes, masked counts), suppliers/price notes link, manufacturer domains (normalised/punycode, broad/public/shared suffix rejection, note required, document source refresh), document sources, settings (default Arabic font and automatic low-risk publishing, both audited in the same transaction) and the profile/layout default-font wiring.
10. **Tests and continuation fixes.** Added unit tests for plans/counters/refunds/limits/groups/admin/studio and `tests/e2e/admin.spec.ts` for the lesson studio flow (English/Arabic, desktop/phone) and the Arabic limit flow (desktop/tablet/phone) and the group invite/join/leave flow (English/Arabic, desktop/phone). In this continuation I also made group-full joins return a `limit_reached` notice, made group join/invite screens use `readLimitError`, deleted skipped auto-planned visual rows, removed account-targeted audit rows on deletion, blocked local report resolution when a moderation case is open, and wrapped settings/lesson approvals and still-correct updates with their audit rows in one transaction.

## Files changed outside the "Files" list (worked on because the brief requires them)

- `db/migrations/0029_fix_library.sql` — added the delayed cascade foreign key for `fix_library_versions` (0029 creates `fix_library`, after 0027).
- `db/migrations/0064_academy_full_reports.sql` — kept the `piece` report target allowed after the later 0029 migration drops/recreates the reports check constraint.
- Limit hooks in existing services the brief's section 5 names: `src/modules/guides/service.ts`, `src/modules/expert/service.ts`, `src/modules/assistant/service.ts`, `src/modules/manual-search/service.ts`, `src/modules/visuals/service.ts`, `src/modules/documents/service.ts`, `src/modules/uploads/service.ts`, `src/modules/uploads/http.ts`.
- Client screens the brief's section 6 names: `src/modules/guides/components/GuideSectionClient.tsx`, `GuideSectionAlerts.tsx`, `src/modules/farm/components/StartFarmGuideButton.tsx`, `src/modules/fixes/components/ReusedBadge.tsx`, `src/modules/expert/components/ExpertWorkspace.tsx`, `src/modules/assistant/components/AssistantPanel.tsx`, `src/modules/manual-search/components/ManualSearchPanel.tsx`, `ManualSearchResult.tsx`, `src/modules/visuals/components/VisualsPanel.tsx`, `src/modules/uploads/components/UploadButton.tsx`, `src/modules/documents/components/DocumentCard.tsx`, `AddManualDialog.tsx`, `src/modules/community/components/ShareForm.tsx`.
- Other shared wiring: `src/server/jobs.ts` (`onJobFailed`), `src/server/jobs-runner.ts` (sweep at start), `src/modules/lesson-editor/service.ts` (re-export), `src/modules/moderation/decision.ts` (shared sharing suspension function), `src/modules/accounts/export-registry.ts` (plans area), `src/modules/accounts/components/ProfileView.tsx` (plans/admin links), `src/modules/preferences/fonts.ts` (default argument), `src/app/[locale]/layout.tsx` (default font), `src/modules/community/components/ReportDialog.tsx` (`piece` target type), `src/server/ai/scripted.ts` (delegates to `scripted-studio.ts`), `src/app/[locale]/(app)/explore/[slug]/page.tsx` and `src/app/[locale]/(app)/library/[slug]/page.tsx`.

## Keys added to message files (beyond the skeleton)

- `studio.list.{apply,previous,next,page}`
- `studio.form.{objectivesRange,batchFull,sourcesMax,required,noDocuments,addToList,submit,startOver}`
- `studio.review.{noReports,reportReason,reportDate,backToList,returnedReason,saveNote}`
- `studio.versions.{compareTitle,previousVersion,thisVersion,noChanges}`
- `studio.lessons.{languageEn,languageAr,markStillCorrect,hide,show,outdated}`
- `studio.fixes.{edit,save,reportCount}`
- `admin.hub.open`
- `admin.users.{name,email,actions,planSaved,roleSaved,sharingPausedSaved,sharingResumed,noSharingPause,changePlan,error,reasonRequired,days}`
- `admin.usage.{projectsTotal,outcomeHanded,budgetLeft}`
- `admin.domains.{noteRequired,listTitle}`
- `admin.sources.{document,manufacturer}`
- `admin.settings.{fontSaved,autoPublishSaved,error}`

All keys exist in both `messages/en` and `messages/ar`; no skeleton key was renamed or removed. Existing `documents.json` and `manualsearch.json` wording was updated in both languages as listed in the content brief.

## Checks

Checks were run with `wf-check` only (the single permitted command for this run). Final run 3 result (product as at 2026-12-22 16:53:10 UTC):

- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found
- `RESULT: PASSED`

(The habit notes in run 3 only report pre-existing over-400/600-line files that grew within the allowed limit; no new habit failure remains.)

## Unfinished, uncertain or different from the brief

- Global search does not search studio pieces yet (it still searches lessons, documents, projects, records and fixes). This was stated in the brief's section 11 for the final review.
- Live AI calls were not run by this worker (the scripted provider is used under tests); the review/supervisor can run live checks with a key.
- `lesson_contents` has no separate `published_at` column, so the default 12-month outdated date uses `created_at` when `outdated_after` is null.
- The two later-migration edits (`0029_fix_library.sql`, `0064_academy_full_reports.sql`) are necessary because migrations run in filename order and 0029 creates `fix_library`; they are listed above and in the logbook.
- No review round was attached to this continuation attempt; there are no review-required changes to answer.
