# Log book: task 27 — content studio, plans and administration

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `content/plans.json` | created | Added the five plans and all limits from the brief | Single validated source of plan limits |
| 2 | `content/plan-texts.en.json` | created | Added English plan names, descriptions and for-whom text | Plan copy in both languages |
| 3 | `content/plan-texts.ar.json` | created | Added Arabic plan names, descriptions and for-whom text | Plan copy in both languages |
| 4 | `db/migrations/0027_studio_plans.sql` | created | Added plan/studio/group/charge/settings tables, columns and indexes | Task data model |
| 5 | `db/migrations/0029_fix_library.sql` | changed | Added the cascade FK from fix_library_versions to fix_library | Fix parent table is created by this later migration |
| 6 | `db/migrations/0064_academy_full_reports.sql` | changed | Kept `piece` in the reports target-type check | 0064 runs after 0027 and would drop the piece target |
| 7 | `src/db/schema/studio.ts` | created | Added Drizzle schema for all new tables | Typed database access |
| 8 | `src/db/schema/index.ts` | changed | Exported the new studio/plan/group tables and types | Schema barrel exports |
| 9 | `src/db/schema/learning.ts` | changed | Added `lesson_contents.outdated_after` | Outdated lesson tracking |
| 10 | `src/db/schema/documents.ts` | changed | Added manufacturer-domain note/added-by/added-at fields | Audit who added a domain and how |
| 11 | `src/db/schema/community.ts` | changed | Added `piece` to report target types | Reader reports on studio pieces |
| 12 | `src/db/seed.ts` | changed | Reads plans and plan texts files; upserts limits on conflict | Seeded plans match content/plans.json |
| 13 | `src/modules/plans/types.ts` | created | Added plan IDs, metrics, schemas and entitlement types | Shared plan contracts |
| 14 | `src/modules/plans/limits.ts` | created | Added strict plans-file loading, plan texts loading, time-zone periods and country zones | Validated catalogue and reset dates |
| 15 | `src/modules/plans/service.ts` | created | Added `consume`, exports and plan service helpers | Shared limit entry point |
| 16 | `src/modules/plans/entitlements.ts` | created | Added own/group entitlement resolution and unknown-plan logging | Per-person and group limits |
| 17 | `src/modules/plans/usage.ts` | created | Added guarded totals, usage report, promise-locked refunds and failed-job sweep | Atomic counts and refunds |
| 18 | `src/modules/plans/groups.ts` | created | Added group create/rename/delete, leave/remove, owner progress and page data | Business/farm/school groups |
| 19 | `src/modules/plans/invites.ts` | created | Added invite creation/hash, preview, join consent, limits and group-full limit error | Secure email-code invitations |
| 20 | `src/modules/plans/listener.ts` | created | Registered the job-failed refund listener | Failed jobs give amounts back |
| 21 | `src/modules/plans/register.ts` | created | Module entry that ensures the listener is registered | Runner integration |
| 22 | `src/modules/plans/user-data.ts` | created | Added plans export/deletion of charges, invites, rate-limit keys and user-targeted audit rows | Account export/deletion completeness |
| 23 | `src/modules/plans/payments.ts` | created | Added the `PaymentProvider` interface and null implementation | No payments yet |
| 24 | `src/modules/plans/page-data.ts` | created | Added plans-page server payload loader | Plans page data |
| 25 | `src/modules/plans/page-data-reexport.ts` | created | Re-exported page data helpers | Compatibility helper |
| 26 | `src/modules/plans/limit-error.ts` | created | Added `limitErrorFromPayload` and `readLimitError` | One limit-error parser for screens |
| 27 | `src/modules/plans/components/LimitNotice.tsx` | created | Added shared warm limit notice with metric/use/reset/plans link | Consistent limit message |
| 28 | `src/modules/plans/components/PlansClient.tsx` | created | Added plans page: own plan/use bars, five cards, payment/price wording | Plans page UI |
| 29 | `src/modules/plans/components/GroupPanel.tsx` | created | Added group owner/member/join UI, invite copy code, confirmations and limit notice | Group UI |
| 30 | `src/modules/plans/components/GroupJoinPanel.tsx` | created | Added preview/consent/join flow and limit-notice handling | Member joining UI |
| 31 | `src/modules/plans/components/format.ts` | created | Added shared locale-safe number/date formatting and post helper | One number style per screen |
| 32 | `src/modules/plans/components/ui-types.ts` | created | Added plan page view types | Shared client types |
| 33 | `src/modules/studio/types.ts` | created | Added studio kinds/statuses/schemas/action schema | Shared studio contracts |
| 34 | `src/modules/studio/service.ts` | created | Added piece creation, start job, detail loading and exports | Studio service boundary |
| 35 | `src/modules/studio/checks.ts` | created | Added studio checks, document-number allowance, critic call/filtering and auto-publish predicate | Automatic checks and risk rules |
| 36 | `src/modules/studio/reviews.ts` | created | Added publish/approve/send-back/hide/show/risk/still-correct and lesson sync | Review actions |
| 37 | `src/modules/studio/review-actions.ts` | created | Added action argument parsing, actor role check and reviewed actions | Authorization and audit |
| 38 | `src/modules/studio/versions.ts` | created | Added version save, edit, restore and comparison | Version history |
| 39 | `src/modules/studio/generation-core.ts` | created | Added job payload schema, brief resolution and draft claim | Generation start and guard |
| 40 | `src/modules/studio/generation-run.ts` | created | Added write/translate/checks/repair/critic generation job | AI generation workflow |
| 41 | `src/modules/studio/generation-persist.ts` | created | Added atomic version save/finish, auto-publish decision and draft failure handling | Safe generation persistence |
| 42 | `src/modules/studio/cost.ts` | created | Added average/rough batch cost estimate and today's budget | Cost before starting |
| 43 | `src/modules/studio/context.ts` | created | Added quoted source-document context loading | Grounding sources as quoted data |
| 44 | `src/modules/studio/prompts.ts` | created | Added write, translate and repair prompts with locale and shared safety line | Prompts for the studio job |
| 45 | `src/modules/studio/jobs.ts` | created | Registered `studio.generate` with the job runner | Background generation |
| 46 | `src/modules/studio/generation.ts` | created | Re-exported studio generation helpers | Public module entry |
| 47 | `src/modules/studio/reader.ts` | created | Added published-piece reader and field listing without private data | Library reader shape |
| 48 | `src/modules/studio/list-pieces.ts` | created | Added paged content-list query with report counts and filters | Content list |
| 49 | `src/modules/studio/reports.ts` | created | Added piece reporting/hiding, looked-at resolution and open-case guard | Reader reports and moderation handoff |
| 50 | `src/modules/studio/lessons.ts` | created | Added admin lesson list with reports, holds and outdated calculation | Lessons tab |
| 51 | `src/modules/studio/lessons-base.ts` | created | Added lesson admin options/types | Lesson admin helpers |
| 52 | `src/modules/studio/lessons-actions.ts` | created | Added transactional lesson approve/still-correct/hide/show actions | Admin lesson actions |
| 53 | `src/modules/studio/fixes-admin.ts` | created | Added admin shared-fix list/detail with reports and cases | Shared fixes tab |
| 54 | `src/modules/studio/fixes-admin-base.ts` | created | Added fix admin types and content parsing | Shared fix admin helpers |
| 55 | `src/modules/studio/fixes-checks.ts` | created | Added editable-field check, privacy/claims/safety checks and diffing | Safe shared-fix editing |
| 56 | `src/modules/studio/fixes-versions.ts` | created | Added fix version save/restore/compare and hide/approve/queue actions | Shared-fix history |
| 57 | `src/modules/studio/components/StudioNewPieceForm.tsx` | created | Added new-piece form, batch list and cost/budget display | Admin content creation UI |
| 58 | `src/modules/studio/components/StudioReviewActions.tsx` | created | Added publish, approve checklist, send-back, hide/show, risk and retry controls | Review screen UI |
| 59 | `src/modules/studio/components/StudioReportButton.tsx` | created | Added report button with `piece` target type | Report studio pieces |
| 60 | `src/modules/studio/components/StudioReportLookedAt.tsx` | created | Added looked-at action button | Resolve a single report |
| 61 | `src/modules/studio/components/LessonRowActions.tsx` | created | Added lesson approve/still-correct/hide controls and moderation link | Lesson list actions |
| 62 | `src/modules/studio/components/FixActions.tsx` | created | Added fix approve/queue/hide controls | Shared fix actions |
| 63 | `src/modules/studio/components/FixEditForm.tsx` | created | Added readable-text-only edit form for shared fixes | Safe fix editing UI |
| 64 | `src/modules/studio/components/VersionRestoreButton.tsx` | created | Added version restore button for pieces and fixes | Restore old version UI |
| 65 | `src/modules/admin/users.ts` | created | Added admin user search, role/plan changes, sharing pause/resume and last-admin lock | Users administration |
| 66 | `src/modules/admin/domains.ts` | created | Added manufacturer-domain normalisation/validation/add/remove and document refresh | Manufacturer domain admin |
| 67 | `src/modules/admin/overview.ts` | created | Added admin hub counts | Administration hub |
| 68 | `src/modules/admin/usage.ts` | created | Added 30-day AI usage report, budget, projects/outcomes/masked values | Usage administration |
| 69 | `src/modules/admin/sources.ts` | created | Added pending web document source list and confirmation | Document source confirmation |
| 70 | `src/modules/admin/ui-types.ts` | created | Added admin view types | Shared admin types |
| 71 | `src/modules/admin/components/AdminUsersClient.tsx` | created | Added user search table and role/plan/sharing controls | Users page UI |
| 72 | `src/modules/admin/components/AdminDomainsClient.tsx` | created | Added add/remove domain forms with confirmation and errors | Domains page UI |
| 73 | `src/modules/admin/components/AdminSourcesClient.tsx` | created | Added source confirmation cards and links | Sources page UI |
| 74 | `src/modules/admin/components/AdminSettingsClient.tsx` | created | Added font selector, preview and auto-publish toggle | Settings page UI |
| 75 | `src/modules/admin/components/UsageCharts.tsx` | created | Added SVG bars with accessible labels and numeric tables below | Usage page UI |
| 76 | `src/modules/settings/service.ts` | created | Added cached default Arabic font and app-setting read/write helpers | Shared settings with cache |
| 77 | `src/modules/moderation/sharing.ts` | created | Added one shared pause/resume sharing function that also creates a missing profile | Task 26 sharing pause reuse |
| 78 | `src/modules/lesson-editor/studio.ts` | created | Added transactional `createLessonForStudio` for new studio lessons | Publish studio lessons into academy |
| 79 | `src/modules/visuals/plan-charges.ts` | created | Added transactional illustration job enqueue and charge | Charge each automatic picture once |
| 80 | `src/app/api/plans/route.ts` | created | Added `GET /api/plans` for signed-in user | Plans page API |
| 81 | `src/app/api/plans/group/route.ts` | created | Added group GET/create/rename/delete routes | Group owner API |
| 82 | `src/app/api/plans/group/leave/route.ts` | created | Added member leave route | Leave group |
| 83 | `src/app/api/plans/group/join/route.ts` | created | Added join-with-code route | Accept invite |
| 84 | `src/app/api/plans/group/join/preview/route.ts` | created | Added invite preview route | Show group and consent before joining |
| 85 | `src/app/api/plans/group/invites/route.ts` | created | Added invite list/create routes | Owner invites |
| 86 | `src/app/api/plans/group/invites/[id]/route.ts` | created | Added invite cancel route | Revoke an invite |
| 87 | `src/app/api/plans/group/members/[id]/route.ts` | created | Added member removal route | Owner removes member |
| 88 | `src/app/api/admin/content/route.ts` | created | Added content list GET and piece creation POST | Content studio API |
| 89 | `src/app/api/admin/content/[id]/route.ts` | created | Added piece detail GET and all review actions | Review/publish API |
| 90 | `src/app/api/admin/content/[id]/reports/[reportId]/route.ts` | created | Added report looked-at route | Resolve single report |
| 91 | `src/app/api/admin/content/cost/route.ts` | created | Added batch cost estimate route | Show cost before starting |
| 92 | `src/app/api/admin/content/lessons/route.ts` | created | Added lesson list route | Lessons tab API |
| 93 | `src/app/api/admin/content/lessons/[id]/route.ts` | created | Added lesson approve/still-correct/hide/show route | Lesson admin API |
| 94 | `src/app/api/admin/content/fixes/route.ts` | created | Added shared-fix list route | Shared fixes tab API |
| 95 | `src/app/api/admin/content/fixes/[id]/route.ts` | created | Added shared-fix detail/edit/action/compare routes | Shared fix admin API |
| 96 | `src/app/api/admin/users/route.ts` | created | Added admin user search route | Users page API |
| 97 | `src/app/api/admin/users/[id]/role/route.ts` | created | Added user role change route | Role administration |
| 98 | `src/app/api/admin/users/[id]/plan/route.ts` | created | Added user plan change route | Plan administration |
| 99 | `src/app/api/admin/users/[id]/sharing/route.ts` | created | Added sharing pause/resume route | Pause sharing |
| 100 | `src/app/api/admin/plans/route.ts` | created | Added plan catalogue and assignment route | Plans administration |
| 101 | `src/app/api/admin/usage/route.ts` | created | Added AI usage report route | Usage page API |
| 102 | `src/app/api/admin/overview/route.ts` | created | Added admin hub overview route | Hub counts API |
| 103 | `src/app/api/admin/settings/route.ts` | created | Added settings GET and transactional audited save | Default font/auto publish settings |
| 104 | `src/app/api/admin/domains/route.ts` | created | Added domain list/add route | Domains API |
| 105 | `src/app/api/admin/domains/[domain]/route.ts` | created | Added domain removal route | Domains API |
| 106 | `src/app/api/admin/sources/route.ts` | created | Added pending document sources route | Sources API |
| 107 | `src/app/api/admin/sources/[id]/route.ts` | created | Added document source confirmation route | Sources API |
| 108 | `src/app/api/reports/route.ts` | changed | Added `piece` target branch and kept `piece` out of moderation cases | Piece reporting |
| 109 | `src/app/[locale]/(app)/plans/page.tsx` | created | Added signed-in plans page | Plans UI |
| 110 | `src/app/[locale]/(app)/admin/page.tsx` | created | Added admin hub cards with role-filtered admin cards and counts | Administration hub |
| 111 | `src/app/[locale]/(app)/admin/content/page.tsx` | created | Added content list tabs, filters, lesson/fix/piece lists and actions | Content list page |
| 112 | `src/app/[locale]/(app)/admin/content/new/page.tsx` | created | Added admin-only new-piece form page | Studio create page |
| 113 | `src/app/[locale]/(app)/admin/content/[id]/page.tsx` | created | Added piece preview, checks, critic, sources, reports, comparison and versions | Review page |
| 114 | `src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx` | created | Added fix detail, report handling, actions, edit form and versions | Shared fix page |
| 115 | `src/app/[locale]/(app)/admin/users/page.tsx` | created | Added admin-only users page | Users page |
| 116 | `src/app/[locale]/(app)/admin/usage/page.tsx` | created | Added admin-only usage page | Usage page |
| 117 | `src/app/[locale]/(app)/admin/domains/page.tsx` | created | Added admin-only domains page | Domains page |
| 118 | `src/app/[locale]/(app)/admin/sources/page.tsx` | created | Added admin-only sources page | Sources page |
| 119 | `src/app/[locale]/(app)/admin/settings/page.tsx` | created | Added admin-only settings page | Settings page |
| 120 | `src/app/[locale]/(app)/library/[slug]/page.tsx` | changed | Renders published studio pieces with trust badge, date, sources and report button | Reader page |
| 121 | `src/app/[locale]/(app)/explore/[slug]/page.tsx` | changed | Added a field-guides section with up to six pieces and show-all link | Discovery of studio guides |
| 122 | `src/app/[locale]/layout.tsx` | changed | Applies cookie/default Arabic font to html data attribute | Effective font for every page |
| 123 | `src/server/jobs.ts` | changed | Added `onJobFailed` listener registry and notifications on every failed-job path | Refund failed jobs |
| 124 | `src/server/jobs-runner.ts` | changed | Sweeps failed-job charges at runner start | Refund after server restart |
| 125 | `src/server/ai/scripted.ts` | changed | Delegates studio generation/translation/critic/repair to `scripted-studio.ts` | Scripted AI readers for studio tests |
| 126 | `src/server/ai/scripted-studio.ts` | created | Added scripted studio readers | Deterministic studio tests |
| 127 | `src/server/ai/scripted-studio-content.ts` | created | Added scripted lesson/general content builders | Deterministic test content |
| 128 | `src/server/ai/scripted-studio-data.ts` | created | Added scripted lesson paragraphs, quiz and planted issue/raw-code sentences | Realistic test content |
| 129 | `src/modules/guides/service.ts` | changed | Charges/refunds guide jobs and resumes failed charge handling | Guide limits |
| 130 | `src/modules/guides/components/GuideSectionClient.tsx` | changed | Uses `readLimitError`/LimitNotice for guide creation | Limit notice on guide section |
| 131 | `src/modules/guides/components/GuideSectionAlerts.tsx` | changed | Displays LimitNotice | Limit notice styling/placement |
| 132 | `src/modules/farm/components/StartFarmGuideButton.tsx` | changed | Uses LimitNotice/readLimitError | Farm guide limit notice |
| 133 | `src/modules/fixes/components/ReusedBadge.tsx` | changed | Uses LimitNotice/readLimitError | Reused-fix limit notice |
| 134 | `src/modules/expert/service.ts` | changed | Charges/refunds expert messages and skips charge/limit for emergency | Expert limits |
| 135 | `src/modules/expert/components/ExpertWorkspace.tsx` | changed | Reads limit error and shows LimitNotice with kept text | Expert limit message |
| 136 | `src/modules/assistant/service.ts` | changed | Charges/refunds assistant messages and exempts emergency/active high-risk | Assistant limits |
| 137 | `src/modules/assistant/components/AssistantPanel.tsx` | changed | Reads limit error and shows LimitNotice | Assistant limit message |
| 138 | `src/modules/manual-search/service.ts` | changed | Replaced old rate limit with plan counter and kept cached results free | Manual-search limits |
| 139 | `src/modules/manual-search/components/ManualSearchPanel.tsx` | changed | Reads limit error and shows LimitNotice | Manual search limit message |
| 140 | `src/modules/manual-search/components/ManualSearchResult.tsx` | changed | Shows LimitNotice for add-manual document limits | Adding documents from search |
| 141 | `src/modules/visuals/service.ts` | changed | Charges illustrations, refunds failures and skips/deletes over-limit auto pictures with note | Illustration limits |
| 142 | `src/modules/visuals/components/VisualsPanel.tsx` | changed | Reads limit error and shows LimitNotice | Illustration limit message |
| 143 | `src/modules/documents/service.ts` | changed | Uses plan document total and storage total, keeps official source refresh | Document/storage limits |
| 144 | `src/modules/documents/components/DocumentCard.tsx` | changed | Shows LimitNotice using plan usage instead of hard-coded 50 | Document limit message |
| 145 | `src/modules/documents/components/AddManualDialog.tsx` | changed | Uses `readLimitError`/LimitNotice and dynamic document limit | Add-manual limit notice |
| 146 | `src/modules/uploads/service.ts` | changed | Checks storage before work and inside upload transaction, deletes refused file, exempts generated images | Storage limits |
| 147 | `src/modules/uploads/http.ts` | changed | Checks declared upload size before reading and passes limit details | Avoid reading oversized upload |
| 148 | `src/modules/uploads/components/UploadButton.tsx` | changed | Shows LimitNotice from upload error payload | Upload limit notice |
| 149 | `src/modules/community/components/ShareForm.tsx` | changed | Shows LimitNotice for video upload storage limits | Share video limit notice |
| 150 | `src/modules/accounts/components/ProfileView.tsx` | changed | Added links to `/plans` and `/admin` for eligible roles | Navigation to new screens |
| 151 | `src/modules/accounts/export-registry.ts` | changed | Added the `plans` user-data area loader | Account export/delete integration |
| 152 | `src/modules/preferences/fonts.ts` | changed | `parseArabicFont` accepts a fallback default argument | Default font setting |
| 153 | `src/modules/lesson-editor/service.ts` | changed | Re-exported `createLessonForStudio` | Public lesson-editor API |
| 154 | `src/modules/moderation/decision.ts` | changed | Uses shared sharing-suspension function | Task 26 sharing pause reuse |
| 155 | `src/modules/community/components/ReportDialog.tsx` | changed | Accepts `piece` reporting target | Piece report UI |
| 156 | `messages/en/plans.json` | created | Added all English plans/limit/group strings including ICU plurals | English plan UI |
| 157 | `messages/ar/plans.json` | created | Added Arabic plans/limit/group strings with two/few/many forms | Arabic plan UI |
| 158 | `messages/en/studio.json` | created | Added English studio/content/review/version/library strings | English studio UI |
| 159 | `messages/ar/studio.json` | created | Added Arabic studio/content/review/version/library strings | Arabic studio UI |
| 160 | `messages/en/admin.json` | created | Added English admin hub/users/usage/domains/sources/settings strings | English admin UI |
| 161 | `messages/ar/admin.json` | created | Added Arabic admin hub/users/usage/domains/sources/settings strings | Arabic admin UI |
| 162 | `messages/en/documents.json` | changed | Reworded document-limit error without free-plan wording | Plan document limit text |
| 163 | `messages/ar/documents.json` | changed | Reworded Arabic document-limit error | Plan document limit text |
| 164 | `messages/en/manualsearch.json` | changed | Removed "all 5" wording from daily search limit messages | Plan search limit text |
| 165 | `messages/ar/manualsearch.json` | changed | Removed "all 5" Arabic wording | Plan search limit text |
| 166 | `tests/unit/plans/service.test.ts` | created | Added concurrency, charge-once, refunds, Amman month, admin/group and totals tests | Plan service coverage |
| 167 | `tests/unit/plans/limits.test.ts` | created | Added plans file validation, texts, Amman/DST periods and time-zone mapping tests | Limits coverage |
| 168 | `tests/unit/plans/job-refunds.test.ts` | created | Added failed/invalid/stale job refund and over-limit tests | Refund coverage |
| 169 | `tests/unit/plans/entry-points.test.ts` | created | Added limit tests for guides, expert/assistant, manual search, visuals, documents and storage | Entry-point coverage |
| 170 | `tests/unit/studio/admin.test.ts` | created | Added last-admin race, plan/sharing/privacy, domains/sources and settings tests | Admin coverage |
| 171 | `tests/unit/studio/lesson-publish.test.ts` | created | Added studio lesson publish/loader-retention tests | Lesson publish coverage |
| 172 | `tests/unit/studio/groups.test.ts` | created | Added invite/privacy/downgrade/leave tests | Group coverage |
| 173 | `tests/unit/studio/publishing.test.ts` | created | Added review races, checklist/trust, auto-publish and critic tests | Studio workflow coverage |
| 174 | `tests/unit/studio/routes.test.ts` | created | Added admin route permission and private-text scan tests | Route privacy coverage |
| 175 | `tests/e2e/admin.spec.ts` | created | Added studio lesson, Arabic limit and group browser journeys | End-to-end coverage |
| 176 | `tests/e2e/admin-helpers.ts` | created | Added admin e2e fixtures, plan file readers, realistic names and sign-in helper | E2E helpers |
| 177 | `tests/unit/db/migrations.test.ts` | changed | Updated migration list/counts and plan seed assertions | New migration/schema checks |
| 178 | `tests/unit/db/schema.test.ts` | changed | Updated schema/index expectations for new tables | New schema checks |
| 179 | `tests/unit/accounts/account-lifecycle.test.ts` | changed | Added plans user-data area, charges/invites/group-rate-limit deletion checks | Account lifecycle checks |
| 180 | `tests/unit/manual-search/service.test.ts` | changed | Uses plan manual-search limit and checks no old rate-limit rows | Updated limit expectation |
| 181 | `tests/unit/documents/service-search.test.ts` | changed | Uses plan document limit instead of hard-coded old limit | Updated limit expectation |

## Deleted files

None. No `.handoff/DELETE.txt` entry is needed.
