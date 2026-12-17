# Round 2 Report — 03-design-shell

## Summary
I fixed all three required changes from the round 1 review: eliminated the `LanguageSwitch` query-string race so the link never renders a query-less `href`, replaced the unescaped `<script>` markup inside the `design.text.richTextSample` ICU message with an interpolated `{scriptTag}` placeholder so `/design` renders the RichText sample cleanly with zero `FORMATTING_ERROR` logs, and removed `focus:outline-none` from `Tabs` panels so the global 3px petrol `:focus-visible` ring is visible on keyboard focus. I also applied two small UI polish suggestions from the review (`PageHeader` stacking on small screens and translating the Arabic table sample) and added Playwright assertions for RichText rendering and tab-panel focus rings without altering the `?a=1` language-switch test.

## Review items fixed

### Required change 1 — `LanguageSwitch` query string preservation (`src/components/shell/LanguageSwitch.tsx`)
- **Problem:** The `<Suspense>` fallback rendered a `<Link href={pathname}>` without query parameters, so clicking right after page load (before client hydration finished) caused a normal browser navigation to `/ar/design` and dropped `?a=1`.
- **Fix:** Replaced `LanguageSwitchFallback` with a non-link `LanguageSwitchPlaceholder` (`<span lang={nextLocale} className={...}>` with identical visual sizing and label, but no `href` or link role) and gated the real `<Link>` behind React 19's `useSyncExternalStore` client check (`useIsClient`). Before client hydration completes, no query-less link exists in the DOM; once hydrated, `LanguageSwitchWithQuery` immediately renders `<Link>` with the live `useSearchParams()` query object (while keeping `<Suspense>` so future static routes cannot break `next build`). The `?a=1` Playwright test in `tests/e2e/design.spec.ts` was intentionally left untouched so it continues to exercise clicking right after load.

### Required change 2 — `RichText` sample ICU formatting error (`messages/en/ui.json`, `messages/ar/ui.json`, `src/app/[locale]/design/design-showcase.tsx`)
- **Problem:** `design.text.richTextSample` contained literal `<script>alert(1)</script>`, which `next-intl`'s ICU parser interpreted as an unmatched/unprovided rich-text tag, logging `FORMATTING_ERROR` and rendering the raw key `ui.design.text.richTextSample`.
- **Fix:** Replaced literal `<script>alert(1)</script>` in both `messages/en/ui.json` and `messages/ar/ui.json` with `{scriptTag}` (matching `{token}` in both locales) and passed `scriptTag: '<script>alert(1)</script>'` from `DesignShowcase` when calling `t('design.text.richTextSample', ...)`. Because ICU variable substitution inserts string values verbatim without rich-text parsing, `RichText` receives the full sample text (paragraph, 3-item list, bold text, `{{fact:torque}}` badge, and literal `<script>alert(1)</script>` rendered as plain text) with no formatting errors.

### Required change 3 — Tab panel visible focus ring (`src/components/ui/tabs.tsx`)
- **Problem:** Tab panels had `tabIndex={0}` combined with `focus:outline-none`, suppressing the global 3px petrol `:focus-visible` outline in `src/app/globals.css`.
- **Fix:** Replaced `className="pt-4 focus:outline-none"` with `className="mt-4 rounded-control"` so keyboard users tabbing into the active tab panel see the global 3px petrol `:focus-visible` ring with clean spacing below the tablist border.

## Additional polish from review suggestions
- **`PageHeader` on 375px phones (`src/components/ui/page-header.tsx`):** Updated the title/action container to stack vertically below `sm` (`flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between`, with `min-w-0 sm:flex-1` and `shrink-0 self-start` on the action) so the title and description get full width on phones.
- **Arabic table specification sample (`messages/ar/ui.json`, `src/app/[locale]/design/design-showcase.tsx`):** Translated `design.table.row2Spec` in Arabic to `"28–34 مم، فولاذ مقاوم للصدأ"` and removed the `<Tech>` LTR wrapper on that cell so Arabic words keep natural RTL flow.
- **Regression coverage (`tests/e2e/design.spec.ts`):** Added assertions verifying that the `design-richtext` card renders `<script>alert(1)</script>` as plain text (with 0 `<script>` nodes, 1 `<p>`, 3 `<li>`, 2 `<strong>`, the `2.5 Nm` token badge, and no `richTextSample` key), and that pressing `Tab` from the tab list focuses the active tab panel with a `3px` `solid` focus outline.
- **Not changed:** Left `tests/unit/messages.test.ts` (owned by task 01 and outside this task's file list) unchanged, since shell test execution was disabled in this run and adding new `next-intl` runtime imports without running Vitest could introduce an unverified failure.

## Steps taken
1. Read `.handoff/PROMPT.md` and inspected the round 1 review and all referenced files (`LanguageSwitch.tsx`, `messages/{en,ar}/{ui,nav,common,errors}.json`, `design-showcase.tsx`, `tabs.tsx`, `page-header.tsx`, `design.spec.ts`, `smoke.spec.ts`, `globals.css`, `card.tsx`, `section.tsx`, and other interactive UI components).
2. Updated `src/components/shell/LanguageSwitch.tsx` to render a visually identical non-link placeholder during SSR/Suspense and render the `<Link>` with live `useSearchParams()` once hydrated on the client.
3. Updated `messages/en/ui.json`, `messages/ar/ui.json`, and `src/app/[locale]/design/design-showcase.tsx` to pass `<script>alert(1)</script>` via `{scriptTag}` and translated the Arabic table sample row.
4. Removed `focus:outline-none` from `src/components/ui/tabs.tsx` and updated `src/components/ui/page-header.tsx` to stack the action below the title under `sm`.
5. Updated `tests/e2e/design.spec.ts` with assertions for the rendered `RichText` card and tab-panel focus ring while keeping the `?a=1` test unmodified.
6. Re-read every modified file in full to verify valid JSON, matching message keys and placeholders across English and Arabic, strict TypeScript types, ESLint/React Hooks compliance, and absence of physical direction classes (`ml-|mr-|pl-|pr-|left-|right-|text-left|text-right`).

## Checks
No shell commands were executed in this run due to the run's command restrictions (`LIMITS FOR THIS RUN`).

## Checks not run
The supervisor should run these commands in `projects/sanad/product`:
- `npm ci --ignore-scripts`
- `npm run check` (runs `next typegen && tsc --noEmit`, `eslint .`, and `vitest run`)
- `npm run build`
- `npm run e2e` (verifies all three viewports and both locales, including the new `RichText` card and tab-panel focus-ring assertions)
- `npx playwright test -g "query string" --repeat-each 5` (verifies the `?a=1` language-switch fix is deterministic across repeated runs at all viewport sizes)
- Visual screenshot inspection of `/en/design` and `/ar/design` at 375px and 1280px (and server/browser console logs confirming zero `FORMATTING_ERROR` entries)
- Search for physical direction classes (`ml-|mr-|pl-|pr-|left-|right-|text-left|text-right`) in `src/`

## Unfinished, uncertain, or different from the brief
- None of the build, typecheck, lint, unit, or Playwright commands could be run directly because shell commands were disallowed in this run; all edits were verified statically by reading the modified files and matching types/contracts.
- For `LanguageSwitch`, instead of removing `<Suspense>` (which could break `next build` if a future static route includes the switch) or adding only an `onClick` handler (which does not fire before React hydrates), the component renders a visually identical non-link placeholder until client hydration completes and then mounts the `<Link>` with the full query string. This guarantees the link never points to a query-less URL before or after hydration.
