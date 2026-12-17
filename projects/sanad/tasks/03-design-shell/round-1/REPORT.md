# Task 03 Report: Shared components and app layout

## Summary
Built the shared Sanad UI component library (`src/components/ui/*` with barrel export `index.ts`), trust/risk/confidence types (`src/lib/trust.ts`), navigation configuration (`src/config/nav.ts`), responsive application shell (`src/components/shell/*`), `(app)` and `(public)` layouts, petrol brand favicon (`src/app/icon.svg`), bilingual message catalogues (`messages/{en,ar}/{ui,nav}.json`), the `/[locale]/design` showcase page, unit tests for `RichText`, and Playwright E2E/accessibility tests for `/design`. Every component uses design-system CSS tokens only (no raw colour classes), logical CSS directions only (zero `ml-|mr-|pl-|pr-|left-|right-|text-left|text-right` classes), minimum 44px touch targets, and WCAG AA contrast pairs.

## Steps carried out

1. **Design tokens, shared trust types, navigation config, favicon, and message catalogues**
   - Added five missing semantic tokens (`--color-on-solid`, `--color-action-hover`, `--color-danger-hover`, `--color-scrim`, `--color-skeleton`) and `dialog::backdrop` styling to `src/app/globals.css` so components never rely on raw Tailwind colour values (and so soft action badges use `--color-action-hover` on `--color-action-soft` for >6.3:1 WCAG AA contrast).
   - Created `src/lib/trust.ts` exporting `TRUST_LEVELS`, `TrustLevel`, `RISK_LEVELS`, `RiskLevel`, `ConfidenceBand`, `clampConfidence`, and `getConfidenceBand`.
   - Created `src/config/nav.ts` with all nine items in the owner's order (`home`, `explore`, `expert`, `projects`, `academy`, `community`, `skills`, `saved`, `profile`), multi-line objects separated by blank lines, all `enabled: false`, `phonePrimary: true` for `home`, `expert`, `projects`, and `academy`, and `getNavItems()`.
   - Created `src/app/icon.svg` as a simple petrol (`#0B5563`) rounded-square favicon with a geometric vector "S" path and no external fonts.
   - Created `messages/en/nav.json`, `messages/ar/nav.json`, `messages/en/ui.json`, and `messages/ar/ui.json` with identical key sets, natural Modern Standard Arabic, non-empty strings, and matching ICU placeholders.

2. **Shared UI component library (`src/components/ui/`)**
   - Implemented each requested component in its own typed file and exported all components and prop types from `src/components/ui/index.ts`:
     - Actions: `Button` (`action`, `primary`, `secondary`, `quiet`, `danger`; `md` 44px and `lg` 52px; `loading` preserves width via `opacity-0` while keeping accessible text and sets `aria-busy`), `IconButton` (required `label`), `LinkButton` (internal localized `Link` and external `<a>`).
     - Forms: `Field` (React context wiring `id`, `aria-describedby` for hint/error, `aria-invalid`, and `required`), `Input`, auto-growing `Textarea`, native `Select`, `Checkbox`, `RadioCards`, and 44px-tall `Switch`.
     - Layout and disclosure: `Card` (with `CardHeader`, `CardContent`, `CardFooter`), `Section`, `PageHeader` (RTL-flipped back arrow), `EmptyState`, direction-aware arrow-key `Tabs`, and native `<details>` `Accordion`.
     - Overlays and notifications: native `<dialog>` `Dialog` and `Sheet` (focus trap on `Tab`/`Shift+Tab`, Escape closes, focus returns to opener), `ConfirmDialog`, and `Toast` + `ToastProvider` + `useToast`.
     - Feedback and data: `Progress`, `StageProgress` (stage text, percentage, `aria-live="polite"`), `Skeleton`, `Notice` (`info`, `success`, `warning`, `danger`), `Badge`, and horizontally scrolling `Table` (keyboard-focusable scroll region on phones).
     - Domain and safe text: `TrustBadge` (7 levels, icon + word + colour), `RiskBadge` (4 levels, icon + word + colour), `Confidence` (0–100 bands: `<50` Unsure, `50–79` Likely, `80–94` Very likely, `>=95` Near certain; separate `confirmed` badge never inferred from the number), `Tech` (`<bdi dir="ltr">`, optional mono), `Term` (translated label with original in brackets), and `RichText` (paragraphs, `- ` lists, `**bold**`, and `{{...}}` `renderToken` rendered strictly as React elements so HTML/scripts/links stay plain text).
   - Used canonical `lucide-react` v1 icon names (`House`, `Ellipsis`, `CircleCheck`, `TriangleAlert`, `CircleAlert`, `OctagonAlert`, `LoaderCircle`, etc.).

3. **App shell and route layouts**
   - Implemented `LanguageSwitch` preserving pathname and all query parameters (wrapped in `<Suspense>` for static build safety), updated `src/app/[locale]/language-switch.tsx` to re-export it, and updated `src/app/[locale]/page.tsx` to import it directly.
   - Implemented `TestModeBanner` showing "Test answers: the AI is not connected" (and Arabic equivalent) whenever `AI_PROVIDER` is `scripted`.
   - Implemented `TopBar`, `BottomNav` (enabled primary items + conditional "More" button opening `MoreSheet`, bottom safe-area inset room), `MoreSheet`, `SideNav` (from `1024px` / `lg` upward with `aria-current="page"`), and `AppShell` (skip link, `TestModeBanner`, optional `user` prop for task 04, bottom safe-area clearance).
   - Wired `ToastProvider` into `src/app/[locale]/layout.tsx` and created `src/app/[locale]/(app)/layout.tsx` and `src/app/[locale]/(public)/layout.tsx`.

4. **Design showcase page and tests**
   - Built `src/app/[locale]/design/page.tsx` (`force-dynamic`, returns 404 when `NODE_ENV === 'production'` and `ALLOW_TEST_AI` is not `1`) and `src/app/[locale]/design/design-showcase.tsx` showcasing `AppShell` and every UI component in realistic states in both English and Arabic.
   - Wrote `tests/unit/richtext.test.ts` verifying `<script>`, HTML tags, Markdown links, and bare URLs render as plain text while paragraphs, `- ` lists, `**bold**`, and `{{...}}` `renderToken` work as expected.
   - Wrote `tests/e2e/design.spec.ts` verifying `/en/design` and `/ar/design` across all viewports for axe serious/critical violations, horizontal overflow, 44px+ button heights, dialog focus trap + Escape + focus restoration, direction-aware arrow-key tabs, `?a=1` preservation on language switching, `TestModeBanner` visibility, and `/icon.svg` favicon loading.

5. **Static audit**
   - Manually audited all created and modified files for TypeScript strictness, React 19 / `eslint-plugin-react-hooks` compliance, logical CSS classes, token-only colours, contrast ratios, ARIA landmarks/roles, and 1-to-1 English/Arabic message key and placeholder parity.

## Checks run
None — shell commands other than `git --version` and `npm install --package-lock-only --ignore-scripts --prefix projects/sanad/product` are disallowed by the run limits.

## Checks not run
Please run these checks in `projects/sanad/product`:
1. `npm ci --ignore-scripts`
2. `npm run check` (runs `next typegen && tsc --noEmit`, `eslint .`, and `vitest run`, including `tests/unit/messages.test.ts` and `tests/unit/richtext.test.ts`)
3. `npm run build`
4. `npm run e2e` (runs `tests/e2e/smoke.spec.ts` and `tests/e2e/design.spec.ts` on phone 375px, tablet 768px, and desktop 1280px in English and Arabic)
5. Logical CSS search across `src/` for `ml-|mr-|pl-|pr-|left-|right-|text-left|text-right`
6. Visual screenshot inspection of `/en/design` and `/ar/design` at 375px and 1280px

## Notes, uncertainties, and decisions
- Added `src/app/[locale]/design/design-showcase.tsx` alongside `src/app/[locale]/design/page.tsx` so the page route stays a Server Component (enforcing the `NODE_ENV` / `ALLOW_TEST_AI` 404 gate on the server and wrapping in the Server Component `AppShell`) while interactive component states live in a Client Component.
- `AppShell` defaults to `getNavItems()` (which currently returns `[]` because all items in `src/config/nav.ts` start as `enabled: false`) and accepts an optional `items` override used by `/[locale]/design` so the full phone bottom bar, "More" sheet, and desktop side nav can be inspected and E2E-tested before feature tasks enable individual routes.
- Because `node_modules` is not present and shell checks could not be executed in this run, TypeScript, ESLint, Next.js build, Vitest, and Playwright results remain to be confirmed by the supervisor.
