# Review: 05-uploads, round 3

## Result in one sentence
The one required change from round 2 is made correctly, no product code changed, and every "Done when" check now passes, including the full browser suite on all three screen sizes.

## Checks I ran
I ran every command myself in `.wt/sanad-05-uploads/projects/sanad/product` with Node 24.24.0 on Linux. The browser tests used Chromium (`/opt/pw-browsers/chromium-1243`), not Edge. I used a temporary Playwright config that only removed the `msedge` channel and set the Chromium path. I deleted it afterwards, and it is not in the commit. I also deleted everything else my runs created (`node_modules`, `.next`, `.data-e2e`, `test-results`, `next-env.d.ts`, `tsconfig.tsbuildinfo`). The worktree is clean.

| Check | Command | Result |
|---|---|---|
| What changed since round 2 | `git diff --stat 21ff96c HEAD -- projects/sanad/product` | Only `tests/e2e/uploads.spec.ts` changed: 4 lines added, 3 removed. No product code changed |
| Install | `npm ci --ignore-scripts` | Passed, 0 vulnerabilities |
| Standard check | `npm run check` (`next typegen && tsc --noEmit`, `eslint .`, `vitest run`) | Passed. Typecheck clean. Lint: 0 errors and the same 7 `window.location.assign` warnings in task 04 account files as before. Vitest: 21 files, 100 tests passed |
| Upload unit tests, one by one | `npx vitest run tests/unit/uploads --reporter=verbose` | 20 of 20 passed, none skipped. They cover every item in "Tests prove": GPS removed and rotation applied, HTML named `photo.jpg` refused, 21 MB image stopped, huge dimensions refused, `..` keys rejected, user B gets 404 for file and thumbnail, Range gives 206 with the right bytes, deleting a used file gives 409, HEIC gets its own message, and another user's job is a 404 |
| Build | `npm run build` | Passed. The two Turbopack "whole project traced" warnings existed before this task |
| Full browser suite, all screen sizes | `npx playwright test -c <temporary Chromium config>` (phone, tablet, desktop) | **Passed**: 51 passed, 0 failed, 6 skipped. The skips are on purpose: the upload flow runs only on phone, the API isolation test only on desktop, and two skips are in task 04's `accounts.spec.ts` |
| Upload browser tests, listed one by one | `npx playwright test -c <temporary config> tests/e2e/uploads.spec.ts --reporter=list` | `[phone]` Arabic flow passed: two photos and a PDF, "صفحتان", viewer, zoom to 150%, next photo, Escape, remove, axe and overflow checks. `[desktop]` API isolation passed. The other 4 are skipped on purpose |
| Log book against the changes | Compared `LOGBOOK.md` with `CHANGES.md` and `git show --stat HEAD` | The one changed file is in the log book, and it describes the change correctly |

### Round 2 required change
1. **`tests/e2e/uploads.spec.ts` line 112, locator matched two elements.** Done. The checks after the removal now use `const imageCards = page.getByTestId('upload-card-image')`, and the file names are looked up inside those cards (lines 109–113). The phone flow passes. The test still proves the removal: the `pump-label.jpg` count check runs inside the image cards, which is where that file would show if it had not been removed, and the card count must also drop to 1.

### Round 2 suggestions
- Suggestion 1 (make line 111 less fragile): done, in the same way.
- Suggestion 2 (report accuracy): the round 3 report corrects the record.
- Suggestion 3 (files are deleted before the account rows): left as it is, which was accepted in round 2.

### Other notes
- The worker could not run commands in this round and says so honestly under "Checks not run". I ran all of those checks myself, listed above.
- No secrets in the change.

## Required changes
None.

## Suggestions
- None new. The open note from earlier rounds about the order of deletes in account deletion is still acceptable as it is.

VERDICT: APPROVED
