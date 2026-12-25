# Logbook — task 28-hardening (joining builder)

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/playwright.config.ts | Changed | Restored full Playwright config: all specs, phone/tablet/desktop projects, server on `-H 127.0.0.1` | Full browser checks; joining brief |
| 2 | projects/sanad/product/tests/e2e/full.spec.ts | Created (earlier attempt this round) | Six numbered journey tests (1–6, Arabic for 1 and 6, phone; desktop 1 and 4), nine-menu/console/scripted-AI assertions | Builder note 11 |
| 3 | projects/sanad/product/tests/e2e/journey-steps.ts | Created (earlier attempt this round) | Shared journey steps used by `journeys.spec.ts` and `full.spec.ts` | Joining point 3 |
| 4 | projects/sanad/product/tests/e2e/journeys.spec.ts | Changed (earlier attempt this round) | Uses shared `runJourney` instead of duplicating steps | Joining point 3 |
| 5 | projects/sanad/product/tests/e2e/full-helpers.ts | Created (earlier attempt this round) | Menu, console/scripted-AI, safety-stop, quiz and sign-in helpers | Builder note 11 |
| 6 | projects/sanad/product/tests/e2e/full-repair.ts | Created (earlier attempt this round) | Repair journey helper (photo, two questions, manual, guide, workspace, record) | Builder note 11 |
| 7 | projects/sanad/product/tests/e2e/full-learning.ts | Created (earlier attempt); Changed this continuation | Learning journey; now closes learner page before test server restart and creates a fresh page after health to avoid `ERR_CONNECTION_REFUSED` console errors | Run 1 F2 fix |
| 8 | projects/sanad/product/tests/e2e/smoke.spec.ts | Changed | Added real broken-`.env` production server test; health JSON expectation | Joining; start-up settings check |
| 9 | projects/sanad/product/tests/e2e/security.spec.ts | Changed | Manifest/icons headers, localhost/network probe, richer CSP diagnostics | Joining; manifest/loopback checks |
| 10 | projects/sanad/product/tests/e2e/hardening-env.ts | Changed | Records CSP violation source/sample/line/column | Diagnose CSP violations |
| 11 | projects/sanad/product/tests/e2e/skills-helpers.ts | Changed | Test server start includes `-H 127.0.0.1` | Loopback-only server |
| 12 | projects/sanad/product/tests/e2e/lesson-editor.spec.ts | Changed | Test server start includes `-H 127.0.0.1` | Loopback-only server |
| 13 | projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts | Changed | Test server start includes `-H 127.0.0.1` | Loopback-only server |
| 14 | projects/sanad/product/src/lib/zod.ts | Created | Shared Zod entry with `z.config({ jitless: true })` | Remove CSP-blocked Zod JIT eval |
| 15 | projects/sanad/product/src/lib/diagram-spec.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 16 | projects/sanad/product/src/modules/projects/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 17 | projects/sanad/product/src/modules/records/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 18 | projects/sanad/product/src/modules/identification/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 19 | projects/sanad/product/src/modules/manual-search/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 20 | projects/sanad/product/src/modules/guides/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 21 | projects/sanad/product/src/modules/documents/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 22 | projects/sanad/product/src/modules/assistant/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 23 | projects/sanad/product/src/modules/expert/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 24 | projects/sanad/product/src/modules/skills/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 25 | projects/sanad/product/src/modules/farm/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 26 | projects/sanad/product/src/modules/regions/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 27 | projects/sanad/product/src/modules/visuals/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 28 | projects/sanad/product/src/modules/studio/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 29 | projects/sanad/product/src/modules/lesson-editor/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 30 | projects/sanad/product/src/modules/academy/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 31 | projects/sanad/product/src/modules/academy/types-practicals.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 32 | projects/sanad/product/src/modules/search/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 33 | projects/sanad/product/src/modules/plans/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 34 | projects/sanad/product/src/modules/accounts/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 35 | projects/sanad/product/src/modules/moderation/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 36 | projects/sanad/product/src/modules/fixes/types.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 37 | projects/sanad/product/src/modules/community/schemas.ts | Changed | Imports `z` from `@/lib/zod` | Zod JIT off |
| 38 | projects/sanad/product/src/components/ui/button.tsx | Changed | High-contrast disabled classes (`bg-muted`/`text-muted`) | Axe contrast in loading/disabled states |
| 39 | projects/sanad/product/src/app/globals.css | Changed | `overflow-wrap: anywhere` on `html` | Long user text at 200% text |
| 40 | projects/sanad/product/src/modules/community/components/CommunityFeedControls.tsx | Changed | Search wrapper `min-w-0 flex-1` instead of `min-w-[12rem]` | 200% text phone overflow |
| 41 | projects/sanad/product/next.config.ts | Changed | `htmlLimitedBots: /.*/` | Localized `<title>` in initial HTML; axe title |
| 42 | projects/sanad/product/tests/e2e/concise-reporter.mjs | Deleted (earlier attempt; listed in DELETE.txt then removed) | Removed temporary debug reporter | Cleanup |
| 43 | projects/sanad/product/tests/unit/zz-debug-seed.test.ts | Deleted (earlier attempt; listed in DELETE.txt then removed) | Removed leftover debug seed test | Cleanup |
| 44 | projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx | Changed (earlier attempt this round) | Heading levels for editor sections (h2/h3) | Axe/heading findings from browser runs |
| 45 | projects/sanad/product/src/modules/documents/components/DocumentCard.tsx | Changed (earlier attempt this round) | Card heading level (h2) | Heading-order findings from browser runs |
| 46 | projects/sanad/product/src/components/ui/dialog.tsx | Changed (earlier attempt this round) | Focus trap/return and scrollable body tab stop fixes | Accessibility dialog findings |
| 47 | projects/sanad/product/src/components/ui/section.tsx | Changed (earlier attempt this round) | Configurable heading level and generated accessible heading id | Heading-order findings |
| 48 | projects/sanad/product/src/modules/community/profile.ts | Changed (this continuation) | Added `getCommunitySetupState` (profile/rules readiness) | Avoid expected 409 console errors in share flow (run 1 F3) |
| 49 | projects/sanad/product/src/modules/community/service.ts | Changed (this continuation) | Re-exports `getCommunitySetupState` and its type | Share page setup check |
| 50 | projects/sanad/product/src/app/[locale]/(app)/community/new/page.tsx | Changed (this continuation) | Loads community setup state and passes it to `ShareForm` | Avoid expected 409 console errors (run 1 F3) |
| 51 | projects/sanad/product/src/modules/community/components/ShareForm.tsx | Changed (this continuation) | Accepts setup props, checks setup before POST, keeps 409 fallback; uses selected-photos helper | Run 1 F3; stay under 400 lines |
| 52 | projects/sanad/product/src/modules/community/components/share-form-utils.ts | Changed (this continuation) | Added `selectedSharePhotos` helper moved from `ShareForm` | Keep component under 400 lines |
| 53 | projects/sanad/product/src/modules/admin/components/UsageCharts.tsx | Changed (this continuation) | Scrollable table wrapper gets `role="region"`, label and `tabIndex={0}` | Fix run 4 phone axe `scrollable-region-focusable` on `/en/admin/usage` |
| 54 | projects/sanad/product/src/modules/farm/components/FarmLayout.tsx | Changed (this continuation) | Scrollable drawing wrapper gets `role="region"`, label and `tabIndex={0}` | Same phone axe pattern on horizontally scrollable farm drawing |
| 55 | .handoff/QUICK-TESTS.txt | Created/updated | Temporary quick-check list; left empty before final hand-off | Worker check workflow |
| 56 | .handoff/REPORT.md | Created | Joining builder report, checks, remaining failure and owner try list | Required hand-off |
| 57 | .handoff/LOGBOOK.md | Created | This logbook | Required hand-off |
| 58 | .handoff/MISTAKES-CHECK.md | Updated | Whole-task answers with current proof paths and check results | Required hand-off and mistakes gate |

---
# Builder 1

# Logbook — task 28-hardening, builder 1

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/proxy.ts | Changed | Nonce + CSP on next-intl request/response; matcher skips static extensions and keeps locale dot pages | Builder note 2; catch-all dot address CSP fix |
| 2 | projects/sanad/product/src/server/security-headers.ts | Created | CSP builder, static security headers, Permissions-Policy and https-only HSTS | Builder note 2 |
| 3 | projects/sanad/product/next.config.ts | Changed | `headers()` applies static security headers to every path | Builder note 2 |
| 4 | projects/sanad/product/src/instrumentation.ts | Changed | Calls `getEnv()` before the jobs runner; one-line error and exit 1; skips build/Vitest | Builder note 3 (start-up settings) |
| 5 | projects/sanad/product/src/server/http.ts | Changed | Marks `apiRoute` handlers with non-enumerable auth symbol; private/no-store default cache | Builder notes 2 and 3 |
| 6 | projects/sanad/product/src/server/log.ts | Changed | Central redaction of sensitive keys, non-code strings, API keys, errors and buffers | Builder note 4 |
| 7 | projects/sanad/product/src/server/rate-limit.ts | Changed | Shared atomic rate-limit key helpers and safe deletion helper used by new limits | Builder note 4 |
| 8 | projects/sanad/product/src/app/api/account/export/route.ts | Changed | `nosniff`, download filename and private/no-store headers | Builder note 2 |
| 9 | projects/sanad/product/src/app/[locale]/layout.tsx | Changed | Passes selected client message namespaces to `NextIntlClientProvider` | Builder note 8 |
| 10 | projects/sanad/product/src/i18n/client-messages.ts | Created | Constant client namespace list and selector | Builder note 8 |
| 11 | projects/sanad/product/src/app/globals.css | Changed | Visible focus ring and reduced-motion media query | Builder note 7 |
| 12 | projects/sanad/product/messages/en/workspace.json | Changed | Added `step.photoAlt` | Builder note 7 (AI/person photo alt text) |
| 13 | projects/sanad/product/messages/ar/workspace.json | Changed | Added `step.photoAlt` in Arabic | Builder note 7 |
| 14 | projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx | Changed | Photo alt uses note or `step.photoAlt`; workspace step picture eager (`loading="eager"`) | Builder notes 7 and 8 |
| 15 | projects/sanad/product/src/modules/search/service.ts | Changed | Explicit page-locale override for search caller/results | Builder note 14 |
| 16 | projects/sanad/product/src/modules/search/photo-job.ts | Changed | Photo-search job uses payload locale for prompts and follow-up search | Builder note 14 |
| 17 | projects/sanad/product/src/modules/search/photo.ts | Changed | Accepts and stores locale in photo-search job payload | Builder note 14 |
| 18 | projects/sanad/product/src/modules/search/types.ts | Changed | Optional locale field on photo-search job payload | Builder note 14 |
| 19 | projects/sanad/product/src/modules/search/suggestions.ts | Changed | Supports explicit page-locale option for suggestions | Builder note 14 |
| 20 | projects/sanad/product/src/app/api/search/route.ts | Changed | Reads explicit query locale or `x-locale` and passes to search/suggestions | Builder note 14 |
| 21 | projects/sanad/product/src/app/api/search/photo/route.ts | Changed | Reads `x-locale` and passes locale to photo-search job | Builder note 14 |
| 22 | projects/sanad/product/src/app/[locale]/(app)/search/page.tsx | Changed | Passes page locale into server-side search | Builder note 14 |
| 23 | projects/sanad/product/src/modules/search/components/SearchWorkspace.tsx | Changed | Sends `x-locale` for "Show all" request | Builder note 14 |
| 24 | projects/sanad/product/src/modules/search/components/PhotoSearchPanel.tsx | Changed | Sends `x-locale` for photo search and re-search | Builder note 14 |
| 25 | projects/sanad/product/src/modules/search/components/SearchBox.tsx | Changed | Sends `x-locale` for suggestion requests | Builder note 14 |
| 26 | projects/sanad/product/src/modules/assistant/service.ts | Changed | Per-user assistant message rate limit key and enforcement | Builder note 4 |
| 27 | projects/sanad/product/src/modules/identification/service.ts | Changed | Per-user identification rate limit key and enforcement | Builder note 4 |
| 28 | projects/sanad/product/src/modules/guides/service.ts | Changed | Per-user guide request/remake rate limit key and enforcement | Builder note 4 |
| 29 | projects/sanad/product/src/modules/records/service.ts | Changed | Per-user record summary rate limit key and enforcement | Builder note 4 |
| 30 | projects/sanad/product/src/modules/skills/service-precheck.ts | Changed | Per-user skills pre-check rate limit key and enforcement | Builder note 4 |
| 31 | projects/sanad/product/src/modules/visuals/service.ts | Changed | Per-user visual plan/illustration rate limit key and enforcement | Builder note 4 |
| 32 | projects/sanad/product/src/modules/farm/service.ts | Changed | Per-user farm plan rate limit key and enforcement | Builder note 4 |
| 33 | projects/sanad/product/src/modules/projects/user-data.ts | Changed | Deletes assistant, identification and visual rate-limit keys on user-data deletion | R37 / builder note 4 |
| 34 | projects/sanad/product/src/modules/guides/user-data.ts | Changed | Deletes guide rate-limit key on user-data deletion | R37 / builder note 4 |
| 35 | projects/sanad/product/src/modules/records/user-data.ts | Changed | Deletes record-summary rate-limit key on user-data deletion | R37 / builder note 4 |
| 36 | projects/sanad/product/src/modules/farm/user-data.ts | Changed | Deletes farm-plan rate-limit key on user-data deletion | R37 / builder note 4 |
| 37 | projects/sanad/product/src/modules/skills/user-data.ts | Changed | Deletes skills pre-check rate-limit key on user-data deletion | R37 / builder note 4 |
| 38 | projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts | Changed | Seeds and checks the new per-user rate-limit keys are removed | R37 / builder note 4 |
| 39 | projects/sanad/product/docs/SECURITY.md | Created | Protection model, headers, AI, limits/job table, logs, backups, what is not protected and reporting | Builder note 10 |
| 40 | projects/sanad/product/scripts/performance-data.ts | Created | Seeded test data (300 projects, 5,000 passages, 200 posts) and script runner | Builder note 8 |
| 41 | projects/sanad/product/tests/unit/authorization-table.ts | Created | Expected access for every API route file/method, with documented exceptions | Builder note 3 |
| 42 | projects/sanad/product/tests/unit/authorization-fixtures.ts | Changed | Expanded shared ownership fixture (group/member, invite, notice/case, practical submission, guide/measurement/identification/record/link, studio piece/report) | Builder notes 3 and 14 |
| 43 | projects/sanad/product/tests/unit/authorization-owned-cases.ts | Created | Names every owner route's fixture and supplies all 68 owner-method cases | Builder note 3 |
| 44 | projects/sanad/product/tests/unit/authorization.test.ts | Changed | Route registry checks, role/cross-site/ownership cases and owner-fixture coverage check | Builder note 3 |
| 45 | projects/sanad/product/tests/unit/job-limits.test.ts | Created | Checks job registry against documented limits/reasons table | Builder note 4 |
| 46 | projects/sanad/product/tests/unit/log-privacy.test.ts | Created | Marker privacy test for log formatter/upload/API failure | Builder note 4 |
| 47 | projects/sanad/product/tests/unit/performance.test.ts | Created | Fixed query-count test for main list pages at 10 and 300 rows | Builder note 8 |
| 48 | projects/sanad/product/tests/unit/client-messages.test.ts | Created | Checks every client-reachable `useTranslations` namespace is in the constant list | Builder note 8 |
| 49 | projects/sanad/product/tests/unit/search/page-language-route.test.ts | Created | English/Arabic profile-versus-page language and explicit override tests | Builder note 14 |
| 50 | projects/sanad/product/tests/unit/stubs/next-intl-setup.ts | Changed | Gives each Vitest worker an isolated temporary `DATA_DIR` | Avoid cross-worker PGlite lock race found by fresh-page/guide-page tests |
| 51 | projects/sanad/product/tests/e2e/page-list.ts | Created | Builds page list from files with test addresses/roles and fails on mismatch | Builder notes 7 and 13 |
| 52 | projects/sanad/product/tests/e2e/hardening-env.ts | Changed | Own port-3106 server/env helpers, reusable role sign-in cookie cache and profile-language redirect wait | Builder notes 2 and 7; test reliability |
| 53 | projects/sanad/product/tests/e2e/hardening-helpers.ts | Created | Re-exports hardening environment and seed helpers | Builder notes 2 and 7 |
| 54 | projects/sanad/product/tests/e2e/hardening-seed.ts | Changed | Prepared hardening data set; corrected certificate code to valid 12-character code | Builder notes 2 and 7 |
| 55 | projects/sanad/product/tests/e2e/security.spec.ts | Changed | Headers/CSP/all-pages/dotted unknown address/XSS/viewers/audio/suggestion frame/first-load script budget | Builder notes 2 and 8 |
| 56 | projects/sanad/product/tests/e2e/accessibility-helpers.ts | Created | Axe, heading, alt, iframe-title and focus-outline helpers | Builder note 7 |
| 57 | projects/sanad/product/tests/e2e/accessibility-keyboard.ts | Changed | Keyboard journey with profile-locale sign-in redirect handling | Builder note 7 |
| 58 | projects/sanad/product/tests/e2e/accessibility.spec.ts | Changed | Page axe sweep, pressed-part checks, keyboard, 200% text, reduced motion; cached sign-in for More menu | Builder note 7 |
| 59 | projects/sanad/product/src/server/instrumentation-placeholder.ts | Deleted (listed in DELETE.txt) | Removed empty leftover file | Earlier attempt cleanup |
| 60 | .handoff/DELETE.txt | Created | Lists the old path of the leftover placeholder file | Rule 10 |
| 61 | .handoff/QUICK-TESTS.txt | Created | Temporary list for quick targeted check, then emptied before the full run | Worker check workflow |
| 62 | .handoff/REPORT.md | Created | Hand-off report for builder 1 | Required hand-off file |
| 63 | .handoff/LOGBOOK.md | Created | This logbook | Required hand-off file |
| 64 | .handoff/MISTAKES-CHECK.md | Changed | Completed/updated proof rows for every mistake item | Required hand-off file |
| 65 | .handoff/MISTAKES-CHECK.md | Changed | Replaced the gate-flagged proof text with existing product file paths and wf-check pass evidence for all 14 items | MISTAKES-CHECK gate fix |
| 66 | .handoff/REPORT.md | Changed | Recorded the latest passing wf-check output and the proof-only gate fix | Required hand-off report update |

---
# Builder 2

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | start-sanad.cmd | created | Double-click batch file: cd to its folder, finds Node 24, explains nodejs.org/version 24 (LTS), runs node scripts\start.ts, pauses on errors | Builder note 5 start by double-click |
| 2 | .gitattributes | created | `*.cmd text eol=crlf` | Keep start-sanad.cmd CRLF |
| 3 | .gitignore | changed | Added `backups/` and ignored local probe files | Keep backups and probes out of git |
| 4 | package.json | changed | Added/replaced scripts start, prebuild, pretest, backup, restore, doctor, icons | Builder note 0 commands; prebuild/pretest regenerate icon PNGs with sharp before builds/tests |
| 5 | playwright.config.ts | changed | Server command now includes `-H 127.0.0.1` | Listen only on the computer |
| 6 | src/app/api/health/route.ts | changed | Answers `{ ok: true, app: 'sanad' }` with no-store and force-dynamic | Start/doctor recognise Sanad and not another program |
| 7 | scripts/lib/start-steps.ts | created | Pure start decisions: dotenv parsing, port, health classification, secret line update, install/build checks, browser/server args | Builder note 5; unit-testable before node_modules exists |
| 8 | scripts/lib/start-runtime.ts | created | Node-only helpers for start.ts (files, health probe, port check, commands, browser, log, wait) | Keep start.ts small and under line limit |
| 9 | scripts/start.ts | created | Real start flow: health first, .env/secret, npm ci, build when needed, start Next on 127.0.0.1, wait up to 90s, open browser, handle Ctrl+C, early server line, log errors | Builder note 5 |
| 10 | scripts/lib/env.ts | created | Shared loadLocalEnv/readDotEnv helper | One .env loader for all scripts |
| 11 | scripts/lib/script-log.ts | created | Plain-English error helper and detailed log append under DATA_DIR/logs/scripts.log | Detailed errors to log file |
| 12 | scripts/lib/fs-utils.ts | created | File collection, directories, hashing, modes, newest mtime helpers | Shared by backup/restore/doctor |
| 13 | scripts/lib/migrations.ts | created | Reads known migration files and applied _migrations from PGlite/PostgreSQL, compares migrations | Backup manifest and doctor migration checks |
| 14 | scripts/lib/backup-format.ts | created | Manifest format/types, path validation, safe manifest parse, migration reference validation | Restore refuses damaged/unsafe/newer backups |
| 15 | scripts/lib/backup.ts | created | Consistent cold copy of db/files to .partial, hashes copy vs source, disk/lock checks, migrations, manifest last, rename | Builder note 6 backup |
| 16 | scripts/backup.ts | created | CLI for npm run backup, --to, plain-English success/refusal messages and logging | Builder note 6 command |
| 17 | scripts/lib/restore.ts | created | Full pre-validation, lock, copy to .restoring, verify, swap with .before-restore and rollback; confirmation support | Builder note 6 restore |
| 18 | scripts/restore.ts | created | CLI for npm run restore -- <folder> [--yes], typed prompt, old-data message, logging | Builder note 6 command |
| 19 | scripts/lib/lock-utils.ts | created | Inspects db.lock, formats Close Sanad first message, wraps acquireDbLock | App-stopped checks for backup/restore/doctor |
| 20 | scripts/lib/doctor-support.ts | created | Doctor argument/disk/space/writable/env/port/AI checks and error descriptions | Keep doctor.ts small |
| 21 | scripts/lib/doctor.ts | created | Doctor checks Node, libraries, .env names, secret length, APP_URL, disk, data folder, lock, DB/migrations, build, port, AI key; exit 1 on Problem | Builder note 6 doctor |
| 22 | scripts/doctor.ts | created | CLI for npm run doctor [-- --offline] and report formatting | Builder note 6 command |
| 23 | scripts/icons.ts | created | Sharp renders icon-192/512, padded maskable-512 and apple-icon.png 180 from public/icons/icon.svg | Builder note 9 icon script |
| 24 | src/app/manifest.ts | created | Web app manifest: brand name, id/start_url '/', standalone, dir auto, token colours, PNG 192/512/maskable and SVG icons | Builder note 9 home screen |
| 25 | public/icons/icon.svg | created | 512 viewBox Sanad teal/white S icon source | Icon source for script/manifest |
| 26 | public/icons/icon-192.png | created | Placeholder 192 SVG-shaped source file; regenerated as real PNG by icons script/pretest/prebuild | Manifest 192 icon (binary cannot be written by this run's text tools) |
| 27 | public/icons/icon-512.png | created | Placeholder 512 source file; regenerated as real PNG by icons script | Manifest 512 icon |
| 28 | public/icons/icon-maskable-512.png | created | Placeholder 512 source file; regenerated as real PNG with free edge by icons script | Maskable 512 icon |
| 29 | src/app/apple-icon.png | created | Placeholder 180 source file; regenerated as real 180 PNG by icons script | Apple touch icon convention |
| 30 | docs/ARCHITECTURE.md | created | Text architecture, request/job flow, data locations, AI checks, add field/country/provider/language steps with real files | Builder note 10 |
| 31 | docs/GOING-ONLINE.md | created | PostgreSQL, S3-compatible storage contract, HTTPS, email, separate worker safety, backups, legal checklist, not-ready list | Builder note 10 |
| 32 | docs/GUIDE.en.md | created | English guide placeholder with the brief's headings | Content lane will write text |
| 33 | docs/GUIDE.ar.md | created | Arabic guide placeholder with the translated headings | Content lane will write text |
| 34 | README.md | changed | Short double-click start, commands, backup/restore/doctor/icons and document links | Builder note 10 README |
| 35 | scripts/migrate.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv | Shared .env loading |
| 36 | scripts/reset-password.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv; removed duplicate | Shared .env loading |
| 37 | scripts/make-admin.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv; removed duplicate | Shared .env loading |
| 38 | scripts/ai-check.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv | Shared .env loading |
| 39 | scripts/evaluate.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv | Shared .env loading |
| 40 | scripts/evaluate-judge.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv | Shared .env loading |
| 41 | scripts/academy/critic.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv | Shared .env loading |
| 42 | scripts/academy/import-pictures.ts | changed | Uses shared scripts/lib/env.ts loadLocalEnv | Shared .env loading |
| 43 | tests/e2e/smoke.spec.ts | changed | Health expectation now `{ ok: true, app: 'sanad' }` | Intentional health answer change |
| 44 | tests/unit/scripts/start-steps.test.ts | created | Tests pure start decisions and tables | Builder note 5/run checks |
| 45 | tests/unit/scripts/start.test.ts | created | Runs real start.ts in a temp folder named `Sanad test (1) & co` for first/second start, key preservation, port held, early-exit line | Done-when crash/port cases |
| 46 | tests/unit/scripts/script-inputs.test.ts | created | Tests backup/restore args, shared .env loader, ASCII start files and command/lock settings | Guard start/script inputs |
| 47 | tests/unit/scripts/backup-restore.test.ts | created | Real PGlite user/project/photo/document backup, changes, restore comparison; damaged/missing/extra/manifest/traversal/newer hash/lock/rollback/cancel/disk cases | Builder note 6 tests |
| 48 | tests/unit/scripts/doctor.test.ts | created | Tests doctor lines, no secret leakage, missing/short secret, running lock, AI zero-cost check/mapping, offline, disk and args | Builder note 6 tests |
| 49 | tests/unit/docs/documents.test.ts | created | Tests doc paths/commands/settings/links, guide heading parity, made-up country pack steps | Builder note 10 docs test (link to missing SECURITY fails until join) |
| 50 | tests/unit/manifest.test.ts | created | Tests manifest brand/fields/colours/icons and icon dimensions/script | Builder note 9 tests |
| 51 | src/app/apple-icon.tsx | created (ignored, not shipped) | Temporary generated-icon experiment; ignored and left out of commit | Not part of the deliverable |
| 52 | public/icons/crlf-test.txt | created (ignored, not shipped) | Local encoding probe file | Not part of the deliverable |
| 53 | public/icons/encoding-test.txt | created (ignored, not shipped) | Local encoding probe file | Not part of the deliverable |
| 54 | .handoff/MISTAKES-CHECK.md | changed | Rewrote the five gate-rejected proof rows (M6, M14, M28, R17, R54) with existing product file paths and run 12 results | Fix mistakes gate failures |
| 55 | .handoff/REPORT.md | changed | Added the gate fix round section explaining the five corrected proofs and no product changes | Record required hand-off corrections |
| 56 | .handoff/LOGBOOK.md | changed | Added rows 54-56 for the gate fix round hand-off updates | Keep logbook current |
