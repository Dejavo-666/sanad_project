# Review: 08-ai-expert, round 5

## Result in one sentence

The worker resolved the one merge conflict in `tests/unit/accounts/account-lifecycle.test.ts` correctly: both task 08's and task 11's test data and assertions are kept, nothing else differs from a clean git merge, there are no conflict markers anywhere, and every check passed when I ran it.

## Checks I ran

All commands ran in `.wt/sanad-08-ai-expert/projects/sanad/product` at merge commit a248becd02a849561f342927d75de6762c213466 (parents 7c62913 = approved round 4, 5e76b12 = main with task 11). Node 24.24.0 was first on PATH, and I ran `npm ci --ignore-scripts` first. The browser tests ran in **Chromium** (`/opt/pw-browsers/chromium`), not Microsoft Edge. I used a temporary copy of `playwright.config.ts` with only `channel: 'msedge',` removed and `launchOptions: { executablePath: '/opt/pw-browsers/chromium' },` added under `use:`, with `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` and `--trace off`. I deleted the copy afterwards. The `npm run e2e` web server runs `npm run build`, so that also checked the production build.

| Check | Command | Result |
|---|---|---|
| Merge matches a clean git merge except for the conflict | `git merge-tree --write-tree 7c62913 5e76b12`, then `git diff <that tree> a248bec` | Only `tests/unit/accounts/account-lifecycle.test.ts` differs. It is the only file git could not merge (`nav.ts` merged on its own and now has both the `expert` and `saved` lines turned on). |
| Conflict resolution keeps both tasks | `git diff 5e76b12 a248bec -- <test file>` and `git diff 7c62913 a248bec -- <test file>` | Task 08's additions are all present: the expert imports, `bundle.data.expert` export check, the conversation, message, expert and voice rate-limit rows, cached speech file and manifest, the two speech-file deletion checks, and the three leaked-key checks. Task 11's additions are all present: `storedDocKey` and its file, the `documents`, `documentPages` and `documentChunks` rows, and the document-file deletion check. Nothing was dropped and nothing was duplicated. |
| No conflict markers | `git grep -nE '^(<<<<<<<\|>>>>>>>)( \|$)\|^=======$' HEAD` | None anywhere in the repository. |
| Both modules registered for export and deletion | read `src/modules/accounts/export-registry.ts` | Both `expert` and `documents` are listed and loaded. |
| Standard check | `npm run check` | Passed. Typecheck clean. Lint: 0 errors, 10 warnings (the same `window.location.assign` and unused-name warnings as in round 4). 34 test files, 344 tests passed. |
| Merged test file and the related tests alone | `npx vitest run tests/unit/accounts/account-lifecycle.test.ts tests/unit/claims tests/unit/expert tests/unit/documents` | Passed: 8 files, 178 tests. |
| Browser tests, both languages | `npx playwright test -c <temp chromium config> --trace off` | Passed: 72 passed, 12 skipped, 0 failed. The English and Arabic expert flows (ask with a photo, reload during the wait, receive the answer, make a project) and task 11's documents flows passed on phone and desktop. The skipped runs are the deliberate tablet skips (`test.skip`) in the spec files, now including task 11's documents spec. |
| `scanClaims` corpus and the other "Tests prove" items | part of `npm run check` (`tests/unit/claims/*`, `tests/unit/expert/*`) | Passed. The task code did not change since round 4. |
| Log book against CHANGES.md | read both, plus the merge diffs above | The only file the worker changed this round is the test file, and it is in LOGBOOK.md. The other files in CHANGES.md are from earlier rounds. |
| Earlier review (round 4) | read it | It had no required changes. |
| Secrets | grep for key-like strings in `src` and `tests` | Nothing new. Only the existing redaction pattern in `src/server/log.ts` and the fake key in an existing test. No `.env` file. |
| Worktree left clean | `git status --short` | Clean after the checks and after I deleted the temporary config. |
| Live Gemini check (Arabic photo question) | not run | Not applicable. The brief runs it only if `.env` has a key, and there is no key. |

## Reviewer fixes

None.

## Required changes

None.

## Suggestions

- The round-4 suggestions still apply for the final review: some unit-less temperatures (for example "should never exceed 60", "يجب الا تتجاوز ٣٠") are not caught; the per-conversation lock works in one process only; `safety.message`, `askFor` and `identified.basis` are not scanned. None of these is required by the brief.
- When the owner adds a key to `.env`, run the live Arabic photo check from the brief (at most $0.10).

VERDICT: APPROVED
