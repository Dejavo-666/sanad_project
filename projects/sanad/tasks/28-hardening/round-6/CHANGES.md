# What git recorded, round 6

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `b0318d72`

## Files changed by this task so far

```
 projects/sanad/product/.gitattributes                                       |   1 +
 projects/sanad/product/.gitignore                                           |   1 +
 projects/sanad/product/README.md                                            |  70 ++--
 projects/sanad/product/docs/ARCHITECTURE.md                                 | 119 ++++++
 projects/sanad/product/docs/GOING-ONLINE.md                                 | 102 ++++++
 projects/sanad/product/docs/GUIDE.ar.md                                     | 349 ++++++++++++++++++
 projects/sanad/product/docs/GUIDE.en.md                                     | 349 ++++++++++++++++++
 projects/sanad/product/docs/SECURITY.md                                     | 224 ++++++++++++
 projects/sanad/product/messages/ar/common.json                              |   1 -
 projects/sanad/product/messages/ar/documents.json                           |   1 -
 projects/sanad/product/messages/ar/farm.json                                |   1 -
 projects/sanad/product/messages/ar/guides.json                              |   1 +
 projects/sanad/product/messages/ar/manualsearch.json                        |   1 -
 projects/sanad/product/messages/ar/safety.json                              |   5 +
 projects/sanad/product/messages/ar/workspace.json                           |   6 +
 projects/sanad/product/messages/en/common.json                              |   1 -
 projects/sanad/product/messages/en/documents.json                           |   1 -
 projects/sanad/product/messages/en/farm.json                                |   1 -
 projects/sanad/product/messages/en/guides.json                              |   1 +
 projects/sanad/product/messages/en/manualsearch.json                        |   1 -
 projects/sanad/product/messages/en/safety.json                              |   5 +
 projects/sanad/product/messages/en/workspace.json                           |   6 +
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
 projects/sanad/product/scripts/backup.ts                                    | 100 +++++
 projects/sanad/product/scripts/doctor.ts                                    |  55 +++
 projects/sanad/product/scripts/evaluate-judge.ts                            |   6 +-
 projects/sanad/product/scripts/evaluate.ts                                  |   6 +-
 projects/sanad/product/scripts/icons.ts                                     |  50 +++
 projects/sanad/product/scripts/lib/backup-format.ts                         | 229 ++++++++++++
 projects/sanad/product/scripts/lib/backup.ts                                | 306 ++++++++++++++++
 projects/sanad/product/scripts/lib/doctor-support.ts                        | 246 +++++++++++++
 projects/sanad/product/scripts/lib/doctor.ts                                | 354 ++++++++++++++++++
 projects/sanad/product/scripts/lib/env.ts                                   |  35 ++
 projects/sanad/product/scripts/lib/fs-utils.ts                              | 203 +++++++++++
 projects/sanad/product/scripts/lib/lock-utils.ts                            |  82 +++++
 projects/sanad/product/scripts/lib/migrations.ts                            | 138 +++++++
 projects/sanad/product/scripts/lib/restore.ts                               | 392 ++++++++++++++++++++
 projects/sanad/product/scripts/lib/script-log.ts                            |  33 ++
 projects/sanad/product/scripts/lib/start-runtime.ts                         | 297 +++++++++++++++
 projects/sanad/product/scripts/lib/start-steps.ts                           | 284 +++++++++++++++
 projects/sanad/product/scripts/make-admin.ts                                |   9 +-
 projects/sanad/product/scripts/migrate.ts                                   |   9 +-
 projects/sanad/product/scripts/performance-data.ts                          | 300 +++++++++++++++
 projects/sanad/product/scripts/reset-password.ts                            |   9 +-
 projects/sanad/product/scripts/restore.ts                                   | 113 ++++++
 projects/sanad/product/scripts/start.ts                                     | 300 +++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx        |  12 +-
 projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx       |   3 +-
 projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx        |  10 +-
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  44 ++-
 .../sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx |  12 +-
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |  10 +-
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
 projects/sanad/product/src/components/ui/dialog.tsx                         |  30 +-
 projects/sanad/product/src/components/ui/document-title.tsx                 |  22 ++
 projects/sanad/product/src/components/ui/empty-state.tsx                    |   2 +-
 projects/sanad/product/src/components/ui/index.ts                           |   1 +
 projects/sanad/product/src/components/ui/page-header.tsx                    |   6 +-
 projects/sanad/product/src/components/ui/radio-cards.tsx                    |   2 +-
 projects/sanad/product/src/components/ui/section.tsx                        |   4 +-
 projects/sanad/product/src/components/ui/switch.tsx                         |   2 +-
 projects/sanad/product/src/components/ui/textarea.tsx                       |  19 +
 projects/sanad/product/src/i18n/client-messages.ts                          |  49 +++
 projects/sanad/product/src/instrumentation.ts                               |  12 +
 projects/sanad/product/src/lib/diagram-spec.ts                              |   2 +-
 projects/sanad/product/src/lib/zod.ts                                       |   9 +
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     |   2 +
 projects/sanad/product/src/modules/academy/loader.ts                        | 265 +++++++-------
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
 projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx  |  19 +-
 projects/sanad/product/src/modules/assistant/context.ts                     |   7 +-
 projects/sanad/product/src/modules/assistant/service.ts                     |  29 +-
 projects/sanad/product/src/modules/assistant/types.ts                       |   2 +-
 projects/sanad/product/src/modules/categories/components/CategoryCard.tsx   |   4 +-
 projects/sanad/product/src/modules/claims/facts.ts                          |  16 +-
 .../product/src/modules/community/components/CommunityFeedControls.tsx      |   2 +-
 projects/sanad/product/src/modules/community/components/PostCard.tsx        |   2 +
 projects/sanad/product/src/modules/community/components/PostContent.tsx     |   2 +
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       |  76 ++--
 projects/sanad/product/src/modules/community/components/share-form-utils.ts |  45 +++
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
 projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx          |   4 +
 projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx |  26 +-
 projects/sanad/product/src/modules/farm/service.ts                          |  40 +-
 projects/sanad/product/src/modules/farm/types.ts                            |   4 +-
 projects/sanad/product/src/modules/farm/user-data.ts                        |   8 +-
 projects/sanad/product/src/modules/fixes/capture.ts                         |   9 +-
 projects/sanad/product/src/modules/fixes/service.ts                         |   2 +
 projects/sanad/product/src/modules/fixes/types.ts                           |   2 +-
 projects/sanad/product/src/modules/guides/components/GuideRiskNotice.tsx    |  47 +++
 projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx |  33 +-
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      |  26 +-
 projects/sanad/product/src/modules/guides/components/shopping-list.ts       |   5 +-
 projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx  |  10 +-
 .../sanad/product/src/modules/guides/components/slots/StepAssistant.tsx     |   7 +-
 projects/sanad/product/src/modules/guides/service.ts                        |  84 ++++-
 projects/sanad/product/src/modules/guides/types.ts                          |   6 +-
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
 projects/sanad/product/src/modules/manual-search/service.ts                 |  16 +
 projects/sanad/product/src/modules/manual-search/types.ts                   |   4 +-
 projects/sanad/product/src/modules/moderation/db.ts                         |   5 +-
 projects/sanad/product/src/modules/moderation/format.ts                     |  10 +-
 projects/sanad/product/src/modules/moderation/types.ts                      |   2 +-
 projects/sanad/product/src/modules/moderation/verify-hash.ts                |   5 +-
 projects/sanad/product/src/modules/plans/types.ts                           |   2 +-
 projects/sanad/product/src/modules/projects/components/ProjectCard.tsx      |   4 +-
 projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx     |   2 +
 .../product/src/modules/projects/components/sections/AssistantSection.tsx   |   7 +-
 .../sanad/product/src/modules/projects/components/sections/GuideSection.tsx |   1 +
 .../product/src/modules/projects/components/sections/SafetySection.tsx      |  13 +-
 projects/sanad/product/src/modules/projects/components/sections/risk.ts     |  19 +-
 projects/sanad/product/src/modules/projects/service.ts                      |  18 +
 projects/sanad/product/src/modules/projects/types.ts                        |   4 +-
 projects/sanad/product/src/modules/projects/user-data.ts                    |  22 +-
 projects/sanad/product/src/modules/records/components/FinishClient.tsx      |   2 +
 projects/sanad/product/src/modules/records/components/RecordClient.tsx      |   2 +
 projects/sanad/product/src/modules/records/service.ts                       |  41 ++-
 projects/sanad/product/src/modules/records/similar.ts                       |  22 +-
 projects/sanad/product/src/modules/records/types.ts                         |   5 +-
 projects/sanad/product/src/modules/records/user-data.ts                     |   9 +-
 projects/sanad/product/src/modules/regions/translate-ai.ts                  |   4 +-
 projects/sanad/product/src/modules/regions/types.ts                         |   2 +-
 projects/sanad/product/src/modules/safety/components/SafetyCheckAgain.tsx   |  34 ++
 projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx        |   6 +
 projects/sanad/product/src/modules/safety/http.ts                           |  13 +-
 projects/sanad/product/src/modules/safety/job-text.ts                       | 105 ++++++
 projects/sanad/product/src/modules/safety/rules.ts                          |  15 +-
 projects/sanad/product/src/modules/safety/service.ts                        | 489 +++++++++++++++++++------
 projects/sanad/product/src/modules/safety/types.ts                          |   4 +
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
 projects/sanad/product/src/modules/visuals/service.ts                       |  67 +++-
 projects/sanad/product/src/modules/visuals/types.ts                         |   4 +-
 projects/sanad/product/src/proxy.ts                                         |  44 ++-
 projects/sanad/product/src/server/http.ts                                   |  54 ++-
 projects/sanad/product/src/server/jobs.ts                                   |   4 +
 projects/sanad/product/src/server/log.ts                                    |  63 +++-
 projects/sanad/product/src/server/rate-limit.ts                             |  27 ++
 projects/sanad/product/src/server/security-headers.ts                       |  76 ++++
 projects/sanad/product/start-sanad.cmd                                      |  32 ++
 projects/sanad/product/tests/e2e/accessibility-helpers.ts                   | 177 +++++++++
 projects/sanad/product/tests/e2e/accessibility-keyboard.ts                  | 284 +++++++++++++++
 projects/sanad/product/tests/e2e/accessibility.spec.ts                      | 363 +++++++++++++++++++
 projects/sanad/product/tests/e2e/accounts.spec.ts                           |   9 +-
 projects/sanad/product/tests/e2e/admin-helpers.ts                           |   5 +-
 projects/sanad/product/tests/e2e/community.spec.ts                          |   5 +-
 projects/sanad/product/tests/e2e/csp-watch.ts                               |  27 ++
 projects/sanad/product/tests/e2e/full-helpers.ts                            | 227 ++++++++++++
 projects/sanad/product/tests/e2e/full-learning.ts                           | 231 ++++++++++++
 projects/sanad/product/tests/e2e/full-repair.ts                             | 120 ++++++
 projects/sanad/product/tests/e2e/full.spec.ts                               | 364 +++++++++++++++++++
 projects/sanad/product/tests/e2e/hardening-env.ts                           | 185 ++++++++++
 projects/sanad/product/tests/e2e/hardening-helpers.ts                       |   2 +
 projects/sanad/product/tests/e2e/hardening-seed.ts                          | 407 +++++++++++++++++++++
 projects/sanad/product/tests/e2e/helpers.ts                                 |  13 +
 projects/sanad/product/tests/e2e/journey-steps.ts                           | 386 ++++++++++++++++++++
 projects/sanad/product/tests/e2e/journeys.spec.ts                           | 371 +------------------
 projects/sanad/product/tests/e2e/lesson-editor.spec.ts                      |  12 +-
 projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts             |  15 +-
 projects/sanad/product/tests/e2e/moderation.spec.ts                         |   5 +-
 projects/sanad/product/tests/e2e/own-port.ts                                |   7 +
 projects/sanad/product/tests/e2e/page-list.ts                               | 217 +++++++++++
 projects/sanad/product/tests/e2e/prepared-data.ts                           |  42 +++
 projects/sanad/product/tests/e2e/safety.spec.ts                             | 132 ++++++-
 projects/sanad/product/tests/e2e/security.spec.ts                           | 490 +++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/skills-helpers.ts                          |  33 +-
 projects/sanad/product/tests/e2e/skills.spec.ts                             |   3 +-
 projects/sanad/product/tests/e2e/smoke.spec.ts                              |  73 +++-
 projects/sanad/product/tests/unit/academy/loader-restart.test.ts            |  56 +++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |  52 ++-
 projects/sanad/product/tests/unit/ai-over-limit.test.ts                     | 250 +++++++++++++
 projects/sanad/product/tests/unit/assistant/helpers.ts                      |   3 +
 projects/sanad/product/tests/unit/authorization-fixtures.ts                 | 419 +++++++++++++++++++++
 projects/sanad/product/tests/unit/authorization-owned-cases.ts              | 492 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/authorization-table.ts                    | 193 ++++++++++
 projects/sanad/product/tests/unit/authorization.test.ts                     | 470 ++++++++++++++++++++++++
 projects/sanad/product/tests/unit/client-messages.test.ts                   | 111 ++++++
 projects/sanad/product/tests/unit/docs/documents.test.ts                    | 398 ++++++++++++++++++++
 projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts     |  29 +-
 projects/sanad/product/tests/unit/job-limits.test.ts                        |  76 ++++
 projects/sanad/product/tests/unit/log-privacy.test.ts                       | 204 +++++++++++
 projects/sanad/product/tests/unit/manifest.test.ts                          |  80 ++++
 projects/sanad/product/tests/unit/moderation/checks-and-form.test.ts        |   2 +-
 projects/sanad/product/tests/unit/performance.test.ts                       | 156 ++++++++
 projects/sanad/product/tests/unit/records/service.test.ts                   |  44 +++
 projects/sanad/product/tests/unit/safety/ai-level-kept.test.ts              | 346 ++++++++++++++++++
 projects/sanad/product/tests/unit/safety/risk-follows-job.test.ts           | 701 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/scripts/backup-restore.test.ts            | 522 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/scripts/doctor.test.ts                    | 188 ++++++++++
 projects/sanad/product/tests/unit/scripts/script-inputs.test.ts             | 115 ++++++
 projects/sanad/product/tests/unit/scripts/start-steps.test.ts               | 203 +++++++++++
 projects/sanad/product/tests/unit/scripts/start.test.ts                     | 364 +++++++++++++++++++
 projects/sanad/product/tests/unit/search/page-language-route.test.ts        | 155 ++++++++
 projects/sanad/product/tests/unit/search/photo.test.ts                      |   9 +
 projects/sanad/product/tests/unit/search/service-ranking.test.ts            |  24 ++
 projects/sanad/product/tests/unit/search/suggestions.test.ts                |  11 +
 .../product/tests/unit/senior/15-workspace/round2.print-page.edge.test.ts   |  20 +
 .../product/tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts   |   5 +
 .../sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts     | 222 ++++++++++++
 .../sanad/product/tests/unit/senior/28-hardening/backup-hardening.test.ts   | 147 ++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/backup-signin.test.ts | 132 +++++++
 projects/sanad/product/tests/unit/senior/28-hardening/docs-security.test.ts |  50 +++
 .../product/tests/unit/senior/28-hardening/headers-and-matcher.test.ts      | 140 +++++++
 projects/sanad/product/tests/unit/senior/28-hardening/helpers.ts            | 239 ++++++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts     |  68 ++++
 .../sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts  |  56 +++
 projects/sanad/product/tests/unit/skills/submissions.test.ts                |  35 ++
 projects/sanad/product/tests/unit/start-up.test.ts                          |  88 +++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |  18 +-
 294 files changed, 17692 insertions(+), 1103 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/.env.example b/projects/sanad/product/.env.example
index 4941e455..be731339 100644
--- a/projects/sanad/product/.env.example
+++ b/projects/sanad/product/.env.example
@@ -13,6 +13,14 @@ DATABASE_URL=
 # Local folder for database, uploads, and logs (default: .data)
 DATA_DIR=
 
+# Name of the header in which your own proxy or host gives the visitor's address, for example x-real-ip or
+# x-forwarded-for. Leave empty when nothing in front of the app sets it: visitors could fake it.
+# If the header holds a list, the last address counts. It must be the visitor's, not that of another proxy of
+# yours: otherwise all visitors share one count again, with the low limit.
+# Empty means that all visitors together share one, 20 times higher limit on sign-in and sign-up attempts and
+# on certificate checks. On a live site, set it: somebody could use up that shared limit.
+CLIENT_IP_HEADER=
+
 # Daily AI spend limit in US dollars (default: 1)
 AI_DAILY_BUDGET_USD=
 
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.ar.json
new file mode 100644
index 00000000..234a7b09
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.ar.json
@@ -0,0 +1,201 @@
+{
+  "minutes": 15,
+  "recap": "في الدروس السابقة تعرّفت إلى كيفية اتحاد الإسمنت والرمل الحاد والماء النظيف لتكوين المونة بدل الخرسانة المليئة بالحصى. كما تعلّمت مطابقة نوع الخلطة وبطاقة الكيس المعبأ مع طبيعة السطح الداخلي أو الرطب أو الخارجي.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "ليست كل قطعة بلوك مجرد مستطيل رمادي متشابه، فالبلوك المفرغ والمصمت والخلوي والطوب الطيني وحجر الواجهات تتصرف بشكل مختلف جدًا أمام الماء والحرارة والمونة. فوضع طوب طيني جاف تمامًا فوق مونة رطبة أو إدخال وحدة مشققة ومتملحة يُضعف التماسك قبل حتى جفاف الجدار. معرفة شكل كل وحدة ومدى امتصاصها للماء تحفظ جودة البناء وإصلاحاته.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "مقارنة البلوك الخرساني والخلوي والطوب الطيني وحجر الواجهات",
+      "body": "يحتوي البلوك الخرساني المفرغ على فراغات داخلية مفتوحة تخفف وزنه وتتيح مجالًا للتسليح أو العزل المعتمد وتخفض الكلفة، وهو شائع في القواطع الداخلية وأسوار الحدائق. أما البلوك الخرساني المصمت فيتميز بكثافة عالية بلا تجاويف، ويُفضّل تحت المثبتات الثقيلة وفي المداميك السفلية المقاومة للرطوبة وعند الأركان التي تحتاج تماسكًا صلبًا.\n\nوتتمتع بلوكات الخرسانة الخلوية الخفيفة—البيضاء أو الرمادية الفاتحة المليئة بفقاعات هوائية دقيقة—بعزل حراري جيد وسهولة قطع بمناشير يدوية خاصة، لكن المسامير العادية تفلت منها بسرعة ما لم تُستخدم مثبتات مخصصة لها. أما الطوب الطيني المحروق فله كثافة متينة وألوان دافئة وحواف منتظمة تناسب أحواض الحدائق والواجهات. ويوفر حجر الجير أو البازلت الطبيعي الملبّس ديمومة خارجية عالية مع حاجة لمونة مناسبة وخبرة لحفظ استواء الوجه."
+    },
+    {
+      "type": "text",
+      "heading": "كيف تؤثر المسامية وامتصاص الماء في الترطيب قبل البناء",
+      "body": "تمتص كل وحدة بناء ماء المونة الطازجة بسرعة مختلفة تُسمّى درجة الامتصاص. فالطوب الطيني الجاف والبلوك الخلوي المسامي يشربان ماء الخلطة فورًا كالإسفنج الجاف. وعندما يغادر الماء طبقة المونة يتوقف التميه مبكرًا عند الفاصل تاركًا طبقة غبارية ضعيفة تفك الطوبة لاحقًا بضربة خفيفة.\n\nولموازنة الامتصاص، يرطّب البنّاؤون الطوب الطيني شديد الجفاف بماء نظيف برفق قبل الرص كي يبقى رطبًا من الداخل دون لمعان أو برك ماء على وجهه. أما الطوب الهندسي الكثيف أو البلوك الخرساني المبلل فلا يحتاج إلى ترطيب يُذكر؛ لأن نقعه بالماء يجعل القطع تنزلق جانبًا فوق مونة مائية كالصابون على الزجاج. بينما تتطلب البلوكات الخلوية عادةً مواد تأسيس أو لواصق رقيقة معتمدة من المصنّع بدل النقع الغزير."
+    },
+    {
+      "type": "text",
+      "heading": "رصد وحدات البناء المتشققة أو التالفة أو المتملّحة",
+      "body": "افحص التوريدات بعناية على مستوى الأرض قبل تكديسها قرب منطقة العمل. استبعد البلوك الذي تظهر عليه شقوق مائلة أو حواف داخلية مفتتة أو وجوه رملية هشة تُخدش بسهولة بالأظفر أو أغلفة مكسورة؛ لأن الوحدات المعيبة تُضعف البناء وتسمح بظهور تشققات وتسربات في القصارة لاحقًا.\n\nراقب أيضًا علامات التزهّر الملحي: بلورات بيضاء طباشيرية تظهر فوق الطوب أو البلوك الجاف نتيجة انتقال الأملاح الذائبة مع تبخر الرطوبة للخارج. ويمكن تنظيف الغبار الخفيف بفرشاة نايلون خشنة بعد جفاف الجدار، لكن الطوب المتقشر الذي يحمل قشورًا ملحية بيضاء داخل شقوقه يجب إبعاده عن الجدران الخارجية المكشوفة."
+    },
+    {
+      "type": "warning",
+      "body": "ارفع البلوك الخرساني بثني الركبتين وإبقاء الظهر مستقيمًا مع قفازات جافة متينة، وتجنّب تكديسه عاليًا فوق مستوى الصدر خشية انهياره على القدمين. احمِ الوحدات الجافة بغطاء من المطر قبل البناء، ولا تُدخل أبدًا بلوكًا متشققًا داخل الأركان الحاملة أو مساند الأعتاب."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "اختر الوحدات المصمتة الكثيفة عند مواضع المثبتات الثقيلة أو المداميك السفلية المعرّضة للرذاذ.",
+        "رطّب الطوب الطيني الجاف جدًا برفق بحيث يصبح باردًا رطبًا دون قطرات ماء جارية.",
+        "اعزل البلوك المتشقق أو المتفتت أو المتملّح بشدة قبل تقريب المونة إلى لوح العمل.",
+        "خزّن رصّات البلوك على أرض مستوية ثابتة ومغطاة بارتفاع آمن ضد المطر."
+      ],
+      "bad": [
+        "وضع طوب طيني جاف ومغبر مباشرة فوق مونة متماسكة تحت رياح الصيف الحارة.",
+        "نقع بلوك خرساني كثيف قليل الامتصاص في أحواض ماء حتى تنزلق المونة تحته.",
+        "إدخال قطع مفرغة مكسورة في زوايا الجدار فقط لإنهاء كمية الطلبية.",
+        "تركيب خوابير بلاستيكية عادية داخل بلوك خلوي طري مع توقع حمل أوزان ثقيلة."
+      ]
+    },
+    {
+      "type": "steps",
+      "heading": "فحص سريع للتوريدات قبل قبول البلوك أو الطوب",
+      "items": [
+        "تأكّد من استقرار الرصّات وجفافها واستوائها دون تكسر الحواف السفلية تحت الثقل.",
+        "التقط عينات مرتديًا القفازات لفحص نظافة الزوايا وتجانس المقاس وصلابة الحواف.",
+        "اطرق طوبتين طينيتين برفق معًا: فالصوت الرنّان الواضح يدل على حرق سليم بخلاف الصوت المكتوم.",
+        "اختبر الامتصاص برش قطرات ماء نظيفة؛ فتشربها السريع يشير إلى حاجة لترطيب خفيف قبل البناء."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "عرض نهاري واضح جنبًا إلى جنب في فناء مبلط جاف لأربع وحدات بناء متباعدة بانتظام: بلوك خرساني مفرغ رمادي، بلوك خرساني مصمت رمادي، بلوك خلوي أبيض فاتح، وطوبة طينية حمراء محروقة دون أشخاص.",
+            "alt": "بلوك مفرغ ومصمت وخلوي وطوبة طينية محروقة موضوعة جنبًا إلى جنب."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "مطابقة مسامية وحدة البناء مع التجهيز المسبق قبل الرص",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "unit", "label": "فحص نوع البلوك أو الطوب", "kind": "source" },
+          { "id": "suction", "label": "اختبار قطرات الماء", "kind": "control" },
+          { "id": "prep", "label": "ترطيب الطين الجاف فقط", "kind": "part" },
+          { "id": "bond", "label": "تميه متوازن للمونة", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "unit", "to": "suction", "kind": "water" },
+          { "from": "suction", "to": "prep", "kind": "water" },
+          { "from": "prep", "to": "bond", "kind": "mechanical" }
+        ],
+        "notes": {
+          "suction": "الطوب الطيني الجاف يسحب ماء المونة بسرعة إن لم يُرطّب.",
+          "prep": "دون لمعان أو ماء جارٍ على الوجه—يكفي ترطيب معتدل للداخل."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "تزهّر ملحي أبيض يظهر على وجه جدار طوب خارجي",
+      "picture": {
+        "brief": "لقطة نهارية قريبة لجدار حديقة خارجي من الطوب الطيني البني المحمر تظهر فيه خطوط تزهّر ملحي أبيض طباشيري عبر عدة فواصل مونة وأوجه طوب متآكلة دون أشخاص.",
+        "alt": "جدار طوب خارجي تظهر عليه بقع تزهّر ملحي أبيض طباشيري."
+      },
+      "caption": "تكشف البقع البيضاء الطباشيرية خروج الأملاح الذائبة إلى السطح أثناء تبخر الرطوبة المحبوسة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "درجة الامتصاص",
+          "original": "Unit water suction",
+          "meaning": "السرعة التي يسحب بها الطوب أو البلوك الجاف ماء الخلط من طبقة المونة الطازجة."
+        },
+        {
+          "term": "البلوك الخلوي",
+          "original": "Autoclaved aerated concrete (AAC)",
+          "meaning": "بلوك خرساني خفيف مسامي مليء بفقاعات هوائية دقيقة يمنح عزلًا حراريًا ويسهل قصه يدويًا."
+        },
+        {
+          "term": "التزهّر الملحي",
+          "original": "Efflorescence",
+          "meaning": "رواسب بلورية بيضاء طباشيرية تبقى على وجه البناء الجاف بعد تبخر الرطوبة المحملة بالأملاح."
+        },
+        {
+          "term": "قشرة البلوك وأعصابه",
+          "original": "Block shell and web",
+          "meaning": "الجدران الخارجية والقواطع الداخلية للبلوك المفرغ التي تنقل الحمل للأسفل بين التجاويف."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "البلوك المفرغ أخف وزنًا، والمصمت أقوى للمثبتات، والخلوي عازل للحرارة، والطوب والحجر الكثيفان أشد مقاومة للتآكل.",
+    "يسحب الطوب الطيني الجاف جدًا ماء التميه من المونة الطازجة فيضعف الالتصاق ويترك فواصل هشة.",
+    "رطّب الوحدات شديدة الامتصاص برفق دون برك مائية، وأبقِ الوحدات الكثيفة جافة كي لا تنزلق.",
+    "استبعد البلوك المشقق الجدران أو المتفتت أو المتقشر بالأملاح قبل البدء بأعمال البناء."
+  ],
+  "exercise": {
+    "title": "تحديد أنواع وحدات البناء وفحص الامتصاص في الخارج",
+    "steps": [
+      "عاين جدارين من البناء يمكن الوصول إليهما حول منزلك أو فناءك (مثل سور بلوك أو درجة طوب أو وزرة حجر).",
+      "صنّف كل مادة ظاهرة إلى بلوك مفرغ أو مصمت أو خلوي أو طوب طيني أو حجر طبيعي وفق اللون والملمس.",
+      "ضع قطرات قليلة من الماء النظيف بلطف فوق طوبة فائضة جافة أو حجر رصف خارجي ولاحظ سرعة تشرب السطح أو تكوّر القطرات.",
+      "دوّن إن ظهرت أي بقع تزهّر ملحي بيضاء أو حواف متكسرة أو زوايا متشققة قرب مناطق الرذاذ السفلية."
+    ],
+    "doneWhen": "صنّفت مادتَي بناء واقعيتين ولاحظت سرعة امتصاصهما للماء وحالتهما الظاهرة.",
+    "safety": [
+      "اترك وحدات الجدار القائمة دون تحريك، وافحص الطوب الفائض على مستوى الأرض مع ارتداء القفازات.",
+      "أبعد أصابعك عن الحواف الحادة المكسورة في البلوك التالف أو حجارة الحديقة.",
+      "اغسل الغبار عن يديك وأبعد الأطفال عن أكوام البلوك الاحتياطي الثقيلة."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يرطّب البنّاء الطوب الطيني شديد الجفاف برفق قبل وضعه فوق المونة الطازجة؟",
+      "options": [
+        "لإزالة الغبار السائب عن الوجه قبل أن تُضغط الطوبة على المونة",
+        "لتنتفخ الطوبة قليلًا وتنغلق شقوق الحرق الدقيقة قبل الرص",
+        "لإيقاف سحب الطوب المسامي لماء التميه اللازم من طبقة المونة",
+        "ليمدّ الطوب الرطب المونة المتماسكة بالماء الناقص في الخلطة"
+      ],
+      "answer": 2,
+      "explanation": "يمتص الطوب الجاف الرطوبة من المونة مباشرة، مما يُضعف التميه ويُفقد الفاصل قوة تماسكه."
+    },
+    {
+      "id": "q2",
+      "question": "ماذا يحدث عند نقع طوب كثيف قليل الامتصاص أو بلوك خرساني في الماء قبل البناء مباشرة؟",
+      "options": [
+        "يُطيل الماء المخزون مدة معالجة المونة فيصبح الفاصل أقوى من المعتاد",
+        "تنزلق الوحدات وتطفو جانبًا فوق المونة المائية بدل الثبات المحكم",
+        "تسحب الوحدات ماء المونة بسرعة أكبر فتتماسك الطبقة قبل أوانها",
+        "تنتفخ الوحدات وهي رطبة فتنغلق الفواصل بإحكام عندما يجف الجدار"
+      ],
+      "answer": 1,
+      "explanation": "الوحدات الكثيفة لا تشرب الماء بسرعة فيغلفها غشاء زلق يمنع تماسك المونة وثبات الطوب في موضعه."
+    },
+    {
+      "id": "q3",
+      "question": "أي وحدة بناء أخف حملًا وتوفر عزلًا حراريًا جيدًا لكنها تحتاج إلى مثبتات جدران خاصة؟",
+      "options": [
+        "بلوك الخرسانة الخلوي المملوء بفقاعات هوائية دقيقة متوزعة",
+        "البلوك الخرساني المفرغ ذو التجاويف المفتوحة التي تخفف وزنه",
+        "الطوب الطيني المحروق الذي يسهل حمل كل قطعة منه لصغر حجمها",
+        "قطع حجر الجير الملبّس المقصوصة رقيقة لتكسية الجدران الخارجية"
+      ],
+      "answer": 0,
+      "explanation": "يعزل البلوك الخلوي جيدًا ويخفّف الوزن لكن بنيته الخلوية الطرية تشترط مثبتات مصممة له تحديدًا."
+    },
+    {
+      "id": "q4",
+      "question": "ما السبب المعتاد لظهور خطوط بيضاء طباشيرية (التزهّر الملحي) فوق جدار طوب خارجي؟",
+      "options": [
+        "بقايا غبار الإسمنت من أعمال البناء تبيضّ بعد أول مطر",
+        "أملاح ذائبة تخرج نحو الوجه الخارجي مع تبخّر الرطوبة الداخلية",
+        "عفن أبيض يتغذى على المونة الرطبة حيث يبقى الجدار في الظل",
+        "شمس قوية تُبهت لون الطين في وجوه الطوب مع مرور الوقت"
+      ],
+      "answer": 1,
+      "explanation": "مع تبخّر الرطوبة المحبوسة عبر الوجه الخارجي تتبلور الأملاح الذائبة وتظهر كبقع بيضاء طباشيرية."
+    },
+    {
+      "id": "q5",
+      "question": "على ماذا يدل صدور صوت مكتوم باهت بدل رنين واضح عند طرق طوبتين طينيتين برفق؟",
+      "options": [
+        "قد يشير إلى شقوق حرق خفية أو بنية داخلية ضعيفة داخل الطوبة",
+        "الطوبة أكثر كثافة من الداخل وهي الأنسب للمداميك السفلية",
+        "حُرقت الطوبة مدة أطول من المعتاد فصارت أصلب من غيرها",
+        "الطوبة قليلة الامتصاص ويمكن رصّها دون أي ترطيب مسبق"
+      ],
+      "answer": 0,
+      "explanation": "تُصدر الطوبة السليمة المحروقة جيدًا رنينًا واضحًا، بينما تكتم الشقوق الدقيقة أو ضعف الحرق صوتها."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.en.json b/projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.en.json
new file mode 100644
index 00000000..6ccb2a70
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-blocks-bricks-types.en.json
@@ -0,0 +1,201 @@
+{
+  "minutes": 15,
+  "recap": "In earlier lessons you saw how cement, sharp sand, and clean water combine into mortar instead of gravel-heavy concrete. You also learned why wall mixes and pre-bagged labels must match the exact indoor, wet, or outdoor surface.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "A block is not just a grey rectangle—hollow blocks, solid blocks, aerated blocks, clay bricks, and facing stone behave very differently around water, heat, and mortar. Laying bone-dry clay brick straight onto wet mortar or picking brittle salt-damaged units ruins bond strength before the wall even finishes curing. Knowing how each unit looks, drinks water, and carries weight keeps repairs reliable.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Comparing concrete blocks, aerated blocks, clay bricks, and facing stone",
+      "body": "Hollow concrete blocks contain open interior cores that trim lifting weight, leave space for approved reinforcement or insulation, and reduce material cost—common across interior partitions and perimeter garden walls. Solid concrete blocks carry dense mass with no hollow cores, preferred beneath heavy fixtures, lower damp-resistant courses, and jamb corners where fixings need solid grip.\n\nAerated lightweight blocks—often white or pale grey and filled with tiny sealed air bubbles—insulate well against heat and slice cleanly with special hand saws, though ordinary nails slip loose easily unless rated anchors are chosen. Fired clay bricks carry high density, warm terracotta or buff tones, and crisp rectangular faces suited to garden edging, barbecues, and visible facades. Dressed natural limestone or basalt facing stone brings rich outdoor durability and low wear, though dense irregular backs require matching mortar and experienced support to keep faces true."
+    },
+    {
+      "type": "text",
+      "heading": "How porosity and moisture suction affect dampening before laying",
+      "body": "Every masonry unit absorbs water out of fresh mortar at a different rate—known as suction. Dry clay bricks and porous aerated blocks drink mixing water instantly like a dry sponge. As soon as water leaves the mortar bed, cement hydration stops prematurely at the seam, leaving a dusty weak skin where bricks tap loose effortlessly days later.\n\nTo balance suction, experienced masons lightly dampen very thirsty clay bricks with clean water ahead of laying so cores stay slightly moist while outer faces lose shiny surface puddles. Dense engineering bricks, glazed units, and wet concrete blocks need little or no dampening; soaking them causes bricks to skate sideways across watery mortar like soap on glass. Aerated blocks normally require manufacturer-approved primers or thin-bed adhesives rather than heavy soaking."
+    },
+    {
+      "type": "text",
+      "heading": "Spotting cracked, damaged, or salt-stained masonry units",
+      "body": "Inspect deliveries carefully at ground level before stacking units near the work zone. Reject blocks with diagonal body cracks, crumbled corner webs, soft sandy faces that scratch deep with a fingernail, or broken hollow shells—defective units compromise strength and invite leaking plaster seams later.\n\nWatch also for efflorescence: powdery white crystal blooms across dried bricks or blocks caused by soluble salts migrating outward with evaporating moisture. Light dry dust brushes away gently with a stiff nylon bristle brush once walls stay dry, yet heavily flaking spalled bricks showing white salt crusts inside fresh cracks should stay out of exposed exterior walls."
+    },
+    {
+      "type": "warning",
+      "body": "Lift concrete blocks with steady bent knees, a straight back, and clean dry gloves—stacking heavy blocks high overhead risks sudden tipping onto feet. Keep dry units covered against rain before laying, and never install cracked blocks into supporting corners or lintel bearings."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Pick solid dense units where heavy wall anchors or lower splash resistance matter most.",
+        "Dampen overly thirsty clay bricks lightly so faces feel cool without dripping surface puddles.",
+        "Set aside cracked, crumbly, or deeply salt-damaged blocks before bringing mortar onto the board.",
+        "Store stacked block deliveries neatly low on flat firm ground wrapped loosely against rain."
+      ],
+      "bad": [
+        "Laying bone-dry dusty clay bricks straight into stiff mortar under hot summer wind.",
+        "Soaking dense low-absorption blocks in water tubs until mortar slides freely underneath.",
+        "Using hollow fragile broken shells inside wall corners to finish a delivery pallet cheaply.",
+        "Driving ordinary plastic wood plugs into soft aerated blocks expecting strong heavy grip."
+      ]
+    },
+    {
+      "type": "steps",
+      "heading": "Quick delivery inspection before accepting blocks or bricks",
+      "items": [
+        "Check overall delivery stacks sit flat, stable, and dry with no crushed bottom corners.",
+        "Pick up sample units wearing gloves to check clean square edges, uniform size, and firm sharp corners.",
+        "Tap two clay bricks lightly together: sound fired brick gives a clear ring rather than a dull thud.",
+        "Test suction gently by sprinkling clean water droplets—fast soaking indicates controlled dampening ahead of laying."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "Clear daylight side-by-side display on a dry paved yard showing four distinct masonry units spaced evenly: a grey hollow concrete block, a grey solid concrete block, a pale white aerated block, and a warm red fired clay brick, no people.",
+            "alt": "Hollow block, solid block, aerated block, and fired clay brick placed side by side."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Matching masonry unit porosity to pre-laying preparation",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "unit", "label": "Inspect brick or block type", "kind": "source" },
+          { "id": "suction", "label": "Sprinkle water test drop", "kind": "control" },
+          { "id": "prep", "label": "Dampen thirsty clay only", "kind": "part" },
+          { "id": "bond", "label": "Balanced mortar hydration", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "unit", "to": "suction", "kind": "water" },
+          { "from": "suction", "to": "prep", "kind": "water" },
+          { "from": "prep", "to": "bond", "kind": "mechanical" }
+        ],
+        "notes": {
+          "suction": "Dry clay bricks pull water from mortar too fast if unmoistened.",
+          "prep": "No shiny surface puddle—units should be cool and damp inside."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "White salt efflorescence staining an exposed exterior brick face",
+      "picture": {
+        "brief": "Close daylight view of an outdoor red-brown clay brick garden wall displaying chalky white salt efflorescence streaks across several weathered mortar joints and brick faces, no people.",
+        "alt": "Exterior brick wall showing powdery white salt efflorescence across weathered faces."
+      },
+      "caption": "White powdery blooms mark escaping dissolved salts carried outward as trapped moisture dries."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Suction",
+          "original": "Unit water suction",
+          "meaning": "The speed at which a dry brick or block draws mixing water out of freshly spread mortar."
+        },
+        {
+          "term": "Aerated block",
+          "original": "Autoclaved aerated concrete (AAC)",
+          "meaning": "A lightweight porous concrete block packed with tiny air cells for thermal insulation and easy hand cutting."
+        },
+        {
+          "term": "Efflorescence",
+          "original": "Efflorescence",
+          "meaning": "Chalky white crystalline salt deposits left behind on dry masonry faces as dissolved moisture evaporates."
+        },
+        {
+          "term": "Shell and web",
+          "original": "Block shell and web",
+          "meaning": "The outer walls and internal cross-ribs of a hollow block that carry downward load between open cores."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Hollow blocks save weight, solid blocks support heavy fixings, aerated blocks insulate, and dense clay or stone resists wear.",
+    "Bone-dry thirsty clay bricks steal hydration water from fresh mortar, producing weak dusty joints.",
+    "Dampen overly absorbent units slightly without leaving puddles; keep dense units dry so they do not skate on mortar.",
+    "Reject cracked webs, soft crumbly faces, and heavily salt-flaking bricks before construction starts."
+  ],
+  "exercise": {
+    "title": "Identify masonry unit types and check porosity outdoors",
+    "steps": [
+      "Look at two accessible masonry walls around your home or yard (for example a concrete block garden fence, brick step, or stone cladding plinth).",
+      "Classify each visible material as hollow concrete block, solid block, aerated block, clay brick, or natural facing stone based on colour and face texture.",
+      "Place a few clean drops of water gently on a dry spare brick or stone edging piece outdoors and watch how quickly the surface darkens or beads.",
+      "Note whether any white powdery salt streaks, chipped edges, or cracked corners appear near lower splash zones."
+    ],
+    "doneWhen": "You have classified two real masonry materials and observed their surface water suction and condition.",
+    "safety": [
+      "Leave wall units untouched and inspect spare loose bricks safely at ground level while wearing gloves.",
+      "Keep fingers out of sharp jagged edges on broken blocks or garden stone slabs.",
+      "Wash dust off hands and keep children away from heavy stacked spare masonry."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why does a mason lightly dampen very dry clay bricks before pressing them into fresh mortar?",
+      "options": [
+        "So the loose surface dust is rinsed off before mortar presses onto the face",
+        "So the bricks swell a little and close any fine firing cracks before laying",
+        "So porous bricks stop stealing hydration water out of the mortar bed",
+        "So the wet bricks add the water that a stiff mortar mix is missing"
+      ],
+      "answer": 2,
+      "explanation": "Dry absorbent bricks pull moisture straight out of fresh mortar, starving cement hydration and weakening bond grip."
+    },
+    {
+      "id": "q2",
+      "question": "What happens if dense low-absorption bricks or concrete blocks are soaked in water right before laying?",
+      "options": [
+        "The stored water keeps the mortar curing longer, so the joint ends up stronger",
+        "Units float and skate sideways on watery mortar instead of gripping firmly",
+        "The units pull water from the bed faster, so the mortar stiffens too early",
+        "The units swell while wet, so the joints close up tightly as the wall dries"
+      ],
+      "answer": 1,
+      "explanation": "Dense units barely drink water, so soaking coats them in a slippery film that stops mortar from stiffening cleanly in place."
+    },
+    {
+      "id": "q3",
+      "question": "Which masonry unit is lightest to handle and provides good thermal insulation, yet needs special wall anchors?",
+      "options": [
+        "Autoclaved aerated concrete blocks packed with tiny air cells",
+        "Hollow concrete blocks with open cores that trim the lifting weight",
+        "Fired clay bricks whose small size makes each one easy to lift",
+        "Dressed limestone facing pieces cut thin to clad outside walls"
+      ],
+      "answer": 0,
+      "explanation": "Aerated blocks insulate well and trim weight, yet their soft cellular body requires anchors designed specifically for AAC."
+    },
+    {
+      "id": "q4",
+      "question": "What usually causes chalky white powdery streaks (efflorescence) to appear on an exterior brick wall?",
+      "options": [
+        "Leftover cement dust from laying that turns white after the first rain",
+        "Dissolved salts moving outward with drying moisture from inside",
+        "White mould feeding on the damp mortar where the wall stays in shade",
+        "Strong sun slowly bleaching the clay colour out of the brick faces"
+      ],
+      "answer": 1,
+      "explanation": "As trapped moisture evaporates through exterior faces, soluble salts carried by water crystallise as white surface blooms."
+    },
+    {
+      "id": "q5",
+      "question": "What does a dull flat thud instead of a clear ring often suggest when tapping two fired clay bricks together?",
+      "options": [
+        "The clay unit may contain hidden firing cracks or soft weak structure",
+        "The brick is extra dense inside and suits the lowest courses best",
+        "The brick was fired for longer than usual, so it is harder than most",
+        "The brick has low suction and can be laid without any dampening"
+      ],
+      "answer": 0,
+      "explanation": "Sound well-fired clay bricks ring sharply when tapped together, whereas hairline cracks or poor firing dull the sound."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.ar.json
new file mode 100644
index 00000000..0e933979
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.ar.json
@@ -0,0 +1,201 @@
+{
+  "minutes": 15,
+  "recap": "في الدروس السابقة تعلّمت لماذا يحرق الإسمنت الرطب الجلد وكيف تحميك كمامات الغبار المحكمة ودلو الشطف النظيف أثناء الخلط. كما تعرّفت إلى الموالج والمحارات والأحواض والدلاء المناسبة للخلطات المنزلية الصغيرة.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "تبدأ الخرسانة القوية والقصارة الناعمة المتينة من مكونات بسيطة: مسحوق رمادي ورمل وحصى وماء صافٍ نظيف. غير أن استبدال الرمل الخشن المغسول برمل طيني ناعم أو زيادة الماء لتسهيل التحريك أو استخدام ماء مالح قد يُفسد المتانة دون أن تلاحظ. إليك الدور الحقيقي لكل مكون خام داخل الخلطة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "كيف يتفاعل الإسمنت البورتلاندي مع الماء النظيف لربط الحبيبات",
+      "body": "الإسمنت البورتلاندي العادي ليس مجرد طين رمادي يجف بالتبخر. فعندما يلتقي الماء النظيف بمسحوق الإسمنت الناعم يبدأ فورًا تفاعل كيميائي يُسمّى التميه، ينتج بلورات مجهرية متشابكة تمسك بإحكام حول كل حبة رمل وحصوة. لذلك يستطيع الإسمنت الرطب التصلب حتى تحت الماء داخل القواعد المغمورة أو أكواع الصرف—ولهذا أيضًا يوقف الجفاف المبكر نمو المتانة مبكرًا.\n\nخزّن أكياس الإسمنت غير المفتوحة جافة ومرفوعة فوق طبليات خشبية داخل مكان مغطى بعيدًا عن الجدران الباردة ورطوبة الأرضيات. فالهواء الرطب وحده يحوّل المسحوق الطازج إلى كتل حجرية قاسية ترفض التفاعل بشكل سليم. وأي كيس يحتوي كتلًا لا تتفتت بين الأصابع بسهولة يكون قد فسد ولا يصلح لأي عمل حامل للأحمال."
+    },
+    {
+      "type": "text",
+      "heading": "التمييز بين رمل القصارة الناعم ورمل البناء الخشن والحصمة المكسرة",
+      "body": "يشكّل الرمل والحصى الهيكل الخامل القوي للخلطة بينما تعمل عجينة الإسمنت كغراء يغلف كل سطح. يكشف فرك قليل من الرمل بين أصابع القفاز نوعه بسرعة: فرمل القصارة الناعم يبدو لطيفًا ومسحوقيًا فتسري الطبقات الرقيقة بنعومة بلا خطوط خدش عميقة. أما رمل البناء أو الخرسانة الخشن فحبيباته زاوية خشنة تتداخل معًا بإحكام لمونة متينة وطبقات تسوية.\n\nوتتكون الحصمة الخشنة من حجر جيري أو بازلت مكسّر زاوٍ نظيف أو بحص مغسول صلب يمنح الخرسانة حجمًا ومتانة ويحد من تشققات الانكماش في الصبات السميكة. أما ناتج الكسارة المليء بالطين الناعم فقد يبدو أوفر عند الشراء، لكن الطين يغلف الحصى كطبقة صابونية زلقة تمنع التصاق بلورات الإسمنت. تجنّب أي رمل يترك بقعًا بنية طينية على قفاز رطب أو يحمل رائحة ملح."
+    },
+    {
+      "type": "text",
+      "heading": "لماذا يُفسد الماء المالح والطين والماء الزائد متانة الخلطة",
+      "body": "اخلط دائمًا منتجات البناء بماء عذب نظيف صالح للشرب خالٍ من الزيوت والصابون والطين والطحالب والأملاح الذائبة. فالماء المالح يدخل أيونات الكلوريد التي تسرّع صدأ أي حديد تسليح مدفون، وتسبّب ظهور بلورات ملحية بيضاء طباشيرية فوق الجدران بعد جفافها.\n\nوأكثر أخطاء المبتدئين شيوعًا في الطقس الدافئ هو صب ماء إضافي داخل خلطة متماسكة فقط لتسهيل العمل بالمالج. لا يحتاج الإسمنت سوى قدر الماء الكافي للتشغيل وإتمام التميه، وأي ماء زائد يتبخر لاحقًا تاركًا مسام مجهرية تشبه الإسفنج داخل البلاطة. كما تنكمش الخلطة السائلة بشدة وتفرز طبقة غبارية ضعيفة فوق الوجه وتتشقق مبكرًا في الشمس وتتآكل تحت الأقدام. التزم بتعليمات الكيس أو مواصفات المهندس لضبط القوام."
+    },
+    {
+      "type": "warning",
+      "body": "ارتدِ قفازات مقاومة للماء وكمامة غبار محكمة عند فحص الرمل الجاف ومسحوق الإسمنت أو التعامل معهما. ولا تستخدم أبدًا ماء الآبار المالح أو ماء الغسيل بالصابون أو مياه البرك الموحلة في الخلطات الإسمنتية، ولا تعتمد على أكياس إسمنت متكتلة لأي بلاطة أو عتب أو جدار حامل."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "خزّن أكياس الإسمنت الجافة مرفوعة عن الأرض الخرسانية وتحت غطاء بعيد عن الجدران الرطبة.",
+        "استخدم رملًا مغسولًا حادًا وحصمة نظيفة خالية من الطين والأوراق والشوائب.",
+        "اخلط بالماء العذب النظيف وحده وفق القوام المحدد على بطاقة الكيس.",
+        "حافظ على بقاء الرطوبة بعد الصب ليواصل التفاعل الكيميائي تقدّمه بثبات."
+      ],
+      "bad": [
+        "إضافة دلاء ماء زائدة أثناء الصب فقط لتسهيل انزلاق الخرسانة بسرعة.",
+        "استخدام رمل ممزوج بتربة طينية لأنه موجود بجانب جدار الحديقة.",
+        "فتح أكياس إسمنت متكتلة بالرطوبة على أمل تفتيت الكتل القاسية أثناء الخلط.",
+        "خلط البلاطات الخارجية بماء آبار مالح أو ماء متبقٍ فيه رغوة صابون."
+      ]
+    },
+    {
+      "type": "steps",
+      "heading": "فحص بصري وملمسي سريع للرمل قبل الخلط",
+      "items": [
+        "ارتدِ قفازات مطاطية جافة وافحص كومة الرمل لرصد الأوراق والأغصان والبلاستيك أو كتل الطين البنية.",
+        "افرك كمية جافة قليلة بين أصابع القفاز: الملمس الناعم يناسب التشطيب الرقيق والخشن يناسب المونة أو الخرسانة.",
+        "تحقق إن كان الرمل يترك تعكّرًا طينيًا بنيًا واضحًا عند رجّه بلطف داخل عبوة شفافة من ماء عذب.",
+        "ارفض الرمل المالح أو ذو الرائحة أو المشبع بالطين واستبدله برمل مغسول معبّأ من مورد موثوق."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "مقارنة علوية نهارية لثلاث أكوام صغيرة نظيفة متباعدة فوق لوح خشبي فاتح: رمل قصارة ناعم فاتح، رمل بناء ذهبي خشن حاد، وحصمة رمادية مكسّرة نظيفة بجانب كومة صغيرة من مسحوق الإسمنت الرمادي دون أشخاص.",
+            "alt": "رمل قصارة ناعم ورمل بناء خشن وحصمة مكسّرة ومسحوق إسمنت رمادي جنبًا إلى جنب."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "كيف تتكامل المكونات النظيفة داخل خرسانة متينة",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "binder", "label": "إسمنت طازج وماء نظيف", "kind": "source" },
+          { "id": "paste", "label": "عجينة بلورات التميه", "kind": "control" },
+          { "id": "skeleton", "label": "رمل حاد وحصمة نظيفة", "kind": "part" },
+          { "id": "solid", "label": "كتلة كثيفة قليلة الانكماش", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "binder", "to": "paste", "kind": "water" },
+          { "from": "paste", "to": "skeleton", "kind": "mechanical" },
+          { "from": "skeleton", "to": "solid", "kind": "mechanical" }
+        ],
+        "notes": {
+          "paste": "يتصلب الإسمنت كيميائيًا ولا يجف بمجرد التبخر مثل الدهان.",
+          "skeleton": "الحبيبات الزاوية النظيفة تتشابك وتحد من التشقق."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "أكياس إسمنت جافة مرفوعة فوق طبليات خشبية",
+      "picture": {
+        "brief": "لقطة داخلية نهارية متوسطة لأكياس ورقية مغلقة وجافة من الإسمنت مرصوصة باستواء فوق ألواح خشبية مرفوعة بعيدًا عن الجدران الخرسانية في مخزن جاف ونظيف دون أشخاص.",
+        "alt": "أكياس إسمنت ورقية مغلقة مخزّنة جافة فوق ألواح خشبية مرفوعة عن الأرض."
+      },
+      "caption": "رفع الأكياس عن الأرض الرطبة وإبعادها عن الجدران الباردة يمنع تكتّل المسحوق بفعل الرطوبة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "التميه",
+          "original": "Cement hydration",
+          "meaning": "التفاعل الكيميائي بين مسحوق الإسمنت البورتلاندي والماء النظيف الذي يحوّل الرمل والحصى إلى كتلة صخرية متماسكة."
+        },
+        {
+          "term": "الحصمة الخشنة",
+          "original": "Coarse aggregate",
+          "meaning": "الحجر المكسّر النظيف أو البحص المغسول الصلب الذي يمنح الخرسانة متانة للضغط ويقلّل الانكماش."
+        },
+        {
+          "term": "الرمل الخشن الحاد",
+          "original": "Sharp / coarse sand",
+          "meaning": "رمل مغسول ذو حبيبات زاوية خشنة تتداخل بإحكام لصنع الخرسانة وطبقات التسوية والمونة القوية."
+        },
+        {
+          "term": "الغشاء الطباشيري الضعيف",
+          "original": "Surface laitance",
+          "meaning": "طبقة هشة من الإسمنت الناعم والماء تصعد لسطح الخلطات المائية جدًا ثم تتفتت كالغبار لاحقًا."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "يتصلب الإسمنت البورتلاندي بتفاعل كيميائي مع الماء النظيف يُسمّى التميه وليس بمجرد الجفاف الهوائي.",
+    "خزّن أكياس الإسمنت جافة ومرفوعة؛ وتخلّص من الأكياس التي تكتلت وتحجرت بفعل رطوبة الهواء.",
+    "طابق الرمل الناعم للتشطيبات الرقيقة، والرمل الخشن الحاد للمونة والتسوية، والحصمة النظيفة للخرسانة.",
+    "زيادة الماء أو وجود الطين أو استخدام الماء المالح كل ذلك يُضعف المتانة النهائية ويزيد التشقق."
+  ],
+  "exercise": {
+    "title": "مقارنة عينات تربة وحصى ورمل خارجية بالنظر",
+    "steps": [
+      "جهّز عبوة زجاجية شفافة بماء نظيف وعاين بعض الحصى الخارجي أو بقايا رمل مغسول معبأ متوفرة في المنزل.",
+      "قارن بين الأشكال المكسّرة الزاوية والحجارة الملساء المستديرة ودوّن أيها سيتشابك بإحكام أكبر داخل المونة.",
+      "ضع رشة صغيرة من تراب رملي خارجي داخل العبوة ورجّها برفق ولاحظ هل يبقى التعكر الطيني عالقًا طويلًا.",
+      "اكتب باختصار لماذا يترك الماء الزائد مسام ضعيفة ولماذا تُرفع الأكياس الجافة عن الأرضيات الرطبة."
+    ],
+    "doneWhen": "سجّلت ملاحظات تقارن شكل الحبيبات وتعكّر الطين وقواعد التخزين الجاف لمواد البناء.",
+    "safety": [
+      "تجنّب فتح أكياس الإسمنت الجاف؛ اكتفِ بفحص الحصى ورمل الحديقة مع ارتداء القفازات الواقية.",
+      "اغسل يديك جيدًا بالصابون والماء البارد بعد فحص التربة أو الغبار الخارجي.",
+      "اسكب الماء العكر فوق تربة الحديقة بدل سكبه في مغسلة المطبخ الداخلية."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "ما السبب الحقيقي الذي يحوّل الإسمنت البورتلاندي المخلوط بالماء إلى حجر قاسٍ؟",
+      "options": [
+        "تفاعل كيميائي ينمّي بلورات تربط الحبيبات معًا",
+        "تبخّر ماء الخلط وبقاء المسحوق متراصًا",
+        "وصول الهواء إلى العجينة الرطبة وتجفيفها من السطح إلى الداخل",
+        "ترسّب الرمل والحصى الثقيلين وضغطهما العجينة حتى تصير كتلة صلبة"
+      ],
+      "answer": 0,
+      "explanation": "يتفاعل الإسمنت كيميائيًا مع الماء النظيف فيربط الرمل والحصمة بإحكام حتى دون تعريضه للهواء."
+    },
+    {
+      "id": "q2",
+      "question": "ما الضرر الرئيس طويل المدى الناتج عن إضافة ماء زائد لتسهيل فرد الخرسانة؟",
+      "options": [
+        "تتأخر معالجة الخرسانة وتبقى طرية خلال الأسابيع الأولى فقط",
+        "يتفاعل الماء الزائد مع إسمنت أكثر فتصبح البلاطة قصيفة أكثر من اللازم",
+        "يجف السطح بلون أغمق لكن المتانة لا تتغير",
+        "يترك الماء مسام مجهرية تزيد الانكماش وتُضعف البلاطة"
+      ],
+      "answer": 3,
+      "explanation": "يتبخر الماء الفائض لاحقًا تاركًا خرسانة مسامية ضعيفة عرضة للتغبير والتشقق والتآكل."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا يجب إبعاد الرمل الملوّث بالطين عن خلطات المونة والخرسانة؟",
+      "options": [
+        "لأن الطين يسرّع تماسك الخلطة فلا يكفي الوقت لفردها",
+        "لأن الطين يصبغ الوجه النهائي بالبني مع بقاء المتانة كما هي",
+        "لأن الطين يغلف الحبيبات بطبقة تمنع تماسك الإسمنت بقوة",
+        "لأن الطين يمنع ماء الخلط من الوصول إلى الإسمنت فيبقى جافًا"
+      ],
+      "answer": 2,
+      "explanation": "تفصل أغلفة الطين اللزجة بين عجينة الإسمنت والحصمة كما ترفع احتمالية تشققات الانكماش."
+    },
+    {
+      "id": "q4",
+      "question": "تفحص كيس إسمنت ورقيًا قديمًا قبل العمل. ما الذي يدل على أنه تلف؟",
+      "options": [
+        "ترسّب المسحوق ويبدو متراصًا إلى أن يُقلب الكيس على جنبه",
+        "فيه كتل حجرية قاسية لا تتفتت بين أصابع القفاز",
+        "يبدو لون المسحوق أفتح من كيس أحدث",
+        "فيه كتل طرية قليلة تعود مسحوقًا عند ضغطها ضغطًا خفيفًا"
+      ],
+      "answer": 1,
+      "explanation": "تبدأ رطوبة الهواء التميه داخل الكيس فتحوّل المسحوق الفعّال إلى تكتلات متصلبة عديمة الفائدة."
+    },
+    {
+      "id": "q5",
+      "question": "أي نوع رمل يناسب فرد طبقة قصارة داخلية ناعمة دون ظهور خطوط خدش خشنة؟",
+      "options": [
+        "رمل بناء خشن حاد لأن حبيباته تتشابك معًا بإحكام",
+        "رمل قصارة ناعم مغسول ونظيف ذو ملمس لطيف",
+        "رمل ناعم غير مغسول لأن الطين الذي فيه يسهّل الفرد",
+        "رمل شاطئ ناعم لأن الأمواج غسلته وجعلته أملس"
+      ],
+      "answer": 1,
+      "explanation": "يُملّس رمل القصارة الناعم بنظافة تحت المحارة بينما تفسد الحصى أو الأملاح التشطيبات الرقيقة."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.en.json b/projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.en.json
new file mode 100644
index 00000000..3ac40097
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-cement-sand-aggregate.en.json
@@ -0,0 +1,201 @@
+{
+  "minutes": 15,
+  "recap": "In earlier lessons you learned why wet cement burns skin and how fitted dust respirators and rinse buckets protect you during mixing. You also saw which trowels, floats, tubs, and buckets suit small home masonry batches.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "Strong concrete and smooth durable plaster start from humble ingredients: grey powder, sand, stone, and plain clean water. Yet swapping soft dusty fill sand for sharp washed sand, adding extra water simply to make stirring easier, or mixing near salty puddle water can quietly ruin its strength. Here is what each raw ingredient actually does inside the mix.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "How Portland cement reacts with clean water to bind particles",
+      "body": "Ordinary Portland cement is not merely dried grey mud that hardens by evaporation. When clean water meets fine cement powder, a chemical reaction called hydration starts immediately, growing microscopic interlocking crystals that lock tightly around every grain of sand and stone. That is why wet cement can even harden underwater inside flooded footings or drain traps—and why premature drying stops strength growth early.\n\nKeep unopened cement sacks stored dry on raised wooden pallets indoors or under waterproof sheeting away from damp walls and floor moisture. Even humid air turns fresh grey powder into hard stony lumps that refuse to hydrate properly. Any bag filled with rocks that do not crumble between gloved fingers has already spoiled and belongs out of structural or load-bearing mixes."
+    },
+    {
+      "type": "text",
+      "heading": "Telling apart fine plastering sand, sharp masonry sand, and crushed aggregate",
+      "body": "Sand and stone act as the strong inert skeleton of a mix while cement paste acts as the glue coating every surface. Rubbing a pinch between dry gloved fingers reveals the grade quickly: fine plastering sand feels soft and powdery so thin wall coats float smoothly without deep drag lines. Sharp concreting or masonry sand feels angular and gritty, locking particles together tightly for sturdy mortar beds and floor screeds.\n\nCoarse aggregate consists of clean crushed angular limestone, basalt, or hard washed gravel pebbles that supply bulk strength and limit shrinkage cracking inside thick concrete pours. Rounded dusty quarry waste filled with fine clay looks cheaper on delivery trucks, yet clay coats stones like slick soap so cement crystals fail to grip firmly. Avoid sands that smear brown muddy stains onto a damp glove or smell salty near coastal yards."
+    },
+    {
+      "type": "text",
+      "heading": "Why salty water, clay contamination, and extra water ruin strength",
+      "body": "Always mix masonry products with clean potable-quality fresh water free from oil, soap, mud, algae, or dissolved salts. Brackish or salty water introduces chloride salts that promote rust inside any embedded steel and trigger chalky white salt crystals across finished block walls.\n\nThe most common beginner mistake on warm afternoons is pouring extra water into a stiff batch simply to make trowelling effortless. Cement only needs enough water to stay workable and complete hydration; surplus water evaporates later, leaving microscopic honeycombed pores throughout the slab. A watery soupy mix shrinks sharply, bleeds dusty weak laitance onto the top face, cracks early in sunlight, and wears gritty under foot traffic. Check bag instructions or engineer specifications for the proper workable consistency instead of adding splash after splash."
+    },
+    {
+      "type": "warning",
+      "body": "Wear waterproof gloves and a fitted dust respirator whenever inspecting or handling dry sand and cement powder. Never use salty groundwater, soapy wash water, or dirty clay-laden puddle water in cementitious mixes, and never trust spoiled lumpy cement sacks for any supporting slab, lintel, or masonry wall."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Store dry cement bags lifted off concrete floors under cover away from damp walls.",
+        "Use clean washed angular sand and hard crushed stone free from clay streaks or leaves.",
+        "Mix solely with clean fresh water following the consistency named on the product bag.",
+        "Keep moisture present after placing so chemical hydration continues steadily."
+      ],
+      "bad": [
+        "Adding extra buckets of water mid-pour simply to make stiff concrete slide effortlessly.",
+        "Grabbing muddy topsoil-mixed sand because it sits conveniently beside the garden wall.",
+        "Opening damp clumped cement sacks hoping hard lumps will break apart during stirring.",
+        "Mixing exterior concrete slabs using brackish well water or leftover soapy bucket water."
+      ]
+    },
+    {
+      "type": "steps",
+      "heading": "Quick visual and feel check on sand before mixing",
+      "items": [
+        "Put on dry rubber gloves and inspect the sand pile for leaves, twigs, plastic scraps, or dark brown clay lumps.",
+        "Rub a small dry pinch between gloved fingertips: smooth floury feel suits fine finish coats; sharp grit suits mortar or concrete.",
+        "Check whether the sand leaves muddy brown grease smears when pressed lightly inside a clear jar of clean fresh water.",
+        "Reject heavily salted, foamy, smelly, or clay-clouded sand and source washed bagged sand from a reliable supplier."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "Overhead daylight comparison of three clean small piles spaced on a dry light wooden board: pale fine plastering sand, coarser sharp golden masonry sand, and clean angular grey crushed stone gravel beside a small pile of grey cement powder, no people.",
+            "alt": "Fine plastering sand, sharp masonry sand, coarse crushed stone, and dry cement powder side by side."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "How clean ingredients combine inside strong concrete",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "binder", "label": "Fresh cement and clean water", "kind": "source" },
+          { "id": "paste", "label": "Hydration crystal paste", "kind": "control" },
+          { "id": "skeleton", "label": "Sharp sand and clean stone", "kind": "part" },
+          { "id": "solid", "label": "Dense low-shrinkage matrix", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "binder", "to": "paste", "kind": "water" },
+          { "from": "paste", "to": "skeleton", "kind": "mechanical" },
+          { "from": "skeleton", "to": "solid", "kind": "mechanical" }
+        ],
+        "notes": {
+          "paste": "Cement hardens chemically—it does not simply dry out like paint.",
+          "skeleton": "Clean angular particles lock together and curb cracking."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "Dry cement bags raised off ground on wooden slats",
+      "picture": {
+        "brief": "Medium indoor daylight view of dry unopen paper cement sacks stacked neatly flat on raised wooden slats away from bare concrete block walls in a clean dry storeroom, no people.",
+        "alt": "Sealed paper cement bags stored dry on raised wooden slats away from damp floors and walls."
+      },
+      "caption": "Keeping sacks off damp floors and away from cold walls prevents premature hardening in humid air."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Hydration",
+          "original": "Cement hydration",
+          "meaning": "The chemical reaction between Portland cement powder and clean water that locks sand and stone into hardened rock."
+        },
+        {
+          "term": "Aggregate",
+          "original": "Coarse aggregate",
+          "meaning": "Clean hard crushed stone or washed gravel that supplies compressive bulk strength and limits concrete shrinkage."
+        },
+        {
+          "term": "Sharp sand",
+          "original": "Sharp / coarse sand",
+          "meaning": "Angular, gritty washed sand whose rough grains interlock firmly for sturdy concrete, screeds, and mortar beds."
+        },
+        {
+          "term": "Laitance",
+          "original": "Surface laitance",
+          "meaning": "A weak chalky film of fine cement and water that rises to the top of overly wet mixes and dusts away later."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Portland cement hardens by chemical hydration with clean water—not simple air drying like household paint.",
+    "Store cement sacks raised and dry; discard bags turned hard and lumpy by humid air.",
+    "Match fine smooth sand to finish coats, sharp gritty sand to mortars and screeds, and clean angular stone to concrete.",
+    "Extra mixing water, clay contamination, and salty groundwater all weaken finished strength and cause cracking."
+  ],
+  "exercise": {
+    "title": "Compare outdoor soil, gravel, and sand samples visually",
+    "steps": [
+      "Collect a small clear jar of ordinary clean garden water and inspect dry pebbles, path gravel, or any spare bagged sand already at home.",
+      "Observe angular crushed shapes versus smooth rounded stones and describe which grain shape would interlock more tightly inside mortar.",
+      "Place a tiny pinch of clean outdoor sandy dust into a jar of water, swirl softly, and note whether thick muddy clay stays suspended for a long time.",
+      "Record why extra water would leave weak voids and why dry sacks stay lifted off damp floors."
+    ],
+    "doneWhen": "You have written notes comparing grain shape, clay cloudiness, and dry storage rules for cementitious materials.",
+    "safety": [
+      "Skip handling open dry cement bags; observe gravel and garden sand samples only while wearing protective gloves.",
+      "Wash hands cleanly with soap and cool water after inspecting outdoor soil or dust.",
+      "Dispose of muddy jar water onto garden soil rather than down indoor kitchen sinks."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "What actually causes ordinary Portland cement mixed with water to turn into hard stone?",
+      "options": [
+        "A chemical hydration reaction growing crystals around grains",
+        "The mixing water evaporating and leaving the powder packed tight",
+        "Air reaching the wet paste and drying it from the surface inward",
+        "Heavy sand and stone settling and squeezing the paste into a solid mass"
+      ],
+      "answer": 0,
+      "explanation": "Cement hydrates chemically with clean water, binding sand and aggregate firmly even where air cannot dry the surface."
+    },
+    {
+      "id": "q2",
+      "question": "What is the main long-term harm of adding extra water to make stiff concrete easier to spread?",
+      "options": [
+        "The concrete cures too slowly and stays soft for the first few weeks only",
+        "The extra water reacts with more cement and makes the slab too brittle",
+        "The surface dries darker than the rest, but the strength stays the same",
+        "Extra water leaves microscopic pores, shrinking and weakening the slab"
+      ],
+      "answer": 3,
+      "explanation": "Surplus water evaporates later, leaving weak porous concrete prone to dusting, cracking, and surface wear."
+    },
+    {
+      "id": "q3",
+      "question": "Why should clay-contaminated muddy sand be kept out of mortar and concrete mixes?",
+      "options": [
+        "Clay makes the mix set so fast that it cannot be spread in time",
+        "Clay stains the finished face brown, though the strength is unchanged",
+        "Clay coats sand grains like a film, preventing strong cement grip",
+        "Clay keeps all the mixing water out, so the cement never gets wet"
+      ],
+      "answer": 2,
+      "explanation": "Slick clay layers interrupt bonding between cement paste and aggregate while driving up shrinkage cracking."
+    },
+    {
+      "id": "q4",
+      "question": "You check an old paper bag of cement before a job. What shows that it has spoiled?",
+      "options": [
+        "The powder has settled and feels packed until the bag is rolled over",
+        "It holds hard stony lumps that do not crumble between your gloved fingers",
+        "The powder looks a lighter grey than the powder in a newer bag",
+        "A few soft lumps fall apart into powder at a light squeeze"
+      ],
+      "answer": 1,
+      "explanation": "Air moisture starts hydration inside the sack, turning reactive powder into useless hardened clumps."
+    },
+    {
+      "id": "q5",
+      "question": "Which sand choice is best suited for spreading smooth final interior render coats without coarse drag marks?",
+      "options": [
+        "Sharp gritty masonry sand, because its grains lock together",
+        "Clean washed fine plastering sand that feels soft and smooth",
+        "Unwashed fine sand, because the clay in it makes spreading easier",
+        "Fine beach sand, because the waves have already washed it smooth"
+      ],
+      "answer": 1,
+      "explanation": "Fine plastering sand floats cleanly under a sponge or steel trowel, whereas coarse stone or salt ruins thin wall finishes."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.ar.json
new file mode 100644
index 00000000..3297f85c
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.ar.json
@@ -0,0 +1,186 @@
+{
+  "minutes": 15,
+  "recap": "في الدرس السابق رأيت كيف يتفاعل الإسمنت البورتلاندي كيميائيًا مع الماء النظيف لربط الرمل والحصى معًا. كما تعلّمت التمييز بين رمل القصارة الناعم ورمل البناء الخشن والحصمة المكسرة ولماذا يفسد الماء الزائد أو الملح متانة الخلطة.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "في موقع البناء تقف أربع خلطات رمادية متجاورة في الدلاء—الخرسانة والمونة والقصارة والروبة—لكن كل واحدة تؤدي وظيفة إنشائية أو تشطيبية مختلفة تمامًا. استخدام قصارة الجدران لترقيع درجة خرسانية أو خرسانة محملة بالحصى بين طوب رفيع يضمن التشقق والفشل المبكر. معرفة حجم الحبيبات والمواد الرابطة في كل منها تجعلك تختار الكيس الصحيح كل مرة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "مطابقة الخرسانة والمونة والقصارة والروبة للعمل الصحيح",
+      "body": "الخرسانة هي الوحيدة بين الأربعة التي تحتوي على حصمة مكسّرة خشنة إلى جانب الرمل الحاد والإسمنت والماء. وتمنح تلك الحجارة الزاوية الخرسانة متانة عالية للضغط تصلح للبلاطات الأرضية والدرجات وقواعد الأسوار والأعمدة والجسور المسلحة.\n\nأما المونة فتستغني عن الحصى الخشن وتمزج الإسمنت برمل البناء الحاد والماء وغالبًا الجير أو الملدّن لتسند الطوب والبلوك والحجر وتلصقها في فواصل أفقية ورأسية رقيقة. وتخلط القصارة—تُسمّى خارجيًا قصارة أو لياسة إسمنتية—الإسمنت أو الجبس برمل أنعم لتغطية الجدران العارية باستواء دون انزلاق. وأخيرًا فالروبة مزيج أدق بكثير وقابل للسريان من الإسمنت وربما رمل ناعم وأصباغ لونية مخصص لملء الفواصل الضيقة بين بلاط السيراميك والبورسلان والحجر."
+    },
+    {
+      "type": "text",
+      "heading": "لماذا يؤدي استبدال خلطة بأخرى إلى فشل مبكر",
+      "body": "تحمل المونة مقاومة ضغط جيدة بين البلوك المسطح لكنها تفتقر إلى هيكل الحصى الخشن عندما تُصب بسماكة كبلاطة أو درجة، فتنكمش بشدة وتمتلئ بشقوق عميقة فور مرور الأقدام الثقيلة أو المركبات. وعلى العكس تعجز الخرسانة المليئة بالحصى عن الدخول في فواصل الطوب الضيقة أو التمليس فوق جدار حمام خشن.\n\nكما أن جبس القصارة الداخلي ناعم وسريع لجدران غرف المعيشة الجافة لكنه يلين ويتفتت عندما يتعرض للمطر أو رذاذ الحمام، فلا تستخدم الجبس في الخارج أو داخل الدش أبدًا. وبالمثل لا تحمل القصارة الخارجية أو المعجون التجميلي مقاومة شد أو انحناء تُذكر، لذا فإن وضعها فوق زاوية درجة متكسرة أو جسر متشقق يخفي الضرر مؤقتًا ثم يتقشر سريعًا."
+    },
+    {
+      "type": "text",
+      "heading": "قراءة بطاقات الخلطات الجافة المعبأة والمعدّلة بالبوليمر",
+      "body": "تبيع متاجر البناء الحديثة أكياسًا جافة مسبقة الخلط مصممة بدقة للإصلاحات المنزلية الصغيرة فتغنيك عن التخمين بالمجرفة. اقرأ رموز الاستخدام الأمامية واللوحة الفنية الخلفية قبل الشراء: تحقّق إن كان الكيس خرسانة عامة أو مونة بناء أو قصارة إسمنتية خارجية أو مونة إصلاح إنشائية أو روبة بلاط مرنة.\n\nوتحتوي الخلطات المعدّلة بالبوليمر على إضافات راتنجية صناعية مدمجة داخل المسحوق الجاف. فهي ترفع قوة الالتصاق على البلوك الكثيف الحديث وتمنح مرونة طفيفة مع التغيرات الحرارية وتقلل الانكماش، وهو أمر جوهري للواصق البورسلان ومعاجين ترميم الخرسانة الرقيقة والطلاءات الإسمنتية العازلة. التزم دائمًا بملاءمة السطح وتصنيف الداخل مقابل الخارج وحد السماكة بدل افتراض تشابه كل الأكياس الرمادية."
+    },
+    {
+      "type": "warning",
+      "body": "لا تستبدل الخرسانة أو مونة الإصلاح الإنشائية أبدًا بقصارة الجدران التجميلية أو معجون الجبس أو روبة البلاط في الدرجات أو الأعتاب أو البلاطات أو الجدران الحاملة. تحقّق دائمًا من النشرة الفنية للكيس للتأكد من تصنيفه للأحمال أو الأماكن الرطبة أو الطقس الخارجي قبل فتحه."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "اختر خرسانة بالحصمة الخشنة للبلاطات والقواعد وحواف الأرصفة وتثبيت الأعمدة.",
+        "اختر مونة البناء لرص البلوك أو الطوب والقصارة الإسمنتية الخارجية للواجهات.",
+        "اقصر استخدام الجبس الداخلي على الجدران الداخلية الجافة البعيدة عن رذاذ الحمام.",
+        "استخدم لاصقًا معدّلًا بالبوليمر وروبة مرنة عند تركيب بلاط البورسلان الكثيف."
+      ],
+      "bad": [
+        "ملء زاوية درجة خرسانية خارجية متكسرة بمعجون جبس داخلي أبيض ناعم.",
+        "صب مونة بناء متبقية كبلاطة فناء عريضة ظنًا أن الرمل الإضافي يوفّر المال.",
+        "استخدام خلطة خرسانة محملة بالحصى لملء فواصل بلاط جدران الحمام الضيقة.",
+        "تطبيق إسمنت عادي داخلي فوق بورسلان أملس يشترط لاصقًا معدّلًا بالبوليمر."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "مقارنة حجم الحبيبات عبر أربع خلطات شائعة",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "grout", "label": "الروبة: إسمنت ورمل بالغ النعومة", "thickness": "thin" },
+          { "id": "plaster", "label": "القصارة: طبقة جدار برمل ناعم", "thickness": "thin" },
+          { "id": "mortar", "label": "المونة: رمل حاد لتثبيت البلوك", "thickness": "medium" },
+          { "id": "concrete", "label": "الخرسانة: رمل حاد مع حصمة خشنة", "thickness": "thick" }
+        ],
+        "notes": {
+          "grout": "تدخل فواصل البلاط الضيقة دون خدش السطح المزجج.",
+          "concrete": "توفر الحصمة الخشنة متانة الضغط في الصبات السميكة."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "مقارنة قوام الخرسانة والمونة والقصارة والروبة جنبًا إلى جنب",
+      "picture": {
+        "brief": "مقارنة نهارية علوية واضحة لأربع صوانٍ صغيرة لعينات جافة متباعدة على طاولة عمل: خرسانة رمادية تظهر فيها حصمة خشنة، مونة بناء خشنة، قصارة إسمنتية ناعمة، ومسحوق روبة بلاط فاتح ناعم دون أشخاص.",
+        "alt": "أربع صوانٍ تقارن قوام الخرسانة الخشنة والمونة والقصارة الناعمة وروبة البلاط."
+      },
+      "caption": "يساعدك حجم الحبيبات وحده على معرفة أي خلطة تناسب الصبات أو فواصل البلوك أو الجدران أو البلاط."
+    },
+    {
+      "type": "image",
+      "heading": "فحص أكياس الخلطات الجافة المعبأة في متجر البناء",
+      "picture": {
+        "brief": "لقطة نهارية متوسطة لأكياس ورقية سادة لمواد بناء مرصوصة بعناية فوق طبليات خشبية داخل ممر مخزن جاف ومنظم بإضاءة واضحة، دون كتابة مقروءة ودون أشخاص.",
+        "alt": "أكياس خلطات بناء جافة سادة مرصوصة بعيدًا عن الأرض فوق طبليات خشبية."
+      },
+      "caption": "تحقّق من تصنيف الاستخدام والمناطق الرطبة وحد السماكة على الكيس قبل تحميل مشترياتك."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "الخرسانة",
+          "original": "Concrete",
+          "meaning": "مزيج من الإسمنت والماء النظيف والرمل الحاد والحصمة الخشنة للصبات السميكة والدرجات والبلاطات."
+        },
+        {
+          "term": "المونة",
+          "original": "Masonry mortar",
+          "meaning": "مزيج من الإسمنت والرمل الحاد والماء وغالبًا الجير دون حصى خشن لتثبيت الطوب والبلوك."
+        },
+        {
+          "term": "القصارة الخارجية",
+          "original": "Exterior cement render",
+          "meaning": "طبقة جدار إسمنتية مقاومة للطقس مع رمل ناعم تُستخدم خارجيًا بدل الجبس الحساس للرطوبة."
+        },
+        {
+          "term": "المعدّلة بالبوليمر",
+          "original": "Polymer-modified mix",
+          "meaning": "خلطات إسمنت جافة معزّزة براتنجات صناعية تحسّن الالتصاق والمرونة وتحد من التشقق."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "الخرسانة وحدها تحتوي على الحصمة الخشنة؛ أما المونة فتثبت البلوك والقصارة تغطي الجدران والروبة تملأ فواصل البلاط.",
+    "لا تستخدم الجبس الداخلي في الخارج أو في المناطق الرطبة أبدًا لأن الرطوبة تليّنه بسرعة.",
+    "استبدال الخرسانة بالمونة أو الترقيع الإنشائي بالقصارة يسبب تشققات الانكماش والفشل المبكر.",
+    "تحسّن الخلطات المعبأة المعدّلة بالبوليمر الالتصاق والمرونة؛ وطابق دائمًا بطاقة الكيس مع مكان الاستخدام."
+  ],
+  "exercise": {
+    "title": "ربط أربعة أسطح منزلية حقيقية بالخلطة المناسبة لكل منها",
+    "steps": [
+      "تجوّل في منزلك وحدّد أربعة أسطح: درجة خرسانية أو بلاطة مدخل، وفاصل جدار بلوك أو طوب، وجدار داخلي مدهون، وفاصل بلاط في حمام أو مطبخ.",
+      "دوّن أي مادة من الأربع—الخرسانة أو المونة أو القصارة أو الروبة—تناسب كل موضع مع ذكر السبب.",
+      "افحص أي كيس ترميم جاف محفوظ لديك ولاحظ إن كان مخصصًا للداخل فقط أم للخارج أم معدّلًا بالبوليمر.",
+      "اشرح في جملتين لماذا يفشل وضع قصارة الجبس فوق جدار خارجي معرّض للمطر سريعًا."
+    ],
+    "doneWhen": "طابقت أربعة أسطح منزلية بدقة مع الخرسانة والمونة والقصارة والروبة مع أسباب واضحة.",
+    "safety": [
+      "راقب الجدران والفواصل والأكياس المغلقة بالنظر فقط دون فتحها أو تحريك قطع بناء متخلخلة.",
+      "احفظ مساحيق الترميم المفتوحة محكمة الإغلاق في مكان جاف بعيدًا عن الأطفال والحيوانات الأليفة.",
+      "ارتدِ القفازات وكمامة الغبار عند التعامل مع أي مسحوق جاف في الإصلاحات القادمة."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "أي مكوّن يميّز الخرسانة الحقيقية عن مونة بناء الطوب العادية والقصارة الخارجية؟",
+      "options": [
+        "جير أو ملدّن يبقي الخلطة طرية وسهلة الفرد",
+        "رمل حاد مغسول تتشابك حبيباته الخشنة بإحكام",
+        "حصمة حجرية خشنة زاوية تمنح الخلطة متانة للضغط",
+        "مسحوق راتنج صناعي يزيد التصاق الخلطة ومرونتها قليلًا"
+      ],
+      "answer": 2,
+      "explanation": "تحوّل الحصمة الخشنة المونة إلى خرسانة تتيح صب البلاطات والدرجات والقواعد لتحمل أوزان كبيرة بانكماش أقل."
+    },
+    {
+      "id": "q2",
+      "question": "ماذا يحدث إذا رمّمت جدار حديقة خارجي أو جدار دش بقصارة الجبس الداخلية العادية؟",
+      "options": [
+        "تتصلب أكثر من القصارة الإسمنتية لكنها تحتاج وقتًا أطول لتجف",
+        "تمتص الرطوبة باستمرار وتلين ثم تتقشّر وتتساقط بسهولة",
+        "تصمد جيدًا ما دام الجدار يُدهن بعد جفاف الترقيع",
+        "تنكمش قليلًا عند الحواف لكنها تمنع الماء من دخول الجدار"
+      ],
+      "answer": 1,
+      "explanation": "الجبس العادي مصمّم للغرف الداخلية الجافة؛ ويفكك المطر ورذاذ الدش تماسكه وبنيته بسرعة."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا لا ينبغي صب مونة البناء العادية بسماكة لتعويض الخرسانة في أرضية مدخل أو رصيف؟",
+      "options": [
+        "لأن الجير الذي فيها يبقي الطبقة السميكة طرية وبطيئة التصلب",
+        "لأن غياب الحصمة الخشنة يجعلها تنكمش وتتشقق تحت الحمل",
+        "لأن فيها إسمنتًا أكثر من الخرسانة فتصبح قصيفة جدًا",
+        "لأنها لا تتصلب إلا إذا ضُغطت بين طوبتين أو بلوكتين"
+      ],
+      "answer": 1,
+      "explanation": "تفتقر المونة إلى هيكل الحصمة الخشنة اللازم لتقليل الانكماش وحمل الأوزان المركّزة بأمان."
+    },
+    {
+      "id": "q4",
+      "question": "ما الميزة العملية التي تضيفها الخلطات الجافة المعدّلة بالبوليمر مقارنة بالإسمنت والرمل العادي؟",
+      "options": [
+        "تتيح وضع أي سماكة تريدها في طبقة واحدة",
+        "تلتصق فوق الغبار والدهان المقشّر فيمكن تخطي التنظيف",
+        "تناسب كل سطح في الداخل والخارج مهما ذكرت بطاقة الكيس",
+        "تعزّز الراتنجات الالتصاق والمرونة الطفيفة وضبط التشققات"
+      ],
+      "answer": 3,
+      "explanation": "تقوّي الإضافات الراتنجية التماسك فوق السطوح الكثيفة كالبورسلان وتتحمل الحركة الطفيفة أفضل من الإسمنت وحده."
+    },
+    {
+      "id": "q5",
+      "question": "أي منتج يناسب ملء الفواصل الضيقة النهائية بين بلاط السيراميك المزجج في جدران الحمام؟",
+      "options": [
+        "مونة بناء برمل حاد تُخفف بالماء حتى تصبح سائلة",
+        "قصارة خارجية ناعمة لأنها تقاوم المطر والرذاذ",
+        "معجون جبس داخلي أبيض لأنه يجف أملس وصلبًا",
+        "روبة بلاط جاهزة مطابقة لعرض الفاصل واستخدام الحمام"
+      ],
+      "answer": 3,
+      "explanation": "تُصنّع روبة البلاط لتُضغط داخل الفواصل الضيقة بأقل انكماش مع مقاومة رطوبة الحمام والبقع."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.en.json b/projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.en.json
new file mode 100644
index 00000000..e14c2c56
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-concrete-vs-mortar-grout.en.json
@@ -0,0 +1,186 @@
+{
+  "minutes": 15,
+  "recap": "In the previous lesson you saw how Portland cement reacts chemically with clean water to bind sand and stone together. You also learned to tell apart fine plastering sand, sharp masonry sand, and coarse crushed stone, and why extra water or salty contamination ruins strength.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "On a building site, four grey pastes sit side by side in buckets—concrete, mortar, plaster, and grout—yet each serves a completely different structural or finishing job. Using wall plaster to patch a stepped concrete kerb or stiff stone-filled concrete between thin bricks guarantees cracking and early failure. Understanding their particle sizes and binders lets you grab the right sack every time.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Matching concrete, mortar, plaster, and grout to the right job",
+      "body": "Concrete is the only one of the four built with coarse crushed stone alongside sharp sand, cement, and water. Those angular stones give it compressive bulk strength for ground slabs, steps, fence post bases, and reinforced columns or beams.\n\nMortar leaves out coarse gravel and blends cement, sharp masonry sand, water, and often lime or plasticiser so it cushions and bonds bricks, blocks, and stone cleanly in thin horizontal and vertical beds. Plaster—called render outdoors—blends cement or gypsum with finer sand to coat bare walls flat and seal textures without sagging downward. Finally, grout is a much finer flowable blend of cement, optional fine sand, and colour pigments formulated strictly to fill narrow seams between set ceramic, porcelain, or stone tiles."
+    },
+    {
+      "type": "text",
+      "heading": "Why swapping one mix for another leads to early failure",
+      "body": "Mortar carries good crushing strength between flat blocks yet lacks coarse stone skeleton when poured thick into a slab or step; it shrinks heavily and maps with deep cracks as soon as vehicles or heavy foot traffic press it. Conversely, stone-filled concrete cannot squeeze neatly into narrow masonry joints or skim across a rough bathroom wall.\n\nInterior gypsum plaster is smooth and quick for dry living-room walls, yet it dissolves softly when exposed to rain or bathroom splashes—never use gypsum outside or inside showers. Likewise, exterior render or cosmetic surface plaster carries almost zero tensile or bending grip, so smearing it into a crumbling concrete step corner or cracked beam only hides active damage briefly before flaking free."
+    },
+    {
+      "type": "text",
+      "heading": "Reading pre-bagged dry mixes and polymer-modified sack labels",
+      "body": "Modern hardware shops sell pre-blended dry sacks formulated precisely for small home repairs so you skip guessing ratios by shovel. Read the front application icons and back technical panel before buying: check whether the bag says general concrete, masonry mortar, exterior cement render, structural repair mortar, or flexible tile grout.\n\nPolymer-modified mixes carry synthetic resin additives baked into the dry powder. They boost stickiness on dense modern blocks, flex slightly against gentle thermal movement, and reduce shrinkage—vital for porcelain tile adhesives, thin concrete patch coats, and waterproof cement coatings. Always obey the bag's substrate suitability, indoor versus outdoor rating, and thickness limit rather than assuming every grey sack behaves identically."
+    },
+    {
+      "type": "warning",
+      "body": "Never substitute decorative wall plaster, gypsum filler, or tile grout for concrete or structural repair mortar on steps, lintels, slabs, or load-bearing walls. Always verify whether a bagged mix is rated for structural use, wet rooms, or outdoor weather on the manufacturer's datasheet before opening it."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Pick coarse stone-bearing concrete for pads, footings, kerb bases, and post surrounds.",
+        "Select masonry mortar for laying blocks or bricks and exterior cement render for outdoor walls.",
+        "Reserve interior gypsum plaster for dry indoor walls well away from shower splashes.",
+        "Use polymer-modified tile adhesive and flexible grout when setting dense porcelain tiles."
+      ],
+      "bad": [
+        "Filling a cracked outdoor concrete step corner with soft white interior gypsum filler.",
+        "Pouring leftover masonry mortar as a wide patio slab hoping extra sand saves money.",
+        "Using gravel-filled concrete mix to fill narrow joints between bathroom wall tiles.",
+        "Applying standard indoor cement powder onto smooth porcelain where polymer bond is specified."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Comparing particle sizes across four common mixes",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "grout", "label": "Grout: cement and ultra-fine sand", "thickness": "thin" },
+          { "id": "plaster", "label": "Plaster: fine sand wall coat", "thickness": "thin" },
+          { "id": "mortar", "label": "Mortar: sharp sand block bedding", "thickness": "medium" },
+          { "id": "concrete", "label": "Concrete: sharp sand plus stone", "thickness": "thick" }
+        ],
+        "notes": {
+          "grout": "Fits tight tile seams cleanly without scratching soft glaze.",
+          "concrete": "Coarse crushed stone supplies thick compressive strength."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "Side-by-side texture of concrete, mortar, render, and grout",
+      "picture": {
+        "brief": "Clear daylight top-down comparison of four dry-mixed small sample trays neatly spaced on a workbench: grey concrete showing crushed gravel stones, gritty brown-grey masonry mortar, smooth fine cement render, and pale fine tile grout powder, no people.",
+        "alt": "Four trays comparing coarse concrete, masonry mortar, fine render, and smooth tile grout textures."
+      },
+      "caption": "Grain size alone helps spot which blend suits thick slabs, block joints, wall coats, or narrow tile seams."
+    },
+    {
+      "type": "image",
+      "heading": "Checking pre-bagged dry mix sacks in a hardware shop",
+      "picture": {
+        "brief": "Medium daylight shot of plain stacked paper building-supply sacks resting neatly on wooden pallets inside a tidy dry warehouse aisle, clean uncluttered lighting, no readable writing, no people.",
+        "alt": "Plain stacked dry building-mix bags resting off the floor on wooden pallets."
+      },
+      "caption": "Verify application ratings, wet-area limits, and thickness limits on the sack before loading your vehicle."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Concrete",
+          "original": "Concrete",
+          "meaning": "Cement, clean water, sharp sand, and coarse crushed stone used for thick load-bearing pads, steps, and slabs."
+        },
+        {
+          "term": "Mortar",
+          "original": "Masonry mortar",
+          "meaning": "Cement, sharp sand, water, and often lime blended without coarse stone to bed and bond bricks or blocks."
+        },
+        {
+          "term": "Render",
+          "original": "Exterior cement render",
+          "meaning": "A weather-resistant cement-and-fine-sand wall coat applied outdoors instead of moisture-sensitive gypsum."
+        },
+        {
+          "term": "Polymer-modified",
+          "original": "Polymer-modified mix",
+          "meaning": "Dry cement blends enriched with synthetic resins that improve bond grip, flexibility, and shrinkage control."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Only concrete contains coarse crushed stone; mortar beds blocks, plaster coats walls, and grout fills narrow tile seams.",
+    "Never use interior gypsum plaster outdoors or in wet zones because moisture softens it rapidly.",
+    "Swapping mortar for concrete or plaster for structural patching invites shrinkage cracking and premature failure.",
+    "Polymer-modified pre-bagged mixes improve adhesion and flexibility—always match sack ratings to indoor, wet, or exterior use."
+  ],
+  "exercise": {
+    "title": "Map four real home surfaces to their exact building mix",
+    "steps": [
+      "Walk around your home and identify four surfaces: a concrete step or driveway slab, a block or brick wall seam, an interior painted wall, and a tiled bathroom or kitchen joint.",
+      "Write down which of the four materials—concrete, mortar, plaster/render, or grout—belongs in each spot and why.",
+      "Inspect any spare dry repair bag or box already stored at home and note whether it is indoor-only, exterior-rated, or polymer-modified.",
+      "Explain in two sentences why swapping gypsum plaster onto a rainy exterior wall fails rapidly."
+    ],
+    "doneWhen": "You have matched four household surfaces accurately to concrete, mortar, plaster, or grout with clear reasons.",
+    "safety": [
+      "Observe walls, joints, and closed bags visually only without cutting sacks or disturbing loose masonry pieces.",
+      "Store opened mineral repair powders sealed tightly inside dry containers away from children and pets.",
+      "Use gloves and a dust mask whenever handling dry powders during future repair jobs."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Which ingredient separates true concrete from ordinary bricklaying mortar and exterior wall render?",
+      "options": [
+        "Lime or plasticiser that keeps the mix soft and easy to spread",
+        "Sharp washed sand whose rough grains lock tightly together",
+        "Coarse crushed angular stone pebbles giving bulk strength",
+        "Synthetic resin powder that makes the mix grip and flex a little"
+      ],
+      "answer": 2,
+      "explanation": "Coarse aggregate turns mortar into concrete, enabling thick slabs, steps, and foundations to carry heavy loads with less shrinkage."
+    },
+    {
+      "id": "q2",
+      "question": "What happens if you patch a cracked outdoor garden wall or shower stall with standard interior gypsum plaster?",
+      "options": [
+        "It sets harder than cement render but takes longer to dry outside",
+        "It absorbs moisture steadily, softens, and flakes away cleanly",
+        "It holds well as long as the wall is painted once the patch is dry",
+        "It shrinks a little at the edges but keeps water out of the wall"
+      ],
+      "answer": 1,
+      "explanation": "Standard gypsum is formulated for dry interior rooms; rain and shower spray break down its bond and structure quickly."
+    },
+    {
+      "id": "q3",
+      "question": "Why should ordinary masonry mortar not be poured thick to replace concrete in a driveway slab or kerb?",
+      "options": [
+        "Because the lime in it keeps a thick layer soft and slow to set",
+        "Without coarse stone it shrinks excessively and cracks under load",
+        "Because it holds more cement than concrete and turns too brittle",
+        "Because it only hardens when pressed between two bricks or blocks"
+      ],
+      "answer": 1,
+      "explanation": "Mortar lacks the coarse stone skeleton needed to limit shrinkage and carry concentrated traffic weight cleanly."
+    },
+    {
+      "id": "q4",
+      "question": "What practical benefit do polymer-modified dry mixes offer compared with plain cement-and-sand blends?",
+      "options": [
+        "They let you apply any thickness you like in a single coat",
+        "They bond through dust and loose paint, so cleaning can be skipped",
+        "They suit every surface, indoors and out, whatever the bag label says",
+        "Synthetic resins boost adhesion, slight flexibility, and crack control"
+      ],
+      "answer": 3,
+      "explanation": "Resin additives strengthen bond grip on dense surfaces like porcelain and handle minor movement far better than plain cement paste."
+    },
+    {
+      "id": "q5",
+      "question": "Which product belongs inside the narrow finished gaps between glazed ceramic bathroom wall tiles?",
+      "options": [
+        "Masonry mortar with sharp sand, thinned with water until it flows",
+        "Fine exterior render, because it resists rain and splashes",
+        "White interior gypsum filler, because it dries smooth and hard",
+        "Formulated tile grout matched to joint width and wet-room use"
+      ],
+      "answer": 3,
+      "explanation": "Formulated tile grout packs tightly into narrow joints with minimal shrinkage and resists bathroom moisture and staining."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.ar.json
new file mode 100644
index 00000000..51a1538f
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.ar.json
@@ -0,0 +1,199 @@
+{
+  "minutes": 15,
+  "recap": "في الدروس السابقة تعلّمت مصطلحات ترابط البناء—المداميك والفواصل الأفقية والرأسية والترابط الجاري—وكيف تؤكد أشرطة القياس وموازين الماء الاستقامة والأفقية والتعامد. الآن يمكنك دمج تلك الفحوص في تخطيط جاف نظيف قبل خلط أي مونة.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "يقضي البنّاؤون المتمرّسون وقتًا أطول في التفكير والتخطيط قبل وضع أول مالج مونة على الأرض مقارنة بإزالة بلوكات مائلة لاحقًا. فالتخطيط الجاف الأولي وبناء الزوايا الدليلية المتقنة وتوجيه كل وحدة وسطية بخيط بناء مشدود يحوّل الجدار من تخمين متعرج إلى صف مستقيم ودقيق.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تنفيذ التخطيط الجاف أولًا لمنع القطع الرفيعة غير المتزنة",
+      "body": "قبل فتح أي كيس مونة، ارسم مسار الجدار بدقة فوق الأرضية النظيفة وتحقق من تعامد الزوايا بفحص القطرين بشريط القياس. ثم رصّ البلوكات أو الطوب سائبة بلا مونة على طول المدماك الأول مع ترك فراغات متساوية تمثل الفواصل الرأسية المخطط لها. يكشف هذا الرص الجاف السريع فورًا ما إذا كان الصف سينتهي بوحدات كاملة أو أنصاف متزنة أم بشريحة رفيعة ضعيفة بجانب باب أو عمود.\n\nوإذا ظهرت قطعة طرفية ضيقة مزعجة، فوسّع الفواصل أو ضيّقها بقدر طفيف ضمن حدود المواصفة على كامل الامتداد—أو ابدأ بأنصاف متناظرة عند الطرفين—كي يترابط كل مدماك بمتانة ومظهر متوازن."
+    },
+    {
+      "type": "text",
+      "heading": "كيف توجّه الزوايا الدليلية وخيوط البناء المشدودة استقامة المداميك",
+      "body": "نادرًا ما يبني البنّاؤون جدارًا طويلًا بالكامل صفًا بصف بالاعتماد على ميزان اليد فوق كل بلوكة منفردة. بل يبنون أولًا أجزاءً متدرّجة قصيرة كالهرم عند طرفي الجدار تُسمّى الزوايا الدليلية لعدة مداميك. وتُفحص كل زاوية دليلية بثلاث طرق دقيقة: أفقية المداميك، وشاقولية الوجهين الخارجيين، وتطابق ارتفاع المداميك مع مسطرة قياس مدرّجة.\n\nوبعد ثبات الزاويتين الدليليتين بدقة، تُمدّ خيوط البناء المشدودة بمشابك الزوايا أو المسامير بمحاذاة الحافة العلوية الخارجية لكل مدماك تالٍ. ويصبح رص البلوكات الوسطية سهلًا جدًا: أبقِ حافة كل بلوكة بفراغ رقيق جدًا خلف الخيط دون لمسه أبدًا كي يبقى الصف مستقيمًا."
+    },
+    {
+      "type": "text",
+      "heading": "رصد التقوّس والانحراف وميلان الحواف مبكرًا",
+      "body": "حتى ملامسة بلوكة واحدة للخيط المشدود تدفعه إلى الخارج فتقوّس كل وحدة مجاورة تُرص بعد ذلك في منحنى بطيء. تراجع للخلف عند الزاوية دوريًا وانظر بمحاذاة وجه الجدار بعين واحدة، وافحص البلوكات الوسطية بمسطرة طويلة وميزان ماء قبل أن تتماسك المونة.\n\nوامنع ترهّل الخيط تحت ثقله في الجدران الطويلة عبر إضافة مسند خيط وسطي مؤقت مضبوط على الارتفاع نفسه. وتحقّق أيضًا من بقاء وجوه البلوك شاقولية بدل ميلانها قليلًا للأمام أو للخلف، لأن الميل الصغير في الأسفل يتضاعف بسرعة مع ارتفاع الجدار ويفسد سماكة القصارة لاحقًا."
+    },
+    {
+      "type": "warning",
+      "body": "لا تبنِ جدران بناء حرة تتجاوز حدود الحواف البسيطة للحدائق دون تصميم قواعد مناسب وربط إنشائي ومراجعة هندسية للثبات الجانبي. ولا تسحب مسامير الخيط بقوة باتجاه وجهك لأن خيط البناء المشدود يرتد بسرعة خطرة عند انفلاته فجأة."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "رتّب البلوكات جافة مع فواصل رأسية متساوية قبل ترطيب أي خلطة مونة.",
+        "ابنِ زوايا دليلية شاقولية وأفقية واضبط ارتفاع المداميك بمسطرة قياس مدرّجة.",
+        "أبقِ فراغًا رقيقًا جدًا بين حافة كل بلوكة وبين خيط البناء المشدود.",
+        "انظر دوريًا بمحاذاة وجه الجدار وافحص شاقوليته بمسطرة طويلة قبل تماسك المونة."
+      ],
+      "bad": [
+        "البدء مباشرة بالمونة الرطبة من زاوية واحدة وتمنّي انتهاء الطرف الآخر بانتظام.",
+        "دفع وجه كل بلوكة جديدة مباشرة فوق الخيط المشدود حتى ينحني الدليل للخارج.",
+        "تجاهل دعم الخيط المشدود في منتصف الجدران الطويلة فتهبط المداميك في الوسط.",
+        "البناء فوق مدماك سفلي مائل على أمل إخفاء الميل لاحقًا بطبقة قصارة سميكة."
+      ]
+    },
+    {
+      "type": "order",
+      "heading": "التسلسل المنظم لتخطيط جدار مستقيم ومتوازن",
+      "items": [
+        "نظّف القاعدة وحدّد مسار الجدار بالطباشير وتأكّد من تعامد الزوايا بفحص الأقطار.",
+        "رصّ المدماك الأول جافًا مع الفواصل المخطط لها لإزالة القطع الطرفية الضيقة.",
+        "ابنِ زوايا دليلية شاقولية وأفقية ومتطابقة الارتفاع عند الطرفين بمسطرة مدرّجة.",
+        "مدّ خيط بناء مشدودًا بين مشابك الزوايا ورُصّ الوحدات الوسطية بفراغ شعري عن الخيط."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "لقطة خارجية نهارية من مستوى الأرض لبلوك خرساني رمادي نظيف مرصوص جافًا بلا مونة فوق خط طباشير مستقيم على بلاطة فناء مسطحة مع فواصل متساوية صغيرة وإضاءة واضحة، دون أشخاص.",
+            "alt": "بلوك خرساني مرتب في تخطيط جاف فوق خط طباشيري قبل خلط المونة."
+          }
+        },
+        {
+          "step": 3,
+          "picture": {
+            "brief": "لقطة نهارية قريبة بزاوية مائلة لزاوية طوب متدرّجة مرتبة مع خيط بناء برتقالي مشدود مثبّت بمشابك خشبية بمحاذاة الحافة العلوية الخارجية للطوب مباشرة، دون أشخاص.",
+            "alt": "زاوية دليلية متدرّجة توجه خيط بناء برتقالي مشدود على امتداد حافة الطوب."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "كيف تحفظ الزوايا الدليلية وخيوط الشد استقامة الجدار",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "dry", "label": "التخطيط الجاف يضبط الأطراف", "kind": "source" },
+          { "id": "lead", "label": "زوايا دليلية شاقولية", "kind": "part" },
+          { "id": "line", "label": "خيط مشدود عبر الامتداد", "kind": "control" },
+          { "id": "infill", "label": "بقاء فراغ شعري عن الخيط", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "dry", "to": "lead", "kind": "mechanical" },
+          { "from": "lead", "to": "line", "kind": "mechanical" },
+          { "from": "line", "to": "infill", "kind": "mechanical" }
+        ],
+        "notes": {
+          "lead": "تضبط الزوايا الأفقية والشاقولية وارتفاع المداميك لكامل الامتداد.",
+          "infill": "لمس الخيط يدفع كامل الصف للتقوّس نحو الخارج."
+        }
+      }
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "التخطيط الجاف",
+          "original": "Dry-bond layout",
+          "meaning": "رص الوحدات مؤقتًا بلا مونة فوق الخط المحدد لتوزيع الفواصل وتجنّب القطع الرفيعة الضعيفة."
+        },
+        {
+          "term": "الزاوية الدليلية",
+          "original": "Corner lead",
+          "meaning": "قسم متدرّج يُبنى بدقة شاقولية وأفقية عند طرفي الجدار لتوجيه بقية الجدار بالكامل."
+        },
+        {
+          "term": "مسطرة المداميك",
+          "original": "Gauge rod / story rod",
+          "meaning": "قطعة خشب مستقيمة معلّمة بارتفاعات المداميك المتساوية كي يرتفع الركنان بالمنسوب نفسه."
+        },
+        {
+          "term": "مشبك الخيط",
+          "original": "Corner line block",
+          "meaning": "قطعة خشبية أو بلاستيكية محززة تمسك طوبة الزاوية لإبقاء خيط البناء مشدودًا دون ثقب."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "نفّذ دائمًا تخطيطًا جافًا قبل فتح أكياس المونة لرصد وتفادي القطع الضيقة عند نهايات الجدار.",
+    "ابنِ الزوايا الدليلية المتدرّجة شاقولية وأفقية ومتساوية الارتفاع باستخدام مسطرة مدرّجة.",
+    "أبقِ كل بلوكة وسطية على بُعد فراغ شعري من الخيط المشدود لأن ملامسته تقوّس كامل المدماك.",
+    "انظر دوريًا بمحاذاة الوجه وادعم الخيط في المنتصف لمنع الترهّل الخفي وتراكم الميل."
+  ],
+  "exercise": {
+    "title": "التدرّب على تخطيط جاف بقطع طوب فائضة أو كتب",
+    "steps": [
+      "فوق أرضية مسطحة أو فناء جاف، مدّ خيطًا منزليًا قصيرًا مشدودًا بين جسمين ثقيلين ليمثل خيط البناء.",
+      "رتّب عدة كتب متماثلة أو قطع خشب أو طوب فائض نظيف خلف الخيط بفواصل متساوية وفراغ شعري عن الخيط.",
+      "ادفع قطعة وسطية بلطف حتى تلامس الخيط وانظر من أحد الطرفين لترى كيف ينحني الدليل بالكامل عن الاستقامة.",
+      "ارسم كيف يتفوّق توزيع القطع المقصوصة بتناظر على الطرفين مقارنة بترك شريحة رفيعة عند باب."
+    ],
+    "doneWhen": "اختبرت الفراغ الشعري للخيط ولاحظت انحراف الدليل مباشرة ورسمت مخطط رص جاف متوازن.",
+    "safety": [
+      "استخدم كتبًا منزلية خفيفة أو خشبًا أو طوبًا نظيفًا على أرض ثابتة مع ارتداء القفازات.",
+      "أفلت الخيط المشدود بهدوء حتى لا ترتد أطرافه بسرعة نحو العينين أو الوجه.",
+      "رتّب القطع بعيدًا عن الأبواب والممرات حتى لا يتعثر بها أحد."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يرص البنّاؤون الصف الأول من الطوب أو البلوك جافًا بلا مونة قبل خلط الدفعة؟",
+      "options": [
+        "لتستقر الوحدات تحت وزنها قبل أن تُلصق بالمونة",
+        "لمعرفة أي الوحدات تمتص الماء أسرع من غيرها وتحتاج إلى ترطيب قبل البناء",
+        "للتأكد من أن القاعدة قوية بما يكفي لحمل الجدار كله",
+        "للتحقق من توازن الفواصل وتفادي القطع الضيقة الضعيفة عند الأطراف"
+      ],
+      "answer": 3,
+      "explanation": "يكشف الرص الجاف القطع المزعجة مبكرًا ويتيح تعديل الفواصل أو موازنة القطع قبل بدء تصلب المونة."
+    },
+    {
+      "id": "q2",
+      "question": "ماذا يحدث إذا دُفعت بلوكة وسطية بقوة لتلتصق بخيط البناء المشدود مباشرة؟",
+      "options": [
+        "يتقوّس الخيط للخارج فينحني كل بلوك يُرص بجانبه بعد ذلك",
+        "يزداد الخيط شدًا فيصبح المدماك أكثر استقامة من قبل",
+        "يرتفع الخيط عند تلك النقطة فتُرص البلوكات التالية أعلى من اللازم",
+        "تخرج تلك البلوكة وحدها عن مكانها وتبقى البقية على الخط"
+      ],
+      "answer": 0,
+      "explanation": "يجب ترك فراغ شعري عن الخيط؛ لأن أي ضغط خفيف يزيح الدليل ويقوّس كامل المدماك نحو الخارج."
+    },
+    {
+      "id": "q3",
+      "question": "ما الدور الأساسي لمسطرة المداميك الخشبية المدرّجة عند بناء زاويتين متقابلتين؟",
+      "options": [
+        "التأكد من شاقولية كل زاوية دون استعمال ميزان الماء",
+        "إبقاء الخيط مشدودًا بين الزاويتين أثناء رص البلوك",
+        "ضمان ارتفاع كلتا الزاويتين الدليليتين بمناسيب مداميك متطابقة",
+        "قياس القطرين لإثبات أن الزاويتين قائمتان"
+      ],
+      "answer": 2,
+      "explanation": "تمنع مسطرة المداميك انحراف السماكات المتراكم كي تلتقي الزاويتان اليمنى واليسرى على مستوى واحد."
+    },
+    {
+      "id": "q4",
+      "question": "لماذا يضيف البنّاؤون المتمرّسون مسندًا وسطًا مؤقتًا على خيوط البناء الطويلة جدًا؟",
+      "options": [
+        "لإبعاد الخيط عن البلوكات البارزة قليلًا إلى خارج خط الجدار",
+        "لإبقاء البلوكات الوسطية قائمة حتى تتماسك مونتها",
+        "لتخفيف شد الخيط عن الزوايا الدليلية كي لا تميل",
+        "لمنع ترهّل وزن الخيط وهبوط المداميك في منتصف الجدار"
+      ],
+      "answer": 3,
+      "explanation": "حتى الخيط المشدود يترهل قليلًا عبر المسافات الطويلة؛ ويبقي المسند الوسطي المرجع الأفقي مستقيمًا."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يُعدّ إخفاء جدار بلوك مائل لاحقًا تحت طبقة قصارة سميكة خطة إصلاح سيئة؟",
+      "options": [
+        "تجف القصارة السميكة ببطء شديد فيلين البلوك خلفها",
+        "يتضاعف الميل للأعلى وتتشقق القصارة السميكة الزائدة وتنفصل",
+        "تسند القصارة السميكة الجدار لكنها أغلى من إعادة بنائه",
+        "يبقى الميل كما هو حتى الأعلى لكن القصارة تبدو غير مستوية"
+      ],
+      "answer": 1,
+      "explanation": "الأخطاء السفلية تتضخم مع ارتفاع الجدار، وتجاوز سماكة القصارة المعتمدة يسبب تشققها وسقوطها."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.en.json b/projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.en.json
new file mode 100644
index 00000000..3f8bd92f
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-dry-layout-string-lines.en.json
@@ -0,0 +1,199 @@
+{
+  "minutes": 15,
+  "recap": "In previous lessons you learned masonry bond terms—courses, bed joints, head joints, and running bond—and how measuring tapes and spirit levels confirm straight, plumb, and square lines. Now you can combine those checks into a clean dry layout before mixing mortar.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "Experienced masons spend far more time thinking before the first trowel of mortar touches the ground than chipping crooked blocks away later. Dry-running units across the base line, raising true corner leads, and guiding every middle block along a taut mason's line turn a shaky guesswork wall into a crisp, straight run.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Running a dry layout first to prevent awkward thin cuts",
+      "body": "Before opening any mortar sack, mark out the exact wall footprint on the clean base and check opposite corner diagonals with a tape measure. Then set loose blocks or bricks along that first course without mortar—leaving small even gaps matching your planned head joints. This quick dry run reveals right away whether the run finishes cleanly with whole and half units or ends in an ugly weak sliver tucked against a doorway or pillar.\n\nIf an awkward narrow sliver appears at one end, widen or tighten joints slightly within manufacturer limits across the whole wall—or start with balanced cut halves symmetrically at both ends—so every course bonds solidly and stays pleasing to the eye."
+    },
+    {
+      "type": "text",
+      "heading": "How corner leads and taut mason's lines guide straight, level, and plumb courses",
+      "body": "Masons rarely fill an entire long wall row by row from scratch using a hand level on every single block. Instead, they establish both end corners first, building short stepped pyramid sections called corner leads several courses high. Every corner lead gets checked carefully three ways: horizontal course level across the top, vertical plumb along both outer faces, and exact course height matching a marked story rod.\n\nOnce both corner leads sit true and firm, line pins or corner blocks stretch a braided nylon mason's line taut right along the upper outer edge of each next course. Laying middle infill blocks then becomes straightforward: keep the top outer edge hovering a paper-thin clearance behind the string without pushing against it, and the course stays straight."
+    },
+    {
+      "type": "text",
+      "heading": "Catching bowing, drifting, and tilted edges early",
+      "body": "Even one block nudged gently against the taut string deflects the entire line outward, causing every neighbour laid beside it to bow in a slow curve. Stand back at the end corner periodically to sight down the wall face with one eye, and check mid-span blocks with a long straightedge and spirit level before mortar stiffens.\n\nKeep the mason's line clear of drooping sagging weight across long walls by adding a temporary intermediate line twig (tingle) set flush to exact line height. Also check block faces stay vertically plumb rather than tilting slightly forward or backward—tilted bottom edges compound sharply as walls rise, throwing upper plaster coats far out of thickness."
+    },
+    {
+      "type": "warning",
+      "body": "Do not build freestanding masonry walls taller than modest garden edgings without proper footing design, structural tie-ins, and lateral engineering review. Never yank line pins blindly toward your face—stretched braided mason's line snaps back rapidly if released suddenly."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Set out loose blocks dry with evenly spaced head joints before wetting any mortar mix.",
+        "Build careful plumb-and-level corner leads and match course heights with a marked story rod.",
+        "Leave a whisper-thin breathing gap between each block edge and the taut mason's string line.",
+        "Sight along the outer wall face regularly and test vertical plumb with a straightedge before setting."
+      ],
+      "bad": [
+        "Starting straight with wet mortar at one corner and hoping the far end finishes evenly.",
+        "Pressing each new block face firmly into the taut string until the guideline bows outward.",
+        "Skipping intermediate line supports across long spans so string sag dips courses downward.",
+        "Continuing upward over a slightly leaning lower course planning to hide tilt with thick plaster."
+      ]
+    },
+    {
+      "type": "order",
+      "heading": "Orderly sequence for laying out a straight wall run",
+      "items": [
+        "Check base cleanliness, chalk straight wall footprints, and confirm right angles using diagonals.",
+        "Dry-lay the first course with planned joint gaps to eliminate awkward narrow end cuts.",
+        "Construct and verify plumb, level, and equal-height corner leads at both ends using a story rod.",
+        "Stretch a taut mason's line between corner blocks and fill infill courses keeping hairline clearance."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "Daylight ground-level outdoor view showing clean grey concrete blocks spaced neatly dry without mortar along a straight chalked line on a flat concrete yard slab, small even gaps between blocks, bright uncluttered light, no people.",
+            "alt": "Concrete blocks arranged in a dry run along a chalked line before mixing mortar."
+          }
+        },
+        {
+          "step": 3,
+          "picture": {
+            "brief": "Angled daylight close-up along a tidy stepped brick corner lead with a bright taut orange braided string line held cleanly by wooden corner line blocks right beside the top outer brick edge, no people.",
+            "alt": "Stepped corner lead guiding a taut orange mason's line straight along the outer brick edge."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "How corner leads and string lines keep infill courses true",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "dry", "label": "Dry run checks end spacing", "kind": "source" },
+          { "id": "lead", "label": "Plumb corner leads built", "kind": "part" },
+          { "id": "line", "label": "Taut line stretched across", "kind": "control" },
+          { "id": "infill", "label": "Blocks hover hairline clear", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "dry", "to": "lead", "kind": "mechanical" },
+          { "from": "lead", "to": "line", "kind": "mechanical" },
+          { "from": "line", "to": "infill", "kind": "mechanical" }
+        ],
+        "notes": {
+          "lead": "Corners set level, plumb, and exact course height for the whole span.",
+          "infill": "Touching the string pushes the whole row out into a curved bow."
+        }
+      }
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Dry run",
+          "original": "Dry-bond layout",
+          "meaning": "Setting units temporarily without mortar along the marked line to plan balanced joints and avoid weak slivers."
+        },
+        {
+          "term": "Corner lead",
+          "original": "Corner lead",
+          "meaning": "A stepped section of blocks built carefully plumb and level at wall ends to guide the rest of the wall."
+        },
+        {
+          "term": "Story rod",
+          "original": "Gauge rod / story rod",
+          "meaning": "A straight wooden baton marked with uniform course lines so opposite wall corners rise at matching heights."
+        },
+        {
+          "term": "Line block",
+          "original": "Corner line block",
+          "meaning": "A notched timber or plastic clip gripping a corner brick cleanly to hold a mason's line taut without drilling."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Always run a dry layout before opening mortar bags to catch awkward narrow sliver cuts at wall ends.",
+    "Build stepped corner leads dead plumb, level, and matched in height using a marked story rod.",
+    "Keep every infill block a hairline behind the taut string line—touching the line bows the entire course outward.",
+    "Sight down wall faces and support long string lines mid-span to stop hidden sag and compounding tilt."
+  ],
+  "exercise": {
+    "title": "Practice a dry layout using spare pavers, bricks, or books",
+    "steps": [
+      "On a flat floor or dry patio slab, stretch a short piece of household string tightly between two weighted objects to act as a mason's line.",
+      "Line up several uniform books, wooden blocks, or clean spare bricks dry behind the string with equal finger-width spacing, keeping hairline clearance off the cord.",
+      "Gently push one middle block into the string and sight straight down the edge from one end to watch the whole guideline bow out of alignment.",
+      "Sketch how moving cut units symmetrically to both ends beats leaving one narrow sliver beside a doorway."
+    ],
+    "doneWhen": "You have tested hairline string clearance, observed line deflection firsthand, and recorded a balanced dry-run sketch.",
+    "safety": [
+      "Use light household books, wooden offcuts, or clean spare bricks low on firm flat flooring while wearing gloves.",
+      "Release stretched string gently so line ends do not whip back toward eyes or faces.",
+      "Keep dry-run pieces neatly clear of doorways and walkways so nobody trips."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why do masons lay out the first row of bricks or blocks dry without mortar before mixing a batch?",
+      "options": [
+        "To let the units settle under their own weight before they are bonded",
+        "To find out which units soak up water fastest and need dampening",
+        "To see whether the base is strong enough to carry the whole wall",
+        "To verify joint balance and avoid weak narrow sliver cuts at ends"
+      ],
+      "answer": 3,
+      "explanation": "A dry run reveals awkward end cuts and lets you balance joints or symmetrical end cuts before mortar starts setting."
+    },
+    {
+      "id": "q2",
+      "question": "What happens if an infill block is pushed firmly right against a stretched mason's string line?",
+      "options": [
+        "The shifted line bows outward, curving every block laid beside it",
+        "The line gets tighter, so the course ends up straighter than before",
+        "The line lifts at that point, so the next blocks are laid too high",
+        "Only that one block is out of place, and the rest still follow the line"
+      ],
+      "answer": 0,
+      "explanation": "Blocks must hover a hairline clear of the line; even light pressure bends the reference guide and bows the entire course."
+    },
+    {
+      "id": "q3",
+      "question": "What is the main role of a marked wooden story rod when building two opposite wall corners?",
+      "options": [
+        "Checking that each corner stands plumb without using a spirit level",
+        "Holding the string line tight between the corners while blocks are laid",
+        "Ensuring both corner leads rise at identical uniform course heights",
+        "Measuring the two diagonals to prove that the corners are square"
+      ],
+      "answer": 2,
+      "explanation": "A gauge or story rod prevents cumulative joint drift so left and right corners reach matching horizontal level lines."
+    },
+    {
+      "id": "q4",
+      "question": "Why do experienced masons add a temporary mid-span support on very long stretched string lines?",
+      "options": [
+        "To keep the line from touching blocks that sit slightly too far out",
+        "To hold the middle blocks upright until their mortar has stiffened",
+        "To take some of the pull off the corner leads so they do not lean",
+        "To stop string weight from sagging courses downward across the middle"
+      ],
+      "answer": 3,
+      "explanation": "Even tight cord droops slightly across long spans; a mid-span twig keeps the horizontal reference straight."
+    },
+    {
+      "id": "q5",
+      "question": "Why is trying to hide a leaning lower block wall later under thicker plaster a bad repair plan?",
+      "options": [
+        "Thick plaster dries so slowly that the blocks behind it turn soft",
+        "Tilting compounds upward and overly thick plaster cracks and detaches",
+        "Thick plaster holds the wall up, but it costs more than rebuilding",
+        "The lean stays the same all the way up, but the plaster looks uneven"
+      ],
+      "answer": 1,
+      "explanation": "Errors at the bottom grow rapidly as walls rise; overloaded plaster coats exceed bag limits, crack, and lose grip."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.ar.json
new file mode 100644
index 00000000..295e7345
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.ar.json
@@ -0,0 +1,196 @@
+{
+  "minutes": 18,
+  "recap": "في درس سابق ميّزت بين ألواح الجبس بورد العادية والمقاومة للرطوبة والمقاومة للحريق ورأيت لماذا يقتصر الجبس على الغرف الجافة أو خلف العزل المناسب. الآن ستتعلّم كيف تُعالج أضرار الجبس بورد بشريط الفواصل وطبقات المعجون الرقيقة لاستعادة سطح أملس مستوٍ.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "قد تبدو حفرة مقبض باب أو رأس برغي بارز أو شق شعري في السقف مزعجة فوق الجدار المدهون، لكن الجبس بورد سهل الترميم جدًا عند تنفيذه بطبقات رقيقة نظيفة. فحشو معجون ثقيل داخل تجويف فارغ دون دعم خلفي يجعله يسقط خلف الجدار، بينما تمزّق الصنفرة القاسية ألياف الورق فلا تعود ملساء تحت الدهان أبدًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "التمييز بين نُقر المسامير والثقوب الصغيرة والفتحات المحتاجة لدعم",
+      "body": "قيّم حجم الضرر قبل اختيار الشريط أو المعجون. فثقوب مسامير اللوحات الضحلة وانخفاضات البراغي البسيطة تستند إلى قلب جبسي سليم، ولا تحتاج سوى مسحتين رقيقتين سريعتين من المعجون الخفيف بعد تسوية الورق المرتفع.\n\nوتنجح رقع شبكة الألياف الزجاجية الذاتية اللصق مع الضربات الصغيرة لمقابض الأبواب عند تدرّج المعجون حولها. أما الفتحات الواسعة المفتوحة التي تخترق اللوح إلى الفراغ الخلفي فلا تجد أي سند، فتحتاج إلى تعديل حوافها برفق على شكل مربع منتظم—مع التحقق التام من خلو الفراغ من أسلاك الكهرباء أو أنابيب الماء أولًا—ثم تثبيت شرائح خشبية مساندة خلف الحواف السليمة لحمل قطعة جبس بورد بديلة بمستوى الجدار."
+    },
+    {
+      "type": "text",
+      "heading": "مقارنة شريط الورق وشريط الألياف الشبكي للفواصل",
+      "body": "يعزّز كلا الشريطين الفواصل كي لا تعيد حركة الهيكل الموسمية فتح الشقوق، لكن لكل منهما موضع مثالي. ينطوي شريط الورق بدقة على خطه المركزي ويقاوم الشد والتشقق بقوة في الفواصل المسطحة والزوايا الداخلية القائمة—ويُغرس داخل طبقة رطبة من المعجون مع مسح الفائض جيدًا لمنع تكوّن فقاعات هوائية تحته.\n\nأما شريط الألياف الشبكي الذاتي اللصق فيلتصق بسرعة على الرقع المسطحة والفواصل المائلة مما يختصر خطوة أولى. ولأن الشبكة المفتوحة تتمدد قليلًا تحت الإجهاد، يُنصح بدمجها مع معجون سريع التصلب الكيميائي بدل معجون الدلاء الطري الذي يجف بالهواء، كما يُفضّل تجنّب طيها داخل الزوايا الداخلية الضيقة حيث يبقى شريط الورق أكثر دقة وصلابة."
+    },
+    {
+      "type": "text",
+      "heading": "سحب طبقات معجون رقيقة عريضة والصنفرة الهادئة الآمنة",
+      "body": "يعتمد الترميم غير المرئي للجبس بورد على توسيع كل طبقة متتالية بسكاكين معجون أعرض تدريجيًا، لا بتكديس حدبة ضيقة سميكة فوق الفاصل. تغرس الطبقة الأولى الرقيقة الشريط بإحكام، وتملأ الوسطى سماكة الشريط الطفيفة، وتدرّج الطبقة النهائية العريضة الحواف للخارج كي ترى الإضاءة سطحًا مستويًا واحدًا.\n\nاترك كل طبقة تجف تمامًا قبل صنفرتها برفق بكتلة صنفرة ناعمة أو صنفرة متصلة بمكنسة شفط دون خدش أطراف الورق المكشوف. ارتدِ دائمًا كمامة غبار محكمة ونظارات واقية، وأغلق الأبواب لحصر مسحوق الجبس الناعم، وأسّس مواضع المعجون المصنفرة ببرايمر مطابق قبل الدهان النهائي كي لا تظهر بقع باهتة غير متجانسة اللمعان."
+    },
+    {
+      "type": "warning",
+      "body": "لا تقص أو تدخل براغي عشوائيًا داخل جدار جبس بورد مجوّف دون التحقق الدقيق من خلو التجويف الخلفي من كابلات كهرباء حية أو أنابيب مياه أو تدفئة. ارتدِ دائمًا كمامة غبار محكمة عند صنفرة المعجون، وتحقّق من مطابقة نوع اللوح لمقاومة الحريق أو الرطوبة في الجدار. وفي المباني القديمة قد يحتوي المعجون القديم والطبقات المزخرفة على الأسبستوس، فلا تصنفرها أو تكشطها قبل أن يفحصها مختص."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "ثبّت شرائح خشبية مساندة خلف الفتحات المفتوحة الأكبر من ضربة مقبض باب صغيرة.",
+        "اطوِ شريط الورق بدقة واغرسه داخل المعجون في الزوايا الداخلية القائمة.",
+        "وسّع كل طبقة معجون جافة تالية بسكاكين أعرض لإخفاء الحواف البارزة تمامًا.",
+        "أسّس رقع المعجون المصنفرة الباهتة بالبرايمر قبل فرد طبقة الدهان النهائية."
+      ],
+      "bad": [
+        "حشو معجون رطب طري مباشرة داخل ثقب مجوّف مفتوح على أمل تماسكه في الهواء.",
+        "القص العشوائي داخل قاطع جبس بورد دون فحص وجود أسلاك حية خلفه.",
+        "تكديس طبقة ضيقة سميكة واحدة فوق الشريط ثم الصنفرة بقوة حتى يتمزق الورق.",
+        "تخطي طبقة البرايمر فوق الرقعة فتظهر اختلافات لمعة فاضحة في ضوء النهار."
+      ]
+    },
+    {
+      "type": "order",
+      "heading": "التسلسل متعدد الطبقات لشريط وإنهاء ترميم جبس بورد مسطح",
+      "items": [
+        "تحقق من حجم الثقب وخلو التجويف بأمان وثبّت مسندًا خلفيًا وقطعة بديلة إن كان مفتوحًا.",
+        "اغرس شريط الورق بسلاسة داخل معجون رطب (أو الشبكي مع معجون التصلب) دون فقاعات.",
+        "ضع طبقتين رقيقتين متدرّجتي العرض بعد كل جفاف كامل مع تنعيم الحواف للخارج.",
+        "صنفر برفق مع الوقاية من الغبار وامسح وأسّس الرقعة وافحصها بالإضاءة المائلة."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "لقطة نهارية قريبة لفاصل رقعة جبس بورد داخلية ناعمة يجري تدرّجها بعرض واسع بسكين معجون فولاذي عريض بيد مرتدية قفازًا مع حواف معجون بيضاء رقيقة متجانسة، دون ظهور الوجه.",
+            "alt": "سكين معجون عريض يسحب طبقة رقيقة من معجون الجبس بورد بتدريج واسع."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "كيف تخفي الطبقات الرقيقة العريضة سماكة الشريط بنظافة",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "coat3", "label": "طبقة نهائية عريضة متدرجة", "thickness": "thin" },
+          { "id": "coat2", "label": "طبقة وسطى أوسع للتعبئة", "thickness": "thin" },
+          { "id": "tape", "label": "شريط الفواصل المغروس", "thickness": "thin" },
+          { "id": "board", "label": "لوح الجبس والمسند الخلفي", "thickness": "thick" }
+        ],
+        "notes": {
+          "coat3": "التدرّج العريض يخفي بروز الشريط الطفيف تحت الإضاءة.",
+          "board": "تحتاج الفتحات الكبيرة مسندًا صلبًا خلف الحواف قبل الشريط."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "مقارنة شريط الورق المثني وشريط الألياف الشبكي للجبس بورد",
+      "picture": {
+        "brief": "لقطة علوية نهارية واضحة فوق طاولة خشبية نظيفة تقارن لفة شريط ورق أبيض مثني الوسط بجانب لفة شريط ألياف زجاجية شبكي أبيض مفتوح وسكين معجون فولاذي عريض، دون أشخاص.",
+        "alt": "شريط ورق مثني وشريط ألياف شبكي وسكين معجون عريض جنبًا إلى جنب."
+      },
+      "caption": "يحفظ شريط الورق دقة الزوايا الداخلية، بينما يندمج الشبكي جيدًا مع معجون التصلب في الفواصل المسطحة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "الشريحة المساندة",
+          "original": "Drywall backing cleat",
+          "meaning": "شريحة خشبية مسطحة تُثبّت خلف حواف الجبس السليمة لحمل قطعة الترميم بمستوى الجدار."
+        },
+        {
+          "term": "التدريج الواسع",
+          "original": "Feathering compound edges",
+          "meaning": "تمييل حواف المعجون الرطب بضغط خفيف على نطاق واسع كي لا يظهر فرق ارتفاع بعد الجفاف."
+        },
+        {
+          "term": "تفاوت اللمعان",
+          "original": "Paint flashing",
+          "meaning": "ظهور بقع باهتة أو لامعة غير متجانسة عندما يمتص المعجون غير المؤسّس الدهان بشكل مختلف."
+        },
+        {
+          "term": "معجون التصلب الكيميائي",
+          "original": "Chemically setting mud",
+          "meaning": "معجون جبس بودرة يُخلط بالماء ويتصلب بتفاعل كيميائي قوي بدل الانكماش البطيء بالتبخر."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "نُقر المسامير تحتاج ملئًا خفيفًا، والضربات الصغيرة رقعة شبكية، والثقوب المفتوحة دعمًا خلفيًا أولًا.",
+    "اطوِ شريط الورق بدقة في الزوايا الداخلية، واستخدم الشبكي على المسطحات مع معجون التصلب الكيميائي.",
+    "وسّع طبقات المعجون الرقيقة تدريجيًا بسكاكين أعرض بدل تكديس حدبة ضيقة سميكة.",
+    "صنفر برفق مع ارتداء كمامة غبار محكمة وأسّس المعجون المكشوف لمنع تفاوت لمعان الدهان."
+  ],
+  "exercise": {
+    "title": "فحص فواصل الجبس بورد الداخلية وتخطيط ترميم ضربة مقبض باب",
+    "steps": [
+      "انظر بمحاذاة جدار جبس بورد مدهون بضوء نهار جانبي لرصد أي فواصل شريط رأسية أو رؤوس براغٍ أو ضربات مقابض أبواب.",
+      "انقر برفق على قاطع جبس بورد داخلي للتمييز بين الفراغ المجوّف وصلابة الجدار الإسمنتي.",
+      "ارسم مقطعًا يوضح موضع الشريحة الخشبية خلف ثقب مفتوح وكيف تخفي ثلاث طبقات متدرجة حافة الشريط.",
+      "دوّن خطوات الوقاية من الغبار والتأسيس بالبرايمر التي لا يجب إغفالها قبل إعادة الدهان."
+    ],
+    "doneWhen": "رصدت فواصل الجبس بورد أو الضربات البسيطة بالنظر ورسمت طبقات الترميم المدعّم.",
+    "safety": [
+      "عاين الجدران المدهونة بالنظر فقط دون قص فتحات أو تحريك مقابس أو دق براغٍ قرب الكهرباء.",
+      "أبعد يديك الجافتين عن أغطية المفاتيح وأي أسقف قديمة ذات قوام مجهول.",
+      "ارتدِ دائمًا كمامة غبار محكمة ونظارات واقية في أي أعمال صنفرة مستقبلية."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "ما الذي يجب تثبيته خلف فتحة واسعة مخترقة في جدار جبس بورد مجوّف قبل الترقيع والشريط؟",
+      "options": [
+        "شرائح خشبية مساندة مثبّتة خلف الحواف السليمة المحيطة",
+        "معجون تصلب كيميائي يُحشى في التجويف حتى مستوى اللوح",
+        "طبقتان متقاطعتان من الشريط الشبكي تُلصقان على الفتحة من الأمام",
+        "صوف عزل سائب يُدفع إلى الداخل ليستند إليه أول وجه معجون"
+      ],
+      "answer": 0,
+      "explanation": "تفتقر الفتحات المفتوحة إلى دعم خلفي؛ وتحمل الشرائح المساندة القطعة البديلة بثبات كي لا يتشقق الشريط."
+    },
+    {
+      "id": "q2",
+      "question": "لماذا يُفضّل شريط الورق المثني على شريط الألياف الشبكي في الزوايا الداخلية الضيقة؟",
+      "options": [
+        "لأن الشريط الشبكي يحتاج معجونًا رطبًا تحته فيسيل من الزاوية",
+        "لأن الورق ينطوي بدقة ويقاوم حركة التشقق داخل الزاوية أفضل",
+        "لأن شريط الورق يلتصق وحده فلا تحتاج الزاوية معجونًا تحته",
+        "لأن الورق يتمدد مع الجدارين بينما تبقى الشبكة قاسية"
+      ],
+      "answer": 1,
+      "explanation": "يحفظ الطي المركزي الحاد وقوة الشد استقامة الزاوية الداخلية وخلوها من التشققات مقارنة بالشبكة المرنة."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا يفرد الفنيون كل طبقة جديدة من معجون الجبس بورد أعرض من سابقتها بسكاكين أعرض؟",
+      "options": [
+        "الطبقة الأعرض تقوّي الفاصل فلا يلزم الشريط إلا في الزوايا",
+        "الطبقة الأعرض تجف أسرع فتوضع التالية وهي ما زالت رطبة",
+        "الطبقة الأعرض لا تحتاج صنفرة ولا برايمر قبل الدهان النهائي",
+        "يخفي التدرّج البسيط بروز الشريط تحت الإضاءة الجانبية تمامًا"
+      ],
+      "answer": 3,
+      "explanation": "توزع الحواف العريضة المتدرجة سماكة الشريط الطفيفة بسلاسة فلا تكشفها الإضاءة المائلة."
+    },
+    {
+      "id": "q4",
+      "question": "أي عيب يظهر عبر الدهان النهائي إذا تُرك معجون الفواصل المصنفر دون تأسيس بالبرايمر؟",
+      "options": [
+        "شقوق دقيقة بمحاذاة الشريط حيث انكمش الدهان عند جفافه",
+        "بقع باهتة متفاوتة اللمعان حيث امتص المعجون دهانًا أكثر",
+        "فقاعات صغيرة حيث يدفع الهواء المحبوس تحت الشريط الدهان",
+        "بقع صفراء حيث يتسرب صمغ شريط الورق عبر الدهان"
+      ],
+      "answer": 1,
+      "explanation": "يمتص المعجون المكشوف رابط الدهان أسرع من الورق المدهون فتظهر بقع باهتة ما لم يُؤسّس أولًا."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يجب التوقف والتحقق من المخاطر المخفية قبل تهذيب فتحة جبس بورد تالفة بشكل مربع؟",
+      "options": [
+        "القص بجانب القائمة المعدنية يشقق اللوح دائمًا من الجهة الأخرى",
+        "الفتحة المربعة أضعف من المستديرة إلى أن تُثبّت الرقعة",
+        "قد تمر أسلاك كهرباء حية أو أنابيب ماء خلف الوجه المكسور",
+        "قد يكون اللوح مقاومًا للحريق وهذا النوع لا يُقص أبدًا"
+      ],
+      "answer": 2,
+      "explanation": "تضم تجاويف القواطع غالبًا تمديدات كهرباء حية وغاز وماء لا يجوز القص بجانبها دون فحص مسبق."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.en.json b/projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.en.json
new file mode 100644
index 00000000..06e6d299
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-drywall-taping-and-repairs.en.json
@@ -0,0 +1,196 @@
+{
+  "minutes": 18,
+  "recap": "In an earlier lesson you distinguished standard, moisture-resistant, and fire-rated drywall boards and saw why gypsum belongs only inside dry rooms or behind proper tanking. Now you will examine how drywall damage, joint tape, and thin compound coats restore smooth flat seams.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "A bumped doorknob hole, popped drywall screw, or hairline ceiling seam looks dramatic on painted board, yet drywall is remarkably forgiving when repaired in clean thin coats. Cramming heavy filler into an unbacked open cavity simply lets it fall out behind the wall, while aggressive sanding tears fuzzy brown paper fibres that never paint smooth again.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Telling apart nail dimples, small punctures, and holes needing backing",
+      "body": "Assess the hole before picking tape or filler. Shallow picture-nail pinholes and slight screw dimples sit securely over intact gypsum backing—they need only two quick thin swipes of lightweight joint compound once loose paper burrs are smoothed flat.\n\nSmall door-handle dents that crush the plaster core without leaving wide empty spans work well with self-adhesive fibreglass mesh patches feathered wide. However, larger open punctures where your fist or furniture breaks clean through hollow stud space have zero support behind them. Those need neat square opening back carefully—checking strictly for hidden electrical cables or plumbing pipes first—and short flat timber backing battens screwed behind the sound drywall edges to carry a fresh cut patch board flush."
+    },
+    {
+      "type": "text",
+      "heading": "Comparing paper joint tape and fibreglass mesh tape",
+      "body": "Both drywall tapes reinforce seams so seasonal framing movement does not reopen cracks, yet each shines in different places. Paper drywall tape folds crisply along a central crease, resisting pulling and flexing strongly inside flat butt seams and right-angle inside corners—bed it into a wet ribbon of joint compound first, wiping excess out smoothly so zero hollow air bubbles hide behind it.\n\nSelf-adhesive fibreglass mesh tape sticks quickly onto flat repair patches and tapered seams, saving one initial step. Because open mesh stretches slightly under tension, pair it with faster chemically setting joint compound rather than soft air-drying tub paste, and avoid folding flat mesh awkwardly into tight inside wall corners where paper creases stay much sharper."
+    },
+    {
+      "type": "text",
+      "heading": "Feathering thin wide compound coats and dust-safe gentle sanding",
+      "body": "Invisible drywall patching relies on widening each successive coat with progressively broader steel taping knives—never piling one narrow thick ridge along the seam. Thin first coats embed tape cleanly, the middle coat fills faint tape thickness smoothly, and a broad final skim coat feathers edges softly outward so painted light sees one flat plane.\n\nLet every coat dry completely before sanding lightly using a fine-grit sanding block or vacuum-attached pole sander—never gouging bare kraft paper edges. Always wear a fitted dust respirator and eye protection, close doors to keep fine gypsum powder contained, and spot-prime bare sanded compound with matching drywall primer before rolling final wall paint so dull matte patches (flashing) do not show through."
+    },
+    {
+      "type": "warning",
+      "body": "Never cut or drive screws blindly into a hollow drywall wall without checking carefully for concealed live electrical cables, water lines, or heating pipes sitting inside stud cavities. Always wear a fitted dust respirator when sanding joint compound, and verify fire-rated or moisture-resistant board grades match the wall. In an older building, old compound and textured coatings may contain asbestos: do not sand or scrape them until a specialist has tested them."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Match rear timber backing battens behind open holes wider than a small doorknob dent.",
+        "Fold creased paper drywall tape firmly into compound inside tight inside wall corners.",
+        "Feather each drying compound coat broader with wider knives to erase noticeable ridges.",
+        "Prime dull sanded compound patches cleanly before rolling final topcoat room paint."
+      ],
+      "bad": [
+        "Stuffing soft wet filler straight into a hollow open hole hoping it grips thin air.",
+        "Cutting blindly into a drywall partition without checking behind it for hidden live wires.",
+        "Piling one thick narrow coat straight over tape and sanding aggressively into brown paper.",
+        "Skipping primer spot-coats so shiny and dull paint patches flash loudly under daylight."
+      ]
+    },
+    {
+      "type": "order",
+      "heading": "Layered sequence for taping and finishing a flat drywall repair",
+      "items": [
+        "Check hole size, verify clear stud cavity safely, and add sound backing patch if fully open.",
+        "Bed paper tape smoothly into wet compound (or stick mesh for setting compound) leaving zero bubbles.",
+        "Apply thin widening second and third coats after full drying, feathering edges smoothly outward.",
+        "Sand gently with dust protection, wipe clean, spot-prime patches, and inspect under raking light."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "Close daylight view of a smooth pale interior drywall patch seam being feathered wide with a clean broad stainless steel taping knife held by a gloved hand, thin uniform white compound edges blending cleanly outward, no face visible.",
+            "alt": "Broad steel taping knife feathering a thin drywall joint compound coat cleanly outward."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "How widening thin coats hide seam thickness cleanly",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "coat3", "label": "Broad feathered final skim", "thickness": "thin" },
+          { "id": "coat2", "label": "Wider middle fill coat", "thickness": "thin" },
+          { "id": "tape", "label": "Embedded joint tape layer", "thickness": "thin" },
+          { "id": "board", "label": "Drywall panel and backing", "thickness": "thick" }
+        ],
+        "notes": {
+          "coat3": "Spreading wider blends tiny tape ridges invisibly under light.",
+          "board": "Large holes need flat solid backing behind edges before taping."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "Comparing creased paper tape and fibreglass mesh drywall tape",
+      "picture": {
+        "brief": "Clear overhead daylight flat-lay on a clean wooden bench comparing one roll of white creased paper drywall joint tape beside one roll of open woven white fibreglass mesh tape and a wide steel taping knife, no people.",
+        "alt": "Paper drywall tape, open fibreglass mesh tape, and broad steel taping knife side by side."
+      },
+      "caption": "Paper tape stays crisp in inside corners; mesh pairs neatly with setting compound across flat seams."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Backing batten",
+          "original": "Drywall backing cleat",
+          "meaning": "A flat strip of timber screwed behind sound drywall edges to support a flush replacement patch board."
+        },
+        {
+          "term": "Feathering",
+          "original": "Feathering compound edges",
+          "meaning": "Tapering wet filler thinly across a wide border with light knife pressure so no step edge shows after drying."
+        },
+        {
+          "term": "Flashing",
+          "original": "Paint flashing",
+          "meaning": "Uneven dull or glossy patches appearing where paint absorbs differently over unprimed bare joint compound."
+        },
+        {
+          "term": "Setting compound",
+          "original": "Chemically setting mud",
+          "meaning": "Powdered drywall filler mixed with water that hardens strongly by reaction rather than shrinking slowly as it dries."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Nail dimples need light fill, small dents use mesh patches, and open holes require timber backing before taping.",
+    "Fold paper tape tightly inside corners; use open mesh across flat patches paired with setting-type compound.",
+    "Widen thin compound coats progressively with broader taping knives rather than stacking one thick narrow ridge.",
+    "Sand softly wearing a fitted dust respirator and spot-prime bare compound before final paint to prevent flashing."
+  ],
+  "exercise": {
+    "title": "Inspect interior drywall seams and plan a door-stop dent repair",
+    "steps": [
+      "Look along one painted drywall wall in your home using faint sideways daylight to spot any taped vertical seams, nail pops, or small doorknob dents.",
+      "Tap gently beside an interior drywall partition to hear hollow stud spaces versus solid masonry walls.",
+      "Draw a cross-section showing how timber backing battens sit behind an open hole and how three widening compound coats hide tape edges.",
+      "Note the dust protection and spot-priming step you would never skip before repainting."
+    ],
+    "doneWhen": "You have identified drywall seams or minor dents visually and sketched the backed multi-coat repair layers.",
+    "safety": [
+      "Observe painted walls visually only without cutting openings, pushing loose fixtures, or driving screws near sockets.",
+      "Keep dry hands clear of wall switch covers and unknown older ceiling textures.",
+      "Always wear a fitted dust respirator and goggles during any future sanding work."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "What should sit behind a wide open punch-hole in hollow drywall before patching and taping flush?",
+      "options": [
+        "Flat timber backing cleats screwed behind sound surrounding edges",
+        "Setting compound packed into the cavity until it is level with the board",
+        "Two crossed layers of mesh tape over the opening",
+        "Loose insulation wool pushed in to give the first coat something to hold"
+      ],
+      "answer": 0,
+      "explanation": "Open holes lack support behind them; rigid backing cleats hold a flush replacement piece securely so tape will not crack."
+    },
+    {
+      "id": "q2",
+      "question": "Why is creased paper tape preferred over open mesh tape along tight inside wall corners?",
+      "options": [
+        "Mesh tape is too stiff to fold into a corner",
+        "Paper folds crisply and resists cracking inside corners",
+        "Paper tape sticks by itself, so a corner needs no compound under it",
+        "Paper stretches with the walls, while the open mesh stays too rigid"
+      ],
+      "answer": 1,
+      "explanation": "A crisp central fold and stronger tensile resistance keep inside corners straight and crack-free compared with stretchy mesh."
+    },
+    {
+      "id": "q3",
+      "question": "Why do drywall finishers spread each new coat of joint compound wider than the last, using broader knives?",
+      "options": [
+        "A wider coat makes the joint stronger, so tape is only needed in corners",
+        "A wider coat dries faster, so the next one can go on while it is damp",
+        "A wider coat needs no sanding or primer before the final wall paint",
+        "Gradual tapering hides tape thickness flat under side light"
+      ],
+      "answer": 3,
+      "explanation": "Broad feathered ramps spread tiny tape height smoothly across the wall so raking light cannot spot a bump."
+    },
+    {
+      "id": "q4",
+      "question": "What defect—called flashing—shows through finished paint if bare sanded joint compound is left unprimed?",
+      "options": [
+        "Fine cracks along the tape where the paint shrank as it dried",
+        "Dull, uneven sheen marks where the compound soaked up more paint",
+        "Small blisters where air trapped under the tape pushes the paint out",
+        "Yellow stains where the glue in the paper tape bleeds through"
+      ],
+      "answer": 1,
+      "explanation": "Bare compound drinks binder faster than painted paper, creating noticeably flat dull patches unless spot-primed first."
+    },
+    {
+      "id": "q5",
+      "question": "Why must you stop and check for hidden hazards before trimming a damaged drywall hole square?",
+      "options": [
+        "A cut made next to a stud always cracks the board on its other side",
+        "A square hole is weaker than a round one until the patch is fixed",
+        "Live wires or pipes may run right behind the broken face",
+        "The board may be fire-rated, and such boards must never be cut"
+      ],
+      "answer": 2,
+      "explanation": "Stud cavities routinely conceal live electrical circuits, gas routes, and water lines that must never be cut blindly."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.ar.json
new file mode 100644
index 00000000..a55c7d3a
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.ar.json
@@ -0,0 +1,191 @@
+{
+  "minutes": 18,
+  "recap": "في الدروس السابقة تتبّعت تسربات مياه المطر عبر غلاف المبنى وتعلّمت أن حواف الأسطح والمرتفعات تقع خارج أعمال المبتدئ. والآن سترصد تشققات الجدران الخارجية وتصوينة السطح وتصريف المطر من مواقع رصد أرضية آمنة فقط.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "كثير من بقع السقف الرطبة التي يُلام عليها كسر أنبوب تبدأ في الواقع بالخارج عند مصرف سطح مسدود بالأوراق أو فاصل غطاء تصوينة متشقق أو سيليكون نافذة متآكل. فالمراقبة الدقيقة من أرض ثابتة في ضوء النهار وبتكبير الكاميرا تكشف مسارات التسرب الخارجية مبكرًا قبل حدوث تلف أو سقوط قصارة بالداخل.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "رصد مصارف السطح المسدودة وتصدع التصوينة وصفائح النوافذ بأمان",
+      "body": "تصرّف الأسطح الخرسانية المسطحة أو خفيفة الميل مياه الأمطار عبر فتحات جانبية في التصوينة (مزاريب السطح) أو مصارف داخلية متصلة بأنابيب نازلة. وعندما تسد الأتربة أو الأوراق الجافة المخرج تتجمع مياه المطر بعمق عند زوايا الجدران وتتسرب عبر فواصل الغشاء المتقادمة لتشبع عزل السقف.\n\nوتتعرّض جدران التصوينة (الجدار المنخفض حول حافة السطح) لحرارة شمس ورياح قاسية. ومن مستوى الأرض الآمن انظر للأعلى بضوء النهار أو تكبير الكاميرا بحثًا عن حجارة تغطية مرتخية أو فواصل مونة متشققة أعلى التصوينة أو غياب مجرى التنقيط السفلي أو انفصال صفائح النوافذ والسيليكون الرأسي."
+    },
+    {
+      "type": "text",
+      "heading": "تشققات الدهان الشعرية التجميلية مقابل فواصل الواجهة المُدخِلة للماء",
+      "body": "لا يستدعي كل خط ظاهر بالخارج سقالات وإزالة كاملة للواجهة. فتشققات الدهان الشبكية الدقيقة المستوية فوق قصارة جافة مواجهة للشمس تعكس غالبًا تقادم السطح الطبيعي والأشعة فوق البنفسجية.\n\nبالمقابل، تسمح شقوق القصارة الرأسية أو المائلة المفتوحة المحاطة بهالات رطوبة داكنة أو حواف منتفخة مجوّفة أو خطوط أملاح بيضاء نازلة من زوايا النوافذ أو فواصل عريضة بجانب الأعمدة بتغلغل المطر عميقًا خلف البناء. وتساعد الصور المؤرخة من الأرض في الطقس الجاف ثم بعد المطر المقاولين على رؤية مسار الماء بدقة."
+    },
+    {
+      "type": "text",
+      "heading": "لماذا تتطلب إصلاحات الأسطح ولحام الأغشية والواجهات فرقًا مرخّصة",
+      "body": "تجمع إصلاحات أغشية الأسطح ثلاثة مخاطر شديدة معًا: خطر السقوط عند الحواف غير المحمية، ومخاطر الحريق باللهب المكشوف أثناء لحام رولات البيتومين، واحتمال وجود أسطح متهالكة غير ظاهرة تحتها. وبالمثل تتطلب أعمال سد الواجهات المرتفعة وبناء التصوينة سقالات مصمّمة هندسيًا وحواجز حماية وأنظمة منع سقوط وفرق عزل مؤهلة.\n\nلا تخرج أبدًا فوق تصوينة مبللة زلقة ولا تتمدد فوق حاجز شرفة ولا تستعن بسلالم مرتجلة لدفع الأوراق خارج مزراب علوي. استدعِ مقاولي عزل مرخّصين بمعدات وصول معتمدة متى كانت الصيانة الخارجية أعلى من متناول الأرض الآمن."
+    },
+    {
+      "type": "warning",
+      "body": "المراقبة من أرض آمنة فقط: لا تمشِ قرب حواف الأسطح المسطحة ولا تتكئ فوق التصوينة ولا تستخدم لهبًا مكشوفًا قرب رولات البيتومين ولا تحاول سد واجهة خارجية فوق مستوى الأرض دون فرق مرخّصة ومعدات منع سقوط معتمدة. وإذا شاهدت حجارة تصوينة متشققة مائلة أو تكسية علوية متخلخلة فأخلِ الفناء أسفلها فورًا."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "راقب تصوينة السطح وصفائح النوافذ ومزاريب المطر من أرض ثابتة باستخدام تكبير الكاميرا.",
+        "وثّق آثار الرطوبة الداكنة وتقشّر القصارة والأملاح البيضاء بصور مؤرخة عقب الأمطار.",
+        "حافظ على نظافة مخارج الأنابيب النازلة ومصافي الفناء الأرضية من الأوراق والتراب.",
+        "استعن بفرق عزل مرخّصة بمعدات وصول معتمدة لأعمال الأسطح والواجهات المرتفعة."
+      ],
+      "bad": [
+        "الخروج عند حافة سطح غير محمي في الرياح لتفقّد مزراب مطر مسدود بنفسك.",
+        "استخدام مشعل لهب غير معتمد قرب ألواح عزل جافة أو أخشاب سقف لترقيع البيتومين.",
+        "دهان أكريليك منزلي سميك مباشرة فوق شقوق قصارة خارجية مفتوحة تُدخل الماء.",
+        "تجاهل آثار التقطير النازلة مباشرة أسفل فواصل سيليكون النوافذ أو التصوينة."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "كيف يدفع انسداد تصريف السطح الماء خلف جدران التصوينة",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "leaf", "label": "أوراق تسد مزراب السطح", "kind": "source" },
+          { "id": "pond", "label": "تجمع المطر قرب التصوينة", "kind": "control" },
+          { "id": "split", "label": "فاصل متشقق أو غطاء تالف", "kind": "part" },
+          { "id": "leak", "label": "بقع رطوبة في السقف الداخلي", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "leaf", "to": "pond", "kind": "water" },
+          { "from": "pond", "to": "split", "kind": "water" },
+          { "from": "split", "to": "leak", "kind": "water" }
+        ],
+        "notes": {
+          "pond": "الماء الراكد يضاعف ضغط التسرب داخل الوصلات.",
+          "split": "أغطية التصوينة المتشققة تدخل المطر مباشرة خلف القصارة."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "مراقبة غطاء التصوينة وفواصل النوافذ من أرض ثابتة",
+      "picture": {
+        "brief": "لقطة خارجية نهارية واضحة متجهة للأعلى من مستوى الأرض لمنزل سكني مقصور تُظهر حافة تصوينة سطح مسطح مع بروز مزراب تصريف مطر نظيف عبر التصوينة أسفل غطائها الحجري المتقن مباشرة، دون سلالم أو أشخاص.",
+        "alt": "واجهة منزل من أرض آمنة تُظهر غطاء تصوينة السطح وبروز مزراب المطر."
+      },
+      "caption": "التكبير بالكاميرا من أرض ثابتة يكشف بقع التقطير الداكنة أو تشققات التصوينة دون مغادرة الأرض."
+    },
+    {
+      "type": "image",
+      "heading": "تلف سيليكون نافذة خارجية يُدخل المطر المدفوع بالرياح",
+      "picture": {
+        "brief": "لقطة نهارية قريبة لزاوية نافذة ألمنيوم خارجية في الطابق الأرضي تُظهر سيليكونًا قديمًا متشققًا ومنفصلًا عن القصارة الإسمنتية مع آثار تلطّخ رطوبة خفيفة أسفله، دون أشخاص.",
+        "alt": "سيليكون نافذة خارجية متشقق ومنفصل عن القصارة مع آثار رطوبة."
+      },
+      "caption": "توجّه الفجوات المفتوحة قرب النوافذ المطر المدفوع بالرياح مباشرة خلف قصارة الجدار."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "مزراب السطح الجانبي",
+          "original": "Roof scupper outlet",
+          "meaning": "فتحة عبر جدار التصوينة تصرّف مياه أمطار السطح المسطح نحو الخارج أو إلى أنبوب نازل."
+        },
+        {
+          "term": "غطاء التصوينة",
+          "original": "Parapet coping cap",
+          "meaning": "التغطية الحجرية أو الخرسانية أو المعدنية المائلة أعلى جدار التصوينة لطرد المطر بعيدًا عن قلبه."
+        },
+        {
+          "term": "الصفيحة العازلة (فلاشينغ)",
+          "original": "Metal / sheet flashing",
+          "meaning": "شرائح معدنية أو مرنة مقاومة للطقس تغطي التقاء السطح والتصوينة والنوافذ لتصريف المطر."
+        },
+        {
+          "term": "مجرى التنقيط",
+          "original": "Throating / drip groove",
+          "meaning": "أخدود ضيق أسفل عتبات النوافذ والأغطية يقطع سريان الماء فيسقط بعيدًا بدل الزحف على الجدار."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "مزاريب السطح المسدودة وأغطية التصوينة المتشققة وسيليكون النوافذ التالف تسبب كثيرًا من تسربات المطر إلى الأسقف.",
+    "تختلف تشققات الدهان الشعرية الباهتة عن فواصل القصارة المفتوحة المبقعة بالرطوبة التي تُدخل المطر.",
+    "راقب الجدران العليا ومخارج السطح من أرض ثابتة فقط باستخدام ضوء النهار والصور المؤرخة.",
+    "جميع أعمال لحام أغشية الأسطح والتصوينة والواجهات المرتفعة تخص الفرق المرخّصة وحدها."
+  ],
+  "exercise": {
+    "title": "إعداد سجل ملاحظة لغلاف المبنى الخارجي من مستوى الأرض",
+    "steps": [
+      "سر ببطء حول محيط المبنى الخارجي فوق ممرات مستوية ثابتة فقط في ضوء النهار الواضح.",
+      "راقب المزاريب العلوية الظاهرة ووصلات الأنابيب النازلة وأغطية التصوينة وفواصل النوافذ الأرضية بالنظر أو تكبير الكاميرا.",
+      "صنّف كل علامة ملاحظة إلى دهان باهت تجميلي أم فجوة محتملة تُدخل الماء أو بقع رطوبة أو أملاح بيضاء.",
+      "اكتب سببًا واضحًا يشرح لماذا تُحال إصلاحات الأسطح والتصوينة العالية حصرًا إلى مقاولي عزل مرخّصين."
+    ],
+    "doneWhen": "أتممت سجل ملاحظة خارجيًا من مستوى الأرض يفصل بين التقادم التجميلي وتسربات المختصين.",
+    "safety": [
+      "أنجز كامل المعاينة من أرض مستوية ثابتة فقط دون الاقتراب من حواف الأسطح أو الحواجز أو المنحدرات.",
+      "راقب الفواصل والأنابيب والجدران العليا بالنظر فقط دون الاتكاء على العتبات الهشة أو الأسوار القديمة.",
+      "أخلِ الأرضية أسفل الواجهة وبلّغ المختصين المرخّصين فور رؤية أي حجارة متخلخلة أو تشققات علوية."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "ماذا يحدث عندما تسد الأوراق والأتربة مزراب التصوينة في سطح مسطح أثناء المطر الغزير؟",
+      "options": [
+        "يقف الماء مدة دون ضرر لأن غشاء السطح عازل للماء",
+        "يفيض الماء فوق التصوينة ويجري بأمان على وجه الجدار الخارجي",
+        "يتجمع المطر بعمق قرب الفواصل ويتسرب نحو الأسقف الداخلية",
+        "يتشرب الماء في الخرسانة ثم تجف من جديد في أول شمس"
+      ],
+      "answer": 2,
+      "explanation": "يضغط الماء الراكد داخل الفواصل المتقادمة والتقاء التصوينة مسببًا بقع رطوبة في السقف الداخلي."
+    },
+    {
+      "id": "q2",
+      "question": "ما وظيفة مجرى التنقيط الضيق المحفور أسفل عتبة النافذة الخارجية أو غطاء التصوينة؟",
+      "options": [
+        "إعطاء السيليكون أسفل العتبة مجرى أعمق ليتماسك فيه",
+        "إسقاط ماء المطر حرًا بدل زحفه للخلف فوق وجه الجدار",
+        "تصريف الرطوبة المحبوسة داخل الجدار من أسفل العتبة",
+        "ترك مجال لتمدد العتبة في الطقس الحار دون أن تتشقق"
+      ],
+      "answer": 1,
+      "explanation": "يقطع مجرى التنقيط التوتر السطحي للماء فيسقط بعيدًا بدل تلويث وإشباع القصارة السفلية."
+    },
+    {
+      "id": "q3",
+      "question": "كيف يراقب مالك المنزل غير المدرّب تصوينة السطح العليا ومزاريب المطر بأمان؟",
+      "options": [
+        "الانحناء من نافذة علوية لإلقاء نظرة سريعة في يوم جاف وهادئ",
+        "صعود سلم يمسكه شخص آخر بإحكام من الأسفل",
+        "المشي على السطح مع البقاء على بعد خطوات من الحافة",
+        "الرصد من أرض ثابتة باستخدام ضوء النهار وتكبير الكاميرا"
+      ],
+      "answer": 3,
+      "explanation": "يسمح تكبير الكاميرا والمنظار من أرض ثابتة بتوثيق العيوب بوضوح دون أي خطر سقوط."
+    },
+    {
+      "id": "q4",
+      "question": "أي دليل خارجي يشير إلى فواصل واجهة نشطة تُدخل الماء بدل بهتان دهان جاف طبيعي؟",
+      "options": [
+        "تشققات دهان شبكية دقيقة على قصارة جافة مواجهة للشمس",
+        "دهان بهت لونه بالتساوي على كامل الجدار الأكثر تعرضًا للشمس",
+        "شقوق قصارة مفتوحة محاطة بهالات داكنة وأملاح بيضاء",
+        "خطوط غبار جافة على القصارة تزول عند تنظيف الجدار بالفرشاة"
+      ],
+      "answer": 2,
+      "explanation": "هالات الرطوبة وتزهّر الأملاح النازلة تثبت دخول ماء المطر وحركته خلف سطح الجدار الخارجي."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يجب تسليم إصلاحات رولات البيتومين الملحومة باللهب دائمًا لمقاولي عزل مرخّصين؟",
+      "options": [
+        "لأنها تجمع خطر السقوط واللهب المكشوف وأسطحًا ضعيفة مخفية",
+        "لأن الرولات لا تُباع إلا لشركات تحمل رخصة مزاولة المهنة",
+        "لأن اللهب آمن لكن الوصلات لا تبدو مرتبة إلا بخبرة طويلة",
+        "لأن المشعل يجب أن يبلغ حرارة لا تصل إليها المشاعل المنزلية"
+      ],
+      "answer": 0,
+      "explanation": "العمل باللهب المكشوف قرب مواد قابلة للاشتعال وعلى حواف أسطح مكشوفة يتطلب تدريبًا وشهادات معتمدة."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.en.json b/projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.en.json
new file mode 100644
index 00000000..92fbaeb1
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-exterior-sealants-roof-checks.en.json
@@ -0,0 +1,191 @@
+{
+  "minutes": 18,
+  "recap": "In earlier lessons you traced rainwater leaks through building envelopes and learned why roof edges and heights fall outside beginner work. Now you will inspect exterior wall cracks, parapet caps, and roof drainage warning signs strictly from safe grounded viewpoints.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "Many damp ceilings blamed on broken pipes actually begin outdoors at a single leaf-choked roof scupper, split parapet coping joint, or open window-head sealant seam. Watching carefully from firm ground with daylight and a camera zoom catches early exterior leak paths long before serious rot or plaster collapse happens indoors.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Spotting blocked scuppers, cracked parapets, and failed flashing safely",
+      "body": "Flat and low-slope concrete roofs shed storm water through perimeter openings called scuppers, internal drain outlets, and exterior downpipes. Whenever blowing dust, nesting debris, or dry leaves choke an outlet, deep rainwater ponds against wall corners—eventually forcing itself through aged membrane laps and soaking ceiling insulation.\n\nParapet walls (low perimeter safety walls around roof edges) take brutal sun and wind exposure. From safe ground level, look upward with clear daylight or camera zoom for loose coping stones, split mortar joints along top capping, missing metal drip grooves underneath sills, or separated window flashings and vertical silicone joints where rain tracks inward behind rendered walls."
+    },
+    {
+      "type": "text",
+      "heading": "Cosmetic hairline paint cracks versus water-admitting facade gaps",
+      "body": "Not every visible line outside calls for scaffolding and major facade stripping. Faint web-like paint crazing sitting flush across dry sun-baked render generally reflects normal surface weathering and UV aging—easily noticed right where the sun beats strongest.\n\nBy contrast, open vertical or diagonal render splits with dark damp halos, bulging hollow edges, white efflorescence streaks washing downward from window corners, or wide movement gaps beside columns let wind-driven rain funnel deep behind masonry. Track those suspicious seams with dated ground-level photographs taken after dry weather and immediately after winter rain so contractors see exact moisture paths."
+    },
+    {
+      "type": "text",
+      "heading": "Why elevated roof repairs, torching, and facade access need licensed crews",
+      "body": "Roof membrane repairs carry three severe hazards stacked together: fall danger at unprotected edges, open-flame torch fire risks on bituminous sheets, and hidden soft or deteriorated substrates underneath. High facade sealing and parapet masonry work likewise demand engineered scaffolding, edge guardrails, fall-arrest systems, and trained waterproofing specialists.\n\nNever step out onto damp slippery parapet walls, reach sideways over balcony railings, or use improvised ladders to poke leaves out of an upper scupper. Call licensed waterproofing contractors equipped with certified access gear whenever exterior maintenance sits above safe ground reach."
+    },
+    {
+      "type": "warning",
+      "body": "Observation from safe ground only: never walk onto flat roof edges, lean over parapets, use open torches near bitumen sheets, or attempt exterior wall sealing above ground level without licensed crews and certified fall protection. If you see cracked leaning parapet blocks or loose facade stone overhead, cordon the yard underneath immediately."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Inspect upper roof parapets, window flashings, and scuppers from firm ground using camera zoom.",
+        "Record dark damp trails, peeling render edges, and white salt streaks with dated photos after rain.",
+        "Keep ground-level downpipe outlets, yard grates, and splash aprons clear of leaves and soil.",
+        "Hire licensed waterproofing crews with certified access gear for elevated roof or facade work."
+      ],
+      "bad": [
+        "Stepping past unguarded roof edges in wind to check a backed-up rainwater scupper personally.",
+        "Using an unapproved flame torch near dry insulation boards or timber eaves to patch bitumen.",
+        "Painting thick household acrylic straight over wide open water-admitting exterior render splits.",
+        "Ignoring staining dripping straight down beneath window-frame silicone gaps or parapet joints."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "How blocked roof drainage drives water beneath parapet walls",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "leaf", "label": "Debris chokes roof scupper", "kind": "source" },
+          { "id": "pond", "label": "Rain ponds against parapet", "kind": "control" },
+          { "id": "split", "label": "Split lap or failed cap", "kind": "part" },
+          { "id": "leak", "label": "Indoor ceiling damp rings", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "leaf", "to": "pond", "kind": "water" },
+          { "from": "pond", "to": "split", "kind": "water" },
+          { "from": "split", "to": "leak", "kind": "water" }
+        ],
+        "notes": {
+          "pond": "Standing water multiplies hydrostatic leak pressure across seams.",
+          "split": "Cracked coping caps let rain enter straight behind exterior render."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "Checking parapet capping and window joints from firm ground",
+      "picture": {
+        "brief": "Clear daylight upward ground-level view of an ordinary rendered residential house exterior showing a flat roof parapet edge with clean rainwater scupper spout projecting outward through the parapet just below a neat stone coping, no ladders, no people.",
+        "alt": "House exterior seen from safe ground showing roof parapet coping and outward scupper spout."
+      },
+      "caption": "Zooming from firm ground reveals dark damp drip stains or split parapet joints without leaving the floor."
+    },
+    {
+      "type": "image",
+      "heading": "Failed exterior window-sill sealant admitting wind-driven rain",
+      "picture": {
+        "brief": "Close daylight view of an accessible ground-floor exterior aluminium window corner showing aged cracked sealant pulled away from painted cement render with faint dark rain staining underneath, no people.",
+        "alt": "Cracked exterior window sealant separated from surrounding cement render with damp streaks."
+      },
+      "caption": "Open sealant gaps beside window heads and sills channel driving rain directly behind wall plaster."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Scupper",
+          "original": "Roof scupper outlet",
+          "meaning": "An opening through a parapet wall letting flat-roof storm water discharge cleanly into an exterior downpipe or spout."
+        },
+        {
+          "term": "Parapet coping",
+          "original": "Parapet coping cap",
+          "meaning": "The sloped stone, concrete, or metal cap crowning a roof parapet wall to shed rain outward away from the core."
+        },
+        {
+          "term": "Flashing",
+          "original": "Metal / sheet flashing",
+          "meaning": "Thin shaped weather-resistant strips bridging roof edges, parapets, or window openings so water runs safely outside."
+        },
+        {
+          "term": "Drip groove",
+          "original": "Throating / drip groove",
+          "meaning": "A narrow underside notch beneath window sills or copings that makes rainwater drop cleanly rather than tracking back."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Blocked roof scuppers, split parapet copings, and open window sealants cause many storm-related ceiling leaks.",
+    "Faint sun-aged paint crazing differs sharply from open damp-stained render gaps that funnel wind-driven rain inside.",
+    "Inspect elevated walls and roof outlets strictly from firm ground using clear daylight and dated camera photos.",
+    "All roof membrane torching, parapet masonry, and elevated facade sealing belong strictly to licensed crews."
+  ],
+  "exercise": {
+    "title": "Conduct a ground-level exterior envelope observation log",
+    "steps": [
+      "Walk slowly around your building exterior staying strictly on firm level ground paths in clear daylight.",
+      "Observe visible upper scuppers, downpipe joints, parapet capping lines, and accessible ground-floor window sealants using eyes or camera zoom.",
+      "Classify each mark noticed as cosmetic faded paint versus a potential water-admitting gap, damp streak, or white salt bloom.",
+      "Write down one clear reason explaining why high roof and parapet repairs go strictly to licensed waterproofing contractors."
+    ],
+    "doneWhen": "You have completed a grounded exterior observation log separating cosmetic weathering from specialist leak items.",
+    "safety": [
+      "Complete this entire inspection strictly from firm flat ground without approaching roof edges, railings, or outdoor slopes.",
+      "Observe window seals, downpipes, and upper walls visually only without leaning on brittle sills or older garden walls.",
+      "Cordon the ground area underneath and alert licensed professionals immediately for any loose facade stones or overhead cracks."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "What happens when windblown leaves and dust choke a flat roof's parapet scupper outlet during heavy rain?",
+      "options": [
+        "Water stands for a while but does no harm, since a membrane is waterproof",
+        "Water flows over the parapet and runs safely down the outside wall",
+        "Rainwater ponds deeply beside seams and leaks down into ceilings",
+        "Water soaks into the concrete, which dries out again in the next sun"
+      ],
+      "answer": 2,
+      "explanation": "Ponding pushes hydrostatic water pressure straight into aged lap seams and parapet junctions, causing indoor ceiling stains."
+    },
+    {
+      "id": "q2",
+      "question": "What is the role of a narrow drip groove cut beneath an exterior window sill or parapet coping cap?",
+      "options": [
+        "Giving the sealant under the sill a deeper channel to grip in",
+        "Forcing rainwater to drop free instead of tracking back along walls",
+        "Letting damp trapped inside the wall drain out under the sill",
+        "Leaving room for the sill to expand in hot weather without cracking"
+      ],
+      "answer": 1,
+      "explanation": "A clean underside drip groove breaks water surface tension so rain drops clear instead of staining and soaking lower render."
+    },
+    {
+      "id": "q3",
+      "question": "How should an untrained homeowner inspect upper roof parapets and high rainwater scuppers safely?",
+      "options": [
+        "Leaning out of an upper window for a quick look on a dry, calm day",
+        "Climbing a ladder that a second person holds firmly at the bottom",
+        "Walking on the roof but keeping a few steps back from the edge",
+        "Viewing from firm ground level using clear daylight and camera zoom"
+      ],
+      "answer": 3,
+      "explanation": "Camera zoom and binoculars from firm ground let you log defects cleanly with zero fall exposure."
+    },
+    {
+      "id": "q4",
+      "question": "Which exterior clue suggests active water-admitting facade gaps rather than harmless dry paint weathering?",
+      "options": [
+        "Fine web-like paint crazing on dry render that faces strong sun",
+        "Paint that has faded evenly over the whole of the sunniest wall",
+        "Open render cracks ringed by dark damp halos and white salt streaks",
+        "Dry dust streaks on render that vanish when the wall is brushed"
+      ],
+      "answer": 2,
+      "explanation": "Moisture halos and efflorescence washing downward prove rainwater is entering and migrating behind exterior wall surfaces."
+    },
+    {
+      "id": "q5",
+      "question": "Why must torch-applied bituminous roof membrane repairs always be handed to licensed waterproofing contractors?",
+      "options": [
+        "They combine a risk of falling, an open flame and hidden weak spots",
+        "The sheets can only be bought by companies that hold a trade licence",
+        "The flame is safe, but the joints only look neat with long practice",
+        "The torch must reach a set heat that home torches cannot produce"
+      ],
+      "answer": 0,
+      "explanation": "Elevated open-flame work beside combustible building materials and unprotected roof edges demands certified safety training."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.ar.json
new file mode 100644
index 00000000..5474c6a8
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.ar.json
@@ -0,0 +1,187 @@
+{
+  "minutes": 15,
+  "recap": "في الدروس السابقة ميّزت بين الخرسانة والمونة والقصارة والروبة وتعلّمت أي أعمال بناء تتجاوز حدود المبتدئ نحو الأعمال الإنشائية أو المرتفعات. ومعرفة مسارات انتقال الأحمال تحميك من المساس بأجزاء تحمل المبنى بالكامل.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "يدفع كل مبنى وزنه الذاتي—مع الأثاث والسكان وخزانات المياه ورياح السطح—باستمرار إلى الأسفل نحو التربة. وفهم مسار الحمل المتواصل غير المرئي يوضّح لصاحب المنزل لماذا يشكّل نحت جزء صغير في جدار أو هبوط زاوية فناء رطب أمرًا خطيرًا للغاية. يعرّفك هذا الدرس القائم على الملاحظة فقط بالبلاطات والقواعد ولماذا لا يقبل تصميم الأساسات التخمين أبدًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تتبّع أحمال الجاذبية نحو الأسفل من السطح إلى التربة الحاملة",
+      "body": "تسحب الجاذبية باستمرار كل عنصر علوي مباشرة إلى الأسفل. وتنقل بلاطات السطح والبلاط وخزانات المياه وزنها إلى الجسور المسلحة وبلاطات الأرضيات الأفقية، التي تنقل الحمل نحو الأعمدة الخرسانية الرأسية أو الجدران الحاملة الصلبة. ومن هناك تتوسع الأحمال المركزة عبر قواعد أكثر عرضًا تستقر بعمق كافٍ لتوزيع الوزن بأمان على تربة ثابتة أو صخر سليم.\n\nوإذا ضعفت أي حلقة في هذه السلسلة المتصلة—كجسر قُطع جزء منه لتمرير أنبوب، أو قاعدة زاوية انجرت تربتها بسبب تسرب صرف الحديقة، أو جدار حامل استُبدل دون سند فولاذي—تنتقل القوى فورًا إلى العناصر المجاورة غير المصمّمة لحملها، مسببة ترخيم الأرضيات وتعلّق الإطارات وتشققات مائلة."
+    },
+    {
+      "type": "text",
+      "heading": "التمييز بين البلاطة المرتكزة على الأرض والمعلقة والقاعدة الشريطية",
+      "body": "ترتكز البلاطة الأرضية مباشرة فوق طبقة حصوية مدكوكة فوق تربة مجهّزة، وهي شائعة في الأفنية والحدائق والمرائب وغرف الطابق الأرضي ذات الأحمال اليومية المعتدلة. وإذا انكمشت تربة طينية رخوة أسفلها أو تشبعت بالماء هبطت الأجزاء وتشققت منفردة.\n\nأما البلاطة الخرسانية المعلقة فتعبر فراغًا مفتوحًا فوق قبو أو تسوية أو طابق سفلي، مرتكزة على الجسور والأعمدة أو الجدران الحاملة بدل الأرض مباشرة. ولا يجوز تكسير أسفلها أو فتحها عشوائيًا أبدًا لأن حديد التسليح المخفي يحمل قوى الانحناء والشد. وتحت الجدران الطويلة يوزع شريط خرساني متواصل وأعرض يُسمّى القاعدة الشريطية وزن الجدار فوق شريط أوسع من التربة الثابتة حتى لا يغوص الجدار داخل تربة طرية."
+    },
+    {
+      "type": "text",
+      "heading": "لماذا يحتاج فحص التربة والتسليح وتصميم الأساسات إلى مهندس",
+      "body": "لا تتطابق تربة قطعتي أرض متجاورتين تحت سطح الأرض. فالأرض الصخرية تحمل ضغوطًا أعلى بكثير من الردم السائب، والتربة الطينية تنتفخ حين تتشبع وتنكمش صيفًا، والمياه الجوفية العالية تضعف المنحدرات بسرعة. لذا فإن اختيار عرض القاعدة وعمق الحفر ودرجة الخرسانة وحجم وتباعد حديد التسليح يتطلب فحص تربة وحسابات هندسية إنشائية لا قواعد تقديرية منقولة من منزل آخر.\n\nوبالنسبة لصاحب المنزل فإن العناية المسؤولة تعني حماية ما بناه المهندس أصلًا: وجّه مزاريب السطح وميول الحديقة لإبعاد مياه المطر عن حواف الأساسات، وتجنّب غرس أشجار جذرية شرهة ملاصقة للجدران، وأبلغ فورًا عن الشقوق المتسعة أو ميلان جدران الحديقة أو هبوط البلاطات."
+    },
+    {
+      "type": "warning",
+      "body": "للملاحظة فقط: لا تحفر أبدًا بجانب قواعد مبنى قائم، ولا تكسّر داخل بلاطات أو أعمدة خرسانية مسلحة، ولا تفترض أن جدارًا ما غير حامل لمجرد أنه رقيق أو يصدر صوتًا مجوفًا. فالتصميم الإنشائي والتدعيم والحفريات تخص المهندسين الإنشائيين المرخّصين والمقاولين المعتمدين حصرًا."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "وجّه أنابيب تصريف السطح وميول بلاط الحديقة بأمان بعيدًا عن الجدران الخارجية.",
+        "أبقِ الأحواض الثقيلة وخزانات المياه بعيدة عن البروزات والبلاطات المعلقة غير المفحوصة.",
+        "وثّق الشقوق الأرضية المتسعة أو هبوط الأرصفة أو ميلان الأسوار بصور مؤرخة.",
+        "استعن بمهندس إنشائي مرخّص قبل أي فتح جديد في الجدران أو توسعة أو تعديل في القواعد."
+      ],
+      "bad": [
+        "حفر خندق ضيق غير مدعوم ملاصق لقاعدة جدار خارجي لتمرير أنبوب ماء.",
+        "نسخ عمق القواعد وأشكال الحديد من منزل جار بُني على تربة مختلفة.",
+        "ترك صنابير الحديقة المتسربة أو المزاريب المكسورة تغمر التربة ملاصقة للجدار طوال الشتاء.",
+        "افتراض إمكانية فتح بلاطة خرسانية فوق قبو بحرية لإضافة درج أو فتحة تهوية."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "مسار انتقال الأحمال المتواصل للأسفل داخل مبنى",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "roof", "label": "السطح وخزانات المياه", "thickness": "thin" },
+          { "id": "beams", "label": "الجسور وبلاطات الأرضية", "thickness": "medium" },
+          { "id": "cols", "label": "الأعمدة والجدران الحاملة", "thickness": "medium" },
+          { "id": "foot", "label": "القواعد الخرسانية العريضة", "thickness": "thick" },
+          { "id": "soil", "label": "تربة ثابتة أو صخر سليم", "thickness": "thick" }
+        ],
+        "notes": {
+          "foot": "توزع القواعد وزن الجدار المركّز بمساحة أوسع لتثبت الأرض.",
+          "soil": "التربة المشبعة بالماء أو المتحركة تضعف المبنى كاملًا فوقها."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "مزراب خارجي يصرف مياه المطر بعيدًا عن قواعد الجدار",
+      "picture": {
+        "brief": "لقطة جانبية نهارية من مستوى الأرض لقاعدة جدار منزل مقصور أنيق تُظهر أنبوب تصريف مطر نظيفًا يسكب الماء فوق رصيف مائل يبتعد عن أساس المبنى داخل فناء جاف مرتب دون أشخاص.",
+        "alt": "أنبوب تصريف يوجّه ماء المطر عبر رصيف مائل بعيدًا عن قاعدة جدار المنزل."
+      },
+      "caption": "إبعاد ماء السطح عن التربة الملاصقة للأساسات يساعد على منع الانتفاخ والتآكل والهبوط المتفاوت."
+    },
+    {
+      "type": "image",
+      "heading": "رصيف خرساني محيطي واضح بجانب جدار بلوك خارجي",
+      "picture": {
+        "brief": "لقطة نهارية متوسطة من مستوى الأرض لممر خرساني مسطح نظيف ملاصق بانتظام للوزرة السفلية المدهونة لجدار منزل حجري مع خط فاصل سليم وواضح بين البلاطة والجدار دون أشخاص.",
+        "alt": "رصيف خرساني محيطي يمتد بانتظام بجانب قاعدة جدار المنزل."
+      },
+      "caption": "راقب الفاصل بين الرصيف المحيطي والجدران الرئيسة لأن اتساعه أو هبوطه يكشف هبوط التربة مبكرًا."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "مسار الأحمال",
+          "original": "Structural load path",
+          "meaning": "السلسلة المتواصلة من السطح والبلاطات والجسور والجدران والأعمدة والقواعد التي تنقل الوزن بأمان إلى التربة."
+        },
+        {
+          "term": "البلاطة الأرضية",
+          "original": "Slab-on-grade",
+          "meaning": "أرضية خرسانية تستقر مباشرة فوق طبقة حصوية مدكوكة وتربة مجهزة بدل عبور فراغ مفتوح."
+        },
+        {
+          "term": "البلاطة المعلقة",
+          "original": "Suspended concrete slab",
+          "meaning": "أرضية خرسانية مسلحة تعبر فراغًا مفتوحًا بين الجدران أو الجسور أو الأعمدة فوق قبو أو طابق سفلي."
+        },
+        {
+          "term": "القاعدة الشريطية",
+          "original": "Strip footing",
+          "meaning": "قاعدة خرسانية متواصلة أعرض تمتد أسفل جدار بناء لتوزيع ثقله بانتظام على تربة ثابتة."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "ينتقل كل حمل من السطح والسكان والخزانات والجدران باستمرار نحو الأعمدة والقواعد والتربة الحاملة.",
+    "ترتكز البلاطات الأرضية على طبقة تأسيس مدكوكة، بينما تعبر البلاطات المعلقة فراغات وتحوي تسليحًا مخفيًا.",
+    "توسّع القواعد الشريطية أسفل الجدار لتوزيع وزنه بأمان دون الغوص في تربة أضعف.",
+    "فحص التربة وتحديد مقاس القواعد والتسليح يخص المهندس الإنشائي وحده؛ أما المالك فيحمي تصريف المياه."
+  ],
+  "exercise": {
+    "title": "مراقبة تصريف المياه الخارجي ومسارات أحمال الجدران بأمان",
+    "steps": [
+      "سر ببطء حول محيط منزلك الخارجي فوق ممرات مستوية ثابتة وارسم مسارًا بسيطًا متجهًا للأسفل من حافة السطح نحو الجدار الظاهر.",
+      "راقب كل أنبوب تصريف مطر وصنبور خارجي ودوّن إن كان الماء يتجه بعيدًا عن قاعدة الجدار أم يتجمع بجانب الخرسانة.",
+      "افحص الفاصل الأفقي حيث يلتقي الفناء الخارجي بوزرة المنزل بحثًا عن فجوات متسعة أو آثار انجراف للتربة.",
+      "اكتب ملاحظة واحدة تشرح لماذا لا يغني مخطط قبو أو منزل مجاور عن فحص تربة مستقل يجريه المهندس."
+    ],
+    "doneWhen": "رسمت مسار حمل بسيط وسجّلت ملاحظات تصريف المياه الخارجية حول قاعدة منزلك.",
+    "safety": [
+      "ابقَ على الممرات المسطحة الآمنة خارج المبنى فقط دون الاقتراب من الحفر أو لمس أي بناء مائل.",
+      "راقب الفواصل والأنابيب والوزرة السفلية بالنظر فقط دون تحريك التربة أو أغطية الصرف المجاورة.",
+      "تواصل مع مهندس إنشائي مرخّص فور ملاحظة هبوط بلاطات أو شقوق متدرجة عريضة أو انزلاق تربة."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "ما الغاية الإنشائية الرئيسة من توسيع القاعدة الشريطية الخرسانية أسفل جدار بناء ثقيل؟",
+      "options": [
+        "منع رطوبة الأرض من الصعود إلى المداميك السفلية",
+        "جعل الجدار فوقها صلبًا بما يكفي ليقف دون أي مونة",
+        "توزيع وزن الجدار فوق تربة ثابتة أوسع للحد من الهبوط",
+        "إتاحة وضع القاعدة فوق تربة سائبة دون أي حفر"
+      ],
+      "answer": 2,
+      "explanation": "تخفض القاعدة الأعرض الضغط لكل وحدة مساحة على التربة، مما يقلّل الهبوط المتفاوت وتشقق الجدران."
+    },
+    {
+      "id": "q2",
+      "question": "كيف تختلف البلاطة الخرسانية المعلقة عن بلاطة الفناء الأرضية المرتكزة على التربة؟",
+      "options": [
+        "ترتكز البلاطة المعلقة على الحصى ولا تحتاج حديدًا داخلها",
+        "تعبر البلاطة المعلقة فراغًا على جسور وجدران وأعمدة",
+        "البلاطة المعلقة أرق فيمكن ثقبها وفتحها بحرية أكبر",
+        "تحمل البلاطة المعلقة وزنها فقط ولا تحمل أي أثاث"
+      ],
+      "answer": 1,
+      "explanation": "تحمل البلاطات المعلقة الوزن عبر فراغات مفتوحة باستخدام الجسور والتسليح المصمّم هندسيًا وليس التربة."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا ينبغي توجيه أنابيب المطر وميول الساحة بعيدًا عن قاعدة الجدران الخارجية؟",
+      "options": [
+        "لأن الماء الراكد يذيب خرسانة القواعد خلال بضعة شتاءات",
+        "لأن الماء الراكد يرصّ التربة أكثر فيدفع الجدار إلى الأعلى",
+        "لأن الماء الراكد يضعف التربة الحاملة أو ينفخها ويجرفها",
+        "لأن الماء الراكد يلطّخ الوزرة فقط فتحتاج إلى دهان جديد"
+      ],
+      "answer": 2,
+      "explanation": "يغيّر الماء المستمر قرب القواعد متانة التربة وحجمها مسببًا هبوطًا متفاوتًا وتشققات في البناء."
+    },
+    {
+      "id": "q4",
+      "question": "لماذا لا يصلح نسخ تخطيط قواعد منزل الجار حتى لتوسعة صغيرة مماثلة قريبة منه؟",
+      "options": [
+        "لأن عمق التربة والطين والرطوبة والأحمال تختلف بين المواقع",
+        "لأن التوسعة الصغيرة لا تحتاج قاعدة إذا لم يتحرك المنزل الأول",
+        "لأن المنزل الأقدم رصّ تربة المنطقة كلها بثقله وانتهى الأمر",
+        "لأن مقاس القواعد يعتمد على ارتفاع الجدار وحده وقد يختلف"
+      ],
+      "answer": 0,
+      "explanation": "تتغير ظروف التربة والأحمال كثيرًا عبر مسافات قصيرة مما يستلزم تصميمًا إنشائيًا خاصًا بكل موقع."
+    },
+    {
+      "id": "q5",
+      "question": "ماذا يحدث عندما تضعف حلقة واحدة ضمن مسار الأحمال المتواصل مثل جدار حامل؟",
+      "options": [
+        "تتحمل العناصر المجاورة حملًا إضافيًا غير مصمّمة له",
+        "يهبط الجدار قليلًا ثم يعود ليحمل الحمل نفسه كالسابق",
+        "يتشقق تشطيب الأرضية فقط ويبقى الهيكل دون أي تأثر",
+        "ينتقل الحمل مباشرة إلى التربة أسفله متجاوزًا القاعدة"
+      ],
+      "answer": 0,
+      "explanation": "تنتقل القوى فورًا نحو الجدران والجسور المجاورة مما يؤدي إلى ترخيم وتعلّق إطارات وتشققات مائلة."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.en.json b/projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.en.json
new file mode 100644
index 00000000..ffe0e05c
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-foundations-and-load-paths.en.json
@@ -0,0 +1,187 @@
+{
+  "minutes": 15,
+  "recap": "In earlier lessons you distinguished concrete, mortar, plaster, and grout and learned which building tasks cross into specialist structural or height work. Knowing where structural load paths sit protects you from disturbing parts that carry the whole building.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "Every building pushes its own weight—plus furniture, people, water tanks, and roof winds—steadily downward into the ground. Understanding that continuous invisible load path helps a homeowner spot why a tiny wall notch or wet sinking patio corner matters so much. This observation-only lesson introduces slabs, footings, and why foundation engineering never belongs to guesswork.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Tracing gravity loads downward from roof to supporting soil",
+      "body": "Gravity pulls straight down continuously on every element overhead. Roof slabs, tiles, and rooftop water tanks transfer their weight into reinforced beams and horizontal floor slabs, which feed downward into vertical concrete columns or solid load-bearing masonry walls. From there, concentrated loads widen outward through thicker footings sitting deep enough to spread weight safely over undisturbed bearing soil or rock.\n\nIf any link in that continuous chain weakens—a beam notched for a pipe, a corner footing washed out by leaking garden drains, or a load-bearing wall replaced carelessly without steel support—forces immediately redistribute into neighbouring parts not sized to hold them, causing sagging floors, sticking frames, and diagonal cracking."
+    },
+    {
+      "type": "text",
+      "heading": "Telling apart ground-bearing slabs, suspended floors, and strip footings",
+      "body": "A ground-bearing slab sits directly across a compacted gravel sub-base resting on prepared earth; it is typical of simple garden patios, garages, and ground-floor rooms carrying modest everyday weight. If soft clay soil underneath shrinks or gets waterlogged, sections settle and crack independently.\n\nA suspended concrete floor spans open space above a crawl space, basement, or lower storey—resting on beams, columns, or load-bearing walls rather than straight on soil. Its underside must never be chipped or cut blindly because hidden steel reinforcement carries bending tension. Underneath long masonry walls, a wider continuous ribbon of reinforced concrete called a strip footing distributes wall weight over a broader strip of firm earth so walls do not punch downward like sharp heels in soft mud."
+    },
+    {
+      "type": "text",
+      "heading": "Why soil bearing, steel reinforcement, and foundation design need an engineer",
+      "body": "No two building plots carry identical soil beneath the grass. Rocky ground supports far greater pressure than loose fill, seasonal clay swells when soaked and shrinks in summer heat, and high groundwater weakens slopes quickly. Choosing footing width, excavation depth, concrete grade, and reinforcement steel size and spacing requires soil investigation and structural engineering calculations—never rules of thumb copied from another house down the street.\n\nFor homeowners, responsible care means protecting what the engineer already built: keep roof downpipes and garden slopes shedding rainwater away from foundation edges, avoid planting thirsty tree roots hard against walls, and report widening cracks, tilting garden walls, or sinking slabs immediately."
+    },
+    {
+      "type": "warning",
+      "body": "Observation only: never dig beside existing building footings, chip into reinforced floor slabs or columns, or assume a wall is non-load-bearing simply because it sounds hollow or looks thin. Structural design, underpinning, and excavation work belong strictly to licensed structural engineers and permitted contractors."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Direct roof downpipes and garden paving slope safely away from outer building walls.",
+        "Keep heavy planters and decorative water tanks off unverified overhangs or suspended slabs.",
+        "Log widening ground cracks, sinking paving, or tilted garden boundaries with dated photos.",
+        "Hire a licensed structural engineer before any new wall opening, extension, or footing change."
+      ],
+      "bad": [
+        "Excavating an unbraced narrow trench flush against an exterior wall footing to bury a pipe.",
+        "Copying footing depth and steel shapes from a neighbour's house built on different soil.",
+        "Letting leaking yard taps or broken downpipes soak soil right beside foundation walls all winter.",
+        "Assuming a concrete slab above a basement may be opened freely for a new stairwell or vent."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Continuous downward load path inside a masonry building",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "roof", "label": "Roof and water tanks", "thickness": "thin" },
+          { "id": "beams", "label": "Beams and floor slabs", "thickness": "medium" },
+          { "id": "cols", "label": "Columns and bearing walls", "thickness": "medium" },
+          { "id": "foot", "label": "Wide concrete footings", "thickness": "thick" },
+          { "id": "soil", "label": "Undisturbed firm soil or rock", "thickness": "thick" }
+        ],
+        "notes": {
+          "foot": "Footings spread concentrated wall weight wide so ground holds steady.",
+          "soil": "Waterlogged or shifting soil weakens the entire building above."
+        }
+      }
+    },
+    {
+      "type": "image",
+      "heading": "Exterior downpipe shedding rainwater away from wall footings",
+      "picture": {
+        "brief": "Daylight ground-level side view of a neat exterior rendered house wall base showing a clean gutter downpipe discharging rainwater onto a sloped paved apron leading away from the building foundation, dry tidy yard, no people.",
+        "alt": "Downpipe directing roof rainwater across sloped paving safely away from the house wall base."
+      },
+      "caption": "Keeping roof water away from soil next to foundations helps prevent swelling, erosion, and uneven settlement."
+    },
+    {
+      "type": "image",
+      "heading": "Visible concrete ground apron alongside an outer block wall",
+      "picture": {
+        "brief": "Medium daylight outdoor ground-level view of a clean flat concrete perimeter walkway sitting neatly against the painted lower plinth of a residential masonry house, crisp intact joint line between slab and wall, no people.",
+        "alt": "Concrete perimeter apron running neatly alongside the lower base of a rendered house wall."
+      },
+      "caption": "Watch the joint between perimeter paving and main walls—dropping gaps show soil settlement early."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Load path",
+          "original": "Structural load path",
+          "meaning": "The continuous chain of roof, slabs, beams, walls, columns, and footings guiding building weight safely into soil."
+        },
+        {
+          "term": "Ground-bearing slab",
+          "original": "Slab-on-grade",
+          "meaning": "A concrete floor resting directly across compacted gravel and prepared soil rather than spanning empty space."
+        },
+        {
+          "term": "Suspended floor",
+          "original": "Suspended concrete slab",
+          "meaning": "A reinforced concrete floor bridging open space between walls, beams, or columns above a basement or lower room."
+        },
+        {
+          "term": "Strip footing",
+          "original": "Strip footing",
+          "meaning": "A continuous wider concrete base sitting beneath a masonry wall to spread load evenly onto firm bearing earth."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Every load—roof, people, water tanks, and walls—travels continuously down into columns, footings, and bearing soil.",
+    "Ground-bearing slabs rest on compacted sub-base; suspended slabs span open rooms and carry hidden reinforcement steel.",
+    "Strip footings widen wall bases so heavy masonry spreads weight safely without sinking into softer soil.",
+    "Soil investigation, footing sizing, and steel design belong strictly to structural engineers; owners protect drainage around walls."
+  ],
+  "exercise": {
+    "title": "Observe exterior drainage and wall load paths safely",
+    "steps": [
+      "Walk slowly around the outside perimeter of your home on firm flat paths and sketch one simple downward path from roof edge to visible ground wall.",
+      "Observe every gutter downpipe and outdoor tap, noting whether water runs cleanly away from the wall base or puddles beside concrete edges.",
+      "Inspect the horizontal seam where outdoor patios meet the house plinth for widened dropping gaps or soil washout marks.",
+      "Record one note explaining why the plan of a basement or a neighbouring house never replaces soil checks by an engineer."
+    ],
+    "doneWhen": "You have traced a simple load path diagram and logged exterior drainage risks around your home's outer base.",
+    "safety": [
+      "Stay strictly on safe flat walkways around the building exterior without entering open pits or touching leaning masonry.",
+      "Observe seams, downpipes, and lower wall plinths visually only without disturbing soil or nearby drainage grates.",
+      "Contact a licensed structural engineer promptly if you spot sinking slabs, wide stepped wall cracks, or moving soil slopes."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "What is the main structural purpose of widening a concrete strip footing underneath a heavy masonry wall?",
+      "options": [
+        "Keeping ground moisture from climbing up into the lowest courses",
+        "Making the wall above it stiff enough to stand without any mortar",
+        "Spreading wall weight across wider firm soil to curb sinking",
+        "Letting the footing sit on top of loose soil without any digging"
+      ],
+      "answer": 2,
+      "explanation": "A wider concrete footing lowers pressure per area on the earth underneath, reducing uneven settlement and wall cracking."
+    },
+    {
+      "id": "q2",
+      "question": "How does a suspended concrete floor differ from a ground-bearing concrete patio slab?",
+      "options": [
+        "Suspended floors rest on gravel and need no steel inside them",
+        "Suspended floors span open space on beams, walls, or columns",
+        "Suspended floors are thinner, so they can be drilled more freely",
+        "Suspended floors carry only their own weight and no furniture"
+      ],
+      "answer": 1,
+      "explanation": "Suspended slabs carry weight across empty spans using engineered beams and reinforcement, never plain earth support underneath."
+    },
+    {
+      "id": "q3",
+      "question": "Why should a homeowner direct rainwater downpipes and yard slopes away from the base of outer walls?",
+      "options": [
+        "Standing water makes the footing concrete dissolve over a few winters",
+        "Standing water presses the soil tighter, so the wall is pushed upward",
+        "Standing water softens, swells, or erodes bearing soil near footings",
+        "Standing water only stains the plinth, which then needs new paint"
+      ],
+      "answer": 2,
+      "explanation": "Persistent water next to footings changes soil strength and volume, leading to differential settlement and cracked masonry."
+    },
+    {
+      "id": "q4",
+      "question": "Why is copying a neighbour's footing layout unsuitable even for a similar small masonry extension nearby?",
+      "options": [
+        "Soil depth, clay content, moisture, and loads differ from plot to plot",
+        "A small extension needs no footing if the first house has not moved",
+        "The older house has already pressed all the soil in the area firm",
+        "Footing sizes depend only on the wall height, which may be different"
+      ],
+      "answer": 0,
+      "explanation": "Underground soil conditions and building loads vary sharply across short distances, requiring site-specific structural engineering."
+    },
+    {
+      "id": "q5",
+      "question": "What happens when one link inside a continuous structural load path—such as a bearing wall—is weakened?",
+      "options": [
+        "Nearby elements pick up extra load they were not sized to carry",
+        "The wall settles a little, then carries the same load as before",
+        "Only the floor finish cracks, while the structure stays unaffected",
+        "The load goes straight into the soil beneath and skips the footing"
+      ],
+      "answer": 0,
+      "explanation": "Forces shift immediately to adjacent walls, beams, or slabs, causing sagging, sticking frames, and diagonal cracking."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.ar.json b/projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.ar.json
new file mode 100644
index 00000000..79336e50
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/construction/const-grouting-and-movement-joints.ar.json
@@ -0,0 +1,202 @@
+{
+  "minutes": 15,
+  "recap": "في الدرس السابق تحققت من استواء السطح ومشّطت خطوط لاصق متوازية وضبطت استقامة البلاط دون تفاوت ارتفاع. وبعد جفاف اللاصق وفق تعليمات الكيس وإزالة الفواصل تأتي مرحلة الروبة والسيليكون المرن لإنهاء الفواصل بنظافة.",
+  "objectiveBlocks": [0, 1, 2],
+  "intro": "فواصل الروبة النظيفة وزوايا السيليكون المتقنة تمنح البلاط مظهرًا احترافيًا—بينما يفسد الضباب الجاف المتروك فوق البلاط أو تشقق الروبة الصلبة في زوايا الدش كامل الغرفة. اختيار الروبة الصحيحة وكبسها مائلًا ومسحها برفق وسد زوايا الحركة بالسيليكون المرن يمنحك نتيجة تدوم طويلًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "مطابقة الروبة الخشنة أو الناعمة أو المقاومة للبقع مع عرض الفاصل",
+      "body": "اقرأ دائمًا مدى عرض الفاصل وتحذيرات البلاط على كيس الروبة قبل الخلط. تنساب الروبة الناعمة (دون رمل) بسلاسة داخل الفواصل الضيقة دون حبيبات خشنة، وهي مثالية للسيراميك المزجج الحساس والفسيفساء الزجاجية والرخام المصقول الذي تخدشه الحبيبات الرملية بسهولة.\n\nأما الروبة الخشنة (بالرمل) فتمزج رملًا ناعمًا حادًا لمقاومة الانكماش والتشقق داخل الفواصل الأعرض—مع التحقق من ملاءمتها قبل وضعها فوق الأحجار المصقولة. وللمطابخ عالية الدهون وجدران الدش الصعبة، تقاوم الروبة المعدّلة بالبوليمر المقاومة للبقع أو الإيبوكسي الاسوداد والعفن والتنظيف المتكرر أفضل بكثير من الإسمنت العادي، مع الالتزام الدقيق بزمن التشغيل لأن الإيبوكسي يتصلب بعناد إذا تُرك على وجه البلاط."
+    },
+    {
+      "type": "text",
+      "heading": "كبس الروبة مائلًا بالمالج المطاطي وتنظيف الضباب بنظافة",
+      "body": "أزل جميع الفواصل البلاستيكية واكشط أي نتوءات لاصق جافة أعلى من مستوى التزجيج قبل الروبة كي لا تظهر بقع داكنة من تحتها. أمسك مالج الروبة المطاطي بزاوية مائلة وامسح بثبات بشكل قطري مائل عبر الشبكة، لأن السحب المستقيم بمحاذاة الفاصل يجرف المعجون خارج الفتحة مجددًا.\n\nوما إن تبدأ الروبة الطازجة بالتغبيش المطفأ على وجه البلاط وفق زمن الانتظار على الكيس، امسح برفق بحركات دائرية بإسفنجة بلاط كبيرة معصورة جيدًا ومغسولة باستمرار في ماء نظيف. لا تُبقِ الإسفنجة مشبعة تقطر ماءً أبدًا لأن غمر الفاصل يخفف الصبغة ويضعف الروبة ويترك لونًا مبقعًا. وبعد جفاف الضباب قليلًا يُلمّع الوجه بقطعة مايكروفايبر جافة ناعمة."
+    },
+    {
+      "type": "text",
+      "heading": "لماذا تحتاج الزوايا والتقاء الأسطح والفواصل المحيطية إلى سيليكون مرن",
+      "body": "أكثر شقوق الحمام شيوعًا تظهر عموديًا داخل زوايا جدران الدش أو حيث تلتقي الجدران المبلّطة بحوض الاستحمام والأرضيات والأسطح. فالمواد المختلفة تتمدد وتستقر وتنثني بنسب مختلفة قليلًا عند تدفق الماء الساخن أو تغيّر الفصول. والروبة الإسمنتية الصلبة شبه معدومة المرونة، فكثيرًا ما تتشقق خلال أشهر وتسمح بتسرب ماء الدش خلف الجدران إلى الغرف المجاورة.\n\nأبقِ كل تغيّر مستوى داخلي والتقاء أحواض الاستحمام وخلف المغاسل والفواصل المحيطية خالية تمامًا من الروبة الصلبة. وبعد الجفاف والنظافة التامة ضع خطًا متصلًا من سيليكون صحي مقاوم للعفن وملّسه بسلاسة لتصريف الماء بينما تتحرك الأسطح بحرية."
+    },
+    {
+      "type": "warning",
+      "body": "لا تضع الروبة فوق لاصق رطب غير مكتمل الجفاف—انتظر كامل مدة الكيس كي تخرج الرطوبة المحبوسة دون تبقيع أو تفكك. وارتدِ القفازات المقاومة للماء ونظارات السلامة وكمامة غبار محكمة عند خلط مسحوق الروبة، وهوِّ الحمام جيدًا أثناء جفاف السيليكون."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "طابق الروبة الناعمة للبلاط المصقول والفواصل الضيقة، والخشنة للفواصل الأعرض.",
+        "اسحب مالج الروبة المطاطي مائلًا عبر الخطوط لكبس الفواصل دون جرف المعجون.",
+        "اغسل واعصر إسفنجة البلاط شبه جافة بين مسحات التنظيف الدائرية الخفيفة.",
+        "أغلق التقاء الجدار بالأرض وزوايا الدش وحواف الأحواض بسيليكون مرن مقاوم للعفن."
+      ],
+      "bad": [
+        "ملء زوايا الدش الداخلية وحواف الأحواض بروبة إسمنتية صلبة بدل السيليكون.",
+        "سحب المالج المطاطي مستقيمًا مع الفاصل مما يجرف نصف الروبة الطازجة للخارج.",
+        "ترك غشاء الروبة الجاف السميك لليوم التالي فوق بورسلان خشن يصعب فركه لاحقًا.",
+        "غسل الفواصل الطازجة بإسفنجة مبللة تقطر ماءً فتضعف اللون وتتركه مبقعًا."
+      ]
+    },
+    {
+      "type": "order",
+      "heading": "التسلسل المنظم لإنهاء الروبة وزوايا السيليكون",
+      "items": [
+        "تحقق من جفاف اللاصق وأزل الفواصل واكشط الزوائد وأبقِ زوايا تغيّر المستوى فارغة.",
+        "اخلط الروبة وفق حدود ماء الكيس واكبسها مائلًا بالمالج المطاطي وأزل الفائض.",
+        "انتظر الضباب المطفأ ثم امسح بإسفنجة معصورة جيدًا ولمّع المسحوق الجاف بقطعة قماش.",
+        "بعد الجفاف والنظافة الكاملة سد الزوايا والمحيط بسلاسة بالسيليكون المرن."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "لقطة نهارية قريبة ليد بقفاز تمسك مالج روبة مطاطيًا أسود مائلًا بزاوية قطرية فوق بلاط أرضية فاتح لكبس روبة رمادية ناعمة داخل الفواصل النظيفة، دون ظهور الوجه.",
+            "alt": "مالج روبة مطاطي يكبس الروبة الرمادية مائلًا عبر فواصل بلاط الأرضية."
+          }
+        },
+        {
+          "step": 3,
+          "picture": {
+            "brief": "لقطة نهارية قريبة لخط سيليكون مرن أبيض ناعم ومتقن يغلق الزاوية الداخلية بين بلاط جدار دش فاتح وحافة الأرضية البيضاء بتشطيب نظيف، دون أشخاص.",
+            "alt": "خط سيليكون مرن أملس يغلق الزاوية بين جدار الدش والأرضية."
+          }
+        }
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "الروبة الصلبة في الفواصل المسطحة مقابل السيليكون المرن بالزوايا",
+      "spec": {
+        "type": "compare",
+        "right": {
+          "type": "section",
+          "direction": "top_to_bottom",
+          "layers": [
+            { "id": "rw", "label": "وجه جدار البلاط", "thickness": "thin" },
+            { "id": "rs", "label": "خط سيليكون صحي مرن", "thickness": "thin" },
+            { "id": "rf", "label": "الأرضية أو حافة الحوض", "thickness": "medium" }
+          ]
+        },
+        "wrong": {
+          "type": "section",
+          "direction": "top_to_bottom",
+          "layers": [
+            { "id": "ww", "label": "تحرك طفيف في الجدار", "thickness": "thin" },
+            { "id": "wg", "label": "تشقق الروبة الصلبة", "thickness": "thin" },
+            { "id": "wf", "label": "تسرب الماء خلف الجدار", "thickness": "medium" }
+          ]
+        },
+        "reason": "تتمدد الأسطح المتقابلة بنسب مختلفة؛ فيتمدد السيليكون بأمان بينما تنشطر الروبة الصلبة."
+      }
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "ضباب الروبة",
+          "original": "Grout haze",
+          "meaning": "غشاء غباري رقيق يبقى على تزجيج البلاط بعد الروبة ويُمسح بسهولة بعد تماسك الفواصل قليلًا."
+        },
+        {
+          "term": "تغيّر المستوى",
+          "original": "Plane change / internal corner",
+          "meaning": "أي زاوية التقاء يتحول عندها سطح لآخر—كجدار مع أرضية أو حوض—وتتطلب سيليكون مرنًا."
+        },
+        {
+          "term": "الروبة الناعمة",
+          "original": "Unsanded / fine grout",
+          "meaning": "روبة ناعمة بلا رمل مخصصة للفواصل الضيقة والرخام المصقول والزجاج كي لا تخدش الوجه."
+        },
+        {
+          "term": "مالج الروبة المطاطي",
+          "original": "Rubber grout float",
+          "meaning": "وسادة مطاطية كثيفة بمقبض علوي تُمرّر مائلًا لكبس الفواصل دون خدش سطح البلاط."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "طابق الروبة الناعمة للفواصل الضيقة والسطوح الحساسة، والخشنة أو المقاومة للبقع للفواصل الأعرض والرطبة.",
+    "أزل الفواصل واكشط اللاصق الزائد قبل الروبة، واسحب المالج المطاطي مائلًا عبر الخطوط.",
+    "اعصر إسفنجة التنظيف شبه جافة بين المسحات لأن الماء الزائد يبهت اللون ويضعف الفواصل.",
+    "أبقِ كل زاوية داخلية وحافة حوض وفاصل محيطي خاليًا من الروبة الصلبة وأغلقه بالسيليكون المرن."
+  ],
+  "exercise": {
+    "title": "فحص فواصل بلاط الحمام وخطوط السيليكون عند الزوايا",
+    "steps": [
+      "عاين داخل حمامك أو مطبخك الفواصل المسطحة مقارنةً بالزوايا التي يلتقي فيها الجدار بالأرضية أو الحوض أو السطح.",
+      "دوّن ما إذا كانت كل زاوية داخلية مغلقة بسيليكون مرن أم بروبة صلبة متشققة وارسم أي فجوة قد يدخلها الماء.",
+      "تحقّق بالنظر مما إذا كانت الفواصل المسطحة ممتلئة وملساء أم منخورة أو غامقة أو متفتتة.",
+      "سجّل حركة المالج المائلة وعادة عصر الإسفنجة جيدًا لتطبيقها عند أي تجديد روبة قادم."
+    ],
+    "doneWhen": "دققت الفواصل المسطحة الصلبة مقابل زوايا السيليكون المرنة بوضوح على الورق.",
+    "safety": [
+      "راقب زوايا الحمام الجافة النظيفة بالنظر فقط دون كشط السيليكون السليم أو لمس المراوح التالفة.",
+      "هوِّ الحمام جيدًا عند تنظيف العفن الخفيف أو تجديد السيليكون مستقبلًا.",
+      "استخدم منظفات متعادلة لطيفة للحجر الطبيعي بدل مزيلات التكلس الحمضية القوية."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا تُغلق زوايا جدران الدش والتقاء الأحواض بسيليكون مرن بدل الروبة الإسمنتية الصلبة؟",
+      "options": [
+        "تتحرك الأسطح عند الزوايا فتشقّ الروبة الصلبة سريعًا",
+        "يلتصق السيليكون بالبلاط المبتل فتُغلق الزوايا في أي وقت",
+        "الروبة عازلة للماء لكنها أسمك من أن تُضغط داخل الزاوية",
+        "السيليكون أقوى من الروبة وهو الذي يثبّت الجدارين معًا"
+      ],
+      "answer": 0,
+      "explanation": "تتمدد الجدران والأرضيات والأحواض بنسب مختلفة؛ ويمتص السيليكون المرن هذه الحركة دون تشقق."
+    },
+    {
+      "id": "q2",
+      "question": "لماذا يُمرّر مالج الروبة المطاطي مائلًا عبر فواصل البلاط بدل سحبه مستقيمًا معها؟",
+      "options": [
+        "يخدش السحب المستقيم مع الخطوط التزجيج عند حواف البلاط",
+        "يحبس السحب المستقيم مع الخطوط فقاعات هواء عميقة في الروبة",
+        "يجرف السحب المستقيم مع الخطوط الروبة الطازجة خارج الفاصل",
+        "يجعل السحب المستقيم الروبة تتصلب قبل مسح الفائض عنها"
+      ],
+      "answer": 2,
+      "explanation": "يسمح العبور المائل فوق حافتي البلاط بكبس الفواصل كاملة بدل نزول المالج داخلها وجرف المعجون."
+    },
+    {
+      "id": "q3",
+      "question": "ماذا يحدث عند مسح الفواصل الجديدة بإسفنجة مبللة تقطر ماءً بدل إسفنجة معصورة شبه جافة؟",
+      "options": [
+        "يخفّف الماء الصبغة ويضعف متانة الفواصل بعد جفافها",
````

Cut off after 3000 of 21321 lines. See the rest with: git show b0318d72
