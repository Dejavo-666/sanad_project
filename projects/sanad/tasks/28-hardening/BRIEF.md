# Security, accessibility, backup and easy start

Depends on: 27-studio-plans

## Goal
The whole product is safe, accessible, quick, easy to start by double-click, easy to back up, and documented for a later move online.

## Files
`next.config.ts`, `src/proxy.ts`, `start-sanad.cmd`, `scripts/{start,backup,restore,doctor}.ts`, `src/app/manifest.ts`, icons in `public/` (SVG, and PNG made with a script from it), `docs/{GUIDE.en.md,GUIDE.ar.md,ARCHITECTURE.md,GOING-ONLINE.md,SECURITY.md}`, `README.md`, `tests/e2e/{security,accessibility,full}.spec.ts`, `tests/unit/authorization.test.ts`, and corrections anywhere in the product that these checks call for.

## Approach
1. Headers: Content-Security-Policy with a nonce from `src/proxy.ts` combined with next-intl (no `unsafe-inline` for scripts; `frame-src 'self'`; `img-src` and `media-src` with `'self' blob: data:`; `object-src 'none'`; `base-uri 'none'`; `form-action 'self'`; `frame-ancestors 'none'`, except the document viewer, which is `'self'`), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` allowing only camera, microphone and screen wake lock for ourselves, `X-Content-Type-Options`. HSTS only when `APP_URL` is https. The search suggestions frame must keep working.
2. `authorization.test.ts`: finds every `route.ts` under `src/app/api`, and fails if a route does not use `apiRoute` (Better Auth's route excepted) or is missing from a table of expected access. For every route with an id, call it as another user and expect 404 or 403.
   Also call `getEnv()` once when the server starts (`src/instrumentation.ts`), so that wrong settings stop the app at once with a clear message instead of failing on the first request.
3. Review and limit: every job type has a sensible limit for each user; uploads, voice and AI calls are rate-limited; log lines contain no personal content.
4. The server listens only on this computer: `next start -H 127.0.0.1`. The guide explains that using it from other devices in the home network would need HTTPS for the camera and microphone and is not part of this version.
5. `start-sanad.cmd`: finds Node 24 or explains where to get it; runs `npm ci --ignore-scripts` if `node_modules` is missing; builds if there is no build or the source is newer; makes `BETTER_AUTH_SECRET` in `.env` if it is missing (without changing other lines); starts the server and opens the browser when `/api/health` answers; says in plain words how to stop. Works in a folder with spaces. If port 3000 is busy and Sanad answers there, it just opens the browser.
6. `backup.ts` and `restore.ts` (app must be stopped; they use the lock): one dated folder with a consistent copy of database and files plus a list with hashes; restoring checks the hashes first and keeps the old data under another name. `doctor.ts` checks Node, settings, disk space, database, migrations, AI key (without cost) and prints solutions.
7. Accessibility: axe on every page in both languages and at three sizes, no serious violations; keyboard path through the main journeys; 200% text size; reduced motion; correct headings; alternative texts for pictures (AI illustrations use the step's hint).
8. Speed on this computer with 300 projects and 5,000 passages: home and project page under 1.5 s to usable; first-load script under 250 KB compressed for the home page; pictures loaded when needed; no repeated queries in lists.
9. Installable on the home screen (manifest with name, icons, colours, both directions). No offline mode, and no claim of one.
10. Documentation: guides for the user with the main tasks, in both languages; architecture with how to add a profession, a country, an AI provider and a language; going online: PostgreSQL, S3-compatible storage, HTTPS, email, separate job worker, backups, and the list of legal checks from the plan. `SECURITY.md`: what is protected and how, what is not.
11. `full.spec.ts`: all six journeys from the plan with scripted AI.
12. Remove unused code, files, message keys and settings. Every one of the nine menu items works.

## Interfaces
None new.

## Done when
- From a clean copy: `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass.
- `npm audit --omit=dev` shows no high or critical problem, or each is explained with why it does not apply.
- Headers are present, and no CSP error appears in the browser console on any page.
- `start-sanad.cmd` works from a fresh copy in a folder with a space, with and without an AI key, and twice in a row.
- Backup, change, restore: the data is as before. A damaged backup is refused.
- The supervisor follows the user guide word for word as a new user, and it matches the product.

## Out of scope
Actually going online, payments, new features.
