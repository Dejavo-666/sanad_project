# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `6c10fd0`

## Files changed by this task so far

```
 projects/sanad/product/content/plan-texts.ar.json                           |  30 ++
 projects/sanad/product/content/plan-texts.en.json                           |  30 ++
 projects/sanad/product/content/plans.json                                   |  75 +++++
 projects/sanad/product/db/migrations/0027_studio_plans.sql                  | 130 +++++++++
 projects/sanad/product/db/migrations/0066_studio_plans_links.sql            |  14 +
 projects/sanad/product/messages/ar/admin.json                               | 158 +++++++++++
 projects/sanad/product/messages/ar/documents.json                           |   5 +-
 projects/sanad/product/messages/ar/manualsearch.json                        |   4 +-
 projects/sanad/product/messages/ar/plans.json                               | 122 +++++++++
 projects/sanad/product/messages/ar/studio.json                              | 270 ++++++++++++++++++
 projects/sanad/product/messages/en/admin.json                               | 158 +++++++++++
 projects/sanad/product/messages/en/documents.json                           |   5 +-
 projects/sanad/product/messages/en/manualsearch.json                        |   4 +-
 projects/sanad/product/messages/en/plans.json                               | 122 +++++++++
 projects/sanad/product/messages/en/studio.json                              | 270 ++++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx   | 394 ++++++++++++++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx    | 166 +++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx    |  71 +++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx        | 369 +++++++++++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/domains/page.tsx        |  30 ++
 projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx                |  90 ++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx       |  34 +++
 projects/sanad/product/src/app/[locale]/(app)/admin/sources/page.tsx        |  30 ++
 projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx          |  34 +++
 projects/sanad/product/src/app/[locale]/(app)/admin/users/page.tsx          |  45 +++
 projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx          |   3 +
 projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx               |   1 +
 projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx       |  36 ++-
 projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx       |  67 +++++
 projects/sanad/product/src/app/[locale]/(app)/library/page.tsx              |  53 ++++
 projects/sanad/product/src/app/[locale]/(app)/plans/page.tsx                |  24 ++
 projects/sanad/product/src/app/[locale]/layout.tsx                          |   3 +
 .../product/src/app/api/admin/content/[id]/reports/[reportId]/route.ts      |  18 ++
 projects/sanad/product/src/app/api/admin/content/[id]/route.ts              | 109 ++++++++
 projects/sanad/product/src/app/api/admin/content/cost/route.ts              |  15 +
 projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts        |  79 ++++++
 projects/sanad/product/src/app/api/admin/content/fixes/route.ts             |  27 ++
 projects/sanad/product/src/app/api/admin/content/lessons/[id]/route.ts      |  43 +++
 projects/sanad/product/src/app/api/admin/content/lessons/route.ts           |  26 ++
 projects/sanad/product/src/app/api/admin/content/route.ts                   |  64 +++++
 projects/sanad/product/src/app/api/admin/domains/[domain]/route.ts          |  13 +
 projects/sanad/product/src/app/api/admin/domains/route.ts                   |  30 ++
 projects/sanad/product/src/app/api/admin/overview/route.ts                  |   9 +
 projects/sanad/product/src/app/api/admin/plans/route.ts                     |  41 +++
 projects/sanad/product/src/app/api/admin/settings/route.ts                  |  83 ++++++
 projects/sanad/product/src/app/api/admin/sources/[id]/route.ts              |  13 +
 projects/sanad/product/src/app/api/admin/sources/route.ts                   |  10 +
 projects/sanad/product/src/app/api/admin/usage/route.ts                     |   9 +
 projects/sanad/product/src/app/api/admin/users/[id]/plan/route.ts           |  17 ++
 projects/sanad/product/src/app/api/admin/users/[id]/role/route.ts           |  16 ++
 projects/sanad/product/src/app/api/admin/users/[id]/sharing/route.ts        |  34 +++
 projects/sanad/product/src/app/api/admin/users/route.ts                     |  19 ++
 projects/sanad/product/src/app/api/plans/group/invites/[id]/route.ts        |  13 +
 projects/sanad/product/src/app/api/plans/group/invites/route.ts             |  21 ++
 projects/sanad/product/src/app/api/plans/group/join/preview/route.ts        |  16 ++
 projects/sanad/product/src/app/api/plans/group/join/route.ts                |  23 ++
 projects/sanad/product/src/app/api/plans/group/leave/route.ts               |  10 +
 projects/sanad/product/src/app/api/plans/group/members/[id]/route.ts        |  13 +
 projects/sanad/product/src/app/api/plans/group/route.ts                     |  40 +++
 projects/sanad/product/src/app/api/plans/route.ts                           |   9 +
 projects/sanad/product/src/app/api/reports/route.ts                         |  10 +-
 projects/sanad/product/src/db/schema/community.ts                           |   8 +-
 projects/sanad/product/src/db/schema/documents.ts                           |   5 +
 projects/sanad/product/src/db/schema/index.ts                               |  18 ++
 projects/sanad/product/src/db/schema/learning.ts                            |   2 +
 projects/sanad/product/src/db/schema/studio.ts                              | 225 +++++++++++++++
 projects/sanad/product/src/db/seed.ts                                       |  64 ++---
 projects/sanad/product/src/i18n/request.ts                                  |   3 +-
 projects/sanad/product/src/i18n/time-zone.ts                                |   3 +
 projects/sanad/product/src/modules/academy/content-check-lesson.ts          |   4 +-
 projects/sanad/product/src/modules/academy/content-check-syllabus.ts        |  32 ++-
 projects/sanad/product/src/modules/academy/types.ts                         |   2 +-
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |  29 ++
 projects/sanad/product/src/modules/accounts/export-registry.ts              |   2 +
 projects/sanad/product/src/modules/admin/components/AdminDomainsClient.tsx  | 152 +++++++++++
 projects/sanad/product/src/modules/admin/components/AdminSettingsClient.tsx | 102 +++++++
 projects/sanad/product/src/modules/admin/components/AdminSourcesClient.tsx  |  85 ++++++
 projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx    | 308 +++++++++++++++++++++
 projects/sanad/product/src/modules/admin/components/UsageCharts.tsx         | 173 ++++++++++++
 projects/sanad/product/src/modules/admin/domains.ts                         | 224 +++++++++++++++
 projects/sanad/product/src/modules/admin/overview.ts                        |  60 ++++
 projects/sanad/product/src/modules/admin/sources.ts                         | 113 ++++++++
 projects/sanad/product/src/modules/admin/ui-types.ts                        |  38 +++
 projects/sanad/product/src/modules/admin/usage.ts                           | 184 +++++++++++++
 projects/sanad/product/src/modules/admin/users.ts                           | 315 +++++++++++++++++++++
 projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx  |  17 ++
 projects/sanad/product/src/modules/assistant/service.ts                     | 229 ++++++++--------
 projects/sanad/product/src/modules/community/components/ReportDialog.tsx    |   2 +-
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       |  62 +++--
 projects/sanad/product/src/modules/community/components/share-video.ts      |  43 +++
 projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx |  22 +-
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |  56 +++-
 projects/sanad/product/src/modules/documents/service.ts                     | 269 +++++++++++-------
 projects/sanad/product/src/modules/documents/types.ts                       |   2 +-
 projects/sanad/product/src/modules/documents/user-data.ts                   |   8 +-
 projects/sanad/product/src/modules/expert/components/ExpertEmergency.tsx    |  45 +++
 projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx    |  34 +++
 projects/sanad/product/src/modules/expert/emergency.ts                      |  51 ++++
 projects/sanad/product/src/modules/expert/http.ts                           |  39 +--
 projects/sanad/product/src/modules/expert/service.ts                        |  98 ++++---
 projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx |  18 ++
 projects/sanad/product/src/modules/fixes/components/ReusedBadge.tsx         |  14 +
 projects/sanad/product/src/modules/guides/components/GuideSectionAlerts.tsx |  61 +++++
 projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx |  55 ++--
 projects/sanad/product/src/modules/guides/components/slots/GuideNotice.tsx  |  14 +-
 projects/sanad/product/src/modules/guides/service.ts                        |  35 ++-
 projects/sanad/product/src/modules/lesson-editor/service.ts                 |   6 +
 projects/sanad/product/src/modules/lesson-editor/studio.ts                  | 194 +++++++++++++
 .../product/src/modules/manual-search/components/ManualSearchPanel.tsx      |  17 ++
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     |  16 ++
 projects/sanad/product/src/modules/manual-search/service.ts                 |  12 +-
 projects/sanad/product/src/modules/manual-search/types.ts                   |   1 -
 projects/sanad/product/src/modules/moderation/decision.ts                   |   7 +-
 projects/sanad/product/src/modules/moderation/service.ts                    |   6 +
 projects/sanad/product/src/modules/moderation/sharing.ts                    |  78 ++++++
 projects/sanad/product/src/modules/plans/components/GroupJoinPanel.tsx      | 138 ++++++++++
 projects/sanad/product/src/modules/plans/components/GroupPanel.tsx          | 391 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/plans/components/LimitNotice.tsx         |  83 ++++++
 projects/sanad/product/src/modules/plans/components/PlansClient.tsx         | 187 +++++++++++++
 projects/sanad/product/src/modules/plans/components/format.ts               |  93 +++++++
 projects/sanad/product/src/modules/plans/components/ui-types.ts             |  43 +++
 projects/sanad/product/src/modules/plans/entitlements.ts                    | 171 ++++++++++++
 projects/sanad/product/src/modules/plans/groups.ts                          | 388 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/plans/invites.ts                         | 336 +++++++++++++++++++++++
 projects/sanad/product/src/modules/plans/limit-error.ts                     |  65 +++++
 projects/sanad/product/src/modules/plans/limits.ts                          | 300 ++++++++++++++++++++
 projects/sanad/product/src/modules/plans/listener.ts                        |  18 ++
 projects/sanad/product/src/modules/plans/page-data-reexport.ts              |   4 +
 projects/sanad/product/src/modules/plans/page-data.ts                       |  45 +++
 projects/sanad/product/src/modules/plans/payments.ts                        |  37 +++
 projects/sanad/product/src/modules/plans/register.ts                        |   8 +
 projects/sanad/product/src/modules/plans/service.ts                         | 253 +++++++++++++++++
 projects/sanad/product/src/modules/plans/types.ts                           | 156 +++++++++++
 projects/sanad/product/src/modules/plans/usage.ts                           | 311 +++++++++++++++++++++
 projects/sanad/product/src/modules/plans/user-data.ts                       | 141 ++++++++++
 projects/sanad/product/src/modules/preferences/fonts.ts                     |   9 +-
 projects/sanad/product/src/modules/settings/service.ts                      | 141 ++++++++++
 projects/sanad/product/src/modules/studio/ai-schema.ts                      |  68 +++++
 projects/sanad/product/src/modules/studio/checks.ts                         | 361 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/components/FixActions.tsx         |  34 +++
 projects/sanad/product/src/modules/studio/components/FixEditForm.tsx        | 200 ++++++++++++++
 projects/sanad/product/src/modules/studio/components/LessonRowActions.tsx   | 122 +++++++++
 projects/sanad/product/src/modules/studio/components/LinesField.tsx         |  41 +++
 projects/sanad/product/src/modules/studio/components/PieceEditForm.tsx      | 271 ++++++++++++++++++
 projects/sanad/product/src/modules/studio/components/ReviewQuiz.tsx         |  32 +++
 projects/sanad/product/src/modules/studio/components/ReviewReports.tsx      |  58 ++++
 projects/sanad/product/src/modules/studio/components/StillCorrect.tsx       |  64 +++++
 projects/sanad/product/src/modules/studio/components/StudioBatchCard.tsx    |  88 ++++++
 projects/sanad/product/src/modules/studio/components/StudioNewPieceForm.tsx | 334 +++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/components/StudioReportButton.tsx |  26 ++
 .../sanad/product/src/modules/studio/components/StudioReportLookedAt.tsx    |  30 ++
 .../sanad/product/src/modules/studio/components/StudioReviewActions.tsx     | 237 ++++++++++++++++
 projects/sanad/product/src/modules/studio/components/VersionDiff.tsx        |  46 ++++
 .../sanad/product/src/modules/studio/components/VersionRestoreButton.tsx    |  38 +++
 projects/sanad/product/src/modules/studio/components/useStudioAction.ts     |  47 ++++
 projects/sanad/product/src/modules/studio/context.ts                        |  49 ++++
 projects/sanad/product/src/modules/studio/cost.ts                           | 105 +++++++
 projects/sanad/product/src/modules/studio/critic.ts                         |  46 ++++
 projects/sanad/product/src/modules/studio/diff-entries.ts                   |  68 +++++
 projects/sanad/product/src/modules/studio/editor-names.ts                   |  19 ++
 projects/sanad/product/src/modules/studio/fixes-admin-base.ts               |  92 +++++++
 projects/sanad/product/src/modules/studio/fixes-admin.ts                    | 206 ++++++++++++++
 projects/sanad/product/src/modules/studio/fixes-checks.ts                   | 220 +++++++++++++++
 projects/sanad/product/src/modules/studio/fixes-versions.ts                 | 270 ++++++++++++++++++
 projects/sanad/product/src/modules/studio/generation-core.ts                | 110 ++++++++
 projects/sanad/product/src/modules/studio/generation-persist.ts             | 121 ++++++++
 projects/sanad/product/src/modules/studio/generation-run.ts                 | 237 ++++++++++++++++
 projects/sanad/product/src/modules/studio/generation.ts                     |   2 +
 projects/sanad/product/src/modules/studio/jobs.ts                           |  37 ++-
 projects/sanad/product/src/modules/studio/lesson-sync.ts                    |  74 +++++
 projects/sanad/product/src/modules/studio/lessons-actions.ts                | 273 ++++++++++++++++++
 projects/sanad/product/src/modules/studio/lessons-base.ts                   |  17 ++
 projects/sanad/product/src/modules/studio/lessons.ts                        | 237 ++++++++++++++++
 projects/sanad/product/src/modules/studio/list-pieces.ts                    | 124 +++++++++
 projects/sanad/product/src/modules/studio/prompts.ts                        | 157 +++++++++++
 projects/sanad/product/src/modules/studio/reader.ts                         | 148 ++++++++++
 projects/sanad/product/src/modules/studio/reports.ts                        | 268 ++++++++++++++++++
 projects/sanad/product/src/modules/studio/review-actions.ts                 | 350 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/reviews.ts                        | 177 ++++++++++++
 projects/sanad/product/src/modules/studio/service.ts                        | 360 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/status.ts                         | 107 ++++++++
 projects/sanad/product/src/modules/studio/types.ts                          | 233 ++++++++++++++++
 projects/sanad/product/src/modules/studio/versions.ts                       | 246 +++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadButton.tsx      |  16 +-
 projects/sanad/product/src/modules/uploads/http.ts                          |  13 +-
 projects/sanad/product/src/modules/uploads/service.ts                       |  68 +++--
 projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx      |  15 +
 projects/sanad/product/src/modules/visuals/plan-charges.ts                  |  42 +++
 projects/sanad/product/src/modules/visuals/service.ts                       | 257 +++++++++++------
 projects/sanad/product/src/server/ai/scripted-studio-content.ts             | 298 ++++++++++++++++++++
 projects/sanad/product/src/server/ai/scripted-studio-data.ts                | 156 +++++++++++
 projects/sanad/product/src/server/ai/scripted-studio.ts                     | 134 +++++++++
 projects/sanad/product/src/server/ai/scripted.ts                            |   5 +
 projects/sanad/product/src/server/jobs-runner.ts                            |  12 +
 projects/sanad/product/src/server/jobs.ts                                   |  44 ++-
 projects/sanad/product/src/server/storage.ts                                |  11 +
 projects/sanad/product/tests/e2e/admin-helpers.ts                           | 134 +++++++++
 projects/sanad/product/tests/e2e/admin.spec.ts                              | 531 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/journeys.spec.ts                           |   5 +-
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |  49 +++-
 projects/sanad/product/tests/unit/db/lock.test.ts                           |   2 +-
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   9 +-
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/db/studio-plans-upgrade.test.ts           |  80 ++++++
 projects/sanad/product/tests/unit/expert/emergency.test.ts                  |  57 ++++
 projects/sanad/product/tests/unit/expert/service.test.ts                    |   4 +
 projects/sanad/product/tests/unit/manual-search/service.test.ts             |  22 +-
 projects/sanad/product/tests/unit/plans/entry-points.test.ts                | 324 ++++++++++++++++++++++
 projects/sanad/product/tests/unit/plans/group-and-storage.test.ts           |  92 +++++++
 projects/sanad/product/tests/unit/plans/job-refunds.test.ts                 | 180 ++++++++++++
 projects/sanad/product/tests/unit/plans/limits.test.ts                      |  79 ++++++
 projects/sanad/product/tests/unit/plans/service.test.ts                     | 231 ++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/service.test.ts   |   2 +-
 .../product/tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts     | 254 +++++++++++++++++
 .../product/tests/unit/senior/27-studio-plans/admin-services.edge.test.ts   | 529 +++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/27-studio-plans/groups-invites.edge.test.ts   | 387 ++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/27-studio-plans/helpers.ts         | 163 +++++++++++
 .../product/tests/unit/senior/27-studio-plans/plans-limits.edge.test.ts     | 356 ++++++++++++++++++++++++
 .../product/tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts    | 228 ++++++++++++++++
 .../tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts     | 267 ++++++++++++++++++
 .../tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts        | 304 +++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/27-studio-plans/ui.edge.test.ts    | 165 +++++++++++
 projects/sanad/product/tests/unit/studio/admin.test.ts                      | 400 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/fix-rules.test.ts                  | 121 ++++++++
 projects/sanad/product/tests/unit/studio/generation.test.ts                 | 129 +++++++++
 projects/sanad/product/tests/unit/studio/groups.test.ts                     | 335 +++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/lesson-publish.test.ts             | 178 ++++++++++++
 projects/sanad/product/tests/unit/studio/people-and-websites.test.ts        |  94 +++++++
 projects/sanad/product/tests/unit/studio/publication-rules.test.ts          | 236 ++++++++++++++++
 projects/sanad/product/tests/unit/studio/publishing.test.ts                 | 471 ++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/routes.test.ts                     | 295 ++++++++++++++++++++
 231 files changed, 24359 insertions(+), 534 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/studio.json b/projects/sanad/product/messages/ar/studio.json
index e705532..46890b8 100644
--- a/projects/sanad/product/messages/ar/studio.json
+++ b/projects/sanad/product/messages/ar/studio.json
@@ -188,6 +188,7 @@
     "note": "ما الذي تغيّر (اختياري)",
     "edit": "تعديل",
     "editLosesExpert": "بعد الحفظ، تفقد هذه المادة اعتماد الخبير وتنتظر مراجعة جديدة، بينما يستمر القرّاء في رؤية النسخة المنشورة حتى ذلك الحين.",
+    "editHidden": "هذه المادة مخفية. بعد الحفظ تنتظر المراجعة، ولا يستطيع القرّاء فتحها حتى تُنشر من جديد.",
     "compareTitle": "التغييرات من النسخة {from} إلى النسخة {to}",
     "closeCompare": "إغلاق المقارنة",
     "previousVersion": "قبل",
diff --git a/projects/sanad/product/messages/en/studio.json b/projects/sanad/product/messages/en/studio.json
index 3a4b92c..b3a4bb0 100644
--- a/projects/sanad/product/messages/en/studio.json
+++ b/projects/sanad/product/messages/en/studio.json
@@ -188,6 +188,7 @@
     "note": "What changed (optional)",
     "edit": "Edit",
     "editLosesExpert": "After you save, this piece loses its expert review and waits for a new one. Readers keep seeing the published version until then.",
+    "editHidden": "This piece is hidden. After you save, it waits for review, and readers cannot open it until it is published again.",
     "compareTitle": "Changes from version {from} to version {to}",
     "closeCompare": "Close comparison",
     "previousVersion": "Before",
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
index 2879d45..0f816ff 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
@@ -308,6 +308,7 @@ export default async function StudioPieceDetailPage({
           key={version.version}
           pieceId={piece.id}
           version={version.version}
+          hidden={piece.status === 'hidden'}
           initial={{ en: enContent, ar: arContent }}
         />
       ) : null}
diff --git a/projects/sanad/product/src/modules/studio/components/PieceEditForm.tsx b/projects/sanad/product/src/modules/studio/components/PieceEditForm.tsx
index 07838c9..c66bb93 100644
--- a/projects/sanad/product/src/modules/studio/components/PieceEditForm.tsx
+++ b/projects/sanad/product/src/modules/studio/components/PieceEditForm.tsx
@@ -18,10 +18,12 @@ type Pair = Record<Loc, LessonContent>;
 export function PieceEditForm({
   pieceId,
   version,
+  hidden,
   initial,
 }: {
   pieceId: string;
   version: number;
+  hidden: boolean;
   initial: Pair;
 }) {
   const t = useTranslations('studio');
@@ -104,7 +106,7 @@ export function PieceEditForm({
   return (
     <Card padding="lg" className="flex flex-col gap-4" data-testid="piece-edit-form">
       <h2 className="text-lg font-semibold text-ink">{t('versions.edit')}</h2>
-      <p className="text-sm text-muted">{t('versions.editLosesExpert')}</p>
+      <p className="text-sm text-muted">{t(hidden ? 'versions.editHidden' : 'versions.editLosesExpert')}</p>
       <div className="flex flex-wrap gap-2" role="group" aria-label={tEditor('editor.tabsLabel')}>
         {(['en', 'ar'] as const).map((item) => (
           <Button
diff --git a/projects/sanad/product/src/modules/studio/components/StudioReviewActions.tsx b/projects/sanad/product/src/modules/studio/components/StudioReviewActions.tsx
index 38bcb13..c4b6581 100644
--- a/projects/sanad/product/src/modules/studio/components/StudioReviewActions.tsx
+++ b/projects/sanad/product/src/modules/studio/components/StudioReviewActions.tsx
@@ -90,7 +90,7 @@ export function StudioReviewActions({
           >
             {t('review.show')}
           </Button>
-        ) : ['review', 'published', 'returned'].includes(piece.status) ? (
+        ) : piece.publishedVersion !== null || ['review', 'returned'].includes(piece.status) ? (
           <Button
             type="button"
             variant="danger"
diff --git a/projects/sanad/product/src/modules/studio/fixes-checks.ts b/projects/sanad/product/src/modules/studio/fixes-checks.ts
index e2f1c39..44e30aa 100644
--- a/projects/sanad/product/src/modules/studio/fixes-checks.ts
+++ b/projects/sanad/product/src/modules/studio/fixes-checks.ts
@@ -146,7 +146,11 @@ export function runFixEditableChecks(
   before: GuideContent,
   after: GuideContent,
   riskLevel: string,
-  options: { allowedDomains?: readonly string[] } = {},
+  options: {
+    allowedDomains?: readonly string[];
+    /** True when `after` is an earlier version of this fix: its numbers were accepted then. */
+    restoring?: boolean;
+  } = {},
 ): FixCheckIssue[] {
   const issues: FixCheckIssue[] = [];
   const left = new Map<string, string>();
@@ -165,7 +169,7 @@ export function runFixEditableChecks(
   }
   // A number that already stood in the same field or list was accepted before;
   // only a new one is refused.
-  const knownClaims = claimKeys(before);
+  const knownClaims = claimKeys(options.restoring ? after : before);
   for (const finding of scanGuideClaims(after, [])) {
     const added = finding.hits.filter(
       (hit) => !knownClaims.has(claimKey(finding.path, hit.text)),
diff --git a/projects/sanad/product/src/modules/studio/fixes-versions.ts b/projects/sanad/product/src/modules/studio/fixes-versions.ts
index 6c493fe..5ca0a56 100644
--- a/projects/sanad/product/src/modules/studio/fixes-versions.ts
+++ b/projects/sanad/product/src/modules/studio/fixes-versions.ts
@@ -27,6 +27,7 @@ async function saveFixContent(
   note: string | null,
   options: AdminFixOptions,
   expectedVersion: number | undefined,
+  restoring: boolean,
 ): Promise<{ fix: AdminFixRow; content: GuideContent; version: number }> {
   const db = options.db ?? (await getDb());
   const now = options.now ?? new Date();
@@ -53,6 +54,7 @@ async function saveFixContent(
       .from(manufacturerDomains);
     const issues = runFixEditableChecks(before, parsed.data, row.riskLevel, {
       allowedDomains: domainRows.map((item) => item.domain),
+      restoring,
     });
     if (issues.length > 0) {
       throw new AppError('bad_request', 400, { detail: 'fix_check_failed', issues });
@@ -119,6 +121,7 @@ export async function editSharedFix(
     input?.note ? String(input.note).trim().slice(0, 500) : null,
     options,
     input?.expectedVersion,
+    false,
   );
 }
 
@@ -146,6 +149,7 @@ export async function restoreSharedFix(
     `Restored version ${version}`,
     { db, now: options.now },
     options.expectedVersion,
+    true,
   );
 }
 
diff --git a/projects/sanad/product/src/modules/studio/review-actions.ts b/projects/sanad/product/src/modules/studio/review-actions.ts
index 8e6321d..d9e9671 100644
--- a/projects/sanad/product/src/modules/studio/review-actions.ts
+++ b/projects/sanad/product/src/modules/studio/review-actions.ts
@@ -1,5 +1,5 @@
 import 'server-only';
-import { and, eq, inArray } from 'drizzle-orm';
+import { and, eq, inArray, isNotNull, ne, or } from 'drizzle-orm';
 import { getDb, type Db } from '@/db/client';
 import { studioPieces, userProfiles, type StudioPiece, type UserRole } from '@/db/schema';
 import { AppError } from '@/lib/errors';
@@ -181,7 +181,13 @@ export async function hidePiece(...args: unknown[]): Promise<StudioPiece> {
       .where(
         and(
           eq(studioPieces.id, piece.id),
-          inArray(studioPieces.status, ['review', 'published', 'returned']),
+          ne(studioPieces.status, 'hidden'),
+          // Also while a published piece is written again, or when that failed:
+          // readers still see its published version.
+          or(
+            isNotNull(studioPieces.publishedVersion),
+            inArray(studioPieces.status, ['review', 'returned']),
+          ),
           eq(studioPieces.latestVersion, version),
         ),
       )
diff --git a/projects/sanad/product/src/modules/studio/versions.ts b/projects/sanad/product/src/modules/studio/versions.ts
index f3c5d7b..0974f41 100644
--- a/projects/sanad/product/src/modules/studio/versions.ts
+++ b/projects/sanad/product/src/modules/studio/versions.ts
@@ -138,7 +138,9 @@ export async function saveStudioVersion(
         current.status === 'review' ||
         current.status === 'published' ||
         current.status === 'returned' ||
-        current.status === 'hidden';
+        current.status === 'hidden' ||
+        // A rewrite that failed leaves the last text; it may be improved by hand.
+        (current.status === 'draft' && Boolean(current.brief.lastError));
       if (!editable || current.latestVersion !== expectedVersion) {
         throw new AppError('conflict', 409, { detail: 'piece_changed' });
       }
@@ -168,6 +170,9 @@ export async function saveStudioVersion(
       .set({
         latestVersion: version,
         status: 'review',
+        // A new version of a hidden piece must not bring the hidden text back to
+        // readers: nothing is public until somebody publishes again.
+        ...(current.status === 'hidden' ? { publishedVersion: null } : {}),
         hiddenByReports: false,
         trust: 'general_ai',
         riskLevel: combineRiskLevel(current.riskLevel, checks.safetyLevel ?? 'low'),
diff --git a/projects/sanad/product/tests/unit/studio/fix-rules.test.ts b/projects/sanad/product/tests/unit/studio/fix-rules.test.ts
index e790cb0..6fa32ac 100644
--- a/projects/sanad/product/tests/unit/studio/fix-rules.test.ts
+++ b/projects/sanad/product/tests/unit/studio/fix-rules.test.ts
@@ -60,6 +60,28 @@ describe('rules for changing a shared fix', () => {
     expect(row?.version).toBe(2);
   });
 
+  it('brings back a version whose number was edited away, and nothing private', async () => {
+    const first = edited('Fit the cartridge by hand.');
+    first.finalCheck.expected = ['The nut is tightened to 12 N·m and nothing drips.'];
+    const fixId = await insertSharedFix(db, author, first);
+    const second = structuredClone(first);
+    second.finalCheck.expected = ['Nothing drips.'];
+    await editSharedFix(reviewer, fixId, { content: second, expectedVersion: 1 }, { db });
+    const back = await restoreSharedFix(reviewer, fixId, 1, { db, expectedVersion: 2 });
+    expect(back.version).toBe(3);
+    expect(back.content.finalCheck.expected).toEqual(first.finalCheck.expected);
+
+    const withPhone = structuredClone(first);
+    withPhone.finalCheck.expected = ['Call Omar on 0791234567 when nothing drips.'];
+    await db
+      .update(schema.fixLibraryVersions)
+      .set({ content: withPhone as never })
+      .where(eq(schema.fixLibraryVersions.version, 1));
+    await expect(
+      restoreSharedFix(reviewer, fixId, 1, { db, expectedVersion: 3 }),
+    ).rejects.toMatchObject({ status: 400, details: { detail: 'fix_check_failed' } });
+  });
+
   it('leaves the decision to the moderation page while a case is waiting there', async () => {
     const fixId = await insertSharedFix(db, author, loadGuideFixture('plumbing.en.json'), {
       status: 'hidden',
diff --git a/projects/sanad/product/tests/unit/studio/publication-rules.test.ts b/projects/sanad/product/tests/unit/studio/publication-rules.test.ts
index 000100d..8d60949 100644
--- a/projects/sanad/product/tests/unit/studio/publication-rules.test.ts
+++ b/projects/sanad/product/tests/unit/studio/publication-rules.test.ts
@@ -3,13 +3,16 @@ import { afterEach, beforeEach, describe, expect, it } from 'vitest';
 import { createTestDb, type Db } from '@/db/client';
 import * as schema from '@/db/schema';
 import { loadAcademyContent } from '@/modules/academy/loader';
+import { getPublishedPieceBySlug } from '@/modules/studio/reader';
 import { markStudioReportLookedAt, reportStudioPiece } from '@/modules/studio/reports';
 import {
   createStudioPieces,
+  hidePiece,
   listStudioPieces,
   publishPiece,
   restoreStudioVersion,
   saveStudioVersion,
+  showPiece,
 } from '@/modules/studio/service';
 import { categoryBaseRisk, nextReviewDate, statusAfterShow } from '@/modules/studio/status';
 import { cleanFilterLesson } from '@/server/ai/scripted-studio-content';
@@ -140,6 +143,76 @@ describe('what may be published, and what a person sees first', () => {
     expect(await waiting()).not.toContain(piece.id);
   });
 
+  it.each(['edited', 'restored'])(
+    'keeps a reported and hidden text away from readers when it is %s',
+    async (how) => {
+      const piece = await publishedGuide();
+      const readable = async () =>
+        (await getPublishedPieceBySlug(piece.slug, 'en', { db }))?.content.intro ?? null;
+      for (let index = 0; index < 3; index += 1) {
+        await reportStudioPiece(await seedUser(db), piece.id, { reason: 'unsafe' }, { db });
+      }
+      expect(await readable()).toBeNull();
+
+      const safer = toolGuidePair();
+      safer.en.intro = 'Close the water first, then look at the washer.';
+      if (how === 'edited') {
+        await saveStudioVersion(
+          piece.id,
+          { content: safer, actorId: reviewer, expectedVersion: 1 },
+          { db },
+        );
+      } else {
+        await restoreStudioVersion(piece.id, 1, reviewer, { db, expectedVersion: 1 });
+      }
+      expect((await pieceRow(piece.id)).status).toBe('review');
+      expect(await readable()).toBeNull();
+
+      await publishPiece({ pieceId: piece.id, actorId: reviewer, version: 2, options: { db } });
+      expect(await readable()).toBe(how === 'edited' ? safer.en.intro : toolGuidePair().en.intro);
+    },
+  );
+
+  it.each(['draft', 'checking'] as const)(
+    'can hide a published piece whose rewrite is in state %s, and show it again',
+    async (status) => {
+      const piece = await publishedGuide();
+      const readable = async () =>
+        (await getPublishedPieceBySlug(piece.slug, 'en', { db })) !== null;
+      await db
+        .update(schema.studioPieces)
+        .set({ status })
+        .where(eq(schema.studioPieces.id, piece.id));
+      expect(await readable()).toBe(true);
+      const action = { pieceId: piece.id, actorId: reviewer, version: 1, options: { db } };
+      await hidePiece(action);
+      expect(await readable()).toBe(false);
+      await expect(hidePiece(action)).rejects.toMatchObject({ status: 409 });
+      await showPiece(action);
+      expect((await pieceRow(piece.id)).status).toBe('published');
+      expect(await readable()).toBe(true);
+    },
+  );
+
+  it('lets a person improve the last text after a failed rewrite, not during one', async () => {
+    const piece = await publishedGuide();
+    const save = () =>
+      saveStudioVersion(
+        piece.id,
+        { content: toolGuidePair(), actorId: reviewer, expectedVersion: 1 },
+        { db },
+      );
+    const setDraft = (brief: Record<string, unknown>) =>
+      db
+        .update(schema.studioPieces)
+        .set({ status: 'draft', brief })
+        .where(eq(schema.studioPieces.id, piece.id));
+    await setDraft(piece.brief);
+    await expect(save()).rejects.toMatchObject({ status: 409 });
+    await setDraft({ ...piece.brief, lastError: 'budget_reached' });
+    expect((await save()).piece.status).toBe('review');
+  });
+
   it('never publishes an unread version when a piece is shown again', () => {
     const piece = { kind: 'tool_guide' as const, brief: {} };
     const show = (publishedVersion: number | null, latestVersion: number) =>
````
