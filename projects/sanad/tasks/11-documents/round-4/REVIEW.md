# Review: 11-documents, round 4

## Result in one sentence
Gemini made the required change from round 3: the safe downloader now enforces a hard 60-second total limit even before the response headers arrive, and there are tests for it. It also carried out all seven owner decisions from Approach item 11. Every "Done when" check passes (the browser tests ran on Chromium, not Edge), and I found nothing that needed fixing, so there is no reviewer fix commit.

## Checks I ran
All commands ran in `/home/user/rv-11d/.wt/sanad-11-documents/projects/sanad/product` at commit `800ae1bf67b8d9cfd7a5e87a7ababecbee4c0cd5`, with Node 24 first on PATH, after `npm ci --ignore-scripts` (OK, 0 vulnerabilities).

| Check | Command | Result |
|---|---|---|
| Standard check (typecheck, lint, unit tests) | `npm run check` | **Passed:** typecheck clean, lint 0 errors (10 warnings, all in files from other tasks), vitest 30 files / 200 tests passed. My first run, while other reviews were building on this 4-core machine (load average about 12), had 7–8 tests in unrelated PGlite files fail on vitest's default 5 s test timeout. `npx vitest run --no-file-parallelism` then passed 200/200, and a second `npm run check` at normal load passed 200/200. The busy machine caused those failures, not this task's code. |
| Task unit tests, verbose | `npx vitest run tests/unit/documents --reporter=verbose` | 29/29 passed. These tests prove every "Done when" item: correct page numbers in the 12-page PDF, an exact model code is found, an Arabic question finds the Arabic passage, and user B finds nothing and gets 404. All listed addresses are refused: 127.0.0.1, localhost, [::1], 169.254.169.254, 10.0.0.1, [::ffff:127.0.0.1], a decimal address, and a redirect to a private address. A robots.txt ban is respected and an endless response is cut off. notbosch-home.com and bosch-home.com.example.org are not treated as the manufacturer, while www.bosch-home.com is. A broken PDF fails with `pdf_corrupt`. The new tests cover: abb.de, cafe.de and bad.be allowed while numeric forms are refused; a slow-header local server cut off with `fetch_timeout`; a transport that never answers, for both the document and robots.txt, cut off with `fetch_timeout`; 12 OCR batches of 5 pages; a duplicate upload deleted; failed link and failed upload restarted. |
| Build + browser tests (`npm run e2e` equivalent) | `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers npx playwright test --config <temporary copy of playwright.config.ts without channel: 'msedge' and with launchOptions.executablePath '/opt/pw-browsers/chromium'> --trace off` | **Ran on Chromium, not Edge** (this machine is Linux). The web server's `npm run build` succeeded. 68 passed, 10 skipped, 0 failed. `documents.spec.ts` passed in English and Arabic on phone and desktop. The skipped tests are deliberate skips in the specs (the tablet size for this flow, as in round 3). I deleted the temporary config afterwards; the worktree is clean. |
| URL parser behaviour behind the numeric-host check | `node -e` probe of `new URL(...)` on abb.de, cafe, 0x7f.1, full-width digits, 1.2.3.04, abc.0x10, deadbeef, and a trailing dot | The parser turns numeric forms, including full-width digits, into dotted IPv4, and `isBlockedIp` catches those. Hex-letter names stay names. Mixed names that end in a number are invalid. The narrower check therefore leaves no gap. |

Live Gemini (real OCR, embeddings, translation) could not be tested because there is no key. It is not a "Done when" item.

## Round-3 items
- **Required change 1 (hard total deadline before headers): done.** `fetcher.ts` lines 662–673 add a `setTimeout` timer. When it fires it calls `req.destroy(...)` with `fetch_timeout`. The timer is cleared on the response, on error and on close, and a `settled` guard stops a double result. Lines 883–921 and 981–998 race every transport call against the time left, so the robots.txt fetch is covered too, and so is any custom transport. After the headers arrive, `readBoundedStream` keeps the same deadline. The new test uses a real TCP server that drips header lines every 20 ms. It proves the request stops at about 120 ms, which the old idle timeout could not do.
- **11.1 numeric hosts:** done (`isNumericIpv4Label`, lines 401–447), with a test.
- **11.2 re-adding a failed link or file:** done. The row is reset to pending, a new job starts, and `restarted: true` is returned. The dialog shows "Reading this manual again after an earlier failure" (Arabic text included) and, at the end, the "added and indexed" message, not "already in your library". The jobs dedupe key only matches queued or running jobs, so the restart really gets a new job. The unit test proves both cases succeed on the retry.
- **11.3 `dir="auto"` on passages:** done (`DocumentSearchPanel.tsx` line 161).
- **11.4 stage label in the browser test:** done. The test checks a localized stage label while the job runs and "Ready to search" / "جاهز للبحث" when it finishes.
- **11.5 duplicate upload deleted:** done (`cleanupDuplicateUpload`). It goes through `deleteUpload`, which still refuses uploads in use elsewhere. It never deletes the kept upload. It has a test.
- **11.6 `getPageText` comment:** done.
- **11.7 OCR batches of 5, up to 60 pages:** done, with a test.

Log book check: `LOGBOOK.md` lists exactly the 12 files in this round's `CHANGES.md`. No change is missing. I found no secrets.

## Reviewer fixes
None. I found nothing that needed fixing, so there is no commit and nothing to push.

## Required changes
None.

## Suggestions
- `tests/e2e/documents.spec.ts` line 40: `stageLabelPattern` includes the final label "Ready to search", so the "while running" check can also pass on the finished state. With the scripted AI, the job may finish before the first poll. Checking a reading or indexing label in a unit or component test would prove the in-between stages more firmly.
- `tests/unit/documents/fetcher.test.ts`, the numeric-forms loop: it uses `toThrow()` without checking for `ssrf_blocked`. Matching the error detail would make it stricter.
- The restart and duplicate messages in `AddManualDialog.tsx` have no component or browser test. Only the service result (`restarted`) is tested.
- Outside this task: vitest's default 5 s test timeout is tight for PGlite tests on a busy machine. A higher `testTimeout` in `vitest.config.ts` would avoid failures that have nothing to do with the code. That file belongs to another task.
- Still open from round 3 (owner decisions, not blocking): each OCR batch sends the whole PDF, and the POST body has no `sourceType` for administrators yet.

VERDICT: APPROVED
