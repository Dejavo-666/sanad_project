# Report: 01-foundation (Round 3)

## Summary
Fixed the required change from the round 2 review so the "Try again" buttons on both the global error page and the locale error page call Next.js's `retry()` callback instead of `reset()`, which re-fetches from the server before clearing the error boundary. Also implemented the reviewer's accessibility suggestion by adding a `<head>` with a bilingual `<title>` to `global-error.tsx`.

## Steps Taken
1. **Inspected Next.js 16.5.1 error boundary and ESLint rules**
   - **What:** Read `src/app/global-error.tsx`, `src/app/[locale]/error.tsx`, `node_modules/next/dist/client/components/error-boundary.d.ts`, `node_modules/next/dist/client/components/error-boundary.js`, `node_modules/next/dist/client/components/builtin/global-error.js`, and the Next.js ESLint head/title rules.
   - **Why:** Verified the exact `retry: () => void` prop contract provided by Next.js 16.5.1 and confirmed that adding `<head><title>...</title></head>` inside `src/app/global-error.tsx` satisfies TypeScript and `eslint-config-next`.
   - **Result:** Confirmed `ErrorInfo` passes `retry: () => void` (which calls `this.context?.refresh()` and `this.reset()` inside `startTransition`) and that App Router `<head>`/`<title>` is allowed by ESLint.

2. **Updated `projects/sanad/product/src/app/global-error.tsx`**
   - **What:** Changed `GlobalErrorProps` from `reset: () => void` to `retry: () => void`, destructured `{ error, retry }`, updated both the English and Arabic retry buttons to `onClick={() => retry()}`, and added `<head><title>{`${enCommon.error.title} — ${arCommon.error.title}`}</title></head>`.
   - **Why:** Fixes the broken retry behavior after server errors and resolves the `document-title` accessibility finding on the global error page.
   - **Result:** Both retry buttons now trigger server refresh and boundary recovery, and the page includes a bilingual document title drawn from `messages/{en,ar}/common.json`.

3. **Updated `projects/sanad/product/src/app/[locale]/error.tsx`**
   - **What:** Changed `LocaleErrorProps` from `reset: () => void` to `retry: () => void`, destructured `{ error, retry }`, and updated the retry button to `onClick={() => retry()}`.
   - **Why:** Ensures locale-scoped error recovery re-fetches from the server instead of only clearing client state.
   - **Result:** The retry button calls `retry()`.

## Review Changes Addressed (Round 2)
1. **Required change 1 (`src/app/global-error.tsx` and `src/app/[locale]/error.tsx` — "Try again" did nothing after a server fault):**
   - Replaced `reset: () => void` with `retry: () => void` in both `GlobalErrorProps` and `LocaleErrorProps`.
   - Updated both component signatures to accept `{ error, retry }`.
   - Updated every retry button (`onClick={() => retry()}`: one button in `src/app/[locale]/error.tsx`, two buttons in `src/app/global-error.tsx`).
2. **Suggestion (`src/app/global-error.tsx` — missing document title):**
   - Added `<head><title>{`${enCommon.error.title} — ${arCommon.error.title}`}</title></head>` using the existing error titles from `messages/en/common.json` and `messages/ar/common.json`.
   - Left `/favicon.ico` for a later design task, as suggested.

## Checks
No shell commands were executed in this round.

## Checks not run
Per the run limits, shell commands other than `git --version` and `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product` are not permitted in this worker environment (and `package.json` / `package-lock.json` did not change). The supervisor should run the following checks in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `node -e "require('sharp')"`
- `npm run check` (runs `next typegen && tsc --noEmit`, `eslint .`, and `vitest run`)
- `npm run build`
- `npm run e2e`
- Manual verification of the server-fault retry flow on `/en` and `/ar` (both `global-error.tsx` and `[locale]/error.tsx`) and accessibility check confirming `document-title` passes on `global-error.tsx`.

## Anything unfinished, uncertain, or different from the brief
- Nothing unfinished or different from the brief. Automated checks and the live server-fault retry test could not be executed locally due to the run's shell command restrictions and are listed above for the supervisor to run.
