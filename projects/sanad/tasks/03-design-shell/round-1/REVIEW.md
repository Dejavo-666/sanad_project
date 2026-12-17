# Review: 03-design-shell, round 1

## Result in one sentence
The component library, shell, nav config, favicon and tests are well built and the type, lint, unit and build checks pass, but the language switch loses `?a=1` when clicked soon after the page loads (the e2e test for it failed 5 times in 12 runs), the `/design` page shows a raw message key instead of the RichText sample, and the tab panel has no visible focus ring.

## Checks I ran
All commands were run in `.wt/sanad-03-design-shell/projects/sanad/product` with Node 24.24.0 (`/tmp/node24/.../bin` first on PATH).

| Check | Command | Result |
|---|---|---|
| Standard check: install | `npm ci --ignore-scripts` | Passed |
| Standard check: types, lint, unit tests | `npm run check` | Passed (8 files, 34 tests, including `richtext.test.ts`) |
| Standard check: build | `npm run build` | Passed |
| e2e, all three sizes, both languages | `npx playwright test -c <temporary config>`. The config file was the same as `playwright.config.ts` except that it used the installed Chromium (`/opt/pw-browsers/chromium-1243/.../chrome`) instead of the `msedge` channel. I deleted the file afterwards. | 40 passed, 2 failed: `language switch preserves query string ?a=1` on phone and tablet. axe (serious or critical), no horizontal scroll, dialog focus trap, Escape and focus return, tabs in both directions, 44px buttons and favicon all passed at all three sizes. |
| Repeat of the `?a=1` test | same config, `-g "query string" --repeat-each 4` | 5 of 12 runs failed, at every size |
| Cause of the `?a=1` failure | Playwright script that clicks the switch right after load, 5 times at each of 375, 768 and 1280 | The query was lost in about half the clicks. When it was lost, the click was a normal browser navigation to `/ar/design`, which is the href of the Suspense fallback. Clicks made after waiting 1.5 s always kept `?a=1`. |
| Screenshots at 375 and 1280, `/en/design` and `/ar/design` (plus the More sheet and the dialog in Arabic at 375) | Playwright screenshots against `next start` | Nothing overlaps, no text is cut off and no icon is flipped the wrong way. Arrows and chevrons are mirrored in Arabic; play and check icons are not. Problem: the "Safe RichText rendering" card shows the text `ui.design.text.richTextSample` in both languages. |
| Server and browser logs for `/design` | read the log output | A `FORMATTING_ERROR` for `design.text.richTextSample` appears on every request, on the server and in the browser console |
| Favicon | `curl /icon.svg`, plus the `<link rel="icon">` in the page | 200 `image/svg+xml`, linked from the page; petrol "S" path with no font |
| `/design` gate | `next start` without `ALLOW_TEST_AI`, then `curl /en/design` | 404, as the brief requires |
| Physical direction classes | `grep -rnE "ml-\|mr-\|pl-\|pr-\|left-\|right-\|text-left\|text-right" src` | No matches |
| LOGBOOK compared with CHANGES | compared the two file lists | The same 57 files in both |

## Required changes
1. **`src/components/shell/LanguageSwitch.tsx`, lines 62-90 (the `Suspense` fallback).** The fallback link is built from `pathname` alone. The server sends it first, and React swaps in the real link (with the query) a few hundred milliseconds after the page has loaded. A click in that window goes to `/ar/design` and the query is lost.
   - Effect: this breaks the brief's requirement that the switch "keeps the path and everything after `?`". The `?a=1` e2e test fails about 40% of the time, so `npm run e2e` does not reliably pass. This is a timing problem in Chromium itself, so Edge has it too. It is not caused by Linux.
   - Fix: make sure the link never points to an address without the query. Either drop the Suspense split (every page that uses the switch is rendered dynamically), or have the fallback add `window.location.search` when it is clicked. Then run the `?a=1` test several times (for example with `--repeat-each 5`) to show it is stable.
2. **`messages/en/ui.json` line 202 and `messages/ar/ui.json` line 202 (`design.text.richTextSample`), used in `src/app/[locale]/design/design-showcase.tsx` line 667.**
   - What is wrong: next-intl reads `<script>…</script>` in the message as an ICU rich-text tag. `t()` therefore fails with `FORMATTING_ERROR` and returns the key instead.
   - Effect: `/design` never shows `RichText` with real text (the brief requires every component in all its states), and every visit logs an error on the server and in the browser.
   - Fix: escape the markup with ICU quoting (for example `'<script>'alert(1)'</script>'`), use `t.raw()`, or keep this sample text in the showcase code. Then confirm that the card shows paragraphs, a list, bold text, the token badge and the plain `<script>` text, and that nothing is logged.
3. **`src/components/ui/tabs.tsx` line 163.**
   - What is wrong: every tab panel has `tabIndex={0}` together with `focus:outline-none`. That utility overrides the global 3px petrol `:focus-visible` ring in `globals.css`.
   - Effect: keyboard users reach an invisible stop after the tab list. This breaks the plan's rule "Visible focus ring 3px petrol" and WCAG 2.4.7.
   - Fix: remove `focus:outline-none` from the panel (or replace it with a visible focus style).

## Suggestions
- `tests/unit/messages.test.ts` (task 01) could format every message once with next-intl, so that ICU errors like the one in item 2 fail `npm run check` instead of only showing up at run time.
- `PageHeader` on a 375px phone: the action button sits beside the title, which squeezes the title and description into a narrow column of 4-5 lines. Placing the action under the title below the `sm` breakpoint would read better.
- In the Arabic table sample, the specification column is still English ("28–34 mm stainless"). This is harmless sample text, but a translated value would make a better demo.
- In the e2e test for `?a=1`, waiting for hydration before clicking would hide this race, so please fix the component rather than the test.
- `TestModeBanner` shows whenever `AI_PROVIDER=scripted`, even if `ALLOW_TEST_AI` is missing. That is fine, because `env.ts` already refuses that combination.

VERDICT: CHANGES REQUIRED
