# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `afdbd9c`

## Files changed by this task so far

```
 projects/sanad/product/content/plan-texts.ar.json                           |  30 ++
 projects/sanad/product/content/plan-texts.en.json                           |  30 ++
 projects/sanad/product/content/plans.json                                   |  75 +++++
 projects/sanad/product/db/migrations/0027_studio_plans.sql                  | 130 +++++++++
 projects/sanad/product/db/migrations/0029_fix_library.sql                   |   6 +
 projects/sanad/product/db/migrations/0064_academy_full_reports.sql          |   3 +-
 projects/sanad/product/messages/ar/admin.json                               | 127 +++++++++
 projects/sanad/product/messages/ar/documents.json                           |   2 +-
 projects/sanad/product/messages/ar/manualsearch.json                        |   4 +-
 projects/sanad/product/messages/ar/plans.json                               | 118 ++++++++
 projects/sanad/product/messages/ar/studio.json                              | 210 ++++++++++++++
 projects/sanad/product/messages/en/admin.json                               | 127 +++++++++
 projects/sanad/product/messages/en/documents.json                           |   2 +-
 projects/sanad/product/messages/en/manualsearch.json                        |   4 +-
 projects/sanad/product/messages/en/plans.json                               | 118 ++++++++
 projects/sanad/product/messages/en/studio.json                              | 210 ++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx   | 367 +++++++++++++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx    | 140 ++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx    |  60 ++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx        | 311 +++++++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/domains/page.tsx        |  30 ++
 projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx                |  90 ++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx       |  34 +++
 projects/sanad/product/src/app/[locale]/(app)/admin/sources/page.tsx        |  30 ++
 projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx          |  34 +++
 projects/sanad/product/src/app/[locale]/(app)/admin/users/page.tsx          |  45 +++
 projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx       |  36 ++-
 projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx       |  62 +++++
 projects/sanad/product/src/app/[locale]/(app)/library/page.tsx              |  53 ++++
 projects/sanad/product/src/app/[locale]/(app)/plans/page.tsx                |  24 ++
 projects/sanad/product/src/app/[locale]/layout.tsx                          |   3 +
 .../product/src/app/api/admin/content/[id]/reports/[reportId]/route.ts      |  18 ++
 projects/sanad/product/src/app/api/admin/content/[id]/route.ts              | 105 +++++++
 projects/sanad/product/src/app/api/admin/content/cost/route.ts              |  15 +
 projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts        |  71 +++++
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
 projects/sanad/product/src/db/seed.ts                                       |  43 +--
 projects/sanad/product/src/i18n/request.ts                                  |   3 +-
 projects/sanad/product/src/i18n/time-zone.ts                                |   3 +
 projects/sanad/product/src/modules/academy/content-check-lesson.ts          |   4 +-
 projects/sanad/product/src/modules/academy/content-check-syllabus.ts        |  32 ++-
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |  29 ++
 projects/sanad/product/src/modules/accounts/export-registry.ts              |   2 +
 projects/sanad/product/src/modules/admin/components/AdminDomainsClient.tsx  | 151 ++++++++++
 projects/sanad/product/src/modules/admin/components/AdminSettingsClient.tsx | 102 +++++++
 projects/sanad/product/src/modules/admin/components/AdminSourcesClient.tsx  |  84 ++++++
 projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx    | 325 ++++++++++++++++++++++
 projects/sanad/product/src/modules/admin/components/UsageCharts.tsx         | 173 ++++++++++++
 projects/sanad/product/src/modules/admin/domains.ts                         | 224 +++++++++++++++
 projects/sanad/product/src/modules/admin/overview.ts                        |  58 ++++
 projects/sanad/product/src/modules/admin/sources.ts                         | 113 ++++++++
 projects/sanad/product/src/modules/admin/ui-types.ts                        |  38 +++
 projects/sanad/product/src/modules/admin/usage.ts                           | 187 +++++++++++++
 projects/sanad/product/src/modules/admin/users.ts                           | 294 ++++++++++++++++++++
 projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx  |  17 ++
 projects/sanad/product/src/modules/assistant/service.ts                     | 229 ++++++++--------
 projects/sanad/product/src/modules/community/components/ReportDialog.tsx    |   2 +-
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       |  62 +++--
 projects/sanad/product/src/modules/community/components/share-video.ts      |  43 +++
 projects/sanad/product/src/modules/documents/components/AddManualDialog.tsx |  22 +-
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |  69 ++++-
 projects/sanad/product/src/modules/documents/service.ts                     | 272 +++++++++++-------
 projects/sanad/product/src/modules/documents/types.ts                       |   1 -
 projects/sanad/product/src/modules/documents/user-data.ts                   |   8 +-
 projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx    |  24 ++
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
 projects/sanad/product/src/modules/moderation/sharing.ts                    |  73 +++++
 projects/sanad/product/src/modules/plans/components/GroupJoinPanel.tsx      | 190 +++++++++++++
 projects/sanad/product/src/modules/plans/components/GroupPanel.tsx          | 378 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/plans/components/LimitNotice.tsx         | 108 ++++++++
 projects/sanad/product/src/modules/plans/components/PlansClient.tsx         | 189 +++++++++++++
 projects/sanad/product/src/modules/plans/components/format.ts               |  48 ++++
 projects/sanad/product/src/modules/plans/components/ui-types.ts             |  43 +++
 projects/sanad/product/src/modules/plans/entitlements.ts                    | 171 ++++++++++++
 projects/sanad/product/src/modules/plans/groups.ts                          | 374 +++++++++++++++++++++++++
 projects/sanad/product/src/modules/plans/invites.ts                         | 329 ++++++++++++++++++++++
 projects/sanad/product/src/modules/plans/limit-error.ts                     |  50 ++++
 projects/sanad/product/src/modules/plans/limits.ts                          | 300 ++++++++++++++++++++
 projects/sanad/product/src/modules/plans/listener.ts                        |  18 ++
 projects/sanad/product/src/modules/plans/page-data-reexport.ts              |   4 +
 projects/sanad/product/src/modules/plans/page-data.ts                       |  45 +++
 projects/sanad/product/src/modules/plans/payments.ts                        |  37 +++
 projects/sanad/product/src/modules/plans/register.ts                        |   8 +
 projects/sanad/product/src/modules/plans/service.ts                         | 248 +++++++++++++++++
 projects/sanad/product/src/modules/plans/types.ts                           | 153 +++++++++++
 projects/sanad/product/src/modules/plans/usage.ts                           | 308 +++++++++++++++++++++
 projects/sanad/product/src/modules/plans/user-data.ts                       | 141 ++++++++++
 projects/sanad/product/src/modules/preferences/fonts.ts                     |   9 +-
 projects/sanad/product/src/modules/settings/service.ts                      | 141 ++++++++++
 projects/sanad/product/src/modules/studio/checks.ts                         | 398 +++++++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/components/FixActions.tsx         |  56 ++++
 projects/sanad/product/src/modules/studio/components/FixEditForm.tsx        | 198 ++++++++++++++
 projects/sanad/product/src/modules/studio/components/LessonRowActions.tsx   | 138 ++++++++++
 projects/sanad/product/src/modules/studio/components/StudioNewPieceForm.tsx | 397 +++++++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/components/StudioReportButton.tsx |  26 ++
 .../sanad/product/src/modules/studio/components/StudioReportLookedAt.tsx    |  45 +++
 .../sanad/product/src/modules/studio/components/StudioReviewActions.tsx     | 233 ++++++++++++++++
 .../sanad/product/src/modules/studio/components/VersionRestoreButton.tsx    |  48 ++++
 projects/sanad/product/src/modules/studio/context.ts                        |  49 ++++
 projects/sanad/product/src/modules/studio/cost.ts                           | 103 +++++++
 projects/sanad/product/src/modules/studio/fixes-admin-base.ts               |  92 +++++++
 projects/sanad/product/src/modules/studio/fixes-admin.ts                    | 206 ++++++++++++++
 projects/sanad/product/src/modules/studio/fixes-checks.ts                   | 184 +++++++++++++
 projects/sanad/product/src/modules/studio/fixes-versions.ts                 | 246 +++++++++++++++++
 projects/sanad/product/src/modules/studio/generation-core.ts                |  85 ++++++
 projects/sanad/product/src/modules/studio/generation-persist.ts             | 159 +++++++++++
 projects/sanad/product/src/modules/studio/generation-run.ts                 | 235 ++++++++++++++++
 projects/sanad/product/src/modules/studio/generation.ts                     |   2 +
 projects/sanad/product/src/modules/studio/jobs.ts                           |  24 +-
 projects/sanad/product/src/modules/studio/lessons-actions.ts                | 267 ++++++++++++++++++
 projects/sanad/product/src/modules/studio/lessons-base.ts                   |  17 ++
 projects/sanad/product/src/modules/studio/lessons.ts                        | 217 +++++++++++++++
 projects/sanad/product/src/modules/studio/list-pieces.ts                    | 117 ++++++++
 projects/sanad/product/src/modules/studio/prompts.ts                        | 157 +++++++++++
 projects/sanad/product/src/modules/studio/reader.ts                         | 138 ++++++++++
 projects/sanad/product/src/modules/studio/reports.ts                        | 255 +++++++++++++++++
 projects/sanad/product/src/modules/studio/review-actions.ts                 | 336 +++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/reviews.ts                        | 283 +++++++++++++++++++
 projects/sanad/product/src/modules/studio/service.ts                        | 360 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/studio/types.ts                          | 242 +++++++++++++++++
 projects/sanad/product/src/modules/studio/versions.ts                       | 238 ++++++++++++++++
 projects/sanad/product/src/modules/uploads/components/UploadButton.tsx      |  16 +-
 projects/sanad/product/src/modules/uploads/http.ts                          |  13 +-
 projects/sanad/product/src/modules/uploads/service.ts                       |  68 +++--
 projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx      |  15 +
 projects/sanad/product/src/modules/visuals/plan-charges.ts                  |  42 +++
 projects/sanad/product/src/modules/visuals/service.ts                       | 257 ++++++++++++------
 projects/sanad/product/src/server/ai/scripted-studio-content.ts             | 298 ++++++++++++++++++++
 projects/sanad/product/src/server/ai/scripted-studio-data.ts                | 156 +++++++++++
 projects/sanad/product/src/server/ai/scripted-studio.ts                     | 134 +++++++++
 projects/sanad/product/src/server/ai/scripted.ts                            |   5 +
 projects/sanad/product/src/server/jobs-runner.ts                            |  12 +
 projects/sanad/product/src/server/jobs.ts                                   |  44 ++-
 projects/sanad/product/tests/e2e/admin-helpers.ts                           | 134 +++++++++
 projects/sanad/product/tests/e2e/admin.spec.ts                              | 523 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/journeys.spec.ts                           |   5 +-
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |  49 +++-
 projects/sanad/product/tests/unit/db/lock.test.ts                           |   2 +-
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   8 +-
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/expert/service.test.ts                    |   4 +
 projects/sanad/product/tests/unit/manual-search/service.test.ts             |  22 +-
 projects/sanad/product/tests/unit/plans/entry-points.test.ts                | 324 ++++++++++++++++++++++
 projects/sanad/product/tests/unit/plans/job-refunds.test.ts                 | 180 ++++++++++++
 projects/sanad/product/tests/unit/plans/limits.test.ts                      |  79 ++++++
 projects/sanad/product/tests/unit/plans/service.test.ts                     | 231 ++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/service.test.ts   |   2 +-
 .../product/tests/unit/senior/27-studio-plans/admin-routes.edge.test.ts     | 254 +++++++++++++++++
 .../product/tests/unit/senior/27-studio-plans/admin-services.edge.test.ts   | 529 ++++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/27-studio-plans/groups-invites.edge.test.ts   | 387 ++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/27-studio-plans/helpers.ts         | 163 +++++++++++
 .../product/tests/unit/senior/27-studio-plans/plans-limits.edge.test.ts     | 356 ++++++++++++++++++++++++
 .../product/tests/unit/senior/27-studio-plans/studio-checks.edge.test.ts    | 228 ++++++++++++++++
 .../tests/unit/senior/27-studio-plans/studio-fixes-lessons.edge.test.ts     | 267 ++++++++++++++++++
 .../tests/unit/senior/27-studio-plans/studio-publishing.edge.test.ts        | 304 +++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/27-studio-plans/ui.edge.test.ts    | 165 +++++++++++
 projects/sanad/product/tests/unit/studio/admin.test.ts                      | 400 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/groups.test.ts                     | 335 +++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/lesson-publish.test.ts             | 178 ++++++++++++
 projects/sanad/product/tests/unit/studio/publishing.test.ts                 | 471 ++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/studio/routes.test.ts                     | 295 ++++++++++++++++++++
 204 files changed, 22122 insertions(+), 510 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/plan-texts.ar.json b/projects/sanad/product/content/plan-texts.ar.json
new file mode 100644
index 0000000..31953ef
--- /dev/null
+++ b/projects/sanad/product/content/plan-texts.ar.json
@@ -0,0 +1,30 @@
+{
+  "version": 1,
+  "plans": {
+    "free": {
+      "name": "مجاني",
+      "description": "كل ما تحتاجه للتعلّم، وما يكفي لعدد قليل من الإصلاحات كل شهر.",
+      "forWhom": "لكل من يريد أن يتعلّم ويصلح الأشياء في بيته."
+    },
+    "premium": {
+      "name": "مميز",
+      "description": "أدلة ورسائل وبحوث وصور ومستندات ومساحة أكبر للعمل المتكرر.",
+      "forWhom": "الأشخاص الذين يصلحون ويبنون كثيراً."
+    },
+    "business": {
+      "name": "أعمال",
+      "description": "حدود أعلى للفريق، مع مجموعة يعمل أعضاؤها بالخطة نفسها.",
+      "forWhom": "ورشة أو فريق صيانة."
+    },
+    "farm": {
+      "name": "مزرعة",
+      "description": "مساحة أكبر لأدلة المزرعة والأدلة الفنية والصور وفريق صغير في مجموعة واحدة.",
+      "forWhom": "مزرعة ومن يعملون فيها."
+    },
+    "school": {
+      "name": "مركز تدريب",
+      "description": "خطة جماعية لمركز تدريب أو كلية مهنية لديها متدربون من الكبار.",
+      "forWhom": "مركز تدريب أو كلية مهنية بمتدربين من الكبار."
+    }
+  }
+}
diff --git a/projects/sanad/product/content/plan-texts.en.json b/projects/sanad/product/content/plan-texts.en.json
new file mode 100644
index 0000000..5bf653d
--- /dev/null
+++ b/projects/sanad/product/content/plan-texts.en.json
@@ -0,0 +1,30 @@
+{
+  "version": 1,
+  "plans": {
+    "free": {
+      "name": "Free",
+      "description": "Everything you need for learning, and enough for a few repairs each month.",
+      "forWhom": "Anyone who wants to learn and fix things at home."
+    },
+    "premium": {
+      "name": "Premium",
+      "description": "More guides, messages, searches, pictures, documents and storage for frequent work.",
+      "forWhom": "People who repair and build often."
+    },
+    "business": {
+      "name": "Business",
+      "description": "Higher allowances for a team, plus a group for members to work under the same plan.",
+      "forWhom": "A workshop or maintenance team."
+    },
+    "farm": {
+      "name": "Farm",
+      "description": "More room for farm guides, manuals, pictures and a small team in one group.",
+      "forWhom": "A farm and the people who work on it."
+    },
+    "school": {
+      "name": "Training centre",
+      "description": "A group plan for a training centre or vocational college with adult learners.",
+      "forWhom": "A training centre or vocational college with adult learners."
+    }
+  }
+}
diff --git a/projects/sanad/product/content/plans.json b/projects/sanad/product/content/plans.json
new file mode 100644
index 0000000..59d4cd2
--- /dev/null
+++ b/projects/sanad/product/content/plans.json
@@ -0,0 +1,75 @@
+{
+  "version": 1,
+  "plans": [
+    {
+      "id": "free",
+      "sort": 1,
+      "price": null,
+      "limits": {
+        "guides_per_month": 3,
+        "expert_messages_per_day": 20,
+        "manual_searches_per_day": 5,
+        "illustrations_per_month": 24,
+        "documents_total": 50,
+        "storage_mb": 1000,
+        "members": 0
+      }
+    },
+    {
+      "id": "premium",
+      "sort": 2,
+      "price": null,
+      "limits": {
+        "guides_per_month": 30,
+        "expert_messages_per_day": 100,
+        "manual_searches_per_day": 20,
+        "illustrations_per_month": 240,
+        "documents_total": 500,
+        "storage_mb": 10000,
+        "members": 0
+      }
+    },
+    {
+      "id": "business",
+      "sort": 3,
+      "price": null,
+      "limits": {
+        "guides_per_month": 100,
+        "expert_messages_per_day": 150,
+        "manual_searches_per_day": 40,
+        "illustrations_per_month": 600,
+        "documents_total": 1000,
+        "storage_mb": 25000,
+        "members": 10
+      }
+    },
+    {
+      "id": "farm",
+      "sort": 4,
+      "price": null,
+      "limits": {
+        "guides_per_month": 40,
+        "expert_messages_per_day": 100,
+        "manual_searches_per_day": 20,
+        "illustrations_per_month": 300,
+        "documents_total": 500,
+        "storage_mb": 15000,
+        "members": 5
+      }
+    },
+    {
+      "id": "school",
+      "sort": 5,
+      "price": null,
+      "limits": {
+        "guides_per_month": 20,
+        "expert_messages_per_day": 60,
+        "manual_searches_per_day": 10,
+        "illustrations_per_month": 120,
+        "documents_total": 300,
+        "storage_mb": 10000,
+        "members": 40
+      }
+    }
+  ]
+}
diff --git a/projects/sanad/product/db/migrations/0027_studio_plans.sql b/projects/sanad/product/db/migrations/0027_studio_plans.sql
new file mode 100644
index 0000000..0fd7422
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0027_studio_plans.sql
@@ -0,0 +1,130 @@
+-- Task 27: content studio, usage charges, groups, app settings and newer plan fields.
+
+CREATE TABLE usage_charges (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  metric text NOT NULL,
+  period text NOT NULL,
+  amount integer NOT NULL CHECK (amount > 0),
+  job_id text,
+  status text NOT NULL DEFAULT 'charged' CHECK (status IN ('charged', 'refunded')),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  refunded_at timestamptz
+);
+
+CREATE UNIQUE INDEX usage_charges_metric_job_uidx
+  ON usage_charges(metric, job_id)
+  WHERE job_id IS NOT NULL;
+CREATE INDEX usage_charges_user_metric_period_idx
+  ON usage_charges(user_id, metric, period);
+
+CREATE TABLE organizations (
+  id text PRIMARY KEY,
+  owner_id text NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
+  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE TABLE organization_members (
+  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
+  user_id text NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE CASCADE,
+  agreed_at timestamptz NOT NULL,
+  agreement_version integer NOT NULL,
+  joined_at timestamptz NOT NULL DEFAULT now(),
+  PRIMARY KEY (organization_id, user_id)
+);
+
+CREATE TABLE organization_invites (
+  id text PRIMARY KEY,
+  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
+  email_normalized text NOT NULL,
+  code_hash text NOT NULL UNIQUE,
+  created_by text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  expires_at timestamptz NOT NULL,
+  used_at timestamptz,
+  revoked_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX organization_invites_organization_created_idx
+  ON organization_invites(organization_id, created_at);
+
+CREATE TABLE studio_pieces (
+  id text PRIMARY KEY,
+  kind text NOT NULL CHECK (kind IN ('lesson', 'tool_guide', 'component', 'troubleshooting', 'project_guide')),
+  category_slug text NOT NULL REFERENCES categories(slug) ON DELETE RESTRICT,
+  level integer NOT NULL CHECK (level BETWEEN 1 AND 4),
+  slug text NOT NULL UNIQUE,
+  risk_level text NOT NULL DEFAULT 'low'
+    CHECK (risk_level IN ('low', 'caution', 'high', 'professional_only')),
+  status text NOT NULL DEFAULT 'draft'
+    CHECK (status IN ('draft', 'checking', 'review', 'published', 'returned', 'hidden')),
+  hidden_by_reports boolean NOT NULL DEFAULT false,
+  trust text NOT NULL DEFAULT 'general_ai'
+    CHECK (trust IN ('general_ai', 'expert')),
+  published_version integer,
+  latest_version integer NOT NULL DEFAULT 0,
+  outdated_after date,
+  return_reason text,
+  brief jsonb NOT NULL DEFAULT '{}'::jsonb,
+  batch_id text,
+  job_id text,
+  created_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  reviewed_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  reviewed_at timestamptz,
+  published_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX studio_pieces_status_updated_at_idx
+  ON studio_pieces(status, updated_at);
+CREATE INDEX studio_pieces_kind_category_slug_idx
+  ON studio_pieces(kind, category_slug);
+CREATE INDEX studio_pieces_outdated_after_idx
+  ON studio_pieces(outdated_after);
+
+CREATE TABLE studio_versions (
+  piece_id text NOT NULL REFERENCES studio_pieces(id) ON DELETE CASCADE,
+  version integer NOT NULL,
+  content jsonb NOT NULL,
+  checks jsonb NOT NULL DEFAULT '{}'::jsonb,
+  critic jsonb,
+  critic_error text,
+  note text,
+  edited_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  PRIMARY KEY (piece_id, version)
+);
+
+CREATE TABLE fix_library_versions (
+  fix_id text NOT NULL,
+  version integer NOT NULL,
+  content jsonb NOT NULL,
+  note text,
+  edited_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  PRIMARY KEY (fix_id, version)
+);
+
+CREATE TABLE app_settings (
+  key text PRIMARY KEY,
+  value jsonb NOT NULL,
+  updated_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+ALTER TABLE lesson_contents
+  ADD COLUMN outdated_after date;
+
+ALTER TABLE manufacturer_domains
+  ADD COLUMN note text,
+  ADD COLUMN added_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  ADD COLUMN added_at timestamptz;
+
+ALTER TABLE reports
+  DROP CONSTRAINT IF EXISTS reports_target_type_check;
+ALTER TABLE reports
+  ADD CONSTRAINT reports_target_type_check
+  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson', 'piece'));
diff --git a/projects/sanad/product/db/migrations/0029_fix_library.sql b/projects/sanad/product/db/migrations/0029_fix_library.sql
index 4fe911b..b82c29a 100644
--- a/projects/sanad/product/db/migrations/0029_fix_library.sql
+++ b/projects/sanad/product/db/migrations/0029_fix_library.sql
@@ -35,6 +35,12 @@ CREATE INDEX fix_library_source_guide_id_idx ON fix_library(source_guide_id);
 CREATE INDEX fix_library_search_gin_idx ON fix_library USING gin (search);
 CREATE INDEX fix_library_embedding_hnsw_idx ON fix_library USING hnsw (embedding vector_cosine_ops);
 
+-- Task 27's fix_library_versions table is created in 0027_studio_plans.sql,
+-- before fix_library exists; attach its cascade foreign key now.
+ALTER TABLE fix_library_versions
+  ADD CONSTRAINT fix_library_versions_fix_id_fk
+  FOREIGN KEY (fix_id) REFERENCES fix_library(id) ON DELETE CASCADE;
+
 CREATE TABLE fix_library_uses (
   id text PRIMARY KEY,
   fix_id text NOT NULL REFERENCES fix_library(id) ON DELETE CASCADE,
diff --git a/projects/sanad/product/db/migrations/0064_academy_full_reports.sql b/projects/sanad/product/db/migrations/0064_academy_full_reports.sql
index 4565aa2..93091b2 100644
--- a/projects/sanad/product/db/migrations/0064_academy_full_reports.sql
+++ b/projects/sanad/product/db/migrations/0064_academy_full_reports.sql
@@ -1,7 +1,8 @@
 -- Task 21: Keep the lesson target type allowed after 0029_fix_library.sql.
+-- Task 27: also keep the studio content piece target type allowed.
 
 ALTER TABLE reports
   DROP CONSTRAINT IF EXISTS reports_target_type_check;
 ALTER TABLE reports
   ADD CONSTRAINT reports_target_type_check
-  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson'));
+  CHECK (target_type IN ('post', 'comment', 'profile', 'fix', 'lesson', 'piece'));
diff --git a/projects/sanad/product/messages/ar/admin.json b/projects/sanad/product/messages/ar/admin.json
new file mode 100644
index 0000000..29f6aee
--- /dev/null
+++ b/projects/sanad/product/messages/ar/admin.json
@@ -0,0 +1,127 @@
+{
+  "hub": {
+    "title": "الإدارة",
+    "description": "أدر الأشخاص والمحتوى وقوائم السلامة وإعدادات التطبيق.",
+    "openLink": "الإدارة",
+    "waiting": "{count, plural, =0 {# بانتظار المراجعة} one {واحد بانتظار المراجعة} two {اثنان بانتظار المراجعة} few {# بانتظار المراجعة} many {# بانتظار المراجعة} other {# بانتظار المراجعة}}",
+    "cards": {
+      "moderation": { "title": "الإشراف", "text": "المنشورات والتعليقات والبلاغات" },
+      "content": { "title": "المحتوى", "text": "مواد جديدة ودروس وإصلاحات مشتركة" },
+      "reviews": { "title": "المهام العملية", "text": "أعمال المتعلّمين بانتظار المراجع" },
+      "users": { "title": "الأشخاص", "text": "الأدوار والخطط والمشاركة" },
+      "usage": { "title": "استخدام الذكاء الاصطناعي", "text": "الكلفة والإخفاقات والميزانية" },
+      "regional": { "title": "الموردون والأسعار", "text": "اقتراحات بانتظار الموافقة" },
+      "pictures": { "title": "صور الدروس", "text": "دروس ما زالت تحتاج صوراً" },
+      "domains": { "title": "مواقع الشركات المصنّعة", "text": "المواقع التي تُعدّ رسمية" },
+      "sources": { "title": "مصادر المستندات", "text": "أدلة وُجدت على الويب وتحتاج تأكيداً" },
+      "settings": { "title": "الإعدادات", "text": "الخط العربي والنشر التلقائي" }
+    },
+    "open": "فتح"
+  },
+  "users": {
+    "title": "الأشخاص",
+    "privacy": "لا يمكن فتح المشاريع والمحادثات والصور والمستندات الخاصة هنا.",
+    "search": "الاسم أو البريد الإلكتروني",
+    "searchButton": "بحث",
+    "noResults": "لم يُعثر على أحد",
+    "joined": "انضم في {date}",
+    "projects": "{count, plural, =0 {# مشاريع} one {مشروع واحد} two {مشروعان} few {# مشاريع} many {# مشروعاً} other {# مشروع}}",
+    "conversations": "{count, plural, =0 {# محادثات} one {محادثة واحدة} two {محادثتان} few {# محادثات} many {# محادثة} other {# محادثة}}",
+    "role": "الدور",
+    "roles": { "user": "مستخدم", "reviewer": "مراجع", "admin": "مسؤول" },
+    "roleHelp": "المراجع يعتمد المحتوى والمهام العملية، والمسؤول يمكنه أيضاً إدارة الأشخاص والإعدادات.",
+    "roleConfirm": "جعل {name} {role}؟",
+    "plan": "الخطة",
+    "save": "حفظ",
+    "saved": "تم الحفظ",
+    "lastAdmin": "هذا آخر مسؤول. اجعل شخصاً آخر مسؤولاً أولاً.",
+    "sharingPaused": "المشاركة موقوفة حتى {date}",
+    "pauseSharing": "إيقاف المشاركة",
+    "pauseDays": "{count, plural, one {ليوم واحد} two {ليومين} few {لـ # أيام} many {لـ # يوماً} other {لـ # يوم}}",
+    "pauseReason": "السبب (يراه الشخص)",
+    "resumeSharing": "السماح بالمشاركة مجدداً",
+    "name": "الاسم",
+    "email": "البريد الإلكتروني",
+    "actions": "الإجراءات",
+    "planSaved": "حُفظت الخطة",
+    "roleSaved": "حُفظ الدور",
+    "sharingPausedSaved": "أُوقفت المشاركة",
+    "sharingResumed": "سُمح بالمشاركة مجدداً",
+    "noSharingPause": "المشاركة مسموحة",
+    "changePlan": "تغيير الخطة",
+    "error": "تعذّر حفظ هذا التغيير. حاول مرة أخرى.",
+    "reasonRequired": "اكتب سبباً قصيراً.",
+    "days": "الأيام"
+  },
+  "usage": {
+    "title": "استخدام الذكاء الاصطناعي",
+    "period": "آخر 30 يوماً",
+    "dayNote": "تتبع الأيام ساعة الحاسوب الذي يعمل عليه سند، مثل الميزانية.",
+    "budgetToday": "اليوم: {spent} من {budget}",
+    "byDay": "الكلفة حسب اليوم",
+    "byPurpose": "حسب الغرض",
+    "byModel": "حسب النموذج",
+    "day": "اليوم",
+    "purpose": "الغرض",
+    "model": "النموذج",
+    "calls": "النداءات",
+    "failures": "الفاشلة",
+    "tokens": "الرموز",
+    "tokensHelp": "الرموز هي القطع الصغيرة من النص التي يقرؤها الذكاء الاصطناعي ويكتبها، ويُحسب السعر بها.",
+    "cost": "الكلفة",
+    "chartLabel": "الكلفة حسب اليوم، الأعلى {cost} في {date}",
+    "empty": "لا استخدام للذكاء الاصطناعي في هذه المدة",
+    "projectsTitle": "المشاريع",
+    "projectsTotal": "الإجمالي",
+    "projectsRunning": "قيد التنفيذ",
+    "projectsFinished": "منجزة",
+    "outcomesTitle": "الفحوص الأخيرة",
+    "outcomeSolved": "حُلّت",
+    "outcomePartly": "حُلّت جزئياً",
+    "outcomeNotSolved": "لم تُحلّ",
+    "outcomeHanded": "أُحيل إلى مختص",
+    "maskedTitle": "القيم المحجوبة",
+    "maskedHelp": "كم مرة يقول الدليل إن عليه البحث عن قيمة لأن أي مصدر لم يذكرها.",
+    "budgetLeft": "بقي {amount} اليوم"
+  },
+  "domains": {
+    "title": "مواقع الشركات المصنّعة",
+    "help": "الأدلة الواردة من هذه المواقع تُعدّ رسمية، لذا أضف موقعاً تحققت فقط من أنه يخص الشركة المصنّعة.",
+    "domain": "الموقع",
+    "domainPlaceholder": "bosch-home.com",
+    "manufacturer": "الشركة المصنّعة",
+    "note": "كيف تحققت منه؟",
+    "notePlaceholder": "العنوان مطبوع في دليل الغسالة.",
+    "add": "إضافة",
+    "added": "أُضيف",
+    "remove": "إزالة",
+    "removeConfirm": "إزالة {domain}؟ لن تُعدّ الأدلة الواردة منه رسمية بعد ذلك.",
+    "invalid": "اكتب اسم الموقع فقط، من دون https ومن دون صفحة.",
+    "tooBroad": "هذا الاسم مشترك بين مواقع كثيرة؛ اكتب موقع الشركة المصنّعة نفسه.",
+    "exists": "هذا الموقع موجود في القائمة",
+    "noteRequired": "اكتب كيف تحققت منه.",
+    "listTitle": "المواقع في القائمة"
+  },
+  "sources": {
+    "title": "مصادر المستندات",
+    "help": "أدلة وجدها التطبيق على الويب؛ أكّد أن المستند يخص هذه الشركة المصنّعة وهذا الطراز فعلاً.",
+    "foundAt": "وُجد على",
+    "model": "الطراز",
+    "confirm": "تأكيد",
+    "confirmed": "مؤكد",
+    "empty": "لا شيء للتأكيد",
+    "document": "العنوان",
+    "manufacturer": "الشركة المصنّعة"
+  },
+  "settings": {
+    "title": "الإعدادات",
+    "font": "الخط العربي",
+    "fontHelp": "يُستخدم لكل من لم يختر خطاً لنفسه.",
+    "autoPublish": "نشر المواد منخفضة الخطورة تلقائياً",
+    "autoPublishHelp": "فقط المواد منخفضة الخطورة التي لا ملاحظات في الفحصين؛ تحمل وسم النص غير المراجَع من الذكاء الاصطناعي. إيقافه يعني أن الشخص ينشر كل مادة.",
+    "saved": "تم الحفظ",
+    "fontSaved": "حُفظ الخط الافتراضي",
+    "autoPublishSaved": "حُفظ النشر التلقائي",
+    "error": "تعذّر حفظ الإعداد. حاول مرة أخرى."
+  }
+}
diff --git a/projects/sanad/product/messages/ar/documents.json b/projects/sanad/product/messages/ar/documents.json
index dbfffa8..a09549a 100644
--- a/projects/sanad/product/messages/ar/documents.json
+++ b/projects/sanad/product/messages/ar/documents.json
@@ -127,7 +127,7 @@
     "pdf_password_protected": "ملف PDF هذا محمي بكلمة مرور. أزل الحماية وارفع نسخة غير مقفلة.",
     "pdf_corrupt": "يبدو ملف PDF هذا تالفًا أو غير قابل للقراءة وتعذّرت معالجته.",
     "empty_document": "لم يُعثر على محتوى قابل للقراءة في هذه الوثيقة.",
-    "document_limit_reached": "لقد وصلت إلى الحد الأقصى البالغ {maxDocuments} وثيقة محفوظة في الخطة المجانية. احذف دليلًا قديمًا لإضافة دليل جديد.",
+    "document_limit_reached": "وصلت إلى حد خطتك البالغ {maxDocuments} مستندًا محفوظًا. احذف دليلًا قديمًا لإفساح المجال لدليل جديد.",
     "internal": "تعذّرت معالجة هذه الوثيقة الآن. يرجى المحاولة مرة أخرى."
   }
 }
diff --git a/projects/sanad/product/messages/ar/manualsearch.json b/projects/sanad/product/messages/ar/manualsearch.json
index 7378050..4a5d523 100644
--- a/projects/sanad/product/messages/ar/manualsearch.json
+++ b/projects/sanad/product/messages/ar/manualsearch.json
@@ -54,7 +54,7 @@
     "refusedText": "نزّل الدليل من الموقع بنفسك ثم ارفع ملف PDF هنا.",
     "uploadInstead": "ارفع الدليل بدلًا من ذلك",
     "errorGeneric": "تعذّرت إضافة هذا الدليل الآن. حاول مرة أخرى.",
-    "errorRateLimited": "استخدمت جميع عمليات البحث عن الأدلة الخمس لليوم. حاول غدًا."
+    "errorRateLimited": "استُخدمت عمليات البحث اليدوي لليوم. يمكنك البحث مجددًا غدًا."
   },
   "suggestions": {
     "title": "اقتراحات البحث من Google"
@@ -69,7 +69,7 @@
   "errors": {
     "no_confirmed_product": "أكّد المنتج قبل البحث عن الأدلة.",
     "no_product_details": "لا توجد معلومات كافية عن المنتج للبحث. أضف اسم الشركة المصنعة والطراز أولًا.",
-    "rate_limited": "استخدمت جميع عمليات البحث عن الأدلة الخمس لليوم. حاول غدًا.",
+    "rate_limited": "استُخدمت عمليات البحث اليدوي لليوم. يمكنك البحث مجددًا غدًا.",
     "ai_unavailable": "البحث في الويب غير متاح الآن.",
     "budget_reached": "تم بلوغ ميزانية الذكاء الاصطناعي اليومية. حاول غدًا.",
     "ai_failed": "فشل البحث في الويب. حاول مرة أخرى.",
diff --git a/projects/sanad/product/messages/ar/plans.json b/projects/sanad/product/messages/ar/plans.json
new file mode 100644
index 0000000..36c4e15
--- /dev/null
+++ b/projects/sanad/product/messages/ar/plans.json
@@ -0,0 +1,118 @@
+{
+  "page": {
+    "eyebrow": "خطتك",
+    "title": "الخطط والاستخدام",
+    "description": "اطّلع على ما استخدمته وما تتضمّنه كل خطة.",
+    "currentPlan": "خطتك: {plan}",
+    "throughGroup": "عبر مجموعة {group}",
+    "adminUnlimited": "يُحتسب استخدامك، لكنك بصفتك مسؤولاً لا تُوقف عند حد.",
+    "usageTitle": "ما استخدمته",
+    "allPlansTitle": "جميع الخطط",
+    "includes": "تشمل",
+    "yourPlanBadge": "خطتك",
+    "priceNotSet": "لم يُحدَّد السعر",
+    "noPayment": "الدفع غير مُفعَّل في هذه النسخة.",
+    "howToChange": "المسؤول هو من يضبط الخطط. اطلب منه خطة أخرى إن احتجتها.",
+    "alwaysFreeTitle": "متاح دائماً في كل خطة",
+    "alwaysFree": "جميع الدروس ومعلومات السلامة والمساعدة الطارئة وأدلتك الحالية وسجلاتك تبقى متاحة.",
+    "perPersonNote": "في المجموعة يحصل كل عضو على هذه المبالغ لنفسه، ولا يُوزَّع أي شيء بينهم.",
+    "openLink": "الخطط والاستخدام"
+  },
+  "metrics": {
+    "guides": "الأدلة الجديدة",
+    "expert_messages": "الرسائل إلى الخبير والمساعد",
+    "manual_searches": "البحث عن الأدلة الفنية",
+    "illustrations": "صور الذكاء الاصطناعي",
+    "documents": "الأدلة والمستندات المحفوظة",
+    "storage": "مساحة التخزين",
+    "members": "الأشخاص في المجموعة"
+  },
+  "amounts": {
+    "guides": "{count, plural, =0 {لا أدلة جديدة شهرياً} one {دليل واحد جديد شهرياً} two {دليلان جديدان شهرياً} few {# أدلة جديدة شهرياً} many {# دليلاً جديداً شهرياً} other {# دليل جديد شهرياً}}",
+    "expert_messages": "{count, plural, =0 {لا رسائل يومياً} one {رسالة واحدة يومياً} two {رسالتان يومياً} few {# رسائل يومياً} many {# رسالة يومياً} other {# رسالة يومياً}}",
+    "manual_searches": "{count, plural, =0 {لا عمليات بحث يدوية يومياً} one {عملية بحث يدوية واحدة يومياً} two {عمليتا بحث يدويتان يومياً} few {# عمليات بحث يدوية يومياً} many {# عملية بحث يدوية يومياً} other {# عملية بحث يدوية يومياً}}",
+    "illustrations": "{count, plural, =0 {لا صور ذكاء اصطناعي شهرياً} one {صورة واحدة شهرياً} two {صورتان شهرياً} few {# صور شهرياً} many {# صورة شهرياً} other {# صورة شهرياً}}",
+    "documents": "{count, plural, =0 {لا أدلة أو مستندات محفوظة} one {دليل أو مستند محفوظ واحد} two {دليلان أو مستندان محفوظان} few {# أدلة أو مستندات محفوظة} many {# دليلاً أو مستنداً محفوظاً} other {# دليل أو مستند محفوظ}}",
+    "storage": "{size} من مساحة التخزين",
+    "members": "{count, plural, =0 {لشخص واحد} one {حتى شخص واحد غيرك} two {حتى شخصين غيرك} few {حتى # أشخاص غيرك} many {حتى # شخصاً غيرك} other {حتى # شخص غيرك}}",
+    "noMembers": "لشخص واحد"
+  },
+  "usage": {
+    "usedOf": "{used} من {limit}",
+    "resets": "تبدأ من جديد في {date}",
+    "noReset": "لا تبدأ من جديد؛ الحذف يفسح المجال",
+    "barLabel": "{metric}: استُخدم {used} من {limit}"
+  },
+  "limit": {
+    "title": {
+      "guides": "استُخدمت أدلة هذا الشهر الجديدة",
+      "expert_messages": "استُخدمت رسائل اليوم",
+      "manual_searches": "استُخدمت عمليات البحث اليدوي لليوم",
+      "illustrations": "استُخدمت صور الذكاء الاصطناعي لهذا الشهر",
+      "documents": "لا مجال لمستند آخر",
+      "storage": "مساحة التخزين ممتلئة",
+      "members": "المجموعة ممتلئة"
+    },
+    "used": "استخدمت {used} من {limit}.",
+    "resetsAt": "يمكنك المتابعة من {date}.",
+    "makeRoomDocuments": "احذف دليلاً لم تعد تحتاجه لتتمكن من إضافة دليل جديد.",
+    "makeRoomStorage": "احذف ملفات لم تعد تحتاجها لإفساح المجال.",
+    "makeRoomMembers": "أزل عضواً أو ألغِ دعوة مفتوحة لإفساح المجال.",
+    "stillWorks": "الدروس ومعلومات السلامة وأرقام الطوارئ وأدلتك الحالية تعمل كما هي.",
+    "textKept": "ما كتبته ما زال في الخانة.",
+    "seePlans": "عرض الخطط والاستخدام",
+    "picturesSkipped": "تُركت بعض الصور لأن صور الذكاء الاصطناعي لهذا الشهر استُخدمت. الدليل مكتمل من دونها."
+  },
+  "group": {
+    "title": "مجموعتك",
+    "intro": "الأشخاص الذين تدعوهم يستخدمون مبالغ هذه الخطة كلٌّ لنفسه.",
+    "name": "اسم المجموعة",
+    "namePlaceholder": "مركز النور للتدريب المهني",
+    "create": "إنشاء مجموعة",
+    "rename": "تغيير الاسم",
+    "members": "الأعضاء",
+    "memberCount": "{count, plural, =0 {# من {limit} أشخاص} one {# من {limit} شخص} two {# من {limit} شخصين} few {# من {limit} أشخاص} many {# من {limit} شخصاً} other {# من {limit} شخص}}",
+    "noMembers": "لم ينضم أحد بعد",
+    "inviteTitle": "دعوة شخص",
+    "inviteEmail": "بريده الإلكتروني",
+    "inviteEmailHelp": "استخدم العنوان الذي يسجّل الدخول به إلى سند.",
+    "invite": "إنشاء رمز",
+    "codeTitle": "رمزك الجديد",
+    "codeOnce": "انسخه الآن: يظهر مرة واحدة فقط، ويعمل لمدة 14 يوماً ولـ {email} فقط.",
+    "noEmail": "سند لا يرسل رسائل إلكترونية، لذا مرّر الرمز بنفسك.",
+    "copyCode": "نسخ الرمز",
+    "copied": "تم نسخ الرمز",
+    "openInvites": "الدعوات المفتوحة",
+    "inviteExpires": "يعمل حتى {date}",
+    "cancelInvite": "إلغاء الدعوة",
+    "progressCourses": "الدورات المنجزة",
+    "progressTasks": "المهام العملية المعتمدة",
+    "progressNone": "لم يُنجز شيء بعد",
+    "completedOn": "أُنجزت في {date}",
+    "approvedOn": "اعتُمدت في {date}",
+    "removeMember": "إزالة",
+    "removeConfirm": "إزالة {name}؟ يحتفظ بكل ما يخصّه ويعود إلى خطته.",
+    "delete": "حذف المجموعة",
+    "deleteConfirm": "حذف مجموعة {group}؟ يعود الأعضاء إلى خططهم، ولا يخسر أحد شيئاً من أشيائه.",
+    "joinTitle": "الانضمام إلى مجموعة",
+    "joinHelp": "اكتب الرمز الذي أعطاك إياه صاحب المجموعة.",
+    "code": "الرمز",
+    "checkCode": "متابعة",
+    "codeWrong": "هذا الرمز لا يعمل لحسابك. تحقق منه أو اطلب رمزاً جديداً.",
+    "tooManyTries": "محاولات كثيرة جداً. حاول مرة أخرى بعد ساعة.",
+    "consentTitle": "ما ستراه مجموعة {group}",
+    "consentSees": "اسمك والدورات التي تنجزها ومهامك العملية المعتمدة.",
+    "consentNever": "أبداً مشاريعك أو محادثاتك أو صورك أو مستنداتك أو إجابات اختباراتك.",
+    "consentLeave": "يمكنك المغادرة في أي وقت. لن يرى صاحب المجموعة شيئاً بعدها، وتبقى كل أشيائك لك.",
+    "consentTick": "أوافق على أن ترى مجموعة {group} ذلك",
+    "join": "انضمام",
+    "joined": "انضممت إلى {group}",
+    "memberOf": "أنت في مجموعة {group}",
+    "leave": "مغادرة المجموعة",
+    "leaveConfirm": "مغادرة {group}؟ تعود إلى خطتك وتحتفظ بكل أشيائك.",
+    "left": "غادرت المجموعة",
+    "alreadyInGroup": "أنت بالفعل في مجموعة؛ غادرها أولاً.",
+    "ownerCannotJoin": "لديك مجموعة خاصة بك؛ احذفها قبل الانضمام إلى أخرى.",
+    "notInPlan": "خطتك لشخص واحد، لذلك لا تتضمن مجموعة."
+  }
+}
diff --git a/projects/sanad/product/messages/ar/studio.json b/projects/sanad/product/messages/ar/studio.json
new file mode 100644
index 0000000..8d9d457
--- /dev/null
+++ b/projects/sanad/product/messages/ar/studio.json
@@ -0,0 +1,210 @@
+{
+  "list": {
+    "title": "المحتوى",
+    "description": "اكتب مواد جديدة وراجعها وتابع الدروس والإصلاحات المشتركة.",
+    "new": "مادة جديدة",
+    "tabs": {
+      "review": "بانتظار المراجعة",
+      "pieces": "المواد",
+      "lessons": "الدروس",
+      "fixes": "الإصلاحات المشتركة"
+    },
+    "filters": {
+      "kind": "النوع",
+      "field": "المجال",
+      "status": "الحالة",
+      "reportedOnly": "المُبلَّغ عنها فقط",
+      "all": "الكل"
+    },
+    "empty": {
+      "review": "لا شيء بانتظار المراجعة",
+      "pieces": "لا توجد مواد بعد",
+      "lessons": "لا توجد دروس مطابقة",
+      "fixes": "لا توجد إصلاحات مشتركة مطابقة"
+    },
+    "reports": "{count, plural, =0 {# بلاغات} one {# بلاغ} two {# بلاغان} few {# بلاغات} many {# بلاغاً} other {# بلاغ}}",
+    "uses": "{count, plural, =0 {استُخدم # مرات} one {استُخدم مرة واحدة} two {استُخدم مرتان} few {استُخدم # مرات} many {استُخدم # مرة} other {استُخدم # مرة}}",
+    "solved": "{count, plural, =0 {حُلّت #} one {حُلّت #} two {حُلّت #} few {حُلّت #} many {حُلّت #} other {حُلّت #}}",
+    "notSolved": "{count, plural, =0 {لم تُحلّ #} one {لم تُحلّ #} two {لم تُحلّ #} few {لم تُحلّ #} many {لم تُحلّ #} other {لم تُحلّ #}}",
+    "outdated": "تحتاج مراجعة",
+    "updated": "عُدّل في {date}",
+    "apply": "عرض",
+    "previous": "السابق",
+    "next": "التالي",
+    "page": "الصفحة {page} من {pages}"
+  },
+  "kinds": {
+    "lesson": "درس",
+    "tool_guide": "دليل أداة",
+    "component": "كيف يعمل الجزء",
+    "troubleshooting": "تحديد العطل",
+    "project_guide": "دليل مشروع"
+  },
+  "status": {
+    "draft": "مسودة",
+    "checking": "قيد الكتابة والفحص",
+    "review": "بانتظار المراجعة",
+    "published": "منشور",
+    "returned": "مُعاد",
+    "hidden": "مخفٍ"
+  },
+  "trust": {
+    "general_ai": "شرح عام بالذكاء الاصطناعي",
+    "expert": "مراجعة خبير"
+  },
+  "form": {
+    "title": "مادة جديدة",
+    "kind": "النوع",
+    "field": "المجال",
+    "level": "المستوى",
+    "module": "الوحدة (للدرس)",
+    "replaceLesson": "تحسين درس موجود بدلاً من ذلك (اختياري)",
+    "replaceHelp": "تفتح النتيجة مسودة في محرر الدروس، ويستمر القرّاء في رؤية الدرس الحالي.",
+    "titleEn": "العنوان بالإنجليزية",
+    "titleAr": "العنوان بالعربية",
+    "titlePlaceholder": "تنظيف فلتر مكيف سبليت",
+    "firstLanguage": "الكتابة أولاً بـ",
+    "firstLanguageHelp": "تُعدّ المادة دائماً باللغتين؛ تتبع الثانية الأولى.",
+    "objectives": "ما يستطيع القارئ فعله بعدها",
+    "objectivesHelp": "من 2 إلى 6 نقاط، كل نقطة في سطر.",
+    "sources": "مستنداتك لاستخدامها كمصادر",
+    "sourcesHelp": "حتى 5 مستندات. تُستخدم القيم الدقيقة (العزم والضغط والقيم الكهربائية) فقط إذا وردت في مصدر.",
+    "add": "إضافة إلى القائمة",
+    "batch": "{count, plural, =0 {# من 10 في القائمة} one {# من 10 في القائمة} two {# من 10 في القائمة} few {# من 10 في القائمة} many {# من 10 في القائمة} other {# من 10 في القائمة}}",
+    "remove": "إزالة",
+    "costTitle": "الكلفة المتوقعة",
+    "costAverage": "نحو {cost} لهذه القائمة، من متوسط المواد السابقة.",
+    "costRough": "نحو {cost} لهذه القائمة. هذا تقدير تقريبي لأن عدد المواد السابقة قليل.",
+    "budgetLeft": "بقي {amount} من ميزانية الذكاء الاصطناعي اليوم.",
+    "budgetOver": "قد تكلّف هذه أكثر مما بقي اليوم. المواد التي لا تتسع تبقى مسودات حتى الغد.",
+    "start": "ابدأ الكتابة",
+    "started": "بدأت الكتابة. يمكنك مغادرة هذه الصفحة.",
+    "objectivesRange": "اكتب من 2 إلى 6 أهداف، كل هدف في سطر.",
+    "batchFull": "تحتوي القائمة على 10 مواد بالفعل.",
+    "sourcesMax": "اختر حتى 5 مستندات.",
+    "required": "أكمل النوع والمجال والمستوى والعنوانين.",
+    "noDocuments": "ليست لديك مستندات جاهزة لاستخدامها كمصادر.",
+    "addToList": "إضافة مادة أخرى",
+    "submit": "ابدأ الدفعة",
+    "startOver": "ابدأ من جديد"
+  },
+  "review": {
+    "preview": "كما يراه القرّاء",
+    "english": "الإنجليزية",
+    "arabic": "العربية",
+    "checksTitle": "الفحوص التلقائية",
+    "checksClean": "لم تجد الفحوص التلقائية مشكلة. لكنها لا تثبت أن النص صحيح.",
+    "checksIssues": "{count, plural, =0 {# نقاط للمراجعة} one {نقطة واحدة للمراجعة} two {نقطتان للمراجعة} few {# نقاط للمراجعة} many {# نقطة للمراجعة} other {# نقطة للمراجعة}}",
+    "criticTitle": "قراءة ثانية بالذكاء الاصطناعي",
+    "criticClean": "لم تجد القراءة الثانية مشكلة. اقرأ المادة بنفسك قبل النشر.",
+    "criticFailed": "تعذّرت القراءة الثانية، لذا اقرأ هذه المادة بعناية أكبر.",
+    "quote": "في النص",
+    "severity": {
+      "low": "بسيط",
+      "medium": "متوسط",
+      "high": "خطير",
+      "critical": "بالغ الخطورة"
+    },
+    "sourcesTitle": "المصادر",
+    "noSources": "كُتبت من دون مستند كمصدر.",
+    "reportsTitle": "بلاغات القرّاء",
+    "risk": "الخطورة",
+    "raiseRisk": "رفع مستوى الخطورة",
+    "publish": "نشر",
+    "publishHelp": "يُنشر بالوسم {label}.",
+    "approveTitle": "الاعتماد كخبير",
+    "approveHelp": "ضع علامة على النقاط الخمس فقط إذا تحققت منها بنفسك.",
+    "checklist": {
+      "correct": "المحتوى صحيح",
+      "complete": "لا خطوة أو أداة ناقصة",
+      "safe": "خطوات السلامة صحيحة وكاملة",
+      "sources": "تحققت من القيم مقابل المصادر",
+      "language": "اللغة طبيعية بالإنجليزية والعربية"
+    },
+    "approve": "اعتماد",
+    "sendBack": "إعادة",
+    "reason": "ما الذي يجب تغييره",
+    "reasonPlaceholder": "يجب أن تقول خطوة المكثف إن تنتظر خمس دقائق بعد فصل الكهرباء.",
+    "hide": "إخفاء",
+    "show": "إظهار مرة أخرى",
+    "hideConfirm": "إخفاء المادة؟ لن يتمكن القرّاء من فتحها بعد ذلك.",
+    "retry": "اكتب مرة أخرى",
+    "failed": "لم تكتمل الكتابة. لم يُنشر شيء.",
+    "changedByOther": "غيّر شخص آخر هذه المادة بالفعل. أعد التحميل لرؤية أحدث نسخة.",
+    "done": {
+      "published": "نُشرت",
+      "approved": "اعتُمدت",
+      "returned": "أُعيدت",
+      "hidden": "أُخفيت",
+      "saved": "حُفظت نسخة جديدة؛ وهي بانتظار المراجعة"
+    },
+    "noReports": "لا توجد بلاغات من القرّاء.",
+    "reportReason": "السبب",
+    "reportDate": "التاريخ",
+    "backToList": "العودة إلى المحتوى",
+    "returnedReason": "أُعيدت لأن",
+    "saveNote": "ما الذي تغيّر (اختياري)"
+  },
+  "versions": {
+    "title": "النسخ",
+    "version": "النسخة {number}",
+    "by": "{name}، {date}",
+    "byDeleted": "حساب محذوف، {date}",
+    "compare": "مقارنة",
+    "changed": "تغيّر",
+    "added": "أُضيف",
+    "removed": "حُذف",
+    "same": "لا فرق",
+    "restore": "استخدم هذه النسخة مرة أخرى",
+    "restoreConfirm": "تصبح نسخة جديدة وتحتاج إلى المراجعة مرة أخرى.",
+    "note": "ما الذي تغيّر (اختياري)",
+    "edit": "تعديل",
+    "editLosesExpert": "بعد الحفظ تفقد المادة مراجعة الخبير وتنتظر مراجعة جديدة. يستمر القرّاء في رؤية النسخة المنشورة حتى ذلك الحين.",
+    "compareTitle": "التغييرات",
+    "previousVersion": "النسخة السابقة",
+    "thisVersion": "هذه النسخة",
+    "noChanges": "لا توجد كتل متغيرة."
+  },
+  "outdated": {
+    "label": "أعد الفحص بعد",
+    "help": "في هذا التاريخ تعود إلى قائمة الانتظار.",
+    "stillCorrect": "لا تزال صحيحة",
+    "marked": "تم الفحص. تعود في {date}."
+  },
+  "lessons": {
+    "openEditor": "تعديل الدرس",
+    "openHistory": "النسخ",
+    "approve": "اعتماد {language}",
+    "languageEn": "الإنجليزية",
+    "languageAr": "العربية",
+    "markStillCorrect": "تحديد كن لا يزال صحيحاً",
+    "hide": "إخفاء",
+    "show": "إظهار مرة أخرى",
+    "outdated": "قديم"
+  },
+  "fixes": {
+    "overview": "نظرة عامة",
+    "preparation": "التحضير",
+    "steps": "الخطوات",
+    "troubleshooting": "إذا حدث خطأ ما",
+    "finalCheck": "الفحص الأخير",
+    "toQueue": "إرسال للمراجعة",
+    "checkFailed": "لم يُحفظ هذا التغيير لأن الفحوص وجدت مشكلة.",
+    "edit": "تعديل النص",
+    "save": "حفظ التغيير",
+    "reportCount": "{count, plural, =0 {# بلاغات} one {# بلاغ} two {# بلاغان} few {# بلاغات} many {# بلاغاً} other {# بلاغ}}"
+  },
+  "reports": {
+    "looked": "تم الاطلاع",
+    "openCase": "القرار في الإشراف",
+    "noName": "أسماء المُبلِّغين لا تظهر أبداً."
+  },
+  "library": {
+    "eyebrow": "دليل",
+    "sectionTitle": "أدلة هذا المجال",
+    "showAll": "عرض الكل",
+    "sources": "المصادر",
+    "sourcesNote": "المستندات نفسها ليست جزءاً من الصفحة.",
+    "updated": "آخر تعديل في {date}"
+  }
+}
diff --git a/projects/sanad/product/messages/en/admin.json b/projects/sanad/product/messages/en/admin.json
new file mode 100644
index 0000000..07c6320
--- /dev/null
+++ b/projects/sanad/product/messages/en/admin.json
@@ -0,0 +1,127 @@
+{
+  "hub": {
+    "title": "Administration",
+    "description": "Manage people, content, safety queues and app settings.",
+    "openLink": "Administration",
+    "waiting": "{count, plural, =0 {# waiting} one {# waiting} other {# waiting}}",
+    "cards": {
+      "moderation": { "title": "Moderation", "text": "Posts, comments and reports" },
+      "content": { "title": "Content", "text": "New pieces, lessons and shared fixes" },
+      "reviews": { "title": "Practical tasks", "text": "Learners' work waiting for a reviewer" },
+      "users": { "title": "People", "text": "Roles, plans and sharing" },
+      "usage": { "title": "AI use", "text": "Cost, failures and budget" },
+      "regional": { "title": "Suppliers and prices", "text": "Suggestions waiting for approval" },
+      "pictures": { "title": "Lesson pictures", "text": "Lessons that still need pictures" },
+      "domains": { "title": "Manufacturer websites", "text": "Sites that count as official" },
+      "sources": { "title": "Document sources", "text": "Manuals found on the web, to confirm" },
+      "settings": { "title": "Settings", "text": "Arabic font and automatic publishing" }
+    },
+    "open": "Open"
+  },
+  "users": {
+    "title": "People",
+    "privacy": "Private projects, conversations, photos and documents cannot be opened here.",
+    "search": "Name or email address",
+    "searchButton": "Search",
+    "noResults": "Nobody found",
+    "joined": "Joined on {date}",
+    "projects": "{count, plural, =0 {# projects} one {# project} other {# projects}}",
+    "conversations": "{count, plural, =0 {# conversations} one {# conversation} other {# conversations}}",
+    "role": "Role",
+    "roles": { "user": "User", "reviewer": "Reviewer", "admin": "Administrator" },
+    "roleHelp": "A reviewer approves content and practical tasks; an administrator can also manage people and settings.",
+    "roleConfirm": "Make {name} {role}?",
+    "plan": "Plan",
+    "save": "Save",
+    "saved": "Saved",
+    "lastAdmin": "This is the last administrator. Make somebody else an administrator first.",
+    "sharingPaused": "Sharing paused until {date}",
+    "pauseSharing": "Pause sharing",
+    "pauseDays": "{count, plural, one {For # day} other {For # days}}",
+    "pauseReason": "Reason (the person sees it)",
+    "resumeSharing": "Allow sharing again",
+    "name": "Name",
+    "email": "Email",
+    "actions": "Actions",
+    "planSaved": "Plan saved",
+    "roleSaved": "Role saved",
+    "sharingPausedSaved": "Sharing paused",
+    "sharingResumed": "Sharing allowed again",
+    "noSharingPause": "Sharing is allowed",
+    "changePlan": "Change plan",
+    "error": "Could not save that change. Try again.",
+    "reasonRequired": "Write a short reason.",
+    "days": "Days"
+  },
+  "usage": {
+    "title": "AI use",
+    "period": "The last 30 days",
+    "dayNote": "Days follow the clock of the computer Sanad runs on, like the budget.",
+    "budgetToday": "Today: {spent} of {budget}",
+    "byDay": "Cost by day",
+    "byPurpose": "By purpose",
+    "byModel": "By model",
+    "day": "Day",
+    "purpose": "Purpose",
+    "model": "Model",
+    "calls": "Calls",
+    "failures": "Failed",
+    "tokens": "Tokens",
+    "tokensHelp": "Tokens are the small pieces of text the AI reads and writes; the price is counted by them.",
+    "cost": "Cost",
+    "chartLabel": "Cost by day, highest {cost} on {date}",
+    "empty": "No AI use in this time",
+    "projectsTitle": "Projects",
+    "projectsTotal": "Total",
+    "projectsRunning": "Running",
+    "projectsFinished": "Finished",
+    "outcomesTitle": "Final checks",
+    "outcomeSolved": "Solved",
+    "outcomePartly": "Partly solved",
+    "outcomeNotSolved": "Not solved",
+    "outcomeHanded": "Handed to a professional",
+    "maskedTitle": "Values left out",
+    "maskedHelp": "How often a guide says to look up a value because no source had it.",
+    "budgetLeft": "{amount} left today"
+  },
+  "domains": {
+    "title": "Manufacturer websites",
+    "help": "Manuals from these sites count as official, so add only a site that you checked belongs to the manufacturer.",
+    "domain": "Website",
+    "domainPlaceholder": "bosch-home.com",
+    "manufacturer": "Manufacturer",
+    "note": "How did you check it?",
+    "notePlaceholder": "The address is printed in the washing machine's manual.",
+    "add": "Add",
+    "added": "Added",
+    "remove": "Remove",
+    "removeConfirm": "Remove {domain}? Manuals from it no longer count as official.",
+    "invalid": "Type only the site's name, without https and without a page.",
+    "tooBroad": "This name is shared by many websites; type the manufacturer's own site.",
+    "exists": "This site is already in the list",
+    "noteRequired": "Write how you checked it.",
+    "listTitle": "Sites in the list"
+  },
+  "sources": {
+    "title": "Document sources",
+    "help": "Manuals the app found on the web; confirm that the document really belongs to this manufacturer and model.",
+    "foundAt": "Found at",
+    "model": "Model",
+    "confirm": "Confirm",
+    "confirmed": "Confirmed",
+    "empty": "Nothing to confirm",
+    "document": "Title",
+    "manufacturer": "Manufacturer"
+  },
+  "settings": {
+    "title": "Settings",
+    "font": "Arabic font",
+    "fontHelp": "Used for everybody who has not chosen a font for themselves.",
+    "autoPublish": "Publish low-risk pieces automatically",
+    "autoPublishHelp": "Only pieces with low risk and no finding in both checks; they carry the label for unreviewed AI text. Off means a person publishes every piece.",
+    "saved": "Saved",
+    "fontSaved": "Default font saved",
+    "autoPublishSaved": "Automatic publishing saved",
+    "error": "Could not save the setting. Try again."
+  }
+}
diff --git a/projects/sanad/product/messages/en/documents.json b/projects/sanad/product/messages/en/documents.json
index 6f19227..9126b4a 100644
--- a/projects/sanad/product/messages/en/documents.json
+++ b/projects/sanad/product/messages/en/documents.json
@@ -127,7 +127,7 @@
     "pdf_password_protected": "This PDF is password-protected. Remove the password and upload an unlocked copy.",
     "pdf_corrupt": "This PDF appears broken or unreadable and could not be processed.",
     "empty_document": "No readable content was found in this document.",
-    "document_limit_reached": "You have reached the limit of {maxDocuments} saved documents on the free plan. Delete an older manual to add a new one.",
+    "document_limit_reached": "You have reached your plan's limit of {maxDocuments} saved documents. Delete an older manual to make room for a new one.",
     "internal": "Could not process this document right now. Please try again."
   }
 }
diff --git a/projects/sanad/product/messages/en/manualsearch.json b/projects/sanad/product/messages/en/manualsearch.json
index 9425e0f..cd19c23 100644
--- a/projects/sanad/product/messages/en/manualsearch.json
+++ b/projects/sanad/product/messages/en/manualsearch.json
@@ -54,7 +54,7 @@
     "refusedText": "Download the manual from the site yourself, then upload the PDF here.",
     "uploadInstead": "Upload the manual instead",
     "errorGeneric": "Could not add this manual right now. Please try again.",
-    "errorRateLimited": "You have used all 5 manual searches for today. Try again tomorrow."
+    "errorRateLimited": "Today's manual searches are used up. You can search again tomorrow."
   },
   "suggestions": {
     "title": "Search suggestions from Google"
@@ -69,7 +69,7 @@
   "errors": {
     "no_confirmed_product": "Confirm the product before searching for manuals.",
     "no_product_details": "There is not enough product information to search. Add the manufacturer and model first.",
-    "rate_limited": "You have used all 5 manual searches for today. Try again tomorrow.",
+    "rate_limited": "Today's manual searches are used up. You can search again tomorrow.",
     "ai_unavailable": "Web search is not available right now.",
     "budget_reached": "The daily AI budget has been reached. Try again tomorrow.",
     "ai_failed": "The web search failed. Please try again.",
diff --git a/projects/sanad/product/messages/en/plans.json b/projects/sanad/product/messages/en/plans.json
new file mode 100644
index 0000000..bb87071
--- /dev/null
+++ b/projects/sanad/product/messages/en/plans.json
@@ -0,0 +1,118 @@
+{
+  "page": {
+    "eyebrow": "Your plan",
+    "title": "Plans and use",
+    "description": "See what you have used and what each plan includes.",
+    "currentPlan": "Your plan: {plan}",
+    "throughGroup": "Through the group {group}",
+    "adminUnlimited": "Your use is counted, but as an administrator you are not limited.",
+    "usageTitle": "What you have used",
+    "allPlansTitle": "All plans",
+    "includes": "Includes",
+    "yourPlanBadge": "Your plan",
+    "priceNotSet": "Price not set",
+    "noPayment": "Payment is not set up in this version.",
+    "howToChange": "An administrator sets plans. Ask them if you need another one.",
+    "alwaysFreeTitle": "Always free, in every plan",
+    "alwaysFree": "All lessons, safety information, emergency help, your existing guides and your records stay available.",
+    "perPersonNote": "In a group, every member gets these amounts for themselves; nothing is shared out.",
+    "openLink": "Plans and use"
+  },
+  "metrics": {
+    "guides": "New guides",
+    "expert_messages": "Messages to the expert and the assistant",
+    "manual_searches": "Manual searches",
+    "illustrations": "AI pictures",
+    "documents": "Saved manuals and documents",
+    "storage": "Storage",
+    "members": "People in the group"
+  },
+  "amounts": {
+    "guides": "{count, plural, =0 {No new guides a month} one {# new guide a month} other {# new guides a month}}",
+    "expert_messages": "{count, plural, =0 {No messages a day} one {# message a day} other {# messages a day}}",
+    "manual_searches": "{count, plural, =0 {No manual searches a day} one {# manual search a day} other {# manual searches a day}}",
+    "illustrations": "{count, plural, =0 {No AI pictures a month} one {# AI picture a month} other {# AI pictures a month}}",
+    "documents": "{count, plural, =0 {No saved manuals and documents} one {# saved manual or document} other {# saved manuals and documents}}",
+    "storage": "{size} of storage",
+    "members": "{count, plural, =0 {For one person} one {Up to # person besides you} other {Up to # people besides you}}",
+    "noMembers": "For one person"
+  },
+  "usage": {
+    "usedOf": "{used} of {limit}",
+    "resets": "Starts again on {date}",
+    "noReset": "Does not start again; deleting makes room",
+    "barLabel": "{metric}: {used} of {limit} used"
+  },
+  "limit": {
+    "title": {
+      "guides": "This month's new guides are used up",
+      "expert_messages": "Today's messages are used up",
+      "manual_searches": "Today's manual searches are used up",
+      "illustrations": "This month's AI pictures are used up",
+      "documents": "No room for another document",
+      "storage": "Your storage is full",
+      "members": "The group is full"
+    },
+    "used": "You have used {used} of {limit}.",
+    "resetsAt": "You can go on from {date}.",
+    "makeRoomDocuments": "Delete a manual you no longer need to add a new one.",
+    "makeRoomStorage": "Delete files you no longer need to make room.",
+    "makeRoomMembers": "Remove a member or cancel an open invitation to make room.",
+    "stillWorks": "Lessons, safety information, emergency numbers and your existing guides still work.",
+    "textKept": "What you wrote is still in the box.",
+    "seePlans": "See plans and use",
+    "picturesSkipped": "Some pictures were left out because this month's AI pictures are used up. The guide is complete without them."
+  },
+  "group": {
+    "title": "Your group",
+    "intro": "People you invite use this plan's amounts, each for themselves.",
+    "name": "Group name",
+    "namePlaceholder": "Al-Noor vocational training centre",
+    "create": "Create group",
+    "rename": "Rename",
+    "members": "Members",
+    "memberCount": "{count, plural, =0 {# of {limit} people} one {# of {limit} person} other {# of {limit} people}}",
+    "noMembers": "Nobody has joined yet",
+    "inviteTitle": "Invite somebody",
+    "inviteEmail": "Their email address",
+    "inviteEmailHelp": "Use the address they sign in to Sanad with.",
+    "invite": "Make a code",
+    "codeTitle": "Your new code",
+    "codeOnce": "Copy it now: it is shown only this once, works for 14 days and only for {email}.",
+    "noEmail": "Sanad does not send emails, so pass the code on yourself.",
+    "copyCode": "Copy code",
+    "copied": "Code copied",
+    "openInvites": "Open invitations",
+    "inviteExpires": "Works until {date}",
+    "cancelInvite": "Cancel invitation",
+    "progressCourses": "Finished courses",
+    "progressTasks": "Approved practical tasks",
+    "progressNone": "Nothing finished yet",
+    "completedOn": "Finished on {date}",
+    "approvedOn": "Approved on {date}",
+    "removeMember": "Remove",
+    "removeConfirm": "Remove {name}? They keep everything of their own and go back to their own plan.",
+    "delete": "Delete group",
+    "deleteConfirm": "Delete the group {group}? Members go back to their own plans; nobody loses their own things.",
+    "joinTitle": "Join a group",
+    "joinHelp": "Type the code the group's owner gave you.",
+    "code": "Code",
+    "checkCode": "Continue",
+    "codeWrong": "This code does not work for your account. Check it or ask for a new one.",
+    "tooManyTries": "Too many tries. Try again in an hour.",
+    "consentTitle": "What {group} will see",
+    "consentSees": "Your name, the courses you finish and your approved practical tasks.",
+    "consentNever": "Never your projects, conversations, photos, documents or quiz answers.",
+    "consentLeave": "You can leave at any time. The owner then sees nothing more, and you keep everything of yours.",
+    "consentTick": "I agree that {group} sees this",
+    "join": "Join",
+    "joined": "You have joined {group}",
+    "memberOf": "You are in the group {group}",
+    "leave": "Leave group",
+    "leaveConfirm": "Leave {group}? You go back to your own plan and keep everything of yours.",
+    "left": "You have left the group",
+    "alreadyInGroup": "You are already in a group; leave it first.",
+    "ownerCannotJoin": "You have a group of your own; delete it before joining another.",
+    "notInPlan": "Your plan is for one person, so it does not include a group."
+  }
+}
diff --git a/projects/sanad/product/messages/en/studio.json b/projects/sanad/product/messages/en/studio.json
new file mode 100644
index 0000000..96ea347
--- /dev/null
+++ b/projects/sanad/product/messages/en/studio.json
@@ -0,0 +1,210 @@
+{
+  "list": {
+    "title": "Content",
+    "description": "Write new pieces, review them, and look after lessons and shared fixes.",
+    "new": "New piece",
+    "tabs": {
+      "review": "Waiting",
+      "pieces": "Pieces",
+      "lessons": "Lessons",
+      "fixes": "Shared fixes"
+    },
+    "filters": {
+      "kind": "Kind",
+      "field": "Field",
+      "status": "State",
+      "reportedOnly": "Reported only",
+      "all": "All"
+    },
+    "empty": {
+      "review": "Nothing is waiting",
+      "pieces": "No pieces yet",
+      "lessons": "No lessons match",
+      "fixes": "No shared fixes match"
+    },
+    "reports": "{count, plural, =0 {# reports} one {# report} other {# reports}}",
+    "uses": "{count, plural, =0 {Used # times} one {Used # time} other {Used # times}}",
+    "solved": "{count, plural, =0 {Solved #} one {Solved #} other {Solved #}}",
+    "notSolved": "{count, plural, =0 {Not solved #} one {Not solved #} other {Not solved #}}",
+    "outdated": "Check again",
+    "updated": "Changed on {date}",
+    "apply": "Show",
+    "previous": "Previous",
+    "next": "Next",
+    "page": "Page {page} of {pages}"
+  },
+  "kinds": {
+    "lesson": "Lesson",
+    "tool_guide": "Tool guide",
+    "component": "How a part works",
+    "troubleshooting": "Finding a fault",
+    "project_guide": "Project guide"
+  },
+  "status": {
+    "draft": "Draft",
+    "checking": "Being written and checked",
+    "review": "Waiting for review",
+    "published": "Published",
+    "returned": "Sent back",
+    "hidden": "Hidden"
+  },
+  "trust": {
+    "general_ai": "General AI explanation",
+    "expert": "Expert reviewed"
+  },
+  "form": {
+    "title": "New piece",
+    "kind": "Kind",
+    "field": "Field",
+    "level": "Level",
+    "module": "Module (for a lesson)",
+    "replaceLesson": "Improve an existing lesson instead (optional)",
+    "replaceHelp": "The result opens as a draft in the lesson editor; readers keep seeing the present lesson.",
+    "titleEn": "Title in English",
+    "titleAr": "Title in Arabic",
+    "titlePlaceholder": "Clean the filter of a split air conditioner",
+    "firstLanguage": "Write first in",
+    "firstLanguageHelp": "It is always made in both languages; the second follows the first.",
+    "objectives": "What the reader can do afterwards",
+    "objectivesHelp": "2 to 6 points, one on each line.",
+    "sources": "Your documents to use as sources",
+    "sourcesHelp": "Up to 5. Exact values (torque, pressure, electrical values) are used only when a source has them.",
+    "add": "Add to the list",
+    "batch": "{count, plural, =0 {# of 10 in the list} one {# of 10 in the list} other {# of 10 in the list}}",
+    "remove": "Remove",
+    "costTitle": "Expected cost",
+    "costAverage": "About {cost} for this list, from the average of earlier pieces.",
+    "costRough": "About {cost} for this list. This is a rough estimate, because there are few earlier pieces.",
+    "budgetLeft": "{amount} of today's AI budget is left.",
+    "budgetOver": "This may cost more than is left today. Pieces that do not fit wait as drafts until tomorrow.",
+    "start": "Start writing",
+    "started": "Writing has started. You can leave this page.",
+    "objectivesRange": "Write between 2 and 6 objectives, one on each line.",
+    "batchFull": "The list already holds 10 pieces.",
+    "sourcesMax": "Choose up to 5 documents.",
+    "required": "Fill in the kind, field, level and both titles.",
+    "noDocuments": "You have no ready documents of your own to use as sources.",
+    "addToList": "Add another piece",
+    "submit": "Start batch",
+    "startOver": "Start again"
+  },
+  "review": {
+    "preview": "As readers see it",
+    "english": "English",
+    "arabic": "Arabic",
+    "checksTitle": "Automatic checks",
+    "checksClean": "The automatic checks found no problem. They do not prove that the text is right.",
+    "checksIssues": "{count, plural, =0 {# points to look at} one {# point to look at} other {# points to look at}}",
+    "criticTitle": "Second reading by AI",
+    "criticClean": "The second reading found no problem. Read it yourself before you publish.",
+    "criticFailed": "The second reading could not run, so read this piece with extra care.",
+    "quote": "In the text",
+    "severity": {
+      "low": "Small",
+      "medium": "Medium",
+      "high": "Serious",
+      "critical": "Serious danger"
+    },
+    "sourcesTitle": "Sources",
+    "noSources": "Written without a document as a source.",
+    "reportsTitle": "Reports from readers",
+    "risk": "Risk",
+    "raiseRisk": "Raise the risk",
+    "publish": "Publish",
+    "publishHelp": "It is published with the label {label}.",
+    "approveTitle": "Approve as an expert",
+    "approveHelp": "Tick all five only if you checked them yourself.",
+    "checklist": {
+      "correct": "The content is correct",
+      "complete": "No step or tool is missing",
+      "safe": "The safety steps are right and complete",
+      "sources": "I checked the values against the sources",
+      "language": "The language is natural in English and Arabic"
+    },
+    "approve": "Approve",
+    "sendBack": "Send back",
+    "reason": "What needs to change",
+    "reasonPlaceholder": "The step about the capacitor must say to wait five minutes after unplugging.",
+    "hide": "Hide",
+    "show": "Show again",
+    "hideConfirm": "Hide it? Readers can no longer open it.",
+    "retry": "Write again",
+    "failed": "Writing did not finish. Nothing was published.",
+    "changedByOther": "Somebody else has already changed this. Reload to see the newest version.",
+    "done": {
+      "published": "Published",
+      "approved": "Approved",
+      "returned": "Sent back",
+      "hidden": "Hidden",
+      "saved": "New version saved; it waits for review"
+    },
+    "noReports": "No reader reports.",
+    "reportReason": "Reason",
+    "reportDate": "Date",
+    "backToList": "Back to content",
+    "returnedReason": "Sent back because",
+    "saveNote": "What changed (optional)"
+  },
+  "versions": {
+    "title": "Versions",
+    "version": "Version {number}",
+    "by": "{name}, {date}",
+    "byDeleted": "Deleted account, {date}",
+    "compare": "Compare",
+    "changed": "Changed",
+    "added": "Added",
+    "removed": "Removed",
+    "same": "No difference",
+    "restore": "Use this version again",
+    "restoreConfirm": "It becomes a new version and has to be reviewed again.",
+    "note": "What changed (optional)",
+    "edit": "Edit",
+    "editLosesExpert": "After you save, the piece loses its expert review and waits for a new one. Readers keep seeing the published version until then.",
+    "compareTitle": "Changes",
+    "previousVersion": "Previous version",
+    "thisVersion": "This version",
+    "noChanges": "No changed blocks."
+  },
+  "outdated": {
+    "label": "Check again after",
+    "help": "On this date it comes back to the waiting list.",
+    "stillCorrect": "Still correct",
+    "marked": "Checked. It comes back on {date}."
+  },
+  "lessons": {
+    "openEditor": "Edit lesson",
+    "openHistory": "Versions",
+    "approve": "Approve {language}",
+    "languageEn": "English",
+    "languageAr": "Arabic",
+    "markStillCorrect": "Mark as still correct",
+    "hide": "Hide",
+    "show": "Show again",
+    "outdated": "Outdated"
+  },
+  "fixes": {
+    "overview": "Overview",
+    "preparation": "Preparation",
+    "steps": "Steps",
+    "troubleshooting": "If something goes wrong",
+    "finalCheck": "Final check",
+    "toQueue": "Send for review",
+    "checkFailed": "This change was not saved because the checks found a problem.",
+    "edit": "Edit text",
+    "save": "Save change",
+    "reportCount": "{count, plural, =0 {# reports} one {# report} other {# reports}}"
+  },
+  "reports": {
+    "looked": "Looked at",
+    "openCase": "Decide in moderation",
+    "noName": "Names of people who report are never shown."
+  },
+  "library": {
+    "eyebrow": "Guide",
+    "sectionTitle": "Guides for this field",
+    "showAll": "Show all",
+    "sources": "Sources",
+    "sourcesNote": "The documents themselves are not part of the page.",
+    "updated": "Last changed on {date}"
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
new file mode 100644
index 0000000..1ac42ad
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/[id]/page.tsx
@@ -0,0 +1,367 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { Badge, Card, LinkButton, PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { LessonBody } from '@/modules/academy/components/LessonBody';
+import { lessonContentSchema, type LessonContentPublic } from '@/modules/academy/types';
+import { StudioReportLookedAt } from '@/modules/studio/components/StudioReportLookedAt';
+import { StudioReviewActions } from '@/modules/studio/components/StudioReviewActions';
+import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
+import { formatDate } from '@/modules/plans/components/format';
+import {
+  compareStudioVersions,
+  getStudioPieceDetail,
+  listStudioVersions,
+} from '@/modules/studio/service';
+import type { StudioIssue } from '@/modules/studio/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type PieceDetailPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function first(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+function publicContent(raw: unknown): LessonContentPublic | null {
+  const parsed = lessonContentSchema.safeParse(raw);
+  if (!parsed.success) return null;
+  const full = parsed.data;
+  return {
+    ...full,
+    quiz: full.quiz.map((question) => ({
+      id: question.id,
+      question: question.question,
+      options: question.options,
+    })),
+  };
+}
+
+function issuesFromChecks(checks: unknown): StudioIssue[] {
+  if (Array.isArray(checks)) return checks as StudioIssue[];
+  if (checks && typeof checks === 'object') {
+    const record = checks as { issues?: unknown; errors?: unknown; warnings?: unknown };
+    if (Array.isArray(record.issues)) return record.issues as StudioIssue[];
+    const merged = [
+      ...(Array.isArray(record.errors) ? record.errors : []),
+      ...(Array.isArray(record.warnings) ? record.warnings : []),
+    ];
+    return merged as StudioIssue[];
+  }
+  return [];
+}
+
+type CriticFindingView = {
+  category?: string;
+  severity?: string;
+  quote?: string;
+  explanation?: string;
+  suggestion?: string;
+};
+
+function criticFindings(raw: unknown): CriticFindingView[] | null {
+  if (!Array.isArray(raw)) return null;
+  return raw.filter(
+    (item): item is CriticFindingView => typeof item === 'object' && item !== null,
+  );
+}
+
+export default async function StudioPieceDetailPage({
+  params,
+  searchParams,
+}: PieceDetailPageProps) {
+  const { locale, id } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
+  const pageLocale = locale as LocaleCode;
+  const query = await searchParams;
+  const [t, tUi, detail, versions] = await Promise.all([
+    getTranslations('studio'),
+    getTranslations('ui'),
+    getStudioPieceDetail(id),
+    listStudioVersions(id),
+  ]);
+  if (!detail) notFound();
+  const { piece, brief, version, reports, sources } = detail;
+  const stored = (version?.content ?? {}) as { en?: unknown; ar?: unknown };
+  const enContent = publicContent(stored.en);
+  const arContent = publicContent(stored.ar);
+  const issues = issuesFromChecks(version?.checks);
+  const critic = criticFindings(version?.critic);
+  const compareFrom = Number(first(query.compareFrom));
+  const compareTo = Number(first(query.compareTo));
+  let comparison: Awaited<ReturnType<typeof compareStudioVersions>> | null = null;
+  if (
+    Number.isInteger(compareFrom) &&
+    Number.isInteger(compareTo) &&
+    compareFrom >= 1 &&
+    compareTo >= 1 &&
+    compareFrom !== compareTo
+  ) {
+    try {
+      comparison = await compareStudioVersions(id, compareFrom, compareTo);
+    } catch {
+      comparison = null;
+    }
+  }
+
+  return (
+    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="studio-piece-detail">
+      <PageHeader
+        eyebrow={t(`kinds.${piece.kind}`)}
+        title={brief.title[pageLocale]}
+        description={t('list.updated', { date: formatDate(piece.updatedAt.toISOString(), pageLocale) })}
+        backHref="/admin/content"
+        backLabel={t('review.backToList')}
+      />
+      <div className="flex flex-wrap items-center gap-2">
+        <Badge tone={piece.status === 'published' ? 'success' : piece.status === 'hidden' ? 'danger' : 'warning'}>
+          {t(`status.${piece.status}`)}
+        </Badge>
+        <Badge tone={piece.trust === 'expert' ? 'primary' : 'neutral'}>
+          {t(`trust.${piece.trust}`)}
+        </Badge>
+        <Badge tone="neutral">
+          {t('review.risk')}: {tUi(`risk.${piece.riskLevel}`)}
+        </Badge>
+        {version ? <Badge tone="neutral">{t('versions.version', { number: version.version })}</Badge> : null}
+      </div>
+
+      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
+        <Card padding="lg" className="flex flex-col gap-6">
+          <h2 className="text-lg font-semibold text-ink">{t('review.preview')}</h2>
+          <div className="flex flex-col gap-2">
+            <h3 className="text-base font-semibold text-ink">{t('review.english')}</h3>
+            {enContent ? <LessonBody content={enContent} /> : <p className="text-sm text-muted">{t('review.failed')}</p>}
+          </div>
+          <div className="flex flex-col gap-2" dir="rtl">
+            <h3 className="text-base font-semibold text-ink">{t('review.arabic')}</h3>
+            {arContent ? (
+              <LessonBody content={arContent} />
+            ) : (
+              <p className="text-sm text-muted">{t('review.failed')}</p>
+            )}
+          </div>
+        </Card>
+
+        <div className="flex flex-col gap-4">
+          <StudioReviewActions
+            piece={{
+              id: piece.id,
+              status: piece.status,
+              latestVersion: piece.latestVersion,
+              riskLevel: piece.riskLevel,
+              returnReason: piece.returnReason,
+              publishedVersion: piece.publishedVersion,
+              outdatedAfter: piece.outdatedAfter ? String(piece.outdatedAfter) : null,
+            }}
+            version={version?.version ?? piece.latestVersion}
+          />
+
+          <Card padding="lg" className="flex flex-col gap-2" data-testid="checks-card">
+            <h2 className="text-base font-semibold text-ink">{t('review.checksTitle')}</h2>
+            {issues.length === 0 ? (
+              <p className="text-sm text-ink">{t('review.checksClean')}</p>
+            ) : (
+              <>
+                <p className="text-sm font-medium text-ink">
+                  {t('review.checksIssues', { count: issues.length })}
+                </p>
+                <ul className="flex flex-col gap-2">
+                  {issues.map((issue, index) => (
+                    <li key={`${issue.path}-${index}`} className="rounded-control border border-line p-2 text-sm">
+                      <Badge tone={issue.severity === 'error' ? 'danger' : 'warning'}>
+                        {issue.severity}
+                      </Badge>
+                      <p className="mt-1 text-ink">{issue.message}</p>
+                      <p className="text-xs text-muted">{issue.path}</p>
+                    </li>
+                  ))}
+                </ul>
+              </>
+            )}
+          </Card>
+
+          <Card padding="lg" className="flex flex-col gap-2" data-testid="critic-card">
+            <h2 className="text-base font-semibold text-ink">{t('review.criticTitle')}</h2>
+            {version?.criticError ? (
+              <p className="text-sm text-ink">{t('review.criticFailed')}</p>
+            ) : critic && critic.length > 0 ? (
+              <ul className="flex flex-col gap-2">
+                {critic.map((finding, index) => (
+                  <li key={`${finding.quote}-${index}`} className="rounded-control border border-line p-2 text-sm">
+                    <Badge tone={finding.severity === 'high' || finding.severity === 'critical' ? 'danger' : 'warning'}>
+                      {t(`review.severity.${finding.severity ?? 'low'}`)}
+                    </Badge>
+                    <p className="mt-1 text-ink">“{finding.quote}”</p>
+                    <p className="text-sm text-muted">{finding.explanation}</p>
+                  </li>
+                ))}
+              </ul>
+            ) : (
+              <p className="text-sm text-ink">{t('review.criticClean')}</p>
+            )}
+          </Card>
+
+          <Card padding="lg" className="flex flex-col gap-2" data-testid="sources-card">
+            <h2 className="text-base font-semibold text-ink">{t('review.sourcesTitle')}</h2>
+            {sources.length === 0 ? (
+              <p className="text-sm text-muted">{t('review.noSources')}</p>
+            ) : (
+              <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
+                {sources.map((source) => (
+                  <li key={source.id}>
+                    {source.title}
+                    {source.publisher ? ` — ${source.publisher}` : ''}
+                  </li>
+                ))}
+              </ul>
+            )}
+          </Card>
+
+          <Card padding="lg" className="flex flex-col gap-2" data-testid="reports-card">
+            <h2 className="text-base font-semibold text-ink">{t('review.reportsTitle')}</h2>
+            <p className="text-sm text-muted">{t('reports.noName')}</p>
+            {reports.length === 0 ? (
+              <p className="text-sm text-muted">{t('review.noReports')}</p>
+            ) : (
+              <ul className="flex flex-col gap-2">
+                {reports.map((report) => (
+                  <li key={report.id} className="rounded-control border border-line p-2 text-sm">
+                    <div className="flex flex-wrap items-center justify-between gap-2">
+                      <span className="font-medium text-ink">{report.reason}</span>
+                      <span className="text-xs text-muted">
+                        {formatDate(report.createdAt, pageLocale)}
+                      </span>
+                    </div>
+                    {report.details ? <p className="mt-1 text-ink">{report.details}</p> : null}
+                    {report.status === 'open' || report.status === 'reviewing' ? (
+                      <div className="mt-2">
+                        <StudioReportLookedAt pieceId={piece.id} reportId={report.id} />
+                      </div>
+                    ) : (
+                      <p className="mt-1 text-xs text-muted">{report.status}</p>
+                    )}
+                  </li>
+                ))}
+              </ul>
+            )}
+          </Card>
+        </div>
+      </div>
+
+      {comparison ? (
+        <Card padding="lg" className="flex flex-col gap-3" data-testid="version-compare">
+          <h2 className="text-base font-semibold text-ink">
+            {t('versions.compareTitle')}: {t('versions.version', { number: compareFrom })} →{' '}
+            {t('versions.version', { number: compareTo })}
+          </h2>
+          <LinkButton href={`/admin/content/${piece.id}`} variant="quiet" size="md">
+            {t('versions.compare')}
+          </LinkButton>
+          {(['en', 'ar'] as const).map((loc) => {
+            const diff = comparison[loc];
+            const changed = diff.blocks.filter((block) => block.status !== 'unchanged');
+            return (
+              <div key={loc} className="flex flex-col gap-2" dir={loc === 'ar' ? 'rtl' : 'ltr'}>
+                <h3 className="text-sm font-semibold text-ink">
+                  {loc === 'en' ? t('review.english') : t('review.arabic')}
+                </h3>
+                {changed.length === 0 ? (
+                  <p className="text-sm text-muted">{t('versions.same')}</p>
+                ) : (
+                  <ul className="flex flex-col gap-2">
+                    {changed.map((block) => (
+                      <li key={`${loc}-${block.index}`} className="rounded-control border border-line p-2 text-sm">
+                        <Badge tone={block.status === 'added' ? 'success' : block.status === 'removed' ? 'danger' : 'warning'}>
+                          {block.status === 'added'
+                            ? t('versions.added')
+                            : block.status === 'removed'
+                              ? t('versions.removed')
+                              : t('versions.changed')}
+                        </Badge>
+                        {block.changes.length > 0 ? (
+                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
+                            <div>
+                              <p className="text-xs font-semibold text-muted">{t('versions.previousVersion')}</p>
+                              {block.changes.map((change) => (
+                                <p key={change.path} className="text-ink">{change.before}</p>
+                              ))}
+                            </div>
+                            <div>
+                              <p className="text-xs font-semibold text-muted">{t('versions.thisVersion')}</p>
+                              {block.changes.map((change) => (
+                                <p key={change.path} className="text-ink">{change.after}</p>
+                              ))}
+                            </div>
+                          </div>
+                        ) : (
+                          <p className="mt-1 text-muted">
+                            {block.status === 'added'
+                              ? JSON.stringify(block.current)
+                              : JSON.stringify(block.previous)}
+                          </p>
+                        )}
+                      </li>
+                    ))}
+                  </ul>
+                )}
+              </div>
+            );
+          })}
+        </Card>
+      ) : null}
+
+      <Card padding="lg" className="flex flex-col gap-3" data-testid="versions-card">
+        <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
+        <p className="text-sm text-muted">{t('versions.restoreConfirm')}</p>
+        <p className="text-sm text-muted">{t('versions.editLosesExpert')}</p>
+        <ul className="flex flex-col gap-2">
+          {versions.map((row, index) => {
+            const previous = versions[index + 1];
+            return (
+              <li key={row.version} className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line p-2">
+                <div className="flex flex-col">
+                  <span className="text-sm font-medium text-ink">
+                    {t('versions.version', { number: row.version })}
+                  </span>
+                  <span className="text-xs text-muted">
+                    {row.editedBy
+                      ? t('versions.by', {
+                          name: row.editedBy,
+                          date: formatDate(row.createdAt.toISOString(), pageLocale),
+                        })
+                      : t('versions.byDeleted', {
+                          date: formatDate(row.createdAt.toISOString(), pageLocale),
+                        })}
+                  </span>
+                  {row.note ? <span className="text-xs text-muted">{row.note}</span> : null}
+                </div>
+                <div className="flex flex-wrap gap-2">
+                  {previous ? (
+                    <LinkButton
+                      href={`/admin/content/${piece.id}?compareFrom=${previous.version}&compareTo=${row.version}`}
+                      variant="quiet"
+                      size="md"
+                    >
+                      {t('versions.compare')}
+                    </LinkButton>
+                  ) : null}
+                  <VersionRestoreButton kind="piece" id={piece.id} version={row.version} />
+                </div>
+              </li>
+            );
+          })}
+        </ul>
+      </Card>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx
new file mode 100644
index 0000000..b9e860a
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/fix/[id]/page.tsx
@@ -0,0 +1,140 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { Badge, Card, LinkButton, PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { formatDate } from '@/modules/plans/components/format';
+import { FixActions } from '@/modules/studio/components/FixActions';
+import { FixEditForm } from '@/modules/studio/components/FixEditForm';
+import { StudioReportLookedAt } from '@/modules/studio/components/StudioReportLookedAt';
+import { VersionRestoreButton } from '@/modules/studio/components/VersionRestoreButton';
+import { getAdminFix } from '@/modules/studio/fixes-admin';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type FixDetailPageProps = { params: Promise<{ locale: string; id: string }> };
+
+export default async function FixDetailPage({ params }: FixDetailPageProps) {
+  const { locale, id } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
+  const pageLocale = locale as LocaleCode;
+  const [t, tUi, result] = await Promise.all([
+    getTranslations('studio'),
+    getTranslations('ui'),
+    getAdminFix(id),
+  ]);
+  if (!result) notFound();
+  const { fix, content, versions, reports } = result;
+  return (
+    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="studio-fix-detail">
+      <PageHeader
+        eyebrow={t('list.tabs.fixes')}
+        title={`${fix.productType} — ${fix.faultKey}`}
+        description={t('list.updated', { date: formatDate(fix.updatedAt, pageLocale) })}
+        backHref="/admin/content?tab=fixes"
+        backLabel={t('review.backToList')}
+      />
+      <div className="flex flex-wrap items-center gap-2">
+        <Badge tone={fix.status === 'active' ? 'success' : fix.status === 'review' ? 'warning' : 'danger'}>
+          {t(`status.${fix.status === 'active' ? 'published' : fix.status === 'review' ? 'review' : 'hidden'}`)}
+        </Badge>
+        <Badge tone={fix.trust === 'expert' ? 'primary' : 'neutral'}>
+          {t(`trust.${fix.trust}`)}
+        </Badge>
+        <Badge tone="neutral">
+          {t('review.risk')}: {tUi(`risk.${fix.riskLevel}`)}
+        </Badge>
+        <Badge tone="neutral">{t('versions.version', { number: fix.version })}</Badge>
+      </div>
+      <p className="text-sm text-muted">
+        {t('list.uses', { count: fix.uses })} · {t('list.solved', { count: fix.solved })} ·{' '}
+        {t('list.notSolved', { count: fix.notSolved })}
+      </p>
+
+      <Card padding="lg" className="flex flex-col gap-3">
+        <h2 className="text-base font-semibold text-ink">{t('review.preview')}</h2>
+        {fix.openCaseId ? (
+          <div>
+            <LinkButton href="/moderation" variant="secondary" size="md">
+              {t('reports.openCase')}
+            </LinkButton>
+          </div>
+        ) : (
+          <FixActions fixId={fix.id} status={fix.status} />
+        )}
+      </Card>
+
+      <Card padding="lg" className="flex flex-col gap-2">
+        <h2 className="text-base font-semibold text-ink">{t('review.reportsTitle')}</h2>
+        <p className="text-sm text-muted">{t('reports.noName')}</p>
+        {reports.length === 0 ? (
+          <p className="text-sm text-muted">{t('review.noReports')}</p>
+        ) : (
+          <ul className="flex flex-col gap-2">
+            {reports.map((report) => (
+              <li key={report.id} className="rounded-control border border-line p-2 text-sm">
+                <div className="flex flex-wrap items-center justify-between gap-2">
+                  <span className="font-medium text-ink">{report.reason}</span>
+                  <span className="text-xs text-muted">
+                    {formatDate(report.createdAt, pageLocale)}
+                  </span>
+                </div>
+                {report.details ? <p className="mt-1 text-ink">{report.details}</p> : null}
+                {!fix.openCaseId &&
+                (report.status === 'open' || report.status === 'reviewing') ? (
+                  <div className="mt-2">
+                    <StudioReportLookedAt pieceId={fix.id} reportId={report.id} />
+                  </div>
+                ) : null}
+              </li>
+            ))}
+          </ul>
+        )}
+        {fix.openCaseId ? (
+          <div>
+            <LinkButton href="/moderation" variant="secondary" size="md">
+              {t('reports.openCase')}
+            </LinkButton>
+          </div>
+        ) : null}
+      </Card>
+
+      <FixEditForm key={fix.version} fixId={fix.id} initial={content} />
+
+      <Card padding="lg" className="flex flex-col gap-3">
+        <h2 className="text-base font-semibold text-ink">{t('versions.title')}</h2>
+        <p className="text-sm text-muted">{t('versions.restoreConfirm')}</p>
+        {versions.length === 0 ? (
+          <p className="text-sm text-muted">{t('versions.same')}</p>
+        ) : (
+          <ul className="flex flex-col gap-2">
+            {versions.map((row) => (
+              <li key={row.version} className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line p-2">
+                <div className="flex flex-col">
+                  <span className="text-sm font-medium text-ink">
+                    {t('versions.version', { number: row.version })}
+                  </span>
+                  <span className="text-xs text-muted">
+                    {row.editedBy
+                      ? t('versions.by', {
+                          name: row.editedBy,
+                          date: formatDate(row.createdAt, pageLocale),
+                        })
+                      : t('versions.byDeleted', { date: formatDate(row.createdAt, pageLocale) })}
+                  </span>
+                  {row.note ? <span className="text-xs text-muted">{row.note}</span> : null}
+                </div>
+                <VersionRestoreButton kind="fix" id={fix.id} version={row.version} />
+              </li>
+            ))}
+          </ul>
+        )}
+      </Card>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx
new file mode 100644
index 0000000..9e13cfe
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/new/page.tsx
@@ -0,0 +1,60 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { and, asc, eq } from 'drizzle-orm';
+import { PageHeader } from '@/components/ui';
+import { getDb } from '@/db/client';
+import { courses, documents, lessons } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { getTopCategories } from '@/modules/accounts/service';
+import { StudioNewPieceForm } from '@/modules/studio/components/StudioNewPieceForm';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type NewPiecePageProps = { params: Promise<{ locale: string }> };
+
+export default async function StudioNewPiecePage({ params }: NewPiecePageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'admin') notFound();
+  const db = await getDb();
+  const [t, categories, docs, moduleRows, lessonRows] = await Promise.all([
+    getTranslations('studio'),
+    getTopCategories(),
+    db
+      .select({ id: documents.id, title: documents.title })
+      .from(documents)
+      .where(and(eq(documents.ownerId, user.id), eq(documents.status, 'ready')))
+      .orderBy(asc(documents.title))
+      .limit(100),
+    db
+      .select({ slug: courses.slug, title: courses.title })
+      .from(courses)
+      .orderBy(asc(courses.level), asc(courses.sort), asc(courses.slug))
+      .limit(500),
+    db
+      .select({ slug: lessons.slug, title: lessons.title })
+      .from(lessons)
+      .orderBy(asc(lessons.slug))
+      .limit(1000),
+  ]);
+  return (
+    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
+      <PageHeader
+        title={t('form.title')}
+        description={t('list.description')}
+        backHref="/admin/content"
+        backLabel={t('review.backToList')}
+      />
+      <StudioNewPieceForm
+        categories={categories.map((item) => ({ slug: item.slug, name: item.name }))}
+        documents={docs.filter((doc) => doc.title.trim().length > 0)}
+        modules={moduleRows}
+        lessons={lessonRows}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
new file mode 100644
index 0000000..01b54d3
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
@@ -0,0 +1,311 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { FileText } from 'lucide-react';
+import { Badge, Card, EmptyState, LinkButton, PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { getTopCategories } from '@/modules/accounts/service';
+import { LessonRowActions } from '@/modules/studio/components/LessonRowActions';
+import { formatDate } from '@/modules/plans/components/format';
+import { listAdminFixes } from '@/modules/studio/fixes-admin';
+import { listAdminLessons } from '@/modules/studio/lessons';
+import { listStudioPieces } from '@/modules/studio/service';
+import { studioBriefSchema, STUDIO_KINDS, STUDIO_STATUSES } from '@/modules/studio/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ContentPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function first(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+function titleOf(brief: unknown, fallback: string, locale: 'en' | 'ar'): string {
+  const parsed = studioBriefSchema.safeParse(brief);
+  if (parsed.success) return parsed.data.title[locale];
+  return fallback;
+}
+
+function lessonTitle(title: Record<string, unknown>, locale: 'en' | 'ar'): string {
+  const value = title[locale];
+  if (typeof value === 'string' && value.trim()) return value;
+  const other = title[locale === 'en' ? 'ar' : 'en'];
+  return typeof other === 'string' && other.trim() ? other : '—';
+}
+
+const TABS = ['review', 'pieces', 'lessons', 'fixes'] as const;
+type Tab = (typeof TABS)[number];
+
+export default async function AdminContentPage({ params, searchParams }: ContentPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
+  const pageLocale = locale as LocaleCode;
+  const query = await searchParams;
+  const tabRaw = first(query.tab);
+  const tab: Tab = (TABS as readonly string[]).includes(tabRaw ?? '')
+    ? (tabRaw as Tab)
+    : 'review';
+  const kind = first(query.kind) ?? '';
+  const category = first(query.category) ?? '';
+  const status = first(query.status) ?? '';
+  const reportedOnly = first(query.reportedOnly) === '1';
+  const pageRaw = Number(first(query.page));
+  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
+
+  const [t, categories] = await Promise.all([
+    getTranslations('studio'),
+    getTopCategories(),
+  ]);
+
+  const reviewPieces =
+    tab === 'review' ? await listStudioPieces({ includeOutdated: true, page: 1 }) : null;
+  const reviewLessons =
+    tab === 'review' ? await listAdminLessons({ pageSize: 50 }) : null;
+  const pieces =
+    tab === 'pieces'
+      ? await listStudioPieces({
+          kind: (STUDIO_KINDS as readonly string[]).includes(kind) ? (kind as (typeof STUDIO_KINDS)[number]) : undefined,
+          categorySlug: category || undefined,
+          status: (STUDIO_STATUSES as readonly string[]).includes(status)
+            ? (status as (typeof STUDIO_STATUSES)[number])
+            : undefined,
+          reportedOnly,
+          page,
+        })
+      : null;
+  const lessons =
+    tab === 'lessons'
+      ? await listAdminLessons({
+          page,
+          categorySlug: category || undefined,
+          reportedOnly,
+        })
+      : null;
+  const fixes =
+    tab === 'fixes'
+      ? await listAdminFixes({
+          page,
+          categorySlug: category || undefined,
+          reportedOnly,
+          status: status || undefined,
+        })
+      : null;
+
+  const waitingLessons =
+    reviewLessons?.items.filter(
+      (lesson) =>
+        lesson.reportCount > 0 || lesson.contents.some((content) => content.isOutdated),
+    ) ?? [];
+
+  const renderPieceRows = (items: NonNullable<typeof pieces>['items']) => (
+    <ul className="flex flex-col gap-3" data-testid="studio-pieces-list">
+      {items.map(({ piece, reportCount }) => (
+        <li key={piece.id}>
+          <Card padding="md" className="flex flex-col gap-2">
+            <div className="flex flex-wrap items-start justify-between gap-2">
+              <Link href={`/admin/content/${piece.id}`} className="text-base font-semibold text-ink underline-offset-4 hover:underline">
+                {titleOf(piece.brief, piece.slug, pageLocale)}
+              </Link>
+              <div className="flex flex-wrap items-center gap-2">
+                <Badge tone="neutral">{t(`kinds.${piece.kind}`)}</Badge>
+                <Badge tone={piece.status === 'published' ? 'success' : piece.status === 'hidden' ? 'danger' : 'warning'}>
+                  {t(`status.${piece.status}`)}
+                </Badge>
+                {piece.outdatedAfter &&
+                String(piece.outdatedAfter) <= new Date().toISOString().slice(0, 10) ? (
+                  <Badge tone="warning">{t('list.outdated')}</Badge>
+                ) : null}
+                {reportCount > 0 ? (
+                  <Badge tone="warning">{t('list.reports', { count: reportCount })}</Badge>
+                ) : null}
+              </div>
+            </div>
+            <p className="text-sm text-muted">
+              {t('list.updated', { date: formatDate(piece.updatedAt.toISOString(), pageLocale) })}
+            </p>
+          </Card>
+        </li>
+      ))}
+    </ul>
+  );
+
+  const renderLessonRows = (items: NonNullable<typeof lessons>['items']) => (
+    <ul className="flex flex-col gap-3" data-testid="studio-lessons-list">
+      {items.map((lesson) => (
+        <li key={lesson.id}>
+          <Card padding="md" className="flex flex-col gap-2">
+            <div className="flex flex-wrap items-start justify-between gap-2">
+              <span className="text-base font-semibold text-ink">
+                {lessonTitle(lesson.title, pageLocale)}
+              </span>
+              <div className="flex flex-wrap items-center gap-2">
+                {lesson.contents.some((content) => content.isOutdated) ? (
+                  <Badge tone="warning">{t('list.outdated')}</Badge>
+                ) : null}
+                {lesson.reportCount > 0 ? (
+                  <Badge tone="warning">{t('list.reports', { count: lesson.reportCount })}</Badge>
+                ) : null}
+                {lesson.holdCaseId ? <Badge tone="danger">{t('status.hidden')}</Badge> : null}
+              </div>
+            </div>
+            <p className="text-sm text-muted">
+              {t('list.updated', { date: formatDate(lesson.updatedAt, pageLocale) })}
+            </p>
+            <LessonRowActions
+              canEdit={user.role === 'admin'}
+              lesson={{
+                id: lesson.id,
+                slug: lesson.slug,
+                holdCaseId: lesson.holdCaseId,
+                reports: lesson.reports,
+                contents: lesson.contents.map((content) => ({
+                  id: content.id,
+                  locale: content.locale,
+                  trust: content.trust,
+                  isOutdated: content.isOutdated,
+                })),
+              }}
+            />
+          </Card>
+        </li>
+      ))}
+    </ul>
+  );
+
+  return (
+    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="admin-content-page">
+      <PageHeader
+        title={t('list.title')}
+        description={t('list.description')}
+        action={
+          user.role === 'admin' ? (
+            <LinkButton href="/admin/content/new" variant="action">
+              {t('list.new')}
+            </LinkButton>
+          ) : undefined
+        }
+      />
+
+      <nav className="flex flex-wrap gap-2" aria-label={t('list.title')}>
+        {TABS.map((item) => (
+          <Link
+            key={item}
+            href={`/admin/content?tab=${item}`}
+            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
+              item === tab
+                ? 'border-primary bg-primary-soft text-primary'
+                : 'border-line bg-card text-ink'
+            }`}
+            data-testid={`content-tab-${item}`}
+          >
+            {t(`list.tabs.${item}`)}
+          </Link>
+        ))}
+      </nav>
+
+      <Card padding="lg">
+        <form method="get" className="flex flex-wrap items-end gap-3">
+          <input type="hidden" name="tab" value={tab} />
+          <label className="flex flex-col gap-1 text-sm text-ink">
+            <span className="font-medium">{t('list.filters.kind')}</span>
+            <select name="kind" defaultValue={kind} className="min-h-11 rounded-control border border-line bg-card px-3">
+              <option value="">{t('list.filters.all')}</option>
+              {STUDIO_KINDS.map((value) => (
+                <option key={value} value={value}>{t(`kinds.${value}`)}</option>
+              ))}
+            </select>
+          </label>
+          <label className="flex flex-col gap-1 text-sm text-ink">
+            <span className="font-medium">{t('list.filters.field')}</span>
+            <select name="category" defaultValue={category} className="min-h-11 rounded-control border border-line bg-card px-3">
+              <option value="">{t('list.filters.all')}</option>
+              {categories.map((item) => (
+                <option key={item.slug} value={item.slug}>{item.name[pageLocale]}</option>
+              ))}
+            </select>
+          </label>
+          <label className="flex flex-col gap-1 text-sm text-ink">
+            <span className="font-medium">{t('list.filters.status')}</span>
+            <select name="status" defaultValue={status} className="min-h-11 rounded-control border border-line bg-card px-3">
+              <option value="">{t('list.filters.all')}</option>
+              {STUDIO_STATUSES.map((value) => (
+                <option key={value} value={value}>{t(`status.${value}`)}</option>
+              ))}
+            </select>
+          </label>
+          <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
+            <input type="checkbox" name="reportedOnly" value="1" defaultChecked={reportedOnly} />
+            <span>{t('list.filters.reportedOnly')}</span>
+          </label>
+          <button type="submit" className="inline-flex min-h-11 items-center rounded-control bg-primary px-4 text-sm font-semibold text-on-solid">
+            {t('list.apply')}
+          </button>
+        </form>
+      </Card>
+
+      {tab === 'review' ? (
+        <div className="flex flex-col gap-6">
+          {reviewPieces && reviewPieces.items.length > 0 ? renderPieceRows(reviewPieces.items) : null}
+          {waitingLessons.length > 0 ? renderLessonRows(waitingLessons) : null}
+          {(!reviewPieces || reviewPieces.items.length === 0) && waitingLessons.length === 0 ? (
+            <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.review')} text={t('list.description')} />
+          ) : null}
+        </div>
+      ) : null}
+      {tab === 'pieces' ? (
+        pieces && pieces.items.length > 0 ? (
+          renderPieceRows(pieces.items)
+        ) : (
+          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.pieces')} text={t('list.description')} />
+        )
+      ) : null}
+      {tab === 'lessons' ? (
+        lessons && lessons.items.length > 0 ? (
+          renderLessonRows(lessons.items)
+        ) : (
+          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.lessons')} text={t('list.description')} />
+        )
+      ) : null}
+      {tab === 'fixes' ? (
+        fixes && fixes.items.length > 0 ? (
+          <ul className="flex flex-col gap-3" data-testid="studio-fixes-list">
+            {fixes.items.map((fix) => (
+              <li key={fix.id}>
+                <Card padding="md" className="flex flex-col gap-2">
+                  <div className="flex flex-wrap items-start justify-between gap-2">
+                    <Link href={`/admin/content/fix/${fix.id}`} className="text-base font-semibold text-ink underline-offset-4 hover:underline">
+                      {fix.productType} — {fix.faultKey}
+                    </Link>
+                    <div className="flex flex-wrap items-center gap-2">
+                      <Badge tone={fix.status === 'active' ? 'success' : fix.status === 'review' ? 'warning' : 'danger'}>
+                        {t(`status.${fix.status === 'active' ? 'published' : fix.status === 'review' ? 'review' : 'hidden'}`)}
+                      </Badge>
+                      {fix.reportCount > 0 ? (
+                        <Badge tone="warning">{t('list.reports', { count: fix.reportCount })}</Badge>
+                      ) : null}
+                    </div>
+                  </div>
+                  <p className="text-sm text-muted">
+                    {t('list.uses', { count: fix.uses })} · {t('list.solved', { count: fix.solved })} ·{' '}
+                    {t('list.notSolved', { count: fix.notSolved })}
+                  </p>
+                </Card>
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.fixes')} text={t('list.description')} />
+        )
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/domains/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/domains/page.tsx
new file mode 100644
index 0000000..b528677
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/domains/page.tsx
@@ -0,0 +1,30 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { AdminDomainsClient } from '@/modules/admin/components/AdminDomainsClient';
+import { listManufacturerDomains } from '@/modules/admin/domains';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type AdminDomainsPageProps = { params: Promise<{ locale: string }> };
+
+export default async function AdminDomainsPage({ params }: AdminDomainsPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'admin') notFound();
+  const [t, initial] = await Promise.all([
+    getTranslations('admin'),
+    listManufacturerDomains(),
+  ]);
+  return (
+    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
+      <PageHeader title={t('domains.title')} description={t('domains.help')} />
+      <AdminDomainsClient initial={initial} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx
new file mode 100644
index 0000000..343f169
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/page.tsx
@@ -0,0 +1,90 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { ChevronRight } from 'lucide-react';
+import { Badge, PageHeader } from '@/components/ui';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { getAdminOverview } from '@/modules/admin/overview';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type AdminHubPageProps = { params: Promise<{ locale: string }> };
+
+type CardKey =
+  | 'moderation'
+  | 'content'
+  | 'reviews'
+  | 'users'
+  | 'usage'
+  | 'regional'
+  | 'pictures'
+  | 'domains'
+  | 'sources'
+  | 'settings';
+
+const ALL_CARDS: Array<{
+  key: CardKey;
+  href: string;
+  adminOnly: boolean;
+  countKey?: keyof Awaited<ReturnType<typeof getAdminOverview>>;
+}> = [
+  { key: 'moderation', href: '/moderation', adminOnly: false, countKey: 'moderationWaiting' },
+  { key: 'content', href: '/admin/content', adminOnly: false, countKey: 'contentWaiting' },
+  { key: 'reviews', href: '/review', adminOnly: false, countKey: 'reviewsWaiting' },
+  { key: 'users', href: '/admin/users', adminOnly: true },
+  { key: 'usage', href: '/admin/usage', adminOnly: true },
+  { key: 'regional', href: '/admin/regional', adminOnly: true, countKey: 'regionalWaiting' },
+  { key: 'pictures', href: '/admin/lesson-pictures', adminOnly: true },
+  { key: 'domains', href: '/admin/domains', adminOnly: true, countKey: 'domainsCount' },
+  { key: 'sources', href: '/admin/sources', adminOnly: true, countKey: 'sourcesWaiting' },
+  { key: 'settings', href: '/admin/settings', adminOnly: true },
+];
+
+export default async function AdminHubPage({ params }: AdminHubPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'reviewer' && user.role !== 'admin') notFound();
+  const [t, overview] = await Promise.all([
+    getTranslations('admin.hub'),
+    getAdminOverview(),
+  ]);
+  const cards = ALL_CARDS.filter((card) => !card.adminOnly || user.role === 'admin');
+  return (
+    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="admin-hub-page">
+      <PageHeader title={t('title')} description={t('description')} />
+      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
+        {cards.map((card) => {
+          const count = card.countKey ? overview[card.countKey] : null;
+          return (
+            <li key={card.key}>
+              <Link
+                href={card.href}
+                className="block h-full rounded-card border border-line bg-card p-4 transition-colors hover:border-primary/60"
+                data-testid={`admin-card-${card.key}`}
+              >
+                <div className="flex items-start justify-between gap-2">
+                  <h2 className="text-base font-semibold text-ink">
+                    {t(`cards.${card.key}.title`)}
+                  </h2>
+                  <ChevronRight aria-hidden="true" className="h-4 w-4 text-muted rtl:rotate-180" />
+                </div>
+                <p className="mt-1 text-sm text-muted">
+                  {t(`cards.${card.key}.text`)}
+                </p>
+                {count !== null && count !== undefined && count > 0 ? (
+                  <div className="mt-3">
+                    <Badge tone="warning">{t('waiting', { count })}</Badge>
+                  </div>
+                ) : null}
+              </Link>
+            </li>
+          );
+        })}
+      </ul>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx
new file mode 100644
index 0000000..483b253
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/settings/page.tsx
@@ -0,0 +1,34 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { AdminSettingsClient } from '@/modules/admin/components/AdminSettingsClient';
+import {
+  getDefaultArabicFont,
+  isAutoPublishLowEnabled,
+} from '@/modules/settings/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type AdminSettingsPageProps = { params: Promise<{ locale: string }> };
+
+export default async function AdminSettingsPage({ params }: AdminSettingsPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'admin') notFound();
+  const [t, font, autoPublish] = await Promise.all([
+    getTranslations('admin'),
+    getDefaultArabicFont(),
+    isAutoPublishLowEnabled(),
+  ]);
+  return (
+    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
+      <PageHeader title={t('settings.title')} description={t('settings.fontHelp')} />
+      <AdminSettingsClient initialFont={font} initialAutoPublish={autoPublish} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/sources/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/sources/page.tsx
new file mode 100644
index 0000000..dcbfa1b
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/sources/page.tsx
@@ -0,0 +1,30 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { AdminSourcesClient } from '@/modules/admin/components/AdminSourcesClient';
+import { listPendingDocumentSources } from '@/modules/admin/sources';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type AdminSourcesPageProps = { params: Promise<{ locale: string }> };
+
+export default async function AdminSourcesPage({ params }: AdminSourcesPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'admin') notFound();
+  const [t, initial] = await Promise.all([
+    getTranslations('admin'),
+    listPendingDocumentSources(),
+  ]);
+  return (
+    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
+      <PageHeader title={t('sources.title')} description={t('sources.help')} />
+      <AdminSourcesClient initial={initial} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx
new file mode 100644
index 0000000..ea01b94
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/usage/page.tsx
@@ -0,0 +1,34 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { UsageCharts } from '@/modules/admin/components/UsageCharts';
+import { getAiUsageReport } from '@/modules/admin/usage';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type AdminUsagePageProps = { params: Promise<{ locale: string }> };
+
+export default async function AdminUsagePage({ params }: AdminUsagePageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'admin') notFound();
+  const [t, report] = await Promise.all([
+    getTranslations('admin'),
+    getAiUsageReport(),
+  ]);
+  const translate = t as unknown as (
+    key: string,
+    values?: Record<string, string | number>,
+  ) => string;
+  return (
+    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="admin-usage-page">
+      <PageHeader title={t('usage.period')} description={t('usage.dayNote')} />
+      <UsageCharts report={report} t={translate} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/users/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/users/page.tsx
new file mode 100644
index 0000000..cf9d513
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/users/page.tsx
@@ -0,0 +1,45 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { AdminUsersClient } from '@/modules/admin/components/AdminUsersClient';
+import { listAdminUsers } from '@/modules/admin/users';
+import { loadPlanTexts } from '@/modules/plans/limits';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type AdminUsersPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function first(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+export default async function AdminUsersPage({ params, searchParams }: AdminUsersPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) notFound();
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  if (user.role !== 'admin') notFound();
+  const query = await searchParams;
+  const pageRaw = Number(first(query.page));
+  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
+  const [t, initial] = await Promise.all([
+    getTranslations('admin'),
+    listAdminUsers({ query: first(query.q) ?? '', page }),
+  ]);
+  const planTexts = loadPlanTexts(locale);
+  const planNames = Object.fromEntries(
+    Object.entries(planTexts.plans).map(([id, value]) => [id, value.name]),
+  );
+  return (
+    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
+      <PageHeader title={t('users.title')} description={t('users.roleHelp')} />
+      <AdminUsersClient initial={initial} planNames={planNames} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
index 82828f0..2b0cff4 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/explore/[slug]/page.tsx
@@ -10,8 +10,10 @@ import {
 } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
+import { Link } from '@/i18n/navigation';
 import { CourseCard } from '@/modules/academy/components/CourseCard';
 import { listCourses } from '@/modules/academy/service';
+import { listPublishedPiecesForCategory } from '@/modules/studio/reader';
 import { getCategoryDetail } from '@/modules/categories/service';
 import { ExamplesPanel } from '@/modules/examples/components/ExamplesPanel';
 import {
@@ -43,11 +45,13 @@ export default async function ExploreCategoryPage({
   const user = await requirePageUser({ locale: pageLocale });
   const t = await getTranslations('explore');
   const tProjects = await getTranslations('projects');
+  const tStudio = await getTranslations('studio');
 
-  const [detail, projectsResult, courses] = await Promise.all([
+  const [detail, projectsResult, courses, guidePieces] = await Promise.all([
     getCategoryDetail(slug),
     listProjects(user.id, { category: slug }),
     listCourses(slug, user.id),
+    listPublishedPiecesForCategory(slug, 6),
   ]);
 
   if (!detail) {
@@ -131,6 +135,36 @@ export default async function ExploreCategoryPage({
         )}
       </Section>
 
+      {guidePieces.length > 0 ? (
+        <Section
+          id="explore-guides"
+          title={tStudio('library.sectionTitle')}
+          action={
+            <LinkButton href={`/library?field=${slug}`} variant="secondary">
+              <span>{tStudio('library.showAll')}</span>
+            </LinkButton>
+          }
+        >
+          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="explore-guide-pieces">
+            {guidePieces.map((piece) => (
+              <li key={piece.id} className="min-w-0">
+                <Link
+                  href={`/library/${piece.slug}`}
+                  className="block rounded-card border border-line bg-card p-4 transition-colors hover:border-primary/60"
+                >
+                  <span className="block text-base font-semibold text-ink">
+                    {piece.title[pageLocale]}
+                  </span>
+                  <span className="mt-1 block text-sm text-muted">
+                    {tStudio(`kinds.${piece.kind}`)}
+                  </span>
+                </Link>
+              </li>
+            ))}
+          </ul>
+        </Section>
+      ) : null}
+
       {courses.length > 0 ? (
         <Section
           id="explore-courses"
diff --git a/projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx
new file mode 100644
index 0000000..1eb4bcb
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/library/[slug]/page.tsx
@@ -0,0 +1,62 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { Card, PageHeader, TrustBadge } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { LessonBody } from '@/modules/academy/components/LessonBody';
+import { StudioReportButton } from '@/modules/studio/components/StudioReportButton';
+import { formatDate } from '@/modules/plans/components/format';
+import { getPublishedPieceBySlug } from '@/modules/studio/reader';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type LibraryPiecePageProps = {
+  params: Promise<{ locale: string; slug: string }>;
+};
+
+export default async function LibraryPiecePage({ params }: LibraryPiecePageProps) {
+  const { locale, slug } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  await requirePageUser({ locale });
+  const pageLocale = locale as LocaleCode;
+  const t = await getTranslations('studio');
+  const piece = await getPublishedPieceBySlug(slug, pageLocale);
+  if (!piece) {
+    notFound();
+  }
+  return (
+    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" data-testid="studio-piece-page">
+      <PageHeader
+        eyebrow={t('library.eyebrow')}
+        title={piece.title[pageLocale]}
+        description={t('library.updated', {
+          date: formatDate(piece.publishedAt, pageLocale),
+        })}
+      />
+      <div className="flex flex-wrap items-center justify-between gap-3">
+        <TrustBadge level={piece.trust} />
+        <StudioReportButton pieceId={piece.id} />
+      </div>
+      <LessonBody content={piece.content} />
+      {piece.sources.length > 0 ? (
+        <Card padding="lg" className="flex flex-col gap-2" data-testid="studio-piece-sources">
+          <h2 className="text-lg font-semibold text-ink">{t('library.sources')}</h2>
+          <p className="text-sm text-muted">{t('library.sourcesNote')}</p>
+          <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
+            {piece.sources.map((source, index) => (
+              <li key={`${source.title}-${index}`}>
+                {source.title}
+                {source.publisher ? ` — ${source.publisher}` : ''}
+              </li>
+            ))}
+          </ul>
+        </Card>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/library/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/library/page.tsx
new file mode 100644
index 0000000..fe64fd4
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/library/page.tsx
@@ -0,0 +1,53 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { FileText } from 'lucide-react';
+import { Card, EmptyState, PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import { routing } from '@/i18n/routing';
+import { listPublishedPiecesForCategory } from '@/modules/studio/reader';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type LibraryListPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<{ field?: string }>;
+};
+
+export default async function LibraryListPage({ params, searchParams }: LibraryListPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  await requirePageUser({ locale });
+  const pageLocale = locale as LocaleCode;
+  const { field } = await searchParams;
+  const t = await getTranslations('studio');
+  const pieces = field ? await listPublishedPiecesForCategory(field, 50) : [];
+  return (
+    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" data-testid="library-list-page">
+      <PageHeader title={t('library.sectionTitle')} />
+      {pieces.length === 0 ? (
+        <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('list.empty.pieces')} text={t('list.description')} />
+      ) : (
+        <ul className="flex flex-col gap-3">
+          {pieces.map((piece) => (
+            <li key={piece.id}>
+              <Link href={`/library/${piece.slug}`} className="block">
+                <Card padding="md" className="flex flex-col gap-1">
+                  <span className="text-base font-semibold text-ink">
+                    {piece.title[pageLocale]}
+                  </span>
+                  <span className="text-sm text-muted">{t(`kinds.${piece.kind}`)}</span>
+                </Card>
+              </Link>
+            </li>
+          ))}
+        </ul>
+      )}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/plans/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/plans/page.tsx
new file mode 100644
index 0000000..1db5de0
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/plans/page.tsx
@@ -0,0 +1,24 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { routing } from '@/i18n/routing';
+import { PlansClient } from '@/modules/plans/components/PlansClient';
+import { getPlansPagePayload } from '@/modules/plans/page-data';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type PlansPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function PlansPage({ params }: PlansPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const user = await requirePageUser({ locale });
+  const payload = await getPlansPagePayload(user.id);
+  return <PlansClient initial={payload} />;
+}
diff --git a/projects/sanad/product/src/app/[locale]/layout.tsx b/projects/sanad/product/src/app/[locale]/layout.tsx
index 0a5bbd5..e221cb9 100644
--- a/projects/sanad/product/src/app/[locale]/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/layout.tsx
@@ -34,6 +34,7 @@ import {
   ARABIC_FONT_COOKIE,
   parseArabicFont,
 } from '@/modules/preferences/fonts';
+import { getDefaultArabicFont } from '@/modules/settings/service';
 
 type LocaleLayoutProps = {
   children: React.ReactNode;
@@ -74,8 +75,10 @@ export default async function LocaleLayout({
   const messages = await getMessages();
   const dir = getLocaleDirection(locale);
   const cookieStore = await cookies();
+  const defaultArabicFont = await getDefaultArabicFont();
   const arabicFont = parseArabicFont(
     cookieStore.get(ARABIC_FONT_COOKIE)?.value,
+    defaultArabicFont,
   );
 
   return (
diff --git a/projects/sanad/product/src/app/api/admin/content/[id]/reports/[reportId]/route.ts b/projects/sanad/product/src/app/api/admin/content/[id]/reports/[reportId]/route.ts
new file mode 100644
index 0000000..9c75e88
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/content/[id]/reports/[reportId]/route.ts
@@ -0,0 +1,18 @@
+import { NextResponse } from 'next/server';
+import { AppError } from '@/lib/errors';
+import { markStudioReportLookedAt } from '@/modules/studio/reports';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+export const POST = apiRoute(
+  { auth: 'reviewer' },
+  async ({ user, params }) => {
+    const reportId = params.reportId ?? '';
+    if (!reportId) throw new AppError('not_found', 404);
+    const result = await markStudioReportLookedAt(reportId, user.id, {
+      expectedTargetId: params.id ?? undefined,
+    });
+    return NextResponse.json(result);
+  },
+);
diff --git a/projects/sanad/product/src/app/api/admin/content/[id]/route.ts b/projects/sanad/product/src/app/api/admin/content/[id]/route.ts
new file mode 100644
index 0000000..93835e5
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/content/[id]/route.ts
@@ -0,0 +1,105 @@
+import { NextResponse } from 'next/server';
+import { AppError } from '@/lib/errors';
+import { apiRoute } from '@/server/http';
+import {
+  approvePiece,
+  hidePiece,
+  listStudioVersions,
+  markPieceStillCorrect,
+  publishPiece,
+  raisePieceRisk,
+  restoreStudioVersion,
+  retryPiece,
+  saveStudioVersion,
+  sendBackPiece,
+  showPiece,
+} from '@/modules/studio/service';
+import { getStudioPieceDetail } from '@/modules/studio/service';
+import { studioReviewActionSchema } from '@/modules/studio/types';
+
+export const dynamic = 'force-dynamic';
+
+export const GET = apiRoute(
+  { auth: 'reviewer' },
+  async ({ params }) => {
+    const pieceId = params.id ?? '';
+    const detail = await getStudioPieceDetail(pieceId);
+    if (!detail) throw new AppError('not_found', 404);
+    const versions = await listStudioVersions(pieceId);
+    return NextResponse.json({ detail, versions });
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'reviewer', body: studioReviewActionSchema },
+  async ({ user, params, body }) => {
+    const pieceId = params.id ?? '';
+    const base = { pieceId, actorId: user.id, version: body.version };
+    switch (body.action) {
+      case 'publish': {
+        const piece = await publishPiece(base);
+        return NextResponse.json({ piece });
+      }
+      case 'approve': {
+        const piece = await approvePiece({ ...base, checklist: body.checklist });
+        return NextResponse.json({ piece });
+      }
+      case 'send_back': {
+        const piece = await sendBackPiece({ ...base, reason: body.reason });
+        return NextResponse.json({ piece });
+      }
+      case 'hide': {
+        const piece = await hidePiece(base);
+        return NextResponse.json({ piece });
+      }
+      case 'show': {
+        const piece = await showPiece(base);
+        return NextResponse.json({ piece });
+      }
+      case 'raise_risk': {
+        const piece = await raisePieceRisk({ ...base, riskLevel: body.riskLevel });
+        return NextResponse.json({ piece });
+      }
+      case 'retry': {
+        const result = await retryPiece(base);
+        return NextResponse.json(result);
+      }
+      case 'edit': {
+        const content = body.content as {
+          en: Parameters<typeof saveStudioVersion>[1]['content']['en'];
+          ar: Parameters<typeof saveStudioVersion>[1]['content']['ar'];
+        };
+        if (!content || typeof content !== 'object' || !('en' in content) || !('ar' in content)) {
+          throw new AppError('bad_request', 400, { detail: 'content_required' });
+        }
+        if (body.version === undefined) {
+          throw new AppError('bad_request', 400, { detail: 'version_required' });
+        }
+        const result = await saveStudioVersion(pieceId, {
+          content,
+          note: body.note ?? null,
+          actorId: user.id,
+          expectedVersion: body.version,
+        });
+        return NextResponse.json(result);
+      }
+      case 'restore': {
+        if (!body.version) {
+          throw new AppError('bad_request', 400, { detail: 'version_required' });
+        }
+        const result = await restoreStudioVersion(pieceId, body.version, user.id);
+        return NextResponse.json(result);
+      }
+      case 'still_correct': {
+        const piece = await markPieceStillCorrect(
+          pieceId,
+          user.id,
+          body.outdatedAfter,
+        );
+        return NextResponse.json({ piece });
+      }
+      default:
+        throw new AppError('bad_request', 400, { detail: 'action_invalid' });
+    }
+  },
+);
diff --git a/projects/sanad/product/src/app/api/admin/content/cost/route.ts b/projects/sanad/product/src/app/api/admin/content/cost/route.ts
new file mode 100644
index 0000000..0d55994
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/content/cost/route.ts
@@ -0,0 +1,15 @@
+import { NextResponse } from 'next/server';
+import { z } from 'zod';
+import { estimateStudioBatchCost } from '@/modules/studio/cost';
+import { apiRoute } from '@/server/http';
+
+export const dynamic = 'force-dynamic';
+
+const bodySchema = z.object({ count: z.coerce.number().int().min(1).max(10) }).strict();
+
+export const POST = apiRoute(
+  { auth: 'admin', body: bodySchema },
+  async ({ body }) => {
+    return NextResponse.json(await estimateStudioBatchCost({ count: body.count }));
+  },
+);
diff --git a/projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts b/projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts
new file mode 100644
index 0000000..43f9597
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/content/fixes/[id]/route.ts
@@ -0,0 +1,71 @@
+import { NextResponse } from 'next/server';
+import { z } from 'zod';
+import { AppError } from '@/lib/errors';
+import { apiRoute } from '@/server/http';
+import {
+  compareSharedFixVersions,
+  editSharedFix,
+  getAdminFix,
+  restoreSharedFix,
+  setSharedFixAction,
+} from '@/modules/studio/fixes-admin';
+
+export const dynamic = 'force-dynamic';
+
+const bodySchema = z.union([
+  z.object({ action: z.enum(['hide', 'approve', 'queue']) }).strict(),
+  z
+    .object({
+      action: z.literal('edit'),
+      content: z.unknown(),
+      note: z.string().max(500).nullable().optional(),
+    })
+    .strict(),
+  z
+    .object({ action: z.literal('restore'), version: z.coerce.number().int().min(1) })
+    .strict(),
+  z
+    .object({
+      action: z.literal('compare'),
+      fromVersion: z.coerce.number().int().min(1),
+      toVersion: z.coerce.number().int().min(1),
+    })
+    .strict(),
+]);
+
+export const GET = apiRoute(
+  { auth: 'reviewer' },
+  async ({ params }) => {
+    const result = await getAdminFix(params.id ?? '');
+    if (!result) throw new AppError('not_found', 404);
+    return NextResponse.json(result);
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'reviewer', body: bodySchema },
+  async ({ user, params, body }) => {
+    const fixId = params.id ?? '';
+    if (body.action === 'edit') {
+      return NextResponse.json(
+        await editSharedFix(user.id, fixId, {
+          content: body.content,
+          note: body.note ?? null,
+        }),
````

Cut off after 3000 of 25227 lines. See the rest with: git show afdbd9c
