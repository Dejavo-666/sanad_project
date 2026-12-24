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
