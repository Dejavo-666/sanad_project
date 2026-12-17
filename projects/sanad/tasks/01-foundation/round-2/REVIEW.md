# Review: 01-foundation, round 2

## Result in one sentence
All three round 1 changes and the corrected step 11 are done properly and every check passes, but testing the error page for the first time showed that its "Try again" button does nothing after a server fault, so one small fix in two files is still needed.

## Checks I ran
All run in `.wt/sanad-01-foundation/projects/sanad/product` with Node v24.22.3.

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Pass, exit 0, 0 vulnerabilities. `package.json` and the lock file are unchanged since round 1 |
| sharp loads | `node -e "require('sharp')"` | Pass, exit 0 |
| Types, lint, unit tests | `npm run check` | Pass, exit 0, 12 tests in 2 files |
| Build | `npm run build` | Pass, exit 0 |
| Browser tests | `npm run e2e` | Pass, exit 0, 18 of 18 (6 tests in 3 screen sizes) |
| Old test data is deleted | Put a marker file in `.data-e2e` before `npm run e2e` | Pass, the folder was gone afterwards |
| Ignored files | `git check-ignore -v .env .data .data-e2e` | Pass, all ignored |
| No other changes after the checks | `git status --short` in the worktree | Pass, empty |
| Secrets | Read this round's changes | None found |
| Log book against git | Compared `LOGBOOK.md` with commit `63de991` | Match, 8 of 8 files |
| Line heights | Own server, Edge at 375 and 1280 px | Pass, figures below |
| Placeholder function | Ran it against the message parser that next-intl installs, on 21 messages | Pass, no differences |
| Global error page | Own server, with reading of the message files made to fail from outside the project | Both languages shown correctly; **retry button fails, see change 1** |

No check was blocked by the computer. The work was not changed, and the servers I started are stopped.

## Round 1 changes and step 11

| Item | Confirmed |
|---|---|
| 1. Line heights | Yes. Body text measures 1.60 on `/en` and 1.80 on `/ar`; main headings 1.30 and 1.50. The new browser test would fail on the old value of 1.5 |
| 2. Global error page | Yes. The text comes from both `common.json` files, English left to right and Arabic right to left, and it does not depend on `src/i18n/request.ts` |
| 3. Placeholder function | Yes. Plural, select, selectordinal, offset, nested branches, all six Arabic plural forms, dates, numbers and quoted braces give the same names as the real parser |
| Step 11 | Yes. `globalSetup` is gone, and the `webServer` command starts with `node tests/e2e/global-setup.ts && ` |

## Required changes

1. **`src/app/global-error.tsx:10, 13, 36, 57` and `src/app/[locale]/error.tsx:9, 12, 27`: "Try again" does nothing after a server fault.** This was already there in round 1 and I missed it, because I had only read these pages and not triggered them.
   - **What is wrong:** both pages call `reset()`. In the installed Next 16.5.1 (`node_modules/next/dist/client/components/error-boundary.js`), `reset` only clears the error in the browser. It does not ask the server again, so the same failed result is shown again.
   - **What happens:** I made the server fail, opened `/en` and `/ar`, let the server recover, then pressed the button. Result: 0 requests sent, and the page still said "Something went wrong". Reloading the page by hand worked. The plan says "no dead buttons", and later screens that read the database will rely on `error.tsx`.
   - **How to fix:** Next passes a second function, `retry`, to both components. It refreshes from the server and then clears the error. In both files, change the prop type from `reset: () => void` to `retry: () => void`, take `{ error, retry }`, and use `onClick={() => retry()}` on every retry button (one in `error.tsx`, two in `global-error.tsx`).
   - **Evidence:** with `reset` swapped for `retry` in the script sent to the browser, the same test on the global error page sent requests and showed the home page in both languages. I did not trigger `error.tsx` itself; it uses the same Next code and the same `reset()` call.
   - No new automated test is needed, because the app has no page that fails on purpose. I will repeat this test in the next round.

## Suggestions
These do not block approval.

- **`src/app/global-error.tsx`:** the page has no title, which the accessibility check reports as `document-title`. Adding a `<title>` element with both titles from the message files would fix it.
- The browser still asks for `/favicon.ico` and gets a 404. Add an icon when the design is done.

VERDICT: CHANGES REQUIRED
