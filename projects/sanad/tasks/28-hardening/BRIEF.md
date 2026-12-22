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

## Builder notes (from Opus, 22 Dec)

Added after reading main at `9b4ea0a` (task 25 merged, 26 and 27 not yet). They do not change the goal or scope above; where they settle a choice the brief left open, follow them. Where a note names a file outside "Files", the work needs it; list each such change in REPORT.md. Section 14 lists what to look at again once 26 and 27 are merged: do that first.

### 0. Rules for this task (read first, and again before you hand back)
- Every item of MISTAKES-TO-AVOID.md is shown at the top and end of your prompt; answer each id in MISTAKES-CHECK.md with a file or test as proof, or why it does not apply. The items that bite here most: 5 (a header, a label or a fix goes everywhere: search, then search again), 13 (this task claims "every page" and "every route": the tests must build those lists from the files, never by hand), 14 (never weaken a check, an accessibility rule or the CSP to get green), 1 and 26 (no fixed waits), 6 (full checks before handing back), 12 (corrections anywhere are allowed here, but only for what a check of this brief found; list each with the check), 17, 19, 20 (no test may skip quietly), 24.
- **Built in parts (the owner, 22 Dec 2026):** two builders work at the same time, then a joining builder. Builder 1 does (a), (b), (c), (e) and (f) below, builder 2 does (d), (g) and (h), the joining builder does (i) and (j). Who may change which file is in `PART-1.md`, `PART-2.md` and `PART-JOIN.md` in this folder; each builder is shown its own. The tester and the reviewer have `PART-TESTER.md` and `PART-REVIEW.md`.
- The whole order: (a) headers and start-up settings; (b) the authorization test and its fixes; (c) limits and logs; (d) start, backup, restore and doctor; (e) accessibility; (f) speed; (g) manifest and icons; (h) documents; (i) the six journeys; (j) removing unused things, last.
- `package.json`: PLAN.md says only task 01 changes it. This task may change **only `scripts`**: `"start": "next start -H 127.0.0.1"`, `"backup"`, `"restore"`, `"doctor"`, `"icons"`. No new or changed package: `@axe-core/playwright` and `sharp` are already there. The senior tester's changes to `package.json` are put back automatically, so these lines have to be right in your build.
- No key, password, e-mail address, Windows user name or computer name in any file, example or screenshot.
- While fixing, rerun only the failing tests; run the FULL checks once at the end.

### 1. Text
- The two user guides `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` are written by the content lane (Gemini) from `CONTENT-BRIEF.md` in this folder. **Do not write them.** Everything else in `docs/` and `README.md` is yours, in English.
- Give the content lane something true to describe: the behaviour of `start-sanad.cmd`, backup, restore and doctor in section 5 and 6 is fixed; do not change names, folder names or commands.
- What the start file, backup, restore and doctor print in the black window is plain English, short, without a stack trace (the Windows console breaks Arabic); the Arabic guide explains those lines. The detailed error goes to a log file in `DATA_DIR`.
- New text in the app itself goes into `messages/{en,ar}` as always; list new keys in REPORT.md.

### 2. Security headers
- **Where:** the CSP comes only from `src/proxy.ts` (pages). The other headers come from `headers()` in `next.config.ts` for every path. Do not set a CSP in `next.config.ts`: two CSP headers are both applied, and the file routes have their own (`src/modules/uploads/http.ts`, `src/modules/documents/http.ts`), which must stay as they are or the PDF viewer breaks.
- **Nonce with next-intl:** Next.js reads the nonce from the `Content-Security-Policy` header of the **request** while rendering. next-intl's middleware copies the headers of the request it is given. So: make the nonce (16 random bytes, base64), copy the request headers, set `x-nonce` and `Content-Security-Policy` on the copy, call the next-intl middleware with `new NextRequest(request, { headers })`, and set the same CSP on the response it returns (redirects too). Test that the language redirect, the `NEXT_LOCALE` cookie and the `x-next-intl-locale` header still work. Reference: https://nextjs.org/docs/app/guides/content-security-policy (its example shows the same steps without next-intl).
- **The policy:** `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob: data:; font-src 'self'; connect-src 'self'; frame-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`. In development only, add `'unsafe-eval'` to scripts (React needs it there).
  - `style-src` needs `'unsafe-inline'` because about ten components set a width or colour with `style={{ }}` and the search suggestions bring their own styles. **Do not put the nonce in `style-src`:** a browser that sees a nonce there ignores `'unsafe-inline'`, and both break. Say this in SECURITY.md.
  - `upgrade-insecure-requests` and `Strict-Transport-Security` only when `APP_URL` starts with `https:`. On http://localhost they would break the app.
- **Search suggestions** (`SuggestionFrames.tsx`, used by manual search and supplier search): a sandboxed `srcDoc` frame, which takes over the page's CSP. Test with a realistic Google suggestion block (its own `<style>`, links that open a new tab) that it is styled and its links open. Never add `allow-scripts` or `allow-same-origin`.
- **The matcher** of `src/proxy.ts` leaves out every path with a dot. Check that no page can have a dot in its address (community names allow only letters, digits and hyphens), so no page is without a CSP; if one can, change the matcher, keeping files and `_next` out.
- **Static pages have no nonce,** so their scripts are blocked. Read the route table of `npm run build`: every page must be dynamic (the layout reads cookies). Look at `not-found`, `global-error` and `[...rest]` by hand and in a test: an unknown address in both languages shows its page without a CSP error.
- **Other headers:** `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(self), microphone=(self), screen-wake-lock=(self), geolocation=(), payment=(), usb=()`. Before leaving geolocation out, check that nothing in `src` uses it. JSON answers of the API that hold personal data get `Cache-Control: private, no-store` in `apiRoute`, unless the route sets its own; the account export also needs `nosniff` and a download name.
- **`tests/e2e/security.spec.ts`:** opens every page (list from section 7) and fails on any console message or `securitypolicyviolation` event about the CSP; checks the headers of a page, a redirect, an API answer, an upload and a PDF; a script tag put into a project title, a message and a profile name is shown as text; the PDF viewer, a photo preview, a voice recording's playback and the suggestion frame work.

### 3. Who may open what: `tests/unit/authorization.test.ts`
- Find every `src/app/api/**/route.ts` from the file system. A table in the test gives for each file and method the expected access: `public`, `user`, `owner`, `reviewer`, `admin`. A file or method missing from the table, or a table line without a file, fails with the file's name.
- "Uses `apiRoute`": most route files only re-export the result of a `create…Route` factory that calls `apiRoute` in a module. So do not search the text for `apiRoute`; mark the handler: `apiRoute` attaches a non-enumerable symbol with its `auth` value to the function it returns, and the test imports each route file and reads it. Exceptions, each with a reason in the table: `api/auth/[...all]` (Better Auth) and `api/health`.
- For every route: call it without a session (401 unless public); reviewer and administrator routes as a normal user (403), administrator routes as a reviewer.
- For every route with an id: user A owns the thing, user B calls it and gets 404 or 403, and nothing in the database changed. Make the things once, in one shared set of test data with one of each kind; the table names which one a route needs. The answer to user B must not hold any of A's words (MISTAKES 15).
- Routes that change something refuse a request from another website (`assertSameOrigin`): test it for each one.
- Fix what this finds in the module that owns the route, and list each finding in REPORT.md.
- **Settings at start:** `src/instrumentation.ts` calls `getEnv()` before the jobs runner starts, still skipping the build and Vitest. With a wrong setting the process prints one plain line that names the setting and what is expected, never its value, and ends with code 1. Test it by starting the server with a broken `.env` value.

### 4. Limits and logs
- Table in `docs/SECURITY.md` and a test that reads the job registry: every registered job type has either a plan limit (task 27), a rate limit, or a written reason (for example "started by the app itself, once a day"). A new job type without one fails the test.
- Rate limits exist for messages, uploads, supplier search, translation, photo search, comments and reports. Check the ones that call the AI without one: identification, guide sections made again, records summary, skills pre-check, speech and voice, illustrations. Use `enforceRateLimit` with numbers high enough for real work (for example 30 an hour), delete each new key in the module's user-data delete hook, and cover it in the every-table test.
- **Logs:** there are about 120 `logEvent` calls. Read each one: ids, counts, codes and times only. No message, title, name, e-mail address, file name, address or model answer; watch `error.message` from the AI, the database and zod, which can hold what somebody typed. `src/server/log.ts` hides only some key names, so fix the call, and add a test that runs the main flows with unusual words and finds none of them in the captured log.

### 5. Starting by double-click
- **`start-sanad.cmd` stays tiny:** go to its own folder (`cd /d "%~dp0"`), find `node`, check that its main version is 24, and run `node scripts\start.ts`. If Node is missing or another version, say so, name https://nodejs.org and "version 24 (LTS)", and wait for a key. All paths in quotes. Save it with CRLF line ends and only ASCII characters (add a line to `.gitattributes`).
- **`scripts/start.ts` uses only Node's own modules** and plain types, because it runs before `node_modules` exists (Node 24 runs such TypeScript directly; `tests/e2e/global-setup.ts` already does this). Split the decisions into small pure functions in `scripts/lib/start-steps.ts` with unit tests; the file that starts things only calls them.
  1. Is Sanad already running? Ask `http://localhost:<port>/api/health`. That route now answers only `{ ok: true }`: add `app: 'sanad'`, keep `ok`. If Sanad answers, open the browser and stop. If something else answers or holds the port, say so in plain words and stop; do not pick another port, because `APP_URL` and the sign-in check depend on it. The port comes from `APP_URL`, otherwise 3000.
  2. `npm ci --ignore-scripts` when `node_modules` is missing or `package-lock.json` is newer than `node_modules/.package-lock.json`. Say that this needs the internet and takes some minutes.
  3. `.env`: when it does not exist, make it from `.env.example`. When `BETTER_AUTH_SECRET` is missing or empty, write 32 random bytes (base64url) into **that line only**; every other line, comment and line end stays byte for byte the same. Write to a temporary file and rename it. Never print the secret.
  4. `npm run build` when there is no `.next/BUILD_ID` or a file in `src`, `messages`, `content`, `db`, `public`, or `next.config.ts`, `package-lock.json` is newer than it. An unfinished build must not count as a build.
  5. Start `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p <port>` with the same Node, wait for the health answer (up to 90 seconds, with a clear message after that), open the browser at `http://localhost:<port>`, and print "Sanad is running. To stop it, close this window or press Ctrl+C."
- Windows traps: `npm` is `npm.cmd` and starts only with `shell: true` (use it with fixed arguments only, never with a path in the text); a folder with spaces, brackets or `&`; open the browser with `cmd /c start "" "<address>"`; Ctrl+C has to end the server too, so no `db.lock` stays behind.
- Listening only on 127.0.0.1: check that `http://localhost:3000` still opens and that signing in works at that address (`APP_URL` and the same-origin check use `localhost`). In a test, the server does not answer on the computer's network address.
- GitHub runs on Linux, so the `.cmd` file itself cannot be run there. Test `start.ts` for real in a copy in a folder named `Sanad test (1) & co`, with and without a key, twice in a row, with the port in use, and with a broken `.env`. Write in REPORT.md under "Not tested here": the double-click on Windows. Do not claim it.

### 6. Backup, restore and doctor
- All three use `scripts/lib/`, load `.env` as `scripts/migrate.ts` does, and use `acquireDbLock` from `src/db/lock.ts`. If Sanad is running they say "Close Sanad first" and change nothing.
- **`npm run backup [-- --to <folder>]`:** default `backups/sanad-<YYYY-MM-DD-HHmm>/` in the product folder (add `backups/` to `.gitignore`). With the lock held, copy `DATA_DIR/db` and `DATA_DIR/files` (a cold copy of the closed database), not `db.lock`, logs or the temporary folders. Write into `<name>.partial`, then `manifest.json` last (format version, app version, date, number of the last migration, each file with size and SHA-256), then rename. Hash the copy, not the original, and compare it with the source. First check that the disk has room. Refuse a target inside `DATA_DIR`. With `DATABASE_URL` set, save the files only and say clearly that the PostgreSQL database needs `pg_dump`.
- **`npm run restore -- <folder>`:** check everything **before** touching anything: the manifest's format, every file there with the right size and hash, no extra file, no path that leaves the folder (`..`, absolute, links), and a last migration that this version of the app knows (a backup from a newer version is refused; an older one is migrated at the next start). Then copy to `<DATA_DIR>.restoring`, check the copy, rename the present data to `<DATA_DIR>.before-restore-<date>`, rename the copy into place. If any step fails, the old data is back under its name. Ask for a typed "yes", or take `--yes`.
- A backup holds everything private in readable form: say so at the end of a backup and in the guide. `.env` is **not** in it (it holds the AI key). Check with a test that after a restore with a new `BETTER_AUTH_SECRET` people can sign in again with their old password.
- Tests: a real cycle with a user, a project, a photo and a document; change things; restore; compare rows and files. Damaged file, missing file, extra file, damaged manifest, `..` in the manifest, newer migration, disk step that fails halfway, running app: each is refused and the present data is unchanged.
- **`npm run doctor`:** Node version, `node_modules`, `.env` (which settings are there, never a value), length of the secret, `APP_URL`, free disk space (warn under 2 GB), whether the data folder can be written, a stale lock, whether the database opens and is up to date (only when Sanad is not running, and without migrating it), the build, the port, and the AI key: check it with a call that costs nothing (list the models) and say what an error means; `--offline` leaves it out. Each line is OK, Warning or Problem with what to do. Ends with 1 when there is a problem.

### 7. Accessibility: `tests/e2e/accessibility.spec.ts`
- Build the list of pages from every `src/app/[locale]/**/page.tsx`; a table gives a real address for each one with a parameter and who has to be signed in. A page that is missing from the table fails the test. Today there are about 40, more after 26 and 27.
- One prepared set of data (own server on port 3106, one user with a project, guide, farm plan, record, lesson, post, certificate; one reviewer; one administrator) for all pages, so each page is only opened, waited for (its heading), and checked. Run axe in both languages on phone, tablet and desktop, with the rule sets `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`. No `serious` or `critical` finding. A rule may be left out only for one element with a written reason, never for a page.
- Also open the parts that appear only after a press: a dialog, the "More" menu, the emergency box, a photo viewer, an error in a form, the limit notice.
- **By keyboard only:** sign in, describe a problem, open the guide, finish one step, open and close a dialog (focus goes in, stays in, comes back), send a post for sharing, answer a quiz. The focus is always visible, nothing is a trap, the skip link works. In Arabic, arrow keys in tabs follow the reading direction.
- **200% text:** set the root font size to 200% on phone width: nothing is cut off or overlaps, and there is no sideways scrolling except in tables and diagrams that scroll by themselves. **Reduced motion:** with `reducedMotion: 'reduce'` no animation or smooth scrolling runs.
- One `h1` on each page and no skipped level. Every picture has a text: AI pictures use the step's hint, decoration has `alt=""`, a person's own photo has their note or "Your photo of step 3". Status changes (job running, saved, error) are announced once, politely.
- The colours come from the design tokens: a contrast problem is fixed in the token, for both themes if there are two, not on one page.

### 8. Speed
- A script for the test data (300 projects for one user with guides, records and photos of small size; 5,000 passages; 200 posts), used by `tests/unit/performance.test.ts` and by hand. In the automatic test do not measure time on a busy machine; count database queries instead: home, projects, project page, content list and community feed each use a fixed number that does not grow between 10 and 300 rows. Add missing indexes in `0028_*.sql` only when a query plan shows the need.
- The two time limits (1.5 s for home and project page) are measured once with a production build, on the machine you run on, five times each; write the median, the machine and the command in REPORT.md. Do not claim them for the owner's computer.
- **First-load script** for the home page under 250 KB compressed: a browser test adds up the transferred size of all scripts and prints them; it fails above the limit. Usual causes: a whole icon library, zod or a content file imported in a client component, both languages, the PDF viewer or editors loaded on the home page (load them when needed).
- **Messages:** `src/app/[locale]/layout.tsx` hands **all** messages to the browser on every page (all 30 files, about 240 KB in Arabic before compression). Measure the home page's HTML. Give `NextIntlClientProvider` only the namespaces that client components use: a constant list, and a unit test that finds every `useTranslations(...)` in the files reachable from client components and fails when one is missing from the list. Do not try to make a list for each page.
- Pictures below the first screen: `loading="lazy"`, with width and height so the page does not jump. The step picture in the workspace stays immediate.

### 9. On the home screen
- `src/app/manifest.ts`: `name` and `short_name` from `src/config/brand.ts`, `id: '/'`, `start_url: '/'` (the app picks the language), `display: 'standalone'`, `dir: 'auto'`, colours from the design tokens, icons 192 and 512 as PNG, a maskable 512 with the free edge it needs, and the SVG. `npm run icons` makes the PNGs from one SVG with `sharp`; commit them. Add an Apple touch icon.
- There is one manifest for both languages. No service worker, no offline page, and no text that says Sanad works without internet.
- The manifest's address has a dot, so the proxy leaves it out: check that it is served with the right type and no language redirect.

### 10. Documents
- `ARCHITECTURE.md`: a picture in text of the parts, how a request and a job run, where data lives, how the AI is called and what checks its answer, and "how to add" for a field, a country, an AI provider and a language, each as numbered steps with real file names. Try the country steps with a made-up country in a test, and correct the text where it did not work.
- `GOING-ONLINE.md`: PostgreSQL with `DATABASE_URL`; storage: `src/server/storage.ts` has a local folder only today, so say exactly what an S3-compatible one must provide; HTTPS; sending email (password reset is a script today); a separate worker for jobs (`src/server/jobs.ts`: what is safe with two processes and what is not, such as the budget kept in memory); backups; the legal list from PLAN.md ("No public launch"). Say plainly what is **not** ready.
- `SECURITY.md`: what is protected and how (accounts, private data, uploads, AI input and output, headers, logs, limits), what is not (anybody who can use this Windows account can read the data; backups are not encrypted; no email check at sign-up; no second factor), and how to report a problem, without an address.
- `README.md`: short; double-click start first, then the commands, then links to the documents. Correct what changed.
- A test checks that every file, command and setting named in the documents exists, and that both guides have the same headings in the same order. The content lane's guides arrive at the review: until then use two short placeholders with the same headings and say so in REPORT.md.

### 11. The six journeys: `tests/e2e/full.spec.ts`
- `journeys.spec.ts` already runs five example scenarios. Do not copy it: move shared steps into a helper and use them in both. `full.spec.ts` has one test for each journey of PLAN.md "User journeys", with the numbers in the test names: 1 repair (photo, two questions, identification with confirmation, manual, safety check, guide, workspace, live help, final tests, record); 2 irrigation with plan and materials; 3 the same fault again starts from the old record; 4 learn to skill profile, with the reviewer's approval; 5 share, automatic check, seen by another person who saves it; 6 unsafe: the app stops, shows the emergency information, and no guide is written.
- Journeys 1 and 6 in Arabic too. All on phone; on desktop also 1 and 4; keep the whole file under ten minutes (GitHub runs the full browser set once in each round).
- Each journey also checks that nothing was sent to a real AI, that the console has no error, and that the nine menu items open a page with content.

### 12. Removing unused things (last, one commit)
- Files that nothing imports, exports that nothing uses, message keys that nothing reads, settings that no code reads. Work from a list made by a throwaway script, and check each one by hand: keys are also built from parts (``t(`status.${x}`)``), jobs and scripted readers are found by name, content files are read by folder, and `scripts/` files are started by hand.
- **Never remove:** migrations, lessons and other content, tests of other tasks, message keys of a family that is used with a variable, and anything the agent lanes or `scripts/` of the repository use. `(app)/design` and `/design` are test pages for the parts of the design: keep them, but give 404 in production unless `ALLOW_TEST_AI=1`, and check which browser tests use them.
- When unsure, keep it and list it in REPORT.md for the final review.
- `npm audit --omit=dev`: packages cannot be updated in this task. For a high or critical one write in `SECURITY.md` whether Sanad uses the affected part, and list it for the owner. Never run `npm audit fix`.

### 13. What other checks have to see
- Tests that change on purpose: the health answer, the browser server's start command (`-H 127.0.0.1`), pages that got a stricter access rule. List each in REPORT.md.
- `KNOWN-FAILURES.md` stays as it is; do not add lines.
- For the review and the final check, put a section "To try on the owner's computer" at the end of REPORT.md: double-click on `start-sanad.cmd` in a folder with a space, with and without a key, twice in a row; camera and microphone; backup, change, restore; installing on the home screen; the speed of home and project page. Each with the exact steps and what one should see.

### 14. Check first, once 26 and 27 are merged
- **Role files:** when this section leads to a change above, check that the `PART-*.md` files still fit: every new file has one owner, and nothing is given to two builders.
- **Pages and routes:** 26 adds `/moderation`, the community rules page and `/api/moderation/**`; 27 adds `/admin`, `/admin/{content,users,usage}` and more, `/plans`, `/library/[slug]`, `/api/admin/**`, `/api/plans/**`. They come into the tables of sections 3 and 7 by themselves only if the lists are made from the files.
- **Limits:** the names of 27's limit functions and metrics, which job types they cover, and whether the old limit of 5 manual searches is gone. `MAX_DOCUMENTS_FREE_PLAN` should be unused then.
- **Jobs:** the full list of registered types (26 adds the moderation job, 27 `studio.generate`), and the failure listener that gives an amount back: it must also run for jobs left behind when the computer was switched off.
- **Layout:** 27 reads the default Arabic font from the database in `[locale]/layout.tsx`; keep that when you change the messages there, and count its query.
- **Embedding and styles:** whether 26 or 27 added an inline style, a frame, a blob address or an SVG chart that the CSP has to allow.
- **Personal data:** new logs in 26 and 27, their new tables in backup and account deletion, and the group owner's view of members in the authorization test.
- **Migration number and table count,** the browser test ports (3104 and 3105), the scripted AI readers, and the shared message files.
- **Open points** in the final-review lists of 26's and 27's REVIEW.md that belong to this task, and in HANDOFF.md (for example the search answer that uses the profile's language instead of the page's).
