# Report: 01-foundation (Round 2)

## Summary
Addressed all three required changes from the round 1 review, applied the planner's Playwright cleanup fix, and included the review's environment-secret hint improvement. Line heights now apply to Tailwind text utility classes in both English (`1.6`) and Arabic (`1.8`), the global error page loads bilingual text from `messages/` with no hardcoded UI strings, and the message test parses ICU plural/select blocks properly. No build or test commands were run in this round because shell commands are disabled by the run limits; the required verification commands are listed below for the supervisor.

## Review changes and how they were fixed

1. **Required change 1 — Line heights not reaching styled text (`src/app/globals.css`, `tests/e2e/smoke.spec.ts`)**
   - **What I did:** Added `--text-xs--line-height`, `--text-sm--line-height`, `--text-base--line-height`, and `--text-lg--line-height` set to `1.6`, plus `--text-xl--line-height`, `--text-2xl--line-height`, and `--text-3xl--line-height` set to `1.3` inside `@theme`. Added matching overrides inside `@layer base` under `[lang="ar"]` (`1.8` for `xs`–`lg` and `1.5` for `xl`–`3xl`), keeping the existing plain `line-height` rules on `html` and `[lang="ar"]`. Added an end-to-end test in `tests/e2e/smoke.spec.ts` that measures `getComputedStyle(el).lineHeight / fontSize` on `main p` and asserts ~`1.6` on `/en` and ~`1.8` on `/ar`.
   - **Why:** Tailwind v4 text utilities read `var(--text-*--line-height)`, which overrode inherited `line-height` with Tailwind's built-in defaults (`1.5` for `text-base`). Setting the custom properties in `@theme` and overriding them in `[lang="ar"]` ensures every `text-*` class picks up the right line height for each language.
   - **Result:** Updated `src/app/globals.css` and `tests/e2e/smoke.spec.ts`.

2. **Required change 2 — Hardcoded English-only text in global error boundary (`src/app/global-error.tsx`)**
   - **What I did:** Removed all hardcoded English copy from `src/app/global-error.tsx` and imported `../../messages/en/common.json` and `../../messages/ar/common.json` directly (without depending on `src/i18n/request.ts` or `next-intl`). Rendered two cards using `error.title`, `error.description`, and `error.retry`—one with `lang="en" dir="ltr"` and one with `lang="ar" dir="rtl"`, each with its own retry button.
   - **Why:** All visible text must come from `messages/`, and Arabic users need readable right-to-left recovery instructions even if the root layout or i18n loader fails.
   - **Result:** Updated `src/app/global-error.tsx`.

3. **Required change 3 — `extractPlaceholders` rejected valid ICU plural/select translations (`tests/unit/messages.test.ts`)**
   - **What I did:** Replaced the regex in `extractPlaceholders` with a small brace-following parser (`scanMessage`, `scanArgument`, `scanBranches`, `skipQuoted`, `skipWhitespace`) that records argument names at `{`, descends into branches for `plural`, `select`, and `selectordinal` (skipping selectors such as `=0`, `one`, `other`, and optional `offset:N`), finds nested placeholders inside branches, and respects ICU apostrophe quoting without breaking normal contractions. Added a `describe('extractPlaceholders', ...)` test suite covering English/Arabic plural pairs, mismatched names (`{name}` vs `{nam}`), nested placeholders inside plural/select/offset branches, and contractions with quoted literal braces.
   - **Why:** Single-word plural branches such as `=0 {None}` were mistakenly captured as placeholder names, causing valid English/Arabic plural pairs to fail.
   - **Result:** Updated `tests/unit/messages.test.ts`.

4. **Planner correction (Approach item 11) — Delete `.data-e2e` before Playwright starts the web server (`playwright.config.ts`, `tests/e2e/global-setup.ts`)**
   - **What I did:** Removed `globalSetup` from `playwright.config.ts`, converted `tests/e2e/global-setup.ts` into a plain top-level script that removes `.data-e2e` when executed directly, and prefixed `webServer.command` with `node tests/e2e/global-setup.ts && `.
   - **Why:** Playwright starts `webServer` before running `globalSetup`, which would delete `.data-e2e` while the server is already running. Running the cleanup script first in `webServer.command` guarantees `.data-e2e` is removed before the build and server startup.
   - **Result:** Updated `playwright.config.ts` and `tests/e2e/global-setup.ts`.

5. **Review suggestion — Better secret creation hint on short `BETTER_AUTH_SECRET` (`src/lib/env.ts`, `tests/unit/env.test.ts`)**
   - **What I did:** Extracted a shared `AUTH_SECRET_HINT` constant (including the `crypto.randomBytes(32)` command) used by both the Zod `.min(32, ...)` message and `getAuthSecret()`, removed the unreachable `secret.length < 32` branch in `getAuthSecret()`, and added an assertion in `tests/unit/env.test.ts` verifying that a too-short secret error includes the `randomBytes(32)` hint.
   - **Why:** Previously a short secret failed in `getEnv()` without telling the user how to generate a valid 32-character secret.
   - **Result:** Updated `src/lib/env.ts` and `tests/unit/env.test.ts`.

## Checks not run
The run limits disallow executing shell commands other than `git --version` and `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product` (neither was needed because `package.json` did not change). Please run the following checks in `projects/sanad/product`:

- `npm ci --ignore-scripts`
- `node -e "require('sharp')"`
- `npm run check` (runs `next typegen && tsc --noEmit`, `eslint .`, and `vitest run`)
- `npm run build`
- `npm run e2e` (verifies `node tests/e2e/global-setup.ts` runs cleanly before build/start and all Playwright tests pass, including the new `1.6` / `1.8` line-height assertions across phone, tablet, and desktop)

## Unfinished, uncertain, or different from the brief
- **`.gitkeep`:** Still present in `projects/sanad/product` because file deletion is not available in the worker environment (noted as accepted in the round 1 review).
- **Verification pending:** Because build/lint/test commands cannot be run under this round's limits, the supervisor needs to run the checks listed above to confirm TypeScript, ESLint, Vitest, Next.js build, and Playwright end-to-end tests all pass.
- **Deferred suggestions from review:** Testing the language switch on a deeper path (no deeper route exists yet) and adding `/favicon.ico` (deferred until the design task) were left for later tasks as suggested.
