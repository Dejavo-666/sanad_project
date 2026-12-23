# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `1050c7c`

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
 projects/sanad/product/messages/ar/studio.json                              | 269 ++++++++++++++++++
 projects/sanad/product/messages/en/admin.json                               | 158 +++++++++++
 projects/sanad/product/messages/en/documents.json                           |   5 +-
 projects/sanad/product/messages/en/manualsearch.json                        |   4 +-
 projects/sanad/product/messages/en/plans.json                               | 122 +++++++++
 projects/sanad/product/messages/en/studio.json                              | 269 ++++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx   | 393 ++++++++++++++++++++++++++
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
 projects/sanad/product/src/modules/studio/components/PieceEditForm.tsx      | 269 ++++++++++++++++++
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
 projects/sanad/product/src/modules/studio/fixes-checks.ts                   | 216 +++++++++++++++
 projects/sanad/product/src/modules/studio/fixes-versions.ts                 | 266 ++++++++++++++++++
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
 projects/sanad/product/src/modules/studio/review-actions.ts                 | 344 +++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/reviews.ts                        | 177 ++++++++++++
 projects/sanad/product/src/modules/studio/service.ts                        | 360 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/status.ts                         | 107 ++++++++
 projects/sanad/product/src/modules/studio/types.ts                          | 233 ++++++++++++++++
 projects/sanad/product/src/modules/studio/versions.ts                       | 241 ++++++++++++++++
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
 projects/sanad/product/tests/unit/studio/fix-rules.test.ts                  |  99 +++++++
 projects/sanad/product/tests/unit/studio/generation.test.ts                 | 129 +++++++++
 projects/sanad/product/tests/unit/studio/groups.test.ts                     | 335 +++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/lesson-publish.test.ts             | 178 ++++++++++++
 projects/sanad/product/tests/unit/studio/people-and-websites.test.ts        |  94 +++++++
 projects/sanad/product/tests/unit/studio/publication-rules.test.ts          | 163 +++++++++++
 projects/sanad/product/tests/unit/studio/publishing.test.ts                 | 471 ++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/routes.test.ts                     | 295 ++++++++++++++++++++
 231 files changed, 24240 insertions(+), 534 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/plan-texts.ar.json b/projects/sanad/product/content/plan-texts.ar.json
index 31953ef..e9cf9db 100644
--- a/projects/sanad/product/content/plan-texts.ar.json
+++ b/projects/sanad/product/content/plan-texts.ar.json
@@ -3,28 +3,28 @@
   "plans": {
     "free": {
       "name": "مجاني",
-      "description": "كل ما تحتاجه للتعلّم، وما يكفي لعدد قليل من الإصلاحات كل شهر.",
-      "forWhom": "لكل من يريد أن يتعلّم ويصلح الأشياء في بيته."
+      "description": "كل ما تحتاجه للتعلّم، مع مساحة كافية للإصلاحات اليومية وحفظ الأدلة.",
+      "forWhom": "لكل من يتعلّم حرفة أو ينجز إصلاحات منزلية من حين لآخر"
     },
     "premium": {
       "name": "مميز",
-      "description": "أدلة ورسائل وبحوث وصور ومستندات ومساحة أكبر للعمل المتكرر.",
-      "forWhom": "الأشخاص الذين يصلحون ويبنون كثيراً."
+      "description": "حصص يومية وشهرية أعلى للأدلة الإرشادية ورسائل الخبير والبحث عن الأدلة والصور بالذكاء الاصطناعي والوثائق المحفوظة.",
+      "forWhom": "لمن يصلحون ويصونون ويبنون بانتظام"
     },
     "business": {
       "name": "أعمال",
-      "description": "حدود أعلى للفريق، مع مجموعة يعمل أعضاؤها بالخطة نفسها.",
-      "forWhom": "ورشة أو فريق صيانة."
+      "description": "أعلى الحصص لكل شخص، مع مجموعة يحصل فيها كل عضو على الحصص الكاملة للخطة ويمكنه مشاركة تقدّمه في التعلّم بموافقته.",
+      "forWhom": "لورشة عمل أو مركز صيانة أو فريق تشغيل"
     },
     "farm": {
       "name": "مزرعة",
-      "description": "مساحة أكبر لأدلة المزرعة والأدلة الفنية والصور وفريق صغير في مجموعة واحدة.",
-      "forWhom": "مزرعة ومن يعملون فيها."
+      "description": "حصص سخية لكل شخص لأعمال الإصلاح والتخطيط الزراعي، مع مجموعة صغيرة للعاملين في المزرعة.",
+      "forWhom": "لمزرعة والعاملين فيها"
     },
     "school": {
       "name": "مركز تدريب",
-      "description": "خطة جماعية لمركز تدريب أو كلية مهنية لديها متدربون من الكبار.",
-      "forWhom": "مركز تدريب أو كلية مهنية بمتدربين من الكبار."
+      "description": "مُعدّ لمجموعات أكبر من المتعلّمين البالغين، حيث يحصل كل عضو على حصصه الخاصة، ويرى صاحب المجموعة الدورات المنجزة والمهام العملية المعتمدة بموافقة كل متعلّم.",
+      "forWhom": "لمركز تدريب أو كلية مهنية للمتعلّمين البالغين"
     }
   }
 }
diff --git a/projects/sanad/product/content/plan-texts.en.json b/projects/sanad/product/content/plan-texts.en.json
index 5bf653d..3616ef4 100644
--- a/projects/sanad/product/content/plan-texts.en.json
+++ b/projects/sanad/product/content/plan-texts.en.json
@@ -3,28 +3,28 @@
   "plans": {
     "free": {
       "name": "Free",
-      "description": "Everything you need for learning, and enough for a few repairs each month.",
-      "forWhom": "Anyone who wants to learn and fix things at home."
+      "description": "Everything you need for learning, with enough room for everyday repairs and saved manuals.",
+      "forWhom": "Anyone learning a trade or handling occasional repairs at home"
     },
     "premium": {
       "name": "Premium",
-      "description": "More guides, messages, searches, pictures, documents and storage for frequent work.",
-      "forWhom": "People who repair and build often."
+      "description": "Higher monthly and daily amounts for guides, expert messages, manual searches, AI pictures and saved documents.",
+      "forWhom": "People who repair, maintain and build regularly"
     },
     "business": {
       "name": "Business",
-      "description": "Higher allowances for a team, plus a group for members to work under the same plan.",
-      "forWhom": "A workshop or maintenance team."
+      "description": "Our highest per-person amounts, plus a group where team members each receive the plan's full amounts and can share learning progress with their consent.",
+      "forWhom": "A workshop, service shop or maintenance team"
     },
     "farm": {
       "name": "Farm",
-      "description": "More room for farm guides, manuals, pictures and a small team in one group.",
-      "forWhom": "A farm and the people who work on it."
+      "description": "Generous per-person amounts for field repairs and planning, plus a small group for the people working on the farm.",
+      "forWhom": "A farm and the people who work on it"
     },
     "school": {
       "name": "Training centre",
-      "description": "A group plan for a training centre or vocational college with adult learners.",
-      "forWhom": "A training centre or vocational college with adult learners."
+      "description": "Built for larger groups of adult learners. Each member gets their own amounts, and the group's owner sees finished courses and approved practical tasks with each learner's consent.",
+      "forWhom": "A training centre or vocational college with adult learners"
     }
   }
 }
diff --git a/projects/sanad/product/db/migrations/0029_fix_library.sql b/projects/sanad/product/db/migrations/0029_fix_library.sql
index b82c29a..4fe911b 100644
--- a/projects/sanad/product/db/migrations/0029_fix_library.sql
+++ b/projects/sanad/product/db/migrations/0029_fix_library.sql
@@ -35,12 +35,6 @@ CREATE INDEX fix_library_source_guide_id_idx ON fix_library(source_guide_id);
 CREATE INDEX fix_library_search_gin_idx ON fix_library USING gin (search);
 CREATE INDEX fix_library_embedding_hnsw_idx ON fix_library USING hnsw (embedding vector_cosine_ops);
 
--- Task 27's fix_library_versions table is created in 0027_studio_plans.sql,
--- before fix_library exists; attach its cascade foreign key now.
-ALTER TABLE fix_library_versions
-  ADD CONSTRAINT fix_library_versions_fix_id_fk
-  FOREIGN KEY (fix_id) REFERENCES fix_library(id) ON DELETE CASCADE;
-
 CREATE TABLE fix_library_uses (
   id text PRIMARY KEY,
   fix_id text NOT NULL REFERENCES fix_library(id) ON DELETE CASCADE,
diff --git a/projects/sanad/product/db/migrations/0064_academy_full_reports.sql b/projects/sanad/product/db/migrations/0064_academy_full_reports.sql
index 93091b2..4565aa2 100644
--- a/projects/sanad/product/db/migrations/0064_academy_full_reports.sql
+++ b/projects/sanad/product/db/migrations/0064_academy_full_reports.sql
@@ -1,8 +1,7 @@
 -- Task 21: Keep the lesson target type allowed after 0029_fix_library.sql.
--- Task 27: also keep the studio content piece target type allowed.
 
 ALTER TABLE reports
   DROP CONSTRAINT IF EXISTS reports_target_type_check;
 ALTER TABLE reports
   ADD CONSTRAINT reports_target_type_check
-  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson', 'piece'));
+  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson'));
diff --git a/projects/sanad/product/db/migrations/0066_studio_plans_links.sql b/projects/sanad/product/db/migrations/0066_studio_plans_links.sql
new file mode 100644
index 0000000..3282ac0
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0066_studio_plans_links.sql
@@ -0,0 +1,14 @@
+-- Task 27: two links that can only be made after the older task migrations.
+-- On a new database 0027 runs before 0029 and 0064 (files run in name order);
+-- on a database that already holds data those two were applied long ago. Files
+-- that were already applied must never change, so this file does it for both.
+
+ALTER TABLE fix_library_versions
+  ADD CONSTRAINT fix_library_versions_fix_id_fk
+  FOREIGN KEY (fix_id) REFERENCES fix_library(id) ON DELETE CASCADE;
+
+ALTER TABLE reports
+  DROP CONSTRAINT IF EXISTS reports_target_type_check;
+ALTER TABLE reports
+  ADD CONSTRAINT reports_target_type_check
+  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson', 'piece'));
diff --git a/projects/sanad/product/messages/ar/admin.json b/projects/sanad/product/messages/ar/admin.json
index 29f6aee..9647138 100644
--- a/projects/sanad/product/messages/ar/admin.json
+++ b/projects/sanad/product/messages/ar/admin.json
@@ -1,127 +1,158 @@
 {
   "hub": {
     "title": "الإدارة",
-    "description": "أدر الأشخاص والمحتوى وقوائم السلامة وإعدادات التطبيق.",
+    "description": "راجع المحتوى وأدِر الحسابات والخطط وتابع استخدام سند.",
     "openLink": "الإدارة",
-    "waiting": "{count, plural, =0 {# بانتظار المراجعة} one {واحد بانتظار المراجعة} two {اثنان بانتظار المراجعة} few {# بانتظار المراجعة} many {# بانتظار المراجعة} other {# بانتظار المراجعة}}",
+    "waiting": "{count, plural, =0 {0 في الانتظار} one {عنصر واحد (#) في الانتظار} two {عنصران (#) في الانتظار} few {# عناصر في الانتظار} many {# عنصرًا في الانتظار} other {# عنصر في الانتظار}}",
     "cards": {
-      "moderation": { "title": "الإشراف", "text": "المنشورات والتعليقات والبلاغات" },
-      "content": { "title": "المحتوى", "text": "مواد جديدة ودروس وإصلاحات مشتركة" },
-      "reviews": { "title": "المهام العملية", "text": "أعمال المتعلّمين بانتظار المراجع" },
-      "users": { "title": "الأشخاص", "text": "الأدوار والخطط والمشاركة" },
-      "usage": { "title": "استخدام الذكاء الاصطناعي", "text": "الكلفة والإخفاقات والميزانية" },
-      "regional": { "title": "الموردون والأسعار", "text": "اقتراحات بانتظار الموافقة" },
-      "pictures": { "title": "صور الدروس", "text": "دروس ما زالت تحتاج صوراً" },
-      "domains": { "title": "مواقع الشركات المصنّعة", "text": "المواقع التي تُعدّ رسمية" },
-      "sources": { "title": "مصادر المستندات", "text": "أدلة وُجدت على الويب وتحتاج تأكيداً" },
-      "settings": { "title": "الإعدادات", "text": "الخط العربي والنشر التلقائي" }
-    },
-    "open": "فتح"
+      "moderation": {
+        "title": "المراجعة المجتمعية",
+        "text": "المنشورات والتعليقات والبلاغات"
+      },
+      "content": {
+        "title": "المحتوى",
+        "text": "مواد جديدة ودروس وحلول مشتركة"
+      },
+      "reviews": {
+        "title": "المهام العملية",
+        "text": "أعمال المتعلّمين التي تنتظر مراجعًا"
+      },
+      "users": {
+        "title": "المستخدمون",
+        "text": "الصلاحيات والخطط والمشاركة"
+      },
+      "usage": {
+        "title": "استخدام الذكاء الاصطناعي",
+        "text": "التكلفة والأعطال والميزانية"
+      },
+      "regional": {
+        "title": "المورّدون والأسعار",
+        "text": "اقتراحات تنتظر الاعتماد"
+      },
+      "pictures": {
+        "title": "صور الدروس",
+        "text": "دروس ما زالت تحتاج إلى صور"
+      },
+      "domains": {
+        "title": "مواقع الشركات المصنّعة",
+        "text": "المواقع المعتمدة كمصادر رسمية"
+      },
+      "sources": {
+        "title": "مصادر الوثائق",
+        "text": "أدلة عُثر عليها على الويب وتنتظر التأكيد"
+      },
+      "settings": {
+        "title": "الإعدادات",
+        "text": "الخط العربي والنشر التلقائي"
+      }
+    }
   },
   "users": {
-    "title": "الأشخاص",
-    "privacy": "لا يمكن فتح المشاريع والمحادثات والصور والمستندات الخاصة هنا.",
+    "title": "المستخدمون",
+    "privacy": "لا يمكن فتح المشاريع الخاصة أو المحادثات أو الصور أو الوثائق من هنا، وكل تعديل يُسجَّل في السجل.",
     "search": "الاسم أو البريد الإلكتروني",
     "searchButton": "بحث",
-    "noResults": "لم يُعثر على أحد",
+    "noResults": "لم يُعثر على أحد.",
     "joined": "انضم في {date}",
-    "projects": "{count, plural, =0 {# مشاريع} one {مشروع واحد} two {مشروعان} few {# مشاريع} many {# مشروعاً} other {# مشروع}}",
-    "conversations": "{count, plural, =0 {# محادثات} one {محادثة واحدة} two {محادثتان} few {# محادثات} many {# محادثة} other {# محادثة}}",
-    "role": "الدور",
-    "roles": { "user": "مستخدم", "reviewer": "مراجع", "admin": "مسؤول" },
-    "roleHelp": "المراجع يعتمد المحتوى والمهام العملية، والمسؤول يمكنه أيضاً إدارة الأشخاص والإعدادات.",
-    "roleConfirm": "جعل {name} {role}؟",
+    "projects": "{count, plural, =0 {0 مشاريع} one {مشروع واحد (#)} two {مشروعان (#)} few {# مشاريع} many {# مشروعًا} other {# مشروع}}",
+    "conversations": "{count, plural, =0 {0 محادثات} one {محادثة واحدة (#)} two {محادثتان (#)} few {# محادثات} many {# محادثة} other {# محادثة}}",
+    "role": "الصلاحية",
+    "roles": {
+      "user": "مستخدم",
+      "reviewer": "مراجع",
+      "admin": "مشرف عام"
+    },
+    "roleHelp": "يعتمد المراجع المحتوى والمهام العملية، بينما يستطيع المشرف العام أيضًا إدارة الحسابات والخطط والإعدادات.",
+    "roleConfirm": "هل تريد تغيير صلاحية {name} إلى {role}؟",
     "plan": "الخطة",
     "save": "حفظ",
     "saved": "تم الحفظ",
-    "lastAdmin": "هذا آخر مسؤول. اجعل شخصاً آخر مسؤولاً أولاً.",
-    "sharingPaused": "المشاركة موقوفة حتى {date}",
+    "lastAdmin": "هذا هو المشرف العام الوحيد المتبقي. عيّن شخصًا آخر مشرفًا عامًا أولًا.",
+    "sharingPaused": "المشاركة موقوفة مؤقتًا حتى {date}",
     "pauseSharing": "إيقاف المشاركة",
-    "pauseDays": "{count, plural, one {ليوم واحد} two {ليومين} few {لـ # أيام} many {لـ # يوماً} other {لـ # يوم}}",
-    "pauseReason": "السبب (يراه الشخص)",
-    "resumeSharing": "السماح بالمشاركة مجدداً",
-    "name": "الاسم",
-    "email": "البريد الإلكتروني",
-    "actions": "الإجراءات",
-    "planSaved": "حُفظت الخطة",
-    "roleSaved": "حُفظ الدور",
-    "sharingPausedSaved": "أُوقفت المشاركة",
-    "sharingResumed": "سُمح بالمشاركة مجدداً",
-    "noSharingPause": "المشاركة مسموحة",
-    "changePlan": "تغيير الخطة",
-    "error": "تعذّر حفظ هذا التغيير. حاول مرة أخرى.",
-    "reasonRequired": "اكتب سبباً قصيراً.",
-    "days": "الأيام"
+    "pauseDays": "{count, plural, =0 {لمدة 0 أيام} one {لمدة يوم واحد (#)} two {لمدة يومين (#)} few {لمدة # أيام} many {لمدة # يومًا} other {لمدة # يوم}}",
+    "pauseReason": "السبب (يظهر للشخص)",
+    "resumeSharing": "السماح بالمشاركة",
+    "error": "تعذّر الحفظ أو التحميل. حاول مرة أخرى.",
+    "reasonRequired": "اكتب سببًا قصيرًا.",
+    "pauseLength": "المدة",
+    "pages": "صفحات القائمة",
+    "previous": "السابق",
+    "next": "التالي",
+    "page": "الصفحة {page} من {pages}"
   },
   "usage": {
     "title": "استخدام الذكاء الاصطناعي",
-    "period": "آخر 30 يوماً",
-    "dayNote": "تتبع الأيام ساعة الحاسوب الذي يعمل عليه سند، مثل الميزانية.",
+    "period": "آخر 30 يومًا",
+    "dayNote": "تتبع الأيام توقيت الجهاز الذي يعمل عليه سند، تمامًا مثل الميزانية اليومية.",
     "budgetToday": "اليوم: {spent} من {budget}",
-    "byDay": "الكلفة حسب اليوم",
+    "byDay": "التكلفة حسب اليوم",
     "byPurpose": "حسب الغرض",
     "byModel": "حسب النموذج",
     "day": "اليوم",
     "purpose": "الغرض",
     "model": "النموذج",
-    "calls": "النداءات",
+    "calls": "الطلبات",
     "failures": "الفاشلة",
     "tokens": "الرموز",
-    "tokensHelp": "الرموز هي القطع الصغيرة من النص التي يقرؤها الذكاء الاصطناعي ويكتبها، ويُحسب السعر بها.",
-    "cost": "الكلفة",
-    "chartLabel": "الكلفة حسب اليوم، الأعلى {cost} في {date}",
-    "empty": "لا استخدام للذكاء الاصطناعي في هذه المدة",
+    "tokensHelp": "الرموز هي أجزاء صغيرة من النص يقرؤها الذكاء الاصطناعي ويكتبها، وتُحتسب التكلفة بناءً عليها.",
+    "cost": "التكلفة",
+    "chartLabel": "التكلفة حسب اليوم، وأعلاها {cost} في {date}",
+    "empty": "لا يوجد استخدام للذكاء الاصطناعي خلال هذه الفترة.",
     "projectsTitle": "المشاريع",
-    "projectsTotal": "الإجمالي",
     "projectsRunning": "قيد التنفيذ",
-    "projectsFinished": "منجزة",
-    "outcomesTitle": "الفحوص الأخيرة",
-    "outcomeSolved": "حُلّت",
-    "outcomePartly": "حُلّت جزئياً",
-    "outcomeNotSolved": "لم تُحلّ",
-    "outcomeHanded": "أُحيل إلى مختص",
-    "maskedTitle": "القيم المحجوبة",
-    "maskedHelp": "كم مرة يقول الدليل إن عليه البحث عن قيمة لأن أي مصدر لم يذكرها.",
-    "budgetLeft": "بقي {amount} اليوم"
+    "projectsFinished": "مكتملة",
+    "outcomesTitle": "نتائج الفحص النهائي",
+    "outcomeSolved": "تم الحل",
+    "outcomePartly": "حُلّت جزئيًا",
+    "outcomeNotSolved": "لم تُحل",
+    "maskedTitle": "قيم لم تُذكر",
+    "maskedHelp": "عدد المرات التي طلب فيها دليل من القارئ التحقّق من قيمة في الدليل الأصلي لعدم وجود مصدر يذكرها.",
+    "projectsTotal": "الإجمالي",
+    "outcomeHanded": "أُحيلت إلى مختص",
+    "budgetLeft": "المتبقي اليوم: {amount}"
   },
   "domains": {
     "title": "مواقع الشركات المصنّعة",
-    "help": "الأدلة الواردة من هذه المواقع تُعدّ رسمية، لذا أضف موقعاً تحققت فقط من أنه يخص الشركة المصنّعة.",
+    "help": "تُعتمد الأدلة المأخوذة من هذه المواقع كأدلة رسمية. لا تُضف أي موقع إلا بعد التأكّد من أنه يتبع الشركة المصنّعة.",
     "domain": "الموقع",
     "domainPlaceholder": "bosch-home.com",
     "manufacturer": "الشركة المصنّعة",
-    "note": "كيف تحققت منه؟",
-    "notePlaceholder": "العنوان مطبوع في دليل الغسالة.",
+    "note": "كيف تحقّقت منه؟",
+    "notePlaceholder": "العنوان مطبوع داخل دليل استخدام الغسّالة.",
     "add": "إضافة",
-    "added": "أُضيف",
+    "added": "تمت الإضافة",
     "remove": "إزالة",
-    "removeConfirm": "إزالة {domain}؟ لن تُعدّ الأدلة الواردة منه رسمية بعد ذلك.",
-    "invalid": "اكتب اسم الموقع فقط، من دون https ومن دون صفحة.",
-    "tooBroad": "هذا الاسم مشترك بين مواقع كثيرة؛ اكتب موقع الشركة المصنّعة نفسه.",
-    "exists": "هذا الموقع موجود في القائمة",
-    "noteRequired": "اكتب كيف تحققت منه.",
-    "listTitle": "المواقع في القائمة"
+    "removeConfirm": "هل تريد إزالة {domain}؟ لن تُعدّ الأدلة المأخوذة من هذا الموقع رسمية بعد الآن.",
+    "invalid": "اكتب اسم الموقع فقط، من دون https ومن دون مسار صفحة.",
+    "tooBroad": "هذا الاسم مشترك بين مواقع كثيرة. اكتب موقع الشركة المصنّعة نفسها بدلًا من ذلك.",
+    "exists": "هذا الموقع موجود في القائمة بالفعل.",
+    "noteRequired": "اكتب كيف تحقّقت منه.",
+    "listTitle": "المواقع في القائمة",
+    "empty": "لا توجد مواقع بعد.",
+    "error": "تعذّر الحفظ. حاول مرة أخرى.",
+    "addedDocuments": "{count, plural, =0 {ستُعدّ الأدلة الجديدة من هذا الموقع رسمية من الآن.} one {حُدّثت وثيقة محفوظة واحدة (#)، وستُعدّ الأدلة الجديدة من هذا الموقع رسمية.} two {حُدّثت وثيقتان محفوظتان (#)، وستُعدّ الأدلة الجديدة من هذا الموقع رسمية.} few {حُدّثت # وثائق محفوظة، وستُعدّ الأدلة الجديدة من هذا الموقع رسمية.} many {حُدّثت # وثيقة محفوظة، وستُعدّ الأدلة الجديدة من هذا الموقع رسمية.} other {حُدّثت # وثيقة محفوظة، وستُعدّ الأدلة الجديدة من هذا الموقع رسمية.}}"
   },
   "sources": {
-    "title": "مصادر المستندات",
-    "help": "أدلة وجدها التطبيق على الويب؛ أكّد أن المستند يخص هذه الشركة المصنّعة وهذا الطراز فعلاً.",
-    "foundAt": "وُجد على",
+    "title": "مصادر الوثائق",
+    "help": "أدلة عثر عليها التطبيق على الويب. لا تؤكّد أي دليل إلا بعد التحقّق من أنه يعود فعلًا لهذه الشركة المصنّعة وهذا الطراز.",
+    "foundAt": "عُثر عليه في",
     "model": "الطراز",
     "confirm": "تأكيد",
-    "confirmed": "مؤكد",
-    "empty": "لا شيء للتأكيد",
-    "document": "العنوان",
-    "manufacturer": "الشركة المصنّعة"
+    "confirmed": "تم التأكيد",
+    "empty": "لا يوجد ما يحتاج إلى تأكيد.",
+    "manufacturer": "الشركة المصنّعة",
+    "unknown": "غير معروف",
+    "error": "تعذّر التأكيد. حاول مرة أخرى."
   },
   "settings": {
     "title": "الإعدادات",
     "font": "الخط العربي",
-    "fontHelp": "يُستخدم لكل من لم يختر خطاً لنفسه.",
-    "autoPublish": "نشر المواد منخفضة الخطورة تلقائياً",
-    "autoPublishHelp": "فقط المواد منخفضة الخطورة التي لا ملاحظات في الفحصين؛ تحمل وسم النص غير المراجَع من الذكاء الاصطناعي. إيقافه يعني أن الشخص ينشر كل مادة.",
+    "fontHelp": "يُستخدم كخط افتراضي لكل من لم يختر خطًا خاصًا به.",
+    "autoPublish": "نشر المواد منخفضة الخطورة تلقائيًا",
+    "autoPublishHelp": "ينطبق فقط على المواد منخفضة الخطورة التي لم تجد فيها الفحوصات التلقائية ولا القراءة الثانية أي مشكلة، وتُنشر بوسم النص غير المراجع من خبير. إيقاف هذا الخيار يعني أن شخصًا ينشر كل مادة بنفسه.",
     "saved": "تم الحفظ",
-    "fontSaved": "حُفظ الخط الافتراضي",
-    "autoPublishSaved": "حُفظ النشر التلقائي",
-    "error": "تعذّر حفظ الإعداد. حاول مرة أخرى."
+    "description": "إعدادات تسري على كل من يستخدم سند.",
+    "error": "تعذّر حفظ الإعدادات. حاول مرة أخرى."
   }
 }
diff --git a/projects/sanad/product/messages/ar/documents.json b/projects/sanad/product/messages/ar/documents.json
index a09549a..5ab5073 100644
--- a/projects/sanad/product/messages/ar/documents.json
+++ b/projects/sanad/product/messages/ar/documents.json
@@ -127,7 +127,8 @@
     "pdf_password_protected": "ملف PDF هذا محمي بكلمة مرور. أزل الحماية وارفع نسخة غير مقفلة.",
     "pdf_corrupt": "يبدو ملف PDF هذا تالفًا أو غير قابل للقراءة وتعذّرت معالجته.",
     "empty_document": "لم يُعثر على محتوى قابل للقراءة في هذه الوثيقة.",
-    "document_limit_reached": "وصلت إلى حد خطتك البالغ {maxDocuments} مستندًا محفوظًا. احذف دليلًا قديمًا لإفساح المجال لدليل جديد.",
-    "internal": "تعذّرت معالجة هذه الوثيقة الآن. يرجى المحاولة مرة أخرى."
+    "document_limit_reached": "وصلت إلى حد خطتك البالغ {maxDocuments} وثيقة محفوظة. احذف دليلًا قديمًا لتوفير مساحة لإضافة دليل جديد.",
+    "internal": "تعذّرت معالجة هذه الوثيقة الآن. يرجى المحاولة مرة أخرى.",
+    "storage_limit_reached": "امتلأت مساحة التخزين لديك، لذا تعذّر حفظ هذه الوثيقة. احذف ملفات لم تعد تحتاجها ثم حاول مرة أخرى."
   }
 }
diff --git a/projects/sanad/product/messages/ar/manualsearch.json b/projects/sanad/product/messages/ar/manualsearch.json
index 4a5d523..6b87ce3 100644
--- a/projects/sanad/product/messages/ar/manualsearch.json
+++ b/projects/sanad/product/messages/ar/manualsearch.json
@@ -54,7 +54,7 @@
     "refusedText": "نزّل الدليل من الموقع بنفسك ثم ارفع ملف PDF هنا.",
     "uploadInstead": "ارفع الدليل بدلًا من ذلك",
     "errorGeneric": "تعذّرت إضافة هذا الدليل الآن. حاول مرة أخرى.",
-    "errorRateLimited": "استُخدمت عمليات البحث اليدوي لليوم. يمكنك البحث مجددًا غدًا."
+    "errorRateLimited": "نفدت عمليات البحث عن الأدلة المتاحة لليوم. يمكنك البحث مجددًا غدًا."
   },
   "suggestions": {
     "title": "اقتراحات البحث من Google"
@@ -69,7 +69,7 @@
   "errors": {
     "no_confirmed_product": "أكّد المنتج قبل البحث عن الأدلة.",
     "no_product_details": "لا توجد معلومات كافية عن المنتج للبحث. أضف اسم الشركة المصنعة والطراز أولًا.",
-    "rate_limited": "استُخدمت عمليات البحث اليدوي لليوم. يمكنك البحث مجددًا غدًا.",
+    "rate_limited": "نفدت عمليات البحث عن الأدلة المتاحة لليوم. يمكنك البحث مجددًا غدًا.",
     "ai_unavailable": "البحث في الويب غير متاح الآن.",
     "budget_reached": "تم بلوغ ميزانية الذكاء الاصطناعي اليومية. حاول غدًا.",
     "ai_failed": "فشل البحث في الويب. حاول مرة أخرى.",
diff --git a/projects/sanad/product/messages/ar/plans.json b/projects/sanad/product/messages/ar/plans.json
index 36c4e15..e842ad8 100644
--- a/projects/sanad/product/messages/ar/plans.json
+++ b/projects/sanad/product/messages/ar/plans.json
@@ -2,117 +2,121 @@
   "page": {
     "eyebrow": "خطتك",
     "title": "الخطط والاستخدام",
-    "description": "اطّلع على ما استخدمته وما تتضمّنه كل خطة.",
-    "currentPlan": "خطتك: {plan}",
+    "description": "اطّلع على ما استخدمته حتى الآن وما تتضمّنه كل خطة.",
+    "currentPlan": "خطتك الحالية: {plan}",
     "throughGroup": "عبر مجموعة {group}",
-    "adminUnlimited": "يُحتسب استخدامك، لكنك بصفتك مسؤولاً لا تُوقف عند حد.",
+    "adminUnlimited": "بصفتك مشرفًا عامًا، يُحتسب استخدامك في السجلات دون أن يقيّدك حد.",
     "usageTitle": "ما استخدمته",
     "allPlansTitle": "جميع الخطط",
-    "includes": "تشمل",
+    "includes": "تتضمّن",
     "yourPlanBadge": "خطتك",
     "priceNotSet": "لم يُحدَّد السعر",
     "noPayment": "الدفع غير مُفعَّل في هذه النسخة.",
-    "howToChange": "المسؤول هو من يضبط الخطط. اطلب منه خطة أخرى إن احتجتها.",
-    "alwaysFreeTitle": "متاح دائماً في كل خطة",
-    "alwaysFree": "جميع الدروس ومعلومات السلامة والمساعدة الطارئة وأدلتك الحالية وسجلاتك تبقى متاحة.",
-    "perPersonNote": "في المجموعة يحصل كل عضو على هذه المبالغ لنفسه، ولا يُوزَّع أي شيء بينهم.",
+    "howToChange": "يتولى المشرف العام تعيين الخطط في هذه النسخة. تواصل معه إذا احتجت إلى خطة أخرى.",
+    "alwaysFreeTitle": "مجاني دائمًا، في كل خطة",
+    "alwaysFree": "جميع الدروس ومعلومات السلامة ومساعدة الطوارئ وأدلتك المحفوظة مسبقًا وسجلاتك والمشاركة وتنزيل بياناتك أو حذفها غير مقيّدة أبدًا. وفي المشاريع النشطة عالية الخطورة، يواصل المساعد الرد حتى عند بلوغ الحد.",
+    "perPersonNote": "في المجموعة، يحصل كل عضو على هذه الحصص كاملة لنفسه؛ ولا تُقسَّم بين الأعضاء.",
     "openLink": "الخطط والاستخدام"
   },
   "metrics": {
-    "guides": "الأدلة الجديدة",
-    "expert_messages": "الرسائل إلى الخبير والمساعد",
-    "manual_searches": "البحث عن الأدلة الفنية",
-    "illustrations": "صور الذكاء الاصطناعي",
-    "documents": "الأدلة والمستندات المحفوظة",
+    "guides": "أدلة عمل جديدة",
+    "expert_messages": "رسائل الخبير والمساعد",
+    "manual_searches": "البحث عن الأدلة",
+    "illustrations": "صور بالذكاء الاصطناعي",
+    "documents": "الأدلة والوثائق المحفوظة",
     "storage": "مساحة التخزين",
-    "members": "الأشخاص في المجموعة"
+    "members": "أعضاء المجموعة"
   },
   "amounts": {
-    "guides": "{count, plural, =0 {لا أدلة جديدة شهرياً} one {دليل واحد جديد شهرياً} two {دليلان جديدان شهرياً} few {# أدلة جديدة شهرياً} many {# دليلاً جديداً شهرياً} other {# دليل جديد شهرياً}}",
-    "expert_messages": "{count, plural, =0 {لا رسائل يومياً} one {رسالة واحدة يومياً} two {رسالتان يومياً} few {# رسائل يومياً} many {# رسالة يومياً} other {# رسالة يومياً}}",
-    "manual_searches": "{count, plural, =0 {لا عمليات بحث يدوية يومياً} one {عملية بحث يدوية واحدة يومياً} two {عمليتا بحث يدويتان يومياً} few {# عمليات بحث يدوية يومياً} many {# عملية بحث يدوية يومياً} other {# عملية بحث يدوية يومياً}}",
-    "illustrations": "{count, plural, =0 {لا صور ذكاء اصطناعي شهرياً} one {صورة واحدة شهرياً} two {صورتان شهرياً} few {# صور شهرياً} many {# صورة شهرياً} other {# صورة شهرياً}}",
-    "documents": "{count, plural, =0 {لا أدلة أو مستندات محفوظة} one {دليل أو مستند محفوظ واحد} two {دليلان أو مستندان محفوظان} few {# أدلة أو مستندات محفوظة} many {# دليلاً أو مستنداً محفوظاً} other {# دليل أو مستند محفوظ}}",
-    "storage": "{size} من مساحة التخزين",
-    "members": "{count, plural, =0 {لشخص واحد} one {حتى شخص واحد غيرك} two {حتى شخصين غيرك} few {حتى # أشخاص غيرك} many {حتى # شخصاً غيرك} other {حتى # شخص غيرك}}",
+    "guides": "{count, plural, =0 {0 أدلة جديدة شهريًا} one {دليل جديد واحد (#) شهريًا} two {دليلان جديدان (#) شهريًا} few {# أدلة جديدة شهريًا} many {# دليلًا جديدًا شهريًا} other {# دليل جديد شهريًا}}",
+    "expert_messages": "{count, plural, =0 {0 رسائل يوميًا} one {رسالة واحدة (#) يوميًا} two {رسالتان (#) يوميًا} few {# رسائل يوميًا} many {# رسالة يوميًا} other {# رسالة يوميًا}}",
+    "manual_searches": "{count, plural, =0 {0 عمليات بحث عن الأدلة يوميًا} one {عملية بحث واحدة (#) عن الأدلة يوميًا} two {عمليتا بحث (#) عن الأدلة يوميًا} few {# عمليات بحث عن الأدلة يوميًا} many {# عملية بحث عن الأدلة يوميًا} other {# عملية بحث عن الأدلة يوميًا}}",
+    "illustrations": "{count, plural, =0 {0 صور بالذكاء الاصطناعي شهريًا} one {صورة واحدة (#) بالذكاء الاصطناعي شهريًا} two {صورتان (#) بالذكاء الاصطناعي شهريًا} few {# صور بالذكاء الاصطناعي شهريًا} many {# صورة بالذكاء الاصطناعي شهريًا} other {# صورة بالذكاء الاصطناعي شهريًا}}",
+    "documents": "{count, plural, =0 {0 أدلة ووثائق محفوظة} one {دليل أو وثيقة محفوظة واحدة (#)} two {دليلان أو وثيقتان محفوظتان (#)} few {# أدلة ووثائق محفوظة} many {# دليلًا ووثيقة محفوظة} other {# دليل ووثيقة محفوظة}}",
+    "storage": "مساحة تخزين {size}",
+    "members": "{count, plural, =0 {حتى 0 أشخاص غيرك} one {حتى شخص واحد (#) غيرك} two {حتى شخصين (#) غيرك} few {حتى # أشخاص غيرك} many {حتى # شخصًا غيرك} other {حتى # شخص غيرك}}",
     "noMembers": "لشخص واحد"
   },
   "usage": {
     "usedOf": "{used} من {limit}",
-    "resets": "تبدأ من جديد في {date}",
-    "noReset": "لا تبدأ من جديد؛ الحذف يفسح المجال",
+    "resets": "يتجدّد في {date}",
+    "noReset": "لا يتجدّد تلقائيًا؛ الحذف يوفّر مساحة",
     "barLabel": "{metric}: استُخدم {used} من {limit}"
   },
   "limit": {
     "title": {
-      "guides": "استُخدمت أدلة هذا الشهر الجديدة",
-      "expert_messages": "استُخدمت رسائل اليوم",
-      "manual_searches": "استُخدمت عمليات البحث اليدوي لليوم",
-      "illustrations": "استُخدمت صور الذكاء الاصطناعي لهذا الشهر",
-      "documents": "لا مجال لمستند آخر",
-      "storage": "مساحة التخزين ممتلئة",
-      "members": "المجموعة ممتلئة"
+      "guides": "نفدت أدلة العمل الجديدة لهذا الشهر",
+      "expert_messages": "نفدت رسائل اليوم",
+      "manual_searches": "نفدت عمليات البحث عن الأدلة لليوم",
+      "illustrations": "نفدت صور الذكاء الاصطناعي لهذا الشهر",
+      "documents": "لا توجد مساحة لوثيقة أخرى",
+      "storage": "امتلأت مساحة التخزين لديك",
+      "members": "اكتمل عدد أعضاء المجموعة"
     },
     "used": "استخدمت {used} من {limit}.",
-    "resetsAt": "يمكنك المتابعة من {date}.",
-    "makeRoomDocuments": "احذف دليلاً لم تعد تحتاجه لتتمكن من إضافة دليل جديد.",
-    "makeRoomStorage": "احذف ملفات لم تعد تحتاجها لإفساح المجال.",
-    "makeRoomMembers": "أزل عضواً أو ألغِ دعوة مفتوحة لإفساح المجال.",
-    "stillWorks": "الدروس ومعلومات السلامة وأرقام الطوارئ وأدلتك الحالية تعمل كما هي.",
-    "textKept": "ما كتبته ما زال في الخانة.",
+    "resetsAt": "يمكنك المتابعة بدءًا من {date}.",
+    "makeRoomDocuments": "احذف دليلًا لم تعد تحتاجه لتوفير مساحة لإضافة دليل جديد.",
+    "makeRoomStorage": "احذف ملفات لم تعد تحتاجها لتوفير مساحة.",
+    "makeRoomMembers": "أزِل عضوًا أو ألغِ دعوة مفتوحة لتوفير مكان.",
+    "stillWorks": "لا تزال الدروس ومعلومات السلامة ومساعدة الطوارئ وأدلتك المحفوظة مسبقًا متاحة لك.",
+    "textKept": "ما كتبته ما زال محفوظًا في المربع.",
     "seePlans": "عرض الخطط والاستخدام",
-    "picturesSkipped": "تُركت بعض الصور لأن صور الذكاء الاصطناعي لهذا الشهر استُخدمت. الدليل مكتمل من دونها."
+    "picturesSkipped": "استُبعدت بعض الصور لأن صور الذكاء الاصطناعي لهذا الشهر قد نفدت، والدليل مكتمل من دونها."
   },
   "group": {
     "title": "مجموعتك",
-    "intro": "الأشخاص الذين تدعوهم يستخدمون مبالغ هذه الخطة كلٌّ لنفسه.",
+    "intro": "ادعُ أشخاصًا إلى مجموعتك ليحصل كل عضو على حصص هذه الخطة كاملة لنفسه، من دون تقاسم الحصص.",
     "name": "اسم المجموعة",
     "namePlaceholder": "مركز النور للتدريب المهني",
     "create": "إنشاء مجموعة",
     "rename": "تغيير الاسم",
     "members": "الأعضاء",
-    "memberCount": "{count, plural, =0 {# من {limit} أشخاص} one {# من {limit} شخص} two {# من {limit} شخصين} few {# من {limit} أشخاص} many {# من {limit} شخصاً} other {# من {limit} شخص}}",
-    "noMembers": "لم ينضم أحد بعد",
+    "memberCount": "{count, plural, =0 {0 أشخاص من أصل {limit}} one {شخص واحد (#) من أصل {limit}} two {شخصان (#) من أصل {limit}} few {# أشخاص من أصل {limit}} many {# شخصًا من أصل {limit}} other {# شخص من أصل {limit}}}",
+    "noMembers": "لم ينضم أحد بعد.",
     "inviteTitle": "دعوة شخص",
-    "inviteEmail": "بريده الإلكتروني",
-    "inviteEmailHelp": "استخدم العنوان الذي يسجّل الدخول به إلى سند.",
+    "inviteEmail": "عنوان بريده الإلكتروني",
+    "inviteEmailHelp": "أدخل عنوان البريد الإلكتروني الذي يستخدمه لتسجيل الدخول إلى سند.",
     "invite": "إنشاء رمز",
-    "codeTitle": "رمزك الجديد",
-    "codeOnce": "انسخه الآن: يظهر مرة واحدة فقط، ويعمل لمدة 14 يوماً ولـ {email} فقط.",
-    "noEmail": "سند لا يرسل رسائل إلكترونية، لذا مرّر الرمز بنفسك.",
+    "codeTitle": "رمز الدعوة",
+    "codeOnce": "انسخ هذا الرمز الآن لأنه يُعرض مرة واحدة فقط. يبقى صالحًا لمدة 14 يومًا وللبريد {email} وحده.",
+    "noEmail": "سند لا يرسل رسائل بريد إلكتروني، لذا سلّم الرمز بنفسك.",
     "copyCode": "نسخ الرمز",
     "copied": "تم نسخ الرمز",
     "openInvites": "الدعوات المفتوحة",
-    "inviteExpires": "يعمل حتى {date}",
+    "inviteExpires": "صالح حتى {date}",
     "cancelInvite": "إلغاء الدعوة",
     "progressCourses": "الدورات المنجزة",
     "progressTasks": "المهام العملية المعتمدة",
     "progressNone": "لم يُنجز شيء بعد",
-    "completedOn": "أُنجزت في {date}",
-    "approvedOn": "اعتُمدت في {date}",
     "removeMember": "إزالة",
-    "removeConfirm": "إزالة {name}؟ يحتفظ بكل ما يخصّه ويعود إلى خطته.",
+    "removeConfirm": "هل تريد إزالة {name} من المجموعة؟ سيحتفظ بكل ما لديه ويعود إلى خطته الخاصة.",
     "delete": "حذف المجموعة",
-    "deleteConfirm": "حذف مجموعة {group}؟ يعود الأعضاء إلى خططهم، ولا يخسر أحد شيئاً من أشيائه.",
+    "deleteConfirm": "هل تريد حذف مجموعة {group}؟ سيعود الأعضاء إلى خططهم الخاصة ولن يفقد أحد أيًا من بياناته.",
     "joinTitle": "الانضمام إلى مجموعة",
-    "joinHelp": "اكتب الرمز الذي أعطاك إياه صاحب المجموعة.",
+    "joinHelp": "اكتب رمز الدعوة الذي أعطاك إياه صاحب المجموعة.",
     "code": "الرمز",
     "checkCode": "متابعة",
-    "codeWrong": "هذا الرمز لا يعمل لحسابك. تحقق منه أو اطلب رمزاً جديداً.",
-    "tooManyTries": "محاولات كثيرة جداً. حاول مرة أخرى بعد ساعة.",
+    "codeWrong": "هذا الرمز لا يعمل مع حسابك. تحقّق منه جيدًا أو اطلب رمزًا جديدًا من صاحب المجموعة.",
+    "tooManyTries": "محاولات كثيرة جدًا. يرجى المحاولة مرة أخرى بعد ساعة.",
     "consentTitle": "ما ستراه مجموعة {group}",
-    "consentSees": "اسمك والدورات التي تنجزها ومهامك العملية المعتمدة.",
-    "consentNever": "أبداً مشاريعك أو محادثاتك أو صورك أو مستنداتك أو إجابات اختباراتك.",
-    "consentLeave": "يمكنك المغادرة في أي وقت. لن يرى صاحب المجموعة شيئاً بعدها، وتبقى كل أشيائك لك.",
-    "consentTick": "أوافق على أن ترى مجموعة {group} ذلك",
+    "consentSees": "اسمك، والدورات التي تنهيها، ومهامك العملية المعتمدة.",
+    "consentNever": "لا تُعرض أبدًا مشاريعك أو محادثاتك أو صورك أو وثائقك أو إجاباتك في الاختبارات.",
+    "consentLeave": "يمكنك المغادرة في أي وقت، وعندها لا يرى صاحب المجموعة أي شيء عنك وتحتفظ بكل ما لديك.",
+    "consentTick": "أوافق على أن ترى مجموعة {group} هذه المعلومات",
     "join": "انضمام",
-    "joined": "انضممت إلى {group}",
-    "memberOf": "أنت في مجموعة {group}",
+    "joined": "انضممت إلى مجموعة {group}.",
+    "memberOf": "أنت عضو في مجموعة {group}",
     "leave": "مغادرة المجموعة",
-    "leaveConfirm": "مغادرة {group}؟ تعود إلى خطتك وتحتفظ بكل أشيائك.",
-    "left": "غادرت المجموعة",
-    "alreadyInGroup": "أنت بالفعل في مجموعة؛ غادرها أولاً.",
-    "ownerCannotJoin": "لديك مجموعة خاصة بك؛ احذفها قبل الانضمام إلى أخرى.",
-    "notInPlan": "خطتك لشخص واحد، لذلك لا تتضمن مجموعة."
+    "leaveConfirm": "هل تريد مغادرة مجموعة {group}؟ ستعود إلى خطتك الخاصة وتحتفظ بكل ما لديك.",
+    "left": "غادرت المجموعة.",
+    "alreadyInGroup": "أنت عضو في مجموعة بالفعل. غادرها أولًا قبل الانضمام إلى أخرى.",
+    "ownerCannotJoin": "لديك مجموعة خاصة بك. احذفها قبل الانضمام إلى مجموعة أخرى.",
+    "notInPlan": "خطتك الحالية مخصّصة لشخص واحد.",
+    "completedOn": "أُنجزت في {date}",
+    "approvedOn": "اعتُمدت في {date}",
+    "renamed": "تم تغيير الاسم.",
+    "failed": "لم ينجح ذلك. تحقّق من الاتصال وحاول مرة أخرى.",
+    "emailWrong": "لا يبدو هذا عنوان بريد إلكتروني صحيحًا. تحقّق منه وحاول مرة أخرى.",
+    "planEnded": "خطتك الحالية لا تتضمّن مجموعة. تبقى مجموعتك موجودة، لكن أعضاءها يستخدمون الآن خططهم الخاصة ولا يمكنك دعوة أحد."
   }
 }
diff --git a/projects/sanad/product/messages/ar/studio.json b/projects/sanad/product/messages/ar/studio.json
index 8d9d457..e705532 100644
--- a/projects/sanad/product/messages/ar/studio.json
+++ b/projects/sanad/product/messages/ar/studio.json
@@ -1,43 +1,49 @@
 {
   "list": {
     "title": "المحتوى",
-    "description": "اكتب مواد جديدة وراجعها وتابع الدروس والإصلاحات المشتركة.",
+    "description": "أنشئ مواد جديدة وراجع المسودات وتابع دروس الأكاديمية والحلول المشتركة.",
     "new": "مادة جديدة",
     "tabs": {
-      "review": "بانتظار المراجعة",
+      "review": "قيد الانتظار",
       "pieces": "المواد",
       "lessons": "الدروس",
-      "fixes": "الإصلاحات المشتركة"
+      "fixes": "الحلول المشتركة"
     },
     "filters": {
       "kind": "النوع",
       "field": "المجال",
       "status": "الحالة",
-      "reportedOnly": "المُبلَّغ عنها فقط",
+      "reportedOnly": "المُبلّغ عنها",
       "all": "الكل"
     },
     "empty": {
-      "review": "لا شيء بانتظار المراجعة",
-      "pieces": "لا توجد مواد بعد",
-      "lessons": "لا توجد دروس مطابقة",
-      "fixes": "لا توجد إصلاحات مشتركة مطابقة"
+      "review": "لا يوجد ما ينتظر المراجعة.",
+      "pieces": "لا توجد مواد بعد.",
+      "lessons": "لا توجد دروس تطابق هذه التصفية.",
+      "fixes": "لا توجد حلول مشتركة تطابق هذه التصفية."
     },
-    "reports": "{count, plural, =0 {# بلاغات} one {# بلاغ} two {# بلاغان} few {# بلاغات} many {# بلاغاً} other {# بلاغ}}",
-    "uses": "{count, plural, =0 {استُخدم # مرات} one {استُخدم مرة واحدة} two {استُخدم مرتان} few {استُخدم # مرات} many {استُخدم # مرة} other {استُخدم # مرة}}",
-    "solved": "{count, plural, =0 {حُلّت #} one {حُلّت #} two {حُلّت #} few {حُلّت #} many {حُلّت #} other {حُلّت #}}",
-    "notSolved": "{count, plural, =0 {لم تُحلّ #} one {لم تُحلّ #} two {لم تُحلّ #} few {لم تُحلّ #} many {لم تُحلّ #} other {لم تُحلّ #}}",
-    "outdated": "تحتاج مراجعة",
-    "updated": "عُدّل في {date}",
+    "reports": "{count, plural, =0 {0 بلاغات} one {بلاغ واحد (#)} two {بلاغان (#)} few {# بلاغات} many {# بلاغًا} other {# بلاغ}}",
+    "uses": "{count, plural, =0 {استُخدم 0 مرات} one {استُخدم مرة واحدة (#)} two {استُخدم مرتين (#)} few {استُخدم # مرات} many {استُخدم # مرة} other {استُخدم # مرة}}",
+    "solved": "تم الحل: {count}",
+    "notSolved": "لم يُحل: {count}",
+    "outdated": "تحتاج إعادة فحص",
+    "updated": "آخر تعديل في {date}",
     "apply": "عرض",
     "previous": "السابق",
     "next": "التالي",
-    "page": "الصفحة {page} من {pages}"
+    "page": "الصفحة {page} من {pages}",
+    "pages": "صفحات القائمة",
+    "notFinished": "لم تكتمل الكتابة",
+    "emptyHelp": {
+      "review": "تظهر هنا المسودات المكتملة والمحتوى المُبلّغ عنه وما يحتاج إلى إعادة فحص.",
+      "filters": "غيّر خيارات التصفية لرؤية المزيد."
+    }
   },
   "kinds": {
     "lesson": "درس",
     "tool_guide": "دليل أداة",
-    "component": "كيف يعمل الجزء",
-    "troubleshooting": "تحديد العطل",
+    "component": "كيف تعمل القطعة",
+    "troubleshooting": "تشخيص عطل",
     "project_guide": "دليل مشروع"
   },
   "status": {
@@ -45,8 +51,8 @@
     "checking": "قيد الكتابة والفحص",
     "review": "بانتظار المراجعة",
     "published": "منشور",
-    "returned": "مُعاد",
-    "hidden": "مخفٍ"
+    "returned": "مُعاد للتعديل",
+    "hidden": "مخفي"
   },
   "trust": {
     "general_ai": "شرح عام بالذكاء الاصطناعي",
@@ -58,92 +64,114 @@
     "field": "المجال",
     "level": "المستوى",
     "module": "الوحدة (للدرس)",
-    "replaceLesson": "تحسين درس موجود بدلاً من ذلك (اختياري)",
-    "replaceHelp": "تفتح النتيجة مسودة في محرر الدروس، ويستمر القرّاء في رؤية الدرس الحالي.",
+    "replaceLesson": "تحسين درس موجود بدلًا من ذلك (اختياري)",
+    "replaceHelp": "تفتح النتيجة كمسودة في محرّر الدروس، ويبقى الدرس الحالي معروضًا للقرّاء حتى يُنشر التعديل.",
     "titleEn": "العنوان بالإنجليزية",
     "titleAr": "العنوان بالعربية",
-    "titlePlaceholder": "تنظيف فلتر مكيف سبليت",
-    "firstLanguage": "الكتابة أولاً بـ",
-    "firstLanguageHelp": "تُعدّ المادة دائماً باللغتين؛ تتبع الثانية الأولى.",
-    "objectives": "ما يستطيع القارئ فعله بعدها",
-    "objectivesHelp": "من 2 إلى 6 نقاط، كل نقطة في سطر.",
-    "sources": "مستنداتك لاستخدامها كمصادر",
-    "sourcesHelp": "حتى 5 مستندات. تُستخدم القيم الدقيقة (العزم والضغط والقيم الكهربائية) فقط إذا وردت في مصدر.",
+    "titlePlaceholder": "تنظيف فلتر مكيف الهواء المنفصل",
+    "firstLanguage": "الكتابة أولًا باللغة",
+    "firstLanguageHelp": "تُعدّ كل مادة باللغتين معًا، وتُكتب اللغة الثانية اعتمادًا على الأولى.",
+    "objectives": "ما سيتمكّن القارئ من فعله بعدها",
+    "objectivesHelp": "من 2 إلى 6 نقاط، كل نقطة في سطر مستقل.",
+    "sources": "وثائقك المستخدمة كمصادر",
+    "sourcesHelp": "اختر حتى 5 وثائق جاهزة. لا تُدرج القيم الدقيقة مثل العزم أو الضغط أو القيم الكهربائية إلا إذا وردت في أحد المصادر المختارة.",
     "add": "إضافة إلى القائمة",
-    "batch": "{count, plural, =0 {# من 10 في القائمة} one {# من 10 في القائمة} two {# من 10 في القائمة} few {# من 10 في القائمة} many {# من 10 في القائمة} other {# من 10 في القائمة}}",
+    "batch": "{count, plural, =0 {0 من أصل 10 في القائمة} one {مادة واحدة (#) من أصل 10 في القائمة} two {مادتان (#) من أصل 10 في القائمة} few {# مواد من أصل 10 في القائمة} many {# مادة من أصل 10 في القائمة} other {# مادة من أصل 10 في القائمة}}",
     "remove": "إزالة",
-    "costTitle": "الكلفة المتوقعة",
-    "costAverage": "نحو {cost} لهذه القائمة، من متوسط المواد السابقة.",
-    "costRough": "نحو {cost} لهذه القائمة. هذا تقدير تقريبي لأن عدد المواد السابقة قليل.",
-    "budgetLeft": "بقي {amount} من ميزانية الذكاء الاصطناعي اليوم.",
-    "budgetOver": "قد تكلّف هذه أكثر مما بقي اليوم. المواد التي لا تتسع تبقى مسودات حتى الغد.",
-    "start": "ابدأ الكتابة",
+    "costTitle": "التكلفة المتوقعة",
+    "costAverage": "نحو {cost} لهذه القائمة، بناءً على متوسط المواد السابقة.",
+    "costRough": "نحو {cost} لهذه القائمة. هذا تقدير تقريبي لقلة المواد السابقة.",
+    "budgetLeft": "يتبقى {amount} من ميزانية الذكاء الاصطناعي لليوم.",
+    "budgetOver": "قد تتجاوز تكلفة هذه القائمة ما تبقى من ميزانية اليوم. تبقى المواد التي لا تتسع لها الميزانية كمسودات، ويمكنك بدء كتابتها من جديد غدًا.",
+    "start": "بدء الكتابة",
     "started": "بدأت الكتابة. يمكنك مغادرة هذه الصفحة.",
-    "objectivesRange": "اكتب من 2 إلى 6 أهداف، كل هدف في سطر.",
+    "description": "اختر ما تريد كتابته. لا يُنشر شيء قبل فحصه.",
+    "objectivesIn": "ما سيتمكّن القارئ من فعله بعدها ({language})",
+    "objectivesRange": "اكتب من 2 إلى 6 نقاط بكل لغة، كل نقطة في سطر مستقل.",
+    "objectivesMatch": "اكتب العدد نفسه من النقاط بالعربية والإنجليزية وبالترتيب نفسه.",
+    "moduleRequired": "اختر الوحدة التي يُضاف إليها الدرس الجديد، أو درسًا موجودًا لتحسينه.",
+    "noModules": "لا توجد وحدة لهذا المجال وهذا المستوى.",
+    "chooseModule": "اختر وحدة",
+    "newLesson": "لا، اكتب درسًا جديدًا",
+    "added": "أُضيفت إلى القائمة أدناه. أضف مادة أخرى أو ابدأ الكتابة.",
     "batchFull": "تحتوي القائمة على 10 مواد بالفعل.",
-    "sourcesMax": "اختر حتى 5 مستندات.",
-    "required": "أكمل النوع والمجال والمستوى والعنوانين.",
-    "noDocuments": "ليست لديك مستندات جاهزة لاستخدامها كمصادر.",
-    "addToList": "إضافة مادة أخرى",
-    "submit": "ابدأ الدفعة",
-    "startOver": "ابدأ من جديد"
+    "sourcesMax": "اختر حتى 5 وثائق.",
+    "required": "أكمل المجال والعنوانين.",
+    "noDocuments": "ليست لديك وثائق جاهزة لاستخدامها كمصادر.",
+    "costFailed": "تعذّر حساب التكلفة المتوقعة. يمكنك البدء رغم ذلك.",
+    "startOver": "كتابة مواد أخرى"
   },
   "review": {
-    "preview": "كما يراه القرّاء",
+    "preview": "كما يراها القارئ",
     "english": "الإنجليزية",
     "arabic": "العربية",
-    "checksTitle": "الفحوص التلقائية",
-    "checksClean": "لم تجد الفحوص التلقائية مشكلة. لكنها لا تثبت أن النص صحيح.",
-    "checksIssues": "{count, plural, =0 {# نقاط للمراجعة} one {نقطة واحدة للمراجعة} two {نقطتان للمراجعة} few {# نقاط للمراجعة} many {# نقطة للمراجعة} other {# نقطة للمراجعة}}",
+    "checksTitle": "الفحوصات التلقائية",
+    "checksClean": "لم تجد الفحوصات التلقائية أي مشكلة، لكنها لا تُثبت صحة النص.",
+    "checksIssues": "{count, plural, =0 {0 نقاط للمراجعة} one {نقطة واحدة (#) للمراجعة} two {نقطتان (#) للمراجعة} few {# نقاط للمراجعة} many {# نقطة للمراجعة} other {# نقطة للمراجعة}}",
     "criticTitle": "قراءة ثانية بالذكاء الاصطناعي",
-    "criticClean": "لم تجد القراءة الثانية مشكلة. اقرأ المادة بنفسك قبل النشر.",
-    "criticFailed": "تعذّرت القراءة الثانية، لذا اقرأ هذه المادة بعناية أكبر.",
+    "criticClean": "لم تجد القراءة الثانية أي مشكلة. اقرأ المادة بنفسك قبل نشرها.",
+    "criticFailed": "تعذّر إجراء القراءة الثانية، لذا راجع هذه المادة بعناية إضافية.",
     "quote": "في النص",
     "severity": {
-      "low": "بسيط",
-      "medium": "متوسط",
-      "high": "خطير",
-      "critical": "بالغ الخطورة"
+      "low": "طفيفة",
+      "medium": "متوسطة",
+      "high": "جسيمة",
+      "critical": "خطيرة"
     },
     "sourcesTitle": "المصادر",
-    "noSources": "كُتبت من دون مستند كمصدر.",
+    "noSources": "كُتبت من دون وثيقة مصدر",
     "reportsTitle": "بلاغات القرّاء",
-    "risk": "الخطورة",
-    "raiseRisk": "رفع مستوى الخطورة",
+    "risk": "مستوى الخطورة",
+    "raiseRisk": "رفع الخطورة",
     "publish": "نشر",
-    "publishHelp": "يُنشر بالوسم {label}.",
-    "approveTitle": "الاعتماد كخبير",
-    "approveHelp": "ضع علامة على النقاط الخمس فقط إذا تحققت منها بنفسك.",
+    "publishHelp": "ستُنشر هذه المادة تحت وسم «{label}».",
+    "approveTitle": "اعتماد كخبير",
+    "approveHelp": "حدّد النقاط الخمس كلها فقط بعد أن تتحقّق من كل منها بنفسك.",
     "checklist": {
       "correct": "المحتوى صحيح",
-      "complete": "لا خطوة أو أداة ناقصة",
-      "safe": "خطوات السلامة صحيحة وكاملة",
-      "sources": "تحققت من القيم مقابل المصادر",
-      "language": "اللغة طبيعية بالإنجليزية والعربية"
+      "complete": "لا توجد خطوة أو أداة ناقصة",
+      "safe": "خطوات السلامة صحيحة ومكتملة",
+      "sources": "تحقّقت من القيم مقابل المصادر",
+      "language": "اللغة طبيعية وسليمة بالعربية والإنجليزية"
     },
     "approve": "اعتماد",
-    "sendBack": "إعادة",
-    "reason": "ما الذي يجب تغييره",
-    "reasonPlaceholder": "يجب أن تقول خطوة المكثف إن تنتظر خمس دقائق بعد فصل الكهرباء.",
+    "sendBack": "إعادة للتعديل",
+    "reason": "ما يحتاج إلى تعديل",
+    "reasonPlaceholder": "يجب أن تذكر خطوة المكثّف الانتظار خمس دقائق بعد فصل القابس.",
     "hide": "إخفاء",
-    "show": "إظهار مرة أخرى",
-    "hideConfirm": "إخفاء المادة؟ لن يتمكن القرّاء من فتحها بعد ذلك.",
-    "retry": "اكتب مرة أخرى",
-    "failed": "لم تكتمل الكتابة. لم يُنشر شيء.",
-    "changedByOther": "غيّر شخص آخر هذه المادة بالفعل. أعد التحميل لرؤية أحدث نسخة.",
+    "show": "إظهار مجددًا",
+    "hideConfirm": "هل تريد إخفاء هذه المادة؟ لن يتمكّن القرّاء من فتحها بعد الآن.",
+    "retry": "إعادة الكتابة",
+    "failed": "لم تكتمل الكتابة، ولم يُنشر شيء.",
+    "changedByOther": "عدّل شخص آخر هذه المادة بالفعل. أعد تحميل الصفحة لرؤية أحدث نسخة.",
     "done": {
-      "published": "نُشرت",
-      "approved": "اعتُمدت",
-      "returned": "أُعيدت",
-      "hidden": "أُخفيت",
-      "saved": "حُفظت نسخة جديدة؛ وهي بانتظار المراجعة"
+      "published": "تم النشر",
+      "approved": "تم الاعتماد",
+      "returned": "أُعيدت للتعديل",
+      "hidden": "تم الإخفاء",
+      "saved": "حُفظت نسخة جديدة وهي بانتظار المراجعة.",
+      "waiting": "عادت إلى قائمة المراجعة.",
+      "riskRaised": "رُفع مستوى الخطورة."
     },
     "noReports": "لا توجد بلاغات من القرّاء.",
-    "reportReason": "السبب",
-    "reportDate": "التاريخ",
     "backToList": "العودة إلى المحتوى",
-    "returnedReason": "أُعيدت لأن",
-    "saveNote": "ما الذي تغيّر (اختياري)"
+    "returnedReason": "سبب الإعادة للتعديل",
+    "notWritten": "لم تُكتب بعد.",
+    "criticNotRun": "حفظ شخص هذه النسخة. لا تُجرى القراءة الثانية بالذكاء الاصطناعي إلا عندما يكتب الذكاء الاصطناعي النص.",
+    "checkSeverity": {
+      "error": "يجب إصلاحها",
+      "warning": "يُرجى التحقّق"
+    },
+    "quizTitle": "أسئلة الاختبار وإجاباتها",
+    "rightAnswer": "الإجابة الصحيحة",
+    "replacesNote": "هذا النص تحسين لدرس موجود. عند نشره يُفتح كمسودة في محرّر الدروس، ولا يراه القرّاء إلا بعد نشره من هناك.",
+    "retryConfirm": "هل تريد إعادة كتابة هذه المادة؟ يصبح النص الجديد نسخة جديدة، وتبقى هذه النسخة محفوظة.",
+    "failedReason": {
+      "budget_reached": "نفدت ميزانية الذكاء الاصطناعي لليوم. ابدأها من جديد غدًا.",
+      "ai_unavailable": "الذكاء الاصطناعي غير مُفعَّل. ابدأها من جديد بعد تفعيله.",
+      "ai_failed": "لم تصل إجابة صالحة من الذكاء الاصطناعي. ابدأها من جديد.",
+      "other": "ابدأها من جديد. إذا تكرّر ذلك، فراجع سجل الخادم."
+    }
   },
   "versions": {
     "title": "النسخ",
@@ -151,60 +179,91 @@
     "by": "{name}، {date}",
     "byDeleted": "حساب محذوف، {date}",
     "compare": "مقارنة",
-    "changed": "تغيّر",
-    "added": "أُضيف",
-    "removed": "حُذف",
-    "same": "لا فرق",
-    "restore": "استخدم هذه النسخة مرة أخرى",
-    "restoreConfirm": "تصبح نسخة جديدة وتحتاج إلى المراجعة مرة أخرى.",
+    "changed": "معدّل",
+    "added": "مُضاف",
+    "removed": "محذوف",
+    "same": "لا يوجد فرق",
+    "restore": "استخدام هذه النسخة",
+    "restoreConfirm": "هل تريد العودة إلى هذه النسخة؟ ستُحفظ كنسخة جديدة وتحتاج إلى مراجعة من جديد.",
     "note": "ما الذي تغيّر (اختياري)",
     "edit": "تعديل",
-    "editLosesExpert": "بعد الحفظ تفقد المادة مراجعة الخبير وتنتظر مراجعة جديدة. يستمر القرّاء في رؤية النسخة المنشورة حتى ذلك الحين.",
-    "compareTitle": "التغييرات",
-    "previousVersion": "النسخة السابقة",
-    "thisVersion": "هذه النسخة",
-    "noChanges": "لا توجد كتل متغيرة."
+    "editLosesExpert": "بعد الحفظ، تفقد هذه المادة اعتماد الخبير وتنتظر مراجعة جديدة، بينما يستمر القرّاء في رؤية النسخة المنشورة حتى ذلك الحين.",
+    "compareTitle": "التغييرات من النسخة {from} إلى النسخة {to}",
+    "closeCompare": "إغلاق المقارنة",
+    "previousVersion": "قبل",
+    "thisVersion": "بعد",
+    "none": "لا توجد نسخ سابقة.",
+    "save": "حفظ كنسخة جديدة",
+    "deletedAccount": "حساب محذوف",
+    "writtenByAi": "كتبها الذكاء الاصطناعي",
+    "replacedBy": "غيّرها {name}، {date}"
   },
   "outdated": {
-    "label": "أعد الفحص بعد",
-    "help": "في هذا التاريخ تعود إلى قائمة الانتظار.",
+    "label": "إعادة الفحص بعد",
+    "help": "في هذا التاريخ تعود المادة إلى قائمة الانتظار لمراجعتها من جديد.",
     "stillCorrect": "لا تزال صحيحة",
-    "marked": "تم الفحص. تعود في {date}."
+    "marked": "تم التأكيد. ستعود إلى القائمة في {date}."
   },
   "lessons": {
     "openEditor": "تعديل الدرس",
     "openHistory": "النسخ",
-    "approve": "اعتماد {language}",
-    "languageEn": "الإنجليزية",
-    "languageAr": "العربية",
-    "markStillCorrect": "تحديد كن لا يزال صحيحاً",
-    "hide": "إخفاء",
-    "show": "إظهار مرة أخرى",
-    "outdated": "قديم"
+    "approve": "اعتماد نسخة {language}",
+    "openLesson": "فتح الدرس",
+    "hideConfirm": "هل تريد إخفاء هذا الدرس؟ لن يتمكّن القرّاء من فتحه بعد الآن."
   },
   "fixes": {
     "overview": "نظرة عامة",
     "preparation": "التحضير",
     "steps": "الخطوات",
-    "troubleshooting": "إذا حدث خطأ ما",
-    "finalCheck": "الفحص الأخير",
+    "troubleshooting": "إذا حدثت مشكلة",
+    "finalCheck": "الفحص النهائي",
     "toQueue": "إرسال للمراجعة",
-    "checkFailed": "لم يُحفظ هذا التغيير لأن الفحوص وجدت مشكلة.",
+    "checkFailed": "لم يُحفظ هذا التعديل لأن الفحوصات التلقائية وجدت مشكلة.",
+    "decide": "القرار بشأن هذا الحل",
+    "actionsHelp": "تُعرض الحلول المعتمدة على من لديهم العطل نفسه، ولا تُعرض الحلول المخفية أو التي تنتظر المراجعة.",
     "edit": "تعديل النص",
-    "save": "حفظ التغيير",
-    "reportCount": "{count, plural, =0 {# بلاغات} one {# بلاغ} two {# بلاغان} few {# بلاغات} many {# بلاغاً} other {# بلاغ}}"
+    "editHelp": "يمكن تعديل النص فقط هنا. بعد الحفظ، يفقد الحل اعتماد الخبير.",
+    "save": "حفظ التعديل",
+    "saved": "حُفظ التعديل.",
+    "linesHelp": "كل بند في سطر مستقل.",
+    "stepTitle": "عنوان الخطوة",
+    "problem": {
+      "sign": "علامة المشكلة",
+      "cause": "السبب",
+      "action": "ما يجب فعله"
+    },
+    "problems": {
+      "not_editable": "لا يمكن هنا تغيير الأدوات أو مستوى الخطورة أو المصادر أو القيم المأخوذة من مصدر.",
+      "privacy": "احذف أرقام الهواتف وعناوين البريد الإلكتروني والروابط.",
+      "claims": "لا تضف قيمًا دقيقة جديدة. اذكر بدلًا من ذلك أين توجد القيمة.",
+      "safety": "يصف النص الجديد عملًا أخطر من مستوى خطورة هذا الحل.",
+      "raw_code": "احذف الرمز المكتوب بين الأقواس المعقوفة."
+    }
   },
   "reports": {
-    "looked": "تم الاطلاع",
-    "openCase": "القرار في الإشراف",
-    "noName": "أسماء المُبلِّغين لا تظهر أبداً."
+    "looked": "تمت المعاينة",
+    "openCase": "اتخاذ القرار في صفحة المراجعة",
+    "noName": "لا تُعرض أسماء المبلّغين أبدًا.",
+    "closed": "سبقت معاينته"
   },
   "library": {
     "eyebrow": "دليل",
     "sectionTitle": "أدلة هذا المجال",
     "showAll": "عرض الكل",
     "sources": "المصادر",
-    "sourcesNote": "المستندات نفسها ليست جزءاً من الصفحة.",
-    "updated": "آخر تعديل في {date}"
+    "sourcesNote": "تُعرض هنا العناوين وأسماء الناشرين فقط؛ الوثائق نفسها ليست جزءًا من هذه الصفحة.",
+    "updated": "آخر تحديث في {date}",
+    "empty": "لا توجد أدلة لهذا المجال بعد.",
+    "emptyHelp": "تصفّح دروس المجال أو اسأل الخبير."
+  },
+  "errors": {
+    "network": "تعذّر الحفظ. تحقّق من الاتصال وحاول مرة أخرى.",
+    "open_case": "يُتخذ القرار في صفحة المراجعة، حيث توجد حالة مفتوحة.",
+    "lesson_in_editor": "أصبحت هذه المادة درسًا في الأكاديمية. عدّله من محرّر الدروس وأخفِه من تبويب الدروس.",
+    "lesson_draft_exists": "توجد مسودة غير مكتملة لهذا الدرس. انشرها أولًا من محرّر الدروس.",
+    "cannot_lower_risk": "يمكن رفع مستوى الخطورة ولا يمكن خفضه.",
+    "module_required": "لا توجد وحدة لهذا الدرس، لذا لا يمكن نشره.",
+    "invalid_date": "اختر يومًا بعد اليوم.",
+    "slug_taken": "يوجد درس بهذا العنوان الإلكتروني بالفعل."
   }
 }
diff --git a/projects/sanad/product/messages/en/admin.json b/projects/sanad/product/messages/en/admin.json
index 07c6320..7191205 100644
--- a/projects/sanad/product/messages/en/admin.json
+++ b/projects/sanad/product/messages/en/admin.json
@@ -1,62 +1,90 @@
 {
   "hub": {
     "title": "Administration",
-    "description": "Manage people, content, safety queues and app settings.",
+    "description": "Review content, manage people and plans, and follow how Sanad is used.",
     "openLink": "Administration",
-    "waiting": "{count, plural, =0 {# waiting} one {# waiting} other {# waiting}}",
+    "waiting": "{count, plural, =0 {0 waiting} one {# waiting} other {# waiting}}",
     "cards": {
-      "moderation": { "title": "Moderation", "text": "Posts, comments and reports" },
-      "content": { "title": "Content", "text": "New pieces, lessons and shared fixes" },
-      "reviews": { "title": "Practical tasks", "text": "Learners' work waiting for a reviewer" },
-      "users": { "title": "People", "text": "Roles, plans and sharing" },
-      "usage": { "title": "AI use", "text": "Cost, failures and budget" },
-      "regional": { "title": "Suppliers and prices", "text": "Suggestions waiting for approval" },
-      "pictures": { "title": "Lesson pictures", "text": "Lessons that still need pictures" },
-      "domains": { "title": "Manufacturer websites", "text": "Sites that count as official" },
-      "sources": { "title": "Document sources", "text": "Manuals found on the web, to confirm" },
-      "settings": { "title": "Settings", "text": "Arabic font and automatic publishing" }
-    },
-    "open": "Open"
+      "moderation": {
+        "title": "Moderation",
+        "text": "Posts, comments and reports"
+      },
+      "content": {
+        "title": "Content",
+        "text": "New pieces, lessons and shared fixes"
+      },
+      "reviews": {
+        "title": "Practical tasks",
+        "text": "Learners' work waiting for a reviewer"
+      },
+      "users": {
+        "title": "People",
+        "text": "Roles, plans and sharing"
+      },
+      "usage": {
+        "title": "AI use",
+        "text": "Cost, failures and budget"
+      },
+      "regional": {
+        "title": "Suppliers and prices",
+        "text": "Suggestions waiting for approval"
+      },
+      "pictures": {
+        "title": "Lesson pictures",
+        "text": "Lessons that still need pictures"
+      },
+      "domains": {
+        "title": "Manufacturer websites",
+        "text": "Sites that count as official"
+      },
+      "sources": {
+        "title": "Document sources",
+        "text": "Manuals found on the web, to confirm"
+      },
+      "settings": {
+        "title": "Settings",
+        "text": "Arabic font and automatic publishing"
+      }
+    }
   },
   "users": {
     "title": "People",
-    "privacy": "Private projects, conversations, photos and documents cannot be opened here.",
+    "privacy": "Private projects, conversations, photos and documents cannot be opened here. Every change is recorded in the log.",
     "search": "Name or email address",
     "searchButton": "Search",
-    "noResults": "Nobody found",
+    "noResults": "Nobody found.",
     "joined": "Joined on {date}",
-    "projects": "{count, plural, =0 {# projects} one {# project} other {# projects}}",
-    "conversations": "{count, plural, =0 {# conversations} one {# conversation} other {# conversations}}",
+    "projects": "{count, plural, =0 {0 projects} one {# project} other {# projects}}",
+    "conversations": "{count, plural, =0 {0 conversations} one {# conversation} other {# conversations}}",
     "role": "Role",
-    "roles": { "user": "User", "reviewer": "Reviewer", "admin": "Administrator" },
-    "roleHelp": "A reviewer approves content and practical tasks; an administrator can also manage people and settings.",
-    "roleConfirm": "Make {name} {role}?",
+    "roles": {
+      "user": "User",
+      "reviewer": "Reviewer",
+      "admin": "Administrator"
+    },
+    "roleHelp": "A reviewer approves content and practical tasks. An administrator can also manage people, plans and settings.",
+    "roleConfirm": "Change {name}'s role to {role}?",
     "plan": "Plan",
     "save": "Save",
     "saved": "Saved",
     "lastAdmin": "This is the last administrator. Make somebody else an administrator first.",
     "sharingPaused": "Sharing paused until {date}",
     "pauseSharing": "Pause sharing",
-    "pauseDays": "{count, plural, one {For # day} other {For # days}}",
-    "pauseReason": "Reason (the person sees it)",
-    "resumeSharing": "Allow sharing again",
-    "name": "Name",
-    "email": "Email",
-    "actions": "Actions",
-    "planSaved": "Plan saved",
-    "roleSaved": "Role saved",
-    "sharingPausedSaved": "Sharing paused",
-    "sharingResumed": "Sharing allowed again",
-    "noSharingPause": "Sharing is allowed",
-    "changePlan": "Change plan",
-    "error": "Could not save that change. Try again.",
+    "pauseDays": "{count, plural, =0 {for 0 days} one {for # day} other {for # days}}",
+    "pauseReason": "Reason (shown to the person)",
+    "resumeSharing": "Allow sharing",
+    "error": "This could not be saved or loaded. Try again.",
     "reasonRequired": "Write a short reason.",
-    "days": "Days"
+    "pauseLength": "How long",
+    "pages": "Pages of the list",
+    "previous": "Previous",
+    "next": "Next",
+    "page": "Page {page} of {pages}"
   },
   "usage": {
     "title": "AI use",
     "period": "The last 30 days",
-    "dayNote": "Days follow the clock of the computer Sanad runs on, like the budget.",
+    "dayNote": "Days follow the clock of the computer Sanad runs on, just like the daily budget.",
     "budgetToday": "Today: {spent} of {budget}",
     "byDay": "Cost by day",
     "byPurpose": "By purpose",
@@ -67,26 +95,26 @@
     "calls": "Calls",
     "failures": "Failed",
     "tokens": "Tokens",
-    "tokensHelp": "Tokens are the small pieces of text the AI reads and writes; the price is counted by them.",
+    "tokensHelp": "Tokens are the small pieces of text the AI reads and writes; the cost is counted by them.",
     "cost": "Cost",
     "chartLabel": "Cost by day, highest {cost} on {date}",
-    "empty": "No AI use in this time",
+    "empty": "No AI use during this period.",
     "projectsTitle": "Projects",
-    "projectsTotal": "Total",
     "projectsRunning": "Running",
     "projectsFinished": "Finished",
     "outcomesTitle": "Final checks",
     "outcomeSolved": "Solved",
     "outcomePartly": "Partly solved",
     "outcomeNotSolved": "Not solved",
-    "outcomeHanded": "Handed to a professional",
     "maskedTitle": "Values left out",
-    "maskedHelp": "How often a guide says to look up a value because no source had it.",
+    "maskedHelp": "How often a guide told the reader to look up a value because no source had it.",
+    "projectsTotal": "Total",
+    "outcomeHanded": "Handed to a professional",
     "budgetLeft": "{amount} left today"
   },
   "domains": {
     "title": "Manufacturer websites",
-    "help": "Manuals from these sites count as official, so add only a site that you checked belongs to the manufacturer.",
+    "help": "Manuals from these websites count as official. Add a website only after checking that it belongs to the manufacturer.",
     "domain": "Website",
     "domainPlaceholder": "bosch-home.com",
     "manufacturer": "Manufacturer",
@@ -95,33 +123,36 @@
     "add": "Add",
     "added": "Added",
     "remove": "Remove",
-    "removeConfirm": "Remove {domain}? Manuals from it no longer count as official.",
-    "invalid": "Type only the site's name, without https and without a page.",
-    "tooBroad": "This name is shared by many websites; type the manufacturer's own site.",
-    "exists": "This site is already in the list",
+    "removeConfirm": "Remove {domain}? Manuals from this website will no longer count as official.",
+    "invalid": "Type only the website name, without https and without a page path.",
+    "tooBroad": "This name is shared by many websites. Type the manufacturer's own website instead.",
+    "exists": "This website is already in the list.",
     "noteRequired": "Write how you checked it.",
-    "listTitle": "Sites in the list"
+    "listTitle": "Websites in the list",
+    "empty": "No websites yet.",
+    "error": "This could not be saved. Try again.",
+    "addedDocuments": "{count, plural, =0 {New manuals from this website count as official from now on.} one {# saved document was updated, and new manuals from this website count as official.} other {# saved documents were updated, and new manuals from this website count as official.}}"
   },
   "sources": {
     "title": "Document sources",
-    "help": "Manuals the app found on the web; confirm that the document really belongs to this manufacturer and model.",
+    "help": "Manuals the app found on the web. Confirm each one only after checking that it really belongs to this manufacturer and model.",
     "foundAt": "Found at",
     "model": "Model",
     "confirm": "Confirm",
     "confirmed": "Confirmed",
-    "empty": "Nothing to confirm",
-    "document": "Title",
-    "manufacturer": "Manufacturer"
+    "empty": "Nothing to confirm.",
+    "manufacturer": "Manufacturer",
+    "unknown": "Not known",
+    "error": "This could not be confirmed. Try again."
   },
   "settings": {
     "title": "Settings",
     "font": "Arabic font",
-    "fontHelp": "Used for everybody who has not chosen a font for themselves.",
+    "fontHelp": "Used as the default for everybody who has not chosen a font for themselves.",
     "autoPublish": "Publish low-risk pieces automatically",
-    "autoPublishHelp": "Only pieces with low risk and no finding in both checks; they carry the label for unreviewed AI text. Off means a person publishes every piece.",
+    "autoPublishHelp": "Applies only to low-risk pieces where both automatic checks and the second reading found no problem; they carry the label for unreviewed AI text. Leaving this off means a person publishes every piece.",
     "saved": "Saved",
-    "fontSaved": "Default font saved",
-    "autoPublishSaved": "Automatic publishing saved",
-    "error": "Could not save the setting. Try again."
+    "description": "Settings that apply to everybody who uses Sanad.",
+    "error": "The settings could not be saved. Try again."
   }
 }
diff --git a/projects/sanad/product/messages/en/documents.json b/projects/sanad/product/messages/en/documents.json
index 9126b4a..a012748 100644
--- a/projects/sanad/product/messages/en/documents.json
+++ b/projects/sanad/product/messages/en/documents.json
@@ -128,6 +128,7 @@
     "pdf_corrupt": "This PDF appears broken or unreadable and could not be processed.",
     "empty_document": "No readable content was found in this document.",
     "document_limit_reached": "You have reached your plan's limit of {maxDocuments} saved documents. Delete an older manual to make room for a new one.",
-    "internal": "Could not process this document right now. Please try again."
+    "internal": "Could not process this document right now. Please try again.",
+    "storage_limit_reached": "Your storage is full, so this document could not be saved. Delete files you no longer need, then try again."
   }
 }
diff --git a/projects/sanad/product/messages/en/plans.json b/projects/sanad/product/messages/en/plans.json
index bb87071..f4a47f4 100644
--- a/projects/sanad/product/messages/en/plans.json
+++ b/projects/sanad/product/messages/en/plans.json
@@ -2,25 +2,25 @@
   "page": {
     "eyebrow": "Your plan",
     "title": "Plans and use",
-    "description": "See what you have used and what each plan includes.",
+    "description": "See what you have used so far and what each plan includes.",
     "currentPlan": "Your plan: {plan}",
     "throughGroup": "Through the group {group}",
-    "adminUnlimited": "Your use is counted, but as an administrator you are not limited.",
+    "adminUnlimited": "As an administrator, your use is counted for records but is not limited.",
     "usageTitle": "What you have used",
     "allPlansTitle": "All plans",
     "includes": "Includes",
     "yourPlanBadge": "Your plan",
     "priceNotSet": "Price not set",
     "noPayment": "Payment is not set up in this version.",
-    "howToChange": "An administrator sets plans. Ask them if you need another one.",
+    "howToChange": "An administrator sets plans in this version. Ask your administrator if you need a different plan.",
     "alwaysFreeTitle": "Always free, in every plan",
-    "alwaysFree": "All lessons, safety information, emergency help, your existing guides and your records stay available.",
-    "perPersonNote": "In a group, every member gets these amounts for themselves; nothing is shared out.",
+    "alwaysFree": "All lessons, safety information, emergency help, your existing guides, your records, sharing, and downloading or deleting your own data are never limited. In a running high-risk project, the assistant keeps answering even at the limit.",
+    "perPersonNote": "In a group, every member gets these full amounts for themselves; nothing is shared out.",
     "openLink": "Plans and use"
   },
   "metrics": {
     "guides": "New guides",
-    "expert_messages": "Messages to the expert and the assistant",
+    "expert_messages": "Messages to the expert and assistant",
     "manual_searches": "Manual searches",
     "illustrations": "AI pictures",
     "documents": "Saved manuals and documents",
@@ -28,13 +28,13 @@
     "members": "People in the group"
   },
   "amounts": {
-    "guides": "{count, plural, =0 {No new guides a month} one {# new guide a month} other {# new guides a month}}",
-    "expert_messages": "{count, plural, =0 {No messages a day} one {# message a day} other {# messages a day}}",
-    "manual_searches": "{count, plural, =0 {No manual searches a day} one {# manual search a day} other {# manual searches a day}}",
-    "illustrations": "{count, plural, =0 {No AI pictures a month} one {# AI picture a month} other {# AI pictures a month}}",
-    "documents": "{count, plural, =0 {No saved manuals and documents} one {# saved manual or document} other {# saved manuals and documents}}",
+    "guides": "{count, plural, =0 {0 new guides a month} one {# new guide a month} other {# new guides a month}}",
+    "expert_messages": "{count, plural, =0 {0 messages a day} one {# message a day} other {# messages a day}}",
+    "manual_searches": "{count, plural, =0 {0 manual searches a day} one {# manual search a day} other {# manual searches a day}}",
+    "illustrations": "{count, plural, =0 {0 AI pictures a month} one {# AI picture a month} other {# AI pictures a month}}",
+    "documents": "{count, plural, =0 {0 saved manuals and documents} one {# saved manual or document} other {# saved manuals and documents}}",
     "storage": "{size} of storage",
-    "members": "{count, plural, =0 {For one person} one {Up to # person besides you} other {Up to # people besides you}}",
+    "members": "{count, plural, =0 {Up to 0 people besides you} one {Up to # person besides you} other {Up to # people besides you}}",
     "noMembers": "For one person"
   },
   "usage": {
@@ -54,31 +54,31 @@
       "members": "The group is full"
     },
     "used": "You have used {used} of {limit}.",
-    "resetsAt": "You can go on from {date}.",
-    "makeRoomDocuments": "Delete a manual you no longer need to add a new one.",
+    "resetsAt": "You can continue from {date}.",
+    "makeRoomDocuments": "Delete a manual you no longer need to make room for a new one.",
     "makeRoomStorage": "Delete files you no longer need to make room.",
     "makeRoomMembers": "Remove a member or cancel an open invitation to make room.",
-    "stillWorks": "Lessons, safety information, emergency numbers and your existing guides still work.",
+    "stillWorks": "Lessons, safety information, emergency help and your existing guides still work.",
     "textKept": "What you wrote is still in the box.",
     "seePlans": "See plans and use",
     "picturesSkipped": "Some pictures were left out because this month's AI pictures are used up. The guide is complete without them."
   },
   "group": {
     "title": "Your group",
-    "intro": "People you invite use this plan's amounts, each for themselves.",
+    "intro": "Invite people to your group so each member gets this plan's full amounts for themselves. Nothing is pooled or shared out.",
     "name": "Group name",
     "namePlaceholder": "Al-Noor vocational training centre",
     "create": "Create group",
     "rename": "Rename",
     "members": "Members",
-    "memberCount": "{count, plural, =0 {# of {limit} people} one {# of {limit} person} other {# of {limit} people}}",
-    "noMembers": "Nobody has joined yet",
+    "memberCount": "{count, plural, =0 {0 of {limit} people} one {# of {limit} people} other {# of {limit} people}}",
+    "noMembers": "Nobody has joined yet.",
     "inviteTitle": "Invite somebody",
     "inviteEmail": "Their email address",
-    "inviteEmailHelp": "Use the address they sign in to Sanad with.",
+    "inviteEmailHelp": "Enter the email address they use to sign in to Sanad.",
     "invite": "Make a code",
-    "codeTitle": "Your new code",
-    "codeOnce": "Copy it now: it is shown only this once, works for 14 days and only for {email}.",
+    "codeTitle": "Invitation code",
+    "codeOnce": "Copy this code now because it is shown only once. It works for 14 days and only for {email}.",
     "noEmail": "Sanad does not send emails, so pass the code on yourself.",
     "copyCode": "Copy code",
     "copied": "Code copied",
@@ -88,31 +88,35 @@
     "progressCourses": "Finished courses",
     "progressTasks": "Approved practical tasks",
     "progressNone": "Nothing finished yet",
-    "completedOn": "Finished on {date}",
-    "approvedOn": "Approved on {date}",
     "removeMember": "Remove",
-    "removeConfirm": "Remove {name}? They keep everything of their own and go back to their own plan.",
+    "removeConfirm": "Remove {name} from the group? They keep everything of their own and go back to their own plan.",
     "delete": "Delete group",
-    "deleteConfirm": "Delete the group {group}? Members go back to their own plans; nobody loses their own things.",
+    "deleteConfirm": "Delete the group {group}? Members go back to their own plans and nobody loses their own things.",
     "joinTitle": "Join a group",
-    "joinHelp": "Type the code the group's owner gave you.",
+    "joinHelp": "Type the invitation code the group's owner gave you.",
     "code": "Code",
     "checkCode": "Continue",
-    "codeWrong": "This code does not work for your account. Check it or ask for a new one.",
-    "tooManyTries": "Too many tries. Try again in an hour.",
+    "codeWrong": "This code does not work for your account. Check it carefully or ask the group's owner for a new one.",
+    "tooManyTries": "Too many tries. Please try again in an hour.",
     "consentTitle": "What {group} will see",
     "consentSees": "Your name, the courses you finish and your approved practical tasks.",
     "consentNever": "Never your projects, conversations, photos, documents or quiz answers.",
     "consentLeave": "You can leave at any time. The owner then sees nothing more, and you keep everything of yours.",
     "consentTick": "I agree that {group} sees this",
     "join": "Join",
-    "joined": "You have joined {group}",
+    "joined": "You have joined {group}.",
     "memberOf": "You are in the group {group}",
     "leave": "Leave group",
     "leaveConfirm": "Leave {group}? You go back to your own plan and keep everything of yours.",
-    "left": "You have left the group",
-    "alreadyInGroup": "You are already in a group; leave it first.",
-    "ownerCannotJoin": "You have a group of your own; delete it before joining another.",
-    "notInPlan": "Your plan is for one person, so it does not include a group."
+    "left": "You have left the group.",
+    "alreadyInGroup": "You are already in a group. Leave it first before joining another.",
+    "ownerCannotJoin": "You have a group of your own. Delete it before joining another.",
+    "notInPlan": "Your current plan is for one person.",
+    "completedOn": "Finished on {date}",
+    "approvedOn": "Approved on {date}",
+    "renamed": "Name changed.",
+    "failed": "This did not work. Check your connection and try again.",
+    "emailWrong": "This does not look like an email address. Check it and try again.",
+    "planEnded": "Your current plan has no group. Your group stays, but its members now use their own plans and you cannot invite anybody."
   }
 }
diff --git a/projects/sanad/product/messages/en/studio.json b/projects/sanad/product/messages/en/studio.json
index 96ea347..3a4b92c 100644
--- a/projects/sanad/product/messages/en/studio.json
+++ b/projects/sanad/product/messages/en/studio.json
@@ -1,7 +1,7 @@
 {
   "list": {
     "title": "Content",
-    "description": "Write new pieces, review them, and look after lessons and shared fixes.",
+    "description": "Write new pieces, review drafts, and look after academy lessons and shared fixes.",
     "new": "New piece",
     "tabs": {
       "review": "Waiting",
@@ -17,21 +17,27 @@
       "all": "All"
     },
     "empty": {
-      "review": "Nothing is waiting",
-      "pieces": "No pieces yet",
-      "lessons": "No lessons match",
-      "fixes": "No shared fixes match"
+      "review": "Nothing is waiting for review.",
+      "pieces": "No pieces yet.",
+      "lessons": "No lessons match these filters.",
+      "fixes": "No shared fixes match these filters."
     },
-    "reports": "{count, plural, =0 {# reports} one {# report} other {# reports}}",
-    "uses": "{count, plural, =0 {Used # times} one {Used # time} other {Used # times}}",
-    "solved": "{count, plural, =0 {Solved #} one {Solved #} other {Solved #}}",
-    "notSolved": "{count, plural, =0 {Not solved #} one {Not solved #} other {Not solved #}}",
+    "reports": "{count, plural, =0 {0 reports} one {# report} other {# reports}}",
+    "uses": "{count, plural, =0 {Used 0 times} one {Used # time} other {Used # times}}",
+    "solved": "Solved {count}",
+    "notSolved": "Not solved {count}",
     "outdated": "Check again",
     "updated": "Changed on {date}",
     "apply": "Show",
     "previous": "Previous",
     "next": "Next",
-    "page": "Page {page} of {pages}"
+    "page": "Page {page} of {pages}",
+    "pages": "Pages of the list",
+    "notFinished": "Writing did not finish",
+    "emptyHelp": {
+      "review": "Finished drafts, reported content and content to check again appear here.",
+      "filters": "Choose other filters to see more."
+    }
   },
   "kinds": {
     "lesson": "Lesson",
@@ -59,34 +65,41 @@
     "level": "Level",
     "module": "Module (for a lesson)",
     "replaceLesson": "Improve an existing lesson instead (optional)",
-    "replaceHelp": "The result opens as a draft in the lesson editor; readers keep seeing the present lesson.",
+    "replaceHelp": "The result opens as a draft in the lesson editor while readers keep seeing the current lesson.",
     "titleEn": "Title in English",
     "titleAr": "Title in Arabic",
     "titlePlaceholder": "Clean the filter of a split air conditioner",
     "firstLanguage": "Write first in",
-    "firstLanguageHelp": "It is always made in both languages; the second follows the first.",
+    "firstLanguageHelp": "Every piece is made in both languages, with the second language written from the first.",
     "objectives": "What the reader can do afterwards",
     "objectivesHelp": "2 to 6 points, one on each line.",
     "sources": "Your documents to use as sources",
-    "sourcesHelp": "Up to 5. Exact values (torque, pressure, electrical values) are used only when a source has them.",
-    "add": "Add to the list",
-    "batch": "{count, plural, =0 {# of 10 in the list} one {# of 10 in the list} other {# of 10 in the list}}",
+    "sourcesHelp": "Choose up to 5 ready documents. Exact values such as torque, pressure or electrical ratings are included only when a chosen source states them.",
+    "add": "Add to list",
+    "batch": "{count, plural, =0 {0 of 10 in the list} one {# of 10 in the list} other {# of 10 in the list}}",
     "remove": "Remove",
     "costTitle": "Expected cost",
-    "costAverage": "About {cost} for this list, from the average of earlier pieces.",
-    "costRough": "About {cost} for this list. This is a rough estimate, because there are few earlier pieces.",
+    "costAverage": "About {cost} for this list, based on the average of earlier pieces.",
+    "costRough": "About {cost} for this list. This is a rough estimate because there are few earlier pieces.",
     "budgetLeft": "{amount} of today's AI budget is left.",
-    "budgetOver": "This may cost more than is left today. Pieces that do not fit wait as drafts until tomorrow.",
+    "budgetOver": "This list may cost more than what is left today. Pieces that do not fit stay as drafts; start them again tomorrow.",
     "start": "Start writing",
     "started": "Writing has started. You can leave this page.",
-    "objectivesRange": "Write between 2 and 6 objectives, one on each line.",
+    "description": "Choose what to write. Nothing is published until it has been checked.",
+    "objectivesIn": "What the reader can do afterwards ({language})",
+    "objectivesRange": "Write 2 to 6 points in each language, one on each line.",
+    "objectivesMatch": "Write the same number of points in English and Arabic, in the same order.",
+    "moduleRequired": "Choose the module for the new lesson, or an existing lesson to improve.",
+    "noModules": "There is no module for this field and level.",
+    "chooseModule": "Choose a module",
+    "newLesson": "No, write a new lesson",
+    "added": "Added to the list below. Add another piece or start writing.",
     "batchFull": "The list already holds 10 pieces.",
     "sourcesMax": "Choose up to 5 documents.",
-    "required": "Fill in the kind, field, level and both titles.",
-    "noDocuments": "You have no ready documents of your own to use as sources.",
-    "addToList": "Add another piece",
-    "submit": "Start batch",
-    "startOver": "Start again"
+    "required": "Fill in the field and both titles.",
+    "noDocuments": "You have no ready documents to use as sources.",
+    "costFailed": "The expected cost could not be worked out. You can still start.",
+    "startOver": "Write more pieces"
   },
   "review": {
     "preview": "As readers see it",
@@ -94,26 +107,26 @@
     "arabic": "Arabic",
     "checksTitle": "Automatic checks",
     "checksClean": "The automatic checks found no problem. They do not prove that the text is right.",
-    "checksIssues": "{count, plural, =0 {# points to look at} one {# point to look at} other {# points to look at}}",
+    "checksIssues": "{count, plural, =0 {0 points to look at} one {# point to look at} other {# points to look at}}",
     "criticTitle": "Second reading by AI",
-    "criticClean": "The second reading found no problem. Read it yourself before you publish.",
+    "criticClean": "The second reading found no problem. Read the piece yourself before you publish.",
     "criticFailed": "The second reading could not run, so read this piece with extra care.",
     "quote": "In the text",
     "severity": {
       "low": "Small",
       "medium": "Medium",
       "high": "Serious",
-      "critical": "Serious danger"
+      "critical": "Dangerous"
     },
     "sourcesTitle": "Sources",
-    "noSources": "Written without a document as a source.",
+    "noSources": "Written without a document as a source",
     "reportsTitle": "Reports from readers",
     "risk": "Risk",
-    "raiseRisk": "Raise the risk",
+    "raiseRisk": "Raise risk",
     "publish": "Publish",
-    "publishHelp": "It is published with the label {label}.",
+    "publishHelp": "This piece will be published with the label \"{label}\".",
     "approveTitle": "Approve as an expert",
-    "approveHelp": "Tick all five only if you checked them yourself.",
+    "approveHelp": "Tick all five points only after you have checked each one yourself.",
     "checklist": {
       "correct": "The content is correct",
       "complete": "No step or tool is missing",
@@ -127,7 +140,7 @@
     "reasonPlaceholder": "The step about the capacitor must say to wait five minutes after unplugging.",
     "hide": "Hide",
     "show": "Show again",
-    "hideConfirm": "Hide it? Readers can no longer open it.",
+    "hideConfirm": "Hide this piece? Readers will no longer be able to open it.",
     "retry": "Write again",
     "failed": "Writing did not finish. Nothing was published.",
     "changedByOther": "Somebody else has already changed this. Reload to see the newest version.",
@@ -136,14 +149,29 @@
       "approved": "Approved",
       "returned": "Sent back",
       "hidden": "Hidden",
-      "saved": "New version saved; it waits for review"
+      "saved": "New version saved; it is waiting for review.",
+      "waiting": "It is waiting for review again.",
+      "riskRaised": "Risk raised."
     },
-    "noReports": "No reader reports.",
-    "reportReason": "Reason",
-    "reportDate": "Date",
+    "noReports": "No reports from readers.",
     "backToList": "Back to content",
     "returnedReason": "Sent back because",
-    "saveNote": "What changed (optional)"
+    "notWritten": "Not written yet.",
+    "criticNotRun": "This version was saved by a person. The second reading by AI only runs when AI writes the text.",
+    "checkSeverity": {
+      "error": "Must be fixed",
+      "warning": "Please check"
+    },
+    "quizTitle": "Quiz questions and answers",
+    "rightAnswer": "Right answer",
+    "replacesNote": "This text improves an existing lesson. When you publish it, it opens as a draft in the lesson editor; readers see it only after it is published there.",
+    "retryConfirm": "Write this piece again? The new text becomes a new version; this one is kept.",
+    "failedReason": {
+      "budget_reached": "Today's AI budget is used up. Start it again tomorrow.",
+      "ai_unavailable": "The AI is not set up. Start it again when it is.",
+      "ai_failed": "The AI did not answer as expected. Start it again.",
+      "other": "Start it again. If this keeps happening, look in the server log."
+    }
   },
   "versions": {
     "title": "Versions",
@@ -155,32 +183,33 @@
     "added": "Added",
     "removed": "Removed",
     "same": "No difference",
-    "restore": "Use this version again",
-    "restoreConfirm": "It becomes a new version and has to be reviewed again.",
+    "restore": "Use this version",
+    "restoreConfirm": "Use this version again? It will be saved as a new version and will need to be reviewed again.",
     "note": "What changed (optional)",
     "edit": "Edit",
-    "editLosesExpert": "After you save, the piece loses its expert review and waits for a new one. Readers keep seeing the published version until then.",
-    "compareTitle": "Changes",
-    "previousVersion": "Previous version",
-    "thisVersion": "This version",
-    "noChanges": "No changed blocks."
+    "editLosesExpert": "After you save, this piece loses its expert review and waits for a new one. Readers keep seeing the published version until then.",
+    "compareTitle": "Changes from version {from} to version {to}",
+    "closeCompare": "Close comparison",
+    "previousVersion": "Before",
+    "thisVersion": "After",
+    "none": "No earlier versions.",
+    "save": "Save as a new version",
+    "deletedAccount": "Deleted account",
+    "writtenByAi": "Written by AI",
+    "replacedBy": "Changed by {name}, {date}"
   },
   "outdated": {
     "label": "Check again after",
-    "help": "On this date it comes back to the waiting list.",
+    "help": "On this date the piece returns to the waiting list for a fresh look.",
     "stillCorrect": "Still correct",
-    "marked": "Checked. It comes back on {date}."
+    "marked": "Checked. It returns to the list on {date}."
   },
   "lessons": {
     "openEditor": "Edit lesson",
     "openHistory": "Versions",
     "approve": "Approve {language}",
-    "languageEn": "English",
-    "languageAr": "Arabic",
-    "markStillCorrect": "Mark as still correct",
-    "hide": "Hide",
-    "show": "Show again",
-    "outdated": "Outdated"
+    "openLesson": "Open lesson",
+    "hideConfirm": "Hide this lesson? Readers will no longer be able to open it."
   },
   "fixes": {
     "overview": "Overview",
@@ -189,22 +218,52 @@
     "troubleshooting": "If something goes wrong",
     "finalCheck": "Final check",
     "toQueue": "Send for review",
-    "checkFailed": "This change was not saved because the checks found a problem.",
+    "checkFailed": "This change was not saved because the automatic checks found a problem.",
+    "decide": "Decide about this fix",
+    "actionsHelp": "Approved fixes are offered to people with the same fault. Hidden fixes and fixes waiting for review are not.",
     "edit": "Edit text",
+    "editHelp": "Only the text can be changed here. After you save, the fix loses its expert review.",
     "save": "Save change",
-    "reportCount": "{count, plural, =0 {# reports} one {# report} other {# reports}}"
+    "saved": "Change saved.",
+    "linesHelp": "One on each line.",
+    "stepTitle": "Title of the step",
+    "problem": {
+      "sign": "Sign of a problem",
+      "cause": "Cause",
+      "action": "What to do"
+    },
+    "problems": {
+      "not_editable": "Tools, risk, sources and values with a source cannot be changed here.",
+      "privacy": "Remove phone numbers, email addresses and links.",
+      "claims": "Do not add new exact values. Say where to find the value instead.",
+      "safety": "The new text describes work that is more dangerous than the risk level of this fix.",
+      "raw_code": "Remove the code in curly brackets."
+    }
   },
   "reports": {
     "looked": "Looked at",
     "openCase": "Decide in moderation",
-    "noName": "Names of people who report are never shown."
+    "noName": "Names of people who send reports are never shown.",
+    "closed": "Already looked at"
   },
   "library": {
     "eyebrow": "Guide",
     "sectionTitle": "Guides for this field",
     "showAll": "Show all",
     "sources": "Sources",
-    "sourcesNote": "The documents themselves are not part of the page.",
-    "updated": "Last changed on {date}"
+    "sourcesNote": "Only the titles and publishers are listed here; the documents themselves are not part of this page.",
+    "updated": "Last changed on {date}",
+    "empty": "No guides for this field yet.",
+    "emptyHelp": "Look at the lessons of the field, or ask the expert."
+  },
+  "errors": {
+    "network": "This could not be saved. Check your connection and try again.",
+    "open_case": "This is decided in moderation, where a case is open.",
+    "lesson_in_editor": "This is now an academy lesson. Change it in the lesson editor and hide it on the Lessons tab.",
+    "lesson_draft_exists": "Somebody has an unfinished draft of this lesson. Publish it in the lesson editor first.",
+    "cannot_lower_risk": "The risk can be raised but never lowered.",
+    "module_required": "This lesson has no module, so it cannot be published.",
+    "invalid_date": "Choose a day after today.",
+    "slug_taken": "A lesson with this address already exists."
   }
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
index 1ac42ad..2879d45 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
@@ -1,17 +1,24 @@
 import { hasLocale } from 'next-intl';
 import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
-import { Badge, Card, LinkButton, PageHeader } from '@/components/ui';
+import { Badge, Card, LinkButton, Notice, PageHeader } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
 import { LessonBody } from '@/modules/academy/components/LessonBody';
-import { lessonContentSchema, type LessonContentPublic } from '@/modules/academy/types';
-import { StudioReportLookedAt } from '@/modules/studio/components/StudioReportLookedAt';
+import { lessonContentSchema, type LessonContent } from '@/modules/academy/types';
+import { diffLessonContents } from '@/modules/lesson-editor/diff';
+import { PieceEditForm } from '@/modules/studio/components/PieceEditForm';
+import { ReviewQuiz } from '@/modules/studio/components/ReviewQuiz';
+import { ReviewReports } from '@/modules/studio/components/ReviewReports';
 import { StudioReviewActions } from '@/modules/studio/components/StudioReviewActions';
+import { VersionDiff } from '@/modules/studio/components/VersionDiff';
 import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
 import { formatDate } from '@/modules/plans/components/format';
+import { lessonDiffEntries } from '@/modules/studio/diff-entries';
+import { editorNames } from '@/modules/studio/editor-names';
+import { publishedPieceHref } from '@/modules/studio/reader';
+import { isAcademyLesson, replacedLessonSlug } from '@/modules/studio/status';
 import {
-  compareStudioVersions,
   getStudioPieceDetail,
   listStudioVersions,
 } from '@/modules/studio/service';
@@ -29,18 +36,16 @@ function first(value: string | string[] | undefined): string | undefined {
   return Array.isArray(value) ? value[0] : value;
 }
 
-function publicContent(raw: unknown): LessonContentPublic | null {
+function readContent(raw: unknown): LessonContent | null {
   const parsed = lessonContentSchema.safeParse(raw);
-  if (!parsed.success) return null;
-  const full = parsed.data;
-  return {
-    ...full,
-    quiz: full.quiz.map((question) => ({
-      id: question.id,
-      question: question.question,
-      options: question.options,
-    })),
-  };
+  return parsed.success ? parsed.data : null;
+}
+
+function contentOf(version: { content: unknown } | undefined): {
+  en?: LessonContent;
+  ar?: LessonContent;
+} {
+  return (version?.content ?? {}) as { en?: LessonContent; ar?: LessonContent };
 }
 
 function issuesFromChecks(checks: unknown): StudioIssue[] {
@@ -57,6 +62,8 @@ function issuesFromChecks(checks: unknown): StudioIssue[] {
   return [];
 }
 
+const CRITIC_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;
+
 type CriticFindingView = {
   category?: string;
   severity?: string;
@@ -92,26 +99,22 @@ export default async function StudioPieceDetailPage({
   if (!detail) notFound();
   const { piece, brief, version, reports, sources } = detail;
   const stored = (version?.content ?? {}) as { en?: unknown; ar?: unknown };
-  const enContent = publicContent(stored.en);
-  const arContent = publicContent(stored.ar);
+  const enContent = readContent(stored.en);
+  const arContent = readContent(stored.ar);
   const issues = issuesFromChecks(version?.checks);
   const critic = criticFindings(version?.critic);
   const compareFrom = Number(first(query.compareFrom));
   const compareTo = Number(first(query.compareTo));
-  let comparison: Awaited<ReturnType<typeof compareStudioVersions>> | null = null;
-  if (
-    Number.isInteger(compareFrom) &&
-    Number.isInteger(compareTo) &&
-    compareFrom >= 1 &&
-    compareTo >= 1 &&
-    compareFrom !== compareTo
-  ) {
-    try {
-      comparison = await compareStudioVersions(id, compareFrom, compareTo);
-    } catch {
-      comparison = null;
-    }
-  }
+  const fromVersion = versions.find((row) => row.version === compareFrom);
+  const toVersion = versions.find((row) => row.version === compareTo);
+  const comparison =
+    fromVersion && toVersion && fromVersion !== toVersion
+      ? { from: contentOf(fromVersion), to: contentOf(toVersion) }
+      : null;
+  const names = await editorNames(versions.map((row) => row.editedBy));
+  const inAcademy = isAcademyLesson(piece);
+  const replaces = replacedLessonSlug(piece);
+  const lastError = (piece.brief as { lastError?: unknown }).lastError;
 
   return (
     <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="studio-piece-detail">
@@ -135,40 +138,91 @@ export default async function StudioPieceDetailPage({
         {version ? <Badge tone="neutral">{t('versions.version', { number: version.version })}</Badge> : null}
       </div>
 
+      {typeof lastError === 'string' && piece.status === 'draft' ? (
+        <Notice tone="danger">
+          {t('review.failed')}{' '}
+          {lastError === 'budget_reached' ||
+          lastError === 'ai_unavailable' ||
+          lastError === 'ai_failed'
+            ? t(`review.failedReason.${lastError}`)
+            : t('review.failedReason.other')}
+        </Notice>
+      ) : null}
+      {replaces ? (
+        <Notice tone="info">{t('review.replacesNote')}</Notice>
+      ) : null}
+      {inAcademy ? (
+        <Notice tone="info">
+          <span className="flex flex-col gap-2">
+            <span>{t('errors.lesson_in_editor')}</span>
+            <span className="flex flex-wrap gap-2">
+              <LinkButton href={publishedPieceHref(piece)} variant="secondary" size="md">
+                {t('lessons.openLesson')}
+              </LinkButton>
+              {user.role === 'admin' ? (
+                <LinkButton href={`/academy/lesson/${piece.slug}/edit`} variant="secondary" size="md">
+                  {t('lessons.openEditor')}
+                </LinkButton>
+              ) : null}
+            </span>
+          </span>
+        </Notice>
+      ) : null}
+
       <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
         <Card padding="lg" className="flex flex-col gap-6">
           <h2 className="text-lg font-semibold text-ink">{t('review.preview')}</h2>
-          <div className="flex flex-col gap-2">
-            <h3 className="text-base font-semibold text-ink">{t('review.english')}</h3>
-            {enContent ? <LessonBody content={enContent} /> : <p className="text-sm text-muted">{t('review.failed')}</p>}
-          </div>
-          <div className="flex flex-col gap-2" dir="rtl">
-            <h3 className="text-base font-semibold text-ink">{t('review.arabic')}</h3>
-            {arContent ? (
-              <LessonBody content={arContent} />
-            ) : (
-              <p className="text-sm text-muted">{t('review.failed')}</p>
-            )}
-          </div>
+          {(['en', 'ar'] as const).map((loc) => {
+            const content = loc === 'en' ? enContent : arContent;
+            return (
+              <section
+                key={loc}
+                lang={loc}
+                dir={loc === 'ar' ? 'rtl' : 'ltr'}
+                className="flex flex-col gap-2"
+              >
+                <p className="text-sm font-semibold text-muted">
+                  {loc === 'en' ? t('review.english') : t('review.arabic')}
+                </p>
+                <h3 className="text-base font-semibold text-ink">{brief.title[loc]}</h3>
+                <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
+                  {brief.objectives[loc].map((objective, index) => (
+                    <li key={index}>{objective}</li>
+                  ))}
+                </ul>
+                {content ? (
+                  <>
+                    <LessonBody content={content} />
+                    <ReviewQuiz quiz={content.quiz} />
+                  </>
+                ) : (
+                  <p className="text-sm text-muted">{t('review.notWritten')}</p>
+                )}
+              </section>
+            );
+          })}
         </Card>
 
         <div className="flex flex-col gap-4">
-          <StudioReviewActions
-            piece={{
-              id: piece.id,
-              status: piece.status,
-              latestVersion: piece.latestVersion,
-              riskLevel: piece.riskLevel,
-              returnReason: piece.returnReason,
-              publishedVersion: piece.publishedVersion,
-              outdatedAfter: piece.outdatedAfter ? String(piece.outdatedAfter) : null,
-            }}
-            version={version?.version ?? piece.latestVersion}
-          />
+          {inAcademy ? null : (
+            <StudioReviewActions
+              piece={{
+                id: piece.id,
+                status: piece.status,
+                latestVersion: piece.latestVersion,
+                riskLevel: piece.riskLevel,
+                returnReason: piece.returnReason,
+                publishedVersion: piece.publishedVersion,
+              }}
+              version={version?.version ?? null}
+            />
+          )}
 
           <Card padding="lg" className="flex flex-col gap-2" data-testid="checks-card">
             <h2 className="text-base font-semibold text-ink">{t('review.checksTitle')}</h2>
-            {issues.length === 0 ? (
+            {!version ? (
+              <p className="text-sm text-muted">{t('review.notWritten')}</p>
+            ) : issues.length === 0 ? (
               <p className="text-sm text-ink">{t('review.checksClean')}</p>
             ) : (
               <>
@@ -179,10 +233,10 @@ export default async function StudioPieceDetailPage({
                   {issues.map((issue, index) => (
                     <li key={`${issue.path}-${index}`} className="rounded-control border border-line p-2 text-sm">
                       <Badge tone={issue.severity === 'error' ? 'danger' : 'warning'}>
-                        {issue.severity}
+                        {t(`review.checkSeverity.${issue.severity === 'error' ? 'error' : 'warning'}`)}
                       </Badge>
-                      <p className="mt-1 text-ink">{issue.message}</p>
-                      <p className="text-xs text-muted">{issue.path}</p>
+                      <p dir="ltr" lang="en" className="mt-1 text-start text-ink">{issue.message}</p>
+                      <p dir="ltr" className="text-start text-xs text-muted">{issue.path}</p>
                     </li>
                   ))}
                 </ul>
@@ -192,17 +246,27 @@ export default async function StudioPieceDetailPage({
 
           <Card padding="lg" className="flex flex-col gap-2" data-testid="critic-card">
             <h2 className="text-base font-semibold text-ink">{t('review.criticTitle')}</h2>
-            {version?.criticError ? (
+            {!version ? (
+              <p className="text-sm text-muted">{t('review.notWritten')}</p>
+            ) : version.editedBy || (!critic && !version.criticError) ? (
+              <p className="text-sm text-ink">{t('review.criticNotRun')}</p>
+            ) : version.criticError ? (
               <p className="text-sm text-ink">{t('review.criticFailed')}</p>
             ) : critic && critic.length > 0 ? (
               <ul className="flex flex-col gap-2">
                 {critic.map((finding, index) => (
                   <li key={`${finding.quote}-${index}`} className="rounded-control border border-line p-2 text-sm">
                     <Badge tone={finding.severity === 'high' || finding.severity === 'critical' ? 'danger' : 'warning'}>
-                      {t(`review.severity.${finding.severity ?? 'low'}`)}
+                      {t(`review.severity.${CRITIC_SEVERITIES.find((item) => item === finding.severity) ?? 'low'}`)}
                     </Badge>
-                    <p className="mt-1 text-ink">“{finding.quote}”</p>
-                    <p className="text-sm text-muted">{finding.explanation}</p>
+                    <p className="mt-2 text-xs font-semibold text-muted">{t('review.quote')}</p>
+                    <blockquote dir="auto" className="border-s-2 border-line ps-2 text-ink">
+                      {finding.quote}
+                    </blockquote>
+                    <p dir="auto" className="mt-1 text-sm text-ink">{finding.explanation}</p>
+                    {finding.suggestion ? (
+                      <p dir="auto" className="mt-1 text-sm text-muted">{finding.suggestion}</p>
+                    ) : null}
                   </li>
                 ))}
               </ul>
@@ -219,8 +283,8 @@ export default async function StudioPieceDetailPage({
               <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
                 {sources.map((source) => (
                   <li key={source.id}>
-                    {source.title}
-                    {source.publisher ? ` — ${source.publisher}` : ''}
+                    <bdi>{source.title}</bdi>
+                    {source.publisher ? <> (<bdi>{source.publisher}</bdi>)</> : null}
                   </li>
                 ))}
               </ul>
@@ -233,97 +297,50 @@ export default async function StudioPieceDetailPage({
             {reports.length === 0 ? (
               <p className="text-sm text-muted">{t('review.noReports')}</p>
             ) : (
-              <ul className="flex flex-col gap-2">
-                {reports.map((report) => (
-                  <li key={report.id} className="rounded-control border border-line p-2 text-sm">
-                    <div className="flex flex-wrap items-center justify-between gap-2">
-                      <span className="font-medium text-ink">{report.reason}</span>
-                      <span className="text-xs text-muted">
-                        {formatDate(report.createdAt, pageLocale)}
-                      </span>
-                    </div>
-                    {report.details ? <p className="mt-1 text-ink">{report.details}</p> : null}
-                    {report.status === 'open' || report.status === 'reviewing' ? (
-                      <div className="mt-2">
-                        <StudioReportLookedAt pieceId={piece.id} reportId={report.id} />
-                      </div>
-                    ) : (
-                      <p className="mt-1 text-xs text-muted">{report.status}</p>
-                    )}
-                  </li>
-                ))}
-              </ul>
+              <ReviewReports targetId={piece.id} reports={reports} />
             )}
           </Card>
         </div>
       </div>
 
+      {enContent && arContent && version && !inAcademy && piece.status !== 'checking' ? (
+        <PieceEditForm
+          key={version.version}
+          pieceId={piece.id}
+          version={version.version}
+          initial={{ en: enContent, ar: arContent }}
+        />
+      ) : null}
+
       {comparison ? (
         <Card padding="lg" className="flex flex-col gap-3" data-testid="version-compare">
           <h2 className="text-base font-semibold text-ink">
-            {t('versions.compareTitle')}: {t('versions.version', { number: compareFrom })} →{' '}
-            {t('versions.version', { number: compareTo })}
+            {t('versions.compareTitle', { from: compareFrom, to: compareTo })}
           </h2>
-          <LinkButton href={`/admin/content/${piece.id}`} variant="quiet" size="md">
-            {t('versions.compare')}
-          </LinkButton>
-          {(['en', 'ar'] as const).map((loc) => {
-            const diff = comparison[loc];
-            const changed = diff.blocks.filter((block) => block.status !== 'unchanged');
-            return (
-              <div key={loc} className="flex flex-col gap-2" dir={loc === 'ar' ? 'rtl' : 'ltr'}>
-                <h3 className="text-sm font-semibold text-ink">
-                  {loc === 'en' ? t('review.english') : t('review.arabic')}
-                </h3>
-                {changed.length === 0 ? (
-                  <p className="text-sm text-muted">{t('versions.same')}</p>
-                ) : (
-                  <ul className="flex flex-col gap-2">
-                    {changed.map((block) => (
-                      <li key={`${loc}-${block.index}`} className="rounded-control border border-line p-2 text-sm">
-                        <Badge tone={block.status === 'added' ? 'success' : block.status === 'removed' ? 'danger' : 'warning'}>
-                          {block.status === 'added'
-                            ? t('versions.added')
-                            : block.status === 'removed'
-                              ? t('versions.removed')
-                              : t('versions.changed')}
-                        </Badge>
-                        {block.changes.length > 0 ? (
-                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
-                            <div>
-                              <p className="text-xs font-semibold text-muted">{t('versions.previousVersion')}</p>
-                              {block.changes.map((change) => (
-                                <p key={change.path} className="text-ink">{change.before}</p>
-                              ))}
-                            </div>
-                            <div>
-                              <p className="text-xs font-semibold text-muted">{t('versions.thisVersion')}</p>
-                              {block.changes.map((change) => (
-                                <p key={change.path} className="text-ink">{change.after}</p>
-                              ))}
-                            </div>
-                          </div>
-                        ) : (
-                          <p className="mt-1 text-muted">
-                            {block.status === 'added'
-                              ? JSON.stringify(block.current)
-                              : JSON.stringify(block.previous)}
-                          </p>
-                        )}
-                      </li>
-                    ))}
-                  </ul>
+          <div>
+            <LinkButton href={`/admin/content/${piece.id}`} variant="quiet" size="md">
+              {t('versions.closeCompare')}
+            </LinkButton>
+          </div>
+          {(['en', 'ar'] as const).map((loc) => (
+            <section key={loc} className="flex flex-col gap-2" dir={loc === 'ar' ? 'rtl' : 'ltr'}>
+              <h3 className="text-sm font-semibold text-ink">
+                {loc === 'en' ? t('review.english') : t('review.arabic')}
+              </h3>
+              <VersionDiff
+                entries={lessonDiffEntries(
+                  diffLessonContents(comparison.from[loc], comparison.to[loc]),
+                  comparison.from[loc],
+                  comparison.to[loc],
                 )}
-              </div>
-            );
-          })}
+              />
+            </section>
+          ))}
         </Card>
       ) : null}
 
       <Card padding="lg" className="flex flex-col gap-3" data-testid="versions-card">
         <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
-        <p className="text-sm text-muted">{t('versions.restoreConfirm')}</p>
-        <p className="text-sm text-muted">{t('versions.editLosesExpert')}</p>
         <ul className="flex flex-col gap-2">
           {versions.map((row, index) => {
             const previous = versions[index + 1];
@@ -334,16 +351,16 @@ export default async function StudioPieceDetailPage({
                     {t('versions.version', { number: row.version })}
                   </span>
                   <span className="text-xs text-muted">
-                    {row.editedBy
-                      ? t('versions.by', {
-                          name: row.editedBy,
-                          date: formatDate(row.createdAt.toISOString(), pageLocale),
-                        })
-                      : t('versions.byDeleted', {
-                          date: formatDate(row.createdAt.toISOString(), pageLocale),
-                        })}
+                    {t('versions.by', {
+                      name:
+                        (row.editedBy ? names.get(row.editedBy) : undefined) ??
+                        (row.critic === null && row.criticError === null
+                          ? t('versions.deletedAccount')
+                          : t('versions.writtenByAi')),
+                      date: formatDate(row.createdAt.toISOString(), pageLocale),
+                    })}
                   </span>
-                  {row.note ? <span className="text-xs text-muted">{row.note}</span> : null}
+                  {row.note ? <span dir="auto" className="text-xs text-muted">{row.note}</span> : null}
                 </div>
                 <div className="flex flex-wrap gap-2">
                   {previous ? (
@@ -355,7 +372,16 @@ export default async function StudioPieceDetailPage({
                       {t('versions.compare')}
                     </LinkButton>
                   ) : null}
-                  <VersionRestoreButton kind="piece" id={piece.id} version={row.version} />
+                  {row.version !== piece.latestVersion &&
+                  !inAcademy &&
+                  piece.status !== 'checking' ? (
+                    <VersionRestoreButton
+                      kind="piece"
+                      id={piece.id}
+                      version={row.version}
+                      currentVersion={piece.latestVersion}
+                    />
+                  ) : null}
                 </div>
               </li>
             );
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx
index b9e860a..4e83c5d 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx
@@ -7,16 +7,21 @@ import { routing } from '@/i18n/routing';
 import { formatDate } from '@/modules/plans/components/format';
 import { FixActions } from '@/modules/studio/components/FixActions';
 import { FixEditForm } from '@/modules/studio/components/FixEditForm';
-import { StudioReportLookedAt } from '@/modules/studio/components/StudioReportLookedAt';
+import { ReviewReports } from '@/modules/studio/components/ReviewReports';
+import { VersionDiff } from '@/modules/studio/components/VersionDiff';
 import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
-import { getAdminFix } from '@/modules/studio/fixes-admin';
+import { editorNames } from '@/modules/studio/editor-names';
+import { diffFixContents, getAdminFix } from '@/modules/studio/fixes-admin';
 import { requirePageUser } from '@/server/auth';
 
 export const dynamic = 'force-dynamic';
 
-type FixDetailPageProps = { params: Promise<{ locale: string; id: string }> };
+type FixDetailPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
 
-export default async function FixDetailPage({ params }: FixDetailPageProps) {
+export default async function FixDetailPage({ params, searchParams }: FixDetailPageProps) {
   const { locale, id } = await params;
   if (!hasLocale(routing.locales, locale)) notFound();
   setRequestLocale(locale);
@@ -30,11 +35,15 @@ export default async function FixDetailPage({ params }: FixDetailPageProps) {
   ]);
   if (!result) notFound();
   const { fix, content, versions, reports } = result;
+  const compareFrom = Number((await searchParams).compareFrom);
+  const older = versions.find((row) => row.version === compareFrom);
+  const changes = older ? diffFixContents(older.content, content).changed : null;
+  const names = await editorNames(versions.map((row) => row.editedBy));
   return (
     <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="studio-fix-detail">
       <PageHeader
         eyebrow={t('list.tabs.fixes')}
-        title={`${fix.productType} — ${fix.faultKey}`}
+        title={`${fix.productType}: ${fix.faultKey}`}
         description={t('list.updated', { date: formatDate(fix.updatedAt, pageLocale) })}
         backHref="/admin/content?tab=fixes"
         backLabel={t('review.backToList')}
@@ -57,7 +66,7 @@ export default async function FixDetailPage({ params }: FixDetailPageProps) {
       </p>
 
       <Card padding="lg" className="flex flex-col gap-3">
-        <h2 className="text-base font-semibold text-ink">{t('review.preview')}</h2>
+        <h2 className="text-base font-semibold text-ink">{t('fixes.decide')}</h2>
         {fix.openCaseId ? (
           <div>
             <LinkButton href="/moderation" variant="secondary" size="md">
@@ -75,42 +84,43 @@ export default async function FixDetailPage({ params }: FixDetailPageProps) {
         {reports.length === 0 ? (
           <p className="text-sm text-muted">{t('review.noReports')}</p>
         ) : (
-          <ul className="flex flex-col gap-2">
-            {reports.map((report) => (
-              <li key={report.id} className="rounded-control border border-line p-2 text-sm">
-                <div className="flex flex-wrap items-center justify-between gap-2">
-                  <span className="font-medium text-ink">{report.reason}</span>
-                  <span className="text-xs text-muted">
-                    {formatDate(report.createdAt, pageLocale)}
-                  </span>
-                </div>
-                {report.details ? <p className="mt-1 text-ink">{report.details}</p> : null}
-                {!fix.openCaseId &&
-                (report.status === 'open' || report.status === 'reviewing') ? (
-                  <div className="mt-2">
-                    <StudioReportLookedAt pieceId={fix.id} reportId={report.id} />
-                  </div>
-                ) : null}
-              </li>
-            ))}
-          </ul>
+          <ReviewReports
+            targetId={fix.id}
+            reports={reports}
+            decidedElsewhere={fix.openCaseId !== null}
+          />
         )}
-        {fix.openCaseId ? (
+      </Card>
+
+      {fix.openCaseId ? null : (
+        <FixEditForm key={fix.version} fixId={fix.id} version={fix.version} initial={content} />
+      )}
+
+      {changes ? (
+        <Card padding="lg" className="flex flex-col gap-3" data-testid="version-compare">
+          <h2 className="text-base font-semibold text-ink">
+            {t('versions.compareTitle', { from: compareFrom, to: fix.version })}
+          </h2>
           <div>
-            <LinkButton href="/moderation" variant="secondary" size="md">
-              {t('reports.openCase')}
+            <LinkButton href={`/admin/content/fix/${fix.id}`} variant="quiet" size="md">
+              {t('versions.closeCompare')}
             </LinkButton>
           </div>
-        ) : null}
-      </Card>
-
-      <FixEditForm key={fix.version} fixId={fix.id} initial={content} />
+          <VersionDiff
+            entries={changes.map((change) => ({
+              key: change.path,
+              status: change.before ? (change.after ? 'changed' : 'removed') : 'added',
+              before: change.before ? [change.before] : [],
+              after: change.after ? [change.after] : [],
+            }))}
+          />
+        </Card>
+      ) : null}
 
       <Card padding="lg" className="flex flex-col gap-3">
         <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
-        <p className="text-sm text-muted">{t('versions.restoreConfirm')}</p>
         {versions.length === 0 ? (
-          <p className="text-sm text-muted">{t('versions.same')}</p>
+          <p className="text-sm text-muted">{t('versions.none')}</p>
         ) : (
           <ul className="flex flex-col gap-2">
             {versions.map((row) => (
@@ -120,16 +130,32 @@ export default async function FixDetailPage({ params }: FixDetailPageProps) {
                     {t('versions.version', { number: row.version })}
                   </span>
                   <span className="text-xs text-muted">
-                    {row.editedBy
-                      ? t('versions.by', {
-                          name: row.editedBy,
-                          date: formatDate(row.createdAt, pageLocale),
-                        })
-                      : t('versions.byDeleted', { date: formatDate(row.createdAt, pageLocale) })}
+                    {t('versions.replacedBy', {
+                      name:
+                        (row.editedBy ? names.get(row.editedBy) : undefined) ??
+                        t('versions.deletedAccount'),
+                      date: formatDate(row.createdAt, pageLocale),
+                    })}
                   </span>
-                  {row.note ? <span className="text-xs text-muted">{row.note}</span> : null}
+                  {row.note ? <span dir="auto" className="text-xs text-muted">{row.note}</span> : null}
+                </div>
+                <div className="flex flex-wrap gap-2">
+                  <LinkButton
+                    href={`/admin/content/fix/${fix.id}?compareFrom=${row.version}`}
+                    variant="quiet"
+                    size="md"
+                  >
+                    {t('versions.compare')}
+                  </LinkButton>
+                  {fix.openCaseId ? null : (
+                    <VersionRestoreButton
+                      kind="fix"
+                      id={fix.id}
+                      version={row.version}
+                      currentVersion={fix.version}
+                    />
+                  )}
                 </div>
-                <VersionRestoreButton kind="fix" id={fix.id} version={row.version} />
               </li>
             ))}
           </ul>
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx
index 9e13cfe..49ec22a 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx
@@ -31,21 +31,32 @@ export default async function StudioNewPiecePage({ params }: NewPiecePageProps)
       .orderBy(asc(documents.title))
       .limit(100),
     db
-      .select({ slug: courses.slug, title: courses.title })
+      .select({
+        slug: courses.slug,
+        title: courses.title,
+        categorySlug: courses.categorySlug,
+        level: courses.level,
+      })
       .from(courses)
       .orderBy(asc(courses.level), asc(courses.sort), asc(courses.slug))
       .limit(500),
     db
-      .select({ slug: lessons.slug, title: lessons.title })
+      .select({
+        slug: lessons.slug,
+        title: lessons.title,
+        categorySlug: courses.categorySlug,
+        level: courses.level,
+      })
       .from(lessons)
-      .orderBy(asc(lessons.slug))
+      .innerJoin(courses, eq(lessons.courseId, courses.id))
+      .orderBy(asc(courses.level), asc(courses.sort), asc(lessons.sort))
       .limit(1000),
   ]);
   return (
     <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
       <PageHeader
         title={t('form.title')}
-        description={t('list.description')}
+        description={t('form.description')}
         backHref="/admin/content"
         backLabel={t('review.backToList')}
       />
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
index 01b54d3..aa26c8b 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
@@ -36,7 +36,7 @@ function lessonTitle(title: Record<string, unknown>, locale: 'en' | 'ar'): strin
   const value = title[locale];
   if (typeof value === 'string' && value.trim()) return value;
   const other = title[locale === 'en' ? 'ar' : 'en'];
-  return typeof other === 'string' && other.trim() ? other : '—';
+  return typeof other === 'string' && other.trim() ? other : '';
 }
 
 const TABS = ['review', 'pieces', 'lessons', 'fixes'] as const;
@@ -66,14 +66,31 @@ export default async function AdminContentPage({ params, searchParams }: Content
     getTopCategories(),
   ]);
 
+  const kindFilter = STUDIO_KINDS.find((value) => value === kind);
   const reviewPieces =
-    tab === 'review' ? await listStudioPieces({ includeOutdated: true, page: 1 }) : null;
-  const reviewLessons =
-    tab === 'review' ? await listAdminLessons({ pageSize: 50 }) : null;
+    tab === 'review'
+      ? await listStudioPieces({
+          kind: kindFilter,
+          categorySlug: category || undefined,
+          reportedOnly,
+          includeOutdated: true,
+          page,
+        })
+      : null;
+  // Lessons have their own kind: a filter on another kind leaves them out.
+  const waitingLessons =
+    tab === 'review' && (!kindFilter || kindFilter === 'lesson')
+      ? await listAdminLessons({
+          categorySlug: category || undefined,
+          reportedOnly,
+          waitingOnly: true,
+          page,
+        })
+      : null;
   const pieces =
     tab === 'pieces'
       ? await listStudioPieces({
-          kind: (STUDIO_KINDS as readonly string[]).includes(kind) ? (kind as (typeof STUDIO_KINDS)[number]) : undefined,
+          kind: kindFilter,
           categorySlug: category || undefined,
           status: (STUDIO_STATUSES as readonly string[]).includes(status)
             ? (status as (typeof STUDIO_STATUSES)[number])
@@ -100,11 +117,19 @@ export default async function AdminContentPage({ params, searchParams }: Content
         })
       : null;
 
-  const waitingLessons =
-    reviewLessons?.items.filter(
-      (lesson) =>
-        lesson.reportCount > 0 || lesson.contents.some((content) => content.isOutdated),
-    ) ?? [];
+  const shown = { review: [reviewPieces, waitingLessons], pieces: [pieces], lessons: [lessons], fixes: [fixes] }[tab];
+  const pageCount = Math.max(
+    1,
+    ...shown.map((list) => (list ? Math.ceil(list.total / list.pageSize) : 1)),
+  );
+  const pageHref = (target: number) => {
+    const search = new URLSearchParams({ tab, page: String(target) });
+    if (kind) search.set('kind', kind);
+    if (category) search.set('category', category);
+    if (status) search.set('status', status);
+    if (reportedOnly) search.set('reportedOnly', '1');
+    return `/admin/content?${search.toString()}`;
+  };
 
   const renderPieceRows = (items: NonNullable<typeof pieces>['items']) => (
     <ul className="flex flex-col gap-3" data-testid="studio-pieces-list">
@@ -127,6 +152,9 @@ export default async function AdminContentPage({ params, searchParams }: Content
                 {reportCount > 0 ? (
                   <Badge tone="warning">{t('list.reports', { count: reportCount })}</Badge>
                 ) : null}
+                {piece.status === 'draft' && (piece.brief as { lastError?: unknown }).lastError ? (
+                  <Badge tone="danger">{t('list.notFinished')}</Badge>
+                ) : null}
               </div>
             </div>
             <p className="text-sm text-muted">
@@ -166,6 +194,7 @@ export default async function AdminContentPage({ params, searchParams }: Content
                 id: lesson.id,
                 slug: lesson.slug,
                 holdCaseId: lesson.holdCaseId,
+                heldByAdmin: lesson.heldByAdmin,
                 reports: lesson.reports,
                 contents: lesson.contents.map((content) => ({
                   id: content.id,
@@ -215,15 +244,17 @@ export default async function AdminContentPage({ params, searchParams }: Content
       <Card padding="lg">
         <form method="get" className="flex flex-wrap items-end gap-3">
           <input type="hidden" name="tab" value={tab} />
-          <label className="flex flex-col gap-1 text-sm text-ink">
-            <span className="font-medium">{t('list.filters.kind')}</span>
-            <select name="kind" defaultValue={kind} className="min-h-11 rounded-control border border-line bg-card px-3">
-              <option value="">{t('list.filters.all')}</option>
-              {STUDIO_KINDS.map((value) => (
-                <option key={value} value={value}>{t(`kinds.${value}`)}</option>
-              ))}
-            </select>
-          </label>
+          {tab === 'review' || tab === 'pieces' ? (
+            <label className="flex flex-col gap-1 text-sm text-ink">
+              <span className="font-medium">{t('list.filters.kind')}</span>
+              <select name="kind" defaultValue={kind} className="min-h-11 rounded-control border border-line bg-card px-3">
+                <option value="">{t('list.filters.all')}</option>
+                {STUDIO_KINDS.map((value) => (
+                  <option key={value} value={value}>{t(`kinds.${value}`)}</option>
+                ))}
+              </select>
+            </label>
+          ) : null}
           <label className="flex flex-col gap-1 text-sm text-ink">
             <span className="font-medium">{t('list.filters.field')}</span>
             <select name="category" defaultValue={category} className="min-h-11 rounded-control border border-line bg-card px-3">
@@ -233,15 +264,20 @@ export default async function AdminContentPage({ params, searchParams }: Content
               ))}
             </select>
           </label>
-          <label className="flex flex-col gap-1 text-sm text-ink">
-            <span className="font-medium">{t('list.filters.status')}</span>
-            <select name="status" defaultValue={status} className="min-h-11 rounded-control border border-line bg-card px-3">
-              <option value="">{t('list.filters.all')}</option>
-              {STUDIO_STATUSES.map((value) => (
-                <option key={value} value={value}>{t(`status.${value}`)}</option>
-              ))}
-            </select>
-          </label>
+          {tab === 'pieces' || tab === 'fixes' ? (
+            <label className="flex flex-col gap-1 text-sm text-ink">
+              <span className="font-medium">{t('list.filters.status')}</span>
+              <select name="status" defaultValue={status} className="min-h-11 rounded-control border border-line bg-card px-3">
+                <option value="">{t('list.filters.all')}</option>
+                {(tab === 'fixes'
+                  ? ([['active', 'published'], ['review', 'review'], ['hidden', 'hidden']] as const)
+                  : STUDIO_STATUSES.map((value) => [value, value] as const)
+                ).map(([value, label]) => (
+                  <option key={value} value={value}>{t(`status.${label}`)}</option>
+                ))}
+              </select>
+            </label>
+          ) : null}
           <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
             <input type="checkbox" name="reportedOnly" value="1" defaultChecked={reportedOnly} />
             <span>{t('list.filters.reportedOnly')}</span>
@@ -255,9 +291,14 @@ export default async function AdminContentPage({ params, searchParams }: Content
       {tab === 'review' ? (
         <div className="flex flex-col gap-6">
           {reviewPieces && reviewPieces.items.length > 0 ? renderPieceRows(reviewPieces.items) : null}
-          {waitingLessons.length > 0 ? renderLessonRows(waitingLessons) : null}
-          {(!reviewPieces || reviewPieces.items.length === 0) && waitingLessons.length === 0 ? (
-            <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.review')} text={t('list.description')} />
+          {waitingLessons && waitingLessons.items.length > 0 ? (
+            <section className="flex flex-col gap-3">
+              <h2 className="text-base font-semibold text-ink">{t('list.tabs.lessons')}</h2>
+              {renderLessonRows(waitingLessons.items)}
+            </section>
+          ) : null}
+          {(reviewPieces?.items.length ?? 0) + (waitingLessons?.items.length ?? 0) === 0 ? (
+            <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.review')} text={t('list.emptyHelp.review')} />
           ) : null}
         </div>
       ) : null}
@@ -265,14 +306,14 @@ export default async function AdminContentPage({ params, searchParams }: Content
         pieces && pieces.items.length > 0 ? (
           renderPieceRows(pieces.items)
         ) : (
-          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.pieces')} text={t('list.description')} />
+          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.pieces')} text={t('list.emptyHelp.filters')} />
         )
       ) : null}
       {tab === 'lessons' ? (
         lessons && lessons.items.length > 0 ? (
           renderLessonRows(lessons.items)
         ) : (
-          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.lessons')} text={t('list.description')} />
+          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.lessons')} text={t('list.emptyHelp.filters')} />
         )
       ) : null}
       {tab === 'fixes' ? (
@@ -283,7 +324,7 @@ export default async function AdminContentPage({ params, searchParams }: Content
                 <Card padding="md" className="flex flex-col gap-2">
                   <div className="flex flex-wrap items-start justify-between gap-2">
                     <Link href={`/admin/content/fix/${fix.id}`} className="text-base font-semibold text-ink underline-offset-4 hover:underline">
-                      {fix.productType} — {fix.faultKey}
+                      {fix.productType}: {fix.faultKey}
                     </Link>
                     <div className="flex flex-wrap items-center gap-2">
                       <Badge tone={fix.status === 'active' ? 'success' : fix.status === 'review' ? 'warning' : 'danger'}>
@@ -303,9 +344,26 @@ export default async function AdminContentPage({ params, searchParams }: Content
             ))}
           </ul>
         ) : (
-          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.fixes')} text={t('list.description')} />
+          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.fixes')} text={t('list.emptyHelp.filters')} />
         )
       ) : null}
+      {pageCount > 1 ? (
+        <nav className="flex flex-wrap items-center justify-between gap-3" aria-label={t('list.pages')}>
+          {page > 1 ? (
+            <LinkButton href={pageHref(page - 1)} variant="secondary" size="md">
+              {t('list.previous')}
+            </LinkButton>
+          ) : <span />}
+          <span className="text-sm text-muted">
+            {t('list.page', { page: Math.min(page, pageCount), pages: pageCount })}
+          </span>
+          {page < pageCount ? (
+            <LinkButton href={pageHref(page + 1)} variant="secondary" size="md">
+              {t('list.next')}
+            </LinkButton>
+          ) : <span />}
+        </nav>
+      ) : null}
     </div>
   );
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx
index 343f169..385bee6 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx
@@ -37,7 +37,7 @@ const ALL_CARDS: Array<{
   { key: 'usage', href: '/admin/usage', adminOnly: true },
   { key: 'regional', href: '/admin/regional', adminOnly: true, countKey: 'regionalWaiting' },
   { key: 'pictures', href: '/admin/lesson-pictures', adminOnly: true },
-  { key: 'domains', href: '/admin/domains', adminOnly: true, countKey: 'domainsCount' },
+  { key: 'domains', href: '/admin/domains', adminOnly: true },
   { key: 'sources', href: '/admin/sources', adminOnly: true, countKey: 'sourcesWaiting' },
   { key: 'settings', href: '/admin/settings', adminOnly: true },
 ];
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx
index 483b253..0408439 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx
@@ -27,7 +27,7 @@ export default async function AdminSettingsPage({ params }: AdminSettingsPagePro
   ]);
   return (
     <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
-      <PageHeader title={t('settings.title')} description={t('settings.fontHelp')} />
+      <PageHeader title={t('settings.title')} description={t('settings.description')} />
       <AdminSettingsClient initialFont={font} initialAutoPublish={autoPublish} />
     </div>
   );
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx
index ea01b94..9bfbda2 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx
@@ -27,7 +27,7 @@ export default async function AdminUsagePage({ params }: AdminUsagePageProps) {
   ) => string;
   return (
     <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="admin-usage-page">
-      <PageHeader title={t('usage.period')} description={t('usage.dayNote')} />
+      <PageHeader eyebrow={t('usage.period')} title={t('usage.title')} description={t('usage.dayNote')} />
       <UsageCharts report={report} t={translate} />
     </div>
   );
diff --git a/projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx
index 8fc2833..1de6da0 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx
@@ -6,6 +6,7 @@ import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
 import { isAppError } from '@/lib/errors';
 import { ExpertWorkspace } from '@/modules/expert/components/ExpertWorkspace';
+import { latestMessageIsEmergency } from '@/modules/expert/emergency';
 import { getConversation, listConversations } from '@/modules/expert/service';
 import type { ConversationDetailView } from '@/modules/expert/types';
 import { aiStatus } from '@/server/ai';
@@ -64,6 +65,8 @@ export default async function ExpertConversationPage({
         aiStatus={status}
         initialConversations={conversations}
         initialConversation={conversation}
+        country={user.profile?.country ?? null}
+        initialEmergency={latestMessageIsEmergency(conversation)}
       />
     </div>
   );
diff --git a/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
index 137981c..8de0efc 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
@@ -56,6 +56,7 @@ export default async function ExpertPage({
         initialConversations={conversations}
         initialConversation={null}
         initialText={firstParam(query.text) ?? ''}
+        country={user.profile?.country ?? null}
       />
     </div>
   );
diff --git a/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
index 2b0cff4..16040eb 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
@@ -13,7 +13,7 @@ import { routing } from '@/i18n/routing';
 import { Link } from '@/i18n/navigation';
 import { CourseCard } from '@/modules/academy/components/CourseCard';
 import { listCourses } from '@/modules/academy/service';
-import { listPublishedPiecesForCategory } from '@/modules/studio/reader';
+import { listPublishedPiecesForCategory, publishedPieceHref } from '@/modules/studio/reader';
 import { getCategoryDetail } from '@/modules/categories/service';
 import { ExamplesPanel } from '@/modules/examples/components/ExamplesPanel';
 import {
@@ -149,7 +149,7 @@ export default async function ExploreCategoryPage({
             {guidePieces.map((piece) => (
               <li key={piece.id} className="min-w-0">
                 <Link
-                  href={`/library/${piece.slug}`}
+                  href={publishedPieceHref(piece)}
                   className="block rounded-card border border-line bg-card p-4 transition-colors hover:border-primary/60"
                 >
                   <span className="block text-base font-semibold text-ink">
diff --git a/projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx
index 1eb4bcb..2a4e97d 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx
@@ -3,11 +3,12 @@ import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
 import { Card, PageHeader, TrustBadge } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
+import { redirect } from '@/i18n/navigation';
 import { routing } from '@/i18n/routing';
 import { LessonBody } from '@/modules/academy/components/LessonBody';
 import { StudioReportButton } from '@/modules/studio/components/StudioReportButton';
 import { formatDate } from '@/modules/plans/components/format';
-import { getPublishedPieceBySlug } from '@/modules/studio/reader';
+import { getPublishedPieceBySlug, publishedPieceHref } from '@/modules/studio/reader';
 import { requirePageUser } from '@/server/auth';
 
 export const dynamic = 'force-dynamic';
@@ -29,6 +30,10 @@ export default async function LibraryPiecePage({ params }: LibraryPiecePageProps
   if (!piece) {
     notFound();
   }
+  if (piece.kind === 'lesson') {
+    // A studio lesson lives in the academy, with its exercise, quiz and progress.
+    redirect({ href: publishedPieceHref(piece), locale: pageLocale });
+  }
   return (
     <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" data-testid="studio-piece-page">
       <PageHeader
@@ -50,8 +55,8 @@ export default async function LibraryPiecePage({ params }: LibraryPiecePageProps
           <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
             {piece.sources.map((source, index) => (
               <li key={`${source.title}-${index}`}>
-                {source.title}
-                {source.publisher ? ` — ${source.publisher}` : ''}
+                <bdi>{source.title}</bdi>
+                {source.publisher ? <> (<bdi>{source.publisher}</bdi>)</> : null}
               </li>
             ))}
           </ul>
diff --git a/projects/sanad/product/src/app/[locale]/(app)/library/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/library/page.tsx
index fe64fd4..2680f5f 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/library/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/library/page.tsx
@@ -6,7 +6,7 @@ import { Card, EmptyState, PageHeader } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { Link } from '@/i18n/navigation';
 import { routing } from '@/i18n/routing';
-import { listPublishedPiecesForCategory } from '@/modules/studio/reader';
+import { listPublishedPiecesForCategory, publishedPieceHref } from '@/modules/studio/reader';
 import { requirePageUser } from '@/server/auth';
 
 export const dynamic = 'force-dynamic';
@@ -31,12 +31,12 @@ export default async function LibraryListPage({ params, searchParams }: LibraryL
     <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" data-testid="library-list-page">
       <PageHeader title={t('library.sectionTitle')} />
       {pieces.length === 0 ? (
-        <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.pieces')} text={t('list.description')} />
+        <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('library.empty')} text={t('library.emptyHelp')} />
       ) : (
         <ul className="flex flex-col gap-3">
           {pieces.map((piece) => (
             <li key={piece.id}>
-              <Link href={`/library/${piece.slug}`} className="block">
+              <Link href={publishedPieceHref(piece)} className="block">
                 <Card padding="md" className="flex flex-col gap-1">
                   <span className="text-base font-semibold text-ink">
                     {piece.title[pageLocale]}
diff --git a/projects/sanad/product/src/app/api/admin/content/[id]/route.ts b/projects/sanad/product/src/app/api/admin/content/[id]/route.ts
index 93835e5..dcca5e6 100644
--- a/projects/sanad/product/src/app/api/admin/content/[id]/route.ts
+++ b/projects/sanad/product/src/app/api/admin/content/[id]/route.ts
@@ -34,6 +34,10 @@ export const POST = apiRoute(
   { auth: 'reviewer', body: studioReviewActionSchema },
   async ({ user, params, body }) => {
     const pieceId = params.id ?? '';
+    // Every action names the version the person was looking at.
+    if (body.version === undefined && body.action !== 'retry') {
+      throw new AppError('bad_request', 400, { detail: 'version_required' });
+    }
     const base = { pieceId, actorId: user.id, version: body.version };
     switch (body.action) {
       case 'publish': {
@@ -72,9 +76,6 @@ export const POST = apiRoute(
         if (!content || typeof content !== 'object' || !('en' in content) || !('ar' in content)) {
           throw new AppError('bad_request', 400, { detail: 'content_required' });
         }
-        if (body.version === undefined) {
-          throw new AppError('bad_request', 400, { detail: 'version_required' });
-        }
         const result = await saveStudioVersion(pieceId, {
           content,
           note: body.note ?? null,
@@ -84,10 +85,12 @@ export const POST = apiRoute(
         return NextResponse.json(result);
       }
       case 'restore': {
-        if (!body.version) {
+        if (body.restoreVersion === undefined) {
           throw new AppError('bad_request', 400, { detail: 'version_required' });
         }
-        const result = await restoreStudioVersion(pieceId, body.version, user.id);
+        const result = await restoreStudioVersion(pieceId, body.restoreVersion, user.id, {
+          expectedVersion: body.version,
+        });
         return NextResponse.json(result);
       }
       case 'still_correct': {
@@ -95,6 +98,7 @@ export const POST = apiRoute(
           pieceId,
           user.id,
           body.outdatedAfter,
+          { version: body.version },
         );
         return NextResponse.json({ piece });
       }
diff --git a/projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts b/projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts
index 43f9597..0849af0 100644
--- a/projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts
+++ b/projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts
@@ -19,10 +19,15 @@ const bodySchema = z.union([
       action: z.literal('edit'),
       content: z.unknown(),
       note: z.string().max(500).nullable().optional(),
+      expectedVersion: z.coerce.number().int().min(1),
     })
     .strict(),
   z
-    .object({ action: z.literal('restore'), version: z.coerce.number().int().min(1) })
+    .object({
+      action: z.literal('restore'),
+      version: z.coerce.number().int().min(1),
+      expectedVersion: z.coerce.number().int().min(1),
+    })
     .strict(),
   z
     .object({
@@ -51,12 +56,15 @@ export const POST = apiRoute(
         await editSharedFix(user.id, fixId, {
           content: body.content,
           note: body.note ?? null,
+          expectedVersion: body.expectedVersion,
         }),
       );
     }
     if (body.action === 'restore') {
       return NextResponse.json(
-        await restoreSharedFix(user.id, fixId, body.version),
+        await restoreSharedFix(user.id, fixId, body.version, {
+          expectedVersion: body.expectedVersion,
+        }),
       );
     }
     if (body.action === 'compare') {
diff --git a/projects/sanad/product/src/db/seed.ts b/projects/sanad/product/src/db/seed.ts
index 53ecaf2..76d9fe1 100644
--- a/projects/sanad/product/src/db/seed.ts
+++ b/projects/sanad/product/src/db/seed.ts
@@ -1,11 +1,12 @@
 // Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
 import fs from 'node:fs';
-import { sql } from 'drizzle-orm';
+import { eq, isNull, sql } from 'drizzle-orm';
 import { z } from 'zod';
 import type { Db } from './client';
 import { loadAcademyContent } from '../modules/academy/loader';
 import { resolveProductPath } from './migrate';
 import {
+  auditLog,
   categories,
   manufacturerDomains,
   plans,
@@ -148,11 +149,24 @@ export async function seedDatabase(db: Db): Promise<void> {
         });
     }
 
-    if (parsedDomains.length > 0) {
+    // An administrator's decision is stronger than the seed list: a website they
+    // removed stays removed, and one they added keeps their manufacturer name.
+    const removed = new Set(
+      (
+        await tx
+          .select({ target: auditLog.target })
+          .from(auditLog)
+          .where(eq(auditLog.action, 'admin.domain_removed'))
+      ).map((row) => row.target),
+    );
+    const seedDomains = parsedDomains.filter(
+      (entry) => !removed.has(`domain:${entry.domain.trim().toLowerCase()}`),
+    );
+    if (seedDomains.length > 0) {
       await tx
         .insert(manufacturerDomains)
         .values(
-          parsedDomains.map((entry) => ({
+          seedDomains.map((entry) => ({
             domain: entry.domain.trim().toLowerCase(),
             manufacturer: entry.manufacturer.trim(),
           })),
@@ -162,6 +176,7 @@ export async function seedDatabase(db: Db): Promise<void> {
           set: {
             manufacturer: sql`excluded.manufacturer`,
           },
+          setWhere: isNull(manufacturerDomains.addedBy),
         });
     }
   });
diff --git a/projects/sanad/product/src/modules/academy/types.ts b/projects/sanad/product/src/modules/academy/types.ts
index 861edb7..7dbd7dc 100644
--- a/projects/sanad/product/src/modules/academy/types.ts
+++ b/projects/sanad/product/src/modules/academy/types.ts
@@ -252,7 +252,7 @@ const videoBlockSchema = z
   })
   .strict();
 
-const rawBlockSchema = z.discriminatedUnion('type', [
+export const rawBlockSchema = z.discriminatedUnion('type', [
   textBlockSchema,
   stepsBlockSchema,
   orderBlockSchema,
diff --git a/projects/sanad/product/src/modules/admin/components/AdminDomainsClient.tsx b/projects/sanad/product/src/modules/admin/components/AdminDomainsClient.tsx
index 0c238d7..422ed2c 100644
--- a/projects/sanad/product/src/modules/admin/components/AdminDomainsClient.tsx
+++ b/projects/sanad/product/src/modules/admin/components/AdminDomainsClient.tsx
@@ -4,11 +4,9 @@ import { useState, type FormEvent } from 'react';
 import { useLocale, useTranslations } from 'next-intl';
 import { Button, Card, Field, Input, Notice } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
-import { formatDate, postJson } from '@/modules/plans/components/format';
+import { formatDate, postJson, type JsonResult } from '@/modules/plans/components/format';
 import type { AdminDomainView } from '../ui-types';
 
-type ErrorShape = { error?: { details?: { detail?: string } } };
-
 export function AdminDomainsClient({ initial }: { initial: AdminDomainView[] }) {
   const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
   const t = useTranslations('admin');
@@ -19,16 +17,15 @@ export function AdminDomainsClient({ initial }: { initial: AdminDomainView[] })
   const [note, setNote] = useState('');
   const [busy, setBusy] = useState(false);
   const [error, setError] = useState<string | null>(null);
-  const [added, setAdded] = useState<string | null>(null);
+  const [added, setAdded] = useState<number | null>(null);
   const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
 
-  const errorMessage = (data: unknown): string => {
-    const detail = (data as ErrorShape | null)?.error?.details?.detail;
+  const errorMessage = ({ detail, message }: JsonResult<unknown>): string => {
     if (detail === 'domain_invalid') return t('domains.invalid');
     if (detail === 'domain_too_broad') return t('domains.tooBroad');
     if (detail === 'domain_exists') return t('domains.exists');
     if (detail === 'note_required') return t('domains.noteRequired');
-    return t('domains.invalid');
+    return message ?? t('domains.error');
   };
 
   const add = async (event: FormEvent) => {
@@ -37,16 +34,16 @@ export function AdminDomainsClient({ initial }: { initial: AdminDomainView[] })
     setError(null);
     setAdded(null);
     try {
-      const result = await postJson<{ domain?: string }>('/api/admin/domains', 'POST', {
+      const result = await postJson<{ domain?: string; refreshedDocuments?: number }>('/api/admin/domains', 'POST', {
         domain,
         manufacturer,
         note,
       });
       if (!result.ok || !result.data?.domain) {
-        setError(errorMessage(result.data));
+        setError(errorMessage(result));
         return;
       }
-      setAdded(result.data.domain);
+      setAdded(result.data.refreshedDocuments ?? 0);
       const refreshed = await postJson<{ domains: AdminDomainView[] }>('/api/admin/domains', 'GET');
       if (refreshed.ok && refreshed.data) setDomains(refreshed.data.domains);
       setDomain('');
@@ -63,7 +60,7 @@ export function AdminDomainsClient({ initial }: { initial: AdminDomainView[] })
     try {
       const result = await postJson(`/api/admin/domains/${encodeURIComponent(value)}`, 'DELETE');
       if (!result.ok) {
-        setError(errorMessage(result.data));
+        setError(errorMessage(result));
         return;
       }
       setDomains((current) => current.filter((item) => item.domain !== value));
@@ -77,7 +74,11 @@ export function AdminDomainsClient({ initial }: { initial: AdminDomainView[] })
     <div className="flex flex-col gap-6" data-testid="admin-domains-page">
       <p className="text-sm text-muted">{t('domains.help')}</p>
       {error ? <Notice tone="danger" live>{error}</Notice> : null}
-      {added ? <Notice tone="success" live>{t('domains.added')}</Notice> : null}
+      {added !== null ? (
+        <Notice tone="success" live title={t('domains.added')}>
+          {t('domains.addedDocuments', { count: added })}
+        </Notice>
+      ) : null}
       <Card padding="lg">
         <form onSubmit={add} className="flex flex-col gap-4">
           <Field label={t('domains.domain')}>
@@ -109,7 +110,7 @@ export function AdminDomainsClient({ initial }: { initial: AdminDomainView[] })
       <Card padding="lg" className="flex flex-col gap-3">
         <h2 className="text-lg font-semibold text-ink">{t('domains.listTitle')}</h2>
         {domains.length === 0 ? (
-          <p className="text-sm text-muted">{t('sources.empty')}</p>
+          <p className="text-sm text-muted">{t('domains.empty')}</p>
         ) : (
           <ul className="flex flex-col gap-2">
             {domains.map((item) => (
diff --git a/projects/sanad/product/src/modules/admin/components/AdminSettingsClient.tsx b/projects/sanad/product/src/modules/admin/components/AdminSettingsClient.tsx
index f585a51..5c2fd49 100644
--- a/projects/sanad/product/src/modules/admin/components/AdminSettingsClient.tsx
+++ b/projects/sanad/product/src/modules/admin/components/AdminSettingsClient.tsx
@@ -35,7 +35,7 @@ export function AdminSettingsClient({
         { defaultArabicFont: font, autoPublishLow: autoPublish },
       );
       if (!result.ok) {
-        setError(t('settings.error'));
+        setError(result.message ?? t('settings.error'));
         return;
       }
       if (result.data?.defaultArabicFont) setFont(result.data.defaultArabicFont);
diff --git a/projects/sanad/product/src/modules/admin/components/AdminSourcesClient.tsx b/projects/sanad/product/src/modules/admin/components/AdminSourcesClient.tsx
index 6087d84..c2873c9 100644
--- a/projects/sanad/product/src/modules/admin/components/AdminSourcesClient.tsx
+++ b/projects/sanad/product/src/modules/admin/components/AdminSourcesClient.tsx
@@ -22,7 +22,7 @@ export function AdminSourcesClient({ initial }: { initial: PendingSourceView[] }
     try {
       const result = await postJson(`/api/admin/sources/${id}`, 'POST');
       if (!result.ok) {
-        setError(t('sources.empty'));
+        setError(result.message ?? t('sources.error'));
         return;
       }
       setSources((current) => current.filter((item) => item.id !== id));
@@ -46,21 +46,22 @@ export function AdminSourcesClient({ initial }: { initial: PendingSourceView[] }
           {sources.map((source) => (
             <li key={source.id}>
               <Card padding="lg" className="flex flex-col gap-2">
-                <h2 className="text-base font-semibold text-ink">{source.title}</h2>
+                <h2 dir="auto" className="text-base font-semibold text-ink">{source.title}</h2>
                 <p className="text-sm text-muted">
-                  {t('sources.document')}: {source.title}
+                  {t('sources.manufacturer')}: <bdi>{source.publisher ?? t('sources.unknown')}</bdi>
                 </p>
                 <p className="text-sm text-muted">
-                  {t('sources.manufacturer')}: {source.publisher ?? '—'}
-                </p>
-                <p className="text-sm text-muted">
-                  {t('sources.model')}: {source.models.join(', ') || '—'}
+                  {t('sources.model')}: <bdi>{source.models.join(', ') || t('sources.unknown')}</bdi>
                 </p>
                 <p className="break-all text-sm text-muted">
                   {t('sources.foundAt')}:{' '}
-                  <a href={source.sourceUrl} target="_blank" rel="noreferrer" className="underline" dir="ltr">
-                    {source.sourceUrl}
-                  </a>
+                  {/^https?:\/\//i.test(source.sourceUrl) ? (
+                    <a href={source.sourceUrl} target="_blank" rel="noreferrer" className="underline" dir="ltr">
+                      {source.sourceUrl}
+                    </a>
+                  ) : (
+                    <bdi>{source.sourceUrl}</bdi>
+                  )}
                 </p>
                 <p className="text-xs text-muted">{formatDate(source.createdAt, locale)}</p>
                 <div>
diff --git a/projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx b/projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx
index 44549b6..1eaa826 100644
--- a/projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx
````

Cut off after 3000 of 9583 lines. See the rest with: git show 1050c7c
