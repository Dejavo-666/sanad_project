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
