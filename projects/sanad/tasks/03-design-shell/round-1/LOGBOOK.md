| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/src/app/globals.css` | Modified | Added missing colour tokens (`--color-on-solid`, `--color-action-hover`, `--color-danger-hover`, `--color-scrim`, `--color-skeleton`) and `dialog::backdrop` rule | Keep all components token-only with WCAG AA contrast and consistent dialog backdrop styling |
| 2 | `projects/sanad/product/src/lib/trust.ts` | Created | Defined `TRUST_LEVELS`, `TrustLevel`, `RISK_LEVELS`, `RiskLevel`, `ConfidenceBand`, `clampConfidence`, and `getConfidenceBand` | Shared trust, safety risk, and confidence types and band logic |
| 3 | `projects/sanad/product/src/config/nav.ts` | Created | Added the 9 nav items in owner order (`enabled: false`, blank lines between objects) and `getNavItems()` | Central navigation config supporting conflict-free parallel task edits |
| 4 | `projects/sanad/product/src/app/icon.svg` | Created | Created petrol `#0B5563` favicon with geometric vector "S" path | Brand favicon with no external font dependency |
| 5 | `projects/sanad/product/messages/en/nav.json` | Created | Added English navigation, skip link, More sheet, and test banner strings | Localized shell copy |
| 6 | `projects/sanad/product/messages/ar/nav.json` | Created | Added Arabic navigation, skip link, More sheet, and test banner strings | Bilingual parity for shell copy |
| 7 | `projects/sanad/product/messages/en/ui.json` | Created | Added English UI control labels, trust/risk/confidence labels, and `/design` showcase sample text | Localized UI components and design showcase |
| 8 | `projects/sanad/product/messages/ar/ui.json` | Created | Added Arabic UI control labels, trust/risk/confidence labels, and `/design` showcase sample text | Bilingual parity for UI components and design showcase |
| 9 | `projects/sanad/product/src/components/ui/button.tsx` | Created | Implemented `Button` with 5 variants, 44px/52px sizes, width-preserving `loading` state, and `aria-busy` | Core button control |
| 10 | `projects/sanad/product/src/components/ui/icon-button.tsx` | Created | Implemented `IconButton` requiring accessible `label` and 44px/52px square targets | Accessible icon-only button |
| 11 | `projects/sanad/product/src/components/ui/link-button.tsx` | Created | Implemented `LinkButton` supporting localized internal links and external anchors | Consistent link styled as button |
| 12 | `projects/sanad/product/src/components/ui/field.tsx` | Created | Implemented `Field` and `FieldContext` linking labels, hints, and errors via `aria-describedby` | Accessible form field wrapper |
| 13 | `projects/sanad/product/src/components/ui/input.tsx` | Created | Implemented `Input` wired to `FieldContext` with token styling and error state | Standard text input control |
| 14 | `projects/sanad/product/src/components/ui/textarea.tsx` | Created | Implemented auto-growing `Textarea` wired to `FieldContext` | Multi-line text input that grows with content |
| 15 | `projects/sanad/product/src/components/ui/select.tsx` | Created | Implemented native `Select` with logical-direction chevron and `FieldContext` integration | Native accessible dropdown control |
| 16 | `projects/sanad/product/src/components/ui/checkbox.tsx` | Created | Implemented `Checkbox` with 44px+ label hit area, optional description, and error state | Touch-friendly checkbox control |
| 17 | `projects/sanad/product/src/components/ui/radio-cards.tsx` | Created | Implemented `RadioCards` fieldset with native radio inputs and responsive card grid | Visual single-choice selector |
| 18 | `projects/sanad/product/src/components/ui/switch.tsx` | Created | Implemented accessible `role="switch"` toggle with 44px+ row height and RTL-safe thumb motion | Touch-friendly boolean switch |
| 19 | `projects/sanad/product/src/components/ui/card.tsx` | Created | Implemented `Card`, `CardHeader`, `CardContent`, and `CardFooter` | Primary surface container |
| 20 | `projects/sanad/product/src/components/ui/section.tsx` | Created | Implemented `Section` with heading, description, and optional action slot | Consistent page section framing |
| 21 | `projects/sanad/product/src/components/ui/page-header.tsx` | Created | Implemented `PageHeader` with eyebrow, heading, description, action, and RTL-flipped back link | Consistent screen header |
| 22 | `projects/sanad/product/src/components/ui/empty-state.tsx` | Created | Implemented `EmptyState` with icon, title, explanatory copy, and action | Clear empty-list state |
| 23 | `projects/sanad/product/src/components/ui/tabs.tsx` | Created | Implemented `Tabs` with ARIA roles and LTR/RTL direction-aware arrow-key navigation | Accessible tabbed panels |
| 24 | `projects/sanad/product/src/components/ui/accordion.tsx` | Created | Implemented `Accordion` using native `<details>` and `<summary>` elements | Native expandable disclosure list |
| 25 | `projects/sanad/product/src/components/ui/dialog.tsx` | Created | Implemented native `<dialog>` `Dialog` with Tab focus trap, Escape closing, and opener focus return | Accessible modal dialog |
| 26 | `projects/sanad/product/src/components/ui/sheet.tsx` | Created | Implemented native `<dialog>` `Sheet` (`bottom` and logical `end` modes) with safe-area padding | Mobile bottom sheet and side drawer |
| 27 | `projects/sanad/product/src/components/ui/confirm-dialog.tsx` | Created | Implemented `ConfirmDialog` built on `Dialog` with confirm/cancel actions and loading guard | Destructive/important action confirmation |
| 28 | `projects/sanad/product/src/components/ui/toast.tsx` | Created | Implemented `Toast`, `ToastProvider`, and `useToast` with live-region announcements and timers | Transient user notifications |
| 29 | `projects/sanad/product/src/components/ui/progress.tsx` | Created | Implemented `Progress` with `role="progressbar"` and smooth clamped bar fill | Determinate progress bar |
| 30 | `projects/sanad/product/src/components/ui/stage-progress.tsx` | Created | Implemented `StageProgress` showing named waiting stage, percentage, and `aria-live="polite"` | Waiting-state indicator for background jobs |
| 31 | `projects/sanad/product/src/components/ui/skeleton.tsx` | Created | Implemented `Skeleton` (`text`, `block`, `circle`) with reduced-motion-safe pulse | Loading placeholder |
| 32 | `projects/sanad/product/src/components/ui/notice.tsx` | Created | Implemented `Notice` (`info`, `success`, `warning`, `danger`) with icon, logical start border, and soft surface | Inline alert and guidance callouts |
| 33 | `projects/sanad/product/src/components/ui/badge.tsx` | Created | Implemented `Badge` with contrast-checked token tones and optional icon | Inline status pill |
| 34 | `projects/sanad/product/src/components/ui/table.tsx` | Created | Implemented `Table` and semantic table parts inside a keyboard-focusable horizontal scroll container | Phone-safe responsive data table |
| 35 | `projects/sanad/product/src/components/ui/trust-badge.tsx` | Created | Implemented `TrustBadge` mapping all 7 `TrustLevel` values to icon + localized label + colour | Communicate source trust clearly |
| 36 | `projects/sanad/product/src/components/ui/risk-badge.tsx` | Created | Implemented `RiskBadge` mapping all 4 `RiskLevel` values to icon + localized label + colour | Communicate safety risk clearly |
| 37 | `projects/sanad/product/src/components/ui/confidence.tsx` | Created | Implemented `Confidence` with 4 score bands, percentage, and independent `confirmed` badge | Display AI identification confidence honestly |
| 38 | `projects/sanad/product/src/components/ui/tech.tsx` | Created | Implemented `Tech` wrapping technical values in `<bdi dir="ltr">` with optional mono font | Keep codes, units, and numbers readable in RTL |
| 39 | `projects/sanad/product/src/components/ui/term.tsx` | Created | Implemented `Term` rendering translated label with original technical term in brackets | Preserve original technical terminology |
| 40 | `projects/sanad/product/src/components/ui/rich-text.tsx` | Created | Implemented `RichText` parsing only paragraphs, `- ` lists, `**bold**`, and `{{...}}` via `renderToken` as React elements | Safe rendering of AI and user text without raw HTML |
| 41 | `projects/sanad/product/src/components/ui/index.ts` | Created | Exported all UI components and their prop types | Single `@/components/ui` entry point |
| 42 | `projects/sanad/product/src/components/shell/LanguageSwitch.tsx` | Created | Implemented query-preserving `LanguageSwitch` wrapped in `<Suspense>` | Switch EN/AR while keeping path and query string |
| 43 | `projects/sanad/product/src/components/shell/TestModeBanner.tsx` | Created | Implemented `TestModeBanner` shown when `AI_PROVIDER === 'scripted'` | Permanent visible indicator for scripted test AI mode |
| 44 | `projects/sanad/product/src/components/shell/SideNav.tsx` | Created | Implemented desktop (`>=1024px`) side menu with `aria-current="page"`, user summary, and language switch | Desktop shell navigation |
| 45 | `projects/sanad/product/src/components/shell/TopBar.tsx` | Created | Implemented phone/tablet (`<1024px`) top bar with brand link and language switch | Mobile top shell chrome |
| 46 | `projects/sanad/product/src/components/shell/MoreSheet.tsx` | Created | Implemented bottom sheet listing overflow nav items with RTL-flipped chevrons | Mobile overflow navigation |
| 47 | `projects/sanad/product/src/components/shell/BottomNav.tsx` | Created | Implemented mobile bottom bar with enabled primary items, conditional More trigger, and safe-area inset | Mobile primary navigation |
| 48 | `projects/sanad/product/src/components/shell/AppShell.tsx` | Created | Implemented `AppShell` combining skip link, `TestModeBanner`, `TopBar`, `SideNav`, `<main>`, and `BottomNav` | Main frame for authenticated app screens |
| 49 | `projects/sanad/product/src/app/[locale]/language-switch.tsx` | Modified | Replaced implementation with re-export of `@/components/shell/LanguageSwitch` | Preserve existing path without deleting file |
| 50 | `projects/sanad/product/src/app/[locale]/page.tsx` | Modified | Switched import to `@/components/shell/LanguageSwitch` | Use new query-preserving language switch on start page |
| 51 | `projects/sanad/product/src/app/[locale]/layout.tsx` | Modified | Wrapped locale children with `ToastProvider` | Enable `useToast` across all routes |
| 52 | `projects/sanad/product/src/app/[locale]/(app)/layout.tsx` | Created | Created app route group layout wrapping children in `AppShell` | Shared shell frame for signed-in routes |
| 53 | `projects/sanad/product/src/app/[locale]/(public)/layout.tsx` | Created | Created public route group layout with skip link, `TestModeBanner`, header, and centered main | Clean frame for sign-in and sign-up routes |
| 54 | `projects/sanad/product/src/app/[locale]/design/design-showcase.tsx` | Created | Built interactive client showcase rendering all UI components in realistic states | Visual and automated E2E verification of design system |
| 55 | `projects/sanad/product/src/app/[locale]/design/page.tsx` | Created | Built `/[locale]/design` route guarded by `NODE_ENV !== 'production' \|\| ALLOW_TEST_AI` inside `AppShell` | Dev/test-only component gallery |
| 56 | `projects/sanad/product/tests/unit/richtext.test.ts` | Created | Added Vitest suite verifying safe plain-text escaping for scripts/HTML/links and supported formatting/tokens | Prove `RichText` safety and formatting behaviour |
| 57 | `projects/sanad/product/tests/e2e/design.spec.ts` | Created | Added Playwright suite testing axe, overflow, 44px buttons, dialog focus trap/Escape, RTL/LTR tabs, `?a=1` switch, and favicon | End-to-end verification across 3 viewports and both locales |
