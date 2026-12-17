# Review: 04-accounts, round 1

## Result in one sentence
The accounts code is well built and the standard check passes, but `npm run e2e` fails because the main English test has a selector bug. Account deletion also leaves the user's email in `rate_limits` and their id in `audit_log`, the test that should prove "no rows in any table" only looks at 7 tables, and the new migration uses task 07's number.

## Checks I ran
All commands ran in `.wt/sanad-04-accounts/projects/sanad/product` with Node 24.24.0 on Linux. The worker ran no checks this round (REPORT.md says so). I ran all of them myself.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed |
| Standard check: types | `npm run typecheck` | Passed |
| Standard check: lint | `npm run lint` | Passed: 0 errors, 7 warnings (`window.location.assign` in the account components) |
| Standard check: unit tests | `npm run test` | Passed: 12 files, 48 tests |
| Build (part of the e2e web server) | `npm run build` via Playwright `webServer` | Passed |
| E2E | `npx playwright test -c <temporary config>` | **Failed**: 46 passed, 2 skipped, **3 failed**. The failing test is "English sign-up, onboarding, language preference memory, export, and deletion", on phone, tablet and desktop. |
| E2E probe (temporary, deleted afterwards) | The same English test, with only the alert selector narrowed to leave out Next's route announcer, desktop | Passed. So the selector is the only thing breaking this test; language memory, export and deletion work. |
| Direct library sign-up without age confirmation (temporary unit probe, deleted afterwards) | `auth.api.signUpEmail` without `adultConfirmed` on `createAuthInstance(testDb)` | Rejected, as required. With `adultConfirmed: true` it succeeds. |

About the e2e run: `playwright.config.ts` asks for Edge, which this Linux machine does not have. I ran it with a temporary config that changed only the browser, to the local Chromium 1243 headless shell (`/opt/pw-browsers`), and deleted it afterwards. Nothing is left in the worktree (`git status` is clean). The 3 failures do not come from Linux or Chromium. Next.js always renders `<div role="alert" id="__next-route-announcer__">`, so Edge would fail the same way.

LOGBOOK.md against the commit: the commit (`git show HEAD`) changes 53 files and the log book has 53 matching rows. Nothing is missing.

Migration `0007_accounts.sql`: the new `interests` column is **justified**. The brief requires optional interests in onboarding and in the profile ("edit everything above"), `user_profiles` has no column for them, and the plan allows a migration when a task truly needs one. The **name is not justified** (see required change 3).

## Required changes

1. **`tests/e2e/accounts.spec.ts` lines 40 and 155: the English e2e test fails on every viewport, so `npm run e2e` fails.**
   `page.getByRole('alert')` matches two elements: the form's error `<p role="alert">` and Next.js's always-present `<div role="alert" id="__next-route-announcer__">`. Playwright's strict mode then throws "resolved to 2 elements". Because of this, the English journey never runs: sign-up gate, onboarding, changing the language, language remembered at sign-in, export without the password hash, and deletion with the right password. Several Done-when items depend on it.
   Fix: limit the locator to the form's own alert, for example `page.locator('form').getByRole('alert')` or `page.getByRole('main').getByRole('alert')`, the same way line 144 already uses `dialog.getByRole('alert')`. Then run `npm run e2e` and record the result in REPORT.md.

2. **Account deletion leaves personal data behind, and the test claiming "no user rows in any table" only checks 7 tables.**
   - `src/app/api/auth/[...all]/route.ts` line 213 stores the user's email in plain text as a `rate_limits` key (`auth:signin:email:<email>`). `deleteAccount` (`src/modules/accounts/service.ts` lines 279-315) never removes these rows, and nothing else cleans `rate_limits`. So the deleted user's email stays in the database.
   - `scripts/reset-password.ts` line 114 writes `audit_log.target = <userId>`. `deleteAccount` does not touch `audit_log`, so after deletion these rows still name the deleted user's id. The brief says deletion records only a random id in the audit log.
   - `tests/unit/accounts/account-lifecycle.test.ts` lines 176-312 checks only `user`, `session`, `account`, `user_profiles`, `projects`, `uploads` and `usage_counters`. The Done-when asks to prove "leaves no rows for that user in any table", so the test does not prove that, and it misses the two leaks above.
   - Fix:
     - Do not store the raw email in the rate-limit key. Use a hash, for example SHA-256 of the lower-cased email with the auth secret.
     - In `deleteAccount`, anonymise or delete `audit_log` rows whose `target` (or `actor_id`) is the user, and delete that user's rate-limit rows.
     - Make the unit test cover every table: seed a sign-in rate-limit row and a reset-password audit row, then after deletion loop over all tables and columns from `information_schema.columns` and assert that no value contains the user id or the email. Keep the documented `ai_calls.user_id → NULL` behaviour.

3. **`db/migrations/0007_accounts.sql`: wrong migration number.**
   PLAN.md, "Rules for all code", says a later task adds `db/migrations/00NN_<task>.sql` "where NN is its own task number". For task 04 that is `0004_accounts.sql`. The worker's reason, that `0004_documents.sql` already exists, does not apply: the rule is number plus task name, the two files do not clash, and the runner (`src/db/migrate.ts`) records migrations by full file name. `0004_accounts.sql` would sort before `0004_documents.sql`, which is harmless because it only alters `user_profiles` from `0002_core.sql`. The current name uses task 07's number and breaks the rule other tasks rely on to tell which task changed the schema. It has to be fixed before this is merged and applied anywhere: once a database has recorded `0007_accounts.sql`, renaming the file makes the runner try the `ALTER TABLE ... ADD COLUMN` again, which fails because the column exists.
   Fix: rename the file to `0004_accounts.sql`, update the expected list in `tests/unit/db/migrations.test.ts`, and correct the note in REPORT.md.

4. **`tests/e2e/accounts.spec.ts`: sign-out in English is never tested.**
   The Done-when says "sign-out and sign-in in both languages". The English test switches to Arabic and then signs out with the Arabic button (line 105). The Arabic test uses "sign out everywhere" in Arabic. No test signs out from the English interface.
   Fix: add an English sign-out, for example in the English test before switching the language: sign out with the English "Sign out" button, check you land on `/en/sign-in`, sign in again, and land on `/en/home`. The sign-in rate-limit budget leaves plenty of room for this.

## Suggestions
- **For the orchestrator: the e2e sign-up budget will break later tasks.** With the brief's single shared address key and "10 sign-ups per hour per address", the whole e2e run can create only 10 accounts. This task's suite already uses 8: 2 UI journeys on 3 viewports, plus 2 direct API calls. The next task that calls `signUp()` in one test on all 3 viewports will get 429 errors. This needs a plan decision, for example an e2e-only setting that raises the auth limits, set in `playwright.config.ts` `webServer.env` and read through `src/lib/env.ts`. Those files belong to task 01, so I did not count this against this worker.
- `src/app/api/auth/[...all]/route.ts` `checkForeignOrigin`: a POST with no `Origin` header is let through, unlike `apiRoute`, which then requires `Sec-Fetch-Site: same-origin`. Using the same rule on the auth route would also block login CSRF from old clients.
- `DELETE /api/account` checks the password with no rate limit. Someone holding a stolen session could guess passwords there without limit. Consider `enforceRateLimit` per user, for example 10 per 10 minutes.
- `rate_limits` rows are never cleaned up. A small delete of windows older than a day, for example done now and then inside `rateLimit`, would keep the table small.
- The 7 lint warnings come from `window.location.assign` used for internal navigation. A full reload is deliberate here (to switch locale and cookies), so a short `eslint-disable-next-line` comment with the reason would make this clear.
- `ProfileView` shows Better Auth's own `result.error.message` for unknown password-change errors. That text is English only, so Arabic users would see English. Map the codes you know to message keys.
- Add a unit test that calls `auth.api.signUpEmail` directly without `adultConfirmed`. My probe shows the `before` hook works, but nothing in the suite would notice if it were removed.

VERDICT: CHANGES REQUIRED
