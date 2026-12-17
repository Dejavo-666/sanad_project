# Shared components and app layout

Depends on: 01-foundation

## Goal
The building blocks and frame for every screen: consistent, right in both directions, and usable by someone with little technical knowledge.

## Files
`src/components/ui/*.tsx`, `src/components/shell/{AppShell,TopBar,BottomNav,SideNav,MoreSheet,LanguageSwitch,TestModeBanner}.tsx`, `src/config/nav.ts`, `src/app/[locale]/(app)/layout.tsx`, `src/app/[locale]/(public)/layout.tsx`, `src/app/[locale]/design/page.tsx`, `src/app/icon.svg`, `messages/{en,ar}/{ui,nav}.json`, `tests/e2e/design.spec.ts`, `tests/unit/richtext.test.ts`. Do not touch `package.json`, `globals.css` (except to add a missing token) or the database.

## Approach
1. Follow "Design system" in the plan. Use only token classes; no raw colour values in components.
2. Components, each in its own file with typed props and an `index.ts` that exports all:
   - `Button` (variants `action`, `primary`, `secondary`, `quiet`, `danger`; sizes `md` 44px and `lg` 52px; `loading` keeps the width and sets `aria-busy`), `IconButton` (label required), `LinkButton`.
   - `Field` (label, hint, error connected with `aria-describedby`), `Input`, `Textarea` (grows), `Select` (native), `Checkbox`, `RadioCards`, `Switch`.
   - `Card`, `Section` (title, optional action), `PageHeader`, `EmptyState` (icon, title, text, action), `Tabs` (arrow keys, direction-aware), `Accordion` (native `details`), `Dialog` and `Sheet` (native `dialog` element, focus returns to the opener, Escape closes), `ConfirmDialog`, `Toast` with `useToast`, `Progress`, `StageProgress` (stage text and percentage, `aria-live="polite"`), `Skeleton`, `Notice` (info, success, warning, danger), `Badge`, `Table` (scrolls inside its own box on phones).
   - `TrustBadge` (`TrustLevel`), `RiskBadge` (`RiskLevel`), `Confidence` (0-100: below 50 "Unsure", 50-79 "Likely", 80-94 "Very likely", 95 and above "Near certain"; shows word and number; a confirmed item is shown by a separate `confirmed` property, never from the number). Put the two union types in `src/lib/trust.ts`.
   - `Tech`: `<bdi dir="ltr">`, optional mono font. `Term`: translated term with its original name in brackets.
   - `RichText`: plain text to paragraphs, `- ` lists and `**bold**` only, built as React elements. Everything else shows as typed. Accepts a `renderToken` function for `{{...}}` markers.
3. `nav.ts`: nine items in the owner's order: home, explore, expert, projects, academy, community, skills, saved, profile. Each is a multi-line object with a blank line between objects (so parallel edits merge) and fields `key`, `href`, `icon`, `enabled: false`, `phonePrimary`. Home, expert, projects and academy are phone primary. `getNavItems()` returns the enabled ones.
4. `AppShell`: phone top bar (brand, language) and bottom bar with enabled primary items and "More" (a sheet with the rest; hidden if there is nothing else); from 1024px a side menu. The active item is marked with `aria-current`. Skip link to the main content. Room for the phone's bottom safe area. The shell takes `user` as an optional property; task 04 supplies it.
5. `TestModeBanner`: thin permanent bar, "Test answers: the AI is not connected", shown when `AI_PROVIDER` is `scripted`.
6. Arrows and chevrons use `rtl:-scale-x-100`. Symbols such as play or a check mark do not flip.
7. `/[locale]/design` shows every component in all its states with realistic sample text. It is available only when `NODE_ENV` is not `production` or `ALLOW_TEST_AI=1`; otherwise 404.
8. `LanguageSwitch` replaces the small one from task 01 (`src/app/[locale]/language-switch.tsx`; you cannot delete files, so make that file re-export yours and use yours on the start page). It keeps the path and everything after `?`.
9. `src/app/icon.svg`: a simple favicon in petrol with the first letter of the brand, no outside font.

## Interfaces
Provides everything in `@/components/ui`, `AppShell`, `getNavItems`, `TrustLevel` and `RiskLevel` in `src/lib/trust.ts`. Others switch on one line each in `nav.ts`.

## Done when
- The standard check passes.
- `npm run e2e` passes on all three sizes and in both languages for `/design`: no axe violations of level serious or critical; no horizontal page scrolling; dialog traps focus, closes with Escape and returns focus; tabs work with the arrow keys in both directions; every button is at least 44px high.
- The supervisor looks at screenshots of `/en/design` and `/ar/design` at 375 and 1280 and finds no overlap, cut text or wrongly flipped icon.
- The language switch keeps `?a=1` in the address, and the favicon loads.
- `RichText` tests prove that `<script>`, HTML tags and links come out as plain text.
- A search for `ml-|mr-|pl-|pr-|left-|right-|text-left|text-right` class names in `src/` finds none.

## Out of scope
Feature screens, real user data, sign-in.
