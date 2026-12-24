# Report — task 28-hardening (joining builder)

## Summary
I continued the joining builder work from the earlier attempt in round 2: verified the cleanup state, ran the full `wf-check`, fixed the three browser failures it reported (journey 5's expected 409 console messages, journey 4's console errors during the test server restart, and the phone axe failure on the usage tables), and prepared the hand-off files for the whole task. The latest full check (run 4) passed typecheck, lint, all unit tests and the build, and failed only the phone accessibility axe test on `/en/admin/usage`; that cause was fixed and a quick check passed, but the final full browser rerun could not finish inside the round's 150-minute limit.

## What I did

### 1. Joined work already in the product (earlier joining attempt this round)
- Read both parts' reports, logbooks and mistakes checks; verified no reports were reverted and no clash markers remain.
- Restored `playwright.config.ts` to all `*.spec.ts` tests and all three projects (`phone`, `tablet`, `desktop`), with the Next server on `-H 127.0.0.1`.
- Kept the loopback-only test servers in `tests/e2e/skills-helpers.ts`, `tests/e2e/lesson-editor.spec.ts` and `tests/e2e/lesson-pictures-import.spec.ts`.
- Kept builder 2's `prebuild`/`pretest` icon hooks (text-only worker cannot write binary PNGs); the manifest test and build use the Sharp-generated PNGs.
- Kept the six journeys in `tests/e2e/full.spec.ts` and shared steps in `tests/e2e/journey-steps.ts` (also used by `journeys.spec.ts`); kept `/api/health` returning `{ ok: true, app: 'sanad' }` and `docs/SECURITY.md` with the npm-audit-at-review note.
- Verified the cleanup: no `tests/unit/zz-debug-seed.test.ts`, no `tests/e2e/concise-reporter.mjs`, no `zz-debug-accessibility` test, and no leftover clash markers.

### 2. Continuation fixes from the full checks this round
- **Journey 5 console 409 errors (run 1 F3):** `ShareForm` deliberately triggered HTTP 409 responses (`profile_required`, then `rules_required`) to show the profile form and rules prompt; Chromium logs each failed response as a console error. Added `getCommunitySetupState` in `src/modules/community/profile.ts`, passed its result from `src/app/[locale]/(app)/community/new/page.tsx`, and made `ShareForm` check the setup state before sending a POST, so the normal flow shows the existing profile form and rules prompt without a 409. The server 409 fallback remains for races/direct requests. Split the selected-photos helper into `share-form-utils.ts` to keep `ShareForm.tsx` under 400 lines.
- **Journey 4 console connection errors (run 1 F2):** `full-learning.ts` restarted its test server while the learner page was open; in-flight browser requests hit the stopped server (`ERR_CONNECTION_REFUSED`). The test now closes the learner page before stopping the server and opens a fresh learner page after the server is healthy; cookies stay in the same browser context. Run 4 passed both phone and desktop journey 4.
- **Phone axe scrollable-region-focusable (run 4 F1):** the phone axe sweep failed on `/en/admin/usage` at `.gap-4.p-6.rounded-card > .overflow-x-auto` (`scrollable-region-focusable`). Added `role="region"`, an accessible label and `tabIndex={0}` to the scrollable wrapper in `src/modules/admin/components/UsageCharts.tsx`, and proactively did the same for the scrollable farm drawing wrapper in `src/modules/farm/components/FarmLayout.tsx` (same pattern, also horizontally scrollable on phone). Quick check run 5 passed typecheck/lint; the full browser rerun after this fix did not fit in the remaining time (see Checks).

### 3. Done when (brief, line by line)
- **From a clean copy: `npm ci --ignore-scripts`, `npm run check`, `npm run build`, `npm run e2e` pass.** Full `wf-check` covers install, typecheck, lint, unit tests, build and all Playwright tests: run 4 passed typecheck, lint, unit tests and build; e2e passed 221 tests and failed only the phone axe test on `/en/admin/usage` (F1), which was fixed afterward and verified by quick check run 5 (typecheck/lint/unit) but not yet by a second full e2e run because of the 150-minute limit. Last remaining failure: tests/e2e/accessibility.spec.ts > every page passes axe in both languages at this size (phone) at `/en/admin/usage: scrollable-region-focusable`.
- **`npm audit --omit=dev` shows no high/critical, or each explained.** **Cannot be checked here**: npm audit needs network/package audit access; the command is listed under "Checks not run", and `docs/SECURITY.md` says its result is added at the review.
- **Headers present, no CSP console error on any page.** Run 4 passed `tests/e2e/security.spec.ts` on phone, tablet and desktop, including headers, redirects, API/export/upload/PDF, all pages both languages, dotted unknown address, XSS-as-text, manifest/icons headers and first-load script limit.
- **`start-sanad.cmd` works from a fresh copy in a folder with a space, with/without AI key, twice.** **Cannot be checked on Windows here**: the `.cmd` double-click and Windows console behaviour cannot run on Linux. Unit tests (`tests/unit/scripts/start.test.ts`, `start-steps.test.ts`, `script-inputs.test.ts`) and the real broken-`.env` server test in `tests/e2e/smoke.spec.ts` passed in the checks.
- **Backup, change, restore: data as before; damaged backup refused.** Covered by `tests/unit/scripts/backup-restore.test.ts` and `script-inputs.test.ts` (real PGlite user/project/photo/document cycle, refusal cases, rollback); passed.
- **Supervisor follows the user guide word for word as a new user.** **Cannot be checked here**: `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` remain the agreed heading placeholders with matching headings until Gemini's guide text arrives at the review; the documents test passes.

## Checks

Command: `wf-check` (run 4, full product snapshot 2026-12-24 11:50:08 UTC). It printed:

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
  - note: src/modules/visuals/service.ts:1: grew from 2856 to 2894 lines (over the limit of 400); the review judges whether a part should move to its own file.
  - note: tests/unit/accounts/account-lifecycle.test.ts:1: grew from 825 to 859 lines (over the limit of 600); the review judges whether a part should move to its own file.
  - note: 5 outside link(s) checked.
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run e2e`: FAILED (exit code 1).
  Error: en /en/admin/usage: scrollable-region-focusable @ .gap-4.p-6.rounded-card > .overflow-x-auto :: Fix any of the following: Element should have focusable content Element should be focusable
  1 failed
    [phone] › tests/e2e/accessibility.spec.ts:55:1 › every page passes axe in both languages at this size
  45 skipped
  221 passed (29.1m)
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found

F1. browser test: tests/e2e/accessibility.spec.ts > every page passes axe in both languages at this size
RESULT: FAILED
```

Command: `wf-check` (run 5, quick check after the F1 fix, snapshot 2026-12-24 12:47:06 UTC). It printed:

```
- habit checks (file size, empty error handlers, browser-test reloads and waits, outside links): passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: passed
- lint warnings compared with main: no new warnings
- repeated mistakes compared with main: none found
RESULT: PASSED
```

- Earlier full run 1 (snapshot 10:46:02 UTC) passed typecheck/lint/unit/build and failed 3 unique browser tests: the phone axe sweep, journey 4 (both phone and desktop console `ERR_CONNECTION_REFUSED`), and journey 5 (console 409 errors). Those journey failures were fixed in code and did not appear in run 4; run 4's only failure was F1 above.
- Quick runs 2 and 3 were intermediate checks: run 2 caught `ShareForm.tsx` over 400 lines and that vitest cannot run `.spec.ts` e2e files; run 3 caught an unused `CommunityMediaView` import; both were fixed.

### Checks not run
- Final full `wf-check` after the F1 `UsageCharts.tsx`/`FarmLayout.tsx` fix: not run because only about 30 minutes remained in the 150-minute round and a full check takes about 55 minutes (run 4: 11:50 snapshot → 12:45 result). The fix was checked by quick run 5 (typecheck, lint, habit checks, unit `messages.test.ts`, passed); the remaining browser test to rerun is `tests/e2e/accessibility.spec.ts` (phone axe sweep).
- `npm audit --omit=dev` — not run (no shell/network for npm audit in this worker). Result to be added at the review; `docs/SECURITY.md` says so.
- Windows double-click of `start-sanad.cmd` — cannot run on Linux; see "To try on the owner's computer".
- Live Gemini API calls — not run; scripted provider used in tests.
- Production speed timings (1.5 s home/project page, five runs, median) — not measured in this worker; steps are in "To try on the owner's computer". First-load script size is asserted by `tests/e2e/security.spec.ts` (run 4 passed; printed 192,507 bytes of 14 scripts, under 250 KB).
- Senior tester's extra tests under `tests/unit/senior/28-hardening/` do not exist yet; they are added by the senior tester after this round.

## Unfinished, uncertain or different from the brief
- **One browser failure remains after the last full run:** `[phone] › tests/e2e/accessibility.spec.ts:55:1 › every page passes axe in both languages at this size` failed at `/en/admin/usage: scrollable-region-focusable`. I fixed the scrollable wrapper in `src/modules/admin/components/UsageCharts.tsx` and the same pattern in `src/modules/farm/components/FarmLayout.tsx` (both `overflow-x-auto` wrappers now have `role="region"`, accessible label and `tabIndex={0}`), but did not have time for a full browser rerun. Quick check run 5 passed after that change.
- Icon files in the repository remain text placeholders until `scripts/icons.ts` runs; `prebuild`/`pretest` regenerate real PNGs from `public/icons/icon.svg` and the manifest/build tests pass.
- `npm audit --omit=dev`, Windows double-click, live AI and speed timings are not done/verified here as listed above.
- `docs/GUIDE.*` stay placeholders as required until the review.
- No review has been received in this run yet (this is the joining builder round).
- The six journeys are in `tests/e2e/full.spec.ts`: 1 and 6 in English and Arabic, 2/3/5 on phone, 4 on phone and desktop, shared steps in `tests/e2e/journey-steps.ts` used also by `journeys.spec.ts`; run 4 passed all of them.

## New message keys
- No new message keys in this continuation. (Earlier joining work added none; builder 1's `workspace.step.photoAlt` is in `messages/en/workspace.json` and `messages/ar/workspace.json`.)

## To try on the owner's computer
1. **Double-click start in a folder with a space:** copy the built product to a folder such as `Sanad test (1) & co`, remove `node_modules`, `.next` and `.env` for a fresh check, then double-click `start-sanad.cmd`. The first start says it needs the internet and may take minutes, runs `npm ci --ignore-scripts`, creates `.env` from `.env.example` with a random `BETTER_AUTH_SECRET` line only, builds, starts only on `127.0.0.1`, opens `http://localhost:3000`, and prints "Sanad is running. To stop it, close this window or press Ctrl+C." `http://localhost:3000/api/health` shows `{"ok":true,"app":"sanad"}`. Close the window/Ctrl+C; no `.data/db.lock` remains.
2. **With and without an AI key, twice in a row:** run with `GEMINI_API_KEY=` empty: the app starts and AI features explain what is missing. Add a key and start again: AI works. Double-click again while Sanad runs: it only opens the browser and starts no second server. Stop and start again: it starts normally.
3. **Broken setting:** set `APP_URL=not-a-url` in `.env` and start: the black window shows one plain line naming `APP_URL` and `http://` or `https://` (never the value), no stack trace, and exits code 1; fix `.env` to start again.
4. **Backup, change, restore:** with Sanad closed run `npm run backup` (add `-- --to <folder outside DATA_DIR>` if wanted). It prints that the backup is readable, unencrypted and excludes `.env`. Start Sanad, add a project/photo/document or edit a title, stop it. Run `npm run restore -- <folder>`, type `yes` (or add `--yes`); the old data is back and the old data is kept as `.data.before-restore-<date>`. Sign in with the old password after changing `BETTER_AUTH_SECRET` (it still works). Damage a copied backup file and restore: it refuses and leaves current data unchanged.
5. **Doctor:** with Sanad closed run `npm run doctor` and `npm run doctor -- --offline`. Each line starts `OK:`, `Warning:` or `Problem:` with advice; only `Problem` exits 1. It never prints the secret/key; bad settings, stale lock and busy port are named.
6. **Camera, microphone and home screen:** in Edge/Chrome at `http://localhost:3000` sign in, attach a photo from camera/upload, try voice recording, transcription and read-aloud; no CSP console error. Use Install app/Add to Home Screen: name Sanad, icon, teal/light colours and standalone display; open `/manifest.webmanifest` in the network tab (application/manifest+json, no language redirect). There is no offline mode.
7. **Speed on this computer (not claimed for the owner's machine):** seed with `npx tsx scripts/performance-data.ts` (300 projects, 5,000 passages, 200 posts) while Sanad is stopped, run a production `npm run build` and `npm start`, then time five loads of `/en/home` and a seeded `/en/projects/<id>` in DevTools/Playwright; take the median (target under 1.5 s) and record the machine. In the Network tab the home first-load scripts transferred should be under 250 KB compressed; the security browser test also asserts this.
8. **Guides:** the user guide text is filled in by the content lane at the review; follow `docs/GUIDE.en.md` or `docs/GUIDE.ar.md` from the top once it arrives (the current files are heading placeholders).

---
# Builder 1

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

---
# Builder 2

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
