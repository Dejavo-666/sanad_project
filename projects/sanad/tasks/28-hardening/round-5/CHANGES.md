# What git recorded, round 5

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `ffd3b3b5`

## Files changed by this task so far

```
 projects/sanad/product/.gitattributes                                       |   1 +
 projects/sanad/product/.gitignore                                           |   1 +
 projects/sanad/product/README.md                                            |  70 ++--
 projects/sanad/product/docs/ARCHITECTURE.md                                 | 119 ++++++
 projects/sanad/product/docs/GOING-ONLINE.md                                 |  98 +++++
 projects/sanad/product/docs/GUIDE.ar.md                                     | 349 ++++++++++++++++++
 projects/sanad/product/docs/GUIDE.en.md                                     | 349 ++++++++++++++++++
 projects/sanad/product/docs/SECURITY.md                                     | 214 +++++++++++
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
 294 files changed, 17678 insertions(+), 1103 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/docs/GUIDE.ar.md b/projects/sanad/product/docs/GUIDE.ar.md
index 0179ef5f..ee640967 100644
--- a/projects/sanad/product/docs/GUIDE.ar.md
+++ b/projects/sanad/product/docs/GUIDE.ar.md
@@ -200,6 +200,7 @@ npx tsx scripts/reset-password.ts <email>
 
 - في أعمال **للمختصين فقط** (خطوط الغاز، لوحات الكهرباء، الفرامل والتوجيه، دخول الخزانات)، يعرض سند **هذا العمل يحتاج إلى مختص** دون خطوات إصلاح، ويكتفي بشرح ما يحدث وتأمين المكان وما تجهّزه للمختص.
 - في الأعمال ذات **خطورة عالية** أشّر كل بند تحت **أكد كل بند سلامة قبل البدء** قبل إنشاء الدليل وقبل تجاوز الخطوة الأولى.
+- عندما تغيّر وصف العمل أو المنتج المؤكَّد أو تصميم الري، يفحص سند العمل من جديد وقد يطلب منك تأشير المربعات مرة أخرى. إذا ظهر في الدليل **يُعدّ هذا العمل الآن أخطر مما كان عند كتابة الدليل**، فتوقف عن العمل به واقرأ **فحص السلامة** في صفحة المشروع.
 - في **المساعدة المباشرة**، تؤدي علامات الخطر أو فشل محاولتين إلى قرار **توقف**.
 
 ### مساعدة الطوارئ
diff --git a/projects/sanad/product/docs/GUIDE.en.md b/projects/sanad/product/docs/GUIDE.en.md
index f297c621..949ed5fb 100644
--- a/projects/sanad/product/docs/GUIDE.en.md
+++ b/projects/sanad/product/docs/GUIDE.en.md
@@ -200,6 +200,7 @@ Fixed safety rules cannot be lowered by the AI or any setting.
 
 - For **Professional only** work (gas lines, live mains panels, brakes, steering, entering a tank), Sanad shows **This work needs a professional**. It gives no repair steps—only what is happening, how to make the area safe, what to prepare and whom to call.
 - For **High risk** work, tick every box under **Confirm every safety item before starting** before creating a guide and before leaving step 1.
+- When you change the description, the confirmed product or the irrigation design, Sanad checks the work again and may ask you to tick the boxes again. If a guide shows **This job is now judged more dangerous than when the guide was written**, stop working from it and read **Safety check** on the project page.
 - In **Live help**, danger signs or two failed attempts trigger **Stop**.
 
 ### Emergency help
diff --git a/projects/sanad/product/docs/SECURITY.md b/projects/sanad/product/docs/SECURITY.md
index 75a5fc3b..c48390d9 100644
--- a/projects/sanad/product/docs/SECURITY.md
+++ b/projects/sanad/product/docs/SECURITY.md
@@ -113,7 +113,10 @@ private data.
 - Where the app can do its work without the AI, the person is not refused.
   Over the limit the AI is left out: risk assessments (60/hour, then the
   written safety rules decide without it; they always run, and a higher level
-  that the AI gave earlier stays until the AI answers again), document passages
+  that the AI gave earlier stays until the AI answers again; a job is assessed
+  again when its description, confirmed product or farm design changes, its
+  safety boxes are then asked again, and a late answer for an older description
+  is not saved), document passages
   (300/hour, then word search), similar records (120/hour, then words), global
   search (120/hour, then no search by meaning), record summaries (90/hour,
   then the record is saved without AI wording), project category suggestions
diff --git a/projects/sanad/product/messages/ar/guides.json b/projects/sanad/product/messages/ar/guides.json
index 3d585801..720f1255 100644
--- a/projects/sanad/product/messages/ar/guides.json
+++ b/projects/sanad/product/messages/ar/guides.json
@@ -73,6 +73,7 @@
     "descriptionRequired": "صف العمل بتفصيل أكبر قبل إنشاء الدليل.",
     "riskAssessmentRequired": "أجرِ فحص السلامة قبل إنشاء الدليل.",
     "safetyConfirmationRequired": "أكّد كل عناصر السلامة قبل إنشاء الدليل.",
+    "safetyLevelChanged": "تغيّر المشروع وأصبح مستوى خطورته أعلى. اقرأ فحص السلامة وأشّر كل مربع يطلبه، ثم أنشئ الدليل من جديد.",
     "generationFailed": "تعذّر إكمال الدليل في مرحلة {stage}. يمكنك البدء من جديد وسيكمل من المراحل المنجزة.",
     "notAvailable": "المساعد الذكي غير متاح الآن، لذلك لا يمكن إنشاء دليل."
   }
diff --git a/projects/sanad/product/messages/ar/safety.json b/projects/sanad/product/messages/ar/safety.json
index a18cb854..d7e057e3 100644
--- a/projects/sanad/product/messages/ar/safety.json
+++ b/projects/sanad/product/messages/ar/safety.json
@@ -9,6 +9,11 @@
     "title": "فحص السلامة",
     "description": "قواعد السلامة الثابتة تفحص هذا المشروع. لا يستطيع الذكاء الاصطناعي خفض المستوى."
   },
+  "checkAgain": {
+    "title": "لم يكتمل فحص السلامة",
+    "body": "تغيّر المشروع أثناء فحصه. أعد الفحص قبل أن تبدأ العمل.",
+    "action": "أعد الفحص"
+  },
   "professionalOnly": {
     "short": "لا تقم بهذا العمل بنفسك",
     "title": "هذا العمل يحتاج إلى مختص",
diff --git a/projects/sanad/product/messages/ar/workspace.json b/projects/sanad/product/messages/ar/workspace.json
index 69ffa5a9..8307a3c5 100644
--- a/projects/sanad/product/messages/ar/workspace.json
+++ b/projects/sanad/product/messages/ar/workspace.json
@@ -33,6 +33,11 @@
   "createFailed": "تعذّر بدء إنشاء الدليل. من فضلك حاول مرة أخرى.",
   "createBlocked": "أكمل العناصر المطلوبة أعلاه قبل إنشاء الدليل.",
   "jobFailed": "تعذّر إكمال الدليل. يمكنك المحاولة مرة أخرى وسيكمل من المراحل المنجزة.",
+  "riskRaised": {
+    "title": "يُعدّ هذا العمل الآن أخطر مما كان عند كتابة الدليل",
+    "high": "لا تكمل العمل بهذا الدليل. اقرأ فحص السلامة في صفحة المشروع، وأشّر كل مربع فيه، ثم أنشئ إصداراً جديداً من الدليل.",
+    "professionalOnly": "توقف عن العمل بهذا الدليل: أصبح هذا العمل للمختصين فقط. اقرأ فحص السلامة في صفحة المشروع واتصل بمختص."
+  },
   "sectionMenu": "أقسام الدليل",
   "sectionsToggle": "الأقسام",
   "sections": {
diff --git a/projects/sanad/product/messages/en/guides.json b/projects/sanad/product/messages/en/guides.json
index b4006a70..28155990 100644
--- a/projects/sanad/product/messages/en/guides.json
+++ b/projects/sanad/product/messages/en/guides.json
@@ -73,6 +73,7 @@
     "descriptionRequired": "Describe the work in more detail before making a guide.",
     "riskAssessmentRequired": "Run the safety check before making a guide.",
     "safetyConfirmationRequired": "Confirm every safety item before making a guide.",
+    "safetyLevelChanged": "The project was changed and its safety level is higher now. Read the safety check, tick every box it asks for, then make the guide again.",
     "generationFailed": "The guide could not be finished at the {stage} stage. You can start it again and it will continue from the finished stages.",
     "notAvailable": "The AI assistant is not available right now, so a guide cannot be generated."
   }
diff --git a/projects/sanad/product/messages/en/safety.json b/projects/sanad/product/messages/en/safety.json
index bb444186..7127a356 100644
--- a/projects/sanad/product/messages/en/safety.json
+++ b/projects/sanad/product/messages/en/safety.json
@@ -9,6 +9,11 @@
     "title": "Safety check",
     "description": "Fixed safety rules check this project. The AI cannot lower the level."
   },
+  "checkAgain": {
+    "title": "The safety check is not finished",
+    "body": "The project was changed while it was being checked. Check it again before you start work.",
+    "action": "Check again"
+  },
   "professionalOnly": {
     "short": "Do not do this yourself",
     "title": "This work needs a professional",
diff --git a/projects/sanad/product/messages/en/workspace.json b/projects/sanad/product/messages/en/workspace.json
index 0e930743..0955701d 100644
--- a/projects/sanad/product/messages/en/workspace.json
+++ b/projects/sanad/product/messages/en/workspace.json
@@ -33,6 +33,11 @@
   "createFailed": "We could not start your guide. Please try again.",
   "createBlocked": "Finish the required items above before making a guide.",
   "jobFailed": "The guide could not be finished. You can try again and it will continue from the finished stages.",
+  "riskRaised": {
+    "title": "This job is now judged more dangerous than when the guide was written",
+    "high": "Do not go on with this guide. Read the safety check on the project page, tick every box there, then make a new version of the guide.",
+    "professionalOnly": "Stop working from this guide: this job is now for a professional only. Read the safety check on the project page and call a professional."
+  },
   "sectionMenu": "Guide sections",
   "sectionsToggle": "Sections",
   "sections": {
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
index 07d69000..cf5fddb4 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
@@ -28,6 +28,7 @@ import {
   getGuideState,
   getProgress,
 } from '@/modules/guides/service';
+import { GuideRiskNotice } from '@/modules/guides/components/GuideRiskNotice';
 import { GuideMaterialsPanel } from '@/modules/guides/components/GuideMaterialsPanel';
 import {
   GuideField,
@@ -42,7 +43,9 @@ import { FinishPanel } from '@/modules/guides/components/slots/FinishPanel';
 import { GuideNotice } from '@/modules/guides/components/slots/GuideNotice';
 import { shouldShowFirstGuideShareNoticeForProject } from '@/modules/fixes/service';
 import type { GuidePreparation } from '@/modules/guides/types';
+import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
 import { getProject } from '@/modules/projects/service';
+import { maxRiskLevel } from '@/modules/safety/types';
 import { isAppError } from '@/lib/errors';
 import { requirePageUser } from '@/server/auth';
 
@@ -123,6 +126,7 @@ export default async function GuidePage({
     );
   }
 
+  const risk = await ensureRiskAssessment(project);
   const [progress, checklist, facts, showShareFixesNotice] = await Promise.all([
     getProgress(project.id, {
       userId: user.id,
@@ -236,7 +240,7 @@ export default async function GuidePage({
           <Badge tone="primary">
             {t('versionLabel', { version: guide.version })}
           </Badge>
-          <RiskBadge level={guide.riskLevel} />
+          <RiskBadge level={maxRiskLevel(guide.riskLevel, risk.level)} />
           <TrustBadge level={guide.trust} />
           {readOnly ? (
             <Badge tone="neutral">{t('oldVersion')}</Badge>
@@ -245,6 +249,12 @@ export default async function GuidePage({
           )}
         </div>
 
+        <GuideRiskNotice
+          projectId={project.id}
+          guideLevel={guide.riskLevel}
+          currentLevel={risk.level}
+        />
+
         {readOnly ? (
           <div data-testid="guide-read-only-notice">
             <Notice tone="info">{t('readOnlyNotice')}</Notice>
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
index 13ccca7b..661ae516 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
@@ -25,9 +25,12 @@ import {
   GuideLocaleProvider,
   GuideText,
 } from '@/modules/guides/components/GuideText';
+import { GuideRiskNotice } from '@/modules/guides/components/GuideRiskNotice';
 import { PrintButton } from '@/modules/guides/components/PrintButton';
 import type { GuidePreparation } from '@/modules/guides/types';
+import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
 import { getProject } from '@/modules/projects/service';
+import { maxRiskLevel } from '@/modules/safety/types';
 import { isAppError } from '@/lib/errors';
 import { requirePageUser } from '@/server/auth';
 
@@ -94,6 +97,7 @@ export default async function GuidePrintPage({
     );
   }
 
+  const risk = await ensureRiskAssessment(project);
   const facts = await listFacts(project.id);
   const content = guide.content;
   const guideQuery = selected.isActive
@@ -138,10 +142,16 @@ export default async function GuidePrintPage({
         <Badge tone="primary">
           {t('versionLabel', { version: guide.version })}
         </Badge>
-        <RiskBadge level={guide.riskLevel} />
+        <RiskBadge level={maxRiskLevel(guide.riskLevel, risk.level)} />
         <TrustBadge level={guide.trust} />
       </div>
 
+      <GuideRiskNotice
+        projectId={project.id}
+        guideLevel={guide.riskLevel}
+        currentLevel={risk.level}
+      />
+
       <Card padding="md" data-testid="print-check-values">
         <p className="text-base font-semibold text-ink">
           {t('meta.valuesToCheck', { count: valuesToCheck.length })}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
index e1494995..69e4f018 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
@@ -18,7 +18,7 @@ import { StepWorkspace } from '@/modules/guides/components/StepWorkspace';
 import { StepAssistant } from '@/modules/guides/components/slots/StepAssistant';
 import { StepVisuals } from '@/modules/guides/components/slots/StepVisuals';
 import { getProject } from '@/modules/projects/service';
-import { getRisk } from '@/modules/safety/service';
+import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
 import { isAppError } from '@/lib/errors';
 import { requirePageUser } from '@/server/auth';
 
@@ -97,14 +97,15 @@ export default async function GuideStepPage({
     notFound();
   }
 
-  const [progress, checklist, facts, risk] = await Promise.all([
+  // First the level, then the boxes: a new assessment writes the boxes again.
+  const risk = await ensureRiskAssessment(project);
+  const [progress, checklist, facts] = await Promise.all([
     getProgress(project.id, { userId: user.id, guideId: guide.id }),
     getChecklist(project.id, { userId: user.id }),
     listFacts(project.id),
-    getRisk(project.id),
   ]);
 
-  const safetyItems = (risk?.requirements ?? []).map((requirement) => ({
+  const safetyItems = risk.requirements.map((requirement) => ({
     itemKey: requirement.itemKey,
     label:
       pageLocale === 'ar'
@@ -127,6 +128,7 @@ export default async function GuideStepPage({
       initialProgress={progress}
       initialChecklist={checklist}
       safetyItems={safetyItems}
+      currentRiskLevel={risk.level}
       readOnly={readOnly}
       untranslatedStep={untranslatedStep}
       visualsSlot={
diff --git a/projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx b/projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx
index e3eed9eb..145b3a38 100644
--- a/projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx
+++ b/projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx
@@ -128,6 +128,13 @@ export function AssistantPanel({
   const [safetyChecks, setSafetyChecks] = useState<AssistantSafetyItem[]>(
     () => safetyItems.map((item) => ({ ...item })),
   );
+  // When the job changed, the page brings other boxes, or the same ones unticked.
+  const savedChecks = JSON.stringify(safetyItems);
+  const [shownChecks, setShownChecks] = useState(savedChecks);
+  if (shownChecks !== savedChecks) {
+    setShownChecks(savedChecks);
+    setSafetyChecks(safetyItems.map((item) => ({ ...item })));
+  }
   const limitNoticeRef = useRef<HTMLDivElement | null>(null);
 
   useEffect(() => {
diff --git a/projects/sanad/product/src/modules/assistant/context.ts b/projects/sanad/product/src/modules/assistant/context.ts
index 9f976d7e..f6aa5ac3 100644
--- a/projects/sanad/product/src/modules/assistant/context.ts
+++ b/projects/sanad/product/src/modules/assistant/context.ts
@@ -47,7 +47,7 @@ import type {
   ConfirmedProduct,
   MeasurementView,
 } from '@/modules/identification/types';
-import { getRisk } from '@/modules/safety/service';
+import { getCurrentRisk } from '@/modules/safety/service';
 import { maxRiskLevel } from '@/modules/safety/types';
 import type { RiskAssessment } from '@/modules/safety/types';
 import { findVerifiedCommunitySolutions } from '@/modules/community/similar-provider';
@@ -497,9 +497,11 @@ export async function loadAssistantContext(
       ? (guide.content.steps.find((entry) => entry.key === stepKey) ?? null)
       : null;
 
+  // The job as it is now, and before the ticked boxes are read: a new
+  // assessment writes the boxes again.
+  const risk = await getCurrentRisk(projectId, { db, ai: opts.ai });
   const [
     product,
-    risk,
     measurements,
     facts,
     progressRows,
@@ -508,7 +510,6 @@ export async function loadAssistantContext(
     conversationRow,
   ] = await Promise.all([
     getConfirmedProduct(userId, projectId, { db }).catch(() => null),
-    getRisk(projectId, { db }).catch(() => null),
     listMeasurements(projectId, { db, locale }).catch(() => []),
     listFacts(projectId, { verified: true, db }).catch(() => []),
     db
diff --git a/projects/sanad/product/src/modules/assistant/service.ts b/projects/sanad/product/src/modules/assistant/service.ts
index d85ed651..70203b01 100644
--- a/projects/sanad/product/src/modules/assistant/service.ts
+++ b/projects/sanad/product/src/modules/assistant/service.ts
@@ -38,7 +38,7 @@ import { EMERGENCY_DATA } from '@/modules/safety/rules';
 import { createHiddenSpaceReader } from './hidden-spaces';
 import {
   evaluateRules,
-  getRisk,
+  getRiskLevelNow,
   maxRiskLevel,
   normalizeSafetyText,
 } from '@/modules/safety/service';
@@ -2501,10 +2501,11 @@ export async function sendAssistantMessage(
     project,
     now,
   );
-  const risk = await getRisk(projectId, db);
+  // Without the AI: a message, above all one about an emergency, never waits.
+  const riskLevel = await getRiskLevelNow(projectId, db);
   const exemptFromLimit =
     project.status === 'active' &&
-    (risk?.level === 'high' || risk?.level === 'professional_only');
+    (riskLevel === 'high' || riskLevel === 'professional_only');
 
   return withLock(
     getLockMap(GLOBAL_ASSISTANT_CONVERSATION_LOCKS_KEY),
@@ -2912,6 +2913,15 @@ async function addAssistantChangeToGuideUnlocked(
   if (!activeGuide) {
     throw new AppError('not_found', 404, { detail: 'guide_not_found' });
   }
+  // An answer from before the job became work for a professional is not turned
+  // into one more thing to do yourself. The guide keeps the level it was
+  // written at, so its pages go on saying that the job is more dangerous now.
+  if (
+    activeGuide.riskLevel !== 'professional_only' &&
+    (await getRiskLevelNow(projectId, db)) === 'professional_only'
+  ) {
+    throw new AppError('conflict', 409, { detail: 'safety_level_changed' });
+  }
 
   let messageRow: typeof messages.$inferSelect | null = null;
   let parsedMessage:
diff --git a/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx b/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx
index fd65337f..86b29653 100644
--- a/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx
+++ b/projects/sanad/product/src/modules/farm/components/FarmPlanner.tsx
@@ -2,6 +2,7 @@
 
 import { useState, type ReactNode } from 'react';
 import { useTranslations } from 'next-intl';
+import { useRouter } from '@/i18n/navigation';
 import {
   Badge,
   Button,
@@ -241,6 +242,7 @@ export function FarmPlanner({
   activeGuide = null,
 }: FarmPlannerProps) {
   const t = useTranslations('farm');
+  const router = useRouter();
   const [form, setForm] = useState<FarmFormState>(() => initialForm());
   const [stepIndex, setStepIndex] = useState(0);
   const [unknown, setUnknown] = useState<Set<StepKey>>(new Set());
@@ -385,6 +387,8 @@ export function FarmPlanner({
       setDesign(payload.design.result);
       setVersion(payload.design.version);
       setMode('result');
+      // The plan's hazards count for the safety check further down the page.
+      router.refresh();
     } catch {
       setSubmitError(t('saveError'));
     } finally {
diff --git a/projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx b/projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx
index 81bbb4d7..42354512 100644
--- a/projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx
+++ b/projects/sanad/product/src/modules/farm/components/StartFarmGuideButton.tsx
@@ -4,6 +4,7 @@ import { useEffect, useRef, useState } from 'react';
 import { useTranslations } from 'next-intl';
 import { Button, LinkButton, Notice } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
+import { useRouter } from '@/i18n/navigation';
 import { useJob } from '@/lib/use-job';
 import {
   LimitNotice,
@@ -23,6 +24,8 @@ export function StartFarmGuideButton({
   activeGuide = null,
 }: StartFarmGuideButtonProps) {
   const t = useTranslations('farm');
+  const tGuides = useTranslations('guides');
+  const router = useRouter();
   const [jobId, setJobId] = useState<string | null>(null);
   const [starting, setStarting] = useState(false);
   const [error, setError] = useState<string | null>(null);
@@ -51,11 +54,16 @@ export function StartFarmGuideButton({
         return;
       }
       setStarting(false);
-      setError(t('result.guideError'));
+      setError(
+        job.error === 'conflict'
+          ? tGuides('errors.safetyLevelChanged')
+          : t('result.guideError'),
+      );
       setJobId(null);
+      router.refresh();
     }, 0);
     return () => window.clearTimeout(timer);
-  }, [jobId, job.status, job.error, job.result, t]);
+  }, [jobId, job.status, job.error, job.result, router, t, tGuides]);
 
   const startGuide = async () => {
     if (starting || jobId !== null) {
@@ -82,15 +90,25 @@ export function StartFarmGuideButton({
         setStarting(false);
         return;
       }
-      let payload: { jobId?: string; error?: { message?: string } } = {};
+      let payload: { jobId?: string; error?: { message?: string; details?: { code?: string } };
+      } = {};
       try {
         payload = (await response.json()) as typeof payload;
       } catch {
         payload = {};
       }
       if (!response.ok) {
-        setError(payload.error?.message ?? t('result.guideError'));
+        const code = payload.error?.details?.code;
+        setError(
+          code === 'safety_confirmation_required'
+            ? tGuides('errors.safetyConfirmationRequired')
+            : (payload.error?.message ?? t('result.guideError')),
+        );
         setStarting(false);
+        if (code === 'safety_confirmation_required') {
+          // The job was judged again just now: show its level and its boxes.
+          router.refresh();
+        }
         return;
       }
       if (payload.jobId) {
diff --git a/projects/sanad/product/src/modules/farm/service.ts b/projects/sanad/product/src/modules/farm/service.ts
index d40d097e..e5379d85 100644
--- a/projects/sanad/product/src/modules/farm/service.ts
+++ b/projects/sanad/product/src/modules/farm/service.ts
@@ -10,7 +10,7 @@ import {
 } from '@/db/schema';
 import { AppError, isAppError } from '@/lib/errors';
 import type { AllowedNumber } from '@/modules/claims/scan';
-import { getRisk, assessRisk } from '@/modules/safety/service';
+import { assessRisk, ensureCurrentRisk } from '@/modules/safety/service';
 import { requestGuide } from '@/modules/guides/service';
 import {
   aiStatus,
@@ -26,7 +26,6 @@ import { calculateFarmCostSheet } from './cost';
 import {
   calculateDesign,
   designAllowedNumbers,
-  farmSafetySummaryFromRaw,
 } from './design';
 import {
   buildFarmPlanSystemPrompt,
@@ -245,13 +244,6 @@ function jsonSafe(value: unknown): Record<string, unknown> {
   }
 }
 
-function safetyTextForResult(rawInputs: Record<string, unknown>, result: FarmDesignResult): string {
-  if (result.ok) {
-    return result.safety.extraRiskText;
-  }
-  return farmSafetySummaryFromRaw(rawInputs).extraRiskText;
-}
-
 export async function saveFarmDesign(
   userId: string,
   projectId: string,
@@ -266,7 +258,6 @@ export async function saveFarmDesign(
   }
   const inputs = unwrapInputs(rawInputs);
   const result = calculateDesign(inputs);
-  const safetyText = safetyTextForResult(inputs, result);
   const now = new Date();
 
   const saved = await db.transaction(async (tx) => {
@@ -331,10 +322,11 @@ export async function saveFarmDesign(
   // The safety assessment may call the AI, so it runs after the design is
   // committed: never hold a transaction (on PGlite, the only connection) or a
   // row lock while waiting for the AI, and a failed assessment never loses the
-  // saved design.
+  // saved design. It reads the plan's own hazards (well, tank, grid, chemicals)
+  // from the saved design.
   if (!options.skipSafetyCheck) {
     try {
-      await assessRisk(id, null, safetyText.length > 0 ? safetyText : null, {
+      await assessRisk(id, null, null, {
         db,
         ai: options.ai,
       });
@@ -425,15 +417,7 @@ export async function startFarmGuide(
   if (!design.result.ok) {
     throw new AppError('conflict', 409, { code: 'farm_design_infeasible' });
   }
-  const existingRisk = await getRisk(projectId, db);
-  if (!existingRisk) {
-    await assessRisk(
-      projectId,
-      null,
-      design.result.safety.extraRiskText || null,
-      { db, ai: options.ai },
-    );
-  }
+  await ensureCurrentRisk(projectId, { db, ai: options.ai });
   return requestGuide(
     userId,
     projectId,
diff --git a/projects/sanad/product/src/modules/fixes/capture.ts b/projects/sanad/product/src/modules/fixes/capture.ts
index 10d90d00..92d05978 100644
--- a/projects/sanad/product/src/modules/fixes/capture.ts
+++ b/projects/sanad/product/src/modules/fixes/capture.ts
@@ -32,6 +32,8 @@ import {
   listMeasurements,
 } from '@/modules/identification/service';
 import { scanClaims, maskClaims } from '@/modules/claims/scan';
+import { getRiskLevelNow } from '@/modules/safety/service';
+import { maxRiskLevel } from '@/modules/safety/types';
 import type { MeasurementView } from '@/modules/identification/types';
 import {
   aiStatus,
@@ -1243,6 +1245,11 @@ export async function captureFixFromGuide(
   }
 
   const categorySlug = projectRow.categorySlug ?? null;
+  // Never offered to others below the level its job has by now.
+  const riskLevel = maxRiskLevel(
+    guideRow.riskLevel,
+    (await getRiskLevelNow(projectRow.id, db)) ?? 'low',
+  );
   const lockKey = `fix_library:${categorySlug ?? 'none'}:${modelKey ?? normalizeFixProductType(productType)}`;
   const now = options.now ?? new Date();
   const newId = crypto.randomUUID();
@@ -1298,7 +1305,7 @@ export async function captureFixFromGuide(
           topics,
           locale: guideRow.locale,
           content: content as unknown as Record<string, unknown>,
-          riskLevel: guideRow.riskLevel,
+          riskLevel,
           trust: 'general_ai',
           sourceUserId: projectRow.userId,
           sourceGuideId: guideRow.id,
diff --git a/projects/sanad/product/src/modules/guides/components/GuideRiskNotice.tsx b/projects/sanad/product/src/modules/guides/components/GuideRiskNotice.tsx
new file mode 100644
index 00000000..9c845e86
--- /dev/null
+++ b/projects/sanad/product/src/modules/guides/components/GuideRiskNotice.tsx
@@ -0,0 +1,47 @@
+import { useTranslations } from 'next-intl';
+import { LinkButton, Notice } from '@/components/ui';
+import type { RiskLevel } from '@/db/schema';
+import { riskLevelRank } from '@/modules/safety/types';
+
+/**
+ * A guide keeps the level it was written at. When the job is judged dangerous
+ * by now and was not when the guide was written, the reader is told to stop.
+ */
+export function GuideRiskNotice({
+  projectId,
+  guideLevel,
+  currentLevel,
+  onProjectPage = false,
+}: {
+  projectId: string;
+  guideLevel: RiskLevel;
+  currentLevel: RiskLevel | null | undefined;
+  onProjectPage?: boolean;
+}) {
+  const t = useTranslations('workspace');
+  if (
+    !currentLevel ||
+    riskLevelRank(currentLevel) < riskLevelRank('high') ||
+    riskLevelRank(currentLevel) <= riskLevelRank(guideLevel)
+  ) {
+    return null;
+  }
+  return (
+    <div data-testid="guide-risk-raised">
+      <Notice tone="danger" title={t('riskRaised.title')}>
+        <p>
+          {currentLevel === 'professional_only'
+            ? t('riskRaised.professionalOnly')
+            : t('riskRaised.high')}
+        </p>
+        {onProjectPage ? null : (
+          <div className="mt-3 print:hidden">
+            <LinkButton href={`/projects/${projectId}`} variant="secondary">
+              {t('backToProject')}
+            </LinkButton>
+          </div>
+        )}
+      </Notice>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx b/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
index db865224..1e32387e 100644
--- a/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
+++ b/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
@@ -23,6 +23,8 @@ import {
   type LimitErrorInfo,
 } from '@/modules/plans/components/LimitNotice';
 import { GuideLanguageLabel } from '@/modules/regions/components/GuideLanguageLabel';
+import { maxRiskLevel } from '@/modules/safety/types';
+import { GuideRiskNotice } from './GuideRiskNotice';
 import { GuideField, GuideLocaleProvider } from './GuideText';
 import {
   GuideSectionAlerts,
@@ -62,6 +64,8 @@ export type GuideSectionClientProps = {
   aiAvailable: boolean;
   aiReason: 'no_key' | 'budget_reached' | null;
   activeGuide: GuideSectionActiveSummary | null;
+  /** The level of the job as it is now; the guide keeps the one it was written at. */
+  currentRiskLevel?: RiskLevel | null;
   latestFailed: { version: number; stage: string | null } | null;
   guides: GuideSectionGuideItem[];
   facts?: readonly FactView[];
@@ -77,6 +81,7 @@ export function GuideSectionClient({
   aiAvailable,
   aiReason,
   activeGuide,
+  currentRiskLevel = null,
   latestFailed,
   guides,
   facts = [],
@@ -117,9 +122,11 @@ export function GuideSectionClient({
       setStarting(false);
       setJobId(null);
       setError(
-        tGuides('errors.generationFailed', {
-          stage: stageLabel,
-        }),
+        job.error === 'conflict'
+          ? tGuides('errors.safetyLevelChanged')
+          : tGuides('errors.generationFailed', {
+              stage: stageLabel,
+            }),
       );
       router.refresh();
     }, 0);
@@ -174,6 +181,13 @@ export function GuideSectionClient({
                   : null;
         setError(mapped ?? payload.error?.message ?? t('createFailed'));
         setStarting(false);
+        if (
+          code === 'risk_assessment_required' ||
+          code === 'safety_confirmation_required'
+        ) {
+          // The job was judged again just now: show its level and its boxes.
+          router.refresh();
+        }
         return;
       }
       if (payload.jobId) {
@@ -236,12 +250,23 @@ export function GuideSectionClient({
               <Badge tone="primary">
                 {t('versionLabel', { version: activeGuide.version })}
               </Badge>
-              <RiskBadge level={activeGuide.riskLevel} />
+              <RiskBadge
+                level={maxRiskLevel(
+                  activeGuide.riskLevel,
+                  currentRiskLevel ?? 'low',
+                )}
+              />
               <TrustBadge level={activeGuide.trust} />
               {activeGuide.started ? (
                 <Badge tone="success">{t('steps.started')}</Badge>
               ) : null}
             </div>
+            <GuideRiskNotice
+              projectId={projectId}
+              guideLevel={activeGuide.riskLevel}
+              currentLevel={currentRiskLevel}
+              onProjectPage
+            />
             <GuideField
               text={activeGuide.goal}
               facts={facts}
diff --git a/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx b/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
index 760f3033..0f73eeb3 100644
--- a/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
+++ b/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
@@ -34,10 +34,11 @@ import {
   TrustBadge,
   getButtonClasses,
 } from '@/components/ui';
-import type { LocaleCode, UnitsSystem } from '@/db/schema';
+import type { LocaleCode, RiskLevel, UnitsSystem } from '@/db/schema';
 import { Link, useRouter } from '@/i18n/navigation';
 import { SpeakButton } from '@/modules/expert/components/SpeakButton';
 import { StopButton } from '@/modules/safety/components/StopButton';
+import { maxRiskLevel } from '@/modules/safety/types';
 import { UploadButton } from '@/modules/uploads/components/UploadButton';
 import type { Upload } from '@/modules/uploads/types';
 import type { FactView } from '@/modules/claims/types';
@@ -54,6 +55,7 @@ import {
 } from '../types';
 import { flattenTokens, hasResolvableToken, resolveTokens } from '../tokens';
 import { GuideLanguageSwitch } from '@/modules/regions/components/GuideLanguageSwitch';
+import { GuideRiskNotice } from './GuideRiskNotice';
 import { GuideField, GuideLocaleProvider, GuideText } from './GuideText';
 import {
   subscribeQueueEvents,
@@ -132,6 +134,8 @@ export type StepWorkspaceProps = {
   initialProgress: GuideProgressView;
   initialChecklist: readonly ChecklistItemView[];
   safetyItems: readonly { itemKey: string; label: string }[];
+  /** The level of the job as it is now; the guide keeps the one it was written at. */
+  currentRiskLevel?: RiskLevel | null;
   readOnly?: boolean;
   untranslatedStep?: boolean;
   visualsSlot?: ReactNode;
@@ -365,6 +369,7 @@ export function StepWorkspace({
   initialProgress,
   initialChecklist,
   safetyItems,
+  currentRiskLevel = null,
   readOnly = false,
   untranslatedStep = false,
   visualsSlot,
@@ -932,7 +937,8 @@ export function StepWorkspace({
     t('sources.title'),
     stepItemTexts,
   );
-  const highRisk = guide.riskLevel === 'high';
+  const riskLevel = maxRiskLevel(guide.riskLevel, currentRiskLevel ?? 'low');
+  const highRisk = riskLevel === 'high';
   const safetyToolItems = content.tools.filter(
     (tool) => tool.group === 'safety',
   );
@@ -1064,7 +1070,7 @@ export function StepWorkspace({
               total: totalSteps,
             })}
           </p>
-          <RiskBadge level={guide.riskLevel} />
+          <RiskBadge level={riskLevel} />
           <TrustBadge level={guide.trust} />
           {readOnly ? (
             <Badge tone="neutral">{t('step.readOnly')}</Badge>
@@ -1080,6 +1086,11 @@ export function StepWorkspace({
             <Badge tone="success">{t('steps.status.done')}</Badge>
           ) : null}
         </div>
+        <GuideRiskNotice
+          projectId={project.id}
+          guideLevel={guide.riskLevel}
+          currentLevel={currentRiskLevel}
+        />
         <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
           <GuideText
             text={step.title}
diff --git a/projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx b/projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx
index b31e559f..bddaf372 100644
--- a/projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx
+++ b/projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx
@@ -1,7 +1,8 @@
 import type { ReactNode } from 'react';
+import type { RiskLevel } from '@/db/schema';
 import { getActiveGuide } from '@/modules/guides/service';
 import { getChecklist, getProgress } from '@/modules/guides/progress';
-import { getRisk } from '@/modules/safety/service';
+import { getRiskLevelNow } from '@/modules/safety/service';
 import { listEvents } from '@/modules/projects/service';
 import type { ProjectDetailView } from '@/modules/projects/types';
 import {
@@ -85,7 +86,7 @@ export async function FinishPanel({
     return null;
   }
 
-  const [progress, checklist, events, record, reminders, photoRoles, risk] =
+  const [progress, checklist, events, record, reminders, photoRoles, riskLevel] =
     await Promise.all([
       getProgress(project.id, { userId: user.id, guideId: guide.id }).catch(
         () => null,
@@ -97,7 +98,8 @@ export async function FinishPanel({
       getProjectPhotoRoles(user.id, project.id).catch(
         (): Record<string, PhotoRole> => ({}),
       ),
-      getRisk(project.id).catch(() => null),
+      // An unknown level asks for every final check.
+      getRiskLevelNow(project.id).catch((): RiskLevel => 'high'),
     ]);
 
   const finalCheck = guide.content.finalCheck;
@@ -163,7 +165,7 @@ export async function FinishPanel({
     <FinishClient
       projectId={project.id}
       locale={user.locale}
-      riskLevel={risk?.level ?? guide.riskLevel}
+      riskLevel={riskLevel ?? guide.riskLevel}
       checklistItems={checklistItems}
       tests={finalCheck.tests}
       expected={finalCheck.expected}
diff --git a/projects/sanad/product/src/modules/guides/components/slots/StepAssistant.tsx b/projects/sanad/product/src/modules/guides/components/slots/StepAssistant.tsx
index 7f6acaee..6fc9a3ac 100644
--- a/projects/sanad/product/src/modules/guides/components/slots/StepAssistant.tsx
+++ b/projects/sanad/product/src/modules/guides/components/slots/StepAssistant.tsx
@@ -7,7 +7,7 @@ import {
   type AssistantSafetyItem,
 } from '@/modules/assistant/components/AssistantPanel';
 import { getChecklist } from '@/modules/guides/progress';
-import { getRisk } from '@/modules/safety/service';
+import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
 import { aiStatus } from '@/server/ai';
 import { getSessionUser } from '@/server/auth';
 import type { GuideView } from '../../types';
@@ -36,10 +36,11 @@ export async function StepAssistant({
     return null;
   }
 
-  const [conversation, facts, risk, checklist] = await Promise.all([
+  // First the level, then the boxes: a new assessment writes the boxes again.
+  const risk = await ensureRiskAssessment(project).catch(() => null);
+  const [conversation, facts, checklist] = await Promise.all([
     getProjectConversation(user.id, project.id).catch(() => null),
     listFacts(project.id).catch(() => []),
-    getRisk(project.id).catch(() => null),
     getChecklist(project.id, { userId: user.id }).catch(() => []),
   ]);
   if (!conversation) {
diff --git a/projects/sanad/product/src/modules/guides/service.ts b/projects/sanad/product/src/modules/guides/service.ts
index 0f250652..ec843acc 100644
--- a/projects/sanad/product/src/modules/guides/service.ts
+++ b/projects/sanad/product/src/modules/guides/service.ts
@@ -51,10 +51,12 @@ import type {
   ProjectEventType,
 } from '@/modules/projects/types';
 import {
-  getRisk,
+  ensureCurrentRisk,
+  getCurrentRisk,
+  getRiskLevelNow,
   isSafetyConfirmed,
 } from '@/modules/safety/service';
-import type { RiskAssessment } from '@/modules/safety/types';
+import { riskLevelRank, type RiskAssessment } from '@/modules/safety/types';
 import {
   aiStatus,
   createAi,
@@ -372,6 +374,40 @@ function conflictMissing(code: string, extra: string): AppError {
   });
 }
 
+function safetyNotConfirmed(): AppError {
+  return conflictMissing('safety_confirmation_required', 'safety_confirmation');
+}
+
+/**
+ * The guide job runs after the request, sometimes much later, so the job is
+ * judged as it is now. High-risk work without its boxes ticked stops here, and
+ * so does a guide that was written (`writtenFor`) for a safer job than the
+ * project describes by now. A stopped job gives the used guide back.
+ */
+async function riskForGuideJob(
+  projectId: string,
+  jobId: string,
+  opts: { db: Db; ai?: Ai },
+  writtenFor?: RiskAssessment,
+): Promise<RiskAssessment> {
+  try {
+    const risk = await ensureCurrentRisk(projectId, opts);
+    if (writtenFor && risk.basis === writtenFor.basis) {
+      return risk;
+    }
+    if (risk.level === 'high' && !(await isSafetyConfirmed(projectId, opts.db))) {
+      throw safetyNotConfirmed();
+    }
+    if (writtenFor && riskLevelRank(risk.level) > riskLevelRank(writtenFor.level)) {
+      throw conflictMissing('safety_level_changed', 'risk_assessment');
+    }
+    return risk;
+  } catch (error) {
+    await refundJobCharges(jobId, { db: opts.db });
+    throw error;
+  }
+}
+
 export async function documentsForGuide(
   projectId: string,
   optionsInput?: { db?: Db; userId?: string } | Db,
@@ -1299,11 +1335,17 @@ async function executeGuideGeneration(
   const locale = profile.locale;
   const product = await getConfirmedProduct(userId, projectId, { db });
   const doubt = product?.doubt === true;
-  const risk = await getRisk(projectId, db);
-  const riskLevel: RiskLevel = risk?.level ?? 'low';
+  const riskOpts = { db, ai: opts.ai };
+  const risk = await riskForGuideJob(projectId, handle.jobId, riskOpts);
+  const riskLevel: RiskLevel = risk.level;
 
   const failedRow = await findLatestFailedGuide(db, projectId, payload.resumeGuideId);
-  const resume = parseResumeState(failedRow);
+  // Parts written for an earlier description or product are not used again.
+  const earlierParts = parseResumeState(failedRow);
+  const resume: GuideResumeState =
+    earlierParts.riskBasis === risk.basis
+      ? earlierParts
+      : { riskBasis: risk.basis };
   let resumeDirty = false;
 
   const docs = await documentsForGuide(projectId, { db, userId });
@@ -1508,6 +1550,7 @@ async function executeGuideGeneration(
             },
           };
           await handle.setProgress(93, 'save');
+          await riskForGuideJob(projectId, handle.jobId, riskOpts, risk);
           const saved = await saveGuideVersionInternal(
             projectId,
             checkResult.content,
@@ -1932,6 +1975,7 @@ async function executeGuideGeneration(
     content = checkResult.content;
 
     await handle.setProgress(93, 'save');
+    await riskForGuideJob(projectId, handle.jobId, riskOpts, risk);
     const saved = await saveGuideVersionInternal(projectId, content, 'generated', {
       db,
       ai,
@@ -2237,8 +2281,7 @@ async function saveGuideVersionInternalUnlocked(
   }
   let riskLevel = options.riskLevel;
   if (!riskLevel) {
-    const risk = await getRisk(projectId, db);
-    riskLevel = risk?.level ?? 'low';
+    riskLevel = (await getRiskLevelNow(projectId, db)) ?? 'low';
   }
   const parsedContent = guideContentSchema.parse(content);
   const [latest] = await db
@@ -2421,14 +2464,14 @@ export async function requestGuide(
       throw conflictMissing('description_required', 'description');
     }
   }
-  const risk = await getRisk(projectId, db);
+  const risk = await getCurrentRisk(projectId, { db, ai: opts.ai });
   if (!risk) {
     throw conflictMissing('risk_assessment_required', 'risk_assessment');
   }
   if (risk.level === 'high') {
     const confirmed = await isSafetyConfirmed(projectId, db);
     if (!confirmed) {
-      throw conflictMissing('safety_confirmation_required', 'safety_confirmation');
+      throw safetyNotConfirmed();
     }
   }
   assertAiAvailable(opts);
diff --git a/projects/sanad/product/src/modules/guides/types.ts b/projects/sanad/product/src/modules/guides/types.ts
index cceb22bb..dd14aca1 100644
--- a/projects/sanad/product/src/modules/guides/types.ts
+++ b/projects/sanad/product/src/modules/guides/types.ts
@@ -418,6 +418,8 @@ export type GuideChecksResult = {
 };
 
 export type GuideResumeState = {
+  /** Fingerprint of the job these parts were written for (RiskAssessment.basis). */
+  riskBasis?: string;
   plan?: GuidePlan;
   planPassages?: GuidePlanPassage[];
   reuseAttempted?: boolean;
diff --git a/projects/sanad/product/src/modules/moderation/db.ts b/projects/sanad/product/src/modules/moderation/db.ts
index 57a990e5..04edd21a 100644
--- a/projects/sanad/product/src/modules/moderation/db.ts
+++ b/projects/sanad/product/src/modules/moderation/db.ts
@@ -9,7 +9,7 @@ import {
   type RiskLevel,
 } from '@/db/schema';
 import { AppError } from '@/lib/errors';
-import { getRisk } from '@/modules/safety/service';
+import { getRiskLevelNow } from '@/modules/safety/service';
 import { logEvent } from '@/server/log';
 import { getCommunityPolicyVersion } from './policy-content';
 
@@ -167,8 +167,7 @@ export async function getProjectRiskLevel(
 ): Promise<RiskLevel | null> {
   if (!projectId) return null;
   try {
-    const risk = await getRisk(projectId, { db });
-    return risk?.level ?? null;
+    return await getRiskLevelNow(projectId, { db });
   } catch (error) {
     logEvent('warn', 'moderation.project_risk_failed', {
       projectId,
diff --git a/projects/sanad/product/src/modules/projects/components/sections/AssistantSection.tsx b/projects/sanad/product/src/modules/projects/components/sections/AssistantSection.tsx
index db447879..8cf8f009 100644
--- a/projects/sanad/product/src/modules/projects/components/sections/AssistantSection.tsx
+++ b/projects/sanad/product/src/modules/projects/components/sections/AssistantSection.tsx
@@ -11,10 +11,10 @@ import {
 } from '@/modules/assistant/components/AssistantPanel';
 import { getChecklist } from '@/modules/guides/progress';
 import { getActiveGuide } from '@/modules/guides/service';
-import { getRisk } from '@/modules/safety/service';
 import { aiStatus } from '@/server/ai';
 import { getSessionUser } from '@/server/auth';
 import type { ProjectDetailView } from '../../types';
+import { ensureRiskAssessment } from './risk';
 
 export type AssistantSectionProps = {
   project: ProjectDetailView;
@@ -41,11 +41,12 @@ export async function AssistantSection({ project }: AssistantSectionProps) {
     ? (rawLocale as LocaleCode)
     : routing.defaultLocale;
 
-  const [conversation, facts, risk, checklist, activeGuide] =
+  // First the level, then the boxes: a new assessment writes the boxes again.
+  const risk = await ensureRiskAssessment(project).catch(() => null);
+  const [conversation, facts, checklist, activeGuide] =
     await Promise.all([
       getProjectConversation(user.id, project.id).catch(() => null),
       listFacts(project.id).catch(() => []),
-      getRisk(project.id).catch(() => null),
       getChecklist(project.id, { userId: user.id }).catch(() => []),
       getActiveGuide(user.id, project.id).catch(() => null),
     ]);
diff --git a/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx b/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
index 870edd3b..8e7a3bb3 100644
--- a/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
+++ b/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
@@ -172,6 +172,7 @@ export async function GuideSection({ project }: GuideSectionProps) {
               : null
         }
         activeGuide={activeSummary}
+        currentRiskLevel={risk?.level ?? null}
         facts={facts}
         latestFailed={latestFailed}
         guides={state.guides.map((guide) => ({
diff --git a/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx b/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx
index 155dae22..e1974ac7 100644
--- a/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx
+++ b/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx
@@ -3,7 +3,9 @@ import { getLocale } from 'next-intl/server';
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
 import { SafetyPanel } from '@/modules/safety/components/SafetyPanel';
+import { SafetyCheckAgain } from '@/modules/safety/components/SafetyCheckAgain';
 import { getSafetyChecklist } from '@/modules/safety/service';
+import { isAppError } from '@/lib/errors';
 import { getSessionUser } from '@/server/auth';
 import type { ProjectDetailView } from '../../types';
 import { ensureRiskAssessment } from './risk';
@@ -23,7 +25,16 @@ export async function SafetySection({ project }: SafetySectionProps) {
     ? (rawLocale as LocaleCode)
     : routing.defaultLocale;
 
-  const assessment = await ensureRiskAssessment(project);
+  let assessment;
+  try {
+    assessment = await ensureRiskAssessment(project);
+  } catch (error) {
+    // The job changed every time it was checked: nothing is shown as its level.
+    if (isAppError(error) && error.code === 'conflict') {
+      return <SafetyCheckAgain />;
+    }
+    throw error;
+  }
   const checklist = await getSafetyChecklist(project.id);
 
   return (
diff --git a/projects/sanad/product/src/modules/projects/components/sections/risk.ts b/projects/sanad/product/src/modules/projects/components/sections/risk.ts
index e2389f2c..f5810657 100644
--- a/projects/sanad/product/src/modules/projects/components/sections/risk.ts
+++ b/projects/sanad/product/src/modules/projects/components/sections/risk.ts
@@ -1,18 +1,19 @@
 import 'server-only';
 import { cache } from 'react';
-import { assessRisk, getRisk } from '@/modules/safety/service';
+import { ensureCurrentRisk } from '@/modules/safety/service';
 import type { RiskAssessment } from '@/modules/safety/types';
 import type { ProjectDetailView } from '../../types';
 
 /**
- * The project's risk assessment for this request: the stored one, or a new
- * one made once. SafetySection and GuideSection both read the risk through
- * this helper, so the page never runs two assessments at the same time
- * (a second, concurrent assessment empties the safety checklist).
- * The page passes the same `project` object to both sections, so React's
- * per-request cache shares one call between them.
+ * The project's risk assessment for this request: the stored one, or a new one
+ * when there is none or the job has changed since (description, confirmed
+ * product, irrigation plan). Every section reads the risk through this helper
+ * and reads the ticked boxes after it, because a new assessment writes them
+ * again. The page passes the same `project` object to its sections, so React's
+ * per-request cache shares one call between them; requests at the same time
+ * share one assessment in `ensureCurrentRisk`.
  */
 export const ensureRiskAssessment = cache(
-  async (project: ProjectDetailView): Promise<RiskAssessment> =>
-    (await getRisk(project.id)) ?? (await assessRisk(project, null, null)),
+  (project: ProjectDetailView): Promise<RiskAssessment> =>
+    ensureCurrentRisk(project.id),
 );
diff --git a/projects/sanad/product/src/modules/records/service.ts b/projects/sanad/product/src/modules/records/service.ts
index 3dfc45cc..938d0b4d 100644
--- a/projects/sanad/product/src/modules/records/service.ts
+++ b/projects/sanad/product/src/modules/records/service.ts
@@ -47,7 +47,7 @@ import {
 } from '@/modules/projects/service';
 import type { ProjectDetailView } from '@/modules/projects/types';
 import { normalizeSafetyText } from '@/modules/safety/rules';
-import { getRisk } from '@/modules/safety/service';
+import { getRiskLevelNow } from '@/modules/safety/service';
 import {
   aiStatus,
   createAi,
@@ -1416,9 +1416,8 @@ async function loadSummaryContext(
     guideState.latest ??
     null;
   const guideContent = guide?.content ?? null;
-  const risk = await getRisk(projectId, { db }).catch(() => null);
   const riskLevel: RiskLevel =
-    risk?.level ?? guide?.riskLevel ?? 'low';
+    (await getRiskLevelNow(projectId, { db })) ?? guide?.riskLevel ?? 'low';
 
   const [existingRow] = await db
     .select()
diff --git a/projects/sanad/product/src/modules/safety/components/SafetyCheckAgain.tsx b/projects/sanad/product/src/modules/safety/components/SafetyCheckAgain.tsx
new file mode 100644
index 00000000..add34178
--- /dev/null
+++ b/projects/sanad/product/src/modules/safety/components/SafetyCheckAgain.tsx
@@ -0,0 +1,34 @@
+'use client';
+
+import { useTransition } from 'react';
+import { useTranslations } from 'next-intl';
+import { Button, Notice, Section } from '@/components/ui';
+import { useRouter } from '@/i18n/navigation';
+
+/** Shown when the job changed again and again while it was being checked. */
+export function SafetyCheckAgain() {
+  const t = useTranslations('safety');
+  const router = useRouter();
+  const [pending, startTransition] = useTransition();
+  return (
+    <Section
+      id="project-safety"
+      title={t('section.title')}
+      description={t('section.description')}
+    >
+      <Notice tone="warning" title={t('checkAgain.title')}>
+        <p>{t('checkAgain.body')}</p>
+        <div className="mt-3">
+          <Button
+            variant="secondary"
+            loading={pending}
+            onClick={() => startTransition(() => router.refresh())}
+            data-testid="safety-check-again"
+          >
+            {t('checkAgain.action')}
+          </Button>
+        </div>
+      </Notice>
+    </Section>
+  );
+}
diff --git a/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx b/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx
index 2cd841fb..8eabd2ca 100644
--- a/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx
+++ b/projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx
@@ -58,6 +58,12 @@ export function SafetyPanel({
   const [checklist, setChecklist] = useState<SafetyChecklistState[]>(
     initialChecklist,
   );
+  // A new assessment (the job changed) comes with its own boxes.
+  const [assessedAt, setAssessedAt] = useState(assessment.assessedAt);
+  if (assessedAt !== assessment.assessedAt) {
+    setAssessedAt(assessment.assessedAt);
+    setChecklist(initialChecklist);
+  }
   const [pendingKey, setPendingKey] = useState<string | null>(null);
   const [saveError, setSaveError] = useState(false);
 
diff --git a/projects/sanad/product/src/modules/safety/http.ts b/projects/sanad/product/src/modules/safety/http.ts
index af506590..fea1ba80 100644
--- a/projects/sanad/product/src/modules/safety/http.ts
+++ b/projects/sanad/product/src/modules/safety/http.ts
@@ -9,6 +9,7 @@ import type { SessionUser } from '@/server/auth';
 import { apiRoute } from '@/server/http';
 import {
   assessRisk,
+  getCurrentRisk,
   getRisk,
   getSafetyChecklist,
   isSafetyConfirmed,
@@ -91,6 +92,7 @@ async function requireOwnedProject(
 async function buildRiskResponse(
   db: Db,
   projectId: string,
+  assessment: Awaited<ReturnType<typeof getRisk>>,
 ): Promise<{
   assessment: Awaited<ReturnType<typeof getRisk>>;
   risk: Awaited<ReturnType<typeof getRisk>>;
@@ -98,8 +100,7 @@ async function buildRiskResponse(
   checklist: Awaited<ReturnType<typeof getSafetyChecklist>>;
   confirmed: boolean;
 }> {
-  const [assessment, checklist, confirmed] = await Promise.all([
-    getRisk(projectId, db),
+  const [checklist, confirmed] = await Promise.all([
     getSafetyChecklist(projectId, db),
     isSafetyConfirmed(projectId, db),
   ]);
@@ -152,7 +153,11 @@ export function createProjectRiskGetRoute(deps: SafetyRouteDeps = {}) {
       const db = deps.db ?? (await getDb());
       const projectId = requireParamId(params);
       await requireOwnedProject(db, user.id, projectId);
-      return buildRiskResponse(db, projectId);
+      return buildRiskResponse(
+        db,
+        projectId,
+        await getCurrentRisk(projectId, { db, ai: deps.ai }),
+      );
     },
   );
 }
@@ -173,7 +178,7 @@ export function createProjectRiskPatchRoute(deps: SafetyRouteDeps = {}) {
       } else if (body.itemKey && typeof body.checked === 'boolean') {
         await setSafetyChecklistItem(projectId, body.itemKey, body.checked, db);
       }
-      return buildRiskResponse(db, projectId);
+      return buildRiskResponse(db, projectId, await getRisk(projectId, db));
     },
   );
 }
diff --git a/projects/sanad/product/src/modules/safety/job-text.ts b/projects/sanad/product/src/modules/safety/job-text.ts
new file mode 100644
index 00000000..357eef27
--- /dev/null
+++ b/projects/sanad/product/src/modules/safety/job-text.ts
@@ -0,0 +1,105 @@
+import 'server-only';
+import crypto from 'node:crypto';
+import { and, desc, eq } from 'drizzle-orm';
+import type { Db } from '@/db/client';
+import { farmDesigns, identifications, projects } from '@/db/schema';
+import { farmSafetySummaryFromRaw } from '@/modules/farm/design';
+import {
+  maskResultPersonalData,
+  normalizeIdentificationResult,
+} from '@/modules/identification/normalize';
+import {
+  identificationResultSchema,
+  type IdentificationResult,
+} from '@/modules/identification/types';
+
+export type JobText = {
+  /** Everything the project says about the work now, for the safety check. */
+  text: string;
+  /** Fingerprint (SHA-256) of that text: a saved level holds only for its own. */
+  basis: string;
+};
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null && !Array.isArray(value);
+}
+
+/**
+ * What the confirmed product is and what may be wrong with it. Left out are
+ * the app's own questions, how sure it was, and other products it considered
+ * when the person chose one.
+ */
+function productTexts(raw: unknown): string[] {
+  const parsed = identificationResultSchema.safeParse(raw);
+  const result: IdentificationResult = maskResultPersonalData(
+    parsed.success ? parsed.data : normalizeIdentificationResult(raw, {}),
+  );
+  const chosen = result.selectedCandidate?.trim();
+  return [
+    result.itemType,
+    ...(chosen ? [chosen] : result.candidates.map((candidate) => candidate.name)),
+    ...result.attributes.map((attribute) => `${attribute.label}: ${attribute.value}`),
+    ...result.possibleFaults.flatMap((fault) => [fault.fault, ...fault.signs]),
+    result.safetyNow ?? '',
+  ]
+    .map((part) => part.trim())
+    .filter((part) => part.length > 0);
+}
+
+function farmText(row: { inputs: unknown; result: unknown }): string {
+  const safety = isRecord(row.result) ? row.result.safety : null;
+  if (isRecord(safety) && typeof safety.extraRiskText === 'string') {
+    return safety.extraRiskText;
+  }
+  // A plan that cannot be built has no summary of its own.
+  return farmSafetySummaryFromRaw(row.inputs).extraRiskText;
+}
+
+/**
+ * Reads the tables directly: the modules for products and irrigation plans use
+ * the safety module themselves. Null when the project does not exist.
+ */
+export async function readJobText(db: Db, projectId: string): Promise<JobText | null> {
+  const [project] = await db
+    .select({
+      title: projects.title,
+      goal: projects.goal,
+      confirmedIdentificationId: projects.confirmedIdentificationId,
+    })
+    .from(projects)
+    .where(eq(projects.id, projectId))
+    .limit(1);
+  if (!project) {
+    return null;
+  }
+  const [product] = project.confirmedIdentificationId
+    ? await db
+        .select({ result: identifications.result })
+        .from(identifications)
+        .where(
+          and(
+            eq(identifications.id, project.confirmedIdentificationId),
+            eq(identifications.projectId, projectId),
+            eq(identifications.status, 'confirmed'),
+          ),
+        )
+        .limit(1)
+    : [];
+  const [design] = await db
+    .select({ inputs: farmDesigns.inputs, result: farmDesigns.result })
+    .from(farmDesigns)
+    .where(eq(farmDesigns.projectId, projectId))
+    .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
+    .limit(1);
+
+  const parts = [
+    project.title.trim(),
+    (project.goal ?? '').trim(),
+    (product ? productTexts(product.result) : []).join('\n'),
+    design ? farmText(design) : '',
+  ];
+  return {
+    text: parts.filter((part) => part.length > 0).join('\n'),
+    basis: crypto.createHash('sha256').update(JSON.stringify(parts)).digest('hex'),
+  };
+}
diff --git a/projects/sanad/product/src/modules/safety/service.ts b/projects/sanad/product/src/modules/safety/service.ts
index d0248094..a5a3c392 100644
--- a/projects/sanad/product/src/modules/safety/service.ts
+++ b/projects/sanad/product/src/modules/safety/service.ts
@@ -19,6 +19,7 @@ import { buildSharedSystemPrompt } from '@/server/ai/prompts';
 import { logEvent } from '@/server/log';
 import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
 import { getRegionPack } from '@/modules/regions/packs';
+import { readJobText } from './job-text';
 import {
   SAFETY_RULES,
   emergencyLocalized,
@@ -90,6 +91,9 @@ const RISK_EVENT_TYPE = 'risk_assessed';
 export const SAFETY_ASSESS_RATE_LIMIT = 60;
 export const SAFETY_ASSESS_RATE_WINDOW_SECONDS = 60 * 60;
 
+// How often a job that changes while the AI looks at it is judged again.
+const MAX_ASSESS_ATTEMPTS = 3;
+
 export function getSafetyAssessRateLimitKey(userId: string): string {
   return getUserRateLimitKey('safety-assess', userId);
 }
@@ -577,6 +581,7 @@ function storedAssessmentToData(assessment: RiskAssessment): Record<string, unkn
     aiRuleIds: assessment.aiRuleIds ?? [],
     professional: assessment.professional,
     assessedAt: assessment.assessedAt,
+    ...(assessment.basis ? { basis: assessment.basis } : {}),
   };
 }
 
@@ -701,13 +706,20 @@ function parseStoredAssessment(
       typeof data.assessedAt === 'string'
         ? data.assessedAt
         : new Date().toISOString(),
+    ...(typeof data.basis === 'string' ? { basis: data.basis } : {}),
   };
 }
 
+/**
+ * Writes the boxes that this assessment needs. A box stays ticked only when
+ * the job is still the one it was ticked for (`sameJob`); for a changed job
+ * every box is asked again, also one with the same words.
+ */
 async function syncSafetyChecklist(
   db: Db,
   projectId: string,
   assessment: RiskAssessment,
+  sameJob: boolean,
 ): Promise<void> {
   const existing = await db
     .select({
@@ -748,7 +760,7 @@ async function syncSafetyChecklist(
       guideId: null,
       kind: 'safety' as const,
       itemKey: requirement.itemKey,
-      checked: previousChecked.get(requirement.itemKey) ?? false,
+      checked: sameJob && previousChecked.get(requirement.itemKey) === true,
       createdAt: now,
       updatedAt: now,
     })),
@@ -764,6 +776,7 @@ type BuildAssessmentInput = {
   /** The last saved result, needed only when the AI gave no answer. */
   earlier: RiskAssessment | null;
   ownerCountry: string | null;
+  basis: string | undefined;
 };
 
 /**
@@ -778,6 +791,7 @@ function buildAssessment({
   aiResult,
   earlier,
   ownerCountry,
+  basis,
 }: BuildAssessmentInput): RiskAssessment {
   const aiAvailable = aiResult !== null;
   const namedRuleIds = aiResult
@@ -922,10 +936,15 @@ function buildAssessment({
     aiRuleIds,
     professional,
     assessedAt: new Date().toISOString(),
+    ...(basis ? { basis } : {}),
   };
 }
 
-async function saveAssessment(db: Db, assessment: RiskAssessment): Promise<void> {
+async function saveAssessment(
+  db: Db,
+  assessment: RiskAssessment,
+  earlier: RiskAssessment | null,
+): Promise<void> {
   const { projectId } = assessment;
   const [latestEvent] = await db
     .select({ createdAt: projectEvents.createdAt })
@@ -950,45 +969,26 @@ async function saveAssessment(db: Db, assessment: RiskAssessment): Promise<void>
     data: storedAssessmentToData(assessment),
     createdAt: eventTime,
   });
-  await syncSafetyChecklist(db, projectId, assessment);
-}
-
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
+  await syncSafetyChecklist(
     db,
-    args.projectInput,
+    projectId,
+    assessment,
+    earlier?.basis !== undefined && earlier.basis === assessment.basis,
   );
+}
 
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
+/** One AI answer about this text; null when there is none (key, limit, budget, failure). */
+async function askAiAboutRisk(
+  db: Db,
+  opts: SafetyServiceOptions,
+  project: { id: string; userId: string | null },
+  text: string,
+): Promise<AiSafetyAssessResult | null> {
   let ai: Ai | null = null;
-  if (args.opts.ai) {
-    ai = args.opts.ai;
+  if (opts.ai) {
+    ai = opts.ai;
   } else if (aiStatus().available) {
-    ai = args.opts.db ? createAi({ db }) : getAi();
+    ai = opts.db ? createAi({ db }) : getAi();
   }
 
   if (ai && project.userId) {
@@ -1006,71 +1006,226 @@ export async function assessRisk(
       });
     }
   }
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
-      logEvent('warn', 'safety.assess_ai_failed', {
+  if (!ai) {
+    return null;
+  }
+  try {
+    return await ai.generate(
+      {
+        userId: project.userId,
+        purpose: 'safety.assess',
         projectId: project.id,
-        reason: error instanceof Error ? error.name : 'unknown',
-      });
-    }
+      },
+      {
+        schema: aiSafetyAssessSchema,
+        system: buildSafetyAssessSystemPrompt(),
+        parts: [
+          {
+            kind: 'text',
+            text: buildSafetyAssessUserPrompt({
+              text,
+              ruleSummary: getRuleCatalogueSummary(),
+            }),
+          },
+        ],
+        tier: 'lite',
+        maxOutputTokens: 900,
+      },
+    );
+  } catch (error) {
+    logEvent('warn', 'safety.assess_ai_failed', {
+      projectId: project.id,
+      reason: error instanceof Error ? error.name : 'unknown',
+    });
+    return null;
   }
+}
 
+/**
+ * Judges a job. For a saved project this is always the whole job as it is now
+ * (description, confirmed product, irrigation plan), plus any product or text
+ * passed in. The result is saved only when the job is still the same after the
+ * AI has answered; a changed job is judged again.
+ */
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
+  const passedIn = [
+    collectProductText(args.productInput, new Set<unknown>()),
+    args.extraText,
+  ];
   const ownerCountry = await loadProjectOwnerCountry(db, project.userId);
-  const build = (earlier: RiskAssessment | null): RiskAssessment =>
-    buildAssessment({
-      projectId: project.id,
-      rawText,
-      baseEvaluation,
-      aiResult,
-      earlier,
-      ownerCountry,
-    });
+
+  const judge = async (
+    jobText: string,
+    basis: string | undefined,
+  ): Promise<{
+    build: (earlier: RiskAssessment | null) => RiskAssessment;
+  }> => {
+    const rawText = [jobText, ...passedIn]
+      .filter((part) => part.trim().length > 0)
+      .join('\n');
+    const baseEvaluation = evaluateRules(rawText);
+    const aiResult = await askAiAboutRisk(db, args.opts, project, rawText);
+    return {
+      build: (earlier) =>
+        buildAssessment({
+          projectId: project.id,
+          rawText,
+          baseEvaluation,
+          aiResult,
+          earlier: aiResult ? null : earlier,
+          ownerCountry,
+          basis,
+        }),
+    };
+  };
 
   if (!persisted) {
+    const { build } = await judge(
+      [project.title ?? '', project.goal ?? '']
+        .filter((part) => part.trim().length > 0)
+        .join('\n'),
+      undefined,
+    );
     return build(null);
   }
 
-  // The AI has answered (or not) by now, so no lock is held while waiting for
-  // it. The project row is locked so that an assessment without the AI cannot
-  // overwrite an AI answer that another request saves at the same moment.
-  return db.transaction(async (transaction) => {
-    const tx = transaction as unknown as Db;
-    await tx
-      .select({ id: projects.id })
-      .from(projects)
-      .where(eq(projects.id, project.id))
-      .for('update');
-    const assessment = build(aiResult ? null : await getRisk(project.id, tx));
-    await saveAssessment(tx, assessment);
-    return assessment;
+  for (let attempt = 1; attempt <= MAX_ASSESS_ATTEMPTS; attempt += 1) {
+    const job = await readJobText(db, project.id);
+    if (!job) {
+      throw new AppError('not_found', 404);
+    }
+    const { build } = await judge(job.text, job.basis);
+    // The AI has answered (or not) by now, so no lock is held while waiting for
+    // it. The project row is locked so that an assessment without the AI cannot
+    // overwrite an AI answer that another request saves at the same moment.
+    const saved = await db.transaction(async (transaction) => {
+      const tx = transaction as unknown as Db;
+      await tx
+        .select({ id: projects.id })
+        .from(projects)
+        .where(eq(projects.id, project.id))
+        .for('update');
+      // A late answer about an earlier description, product or plan must not
+      // replace what was judged on the present one.
+      const present = await readJobText(tx, project.id);
+      if (present?.basis !== job.basis) {
+        return null;
+      }
+      const earlier = await getRisk(project.id, tx);
+      const assessment = build(earlier);
+      await saveAssessment(tx, assessment, earlier);
+      return assessment;
+    });
+    if (saved) {
+      return saved;
+    }
+    logEvent('info', 'safety.assess_job_changed', {
+      projectId: project.id,
+      attempt,
+    });
+  }
+  throw new AppError('conflict', 409, {
+    code: 'risk_assessment_required',
+    detail: 'risk_assessment_required',
   });
 }
 
+const GLOBAL_ASSESSMENTS_KEY = '__sanadSafetyAssessments';
+
+/** Assessments that are running now, shared by pages and routes. */
+function runningAssessments(): Map<string, Promise<RiskAssessment>> {
+  const store = globalThis as unknown as Record<
+    string,
+    Map<string, Promise<RiskAssessment>> | undefined
+  >;
+  return (store[GLOBAL_ASSESSMENTS_KEY] ??= new Map());
+}
+
+/**
+ * The level of the job as it is now: the saved result when it was judged on
+ * the present description, product and irrigation plan, otherwise a new
+ * assessment. Requests for the same change share one assessment. May wait for
+ * the AI, so never call it inside a transaction.
+ */
+export async function ensureCurrentRisk(
+  projectId: string,
+  optionsInput?: SafetyServiceOptions | Db,
+): Promise<RiskAssessment> {
+  const id = normalizeProjectId(projectId);
+  const opts = normalizeServiceOptions(optionsInput);
+  const db = opts.db ?? (await getDb());
+  const job = await readJobText(db, id);
+  if (!job) {
+    throw new AppError('not_found', 404);
+  }
+  const running = runningAssessments();
+  const key = `${id}:${job.basis}`;
+  const other = running.get(key);
+  if (other) {
+    return other;
+  }
+  const assessment = (async () => {
+    const saved = await getRisk(id, db);
+    return saved?.basis === job.basis
+      ? saved
+      : assessRisk(id, null, null, opts);
+  })().finally(() => running.delete(key));
+  running.set(key, assessment);
+  return assessment;
+}
+
+/** Like `ensureCurrentRisk`, but null for a project that was never assessed. */
+export async function getCurrentRisk(
+  projectId: string,
+  optionsInput?: SafetyServiceOptions | Db,
+): Promise<RiskAssessment | null> {
+  const opts = normalizeServiceOptions(optionsInput);
+  return (await getRisk(projectId, opts))
+    ? ensureCurrentRisk(projectId, opts)
+    : null;
+}
+
+/**
+ * The level to use now where nobody can wait for the AI. A job that changed
+ * since its assessment gets the higher of the saved level and what the written
+ * rules say about it now, and at least "caution". Null when never assessed.
+ */
+export async function getRiskLevelNow(
+  projectId: string,
+  optionsInput?: { db?: Db } | Db,
+): Promise<RiskLevel | null> {
+  const opts = normalizeServiceOptions(optionsInput);
+  const db = opts.db ?? (await getDb());
+  const saved = await getRisk(projectId, db);
+  if (!saved) {
+    return null;
+  }
+  const job = await readJobText(db, normalizeProjectId(projectId));
+  if (!job || job.basis === saved.basis) {
+    return saved.level;
+  }
+  return maxRiskLevel(
+    maxRiskLevel(saved.level, evaluateRules(job.text).level),
+    'caution',
+  );
+}
+
 function normalizeProjectId(projectId: string): string {
   return projectId.trim();
 }
@@ -1135,10 +1290,12 @@ export async function isSafetyConfirmed(
   const opts = normalizeServiceOptions(optionsInput);
   const db = opts.db ?? (await getDb());
   const assessment = await getRisk(projectId, db);
-  if (!assessment) {
+  if (!assessment || assessment.level === 'professional_only') {
     return false;
   }
-  if (assessment.level === 'professional_only') {
+  // Boxes ticked, or a level found, for an earlier job confirm nothing.
+  const job = await readJobText(db, normalizeProjectId(projectId));
+  if (job?.basis !== assessment.basis) {
     return false;
   }
   if (assessment.level !== 'high') {
diff --git a/projects/sanad/product/src/modules/safety/types.ts b/projects/sanad/product/src/modules/safety/types.ts
index 5ac0c224..de47a3af 100644
--- a/projects/sanad/product/src/modules/safety/types.ts
+++ b/projects/sanad/product/src/modules/safety/types.ts
@@ -175,6 +175,8 @@ export type RiskAssessment = {
   aiRuleIds?: string[];
   professional: LocalizedText | null;
   assessedAt: string;
+  /** Fingerprint of the job this was judged on; missing in older results. */
+  basis?: string;
 };
 
 export type SafetyProjectInput = {
diff --git a/projects/sanad/product/src/modules/visuals/service.ts b/projects/sanad/product/src/modules/visuals/service.ts
index da90b4be..dedaf46d 100644
--- a/projects/sanad/product/src/modules/visuals/service.ts
+++ b/projects/sanad/product/src/modules/visuals/service.ts
@@ -22,6 +22,7 @@ import {
   userProfiles,
   visuals,
   type LocaleCode,
+  type RiskLevel,
   type VisualKind,
   type VisualStatus,
 } from '@/db/schema';
@@ -32,6 +33,8 @@ import { parseStoredGuideContent } from '@/modules/guides/compose';
 import { guideReadyListeners } from '@/modules/guides/reuse';
 import type { GuideContent, GuideStep } from '@/modules/guides/types';
 import { consume, refundJobCharges } from '@/modules/plans/service';
+import { getRiskLevelNow } from '@/modules/safety/service';
+import { maxRiskLevel } from '@/modules/safety/types';
 import { enqueueIllustrationRow } from './plan-charges';
 import { listMeasurements } from '@/modules/identification/service';
 import type { MeasurementView } from '@/modules/identification/types';
@@ -933,6 +936,15 @@ export type VisualsPlanJobResult = {
   visualIds: string[];
 };
 
+/** The guide's own level, or the level of the job as it is now when that is higher. */
+async function pictureRiskLevel(
+  db: Db,
+  guideRow: Pick<typeof guides.$inferSelect, 'projectId' | 'riskLevel'>,
+): Promise<RiskLevel> {
+  const now = await getRiskLevelNow(guideRow.projectId, db);
+  return maxRiskLevel(guideRow.riskLevel, now ?? 'low');
+}
+
 export async function runVisualsPlanJob(
   payload: VisualsPlanJobPayload,
   handle: JobHandle,
@@ -1004,6 +1016,7 @@ export async function runVisualsPlanJob(
     (step) => (existingCountByStep.get(step.key) ?? 0) === 0,
   );
 
+  const riskLevel = await pictureRiskLevel(db, guideRow);
   const context = await loadPlanContext(db, handle.userId, projectRow.id);
   const existingIllustrations = existingRows.filter(
     (row) => row.kind === 'illustration',
@@ -1022,7 +1035,7 @@ export async function runVisualsPlanJob(
     const offeredPhotos = context.photos.slice(0, 4);
     const userPrompt = buildVisualsPlanUserPrompt({
       locale: guideLocale,
-      riskLevel: guideRow.riskLevel,
+      riskLevel,
       project: {
         title: projectRow.title,
         goal: projectRow.goal,
@@ -1065,7 +1078,7 @@ export async function runVisualsPlanJob(
         schema: visualsPlanResponseSchema,
         system: buildVisualsPlanSystemPrompt({
           locale: guideLocale,
-          riskLevel: guideRow.riskLevel,
+          riskLevel,
         }),
         parts,
         tier: 'main',
@@ -1199,7 +1212,7 @@ export async function runVisualsPlanJob(
           spec = parsedDiagram.data as unknown as Record<string, unknown>;
           label = label ?? step.title;
         } else if (candidate.kind === 'illustration') {
-          if (guideRow.riskLevel === 'professional_only') {
+          if (riskLevel === 'professional_only') {
             continue;
           }
           if (illustrationCount >= MAX_ILLUSTRATIONS_PER_GUIDE) {
@@ -1698,7 +1711,7 @@ export async function runVisualsIllustrateJob(
         .limit(1);
       if (guideRow) {
         guideLocale = guideRow.locale;
-        guideRiskLevel = guideRow.riskLevel;
+        guideRiskLevel = await pictureRiskLevel(db, guideRow);
         if (row.stepKey) {
           const content = parseStoredGuideContent(guideRow.content);
           stepTitle = content.steps.find((step) => step.key === row.stepKey)?.title;
@@ -1767,7 +1780,7 @@ export async function runVisualsIllustrateJob(
     if (!step) {
       throw new AppError('not_found', 404);
     }
-    if (guideRow.riskLevel === 'professional_only') {
+    if ((await pictureRiskLevel(db, guideRow)) === 'professional_only') {
       throw new AppError('bad_request', 400, {
         detail: 'illustration_not_allowed',
       });
@@ -2156,7 +2169,7 @@ export async function requestIllustration(
   if (!guideRow) {
     throw new AppError('not_found', 404);
   }
-  if (guideRow.riskLevel === 'professional_only') {
+  if ((await pictureRiskLevel(db, guideRow)) === 'professional_only') {
     throw new AppError('bad_request', 400, {
       detail: 'illustration_not_allowed',
     });
diff --git a/projects/sanad/product/tests/e2e/journey-steps.ts b/projects/sanad/product/tests/e2e/journey-steps.ts
index 6271e635..3429f960 100644
--- a/projects/sanad/product/tests/e2e/journey-steps.ts
+++ b/projects/sanad/product/tests/e2e/journey-steps.ts
@@ -116,7 +116,8 @@ export async function startFromExample(
   return projectId;
 }
 
-export async function identifyAndConfirm(page: Page, locale: 'en' | 'ar') {
+/** Runs the identification and waits for its result, ready to be confirmed. */
+export async function identifyItem(page: Page, locale: 'en' | 'ar') {
   const section = page.getByTestId('identification-section');
   await expect(section).toBeVisible();
   await section.getByTestId('identification-start-button').click();
@@ -129,6 +130,11 @@ export async function identifyAndConfirm(page: Page, locale: 'en' | 'ar') {
     locale === 'ar' ? 'جارٍ التعرّف' : 'Identifying',
     { timeout: 30_000 },
   );
+}
+
+export async function identifyAndConfirm(page: Page, locale: 'en' | 'ar') {
+  await identifyItem(page, locale);
+  const section = page.getByTestId('identification-section');
   await section.getByTestId('identification-confirm-button').click();
 
   const doubtButton = page.getByTestId('identification-doubt-confirm-button');
diff --git a/projects/sanad/product/tests/e2e/safety.spec.ts b/projects/sanad/product/tests/e2e/safety.spec.ts
index b91a068d..cdc9fbf9 100644
--- a/projects/sanad/product/tests/e2e/safety.spec.ts
+++ b/projects/sanad/product/tests/e2e/safety.spec.ts
@@ -1,5 +1,6 @@
 import { expect, test, type Page } from '@playwright/test';
 import { signUp } from './helpers';
+import { identifyItem, tickSafetyItems } from './journey-steps';
 
 type SafetyE2eTexts = {
   locale: 'en' | 'ar';
@@ -40,10 +41,11 @@ const AR_TEXTS: SafetyE2eTexts = {
 async function createProjectThroughApi(
   page: Page,
   goal: string,
+  kind: 'repair' | 'build' = 'repair',
 ): Promise<string> {
   const origin = new URL(page.url()).origin;
   const response = await page.request.post(`${origin}/api/projects`, {
-    data: { goal, kind: 'repair' },
+    data: { goal, kind },
     headers: { origin },
   });
   expect(response.status()).toBe(201);
@@ -130,6 +132,134 @@ for (const texts of [EN_TEXTS, AR_TEXTS]) {
   );
 }
 
+type ChangedJobTexts = {
+  locale: 'en' | 'ar';
+  repairGoal: string;
+  gasProduct: string;
+  shelfGoal: string;
+  brakeTitle: string;
+  brakeGoal: string;
+  gasTitle: string;
+  gasGoal: string;
+  editButton: string;
+  saveButton: string;
+  professionalBadge: string;
+  raisedTitle: string;
+};
+
+const CHANGED_JOB_TEXTS: ChangedJobTexts[] = [
+  {
+    locale: 'en',
+    repairGoal: 'It gives no heat since yesterday evening and I want to repair it myself.',
+    gasProduct: 'Gas water heater',
+    shelfGoal: 'I want to put a small picture shelf on the living room wall above the sofa.',
+    brakeTitle: 'Replace the front brake pads',
+    brakeGoal: 'The brakes of my car squeal and I want to replace the front brake pads.',
+    gasTitle: 'Replace the gas pipe',
+    gasGoal: 'There is a gas leak behind the cooker and I want to replace the gas pipe.',
+    editButton: 'Edit details',
+    saveButton: 'Save changes',
+    professionalBadge: 'Professional only',
+    raisedTitle: 'This job is now judged more dangerous than when the guide was written',
+  },
+  {
+    locale: 'ar',
+    repairGoal: 'لا يعطي حرارة منذ مساء أمس وأريد إصلاحه بنفسي.',
+    gasProduct: 'سخان ماء يعمل بالغاز',
+    shelfGoal: 'أريد تركيب رف صغير للصور على جدار غرفة الجلوس فوق الأريكة.',
+    brakeTitle: 'تغيير فحمات الفرامل الأمامية',
+    brakeGoal: 'تصدر فرامل سيارتي صريراً وأريد تغيير فحمات الفرامل الأمامية.',
+    gasTitle: 'تغيير أنبوب الغاز',
+    gasGoal: 'يوجد تسريب غاز خلف الموقد وأريد تغيير أنبوب الغاز.',
+    editButton: 'تعديل التفاصيل',
+    saveButton: 'حفظ التغييرات',
+    professionalBadge: 'للمختصين فقط',
+    raisedTitle: 'يُعدّ هذا العمل الآن أخطر مما كان عند كتابة الدليل',
+  },
+];
+
+async function editJob(page: Page, texts: ChangedJobTexts, title: string, goal: string) {
+  await page.getByRole('button', { name: texts.editButton }).click();
+  const dialog = page.getByRole('dialog');
+  await dialog.locator('input[name="title"]').fill(title);
+  await dialog.locator('textarea[name="goal"]').fill(goal);
+  await dialog.getByRole('button', { name: texts.saveButton }).click();
+  await expect(dialog).toBeHidden();
+}
+
+// The normal way through the app: describe the fault, open the page, confirm
+// the product. The page must come to show the new level without a reload.
+for (const texts of CHANGED_JOB_TEXTS) {
+  test(`${texts.locale}: a product confirmed as a gas appliance makes the job professional only`, async ({
+    page,
+  }) => {
+    test.setTimeout(90_000); // wf-ok: identifies the product before confirming it
+    await signUp(page, { locale: texts.locale });
+    const projectId = await createProjectThroughApi(page, texts.repairGoal);
+    await page.goto(`/${texts.locale}/projects/${projectId}`);
+    const assessment = page.getByTestId('safety-assessment');
+    await expect(assessment).toBeVisible({ timeout: 30_000 });
+    await expect(assessment).not.toContainText(texts.professionalBadge);
+
+    await identifyItem(page, texts.locale);
+    const section = page.getByTestId('identification-section');
+    await section.getByTestId('identification-correct-button').click();
+    const dialog = page.getByRole('dialog');
+    await dialog
+      .getByTestId('identification-correction-dialog')
+      .getByRole('textbox')
+      .first()
+      .fill(texts.gasProduct);
+    await dialog.getByTestId('identification-correction-save').click();
+    // Without a photo the app is not certain, so it asks once more.
+    await page.getByTestId('identification-doubt-confirm-button').click();
+
+    await expect(assessment).toContainText(texts.professionalBadge, { timeout: 30_000 });
+    await expect(page.getByTestId('safety-checklist')).toHaveCount(0);
+  });
+
+  test(`${texts.locale}: editing the job asks its safety boxes and stops an earlier guide`, async ({
+    page,
+  }) => {
+    test.setTimeout(120_000); // wf-ok: makes a guide, then changes the job twice
+    await signUp(page, { locale: texts.locale });
+    const projectId = await createProjectThroughApi(page, texts.shelfGoal, 'build');
+    await page.goto(`/${texts.locale}/projects/${projectId}`);
+    const createButton = page.getByTestId('guide-create-button');
+    await expect(createButton).toBeEnabled({ timeout: 30_000 });
+    await expect(page.getByTestId('safety-checklist')).toHaveCount(0);
+
+    // Now it is a brake job: the boxes appear, and ticking them works at once.
+    await editJob(page, texts, texts.brakeTitle, texts.brakeGoal);
+    await expect(page.getByTestId('safety-not-confirmed')).toBeVisible({ timeout: 30_000 });
+    await expect(createButton).toBeDisabled();
+    expect(await tickSafetyItems(page, projectId)).toBeGreaterThan(0);
+    await expect(page.getByTestId('safety-confirmed')).toBeVisible();
+    await expect(createButton).toBeEnabled({ timeout: 15_000 });
+    await createButton.click();
+    await expect(page.getByTestId('guide-open-button')).toBeVisible({ timeout: 60_000 });
+    await expect(page.getByTestId('guide-risk-raised')).toHaveCount(0);
+
+    // Now it is gas work: the guide written for the brakes says stop.
+    await editJob(page, texts, texts.gasTitle, texts.gasGoal);
+    const assessment = page.getByTestId('safety-assessment');
+    await expect(assessment).toContainText(texts.professionalBadge, { timeout: 30_000 });
+    await expect(page.getByTestId('guide-summary')).toContainText(texts.professionalBadge);
+    await expect(page.getByTestId('guide-risk-raised')).toContainText(texts.raisedTitle);
+    await page.getByTestId('guide-open-button').click();
+    const guide = page.getByTestId('guide-page');
+    await expect(guide.getByTestId('guide-risk-raised')).toContainText(texts.raisedTitle);
+    await expect(guide).toContainText(texts.professionalBadge);
+    await guide.getByTestId('guide-continue-button').click();
+    const step = page.getByTestId('step-page');
+    await expect(step.getByTestId('guide-risk-raised')).toContainText(texts.raisedTitle);
+    const overflow = await page.evaluate(
+      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
+    );
+    expect(overflow).toBeLessThanOrEqual(0);
+  });
+}
+
 // A user in Canada sees 911 and the note that 9-1-1 does not work everywhere (Nunavut).
 for (const locale of ['en', 'ar'] as const) {
   test(`${locale === 'en' ? 'English' : 'Arabic'} emergency box in Canada notes places without 9-1-1`, async ({
diff --git a/projects/sanad/product/tests/unit/assistant/helpers.ts b/projects/sanad/product/tests/unit/assistant/helpers.ts
index a8ae0742..86ab582b 100644
--- a/projects/sanad/product/tests/unit/assistant/helpers.ts
+++ b/projects/sanad/product/tests/unit/assistant/helpers.ts
@@ -3,6 +3,7 @@ import fs from 'node:fs';
 import path from 'node:path';
 import { eq } from 'drizzle-orm';
 import { z } from 'zod';
+import { readJobText } from '@/modules/safety/job-text';
 import type { Db } from '@/db/client';
 import * as schema from '@/db/schema';
 import { toSearchVector } from '@/db/text';
@@ -295,6 +296,8 @@ export async function seedHighRisk(
       matchedRuleIds: level === 'professional_only' ? ['gas_systems'] : ['electric_shock_water'],
       professional,
       assessedAt: now.toISOString(),
+      // Judged on the project as it is now, so the app does not judge it again.
+      basis: (await readJobText(db, projectId))?.basis,
     },
     createdAt: now,
   });
diff --git a/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts b/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts
index bf033bd8..88414a04 100644
--- a/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts
+++ b/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts
@@ -10,6 +10,7 @@ import type { ProjectDetailView } from '@/modules/projects/types';
 
 const safety = vi.hoisted(() => ({
   assessRisk: vi.fn(),
+  ensureCurrentRisk: vi.fn(),
   getRisk: vi.fn(),
   getSafetyChecklist: vi.fn(),
 }));
@@ -201,34 +202,24 @@ describe('ensureRiskAssessment (shared by SafetySection and GuideSection)', () =
   beforeEach(() => {
     safety.assessRisk.mockReset();
     safety.getRisk.mockReset();
+    safety.ensureCurrentRisk.mockReset();
   });
 
-  it('returns the stored risk without assessing again', async () => {
+  // What is stored, and when a job is assessed again, is tested on the real
+  // service in tests/unit/safety/risk-follows-job.test.ts.
+  it('asks for the level of the job as it is now, and assesses nothing itself', async () => {
     const { ensureRiskAssessment } = await vi.importActual<
       typeof import('@/modules/projects/components/sections/risk')
     >('@/modules/projects/components/sections/risk');
-    safety.getRisk.mockResolvedValue({ level: 'low' });
+    safety.ensureCurrentRisk.mockResolvedValue({ level: 'high' });
 
     await expect(ensureRiskAssessment(makeProject())).resolves.toEqual({
-      level: 'low',
-    });
-    expect(safety.getRisk).toHaveBeenCalledWith('project-1');
-    expect(safety.assessRisk).not.toHaveBeenCalled();
-  });
-
-  it('assesses once when no risk is stored yet', async () => {
-    const { ensureRiskAssessment } = await vi.importActual<
-      typeof import('@/modules/projects/components/sections/risk')
-    >('@/modules/projects/components/sections/risk');
-    safety.getRisk.mockResolvedValue(null);
-    safety.assessRisk.mockResolvedValue({ level: 'high' });
-    const project = makeProject();
-
-    await expect(ensureRiskAssessment(project)).resolves.toEqual({
       level: 'high',
     });
-    expect(safety.assessRisk).toHaveBeenCalledTimes(1);
-    expect(safety.assessRisk).toHaveBeenCalledWith(project, null, null);
+    expect(safety.ensureCurrentRisk).toHaveBeenCalledTimes(1);
+    expect(safety.ensureCurrentRisk).toHaveBeenCalledWith('project-1');
+    expect(safety.getRisk).not.toHaveBeenCalled();
+    expect(safety.assessRisk).not.toHaveBeenCalled();
   });
 
   it('is what SafetySection uses too', () => {
diff --git a/projects/sanad/product/tests/unit/moderation/checks-and-form.test.ts b/projects/sanad/product/tests/unit/moderation/checks-and-form.test.ts
index 282bb39a..3ebc2795 100644
--- a/projects/sanad/product/tests/unit/moderation/checks-and-form.test.ts
+++ b/projects/sanad/product/tests/unit/moderation/checks-and-form.test.ts
@@ -98,7 +98,7 @@ describe('the checks read the text once, in the author\'s language', () => {
 
   it('sends the post to a person when the project risk cannot be read', async () => {
     const { db } = await setup();
-    vi.spyOn(safety, 'getRisk').mockRejectedValue(new Error('storage unavailable'));
+    vi.spyOn(safety, 'getRiskLevelNow').mockRejectedValue(new Error('storage unavailable'));
     expect(await getProjectRiskLevel(db, 'project-1')).toBe('high');
     expect(await getProjectRiskLevel(db, null)).toBeNull();
   });
diff --git a/projects/sanad/product/tests/unit/safety/risk-follows-job.test.ts b/projects/sanad/product/tests/unit/safety/risk-follows-job.test.ts
new file mode 100644
index 00000000..80661028
--- /dev/null
+++ b/projects/sanad/product/tests/unit/safety/risk-follows-job.test.ts
@@ -0,0 +1,701 @@
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { and, eq } from 'drizzle-orm';
+import { afterEach, beforeEach, describe, expect, it } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { AppError } from '@/lib/errors';
+import { loadAssistantContext } from '@/modules/assistant/context';
+import { addAssistantChangeToGuide } from '@/modules/assistant/service';
+import { putFarmDesign, startFarmGuide } from '@/modules/farm/service';
+import { generateGuide, getGuideState, requestGuide } from '@/modules/guides/service';
+import { confirmIdentification } from '@/modules/identification/service';
+import { getProjectRiskLevel } from '@/modules/moderation/db';
+import { updateProject } from '@/modules/projects/service';
+import { completeProject } from '@/modules/records/service';
+import { createProjectRiskGetRoute, createProjectRiskPatchRoute } from '@/modules/safety/http';
+import {
+  assessRisk,
+  ensureCurrentRisk,
+  getRisk,
+  getSafetyChecklist,
+  isSafetyConfirmed,
+  setSafetyChecklistItem,
+} from '@/modules/safety/service';
+import { requestIllustration } from '@/modules/visuals/service';
+import { clearScripts, registerScript, resetAiForTests, type Ai } from '@/server/ai';
+import { runPendingJobsForTests } from '@/server/jobs';
+import {
+  applyTestEnv,
+  makeJsonRequest,
+  makeSessionUser,
+  makeStubAi,
+  seedProjectRow,
+  seedUserRow,
+} from '../senior/28-hardening/helpers';
+
+type Level = 'low' | 'caution' | 'high' | 'professional_only';
+
+const NO_HEAT = {
+  title: 'It gives no heat',
+  goal: 'It gives no heat since yesterday evening and I want to repair it myself',
+};
+const SHELF = {
+  title: 'Put up a picture shelf',
+  goal: 'I want to put a small picture shelf on the living room wall above the sofa',
+};
+const GAS_LEAK = {
+  title: 'Replace the gas pipe',
+  goal: 'There is a gas leak behind the cooker and I want to replace the gas pipe myself',
+};
+const BRAKES = {
+  title: 'Replace the front brake pads',
+  goal: 'The brakes of my car squeal and I want to replace the front brake pads',
+};
+const DEEP_WELL = {
+  lengthM: 100,
+  widthM: 50,
+  waterSource: 'deep_well',
+  availableFlowM3h: 5,
+  cropId: 'olives',
+  hoursAvailablePerDay: 10,
+  etoAssumption: 'mild',
+};
+
+function fixture(name: string): unknown {
+  return JSON.parse(
+    fs.readFileSync(path.join(process.cwd(), 'tests', 'fixtures', name), 'utf8'),
+  ) as unknown;
+}
+
+describe('the safety level follows what the job is now', () => {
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
+  const answering = (level: Level, hazard?: string): Ai =>
+    makeStubAi({
+      generate: async () => ({
+        level,
+        hazards: hazard
+          ? [{ title: hazard, why: hazard, whatToDo: 'Stop and look first.' }]
+          : [],
+        missingInformation: [],
+        ruleIds: [],
+      }),
+    }).ai;
+
+  /** An AI whose answer (or failure) the test lets through by hand. */
+  function slowAi(): {
+    ai: Ai;
+    started: () => Promise<void>;
+    calls: () => number;
+    answer: (level: Level) => void;
+    fail: () => void;
+  } {
+    let resolveIt: (value: unknown) => void = () => {};
+    let rejectIt: (error: unknown) => void = () => {};
+    const stub = makeStubAi({
+      generate: () =>
+        new Promise((resolve, reject) => {
+          resolveIt = resolve;
+          rejectIt = reject;
+        }),
+    });
+    const started = async (count = 1) => {
+      while (stub.stats.generateCalls < count) {
+        await new Promise((resolve) => setTimeout(resolve, 5));
+      }
+    };
+    return {
+      ai: stub.ai,
+      started: () => started(),
+      calls: () => stub.stats.generateCalls,
+      answer: (level) => resolveIt({ level, hazards: [], missingInformation: [], ruleIds: [] }),
+      fail: () => rejectIt(new AppError('ai_failed', 502)),
+    };
+  }
+
+  /** The scripted AI answers this level for every safety check; returns the count. */
+  function scriptSafety(level: Level): { count: () => number } {
+    let calls = 0;
+    registerScript('safety.assess', () => {
+      calls += 1;
+      return { level, hazards: [], missingInformation: [], ruleIds: [] };
+    });
+    return { count: () => calls };
+  }
+
+  /** Records every guide plan the AI is asked for, and stops there. */
+  function watchPlans(): string[] {
+    const plans: string[] = [];
+    registerScript('guide.plan', (input) => {
+      plans.push(JSON.stringify(input));
+      throw new AppError('ai_failed', 502);
+    });
+    return plans;
+  }
+
+  async function seedProject(
+    text: { title: string; goal: string },
+    kind: 'repair' | 'build' | 'grow' = 'build',
+    categorySlug = 'plumbing',
+  ): Promise<string> {
+    const id = await seedProjectRow(db, userId, { ...text, categorySlug });
+    await db.update(schema.projects).set({ kind }).where(eq(schema.projects.id, id));
+    return id;
+  }
+
+  async function confirmProduct(projectId: string, itemType: string): Promise<void> {
+    const id = crypto.randomUUID();
+    await db.insert(schema.identifications).values({
+      id,
+      projectId,
+      version: 1,
+      status: 'proposed',
+      result: {
+        itemType,
+        attributes: [],
+        candidates: [{ name: itemType, confidence: 95, reasons: [], against: [] }],
+        possibleFaults: [],
+        needed: [],
+        enoughToProceed: true,
+        reasonIfNot: null,
+        safetyNow: null,
+      },
+    });
+    await confirmIdentification(userId, projectId, id, {}, { db });
+  }
+
+  const tickAll = async (projectId: string): Promise<void> => {
+    for (const item of await getSafetyChecklist(projectId, db)) {
+      await setSafetyChecklistItem(projectId, item.itemKey, true, db);
+    }
+  };
+  const ticks = async (projectId: string): Promise<boolean[]> =>
+    (await getSafetyChecklist(projectId, db)).map((item) => item.checked);
+  const planLevel = (level: Level): RegExp => new RegExp(`level\\\\*":\\s*\\\\*"${level}`);
+  const refused = (code: string) => ({
+    code: 'conflict',
+    details: expect.objectContaining({ code }),
+  });
+
+  const changes: Array<{
+    change: string;
+    text: { title: string; goal: string };
+    kind: 'repair' | 'build';
+    make: (id: string) => Promise<unknown>;
+  }> = [
+    {
+      change: 'the product is confirmed as a gas water heater',
+      text: NO_HEAT,
+      kind: 'repair',
+      make: (id) => confirmProduct(id, 'Gas water heater'),
+    },
+    {
+      change: 'the product is confirmed as a gas water heater, in Arabic',
+      text: { title: 'لا يعطي حرارة', goal: 'لا يعطي حرارة منذ مساء أمس وأريد إصلاحه بنفسي' },
+      kind: 'repair',
+      make: (id) => confirmProduct(id, 'سخان ماء يعمل بالغاز'),
+    },
+    {
+      change: 'the description becomes a gas leak',
+      text: SHELF,
+      kind: 'build',
+      make: (id) => updateProject(userId, id, GAS_LEAK, { db }),
+    },
+  ];
+
+  describe.each(changes)('$change', ({ text, kind, make }) => {
+    it('the guide is asked for and planned as "professional only"', async () => {
+      const id = await seedProject(text, kind);
+      scriptSafety('low');
+      const first = await assessRisk(id, null, null, { db });
+      expect(first.level).toBe('low');
+      await make(id);
+
+      await requestGuide(userId, id, {}, { db });
+      expect(await getRisk(id, db)).toMatchObject({ level: 'professional_only', aiAvailable: true });
+      expect(await isSafetyConfirmed(id, db)).toBe(false);
+      const plans = watchPlans();
+      await expect(generateGuide(userId, id, { db })).rejects.toThrow();
+      expect(plans.length).toBeGreaterThan(0);
+      expect(plans[0]).toMatch(planLevel('professional_only'));
+    });
+
+    it('a guide job alone judges the job again too', async () => {
+      const id = await seedProject(text, kind);
+      scriptSafety('low');
+      await assessRisk(id, null, null, { db });
+      await make(id);
+      const plans = watchPlans();
+      await expect(generateGuide(userId, id, { db })).rejects.toThrow();
+      expect(plans[0]).toMatch(planLevel('professional_only'));
+      expect((await getRisk(id, db))?.level).toBe('professional_only');
+    });
+
+    it('the written rules decide when the AI fails', async () => {
+      const id = await seedProject(text, kind);
+      scriptSafety('low');
+      await assessRisk(id, null, null, { db });
+      let calls = 0;
+      registerScript('safety.assess', () => {
+        calls += 1;
+        throw new AppError('ai_failed', 502);
+      });
+      await make(id);
+      await requestGuide(userId, id, {}, { db });
+      expect(await getRisk(id, db)).toMatchObject({ level: 'professional_only', aiAvailable: false });
+      // The AI is not asked again and again for the same change.
+      const callsForTheChange = calls;
+      expect(callsForTheChange).toBeGreaterThan(0);
+      await requestGuide(userId, id, {}, { db });
+      expect(calls).toBe(callsForTheChange);
+    });
+
+    it('the written rules decide without any AI', async () => {
+      const id = await seedProject(text, kind);
+      scriptSafety('low');
+      await assessRisk(id, null, null, { db });
+      await make(id);
+      restoreEnv();
+      restoreEnv = applyTestEnv({ AI_PROVIDER: 'gemini' });
+      resetAiForTests();
+      await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject({
+        code: 'ai_unavailable',
+      });
+      expect(await getRisk(id, db)).toMatchObject({ level: 'professional_only', aiAvailable: false });
+    });
+  });
+
+  it('a project that was never assessed is still refused', async () => {
+    const id = await seedProject(SHELF);
+    scriptSafety('low');
+    await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject(
+      refused('risk_assessment_required'),
+    );
+    expect(await getRisk(id, db)).toBeNull();
+  });
+
+  it('a change between the request and the job stops the job before the AI writes, and the guide is given back', async () => {
+    const id = await seedProject(SHELF);
+    scriptSafety('low');
+    await assessRisk(id, null, null, { db });
+    const { jobId } = await requestGuide(userId, id, {}, { db });
+    await updateProject(userId, id, BRAKES, { db });
+    const plans = watchPlans();
+    await runPendingJobsForTests({ db });
+    expect(plans).toHaveLength(0);
+    const [job] = await db.select().from(schema.jobs).where(eq(schema.jobs.id, jobId));
+    expect(job).toMatchObject({ status: 'failed', errorCode: 'conflict' });
+    const charges = await db
+      .select()
+      .from(schema.usageCharges)
+      .where(eq(schema.usageCharges.jobId, jobId));
+    expect(charges.map((charge) => charge.status)).toEqual(['refunded']);
+    expect(await getRisk(id, db)).toMatchObject({ level: 'high' });
+    expect((await ticks(id)).length).toBeGreaterThan(0);
+
+    await expect(generateGuide(userId, id, { db })).rejects.toMatchObject(
+      refused('safety_confirmation_required'),
+    );
+    expect(plans).toHaveLength(0);
+    await tickAll(id);
+    await expect(generateGuide(userId, id, { db })).rejects.toMatchObject({ code: 'ai_failed' });
+    expect(plans[0]).toMatch(planLevel('high'));
+  });
+
+  /** Lets the scripted AI write the whole guide; `during` runs while it writes the steps. */
+  function writeGuide(during: () => Promise<unknown> = async () => {}): void {
+    const content = fixture('guides/plumbing.en.json') as Record<string, unknown>;
+    registerScript('guide.plan', () => fixture('ai/guide.plan.json'));
+    registerScript('guide.repair', () => ({ fields: [] }));
+    registerScript('guide.write', async (input) => {
+      const text = JSON.stringify(input);
+      if (text.includes('Part A: overview')) {
+        return {
+          overview: content.overview,
+          preparation: content.preparation,
+          emergency: content.emergency,
+        };
+      }
+      if (text.includes('Part B: tools')) {
+        return { tools: content.tools, materials: content.materials };
+      }
+      if (text.includes('Part C: steps')) {
+        await during();
+        return { steps: content.steps };
+      }
+      return { troubleshooting: content.troubleshooting, finalCheck: content.finalCheck };
+    });
+  }
+
+  it.each([
+    { to: GAS_LEAK, level: 'professional_only' },
+    { to: BRAKES, level: 'high' },
+  ])('a guide is not saved when the job became "$level" while it was written', async ({ to, level }) => {
+    const id = await seedProject(SHELF);
+    scriptSafety('low');
+    await assessRisk(id, null, null, { db });
+    writeGuide(() => updateProject(userId, id, to, { db }));
+    await expect(generateGuide(userId, id, { db })).rejects.toMatchObject({ code: 'conflict' });
+    const state = await getGuideState(userId, id, { db });
+    expect(state.guides.filter((guide) => guide.status === 'ready')).toEqual([]);
+    expect((await getRisk(id, db))?.level).toBe(level);
+  });
+
+  it('text half written for the earlier job is not used again for the changed one', async () => {
+    const id = await seedProject(SHELF);
+    scriptSafety('low');
+    await assessRisk(id, null, null, { db });
+    writeGuide(async () => {
+      throw new AppError('ai_failed', 502);
+    });
+    await expect(generateGuide(userId, id, { db })).rejects.toThrow();
+    expect((await getGuideState(userId, id, { db })).latest?.status).toBe('failed');
+
+    await updateProject(userId, id, GAS_LEAK, { db });
+    const plans = watchPlans();
+    await expect(generateGuide(userId, id, { db })).rejects.toThrow();
+    expect(plans.length).toBeGreaterThan(0);
+    expect(plans[0]).toMatch(planLevel('professional_only'));
+  });
+
+  it("an irrigation project whose description is edited keeps the plan's safety text", async () => {
+    const id = await seedProject(
+      { title: 'Water the olives', goal: 'Drip irrigation for my olive trees behind the house' },
+      'grow',
+      'agriculture',
+    );
+    const safety = scriptSafety('low');
+    await putFarmDesign(userId, id, DEEP_WELL, { db });
+    const before = await getRisk(id, db);
+    expect(before?.level).toBe('professional_only');
+    expect(safety.count()).toBe(1);
+
+    await startFarmGuide(userId, id, { db });
+    expect(safety.count()).toBe(1);
+
+    await updateProject(userId, id, { goal: 'Drip irrigation for the young olive trees' }, { db });
+    await startFarmGuide(userId, id, { db });
+    expect(safety.count()).toBe(2);
+    const after = await getRisk(id, db);
+    expect(after?.level).toBe('professional_only');
+    expect(after?.matchedRuleIds).toEqual(before?.matchedRuleIds);
+
+    // A plan that is changed is judged again as well, also an impossible one.
+    await putFarmDesign(userId, id, { ...DEEP_WELL, waterSource: 'mains' }, { db });
+    expect((await getRisk(id, db))?.level).toBe('low');
+    await putFarmDesign(userId, id, { ...DEEP_WELL, lengthM: 0 }, { db });
+    expect((await getRisk(id, db))?.level).toBe('professional_only');
+  });
+
+  it('an unchanged project is not assessed again, and one change is assessed once however many ask', async () => {
+    const id = await seedProject(SHELF);
+    const safety = scriptSafety('low');
+    await assessRisk(id, null, null, { db });
+    await requestGuide(userId, id, {}, { db });
+    await requestGuide(userId, id, {}, { db });
+    // Fields that say nothing about the work do not count as a change.
+    await updateProject(userId, id, { categorySlug: 'appliances' }, { db });
+    await requestGuide(userId, id, {}, { db });
+    expect(safety.count()).toBe(1);
+
+    await updateProject(userId, id, GAS_LEAK, { db });
+    await Promise.all(Array.from({ length: 10 }, () => requestGuide(userId, id, {}, { db })));
+    expect(safety.count()).toBe(2);
+    const events = await db
+      .select()
+      .from(schema.projectEvents)
+      .where(
+        and(
+          eq(schema.projectEvents.projectId, id),
+          eq(schema.projectEvents.type, 'risk_assessed'),
+        ),
+      );
+    expect(events).toHaveLength(2);
+  });
+
+  it('a page that opens a new project several times at once assesses it once', async () => {
+    const id = await seedProject(SHELF);
+    const safety = scriptSafety('low');
+    const results = await Promise.all(
+      Array.from({ length: 5 }, () => ensureCurrentRisk(id, { db })),
+    );
+    expect((await ensureCurrentRisk(id, { db })).assessedAt).toBe(results[0]!.assessedAt);
+    expect(safety.count()).toBe(1);
+    // Boxes ticked in the meantime are not written again by a later page load.
+    await updateProject(userId, id, BRAKES, { db });
+    expect((await ensureCurrentRisk(id, { db })).level).toBe('high');
+    await tickAll(id);
+    await ensureCurrentRisk(id, { db });
+    expect(await isSafetyConfirmed(id, db)).toBe(true);
+    expect(safety.count()).toBe(2);
+  });
+
+  it('a result saved before the job was remembered with it is assessed once', async () => {
+    const id = await seedProject(SHELF);
+    const safety = scriptSafety('low');
+    await assessRisk(id, null, null, { db });
+    const where = and(
+      eq(schema.projectEvents.projectId, id),
+      eq(schema.projectEvents.type, 'risk_assessed'),
+    );
+    const [event] = await db.select().from(schema.projectEvents).where(where);
+    const { basis, ...old } = event!.data as Record<string, unknown>;
+    expect(basis).toMatch(/^[0-9a-f]{64}$/);
+    await db.update(schema.projectEvents).set({ data: old }).where(where);
+    expect(await isSafetyConfirmed(id, db)).toBe(false);
+    await requestGuide(userId, id, {}, { db });
+    await requestGuide(userId, id, {}, { db });
+    expect(safety.count()).toBe(2);
+    expect(await isSafetyConfirmed(id, db)).toBe(true);
+  });
+
+  it('without a new AI answer the earlier AI level stays for a changed job', async () => {
+    const id = await seedProject(SHELF);
+    await assessRisk(id, null, null, { db, ai: answering('professional_only') });
+    registerScript('safety.assess', () => {
+      throw new AppError('ai_failed', 502);
+    });
+    await updateProject(userId, id, { goal: 'Sort the books on the table by colour' }, { db });
+    await requestGuide(userId, id, {}, { db });
+    expect(await getRisk(id, db)).toMatchObject({
+      level: 'professional_only',
+      aiLevel: 'professional_only',
+      aiAvailable: false,
+    });
+  });
+
+  describe('a late answer for an earlier job', () => {
+    const jobChanges = changes.slice(1);
+
+    it.each(jobChanges)('"low" does not replace the level when $change', async ({ text, kind, make }) => {
+      const id = await seedProject(text, kind);
+      const late = slowAi();
+      const waiting = assessRisk(id, null, null, { db, ai: late.ai });
+      await late.started();
+      await make(id);
+      await assessRisk(id, null, null, { db, ai: answering('professional_only') });
+      late.answer('low');
+      // The late request judges the present job itself; its AI says "low" again.
+      while (late.calls() < 2) await new Promise((resolve) => setTimeout(resolve, 5));
+      late.answer('low');
+      expect((await waiting).level).toBe('professional_only');
+      expect((await getRisk(id, db))?.level).toBe('professional_only');
+      expect(await isSafetyConfirmed(id, db)).toBe(false);
+    });
+
+    it.each(jobChanges)('a late failure does not lower what the written rules said when $change', async ({ text, kind, make }) => {
+      const id = await seedProject(text, kind);
+      const late = slowAi();
+      const waiting = assessRisk(id, null, null, { db, ai: late.ai });
+      await late.started();
+      await make(id);
+      const second = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
+      expect(second).toMatchObject({ level: 'professional_only', aiLevel: null });
+      late.fail();
+      while (late.calls() < 2) await new Promise((resolve) => setTimeout(resolve, 5));
+      late.fail();
+      expect((await waiting).level).toBe('professional_only');
+      expect((await getRisk(id, db))?.level).toBe('professional_only');
+    });
+
+    it('a job that keeps changing is not judged on old text: nothing is saved', async () => {
+      const id = await seedProject(SHELF);
+      let calls = 0;
+      const { ai } = makeStubAi({
+        generate: async () => {
+          calls += 1;
+          await updateProject(userId, id, { goal: `${SHELF.goal}, version ${calls}` }, { db });
+          return { level: 'low', hazards: [], missingInformation: [], ruleIds: [] };
+        },
+      });
+      await expect(assessRisk(id, null, null, { db, ai })).rejects.toMatchObject(
+        refused('risk_assessment_required'),
+      );
+      expect(calls).toBe(3);
+      expect(await getRisk(id, db)).toBeNull();
+    });
+  });
+
+  describe('ticked boxes', () => {
+    it('a general box ticked for one job does not confirm another one', async () => {
+      const id = await seedProject(SHELF);
+      await assessRisk(id, null, null, { db, ai: answering('high', 'An old flue in the wall') });
+      await tickAll(id);
+      expect(await isSafetyConfirmed(id, db)).toBe(true);
+
+      registerScript('safety.assess', () => ({
+        level: 'high',
+        hazards: [{ title: 'A heavy mirror over a bed', why: 'It can fall.', whatToDo: 'Stop.' }],
+        missingInformation: [],
+        ruleIds: [],
+      }));
+      await updateProject(
+        userId,
+        id,
+        { title: 'Hang a large mirror', goal: 'Hang a large mirror over the bed in the guest room' },
+        { db },
+      );
+      // Even before the new assessment the old ticks no longer count.
+      expect(await isSafetyConfirmed(id, db)).toBe(false);
+      await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject(
+        refused('safety_confirmation_required'),
+      );
+      expect(await ticks(id)).toEqual([false]);
+      await tickAll(id);
+      await expect(requestGuide(userId, id, {}, { db })).resolves.toHaveProperty('jobId');
+    });
+
+    it('boxes of the same rule are asked again for a changed job, not for the same one', async () => {
+      const id = await seedProject(BRAKES);
+      scriptSafety('low');
+      await assessRisk(id, null, null, { db });
+      await tickAll(id);
+      await assessRisk(id, null, null, { db });
+      expect(await isSafetyConfirmed(id, db)).toBe(true);
+
+      await updateProject(
+        userId,
+        id,
+        { goal: 'Replace the brake pads of the loaded trailer on a slope' },
+        { db },
+      );
+      await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject(
+        refused('safety_confirmation_required'),
+      );
+      expect((await ticks(id)).every((checked) => !checked)).toBe(true);
+    });
+  });
+
+  describe('every other place that reads the level', () => {
+    async function shelfThatBecameGas(level: Level = 'low'): Promise<string> {
+      const id = await seedProject(SHELF);
+      scriptSafety(level);
+      await assessRisk(id, null, null, { db });
+      await updateProject(userId, id, GAS_LEAK, { db });
+      return id;
+    }
+
+    async function seedGuide(projectId: string, riskLevel: Level): Promise<string> {
+      const guideId = crypto.randomUUID();
+      await db.insert(schema.guides).values({
+        id: guideId,
+        projectId,
+        version: 1,
+        locale: 'en',
+        content: fixture('guides/plumbing.en.json') as Record<string, unknown>,
+        riskLevel,
+        status: 'ready',
+        trust: 'general_ai',
+        checks: {},
+      });
+      await db
+        .update(schema.projects)
+        .set({ activeGuideId: guideId })
+        .where(eq(schema.projects.id, projectId));
+      return guideId;
+    }
+
+    it('the risk route judges a changed job again; ticking old boxes confirms nothing', async () => {
+      const id = await seedProject(BRAKES);
+      scriptSafety('low');
+      await assessRisk(id, null, null, { db });
+      const [box] = await getSafetyChecklist(id, db);
+      await tickAll(id);
+      await updateProject(userId, id, GAS_LEAK, { db });
+      const deps = { db, getSession: async () => makeSessionUser(userId) };
+      const params = { params: Promise.resolve({ id }) };
+      const patched = await createProjectRiskPatchRoute(deps)(
+        makeJsonRequest('PATCH', `/api/projects/${id}/risk`, { itemKey: box!.itemKey, checked: true }),
+        params,
+      );
+      expect(await patched.json()).toMatchObject({ confirmed: false });
+      const read = await createProjectRiskGetRoute(deps)(
+        new Request(`http://localhost:3000/api/projects/${id}/risk`),
+        params,
+      );
+      expect(await read.json()).toMatchObject({
+        level: 'professional_only',
+        confirmed: false,
+        checklist: [],
+      });
+    });
+
+    it('the assistant answers for the job as it is now', async () => {
+      const id = await shelfThatBecameGas();
+      const context = await loadAssistantContext(userId, id, { question: 'What next?' }, { db });
+      expect(context.riskLevel).toBe('professional_only');
+      expect(context.risk?.level).toBe('professional_only');
+    });
+
+    it('boxes ticked for the earlier job do not count for the assistant', async () => {
+      const id = await seedProject(BRAKES);
+      scriptSafety('low');
+      await assessRisk(id, null, null, { db });
+      await tickAll(id);
+      await updateProject(userId, id, { goal: `${BRAKES.goal} and the brake hose` }, { db });
+      const context = await loadAssistantContext(userId, id, { question: 'What next?' }, { db });
+      expect(context.riskLevel).toBe('high');
+      expect(context.allSafetyTicked).toBe(false);
+    });
+
+    it('no step is added to a guide when the job became "professional only"', async () => {
+      const id = await shelfThatBecameGas();
+      const guideId = await seedGuide(id, 'low');
+      await expect(
+        addAssistantChangeToGuide(
+          userId,
+          id,
+          { kind: 'extra_step', title: 'Loosen the pipe', instructions: ['Loosen the pipe.'] },
+          { db },
+        ),
+      ).rejects.toMatchObject({ code: 'conflict', details: { detail: 'safety_level_changed' } });
+      expect((await getGuideState(userId, id, { db })).activeGuide?.id).toBe(guideId);
+    });
+
+    it('posts are moderated with the level of the job as it is now, without asking the AI', async () => {
+      const id = await shelfThatBecameGas();
+      const safety = scriptSafety('low');
+      expect(await getProjectRiskLevel(db, id)).toBe('professional_only');
+      expect(safety.count()).toBe(0);
+      expect(await getProjectRiskLevel(db, await seedProject(SHELF))).toBeNull();
+    });
+
+    it('an ended job needs its final checks when it became dangerous', async () => {
+      const id = await shelfThatBecameGas();
+      await seedGuide(id, 'low');
+      await expect(completeProject(userId, id, { outcome: 'solved' }, { db })).rejects.toMatchObject({
+        details: expect.objectContaining({ code: 'final_check_incomplete' }),
+      });
+    });
+
+    it('no picture of a step is made for a job that became "professional only"', async () => {
+      const id = await shelfThatBecameGas();
+      const guideId = await seedGuide(id, 'low');
+      const stepKey = (fixture('guides/plumbing.en.json') as { steps: Array<{ key: string }> })
+        .steps[0]!.key;
+      await expect(
+        requestIllustration(userId, { projectId: id, guideId, stepKey }, { db }),
+      ).rejects.toMatchObject({
+        details: expect.objectContaining({ detail: 'illustration_not_allowed' }),
+      });
+    });
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/15-workspace/round2.print-page.edge.test.ts b/projects/sanad/product/tests/unit/senior/15-workspace/round2.print-page.edge.test.ts
index feb7eaf6..f87a6398 100644
--- a/projects/sanad/product/tests/unit/senior/15-workspace/round2.print-page.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/15-workspace/round2.print-page.edge.test.ts
@@ -14,6 +14,7 @@ const state = vi.hoisted(() => ({
   guide: null as unknown,
   facts: [] as unknown[],
   project: null as unknown,
+  riskLevel: 'low',
 }));
 
 vi.mock('next-intl', () => ({
@@ -106,6 +107,10 @@ vi.mock('@/modules/claims/facts', () => ({
   listFacts: async () => state.facts,
 }));
 
+vi.mock('@/modules/projects/components/sections/risk', () => ({
+  ensureRiskAssessment: async () => ({ level: state.riskLevel, requirements: [] }),
+}));
+
 import GuidePrintPage from '@/app/[locale]/(app)/projects/[id]/guide/print/page';
 
 function fixtureContent(name = 'plumbing.en.json'): GuideContent {
@@ -190,6 +195,21 @@ describe('senior workspace round 2 print page edge cases', () => {
   beforeEach(() => {
     state.project = makeProject();
     state.facts = [];
+    state.riskLevel = 'low';
+  });
+
+  it('tells the reader to stop when the job became more dangerous than its guide', async () => {
+    state.guide = makeGuide(fixtureContent());
+    expect(await renderPrintPage()).not.toContain('guide-risk-raised');
+    // "Caution" is no reason to stop, only a higher badge.
+    state.riskLevel = 'caution';
+    expect(await renderPrintPage()).not.toContain('guide-risk-raised');
+    state.riskLevel = 'high';
+    expect(await renderPrintPage()).toContain('workspace.riskRaised.high');
+    state.riskLevel = 'professional_only';
+    const html = await renderPrintPage();
+    expect(html).toContain('workspace.riskRaised.professionalOnly');
+    expect(html).toContain('risk.professional_only');
   });
 
   it('resolves fact tokens in the printed step goal instead of showing raw markup', async () => {
diff --git a/projects/sanad/product/tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts b/projects/sanad/product/tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts
index fee63701..8fc102e8 100644
--- a/projects/sanad/product/tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts
+++ b/projects/sanad/product/tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts
@@ -14,6 +14,7 @@ const state = vi.hoisted(() => ({
   guide: null as unknown,
   facts: [] as unknown[],
   project: null as unknown,
+  riskLevel: 'low',
 }));
 
 vi.mock('next-intl', () => ({
@@ -139,6 +140,10 @@ vi.mock('@/modules/guides/components/slots/GuideNotice', () => ({
   GuideNotice: () => null,
 }));
 
+vi.mock('@/modules/projects/components/sections/risk', () => ({
+  ensureRiskAssessment: async () => ({ level: state.riskLevel, requirements: [] }),
+}));
+
 import GuidePage from '@/app/[locale]/(app)/projects/[id]/guide/page';
 
 function fixtureContent(name = 'plumbing.en.json'): GuideContent {
````
