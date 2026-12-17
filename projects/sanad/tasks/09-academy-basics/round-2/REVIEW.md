# Review: 09-academy-basics, round 2

## Result in one sentence

The round-1 required change is done properly: progress and quiz completion are now merged inside the database in one statement, a new concurrency test proves it (it fails on the round-1 code and passes now), the merge with the uploads task is clean, and every "Done when" check passes.

## Checks I ran

All checks ran in `.wt/sanad-09-academy-basics/projects/sanad/product` at commit `c7947bce8936000ca7b86bf083b90e5c3460813c`, with Node 24.24.0 on Linux (`engines` is `>=24`, so this matches).

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts` | Passed, 0 vulnerabilities |
| Standard check | `npm run check` | Passed. Typecheck clean. Lint: 0 errors and 7 warnings, all in older accounts files this task did not touch. Vitest: 23 files, 114 tests passed |
| Build | `npm run build` (run by the Playwright `webServer` command before the browser tests) | Passed, and the server started from that build |
| Browser tests, all viewports | `npx playwright test -c <temporary config>`. The config is `playwright.config.ts` with `channel: 'msedge'` removed and `launchOptions.executablePath` set to the installed Chromium 1243. Nothing else changed. I deleted it afterwards | 54 passed, 6 skipped (the existing per-viewport `test.skip` calls in `accounts.spec.ts:208` and `uploads.spec.ts:29,123`). The Arabic academy flow passed on phone, tablet and desktop. **Chromium was used, not Edge** |
| Does the new concurrency test prove the fix? | put the round-1 `service.ts` back for a moment, then ran `npx vitest run tests/unit/academy/service.test.ts -t overlap`, then restored the file | With the round-1 code it fails (`expected [ 3 ] to deeply equal [ 0, 1, 2, 3 ]`). With the round-2 code it passes. So the test really checks the fix. The worktree was clean afterwards |
| Log book against the commit | compared the files that differ from both the round-1 commit `bd59ff6` and main `3e389b2` with `LOGBOOK.md` | All 11 files the worker changed are in the log book. The only other file, `tests/unit/db/migrations.test.ts`, is a one-line merge that git did itself (both branches added a migration name to the list). It is correct |
| Merge with uploads | `git diff 3e389b2 HEAD` for the accounts files and `account-lifecycle.test.ts`; grep for conflict markers | No conflict markers. The accounts module files match main exactly. The lifecycle test keeps the uploads assertions and adds the academy ones |
| Lesson reading | read all 10 English lessons in full. Sampled 4 Arabic ones: `auto-workshop-safety`, `plumb-home-water-flow`, `appl-safe-isolation` and `elec-hazards-and-limits`, plus the changed `q2` line in `agri-drip-irrigation-basics.ar` | No wrong or dangerous statements. No unit values. The electrical lessons stay at understanding, the outside of the panel and unplugging. The round-2 wording changes (power-button check, backflow preventer in q2) are correct in both languages. The Arabic is natural modern standard Arabic, with the original terms in `terms` |

## Round-1 required change: checked

1. Overlapping saves: done. `updateLessonProgress` (`service.ts` about lines 994-1083) now does one `INSERT ... ON CONFLICT DO UPDATE ... RETURNING`:
   - `reached_blocks` is the union of the stored and new arrays, without duplicates;
   - `status` never goes back from `completed`;
   - `completed_at` keeps the first value.

   `submitLessonQuiz` uses the same `CASE`/`COALESCE` and no longer touches `reached_blocks`. The function returns the stored row, so the client gets the merged result. `LessonReader` also merges server answers into its own state, so ticks cannot go backwards. The new unit test covers four parallel block saves, two block saves running at the same time as a passing quiz, and a later save. It checks every block, the `completed` status and the unchanged `completedAt`.

The round-1 suggestions were also done: the quiz seed is checked on the server, the loader checks the category folder (with a test), the e2e test checks the HTML for `answer`/`explanation` keys, and the two lesson wording fixes are in.

## Reviewer fixes

None

## Required changes

None

## Suggestions

- `src/modules/academy/service.ts` about line 1191: now that the seed is checked, a quiz left open in a second tab, or a retry after a lost response, gets a generic "bad request" message. The learner has no hint that reloading the page fixes it. A specific error message (for example "This quiz was already submitted; reload to get a new attempt"), or the `Quiz` component reloading the prompt when it sees `invalid_quiz_seed`, would make this clearer. With a real Postgres pool, two submissions at exactly the same time can still both pass the check. That does no harm.
- `content/academy/lessons/plumbing/plumb-home-water-flow.ar.json` line 69: "أنابيب الصرف الأعراض" should be "أنابيب الصرف الأعرض" ("wider", not "symptoms").
- `content/academy/lessons/electrical/elec-breaker-panel-basics.en.json` line 73: the safety line "Do not press the RCD test button while important computers or medical equipment are running unexpectedly without warning others" reads awkwardly. "Warn others in the household and make sure no important equipment is running before pressing the RCD test button" would be clearer.
- Carried over from round 1, for the orchestrator: task 59 has to extend the loader for the `syllabus/<field>.json` files. Lesson files must now sit in a folder named after their category, which task 21 and task 59 fixtures need to follow.

VERDICT: APPROVED
