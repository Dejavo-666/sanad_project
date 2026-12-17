# Review: 03-design-shell, round 2

## Result in one sentence
All three required changes from round 1 are fixed: the language switch now always keeps `?a=1` (24 of 24 repeated runs passed), the RichText sample shows real text with no errors, and the tab panel shows the 3px petrol focus ring. The full standard check and the full e2e suite pass.

## Checks I ran
I ran every command in `.wt/sanad-03-design-shell/projects/sanad/product` (commit `0bc4c6f`) with Node 24.24.0, putting `/tmp/node24/node-v24.24.0-linux-x64/bin` first on PATH.

| Check | Command | Result |
|---|---|---|
| Standard check: install | `npm ci --ignore-scripts` | Passed, 0 vulnerabilities |
| Standard check: types, lint, unit tests | `npm run check` | Passed: 8 test files and 34 tests, including `tests/unit/richtext.test.ts` |
| Standard check: build | `npm run build` | Passed. `/[locale]/design` is dynamic and `/icon.svg` is static |
| `npm run e2e` on all three sizes, both languages | `npx playwright test -c <temporary config>`. The temporary config imported `playwright.config.ts` and changed only the browser: it used the installed **Chromium** (`/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`) instead of the `msedge` channel, which this Linux machine does not have. I deleted the file afterwards, and the worktree is clean. | **42 of 42 passed.** At phone, tablet and desktop, in en and ar: no serious or critical axe violations, no horizontal scroll, every visible button at least 44px high, the dialog keeps focus inside, closes with Escape and returns focus to its opener, and the tabs follow the arrow keys in both directions. The new RichText card checks and the tab panel focus-ring checks also passed, as did the `?a=1` test, the favicon test and the task 01 smoke tests. |
| `?a=1` stability (round 1: 5 of 12 runs failed) | same config, `-g "query string" --repeat-each 8` | **24 of 24 passed** (8 at each size) |
| Early-click race (the cause found in round 1) | My own Playwright script: open `/en/design?a=1` and click the visible "العربية" control as soon as the page starts to load, 5 times at each of 375, 768 and 1280 | The query was never lost. Six clicks landed after hydration and went to `/ar/design?a=1`. The other nine landed on the placeholder before hydration and did nothing; a second click then went to `/ar/design?a=1`. The server HTML contains no link to `/ar...` at all, so no address without the query is ever offered. |
| Server and browser logs for `/design` (required change 2) | `next start` with `AI_PROVIDER=scripted ALLOW_TEST_AI=1`, loaded `/en/design` and `/ar/design` at 375 and 1280, read the server log and the browser console | No `FORMATTING_ERROR` and no errors or warnings in the server log or the browser console. The server HTML contains `&lt;script&gt;alert(1)&lt;/script&gt;` as text. |
| Screenshots at 375 and 1280 of `/en/design` and `/ar/design`, plus close-ups of the RichText card and the focused tab panel | Playwright screenshots against `next start` | Nothing overlaps, no text is cut off and no icon is flipped the wrong way: arrows and chevrons mirror in Arabic, play and check icons do not. The RichText card shows a paragraph, a 3-item list, bold text, the "2.5 Nm" badge and the literal `<script>` text in both languages. The focused tab panel has a visible petrol ring in both directions. At 375 the PageHeader action now sits under the description. The phone table scrolls inside its own box, as the brief asks. |
| Favicon | `curl /icon.svg` and the `<link rel="icon">` in the page | 200 `image/svg+xml`, linked from the page |
| `/design` gate | `next start` without `ALLOW_TEST_AI` or `AI_PROVIDER`, `curl /en/design` and `/ar/design` | 404 on both, while `/en` returns 200 |
| Physical direction classes | `grep -rnE "ml-\|mr-\|pl-\|pr-\|left-\|right-\|text-left\|text-right" src` | No matches |
| RichText safety tests | read `tests/unit/richtext.test.ts`, run in `npm run check` | They check that `<script>`, `<b>`, `<img onerror>` and `<a href>` come out as escaped plain text. Passed. |
| LOGBOOK compared with CHANGES | compared the files in the round-2 diff with the log book rows | The same 7 files in both: `LanguageSwitch.tsx`, `messages/{en,ar}/ui.json`, `design-showcase.tsx`, `tabs.tsx`, `page-header.tsx`, `design.spec.ts`. Nothing is missing. |
| Secrets | searched `src`, `messages` and `tests` for keys | None found |

Round 1's required changes, one by one:
1. **Language switch keeps the query.** Fixed in `src/components/shell/LanguageSwitch.tsx`. Before hydration, both the server render and the Suspense fallback show a `<span>` that is not a link. The `<Link>` is built from the live `useSearchParams()` only on the client, using `useSyncExternalStore`. The `?a=1` e2e test is unchanged. It now waits for the real link because it looks it up by its link role, and that is correct, because the component never offers a link without the query.
2. **RichText sample shows real text.** Fixed. The message uses a `{scriptTag}` placeholder in both languages, and `design-showcase.tsx` line 669 passes the markup as a value. The card renders correctly, and nothing is logged.
3. **Tab panel focus ring is visible.** Fixed. `src/components/ui/tabs.tsx` line 163 is now `mt-4 rounded-control`, so the global `:focus-visible` rule shows a 3px solid ring. The new e2e assertion checks that ring.

## Required changes
None.

## Suggestions
- `LanguageSwitch.tsx`: until hydration finishes (a few hundred ms after load), the switch is a plain `<span>` and a click on it does nothing, so the user has to click again. Without JavaScript there is no working switch at all. This is acceptable for this app. A later improvement could render a real `<a>` on the server whose href is built from the request's search params, passed down from the page.
- `messages/ar/ui.json`, `design.text.richTextSample`: in Arabic, the Latin `<script>alert(1)</script>` sample is reordered by the browser's direction handling and looks scrambled (e.g. `script>alert(1)</script>>`). The text in the page is correct, and the tests check it. Wrapping the value in direction-isolation marks (U+2068 ... U+2069) in the Arabic message, or in the value passed from the showcase, would make the demo read correctly.
- `tabs.tsx`: the panel has no inner padding, so the focus ring sits right against the text. A little inner spacing (for example `p-2` with a token-based gap) would look cleaner. Rendering is not affected.
- Round 1's suggestion still stands: `tests/unit/messages.test.ts` (task 01) could format every message once with next-intl so that ICU errors fail `npm run check`.

VERDICT: APPROVED
