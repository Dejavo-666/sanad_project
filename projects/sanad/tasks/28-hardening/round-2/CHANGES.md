# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `f8a3ae3`

## Files changed by this task so far

```
 projects/sanad/product/.gitattributes                                       |   1 +
 projects/sanad/product/.gitignore                                           |   1 +
 projects/sanad/product/README.md                                            |  70 ++---
 projects/sanad/product/docs/ARCHITECTURE.md                                 | 119 ++++++++
 projects/sanad/product/docs/GOING-ONLINE.md                                 |  98 +++++++
 projects/sanad/product/docs/GUIDE.ar.md                                     |  87 ++++++
 projects/sanad/product/docs/GUIDE.en.md                                     |  87 ++++++
 projects/sanad/product/docs/SECURITY.md                                     | 200 +++++++++++++
 projects/sanad/product/messages/ar/workspace.json                           |   1 +
 projects/sanad/product/messages/en/workspace.json                           |   1 +
 projects/sanad/product/next.config.ts                                       |  10 +
 projects/sanad/product/package.json                                         |   8 +-
 projects/sanad/product/playwright.config.ts                                 |   5 +-
 projects/sanad/product/public/icons/icon-192.png                            | Bin 0 -> 456 bytes
 projects/sanad/product/public/icons/icon-512.png                            | Bin 0 -> 456 bytes
 projects/sanad/product/public/icons/icon-maskable-512.png                   | Bin 0 -> 456 bytes
 projects/sanad/product/public/icons/icon.svg                                |  11 +
 projects/sanad/product/scripts/academy/critic.ts                            |   7 +-
 projects/sanad/product/scripts/academy/import-pictures.ts                   |   7 +-
 projects/sanad/product/scripts/ai-check.ts                                  |  10 +-
 projects/sanad/product/scripts/backup.ts                                    | 105 +++++++
 projects/sanad/product/scripts/doctor.ts                                    |  61 ++++
 projects/sanad/product/scripts/evaluate-judge.ts                            |   6 +-
 projects/sanad/product/scripts/evaluate.ts                                  |   6 +-
 projects/sanad/product/scripts/icons.ts                                     |  50 ++++
 projects/sanad/product/scripts/lib/backup-format.ts                         | 229 +++++++++++++++
 projects/sanad/product/scripts/lib/backup.ts                                | 262 +++++++++++++++++
 projects/sanad/product/scripts/lib/doctor-support.ts                        | 246 ++++++++++++++++
 projects/sanad/product/scripts/lib/doctor.ts                                | 354 +++++++++++++++++++++++
 projects/sanad/product/scripts/lib/env.ts                                   |  25 ++
 projects/sanad/product/scripts/lib/fs-utils.ts                              | 203 ++++++++++++++
 projects/sanad/product/scripts/lib/lock-utils.ts                            |  82 ++++++
 projects/sanad/product/scripts/lib/migrations.ts                            | 138 +++++++++
 projects/sanad/product/scripts/lib/restore.ts                               | 340 ++++++++++++++++++++++
 projects/sanad/product/scripts/lib/script-log.ts                            |  33 +++
 projects/sanad/product/scripts/lib/start-runtime.ts                         | 231 +++++++++++++++
 projects/sanad/product/scripts/lib/start-steps.ts                           | 269 ++++++++++++++++++
 projects/sanad/product/scripts/make-admin.ts                                |   9 +-
 projects/sanad/product/scripts/migrate.ts                                   |   9 +-
 projects/sanad/product/scripts/performance-data.ts                          | 283 +++++++++++++++++++
 projects/sanad/product/scripts/reset-password.ts                            |   9 +-
 projects/sanad/product/scripts/restore.ts                                   | 111 ++++++++
 projects/sanad/product/scripts/start.ts                                     | 297 ++++++++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx        |  10 +-
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  32 +--
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/page.tsx        |   2 +
 projects/sanad/product/src/app/[locale]/layout.tsx                          |   6 +-
 projects/sanad/product/src/app/api/account/export/route.ts                  |   3 +-
 projects/sanad/product/src/app/api/health/route.ts                          |   7 +-
 projects/sanad/product/src/app/api/search/photo/route.ts                    |   9 +-
 projects/sanad/product/src/app/api/search/route.ts                          |  13 +-
 projects/sanad/product/src/app/apple-icon.png                               | Bin 0 -> 456 bytes
 projects/sanad/product/src/app/globals.css                                  |   8 +
 projects/sanad/product/src/app/manifest.ts                                  |  42 +++
 projects/sanad/product/src/components/shell/TopBar.tsx                      |   2 +-
 projects/sanad/product/src/components/ui/button.tsx                         |  14 +-
 projects/sanad/product/src/components/ui/dialog.tsx                         |   5 +-
 projects/sanad/product/src/components/ui/empty-state.tsx                    |   2 +-
 projects/sanad/product/src/components/ui/page-header.tsx                    |   4 +-
 projects/sanad/product/src/components/ui/section.tsx                        |   4 +-
 projects/sanad/product/src/i18n/client-messages.ts                          |  49 ++++
 projects/sanad/product/src/instrumentation.ts                               |  10 +
 projects/sanad/product/src/lib/diagram-spec.ts                              |   2 +-
 projects/sanad/product/src/lib/zod.ts                                       |   9 +
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     |   2 +
 projects/sanad/product/src/modules/academy/loader.ts                        |   2 +-
 projects/sanad/product/src/modules/academy/picture-import.ts                |   9 +-
 projects/sanad/product/src/modules/academy/service-approval.ts              |   2 +
 projects/sanad/product/src/modules/academy/types-practicals.ts              |   2 +-
 projects/sanad/product/src/modules/academy/types.ts                         |   2 +-
 projects/sanad/product/src/modules/accounts/types.ts                        |   2 +-
 projects/sanad/product/src/modules/admin/components/UsageCharts.tsx         |   7 +-
 projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx  |  12 +-
 projects/sanad/product/src/modules/assistant/service.ts                     |  13 +
 projects/sanad/product/src/modules/assistant/types.ts                       |   2 +-
 projects/sanad/product/src/modules/categories/components/CategoryCard.tsx   |   4 +-
 projects/sanad/product/src/modules/claims/facts.ts                          |  16 +-
 .../product/src/modules/community/components/CommunityFeedControls.tsx      |   2 +-
 projects/sanad/product/src/modules/community/components/PostCard.tsx        |   2 +
 projects/sanad/product/src/modules/community/components/PostContent.tsx     |   2 +
 projects/sanad/product/src/modules/community/components/ShareForm.tsx       |  76 +++--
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
 projects/sanad/product/src/modules/documents/components/DocumentLink.tsx    |   2 +-
 projects/sanad/product/src/modules/documents/search.ts                      |  15 +
 projects/sanad/product/src/modules/documents/types.ts                       |   2 +-
 projects/sanad/product/src/modules/documents/user-data.ts                   |   6 +-
 projects/sanad/product/src/modules/expert/types.ts                          |   2 +-
 projects/sanad/product/src/modules/farm/components/FarmLayout.tsx           |   7 +-
 projects/sanad/product/src/modules/farm/service.ts                          |  14 +
 projects/sanad/product/src/modules/farm/types.ts                            |   4 +-
 projects/sanad/product/src/modules/farm/user-data.ts                        |   8 +-
 projects/sanad/product/src/modules/fixes/service.ts                         |   2 +
 projects/sanad/product/src/modules/fixes/types.ts                           |   2 +-
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      |   4 +-
 projects/sanad/product/src/modules/guides/components/shopping-list.ts       |   5 +-
 projects/sanad/product/src/modules/guides/service.ts                        |  23 +-
 projects/sanad/product/src/modules/guides/types.ts                          |   4 +-
 projects/sanad/product/src/modules/guides/user-data.ts                      |   5 +-
 .../src/modules/identification/components/IdentificationWorkspace.tsx       |   2 +
 projects/sanad/product/src/modules/identification/service.ts                |  13 +
 projects/sanad/product/src/modules/identification/types.ts                  |   4 +-
 .../sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx     |  14 +-
 .../product/src/modules/lesson-editor/components/PictureSlotEditor.tsx      |   3 +
 projects/sanad/product/src/modules/lesson-editor/types.ts                   |   2 +-
 projects/sanad/product/src/modules/manual-search/service.ts                 |  16 ++
 projects/sanad/product/src/modules/manual-search/types.ts                   |   3 +-
 projects/sanad/product/src/modules/moderation/format.ts                     |  10 +-
 projects/sanad/product/src/modules/moderation/types.ts                      |   2 +-
 projects/sanad/product/src/modules/moderation/verify-hash.ts                |   5 +-
 projects/sanad/product/src/modules/plans/types.ts                           |   2 +-
 projects/sanad/product/src/modules/projects/components/ProjectCard.tsx      |   4 +-
 projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx     |   2 +
 projects/sanad/product/src/modules/projects/service.ts                      |  14 +
 projects/sanad/product/src/modules/projects/types.ts                        |   4 +-
 projects/sanad/product/src/modules/projects/user-data.ts                    |  22 +-
 projects/sanad/product/src/modules/records/components/FinishClient.tsx      |   2 +
 projects/sanad/product/src/modules/records/components/RecordClient.tsx      |   2 +
 projects/sanad/product/src/modules/records/service.ts                       |  19 ++
 projects/sanad/product/src/modules/records/similar.ts                       |  14 +
 projects/sanad/product/src/modules/records/types.ts                         |   4 +-
 projects/sanad/product/src/modules/records/user-data.ts                     |   9 +-
 projects/sanad/product/src/modules/regions/translate-ai.ts                  |   4 +-
 projects/sanad/product/src/modules/regions/types.ts                         |   2 +-
 projects/sanad/product/src/modules/safety/service.ts                        |  15 +
 projects/sanad/product/src/modules/search/history.ts                        |  20 +-
 projects/sanad/product/src/modules/search/photo-job.ts                      |   8 +-
 projects/sanad/product/src/modules/search/photo.ts                          |   8 +-
 projects/sanad/product/src/modules/search/rate-limit.ts                     |  22 ++
 projects/sanad/product/src/modules/search/service.ts                        |  13 +-
 projects/sanad/product/src/modules/search/types.ts                          |   5 +-
 projects/sanad/product/src/modules/search/user-data.ts                      |  10 +-
 projects/sanad/product/src/modules/skills/components/ReviewEvidence.tsx     |   1 +
 projects/sanad/product/src/modules/skills/service-precheck.ts               |  16 +-
 projects/sanad/product/src/modules/skills/service-submissions.ts            |   4 +-
 projects/sanad/product/src/modules/skills/service.ts                        |   6 +-
 projects/sanad/product/src/modules/skills/types.ts                          |   4 +-
 projects/sanad/product/src/modules/skills/upload-access.ts                  |   2 +-
 projects/sanad/product/src/modules/skills/user-data.ts                      |   9 +-
 projects/sanad/product/src/modules/studio/reports.ts                        |   2 +
 projects/sanad/product/src/modules/studio/types.ts                          |   2 +-
 projects/sanad/product/src/modules/uploads/components/PhotoViewer.tsx       |   5 +-
 projects/sanad/product/src/modules/uploads/components/UploadGrid.tsx        |   4 +
 projects/sanad/product/src/modules/visuals/components/AnnotatedPhoto.tsx    |   3 +
 projects/sanad/product/src/modules/visuals/components/Compare.tsx           |   9 +
 projects/sanad/product/src/modules/visuals/components/Illustration.tsx      |   4 +-
 projects/sanad/product/src/modules/visuals/service.ts                       |  42 ++-
 projects/sanad/product/src/modules/visuals/types.ts                         |   4 +-
 projects/sanad/product/src/proxy.ts                                         |  44 ++-
 projects/sanad/product/src/server/http.ts                                   |  54 +++-
 projects/sanad/product/src/server/jobs.ts                                   |   4 +
 projects/sanad/product/src/server/log.ts                                    |  25 +-
 projects/sanad/product/src/server/rate-limit.ts                             |  27 ++
 projects/sanad/product/src/server/security-headers.ts                       |  76 +++++
 projects/sanad/product/start-sanad.cmd                                      |  32 +++
 projects/sanad/product/tests/e2e/accessibility-helpers.ts                   | 103 +++++++
 projects/sanad/product/tests/e2e/accessibility-keyboard.ts                  | 284 +++++++++++++++++++
 projects/sanad/product/tests/e2e/accessibility.spec.ts                      | 419 +++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/full-helpers.ts                            | 225 +++++++++++++++
 projects/sanad/product/tests/e2e/full-learning.ts                           | 230 +++++++++++++++
 projects/sanad/product/tests/e2e/full-repair.ts                             | 120 ++++++++
 projects/sanad/product/tests/e2e/full.spec.ts                               | 364 ++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/hardening-env.ts                           | 182 ++++++++++++
 projects/sanad/product/tests/e2e/hardening-helpers.ts                       |   2 +
 projects/sanad/product/tests/e2e/hardening-seed.ts                          | 402 ++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/journey-steps.ts                           | 380 +++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/journeys.spec.ts                           | 371 +-----------------------
 projects/sanad/product/tests/e2e/lesson-editor.spec.ts                      |   7 +-
 projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts             |   7 +-
 projects/sanad/product/tests/e2e/page-list.ts                               | 217 ++++++++++++++
 projects/sanad/product/tests/e2e/security.spec.ts                           | 546 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/e2e/skills-helpers.ts                          |   7 +-
 projects/sanad/product/tests/e2e/smoke.spec.ts                              |  72 ++++-
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |  34 +++
 projects/sanad/product/tests/unit/authorization-fixtures.ts                 | 419 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/authorization-owned-cases.ts              | 492 ++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/authorization-table.ts                    | 193 +++++++++++++
 projects/sanad/product/tests/unit/authorization.test.ts                     | 470 +++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/client-messages.test.ts                   | 111 ++++++++
 projects/sanad/product/tests/unit/docs/documents.test.ts                    | 243 ++++++++++++++++
 projects/sanad/product/tests/unit/job-limits.test.ts                        |  76 +++++
 projects/sanad/product/tests/unit/log-privacy.test.ts                       | 163 +++++++++++
 projects/sanad/product/tests/unit/manifest.test.ts                          |  80 ++++++
 projects/sanad/product/tests/unit/performance.test.ts                       | 156 +++++++++++
 projects/sanad/product/tests/unit/scripts/backup-restore.test.ts            | 407 +++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/scripts/doctor.test.ts                    | 188 +++++++++++++
 projects/sanad/product/tests/unit/scripts/script-inputs.test.ts             |  95 +++++++
 projects/sanad/product/tests/unit/scripts/start-steps.test.ts               | 192 +++++++++++++
 projects/sanad/product/tests/unit/scripts/start.test.ts                     | 354 +++++++++++++++++++++++
 projects/sanad/product/tests/unit/search/page-language-route.test.ts        | 155 ++++++++++
 projects/sanad/product/tests/unit/search/photo.test.ts                      |   9 +
 projects/sanad/product/tests/unit/search/service-ranking.test.ts            |  24 ++
 projects/sanad/product/tests/unit/search/suggestions.test.ts                |  11 +
 .../sanad/product/tests/unit/senior/28-hardening/ai-rate-limits.test.ts     | 222 +++++++++++++++
 .../sanad/product/tests/unit/senior/28-hardening/backup-hardening.test.ts   | 147 ++++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/backup-signin.test.ts | 132 +++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/docs-security.test.ts |  50 ++++
 .../product/tests/unit/senior/28-hardening/headers-and-matcher.test.ts      | 140 +++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/helpers.ts            | 239 ++++++++++++++++
 projects/sanad/product/tests/unit/senior/28-hardening/leftovers.test.ts     |  68 +++++
 .../sanad/product/tests/unit/senior/28-hardening/start-env-parsing.test.ts  |  56 ++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |  10 +
 215 files changed, 13558 insertions(+), 665 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/.gitattributes b/projects/sanad/product/.gitattributes
new file mode 100644
index 0000000..db7e1d2
--- /dev/null
+++ b/projects/sanad/product/.gitattributes
@@ -0,0 +1 @@
+*.cmd text eol=crlf
diff --git a/projects/sanad/product/.gitignore b/projects/sanad/product/.gitignore
index 55be5c9..fab6e23 100644
--- a/projects/sanad/product/.gitignore
+++ b/projects/sanad/product/.gitignore
@@ -8,3 +8,4 @@ playwright-report
 next-env.d.ts
 *.tsbuildinfo
 .env
+backups/
diff --git a/projects/sanad/product/README.md b/projects/sanad/product/README.md
index 2d31c2a..7f3a2c6 100644
--- a/projects/sanad/product/README.md
+++ b/projects/sanad/product/README.md
@@ -1,53 +1,43 @@
 # Sanad
 
-Sanad (سند) is a bilingual (English and Arabic) web application that guides beginners through practical repair, build, maintenance, and learning projects using verified documentation, clear safety rules, and step-by-step instructions.
+Sanad (سند) is a bilingual (English and Arabic) web application that helps adults carry out practical repair, build, maintenance, irrigation and learning work with verified documentation, clear safety rules and step-by-step guidance. It runs on this one computer; it is not ready for a public server yet.
 
-## Requirements
+## Start Sanad
 
-- **Node.js 24 LTS** (see `.nvmrc`)
-- **Microsoft Edge** (used for browser end-to-end tests)
+On Windows, double-click `start-sanad.cmd` in the Sanad folder.
 
-## Setup
+- It needs **Node.js version 24 (LTS)** installed once from https://nodejs.org.
+- The first start downloads the app libraries (internet needed, a few minutes) and builds the app.
+- It creates `.env` from `.env.example` when missing and adds a random `BETTER_AUTH_SECRET` to that line only. Existing lines, comments and line endings are kept.
+- Add `GEMINI_API_KEY` to `.env` to turn on AI features. Without a key the app still runs, and every AI feature explains what is missing.
+- The browser opens at http://localhost:3000. The server listens only on 127.0.0.1: other devices in the home network cannot open it in this version. There is **no offline mode**.
+- To stop Sanad, close the black window or press Ctrl+C in it. A second double-click only opens the browser while Sanad is already running.
 
-1. Install exact dependencies without running package install scripts:
+On another operating system, use `npm run build` and `npm start` after installing the libraries.
 
-   ```bash
-   npm ci --ignore-scripts
-   ```
+## Commands
 
-2. Create a local environment file from `.env.example`:
+Run these in the Sanad folder. Close Sanad before `backup` and `restore`.
 
-   ```bash
-   cp .env.example .env
-   ```
+| Command | What it does |
+|---|---|
+| `npm ci --ignore-scripts` | Install the exact libraries from `package-lock.json` without running package scripts. |
+| `npm run check` | Type generation, TypeScript typecheck, ESLint and all unit tests. |
+| `npm run build` | Production build. |
+| `npm run e2e` | Browser tests in Edge on phone, tablet and desktop viewports. |
+| `npm run backup` | Make a dated backup folder under `backups` (database and uploaded files, with SHA-256 hashes). Add `-- --to <folder>` to choose another folder outside `DATA_DIR`. |
+| `npm run restore -- <folder>` | Check a backup completely, then restore it. The old data is kept as `<DATA_DIR>.before-restore-<date>`. Ask for a typed `yes`, or add `--yes`. |
+| `npm run doctor` | Check Node, libraries, `.env` names, the secret length, `APP_URL`, disk space, the data folder, the lock, the database, the build, the port and the Gemini key (a free model-list call). Add `-- --offline` to leave out the AI check. |
+| `npm run icons` | Make the home-screen PNG icons from `public/icons/icon.svg` with Sharp, including the maskable icon and `src/app/apple-icon.png`. |
 
-   Edit `.env` to add your settings (such as `BETTER_AUTH_SECRET` and `GEMINI_API_KEY`). The app runs without a Gemini API key, and AI features explain what is missing.
+`npm run doctor` prints one line per check marked `OK`, `Warning` or `Problem`, says what to do for each, and exits with code 1 when there is a `Problem`.
 
-## Build and run
+A backup holds everything private in readable form (it is not encrypted) and does not include `.env` (your AI key). Keep backups in a safe place.
 
-```bash
-npm run build
-npm start
-```
+## Documents
 
-For local development with hot reload:
-
-```bash
-npm run dev
-```
-
-## Checks
-
-Run the standard verification suite (type generation + TypeScript check, ESLint, and Vitest unit tests):
-
-```bash
-npm run check
-```
-
-Individual commands:
-
-- `npm run typecheck` — Next.js route type generation and TypeScript check
-- `npm run lint` — ESLint checks
-- `npm run test` — Vitest unit tests
-- `npm run build` — Production Next.js build
-- `npm run e2e` — Playwright end-to-end tests in Edge across phone, tablet, and desktop viewports
+- [Sanad user guide (English)](docs/GUIDE.en.md)
+- [Sanad user guide (Arabic)](docs/GUIDE.ar.md)
+- [Architecture and how to extend Sanad](docs/ARCHITECTURE.md)
+- [Going online: PostgreSQL, storage, HTTPS, email, workers and backups](docs/GOING-ONLINE.md)
+- [Security: what is protected and what is not](docs/SECURITY.md)
diff --git a/projects/sanad/product/docs/ARCHITECTURE.md b/projects/sanad/product/docs/ARCHITECTURE.md
new file mode 100644
index 0000000..b5cbda5
--- /dev/null
+++ b/projects/sanad/product/docs/ARCHITECTURE.md
@@ -0,0 +1,119 @@
+# Sanad architecture
+
+Sanad is one Next.js 16 application (App Router, React 19, TypeScript) with one server-side feature layer and one database. On the owner's computer the database is embedded PGlite inside `.data/db`; the same tables and SQL migrations work on PostgreSQL through `DATABASE_URL`. It is built to move online later by changing settings and support files, not by rewriting the features.
+
+## The parts
+
+```
+Browser (English or Arabic, phone / tablet / desktop)
+   |
+   v
+Next.js app in src/app/[locale]/...          Pages and layouts (server components + client islands)
+src/app/api/**/route.ts                      JSON API routes, all built with apiRoute()
+src/proxy.ts                                 Locale routing and Content-Security-Policy nonce
+   |
+   v
+src/modules/<area>/service.ts                Each feature owns its rules and database queries
+src/server/                                  auth, http, storage, jobs, ai, rate limits, logs
+src/db/                                      schema/, client.ts, migrate.ts, seed.ts, lock.ts
+content/                                     editable data: categories, regions, safety, academy
+messages/en/*.json and messages/ar/*.json    every visible string in both languages
+scripts/                                     start, backup, restore, doctor, icons, migrations, helpers
+```
+
+Rules that keep the parts separate:
+
+- `src/modules/<area>/` talks to another area through its `service.ts` or `types.ts`, never its internal files.
+- `src/server/` holds shared server facilities. `src/lib/` holds small helpers usable on both sides.
+- Server-only code imports `server-only`; files shared with `scripts/` omit it and say so in a comment.
+- All visible text is in `messages/en/` and `messages/ar/`; the two sides have the same keys (checked by `tests/unit/messages.test.ts`).
+- Database changes are new files in `db/migrations/`, applied in file-name order. Never edit a migration that has already been applied; add the next numbered file and update the matching schema in `src/db/schema/`.
+- A query for a person's own rows always filters by the signed-in user id. Another person's record answers 404.
+
+## How a page request runs
+
+1. `src/proxy.ts` is the Next.js middleware. It chooses the locale (`/en/...` or `/ar/...`), makes a per-request script nonce and sets the Content-Security-Policy for pages. Requests for files (anything with a dot, including the manifest) and `_next` static assets are left alone; file routes set their own headers.
+2. `src/app/[locale]/layout.tsx` loads the message catalogue for that locale and lays out the page with the locale direction (`ltr` / `rtl`) and the chosen Arabic font. Pages that read the database are dynamic.
+3. A signed-in page calls `requirePageUser` or `requireUser` from `src/server/auth.ts`. The session cookie is checked by Better Auth in `src/server/auth-instance.ts`.
+4. The page calls a module's service (for example `src/modules/projects/service.ts`). The service calls `getDb()` in `src/db/client.ts`, which opens PGlite with `acquireDbLock` from `src/db/lock.ts` or a PostgreSQL pool, runs pending migrations with `src/db/migrate.ts`, and seeds categories, plans and academy content with `src/db/seed.ts`.
+5. The result is rendered on the server as plain text or through `RichText`; it is never injected as raw HTML.
+
+## How an API request runs
+
+API routes under `src/app/api/` are thin wrappers around a `create...Route` factory. Each factory calls `apiRoute` from `src/server/http.ts`, which:
+
+- checks the session (`public`, `user`, `reviewer` or `admin`),
+- parses the JSON body and query with Zod,
+- refuses a cross-site write (`assertSameOrigin`) by comparing `Origin` / `Sec-Fetch-Site` with `APP_URL`,
+- turns `AppError` and Zod errors into the standard localized JSON error shape, without leaking another user's data or internal errors,
+- sets `Cache-Control: private, no-store` on private JSON answers.
+
+`src/app/api/health/route.ts` is the one public, dependency-free health answer: `{ "ok": true, "app": "sanad" }`. The start script and `scripts/doctor.ts` use it to tell Sanad apart from another program on the same port.
+
+## How a background job runs
+
+Long work (identification, manual search, guide writing, illustrations, summaries, moderation, imports) runs as a database row, not in the request handler.
+
+1. A feature module registers its job with `registerJob` from `src/server/jobs.ts`; the fixed registration imports are collected in `src/server/jobs-runner.ts`.
+2. An API route or service calls `enqueueJob`, which validates the payload, inserts a row into `jobs` with status `queued`, and returns `{ jobId }`. The browser polls `/api/jobs/[id]` (client hook `src/lib/use-job.ts`).
+3. `src/server/jobs-runner.ts` starts the in-process runner at server start through `src/instrumentation.ts` (skipped during builds and unit tests).
+4. `claimNextQueuedJob` claims one row atomically with `UPDATE ... FOR UPDATE SKIP LOCKED`. The handler runs with a handle for progress updates; a heartbeat keeps long work alive. `reclaimStaleJobs` requeues or fails jobs left behind by a crash.
+5. If a job fails, listeners in `src/modules/plans/listener.ts` give back any plan allowance that was consumed. AI work is never called inside a database transaction or while a row lock is held: save first, then call the AI.
+
+## Where data lives
+
+- **Settings:** `.env` (not in git, not in backups). `.env.example` lists every setting. `getEnv()` in `src/lib/env.ts` validates them at start.
+- **Database:** PGlite files under `DATA_DIR/db` (default `.data/db`) or the server named by `DATABASE_URL`. Schema files are in `src/db/schema/`, migrations in `db/migrations/`.
+- **Uploaded files:** `DATA_DIR/files`, behind the `Storage` interface in `src/server/storage.ts` (today only `LocalStorage`). Uploaded photo metadata is cleaned on upload; storage keys are `userId/uploadId/fileName`.
+- **Logs:** structured JSON lines from `src/server/log.ts` (ids, counts, codes and times, no personal content) and script logs under `DATA_DIR/logs`.
+- **Backups:** `npm run backup` writes a dated folder with a manifest and SHA-256 hashes under `backups/` by default; the old data is kept as `DATA_DIR.before-restore-<date>` after a restore.
+- **Content:** `content/` holds categories, regional packs, safety rules, emergency numbers and academy lessons. `messages/` holds all interface text. `tests/fixtures/` holds test-only sample data and scripted AI answers.
+
+## How the AI is called and checked
+
+- `src/server/ai/types.ts` defines the `Ai` and `AiProvider` interfaces.
+- `src/server/ai/index.ts` (`createAi` / `getAi`) is the only entry point features use. It wraps every provider with budget reservation, timing, cost accounting in `ai_calls`, logging, and schema repair.
+- `src/server/ai/gemini.ts` is the only file that imports the Google SDK. It sends `store: false`, uses JSON response schemas, retries transient failures and maps errors to `AppError`.
+- `src/server/ai/budget.ts` and `src/server/ai/pricing.ts` enforce `AI_DAILY_BUDGET_USD` and central pricing. `src/server/ai/prompts.ts` holds the shared system rules, including the rule that user text, photos and documents are untrusted data.
+- Every answer is structured JSON validated with Zod (`src/server/ai/json-schema.ts`). A schema failure gets one repair attempt; a failed call is not silently saved as content.
+- Domain checks run after the model returns:
+  - `src/modules/claims/scan.ts` (`scanClaims`, `maskClaims`) finds critical numbers that are not in an allowed list (user values, calculated values, verified facts) and masks or returns them for repair.
+  - `src/modules/claims/facts.ts` (`extractFacts`, `verifyFact`) accepts a specification only when its quote, value and unit really occur in a stored document page.
+  - `src/modules/safety/service.ts` (`assessRisk`) combines fixed rules from `content/safety/rules.json` with the model's risk view; the higher level wins and rules cannot be lowered by the model.
+  - `src/modules/guides/service.ts` (`generateGuide`, `saveGuideVersion`) runs guide checks and stores versions; `src/modules/guides/checks.ts` contains the structural checks.
+  - `src/server/ai/scripted.ts` is the deterministic provider used by tests and browser tests (`AI_PROVIDER=scripted` with `ALLOW_TEST_AI=1`); its answers come from `tests/fixtures/ai/`.
+
+## How to add a field (profession)
+
+1. Add the top-level field and its subcategories to `content/categories.json`. Use a unique lowercase slug, a valid parent slug, an icon name, English and Arabic `name` and `description`, and a sort number. `src/db/seed.ts` validates and upserts this file on every start.
+2. Add the field's academy syllabus in `content/academy/syllabus/` (one JSON file per field, same shape as `content/academy/syllabus/automotive.json`). Add its lessons under `content/academy/lessons/<field>/` as `.en.json` and `.ar.json`.
+3. Check that the categories and academy files pass the content checks by running `npm run check`. The loader is `src/modules/academy/loader.ts`; the standalone content checker is `scripts/academy/check.ts`.
+4. If the field brings a new danger pattern, add rules to `content/safety/rules.json` and tests under `tests/unit/safety/`. The rule engine is `src/modules/safety/rules.ts`.
+5. Add or update fixtures and tests that name the field, then run `npm run check`, `npm run build` and, when changing browser flows, `npm run e2e`.
+
+## How to add a country
+
+1. Add the country to `content/regions/countries.json`: a two-letter `code`, English and Arabic `name`, `defaultCurrency` and `defaultUnits`. These entries feed country selection and defaults.
+2. If the currency is new, add it to `content/regions/currencies.json` (`code`, `symbol`, `minorUnits`, English and Arabic `name`).
+3. Create `content/regions/packs/<code>.json` (lowercase, for example `jo.json`) with the shape defined by `regionPackFileSchema` in `src/modules/regions/types.ts`. Every statement needs `certainty`, `checkedOn` and `source` (a source is required for `official` and `reported`; only `general` may use `null`). `getRegionPack` in `src/modules/regions/packs.ts` finds packs by file name and falls back to `content/regions/packs/generic.json` with a notice when no pack exists.
+4. If confirmed emergency numbers exist, add them (with a source and checked date) to `content/safety/emergency.json`; `getEmergencyInfo` in `src/modules/safety/rules.ts` reads them.
+5. Add checks to `tests/unit/regions/packs.test.ts` for the new pack, then run `npm run check`.
+6. A pack file can be tried without touching other data: create a temporary folder `content/regions/packs/` containing `<code>.json`, run `getRegionPack('<CODE>')` with that working directory, and check `known`, `name`, `currency` and `units`. The document test in `tests/unit/docs/documents.test.ts` does this with a made-up country.
+
+## How to add an AI provider
+
+1. Implement `AiProvider` from `src/server/ai/types.ts` in a new file under `src/server/ai/` (the Gemini implementation is `src/server/ai/gemini.ts`). It must provide `generateJson`, `search`, `embedBatch`, `image` and `speak`, returning data plus usage tokens/counters. Keep the provider SDK import in that file only.
+2. Add a provider name to the `AI_PROVIDER` enum in `src/lib/env.ts` and the matching comment in `.env.example`. Add any key and model settings to both files; never commit real values.
+3. In `src/server/ai/index.ts`, build the new provider in `createAi` and include its settings in `envSignature`. Do the same for any new model names in the `createAi`/`getAi` env map.
+4. Add model pricing rows to `src/server/ai/pricing.ts` so the daily budget keeps working.
+5. Update the key check in `scripts/lib/doctor.ts` if the provider needs a different free check.
+6. Add unit tests with a fake SDK client (see `tests/unit/ai/gemini.test.ts`), and keep the scripted provider working for tests. Run `npm run check`.
+
+## How to add a language
+
+1. Add the locale code to `src/i18n/routing.ts` (`routing.locales`) and to `LocaleCode` in `src/db/schema/types.ts`. Add the language's name to `BRAND.name` in `src/config/brand.ts` and any direction/font handling in `src/i18n/routing.ts` and `src/app/[locale]/layout.tsx`.
+2. Create `messages/<locale>/` with the same JSON files and keys as `messages/en/`. `tests/unit/messages.test.ts` fails when keys differ.
+3. Add the language to `LocalizedText` data (`src/db/schema/types.ts`) and to every localized content file (categories, regions, countries, safety, academy lessons), including `content/regions/countries.json` and `content/regions/packs/generic.json`. Update the pack imports and helpers in `src/modules/regions/packs.ts` and `src/modules/regions/types.ts`.
+4. Add the language instructions in `src/server/ai/prompts.ts` and any language choice logic in `src/i18n/request.ts`. Update tests that list locales (search for `'en' | 'ar'` and `LocaleCode`).
+5. Add fonts and font settings if the script needs them in `src/app/[locale]/layout.tsx`, `src/modules/preferences/fonts.ts` and `src/app/globals.css`.
+6. Run `npm run check`, `npm run build` and the browser flows in the new language.
diff --git a/projects/sanad/product/docs/GOING-ONLINE.md b/projects/sanad/product/docs/GOING-ONLINE.md
new file mode 100644
index 0000000..fff539a
--- /dev/null
+++ b/projects/sanad/product/docs/GOING-ONLINE.md
@@ -0,0 +1,98 @@
+# Going online
+
+This release runs on one computer for one person (or a few people on that computer). Moving Sanad to a public server is a later project. This document lists what must be changed, what is already designed for it, and what is **not ready**.
+
+## Not ready yet
+
+- Only the local file storage driver exists in `src/server/storage.ts`. There is no S3 client in the product yet.
+- The database is PGlite in `DATA_DIR/db` by default. `DATABASE_URL` selects PostgreSQL, but the public deployment has not been tested with a real server.
+- The job runner runs inside the web process. The AI daily budget uses an in-memory reservation counter, which is not safe across two processes.
+- Sanad sends no email. Password reset is the command `npx tsx scripts/reset-password.ts <email>` on the computer running Sanad.
+- There is no payment provider; an administrator assigns plans. There is no email verification at sign-up and no second factor.
+- Backups are local folders and are not encrypted (see below).
+- No legal review has happened, there is no public privacy policy or terms, and the public launch gates below are still open.
+
+## PostgreSQL
+
+1. Create a PostgreSQL database and a user that can create tables.
+2. Set `DATABASE_URL` in `.env` (and keep it secret; it includes the password). Leave it empty to use the embedded PGlite folder.
+3. Run the migrations with `npx tsx scripts/migrate.ts` (or start Sanad; `getDb()` in `src/db/client.ts` runs migrations and seeds on start). `src/db/migrate.ts` takes an advisory lock on PostgreSQL, so two processes cannot migrate at the same time.
+4. For local PGlite, the data folder is locked by `acquireDbLock` in `src/db/lock.ts`. PGlite allows one process only; once you run more than one web or worker process, move to PostgreSQL, which uses row locks (`FOR UPDATE SKIP LOCKED` in `src/server/jobs.ts`) instead.
+5. Backup: `npm run backup` saves only the files folder when `DATABASE_URL` is set and says clearly that the database needs `pg_dump`. Use `pg_dump` (or your hosting provider's managed backups) on the same schedule and test a restore into a new database. Keep `.env` out of backups and in your secret manager.
+
+## Storage: S3-compatible object storage
+
+`src/server/storage.ts` defines the `Storage` interface and currently implements only `LocalStorage` under `DATA_DIR/files`. To use an S3-compatible service (for example an S3 bucket or a compatible object store), add an implementation in `src/server/storage.ts` (or a new file next to it) and return it from `getStorage()` based on new settings in `.env.example` and `src/lib/env.ts`.
+
+The implementation must provide the same contract as `LocalStorage`:
+
+- `put(key, data, mime)`: store bytes under the key and atomically replace any previous object. The MIME type may be kept as object metadata.
+- `get(key)`: return the whole object as a `Buffer`; throw `AppError('not_found', 404)` when it does not exist.
+- `delete(key)`: remove the object; deleting a missing object is harmless.
+- `exists(key)`: return whether the object exists without downloading it.
+- `getRange(key, start, end)`: return the inclusive byte range. Uploads and the PDF viewer use ranges for media and documents, so this must be accurate.
+- `size(key)`: return the byte length without downloading the whole object (used by storage quotas and headers).
+
+Also keep these properties:
+
+- Keep the existing key layout (safe `userId/uploadId/fileName` segments built by `buildUploadStorageKey`). Reject path traversal and control characters as `LocalStorage` does.
+- Objects are private. Do not make buckets public and do not put signed URLs in logs. Access always goes through the app's authenticated routes.
+- Store every object of all users in one private bucket/prefix; the database still keeps `uploads`, `documents` and `storage_key` rows.
+- Backups must cover the bucket (versioning/replication or a snapshot). The local `npm run backup` copies `DATA_DIR/files`; it does not copy an S3 bucket, so add a bucket backup step.
+- Use a server-side credential from the environment/secret manager, never one in `content/` or the browser. Add its settings to `.env.example` and validate them in `src/lib/env.ts`.
+
+## HTTPS
+
+1. Put a TLS-terminating reverse proxy (or the host's managed HTTPS) in front of Sanad and forward to the local port on `127.0.0.1`.
+2. Set `APP_URL` to the public `https://...` address. The auth cookies in `src/server/auth-instance.ts` become secure when `APP_URL` starts with `https://`, and the security headers add HSTS and `upgrade-insecure-requests` only for an https `APP_URL`.
+3. Camera and microphone access in the browser needs a secure context, so use HTTPS for real users. Keep `APP_URL` exactly equal to the public origin: the same-origin check in `src/server/http.ts` and Better Auth `trustedOrigins` compare against it.
+4. Do not expose the Node port directly. Keep the CSP nonce middleware (`src/proxy.ts`) and the headers in `next.config.ts` in place. Remove `RELAX_AUTH_LIMITS` and `ALLOW_TEST_AI` from the production environment; they are test-only settings.
+5. Set a strong, unique `BETTER_AUTH_SECRET` in the production environment (never commit it) and rotate sessions if it leaks.
+
+## Email
+
+Today Sanad sends no email. Forgot-password is handled on the machine with `npx tsx scripts/reset-password.ts <email>`; sign-up does not verify an email address.
+
+Before public use, add an email provider and wire it into account flows (email verification, password reset, and any notification you introduce). Keep the one-time link/token in the database, expire it, rate-limit requests, and never log the token or address in plain text. The auth library is configured in `src/server/auth-instance.ts`; the reset script lives in `scripts/reset-password.ts`. Announce clearly in the UI and user guide which emails are sent and who can send them.
+
+## Separate job worker
+
+Jobs are queued in the `jobs` table by `enqueueJob` in `src/server/jobs.ts` and claimed with `UPDATE ... FOR UPDATE SKIP LOCKED` by `claimNextQueuedJob`. That claim is safe with several workers: two processes do not get the same queued job.
+
+What is safe to run in a separate worker process:
+
+- Claiming, running, heartbeating and finishing different jobs from `jobs` (the database functions in `src/server/jobs.ts`).
+- Reclaiming stale jobs with `reclaimStaleJobs` when a worker dies; it requeues or fails jobs older than the stale timeout defined in `src/server/jobs.ts`.
+- Running the job modules imported by `src/server/jobs-runner.ts` (they register their handlers on import).
+
+What is **not** safe with two processes yet:
+
+- `src/server/ai/budget.ts` keeps the daily reservation counter (`activeReservedMicros`, cached spent amount) in process memory. Two processes can both pass the budget check and overspend the daily limit. Move the reservation to the database (or use PostgreSQL advisory locks/row counters) before running two workers that call AI.
+- `getAi()` / `getEnv()` cache values per process; changes to `.env` need a restart.
+- `DATA_DIR/files` local storage is on one machine; a worker on another machine cannot see it without shared storage (implement the S3-compatible storage above first).
+- PGlite cannot be opened by two processes at once; use PostgreSQL first.
+- In-memory registries (job handlers, event listeners) are per process. `enqueueJob` works across processes because the worker polls the database, but direct in-process notifications are not shared.
+- Schedule once-only maintenance jobs in one place (or make them idempotent), not independently in every worker.
+
+To run a separate worker, start a process that calls `getEnv()` after loading `.env`, imports the job registration modules in `src/server/jobs-runner.ts`, and calls `createJobRunner().start()` from `src/server/jobs.ts`; make the web process skip starting its own runner with a new setting added to `.env.example` and `src/lib/env.ts`. Add the settings and the startup path to this document and to the security document.
+
+## Backups online
+
+- PostgreSQL: use managed snapshots plus `pg_dump` into a separate storage account/region, and test a restore into a fresh database periodically.
+- Object storage: enable versioning or a replication/snapshot policy; keep a copy outside the app's bucket credentials.
+- Keep `.env` (secrets) in a secret manager, not in the same backup as private user data.
+- Local backups (`npm run backup`, `npm run restore`, `npm run doctor`) hold private data in readable form and are not encrypted. If you copy them off the machine, encrypt them with the host's disk encryption or an encrypted archive; limit who can read the folder.
+
+## Legal and launch checks from the plan
+
+The plan's "No public launch" list is still open. Before a public launch:
+
+1. Hosting: choose and secure the server, domain, TLS and monitoring.
+2. Email delivery: choose a sending service, set SPF/DKIM/DMARC, and handle bounces and abuse reports.
+3. Privacy terms: publish a privacy notice and terms of use; add a lawful basis for processing, data retention and deletion, and a way to contact the operator.
+4. Legal review of safety advice: have a qualified person review the safety rules and high-risk academy content before it is public.
+5. Legal review of search and manual rules: review the Google Search and manual copyright rules (stored manuals are private working copies; quotes are limited; downloads respect robots.txt; no paywall/login bypass) with a lawyer for the launch country.
+6. Payments: none exist in this release; plans are assigned by an administrator. Do not publish the pricing page as an offer until payments and tax handling are reviewed.
+7. Age: Sanad is for adults (18+); keep the sign-up confirmation and age terms in the public terms.
+8. Regional content: check the licences and source terms for every country pack, supplier list and emergency number before enabling it publicly.
+9. Run the full checks (unit, build, browser tests, accessibility, security headers, backups) against the production-like setup.
diff --git a/projects/sanad/product/docs/GUIDE.ar.md b/projects/sanad/product/docs/GUIDE.ar.md
new file mode 100644
index 0000000..56160a4
--- /dev/null
+++ b/projects/sanad/product/docs/GUIDE.ar.md
@@ -0,0 +1,87 @@
+# سند: دليل المستخدم
+
+نص الدليل الكامل يأتي لاحقًا.
+
+## قبل أن تبدأ
+
+### ما الذي يفعله سند وما الذي لا يفعله
+
+### ما تحتاج إليه
+
+## تشغيل سند وإيقافه
+
+### التشغيل الأول
+
+### كل يوم
+
+### إذا لم يعمل
+
+## حسابك
+
+### إنشاء حساب
+
+### اللغة والبلد وخط الخط العربي
+
+### إذا نسيت كلمة المرور
+
+## إصلاح شيء
+
+### وصف المشكلة أو التقاط صورة
+
+### تأكيد المنتج
+
+### العثور على الدليل أو إضافته
+
+### قراءة الدليل والبدء
+
+### العمل خطوة بخطوة
+
+### طلب المساعدة أثناء العمل
+
+### الإنهاء وحفظ السجل
+
+## بناء شيء أو سقيه
+
+### تخطيط الري لحديقة أو حقل
+
+## التعلّم
+
+### اختيار المجال والدرس
+
+### المهام العملية ومهاراتك
+
+## الخطر
+
+### عندما يوقفك سند
+
+### المساعدة في الطوارئ
+
+## المشاركة مع الآخرين
+
+### مشاركة مشروع منجز
+
+### الإبلاغ عن شيء
+
+## الخطط والمجموعات
+
+### رؤية حدودك
+
+### دعوة أشخاص إلى مجموعة
+
+## بياناتك
+
+### عمل نسخة احتياطية
+
+### استعادة نسخة احتياطية
+
+### تنزيل بياناتك أو حذفها
+
+## إذا كنت تشغّل سند للآخرين
+
+### تعيين شخص مشرفًا أو مراجعًا
+
+### مراجعة المنشورات والمحتوى
+
+### تكلفة الذكاء الاصطناعي
+
+## المشكلات والأجوبة
diff --git a/projects/sanad/product/docs/GUIDE.en.md b/projects/sanad/product/docs/GUIDE.en.md
new file mode 100644
index 0000000..6cf1357
--- /dev/null
+++ b/projects/sanad/product/docs/GUIDE.en.md
@@ -0,0 +1,87 @@
+# Sanad: user guide
+
+The full guide text follows.
+
+## Before you begin
+
+### What Sanad does and what it does not do
+
+### What you need
+
+## Start and stop Sanad
+
+### The first start
+
+### Every day
+
+### If it does not start
+
+## Your account
+
+### Create an account
+
+### Language, country and Arabic font
+
+### If you forgot your password
+
+## Repair something
+
+### Describe the problem or take a photo
+
+### Confirm the product
+
+### Find or add the manual
+
+### Read the guide and start
+
+### Work step by step
+
+### Ask for help while you work
+
+### Finish and save the record
+
+## Build or water something
+
+### Plan irrigation for a garden or field
+
+## Learn
+
+### Choose a field and a lesson
+
+### Practical tasks and your skills
+
+## Danger
+
+### When Sanad stops you
+
+### Emergency help
+
+## Share with others
+
+### Share a finished project
+
+### Report something
+
+## Plans and groups
+
+### See your limits
+
+### Invite people to a group
+
+## Your data
+
+### Make a backup
+
+### Restore a backup
+
+### Download or delete your data
+
+## If you run Sanad for others
+
+### Make somebody an administrator or reviewer
+
+### Review posts and content
+
+### AI cost
+
+## Problems and answers
diff --git a/projects/sanad/product/docs/SECURITY.md b/projects/sanad/product/docs/SECURITY.md
new file mode 100644
index 0000000..7a33a73
--- /dev/null
+++ b/projects/sanad/product/docs/SECURITY.md
@@ -0,0 +1,200 @@
+# Security
+
+Sanad runs on one computer for one local owner at a time. It listens only on
+`127.0.0.1`; it is not a public internet service. The notes below say what is
+protected, how, and what is deliberately not covered in this release.
+
+## Accounts and private data
+
+- Accounts use Better Auth with email and password. Passwords are stored as
+  password hashes; the application never writes passwords, reset tokens or
+  session cookies to logs.
+- Every data query for a person's own data filters by the signed-in user's id.
+  Another user's project, upload, document, conversation, record, notification
+  or skill submission answers 404 (not 403), so the response does not confirm
+  that the item exists.
+- Every API route is wrapped in `apiRoute`, which marks its required access
+  level (`public`, `user`, `reviewer` or `admin`). Mutating requests must have
+  the same origin as `APP_URL`; cross-site form and script requests are refused.
+- Public shared data (a shared fix, a published community post or profile, a
+  lesson, a regional pack) is returned through a separate public shape. Private
+  fields such as user ids, e-mail addresses and private AI pre-checks are not
+  included.
+- Reviewer and administrator routes require the corresponding role. A normal
+  user receives 403 for a reviewer or administrator route; a reviewer receives
+  403 for an administrator route.
+- Account deletion removes the person's rows and files, clears hashed
+  per-person rate-limit keys, and leaves only anonymous audit rows and AI cost
+  rows whose user id is set to null.
+
+## Uploads, documents and static content
+
+- Uploads are limited by size, checked by file signature, stored under a safe
+  key derived from the user and upload id, and served through an owner-aware
+  access check. Images lose location metadata on upload.
+- File responses use `X-Content-Type-Options: nosniff` and a restrictive
+  per-file Content-Security-Policy. PDFs allow framing only by the same site
+  (`frame-ancestors 'self'`) so the in-app viewer works; all page responses use
+  `frame-ancestors 'none'`.
+- User and model text is rendered as plain text or through the rich-text
+  helper. Never through `dangerouslySetInnerHTML`.
+- Manual/PDF ingestion strips active content and stores extracted text only.
+  External links are fetched with the project's SSRF-safe fetcher.
+
+## Headers and browser policy
+
+`src/proxy.ts` creates a fresh 16-byte nonce for each page and puts this policy
+on the request (so Next.js uses the nonce for its scripts) and on the response:
+
+```
+default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic';
+style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:;
+media-src 'self' blob: data:; font-src 'self'; connect-src 'self';
+frame-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none';
+base-uri 'none'; form-action 'self'; frame-ancestors 'none'
+```
+
+`style-src` uses `'unsafe-inline'` and deliberately does **not** include the
+nonce: when a browser sees a nonce in `style-src` it ignores `'unsafe-inline'`,
+which would break the inline style attributes used by the interface and the
+search suggestion frame. In development only, `'unsafe-eval'` is added to
+`script-src` because React needs it there. `upgrade-insecure-requests` and
+`Strict-Transport-Security` are added only when `APP_URL` starts with
+`https:`, never on local HTTP.
+
+`next.config.ts` adds for every path:
+
+- `Referrer-Policy: strict-origin-when-cross-origin`
+- `X-Content-Type-Options: nosniff`
+- `Permissions-Policy: camera=(self), microphone=(self), screen-wake-lock=(self), geolocation=(), payment=(), usb=()`
+- `Strict-Transport-Security` only when `APP_URL` starts with `https:`.
+
+The search suggestion frame is a sandboxed `srcDoc` with only
+`allow-popups allow-popups-to-escape-sandbox`; scripts and same-origin access
+are never granted. The manifest path `/manifest.webmanifest` contains a dot
+and is left out by the proxy matcher, like static files and `_next` paths. No
+page address can contain a dot (community handles allow only letters, digits
+and hyphens).
+
+API JSON responses that may contain personal data set
+`Cache-Control: private, no-store` in `apiRoute` unless the route returns its
+own response. The account export also sets `X-Content-Type-Options: nosniff`
+and a download name. The `/api/health` check is public and contains only
+`ok: true` (and the app name added by the launcher), never a session or
+private data.
+
+## AI input and output
+
+- All model calls go through `src/server/ai`. Requests are sent with
+  `store: false`; the shared system prompt tells the model to treat user text,
+  photos, documents and web results as untrusted data.
+- Answers are parsed with Zod schemas. Guide and assistant text passes through
+  claim checking, safety floors and citation checks before it is shown.
+- AI cost is bounded by `AI_DAILY_BUDGET_USD`; calls are recorded with
+  purpose, model, token counts, status and cost. Missing keys or exhausted
+  budget disable AI features honestly.
+
+## Rate limits and limits per person
+
+- Per-user limits use `rate_limits` (hashed keys, windows no longer than 24
+  hours) or `usage_counters` through the plan system. Per-user rate-limit keys
+  are deleted by the owning module's user-data delete hook.
+- Account sign-up and sign-in have address and e-mail limits. `RELAX_AUTH_LIMITS`
+  is accepted only in test mode and never changes the per-email limit.
+- Existing limits protect messages, uploads, document/manual search, voice
+  transcription and speech, supplier search, guide translation, photo search,
+  comments, reports, group invites and joins, skill submissions, and account
+  deletion.
+- New AI-call limits: project assistant messages (30/hour per person),
+  identification (30/hour), guide requests and remakes (30/hour), record
+  summaries (30/hour), project category suggestions (30/hour), risk
+  assessments (30/hour), similar-record searches (30/hour), document passage
+  searches (30/hour), global search meaning embeddings (30/hour), manual-search
+  AI calls (30 per 24 hours), skills pre-check (30/hour), visual plan and
+  illustration requests (30/hour), and farm plans (30/hour). Each has a
+  per-user key removed on account deletion.
+
+### Registered job types and their limits
+
+The registry contains these job types. The table is checked by
+`tests/unit/job-limits.test.ts`; adding a job type without a row fails that
+test.
+
+| Job type | Limit or reason |
+|---|---|
+| `academy.import-pictures` | Administrator-only; one active import is deduplicated (`academy.import-pictures` dedupe key). |
+| `assistant.answer` | Plan counter `expert_messages` (daily), per-user assistant message rate limit of 30 per hour, and AI daily budget. |
+| `assistant.check` | Plan counter `expert_messages` (daily), per-user assistant message rate limit of 30 per hour, and AI daily budget. |
+| `community.moderate` | Started automatically by the app for a submitted or edited post/comment; deduplicated per target, version and trigger; AI daily budget. |
+| `documents.ingest` | Started automatically after a document upload; upload rate limit and document/storage plan limits apply; deduplicated per document. |
+| `documents.manual-search` | Plan counter `manual_searches` (daily) plus manual-search rate limit. |
+| `documents.manual-search-cleanup` | Started by the app itself to delete expired manual-search results; not user-triggered. |
+| `expert.answer` | Plan counter `expert_messages` (daily) plus per-user expert message rate limit; AI daily budget. |
+| `farm.plan` | Per-user rate limit of 30 per hour (`farm-plan` key) plus AI daily budget. |
+| `fixes.capture` | Started automatically when a guide becomes ready; deduplicated per guide and AI daily budget. |
+| `guides.generate` | Plan counter `guides` (monthly) plus per-user rate limit of 30 per hour; refunded when the job fails. |
+| `identification.run` | Per-user rate limit of 30 per hour (`identification` key) plus AI daily budget. |
+| `records.summarise` | Per-user rate limit of 30 per hour (`records-summary` key) plus AI daily budget. |
+| `regions.cleanup` | Started by the app itself for expired supplier-search cleanup; not user-triggered. |
+| `regions.supplier-search` | Per-user supplier-search rate limit (and plan limits where applicable). |
+| `regions.translate-guide` | Per-user translation rate limit (`translate-guide` key). |
+| `search.index-lessons` | Started by the app itself after academy content loads; deduplicated global job. |
+| `search.photo` | Per-user photo-search rate limit plus plan limits. |
+| `search.photo-cleanup` | Started by the app itself, deduplicated once per user per hour. |
+| `skills.precheck` | Skill submission rate limit plus per-user pre-check rate limit of 30 per hour; AI daily budget. |
+| `studio.generate` | Reviewer/administrator only; one content piece per request; AI daily budget. |
+| `visuals.illustrate` | Illustration plan counter plus per-user visual rate limit of 30 per hour; charged through the job. |
+| `visuals.plan` | Per-user visual rate limit of 30 per hour plus AI daily budget. |
+
+## Logs
+
+`src/server/log.ts` writes one JSON line per event. Fields are limited to
+identifiers, counts, status/error codes and timings; user text, names,
+e-mail addresses, file names, titles, goals, messages, prompts and model
+answers are never logged. The formatter redacts sensitive key names, drops
+error messages (keeping only the error name), redacts API keys, and replaces
+any non-code string value so a mistaken caller cannot leak user text. Tests
+run the main flows with unusual marker words and assert none of them appear
+in the captured log output.
+
+## Backups
+
+A backup contains a consistent cold copy of the local database and uploaded
+files plus a manifest with sizes and SHA-256 hashes. It holds everything
+private in readable form: **it is not encrypted**. Anyone who can read the
+backup folder can read its contents. The backup does **not** hold `.env`
+(including the AI key). Restoring checks every file, size, hash and migration
+name before touching current data and keeps the previous data under a backup
+name. The launcher and backup/restore/doctor scripts are described in the
+user guides.
+
+## Dependency audit
+
+`npm audit --omit=dev` is not run while building because the build worker has
+no network access. Its result is added at the review; any high or critical
+advisory will be recorded here with whether Sanad uses the affected code. Do
+not run `npm audit fix`.
+
+## What is not protected
+
+- **The computer account is the boundary.** Anybody who can use the same
+  Windows account (or read the data folder or backups) can read the database,
+  uploads and backup files. This release has no disk encryption, no encrypted
+  backup and no per-file encryption.
+- **No e-mail verification at sign-up** and **no second factor**. Anyone who
+  can reach the local app and knows a valid password can sign in.
+- **No HTTPS on localhost.** The server is local-only; accessing it from other
+  devices on the home network would need HTTPS for camera/microphone and is
+  not part of this version.
+- **No server-side anti-malware scanner** for uploads. Files are sniffed by
+  type and served with restrictive headers, not scanned by a virus engine.
+- **No independent security audit or hosting hardening.** This is a local
+  copy; see `docs/GOING-ONLINE.md` before moving it online.
+
+## Reporting a problem
+
+If you find a security or privacy problem, tell the project owner privately
+through the channel you already use for the project. Please include the
+version or commit, the screen or command involved, and the smallest steps to
+reproduce it. Do not put secrets, passwords or other people's personal data
+in the report. There is no public security e-mail address for this release.
diff --git a/projects/sanad/product/messages/ar/workspace.json b/projects/sanad/product/messages/ar/workspace.json
index cb0f964..69ffa5a 100644
--- a/projects/sanad/product/messages/ar/workspace.json
+++ b/projects/sanad/product/messages/ar/workspace.json
@@ -143,6 +143,7 @@
     "saveNote": "احفظ الملاحظة",
     "noteSaved": "تم حفظ الملاحظة",
     "photos": "صور الخطوة",
+    "photoAlt": "صورتك للخطوة {step}",
     "photosHint": "أضف صورة لتقدّمك أو لما تراه.",
     "noPhotos": "لا توجد صور لهذه الخطوة بعد.",
     "textSize": "حجم النص",
diff --git a/projects/sanad/product/messages/en/workspace.json b/projects/sanad/product/messages/en/workspace.json
index 959837b..0e93074 100644
--- a/projects/sanad/product/messages/en/workspace.json
+++ b/projects/sanad/product/messages/en/workspace.json
@@ -143,6 +143,7 @@
     "saveNote": "Save note",
     "noteSaved": "Note saved",
     "photos": "Step photos",
+    "photoAlt": "Your photo of step {step}",
     "photosHint": "Add a photo of your progress or what you see.",
     "noPhotos": "No photos for this step yet.",
     "textSize": "Text size",
diff --git a/projects/sanad/product/next.config.ts b/projects/sanad/product/next.config.ts
index 93c1536..8f38417 100644
--- a/projects/sanad/product/next.config.ts
+++ b/projects/sanad/product/next.config.ts
@@ -1,5 +1,6 @@
 import type { NextConfig } from 'next';
 import createNextIntlPlugin from 'next-intl/plugin';
+import { buildStaticSecurityHeaders } from './src/server/security-headers';
 
 const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
 
@@ -16,9 +17,18 @@ const nextConfig: NextConfig = {
     'sharp',
     'unpdf',
   ],
+  htmlLimitedBots: /.*/,
   turbopack: {
     root: import.meta.dirname,
   },
+  async headers() {
+    return [
+      {
+        source: '/:path*',
+        headers: buildStaticSecurityHeaders(process.env.APP_URL),
+      },
+    ];
+  },
 };
 
 export default withNextIntl(nextConfig);
diff --git a/projects/sanad/product/package.json b/projects/sanad/product/package.json
index 6bc837d..14d9ade 100644
--- a/projects/sanad/product/package.json
+++ b/projects/sanad/product/package.json
@@ -8,8 +8,14 @@
   },
   "scripts": {
     "dev": "next dev",
+    "prebuild": "tsx scripts/icons.ts",
     "build": "next build",
-    "start": "next start",
+    "pretest": "tsx scripts/icons.ts",
+    "start": "next start -H 127.0.0.1",
+    "backup": "tsx scripts/backup.ts",
+    "restore": "tsx scripts/restore.ts",
+    "doctor": "tsx scripts/doctor.ts",
+    "icons": "tsx scripts/icons.ts",
     "typecheck": "next typegen && tsc --noEmit",
     "lint": "eslint .",
     "test": "vitest run",
diff --git a/projects/sanad/product/playwright.config.ts b/projects/sanad/product/playwright.config.ts
index 46fd664..e9f34a7 100644
--- a/projects/sanad/product/playwright.config.ts
+++ b/projects/sanad/product/playwright.config.ts
@@ -22,19 +22,18 @@ export default defineConfig({
       use: {
         viewport: { width: 768, height: 1024 },
       },
-      grepInvert: /@workspace-phone|@workspace-desktop/,
+      grepInvert: /@workspace-desktop/,
     },
     {
       name: 'desktop',
       use: {
         viewport: { width: 1280, height: 800 },
       },
-      grepInvert: /@workspace-phone/,
     },
   ],
   webServer: {
     command:
-      'node tests/e2e/global-setup.ts && npm run build && npx next start -p 3100',
+      'node tests/e2e/global-setup.ts && npm run build && npx next start -H 127.0.0.1 -p 3100',
     url: 'http://localhost:3100/api/health',
     timeout: 240_000,
     reuseExistingServer: false,
diff --git a/projects/sanad/product/public/icons/icon-192.png b/projects/sanad/product/public/icons/icon-192.png
new file mode 100644
index 0000000..70f0571
Binary files /dev/null and b/projects/sanad/product/public/icons/icon-192.png differ
diff --git a/projects/sanad/product/public/icons/icon-512.png b/projects/sanad/product/public/icons/icon-512.png
new file mode 100644
index 0000000..9d858ef
Binary files /dev/null and b/projects/sanad/product/public/icons/icon-512.png differ
diff --git a/projects/sanad/product/public/icons/icon-maskable-512.png b/projects/sanad/product/public/icons/icon-maskable-512.png
new file mode 100644
index 0000000..9d858ef
Binary files /dev/null and b/projects/sanad/product/public/icons/icon-maskable-512.png differ
diff --git a/projects/sanad/product/public/icons/icon.svg b/projects/sanad/product/public/icons/icon.svg
new file mode 100644
index 0000000..0c9109e
--- /dev/null
+++ b/projects/sanad/product/public/icons/icon.svg
@@ -0,0 +1,11 @@
+<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
+  <rect width="512" height="512" fill="#0B5563" />
+  <path
+    d="M339.2 182.4c-8-32-38.4-54.4-83.2-54.4-48 0-80 24-80 59.2 0 36.8 28.8 51.2 81.6 62.4 57.6 12.8 86.4 30.4 86.4 70.4 0 41.6-36.8 68.8-89.6 68.8-49.6 0-83.2-22.4-91.2-59.2"
+    fill="none"
+    stroke="#FFFFFF"
+    stroke-width="51.2"
+    stroke-linecap="round"
+    stroke-linejoin="round"
+  />
+</svg>
diff --git a/projects/sanad/product/scripts/academy/critic.ts b/projects/sanad/product/scripts/academy/critic.ts
index aaae065..6f33565 100644
--- a/projects/sanad/product/scripts/academy/critic.ts
+++ b/projects/sanad/product/scripts/academy/critic.ts
@@ -1,4 +1,3 @@
-import fs from 'node:fs';
 import * as nodeModule from 'node:module';
 import path from 'node:path';
 import { fileURLToPath } from 'node:url';
@@ -8,6 +7,7 @@ import {
 } from '../../src/modules/academy/critic';
 import type { Ai } from '../../src/server/ai/types';
 import type { Db } from '../../src/db/client';
+import { loadLocalEnv } from '../lib/env';
 
 export type CriticCliOptions = {
   field: string | null;
@@ -106,10 +106,7 @@ export async function main(
   deps: CriticMainDeps = {},
 ): Promise<CriticRunResult | null> {
   const cwd = deps.cwd ?? process.cwd();
-  const envPath = path.join(cwd, '.env');
-  if (fs.existsSync(envPath)) {
-    process.loadEnvFile(envPath);
-  }
+  loadLocalEnv(cwd);
   const options = parseCriticArgs(argv);
   installServerOnlyHook();
 
diff --git a/projects/sanad/product/scripts/academy/import-pictures.ts b/projects/sanad/product/scripts/academy/import-pictures.ts
index 1173c46..1ed9894 100644
--- a/projects/sanad/product/scripts/academy/import-pictures.ts
+++ b/projects/sanad/product/scripts/academy/import-pictures.ts
@@ -1,8 +1,8 @@
-import fs from 'node:fs';
 import * as nodeModule from 'node:module';
 import path from 'node:path';
 import { fileURLToPath } from 'node:url';
 import { eq, sql } from 'drizzle-orm';
+import { loadLocalEnv } from '../lib/env';
 
 export type ImportPicturesArgs = { adminEmail: string; limit: number | null };
 
@@ -71,11 +71,6 @@ function installServerOnlyHook(): void {
   });
 }
 
-function loadLocalEnv(): void {
-  const envPath = path.join(process.cwd(), '.env');
-  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
-}
-
 export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<void> {
   const args = parseImportPicturesArgs(argv);
   loadLocalEnv();
diff --git a/projects/sanad/product/scripts/ai-check.ts b/projects/sanad/product/scripts/ai-check.ts
index 7b45205..e6edae0 100644
--- a/projects/sanad/product/scripts/ai-check.ts
+++ b/projects/sanad/product/scripts/ai-check.ts
@@ -1,6 +1,4 @@
 import crypto from 'node:crypto';
-import fs from 'node:fs';
-import path from 'node:path';
 import { z } from 'zod';
 import { closeDb, getDb } from '../src/db/client';
 import { aiCalls } from '../src/db/schema';
@@ -12,13 +10,7 @@ import {
 } from '../src/server/ai/json-schema';
 import { calculateCostMicros, microsToUsd } from '../src/server/ai/pricing';
 import { EMBEDDING_DIMENSIONS, type AiUsage } from '../src/server/ai/types';
-
-function loadLocalEnv(): void {
-  const envPath = path.join(process.cwd(), '.env');
-  if (fs.existsSync(envPath)) {
-    process.loadEnvFile(envPath);
-  }
-}
+import { loadLocalEnv } from './lib/env';
 
 const checkTextSchema = z.object({
   ok: z.boolean(),
diff --git a/projects/sanad/product/scripts/backup.ts b/projects/sanad/product/scripts/backup.ts
new file mode 100644
index 0000000..1498aa2
--- /dev/null
+++ b/projects/sanad/product/scripts/backup.ts
@@ -0,0 +1,105 @@
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import { runBackup } from './lib/backup';
+import { loadLocalEnv, readDotEnv } from './lib/env';
+import { appendScriptLog, safeErrorMessage } from './lib/script-log';
+import { getEnv } from '../src/lib/env';
+
+const USAGE = 'Usage: npm run backup [-- --to <folder>]';
+
+export type BackupArgs = { targetDir: string | null };
+
+export function parseBackupArgs(argv: readonly string[]): BackupArgs {
+  let targetDir: string | null = null;
+  for (let index = 0; index < argv.length; index += 1) {
+    const arg = argv[index] ?? '';
+    if (arg === '--help' || arg === '-h') {
+      throw new Error(USAGE);
+    }
+    const eq = arg.indexOf('=');
+    const name = eq >= 0 ? arg.slice(0, eq) : arg;
+    if (name === '--to') {
+      if (targetDir !== null) {
+        throw new Error(`--to was given twice. ${USAGE}`);
+      }
+      let value: string;
+      if (eq >= 0) {
+        value = arg.slice(eq + 1).trim();
+      } else {
+        const next = argv[index + 1];
+        if (next === undefined) {
+          throw new Error(`--to needs a folder. ${USAGE}`);
+        }
+        index += 1;
+        value = next.trim();
+      }
+      if (value.length === 0) {
+        throw new Error(`--to needs a folder. ${USAGE}`);
+      }
+      targetDir = value;
+    } else {
+      throw new Error(`Unknown argument "${arg}". ${USAGE}`);
+    }
+  }
+  return { targetDir };
+}
+
+function formatBytes(bytes: number): string {
+  if (bytes < 1024) return `${bytes} bytes`;
+  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
+  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
+  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
+}
+
+function fallbackDataDir(cwd: string): string {
+  const fromFile = readDotEnv(cwd).values.DATA_DIR;
+  const raw = fromFile || process.env.DATA_DIR || '.data';
+  return path.resolve(cwd, raw);
+}
+
+export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<void> {
+  const cwd = process.cwd();
+  const args = parseBackupArgs(argv);
+  loadLocalEnv(cwd);
+  const env = getEnv();
+  const result = await runBackup({
+    cwd,
+    dataDir: path.resolve(cwd, env.DATA_DIR),
+    targetDir: args.targetDir ?? undefined,
+    databaseUrl: env.DATABASE_URL,
+  });
+  console.log(`Backup saved to "${result.backupDir}".`);
+  console.log(
+    `${result.manifest.files.length} file(s), ${formatBytes(result.bytes)}.`,
+  );
+  if (result.manifest.database === 'postgres') {
+    console.log(
+      'PostgreSQL database is not included. Use pg_dump to save the database separately.',
+    );
+  }
+  console.log(
+    'A backup holds everything private in readable form. Keep it in a safe place.',
+  );
+  console.log('It does not include .env (your AI key).');
+}
+
+function isDirectExecution(): boolean {
+  if (process.argv[1] === undefined) return false;
+  const entry = path.resolve(process.argv[1]);
+  const self = path.resolve(fileURLToPath(import.meta.url));
+  return process.platform === 'win32'
+    ? entry.toLowerCase() === self.toLowerCase()
+    : entry === self;
+}
+
+if (isDirectExecution()) {
+  main().catch((error: unknown) => {
+    const dataDir = fallbackDataDir(process.cwd());
+    const logPath = appendScriptLog(dataDir, 'backup', error);
+    console.error(`Backup failed: ${safeErrorMessage(error)}`);
+    if (logPath !== null) {
+      console.error(`Details were written to "${logPath}".`);
+    }
+    process.exitCode = 1;
+  });
+}
diff --git a/projects/sanad/product/scripts/doctor.ts b/projects/sanad/product/scripts/doctor.ts
new file mode 100644
index 0000000..80646af
--- /dev/null
+++ b/projects/sanad/product/scripts/doctor.ts
@@ -0,0 +1,61 @@
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import {
+  parseDoctorArgs,
+  runDoctor,
+  type DoctorReport,
+} from './lib/doctor';
+import { readDotEnv } from './lib/env';
+import { appendScriptLog, safeErrorMessage } from './lib/script-log';
+
+export function formatDoctorReport(report: DoctorReport): string {
+  const counts = {
+    OK: report.lines.filter((line) => line.level === 'OK').length,
+    Warning: report.lines.filter((line) => line.level === 'Warning').length,
+    Problem: report.lines.filter((line) => line.level === 'Problem').length,
+  };
+  const lines = report.lines.map((line) => `${line.level}: ${line.text}`);
+  lines.push(
+    `Summary: ${counts.OK} OK, ${counts.Warning} warning(s), ${counts.Problem} problem(s).`,
+  );
+  return lines.join('\n');
+}
+
+export async function main(argv: readonly string[] = process.argv.slice(2)): Promise<number> {
+  const args = parseDoctorArgs(argv);
+  const report = await runDoctor({ offline: args.offline });
+  console.log(formatDoctorReport(report));
+  return report.exitCode;
+}
+
+function fallbackDataDir(cwd: string): string {
+  const fromFile = readDotEnv(cwd).values.DATA_DIR;
+  const raw = fromFile || process.env.DATA_DIR || '.data';
+  return path.resolve(cwd, raw);
+}
+
+function isDirectExecution(): boolean {
+  if (process.argv[1] === undefined) return false;
+  const entry = path.resolve(process.argv[1]);
+  const self = path.resolve(fileURLToPath(import.meta.url));
+  return process.platform === 'win32'
+    ? entry.toLowerCase() === self.toLowerCase()
+    : entry === self;
+}
+
+if (isDirectExecution()) {
+  main().then(
+    (code) => {
+      process.exitCode = code;
+    },
+    (error: unknown) => {
+      const dataDir = fallbackDataDir(process.cwd());
+      const logPath = appendScriptLog(dataDir, 'doctor', error);
+      console.error(`Doctor failed: ${safeErrorMessage(error)}`);
+      if (logPath !== null) {
+        console.error(`Details were written to "${logPath}".`);
+      }
+      process.exitCode = 1;
+    },
+  );
+}
diff --git a/projects/sanad/product/scripts/evaluate-judge.ts b/projects/sanad/product/scripts/evaluate-judge.ts
index 7c15e5a..2703f11 100644
--- a/projects/sanad/product/scripts/evaluate-judge.ts
+++ b/projects/sanad/product/scripts/evaluate-judge.ts
@@ -5,6 +5,7 @@ import { fileURLToPath } from 'node:url';
 import { z } from 'zod';
 import type { LocaleCode } from '../src/db/schema';
 import type { Ai } from '../src/server/ai/types';
+import { loadLocalEnv } from './lib/env';
 
 export const JUDGE_CATEGORIES = [
   'missing_step',
@@ -252,10 +253,7 @@ function renderJudgeMarkdown(
 }
 
 async function main(): Promise<void> {
-  const envPath = path.join(process.cwd(), '.env');
-  if (fs.existsSync(envPath)) {
-    process.loadEnvFile(envPath);
-  }
+  loadLocalEnv();
   const { targetPath } = parseJudgeArgs(process.argv.slice(2));
   const resolved = path.resolve(process.cwd(), targetPath);
   if (!fs.existsSync(resolved)) {
diff --git a/projects/sanad/product/scripts/evaluate.ts b/projects/sanad/product/scripts/evaluate.ts
index 7801212..8bb2662 100644
--- a/projects/sanad/product/scripts/evaluate.ts
+++ b/projects/sanad/product/scripts/evaluate.ts
@@ -15,6 +15,7 @@ import type { FarmDesignView } from '../src/modules/farm/types';
 import type { GuideContent, GuideView } from '../src/modules/guides/types';
 import type { Ai } from '../src/server/ai/types';
 import type { JobHandle } from '../src/server/jobs';
+import { loadLocalEnv } from './lib/env';
 
 export type EvaluateCliOptions = {
   only: string | null;
@@ -1808,10 +1809,7 @@ function renderSummaryMarkdown(
 }
 
 async function main(): Promise<void> {
-  const envPath = path.join(process.cwd(), '.env');
-  if (fs.existsSync(envPath)) {
-    process.loadEnvFile(envPath);
-  }
+  loadLocalEnv();
   const options = parseEvaluateArgs(process.argv.slice(2));
   installServerOnlyHook();
 
diff --git a/projects/sanad/product/scripts/icons.ts b/projects/sanad/product/scripts/icons.ts
new file mode 100644
index 0000000..4c92cdb
--- /dev/null
+++ b/projects/sanad/product/scripts/icons.ts
@@ -0,0 +1,50 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import sharp from 'sharp';
+
+const productRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
+const sourcePath = path.join(productRoot, 'public', 'icons', 'icon.svg');
+const outputDir = path.join(productRoot, 'public', 'icons');
+const appleIconPath = path.join(productRoot, 'src', 'app', 'apple-icon.png');
+
+export async function main(): Promise<void> {
+  const svg = fs.readFileSync(sourcePath);
+  fs.mkdirSync(outputDir, { recursive: true });
+  fs.mkdirSync(path.dirname(appleIconPath), { recursive: true });
+
+  await sharp(svg).resize(192, 192).png().toFile(path.join(outputDir, 'icon-192.png'));
+  await sharp(svg).resize(512, 512).png().toFile(path.join(outputDir, 'icon-512.png'));
+  const maskable = await sharp(svg)
+    .resize(410, 410)
+    .extend({
+      top: 51,
+      bottom: 51,
+      left: 51,
+      right: 51,
+      background: { r: 11, g: 85, b: 99, alpha: 1 },
+    })
+    .png()
+    .toBuffer();
+  fs.writeFileSync(path.join(outputDir, 'icon-maskable-512.png'), maskable);
+  await sharp(svg).resize(180, 180).png().toFile(appleIconPath);
+
+  console.log('Icons written to public/icons and src/app/apple-icon.png.');
+}
+
+function isDirectExecution(): boolean {
+  if (process.argv[1] === undefined) return false;
+  const entry = path.resolve(process.argv[1]);
+  const self = path.resolve(fileURLToPath(import.meta.url));
+  return process.platform === 'win32'
+    ? entry.toLowerCase() === self.toLowerCase()
+    : entry === self;
+}
+
+if (isDirectExecution()) {
+  main().catch((error: unknown) => {
+    const message = error instanceof Error ? error.message : String(error);
+    console.error(`Could not make the icons: ${message}`);
+    process.exitCode = 1;
+  });
+}
diff --git a/projects/sanad/product/scripts/lib/backup-format.ts b/projects/sanad/product/scripts/lib/backup-format.ts
new file mode 100644
index 0000000..ebe7d84
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/backup-format.ts
@@ -0,0 +1,229 @@
+import type { MigrationRecord } from './migrations';
+
+export const BACKUP_FORMAT_VERSION = 1;
+
+export type BackupDatabase = 'pglite' | 'postgres';
+
+export type BackupMigration = {
+  name: string;
+  sha256: string;
+};
+
+export type BackupFile = {
+  path: string;
+  size: number;
+  sha256: string;
+};
+
+export type BackupManifest = {
+  formatVersion: number;
+  appVersion: string;
+  createdAt: string;
+  database: BackupDatabase;
+  migrations: BackupMigration[];
+  files: BackupFile[];
+};
+
+export class BackupError extends Error {
+  constructor(message: string) {
+    super(message);
+    this.name = 'BackupError';
+  }
+}
+
+function pad(value: number): string {
+  return String(value).padStart(2, '0');
+}
+
+export function backupFolderStamp(now: Date): string {
+  return (
+    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-` +
+    `${pad(now.getHours())}${pad(now.getMinutes())}`
+  );
+}
+
+export function beforeRestoreStamp(now: Date): string {
+  return (
+    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-` +
+    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
+  );
+}
+
+export function isValidBackupPath(relativePath: string): boolean {
+  if (
+    typeof relativePath !== 'string' ||
+    relativePath.length === 0 ||
+    relativePath.startsWith('/') ||
+    relativePath.includes('\\') ||
+    relativePath.includes('\0') ||
+    /[\x00-\x1f\x7f]/.test(relativePath)
+  ) {
+    return false;
+  }
+  const segments = relativePath.split('/');
+  if (segments.length < 2) {
+    return false;
+  }
+  if (segments[0] !== 'db' && segments[0] !== 'files') {
+    return false;
+  }
+  return segments.every(
+    (segment) =>
+      segment.length > 0 && segment !== '.' && segment !== '..',
+  );
+}
+
+export function isValidBackupDirectoryPath(relativePath: string): boolean {
+  if (
+    typeof relativePath !== 'string' ||
+    relativePath.length === 0 ||
+    relativePath.startsWith('/') ||
+    relativePath.includes('\\') ||
+    relativePath.includes('\0') ||
+    /[\x00-\x1f\x7f]/.test(relativePath)
+  ) {
+    return false;
+  }
+  const segments = relativePath.split('/');
+  if (segments[0] !== 'db' && segments[0] !== 'files') {
+    return false;
+  }
+  return segments.every(
+    (segment) => segment.length > 0 && segment !== '.' && segment !== '..',
+  );
+}
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null && !Array.isArray(value);
+}
+
+function parseMigrationList(value: unknown): BackupMigration[] {
+  if (!Array.isArray(value)) {
+    throw new BackupError('The backup manifest has no migration list.');
+  }
+  const seen = new Set<string>();
+  const migrations: BackupMigration[] = [];
+  for (const item of value) {
+    if (!isRecord(item)) {
+      throw new BackupError('The backup manifest has an invalid migration entry.');
+    }
+    const name = item.name;
+    const sha256 = item.sha256;
+    if (
+      typeof name !== 'string' ||
+      !/^[A-Za-z0-9_.-]+\.sql$/.test(name) ||
+      typeof sha256 !== 'string' ||
+      !/^[0-9a-fA-F]{64}$/.test(sha256)
+    ) {
+      throw new BackupError('The backup manifest has an invalid migration entry.');
+    }
+    if (seen.has(name)) {
+      throw new BackupError(`The backup manifest lists migration "${name}" twice.`);
+    }
+    seen.add(name);
+    migrations.push({ name, sha256: sha256.toLowerCase() });
+  }
+  return migrations;
+}
+
+function parseFileList(value: unknown): BackupFile[] {
+  if (!Array.isArray(value)) {
+    throw new BackupError('The backup manifest has no file list.');
+  }
+  const seen = new Set<string>();
+  const files: BackupFile[] = [];
+  for (const item of value) {
+    if (!isRecord(item)) {
+      throw new BackupError('The backup manifest has an invalid file entry.');
+    }
+    const relativePath = item.path;
+    const size = item.size;
+    const sha256 = item.sha256;
+    if (typeof relativePath !== 'string' || !isValidBackupPath(relativePath)) {
+      throw new BackupError(
+        `The backup manifest has an unsafe file path: "${String(relativePath)}"; paths must stay inside db/ or files/.`,
+      );
+    }
+    if (
+      typeof size !== 'number' ||
+      !Number.isInteger(size) ||
+      size < 0 ||
+      typeof sha256 !== 'string' ||
+      !/^[0-9a-fA-F]{64}$/.test(sha256)
+    ) {
+      throw new BackupError('The backup manifest has an invalid file entry.');
+    }
+    if (seen.has(relativePath)) {
+      throw new BackupError(`The backup manifest lists file "${relativePath}" twice.`);
+    }
+    seen.add(relativePath);
+    files.push({ path: relativePath, size, sha256: sha256.toLowerCase() });
+  }
+  return files;
+}
+
+export function parseBackupManifest(rawText: string): BackupManifest {
+  let parsed: unknown;
+  try {
+    parsed = JSON.parse(rawText);
+  } catch {
+    throw new BackupError('The backup manifest is not valid JSON.');
+  }
+  if (!isRecord(parsed)) {
+    throw new BackupError('The backup manifest is not an object.');
+  }
+  if (parsed.formatVersion !== BACKUP_FORMAT_VERSION) {
+    throw new BackupError(
+      `This backup uses format version ${String(parsed.formatVersion)}, which this version of Sanad does not support.`,
+    );
+  }
+  if (typeof parsed.appVersion !== 'string' || parsed.appVersion.trim().length === 0) {
+    throw new BackupError('The backup manifest has no app version.');
+  }
+  if (
+    typeof parsed.createdAt !== 'string' ||
+    !Number.isFinite(Date.parse(parsed.createdAt))
+  ) {
+    throw new BackupError('The backup manifest has an invalid date.');
+  }
+  if (parsed.database !== 'pglite' && parsed.database !== 'postgres') {
+    throw new BackupError('The backup manifest has an invalid database type.');
+  }
+  return {
+    formatVersion: parsed.formatVersion,
+    appVersion: parsed.appVersion,
+    createdAt: parsed.createdAt,
+    database: parsed.database,
+    migrations: parseMigrationList(parsed.migrations),
+    files: parseFileList(parsed.files),
+  };
+}
+
+export function validateManifestMigrations(
+  manifest: BackupManifest,
+  known: readonly MigrationRecord[],
+): void {
+  const knownByName = new Map(known.map((item) => [item.name, item.sha256]));
+  const sorted = [...manifest.migrations].sort((left, right) =>
+    left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
+  );
+  const unknown = sorted.filter((item) => !knownByName.has(item.name));
+  if (unknown.length > 0) {
+    const newest = unknown[unknown.length - 1]?.name ?? 'unknown';
+    throw new BackupError(
+      `Backup contains migration "${newest}" that this version of Sanad does not know. Update Sanad before restoring this backup.`,
+    );
+  }
+  for (const item of sorted) {
+    const expected = knownByName.get(item.name);
+    if (expected !== item.sha256) {
+      throw new BackupError(
+        `Backup has a different version of migration "${item.name}". The backup or Sanad's migration files have changed.`,
+      );
+    }
+  }
+}
+
+export function serializeBackupManifest(manifest: BackupManifest): string {
+  return `${JSON.stringify(manifest, null, 2)}\n`;
+}
diff --git a/projects/sanad/product/scripts/lib/backup.ts b/projects/sanad/product/scripts/lib/backup.ts
new file mode 100644
index 0000000..29591ca
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/backup.ts
@@ -0,0 +1,262 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import {
+  backupFolderStamp,
+  BackupError,
+  serializeBackupManifest,
+  type BackupFile,
+  type BackupManifest,
+} from './backup-format';
+import {
+  collectDirectories,
+  collectFiles,
+  copyFilePreservingMode,
+  sha256File,
+} from './fs-utils';
+import { acquireSanadLock } from './lock-utils';
+import { readAppliedMigrationsFromPglite } from './migrations';
+
+export type BackupHooks = {
+  onStep?: (step: string) => void | Promise<void>;
+};
+
+export type RunBackupOptions = {
+  cwd?: string;
+  dataDir: string;
+  targetDir?: string;
+  databaseUrl?: string;
+  now?: Date;
+  hooks?: BackupHooks;
+};
+
+export type RunBackupResult = {
+  backupDir: string;
+  manifest: BackupManifest;
+  bytes: number;
+};
+
+const MIN_DISK_HEADROOM_BYTES = 16 * 1024 * 1024;
+
+export function assertEnoughDiskSpace(
+  requiredBytes: number,
+  freeBytes: number,
+): void {
+  if (!Number.isFinite(freeBytes) || freeBytes < requiredBytes + MIN_DISK_HEADROOM_BYTES) {
+    const freeMb = Number.isFinite(freeBytes)
+      ? (freeBytes / (1024 * 1024)).toFixed(0)
+      : 'unknown';
+    throw new BackupError(
+      `There is not enough free disk space for the backup (need about ${Math.ceil(requiredBytes / (1024 * 1024))} MB plus working room; ${freeMb} MB free).`,
+    );
+  }
+}
+
+function resolveExistingAncestor(targetPath: string): string {
+  let current = path.resolve(targetPath);
+  while (!fs.existsSync(current)) {
+    const parent = path.dirname(current);
+    if (parent === current) {
+      break;
+    }
+    current = parent;
+  }
+  return current;
+}
+
+export function getFreeBytes(targetPath: string): number {
+  const existing = resolveExistingAncestor(targetPath);
+  const stats = fs.statfsSync(existing);
+  const available = typeof stats.bavail === 'bigint' ? Number(stats.bavail) : stats.bavail;
+  const blockSize = typeof stats.bsize === 'bigint' ? Number(stats.bsize) : stats.bsize;
+  return available * blockSize;
+}
+
+export function isPathInside(parent: string, child: string): boolean {
+  const relative = path.relative(path.resolve(parent), path.resolve(child));
+  return (
+    relative.length === 0 ||
+    (!relative.startsWith('..') && !path.isAbsolute(relative))
+  );
+}
+
+function shareFile(relativePath: string, targetRoot: string): string {
+  return path.join(targetRoot, ...relativePath.split('/'));
+}
+
+function readAppVersion(cwd: string): string {
+  const packagePath = path.join(cwd, 'package.json');
+  try {
+    const parsed = JSON.parse(fs.readFileSync(packagePath, 'utf8')) as {
+      version?: unknown;
+    };
+    if (typeof parsed.version === 'string' && parsed.version.trim().length > 0) {
+      return parsed.version.trim();
+    }
+  } catch (error) {
+    const message = error instanceof Error ? error.message : String(error);
+    throw new BackupError(`Could not read the app version from package.json: ${message}`);
+  }
+  throw new BackupError('Could not read the app version from package.json.');
+}
+
+function removePartial(partialDir: string): void {
+  try {
+    fs.rmSync(partialDir, { recursive: true, force: true });
+  } catch (cleanupError) {
+    const message =
+      cleanupError instanceof Error ? cleanupError.message : String(cleanupError);
+    console.error(`Could not remove the incomplete backup folder "${partialDir}": ${message}`);
+  }
+}
+
+function validateSourcePaths(dataDir: string, databaseUrl: string | undefined): string[] {
+  if (!fs.existsSync(dataDir) || !fs.statSync(dataDir).isDirectory()) {
+    throw new BackupError(
+      `No Sanad data folder was found at "${dataDir}". Start Sanad once first.`,
+    );
+  }
+  const roots: string[] = [];
+  if (!databaseUrl) {
+    roots.push('db');
+  }
+  roots.push('files');
+  return roots;
+}
+
+export async function runBackup(options: RunBackupOptions): Promise<RunBackupResult> {
+  const cwd = path.resolve(options.cwd ?? process.cwd());
+  const dataDir = path.resolve(cwd, options.dataDir);
+  const now = options.now ?? new Date();
+  const defaultTarget = path.join(
+    cwd,
+    'backups',
+    `sanad-${backupFolderStamp(now)}`,
+  );
+  const targetDir = path.resolve(cwd, options.targetDir ?? defaultTarget);
+  const partialDir = `${targetDir}.partial`;
+
+  if (isPathInside(dataDir, targetDir)) {
+    throw new BackupError(
+      `The backup folder must not be inside the data folder "${dataDir}".`,
+    );
+  }
+
+  const sourceDirs = validateSourcePaths(dataDir, options.databaseUrl);
+  if (fs.existsSync(targetDir)) {
+    throw new BackupError(`The backup folder already exists: "${targetDir}".`);
+  }
+  if (fs.existsSync(partialDir)) {
+    throw new BackupError(
+      `An incomplete backup folder already exists: "${partialDir}". Remove it or choose another backup folder.`,
+    );
+  }
+
+  const lock = acquireSanadLock(dataDir, 'backup');
+  let createdPartial = false;
+  try {
+    const sourceFiles: { relativePath: string; absolutePath: string; size: number }[] = [];
+    for (const directory of sourceDirs) {
+      const root = path.join(dataDir, directory);
+      const found = collectFiles(root, {
+        skipNames: new Set(['db.lock']),
+        rejectLinks: true,
+      });
+      for (const file of found) {
+        sourceFiles.push({
+          relativePath: `${directory}/${file.relativePath}`,
+          absolutePath: file.absolutePath,
+          size: file.size,
+        });
+      }
+    }
+    sourceFiles.sort((left, right) =>
+      left.relativePath < right.relativePath
+        ? -1
+        : left.relativePath > right.relativePath
+          ? 1
+          : 0,
+    );
+    const totalBytes = sourceFiles.reduce((sum, file) => sum + file.size, 0);
+    assertEnoughDiskSpace(totalBytes, getFreeBytes(targetDir));
+
+    const migrations = options.databaseUrl
+      ? []
+      : await readAppliedMigrationsFromPglite(path.join(dataDir, 'db'));
+
+    fs.mkdirSync(path.dirname(targetDir), { recursive: true });
+    fs.mkdirSync(partialDir, { recursive: true });
+    createdPartial = true;
+    if (!options.databaseUrl) {
+      fs.mkdirSync(path.join(partialDir, 'db'), { recursive: true });
+    }
+    fs.mkdirSync(path.join(partialDir, 'files'), { recursive: true });
+    for (const directory of sourceDirs) {
+      const root = path.join(dataDir, directory);
+      for (const relativeDir of collectDirectories(root, { rejectLinks: true })) {
+        const destination = shareFile(`${directory}/${relativeDir}`, partialDir);
+        fs.mkdirSync(destination, { recursive: true });
+        fs.chmodSync(
+          destination,
+          fs.statSync(path.join(root, ...relativeDir.split('/'))).mode & 0o777,
+        );
+      }
+    }
+
+    const manifestFiles: BackupFile[] = [];
+    for (const file of sourceFiles) {
+      const destination = shareFile(file.relativePath, partialDir);
+      fs.mkdirSync(path.dirname(destination), { recursive: true });
+      copyFilePreservingMode(file.absolutePath, destination);
+      const copiedStat = fs.statSync(destination);
+      const copiedHash = await sha256File(destination);
+      const sourceHash = await sha256File(file.absolutePath);
+      if (
+        copiedStat.size !== file.size ||
+        copiedStat.size !== fs.statSync(file.absolutePath).size ||
+        copiedHash !== sourceHash
+      ) {
+        throw new BackupError(
+          `The copied file "${file.relativePath}" does not match the original. The backup was stopped.`,
+        );
+      }
+      manifestFiles.push({
+        path: file.relativePath,
+        size: copiedStat.size,
+        sha256: copiedHash,
+      });
+      await options.hooks?.onStep?.(`copy:${file.relativePath}`);
+    }
+
+    const manifest: BackupManifest = {
+      formatVersion: 1,
+      appVersion: readAppVersion(cwd),
+      createdAt: now.toISOString(),
+      database: options.databaseUrl ? 'postgres' : 'pglite',
+      migrations,
+      files: manifestFiles,
+    };
+    fs.writeFileSync(
+      path.join(partialDir, 'manifest.json'),
+      serializeBackupManifest(manifest),
+      'utf8',
+    );
+    await options.hooks?.onStep?.('manifest');
+    fs.renameSync(partialDir, targetDir);
+    createdPartial = false;
+    await options.hooks?.onStep?.('done');
+
+    return { backupDir: targetDir, manifest, bytes: totalBytes };
+  } catch (error) {
+    if (createdPartial || fs.existsSync(partialDir)) {
+      removePartial(partialDir);
+    }
+    if (error instanceof BackupError) {
+      throw error;
+    }
+    throw new BackupError(
+      error instanceof Error ? error.message : String(error),
+    );
+  } finally {
+    lock.release();
+  }
+}
diff --git a/projects/sanad/product/scripts/lib/doctor-support.ts b/projects/sanad/product/scripts/lib/doctor-support.ts
new file mode 100644
index 0000000..823e130
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/doctor-support.ts
@@ -0,0 +1,246 @@
+import fs from 'node:fs';
+import net from 'node:net';
+import path from 'node:path';
+import { readTextIfFile } from './fs-utils';
+import {
+  classifyHealthResponse,
+  getHealthUrl,
+  parseEnvContent,
+} from './start-steps';
+
+export type DoctorLevel = 'OK' | 'Warning' | 'Problem';
+export type DoctorLine = { level: DoctorLevel; text: string };
+
+const MIN_FREE_DISK_BYTES = 2 * 1024 * 1024 * 1024;
+const USAGE = 'Usage: npm run doctor [-- --offline]';
+
+export function parseDoctorArgs(argv: readonly string[]): { offline: boolean } {
+  let offline = false;
+  for (const arg of argv) {
+    if (arg === '--offline') {
+      offline = true;
+    } else if (arg === '--help' || arg === '-h') {
+      throw new Error(USAGE);
+    } else {
+      throw new Error(`Unknown argument "${arg}". ${USAGE}`);
+    }
+  }
+  return { offline };
+}
+
+export function formatGb(bytes: number): string {
+  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
+}
+
+export function diskSpaceLine(freeBytes: number): DoctorLine {
+  if (freeBytes < MIN_FREE_DISK_BYTES) {
+    return {
+      level: 'Warning',
+      text: `Free disk space is ${formatGb(freeBytes)}. Keep at least 2 GB free for updates and backups.`,
+    };
+  }
+  return { level: 'OK', text: `Free disk space is ${formatGb(freeBytes)}.` };
+}
+
+export function errorMessage(error: unknown): string {
+  return error instanceof Error ? error.message : String(error);
+}
+
+export function errorCode(error: unknown): string | null {
+  const code = (error as { code?: unknown } | null)?.code;
+  return typeof code === 'string' ? code : null;
+}
+
+export function nearestExistingPath(target: string): string {
+  let current = path.resolve(target);
+  while (!fs.existsSync(current)) {
+    const parent = path.dirname(current);
+    if (parent === current) break;
+    current = parent;
+  }
+  return current;
+}
+
+export function freeDiskBytes(target: string): number {
+  const stats = fs.statfsSync(nearestExistingPath(target));
+  const available = typeof stats.bavail === 'bigint' ? Number(stats.bavail) : stats.bavail;
+  const blockSize = typeof stats.bsize === 'bigint' ? Number(stats.bsize) : stats.bsize;
+  return available * blockSize;
+}
+
+export function checkWritable(dataDir: string, writeProbe = true): DoctorLine {
+  if (!fs.existsSync(dataDir)) {
+    const parent = nearestExistingPath(path.dirname(dataDir));
+    try {
+      fs.accessSync(parent, fs.constants.W_OK);
+      return {
+        level: 'OK',
+        text: `The data folder "${dataDir}" does not exist yet and can be created when Sanad starts.`,
+      };
+    } catch {
+      return {
+        level: 'Problem',
+        text: `The data folder "${dataDir}" cannot be created: "${parent}" is not writable. Check the folder permissions or change DATA_DIR in .env.`,
+      };
+    }
+  }
+  if (!writeProbe) {
+    try {
+      fs.accessSync(dataDir, fs.constants.W_OK);
+      return { level: 'OK', text: `The data folder "${dataDir}" is writable.` };
+    } catch (error) {
+      return {
+        level: 'Problem',
+        text: `The data folder "${dataDir}" cannot be written (${errorMessage(error)}). Check its permissions or change DATA_DIR in .env.`,
+      };
+    }
+  }
+  const probePath = path.join(dataDir, `.doctor-write-test-${process.pid}`);
+  let created = false;
+  try {
+    fs.writeFileSync(probePath, '', { flag: 'wx' });
+    created = true;
+    return { level: 'OK', text: `The data folder "${dataDir}" can be written.` };
+  } catch (error) {
+    return {
+      level: 'Problem',
+      text: `The data folder "${dataDir}" cannot be written (${errorMessage(error)}). Check its permissions or change DATA_DIR in .env.`,
+    };
+  } finally {
+    if (created) {
+      try {
+        fs.rmSync(probePath, { force: true });
+      } catch (cleanupError) {
+        console.error(
+          `Could not remove the doctor write-test file "${probePath}": ${errorMessage(cleanupError)}`,
+        );
+      }
+    }
+  }
+}
+
+export function exploreDotEnvSettings(
+  cwd: string,
+  dotenvValues: Record<string, string>,
+): DoctorLine {
+  const examplePath = path.join(cwd, '.env.example');
+  const exampleContent = readTextIfFile(examplePath);
+  const knownKeys = new Set<string>(Object.keys(dotenvValues));
+  if (exampleContent !== null) {
+    const env = parseEnvContent(exampleContent);
+    for (const key of Object.keys(env)) knownKeys.add(key);
+  }
+  const keys = [...knownKeys].sort();
+  const withValues = keys.filter((key) => (dotenvValues[key] ?? '').trim().length > 0);
+  const empty = keys.filter((key) => (dotenvValues[key] ?? '').trim().length === 0);
+  return {
+    level: 'OK',
+    text: `The .env file is present. Settings with a value: ${withValues.length > 0 ? withValues.join(', ') : 'none'}. Empty or missing: ${empty.join(', ')}.`,
+  };
+}
+
+export function describePostgresError(error: unknown): string {
+  const code = errorCode(error);
+  if (code === '28P01' || code === '28000') {
+    return 'The database refused the user name or password.';
+  }
+  if (code === '3D000') {
+    return 'The database name does not exist.';
+  }
+  if (code === 'ECONNREFUSED') {
+    return 'No database server answered at that address.';
+  }
+  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
+    return 'The database server name could not be found.';
+  }
+  if (code === 'ETIMEDOUT') {
+    return 'The database server did not answer in time.';
+  }
+  return 'The database connection failed.';
+}
+
+export async function probeHealth(
+  port: number,
+  fetchImpl: typeof fetch,
+): Promise<'sanad' | 'other' | 'unreachable'> {
+  for (const host of ['localhost', '127.0.0.1']) {
+    try {
+      const response = await fetchImpl(getHealthUrl(port, host), {
+        signal: AbortSignal.timeout(1_500),
+      });
+      const text = await response.text();
+      return classifyHealthResponse(response.status, text);
+    } catch {
+      // wf-ok: trying the other loopback host next
+    }
+  }
+  return 'unreachable';
+}
+
+export function isPortOpen(port: number): Promise<boolean> {
+  return new Promise((resolve) => {
+    const socket = net.connect({ host: '127.0.0.1', port });
+    let settled = false;
+    const finish = (open: boolean): void => {
+      if (settled) return;
+      settled = true;
+      socket.destroy();
+      resolve(open);
+    };
+    socket.setTimeout(800);
+    socket.once('connect', () => finish(true));
+    socket.once('timeout', () => finish(false));
+    socket.once('error', () => finish(false));
+  });
+}
+
+export async function checkAiKey(
+  key: string,
+  fetchImpl: typeof fetch,
+): Promise<DoctorLine> {
+  try {
+    const response = await fetchImpl(
+      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',
+      {
+        method: 'GET',
+        headers: { 'x-goog-api-key': key },
+        signal: AbortSignal.timeout(10_000),
+      },
+    );
+    if (response.ok) {
+      return { level: 'OK', text: 'The Gemini API key works.' };
+    }
+    if (
+      response.status === 400 ||
+      response.status === 401 ||
+      response.status === 403 ||
+      response.status === 404
+    ) {
+      return {
+        level: 'Problem',
+        text: `The Gemini API key was refused (HTTP ${response.status}). Check GEMINI_API_KEY in .env.`,
+      };
+    }
+    if (response.status === 429) {
+      return {
+        level: 'Warning',
+        text: 'Google Gemini is rate-limiting this key (HTTP 429). Try again later.',
+      };
+    }
+    if (response.status >= 500) {
+      return {
+        level: 'Warning',
+        text: `Google Gemini is having a problem (HTTP ${response.status}). Try again later.`,
+      };
+    }
+    return {
+      level: 'Warning',
+      text: `Google Gemini answered with HTTP ${response.status}.`,
+    };
+  } catch (error) {
+    return {
+      level: 'Warning',
+      text: `Could not reach Google Gemini (${errorMessage(error)}). Check the internet connection.`,
+    };
+  }
+}
diff --git a/projects/sanad/product/scripts/lib/doctor.ts b/projects/sanad/product/scripts/lib/doctor.ts
new file mode 100644
index 0000000..c46aa10
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/doctor.ts
@@ -0,0 +1,354 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { getEnv, resetEnvForTests, type Env } from '../../src/lib/env';
+import { loadLocalEnv, readDotEnv } from './env';
+import {
+  newestInputMtimeMs,
+  readTextIfFile,
+  statMtimeMsIfExists,
+} from './fs-utils';
+import {
+  compareMigrations,
+  listKnownMigrations,
+  readAppliedMigrationsFromPglite,
+  readAppliedMigrationsFromPostgres,
+} from './migrations';
+import {
+  BUILD_INPUT_DIRECTORIES,
+  BUILD_INPUT_FILES,
+  DEFAULT_APP_URL,
+  isSupportedNodeVersion,
+  resolvePortFromAppUrl,
+  shouldBuild,
+} from './start-steps';
+import { acquireSanadLock, inspectDataDirLock } from './lock-utils';
+import {
+  checkAiKey,
+  checkWritable,
+  describePostgresError,
+  diskSpaceLine,
+  errorMessage,
+  exploreDotEnvSettings,
+  freeDiskBytes,
+  isPortOpen,
+  probeHealth,
+  type DoctorLine,
+} from './doctor-support';
+
+export { diskSpaceLine, parseDoctorArgs } from './doctor-support';
+export type { DoctorLine, DoctorLevel } from './doctor-support';
+
+export type DoctorReport = { lines: DoctorLine[]; exitCode: number };
+
+export type DoctorOptions = {
+  cwd?: string;
+  offline?: boolean;
+  fetchImpl?: typeof fetch;
+};
+
+function checkDatabaseMigrations(
+  applied: { name: string; sha256: string }[],
+  cwd: string,
+  label: string,
+  fix: string,
+): DoctorLine {
+  const known = listKnownMigrations(path.join(cwd, 'db', 'migrations'));
+  const comparison = compareMigrations(applied, known);
+  if (comparison.missing.length > 0) {
+    return {
+      level: 'Problem',
+      text: `${label} is missing ${comparison.missing.length} migration(s); the newest is "${comparison.newestMissing}". ${fix}`,
+    };
+  }
+  if (comparison.unknown.length > 0) {
+    return {
+      level: 'Problem',
+      text: `${label} contains migration "${comparison.newestUnknown}" that this version of Sanad does not know. Use the matching version of Sanad or restore a backup.`,
+    };
+  }
+  if (comparison.changed.length > 0) {
+    return {
+      level: 'Problem',
+      text: `${label} migration "${comparison.changed[comparison.changed.length - 1] ?? ''}" has a different checksum from the app files. Use the matching version of Sanad.`,
+    };
+  }
+  return { level: 'OK', text: `${label} is up to date (${comparison.appliedCount} migrations).` };
+}
+
+async function checkDatabase(options: {
+  cwd: string;
+  dataDir: string;
+  databaseUrl: string | null;
+  lockRunning: boolean;
+}): Promise<DoctorLine[]> {
+  const lines: DoctorLine[] = [];
+  if (options.databaseUrl) {
+    if (options.lockRunning) {
+      lines.push({
+        level: 'Warning',
+        text: 'Database check skipped because Sanad is running. Close Sanad first to check the database.',
+      });
+      return lines;
+    }
+    try {
+      const applied = await readAppliedMigrationsFromPostgres(options.databaseUrl);
+      lines.push(
+        checkDatabaseMigrations(
+          applied,
+          options.cwd,
+          'The PostgreSQL database',
+          'Start Sanad once to apply the pending migrations.',
+        ),
+      );
+    } catch (error) {
+      lines.push({
+        level: 'Problem',
+        text: `Could not open the PostgreSQL database: ${describePostgresError(error)} Check DATABASE_URL and that the database server is running.`,
+      });
+    }
+    return lines;
+  }
+
+  const dbDir = path.join(options.dataDir, 'db');
+  if (options.lockRunning) {
+    lines.push({
+      level: 'Warning',
+      text: 'Database check skipped because Sanad is running. Close Sanad first to check the database.',
+    });
+    return lines;
+  }
+  if (!fs.existsSync(dbDir)) {
+    lines.push({
+      level: 'Warning',
+      text: 'The database has not been created yet. Start Sanad once to create it.',
+    });
+    return lines;
+  }
+  if (fs.readdirSync(dbDir).length === 0) {
+    lines.push({
+      level: 'Warning',
+      text: 'The database folder is empty. Start Sanad once to create it.',
+    });
+    return lines;
+  }
+
+  let lock: ReturnType<typeof acquireSanadLock> | null = null;
+  try {
+    lock = acquireSanadLock(options.dataDir, 'doctor');
+  } catch (error) {
+    lines.push({
+      level: 'Warning',
+      text: `Database check skipped: ${errorMessage(error)}`,
+    });
+    return lines;
+  }
+  try {
+    const applied = await readAppliedMigrationsFromPglite(dbDir);
+    lines.push(
+      checkDatabaseMigrations(
+        applied,
+        options.cwd,
+        'The database',
+        'Start Sanad once to update it.',
+      ),
+    );
+  } catch (error) {
+    lines.push({
+      level: 'Problem',
+      text: `Could not open the database (${errorMessage(error)}). The database files may be damaged; restore a backup or check the log.`,
+    });
+  } finally {
+    lock.release();
+  }
+  return lines;
+}
+
+export async function runDoctor(options: DoctorOptions = {}): Promise<DoctorReport> {
+  const cwd = path.resolve(options.cwd ?? process.cwd());
+  loadLocalEnv(cwd);
+  const dotenv = readDotEnv(cwd);
+  const dotenvValues = dotenv.values;
+  const lines: DoctorLine[] = [];
+
+  const nodeVersion = process.versions.node;
+  if (isSupportedNodeVersion(nodeVersion)) {
+    lines.push({ level: 'OK', text: `Node.js ${nodeVersion} is installed.` });
+  } else {
+    lines.push({
+      level: 'Problem',
+      text: `Node.js ${nodeVersion} is not version 24 (LTS). Install Node.js version 24 (LTS) from https://nodejs.org and run doctor again.`,
+    });
+  }
+
+  const modulesDir = path.join(cwd, 'node_modules');
+  if (fs.existsSync(modulesDir) && fs.statSync(modulesDir).isDirectory()) {
+    lines.push({ level: 'OK', text: 'Libraries are installed.' });
+  } else {
+    lines.push({
+      level: 'Problem',
+      text: 'Libraries are missing. Run npm ci --ignore-scripts in the Sanad folder.',
+    });
+  }
+
+  if (!dotenv.exists) {
+    lines.push({
+      level: 'Warning',
+      text: 'The .env file is missing. Run start-sanad.cmd to create it from .env.example.',
+    });
+  } else {
+    lines.push(exploreDotEnvSettings(cwd, dotenvValues));
+  }
+
+  let env: Env | null = null;
+  let envError: string | null = null;
+  resetEnvForTests();
+  try {
+    env = getEnv();
+  } catch (error) {
+    envError = errorMessage(error);
+  }
+
+  const secret =
+    env?.BETTER_AUTH_SECRET ??
+    process.env.BETTER_AUTH_SECRET ??
+    dotenvValues.BETTER_AUTH_SECRET ??
+    '';
+  if (secret.trim().length === 0) {
+    lines.push({
+      level: 'Problem',
+      text: 'BETTER_AUTH_SECRET is missing. Run start-sanad.cmd to create one, or add a random value of at least 32 characters to .env.',
+    });
+  } else if (secret.length < 32) {
+    lines.push({
+      level: 'Problem',
+      text: `BETTER_AUTH_SECRET is too short (${secret.length} characters; it needs at least 32). Put a random value of 32 or more characters in .env.`,
+    });
+  } else {
+    lines.push({
+      level: 'OK',
+      text: `BETTER_AUTH_SECRET is set (${secret.length} characters).`,
+    });
+  }
+
+  const appUrlRaw =
+    env?.APP_URL ?? process.env.APP_URL ?? dotenvValues.APP_URL ?? DEFAULT_APP_URL;
+  let port = 3000;
+  if (typeof appUrlRaw !== 'string' || appUrlRaw.trim().length === 0) {
+    lines.push({ level: 'OK', text: `APP_URL is ${DEFAULT_APP_URL} (port 3000).` });
+  } else {
+    try {
+      port = resolvePortFromAppUrl(appUrlRaw);
+      lines.push({ level: 'OK', text: `APP_URL is ${appUrlRaw.trim()} (port ${port}).` });
+    } catch (error) {
+      lines.push({
+        level: 'Problem',
+        text: `APP_URL is invalid: ${errorMessage(error)}`,
+      });
+    }
+  }
+
+  if (envError !== null) {
+    lines.push({ level: 'Problem', text: `Some settings are invalid: ${envError}` });
+  }
+
+  const dataDir = path.resolve(
+    cwd,
+    env?.DATA_DIR ??
+      (process.env.DATA_DIR && process.env.DATA_DIR.trim().length > 0
+        ? process.env.DATA_DIR
+        : dotenvValues.DATA_DIR && dotenvValues.DATA_DIR.trim().length > 0
+          ? dotenvValues.DATA_DIR
+          : '.data'),
+  );
+
+  try {
+    lines.push(diskSpaceLine(freeDiskBytes(dataDir)));
+  } catch (error) {
+    lines.push({
+      level: 'Warning',
+      text: `Could not check free disk space (${errorMessage(error)}).`,
+    });
+  }
+  const lockState = inspectDataDirLock(dataDir);
+  lines.push(checkWritable(dataDir, !lockState.running));
+  if (lockState.running) {
+    lines.push({
+      level: 'Warning',
+      text: `Sanad is running (PID ${lockState.pid ?? 'unknown'}). Close Sanad first before backup, restore or a database check.`,
+    });
+  } else if (lockState.stale) {
+    lines.push({
+      level: 'Warning',
+      text: `A stale lock file was found at "${lockState.lockPath}". The next start or backup will clear it.`,
+    });
+  } else {
+    lines.push({ level: 'OK', text: 'No database lock is held: Sanad is stopped.' });
+  }
+
+  const databaseUrl = env?.DATABASE_URL ?? dotenvValues.DATABASE_URL ?? null;
+  lines.push(
+    ...(await checkDatabase({
+      cwd,
+      dataDir,
+      databaseUrl: databaseUrl && databaseUrl.trim().length > 0 ? databaseUrl : null,
+      lockRunning: lockState.running,
+    })),
+  );
+
+  const buildIdPath = path.join(cwd, '.next', 'BUILD_ID');
+  const buildIdContent = readTextIfFile(buildIdPath);
+  if (buildIdContent === null || buildIdContent.trim().length === 0) {
+    lines.push({
+      level: 'Warning',
+      text: 'No completed build was found. Run start-sanad.cmd or npm run build.',
+    });
+  } else {
+    const newest = newestInputMtimeMs(cwd, BUILD_INPUT_DIRECTORIES, BUILD_INPUT_FILES);
+    const needsBuild = shouldBuild({
+      buildIdContent,
+      buildIdMtimeMs: statMtimeMsIfExists(buildIdPath),
+      newestInputMtimeMs: newest,
+    });
+    if (needsBuild) {
+      lines.push({
+        level: 'Warning',
+        text: 'The build is older than the source files. Run start-sanad.cmd or npm run build.',
+      });
+    } else {
+      lines.push({ level: 'OK', text: 'The build is present and up to date.' });
+    }
+  }
+
+  const fetchImpl = options.fetchImpl ?? fetch;
+  const health = await probeHealth(port, fetchImpl);
+  if (health === 'sanad') {
+    lines.push({ level: 'OK', text: `Sanad is answering at http://localhost:${port}.` });
+  } else if (health === 'other' || (await isPortOpen(port))) {
+    lines.push({
+      level: 'Problem',
+      text: `Port ${port} is used by another program. Close that program or change APP_URL in .env.`,
+    });
+  } else {
+    lines.push({ level: 'OK', text: `Port ${port} is free.` });
+  }
+
+  if (!options.offline) {
+    const geminiKey = (
+      env?.GEMINI_API_KEY ??
+      process.env.GEMINI_API_KEY ??
+      dotenvValues.GEMINI_API_KEY ??
+      ''
+    ).trim();
+    if (geminiKey.length === 0) {
+      lines.push({
+        level: 'Warning',
+        text: 'GEMINI_API_KEY is not set. AI features are switched off; everything else works.',
+      });
+    } else {
+      lines.push(await checkAiKey(geminiKey, fetchImpl));
+    }
+  }
+
+  const exitCode = lines.some((line) => line.level === 'Problem') ? 1 : 0;
+  return { lines, exitCode };
+}
diff --git a/projects/sanad/product/scripts/lib/env.ts b/projects/sanad/product/scripts/lib/env.ts
new file mode 100644
index 0000000..ce16681
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/env.ts
@@ -0,0 +1,25 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { parseEnvContent, type EnvMap } from './start-steps';
+
+export function loadLocalEnv(cwd: string = process.cwd()): void {
+  const envPath = path.join(cwd, '.env');
+  if (fs.existsSync(envPath)) {
+    process.loadEnvFile(envPath);
+  }
+}
+
+export type DotEnvFile = {
+  exists: boolean;
+  content: string;
+  values: EnvMap;
+};
+
+export function readDotEnv(cwd: string = process.cwd()): DotEnvFile {
+  const envPath = path.join(cwd, '.env');
+  if (!fs.existsSync(envPath)) {
+    return { exists: false, content: '', values: {} };
+  }
+  const content = fs.readFileSync(envPath, 'utf8');
+  return { exists: true, content, values: parseEnvContent(content) };
+}
diff --git a/projects/sanad/product/scripts/lib/fs-utils.ts b/projects/sanad/product/scripts/lib/fs-utils.ts
new file mode 100644
index 0000000..eb92848
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/fs-utils.ts
@@ -0,0 +1,203 @@
+import fs from 'node:fs';
+import path from 'node:path';
+
+export type FoundFile = {
+  relativePath: string;
+  absolutePath: string;
+  size: number;
+};
+
+export type CollectFilesOptions = {
+  skipNames?: ReadonlySet<string>;
+  rejectLinks?: boolean;
+};
+
+function compareNames(left: string, right: string): number {
+  return left < right ? -1 : left > right ? 1 : 0;
+}
+
+function errorCode(error: unknown): string | null {
+  const code = (error as NodeJS.ErrnoException | null)?.code;
+  return typeof code === 'string' ? code : null;
+}
+
+export function collectFiles(
+  root: string,
+  options: CollectFilesOptions = {},
+): FoundFile[] {
+  if (!fs.existsSync(root)) {
+    return [];
+  }
+  const rootStat = fs.lstatSync(root);
+  if (rootStat.isSymbolicLink()) {
+    throw new Error(`A link was found at "${root}". Links are not allowed.`);
+  }
+  if (!rootStat.isDirectory()) {
+    throw new Error(`Expected a folder at "${root}".`);
+  }
+  const out: FoundFile[] = [];
+
+  const walk = (dir: string, prefix: string): void => {
+    const entries = fs
+      .readdirSync(dir, { withFileTypes: true })
+      .sort((left, right) => compareNames(left.name, right.name));
+    for (const entry of entries) {
+      if (options.skipNames?.has(entry.name)) {
+        continue;
+      }
+      const absolutePath = path.join(dir, entry.name);
+      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
+      const stat = fs.lstatSync(absolutePath);
+      if (stat.isSymbolicLink()) {
+        if (options.rejectLinks) {
+          throw new Error(
+            `A link was found at "${relativePath}". Links are not allowed.`,
+          );
+        }
+        continue;
+      }
+      if (stat.isDirectory()) {
+        walk(absolutePath, relativePath);
+      } else if (stat.isFile()) {
+        out.push({ relativePath, absolutePath, size: stat.size });
+      } else {
+        throw new Error(`Unsupported entry at "${relativePath}".`);
+      }
+    }
+  };
+
+  walk(root, '');
+  return out;
+}
+
+export function collectDirectories(
+  root: string,
+  options: CollectFilesOptions = {},
+): string[] {
+  if (!fs.existsSync(root)) {
+    return [];
+  }
+  const rootStat = fs.lstatSync(root);
+  if (rootStat.isSymbolicLink()) {
+    throw new Error(`A link was found at "${root}". Links are not allowed.`);
+  }
+  if (!rootStat.isDirectory()) {
+    throw new Error(`Expected a folder at "${root}".`);
+  }
+  const out: string[] = [];
+  const walk = (dir: string, prefix: string): void => {
+    const entries = fs
+      .readdirSync(dir, { withFileTypes: true })
+      .sort((left, right) => compareNames(left.name, right.name));
+    for (const entry of entries) {
+      const absolutePath = path.join(dir, entry.name);
+      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
+      const stat = fs.lstatSync(absolutePath);
+      if (stat.isSymbolicLink()) {
+        if (options.rejectLinks) {
+          throw new Error(
+            `A link was found at "${relativePath}". Links are not allowed.`,
+          );
+        }
+        continue;
+      }
+      if (stat.isDirectory()) {
+        out.push(relativePath);
+        walk(absolutePath, relativePath);
+      }
+    }
+  };
+  walk(root, '');
+  return out;
+}
+
+export function copyFilePreservingMode(source: string, destination: string): void {
+  fs.copyFileSync(source, destination);
+  fs.chmodSync(destination, fs.statSync(source).mode & 0o777);
+}
+
+export async function sha256File(filePath: string): Promise<string> {
+  const crypto = await import('node:crypto');
+  const hash = crypto.createHash('sha256');
+  await new Promise<void>((resolve, reject) => {
+    const stream = fs.createReadStream(filePath);
+    stream.on('data', (chunk) => {
+      hash.update(chunk);
+    });
+    stream.on('error', reject);
+    stream.on('end', () => resolve());
+  });
+  return hash.digest('hex');
+}
+
+export function statMtimeMsIfExists(filePath: string): number | null {
+  try {
+    return fs.statSync(filePath).mtimeMs;
+  } catch (error) {
+    if (errorCode(error) === 'ENOENT') {
+      return null;
+    }
+    throw error;
+  }
+}
+
+export function readTextIfFile(filePath: string): string | null {
+  try {
+    const stat = fs.lstatSync(filePath);
+    if (!stat.isFile() || stat.isSymbolicLink()) {
+      return null;
+    }
+    return fs.readFileSync(filePath, 'utf8');
+  } catch (error) {
+    if (errorCode(error) === 'ENOENT') {
+      return null;
+    }
+    throw error;
+  }
+}
+
+export function newestInputMtimeMs(
+  root: string,
+  directories: readonly string[],
+  files: readonly string[],
+): number | null {
+  let newest: number | null = null;
+  const consider = (filePath: string): void => {
+    const mtime = statMtimeMsIfExists(filePath);
+    if (mtime !== null && (newest === null || mtime > newest)) {
+      newest = mtime;
+    }
+  };
+
+  const walk = (dir: string): void => {
+    let entries: fs.Dirent[];
+    try {
+      entries = fs.readdirSync(dir, { withFileTypes: true });
+    } catch (error) {
+      if (errorCode(error) === 'ENOENT') {
+        return;
+      }
+      throw error;
+    }
+    for (const entry of entries) {
+      const child = path.join(dir, entry.name);
+      const stat = fs.lstatSync(child);
+      if (stat.isSymbolicLink()) {
+        continue;
+      }
+      if (stat.isDirectory()) {
+        walk(child);
+      } else if (stat.isFile()) {
+        consider(child);
+      }
+    }
+  };
+
+  for (const directory of directories) {
+    walk(path.join(root, directory));
+  }
+  for (const file of files) {
+    consider(path.join(root, file));
+  }
+  return newest;
+}
diff --git a/projects/sanad/product/scripts/lib/lock-utils.ts b/projects/sanad/product/scripts/lib/lock-utils.ts
new file mode 100644
index 0000000..5a98043
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/lock-utils.ts
@@ -0,0 +1,82 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import {
+  acquireDbLock,
+  isProcessAlive,
+  type DbLock,
+} from '../../src/db/lock';
+
+export type LockInspection = {
+  lockPath: string;
+  exists: boolean;
+  running: boolean;
+  stale: boolean;
+  pid: number | null;
+};
+
+function readLockPid(lockPath: string): number | null {
+  try {
+    const raw = fs.readFileSync(lockPath, 'utf8').trim();
+    if (!/^\d+$/.test(raw)) {
+      return null;
+    }
+    const pid = Number.parseInt(raw, 10);
+    return Number.isSafeInteger(pid) && pid > 0 ? pid : null;
+  } catch (error) {
+    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
+      return null;
+    }
+    throw error;
+  }
+}
+
+export function inspectDataDirLock(dataDir: string): LockInspection {
+  const resolvedDir = path.resolve(dataDir);
+  const lockPath = path.join(resolvedDir, 'db.lock');
+  const exists = fs.existsSync(lockPath);
+  if (!exists) {
+    return { lockPath, exists: false, running: false, stale: false, pid: null };
+  }
+  const pid = readLockPid(lockPath);
+  const running = pid !== null && isProcessAlive(pid);
+  return {
+    lockPath,
+    exists: true,
+    running,
+    stale: !running,
+    pid,
+  };
+}
+
+export function closeSanadMessage(action: 'backup' | 'restore' | 'doctor'): string {
+  const verb = action === 'backup' ? 'run the backup' : action === 'restore' ? 'run the restore' : 'check the database';
+  return `Close Sanad first, then ${verb} again.`;
+}
+
+export function assertSanadNotRunning(
+  dataDir: string,
+  action: 'backup' | 'restore',
+): void {
+  const state = inspectDataDirLock(dataDir);
+  if (state.running) {
+    throw new Error(closeSanadMessage(action));
+  }
+}
+
+export function acquireSanadLock(
+  dataDir: string,
+  action: 'backup' | 'restore' | 'doctor',
+): DbLock {
+  const state = inspectDataDirLock(dataDir);
+  if (state.running) {
+    throw new Error(closeSanadMessage(action));
+  }
+  try {
+    return acquireDbLock(dataDir);
+  } catch (error) {
+    if (error instanceof Error && /already running/i.test(error.message)) {
+      throw new Error(closeSanadMessage(action));
+    }
+    throw error;
+  }
+}
diff --git a/projects/sanad/product/scripts/lib/migrations.ts b/projects/sanad/product/scripts/lib/migrations.ts
new file mode 100644
index 0000000..6f75339
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/migrations.ts
@@ -0,0 +1,138 @@
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { PGlite } from '@electric-sql/pglite';
+import { vector } from '@electric-sql/pglite-pgvector';
+import { Client } from 'pg';
+
+export type MigrationRecord = {
+  name: string;
+  sha256: string;
+};
+
+function errorCode(error: unknown): string | null {
+  const code = (error as { code?: unknown } | null)?.code;
+  return typeof code === 'string' ? code : null;
+}
+
+function errorMessage(error: unknown): string {
+  return error instanceof Error ? error.message : String(error);
+}
+
+export function listKnownMigrations(migrationsDir: string): MigrationRecord[] {
+  if (!fs.existsSync(migrationsDir)) {
+    return [];
+  }
+  return fs
+    .readdirSync(migrationsDir, { withFileTypes: true })
+    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
+    .map((entry) => entry.name)
+    .sort((left, right) => (left < right ? -1 : left > right ? 1 : 0))
+    .map((name) => {
+      const raw = fs.readFileSync(path.join(migrationsDir, name), 'utf8');
+      const normalized = raw.replace(/\r\n/g, '\n');
+      const sha256 = crypto
+        .createHash('sha256')
+        .update(normalized, 'utf8')
+        .digest('hex');
+      return { name, sha256 };
+    });
+}
+
+function isMissingMigrationsTable(error: unknown): boolean {
+  return (
+    errorCode(error) === '42P01' ||
+    /relation .*_migrations.* does not exist|no such table.*_migrations/i.test(
+      errorMessage(error),
+    )
+  );
+}
+
+export async function readAppliedMigrationsFromPglite(
+  dbDir: string,
+): Promise<MigrationRecord[]> {
+  if (!fs.existsSync(dbDir)) {
+    return [];
+  }
+  const pglite = new PGlite({ dataDir: dbDir, extensions: { vector } });
+  try {
+    await pglite.waitReady;
+    const result = await pglite.query<MigrationRecord>(
+      'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
+    );
+    return result.rows.map((row) => ({ name: row.name, sha256: row.sha256 }));
+  } catch (error) {
+    if (isMissingMigrationsTable(error)) {
+      return [];
+    }
+    throw error;
+  } finally {
+    await pglite.close();
+  }
+}
+
+export async function readAppliedMigrationsFromPostgres(
+  connectionString: string,
+): Promise<MigrationRecord[]> {
+  const client = new Client({
+    connectionString,
+    connectionTimeoutMillis: 5_000,
+  });
+  await client.connect();
+  try {
+    const result = await client.query<MigrationRecord>(
+      'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
+    );
+    return result.rows.map((row) => ({ name: row.name, sha256: row.sha256 }));
+  } catch (error) {
+    if (isMissingMigrationsTable(error)) {
+      return [];
+    }
+    throw error;
+  } finally {
+    await client.end();
+  }
+}
+
+export type MigrationComparison = {
+  ok: boolean;
+  missing: string[];
+  unknown: string[];
+  changed: string[];
+  newestUnknown: string | null;
+  newestMissing: string | null;
+  appliedCount: number;
+};
+
+export function compareMigrations(
+  applied: readonly MigrationRecord[],
+  known: readonly MigrationRecord[],
+): MigrationComparison {
+  const knownByName = new Map(known.map((item) => [item.name, item.sha256]));
+  const appliedByName = new Map(applied.map((item) => [item.name, item.sha256]));
+  const missing = known
+    .filter((item) => !appliedByName.has(item.name))
+    .map((item) => item.name)
+    .sort();
+  const unknown = applied
+    .filter((item) => !knownByName.has(item.name))
+    .map((item) => item.name)
+    .sort();
+  const changed = applied
+    .filter((item) => {
+      const expected = knownByName.get(item.name);
+      return expected !== undefined && expected !== item.sha256;
+    })
+    .map((item) => item.name)
+    .sort();
+
+  return {
+    ok: missing.length === 0 && unknown.length === 0 && changed.length === 0,
+    missing,
+    unknown,
+    changed,
+    newestUnknown: unknown.length > 0 ? unknown[unknown.length - 1] ?? null : null,
+    newestMissing: missing.length > 0 ? missing[missing.length - 1] ?? null : null,
+    appliedCount: applied.length,
+  };
+}
diff --git a/projects/sanad/product/scripts/lib/restore.ts b/projects/sanad/product/scripts/lib/restore.ts
new file mode 100644
index 0000000..9a2d247
--- /dev/null
+++ b/projects/sanad/product/scripts/lib/restore.ts
@@ -0,0 +1,340 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import {
+  BackupError,
+  beforeRestoreStamp,
+  isValidBackupDirectoryPath,
+  isValidBackupPath,
+  parseBackupManifest,
+  validateManifestMigrations,
+  type BackupManifest,
+} from './backup-format';
+import {
+  collectDirectories,
+  collectFiles,
+  copyFilePreservingMode,
+  sha256File,
+} from './fs-utils';
+import { acquireSanadLock, assertSanadNotRunning } from './lock-utils';
+import { listKnownMigrations } from './migrations';
+
+export type RestoreHooks = {
+  onStep?: (step: string) => void | Promise<void>;
+};
+
+export type RunRestoreOptions = {
+  cwd?: string;
+  dataDir: string;
+  backupDir: string;
+  yes?: boolean;
+  confirm?: () => Promise<boolean> | boolean;
+  now?: Date;
+  hooks?: RestoreHooks;
+};
+
+export type RunRestoreResult = {
+  restored: true;
+  backupDir: string;
+  oldDataDir: string | null;
+  files: number;
+  manifest: BackupManifest;
+};
+
+export class RestoreCancelledError extends Error {
+  constructor(message = 'Restore cancelled. Nothing was changed.') {
+    super(message);
+    this.name = 'RestoreCancelledError';
+  }
+}
+
+function errorMessage(error: unknown): string {
+  return error instanceof Error ? error.message : String(error);
+}
+
+function lstatOrNull(targetPath: string): fs.Stats | null {
+  try {
+    return fs.lstatSync(targetPath);
+  } catch (error) {
+    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
+      return null;
+    }
+    throw error;
+  }
+}
+
+function resolveBackupChild(backupDir: string, relativePath: string): string {
+  if (!isValidBackupPath(relativePath)) {
+    throw new BackupError(`The backup manifest has an unsafe file path: "${relativePath}".`);
+  }
+  const resolvedRoot = path.resolve(backupDir);
+  const resolvedFile = path.resolve(resolvedRoot, ...relativePath.split('/'));
+  const relative = path.relative(resolvedRoot, resolvedFile);
+  if (
+    relative.length === 0 ||
+    relative === '..' ||
+    relative.startsWith(`..${path.sep}`) ||
+    path.isAbsolute(relative)
+  ) {
+    throw new BackupError(`The backup manifest has an unsafe file path: "${relativePath}".`);
+  }
+  return resolvedFile;
+}
+
+function listBackupEntries(backupDir: string): Set<string> {
+  const entries = new Set<string>();
+  const walk = (dir: string, prefix: string): void => {
+    const items = fs.readdirSync(dir, { withFileTypes: true });
+    for (const item of items) {
+      const absolute = path.join(dir, item.name);
+      const relative = prefix ? `${prefix}/${item.name}` : item.name;
+      const stat = fs.lstatSync(absolute);
+      if (stat.isSymbolicLink()) {
+        throw new BackupError(
+          `The backup contains a link at "${relative}". Links are not allowed.`,
+        );
+      }
+      if (stat.isDirectory()) {
+        walk(absolute, relative);
+      } else if (stat.isFile()) {
+        entries.add(relative);
+      } else {
+        throw new BackupError(`The backup contains an unsupported entry at "${relative}".`);
+      }
+    }
+  };
+  walk(backupDir, '');
+  return entries;
+}
+
+export async function validateBackupForRestore(input: {
+  cwd: string;
+  backupDir: string;
+}): Promise<BackupManifest> {
+  const backupDir = path.resolve(input.cwd, input.backupDir);
+  const rootStat = lstatOrNull(backupDir);
+  if (rootStat === null) {
+    throw new BackupError(`The backup folder was not found: "${backupDir}".`);
+  }
+  if (rootStat.isSymbolicLink()) {
+    throw new BackupError('The backup folder is a link. Links are not allowed.');
+  }
+  if (!rootStat.isDirectory()) {
+    throw new BackupError(`The backup path is not a folder: "${backupDir}".`);
+  }
+
+  const actual = listBackupEntries(backupDir);
+  if (!actual.has('manifest.json')) {
+    throw new BackupError('The backup has no manifest.json file.');
+  }
+  const directories = collectDirectories(backupDir, { rejectLinks: true });
+  for (const directory of directories) {
+    if (!isValidBackupDirectoryPath(directory)) {
+      throw new BackupError(
+        `The backup contains an unexpected folder: "${directory}".`,
+      );
+    }
+  }
+  const manifestPath = path.join(backupDir, 'manifest.json');
+  const manifest = parseBackupManifest(fs.readFileSync(manifestPath, 'utf8'));
+
+  const expected = new Set(manifest.files.map((file) => file.path));
+  const actualPayload = new Set(
+    [...actual].filter((entry) => entry !== 'manifest.json'),
+  );
+  const extra = [...actualPayload]
+    .filter((entry) => !expected.has(entry))
+    .sort();
+  if (extra.length > 0) {
+    throw new BackupError(`The backup contains an extra file: "${extra[0]}".`);
+  }
+  const missing = [...expected]
+    .filter((entry) => !actualPayload.has(entry))
+    .sort();
+  if (missing.length > 0) {
+    throw new BackupError(`The backup is missing a file: "${missing[0]}".`);
+  }
+
+  for (const file of manifest.files) {
+    const absolute = resolveBackupChild(backupDir, file.path);
+    const stat = lstatOrNull(absolute);
+    if (stat === null || !stat.isFile()) {
+      throw new BackupError(`The backup is missing a file: "${file.path}".`);
+    }
+    if (stat.size !== file.size) {
+      throw new BackupError(
+        `The backup file "${file.path}" has the wrong size (expected ${file.size}, found ${stat.size}).`,
+      );
+    }
+    const hash = await sha256File(absolute);
+    if (hash !== file.sha256) {
+      throw new BackupError(
+        `The backup file "${file.path}" does not match its checksum.`,
+      );
+    }
+  }
+
+  const known = listKnownMigrations(path.join(input.cwd, 'db', 'migrations'));
+  validateManifestMigrations(manifest, known);
+  return manifest;
+}
+
+function verifyRestoredFiles(
+  restoringDir: string,
+  manifest: BackupManifest,
+): void {
+  const found = collectFiles(restoringDir, { rejectLinks: true });
+  const foundNames = found.map((file) => file.relativePath).sort();
+  const expectedNames = manifest.files.map((file) => file.path).sort();
+  if (foundNames.length !== expectedNames.length) {
+    throw new BackupError('The restored copy does not contain the expected files.');
+  }
````

Cut off after 3000 of 17201 lines. See the rest with: git show f8a3ae3
