# Logbook — Task 01 Foundation

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/package.json` | Created | Defined `sanad` ESM package, Node >=24 engine, exact pinned dependencies and devDependencies, and project scripts | Foundation manifest required by all tasks |
| 2 | `projects/sanad/product/package-lock.json` | Created | Generated lock file via `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product` | Reproducible installs with `npm ci --ignore-scripts` |
| 3 | `projects/sanad/product/.nvmrc` | Created | Pinned Node major version `24` | Documents and enforces Node 24 LTS |
| 4 | `projects/sanad/product/.gitignore` | Created | Ignored `node_modules`, `.next`, `.data`, `.data-e2e`, `test-results`, `playwright-report`, `next-env.d.ts`, `*.tsbuildinfo`, `.env` | Keeps generated files, data, and secrets out of git |
| 5 | `projects/sanad/product/.env.example` | Created | Listed all environment variable names with one-line explanations and empty values | Documents configuration without committing secrets |
| 6 | `projects/sanad/product/next.config.ts` | Created | Configured `next-intl` plugin, `serverExternalPackages`, `poweredByHeader: false`, and `turbopack.root` | Configures Next 16 runtime and Turbopack workspace root |
| 7 | `projects/sanad/product/tsconfig.json` | Created | Enabled strict TypeScript, `@/*` path alias, Next plugin, and `.next/types` + `.next/dev/types` includes | Strict type checking and `next typegen` compatibility |
| 8 | `projects/sanad/product/eslint.config.mjs` | Created | Set up ESLint 9 flat config with `eslint-config-next/core-web-vitals`, `eslint-config-next/typescript`, and global ignores | Enforces Next.js and TypeScript lint rules |
| 9 | `projects/sanad/product/postcss.config.mjs` | Created | Enabled `@tailwindcss/postcss` plugin | Processes Tailwind CSS v4 |
| 10 | `projects/sanad/product/vitest.config.ts` | Created | Configured Node test environment, `@` and `server-only` aliases, and `tests/unit/**/*.test.ts` pattern | Runs unit tests cleanly without Next.js server-only crashes |
| 11 | `projects/sanad/product/playwright.config.ts` | Created | Configured Edge browser, phone/tablet/desktop viewports, `baseURL` 3100, single worker, `globalSetup`, and scripted-AI `webServer` | Runs deterministic bilingual E2E tests |
| 12 | `projects/sanad/product/README.md` | Created | Documented project overview, Node 24 requirement, `npm ci --ignore-scripts`, `.env`, build/start, and checks | Onboarding and operational reference |
| 13 | `projects/sanad/product/src/proxy.ts` | Created | Exported `next-intl` middleware with matcher skipping `/api`, `/_next`, `/_vercel`, and dot paths | Next 16 locale routing and `/` -> `/en` redirection |
| 14 | `projects/sanad/product/src/i18n/routing.ts` | Created | Defined `en`/`ar` locales, `en` default, `localePrefix: 'always'`, `AppLocale`, and `getLocaleDirection` | Central routing configuration for `next-intl` |
| 15 | `projects/sanad/product/src/i18n/request.ts` | Created | Dynamically loaded all JSON files in `messages/<locale>/`, set `Asia/Amman` time zone, and defined date/number formats | Allows later tasks to add message files automatically |
| 16 | `projects/sanad/product/src/i18n/navigation.ts` | Created | Exported `Link`, `redirect`, `usePathname`, `useRouter`, and `getPathname` via `createNavigation` | Shared locale-aware navigation contract |
| 17 | `projects/sanad/product/src/config/brand.ts` | Created | Stored working brand name (`Sanad` / `سند`) and `getBrandName` helper | Single place to rename the product |
| 18 | `projects/sanad/product/src/lib/cn.ts` | Created | Implemented `cn(...classes)` pure class-name joiner | Shared UI styling helper |
| 19 | `projects/sanad/product/src/lib/errors.ts` | Created | Implemented `ERROR_CODES`, `ErrorCode`, `AppError`, and `isAppError` | Shared error contract across API and UI |
| 20 | `projects/sanad/product/src/lib/env.ts` | Created | Implemented lazy Zod v4 env parsing, empty-string normalisation, `getEnv()`, `getAuthSecret()`, and `resetEnvForTests()` | Shared validated settings contract |
| 21 | `projects/sanad/product/src/app/globals.css` | Created | Added Tailwind v4 `@theme` design tokens, base typography, `[lang="ar"]` 1.8 line height, focus ring, and reduced-motion rule | Implements the project design system tokens |
| 22 | `projects/sanad/product/src/app/[locale]/layout.tsx` | Created | Built root layout with bundled Fontsource fonts, `<html lang dir>`, `NextIntlClientProvider`, localized metadata, and 404 on unknown locales | Root bilingual layout |
| 23 | `projects/sanad/product/src/app/[locale]/language-switch.tsx` | Created | Added client component switching between `en` and `ar` while preserving current path via `usePathname()` | Keeps current route on language toggle |
| 24 | `projects/sanad/product/src/app/[locale]/page.tsx` | Created | Added initial home page with brand name, one-sentence description, and language switcher | Minimal landing screen verified by E2E smoke tests |
| 25 | `projects/sanad/product/src/app/[locale]/not-found.tsx` | Created | Added localized 404 page with home link | Friendly bilingual 404 screen |
| 26 | `projects/sanad/product/src/app/[locale]/[...rest]/page.tsx` | Created | Added catch-all route calling `notFound()` | Ensures unknown paths like `/fr` -> `/en/fr` render localized 404 |
| 27 | `projects/sanad/product/src/app/[locale]/error.tsx` | Created | Added localized route-level error boundary with retry and home link | Graceful error recovery inside locale layout |
| 28 | `projects/sanad/product/src/app/global-error.tsx` | Created | Added root-level global error boundary with `<html>` and `<body>` | Handles failures in root layout |
| 29 | `projects/sanad/product/src/app/api/health/route.ts` | Created | Added `GET /api/health` returning `{ ok: true }` | Health check for Playwright webServer and monitoring |
| 30 | `projects/sanad/product/messages/en/common.json` | Created | Added English UI strings for app title/description, language switch, 404, and error page | English message catalogue |
| 31 | `projects/sanad/product/messages/ar/common.json` | Created | Added natural modern standard Arabic UI strings matching `en/common.json` | Arabic message catalogue |
| 32 | `projects/sanad/product/messages/en/errors.json` | Created | Added friendly English messages for all 14 `ErrorCode` values | Localized error messages |
| 33 | `projects/sanad/product/messages/ar/errors.json` | Created | Added friendly Arabic messages for all 14 `ErrorCode` values | Localized error messages |
| 34 | `projects/sanad/product/tests/unit/stubs/server-only.ts` | Created | Added empty ES module stub for `server-only` | Lets Vitest import server modules cleanly |
| 35 | `projects/sanad/product/tests/unit/env.test.ts` | Created | Added unit tests for defaults, empty strings as missing, `scripted` AI guard, and lazy `getAuthSecret()` | Verifies environment parsing contract |
| 36 | `projects/sanad/product/tests/unit/messages.test.ts` | Created | Added unit tests verifying en/ar file parity, key parity, non-empty values, placeholder parity, and `ErrorCode` coverage | Prevents i18n drift across tasks |
| 37 | `projects/sanad/product/tests/e2e/global-setup.ts` | Created | Added Playwright global setup removing `.data-e2e` | Ensures clean E2E data directory per run |
| 38 | `projects/sanad/product/tests/e2e/smoke.spec.ts` | Created | Added E2E smoke tests for `/` -> `/en`, `/ar` RTL, language toggle, `/fr` 404, and `/api/health` | Verifies core foundation behaviour in Edge |
