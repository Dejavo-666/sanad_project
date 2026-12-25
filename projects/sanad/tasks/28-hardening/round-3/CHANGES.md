# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `7a87f1b`

## Files changed by this task so far

```
 projects/sanad/product/.gitattributes                                       |   1 +
 projects/sanad/product/.gitignore                                           |   1 +
 projects/sanad/product/README.md                                            |  70 +++--
 projects/sanad/product/docs/ARCHITECTURE.md                                 | 119 ++++++++
 projects/sanad/product/docs/GOING-ONLINE.md                                 |  98 +++++++
 projects/sanad/product/docs/GUIDE.ar.md                                     | 347 ++++++++++++++++++++++++
 projects/sanad/product/docs/GUIDE.en.md                                     | 347 ++++++++++++++++++++++++
 projects/sanad/product/docs/SECURITY.md                                     | 210 +++++++++++++++
 projects/sanad/product/messages/ar/common.json                              |   1 -
 projects/sanad/product/messages/ar/workspace.json                           |   1 +
 projects/sanad/product/messages/en/common.json                              |   1 -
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
 projects/sanad/product/src/modules/safety/service.ts                        |  26 ++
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
 projects/sanad/product/tests/unit/docs/documents.test.ts                    | 296 ++++++++++++++++++++
 projects/sanad/product/tests/unit/job-limits.test.ts                        |  76 ++++++
 projects/sanad/product/tests/unit/log-privacy.test.ts                       | 204 ++++++++++++++
 projects/sanad/product/tests/unit/manifest.test.ts                          |  80 ++++++
 projects/sanad/product/tests/unit/performance.test.ts                       | 156 +++++++++++
 projects/sanad/product/tests/unit/records/service.test.ts                   |  44 +++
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
 255 files changed, 15511 insertions(+), 867 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/README.md b/projects/sanad/product/README.md
index 7f3a2c6..0b96d97 100644
--- a/projects/sanad/product/README.md
+++ b/projects/sanad/product/README.md
@@ -26,7 +26,7 @@ Run these in the Sanad folder. Close Sanad before `backup` and `restore`.
 | `npm run build` | Production build. |
 | `npm run e2e` | Browser tests in Edge on phone, tablet and desktop viewports. |
 | `npm run backup` | Make a dated backup folder under `backups` (database and uploaded files, with SHA-256 hashes). Add `-- --to <folder>` to choose another folder outside `DATA_DIR`. |
-| `npm run restore -- <folder>` | Check a backup completely, then restore it. The old data is kept as `<DATA_DIR>.before-restore-<date>`. Ask for a typed `yes`, or add `--yes`. |
+| `npm run restore -- <folder>` | Check a backup completely, then restore it. The old data is kept as `<DATA_DIR>.before-restore-<date>`. It asks for a typed `yes`, or add `--yes`. |
 | `npm run doctor` | Check Node, libraries, `.env` names, the secret length, `APP_URL`, disk space, the data folder, the lock, the database, the build, the port and the Gemini key (a free model-list call). Add `-- --offline` to leave out the AI check. |
 | `npm run icons` | Make the home-screen PNG icons from `public/icons/icon.svg` with Sharp, including the maskable icon and `src/app/apple-icon.png`. |
 
diff --git a/projects/sanad/product/docs/ARCHITECTURE.md b/projects/sanad/product/docs/ARCHITECTURE.md
index b5cbda5..71c40c0 100644
--- a/projects/sanad/product/docs/ARCHITECTURE.md
+++ b/projects/sanad/product/docs/ARCHITECTURE.md
@@ -32,7 +32,7 @@ Rules that keep the parts separate:
 
 ## How a page request runs
 
-1. `src/proxy.ts` is the Next.js middleware. It chooses the locale (`/en/...` or `/ar/...`), makes a per-request script nonce and sets the Content-Security-Policy for pages. Requests for files (anything with a dot, including the manifest) and `_next` static assets are left alone; file routes set their own headers.
+1. `src/proxy.ts` is the Next.js middleware. It chooses the locale (`/en/...` or `/ar/...`), makes a per-request script nonce and sets the Content-Security-Policy for pages. `/api`, `_next`, the manifest and the icon files are left out by name; every other address counts as a page, also one with a dot. File routes set their own headers.
 2. `src/app/[locale]/layout.tsx` loads the message catalogue for that locale and lays out the page with the locale direction (`ltr` / `rtl`) and the chosen Arabic font. Pages that read the database are dynamic.
 3. A signed-in page calls `requirePageUser` or `requireUser` from `src/server/auth.ts`. The session cookie is checked by Better Auth in `src/server/auth-instance.ts`.
 4. The page calls a module's service (for example `src/modules/projects/service.ts`). The service calls `getDb()` in `src/db/client.ts`, which opens PGlite with `acquireDbLock` from `src/db/lock.ts` or a PostgreSQL pool, runs pending migrations with `src/db/migrate.ts`, and seeds categories, plans and academy content with `src/db/seed.ts`.
@@ -65,7 +65,7 @@ Long work (identification, manual search, guide writing, illustrations, summarie
 - **Settings:** `.env` (not in git, not in backups). `.env.example` lists every setting. `getEnv()` in `src/lib/env.ts` validates them at start.
 - **Database:** PGlite files under `DATA_DIR/db` (default `.data/db`) or the server named by `DATABASE_URL`. Schema files are in `src/db/schema/`, migrations in `db/migrations/`.
 - **Uploaded files:** `DATA_DIR/files`, behind the `Storage` interface in `src/server/storage.ts` (today only `LocalStorage`). Uploaded photo metadata is cleaned on upload; storage keys are `userId/uploadId/fileName`.
-- **Logs:** structured JSON lines from `src/server/log.ts` (ids, counts, codes and times, no personal content) and script logs under `DATA_DIR/logs`.
+- **Logs:** structured JSON lines from `src/server/log.ts` (ids, counts, codes and times, no personal content) and script logs under `DATA_DIR/logs`. With `npm start` the app's own lines go to `logs/server.log`.
 - **Backups:** `npm run backup` writes a dated folder with a manifest and SHA-256 hashes under `backups/` by default; the old data is kept as `DATA_DIR.before-restore-<date>` after a restore.
 - **Content:** `content/` holds categories, regional packs, safety rules, emergency numbers and academy lessons. `messages/` holds all interface text. `tests/fixtures/` holds test-only sample data and scripted AI answers.
 
diff --git a/projects/sanad/product/docs/GOING-ONLINE.md b/projects/sanad/product/docs/GOING-ONLINE.md
index fff539a..07052b1 100644
--- a/projects/sanad/product/docs/GOING-ONLINE.md
+++ b/projects/sanad/product/docs/GOING-ONLINE.md
@@ -44,7 +44,7 @@ Also keep these properties:
 ## HTTPS
 
 1. Put a TLS-terminating reverse proxy (or the host's managed HTTPS) in front of Sanad and forward to the local port on `127.0.0.1`.
-2. Set `APP_URL` to the public `https://...` address. The auth cookies in `src/server/auth-instance.ts` become secure when `APP_URL` starts with `https://`, and the security headers add HSTS and `upgrade-insecure-requests` only for an https `APP_URL`.
+2. Set `APP_URL` to the public `https://...` address. The auth cookies in `src/server/auth-instance.ts` become secure when `APP_URL` starts with `https://`, and the security headers add HSTS and `upgrade-insecure-requests` only for an https `APP_URL`. The HSTS header is fixed while building: run `npm run build` again after changing `APP_URL`.
 3. Camera and microphone access in the browser needs a secure context, so use HTTPS for real users. Keep `APP_URL` exactly equal to the public origin: the same-origin check in `src/server/http.ts` and Better Auth `trustedOrigins` compare against it.
 4. Do not expose the Node port directly. Keep the CSP nonce middleware (`src/proxy.ts`) and the headers in `next.config.ts` in place. Remove `RELAX_AUTH_LIMITS` and `ALLOW_TEST_AI` from the production environment; they are test-only settings.
 5. Set a strong, unique `BETTER_AUTH_SECRET` in the production environment (never commit it) and rotate sessions if it leaks.
diff --git a/projects/sanad/product/docs/GUIDE.ar.md b/projects/sanad/product/docs/GUIDE.ar.md
index 56160a4..31c1853 100644
--- a/projects/sanad/product/docs/GUIDE.ar.md
+++ b/projects/sanad/product/docs/GUIDE.ar.md
@@ -1,87 +1,347 @@
 # سند: دليل المستخدم
 
-نص الدليل الكامل يأتي لاحقًا.
-
 ## قبل أن تبدأ
 
-### ما الذي يفعله سند وما الذي لا يفعله
+إذا كان هناك خطر الآن، مثل رائحة غاز أو حريق أو صعقة كهربائية أو إصابة، فتوقّف وابتعد إلى مكان آمن واتصل برقم الطوارئ في بلدك. لا تنتظر جوابًا من التطبيق.
+
+سند للبالغين (18 عامًا فأكثر) لإصلاح الأشياء وبنائها وتخطيط الري وتعلّم الحِرف العملية. تظهر أسماء الأزرار والتبويبات والشاشات بالخط العريض تمامًا كما يعرضها التطبيق.
+
+### ما يفعله سند وما لا يفعله
+
+يساعدك سند على التعرّف إلى الجهاز، والبحث عن دليله، وفحص السلامة، واتباع دليل خطوة بخطوة، وطلب المساعدة المباشرة، وحفظ سجلّ، وتصميم الري، وتعلّم الحِرف.
+
+تذكّر هذه الحدود:
 
-### ما تحتاج إليه
+- يعمل سند على هذا الحاسوب وحده عبر `http://localhost:3000`. لا يمكن فتحه من أجهزة أخرى في المنزل في هذه النسخة، لأن الكاميرا والميكروفون عبر الشبكة يتطلّبان HTTPS.
+- يحتاج سند إلى الإنترنت لإجابات الذكاء الاصطناعي والبحث عن الأدلة، ولا يوجد وضع دون إنترنت.
+- قد تخطئ إجابات الذكاء الاصطناعي. يعرض سند كل مصدر ويشير إلى القيم غير المؤكدة. دليل المنتج والمختص هما المرجع الأول دائمًا.
+- كل ما تنشئه خاص بك حتى تشاركه، وتُفحص المنشورات قبل أن يراها الآخرون.
+- للخطط حدود ولا يوجد دفع في هذه النسخة. الدروس ومعلومات السلامة ومساعدة الطوارئ وأدلتك المحفوظة غير مقيّدة أبدًا.
+- لا يرسل سند بريدًا إلكترونيًا؛ فتُعاد كلمة المرور على هذا الحاسوب وتُسلَّم رموز المجموعات يدويًا.
+
+### ما تحتاجه
+
+1. حاسوب Windows ومتصفح Edge أو Chrome.
+2. Node.js version 24 (LTS) من https://nodejs.org (يُثبّت مرة واحدة).
+3. اتصال بالإنترنت للتشغيل الأول وميزات الذكاء الاصطناعي والبحث عن الأدلة.
+4. اختياري: مفتاح Google Gemini API في `.env` (`GEMINI_API_KEY=`). من دون مفتاح تعمل الدروس والمشاريع والأدلة المحفوظة والسجلات ومعلومات السلامة، وتوضح الشاشات ما ينقصها.
+
+استخدام المفتاح يكلّف مالًا على حسابك في Google، ويتوقف سند عند `AI_DAILY_BUDGET_USD` في `.env` (دولار أمريكي واحد يوميًا ما لم تغيّره).
 
 ## تشغيل سند وإيقافه
 
 ### التشغيل الأول
 
-### كل يوم
+1. افتح مجلد سند وانقر نقرًا مزدوجًا على `start-sanad.cmd`. تفتح نافذة سوداء بسطور إنجليزية.
+2. في التشغيل الأول يتحقّق سند من Node.js 24، وينزّل مكتباته عبر الإنترنت، وينشئ `.env` إن كان ناقصًا، ويبني التطبيق. يستغرق ذلك بضع دقائق، فاترك النافذة مفتوحة.
+3. عند الجاهزية يفتح المتصفح على `http://localhost:3000` وتخبرك النافذة السوداء بأن سند يعمل الآن.
+
+### الاستخدام اليومي
 
-### إذا لم يعمل
+1. انقر نقرًا مزدوجًا على `start-sanad.cmd`؛ يفتح المتصفح تلقائيًا وبسرعة.
+2. النقر ثانيةً أثناء تشغيل سند يفتح المتصفح فقط.
+3. للإيقاف، أغلق النافذة السوداء أو اضغط Ctrl+C داخلها وانتظر انغلاقها.
+
+### إذا لم يعمل التطبيق
+
+1. اقرأ النافذة السوداء. إن كان Node.js 24 ناقصًا فثبّت Node.js version 24 (LTS) من https://nodejs.org وأعد المحاولة.
+2. إن كان المنفذ 3000 مشغولًا ببرنامج آخر فأغلقه وأعد التشغيل.
+3. لفحص المشكلة، أغلق سند وافتح نافذة الأوامر في مجلد سند: افتح المجلد في مستكشف الملفات، وانقر شريط العنوان في الأعلى، واكتب `cmd` واضغط Enter. تظهر نافذة سوداء. اكتب فيها هذا الأمر واضغط Enter:
+
+```text
+npm run doctor
+```
+
+4. يطبع سطورًا بالإنجليزية تبدأ بـ OK (سليم) أو Warning (تنبيه) أو Problem (مشكلة مع الحل). يفحص Node.js والإعدادات ومساحة القرص وقاعدة البيانات والتحديثات والبناء والمنفذ ومفتاح الذكاء الاصطناعي دون تكلفة.
 
 ## حسابك
 
 ### إنشاء حساب
 
-### اللغة والبلد وخط الخط العربي
+1. في **تسجيل الدخول** انقر **إنشاء حساب جديد**.
+2. أدخل **الاسم** و**البريد الإلكتروني** و**كلمة المرور** (10 إلى 128 حرفًا).
+3. أشّر **أؤكد أن عمري 18 عامًا أو أكثر** وانقر **إنشاء الحساب**.
+4. أكمل **جهّز ملف ورشتك**: اختر **البلد** (يضبط العملة والوحدات وأرقام الطوارئ)، ثم **لغة الواجهة** و**وحدات القياس** و**العملة**، ثم **الخبرة العملية**، مع النقر على **متابعة** ثم **إنهاء الإعداد**.
+5. تفتح **الرئيسية**. على الحاسوب تظهر القائمة جانبًا، وعلى الشاشات الضيقة في الأسفل مع زر **المزيد**.
+
+### اللغة والبلد والخط العربي
+
+1. لتبديل لغة الشاشة فورًا، انقر **English** (أو **العربية** في الواجهة الإنجليزية) في القائمة أو الشريط العلوي.
+2. لتغيير **البلد** أو **لغة الواجهة** أو **وحدات القياس** أو **العملة**، افتح **حسابي**، وعدّل **البيانات الشخصية والإعدادات الإقليمية** ثم انقر **حفظ التغييرات**.
+3. لتغيير الخط العربي على هذا الجهاز، انزل في **حسابي** إلى **خط اللغة العربية** واختر خطًا؛ تتحدّث المعاينة ويُحفظ فورًا.
 
 ### إذا نسيت كلمة المرور
 
+لا يرسل سند بريدًا إلكترونيًا. يستطيع من يدير سند على هذا الحاسوب إعادة تعيينها:
+
+1. أغلق سند أولًا.
+2. في نافذة الأوامر داخل مجلد سند نفّذ (بعد استبدال `<email>` ببريدك):
+
+```text
+npx tsx scripts/reset-password.ts <email>
+```
+
+3. يعيّن الأمر كلمة مرور مؤقتة عشوائية ويلغي الجلسات القديمة ويطبعها.
+4. شغّل سند وسجّل الدخول بها، ثم افتح **حسابي** وانزل إلى **تغيير كلمة المرور**، واكتب **كلمة المرور الحالية**، واختر كلمة مرور جديدة وانقر **تحديث كلمة المرور**.
+
 ## إصلاح شيء
 
-### وصف المشكلة أو التقاط صورة
+نتابع مثالًا واحدًا: غسالة ملابس لا تفرغ الماء. يقدّم سند خطوات الإصلاح داخل التطبيق بعد التأكّد من طرازك وفحص السلامة.
+
+### صف المشكلة أو التقط صورة
+
+1. من **الرئيسية** أو **مشاريعي** انقر **ابدأ مشروعاً** (أو **ارفع صورة**).
+2. اختر **إصلاح شيء** تحت **ماذا تريد أن تفعل؟**.
+3. في **صف العمل** اكتب المشكلة، مثل: «غسالتي ممتلئة بالماء ولا تفرغ»، مع أي رمز خطأ أو صوت.
+4. انقر **إضافة ملفات** أو **التقاط صورة** تحت **صور أو مستندات** لإرفاق صور الغسالة وملصق البيانات؛ وتُزال بيانات الموقع تلقائيًا.
+5. اترك **المجال** فارغًا ليقترحه سند أو اختر «الأجهزة المنزلية»، ثم انقر **إنشاء المشروع**. إن ظهر **المجال المقترح** فاختر **استخدم هذا المجال** أو **سأختار المجال بنفسي**.
+
+### أكّد المنتج
+
+ينتظر سند تأكيدك قبل كتابة دليل خاص بطرازك.
+
+1. انزل إلى **تعريف المنتج** وانقر **تعرّف على هذا المنتج**، وانتظر بينما يعمل في الخلفية.
+2. راجع **الأرجح** و**درجة التأكد** و**الخصائص**. عند الشك اتبع **للتأكد، أرسل...** لإضافة صورة للملصق أو قيمة تحت **القياسات** (**إضافة القياس**).
+3. انقر **نعم، هذا هو**، أو اختر **إنه أحد الخيارات الأخرى**، أو **دعني أصححه**، أو **أعد المحاولة بصور جديدة**.
+4. تظهر علامة **تم التأكيد**. التأكيد مع وجود شك يُبقي الدليل عامًا حتى يتأكّد الطراز.
+5. إن أصلحت العطل نفسه سابقًا، راجع **من سجلاتك** وانقر **ابدأ من هذا**.
+
+### ابحث عن الدليل أو أضِفه
+
+1. انزل إلى **الأدلة والوثائق**؛ فتظهر أدلتك المطابقة تحت **وثائقك المناسبة لهذا المنتج**.
+2. انقر **ابحث في الويب عن الأدلة الرسمية**. لا يُرسل إلا الشركة والطراز ونوع الدليل دون بيانات شخصية.
+3. انقر **افتح الرابط** تحت **الروابط التي وُجدت** للتأكّد في تبويب جديد.
+4. عُد وانقر **فتحته وهو الصحيح. أضِفه**، وأشّر **هو لطرازي** و**يجوز لي استخدامه** ثم انقر **أضِفه**.
+5. إن منع الموقع القراءة، نزّل ملف PDF بنفسك ثم انقر **ارفع الدليل بدلًا من ذلك**.
+6. يمكنك أيضًا النقر على **إضافة دليل** (**رفع ملف PDF** أو **إضافة عبر رابط**)، أو ربط دليل محفوظ بزر **ربط الدليل**.
+7. بعد الجاهزية استخدم **البحث داخل الأدلة** أو **فتح الدليل**. تظهر القيم الموثّقة تحت **المواصفات التي تم العثور عليها**.
+
+### اقرأ الدليل وابدأ
 
-### تأكيد المنتج
+1. راجع **فحص السلامة** لمعرفة شارة الخطورة (**خطورة منخفضة**، **انتباه**، **خطورة عالية**، **للمختصين فقط**) و**المخاطر وما يجب فعله**.
+2. في الأعمال ذات **خطورة عالية** أشّر كل مربع تحت **أكد كل بند سلامة قبل البدء**.
+3. تحت **الدليل** انقر **أنشئ دليلي** وانتظر فحص الأدلة والسلامة.
+4. انقر **افتح** وراجع النظرة العامة و**الأدوات** و**المواد** (أشّر **عندي** أو انقر **انسخ قائمة الشراء**) و**التحضير** (**لا تتابع إذا**) و**الخطوات** و**المشكلات وحلولها** و**الفحص النهائي** و**المصادر**.
+5. راجع شارة المصدر (**وثيقة الشركة المصنّعة**، **وثيقتك**، **محسوب بالمعادلة**، **شرح عام بالذكاء الاصطناعي**). أي رقم غير موثّق يظهر بصيغة **راجع الدليل**؛ انقر عليه لمعرفة السبب وراجع دليلك المطبوع.
+6. للطباعة انقر **نسخة الطباعة** ثم **طباعة**، أو **ابدأ الخطوة 1** للبدء.
 
-### العثور على الدليل أو إضافته
+### اعمل خطوة بخطوة
 
-### قراءة الدليل والبدء
+1. تعرض كل خطوة الهدف والتحذيرات والتعليمات وما ينبغي أن تراه وعلامة الإنجاز والأخطاء الشائعة وما تفعله عند الخطأ.
+2. في الأعلى غيّر **حجم النص**، أو فعّل **أبقِ الشاشة مشتعلة**، أو انقر **اقرأ بصوت عالٍ**.
+3. في الأعمال ذات **خطورة عالية** أكمل **فحص السلامة قبل الخطوة 1** أولًا.
+4. نفّذ تعليمات سند لغسالتك، واحفظ ملاحظاتك في **ملاحظتك لهذه الخطوة** (**احفظ الملاحظة**) أو أضف **صور الخطوة**.
+5. أشّر **تحققت من ذلك وأنجزت هذه الخطوة** ثم انقر **أنجزت، الخطوة التالية** (أو **رجوع**). لا يمكن تجاوز خطوة لجعل المكان آمنًا.
+6. اضغط زر **توقف** الأحمر فورًا عند أي إحساس بالخطر.
 
-### العمل خطوة بخطوة
+### اطلب المساعدة أثناء العمل
 
-### طلب المساعدة أثناء العمل
+1. انقر **اطلب المساعدة** في أي خطوة لفتح **المساعدة المباشرة**؛ فسند يعرف جهازك ودليلك والخطوة.
+2. اختر من **أسئلة سريعة** (مثل **الذي عندي يبدو مختلفاً** أو **هل هذا صحيح؟**)، أو اكتب سؤالك، أو انقر **تحدّث** لاستخدام الميكروفون.
+3. أرفق صورة واضحة عند الحاجة ثم انقر **إرسال**.
+4. اقرأ القرار (**تابع** أو **تحقق أولاً** أو **توقف**) و**الخطوة التالية**. وفي الخطوات عالية الخطورة، نفّذ وأشّر **فحوصات السلامة الجسدية** بنفسك.
+5. أجب عن **هل ساعدك هذا؟** وانقر **أضف هذا إلى دليلي** لحفظ تعديل مفيد كإصدار جديد.
+6. خارج الخطوات استخدم **اسأل عن هذا المشروع** في صفحة المشروع، أو **الخبير** من القائمة (**حوّله إلى مشروع** يحوّل المحادثة إلى مشروع).
 
-### الإنهاء وحفظ السجل
+### أنهِ المشروع واحفظ السجل
 
-## بناء شيء أو سقيه
+1. انقر **العودة إلى الدليل** وافتح **الفحص النهائي** حيث يظهر **أنهِ هذا المشروع**.
+2. أشّر البنود المكتملة في **قائمة الفحص الأخيرة**.
+3. تحت **الاختبارات الأخيرة** قارن مع **النتيجة المتوقعة** واختر **نجح** أو **فشل** أو **لم يُجرَ**. فشل أي اختبار يمنع اعتبار الإصلاح ناجحًا ويعرض **اذهب إلى قسم المشاكل**.
+4. راجع **علامات التركيب الخاطئ** وأشّر **فحصت ولم تظهر أي من هذه العلامات**.
+5. اختياريًا أضف تذكيرًا وفحصًا مهنيًا و**صور بعد الانتهاء** و**النتيجة النهائية** و**التقييم** والقطع والأدوات.
+6. انقر **أنهِ المشروع واحفظ السجل**. وتحت **السجل المحفوظ** استخدم **تعديل السجل** أو **أزل من الذاكرة** أو **احذف السجل** أو **صدّر المشروع (ZIP)**.
 
-### تخطيط الري لحديقة أو حقل
+## بناء شيء أو ريه
+
+### خطّط الري لحديقة أو حقل
+
+مشاريع البناء والتركيب والزراعة لا تحتاج إلى تعريف منتج أولًا. وللري، يحسب سند الأنابيب والمناطق والساعات والتخزين وقدرة المضخة بمعادلات مجرّبة.
+
+1. انقر **ابدأ مشروعاً**، واختر **زراعة شيء** (أو **بناء شيء** / **تركيب شيء**)، وصف الأرض والمحصول والماء في **صف العمل**، واختر «الزراعة وإدارة المزارع» في **المجال** ثم انقر **إنشاء المشروع**.
+2. انزل إلى **مخطط المزرعة وتصميم الري** (أو انقر **افتح صفحة مخطط المزرعة**).
+3. تنقّل بزرّي **التالي** و**السابق** عبر مساحة الأرض، والميل، ومصدر المياه، والتدفق (**مساعدة الدلو وساعة الإيقاف**)، والضغط أو العمق، وجودة المياه، والمحصول، والتربة، وطريقة الري، وساعات اليوم، وقيمة ETo.
+4. انقر **كيف تعرف ذلك** أو **لا أعرف** لأي رقم ناقص لاستخدام افتراض موضّح.
+5. انقر **احسب التصميم** وراجع **تصميم الري المحسوب** والرسم التخطيطي و**قائمة المواد** و**تنبيهات يجب مراجعتها**.
+6. هذا تصميم أولي؛ يجب أن يراجعه مهندس ري قبل الشراء أو التنفيذ. استعمل **تغيير الإجابات** و**إعادة حساب التصميم** للتعديل، أو **اطبع التصميم** للطباعة.
+7. راجع **فحص السلامة** ثم انقر **أنشئ الدليل خطوة بخطوة**.
 
 ## التعلّم
 
-### اختيار المجال والدرس
+### اختر مجالًا ودرسًا
+
+لا يوجد أي درس مغلق في الأكاديمية، ولا تُحسب الدروس ضمن حدود الخطط.
+
+1. افتح **الأكاديمية** من القائمة، واختر من **دروس مقترحة للخطوة التالية** أو انقر **فتح خريطة المجال** تحت **مجالات التعلّم**.
+2. استعرض المستويات الأربعة (**مبتدئ**، **متوسط**، **متقدم**، **تطوير مهني**) وانقر **ابدأ من هنا** أو **فتح الوحدة**.
+3. انقر **فتح الدرس**، أو **ابدأ اختبار الوحدة** (النجاح بنسبة 75% يسجّل الوحدة **اجتيزت بالاختبار**).
+4. اقرأ الأقسام والتمارين، وأكمل **اختبار الفهم** ثم انقر **التحقق من الإجابات**. النجاح بنسبة 70% يضع علامة **مُنجز** (أعِد بزر **إعادة المحاولة بترتيب جديد للخيارات**). الدروس بلا اختبار تعرض **تحديد الدرس كمُنجز**.
+
+تحمل الدروس التأسيسية تنبيهًا بأنها كُتبت بمساعدة الذكاء الاصطناعي ولم يراجعها خبير بعد.
 
 ### المهام العملية ومهاراتك
 
+لا تُحتسب القدرة العملية إلا بعد موافقة مراجع بشري على أدلتك.
+
+1. في أي وحدة داخل **الأكاديمية** انزل إلى **المهام العملية** واقرأ **التعليمات** و**الصور المطلوبة** و**معايير التقييم**.
+2. انقر **نفّذ مشروعًا حقيقيًا** لمتابعتها كمشروع، أو **نفّذ هذه المهمة العملية** لإرسال أدلتك.
+3. أرفق من صورتين إلى 10 صور أو فيديو واحدًا في **صور أو فيديو**، واكتب **وصف ما فعلته**، وأشّر **هذا عملي الخاص** ثم انقر **إرسال للمراجعة**.
+4. عُد لاحقًا لمعرفة النتيجة (**موافق عليه** أو **أُعيد لتعديله** مع **ملاحظات المراجع**).
+5. افتح **المهارات** (أو **المزيد** ثم **المهارات**) لمراجعة مستواك و**الوحدات المكتملة** و**المهام العملية الموافق عليها** و**ما ينقص للوصول إلى المستوى التالي**.
+6. انقر **افتح سجل التعلّم الكامل** ثم **اطبع أو احفظ PDF**، أو **افتح الشهادة** لتبديل **التحقق العام**. شهادات سند ليست رخصة حكومية ولا مؤهلًا مهنيًا.
+
 ## الخطر
 
-### عندما يوقفك سند
+إذا كان هناك خطر الآن، مثل رائحة غاز أو حريق أو صعقة كهربائية أو إصابة، فتوقّف وابتعد إلى مكان آمن واتصل برقم الطوارئ في بلدك. لا تنتظر جوابًا من التطبيق.
+
+### متى يوقفك سند
 
-### المساعدة في الطوارئ
+قواعد السلامة الثابتة لا يستطيع الذكاء الاصطناعي ولا أي إعداد خفضها.
+
+- في أعمال **للمختصين فقط** (خطوط الغاز، لوحات الكهرباء، الفرامل والتوجيه، دخول الخزانات)، يعرض سند **هذا العمل يحتاج إلى مختص** دون خطوات إصلاح، ويكتفي بشرح ما يحدث وتأمين المكان وما تجهّزه للمختص.
+- في الأعمال ذات **خطورة عالية** أشّر كل بند تحت **أكد كل بند سلامة قبل البدء** قبل إنشاء الدليل وقبل تجاوز الخطوة الأولى.
+- في **المساعدة المباشرة**، تؤدي علامات الخطر أو فشل محاولتين إلى قرار **توقف**.
+
+### مساعدة الطوارئ
+
+1. في **فحص السلامة** انقر **توقف، هناك شيء خطأ**؛ وفي أي خطوة دليل انقر **توقف** في الشريط السفلي.
+2. تفتح **مساعدة طارئة** وتعرض **أرقام الطوارئ والإجراءات الأولية** وفق **البلد** المحفوظ، إضافةً إلى **الإجراءات الأولية العامة**.
+3. أبقِ **البلد** محدّثًا في **حسابي** لتظهر الأرقام الصحيحة لبلدك.
 
 ## المشاركة مع الآخرين
 
 ### مشاركة مشروع منجز
 
-### الإبلاغ عن شيء
+1. افتح **المجتمع** (أو **المزيد** ثم **المجتمع**) وانقر **شارك شيئًا**.
+2. عند أول مشاركة أنشئ **ملفك في المجتمع** (**المعرّف** و**الاسم المعروض**) ووافق على **قواعد المجتمع** (**أوافق**). لا يظهر بريدك ولا اسم حسابك أبدًا.
+3. اختر **مشروع** وحدّد مشروعك في **أي مشروع؟** وراجع **العنوان**.
+4. تحت **اختر ما تريد مشاركته** تكون التفاصيل الاختيارية مغلقة عدا العنوان والنتيجة. لا تُشارك الأرقام التسلسلية أو أرقام هيكل السيارة أو الموقع أو الملفات الأصلية أو الأدلة أو محادثات الذكاء الاصطناعي أبدًا.
+5. راجع **المعاينة — هذا بالضبط ما سيراه الآخرون**، ومع الصور أشّر **راجعت صوري: لا تظهر فيها وجوه أو لوحات سيارات أو عناوين أو وثائق يمكن قراءتها.**
+6. اختر **الجميع** أو **المتابِعون** أو **لا أحد** تحت **من يمكنه رؤيته؟** ثم انقر **إرسال للفحص**.
+7. تنتظر المنشورات في **بانتظار النشر**. وإن أصبحت **غير منشور**، اقرأ **سبب عدم النشر** واستخدم **تصحيح المنشور** أو **اطلب مراجعة** مرة واحدة.
+
+### الإبلاغ عن محتوى
+
+1. في منشور بالمجتمع انقر **إبلاغ** واختر السبب تحت **ما المشكلة؟** ثم انقر **إرسال البلاغ**. لا يظهر اسمك للكاتب.
+2. في أي درس استخدم **الإبلاغ عن خطأ** ثم **إرسال البلاغ**؛ وفي الحل المشترك انقر **أبلغ عن هذا الإصلاح**.
+3. يُخفى المحتوى عند تعدّد البلاغات حتى يراجعه مراجع.
 
 ## الخطط والمجموعات
 
-### رؤية حدودك
+### معرفة حدود استخدامك
+
+1. افتح **حسابي** وانقر **الخطط والاستخدام**.
+2. راجع **ما استخدمته** لكل عداد وموعد تجدّده، وانزل إلى **جميع الخطط** للمقارنة. لا يوجد دفع في هذه النسخة، والمشرف العام يعيّن الخطط.
+3. اقرأ **مجاني دائمًا، في كل خطة**: الدروس ومعلومات السلامة ومساعدة الطوارئ وأدلتك المحفوظة وسجلاتك والمشاركة وتنزيل بياناتك أو حذفها غير مقيّدة أبدًا.
 
 ### دعوة أشخاص إلى مجموعة
 
+في خطط المجموعات يحصل كل عضو على حصص الخطة كاملة لنفسه.
+
+1. افتح **حسابي** وانقر **الخطط والاستخدام**، واكتب **اسم المجموعة** تحت **مجموعتك** ثم انقر **إنشاء مجموعة**.
+2. تحت **دعوة شخص** أدخل **عنوان بريده الإلكتروني** وانقر **إنشاء رمز** ثم **نسخ الرمز** فورًا (يُعرض مرة واحدة، صالح 14 يومًا لذلك البريد فقط). سلّمه بنفسك.
+3. يفتح المدعو **حسابي** ثم **الخطط والاستخدام**، ويدخل الرمز تحت **الانضمام إلى مجموعة** وينقر **متابعة**، ثم يقرأ ما تراه أنت (الاسم والدورات المنجزة والمهام العملية المعتمدة فقط — لا المشاريع ولا المحادثات ولا الصور ولا الوثائق)، ويوافق ثم ينقر **انضمام**.
+4. أدر الأعضاء باستخدام **إلغاء الدعوة** أو **إزالة** أو **حذف المجموعة**. ويستطيع العضو **مغادرة المجموعة** بأي وقت مع بقاء بياناته.
+
 ## بياناتك
 
-### عمل نسخة احتياطية
+### إنشاء نسخة احتياطية
+
+1. أغلق سند أولًا (وإلا تظهر رسالة إنجليزية: `Close Sanad first`)، وافتح نافذة الأوامر في مجلد سند ونفّذ:
+
+```text
+npm run backup
+```
+
+2. ينشئ سند مجلدًا مؤرّخًا في `backups` بنسخة مفحوصة من قاعدة البيانات والملفات مع بصماتها.
+3. انسخه إلى قرص آخر. تحفظ النسخة بياناتك الخاصة بشكل مقروء ولا تشمل `.env`، فاحفظها بأمان وانسخ `.env` منفصلًا.
 
 ### استعادة نسخة احتياطية
 
+1. أغلق سند أولًا، وافتح نافذة الأوامر في مجلد سند ونفّذ (بعد استبدال `<folder>` بمسار النسخة، بين علامتي "اقتباس" إن احتوى على مسافات):
+
+```text
+npm run restore -- <folder>
+```
+
+2. يتحقّق سند من كل ملف وبصمته أولًا ويرفض النسخة التالفة أو التي أنشأها إصدار أحدث من سند. لا يتغيّر شيء قبل نجاح هذا الفحص.
+3. اكتب `yes` واضغط Enter؛ فتُحفظ بياناتك الحالية باسم آخر وتعرض النافذة مكانها. ثم انقر `start-sanad.cmd` مرتين.
+
 ### تنزيل بياناتك أو حذفها
 
-## إذا كنت تشغّل سند للآخرين
+1. لتنزيل نسخة JSON، افتح **حسابي** وانزل إلى **بياناتك** وانقر **تنزيل بياناتي**.
+2. لحذف حسابك نهائيًا، انزل إلى **حذف الحساب** وانقر **حذف حسابي**، وأدخل **كلمة المرور الحالية** واكتب `حذف` (أو `DELETE`) ثم انقر **حذف الحساب نهائيًا**. تبقى سجلات تكلفة الذكاء الاصطناعي مجهولة الهوية.
+
+## إذا كنت تدير سند لآخرين
+
+### تعيين مشرف عام أو مراجع
+
+1. ينشئ الشخص حسابه في سند أولًا.
+2. لأول مشرف عام، أغلق سند وافتح نافذة الأوامر في مجلد سند ونفّذ (باستبدال `<email>` ببريده):
+
+```text
+npx tsx scripts/make-admin.ts <email>
+```
 
-### تعيين شخص مشرفًا أو مراجعًا
+   ولمراجع بدلًا من ذلك نفّذ:
+
+```text
+npx tsx scripts/make-admin.ts <email> reviewer
+```
+
+3. بعدها افتح **حسابي** ثم **الإدارة** ثم **المستخدمون**، وابحث عبر **الاسم أو البريد الإلكتروني**، واختر **الصلاحية** (**مستخدم**، **مراجع**، **مشرف عام**) أو **الخطة** وانقر **حفظ**. ويمكنك **إيقاف المشاركة** أو **السماح بالمشاركة**. لا تُفتح المشاريع أو المحادثات الخاصة هنا.
 
 ### مراجعة المنشورات والمحتوى
 
+افتح **حسابي** ثم **الإدارة**:
+
+1. **المراجعة المجتمعية**: راجع المنشورات والتعليقات والدروس والحلول عبر **نتائج القواعد** و**نتائج الذكاء الاصطناعي** (إشارات فقط)، ثم انشر المحتوى أو قيّده أو أخفه أو أزله أو ارفض البلاغات. ويمكن للمراجع أيضًا النقر على **وسم كمراجَع** لمشروع منشور لعضو آخر.
+2. **المحتوى**: أنشئ **مادة جديدة** أو راجع **قيد الانتظار** و**المواد** و**الدروس** و**الحلول المشتركة** مع **الفحوصات التلقائية** و**قراءة ثانية بالذكاء الاصطناعي**، ثم **نشر** أو **اعتماد** (**اعتماد كخبير**) أو **إعادة للتعديل** أو **إخفاء**.
+3. **المهام العملية**: قيّم الأدلة وفق **قائمة التقييم**، واكتب **ملاحظات للمتعلّم**، ثم **وافق** أو **أعد مع ملاحظات**.
+4. يدير المشرف العام أيضًا **المورّدون والأسعار** و**صور الدروس** و**مواقع الشركات المصنّعة** و**مصادر الوثائق** و**الإعدادات**.
+
 ### تكلفة الذكاء الاصطناعي
 
-## المشكلات والأجوبة
+1. افتح **حسابي** ثم **الإدارة** ثم **استخدام الذكاء الاصطناعي**.
+2. قارن إنفاق اليوم بـ `AI_DAILY_BUDGET_USD` (الافتراضي دولار أمريكي واحد حسب ساعة الحاسوب) وراجع **التكلفة حسب اليوم** و**حسب الغرض** و**حسب النموذج** خلال **آخر 30 يومًا**.
+3. لتعديل السقف، أغلق سند وعدّل `AI_DAILY_BUDGET_USD=` في `.env` ثم احفظ وأعد التشغيل.
+
+## مشكلات شائعة وحلولها
+
+1. «يقول المتصفح إن الصفحة لا يمكن الوصول إليها.»
+   تأكّد أن نافذة سند السوداء مفتوحة؛ وإن أُغلقت فانقر `start-sanad.cmd`. وإذا أُغلقت بخطأ، افتح نافذة الأوامر في مجلد سند ونفّذ:
+
+```text
+npm run doctor
+```
+
+2. «الميكروفون لا يعمل.»
+   اسمح بالميكروفون لـ `http://localhost:3000` من شريط العنوان، وحدّث الصفحة ثم انقر **تحدّث**. راجع خصوصية الميكروفون في Windows أيضًا، أو اكتب رسالتك.
+
+3. «تظهر رسالة بأن حد الذكاء الاصطناعي لليوم قد انتهى.»
+   بلغ الإنفاق `AI_DAILY_BUDGET_USD` في `.env`. تظل الدروس والأدلة المحفوظة والمشاريع والسجلات ومعلومات السلامة تعمل. انتظر حتى الغد، أو أغلق سند وارفع `AI_DAILY_BUDGET_USD` في `.env`.
+
+4. «تظهر رسالة بأن المساعد الذكي غير مهيأ بعد.»
+   أغلق سند، وافتح `.env` بالمفكرة، وضع مفتاح Google Gemini API بعد `GEMINI_API_KEY=`، ثم احفظ وشغّل `start-sanad.cmd`.
+
+5. «تظهر رسالة بأن حد خطتي قد اكتمل.»
+   افتح **حسابي** ثم **الخطط والاستخدام** لمعرفة مواعيد التجدّد. وفي **الأدلة والوثائق المحفوظة** أو **مساحة التخزين** احذف الملفات غير اللازمة، أو اطلب خطة أخرى من المشرف العام.
+
+6. «النافذة السوداء تذكر أن Node.js غير موجود أو إصداره خاطئ.»
+   ثبّت Node.js version 24 (LTS) من https://nodejs.org ثم أغلق النافذة السوداء وانقر `start-sanad.cmd` مجددًا.
+
+7. «زر **أنشئ دليلي** غير مفعّل.»
+   راجع **ما يلزم قبل إنشاء الدليل** في **الدليل**: أكّد المنتج في **تعريف المنتج** أو أشّر كل بنود **أكد كل بند سلامة قبل البدء**.
+
+8. «أرى عبارة **راجع الدليل** بدلًا من رقم.»
+   يخفي سند الأرقام غير الموثّقة بدل تخمينها. انقر **راجع الدليل** لمعرفة السبب، ثم أضف الدليل الرسمي أو راجع دليلك المطبوع.
+
+9. «رفض موقع تنزيل الدليل تلقائيًا.»
+   نزّل ملف PDF من متصفحك وأزل كلمة مروره إن وُجدت، ثم انقر **إضافة دليل** واستخدم **رفع ملف PDF**.
+
+10. «النسخ الاحتياطي أو الاستعادة يطلب إغلاق سند أولًا.»
+    أغلق نافذة سند السوداء وانتظر انغلاقها تمامًا ثم نفّذ:
+
+```text
+npm run backup
+```
diff --git a/projects/sanad/product/docs/GUIDE.en.md b/projects/sanad/product/docs/GUIDE.en.md
index 6cf1357..dfd2a1a 100644
--- a/projects/sanad/product/docs/GUIDE.en.md
+++ b/projects/sanad/product/docs/GUIDE.en.md
@@ -1,87 +1,347 @@
 # Sanad: user guide
 
-The full guide text follows.
-
 ## Before you begin
 
+If there is danger now, such as a gas smell, fire, electric shock or an injury, stop, move to safety and call your local emergency number. Do not wait for an answer from the app.
+
+Sanad is for adults (18 or older) who repair, build, irrigate or learn practical trades. Button, tab and screen names appear in bold, exactly as Sanad shows them.
+
 ### What Sanad does and what it does not do
 
+Sanad helps you identify an item, find its manual, check safety rules, follow a step-by-step guide, get live help, save a record, plan irrigation and learn trades.
+
+Keep these limits in mind:
+
+- Sanad runs only on this computer at `http://localhost:3000`. Other devices at home cannot open it in this version, because camera and microphone access over a network needs HTTPS.
+- Sanad needs the internet for AI answers and manual searches. There is no offline mode.
+- AI answers can be wrong. Sanad shows each source and marks unverified numbers. The product's manual and a professional come first.
+- Everything stays private until you share it. Shared posts are checked before others see them.
+- Plans have limits and no payment in this version. Lessons, safety information, emergency help and existing guides are never limited.
+- Sanad sends no email. Password resets happen on this computer; group codes are passed on by hand.
+
 ### What you need
 
+1. A Windows computer with Edge or Chrome.
+2. Node.js version 24 (LTS) from https://nodejs.org (installed once).
+3. Internet access for the first start, AI features and manual searches.
+4. Optional: a Google Gemini API key in `.env` (`GEMINI_API_KEY=`). Without a key, lessons, projects, saved guides, records and safety information still work, and AI screens say what is missing.
+
+AI use costs money on your Google account. Sanad stops AI calls at `AI_DAILY_BUDGET_USD` in `.env` (1 US dollar per day unless changed).
+
 ## Start and stop Sanad
 
 ### The first start
 
+1. Open Sanad's folder and double-click `start-sanad.cmd`. A black window opens with English lines.
+2. On the first start, Sanad checks Node.js 24, downloads its libraries over the internet, creates `.env` if missing and builds the app. This takes some minutes. Keep the window open.
+3. When ready, your browser opens at `http://localhost:3000`, and the black window says Sanad is running.
+
 ### Every day
 
+1. Double-click `start-sanad.cmd`. Later starts are quick, and the browser opens by itself.
+2. A second double-click while Sanad runs only opens the browser.
+3. To stop Sanad, close the black window or press Ctrl+C in it, and wait for it to close.
+
 ### If it does not start
 
+1. Read the black window. If Node.js 24 is missing, install Node.js version 24 (LTS) from https://nodejs.org and try again.
+2. If another program uses port 3000, close it and try again.
+3. To check what is wrong, close Sanad and open a terminal in Sanad's folder: open the folder in File Explorer, click the address bar at the top, type `cmd` and press Enter. A black window opens. Type this command and press Enter:
+
+```text
+npm run doctor
+```
+
+4. Read each line. It checks Node.js, settings, disk space, the database, updates, the build, the port and the AI key without cost, and tells you what to fix.
+
 ## Your account
 
 ### Create an account
 
+1. On **Sign in**, click **Create an account**.
+2. Fill in **Your name**, **Email address** and **Password** (10 to 128 characters).
+3. Tick **I am 18 or older** and click **Create account**.
+4. Finish **Set up your workshop profile**: pick **Country** (sets currency, units and emergency numbers), then **Interface language**, **Measurement units** and **Currency**, then **Practical experience**, clicking **Continue** and **Finish setup**.
+5. **Home** opens. On desktop the menu sits on the side; on narrow screens it sits at the bottom with **More**.
+
 ### Language, country and Arabic font
 
+1. To switch language right away, click **العربية** (or **English** in Arabic view) in the menu or top bar.
+2. To change **Country**, **Interface language**, **Measurement units** or **Currency**, open **Profile**, edit **Personal and regional settings** and click **Save changes**.
+3. For the Arabic font on this device, scroll to **Arabic font** on **Profile** and pick a font. It previews and saves right away.
+
 ### If you forgot your password
 
+Sanad sends no email. Whoever runs Sanad on this computer can reset it:
+
+1. Close Sanad first.
+2. In a terminal in Sanad's folder, run (replacing `<email>` with your email):
+
+```text
+npx tsx scripts/reset-password.ts <email>
+```
+
+3. The script sets a random temporary password, signs out older sessions and prints it.
+4. Start Sanad, sign in with it, open **Profile**, go to **Change password**, enter **Current password**, set a new password and click **Update password**.
+
 ## Repair something
 
+This section follows one example: a washing machine that does not empty. Sanad gives the repair instructions inside the app after checking your model and safety rules.
+
 ### Describe the problem or take a photo
 
+1. On **Home** or **Projects**, click **Start a project** (or **Upload a photo**).
+2. Pick **Repair something** under **What do you want to do?**.
+3. Under **Describe the work**, write what happens, for example: "My washing machine is full of water and does not empty." Add any error code or sound.
+4. Click **Add files** or **Take photo** under **Photos or documents** to add photos of the machine and its rating plate. Location data is removed automatically.
+5. Leave **The field** empty for a suggestion, or pick Home Appliances, then click **Create project**. If **Suggested field** appears, click **Use this field** or **Choose the field myself**.
+
 ### Confirm the product
 
+Sanad waits for confirmation before writing a model-specific guide.
+
+1. Scroll to **Product identification** and click **Identify this item**. Wait while it runs in the background.
+2. Check **Most likely**, **Confidence** and **Attributes**. If unsure, follow **To be sure, send...** to add a label photo or enter a value under **Measurements** (**Add measurement**).
+3. Click **Yes, this is it**, or choose **It is one of the others**, **Let me correct it**, or **Try again with new photos**.
+4. **Confirmed** appears. Confirming with doubt keeps guides general until the model is certain.
+5. If you fixed the same fault before, check **From your own records** and click **Start from this**.
+
 ### Find or add the manual
 
+1. Scroll to **Manuals and documents**. Matching saved files appear under **Your documents for this product**.
+2. Click **Search the web for official manuals**. Sanad sends only manufacturer, model and manual type—never notes or serial numbers.
+3. Click **Open link** under **Links found** to check the manual in a new tab.
+4. Return, click **I opened it and it is the right one. Add it**, tick **It is for my model** and **I may use it**, and click **Add it**.
+5. If the site blocks reading, download the PDF yourself and click **Upload the manual instead**.
+6. You can also click **Add a manual** (**Upload a PDF** or **Add by link**), or link a saved file with **Link manual**.
+7. Once ready, use **Search inside manuals** or **Open manual**. Checked values appear under **Specifications found**.
+
 ### Read the guide and start
 
+1. Check **Safety check** for the risk badge (**Low risk**, **Caution**, **High risk** or **Professional only**) and **Hazards and what to do**.
+2. On **High risk** work, tick every box under **Confirm every safety item before starting**.
+3. Under **Guide**, click **Create my guide** and wait while Sanad checks manuals, safety rules and steps.
+4. Click **Open** and review the overview, **Tools**, **Materials** (tick **I have it** or click **Copy shopping list**), **Preparation** (**Do not continue if**), **Steps**, **Problems and troubleshooting**, **Final check** and **Sources**.
+5. Check each trust badge (**Manufacturer document**, **Your document**, **Calculated** or **General AI explanation**). Unverified numbers show **check the manual**—click it to see why and check your printed manual.
+6. Click **Print view** and **Print** for paper, or **Start step 1** to begin.
+
 ### Work step by step
 
+1. Each step shows the goal, warnings, instructions, what you should see, when it is done, common mistakes and what to do if something goes wrong.
+2. At the top, adjust **Text size**, switch on **Keep the screen on**, or click **Read aloud**.
+3. On **High risk** work, finish **Safety check before step 1** first.
+4. Follow Sanad's instructions for your washing machine. Save notes under **Your note for this step** (**Save note**) or add **Step photos**.
+5. Tick **I checked this and it is done**, then click **Done, next step** (or **Back**). Make-safe steps cannot be skipped.
+6. Press the red **Stop** button right away if anything feels unsafe.
+
 ### Ask for help while you work
 
+1. On any step, click **Ask for help** to open **Live help**. Sanad already knows your machine, guide and step.
+2. Tap **Quick questions** (such as **Mine looks different** or **Is this right?**), type a question, or click **Speak** to use your microphone.
+3. Attach a clear progress photo if needed, then click **Send**.
+4. Read the decision (**Go on**, **Check first** or **Stop**) and **Next action**. On high-risk steps, complete and tick **Physical safety checks** yourself.
+5. Answer **Did that help?** and click **Add this to my guide** to save a helpful change as a new version.
+6. Outside a step, use **Ask about this project** on the project page, or **Expert** in the menu (**Make this a project** turns a chat into a project).
+
 ### Finish and save the record
 
+1. Click **Back to guide** and open **Final check**, where **Finish this project** appears.
+2. Tick completed items under **Final checklist**.
+3. Under **Final tests**, compare with **Expected result** and mark **Passed**, **Failed** or **Not done**. A failed test blocks marking the job solved and shows **Go to the problems section**.
+4. Check **Signs of wrong installation** and tick **I checked and none of these signs are present**.
+5. Optionally add a reminder, professional inspection, **After photos**, **Outcome**, **Rating**, parts and tools.
+6. Click **Finish and save record**. Under **Saved record**, use **Edit record**, **Remove from memory**, **Delete record** or **Export project (ZIP)**.
+
 ## Build or water something
 
 ### Plan irrigation for a garden or field
 
+Building, installing and growing projects do not need product identification first. For irrigation, Sanad calculates pipes, zones, hours, storage and pump power from tested formulas.
+
+1. Click **Start a project**, pick **Grow something** (or **Build something** / **Install something**), describe your land, crop and water under **Describe the work**, pick Agriculture & Farming under **The field** and click **Create project**.
+2. Scroll to **Farm planner and irrigation design** (or click **Open the farm planner page**).
+3. Move through the steps with **Next** and **Back**: land size, slope, water source, flow (**Bucket and stopwatch helper**), pressure or depth, water quality, crop, soil, method, daily hours and ETo.
+4. Click **How to find out** or **I do not know** for any missing number to use a labelled assumption.
+5. Click **Calculate design** and review **Calculated irrigation design**, the layout drawing, **Materials list** and **Warnings to check**.
+6. This is a preliminary design: have an irrigation engineer check it before buying or building. Use **Change answers** and **Recalculate design** to adjust, or **Print design** to print.
+7. Check **Safety check**, then click **Create the step-by-step guide**.
+
 ## Learn
 
 ### Choose a field and a lesson
 
+Nothing is locked in the academy, and lessons never count against plan limits.
+
+1. Open **Academy** from the menu, pick from **Suggested next lessons**, or click **Open field map** under **Learning fields**.
+2. Browse the four levels (**Beginner**, **Intermediate**, **Advanced**, **Professional development**) and click **Start here** or **Open module**.
+3. Click **Open lesson**, or **Take the module test** (75% marks the module **Tested out**).
+4. Read the sections and activities, finish **Knowledge check** and click **Check answers**. Scoring 70% marks the lesson **Finished** (retry with **Try again with shuffled options**). Lessons without a quiz show **Mark as finished**.
+
+Starter lessons note that they were written with AI help and are not yet expert-reviewed.
+
 ### Practical tasks and your skills
 
+Practical ability counts only after a human reviewer approves your evidence.
+
+1. In a module under **Academy**, scroll to **Practical tasks** and read **Instructions**, **Required photos** and **How it will be marked**.
+2. Click **Do a real project** to track it as a project, or **Do this practical task** to submit evidence.
+3. Attach 2 to 10 photos or one video under **Photos or video**, fill in **Description of what you did**, tick **This is my own work** and click **Submit for review**.
+4. Return later for **Approved** or **Returned for changes** with **Reviewer feedback**.
+5. Open **Skills** (or **More**, then **Skills**) to view your level, **Finished modules**, **Approved practical tasks** and **What is missing for the next level**.
+6. Click **Open full learning record** and **Print or save as PDF**, or **Open certificate** to toggle **Public verification**. Sanad certificates are not government licences or vocational qualifications.
+
 ## Danger
 
+If there is danger now, such as a gas smell, fire, electric shock or an injury, stop, move to safety and call your local emergency number. Do not wait for an answer from the app.
+
 ### When Sanad stops you
 
+Fixed safety rules cannot be lowered by the AI or any setting.
+
+- For **Professional only** work (gas lines, live mains panels, brakes, steering, entering a tank), Sanad shows **This work needs a professional**. It gives no repair steps—only what is happening, how to make the area safe, what to prepare and whom to call.
+- For **High risk** work, tick every box under **Confirm every safety item before starting** before creating a guide and before leaving step 1.
+- In **Live help**, danger signs or two failed attempts trigger **Stop**.
+
 ### Emergency help
 
+1. In **Safety check**, click **Stop, something is wrong**; on a step screen, click **Stop** in the bottom bar.
+2. **Emergency help** opens with **Emergency numbers and first actions** for your saved **Country**, plus **General first actions**.
+3. Keep your **Country** accurate in **Profile** so the right emergency numbers appear.
+
 ## Share with others
 
 ### Share a finished project
 
+1. Open **Community** (or **More**, then **Community**) and click **Share something**.
+2. On your first share, create **Your community profile** (**Handle** and **Display name**) and accept **Community rules** (**I accept**). Your account email and real name are never shown.
+3. Pick **Project**, select your project under **Which project?** and check **Title**.
+4. Under **Choose what to share**, optional details start off except title and result. Serial numbers, VINs, location, original files, manuals and AI chats are never shared.
+5. Check **Preview — exactly what others will see**. With photos, tick **I checked my photos: no faces, number plates, addresses or documents can be read.**
+6. Pick **Everyone**, **Followers** or **Nobody** under **Who can see it?**, then click **Send for checking**.
+7. New posts wait under **Waiting to publish**. If **Not published**, open **Why it was not published**, use **Correct the post**, or click **Ask a reviewer** once.
+
 ### Report something
 
+1. On a community post, click **Report**, pick a reason under **What is wrong?** and click **Send report**. Your name is hidden from the author.
+2. On a lesson, use **Report a mistake** and click **Send report**; on a shared fix, click **Report this fix**.
+3. Items reported by several people are hidden until a reviewer decides.
+
 ## Plans and groups
 
 ### See your limits
 
+1. Open **Profile** and click **Plans and use**.
+2. Check **What you have used** for each bar and reset date, and scroll to **All plans** to compare. There is no payment in this version; an administrator assigns plans.
+3. Read **Always free, in every plan**: lessons, safety information, emergency help, existing guides, records, sharing and data export or deletion are never limited.
+
 ### Invite people to a group
 
+In a group plan, each member gets the plan's full amounts for themselves.
+
+1. Open **Profile**, click **Plans and use**, enter **Group name** under **Your group** and click **Create group**.
+2. Under **Invite somebody**, enter **Their email address**, click **Make a code** and **Copy code** right away (shown once, valid 14 days, for that email only). Pass it on yourself.
+3. They open **Profile**, click **Plans and use**, enter the code under **Join a group**, click **Continue**, review what you can see (name, finished courses and approved practical tasks only—never projects, chats, photos or documents), tick consent and click **Join**.
+4. Manage members with **Cancel invitation**, **Remove** or **Delete group**. Members can click **Leave group** anytime and keep their data.
+
 ## Your data
 
 ### Make a backup
 
+1. Close Sanad first, open a terminal in Sanad's folder and run:
+
+```text
+npm run backup
+```
+
+2. Sanad creates a dated folder in `backups` with a verified copy of the database and files plus hashes.
+3. Copy it to another disk. Backups hold private data in readable form and exclude `.env`: store them safely and back up `.env` separately.
+
 ### Restore a backup
 
+1. Close Sanad first, open a terminal in Sanad's folder and run (replacing `<folder>` with the backup path, inside "quotation marks" if it contains spaces):
+
+```text
+npm run restore -- <folder>
+```
+
+2. Sanad verifies every file and hash first and refuses a damaged backup or one made by a newer Sanad. Nothing changes until this check has passed.
+3. Type `yes` and press Enter. Your current data is kept under another name, and the window shows where. Then double-click `start-sanad.cmd`.
+
 ### Download or delete your data
 
+1. To download a JSON copy, open **Profile**, scroll to **Your data** and click **Download my data**.
+2. To delete your account permanently, scroll to **Delete account**, click **Delete my account**, enter **Current password**, type `DELETE` (or `حذف`) and click **Permanently delete account**. Anonymous AI cost logs stay without linking to you.
+
 ## If you run Sanad for others
 
 ### Make somebody an administrator or reviewer
 
+1. Have the person create a Sanad account first.
+2. For the first administrator, close Sanad, open a terminal in Sanad's folder and run (replacing `<email>` with their email):
+
+```text
+npx tsx scripts/make-admin.ts <email>
+```
+
+   For a reviewer instead, run:
+
+```text
+npx tsx scripts/make-admin.ts <email> reviewer
+```
+
+3. Afterwards, open **Profile**, click **Administration**, open **People**, search under **Name or email address**, set **Role** (**User**, **Reviewer** or **Administrator**) or **Plan** and click **Save**. You can also **Pause sharing** or **Allow sharing**. Private projects and chats cannot be opened here.
+
 ### Review posts and content
 
+Open **Profile** and click **Administration**:
+
+1. **Moderation**: review posts, comments, reported lessons and shared fixes using **Rule findings** and **AI findings** (hints only), then publish, limit, hide, remove or dismiss reports. Reviewers can also click **Mark as reviewed** on another member's published project.
+2. **Content**: draft **New piece** or review **Waiting**, **Pieces**, **Lessons** and **Shared fixes** with **Automatic checks** and **Second reading by AI**, then **Publish**, **Approve** (**Approve as an expert**), **Send back** or **Hide**.
+3. **Practical tasks**: grade evidence against **Marking list**, write **Feedback for the learner** and click **Approve** or **Return with feedback**.
+4. Administrators also manage **Suppliers and prices**, **Lesson pictures**, **Manufacturer websites**, **Document sources** and **Settings**.
+
 ### AI cost
 
+1. Open **Profile**, click **Administration** and open **AI use**.
+2. Compare today's spending with `AI_DAILY_BUDGET_USD` (default 1 US dollar, using this computer's clock) and review **Cost by day**, **By purpose** and **By model** over **The last 30 days**.
+3. To change the cap, close Sanad, edit `AI_DAILY_BUDGET_USD=` in `.env`, save and start Sanad again.
+
 ## Problems and answers
+
+1. "The browser says the page cannot be reached."
+   Check that the black Sanad window is open; if closed, double-click `start-sanad.cmd`. If it closed with an error, open a terminal in Sanad's folder and run:
+
+```text
+npm run doctor
+```
+
+2. "The microphone does not work."
+   Allow microphone access for `http://localhost:3000` in your browser's address bar, reload and click **Speak**. Check Windows microphone privacy settings too, or type your message.
+
+3. "It says today's AI limit is reached."
+   Daily spending hit `AI_DAILY_BUDGET_USD` in `.env`. Lessons, saved guides, projects, records and safety information still work. Wait until tomorrow, or close Sanad and raise `AI_DAILY_BUDGET_USD` in `.env`.
+
+4. "It says the AI assistant is not configured yet."
+   Close Sanad, open `.env` in Notepad, put your Google Gemini API key after `GEMINI_API_KEY=`, save and start `start-sanad.cmd`.
+
+5. "It says my plan limit is reached."
+   Open **Profile** and click **Plans and use** for reset dates. For **Saved manuals and documents** or **Storage**, delete unneeded files, or ask your administrator for another plan.
+
+6. "The black window says Node.js is missing or the wrong version."
+   Install Node.js version 24 (LTS) from https://nodejs.org, close the black window and double-click `start-sanad.cmd` again.
+
+7. "The **Create my guide** button is disabled."
+   Check **Still needed before a guide can be made** in **Guide**: confirm the product under **Product identification** or tick every box under **Confirm every safety item before starting**.
+
+8. "I see **check the manual** instead of a number."
+   Sanad hides unverified numbers instead of guessing. Click **check the manual** to see why, then add the official manual or check your printed manual.
+
+9. "A site refused to let Sanad download my manual."
+   Download the PDF in your browser, unlock any password, then click **Add a manual** and use **Upload a PDF**.
+
+10. "Backup or restore says to close Sanad first."
+    Close the black Sanad window, wait until it closes completely, then run:
+
+```text
+npm run backup
+```
diff --git a/projects/sanad/product/docs/SECURITY.md b/projects/sanad/product/docs/SECURITY.md
index 7a33a73..b07910c 100644
--- a/projects/sanad/product/docs/SECURITY.md
+++ b/projects/sanad/product/docs/SECURITY.md
@@ -71,10 +71,10 @@ search suggestion frame. In development only, `'unsafe-eval'` is added to
 
 The search suggestion frame is a sandboxed `srcDoc` with only
 `allow-popups allow-popups-to-escape-sandbox`; scripts and same-origin access
-are never granted. The manifest path `/manifest.webmanifest` contains a dot
-and is left out by the proxy matcher, like static files and `_next` paths. No
-page address can contain a dot (community handles allow only letters, digits
-and hyphens).
+are never granted. The proxy sets the page headers on every address except
+`/api`, `_next`, the manifest, the `icons` folder and the browser icons, which
+are listed by name. An address that merely contains a dot is treated as a page
+and gets the same headers.
 
 API JSON responses that may contain personal data set
 `Cache-Control: private, no-store` in `apiRoute` unless the route returns its
@@ -105,14 +105,20 @@ private data.
   transcription and speech, supplier search, guide translation, photo search,
   comments, reports, group invites and joins, skill submissions, and account
   deletion.
-- New AI-call limits: project assistant messages (30/hour per person),
-  identification (30/hour), guide requests and remakes (30/hour), record
-  summaries (30/hour), project category suggestions (30/hour), risk
-  assessments (30/hour), similar-record searches (30/hour), document passage
-  searches (30/hour), global search meaning embeddings (30/hour), manual-search
-  AI calls (30 per 24 hours), skills pre-check (30/hour), visual plan and
-  illustration requests (30/hour), and farm plans (30/hour). Each has a
-  per-user key removed on account deletion.
+- Limits on AI calls for one person. When one of these is reached, a request
+  that needs the AI is refused with a clear message: project assistant messages
+  (30/hour), identification (30/hour), guide requests and remakes (30/hour),
+  visual plans and illustrations (30/hour), farm plans (30/hour) and
+  manual-search AI calls (60 per 24 hours, above the largest plan's 40).
+- Where the app can do its work without the AI, the person is not refused.
+  Over the limit the AI is left out: risk assessments (60/hour, then the
+  written safety rules decide alone; they always run), document passages
+  (300/hour, then word search), similar records (120/hour, then words), global
+  search (120/hour, then no search by meaning), record summaries (90/hour,
+  then the record is saved without AI wording), project category suggestions
+  (30/hour, then no suggestion) and the skills pre-check (30/hour, then the
+  reviewer decides without it).
+- Each limit has a per-user key that is removed when the account is deleted.
 
 ### Registered job types and their limits
 
@@ -134,12 +140,12 @@ test.
 | `fixes.capture` | Started automatically when a guide becomes ready; deduplicated per guide and AI daily budget. |
 | `guides.generate` | Plan counter `guides` (monthly) plus per-user rate limit of 30 per hour; refunded when the job fails. |
 | `identification.run` | Per-user rate limit of 30 per hour (`identification` key) plus AI daily budget. |
-| `records.summarise` | Per-user rate limit of 30 per hour (`records-summary` key) plus AI daily budget. |
+| `records.summarise` | Per-user rate limit of 90 AI calls per hour (`records-summary` key) plus AI daily budget. |
 | `regions.cleanup` | Started by the app itself for expired supplier-search cleanup; not user-triggered. |
-| `regions.supplier-search` | Per-user supplier-search rate limit (and plan limits where applicable). |
+| `regions.supplier-search` | Per-user supplier-search rate limit of 5 per 24 hours plus AI daily budget. |
 | `regions.translate-guide` | Per-user translation rate limit (`translate-guide` key). |
 | `search.index-lessons` | Started by the app itself after academy content loads; deduplicated global job. |
-| `search.photo` | Per-user photo-search rate limit plus plan limits. |
+| `search.photo` | Per-user photo-search rate limit of 20 per 24 hours plus AI daily budget. |
 | `search.photo-cleanup` | Started by the app itself, deduplicated once per user per hour. |
 | `skills.precheck` | Skill submission rate limit plus per-user pre-check rate limit of 30 per hour; AI daily budget. |
 | `studio.generate` | Reviewer/administrator only; one content piece per request; AI daily budget. |
@@ -157,6 +163,9 @@ any non-code string value so a mistaken caller cannot leak user text. Tests
 run the main flows with unusual marker words and assert none of them appear
 in the captured log output.
 
+`npm start` writes the app's log lines to `DATA_DIR/logs/server.log`, so the
+window shows only messages meant for the person using it.
+
 ## Backups
 
 A backup contains a consistent cold copy of the local database and uploaded
@@ -170,10 +179,11 @@ user guides.
 
 ## Dependency audit
 
-`npm audit --omit=dev` is not run while building because the build worker has
-no network access. Its result is added at the review; any high or critical
-advisory will be recorded here with whether Sanad uses the affected code. Do
-not run `npm audit fix`.
+`npm audit --omit=dev` was run at the review on 24 December 2026: **found 0
+vulnerabilities** in the packages the app runs with. New problems are published
+all the time, so run it again before going online and after every package
+change. Write any high or critical result here with whether Sanad uses the
+affected part. Do not run `npm audit fix`: it changes versions without a test.
 
 ## What is not protected
 
diff --git a/projects/sanad/product/messages/ar/common.json b/projects/sanad/product/messages/ar/common.json
index 683b1ed..0a6fbde 100644
--- a/projects/sanad/product/messages/ar/common.json
+++ b/projects/sanad/product/messages/ar/common.json
@@ -1,6 +1,5 @@
 {
   "app": {
-    "title": "{brand}",
     "description": "إرشاد عملي خطوة بخطوة للصيانة والبناء والتعلّم، مستند إلى الوثائق الرسمية وقواعد السلامة الواضحة."
   },
   "language": {
diff --git a/projects/sanad/product/messages/en/common.json b/projects/sanad/product/messages/en/common.json
index 45e49f3..ee8f005 100644
--- a/projects/sanad/product/messages/en/common.json
+++ b/projects/sanad/product/messages/en/common.json
@@ -1,6 +1,5 @@
 {
   "app": {
-    "title": "{brand}",
     "description": "Practical step-by-step guidance for repairs, builds, and learning, backed by real documentation and clear safety rules."
   },
   "language": {
diff --git a/projects/sanad/product/next.config.ts b/projects/sanad/product/next.config.ts
index 8f38417..e59764c 100644
--- a/projects/sanad/product/next.config.ts
+++ b/projects/sanad/product/next.config.ts
@@ -17,7 +17,6 @@ const nextConfig: NextConfig = {
     'sharp',
     'unpdf',
   ],
-  htmlLimitedBots: /.*/,
   turbopack: {
     root: import.meta.dirname,
   },
diff --git a/projects/sanad/product/package.json b/projects/sanad/product/package.json
index 14d9ade..c98376c 100644
--- a/projects/sanad/product/package.json
+++ b/projects/sanad/product/package.json
@@ -8,9 +8,7 @@
   },
   "scripts": {
     "dev": "next dev",
-    "prebuild": "tsx scripts/icons.ts",
     "build": "next build",
-    "pretest": "tsx scripts/icons.ts",
     "start": "next start -H 127.0.0.1",
     "backup": "tsx scripts/backup.ts",
     "restore": "tsx scripts/restore.ts",
diff --git a/projects/sanad/product/playwright.config.ts b/projects/sanad/product/playwright.config.ts
index e9f34a7..b684c51 100644
--- a/projects/sanad/product/playwright.config.ts
+++ b/projects/sanad/product/playwright.config.ts
@@ -3,7 +3,9 @@ import { defineConfig } from '@playwright/test';
 export default defineConfig({
   testDir: './tests/e2e',
   fullyParallel: false,
-  workers: 1,
+  // Two files side by side; the tests inside one file stay in order. Each test
+  // signs up its own people or starts its own server (tests/e2e/own-port.ts).
+  workers: 2,
   use: {
     baseURL: 'http://localhost:3100',
     channel: 'msedge',
diff --git a/projects/sanad/product/public/icons/icon-192.png b/projects/sanad/product/public/icons/icon-192.png
index 70f0571..f5ea045 100644
Binary files a/projects/sanad/product/public/icons/icon-192.png and b/projects/sanad/product/public/icons/icon-192.png differ
diff --git a/projects/sanad/product/public/icons/icon-512.png b/projects/sanad/product/public/icons/icon-512.png
index 9d858ef..b182c08 100644
Binary files a/projects/sanad/product/public/icons/icon-512.png and b/projects/sanad/product/public/icons/icon-512.png differ
diff --git a/projects/sanad/product/public/icons/icon-maskable-512.png b/projects/sanad/product/public/icons/icon-maskable-512.png
index 9d858ef..91d2057 100644
Binary files a/projects/sanad/product/public/icons/icon-maskable-512.png and b/projects/sanad/product/public/icons/icon-maskable-512.png differ
diff --git a/projects/sanad/product/scripts/backup.ts b/projects/sanad/product/scripts/backup.ts
index 1498aa2..876dfbf 100644
--- a/projects/sanad/product/scripts/backup.ts
+++ b/projects/sanad/product/scripts/backup.ts
@@ -1,7 +1,7 @@
 import path from 'node:path';
 import { fileURLToPath } from 'node:url';
 import { runBackup } from './lib/backup';
-import { loadLocalEnv, readDotEnv } from './lib/env';
+import { fallbackDataDir, loadLocalEnv } from './lib/env';
 import { appendScriptLog, safeErrorMessage } from './lib/script-log';
 import { getEnv } from '../src/lib/env';
 
@@ -51,12 +51,6 @@ function formatBytes(bytes: number): string {
   return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
 }
 
-function fallbackDataDir(cwd: string): string {
-  const fromFile = readDotEnv(cwd).values.DATA_DIR;
-  const raw = fromFile || process.env.DATA_DIR || '.data';
-  return path.resolve(cwd, raw);
-}
-
 export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<void> {
   const cwd = process.cwd();
   const args = parseBackupArgs(argv);
@@ -67,6 +61,7 @@ export async function main(argv: readonly string[] = process.argv.slice(2)): Pro
     dataDir: path.resolve(cwd, env.DATA_DIR),
     targetDir: args.targetDir ?? undefined,
     databaseUrl: env.DATABASE_URL,
+    requireDatabase: true,
   });
   console.log(`Backup saved to "${result.backupDir}".`);
   console.log(
diff --git a/projects/sanad/product/scripts/doctor.ts b/projects/sanad/product/scripts/doctor.ts
index 80646af..0ebbffb 100644
--- a/projects/sanad/product/scripts/doctor.ts
+++ b/projects/sanad/product/scripts/doctor.ts
@@ -5,7 +5,7 @@ import {
   runDoctor,
   type DoctorReport,
 } from './lib/doctor';
-import { readDotEnv } from './lib/env';
+import { fallbackDataDir } from './lib/env';
 import { appendScriptLog, safeErrorMessage } from './lib/script-log';
 
 export function formatDoctorReport(report: DoctorReport): string {
@@ -28,12 +28,6 @@ export async function main(argv: readonly string[] = process.argv.slice(2)): Pro
   return report.exitCode;
 }
 
-function fallbackDataDir(cwd: string): string {
-  const fromFile = readDotEnv(cwd).values.DATA_DIR;
-  const raw = fromFile || process.env.DATA_DIR || '.data';
-  return path.resolve(cwd, raw);
-}
-
 function isDirectExecution(): boolean {
   if (process.argv[1] === undefined) return false;
   const entry = path.resolve(process.argv[1]);
diff --git a/projects/sanad/product/scripts/lib/backup.ts b/projects/sanad/product/scripts/lib/backup.ts
index 29591ca..a8e1db8 100644
--- a/projects/sanad/product/scripts/lib/backup.ts
+++ b/projects/sanad/product/scripts/lib/backup.ts
@@ -25,6 +25,8 @@ export type RunBackupOptions = {
   dataDir: string;
   targetDir?: string;
   databaseUrl?: string;
+  /** Refuse a data folder that has no database, so no empty backup is made. */
+  requireDatabase?: boolean;
   now?: Date;
   hooks?: BackupHooks;
 };
@@ -40,13 +42,14 @@ const MIN_DISK_HEADROOM_BYTES = 16 * 1024 * 1024;
 export function assertEnoughDiskSpace(
   requiredBytes: number,
   freeBytes: number,
+  purpose: 'backup' | 'restore' = 'backup',
 ): void {
   if (!Number.isFinite(freeBytes) || freeBytes < requiredBytes + MIN_DISK_HEADROOM_BYTES) {
     const freeMb = Number.isFinite(freeBytes)
       ? (freeBytes / (1024 * 1024)).toFixed(0)
       : 'unknown';
     throw new BackupError(
-      `There is not enough free disk space for the backup (need about ${Math.ceil(requiredBytes / (1024 * 1024))} MB plus working room; ${freeMb} MB free).`,
+      `There is not enough free disk space for the ${purpose} (need about ${Math.ceil(requiredBytes / (1024 * 1024))} MB plus working room; ${freeMb} MB free).`,
     );
   }
 }
@@ -75,7 +78,9 @@ export function isPathInside(parent: string, child: string): boolean {
   const relative = path.relative(path.resolve(parent), path.resolve(child));
   return (
     relative.length === 0 ||
-    (!relative.startsWith('..') && !path.isAbsolute(relative))
+    (relative !== '..' &&
+      !relative.startsWith(`..${path.sep}`) &&
+      !path.isAbsolute(relative))
   );
 }
 
@@ -109,12 +114,58 @@ function removePartial(partialDir: string): void {
   }
 }
 
-function validateSourcePaths(dataDir: string, databaseUrl: string | undefined): string[] {
+/** Every PostgreSQL and PGlite database folder has this file. */
+export const DATABASE_VERSION_FILE = 'PG_VERSION';
+
+type SourceFile = { relativePath: string; absolutePath: string; size: number };
+
+function listSourceFiles(dataDir: string, sourceDirs: readonly string[]): SourceFile[] {
+  const sourceFiles: SourceFile[] = [];
+  for (const directory of sourceDirs) {
+    const found = collectFiles(path.join(dataDir, directory), {
+      skipNames: new Set(['db.lock']),
+      rejectLinks: true,
+    });
+    for (const file of found) {
+      sourceFiles.push({
+        relativePath: `${directory}/${file.relativePath}`,
+        absolutePath: file.absolutePath,
+        size: file.size,
+      });
+    }
+  }
+  return sourceFiles.sort((left, right) =>
+    left.relativePath < right.relativePath
+      ? -1
+      : left.relativePath > right.relativePath
+        ? 1
+        : 0,
+  );
+}
+
+function describeFileList(files: readonly SourceFile[]): string {
+  return files.map((file) => `${file.relativePath}:${file.size}`).join('\n');
+}
+
+function validateSourcePaths(
+  dataDir: string,
+  databaseUrl: string | undefined,
+  requireDatabase: boolean,
+): string[] {
   if (!fs.existsSync(dataDir) || !fs.statSync(dataDir).isDirectory()) {
     throw new BackupError(
       `No Sanad data folder was found at "${dataDir}". Start Sanad once first.`,
     );
   }
+  if (
+    requireDatabase &&
+    !databaseUrl &&
+    !fs.existsSync(path.join(dataDir, 'db', DATABASE_VERSION_FILE))
+  ) {
+    throw new BackupError(
+      `No Sanad database was found in "${dataDir}". Start Sanad once first, or check DATA_DIR in .env.`,
+    );
+  }
   const roots: string[] = [];
   if (!databaseUrl) {
     roots.push('db');
@@ -141,7 +192,11 @@ export async function runBackup(options: RunBackupOptions): Promise<RunBackupRes
     );
   }
 
-  const sourceDirs = validateSourcePaths(dataDir, options.databaseUrl);
+  const sourceDirs = validateSourcePaths(
+    dataDir,
+    options.databaseUrl,
+    options.requireDatabase === true,
+  );
   if (fs.existsSync(targetDir)) {
     throw new BackupError(`The backup folder already exists: "${targetDir}".`);
   }
@@ -154,37 +209,17 @@ export async function runBackup(options: RunBackupOptions): Promise<RunBackupRes
   const lock = acquireSanadLock(dataDir, 'backup');
   let createdPartial = false;
   try {
-    const sourceFiles: { relativePath: string; absolutePath: string; size: number }[] = [];
-    for (const directory of sourceDirs) {
-      const root = path.join(dataDir, directory);
-      const found = collectFiles(root, {
-        skipNames: new Set(['db.lock']),
-        rejectLinks: true,
-      });
-      for (const file of found) {
-        sourceFiles.push({
-          relativePath: `${directory}/${file.relativePath}`,
-          absolutePath: file.absolutePath,
-          size: file.size,
-        });
-      }
-    }
-    sourceFiles.sort((left, right) =>
-      left.relativePath < right.relativePath
-        ? -1
-        : left.relativePath > right.relativePath
-          ? 1
-          : 0,
-    );
-    const totalBytes = sourceFiles.reduce((sum, file) => sum + file.size, 0);
-    assertEnoughDiskSpace(totalBytes, getFreeBytes(targetDir));
-
+    // Reading the migrations opens and closes the database, which writes to its
+    // files. It comes first, so that the list below is made of files at rest.
     const migrations = options.databaseUrl
       ? []
       : await readAppliedMigrationsFromPglite(path.join(dataDir, 'db'));
+    const sourceFiles = listSourceFiles(dataDir, sourceDirs);
+    const totalBytes = sourceFiles.reduce((sum, file) => sum + file.size, 0);
+    assertEnoughDiskSpace(totalBytes, getFreeBytes(targetDir));
 
     fs.mkdirSync(path.dirname(targetDir), { recursive: true });
-    fs.mkdirSync(partialDir, { recursive: true });
+    fs.mkdirSync(partialDir, { recursive: true, mode: 0o700 });
     createdPartial = true;
     if (!options.databaseUrl) {
       fs.mkdirSync(path.join(partialDir, 'db'), { recursive: true });
@@ -227,6 +262,15 @@ export async function runBackup(options: RunBackupOptions): Promise<RunBackupRes
       await options.hooks?.onStep?.(`copy:${file.relativePath}`);
     }
 
+    if (
+      describeFileList(listSourceFiles(dataDir, sourceDirs)) !==
+      describeFileList(sourceFiles)
+    ) {
+      throw new BackupError(
+        'The data changed while it was being copied. Close every Sanad window and run the backup again.',
+      );
+    }
+
     const manifest: BackupManifest = {
       formatVersion: 1,
       appVersion: readAppVersion(cwd),
diff --git a/projects/sanad/product/scripts/lib/env.ts b/projects/sanad/product/scripts/lib/env.ts
index ce16681..f4cb587 100644
--- a/projects/sanad/product/scripts/lib/env.ts
+++ b/projects/sanad/product/scripts/lib/env.ts
@@ -9,6 +9,16 @@ export function loadLocalEnv(cwd: string = process.cwd()): void {
   }
 }
 
+/**
+ * The data folder for the error log when the settings themselves cannot be read.
+ * A setting of the process wins over .env, as it does in the app.
+ */
+export function fallbackDataDir(cwd: string = process.cwd()): string {
+  const fromProcess = process.env.DATA_DIR?.trim();
+  const raw = fromProcess || readDotEnv(cwd).values.DATA_DIR?.trim() || '.data';
+  return path.resolve(cwd, raw);
+}
+
 export type DotEnvFile = {
   exists: boolean;
   content: string;
diff --git a/projects/sanad/product/scripts/lib/restore.ts b/projects/sanad/product/scripts/lib/restore.ts
index 9a2d247..d213e7a 100644
--- a/projects/sanad/product/scripts/lib/restore.ts
+++ b/projects/sanad/product/scripts/lib/restore.ts
@@ -1,5 +1,10 @@
 import fs from 'node:fs';
 import path from 'node:path';
+import {
+  assertEnoughDiskSpace,
+  DATABASE_VERSION_FILE,
+  getFreeBytes,
+} from './backup';
 import {
   BackupError,
   beforeRestoreStamp,
@@ -26,6 +31,11 @@ export type RunRestoreOptions = {
   cwd?: string;
   dataDir: string;
   backupDir: string;
+  /**
+   * The app's DATABASE_URL, or null when it uses the built-in database. When it
+   * is given, a backup of the other kind is refused: the app would open empty.
+   */
+  databaseUrl?: string | null;
   yes?: boolean;
   confirm?: () => Promise<boolean> | boolean;
   now?: Date;
@@ -178,6 +188,30 @@ export async function validateBackupForRestore(input: {
   return manifest;
 }
 
+function assertMatchingDatabase(
+  manifest: BackupManifest,
+  databaseUrl: string | null,
+): void {
+  if (manifest.database === 'postgres' && databaseUrl === null) {
+    throw new BackupError(
+      'This backup was made with a PostgreSQL database, which is not inside it. Set DATABASE_URL in .env and restore that database with pg_restore first.',
+    );
+  }
+  if (manifest.database === 'pglite' && databaseUrl !== null) {
+    throw new BackupError(
+      "This backup holds Sanad's built-in database, but DATABASE_URL in .env names a PostgreSQL database. Remove DATABASE_URL from .env before restoring this backup.",
+    );
+  }
+  if (
+    manifest.database === 'pglite' &&
+    !manifest.files.some((file) => file.path === `db/${DATABASE_VERSION_FILE}`)
+  ) {
+    throw new BackupError(
+      'This backup has no database in it, so Sanad would start empty. Choose another backup.',
+    );
+  }
+}
+
 function verifyRestoredFiles(
   restoringDir: string,
   manifest: BackupManifest,
@@ -235,6 +269,14 @@ export async function runRestore(options: RunRestoreOptions): Promise<RunRestore
 
   assertSanadNotRunning(dataDir, 'restore');
   const manifest = await validateBackupForRestore({ cwd, backupDir });
+  if (options.databaseUrl !== undefined) {
+    assertMatchingDatabase(manifest, options.databaseUrl);
+  }
+  assertEnoughDiskSpace(
+    manifest.files.reduce((sum, file) => sum + file.size, 0),
+    getFreeBytes(path.dirname(dataDir)),
+    'restore',
+  );
 
   if (!options.yes) {
     const confirmed = options.confirm ? await options.confirm() : false;
@@ -248,13 +290,15 @@ export async function runRestore(options: RunRestoreOptions): Promise<RunRestore
     throw new BackupError('The backup folder cannot also be the restoring folder.');
   }
 
+  // Taking the lock makes the data folder when there is none yet.
+  const hadOldData = fs.existsSync(dataDir) && fs.readdirSync(dataDir).length > 0;
   const lock = acquireSanadLock(dataDir, 'restore');
   let placedNew = false;
   try {
     if (fs.existsSync(restoringDir)) {
       fs.rmSync(restoringDir, { recursive: true, force: true });
     }
-    fs.mkdirSync(restoringDir, { recursive: true });
+    fs.mkdirSync(restoringDir, { recursive: true, mode: 0o700 });
     if (manifest.database === 'pglite') {
       fs.mkdirSync(path.join(restoringDir, 'db'), { recursive: true });
     }
@@ -298,6 +342,14 @@ export async function runRestore(options: RunRestoreOptions): Promise<RunRestore
       fs.renameSync(restoringDir, dataDir);
       placedNew = true;
       await options.hooks?.onStep?.('done');
+      if (movedOld) {
+        // The lock moved away together with the old data.
+        fs.rmSync(path.join(beforeDir, 'db.lock'), { force: true });
+        if (!hadOldData) {
+          fs.rmSync(beforeDir, { recursive: true, force: true });
+          movedOld = false;
+        }
+      }
     } catch (error) {
       let rollbackFailure: unknown = null;
       if (movedOld && !fs.existsSync(dataDir)) {
diff --git a/projects/sanad/product/scripts/lib/start-runtime.ts b/projects/sanad/product/scripts/lib/start-runtime.ts
index a00eaa0..6268e3f 100644
--- a/projects/sanad/product/scripts/lib/start-runtime.ts
+++ b/projects/sanad/product/scripts/lib/start-runtime.ts
@@ -3,6 +3,7 @@
 import fs from 'node:fs';
 import net from 'node:net';
 import path from 'node:path';
+import { StringDecoder } from 'node:string_decoder';
 import { spawn } from 'node:child_process';
 
 type StepsModule = typeof import('./start-steps');
@@ -137,17 +138,17 @@ export function isPortOpen(port: number): Promise<boolean> {
   });
 }
 
-export function runCommand(
-  command: string,
-  args: string[],
-  cwd: string,
-): Promise<number> {
+/**
+ * Runs npm with fixed words only. On Windows npm is a .cmd file, which needs a
+ * shell; the command is then one string, because Node warns about a shell
+ * together with separate arguments.
+ */
+export function runNpm(args: readonly string[], cwd: string): Promise<number> {
   return new Promise((resolve, reject) => {
-    const child = spawn(command, args, {
-      cwd,
-      stdio: 'inherit',
-      shell: process.platform === 'win32',
-    });
+    const child =
+      process.platform === 'win32'
+        ? spawn(['npm', ...args].join(' '), { cwd, stdio: 'inherit', shell: true })
+        : spawn('npm', [...args], { cwd, stdio: 'inherit' });
     child.once('error', reject);
     child.once('close', (code, signal) => {
       resolve(code ?? (signal !== null ? 1 : 0));
@@ -171,19 +172,84 @@ export function openBrowser(url: string, steps: StepsModule): void {
   }
 }
 
+function makeLogDir(steps: StepsModule): string {
+  const productRoot = process.cwd();
+  const envContent = readFileIfExists(path.join(productRoot, '.env'));
+  const envValues = envContent ? steps.parseEnvContent(envContent) : {};
+  const dataDirRaw =
+    process.env.DATA_DIR?.trim() || envValues.DATA_DIR?.trim() || '.data';
+  const logDir = path.join(path.resolve(productRoot, dataDirRaw), 'logs');
+  fs.mkdirSync(logDir, { recursive: true });
+  return logDir;
+}
+
+const SERVER_LOG_MAX_BYTES = 5 * 1024 * 1024;
+
+export type ServerOutput = {
+  /** Where the app's own log lines go, or null when no file could be made. */
+  logPath: string | null;
+  write: (chunk: Buffer, target: NodeJS.WriteStream) => void;
+  flush: () => void;
+};
+
+/**
+ * The app writes one JSON line for each event: ids, counts and codes, no
+ * personal text. They go to logs/server.log, so that the window stays readable.
+ * Every other line, such as the reason why a start failed, is shown as it is
+ * and is not kept.
+ */
+export function createServerOutput(steps: StepsModule): ServerOutput {
+  let logPath: string | null = null;
+  try {
+    logPath = path.join(makeLogDir(steps), 'server.log');
+    if (fs.existsSync(logPath) && fs.statSync(logPath).size > SERVER_LOG_MAX_BYTES) {
+      fs.renameSync(logPath, `${logPath}.old`);
+    }
+  } catch (error) {
+    console.error(`Could not make the log folder: ${errorMessage(error)}`);
+    logPath = null;
+  }
+
+  const pending = new Map<NodeJS.WriteStream, string>();
+  const writeLine = (line: string, target: NodeJS.WriteStream): void => {
+    if (logPath !== null && steps.isAppLogLine(line)) {
+      try {
+        fs.appendFileSync(logPath, line, 'utf8');
+        return;
+      } catch (error) {
+        logPath = null;
+        console.error(`Could not write the log file: ${errorMessage(error)}`);
+      }
+    }
+    target.write(line);
+  };
+  const decoders = new Map<NodeJS.WriteStream, StringDecoder>();
+  return {
+    get logPath() {
+      return logPath;
+    },
+    write(chunk, target) {
+      const decoder = decoders.get(target) ?? new StringDecoder('utf8');
+      decoders.set(target, decoder);
+      const text = (pending.get(target) ?? '') + decoder.write(chunk);
+      const end = text.lastIndexOf('\n') + 1;
+      pending.set(target, text.slice(end));
+      for (const line of text.slice(0, end).split(/(?<=\n)/)) {
+        if (line.length > 0) writeLine(line, target);
+      }
+    },
+    flush() {
+      for (const [target, rest] of pending) {
+        if (rest.length > 0) writeLine(`${rest}\n`, target);
+      }
+      pending.clear();
+    },
+  };
+}
+
 export function appendStartLog(steps: StepsModule, error: unknown): string | null {
   try {
-    const productRoot = process.cwd();
-    const envContent = readFileIfExists(path.join(productRoot, '.env'));
-    const envValues = envContent ? steps.parseEnvContent(envContent) : {};
-    const dataDirRaw =
-      process.env.DATA_DIR && process.env.DATA_DIR.trim().length > 0
-        ? process.env.DATA_DIR
-        : envValues.DATA_DIR && envValues.DATA_DIR.trim().length > 0
-          ? envValues.DATA_DIR
-          : '.data';
-    const logDir = path.join(path.resolve(productRoot, dataDirRaw), 'logs');
-    fs.mkdirSync(logDir, { recursive: true });
+    const logDir = makeLogDir(steps);
     const detail = error instanceof Error ? (error.stack ?? error.message) : String(error);
     const logPath = path.join(logDir, 'scripts.log');
     fs.appendFileSync(
diff --git a/projects/sanad/product/scripts/lib/start-steps.ts b/projects/sanad/product/scripts/lib/start-steps.ts
index f1b4a4e..2bdc432 100644
--- a/projects/sanad/product/scripts/lib/start-steps.ts
+++ b/projects/sanad/product/scripts/lib/start-steps.ts
@@ -135,6 +135,21 @@ export function getHealthUrl(port: number, host = 'localhost'): string {
   return `http://${host}:${port}/api/health`;
 }
 
+/** One of the app's own log lines, as src/server/log.ts writes them. */
+export function isAppLogLine(line: string): boolean {
+  if (!line.startsWith('{"ts":"')) return false;
+  try {
+    const value: unknown = JSON.parse(line);
+    return (
+      typeof value === 'object' &&
+      value !== null &&
+      typeof (value as { event?: unknown }).event === 'string'
+    );
+  } catch {
+    return false;
+  }
+}
+
 export function isSanadHealthPayload(value: unknown): boolean {
   if (typeof value !== 'object' || value === null || Array.isArray(value)) {
     return false;
diff --git a/projects/sanad/product/scripts/performance-data.ts b/projects/sanad/product/scripts/performance-data.ts
index 38bed15..151eae1 100644
--- a/projects/sanad/product/scripts/performance-data.ts
+++ b/projects/sanad/product/scripts/performance-data.ts
@@ -2,7 +2,8 @@ import crypto from 'node:crypto';
 import fs from 'node:fs';
 import path from 'node:path';
 import { pathToFileURL } from 'node:url';
-import { eq } from 'drizzle-orm';
+import { count, eq } from 'drizzle-orm';
+import sharp from 'sharp';
 import { closeDb, getDb, type Db } from '../src/db/client';
 import { toSearchVector } from '../src/db/text';
 import {
@@ -142,16 +143,22 @@ export async function seedPerformanceData(
   for (const rows of batch(projectRows, 100)) await db.insert(projects).values(rows).onConflictDoNothing();
   const firstProjectId = projectIds[0] ?? crypto.randomUUID();
 
+  const photo = await sharp({
+    create: { width: 64, height: 64, channels: 3, background: '#0b5563' },
+  })
+    .webp()
+    .toBuffer();
+  const photoSha256 = crypto.createHash('sha256').update(photo).digest('hex');
   const uploadIds: string[] = [];
   const uploadRows: Array<typeof uploads.$inferInsert> = [];
   for (let i = 0; i < photoCount; i += 1) {
     const id = crypto.randomUUID();
     uploadIds.push(id);
     uploadRows.push({
-      id, userId, kind: 'image', mime: 'image/webp', size: 64,
+      id, userId, kind: 'image', mime: 'image/webp', size: photo.byteLength,
       storageKey: `${userId}/${id}/photo.webp`, thumbKey: null,
-      originalName: `performance-photo-${i}.webp`, width: 16, height: 16,
-      sha256: crypto.createHash('sha256').update(`performance-photo-${i}`).digest('hex'),
+      originalName: `performance-photo-${i}.webp`, width: 64, height: 64,
+      sha256: photoSha256,
       createdAt: now, updatedAt: now,
     });
   }
@@ -168,10 +175,10 @@ export async function seedPerformanceData(
   for (const rows of batch(links, 100)) await db.insert(projectUploads).values(rows).onConflictDoNothing();
   try {
     const filesRoot = path.join(path.resolve(process.env.DATA_DIR ?? '.data'), 'files', userId);
-    for (const uploadId of uploadIds.slice(0, 50)) {
+    for (const uploadId of uploadIds) {
       const dir = path.join(filesRoot, uploadId);
       fs.mkdirSync(dir, { recursive: true });
-      fs.writeFileSync(path.join(dir, 'photo.webp'), Buffer.from('RIFF0000WEBP'));
+      fs.writeFileSync(path.join(dir, 'photo.webp'), photo);
     }
   } catch (error) {
     console.warn('Performance photo files were not written:', error instanceof Error ? error.name : 'unknown');
@@ -265,8 +272,18 @@ export async function runPerformanceDataScript(): Promise<void> {
   if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
   const db = await getDb();
   try {
-    const result = await seedPerformanceData(db);
-    console.log(`Created ${result.projects} projects, ${result.passages} passages and ${result.posts} posts for ${result.userId}.`);
+    // The made-up posts are public and nothing here removes them again.
+    const [existing] = await db.select({ value: count() }).from(user);
+    if ((existing?.value ?? 0) > 0) {
+      throw new Error(
+        'This data folder already has accounts. Set DATA_DIR to a new, empty folder first.',
+      );
+    }
+    const email = 'performance@example.invalid';
+    const result = await seedPerformanceData(db, { email });
+    console.log(`Created ${result.projects} projects, ${result.passages} passages and ${result.posts} posts for ${email}.`);
+    console.log(`Project to measure: /en/projects/${result.projectId}`);
+    console.log(`To sign in, set a password first: npx tsx scripts/reset-password.ts ${email}`);
   } finally {
     await closeDb();
   }
diff --git a/projects/sanad/product/scripts/restore.ts b/projects/sanad/product/scripts/restore.ts
index 98c2302..2d18d71 100644
--- a/projects/sanad/product/scripts/restore.ts
+++ b/projects/sanad/product/scripts/restore.ts
@@ -1,7 +1,7 @@
 import path from 'node:path';
 import { createInterface } from 'node:readline/promises';
 import { fileURLToPath } from 'node:url';
-import { loadLocalEnv, readDotEnv } from './lib/env';
+import { fallbackDataDir, loadLocalEnv } from './lib/env';
 import {
   RestoreCancelledError,
   runRestore,
@@ -38,18 +38,19 @@ export function parseRestoreArgs(argv: readonly string[]): RestoreArgs {
   return { backupDir, yes };
 }
 
-function fallbackDataDir(cwd: string): string {
-  const fromFile = readDotEnv(cwd).values.DATA_DIR;
-  const raw = fromFile || process.env.DATA_DIR || '.data';
-  return path.resolve(cwd, raw);
-}
-
 async function askConfirmation(backupDir: string, dataDir: string): Promise<boolean> {
   const readline = createInterface({ input: process.stdin, output: process.stdout });
   try {
-    const answer = await readline.question(
-      `Restore "${backupDir}" into "${dataDir}"? The current data will be kept under another name. Type yes to continue: `,
-    );
+    // Without a keyboard the question would never be answered; that means no.
+    const closed = new Promise<string>((resolve) => {
+      readline.once('close', () => resolve(''));
+    });
+    const answer = await Promise.race([
+      readline.question(
+        `Restore "${backupDir}" into "${dataDir}"? The current data will be kept under another name. Type yes to continue: `,
+      ),
+      closed,
+    ]);
     return answer.trim().toLowerCase() === 'yes';
   } finally {
     readline.close();
@@ -70,6 +71,7 @@ export async function main(argv: readonly string[] = process.argv.slice(2)): Pro
     cwd,
     dataDir,
     backupDir: args.backupDir,
+    databaseUrl: env.DATABASE_URL ?? null,
     yes: args.yes,
     confirm: args.yes ? undefined : () => askConfirmation(args.backupDir as string, dataDir),
   });
diff --git a/projects/sanad/product/scripts/start.ts b/projects/sanad/product/scripts/start.ts
index b8d87d2..ad7dfb8 100644
--- a/projects/sanad/product/scripts/start.ts
+++ b/projects/sanad/product/scripts/start.ts
@@ -109,8 +109,7 @@ async function main(): Promise<number> {
     console.log(
       "Installing Sanad's libraries. This needs the internet and can take a few minutes.",
     );
-    const installCode = await runtime.runCommand(
-      'npm',
+    const installCode = await runtime.runNpm(
       ['ci', '--ignore-scripts'],
       productRoot,
     );
@@ -142,7 +141,7 @@ async function main(): Promise<number> {
     if (fs.existsSync(buildIdPath)) {
       fs.rmSync(buildIdPath, { force: true });
     }
-    const buildCode = await runtime.runCommand('npm', ['run', 'build'], productRoot);
+    const buildCode = await runtime.runNpm(['run', 'build'], productRoot);
     if (buildCode !== 0) {
       console.error(
         "Building Sanad failed. Read the lines above for the reason, then try again.",
@@ -172,6 +171,7 @@ async function main(): Promise<number> {
     productRoot,
   );
 
+  const output = runtime.createServerOutput(steps);
   let sawOutput = false;
   let exited = false;
   let exitCode: number | null = null;
@@ -189,15 +189,16 @@ async function main(): Promise<number> {
 
   child.stdout?.on('data', (chunk: Buffer) => {
     sawOutput = true;
-    process.stdout.write(chunk);
+    output.write(chunk, process.stdout);
   });
   child.stderr?.on('data', (chunk: Buffer) => {
     sawOutput = true;
-    process.stderr.write(chunk);
+    output.write(chunk, process.stderr);
   });
   child.once('close', (code: number | null, signal: NodeJS.Signals | null) => {
     exitCode = code;
     exitSignal = signal;
+    output.flush();
     markClosed();
   });
   child.once('error', (error: Error) => {
@@ -247,7 +248,9 @@ async function main(): Promise<number> {
   }
   if (ready === 'timeout') {
     console.error(
-      'Sanad did not answer within 90 seconds. Check the log files in the data folder and try again.',
+      output.logPath !== null
+        ? `Sanad did not answer within 90 seconds. Read the lines above and "${output.logPath}", then try again.`
+        : 'Sanad did not answer within 90 seconds. Read the lines above, then try again.',
     );
     if (!exited && child.exitCode === null) {
       child.kill('SIGTERM');
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
index aa26c8b..521a247 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/content/page.tsx
@@ -245,9 +245,9 @@ export default async function AdminContentPage({ params, searchParams }: Content
         <form method="get" className="flex flex-wrap items-end gap-3">
           <input type="hidden" name="tab" value={tab} />
           {tab === 'review' || tab === 'pieces' ? (
-            <label className="flex flex-col gap-1 text-sm text-ink">
+            <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm text-ink">
               <span className="font-medium">{t('list.filters.kind')}</span>
-              <select name="kind" defaultValue={kind} className="min-h-11 rounded-control border border-line bg-card px-3">
+              <select name="kind" defaultValue={kind} className="min-h-11 max-w-full rounded-control border border-line bg-card px-3">
                 <option value="">{t('list.filters.all')}</option>
                 {STUDIO_KINDS.map((value) => (
                   <option key={value} value={value}>{t(`kinds.${value}`)}</option>
@@ -255,9 +255,9 @@ export default async function AdminContentPage({ params, searchParams }: Content
               </select>
             </label>
           ) : null}
-          <label className="flex flex-col gap-1 text-sm text-ink">
+          <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm text-ink">
             <span className="font-medium">{t('list.filters.field')}</span>
-            <select name="category" defaultValue={category} className="min-h-11 rounded-control border border-line bg-card px-3">
+            <select name="category" defaultValue={category} className="min-h-11 max-w-full rounded-control border border-line bg-card px-3">
               <option value="">{t('list.filters.all')}</option>
               {categories.map((item) => (
                 <option key={item.slug} value={item.slug}>{item.name[pageLocale]}</option>
@@ -265,9 +265,9 @@ export default async function AdminContentPage({ params, searchParams }: Content
             </select>
           </label>
           {tab === 'pieces' || tab === 'fixes' ? (
-            <label className="flex flex-col gap-1 text-sm text-ink">
+            <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm text-ink">
               <span className="font-medium">{t('list.filters.status')}</span>
-              <select name="status" defaultValue={status} className="min-h-11 rounded-control border border-line bg-card px-3">
+              <select name="status" defaultValue={status} className="min-h-11 max-w-full rounded-control border border-line bg-card px-3">
                 <option value="">{t('list.filters.all')}</option>
                 {(tab === 'fixes'
                   ? ([['active', 'published'], ['review', 'review'], ['hidden', 'hidden']] as const)
diff --git a/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
index cdcbe93..1c7a3dd 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/community/[id]/page.tsx
@@ -2,7 +2,7 @@ import { hasLocale } from 'next-intl';
 import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
 import { ArrowLeft } from 'lucide-react';
-import { Badge, Notice } from '@/components/ui';
+import { Badge, DocumentTitle, Notice } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { Link } from '@/i18n/navigation';
 import { routing } from '@/i18n/routing';
@@ -109,6 +109,7 @@ export default async function CommunityPostPage({ params }: PostPageProps) {
         <VerifyPostPanel postId={post.id} verified={Boolean(post.verified)} />
       ) : null}
 
+      <DocumentTitle parts={[post.title]} />
       <PostContent
         title={post.title}
         snapshot={post.share}
diff --git a/projects/sanad/product/src/app/[locale]/(public)/layout.tsx b/projects/sanad/product/src/app/[locale]/(public)/layout.tsx
index a5f6dc5..7b180cd 100644
--- a/projects/sanad/product/src/app/[locale]/(public)/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/(public)/layout.tsx
@@ -31,7 +31,7 @@ export default async function PublicLayout({ children }: PublicLayoutProps) {
       <TestModeBanner />
 
       <header className="border-b border-line bg-card">
-        <div className="mx-auto flex min-h-14 w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
+        <div className="mx-auto flex min-h-14 w-full max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
           <Link
             href="/"
             className="inline-flex min-h-11 items-center gap-2.5 rounded-control pe-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
diff --git a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx
index b77332b..e05323f 100644
--- a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx
+++ b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/not-found.tsx
@@ -1,5 +1,5 @@
 import { getTranslations } from 'next-intl/server';
-import { LinkButton } from '@/components/ui';
+import { DocumentTitle, LinkButton } from '@/components/ui';
 
 export default async function VerifyNotFound() {
   const t = await getTranslations('skills.verify');
@@ -8,6 +8,7 @@ export default async function VerifyNotFound() {
       className="flex w-full max-w-xl flex-col gap-3 rounded-card border border-line bg-card p-6 text-start sm:p-8"
       data-testid="verify-not-found"
     >
+      <DocumentTitle parts={[t('notFoundTitle')]} />
       <h1 className="text-2xl font-semibold text-ink">
         {t('notFoundTitle')}
       </h1>
diff --git a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
index d73ec97..5bcfa4d 100644
--- a/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(public)/verify/[code]/page.tsx
@@ -1,4 +1,4 @@
-import { Badge } from '@/components/ui';
+import { Badge, DocumentTitle } from '@/components/ui';
 import { hasLocale } from 'next-intl';
 import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
@@ -50,6 +50,7 @@ export default async function VerifyCertificatePage({
       className="flex w-full max-w-2xl flex-col gap-5 rounded-card border border-line bg-card p-6 text-start shadow-sm sm:p-8"
       data-testid="verify-certificate"
     >
+      <DocumentTitle parts={[t('verify.title')]} />
       <div className="flex flex-col gap-2">
         <p className="text-sm font-medium text-primary">{t('verify.eyebrow')}</p>
         <h1 className="text-2xl font-semibold text-ink">
diff --git a/projects/sanad/product/src/app/[locale]/error.tsx b/projects/sanad/product/src/app/[locale]/error.tsx
index 6de6b8f..3defeb2 100644
--- a/projects/sanad/product/src/app/[locale]/error.tsx
+++ b/projects/sanad/product/src/app/[locale]/error.tsx
@@ -2,6 +2,7 @@
 
 import { useEffect } from 'react';
 import { useTranslations } from 'next-intl';
+import { DocumentTitle } from '@/components/ui/document-title';
 import { Link } from '@/i18n/navigation';
 
 type LocaleErrorProps = {
@@ -19,6 +20,7 @@ export default function LocaleError({ error, retry }: LocaleErrorProps) {
   return (
     <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] items-center justify-center p-6">
       <section className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8">
+        <DocumentTitle parts={[t('error.title')]} />
         <h1 className="text-2xl font-semibold text-ink">{t('error.title')}</h1>
         <p className="mt-3 text-base text-muted">{t('error.description')}</p>
         <div className="mt-6 flex flex-wrap gap-3">
diff --git a/projects/sanad/product/src/app/[locale]/layout.tsx b/projects/sanad/product/src/app/[locale]/layout.tsx
index eb2f9e4..4aa76f4 100644
--- a/projects/sanad/product/src/app/[locale]/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/layout.tsx
@@ -27,6 +27,7 @@ import {
   setRequestLocale,
 } from 'next-intl/server';
 import { notFound } from 'next/navigation';
+import { BrandNameProvider } from '@/components/ui/document-title';
 import { ToastProvider } from '@/components/ui/toast';
 import { getBrandName } from '@/config/brand';
 import { selectClientMessages } from '@/i18n/client-messages';
@@ -54,10 +55,9 @@ export async function generateMetadata({
   }
 
   const t = await getTranslations({ locale, namespace: 'common' });
-  const brand = getBrandName(locale);
 
   return {
-    title: t('app.title', { brand }),
+    // The title comes from each page (components/ui/document-title.tsx).
     description: t('app.description'),
   };
 }
@@ -89,7 +89,9 @@ export default async function LocaleLayout({
     <html lang={locale} dir={dir} data-ar-font={arabicFont}>
       <body className="min-h-dvh bg-page text-ink antialiased">
         <NextIntlClientProvider locale={locale} messages={messages}>
-          <ToastProvider>{children}</ToastProvider>
+          <BrandNameProvider name={getBrandName(locale)}>
+            <ToastProvider>{children}</ToastProvider>
+          </BrandNameProvider>
         </NextIntlClientProvider>
       </body>
     </html>
diff --git a/projects/sanad/product/src/app/[locale]/not-found.tsx b/projects/sanad/product/src/app/[locale]/not-found.tsx
index a59d27e..7345aaa 100644
--- a/projects/sanad/product/src/app/[locale]/not-found.tsx
+++ b/projects/sanad/product/src/app/[locale]/not-found.tsx
@@ -1,4 +1,5 @@
 import { getTranslations } from 'next-intl/server';
+import { DocumentTitle } from '@/components/ui/document-title';
 import { Link } from '@/i18n/navigation';
 
 export default async function NotFoundPage() {
@@ -7,6 +8,7 @@ export default async function NotFoundPage() {
   return (
     <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] items-center justify-center p-6">
       <section className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8">
+        <DocumentTitle parts={[t('notFound.title')]} />
         <p className="font-mono text-sm font-medium text-muted">
           <bdi dir="ltr">{t('notFound.code')}</bdi>
         </p>
diff --git a/projects/sanad/product/src/app/apple-icon.png b/projects/sanad/product/src/app/apple-icon.png
index bd53059..2ba7ee2 100644
Binary files a/projects/sanad/product/src/app/apple-icon.png and b/projects/sanad/product/src/app/apple-icon.png differ
diff --git a/projects/sanad/product/src/app/globals.css b/projects/sanad/product/src/app/globals.css
index 0bac5f8..99a467d 100644
--- a/projects/sanad/product/src/app/globals.css
+++ b/projects/sanad/product/src/app/globals.css
@@ -85,11 +85,12 @@ html[data-ar-font="almarai"] {
 @layer base {
   html {
     font-family: var(--font-sans);
-    font-size: 16px;
+    /* 100% is 16px, or the text size chosen in the browser's own settings. */
+    font-size: 100%;
     line-height: 1.6;
     color: var(--color-ink);
     background-color: var(--color-page);
-    overflow-wrap: anywhere;
+    overflow-wrap: break-word;
   }
 
   [lang="ar"] {
@@ -125,9 +126,13 @@ html[data-ar-font="almarai"] {
   margin: 16mm;
 }
 
-/* Tailwind's break-words uses break-word, which leaves long unbroken tokens
-   as the min-content width of inline-flex links and causes sideways scrolling
-   at large text sizes. Keep the stronger anywhere wrapping everywhere. */
+/* The page wraps a too long word only when it does not fit (break-word above).
+   Text a person typed (dir="auto"), and other places marked break-words, may hold one very
+   long token such as a link or a serial number. There "anywhere" is needed, so
+   that the token does not widen a flex or grid cell. It is not used for the
+   whole page: it lets a table or a button shrink until ordinary words, Arabic
+   words too, are cut in the middle. */
+[dir='auto'],
 .break-words {
   overflow-wrap: anywhere;
 }
diff --git a/projects/sanad/product/src/components/shell/BottomNav.tsx b/projects/sanad/product/src/components/shell/BottomNav.tsx
index a5af9a0..9108941 100644
--- a/projects/sanad/product/src/components/shell/BottomNav.tsx
+++ b/projects/sanad/product/src/components/shell/BottomNav.tsx
@@ -40,7 +40,7 @@ export function BottomNav({
         aria-label={t('primaryNavigation')}
         className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] print:hidden lg:hidden"
       >
-        <div className="mx-auto grid max-w-[1120px] auto-cols-fr grid-flow-col">
+        <div className="mx-auto flex max-w-[1120px]">
           {primaryItems.map((item) => {
             const isActive = item.key === resolvedActiveKey;
             return (
@@ -49,7 +49,7 @@ export function BottomNav({
                 href={item.href}
                 aria-current={isActive ? 'page' : undefined}
                 className={cn(
-                  'flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-medium transition-colors duration-150',
+                  'flex min-h-14 min-w-0 flex-auto flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[length:min(0.75rem,5.3vw)] font-medium transition-colors duration-150',
                   isActive
                     ? 'text-primary'
                     : 'text-muted hover:text-ink',
@@ -63,7 +63,7 @@ export function BottomNav({
                 >
                   {renderNavIcon(item.icon, 'h-5 w-5')}
                 </span>
-                <span className="max-w-full truncate leading-tight">
+                <span className="max-w-full break-words text-center leading-tight">
                   {t(`items.${item.key}`)}
                 </span>
               </Link>
@@ -77,7 +77,7 @@ export function BottomNav({
               aria-haspopup="dialog"
               onClick={() => setMoreOpen(true)}
               className={cn(
-                'flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-medium transition-colors duration-150',
+                'flex min-h-14 min-w-0 flex-auto cursor-pointer flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[length:min(0.75rem,5.3vw)] font-medium transition-colors duration-150',
                 isMoreActive || moreOpen
                   ? 'text-primary'
                   : 'text-muted hover:text-ink',
@@ -105,7 +105,7 @@ export function BottomNav({
                   </span>
                 ) : null}
               </span>
-              <span className="max-w-full truncate leading-tight">
+              <span className="max-w-full break-words text-center leading-tight">
                 {t('more')}
               </span>
             </button>
diff --git a/projects/sanad/product/src/components/ui/checkbox.tsx b/projects/sanad/product/src/components/ui/checkbox.tsx
index 43cecd0..b08279c 100644
--- a/projects/sanad/product/src/components/ui/checkbox.tsx
+++ b/projects/sanad/product/src/components/ui/checkbox.tsx
@@ -65,8 +65,8 @@ export function Checkbox({
         >
           <Check className="h-3.5 w-3.5 stroke-[2.75] transition-opacity duration-150" />
         </span>
-        <span className="flex flex-col gap-0.5">
-          <span className="text-base font-medium leading-snug text-ink">
+        <span className="flex min-w-0 flex-col gap-0.5">
+          <span className="break-words text-base font-medium leading-snug text-ink">
             {label}
           </span>
           {description ? (
diff --git a/projects/sanad/product/src/components/ui/dialog.tsx b/projects/sanad/product/src/components/ui/dialog.tsx
index ab4e39e..64e0382 100644
--- a/projects/sanad/product/src/components/ui/dialog.tsx
+++ b/projects/sanad/product/src/components/ui/dialog.tsx
@@ -4,6 +4,7 @@ import {
   useEffect,
   useId,
   useRef,
+  useState,
   type KeyboardEvent,
   type MouseEvent,
   type ReactNode,
@@ -95,6 +96,8 @@ export function Dialog({
   className,
 }: DialogProps) {
   const dialogRef = useRef<HTMLDialogElement | null>(null);
+  const contentRef = useRef<HTMLDivElement | null>(null);
+  const [contentScrolls, setContentScrolls] = useState(false);
   const openerRef = useRef<HTMLElement | null>(null);
   const titleId = useId();
   const descriptionId = useId();
@@ -142,6 +145,23 @@ export function Dialog({
     };
   }, []);
 
+  // Long content without a control of its own must be reachable by keyboard to
+  // be scrolled. Short content is no stop on the Tab key's way.
+  useEffect(() => {
+    const content = contentRef.current;
+    if (!open || !content || typeof ResizeObserver === 'undefined') {
+      return;
+    }
+    const measure = () =>
+      setContentScrolls(content.scrollHeight > content.clientHeight + 1);
+    const observer = new ResizeObserver(measure);
+    observer.observe(content);
+    for (const child of Array.from(content.children)) {
+      observer.observe(child);
+    }
+    return () => observer.disconnect();
+  }, [open, children]);
+
   const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
     if (closeOnBackdropClick && event.target === dialogRef.current) {
       onClose();
@@ -193,9 +213,14 @@ export function Dialog({
         </div>
 
         <div
-          tabIndex={0}
+          ref={contentRef}
+          {...(contentScrolls
+            ? { tabIndex: 0, role: 'group', 'aria-labelledby': titleId }
+            : {})}
           className="overflow-y-auto px-5 py-4"
-        >{children}</div>
+        >
+          {children}
+        </div>
 
         {footer ? (
           <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-page px-5 py-3">
diff --git a/projects/sanad/product/src/components/ui/document-title.tsx b/projects/sanad/product/src/components/ui/document-title.tsx
new file mode 100644
index 0000000..66b4a29
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/document-title.tsx
@@ -0,0 +1,22 @@
+'use client';
+
+import { createContext, useContext, type ReactNode } from 'react';
+
+const BrandNameContext = createContext('');
+
+/** Set once in the layout: the app's name in the language of the page. */
+export function BrandNameProvider({ name, children }: { name: string; children: ReactNode }) {
+  return <BrandNameContext.Provider value={name}>{children}</BrandNameContext.Provider>;
+}
+
+/**
+ * The title of the browser tab. React moves it into <head>. Every page needs
+ * its own, or a screen reader says nothing when the page changes and open tabs
+ * cannot be told apart. PageHeader already includes it; a page with its own
+ * heading renders it next to that heading.
+ */
+export function DocumentTitle({ parts }: { parts: Array<string | undefined> }) {
+  const brand = useContext(BrandNameContext);
+  const shown = [...parts, brand].filter((part): part is string => Boolean(part?.trim()));
+  return <title>{[...new Set(shown)].join(' · ')}</title>;
+}
diff --git a/projects/sanad/product/src/components/ui/index.ts b/projects/sanad/product/src/components/ui/index.ts
index 6d084bf..96ace6b 100644
--- a/projects/sanad/product/src/components/ui/index.ts
+++ b/projects/sanad/product/src/components/ui/index.ts
@@ -77,5 +77,6 @@ export {
   type ToastProps,
   type ToastTone,
 } from './toast';
+export { DocumentTitle } from './document-title';
 export { TrustBadge, type TrustBadgeProps } from './trust-badge';
 export { Textarea, type TextareaProps } from './textarea';
diff --git a/projects/sanad/product/src/components/ui/page-header.tsx b/projects/sanad/product/src/components/ui/page-header.tsx
index d90ec18..58f14c1 100644
--- a/projects/sanad/product/src/components/ui/page-header.tsx
+++ b/projects/sanad/product/src/components/ui/page-header.tsx
@@ -2,6 +2,7 @@ import type { ComponentProps, ReactNode } from 'react';
 import { ArrowLeft } from 'lucide-react';
 import { Link } from '@/i18n/navigation';
 import { cn } from '@/lib/cn';
+import { DocumentTitle } from './document-title';
 
 export type PageHeaderProps = {
   title: string;
@@ -29,6 +30,7 @@ export function PageHeader({
         className,
       )}
     >
+      <DocumentTitle parts={[title, eyebrow]} />
       {backHref && backLabel ? (
         <div>
           <Link
diff --git a/projects/sanad/product/src/components/ui/radio-cards.tsx b/projects/sanad/product/src/components/ui/radio-cards.tsx
index 5b14321..3d719ce 100644
--- a/projects/sanad/product/src/components/ui/radio-cards.tsx
+++ b/projects/sanad/product/src/components/ui/radio-cards.tsx
@@ -117,7 +117,7 @@ export function RadioCards({
                       {option.icon}
                     </span>
                   ) : null}
-                  <span className="text-base font-medium leading-snug text-ink">
+                  <span className="min-w-0 break-words text-base font-medium leading-snug text-ink">
                     {option.label}
                   </span>
                   {option.badge ? <span>{option.badge}</span> : null}
diff --git a/projects/sanad/product/src/components/ui/switch.tsx b/projects/sanad/product/src/components/ui/switch.tsx
index f0bee09..f8ecbff 100644
--- a/projects/sanad/product/src/components/ui/switch.tsx
+++ b/projects/sanad/product/src/components/ui/switch.tsx
@@ -56,7 +56,7 @@ export function Switch({
       )}
     >
       <span className="flex min-w-0 flex-col gap-0.5">
-        <span className="text-base font-medium leading-snug text-ink">
+        <span className="break-words text-base font-medium leading-snug text-ink">
           {label}
         </span>
         {description ? (
diff --git a/projects/sanad/product/src/components/ui/textarea.tsx b/projects/sanad/product/src/components/ui/textarea.tsx
index 5e9673a..6ef9e0b 100644
--- a/projects/sanad/product/src/components/ui/textarea.tsx
+++ b/projects/sanad/product/src/components/ui/textarea.tsx
@@ -64,6 +64,25 @@ export function Textarea({
     resize();
   }, [resize, value, defaultValue]);
 
+  // Turning the phone or choosing larger text changes how the lines break.
+  // Without this the box keeps its old height and hides the last lines.
+  useEffect(() => {
+    const el = localRef.current;
+    if (!el || !autoGrow || typeof ResizeObserver === 'undefined') {
+      return;
+    }
+    let lastWidth = 0;
+    const observer = new ResizeObserver(([entry]) => {
+      const width = entry?.contentRect.width ?? 0;
+      if (width > 0 && Math.abs(width - lastWidth) > 0.5) {
+        lastWidth = width;
+        resize();
+      }
+    });
+    observer.observe(el);
+    return () => observer.disconnect();
+  }, [autoGrow, resize]);
+
   const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
     resize();
     onChange?.(event);
diff --git a/projects/sanad/product/src/instrumentation.ts b/projects/sanad/product/src/instrumentation.ts
index c53e765..aae04d9 100644
--- a/projects/sanad/product/src/instrumentation.ts
+++ b/projects/sanad/product/src/instrumentation.ts
@@ -9,9 +9,11 @@ export async function register(): Promise<void> {
     return;
   }
 
-  const { getEnv } = await import('./lib/env');
+  const { getAuthSecret, getEnv } = await import('./lib/env');
   try {
     getEnv();
+    // Nobody can sign in without it, so say so now and not at the first visit.
+    getAuthSecret();
   } catch (error) {
     const message =
       error instanceof Error ? error.message : 'Invalid environment configuration';
diff --git a/projects/sanad/product/src/modules/academy/loader.ts b/projects/sanad/product/src/modules/academy/loader.ts
index 64cce62..2fc09ff 100644
--- a/projects/sanad/product/src/modules/academy/loader.ts
+++ b/projects/sanad/product/src/modules/academy/loader.ts
@@ -2,7 +2,7 @@
 import crypto from 'node:crypto';
 import fs from 'node:fs';
 import path from 'node:path';
-import { and, desc, eq } from 'drizzle-orm';
+import { and, desc, eq, inArray, sql } from 'drizzle-orm';
 import { z } from 'zod';
 import type { Db } from '../../db/client';
 import { resolveProductPath } from '../../db/migrate';
@@ -50,6 +50,16 @@ function readJsonFile(filePath: string): unknown {
   return JSON.parse(raw) as unknown;
 }
 
+const ROWS_PER_STATEMENT = 100;
+
+function inBatches<T>(rows: readonly T[]): T[][] {
+  const batches: T[][] = [];
+  for (let start = 0; start < rows.length; start += ROWS_PER_STATEMENT) {
+    batches.push(rows.slice(start, start + ROWS_PER_STATEMENT));
+  }
+  return batches;
+}
+
 function jsonValuesEqual(left: unknown, right: unknown): boolean {
   if (left === right) return true;
   if (typeof left !== typeof right) return false;
@@ -468,106 +478,113 @@ export async function loadAcademyContent(
       }
     }
 
-    for (const category of outline.categories) {
-      for (const levelEntry of category.levels) {
-        for (
-          let moduleIndex = 0;
-          moduleIndex < levelEntry.modules.length;
-          moduleIndex += 1
-        ) {
-          const courseModule = levelEntry.modules[moduleIndex];
-          if (!courseModule) {
-            continue;
-          }
-
-          const [courseRow] = await tx
-            .insert(courses)
-            .values({
-              id: crypto.randomUUID(),
-              categorySlug: category.slug,
-              level: levelEntry.level,
-              slug: courseModule.slug,
-              title: courseModule.title,
-              summary: courseModule.summary,
-              sort: moduleIndex + 1,
-              updatedAt: now,
-            })
-            .onConflictDoUpdate({
-              target: courses.slug,
-              set: {
-                categorySlug: category.slug,
-                level: levelEntry.level,
-                title: courseModule.title,
-                summary: courseModule.summary,
-                sort: moduleIndex + 1,
-                updatedAt: now,
-              },
-            })
-            .returning({ id: courses.id, slug: courses.slug });
-
-          if (!courseRow) {
-            throw new Error(`Failed to upsert course "${courseModule.slug}".`);
-          }
-          coursesLoaded += 1;
-
-          for (
-            let lessonIndex = 0;
-            lessonIndex < courseModule.lessons.length;
-            lessonIndex += 1
-          ) {
-            const lessonOutline = courseModule.lessons[lessonIndex];
-            if (!lessonOutline) {
-              continue;
+    // Written in batches: this runs at every start, and one statement for each
+    // of the many lessons would make the person wait.
+    const courseIdBySlug = new Map<string, string>();
+    const courseRows = outline.categories.flatMap((category) =>
+      category.levels.flatMap((levelEntry) =>
+        levelEntry.modules.map((courseModule, moduleIndex) => ({
+          id: crypto.randomUUID(),
+          categorySlug: category.slug,
+          level: levelEntry.level,
+          slug: courseModule.slug,
+          title: courseModule.title,
+          summary: courseModule.summary,
+          sort: moduleIndex + 1,
+          updatedAt: now,
+        })),
+      ),
+    );
+    for (const rows of inBatches(courseRows)) {
+      const saved = await tx
+        .insert(courses)
+        .values(rows)
+        .onConflictDoUpdate({
+          target: courses.slug,
+          set: {
+            categorySlug: sql`excluded.category_slug`,
+            level: sql`excluded.level`,
+            title: sql`excluded.title`,
+            summary: sql`excluded.summary`,
+            sort: sql`excluded.sort`,
+            updatedAt: now,
+          },
+        })
+        .returning({ id: courses.id, slug: courses.slug });
+      for (const row of saved) courseIdBySlug.set(row.slug, row.id);
+    }
+    coursesLoaded = courseRows.length;
+
+    const lessonRows = outline.categories.flatMap((category) =>
+      category.levels.flatMap((levelEntry) =>
+        levelEntry.modules.flatMap((courseModule) =>
+          courseModule.lessons.map((lessonOutline, lessonIndex) => {
+            const courseId = courseIdBySlug.get(courseModule.slug);
+            if (!courseId) {
+              throw new Error(`Failed to upsert course "${courseModule.slug}".`);
             }
-
             const existingLesson = existingLessonBySlug.get(lessonOutline.slug);
             const keepEditedMetadata =
               existingLesson !== undefined && editedLessonIds.has(existingLesson.id);
-            const lessonTitle = keepEditedMetadata
-              ? existingLesson.title
-              : lessonOutline.title;
-            const lessonObjectives = keepEditedMetadata
-              ? existingLesson.objectives
-              : lessonOutline.objectives;
-            const [lessonRow] = await tx
-              .insert(lessons)
-              .values({
-                id: crypto.randomUUID(),
-                courseId: courseRow.id,
-                slug: lessonOutline.slug,
-                sort: lessonIndex + 1,
-                title: lessonTitle,
-                objectives: lessonObjectives,
-                requires: lessonOutline.requires,
-                minutes: lessonOutline.minutes,
-                updatedAt: now,
-              })
-              .onConflictDoUpdate({
-                target: lessons.slug,
-                set: {
-                  courseId: courseRow.id,
-                  sort: lessonIndex + 1,
-                  title: lessonTitle,
-                  objectives: lessonObjectives,
-                  requires: lessonOutline.requires,
-                  minutes: lessonOutline.minutes,
-                  updatedAt: now,
-                },
-              })
-              .returning({ id: lessons.id, slug: lessons.slug });
-
-            if (!lessonRow) {
-              throw new Error(
-                `Failed to upsert lesson "${lessonOutline.slug}".`,
-              );
-            }
-
-            lessonIdBySlug.set(lessonRow.slug, lessonRow.id);
-            lessonsLoaded += 1;
-          }
-        }
-      }
+            return {
+              id: crypto.randomUUID(),
+              courseId,
+              slug: lessonOutline.slug,
+              sort: lessonIndex + 1,
+              title: keepEditedMetadata ? existingLesson.title : lessonOutline.title,
+              objectives: keepEditedMetadata
+                ? existingLesson.objectives
+                : lessonOutline.objectives,
+              requires: lessonOutline.requires,
+              minutes: lessonOutline.minutes,
+              updatedAt: now,
+            };
+          }),
+        ),
+      ),
+    );
+    for (const rows of inBatches(lessonRows)) {
+      const saved = await tx
+        .insert(lessons)
+        .values(rows)
+        .onConflictDoUpdate({
+          target: lessons.slug,
+          set: {
+            courseId: sql`excluded.course_id`,
+            sort: sql`excluded.sort`,
+            title: sql`excluded.title`,
+            objectives: sql`excluded.objectives`,
+            requires: sql`excluded.requires`,
+            minutes: sql`excluded.minutes`,
+            updatedAt: now,
+          },
+        })
+        .returning({ id: lessons.id, slug: lessons.slug });
+      for (const row of saved) lessonIdBySlug.set(row.slug, row.id);
     }
+    lessonsLoaded = lessonRows.length;
+
+    const contentKey = (lessonId: string, locale: string, version: number): string =>
+      `${lessonId}:${locale}:${version}`;
+    const existingContents = new Map(
+      (
+        await tx
+          .select({
+            lessonId: lessonContents.lessonId,
+            locale: lessonContents.locale,
+            version: lessonContents.version,
+            content: lessonContents.content,
+            status: lessonContents.status,
+            source: lessonContents.source,
+          })
+          .from(lessonContents)
+          .where(
+            inArray(lessonContents.version, [
+              ...new Set(parsedLessonFiles.map((entry) => entry.version)),
+            ]),
+          )
+      ).map((row) => [contentKey(row.lessonId, row.locale, row.version), row]),
+    );
 
     for (const fileEntry of parsedLessonFiles) {
       const lessonId = lessonIdBySlug.get(fileEntry.slug);
@@ -575,46 +592,31 @@ export async function loadAcademyContent(
         continue;
       }
 
-      const [latestPublished] = await tx
-        .select({ source: lessonContents.source })
-        .from(lessonContents)
-        .where(
-          and(
-            eq(lessonContents.lessonId, lessonId),
-            eq(lessonContents.locale, fileEntry.locale),
-            eq(lessonContents.status, 'published'),
-          ),
-        )
-        .orderBy(desc(lessonContents.version))
-        .limit(1);
-
-      if (latestPublished && latestPublished.source !== 'file') {
+      const latestSource = latestSourceByLessonLocale.get(
+        `${lessonId}:${fileEntry.locale}`,
+      );
+      if (latestSource !== undefined && latestSource !== 'file') {
         keptEdited += 1;
         continue;
       }
 
       const merged = applyLessonPictures(enContentBySlug.get(fileEntry.slug) ?? fileEntry.content, fileEntry.content, pictureEntriesByLesson.get(fileEntry.slug) ?? [], importedPictures);
       const contentRecord: Record<string, unknown> = { ...merged.content };
-      const [existingRow] = await tx
-        .select({
-          content: lessonContents.content,
-          trust: lessonContents.trust,
-          reviewedBy: lessonContents.reviewedBy,
-        })
-        .from(lessonContents)
-        .where(
-          and(
-            eq(lessonContents.lessonId, lessonId),
-            eq(lessonContents.locale, fileEntry.locale),
-            eq(lessonContents.version, fileEntry.version),
-          ),
-        )
-        .limit(1);
+      const existingRow = existingContents.get(
+        contentKey(lessonId, fileEntry.locale, fileEntry.version),
+      );
       const sameContent =
         existingRow !== undefined &&
         jsonValuesEqual(existingRow.content, contentRecord);
 
-      if (existingRow && sameContent) {
+      if (
+        existingRow &&
+        sameContent &&
+        existingRow.status === 'published' &&
+        existingRow.source === 'file'
+      ) {
+        // Nothing changed since the last start.
+      } else if (existingRow && sameContent) {
         await tx
           .update(lessonContents)
           .set({
@@ -674,9 +676,14 @@ export async function loadAcademyContent(
       });
     }
   } catch (error) {
-    logEvent('warn', 'academy.search_index_enqueue_failed', {
-      reason: error instanceof Error ? error.name : 'unknown',
-    });
+    // The job system loads only inside the app. A script such as
+    // reset-password.ts opens the database without it, which is no fault: the
+    // app plans this job itself at its next start.
+    if (process.env.NEXT_RUNTIME) {
+      logEvent('warn', 'academy.search_index_enqueue_failed', {
+        reason: error instanceof Error ? error.name : 'unknown',
+      });
+    }
   }
 
   return {
diff --git a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
index 31bbeda..0009c6b 100644
--- a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
@@ -348,8 +348,8 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
                 <span className="text-sm font-medium text-ink">
                   {t('emailLabel')}
                 </span>
-                <div className="flex min-h-11 items-center justify-between gap-2 rounded-control border border-line bg-page px-3.5 text-sm text-muted">
-                  <Tech className="truncate">{initialProfile.email}</Tech>
+                <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-page px-3.5 py-1.5 text-sm text-muted">
+                  <Tech className="min-w-0 break-words">{initialProfile.email}</Tech>
                   <Badge tone="primary">
                     {t(`roles.${initialProfile.role}`)}
                   </Badge>
diff --git a/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx b/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
index b85fc75..b93beff 100644
--- a/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
@@ -8,6 +8,7 @@ import {
   CardContent,
   CardFooter,
   CardHeader,
+  DocumentTitle,
   Field,
   Input,
   Notice,
@@ -115,6 +116,7 @@ export function SignInForm() {
 
   return (
     <div className="flex w-full max-w-md flex-col gap-4">
+      <DocumentTitle parts={[t('signIn.title')]} />
       <Card padding="lg">
         <CardHeader>
           <h1 className="text-2xl font-semibold text-ink">
diff --git a/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx b/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx
index 5a41e45..971a7da 100644
--- a/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx
@@ -8,6 +8,7 @@ import {
   CardContent,
   CardFooter,
   CardHeader,
+  DocumentTitle,
   Checkbox,
   Field,
   Input,
@@ -119,6 +120,7 @@ export function SignUpForm() {
 
   return (
     <div className="flex w-full max-w-md flex-col gap-4">
+      <DocumentTitle parts={[t('signUp.title')]} />
       <Card padding="lg">
         <CardHeader>
           <h1 className="text-2xl font-semibold text-ink">
diff --git a/projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx b/projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx
index 1eaa826..7b77011 100644
--- a/projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx
+++ b/projects/sanad/product/src/modules/admin/components/AdminUsersClient.tsx
@@ -132,9 +132,9 @@ export function AdminUsersClient({
               <li key={row.id}>
                 <Card padding="lg" className="flex flex-col gap-4" data-testid={`admin-user-${row.id}`}>
                   <div className="flex flex-wrap items-start justify-between gap-2">
-                    <div className="flex flex-col gap-0.5">
-                      <bdi className="text-base font-semibold text-ink">{row.name}</bdi>
-                      <span dir="ltr" className="text-sm text-muted">{row.email}</span>
+                    <div className="flex min-w-0 flex-col gap-0.5">
+                      <bdi className="break-words text-base font-semibold text-ink">{row.name}</bdi>
+                      <span dir="ltr" className="break-words text-sm text-muted">{row.email}</span>
                       <span className="text-sm text-muted">
                         {t('users.joined', { date: formatDate(row.joinedAt, locale) })}
                       </span>
diff --git a/projects/sanad/product/src/modules/documents/components/DocumentLink.tsx b/projects/sanad/product/src/modules/documents/components/DocumentLink.tsx
index 8c2e773..cc47953 100644
--- a/projects/sanad/product/src/modules/documents/components/DocumentLink.tsx
+++ b/projects/sanad/product/src/modules/documents/components/DocumentLink.tsx
@@ -59,12 +59,12 @@ export function DocumentLink({
         data-document-id={documentId}
         data-page={String(normalizedPage)}
         className={cn(
-          'inline-flex min-h-11 max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-control border border-line bg-card px-3 py-2 text-start text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft',
+          'inline-flex min-h-11 max-w-full min-w-0 cursor-pointer flex-wrap items-center gap-2 rounded-control border border-line bg-card px-3 py-2 text-start text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft',
           className,
         )}
       >
         <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
-        <span className="min-w-0 truncate">{title}</span>
+        <span className="min-w-0 break-words">{title}</span>
         <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
           <Tech>{pageLabel}</Tech>
         </span>
diff --git a/projects/sanad/product/src/modules/documents/search.ts b/projects/sanad/product/src/modules/documents/search.ts
index 7d60570..5097070 100644
--- a/projects/sanad/product/src/modules/documents/search.ts
+++ b/projects/sanad/product/src/modules/documents/search.ts
@@ -23,7 +23,7 @@ import {
 } from '@/db/schema';
 import { normalizeSearch, toSearchQuery } from '@/db/text';
 import { aiStatus, getAi, type Ai } from '@/server/ai';
-import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
+import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
 import {
   buildQueryTranslateSystemPrompt,
   buildQueryTranslateUserPrompt,
@@ -35,8 +35,10 @@ const VECTOR_CANDIDATE_LIMIT = 40;
 const WORD_CANDIDATE_LIMIT = 40;
 const EXACT_CODE_CANDIDATE_LIMIT = 40;
 const DEFAULT_SEARCH_LIMIT = 12;
-const DOCUMENT_SEARCH_RATE_LIMIT = 30;
-const DOCUMENT_SEARCH_RATE_WINDOW_SECONDS = 60 * 60;
+// Guide generation and the assistant search the manuals many times for one
+// request, so the limit is generous, and over it the word search answers alone.
+export const DOCUMENT_SEARCH_RATE_LIMIT = 300;
+export const DOCUMENT_SEARCH_RATE_WINDOW_SECONDS = 60 * 60;
 
 export function getDocumentSearchRateLimitKey(userId: string): string {
   return getUserRateLimitKey('documents-search', userId);
@@ -420,14 +422,17 @@ export async function searchPassages(
   const allowedDocIds = candidateDocs.map((doc) => doc.id);
 
   const canUseAi = Boolean(opts.ai) || aiStatus().available;
-  const ai = canUseAi ? (opts.ai ?? getAi()) : null;
+  let ai = canUseAi ? (opts.ai ?? getAi()) : null;
   if (ai) {
-    await enforceRateLimit(
+    const { allowed } = await rateLimit(
       getDocumentSearchRateLimitKey(userId),
       DOCUMENT_SEARCH_RATE_LIMIT,
       DOCUMENT_SEARCH_RATE_WINDOW_SECONDS,
       { db },
     );
+    if (!allowed) {
+      ai = null;
+    }
   }
 
   const translatedQueries = await translateQueryIfNeeded(
diff --git a/projects/sanad/product/src/modules/farm/service.ts b/projects/sanad/product/src/modules/farm/service.ts
index 03d101d..d40d097 100644
--- a/projects/sanad/product/src/modules/farm/service.ts
+++ b/projects/sanad/product/src/modules/farm/service.ts
@@ -701,13 +701,13 @@ export async function requestFarmPlan(
   if (!projectRow) {
     throw new AppError('not_found', 404);
   }
+  assertAiAvailable(options);
   await enforceRateLimit(
     getFarmPlanRateLimitKey(userId),
     FARM_PLAN_RATE_LIMIT,
     FARM_PLAN_RATE_WINDOW_SECONDS,
     { db, now: options.now },
   );
-  assertAiAvailable(options);
   setFarmJobDepsForTests({
     db: options.db,
     ai: options.ai,
diff --git a/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx b/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
index 1842c7e..760f303 100644
--- a/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
+++ b/projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx
@@ -24,6 +24,7 @@ import {
   Card,
   Checkbox,
   ConfirmDialog,
+  DocumentTitle,
   Field,
   Notice,
   RiskBadge,
@@ -1046,6 +1047,12 @@ export function StepWorkspace({
         </div>
       </div>
 
+      <DocumentTitle
+        parts={[
+          t('steps.stepProgress', { current: stepIndex + 1, total: totalSteps }),
+          flattenTokens(step.title, facts, tClaims('checkManual')),
+        ]}
+      />
       <header className="flex flex-col gap-3">
         <div className="flex flex-wrap items-center gap-2">
           <p
@@ -1646,7 +1653,7 @@ export function StepWorkspace({
                     height={320}
                     unoptimized
                     className="aspect-square w-full object-cover"
-                    loading="eager"
+                    loading="lazy"
                   />
                 </li>
               ))}
diff --git a/projects/sanad/product/src/modules/identification/service.ts b/projects/sanad/product/src/modules/identification/service.ts
index 70a567a..095bd49 100644
--- a/projects/sanad/product/src/modules/identification/service.ts
+++ b/projects/sanad/product/src/modules/identification/service.ts
@@ -776,13 +776,13 @@ export async function startIdentification(
 ): Promise<{ jobId: string }> {
   const db = opts.db ?? (await getDb());
   await requireOwnedProjectRow(db, userId, projectId);
+  assertAiAvailable(opts);
   await enforceRateLimit(
     getIdentificationRateLimitKey(userId),
     IDENTIFICATION_RATE_LIMIT,
     IDENTIFICATION_RATE_WINDOW_SECONDS,
     { db },
   );
-  assertAiAvailable(opts);
 
   const uploadIds = Array.from(
     new Set(
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx b/projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx
index 426954d..ee6b3ee 100644
--- a/projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx
+++ b/projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx
@@ -246,8 +246,9 @@ export function BlockEditor({
                   label={`${t('block.stepNumber', { number: itemIndex + 1 })}${otherItem.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
                   error={errorText(`.items[${itemIndex}]`)}
                 >
-                  <div className="flex items-start gap-2">
+                  <div className="flex flex-wrap items-start gap-2">
                     <Textarea
+                      className="min-w-[150px] flex-1"
                       value={item}
                       onChange={(event) => {
                         const value = event.target.value;
@@ -260,7 +261,7 @@ export function BlockEditor({
                       rows={2}
                       autoGrow={false}
                     />
-                    <div className="flex shrink-0 items-center gap-1">
+                    <div className="flex max-w-full flex-wrap items-center gap-1">
                       <Button
                         type="button"
                         variant="quiet"
@@ -705,7 +706,7 @@ export function BlockEditor({
                   const otherItem = otherTerms?.items[index];
                   return (
                     <div key={`term-${index}`} className="flex flex-col gap-3 rounded-control border border-line p-3">
-                      <div className="flex items-center justify-between gap-2">
+                      <div className="flex flex-wrap items-center justify-between gap-2">
                         <p className="text-sm font-semibold text-ink">
                           {t('block.termNumber', { number: index + 1 })}
                         </p>
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx b/projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx
index 4d698c2..1a9d01d 100644
--- a/projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx
+++ b/projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx
@@ -863,7 +863,7 @@ export function LessonEditor({ initial, uiLocale }: LessonEditorProps) {
                 key={`quiz-${questionIndex}`}
                 className="flex flex-col gap-3 rounded-control border border-line p-3"
               >
-                <div className="flex items-center justify-between gap-2">
+                <div className="flex flex-wrap items-center justify-between gap-2">
                   <p className="text-sm font-semibold text-ink">
                     <Tech>{t('fields.quizQuestion', { number: questionIndex + 1 })}</Tech>
                   </p>
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx b/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
index 89f0379..60075c5 100644
--- a/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
+++ b/projects/sanad/product/src/modules/lesson-editor/components/PicturesImportPanel.tsx
@@ -114,7 +114,7 @@ function FailedFileText({ text, path }: { text: string; path: string }) {
   return (
     <>
       {text.slice(0, at)}
-      <bdi dir="ltr">{path}</bdi>
+      <bdi dir="ltr" className="break-words">{path}</bdi>
       {text.slice(at + FILE_PLACEHOLDER.length)}
     </>
   );
@@ -335,7 +335,7 @@ export function PicturesImportPanel({
                     path={failurePath(failure)}
                   />
                 </span>
-                <span className="text-xs text-muted">
+                <span className="break-words text-xs text-muted">
                   {localizedFailureReason(failure.reason, translator)}
                 </span>
               </li>
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx b/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx
index 80fdcf2..218a98c 100644
--- a/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx
+++ b/projects/sanad/product/src/modules/lesson-editor/components/PicturesWantedClient.tsx
@@ -181,7 +181,7 @@ export function PicturesWantedClient({
                                 <Badge tone="neutral">
                                   <Tech>{slotLabel}</Tech>
                                 </Badge>
-                                <span className="text-xs text-muted">
+                                <span className="break-words text-xs text-muted">
                                   <Tech>{item.path}</Tech>
                                 </span>
                               </div>
diff --git a/projects/sanad/product/src/modules/manual-search/types.ts b/projects/sanad/product/src/modules/manual-search/types.ts
index ffb7b72..962046a 100644
--- a/projects/sanad/product/src/modules/manual-search/types.ts
+++ b/projects/sanad/product/src/modules/manual-search/types.ts
@@ -12,7 +12,8 @@ export const MANUAL_SEARCH_CLEANUP_JOB_TYPE =
 export const MANUAL_SEARCH_PURPOSE = 'manual.search';
 
 export const MANUAL_SEARCH_MAX_QUERIES = 3;
-export const MANUAL_SEARCH_RATE_LIMIT = 30;
+// A safety net above the highest daily amount of any plan (content/plans.json).
+export const MANUAL_SEARCH_RATE_LIMIT = 60;
 export const MANUAL_SEARCH_RATE_WINDOW_SECONDS = 24 * 60 * 60;
 export const MANUAL_SEARCH_TTL_DAYS = 90;
 export const MANUAL_SEARCH_REUSE_DAYS = 7;
diff --git a/projects/sanad/product/src/modules/projects/service.ts b/projects/sanad/product/src/modules/projects/service.ts
index b7161e6..7404cab 100644
--- a/projects/sanad/product/src/modules/projects/service.ts
+++ b/projects/sanad/product/src/modules/projects/service.ts
@@ -21,7 +21,7 @@ import {
   toUploadDto,
 } from '@/modules/uploads/service';
 import { aiStatus, getAi, type Ai, type AiPart } from '@/server/ai';
-import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
+import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
 import type { Storage } from '@/server/storage';
 import { buildClassifySystemPrompt, buildClassifyUserPrompt } from './prompts';
 import {
@@ -655,12 +655,16 @@ export async function suggestProjectCategory(
     return { suggestion: null, reason: 'category_outside_list' };
   }
 
-  await enforceRateLimit(
+  const { allowed } = await rateLimit(
     getProjectSuggestRateLimitKey(userId),
     PROJECT_SUGGEST_RATE_LIMIT,
     PROJECT_SUGGEST_RATE_WINDOW_SECONDS,
     { db },
   );
+  if (!allowed) {
+    // The suggestion is optional: the person can still choose the field.
+    return { suggestion: null, reason: 'ai_unavailable' };
+  }
 
   const parts: AiPart[] = [];
   if (input.uploadIds && input.uploadIds.length > 0) {
diff --git a/projects/sanad/product/src/modules/records/service.ts b/projects/sanad/product/src/modules/records/service.ts
index 885946d..3dfc45c 100644
--- a/projects/sanad/product/src/modules/records/service.ts
+++ b/projects/sanad/product/src/modules/records/service.ts
@@ -57,7 +57,7 @@ import {
 } from '@/server/ai';
 import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
 import { logEvent } from '@/server/log';
-import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
+import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
 import {
   buildRecordSummarySystemPrompt,
   buildRecordSummaryUserPrompt,
@@ -2075,12 +2075,6 @@ export async function completeProject(
   const now = opts.now ?? new Date();
   const body = parseWithBadRequest(completeProjectBodySchema, rawInput);
   const projectRow = await requireOwnedProjectRow(db, userId, projectId);
-  await enforceRateLimit(
-    getRecordSummaryRateLimitKey(userId),
-    RECORD_SUMMARY_RATE_LIMIT,
-    RECORD_SUMMARY_RATE_WINDOW_SECONDS,
-    { db, now },
-  );
   const guide = await loadGuideForProject(db, userId, projectRow.id);
   const [existingRow] = await db
     .select()
@@ -2383,12 +2377,6 @@ export async function updateRecord(
   if (!existing) {
     throw new AppError('not_found', 404);
   }
-  await enforceRateLimit(
-    getRecordSummaryRateLimitKey(userId),
-    RECORD_SUMMARY_RATE_LIMIT,
-    RECORD_SUMMARY_RATE_WINDOW_SECONDS,
-    { db, now },
-  );
   const failedFinalTests = Array.isArray(existing.finalCheck?.failedTests)
     ? existing.finalCheck.failedTests
     : [];
@@ -2545,6 +2533,7 @@ export async function updateRecord(
     projectRow.id,
     next,
     { ...opts, db },
+    now,
   );
   await saveRecordSummaryRow({
     db,
@@ -2913,14 +2902,37 @@ export async function exportUserRecords(
     .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
 }
 
+// The AI for one summary or index call, or null when it is not available or the
+// person is over the limit. A record is always saved; only the AI wording and
+// the meaning index are left out.
+async function resolveRecordAi(
+  db: Db,
+  userId: string,
+  opts: RecordsServiceOptions,
+  now: Date,
+): Promise<Ai | null> {
+  const { ai } = resolveAiClient(opts, db);
+  if (!ai) {
+    return null;
+  }
+  const { allowed } = await rateLimit(
+    getRecordSummaryRateLimitKey(userId),
+    RECORD_SUMMARY_RATE_LIMIT,
+    RECORD_SUMMARY_RATE_WINDOW_SECONDS,
+    { db, now },
+  );
+  return allowed ? ai : null;
+}
+
 async function embedSummaryIfPossible(
   db: Db,
   userId: string,
   projectId: string,
   summary: RecordSummary,
   opts: RecordsServiceOptions,
+  now: Date,
 ): Promise<number[] | null> {
-  const { ai } = resolveAiClient(opts, db);
+  const ai = await resolveRecordAi(db, userId, opts, now);
   if (!ai) {
     return null;
   }
@@ -3002,7 +3014,7 @@ export async function runRecordSummaryJob(
     });
   }
   let aiResult: unknown = null;
-  const { ai } = resolveAiClient(opts, db);
+  const ai = await resolveRecordAi(db, handle.userId, opts, now);
   if (ai) {
     try {
       aiResult = await ai.generate(
@@ -3077,6 +3089,7 @@ export async function runRecordSummaryJob(
     projectRow.id,
     summary,
     opts,
+    now,
   );
   const saved = await saveRecordSummaryRow({
     db,
diff --git a/projects/sanad/product/src/modules/records/similar.ts b/projects/sanad/product/src/modules/records/similar.ts
index cbeaeab..3df3695 100644
--- a/projects/sanad/product/src/modules/records/similar.ts
+++ b/projects/sanad/product/src/modules/records/similar.ts
@@ -12,7 +12,7 @@ import {
 } from '@/db/schema';
 import { aiStatus, createAi, getAi, type Ai } from '@/server/ai';
 import { logEvent } from '@/server/log';
-import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
+import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
 import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
 import { verifiedCommunitySimilarProvider } from '@/modules/community/similar-provider';
 import { formatUserHistoryPrompt, formatVerifiedCommunityPrompt } from './prompts';
@@ -53,7 +53,8 @@ export type SimilarServiceOptions = {
   skipEmbedding?: boolean;
 };
 
-const SIMILAR_RATE_LIMIT = 30;
+// Over this limit records are still compared, by words and product only.
+export const SIMILAR_RATE_LIMIT = 120;
 const SIMILAR_RATE_WINDOW_SECONDS = 60 * 60;
 
 export function getRecordsSimilarRateLimitKey(userId: string): string {
@@ -1201,14 +1202,19 @@ export async function findSimilar(
 
   let queryEmbedding: number[] | null = null;
   if (rows.length > 0 && !opts.skipEmbedding) {
-    const ai = resolveAiClient(opts, db);
+    let ai = resolveAiClient(opts, db);
     if (ai) {
-      await enforceRateLimit(
+      const { allowed } = await rateLimit(
         getRecordsSimilarRateLimitKey(userId),
         SIMILAR_RATE_LIMIT,
         SIMILAR_RATE_WINDOW_SECONDS,
         { db },
       );
+      if (!allowed) {
+        ai = null;
+      }
+    }
+    if (ai) {
       try {
         const embeddingText = [
           queryText,
diff --git a/projects/sanad/product/src/modules/records/types.ts b/projects/sanad/product/src/modules/records/types.ts
index 02c6c83..b727fbc 100644
--- a/projects/sanad/product/src/modules/records/types.ts
+++ b/projects/sanad/product/src/modules/records/types.ts
@@ -22,7 +22,8 @@ export type PhotoRole = (typeof PHOTO_ROLES)[number];
 
 export const RECORDS_SUMMARISE_JOB = 'records.summarise';
 export const RECORDS_SUMMARISE_PURPOSE = 'records.summarise';
-export const RECORD_SUMMARY_RATE_LIMIT = 30;
+// One saved or edited record makes up to three small AI calls.
+export const RECORD_SUMMARY_RATE_LIMIT = 90;
 export const RECORD_SUMMARY_RATE_WINDOW_SECONDS = 60 * 60;
 export const RECORDS_SEARCH_PURPOSE = 'records.search';
 export const RECORDS_MAINTENANCE_EVENT = 'maintenance_reminder';
diff --git a/projects/sanad/product/src/modules/safety/service.ts b/projects/sanad/product/src/modules/safety/service.ts
index 2a0b747..11fa613 100644
--- a/projects/sanad/product/src/modules/safety/service.ts
+++ b/projects/sanad/product/src/modules/safety/service.ts
@@ -17,7 +17,7 @@ import { RISK_LEVELS } from '@/lib/trust';
 import { aiStatus, createAi, getAi, type Ai } from '@/server/ai';
 import { buildSharedSystemPrompt } from '@/server/ai/prompts';
 import { logEvent } from '@/server/log';
-import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
+import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
 import { getRegionPack } from '@/modules/regions/packs';
 import {
   SAFETY_RULES,
@@ -84,8 +84,10 @@ export type SafetyServiceOptions = {
 };
 
 const RISK_EVENT_TYPE = 'risk_assessed';
-const SAFETY_ASSESS_RATE_LIMIT = 30;
-const SAFETY_ASSESS_RATE_WINDOW_SECONDS = 60 * 60;
+// Safety information is never refused: over this limit the fixed rules answer
+// alone, exactly as they do when the AI is not available.
+export const SAFETY_ASSESS_RATE_LIMIT = 60;
+export const SAFETY_ASSESS_RATE_WINDOW_SECONDS = 60 * 60;
 
 export function getSafetyAssessRateLimitKey(userId: string): string {
   return getUserRateLimitKey('safety-assess', userId);
@@ -787,15 +789,24 @@ export async function assessRisk(
     }
   }
 
-  if (ai) {
-    if (project.userId) {
-      await enforceRateLimit(
-        getSafetyAssessRateLimitKey(project.userId),
-        SAFETY_ASSESS_RATE_LIMIT,
-        SAFETY_ASSESS_RATE_WINDOW_SECONDS,
-        { db },
-      );
+  if (ai && project.userId) {
+    const { allowed } = await rateLimit(
+      getSafetyAssessRateLimitKey(project.userId),
+      SAFETY_ASSESS_RATE_LIMIT,
+      SAFETY_ASSESS_RATE_WINDOW_SECONDS,
+      { db },
+    );
+    if (!allowed) {
+      ai = null;
+      aiAvailable = false;
+      logEvent('info', 'safety.assess_rules_only', {
+        projectId: project.id,
+        reason: 'rate_limited',
+      });
     }
+  }
+
+  if (ai) {
````

Cut off after 3000 of 5339 lines. See the rest with: git show 7a87f1b
