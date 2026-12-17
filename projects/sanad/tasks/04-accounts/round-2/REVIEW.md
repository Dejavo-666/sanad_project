# Review: 04-accounts, round 2

## Result in one sentence
All four required changes from round 1 are fixed and the new `RELAX_AUTH_LIMITS` setting works as the brief asks. The standard check and the full e2e run (phone, tablet, desktop) pass. The setting cannot take effect outside test mode.

## Checks I ran
All commands ran in `.wt/sanad-04-accounts/projects/sanad/product` with Node 24.24.0 on Linux. The worker could not run any checks this round (REPORT.md says so), so I ran all of them myself.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed |
| Standard check | `npm run check` (typecheck, lint, unit tests) | Passed. Typecheck clean. Lint: 0 errors and the same 7 known `window.location.assign` warnings. Unit tests: 17 files, 80 tests passed. |
| Build (part of the e2e web server) | `npm run build` via Playwright `webServer` | Passed |
| E2E, all viewports | `npx playwright test -c <temporary config>` | **Passed**: 49 passed, 2 skipped. The 2 skipped are the API-only test, which is meant to run once on desktop. The English journey (sign-up, onboarding, English sign-out and sign-in, switch to Arabic, language remembered at sign-in, export, deletion), the Arabic journey and the direct API checks all passed on phone, tablet and desktop. |
| Setting refused outside test mode (manual probe) | Ran the built app with `next start` and `RELAX_AUTH_LIMITS=1`, without `ALLOW_TEST_AI`, then POSTed to `/api/auth/sign-up/email` | The request failed with 500, and the log said "Invalid environment configuration: RELAX_AUTH_LIMITS=1 requires ALLOW_TEST_AI=1". `AI_PROVIDER=scripted` without `ALLOW_TEST_AI` behaves the same way, which is what the brief asks for ("Like `AI_PROVIDER=scripted`"). With `ALLOW_TEST_AI=1` added, and with neither variable set, sign-up returns 200. |
| The deletion test really catches leaks (mutation probe, reverted) | In `deleteAccount` I temporarily turned off the `audit_log` and `rate_limits` clean-up, then ran the "leaves no user rows or identifiers in any table" test | It failed with "Deleted userId leaked in audit_log.target". So the every-table scan does find leaks. I restored the file. |
| Old migration removed | `ls db/migrations`, `git ls-files \| grep 0007`, grep for `0007_accounts` | `0007_accounts.sql` is gone from disk and from git. The commit shows it as a rename to `0004_accounts.sql` with identical content. Nothing refers to the old name. |
| LOGBOOK.md against CHANGES.md / commit | Compared the rows with `git show --stat HEAD` | 16 files changed. The 17 log rows cover all of them, because the rename is logged as one create and one delete. Nothing is missing. |

About the e2e run: `playwright.config.ts` asks for Edge, which this Linux machine does not have. Also, the installed Playwright expects Chromium build 1259, but only build 1243 is in `/opt/pw-browsers`. So I used a temporary config that only switched the browser to the local Chromium 1243 headless shell, set through `executablePath`. Everything else came from the real config, including `webServer.env` with `RELAX_AUTH_LIMITS: '1'`. I deleted that config, the server probe data and my log files afterwards. `git status` in the worktree is clean, and none of my probe servers are still running.

### Round 1 required changes
1. **E2E alert locator.** Fixed. Lines 40 and 170 of `tests/e2e/accounts.spec.ts` now use `page.locator('form').getByRole('alert')`, and the English test passes on all three viewports.
2. **Deletion leaves personal data; the test checks only 7 tables.** Fixed.
   - Sign-in email keys in `rate_limits` are now an HMAC-SHA256 hash keyed with the auth secret (`getSignInEmailRateLimitKey`).
   - `deleteAccount` (`src/modules/accounts/service.ts` lines 306-344), in one transaction, deletes the user's hashed rate-limit keys, the `audit_log` rows where the user is actor or target, and matching `verification` rows, and then deletes the user.
   - The unit test seeds a sign-in rate-limit row, a delete rate-limit row, a reset-password audit row, an actor audit row and a verification row. After deletion it scans every column of every table in `information_schema.columns` for the user id, the email and both hashed keys. It still checks `ai_calls.user_id` → NULL. My mutation probe shows the test fails when the clean-up is missing.
3. **Migration number.** Fixed. The file is now `0004_accounts.sql`, `tests/unit/db/migrations.test.ts` is updated, and the 0007 file is really gone.
4. **English sign-out.** Fixed. Lines 95-108 of `tests/e2e/accounts.spec.ts` sign out with the English "Sign out" button, check `/en/sign-in`, sign in again and check `/en/home`. This passes on all viewports.

### Brief step 12 (`RELAX_AUTH_LIMITS`)
- `src/lib/env.ts` accepts `1` or empty and rejects any other value.
- A refine refuses `RELAX_AUTH_LIMITS=1` unless `ALLOW_TEST_AI=1` is also set.
- The setting is read only through `getEnv()`, in `getAuthRateLimitConfig`.
- The per-address limits become 1000 for sign-up and for sign-in. The limit of 10 per email is unchanged.
- The setting is set only in `webServer.env` and is documented in `.env.example`.
- Unit tests in `tests/unit/env.test.ts` and `tests/unit/accounts/rate-limit.test.ts` prove three things: the normal limits (10/50/10) apply when the setting is off, the limit per email still applies when it is on, and the setting is refused without `ALLOW_TEST_AI=1`.

## Required changes
None.

## Suggestions
- **`src/server/rate-limit.ts` lines 45 and 121-127: the pruning has a hidden trap for later tasks.**
  - Each `rateLimit` call may delete every row in `rate_limits` whose `window_start` is more than 24 hours old, whatever window that key uses. Today every window is 1 day or shorter, including the daily limits planned in tasks 12, 21 and 25, so nothing breaks.
  - A future caller with a window longer than a day, for example a weekly limit, would have its counter silently reset after about 24 hours.
  - Fix: either reject `windowSeconds > 86400` in `rateLimit`, or say this in a comment on `rateLimit`.
- **Startup check.** The app does not really "refuse to start" with a bad environment. `/api/health` still answers 200, and only requests that read `getEnv()` fail with 500. This is the same existing behaviour as for `AI_PROVIDER=scripted`, so this task did not cause it. Calling `getEnv()` once in `src/instrumentation.ts` (task 01's file) would make the server fail fast. Pass this to the orchestrator.
- **Deletion clean-up for later tasks.** `deleteAccount` removes only `audit_log` rows where the target is exactly the user id. If later tasks write targets such as `user:<id>`, those rows would stay behind. The every-table scan test will catch this once those tasks seed data, so later briefs should tell them to extend that test.
- **`verification` rows** are matched only on `identifier`. Better Auth's password-reset tokens keep the user id in `value`. No email flow exists in this release, so this is harmless now, but matching `value = userId` too would make it future-proof.
- **E2E budget.** This suite creates fewer than 10 accounts, so the e2e run itself does not exercise the relaxed limit. The unit test does prove it, which is enough.
- **Lint warnings.** The 7 `window.location.assign` warnings remain. The rule ID is `@next/next/no-location-assign-relative-destination`, if the worker wants to add `eslint-disable-next-line` comments with the reason.

VERDICT: APPROVED
