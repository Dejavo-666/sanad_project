# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `d8e8abbf`

## Files changed by this task so far

```
 projects/sanad/product/.gitattributes                                       |   1 +
 projects/sanad/product/.gitignore                                           |   1 +
 projects/sanad/product/README.md                                            |  70 +++--
 projects/sanad/product/docs/ARCHITECTURE.md                                 | 119 ++++++++
 projects/sanad/product/docs/GOING-ONLINE.md                                 |  98 +++++++
 projects/sanad/product/docs/GUIDE.ar.md                                     | 348 ++++++++++++++++++++++++
 projects/sanad/product/docs/GUIDE.en.md                                     | 348 ++++++++++++++++++++++++
 projects/sanad/product/docs/SECURITY.md                                     | 211 +++++++++++++++
 projects/sanad/product/messages/ar/common.json                              |   1 -
 projects/sanad/product/messages/ar/documents.json                           |   1 -
 projects/sanad/product/messages/ar/farm.json                                |   1 -
 projects/sanad/product/messages/ar/manualsearch.json                        |   1 -
 projects/sanad/product/messages/ar/workspace.json                           |   1 +
 projects/sanad/product/messages/en/common.json                              |   1 -
 projects/sanad/product/messages/en/documents.json                           |   1 -
 projects/sanad/product/messages/en/farm.json                                |   1 -
 projects/sanad/product/messages/en/manualsearch.json                        |   1 -
 projects/sanad/product/messages/en/workspace.json                           |   1 +
 projects/sanad/product/next.config.ts                                       |   9 +
 projects/sanad/product/package.json                                         |   6 +-
 projects/sanad/product/playwright.config.ts                                 |   9 +-
 projects/sanad/product/public/icons/icon-192.png                            | Bin 0 -> 3932 bytes
 projects/sanad/product/public/icons/icon-512.png                            | Bin 0 -> 14884 bytes
 projects/sanad/product/public/icons/icon-maskable-512.png                   | Bin 0 -> 13461 bytes
 projects/sanad/product/public/icons/icon.svg                                |  11 +
 projects/sanad/product/scripts/academy/critic.ts                            |   7 +-
 projects/sanad/product/scripts/academy/import-pictures.ts                   |   7 +-
 projects/sanad/product/scripts/ai-check.ts                                  |  10 +-
 projects/sanad/product/scripts/backup.ts                                    | 100 +++++++
 projects/sanad/product/scripts/doctor.ts                                    |  55 ++++
 projects/sanad/product/scripts/evaluate-judge.ts                            |   6 +-
 projects/sanad/product/scripts/evaluate.ts                                  |   6 +-
 projects/sanad/product/scripts/icons.ts                                     |  50 ++++
 projects/sanad/product/scripts/lib/backup-format.ts                         | 229 ++++++++++++++++
 projects/sanad/product/scripts/lib/backup.ts                                | 306 +++++++++++++++++++++
 projects/sanad/product/scripts/lib/doctor-support.ts                        | 246 +++++++++++++++++
 projects/sanad/product/scripts/lib/doctor.ts                                | 354 ++++++++++++++++++++++++
 projects/sanad/product/scripts/lib/env.ts                                   |  35 +++
 projects/sanad/product/scripts/lib/fs-utils.ts                              | 203 ++++++++++++++
 projects/sanad/product/scripts/lib/lock-utils.ts                            |  82 ++++++
 projects/sanad/product/scripts/lib/migrations.ts                            | 138 ++++++++++
 projects/sanad/product/scripts/lib/restore.ts                               | 392 +++++++++++++++++++++++++++
 projects/sanad/product/scripts/lib/script-log.ts                            |  33 +++
 projects/sanad/product/scripts/lib/start-runtime.ts                         | 297 ++++++++++++++++++++
 projects/sanad/product/scripts/lib/start-steps.ts                           | 284 ++++++++++++++++++++
 projects/sanad/product/scripts/make-admin.ts                                |   9 +-
 projects/sanad/product/scripts/migrate.ts                                   |   9 +-
 projects/sanad/product/scripts/performance-data.ts                          | 300 +++++++++++++++++++++
 projects/sanad/product/scripts/reset-password.ts                            |   9 +-
 projects/sanad/product/scripts/restore.ts                                   | 113 ++++++++
 projects/sanad/product/scripts/start.ts                                     | 300 +++++++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx        |  12 +-
 projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx       |   3 +-
 projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx        |  10 +-
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  32 +--
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx        |   2 +
 projects/sanad/product/src/app/[locale]/(public)/layout.tsx                 |   2 +-
 .../sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx     |   3 +-
 projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx     |   3 +-
 projects/sanad/product/src/app/[locale]/error.tsx                           |   2 +
 projects/sanad/product/src/app/[locale]/layout.tsx                          |  14 +-
 projects/sanad/product/src/app/[locale]/not-found.tsx                       |   2 +
 projects/sanad/product/src/app/api/account/export/route.ts                  |   3 +-
 projects/sanad/product/src/app/api/health/route.ts                          |   7 +-
 projects/sanad/product/src/app/api/search/photo/route.ts                    |   9 +-
 projects/sanad/product/src/app/api/search/route.ts                          |  13 +-
 projects/sanad/product/src/app/apple-icon.png                               | Bin 0 -> 3629 bytes
 projects/sanad/product/src/app/globals.css                                  |  15 +-
 projects/sanad/product/src/app/manifest.ts                                  |  42 +++
 projects/sanad/product/src/components/shell/BottomNav.tsx                   |  10 +-
 projects/sanad/product/src/components/shell/TopBar.tsx                      |   2 +-
 projects/sanad/product/src/components/ui/button.tsx                         |  14 +-
 projects/sanad/product/src/components/ui/checkbox.tsx                       |   4 +-
 projects/sanad/product/src/components/ui/dialog.tsx                         |  30 ++-
 projects/sanad/product/src/components/ui/document-title.tsx                 |  22 ++
 projects/sanad/product/src/components/ui/empty-state.tsx                    |   2 +-
 projects/sanad/product/src/components/ui/index.ts                           |   1 +
 projects/sanad/product/src/components/ui/page-header.tsx                    |   6 +-
 projects/sanad/product/src/components/ui/radio-cards.tsx                    |   2 +-
 projects/sanad/product/src/components/ui/section.tsx                        |   4 +-
 projects/sanad/product/src/components/ui/switch.tsx                         |   2 +-
 projects/sanad/product/src/components/ui/textarea.tsx                       |  19 ++
 projects/sanad/product/src/i18n/client-messages.ts                          |  49 ++++
 projects/sanad/product/src/instrumentation.ts                               |  12 +
 projects/sanad/product/src/lib/diagram-spec.ts                              |   2 +-
 projects/sanad/product/src/lib/zod.ts                                       |   9 +
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     |   2 +
 projects/sanad/product/src/modules/academy/loader.ts                        | 265 +++++++++---------
 projects/sanad/product/src/modules/academy/picture-import.ts                |   9 +-
 projects/sanad/product/src/modules/academy/service-approval.ts              |   2 +
 projects/sanad/product/src/modules/academy/types-practicals.ts              |   2 +-
 projects/sanad/product/src/modules/academy/types.ts                         |   2 +-
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |   4 +-
 projects/sanad/product/src/modules/accounts/components/SignInForm.tsx       |   2 +
 projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx       |   2 +
 projects/sanad/product/src/modules/accounts/types.ts                        |   2 +-
 projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx    |   6 +-
 projects/sanad/product/src/modules/admin/components/UsageCharts.tsx         |   7 +-
 projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx  |  12 +-
 projects/sanad/product/src/modules/assistant/service.ts                     |  13 +
 projects/sanad/product/src/modules/assistant/types.ts                       |   2 +-
 projects/sanad/product/src/modules/categories/components/CategoryCard.tsx   |   4 +-
 projects/sanad/product/src/modules/claims/facts.ts                          |  16 +-
 .../product/src/modules/community/components/CommunityFeedControls.tsx      |   2 +-
 projects/sanad/product/src/modules/community/components/PostCard.tsx        |   2 +
 projects/sanad/product/src/modules/community/components/PostContent.tsx     |   2 +
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       |  76 +++---
 projects/sanad/product/src/modules/community/components/share-form-utils.ts |  45 ++++
 projects/sanad/product/src/modules/community/components/useSharePreview.ts  |   5 +-
 projects/sanad/product/src/modules/community/hooks.ts                       |   6 +-
 projects/sanad/product/src/modules/community/http-client.ts                 |   5 +-
 projects/sanad/product/src/modules/community/post-admin.ts                  |   2 +-
 projects/sanad/product/src/modules/community/post-create.ts                 |   3 +-
 projects/sanad/product/src/modules/community/profile.ts                     |  26 ++
 projects/sanad/product/src/modules/community/reports.ts                     |   2 +
 projects/sanad/product/src/modules/community/schemas.ts                     |   2 +-
 projects/sanad/product/src/modules/community/service.ts                     |   2 +
 projects/sanad/product/src/modules/community/share-data.ts                  |   2 +-
 projects/sanad/product/src/modules/community/upload-access.ts               |   2 +-
 projects/sanad/product/src/modules/community/user-data.ts                   |   3 +-
 projects/sanad/product/src/modules/community/video.ts                       |   4 +-
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |   6 +-
 projects/sanad/product/src/modules/documents/components/DocumentLink.tsx    |   4 +-
 projects/sanad/product/src/modules/documents/search.ts                      |  22 +-
 projects/sanad/product/src/modules/documents/types.ts                       |   2 +-
 projects/sanad/product/src/modules/documents/user-data.ts                   |   6 +-
 projects/sanad/product/src/modules/expert/types.ts                          |   2 +-
 projects/sanad/product/src/modules/farm/components/FarmLayout.tsx           |   7 +-
 projects/sanad/product/src/modules/farm/service.ts                          |  14 +
 projects/sanad/product/src/modules/farm/types.ts                            |   4 +-
 projects/sanad/product/src/modules/farm/user-data.ts                        |   8 +-
 projects/sanad/product/src/modules/fixes/service.ts                         |   2 +
 projects/sanad/product/src/modules/fixes/types.ts                           |   2 +-
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      |   9 +-
 projects/sanad/product/src/modules/guides/components/shopping-list.ts       |   5 +-
 projects/sanad/product/src/modules/guides/service.ts                        |  23 +-
 projects/sanad/product/src/modules/guides/types.ts                          |   4 +-
 projects/sanad/product/src/modules/guides/user-data.ts                      |   5 +-
 .../src/modules/identification/components/IdentificationWorkspace.tsx       |   2 +
 projects/sanad/product/src/modules/identification/service.ts                |  13 +
 projects/sanad/product/src/modules/identification/types.ts                  |   4 +-
 projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx |   7 +-
 .../sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx     |  16 +-
 .../product/src/modules/lesson-editor/components/PictureSlotEditor.tsx      |   3 +
 .../product/src/modules/lesson-editor/components/PicturesImportPanel.tsx    |   4 +-
 .../product/src/modules/lesson-editor/components/PicturesWantedClient.tsx   |   2 +-
 projects/sanad/product/src/modules/lesson-editor/types.ts                   |   2 +-
 projects/sanad/product/src/modules/manual-search/service.ts                 |  16 ++
 projects/sanad/product/src/modules/manual-search/types.ts                   |   4 +-
 projects/sanad/product/src/modules/moderation/format.ts                     |  10 +-
 projects/sanad/product/src/modules/moderation/types.ts                      |   2 +-
 projects/sanad/product/src/modules/moderation/verify-hash.ts                |   5 +-
 projects/sanad/product/src/modules/plans/types.ts                           |   2 +-
 projects/sanad/product/src/modules/projects/components/ProjectCard.tsx      |   4 +-
 projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx     |   2 +
 projects/sanad/product/src/modules/projects/service.ts                      |  18 ++
 projects/sanad/product/src/modules/projects/types.ts                        |   4 +-
 projects/sanad/product/src/modules/projects/user-data.ts                    |  22 +-
 projects/sanad/product/src/modules/records/components/FinishClient.tsx      |   2 +
 projects/sanad/product/src/modules/records/components/RecordClient.tsx      |   2 +
 projects/sanad/product/src/modules/records/service.ts                       |  36 ++-
 projects/sanad/product/src/modules/records/similar.ts                       |  22 +-
 projects/sanad/product/src/modules/records/types.ts                         |   5 +-
 projects/sanad/product/src/modules/records/user-data.ts                     |   9 +-
 projects/sanad/product/src/modules/regions/translate-ai.ts                  |   4 +-
 projects/sanad/product/src/modules/regions/types.ts                         |   2 +-
 projects/sanad/product/src/modules/safety/rules.ts                          |  15 +-
 projects/sanad/product/src/modules/safety/service.ts                        | 328 ++++++++++++++--------
 projects/sanad/product/src/modules/safety/types.ts                          |   2 +
 projects/sanad/product/src/modules/search/components/SearchBoxSuspense.tsx  |   2 -
 projects/sanad/product/src/modules/search/history.ts                        |  20 +-
 projects/sanad/product/src/modules/search/photo-job.ts                      |   8 +-
 projects/sanad/product/src/modules/search/photo.ts                          |   8 +-
 projects/sanad/product/src/modules/search/rate-limit.ts                     |  24 ++
 projects/sanad/product/src/modules/search/service.ts                        |  19 +-
 projects/sanad/product/src/modules/search/types.ts                          |   5 +-
 projects/sanad/product/src/modules/search/user-data.ts                      |  10 +-
 projects/sanad/product/src/modules/skills/components/ReviewEvidence.tsx     |   1 +
 projects/sanad/product/src/modules/skills/service-precheck.ts               |  23 +-
 projects/sanad/product/src/modules/skills/service-submissions.ts            |   4 +-
 projects/sanad/product/src/modules/skills/service.ts                        |   6 +-
 projects/sanad/product/src/modules/skills/types.ts                          |   4 +-
 projects/sanad/product/src/modules/skills/upload-access.ts                  |   2 +-
 projects/sanad/product/src/modules/skills/user-data.ts                      |   9 +-
 projects/sanad/product/src/modules/studio/reports.ts                        |   2 +
 projects/sanad/product/src/modules/studio/types.ts                          |   2 +-
 projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx       |   5 +-
 projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx        |   4 +
 projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx    |   5 +
 projects/sanad/product/src/modules/visuals/components/Compare.tsx           |   9 +
 projects/sanad/product/src/modules/visuals/components/Illustration.tsx      |   7 +-
 projects/sanad/product/src/modules/visuals/components/VisualCard.tsx        |   4 +
 projects/sanad/product/src/modules/visuals/components/VisualsPanel.tsx      |   3 +-
 projects/sanad/product/src/modules/visuals/service.ts                       |  42 ++-
 projects/sanad/product/src/modules/visuals/types.ts                         |   4 +-
 projects/sanad/product/src/proxy.ts                                         |  44 ++-
 projects/sanad/product/src/server/http.ts                                   |  54 +++-
 projects/sanad/product/src/server/jobs.ts                                   |   4 +
 projects/sanad/product/src/server/log.ts                                    |  63 ++++-
 projects/sanad/product/src/server/rate-limit.ts                             |  27 ++
 projects/sanad/product/src/server/security-headers.ts                       |  76 ++++++
 projects/sanad/product/start-sanad.cmd                                      |  32 +++
 projects/sanad/product/tests/e2e/accessibility-helpers.ts                   | 177 ++++++++++++
 projects/sanad/product/tests/e2e/accessibility-keyboard.ts                  | 284 ++++++++++++++++++++
 projects/sanad/product/tests/e2e/accessibility.spec.ts                      | 363 +++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/accounts.spec.ts                           |   9 +-
 projects/sanad/product/tests/e2e/admin-helpers.ts                           |   5 +-
 projects/sanad/product/tests/e2e/community.spec.ts                          |   5 +-
 projects/sanad/product/tests/e2e/csp-watch.ts                               |  27 ++
 projects/sanad/product/tests/e2e/full-helpers.ts                            | 227 ++++++++++++++++
 projects/sanad/product/tests/e2e/full-learning.ts                           | 231 ++++++++++++++++
 projects/sanad/product/tests/e2e/full-repair.ts                             | 120 +++++++++
 projects/sanad/product/tests/e2e/full.spec.ts                               | 364 +++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/hardening-env.ts                           | 185 +++++++++++++
 projects/sanad/product/tests/e2e/hardening-helpers.ts                       |   2 +
 projects/sanad/product/tests/e2e/hardening-seed.ts                          | 407 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/helpers.ts                                 |  13 +
 projects/sanad/product/tests/e2e/journey-steps.ts                           | 380 ++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/journeys.spec.ts                           | 371 +------------------------
 projects/sanad/product/tests/e2e/lesson-editor.spec.ts                      |  12 +-
 projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts             |  15 +-
 projects/sanad/product/tests/e2e/moderation.spec.ts                         |   5 +-
 projects/sanad/product/tests/e2e/own-port.ts                                |   7 +
 projects/sanad/product/tests/e2e/page-list.ts                               | 217 +++++++++++++++
 projects/sanad/product/tests/e2e/prepared-data.ts                           |  42 +++
 projects/sanad/product/tests/e2e/security.spec.ts                           | 490 +++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/skills-helpers.ts                          |  33 ++-
 projects/sanad/product/tests/e2e/skills.spec.ts                             |   3 +-
 projects/sanad/product/tests/e2e/smoke.spec.ts                              |  73 ++++-
 projects/sanad/product/tests/unit/academy/loader-restart.test.ts            |  56 ++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |  52 +++-
 projects/sanad/product/tests/unit/ai-over-limit.test.ts                     | 250 +++++++++++++++++
 projects/sanad/product/tests/unit/authorization-fixtures.ts                 | 419 +++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/authorization-owned-cases.ts              | 492 +++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/authorization-table.ts                    | 193 +++++++++++++
 projects/sanad/product/tests/unit/authorization.test.ts                     | 470 ++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/client-messages.test.ts                   | 111 ++++++++
 projects/sanad/product/tests/unit/docs/documents.test.ts                    | 398 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/job-limits.test.ts                        |  76 ++++++
 projects/sanad/product/tests/unit/log-privacy.test.ts                       | 204 ++++++++++++++
 projects/sanad/product/tests/unit/manifest.test.ts                          |  80 ++++++
 projects/sanad/product/tests/unit/performance.test.ts                       | 156 +++++++++++
 projects/sanad/product/tests/unit/records/service.test.ts                   |  44 +++
 projects/sanad/product/tests/unit/safety/ai-level-kept.test.ts              | 346 ++++++++++++++++++++++++
 projects/sanad/product/tests/unit/scripts/backup-restore.test.ts            | 522 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/scripts/doctor.test.ts                    | 188 +++++++++++++
 projects/sanad/product/tests/unit/scripts/script-inputs.test.ts             | 115 ++++++++
 projects/sanad/product/tests/unit/scripts/start-steps.test.ts               | 203 ++++++++++++++
 projects/sanad/product/tests/unit/scripts/start.test.ts                     | 364 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/page-language-route.test.ts        | 155 +++++++++++
 projects/sanad/product/tests/unit/search/photo.test.ts                      |   9 +
 projects/sanad/product/tests/unit/search/service-ranking.test.ts            |  24 ++
 projects/sanad/product/tests/unit/search/suggestions.test.ts                |  11 +
 .../sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts     | 222 +++++++++++++++
 .../sanad/product/tests/unit/senior/28-hardening/backup-hardening.test.ts   | 147 ++++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/backup-signin.test.ts | 132 +++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/docs-security.test.ts |  50 ++++
 .../product/tests/unit/senior/28-hardening/headers-and-matcher.test.ts      | 140 ++++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/helpers.ts            | 239 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts     |  68 +++++
 .../sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts  |  56 ++++
 projects/sanad/product/tests/unit/skills/submissions.test.ts                |  35 +++
 projects/sanad/product/tests/unit/start-up.test.ts                          |  88 ++++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |  18 +-
 264 files changed, 16164 insertions(+), 990 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/docs/GUIDE.ar.md b/projects/sanad/product/docs/GUIDE.ar.md
index 31c1853b..0179ef5f 100644
--- a/projects/sanad/product/docs/GUIDE.ar.md
+++ b/projects/sanad/product/docs/GUIDE.ar.md
@@ -94,7 +94,7 @@ npx tsx scripts/reset-password.ts <email>
 2. اختر **إصلاح شيء** تحت **ماذا تريد أن تفعل؟**.
 3. في **صف العمل** اكتب المشكلة، مثل: «غسالتي ممتلئة بالماء ولا تفرغ»، مع أي رمز خطأ أو صوت.
 4. انقر **إضافة ملفات** أو **التقاط صورة** تحت **صور أو مستندات** لإرفاق صور الغسالة وملصق البيانات؛ وتُزال بيانات الموقع تلقائيًا.
-5. اترك **المجال** فارغًا ليقترحه سند أو اختر «الأجهزة المنزلية»، ثم انقر **إنشاء المشروع**. إن ظهر **المجال المقترح** فاختر **استخدم هذا المجال** أو **سأختار المجال بنفسي**.
+5. انقر **إنشاء المشروع**. تحت **المجال المقترح** انقر **استخدم هذا المجال**، أو انقر **سأختار المجال بنفسي** واختر مجالًا مثل «الأجهزة المنزلية» ثم انقر **إنشاء المشروع** مرة أخرى.
 
 ### أكّد المنتج
 
@@ -110,11 +110,11 @@ npx tsx scripts/reset-password.ts <email>
 
 1. انزل إلى **الأدلة والوثائق**؛ فتظهر أدلتك المطابقة تحت **وثائقك المناسبة لهذا المنتج**.
 2. انقر **ابحث في الويب عن الأدلة الرسمية**. لا يُرسل إلا الشركة والطراز ونوع الدليل دون بيانات شخصية.
-3. انقر **افتح الرابط** تحت **الروابط التي وُجدت** للتأكّد في تبويب جديد.
+3. تحت **الروابط التي وُجدت** انقر اسم الدليل لفتحه في تبويب جديد والتأكّد منه.
 4. عُد وانقر **فتحته وهو الصحيح. أضِفه**، وأشّر **هو لطرازي** و**يجوز لي استخدامه** ثم انقر **أضِفه**.
 5. إن منع الموقع القراءة، نزّل ملف PDF بنفسك ثم انقر **ارفع الدليل بدلًا من ذلك**.
 6. يمكنك أيضًا النقر على **إضافة دليل** (**رفع ملف PDF** أو **إضافة عبر رابط**)، أو ربط دليل محفوظ بزر **ربط الدليل**.
-7. بعد الجاهزية استخدم **البحث داخل الأدلة** أو **فتح الدليل**. تظهر القيم الموثّقة تحت **المواصفات التي تم العثور عليها**.
+7. بعد الجاهزية اكتب سؤالًا أو رمز خطأ في مربع البحث تحت **الأدلة والوثائق** وانقر **بحث**، أو انقر **فتح الدليل**. تظهر القيم الموثّقة تحت **المواصفات التي تم العثور عليها**.
 
 ### اقرأ الدليل وابدأ
 
@@ -136,7 +136,7 @@ npx tsx scripts/reset-password.ts <email>
 
 ### اطلب المساعدة أثناء العمل
 
-1. انقر **اطلب المساعدة** في أي خطوة لفتح **المساعدة المباشرة**؛ فسند يعرف جهازك ودليلك والخطوة.
+1. على شاشة الحاسوب تكون **المساعدة المباشرة** مفتوحة أسفل الخطوة، فمرّر الصفحة إليها. وعلى الهاتف أو الجهاز اللوحي انقر **اطلب المساعدة** لفتحها. ويعرف سند مسبقًا جهازك ودليلك والخطوة.
 2. اختر من **أسئلة سريعة** (مثل **الذي عندي يبدو مختلفاً** أو **هل هذا صحيح؟**)، أو اكتب سؤالك، أو انقر **تحدّث** لاستخدام الميكروفون.
 3. أرفق صورة واضحة عند الحاجة ثم انقر **إرسال**.
 4. اقرأ القرار (**تابع** أو **تحقق أولاً** أو **توقف**) و**الخطوة التالية**. وفي الخطوات عالية الخطورة، نفّذ وأشّر **فحوصات السلامة الجسدية** بنفسك.
@@ -158,12 +158,12 @@ npx tsx scripts/reset-password.ts <email>
 
 مشاريع البناء والتركيب والزراعة لا تحتاج إلى تعريف منتج أولًا. وللري، يحسب سند الأنابيب والمناطق والساعات والتخزين وقدرة المضخة بمعادلات مجرّبة.
 
-1. انقر **ابدأ مشروعاً**، واختر **زراعة شيء** (أو **بناء شيء** / **تركيب شيء**)، وصف الأرض والمحصول والماء في **صف العمل**، واختر «الزراعة وإدارة المزارع» في **المجال** ثم انقر **إنشاء المشروع**.
+1. انقر **ابدأ مشروعاً**، واختر **زراعة شيء** (أو **بناء شيء** / **تركيب شيء**)، وصف الأرض والمحصول والماء في **صف العمل** ثم انقر **إنشاء المشروع**. بعد ذلك انقر **سأختار المجال بنفسي** واختر «الزراعة وإدارة المزارع» وانقر **إنشاء المشروع** مرة أخرى.
 2. انزل إلى **مخطط المزرعة وتصميم الري** (أو انقر **افتح صفحة مخطط المزرعة**).
 3. تنقّل بزرّي **التالي** و**السابق** عبر مساحة الأرض، والميل، ومصدر المياه، والتدفق (**مساعدة الدلو وساعة الإيقاف**)، والضغط أو العمق، وجودة المياه، والمحصول، والتربة، وطريقة الري، وساعات اليوم، وقيمة ETo.
 4. انقر **كيف تعرف ذلك** أو **لا أعرف** لأي رقم ناقص لاستخدام افتراض موضّح.
 5. انقر **احسب التصميم** وراجع **تصميم الري المحسوب** والرسم التخطيطي و**قائمة المواد** و**تنبيهات يجب مراجعتها**.
-6. هذا تصميم أولي؛ يجب أن يراجعه مهندس ري قبل الشراء أو التنفيذ. استعمل **تغيير الإجابات** و**إعادة حساب التصميم** للتعديل، أو **اطبع التصميم** للطباعة.
+6. هذا تصميم أولي؛ يجب أن يراجعه مهندس ري قبل الشراء أو التنفيذ. للتعديل انقر **تغيير الإجابات** وصحّحها ثم انقر **احسب التصميم** مرة أخرى. وللطباعة انقر **اطبع التصميم**.
 7. راجع **فحص السلامة** ثم انقر **أنشئ الدليل خطوة بخطوة**.
 
 ## التعلّم
@@ -213,12 +213,13 @@ npx tsx scripts/reset-password.ts <email>
 ### مشاركة مشروع منجز
 
 1. افتح **المجتمع** (أو **المزيد** ثم **المجتمع**) وانقر **شارك شيئًا**.
-2. عند أول مشاركة أنشئ **ملفك في المجتمع** (**المعرّف** و**الاسم المعروض**) ووافق على **قواعد المجتمع** (**أوافق**). لا يظهر بريدك ولا اسم حسابك أبدًا.
-3. اختر **مشروع** وحدّد مشروعك في **أي مشروع؟** وراجع **العنوان**.
-4. تحت **اختر ما تريد مشاركته** تكون التفاصيل الاختيارية مغلقة عدا العنوان والنتيجة. لا تُشارك الأرقام التسلسلية أو أرقام هيكل السيارة أو الموقع أو الملفات الأصلية أو الأدلة أو محادثات الذكاء الاصطناعي أبدًا.
-5. راجع **المعاينة — هذا بالضبط ما سيراه الآخرون**، ومع الصور أشّر **راجعت صوري: لا تظهر فيها وجوه أو لوحات سيارات أو عناوين أو وثائق يمكن قراءتها.**
-6. اختر **الجميع** أو **المتابِعون** أو **لا أحد** تحت **من يمكنه رؤيته؟** ثم انقر **إرسال للفحص**.
-7. تنتظر المنشورات في **بانتظار النشر**. وإن أصبحت **غير منشور**، اقرأ **سبب عدم النشر** واستخدم **تصحيح المنشور** أو **اطلب مراجعة** مرة واحدة.
+2. اختر **مشروع** وحدّد مشروعك في **أي مشروع؟** وراجع **العنوان**.
+3. تحت **اختر ما تريد مشاركته** تكون التفاصيل الاختيارية مغلقة عدا العنوان والنتيجة. لا تُشارك الأرقام التسلسلية أو أرقام هيكل السيارة أو الموقع أو الملفات الأصلية أو الأدلة أو محادثات الذكاء الاصطناعي أبدًا.
+4. راجع **المعاينة — هذا بالضبط ما سيراه الآخرون**، ومع الصور أشّر **راجعت صوري: لا تظهر فيها وجوه أو لوحات سيارات أو عناوين أو وثائق يمكن قراءتها.**
+5. اختر **الجميع** أو **المتابِعون** تحت **من يمكنه رؤيته؟** ثم انقر **إرسال للفحص**. في المرة الأولى يطلب سند بعدها **ملفك في المجتمع** (**المعرّف** و**الاسم المعروض** و**من يمكنه رؤية ملفك ومنشوراتك؟**) وموافقتك على قواعد المجتمع (**أوافق**). لا يظهر بريدك ولا اسم حسابك أبدًا.
+6. تخبرك الصفحة بعدها أن منشورك أُرسل للفحص. وحتى يُنشر لا يراه إلا أنت والمراجعون.
+7. لفتح هذا المنشور انتقل إلى صفحتك العامة: انقر اسمك على منشور أو تعليق لك سبق نشره، فتظهر فيها كل منشوراتك. وإن لم يُنشر لك شيء بعد فلا يوجد زر يوصل إليها؛ اكتب عندئذ في المتصفح العنوان `http://localhost:3000/ar/u/your-handle` وضع **المعرّف** الخاص بك مكان `your-handle`.
+8. إن ظهر على المنشور **غير منشور** فانقر عنوانه واقرأ **سبب عدم النشر** ثم انقر **تصحيح المنشور**، أو انقر **اطلب مراجعة** مرة واحدة.
 
 ### الإبلاغ عن محتوى
 
diff --git a/projects/sanad/product/docs/GUIDE.en.md b/projects/sanad/product/docs/GUIDE.en.md
index dfd2a1a4..f297c621 100644
--- a/projects/sanad/product/docs/GUIDE.en.md
+++ b/projects/sanad/product/docs/GUIDE.en.md
@@ -94,7 +94,7 @@ This section follows one example: a washing machine that does not empty. Sanad g
 2. Pick **Repair something** under **What do you want to do?**.
 3. Under **Describe the work**, write what happens, for example: "My washing machine is full of water and does not empty." Add any error code or sound.
 4. Click **Add files** or **Take photo** under **Photos or documents** to add photos of the machine and its rating plate. Location data is removed automatically.
-5. Leave **The field** empty for a suggestion, or pick Home Appliances, then click **Create project**. If **Suggested field** appears, click **Use this field** or **Choose the field myself**.
+5. Click **Create project**. Under **Suggested field**, click **Use this field**. Or click **Choose the field myself**, pick a field such as Home Appliances and click **Create project** again.
 
 ### Confirm the product
 
@@ -110,11 +110,11 @@ Sanad waits for confirmation before writing a model-specific guide.
 
 1. Scroll to **Manuals and documents**. Matching saved files appear under **Your documents for this product**.
 2. Click **Search the web for official manuals**. Sanad sends only manufacturer, model and manual type—never notes or serial numbers.
-3. Click **Open link** under **Links found** to check the manual in a new tab.
+3. Under **Links found**, click the name of a manual to check it in a new tab.
 4. Return, click **I opened it and it is the right one. Add it**, tick **It is for my model** and **I may use it**, and click **Add it**.
 5. If the site blocks reading, download the PDF yourself and click **Upload the manual instead**.
 6. You can also click **Add a manual** (**Upload a PDF** or **Add by link**), or link a saved file with **Link manual**.
-7. Once ready, use **Search inside manuals** or **Open manual**. Checked values appear under **Specifications found**.
+7. Once it is ready, type a question or an error code in the search box under **Manuals and documents** and click **Search**, or click **Open manual**. Checked values appear under **Specifications found**.
 
 ### Read the guide and start
 
@@ -136,7 +136,7 @@ Sanad waits for confirmation before writing a model-specific guide.
 
 ### Ask for help while you work
 
-1. On any step, click **Ask for help** to open **Live help**. Sanad already knows your machine, guide and step.
+1. On a computer screen, **Live help** is already open below the step: scroll down to it. On a phone or tablet, click **Ask for help** to open it. Sanad already knows your machine, guide and step.
 2. Tap **Quick questions** (such as **Mine looks different** or **Is this right?**), type a question, or click **Speak** to use your microphone.
 3. Attach a clear progress photo if needed, then click **Send**.
 4. Read the decision (**Go on**, **Check first** or **Stop**) and **Next action**. On high-risk steps, complete and tick **Physical safety checks** yourself.
@@ -158,12 +158,12 @@ Sanad waits for confirmation before writing a model-specific guide.
 
 Building, installing and growing projects do not need product identification first. For irrigation, Sanad calculates pipes, zones, hours, storage and pump power from tested formulas.
 
-1. Click **Start a project**, pick **Grow something** (or **Build something** / **Install something**), describe your land, crop and water under **Describe the work**, pick Agriculture & Farming under **The field** and click **Create project**.
+1. Click **Start a project**, pick **Grow something** (or **Build something** / **Install something**), describe your land, crop and water under **Describe the work** and click **Create project**. Then click **Choose the field myself**, pick Agriculture & Farming and click **Create project** again.
 2. Scroll to **Farm planner and irrigation design** (or click **Open the farm planner page**).
 3. Move through the steps with **Next** and **Back**: land size, slope, water source, flow (**Bucket and stopwatch helper**), pressure or depth, water quality, crop, soil, method, daily hours and ETo.
 4. Click **How to find out** or **I do not know** for any missing number to use a labelled assumption.
 5. Click **Calculate design** and review **Calculated irrigation design**, the layout drawing, **Materials list** and **Warnings to check**.
-6. This is a preliminary design: have an irrigation engineer check it before buying or building. Use **Change answers** and **Recalculate design** to adjust, or **Print design** to print.
+6. This is a preliminary design: have an irrigation engineer check it before buying or building. To adjust it, click **Change answers**, correct them and click **Calculate design** again. Click **Print design** to print.
 7. Check **Safety check**, then click **Create the step-by-step guide**.
 
 ## Learn
@@ -213,12 +213,13 @@ Fixed safety rules cannot be lowered by the AI or any setting.
 ### Share a finished project
 
 1. Open **Community** (or **More**, then **Community**) and click **Share something**.
-2. On your first share, create **Your community profile** (**Handle** and **Display name**) and accept **Community rules** (**I accept**). Your account email and real name are never shown.
-3. Pick **Project**, select your project under **Which project?** and check **Title**.
-4. Under **Choose what to share**, optional details start off except title and result. Serial numbers, VINs, location, original files, manuals and AI chats are never shared.
-5. Check **Preview — exactly what others will see**. With photos, tick **I checked my photos: no faces, number plates, addresses or documents can be read.**
-6. Pick **Everyone**, **Followers** or **Nobody** under **Who can see it?**, then click **Send for checking**.
-7. New posts wait under **Waiting to publish**. If **Not published**, open **Why it was not published**, use **Correct the post**, or click **Ask a reviewer** once.
+2. Pick **Project**, select your project under **Which project?** and check **Title**.
+3. Under **Choose what to share**, optional details start off except title and result. Serial numbers, VINs, location, original files, manuals and AI chats are never shared.
+4. Check **Preview — exactly what others will see**. With photos, tick **I checked my photos: no faces, number plates, addresses or documents can be read.**
+5. Pick **Everyone** or **Followers** under **Who can see it?**, then click **Send for checking**. The first time, Sanad then asks for **Your community profile** (**Handle**, **Display name** and **Who can see your profile and posts?**) and for your agreement to the community rules (**I accept**). Your account email and real name are never shown.
+6. The page then says that your post was sent for checking. Until it is published, only you and reviewers can see it.
+7. To open such a post, go to your public page: click your own name on a post or comment of yours that is already published. The page lists all your posts. If nothing of yours is published yet, no button leads there. Then type the address `http://localhost:3000/en/u/your-handle` in the browser, with your own **Handle** at the end.
+8. If the post shows **Not published**, click its title, read **Why it was not published** and click **Correct the post**, or click **Ask a reviewer** once.
 
 ### Report something
 
diff --git a/projects/sanad/product/docs/SECURITY.md b/projects/sanad/product/docs/SECURITY.md
index b07910c5..75a5fc3b 100644
--- a/projects/sanad/product/docs/SECURITY.md
+++ b/projects/sanad/product/docs/SECURITY.md
@@ -112,7 +112,8 @@ private data.
   manual-search AI calls (60 per 24 hours, above the largest plan's 40).
 - Where the app can do its work without the AI, the person is not refused.
   Over the limit the AI is left out: risk assessments (60/hour, then the
-  written safety rules decide alone; they always run), document passages
+  written safety rules decide without it; they always run, and a higher level
+  that the AI gave earlier stays until the AI answers again), document passages
   (300/hour, then word search), similar records (120/hour, then words), global
   search (120/hour, then no search by meaning), record summaries (90/hour,
   then the record is saved without AI wording), project category suggestions
diff --git a/projects/sanad/product/messages/ar/documents.json b/projects/sanad/product/messages/ar/documents.json
index 5ab50735..402bd047 100644
--- a/projects/sanad/product/messages/ar/documents.json
+++ b/projects/sanad/product/messages/ar/documents.json
@@ -88,7 +88,6 @@
     "close": "تم"
   },
   "search": {
-    "title": "البحث داخل الأدلة",
     "placeholder": "اكتب سؤالًا أو رمز موديل أو رمز عطل…",
     "label": "البحث في مقاطع الأدلة",
     "button": "بحث",
diff --git a/projects/sanad/product/messages/ar/farm.json b/projects/sanad/product/messages/ar/farm.json
index cb3ab10b..a95a58fc 100644
--- a/projects/sanad/product/messages/ar/farm.json
+++ b/projects/sanad/product/messages/ar/farm.json
@@ -5,7 +5,6 @@
   "openFarmPage": "افتح صفحة مخطط المزرعة",
   "backToProject": "العودة إلى المشروع",
   "editAnswers": "تغيير الإجابات",
-  "recalculate": "إعادة حساب التصميم",
   "saving": "جارٍ الحفظ والحساب…",
   "saveError": "لم نتمكن من حفظ التصميم. تحقق من الأرقام وحاول مرة أخرى.",
   "loadError": "لم نتمكن من تحميل التصميم. حاول مرة أخرى.",
diff --git a/projects/sanad/product/messages/ar/manualsearch.json b/projects/sanad/product/messages/ar/manualsearch.json
index 6b87ce3d..e148369b 100644
--- a/projects/sanad/product/messages/ar/manualsearch.json
+++ b/projects/sanad/product/messages/ar/manualsearch.json
@@ -32,7 +32,6 @@
     "answerLabel": "إجابة البحث",
     "linksTitle": "الروابط التي وُجدت",
     "ourNote": "ملاحظتنا",
-    "openLink": "افتح الرابط",
     "pdfNote": "ملف PDF",
     "official_site": "الموقع الرسمي",
     "not_confirmed_official": "غير مؤكد أنه رسمي",
diff --git a/projects/sanad/product/messages/en/documents.json b/projects/sanad/product/messages/en/documents.json
index a012748a..0058a4db 100644
--- a/projects/sanad/product/messages/en/documents.json
+++ b/projects/sanad/product/messages/en/documents.json
@@ -88,7 +88,6 @@
     "close": "Done"
   },
   "search": {
-    "title": "Search inside manuals",
     "placeholder": "Ask a question or enter a model or error code…",
     "label": "Search manual passages",
     "button": "Search",
diff --git a/projects/sanad/product/messages/en/farm.json b/projects/sanad/product/messages/en/farm.json
index c9793247..a14afed3 100644
--- a/projects/sanad/product/messages/en/farm.json
+++ b/projects/sanad/product/messages/en/farm.json
@@ -5,7 +5,6 @@
   "openFarmPage": "Open the farm planner page",
   "backToProject": "Back to project",
   "editAnswers": "Change answers",
-  "recalculate": "Recalculate design",
   "saving": "Saving and calculating…",
   "saveError": "We could not save the design. Check the numbers and try again.",
   "loadError": "We could not load the design. Please try again.",
diff --git a/projects/sanad/product/messages/en/manualsearch.json b/projects/sanad/product/messages/en/manualsearch.json
index cd19c230..59df601a 100644
--- a/projects/sanad/product/messages/en/manualsearch.json
+++ b/projects/sanad/product/messages/en/manualsearch.json
@@ -32,7 +32,6 @@
     "answerLabel": "Search answer",
     "linksTitle": "Links found",
     "ourNote": "Our note",
-    "openLink": "Open link",
     "pdfNote": "PDF file",
     "official_site": "Official site",
     "not_confirmed_official": "Not confirmed as official",
diff --git a/projects/sanad/product/src/modules/safety/rules.ts b/projects/sanad/product/src/modules/safety/rules.ts
index 3a27f1b8..4139b833 100644
--- a/projects/sanad/product/src/modules/safety/rules.ts
+++ b/projects/sanad/product/src/modules/safety/rules.ts
@@ -338,7 +338,12 @@ function toRuleMatch(rule: SafetyRule, matchedTriggers: string[]): RuleMatch {
 
 export function evaluateRules(
   input: string,
-  options: { includeRuleIds?: readonly string[] } = {},
+  options: {
+    /** Rules the AI names for this text. */
+    includeRuleIds?: readonly string[];
+    /** Rules the AI named earlier: they stay, whatever the text says now. */
+    keptRuleIds?: readonly string[];
+  } = {},
 ): SafetyRuleEvaluation {
   const normalized = normalizeSafetyText(input);
   const matches: RuleMatch[] = [];
@@ -395,6 +400,14 @@ export function evaluateRules(
     seenRuleIds.add(rule.id);
   }
 
+  for (const ruleId of options.keptRuleIds ?? []) {
+    const rule = seenRuleIds.has(ruleId) ? null : getSafetyRule(ruleId);
+    if (rule) {
+      matches.push(toRuleMatch(rule, []));
+      seenRuleIds.add(rule.id);
+    }
+  }
+
   let level: RiskLevel = 'low';
   for (const match of matches) {
     if (riskLevelRank(match.level) > riskLevelRank(level)) {
diff --git a/projects/sanad/product/src/modules/safety/service.ts b/projects/sanad/product/src/modules/safety/service.ts
index 11fa6132..d0248094 100644
--- a/projects/sanad/product/src/modules/safety/service.ts
+++ b/projects/sanad/product/src/modules/safety/service.ts
@@ -85,7 +85,8 @@ export type SafetyServiceOptions = {
 
 const RISK_EVENT_TYPE = 'risk_assessed';
 // Safety information is never refused: over this limit the fixed rules answer
-// alone, exactly as they do when the AI is not available.
+// without the AI, exactly as they do when it is not available. What the AI said
+// earlier about the project stays in force until it answers again.
 export const SAFETY_ASSESS_RATE_LIMIT = 60;
 export const SAFETY_ASSESS_RATE_WINDOW_SECONDS = 60 * 60;
 
@@ -573,6 +574,7 @@ function storedAssessmentToData(assessment: RiskAssessment): Record<string, unkn
     missingInformation: assessment.missingInformation,
     ruleIds: assessment.ruleIds,
     matchedRuleIds: assessment.matchedRuleIds,
+    aiRuleIds: assessment.aiRuleIds ?? [],
     professional: assessment.professional,
     assessedAt: assessment.assessedAt,
   };
@@ -668,6 +670,13 @@ function parseStoredAssessment(
 
   const matchedRuleIds = normalizeStringArray(data.matchedRuleIds);
   const ruleIds = normalizeStringArray(data.ruleIds);
+  // Results saved before this field existed do not say which rules the AI named.
+  // Then every rule of an AI answer counts as named, so that none is lost.
+  const aiRuleIds = Array.isArray(data.aiRuleIds)
+    ? normalizeStringArray(data.aiRuleIds)
+    : aiLevel
+      ? matchedRuleIds
+      : [];
   const missingInformation = normalizeStringArray(data.missingInformation);
 
   return {
@@ -683,6 +692,7 @@ function parseStoredAssessment(
     missingInformation,
     ruleIds,
     matchedRuleIds,
+    aiRuleIds,
     professional:
       data.professional === null || data.professional === undefined
         ? null
@@ -745,116 +755,57 @@ async function syncSafetyChecklist(
   );
 }
 
-export async function assessRisk(
-  projectInput: SafetyProjectInput | string,
-  productInput?: SafetyProductInput | SafetyServiceOptions | null,
-  extraTextInput?: string | SafetyServiceOptions | null,
-  optionsInput?: SafetyServiceOptions | Db | null,
-): Promise<RiskAssessment> {
-  const args = parseAssessArguments(
-    projectInput,
-    productInput,
-    extraTextInput,
-    optionsInput,
-  );
-  const db = args.opts.db ?? (await getDb());
-  const { project, persisted } = await resolveProjectForRisk(
-    db,
-    args.projectInput,
-  );
-
-  const productText = collectProductText(args.productInput, new Set<unknown>());
-  const rawText = [
-    project.title ?? '',
-    project.goal ?? '',
-    productText,
-    args.extraText,
-  ]
-    .filter((part) => part.trim().length > 0)
-    .join('\n');
-
-  const baseEvaluation = evaluateRules(rawText);
-
-  let aiResult: AiSafetyAssessResult | null = null;
-  let aiAvailable = false;
-  let ai: Ai | null = null;
-  if (args.opts.ai) {
-    ai = args.opts.ai;
-    aiAvailable = true;
-  } else {
-    const status = aiStatus();
-    if (status.available) {
-      ai = args.opts.db ? createAi({ db }) : getAi();
-      aiAvailable = true;
-    }
-  }
-
-  if (ai && project.userId) {
-    const { allowed } = await rateLimit(
-      getSafetyAssessRateLimitKey(project.userId),
-      SAFETY_ASSESS_RATE_LIMIT,
-      SAFETY_ASSESS_RATE_WINDOW_SECONDS,
-      { db },
-    );
-    if (!allowed) {
-      ai = null;
-      aiAvailable = false;
-      logEvent('info', 'safety.assess_rules_only', {
-        projectId: project.id,
-        reason: 'rate_limited',
-      });
-    }
-  }
-
-  if (ai) {
-    try {
-      const result = await ai.generate(
-        {
-          userId: project.userId,
-          purpose: 'safety.assess',
-          projectId: project.id,
-        },
-        {
-          schema: aiSafetyAssessSchema,
-          system: buildSafetyAssessSystemPrompt(),
-          parts: [
-            {
-              kind: 'text',
-              text: buildSafetyAssessUserPrompt({
-                text: rawText,
-                ruleSummary: getRuleCatalogueSummary(),
-              }),
-            },
-          ],
-          tier: 'lite',
-          maxOutputTokens: 900,
-        },
-      );
-      aiResult = result;
-    } catch (error) {
-      aiAvailable = false;
-      logEvent('warn', 'safety.assess_ai_failed', {
-        projectId: project.id,
-        reason: error instanceof Error ? error.name : 'unknown',
-      });
-    }
-  }
+type BuildAssessmentInput = {
+  projectId: string;
+  rawText: string;
+  baseEvaluation: SafetyRuleEvaluation;
+  /** Null when the AI gave no answer: limit, budget, no key or a failed call. */
+  aiResult: AiSafetyAssessResult | null;
+  /** The last saved result, needed only when the AI gave no answer. */
+  earlier: RiskAssessment | null;
+  ownerCountry: string | null;
+};
 
-  const aiRuleIds = aiResult
+/**
+ * Without a new AI answer, everything the AI said earlier stays in force (its
+ * level, the rules it named, its hazards and open questions): the written rules
+ * may raise the level, but only a new answer from the AI may lower the AI's.
+ */
+function buildAssessment({
+  projectId,
+  rawText,
+  baseEvaluation,
+  aiResult,
+  earlier,
+  ownerCountry,
+}: BuildAssessmentInput): RiskAssessment {
+  const aiAvailable = aiResult !== null;
+  const namedRuleIds = aiResult
     ? normalizeRuleIds(aiResult.ruleIds ?? aiResult.rule_ids)
-    : [];
+    : (earlier?.aiRuleIds ?? []);
   const evaluation: SafetyRuleEvaluation =
-    aiRuleIds.length > 0
-      ? evaluateRules(rawText, { includeRuleIds: aiRuleIds })
+    namedRuleIds.length > 0
+      ? evaluateRules(
+          rawText,
+          aiResult
+            ? { includeRuleIds: namedRuleIds }
+            : { keptRuleIds: namedRuleIds },
+        )
       : baseEvaluation;
+  const aiRuleIds = namedRuleIds.filter((ruleId) =>
+    evaluation.matchedRuleIds.includes(ruleId),
+  );
   const ruleLevel = evaluation.level;
-  const aiLevel = aiResult ? aiResult.level : null;
+  const aiLevel = aiResult ? aiResult.level : (earlier?.aiLevel ?? null);
+  const levelFound = maxRiskLevel(ruleLevel, aiLevel ?? 'low');
   const effectiveLevel: RiskLevel = aiAvailable
-    ? maxRiskLevel(ruleLevel, aiLevel ?? 'low')
-    : maxRiskLevel(ruleLevel, 'caution');
+    ? levelFound
+    : maxRiskLevel(levelFound, 'caution');
 
   const matchHazards = buildHazardsFromMatches(evaluation.matches);
-  const aiHazards = aiResult ? normalizeAiHazards(aiResult) : [];
+  const aiHazards = aiResult
+    ? normalizeAiHazards(aiResult)
+    : (earlier?.hazards ?? []).filter((hazard) => hazard.source === 'ai');
   const hazards = [...matchHazards, ...aiHazards];
   const reasons: RiskReason[] = evaluation.matches.map((match) => ({
     ruleId: match.ruleId,
@@ -863,7 +814,6 @@ export async function assessRisk(
     text: match.why,
   }));
   const matchedRuleIds = evaluation.matchedRuleIds;
-  const ownerCountry = await loadProjectOwnerCountry(db, project.userId);
   const regionPack = getRegionPack(ownerCountry);
   const licensingEntry = regionPack.licensedWork.find((entry) =>
     matchedRuleIds.some((ruleId) => entry.ruleIds.includes(ruleId)),
@@ -904,7 +854,7 @@ export async function assessRisk(
   }
   if (
     !aiAvailable &&
-    riskLevelRank(effectiveLevel) > riskLevelRank(ruleLevel)
+    riskLevelRank(effectiveLevel) > riskLevelRank(levelFound)
   ) {
     reasons.push({
       ruleId: null,
@@ -948,14 +898,16 @@ export async function assessRisk(
     ? normalizeStringArray(
         aiResult.missingInformation ?? aiResult.missing_information,
       )
-    : [];
+    : (earlier?.missingInformation ?? []);
   const ruleIds = Array.from(
-    new Set([...matchedRuleIds, ...aiRuleIds]),
+    new Set([...matchedRuleIds, ...namedRuleIds]),
   );
-  const professional = pickProfessional(evaluation.matches, hazards);
+  const professional =
+    pickProfessional(evaluation.matches, hazards) ??
+    (earlier?.aiLevel ? earlier.professional : null);
 
-  const assessment: RiskAssessment = {
-    projectId: project.id,
+  return {
+    projectId,
     level: effectiveLevel,
     ruleLevel,
     aiLevel,
@@ -967,38 +919,156 @@ export async function assessRisk(
     missingInformation,
     ruleIds,
     matchedRuleIds,
+    aiRuleIds,
     professional,
     assessedAt: new Date().toISOString(),
   };
+}
 
-  if (persisted) {
-    const [latestEvent] = await db
-      .select({ createdAt: projectEvents.createdAt })
-      .from(projectEvents)
-      .where(
-        and(
-          eq(projectEvents.projectId, project.id),
-          eq(projectEvents.type, RISK_EVENT_TYPE),
-        ),
-      )
-      .orderBy(desc(projectEvents.createdAt))
-      .limit(1);
-    const nowMs = Date.now();
-    const eventTime =
-      latestEvent && latestEvent.createdAt.getTime() >= nowMs
-        ? new Date(latestEvent.createdAt.getTime() + 1)
-        : new Date(nowMs);
-    await db.insert(projectEvents).values({
-      id: crypto.randomUUID(),
+async function saveAssessment(db: Db, assessment: RiskAssessment): Promise<void> {
+  const { projectId } = assessment;
+  const [latestEvent] = await db
+    .select({ createdAt: projectEvents.createdAt })
+    .from(projectEvents)
+    .where(
+      and(
+        eq(projectEvents.projectId, projectId),
+        eq(projectEvents.type, RISK_EVENT_TYPE),
+      ),
+    )
+    .orderBy(desc(projectEvents.createdAt))
+    .limit(1);
+  const nowMs = Date.now();
+  const eventTime =
+    latestEvent && latestEvent.createdAt.getTime() >= nowMs
+      ? new Date(latestEvent.createdAt.getTime() + 1)
+      : new Date(nowMs);
+  await db.insert(projectEvents).values({
+    id: crypto.randomUUID(),
+    projectId,
+    type: RISK_EVENT_TYPE,
+    data: storedAssessmentToData(assessment),
+    createdAt: eventTime,
+  });
+  await syncSafetyChecklist(db, projectId, assessment);
+}
+
+export async function assessRisk(
+  projectInput: SafetyProjectInput | string,
+  productInput?: SafetyProductInput | SafetyServiceOptions | null,
+  extraTextInput?: string | SafetyServiceOptions | null,
+  optionsInput?: SafetyServiceOptions | Db | null,
+): Promise<RiskAssessment> {
+  const args = parseAssessArguments(
+    projectInput,
+    productInput,
+    extraTextInput,
+    optionsInput,
+  );
+  const db = args.opts.db ?? (await getDb());
+  const { project, persisted } = await resolveProjectForRisk(
+    db,
+    args.projectInput,
+  );
+
+  const productText = collectProductText(args.productInput, new Set<unknown>());
+  const rawText = [
+    project.title ?? '',
+    project.goal ?? '',
+    productText,
+    args.extraText,
+  ]
+    .filter((part) => part.trim().length > 0)
+    .join('\n');
+
+  const baseEvaluation = evaluateRules(rawText);
+
+  let aiResult: AiSafetyAssessResult | null = null;
+  let ai: Ai | null = null;
+  if (args.opts.ai) {
+    ai = args.opts.ai;
+  } else if (aiStatus().available) {
+    ai = args.opts.db ? createAi({ db }) : getAi();
+  }
+
+  if (ai && project.userId) {
+    const { allowed } = await rateLimit(
+      getSafetyAssessRateLimitKey(project.userId),
+      SAFETY_ASSESS_RATE_LIMIT,
+      SAFETY_ASSESS_RATE_WINDOW_SECONDS,
+      { db },
+    );
+    if (!allowed) {
+      ai = null;
+      logEvent('info', 'safety.assess_rules_only', {
+        projectId: project.id,
+        reason: 'rate_limited',
+      });
+    }
+  }
+
+  if (ai) {
+    try {
+      const result = await ai.generate(
+        {
+          userId: project.userId,
+          purpose: 'safety.assess',
+          projectId: project.id,
+        },
+        {
+          schema: aiSafetyAssessSchema,
+          system: buildSafetyAssessSystemPrompt(),
+          parts: [
+            {
+              kind: 'text',
+              text: buildSafetyAssessUserPrompt({
+                text: rawText,
+                ruleSummary: getRuleCatalogueSummary(),
+              }),
+            },
+          ],
+          tier: 'lite',
+          maxOutputTokens: 900,
+        },
+      );
+      aiResult = result;
+    } catch (error) {
+      logEvent('warn', 'safety.assess_ai_failed', {
+        projectId: project.id,
+        reason: error instanceof Error ? error.name : 'unknown',
+      });
+    }
+  }
+
+  const ownerCountry = await loadProjectOwnerCountry(db, project.userId);
+  const build = (earlier: RiskAssessment | null): RiskAssessment =>
+    buildAssessment({
       projectId: project.id,
-      type: RISK_EVENT_TYPE,
-      data: storedAssessmentToData(assessment),
-      createdAt: eventTime,
+      rawText,
+      baseEvaluation,
+      aiResult,
+      earlier,
+      ownerCountry,
     });
-    await syncSafetyChecklist(db, project.id, assessment);
+
+  if (!persisted) {
+    return build(null);
   }
 
-  return assessment;
+  // The AI has answered (or not) by now, so no lock is held while waiting for
+  // it. The project row is locked so that an assessment without the AI cannot
+  // overwrite an AI answer that another request saves at the same moment.
+  return db.transaction(async (transaction) => {
+    const tx = transaction as unknown as Db;
+    await tx
+      .select({ id: projects.id })
+      .from(projects)
+      .where(eq(projects.id, project.id))
+      .for('update');
+    const assessment = build(aiResult ? null : await getRisk(project.id, tx));
+    await saveAssessment(tx, assessment);
+    return assessment;
+  });
 }
 
 function normalizeProjectId(projectId: string): string {
diff --git a/projects/sanad/product/src/modules/safety/types.ts b/projects/sanad/product/src/modules/safety/types.ts
index 5eaa1977..5ac0c224 100644
--- a/projects/sanad/product/src/modules/safety/types.ts
+++ b/projects/sanad/product/src/modules/safety/types.ts
@@ -171,6 +171,8 @@ export type RiskAssessment = {
   missingInformation: string[];
   ruleIds: string[];
   matchedRuleIds: string[];
+  /** The rules in force because the AI named them, not (only) because of the text. */
+  aiRuleIds?: string[];
   professional: LocalizedText | null;
   assessedAt: string;
 };
diff --git a/projects/sanad/product/tests/unit/docs/documents.test.ts b/projects/sanad/product/tests/unit/docs/documents.test.ts
index c43e2069..4c13f3f1 100644
--- a/projects/sanad/product/tests/unit/docs/documents.test.ts
+++ b/projects/sanad/product/tests/unit/docs/documents.test.ts
@@ -104,6 +104,78 @@ function readMessages(locale: 'en' | 'ar'): Map<string, string> {
   return texts;
 }
 
+type SourceTexts = {
+  namespaces: Set<string>;
+  wholeGroups: Set<string>;
+  keys: Set<string>;
+  families: RegExp[];
+};
+
+function escapeRegExp(text: string): string {
+  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
+}
+
+/**
+ * For each source file: the message groups it opens and the keys it can ask for.
+ * A file that opens no group itself gets its translator from another file.
+ */
+function readSourceTexts(): SourceTexts[] {
+  const out: SourceTexts[] = [];
+  const src = path.join(PRODUCT_ROOT, 'src');
+  for (const entry of fs.readdirSync(src, { recursive: true, encoding: 'utf8' })) {
+    if (!/\.tsx?$/.test(entry)) continue;
+    const text = fs.readFileSync(path.join(src, entry), 'utf8');
+    const namespaces = new Set(
+      [
+        ...text.matchAll(
+          /(?:use|get)Translations\(\s*(?:\{[^}]*?namespace:\s*)?['"]([\w.-]+)['"]/g,
+        ),
+      ].map((match) => match[1] ?? ''),
+    );
+    // A one-word key such as 'title' is also an ordinary word: it counts only
+    // inside a call like t('title'). Longer keys may also stand in a list.
+    const keys = new Set([
+      ...[...text.matchAll(/\b\w+(?:\.(?:rich|raw|markup|has))?\(\s*['"]([\w-]+)['"]/g)].map(
+        (match) => match[1] ?? '',
+      ),
+      ...[...text.matchAll(/['"]([\w-]+(?:\.[\w-]+)+)['"]/g)].map((match) => match[1] ?? ''),
+    ]);
+    // `status.${x}` stands for every key of the family "status".
+    const families = [...text.matchAll(/`([\w-]+\.(?:[\w.-]|\$\{[^{}`]*\})*)`/g)]
+      .map((match) => match[1] ?? '')
+      .filter((template) => template.includes('${'))
+      .map(
+        (template) =>
+          new RegExp(`^${template.split(/\$\{[^{}]*\}/).map(escapeRegExp).join('[\\w-]+')}$`),
+      );
+    // tLevels(variable) on a small group such as 'academy.levels' reads all of it.
+    const wholeGroups = new Set(
+      [
+        ...text.matchAll(/const (\w+) = (?:await )?(?:use|get)Translations\('([\w-]+\.[\w.-]+)'\)/g),
+      ]
+        .filter((match) => new RegExp(`\\b${match[1]}\\(\\s*[A-Za-z]`).test(text))
+        .map((match) => match[2] ?? ''),
+    );
+    out.push({ namespaces, wholeGroups, keys, families });
+  }
+  return out;
+}
+
+/** True when some source file opens the group of this key and asks for the key. */
+function isKeyUsed(sources: readonly SourceTexts[], messageKey: string): boolean {
+  const parts = messageKey.replace('.json', '').split('.');
+  return sources.some((source) =>
+    parts.slice(1).some((_part, index) => {
+      const group = parts.slice(0, index + 1).join('.');
+      const key = parts.slice(index + 1).join('.');
+      if (source.wholeGroups.has(group) && !key.includes('.')) return true;
+      const translatorPassedIn = source.namespaces.size === 0 && key.includes('.');
+      if (!source.namespaces.has(group) && !translatorPassedIn) return false;
+      return source.keys.has(key) || source.families.some((family) => family.test(key));
+    }),
+  );
+}
+
 function codeSpans(markdown: string): string[] {
   const spans: string[] = [];
   for (const match of markdown.matchAll(/`([^`\n]+)`/g)) {
@@ -160,6 +232,16 @@ describe('documentation', () => {
     expect(en.filter((name) => !enTexts.has(name))).toEqual([]);
     expect(ar.filter((name) => !arTexts.has(name))).toEqual([]);
 
+    // A text in the message files that no screen asks for is not on any screen.
+    const sources = readSourceTexts();
+    const onNoScreen = (guideNames: string[], messages: Map<string, string>): string[] =>
+      [...new Set(guideNames)].filter(
+        (name) =>
+          ![...messages].some(([key, text]) => text === name && isKeyUsed(sources, key)),
+      );
+    expect(onNoScreen(en, enMessages)).toEqual([]);
+    expect(onNoScreen(ar, arMessages)).toEqual([]);
+
     // Each English name has its own Arabic name somewhere in the Arabic guide.
     const arNames = new Set(ar);
     const withoutPartner = [...new Set(en)].filter(
@@ -171,6 +253,26 @@ describe('documentation', () => {
     expect(withoutPartner).toEqual([]);
   });
 
+  it('tells texts that a screen shows from texts that nothing reads', () => {
+    const sources = readSourceTexts();
+    for (const used of [
+      'documents.json.search.button',
+      'farm.json.editAnswers',
+      // Built from parts: t(`new.kinds.${value}.label`)
+      'projects.json.new.kinds.grow.label',
+      // The translator comes from the page: t('usage.byModel')
+      'admin.json.usage.byModel',
+      // The whole small group is read: tLevels(level)
+      'academy.json.levels.4',
+    ]) {
+      expect(isKeyUsed(sources, used), used).toBe(true);
+    }
+    // The guides once named these two although no screen showed them.
+    for (const unused of ['documents.json.search.title', 'farm.json.recalculate']) {
+      expect(isKeyUsed(sources, unused), unused).toBe(false);
+    }
+  });
+
   it('gives the same commands and settings in both guides', () => {
     const commands = (file: string): string[] =>
       [...fs.readFileSync(path.join(PRODUCT_ROOT, file), 'utf8').matchAll(/```text\n([\s\S]*?)```/g)]
diff --git a/projects/sanad/product/tests/unit/safety/ai-level-kept.test.ts b/projects/sanad/product/tests/unit/safety/ai-level-kept.test.ts
new file mode 100644
index 00000000..90ef5308
--- /dev/null
+++ b/projects/sanad/product/tests/unit/safety/ai-level-kept.test.ts
@@ -0,0 +1,346 @@
+import { and, eq } from 'drizzle-orm';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { AppError } from '@/lib/errors';
+import { putFarmDesign } from '@/modules/farm/service';
+import { generateGuide, requestGuide } from '@/modules/guides/service';
+import { createProjectRiskPostRoute } from '@/modules/safety/http';
+import {
+  assessRisk,
+  getRisk,
+  getSafetyAssessRateLimitKey,
+  getSafetyChecklist,
+  isSafetyConfirmed,
+  SAFETY_ASSESS_RATE_LIMIT,
+  SAFETY_ASSESS_RATE_WINDOW_SECONDS,
+  setSafetyChecklistItem,
+} from '@/modules/safety/service';
+import { clearScripts, registerScript, resetAiForTests, type Ai } from '@/server/ai';
+import {
+  applyTestEnv,
+  makeJsonRequest,
+  makeSessionUser,
+  makeStubAi,
+  seedProjectRow,
+  seedUserRow,
+} from '../senior/28-hardening/helpers';
+
+type Answer = {
+  level: 'low' | 'caution' | 'high' | 'professional_only';
+  hazards?: Array<Record<string, string>>;
+  missingInformation?: string[];
+  ruleIds?: string[];
+};
+
+const HAZARD = {
+  title: 'The shelf hides an old heating flue',
+  why: 'Drilling there can let fumes into the room.',
+  whatToDo: 'Leave the wall closed until it was checked.',
+  professional: 'Heating engineer',
+};
+const MISSING = ['How old is the wall behind the shelf?'];
+// No written rule matches this text, so every level above "low" comes from the AI.
+const HARMLESS = {
+  title: 'Put up a picture shelf',
+  goal: 'I want to put a small picture shelf on the living room wall above the sofa',
+};
+
+const OLIVE_INPUTS = {
+  lengthM: 100,
+  widthM: 50,
+  waterSource: 'mains',
+  availableFlowM3h: 5,
+  cropId: 'olives',
+  hoursAvailablePerDay: 10,
+  etoAssumption: 'mild',
+};
+
+describe('without a new AI answer the level the AI set earlier stays', () => {
+  let db: Db;
+  let userId: string;
+  let restoreEnv: () => void = () => {};
+
+  beforeEach(async () => {
+    restoreEnv = applyTestEnv();
+    resetAiForTests();
+    clearScripts();
+    db = await createTestDb();
+    userId = await seedUserRow(db);
+  });
+
+  afterEach(() => {
+    clearScripts();
+    resetAiForTests();
+    restoreEnv();
+  });
+
+  const answering = (answer: Answer): Ai => makeStubAi({ generate: async () => answer }).ai;
+  const earlier = (level: Answer['level'], more: Partial<Answer> = {}): Ai =>
+    answering({ level, hazards: [HAZARD], missingInformation: MISSING, ruleIds: [], ...more });
+
+  /** Uses up this window and the next one, so a test cannot fall between two. */
+  async function spendLimit(): Promise<void> {
+    const windowMs = SAFETY_ASSESS_RATE_WINDOW_SECONDS * 1000;
+    const start = Math.floor(Date.now() / windowMs) * windowMs;
+    for (const windowStart of [start, start + windowMs]) {
+      await db
+        .insert(schema.rateLimits)
+        .values({
+          key: getSafetyAssessRateLimitKey(userId),
+          windowStart: new Date(windowStart),
+          count: SAFETY_ASSESS_RATE_LIMIT,
+        })
+        .onConflictDoUpdate({
+          target: [schema.rateLimits.key, schema.rateLimits.windowStart],
+          set: { count: SAFETY_ASSESS_RATE_LIMIT },
+        });
+    }
+  }
+
+  /** The ways in which the AI can give no answer; each returns what assessRisk is called with. */
+  const ways: Array<{ way: string; prepare: () => Promise<{ db: Db; ai?: Ai }> }> = [
+    {
+      way: 'over the hourly limit',
+      prepare: async () => {
+        await spendLimit();
+        return { db, ai: answering({ level: 'low' }) };
+      },
+    },
+    { way: 'the AI call fails', prepare: async () => ({ db, ai: makeStubAi().ai }) },
+    {
+      way: 'the daily budget is used up',
+      prepare: async () => ({
+        db,
+        ai: makeStubAi({
+          generate: async () => {
+            throw new AppError('budget_reached', 429);
+          },
+        }).ai,
+      }),
+    },
+    {
+      way: 'there is no AI at all',
+      prepare: async () => {
+        restoreEnv();
+        restoreEnv = applyTestEnv({ AI_PROVIDER: 'gemini' });
+        resetAiForTests();
+        return { db };
+      },
+    },
+  ];
+
+  const matrix = ways.flatMap((way) =>
+    (['high', 'professional_only'] as const).map((level) => ({ ...way, level })),
+  );
+
+  it.each(matrix)('$way: "$level" stays, assessed again and again', async ({ level, prepare }) => {
+    const id = await seedProjectRow(db, userId, HARMLESS);
+    const before = await assessRisk(id, null, null, { db, ai: earlier(level) });
+    expect(before.level).toBe(level);
+    expect(before.ruleLevel).toBe('low');
+    const boxes = await getSafetyChecklist(id, db);
+    expect(boxes).toHaveLength(level === 'high' ? 1 : 0);
+    expect(await isSafetyConfirmed(id, db)).toBe(false);
+
+    const options = await prepare();
+    for (let round = 1; round <= 3; round += 1) {
+      const again = await assessRisk(id, null, null, options);
+      expect(again.aiAvailable, `round ${round}`).toBe(false);
+      expect(again.level, `round ${round}`).toBe(level);
+      expect(again.aiLevel).toBe(level);
+      expect(again.hazards).toEqual(before.hazards);
+      expect(again.reasons).toEqual(before.reasons);
+      expect(again.missingInformation).toEqual(MISSING);
+      expect(again.professional).toEqual({ en: 'Heating engineer', ar: 'Heating engineer' });
+      expect(await getRisk(id, db)).toEqual(again);
+      expect(await getSafetyChecklist(id, db)).toEqual(boxes);
+      expect(await isSafetyConfirmed(id, db)).toBe(false);
+    }
+
+    // Only a new answer from the AI lowers it.
+    await db.delete(schema.rateLimits);
+    const lowered = await assessRisk(id, null, null, { db, ai: answering({ level: 'low' }) });
+    expect(lowered.level).toBe('low');
+    expect(lowered.aiLevel).toBe('low');
+    expect(lowered.hazards).toEqual([]);
+    expect(await isSafetyConfirmed(id, db)).toBe(true);
+    // And afterwards nothing brings the old level back.
+    const after = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+    expect(after.level).toBe('caution');
+  });
+
+  it.each(ways)('$way: a project the AI never looked at gets "caution"', async ({ prepare }) => {
+    const id = await seedProjectRow(db, userId, HARMLESS);
+    const options = await prepare();
+    for (let round = 1; round <= 2; round += 1) {
+      const risk = await assessRisk(id, null, null, options);
+      expect(risk.level).toBe('caution');
+      expect(risk.aiLevel).toBeNull();
+      expect(risk.reasons.map((reason) => reason.code)).toEqual(['fallback:caution']);
+    }
+  });
+
+  it('ticked safety boxes stay ticked', async () => {
+    const id = await seedProjectRow(db, userId, HARMLESS);
+    await assessRisk(id, null, null, { db, ai: earlier('high') });
+    for (const item of await getSafetyChecklist(id, db)) {
+      await setSafetyChecklistItem(id, item.itemKey, true, db);
+    }
+    expect(await isSafetyConfirmed(id, db)).toBe(true);
+    await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+    await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+    expect((await getSafetyChecklist(id, db)).map((item) => item.checked)).toEqual([true]);
+    expect(await isSafetyConfirmed(id, db)).toBe(true);
+  });
+
+  it.each([
+    { ruleId: 'gas_systems', level: 'professional_only', goal: HARMLESS.goal },
+    { ruleId: 'brakes', level: 'high', goal: HARMLESS.goal },
+    {
+      ruleId: 'trench_deep',
+      level: 'professional_only',
+      goal: 'Look at the garden edge, the soil was moved 2 metres down last year',
+    },
+  ])('a level that came from a rule the AI named ($ruleId) stays too', async ({ ruleId, level, goal }) => {
+    const id = await seedProjectRow(db, userId, { ...HARMLESS, goal });
+    const without = await assessRisk(id, null, null, { db, ai: answering({ level: 'low' }) });
+    expect(without.level).toBe('low');
+    const before = await assessRisk(id, null, null, {
+      db,
+      ai: answering({ level: 'low', ruleIds: [ruleId] }),
+    });
+    expect(before.level).toBe(level);
+    const boxes = await getSafetyChecklist(id, db);
+
+    for (let round = 1; round <= 2; round += 1) {
+      const again = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+      expect(again.level).toBe(level);
+      expect(again.matchedRuleIds).toEqual([ruleId]);
+      expect(again.hazards).toEqual(before.hazards);
+      expect(again.professional).toEqual(before.professional);
+      expect(await getSafetyChecklist(id, db)).toEqual(boxes);
+    }
+    // Also when the description says something else by now.
+    await db.update(schema.projects).set({ goal: HARMLESS.goal }).where(eq(schema.projects.id, id));
+    const changed = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+    expect(changed.level).toBe(level);
+    expect(changed.matchedRuleIds).toEqual([ruleId]);
+  });
+
+  it('a result saved before the named rules were stored by name keeps its level', async () => {
+    const id = await seedProjectRow(db, userId, HARMLESS);
+    await assessRisk(id, null, null, {
+      db,
+      ai: answering({ level: 'low', ruleIds: ['gas_systems'] }),
+    });
+    const events = and(
+      eq(schema.projectEvents.projectId, id),
+      eq(schema.projectEvents.type, 'risk_assessed'),
+    );
+    const [event] = await db.select().from(schema.projectEvents).where(events);
+    const { aiRuleIds, ...old } = event!.data as Record<string, unknown>;
+    expect(aiRuleIds).toEqual(['gas_systems']);
+    await db.update(schema.projectEvents).set({ data: old }).where(events);
+    const again = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+    expect(again.level).toBe('professional_only');
+  });
+
+  it.each(['high', 'professional_only'] as const)(
+    'a changed description does not lower "%s" until the AI answers again',
+    async (level) => {
+      const id = await seedProjectRow(db, userId, HARMLESS);
+      await assessRisk(id, null, null, { db, ai: earlier(level) });
+      await db
+        .update(schema.projects)
+        .set({ title: 'Read a book', goal: 'Sort the books on the table by colour' })
+        .where(eq(schema.projects.id, id));
+      const kept = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+      expect(kept.level).toBe(level);
+      const answered = await assessRisk(id, null, null, { db, ai: answering({ level: 'low' }) });
+      expect(answered.level).toBe('low');
+    },
+  );
+
+  it('the written rules may still raise the level, and the AI level is not lost by it', async () => {
+    const id = await seedProjectRow(db, userId, HARMLESS);
+    await assessRisk(id, null, null, { db, ai: earlier('high') });
+    const raised = await assessRisk(id, null, 'There is a gas leak from the gas pipe.', {
+      db,
+      ai: makeStubAi().ai,
+    });
+    expect(raised.level).toBe('professional_only');
+    expect(raised.hazards.some((hazard) => hazard.ruleId === 'gas_systems')).toBe(true);
+    expect(raised.hazards.some((hazard) => hazard.source === 'ai')).toBe(true);
+    const back = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+    expect(back.level).toBe('high');
+    expect(await isSafetyConfirmed(id, db)).toBe(false);
+  });
+
+  it('an assessment without the AI cannot overwrite an AI answer saved in the meantime', async () => {
+    const id = await seedProjectRow(db, userId, HARMLESS);
+    let fail: () => void = () => {};
+    const slow = makeStubAi({
+      generate: () =>
+        new Promise((_resolve, reject) => {
+          fail = () => reject(new AppError('ai_failed', 502));
+        }),
+    });
+    const waiting = assessRisk(id, null, null, { db, ai: slow.ai });
+    while (slow.stats.generateCalls === 0) {
+      await new Promise((resolve) => setTimeout(resolve, 5));
+    }
+    await assessRisk(id, null, null, { db, ai: earlier('professional_only') });
+    fail();
+    expect((await waiting).level).toBe('professional_only');
+    expect((await getRisk(id, db))?.level).toBe('professional_only');
+  });
+
+  it('asking again over the limit through the app leaves the level and the guide rules as before', async () => {
+    const id = await seedProjectRow(db, userId, {
+      ...HARMLESS,
+      categorySlug: 'agriculture',
+    });
+    await db.update(schema.projects).set({ kind: 'grow' }).where(eq(schema.projects.id, id));
+    const session = async () => makeSessionUser(userId);
+    const assess = async (ai: Ai): Promise<{ level: string; confirmed: boolean }> => {
+      const response = await createProjectRiskPostRoute({ db, ai, getSession: session })(
+        makeJsonRequest('POST', `/api/projects/${id}/risk`, {}),
+        { params: Promise.resolve({ id }) },
+      );
+      expect(response.status).toBe(200);
+      return (await response.json()) as { level: string; confirmed: boolean };
+    };
+
+    expect(await assess(earlier('high'))).toMatchObject({ level: 'high', confirmed: false });
+    await spendLimit();
+    expect(await assess(answering({ level: 'low' }))).toMatchObject({
+      level: 'high',
+      confirmed: false,
+    });
+    await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject({ code: 'conflict' });
+
+    // The irrigation plan is the other way to a new assessment.
+    await db.delete(schema.rateLimits);
+    expect(await assess(earlier('professional_only'))).toMatchObject({
+      level: 'professional_only',
+    });
+    await spendLimit();
+    await putFarmDesign(userId, id, OLIVE_INPUTS, { db, ai: answering({ level: 'low' }) });
+    expect(await getRisk(id, db)).toMatchObject({
+      level: 'professional_only',
+      aiLevel: 'professional_only',
+      aiAvailable: false,
+    });
+    expect(await isSafetyConfirmed(id, db)).toBe(false);
+
+    // A guide asked for now is planned as "professional only".
+    const plans: string[] = [];
+    registerScript('guide.plan', (input) => {
+      plans.push(JSON.stringify(input));
+      throw new AppError('ai_failed', 502);
+    });
+    await expect(generateGuide(userId, id, { db })).rejects.toThrow();
+    expect(plans[0]).toMatch(/level\\*":\s*\\*"professional_only/);
+  });
+});
````
