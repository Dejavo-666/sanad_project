# Report — task 28-hardening, builder 1 (the app itself)

## Summary

I continued the earlier attempt from this round, checked its work against the builder-1 brief, fixed the remaining gaps, and finished builder 1's part of the hardening task. The app now has a nonce-based CSP and static security headers, fails fast on invalid start-up settings, has an authorization registry that checks every API route and every owned-record route from a shared fixture, per-user rate limits and safe structured logs, accessibility and speed coverage, and page-language search. Browser tests were written but, as the brief notes, wf-check in this worker does not run browser tests; they are listed for the joining builder below.

## Steps and decisions

### 1. Security headers and start-up settings (builder notes 2 and 3)

- `src/proxy.ts` creates a 16-byte random base64 nonce per request, copies the request headers, sets `x-nonce` and the CSP on the copied request headers, calls the next-intl middleware with `new NextRequest(request, { headers })`, and sets the same CSP on the returned response (including redirects). `style-src` is `'self' 'unsafe-inline'` without a nonce; development only adds `'unsafe-eval'`; `upgrade-insecure-requests` only with an `https:` APP_URL.
- The matcher was changed because the catch-all `[locale]/[...rest]` page can receive an address containing a dot (for example `/en/missing.page`). It now leaves out `/api`, `_next`, `_vercel`, `/manifest.webmanifest`, and static file extensions while still sending locale pages (including dot addresses) through the CSP nonce.
- `src/server/security-headers.ts` owns the policy and static headers: `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, the requested `Permissions-Policy`, and HSTS only for an https APP_URL. `next.config.ts` applies those static headers to every path; no CSP is duplicated there, so the upload/document CSPs remain untouched.
- `src/server/http.ts` marks every `apiRoute` handler with a non-enumerable symbol holding its `auth` value, and defaults API responses to `Cache-Control: private, no-store` unless a route returns its own response headers. The account export route also sets `nosniff` and a download filename.
- `src/instrumentation.ts` calls `getEnv()` before starting the job runner, skips the build and Vitest, prints one plain line (setting name and expectation, no value) on an invalid environment, and exits with code 1.
- `tests/e2e/security.spec.ts` checks headers, redirects, language cookie and locale header, API cache headers, export headers, upload range/CSP, PDF viewer headers, cross-site refusal, every page in both languages without a CSP console/violation, an unknown dotted address, script tags rendered as text in a project title/profile name/message, PDF/photo/audio/suggestion-frame behaviour, and the 250 KB compressed first-load script limit. It prints the script list/sizes and the home HTML gzip size.

### 2. Who may open what (builder note 3)

- `tests/unit/authorization-table.ts` lists every API route file and HTTP method with its expected access (`public`, `user`, `owner`, `reviewer`, `admin`, or an explained exception). Better Auth (`auth/[...all]`) and `/api/health` are the two documented exceptions.
- `tests/unit/authorization.test.ts` discovers every route file with `import.meta.glob`, reads the handler symbol (not the text), and checks: no table/file mismatch; 401 without a session except public routes; 403 for normal users on reviewer/admin routes and reviewers on admin routes; 403 for every mutating route from another origin; and for every `owner` method user B gets 404/403 from user A's records without seeing A's marker or id and without any database row changing.
- `tests/unit/authorization-fixtures.ts` is the shared set of test objects: project with uploads/documents/record/guide/identification/measurement, document, job, conversation/message, moderation notice and case, post/comment, group/organization with member and invite, practical task/submission, studio piece/version/report (plus user A/B profiles). `tests/unit/authorization-owned-cases.ts` names the fixture each owned route needs and covers all 68 `owner` route methods; a separate test asserts that the names cover exactly the owner methods in the access table.
- Findings/fixes: earlier the ownership test covered only a hand-written subset of owner routes and the fixture lacked group membership, moderation case, studio piece/report and practical submission rows. I expanded the fixture and generated all owner-method cases; the authorization checks pass. No product route needed an authorization fix after the checks ran.

### 3. Limits and logs (builder note 4)

- Per-user rate limits use the atomic upsert in `src/server/rate-limit.ts`. New limits cover project assistant messages (30/hour), identification (30/hour), guide requests/remakes (30/hour), record summaries (30/hour), skills pre-check (30/hour), visual plans/illustrations (30/hour), and farm plans (30/hour); existing limits cover messages, uploads, supplier search, translation, photo search, comments/reports, group invites/joins, skill submissions and account deletion. Every new user key is deleted by the owning module's user-data hook (`projects`, `guides`, `records`, `farm`, `skills`) and is seeded and checked in `tests/unit/accounts/account-lifecycle.test.ts`.
- `docs/SECURITY.md` contains the job-type table: every registered job type (23) has a plan limit, rate limit, or written reason. `tests/unit/job-limits.test.ts` imports the registry modules and fails if a registered type or table row is missing.
- `src/server/log.ts` redacts sensitive key names, rejects any string that is not a short code-like token, strips API keys, reduces errors to their names, and replaces buffers; ids, counts, codes and timings remain. `tests/unit/log-privacy.test.ts` runs an upload and an API failure with a mixed-script marker and checks that none of the marker words appear in captured logs.
- Findings/fixes: the log check found no product leak in the final run; the formatter is the single shared redaction point for all 153 `logEvent` call sites. The new rate-limit keys were added to the user-data delete hooks and lifecycle test as above.

### 4. Accessibility (builder note 7)

- `tests/e2e/page-list.ts` builds the page list from every `page.tsx` under `src/app/[locale]`, and fails if the page table and files disagree. `tests/e2e/accessibility.spec.ts` runs axe with `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` on every page in English and Arabic (phone, tablet, desktop through the Playwright projects), plus pressed parts (account-delete dialog, sign-in form error, photo viewer, emergency box, plan limit notice, More menu), checks one visible h1/no skipped heading levels/img alt/iframe titles, tests the keyboard journey (sign in, describe a problem, guide/step, dialog focus trap/return, share post, lesson quiz, Arabic tab arrow direction, skip link), 200% text on phone without sideways page scrolling, and reduced motion.
- `tests/e2e/accessibility-keyboard.ts` and `accessibility-helpers.ts` hold the reusable journey and assertions. The keyboard journey starts from the real sign-in flow; the helper waits for the profile-language destination (`en`/`ar`) instead of assuming the page language.
- Product-side accessibility/behaviour fixes carried in the working tree: `workspace.step.photoAlt` in both message files and its use for a person's own step photo; skip link in `AppShell`; visible 3px focus ring and reduced-motion media query in `globals.css`; focus trapping/return in `Dialog`/`Sheet`; RTL-aware tab arrows in `Tabs`.
- Findings/fixes: the browser accessibility test has not been executed in this worker (wf-check does not run browser tests); therefore no browser-only axe/keyboard finding is claimed here. The final product files include the coverage above for the joining builder to run. I also fixed the test helper's Arabic sign-in redirect bug (it previously waited for `/ar/home` although sign-in follows the profile's `en` language) and added a per-role cookie cache so tests do not exhaust the per-email sign-in limit.

### 5. Speed (builder note 8)

- `scripts/performance-data.ts` seeds 300 projects with guides/records and photos, 5,000 document passages, and 200 posts; it can also be run as a script.
- `tests/unit/performance.test.ts` wraps the database to count `select`/`execute` calls for home, projects, project page, content list and community feed with 10 and 300 rows; the counts are equal. No new index or migration was needed for this slice (no `0067_hardening.sql` was added).
- `src/app/[locale]/layout.tsx` now passes only the client-component namespaces in `src/i18n/client-messages.ts` to `NextIntlClientProvider`; `tests/unit/client-messages.test.ts` walks imports from every client file and fails if a used `useTranslations` namespace is missing.
- Images below the first screen use `loading="lazy"` with width/height; the workspace step picture in `StepWorkspace.tsx` is `loading="eager"` so it stays immediate.
- First-load script size is asserted by `tests/e2e/security.spec.ts` (under 250 KB transferred compressed, with the script list and HTML gzip size printed).
- **Measured speeds: not measured in this run.** `wf-check` does not start a browser or measure timings. Exact steps for the joining builder/owner:
  1. In the product folder run `npm ci --ignore-scripts`, `npm run build`, then stop any running Sanad and seed data with `npx tsx scripts/performance-data.ts` (uses `DATA_DIR`, default `.data`; includes 300 projects, 5,000 passages, 200 posts).
  2. Start the production server (`npm run start`, which includes `-H 127.0.0.1`), sign in, and open `/en/home` and `/en/projects/<a seeded project id>` five times each with a warmed browser session.
  3. Record time from navigation start to the visible `h1`/usable page (Playwright `performance.now()`/Navigation Timing or DevTools), take the median for each page, and record the machine details and the exact command/script used. Targets are under 1.5 s on the owner's computer; do not report these numbers for another machine.

### 6. Search in the page's language (open point in builder note 14)

- `/api/search` accepts an explicit `locale` query parameter or the `x-locale` request header, and passes it to both search and suggestions. The search page passes its page locale into server-side search. `SearchWorkspace` ("Show all"), `PhotoSearchPanel` (photo search and re-search after editing) and `SearchBox` (suggestions) send `x-locale` for the current page language.
- `/api/search/photo` reads `x-locale` and stores it on the photo-search job payload; `src/modules/search/photo-job.ts` uses that locale for the identification/photo prompts and the follow-up search; `src/modules/search/service.ts` accepts the explicit locale override.
- `tests/unit/search/page-language-route.test.ts` verifies an English profile on an Arabic page returns Arabic titles/links and an explicit locale query overrides the header.
- Findings/fixes: the search answer paths (Show all and photo re-search) previously used the profile language; all three client request points, both API routes, the job payload and the service now carry the page language.

## Checks

Command: `wf-check` (latest full run, after the MISTAKES-CHECK proof fix). It printed:

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/visuals/service.ts:1: grew from 2856 to 2894 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: tests/unit/accounts/account-lifecycle.test.ts:1: grew from 825 to 859 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

RESULT: PASSED
```

The earlier full run in this task also passed with the same result. The latest run was made after correcting the gate-flagged proof rows in `.handoff/MISTAKES-CHECK.md` to cite existing product files and the passing wf-check run; no product code changed in this round. An earlier quick check (run 4) ran typecheck, lint and the 9 changed/targeted unit test files (authorization, fresh-page, guide-page, env, lock, job-limits, log-privacy, client-messages, page-language-route) and passed (`RESULT: PASSED`); the full runs cover all unit tests, the build and the final changes.

## New message keys

- `workspace.step.photoAlt` in `messages/en/workspace.json` and `messages/ar/workspace.json` ("Your photo of step {step}" / "صورتك للخطوة {step}").

## Anything unfinished, uncertain, or different from the brief

- Browser tests (`tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts`) are written and typechecked but were not run here: wf-check in this worker runs typecheck, lint, unit tests and build only. Their names are in "For the joining builder".
- Speed timings (home/project under 1.5 s) were not measured; exact reproduction steps are above.
- `npm audit --omit=dev` could not be run; the joining builder/reviewer adds the audit result to `docs/SECURITY.md` as required by PART-JOIN.
- Builder 2's files (`package.json`, `start-sanad.cmd`, scripts, manifest/icons, playwright config, README, ARCHITECTURE/GOING-ONLINE, health route, lock file) and Gemini's guides are not part of this part and were not changed. `docs/SECURITY.md` is complete for builder 1 and states the fixed backup facts (readable, unencrypted, no `.env`).
- The earlier attempt left `src/server/instrumentation-placeholder.ts` (an empty unused file); it is listed in `.handoff/DELETE.txt` for removal.
- `tests/unit/stubs/next-intl-setup.ts` now gives each Vitest worker a unique temporary `DATA_DIR`; this fixes a cross-worker PGlite lock race exposed by the fresh-page/guide-page senior tests without changing either senior test.
- No product authorization or log leak was found in the final checks; the main product changes from this continuation are the CSP matcher, the eager step picture, the ownership fixture/cases, and the test-helper isolation/locale fixes.

## Not tested here

- The double-click on Windows for `start-sanad.cmd` cannot be tested on Linux; also `start-sanad.cmd` itself is builder 2's file.
- Browser/end-to-end tests on phone/tablet/desktop (including axe, keyboard, 200% text, reduced motion, first-load script size, PDF/photo/audio/suggestion frame) have not been executed here; they will run for the first time in the joining builder.
- Live Gemini AI calls were not tested; `AI_PROVIDER=scripted` was used for tests.
- Production speed measurements (Browser Navigation Timing/Playwright) were not run here; steps are under "Speed".
- `npm audit --omit=dev` was not run (no shell/network access here); the review adds its result.

## For the joining builder

Browser tests to run (each starts its own server on port **3106** from `tests/e2e/hardening-env.ts`, seeds `hardening-seed.ts` in a temporary data directory, and needs the built app plus `node_modules`):
- `tests/e2e/security.spec.ts`:
  - `security headers, redirects and file responses are correct`
  - `every page opens in both languages with no CSP error`
  - `unknown addresses with a dot show their not-found page without a CSP error`
  - `untrusted script text is shown as text, not run`
  - `PDF viewer, photo preview, audio playback and the suggestion frame work`
  - `home page first load sends under 250 KB of scripts`
- `tests/e2e/accessibility.spec.ts`:
  - `every page passes axe in both languages at this size`
  - `axe finds no serious violation in parts that appear after a press`
  - `keyboard path: sign in, describe a problem, open guide, finish a step, dialog, share post and quiz`
  - `200% text size on a phone does not cause sideways page scrolling`
  - `reduced motion turns off transitions, animations and smooth scrolling`

Helpers added for these are `tests/e2e/page-list.ts`, `hardening-env.ts`, `hardening-helpers.ts`, `hardening-seed.ts`, `accessibility-helpers.ts` and `accessibility-keyboard.ts`. The joined product must run the full browser set (phone, tablet, desktop); `tests/e2e/security.spec.ts` and `tests/e2e/accessibility.spec.ts` use port 3106 as required. Add the `npm audit --omit=dev` result to `docs/SECURITY.md` per PART-JOIN. Delete `projects/sanad/product/src/server/instrumentation-placeholder.ts` using `.handoff/DELETE.txt`.

Nothing else is needed from another part for the builder-1 work.

## To try on the owner's computer

1. **Double-click start:** put the product in a folder whose path has a space. Double-click `start-sanad.cmd`; on first start it installs/builds, creates a secret if missing, starts the server and opens the browser. Try with no `GEMINI_API_KEY` (AI features explain it is missing) and with one in `.env`; try twice in a row (second start opens the existing Sanad page); close the black window or press Ctrl+C to stop; open `http://localhost:3000/api/health` and confirm `ok: true` (and `app: "sanad"` from builder 2).
2. **Camera and microphone:** sign in, open a new project, attach a photo from the camera/upload, open the expert/assistant voice composer and try recording/transcription and read-aloud. The browser should allow camera/microphone on localhost and show no CSP console error.
3. **Backup, change, restore:** stop Sanad; run `npm run backup -- --to <a folder outside DATA_DIR>`; read the printed reminder that the backup is readable/not encrypted and has no `.env`. Start Sanad, add a project and a photo, note them; stop Sanad; run `npm run restore -- <backup folder>`, type `yes`; start Sanad and confirm the projects/photos are as before the change. Make a damaged copy (change a file) and confirm restore refuses it and leaves current data unchanged.
4. **Home screen:** open `http://localhost:3000` in Edge/Chrome, use Install app / Add to home screen; confirm the Sanad name, icon and colours in both English and Arabic, and that it opens standalone. There is no offline mode.
5. **Speed:** seed with `npx tsx scripts/performance-data.ts` on a stopped app, run a production build/start, then time five loads of `/en/home` and a seeded project page as described under Speed; also check the home page's script transfer size in DevTools Network is under 250 KB compressed. Use the owner's computer for the 1.5 s targets; do not rely on the worker machine.
