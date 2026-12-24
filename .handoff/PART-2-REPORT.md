# Builder 2 report: start, backup, restore, doctor, manifest, documents

## Summary

I built the parts around the app: the double-click start file and Node start script, cold backup/restore/doctor tools with locking and hashes, the home-screen manifest and Sharp icon script, and the English architecture/going-online/README documents plus the two guide placeholders and their tests. The final full `wf-check` (run 12) passed typecheck, lint, 3156 of 3157 unit tests and the production build; the one failing test is the intentional `README.md` link to `docs/SECURITY.md`, which belongs to builder 1 and is documented below.

## What was done

### 1. Starting (`start-sanad.cmd`, `scripts/start.ts`, health answer)

- Added `start-sanad.cmd`: ASCII batch file, `cd /d "%~dp0"`, finds Node and checks main version 24, explains `https://nodejs.org` and "version 24 (LTS)" with `pause` if Node is missing or wrong, then runs `node scripts\start.ts` and pauses on a non-zero exit. Added `.gitattributes` with `*.cmd text eol=crlf`.
- Added `scripts/lib/start-steps.ts` with pure decisions: dotenv parsing (comments, quotes, CRLF, BOM, `export`), port from `APP_URL` (default 3000; invalid URL refused), health JSON classification (`{ ok: true, app: 'sanad' }` vs another program), secret missing/empty detection and byte-preserving `BETTER_AUTH_SECRET` line update, dependency install decision (`node_modules` missing or `package-lock.json` newer than `node_modules/.package-lock.json`), build decision (no/empty `.next/BUILD_ID` or newer file in `src`, `messages`, `content`, `db`, `public`, `next.config.ts`, `package-lock.json`), Node 24 check, `next start -H 127.0.0.1 -p <port>` arguments, and browser launch commands.
- Added `scripts/lib/start-runtime.ts` (Node-only helpers: health probe over localhost then 127.0.0.1, port-in-use check, `npm` command with `shell: true` only on Windows and fixed args, browser open, buffered/streamed server output, start log, readiness wait) and kept `scripts/start.ts` to orchestration:
  1. If Sanad's health answer is already there: open browser, stop.
  2. If another program answers or holds the port: plain message, stop; no alternate port.
  3. Create `.env` from `.env.example` if absent; fill an empty/missing `BETTER_AUTH_SECRET` with 32 random bytes (base64url) via a temporary file rename, preserving every other byte/line ending; never print the secret.
  4. `npm ci --ignore-scripts` when needed; `npm run build` when needed (removes stale `BUILD_ID` before a rebuild so an unfinished build never counts).
  5. Start `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p <port>` with the same Node, wait up to 90 s for health, open `http://localhost:<port>`, print the exact running/stop instruction, forward Ctrl+C/SIGTERM (on Windows the console group receives Ctrl+C directly and the script does not hard-kill the child), and stop with the server's code if it exits early while showing the line it printed.
  6. Unexpected errors are logged with stack details under `DATA_DIR/logs/scripts.log`; the console gets a short plain-English line.
- Changed `src/app/api/health/route.ts` to force-dynamic JSON `{ ok: true, app: 'sanad' }` with `Cache-Control: no-store`.
- Changed `package.json` `"start"` to `"next start -H 127.0.0.1"`, added `backup`, `restore`, `doctor`, `icons` scripts (plus `prebuild`/`pretest`, see the icon note below), and changed `playwright.config.ts` server command to include `-H 127.0.0.1`.
- Updated `tests/e2e/smoke.spec.ts` to expect the new health object (changed on purpose).

### 2. Backup, restore and doctor

- Added shared `scripts/lib/` helpers: `env.ts` (`loadLocalEnv`/`readDotEnv`), `script-log.ts` (detailed log file + plain message), `fs-utils.ts` (directory walk with symlink refusal, files/directories, copy preserving mode, SHA-256, newest input mtime), `migrations.ts` (known migration files with CRLF-normalised hashes; read applied `_migrations` rows from PGlite or PostgreSQL; compare missing/unknown/changed), `lock-utils.ts` (db.lock inspection, "Close Sanad first" messages, `acquireDbLock` wrappers), `backup-format.ts` (format v1 manifest types/serialiser and strict parser with safe `db/`/`files/` relative paths and migration validation), `backup.ts`, `restore.ts`, `doctor-support.ts`, `doctor.ts`.
- Refactored the 8 existing scripts that had copied `.env` loading (`scripts/migrate.ts`, `reset-password.ts`, `make-admin.ts`, `ai-check.ts`, `evaluate.ts`, `evaluate-judge.ts`, `academy/critic.ts`, `academy/import-pictures.ts`) to use `scripts/lib/env.ts`.
- `scripts/backup.ts` / `scripts/lib/backup.ts`: default `backups/sanad-YYYY-MM-DD-HHmm`, `--to <folder>`/`--to=`, refuses target inside `DATA_DIR` and existing target/partial, checks free disk space first, holds the database lock, copies only `db` and `files` (skips `db.lock`; excludes logs/temporary files), copies directory tree and file modes, hashes the copied file and compares with the source, writes manifest last into `<name>.partial`, then renames. Manifest has format version, app version from `package.json`, ISO date, database type, applied migration names/hashes, and every file's relative path/size/SHA-256. With `DATABASE_URL` set, saves `files` only and prints that PostgreSQL needs `pg_dump`. Prints the readable/private/no-`.env` warning.
- `scripts/restore.ts` / `scripts/lib/restore.ts`: checks Sanad stopped first, validates the entire backup before touching data (manifest shape, safe relative paths, no links, no extra/missing files, sizes/SHA-256, known migration names and hashes; names the newest unknown migration), asks for typed `yes` unless `--yes`, then locks and copies to `<DATA_DIR>.restoring`, verifies the copy hashes/sizes, renames current data to `<DATA_DIR>.before-restore-<date>` and swaps in the copy. Any failure cleans the restoring folder and rolls the old data back; old data is kept.
- `scripts/doctor.ts` / `scripts/lib/doctor.ts`: checks Node 24, `node_modules`, `.env` (names only, never values), secret length, `APP_URL` validity, free disk space (warns below 2 GB), data folder writability (no write probe while Sanad runs), lock state (running/stale), database/migrations without migrating (skips while locked/running; PGlite or PostgreSQL), build freshness, port (Sanad vs another program vs free), and the Gemini key via a free `GET /v1beta/models?pageSize=1` with `x-goog-api-key` (maps 400/401/403/404 refused, 429 rate limit, 5xx service problem, network error; `--offline` omits the AI check entirely). Prints `OK:`/`Warning:`/`Problem:` lines with advice and exits 1 on any Problem. `scripts/lib/doctor-support.ts` holds smaller checks.
- Added `.gitignore` entry `backups/`.

### 3. Home screen manifest and icons

- Added `src/app/manifest.ts`: `name` and `short_name` from `BRAND.name.en`, `id: '/'`, `start_url: '/'`, `scope: '/'`, `display: 'standalone'`, `dir: 'auto'`, page/primary token colours `#f4f7f8`/`#0b5563`, icons 192x192 PNG, 512x512 PNG, 512x512 maskable PNG, and `icon.svg`; no service worker/offline claim.
- Added `public/icons/icon.svg` (Sanad teal/white S mark) and `scripts/icons.ts` using Sharp to make `public/icons/icon-192.png`, `icon-512.png`, padded `icon-maskable-512.png` and `src/app/apple-icon.png` (180x180). `package.json` has `"icons": "tsx scripts/icons.ts"`.
- **Important environment limitation:** this run's file tools can only write text and I may run only `wf-check`, so the four `.png` files currently in the source tree are SVG-backed placeholders with the right nominal dimensions; `src/app/apple-icon.png` was also rejected by Next's PNG decoder during a build until Sharp generated it. I added `"prebuild": "tsx scripts/icons.ts"` and `"pretest": "tsx scripts/icons.ts"` to `package.json` so every test/build (including wf-check and the full checks in CI) rewrites these files to real PNGs from the SVG before using them; that is how the final build and manifest test passed. The joining builder should run `npm run icons` once in a normal shell and commit the real binary PNGs (see For the joining builder).

### 4. Documents and tests

- Added `docs/ARCHITECTURE.md` (parts diagram, page/API/job request flow, data locations, AI call and claim/safety/fact checks, numbered how-to-add steps for a field, country, AI provider and language with real file names) and `docs/GOING-ONLINE.md` (PostgreSQL, exact `Storage` contract for S3-compatible storage, HTTPS, email gap, separate worker safety / in-memory budget warning, backups, legal launch checklist, not-ready list).
- Rewrote `README.md` short: double-click start first, commands, document links.
- Added `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` placeholders with exactly the outline headings from the brief (Arabic translated, same levels/order) and one line saying the guide text follows. Content lane writes the text.
- Added tests:
  - `tests/unit/scripts/start-steps.test.ts` (pure start decisions)
  - `tests/unit/scripts/start.test.ts` (runs real `scripts/start.ts` in a temp folder named `Sanad test (1) & co` with a stand-in Next server: first start creates `.env`/secret and binds only `127.0.0.1`; second start only opens browser; existing key line preserved for byte; port held by another program refuses; early-exit server line shown quickly without 90 s wait)
  - `tests/unit/scripts/script-inputs.test.ts` (backup/restore argument parsing, shared `.env` loader, ASCII start files, package/playwright/health/gitignore settings)
  - `tests/unit/scripts/backup-restore.test.ts` (real PGlite user/project/photo/document cycle, compare rows/files after restore, refuses damaged/missing/extra/manifest/traversal/newer migration/changed hash/held lock, half-way restore failure cleanup and rollback, cancellation, disk/target guards)
  - `tests/unit/scripts/doctor.test.ts` (lines, secret never printed, missing/short secret, running lock skips DB, offline AI omission, fake zero-cost model call and 401 refusal mapping, disk/args)
  - `tests/unit/docs/documents.test.ts` (required docs, exact guide headings both languages, local markdown links, named paths/settings/scripts, made-up country `QQ` pack via temp folder and `getRegionPack`)
  - `tests/unit/manifest.test.ts` (manifest semantics/colours/icons, sharp dimensions, apple icon and icon script)

## Checks

Exact command run: `wf-check` (full run 12, product as of 2026-12-23 15:49:22 UTC).

Result lines from that run:

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1).
- `npm run build`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found
...
F1. test: tests/unit/docs/documents.test.ts > documentation > resolves every local Markdown link (at tests/unit/docs/documents.test.ts:146:21): AssertionError: expected [ 'README.md -> docs/SECURITY.md' ] to deeply equal []
RESULT: FAILED
```

Test summary: 354 test files passed, 1 failed (355 total); 3156 tests passed, 1 failed (3157 total). The single failure is expected in builder 2's copy: `README.md` links to `docs/SECURITY.md`, which is builder 1's file and is not in this copy. I did not skip or loosen the test. `npm run build` passed after the icon hook generated real PNGs; lint warnings comparison and repeated-mistakes checks were clean. A quick check (run 11) passed typecheck, lint and 32 of 33 of my tests with only the same link failure.

Checks not run / not possible in this run:

- `npm run e2e` (all Playwright browser tests on phone/tablet/desktop) — not run by this builder's `wf-check`; the joining builder/check job runs them. List changed on purpose: `tests/e2e/smoke.spec.ts` health expectation (`{ ok: true, app: 'sanad' }`), `package.json` start command now `next start -H 127.0.0.1`, `playwright.config.ts` server command `-H 127.0.0.1`.
- `npm audit --omit=dev` — cannot run (the prompt says the review/joining step does it).
- Live Gemini key check in the real environment — doctor test uses a fake fetch; no live key.
- Windows double-click execution of `start-sanad.cmd` — cannot run on Linux; see Not tested here.
- I could not run `npm run icons` directly (only `wf-check` is allowed), which is why the PNG binary note above exists.

## Unfinished, uncertain or different from the brief

- **Icon PNG files:** `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png`, and `src/app/apple-icon.png` are committed as SVG-backed placeholders with the right dimensions. Real PNGs are produced by `scripts/icons.ts` with Sharp; `prebuild`/`pretest` hooks regenerate them before every build/test in a copy, and the final `wf-check` build passed. The joining builder should run `npm run icons` and commit the generated real binary PNGs, and may remove the `prebuild`/`pretest` hook lines once those are committed.
- **Local probe files / stray file:** `src/app/apple-icon.tsx`, `public/icons/crlf-test.txt`, and `public/icons/encoding-test.txt` were created while diagnosing build/encoding issues and could not be deleted with the text-only file tools. They are listed in `.gitignore` so they are not part of the shipped commit; the joining builder can delete them if they appear in the worktree and then remove their `.gitignore` lines (`src/app/apple-icon.tsx`, `public/icons/*-test.txt`).
- **`start-sanad.cmd` line endings:** the file is ASCII and `.gitattributes` declares `*.cmd text eol=crlf`; this run's file writer could not insert literal CR bytes, so the current working copy has LF and Git checkout/conversion supplies CRLF. Check the file on Windows.
- **Broken `.env` at real start:** builder 1 owns `src/instrumentation.ts`'s `getEnv()` plain failure line; I tested the early-exit side with a stand-in server (`SANAD_FAKE_EXIT_LINE`) and left the real broken-`.env` run to the joining builder (exact steps in "For the joining builder").
- **Missing `docs/SECURITY.md`:** intentionally not created (builder 1 owns it); the README link test is the only failing test as the brief says.
- **No `docs/SECURITY.md` content, authorization test, security headers, accessibility work, speed work, or browser journeys:** those belong to builder 1/joining builder per PART-1/JOIN and were not touched.
- **`npm audit`:** not run (belongs to review/joining).

## For the joining builder

1. **Icons (real PNG binaries):** run `npm run icons` in the product folder and commit `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png`, `src/app/apple-icon.png` as real PNGs (the SVG source is `public/icons/icon.svg`). The current files are SVG text placeholders because builder 2 cannot write binary or run commands. After committing the real PNGs, the temporary `"prebuild"` and `"pretest"` lines in `package.json` (exact lines: `"prebuild": "tsx scripts/icons.ts",` and `"pretest": "tsx scripts/icons.ts",`) may be removed if you prefer no regeneration on every test/build; keep them if not.
2. **Delete local probes if they survived:** `src/app/apple-icon.tsx`, `public/icons/crlf-test.txt`, `public/icons/encoding-test.txt` (they are in `.gitignore` and are not in the commit; remove the `.gitignore` lines `public/icons/*-test.txt` and `src/app/apple-icon.tsx` after deleting).
3. **Real broken `.env` start:** after builder 1's `src/instrumentation.ts` prints the one plain line and exits 1, test `start-sanad.cmd`/`scripts/start.ts` against a copy with e.g. `APP_URL=not-a-url` in `.env`: it must show builder 1's line and stop within a few seconds (not wait 90 s) and exit non-zero; this is the only start case I could not run against the real app.
4. **Loopback-only test servers:** `tests/e2e/skills-helpers.ts` line 100, `tests/e2e/lesson-editor.spec.ts` line 33 and `tests/e2e/lesson-pictures-import.spec.ts` line 126 start Next test servers with `['start', '-p', String(port)]`; add `'-H', '127.0.0.1'` to those argument arrays if those helpers should also obey the loopback-only rule (they are outside builder 2's files, so I did not edit them).
5. **`docs/SECURITY.md`:** add builder 1's file at the path linked by `README.md`; the single failing docs test (`tests/unit/docs/documents.test.ts` local link check) then passes without changing the test.
6. **Health answer:** `/api/health` now returns `{ "ok": true, "app": "sanad" }` (with `Cache-Control: no-store`); `tests/e2e/smoke.spec.ts` was updated (changed on purpose), as was `playwright.config.ts`/`package.json` for `-H 127.0.0.1`. Builder 1's authorization table should treat `/api/health` as public, not test its exact old `{ok:true}` body.
7. **Start command and guide:** builder 1's security/proxy work and Gemini's guide should use `npm start` (`next start -H 127.0.0.1`), `start-sanad.cmd`, `npm run backup [-- --to <folder>]`, `npm run restore -- <folder> [--yes]`, `npm run doctor [-- --offline]`, `npm run icons`; no new settings were added to `.env.example` (all settings used by my scripts are existing ones).

## Not tested here

- The **double-click on Windows** of `start-sanad.cmd` itself (including `cmd /c start "" "<url>"`, Windows `npm.cmd` behavior, Ctrl+C console group behavior, and folder paths with spaces/brackets/`&`) — cannot run Windows batch on this Linux machine. I tested `scripts/start.ts` for real on Linux in a temp folder named `Sanad test (1) & co` with first start, second start, port in use, existing AI key preservation and early-exit stand-in server.
- Real broken `.env` against the joined app (`src/instrumentation.ts` line) — belongs to joining builder until builder 1's code is merged.
- Real browser edge cases (camera/microphone, home-screen install in a browser, PDF viewer, search suggestions) and browser E2E suite — builder 1/joining/reviewer.
- Real Gemini API connectivity/cost — no key used; doctor's key check tested with fake fetch only.
- `npm audit --omit=dev` — not run.

## To try on the owner's computer

1. **Double-click start in a folder with a space (and with &/brackets if possible):** copy the built product to a folder such as `Sanad test (1) & co`, delete `node_modules`, `.next` and `.env` for a fresh check, then double-click `start-sanad.cmd`. Expect: the black window says the first install may take minutes (internet needed), creates `.env` from `.env.example` with a random `BETTER_AUTH_SECRET` line, builds, starts only on `127.0.0.1`, opens `http://localhost:3000` in the browser, and prints "Sanad is running. To stop it, close this window or press Ctrl+C." Check that `http://localhost:3000/api/health` shows `{"ok":true,"app":"sanad"}` and that another device on the home network cannot open it. Press Ctrl+C (or close the window); verify no `.data/db.lock` is left.
2. **With and without an AI key, twice in a row:** first run with `GEMINI_API_KEY=` empty in `.env`: app starts, AI features explain what is missing. Edit `.env` to add the key, start again: app starts and AI works. Double-click `start-sanad.cmd` a second time while Sanad runs: it must only open the browser and not start another server. Then stop it and double-click again: it starts normally.
3. **Backup, change, restore:** with Sanad closed, in the product folder run `npm run backup` (expect a dated folder under `backups` with `manifest.json`, `db/` and `files/` and the warning that it holds private readable data and excludes `.env`). Start Sanad, add a project/photo/document or change a project title, stop Sanad. Run `npm run restore -- <backup-folder>`, type `yes` (or add `--yes`). Expect the old data back (old data kept at `.data.before-restore-<date>`), and sign-in with the old password still works after changing `BETTER_AUTH_SECRET` in `.env`. Copy a backup, damage one file and run restore: it must refuse and leave present data unchanged.
4. **Doctor:** with Sanad closed run `npm run doctor` (and `npm run doctor -- --offline` without an AI check). Expect one line per check beginning `OK:`, `Warning:` or `Problem:` with advice; exit code 1 only when a Problem exists. Try with a missing/short secret, missing `node_modules`, stale `db.lock`, and a port held by another program to see the advice.
5. **Install on the home screen:** after starting, open the browser install/Add to Home Screen prompt (Chrome/Edge). Expect the Sanad icon, name "Sanad", teal/light theme colours and standalone display; `http://localhost:3000/manifest.webmanifest` is served as a manifest without a language redirect. Open `/icons/icon-192.png`, `/icons/icon-512.png` and `/icons/icon-maskable-512.png`; after `npm run icons` they are real PNGs with sizes 192, 512 and 512 (maskable has safe padding) and `src/app/apple-icon.png` is 180.
6. **Speed and camera/microphone:** builder 1's parts in the joined report cover the 300-project/5,000-passage speed check, first-load script limit and camera/microphone keyboard/accessibility checks; try those from the joined product's guide/report.

## Gate fix round (MISTAKES-CHECK.md)

The mistakes gate rejected five rows of `.handoff/MISTAKES-CHECK.md` (M6, M14, M28, R17, R54): M6 named `docs/SECURITY.md`, which does not exist in this product folder, and the other four proofs named no existing product path or passed wf-check run. I re-read each claim against the actual files and rewrote only those five proof cells to cite existing product files (`tests/unit/scripts/start.test.ts`, `tests/unit/scripts/backup-restore.test.ts`, `tests/unit/scripts/doctor.test.ts`, `tests/unit/scripts/start-steps.test.ts`, `tests/unit/scripts/script-inputs.test.ts`, `tests/unit/docs/documents.test.ts`, `tests/unit/manifest.test.ts`, `scripts/lib/start-steps.ts`, `scripts/lib/doctor.ts`, `scripts/icons.ts`) and the recorded run 12 results. No product source, test, message, migration or documentation file was changed in this gate-fix round; only `.handoff/MISTAKES-CHECK.md`, `.handoff/REPORT.md` and `.handoff/LOGBOOK.md` changed. `wf-check` was not rerun because the product folder is unchanged from run 12, whose exact result lines remain below.

## Notes on mistakes checklist

Every item M1–M30 and R1–R93 is answered in `.handoff/MISTAKES-CHECK.md` against this part's files/tests and the final wf-check run 12.
