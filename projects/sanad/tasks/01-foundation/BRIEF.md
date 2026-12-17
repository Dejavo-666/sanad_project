# Project skeleton, languages, tests and settings

Depends on: none

## Goal
A Next.js app that builds, runs, switches between English and Arabic with correct direction, and has working checks. Every later task builds on it.

## Files
Create in the product folder: `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `.nvmrc`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `README.md`, `src/proxy.ts`, `src/i18n/{routing,request,navigation}.ts`, `src/lib/{env,errors,cn}.ts`, `src/config/brand.ts`, `src/app/globals.css`, `src/app/[locale]/{layout,page,not-found,error}.tsx`, `src/app/global-error.tsx`, `src/app/api/health/route.ts`, `messages/{en,ar}/{common,errors}.json`, `tests/unit/{env,messages}.test.ts`, `tests/unit/stubs/server-only.ts`, `tests/e2e/smoke.spec.ts`. Delete `.gitkeep`.

## Approach
1. `package.json`: name `sanad`, private, `"type": "module"`, `"engines": {"node": ">=24"}`. Exact versions, no `^`:
   - dependencies: next 16.5.1, react 19.3.1, react-dom 19.3.1, next-intl 4.17.3, drizzle-orm 0.45.4, @electric-sql/pglite 0.6.3, @electric-sql/pglite-pgvector 0.1.3, pg 8.23.1, zod 4.6.7, better-auth 1.7.30, @google/genai 3.9.0, sharp 0.35.6, unpdf 3.1.0, node-html-parser 9.0.22, lucide-react 1.91.0, server-only 0.0.1, @fontsource/ibm-plex-sans 5.3.1, @fontsource/ibm-plex-sans-arabic 5.3.1, @fontsource/ibm-plex-mono 5.3.2, tsx 4.23.16
   - devDependencies: typescript 5.9.3, @types/node 24.19.5, @types/react 19.3.3, @types/react-dom 19.3.0, @types/pg 8.23.1, eslint 9.39.5, eslint-config-next 16.5.1, tailwindcss 4.3.5, @tailwindcss/postcss 4.3.5, vite 8.4.3, vitest 5.1.2, @playwright/test 1.66.0, @axe-core/playwright 4.14.1
   - scripts: `dev` = `next dev`, `build` = `next build`, `start` = `next start`, `typecheck` = `next typegen && tsc --noEmit`, `lint` = `eslint .`, `test` = `vitest run`, `check` = `npm run typecheck && npm run lint && npm run test`, `e2e` = `playwright test`.
2. Lock file: if the run limits below your task allow it, run exactly `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product` from the current folder. Do not write a lock file by hand. If the command is not allowed or fails, say so in the report and leave the file out.
3. `next.config.ts`: wrap with the next-intl plugin pointing at `./src/i18n/request.ts`; `serverExternalPackages: ['@electric-sql/pglite', '@electric-sql/pglite-pgvector', 'pg', 'sharp', 'unpdf']`; `poweredByHeader: false`; `turbopack: { root: import.meta.dirname }`, so Next does not pick a parent folder as its root.
4. Languages: locales `en`, `ar`, default `en`, prefix always. Next 16 uses `src/proxy.ts` (formerly `middleware.ts`): export next-intl's middleware as default, with a matcher that skips `/api`, `/_next` and paths containing a dot. `request.ts` reads every JSON file in `messages/<locale>/` from `process.cwd()` and merges them as `{ [fileName]: content }`, so a later task adds a file without touching a list. Set time zone `Asia/Amman` as the default and define number and date formats.
5. `[locale]/layout.tsx` is the root layout: `<html lang dir>` with `rtl` for Arabic; import the font CSS (weights 400, 500, 600; both scripts; mono 400) and `globals.css`; wrap in `NextIntlClientProvider`. 404 for unknown locales. `params` is a Promise in Next 16: await it.
6. `globals.css`: `@import "tailwindcss"`, then an `@theme` block with every colour, size and radius in the plan's design system, named `--color-ink`, `--color-muted`, `--color-page`, `--color-card`, `--color-line`, `--color-primary`, `--color-primary-hover`, `--color-primary-soft`, `--color-action`, `--color-action-soft`, and `success`, `warning`, `danger`, `info` each with `-soft`. Fonts `--font-sans` (Plex Sans, then Plex Sans Arabic) and `--font-mono`. Line height 1.6, and 1.8 for `[lang=ar]`. Visible focus ring. Reduced-motion rule.
7. `env.ts`: Zod schema for every setting in the plan's "Settings", plus `ALLOW_TEST_AI`. Parsed on first call of `getEnv()`, never at import. Empty strings count as missing. `BETTER_AUTH_SECRET` at least 32 characters and required only when `getAuthSecret()` is called; that error explains how to create one. `AI_PROVIDER=scripted` without `ALLOW_TEST_AI=1` throws. Model defaults are the five names in the plan: `AI_MODEL_MAIN`, `AI_MODEL_LITE`, `AI_MODEL_EMBED`, `AI_MODEL_IMAGE`, `AI_MODEL_SPEECH`. Also export `resetEnvForTests()`. `.env.example` lists every name with a one-line explanation and no real values.
8. `errors.ts`: `AppError` and `ErrorCode` as in the plan. `errors.json` has a friendly sentence for each code in both languages.
9. `page.tsx`: brand name, one-sentence description and a language switch that keeps the current path. It is replaced in later tasks. `/api/health` returns `{ ok: true }`.
10. Vitest: node environment, alias `@` to `src`, alias `server-only` to the stub, files `tests/unit/**/*.test.ts`. `messages.test.ts` compares the key sets of both languages for every file, fails on empty strings, and fails when placeholders such as `{name}` differ.
11. Playwright: `channel: 'msedge'`, projects `phone` (375x812), `tablet` (768x1024) and `desktop` (1280x800), `baseURL http://localhost:3100`, one worker. `webServer` runs `npm run build && npx next start -p 3100` with `AI_PROVIDER=scripted`, `ALLOW_TEST_AI=1`, `DATA_DIR=.data-e2e`, `APP_URL=http://localhost:3100` and a fixed test-only `BETTER_AUTH_SECRET`, timeout 240 s, no server reuse. `.data-e2e` must be deleted before the server starts. Playwright starts the web server before it runs a global setup, so do not use `globalSetup`: remove that setting, change `tests/e2e/global-setup.ts` into a plain script that deletes `.data-e2e` when it is run (you cannot delete or rename files, so keep its name), and start the `webServer` command with `node tests/e2e/global-setup.ts && ` (Node 24 runs simple TypeScript files directly). (Corrected by the planner after round 1; do this in round 2.)
12. `.gitignore`: `node_modules`, `.next`, `.data`, `.data-e2e`, `test-results`, `playwright-report`, `next-env.d.ts`, `*.tsbuildinfo`, `.env`.
13. README: what it is, needing Node 24, `npm ci --ignore-scripts`, creating `.env`, `npm run build`, `npm start`, the checks.

## Interfaces
Provides: `getEnv`, `AppError`, `cn(...classes)`, `Link`, `useRouter`, `usePathname` and `redirect` from `src/i18n/navigation.ts`, the design token names, and automatic loading of message files.

## Done when
- The standard check passes. (`--ignore-scripts` must still leave sharp and Next working: `node -e "require('sharp')"` exits 0.)
- `npm run e2e` passes: `/` redirects to `/en`; `/ar` has `dir="rtl"` and Arabic text; the switch goes from `/en` to `/ar` and back; `/fr` is a 404; `/api/health` returns ok.
- Unit tests prove: settings defaults, rejection of `scripted` without `ALLOW_TEST_AI`, and empty string treated as missing.
- `git check-ignore` confirms `.env` and `.data` are ignored. No secret appears in any file.

## Out of scope
Database, sign-in, menus, shared components, AI.
