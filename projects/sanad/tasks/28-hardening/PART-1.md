# Your role: builder 1, the app itself

You make the running app safe, private, accessible and quick. Builder 2 does what is around the app: starting, backup, installing on the home screen and most documents.

## What you build, in this order (one builder note after the other, each finished before the next)
1. **Security headers and start-up settings:** builder notes 2 and the last point of 3 (`src/instrumentation.ts` calls `getEnv()`), with `tests/e2e/security.spec.ts`.
2. **Who may open what:** the rest of builder note 3, with `tests/unit/authorization.test.ts` and every fix it calls for.
3. **Limits and logs:** builder note 4, with the table of job types in `docs/SECURITY.md` and its test.
4. **Accessibility:** builder note 7, with `tests/e2e/accessibility.spec.ts` and every fix it calls for.
5. **Speed:** builder note 8, with `tests/unit/performance.test.ts`, the test data script and the first-load limit.
6. **Search in the page's language:** the open point in builder note 14.

If time runs short, a finished earlier point is worth more than a started later one. Say in REPORT.md exactly what is not done.

## Your files
- `src/proxy.ts`, `next.config.ts`, `src/instrumentation.ts`, `src/server/**`, `src/app/[locale]/layout.tsx`, `src/app/globals.css`, `messages/**`
- everything else under `src/`, except the files of builder 2 below
- database migrations (`0067_hardening.sql`, only if a query plan shows the need) and `src/db/schema/**`
- `docs/SECURITY.md`: the whole file, builder note 10's list included. What it has to say about backups is fixed: a backup holds everything private in readable form, is not encrypted, and does not hold `.env`.
- `tests/e2e/security.spec.ts`, `tests/e2e/accessibility.spec.ts` (own server on port 3106, started by the test as `tests/e2e/skills-helpers.ts` does), `tests/unit/authorization.test.ts`, `tests/unit/performance.test.ts`, and new helper files for them. The list of all pages, built from the files, is one helper that both browser tests use: `tests/e2e/page-list.ts`.
- `scripts/performance-data.ts` for the 300 projects and 5,000 passages. Nothing else in `scripts/`.
- Existing tests that have to change because of your work.

## Not yours
- **Builder 2:** `package.json`, `.gitignore`, `.gitattributes`, `.env.example`, `playwright.config.ts`, `README.md`, `start-sanad.cmd`, `scripts/{start,backup,restore,doctor}.ts`, `scripts/lib/**`, `src/app/manifest.ts`, icon files, `src/app/api/health/route.ts` and tests of the health answer, `src/db/lock.ts`, `docs/{ARCHITECTURE,GOING-ONLINE}.md`. The app gets `-H 127.0.0.1` and the scripts in `package.json` from builder 2.
- **Joining builder:** `tests/e2e/full.spec.ts`, `tests/e2e/journeys.spec.ts`, `tests/e2e/helpers.ts`, removing unused things (builder note 12), the design test pages, the `npm audit` lines.
- **Gemini:** `docs/GUIDE.en.md`, `docs/GUIDE.ar.md`.

## What the others rely on
- `getEnv()` at start: one plain line that names the setting and what is expected, never its value, and exit code 1. Builder 2's start file shows that line to the user.
- The CSP has `manifest-src 'self'`, and the proxy leaves `/manifest.webmanifest` alone.
- `/api/health` stays public, without a session, in your access table. Builder 2 adds `app: 'sanad'` to its answer: do not test its exact content.

## Your part is done when
- The browser tests you wrote cover every page and every route from the files, in both languages, and you know of no failure you left. wf-check in your run does not run browser tests, so read each screen's code before you write its test, and put the names of your browser tests under "For the joining builder": they run for the first time there.
- The last wf-check passed: typecheck, lint, unit tests, build.
- REPORT.md lists each finding of the authorization, log and accessibility checks with its fix, and the measured speeds, or "not measured" with the exact steps when your run could not measure them. Never write a number you did not measure.
