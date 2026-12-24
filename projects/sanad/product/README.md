# Sanad

Sanad (سند) is a bilingual (English and Arabic) web application that helps adults carry out practical repair, build, maintenance, irrigation and learning work with verified documentation, clear safety rules and step-by-step guidance. It runs on this one computer; it is not ready for a public server yet.

## Start Sanad

On Windows, double-click `start-sanad.cmd` in the Sanad folder.

- It needs **Node.js version 24 (LTS)** installed once from https://nodejs.org.
- The first start downloads the app libraries (internet needed, a few minutes) and builds the app.
- It creates `.env` from `.env.example` when missing and adds a random `BETTER_AUTH_SECRET` to that line only. Existing lines, comments and line endings are kept.
- Add `GEMINI_API_KEY` to `.env` to turn on AI features. Without a key the app still runs, and every AI feature explains what is missing.
- The browser opens at http://localhost:3000. The server listens only on 127.0.0.1: other devices in the home network cannot open it in this version. There is **no offline mode**.
- To stop Sanad, close the black window or press Ctrl+C in it. A second double-click only opens the browser while Sanad is already running.

On another operating system, use `npm run build` and `npm start` after installing the libraries.

## Commands

Run these in the Sanad folder. Close Sanad before `backup` and `restore`.

| Command | What it does |
|---|---|
| `npm ci --ignore-scripts` | Install the exact libraries from `package-lock.json` without running package scripts. |
| `npm run check` | Type generation, TypeScript typecheck, ESLint and all unit tests. |
| `npm run build` | Production build. |
| `npm run e2e` | Browser tests in Edge on phone, tablet and desktop viewports. |
| `npm run backup` | Make a dated backup folder under `backups` (database and uploaded files, with SHA-256 hashes). Add `-- --to <folder>` to choose another folder outside `DATA_DIR`. |
| `npm run restore -- <folder>` | Check a backup completely, then restore it. The old data is kept as `<DATA_DIR>.before-restore-<date>`. It asks for a typed `yes`, or add `--yes`. |
| `npm run doctor` | Check Node, libraries, `.env` names, the secret length, `APP_URL`, disk space, the data folder, the lock, the database, the build, the port and the Gemini key (a free model-list call). Add `-- --offline` to leave out the AI check. |
| `npm run icons` | Make the home-screen PNG icons from `public/icons/icon.svg` with Sharp, including the maskable icon and `src/app/apple-icon.png`. |

`npm run doctor` prints one line per check marked `OK`, `Warning` or `Problem`, says what to do for each, and exits with code 1 when there is a `Problem`.

A backup holds everything private in readable form (it is not encrypted) and does not include `.env` (your AI key). Keep backups in a safe place.

## Documents

- [Sanad user guide (English)](docs/GUIDE.en.md)
- [Sanad user guide (Arabic)](docs/GUIDE.ar.md)
- [Architecture and how to extend Sanad](docs/ARCHITECTURE.md)
- [Going online: PostgreSQL, storage, HTTPS, email, workers and backups](docs/GOING-ONLINE.md)
- [Security: what is protected and what is not](docs/SECURITY.md)
