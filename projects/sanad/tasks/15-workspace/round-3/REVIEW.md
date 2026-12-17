# Review: 15-workspace, round 3

## Result in one sentence

The Opus fixer's second fix makes the project page and the safety section share one risk assessment, so "Create my guide" works on the first visit and the safety checklist still fills in; every workspace and safety browser test now passes in Edge, every other check passes, and the whole task meets its brief, so it is approved.

Reviewed commit: 18126ffc0735766fc9947cde016fa355887f84af (fix 2 of 3, on top of round 2's 73439929). There is no FINDINGS.md or PRECHECK.md for this round (no tester and no automatic checks ran on GitHub), so I ran every check myself.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts --no-audit --no-fund` (Node 24.22.3, Linux) | Passed |
| Typecheck | `npm run typecheck` | Passed |
| Lint | `npm run lint` | Passed: 0 errors, 18 warnings, none in files this task changed (the one in `tests/unit/senior/63-lesson-editor/pictures.edge.test.ts` is main's own file, unchanged). |
| Unit tests | `npm run test` | 1,237 passed, 3 failed (1,240 tests, 109 files). Two failures are the two tests in KNOWN-FAILURES.md (academy content, task-62 picture slots); they do not count. The third, `tests/unit/academy/service.test.ts` "loads academy content idempotently", timed out at 5,000 ms under the full run's load; this task does not touch the academy. Run again alone with `npx vitest run tests/unit/academy/service.test.ts tests/unit/guides`: 71 of 71 passed (5 files). So no failure counts. |
| Build | `npm run build` | Passed (the 2 Turbopack "dynamic filesystem access" warnings, as on main). |
| Browser tests, Microsoft Edge on GitHub Actions | run 50021923340, workflow "E2E (temporary)", branch `cloud/sanad/15-workspace/r2/e2e`; `npx playwright test --retries=2` (`npm run e2e` is `playwright test`) | I confirmed its head a55fa3d is 18126ffc plus one commit that only adds `.github/workflows/e2e-temp.yml`. **Required tests all pass:** all 6 `workspace.spec.ts` tests, first try: Arabic phone full project (375px), English desktop full automotive project, lose the connection and recover, print view has every step, finish a step with the keyboard alone, and finishing a step while the make-safe step is open shows the make-safe message (each with the axe check: no serious or critical violations). `safety.spec.ts` English and Arabic pass on phone and desktop (tablet is skipped by the spec itself, as on main). Totals: 90 passed, 3 failed, 1 flaky, 20 skipped. Not this task's: `academy.spec.ts` Arabic flow fails on phone, tablet and desktop (expects lesson `auto-dashboard-warning-lights` to be unwritten; same on main); `identification.spec.ts` Arabic flow on phone passed on its 2nd retry (task 10's known flake). |
| Screenshots of the tools page and a step page at 375px | not taken | No browser can be installed on this machine. Judged from the code: the step page's bottom bar sits above the 3.5rem app navigation and adds the safe-area inset; the page has 14rem plus safe-area bottom padding, more than the bar at its tallest (52px buttons plus the "not saved yet" and hint lines), so nothing is hidden behind it. Back, "Done, next step" (action colour, fills the row) and Stop are all 52px high; the guide page has a single action-colour "start / continue at step N" button. The Arabic phone browser test runs at 375px and passes. Someone should still look at real screenshots once (see suggestions). |

Guard: no PRECHECK.md for this round, so I checked the task's whole diff against main myself: no new `.only`, `.skip`, `eslint-disable`, `@ts-ignore` or `@ts-expect-error`, and no change to `package.json`, the vitest, eslint or TypeScript settings. The one settings change, `grepInvert` in `playwright.config.ts` (workspace tests tagged per device, as the brief defines them), touches only this task's tests; every other test still runs on all three devices. Kept, as rounds 1 and 2 did. The task's branch still merges cleanly into main (main has not changed the product since the base commit 7128231).

### Earlier required changes, checked one by one

Round 1:
1. 56 lesson files put back: done, no diff against 7128231 under `content/`.
2. Task 63's `pictures.edge.test.ts` put back: done, no diff against 7128231, and it passes.
3. `round2.lesson-editor.edge.test.ts` deleted: done.
4. No `assessRisk` call of GuideSection's own: done. GuideSection.tsx no longer mentions `assessRisk`; a unit test checks the source.
5. `getProgress` no longer guesses its argument order and always checks the owner: done. Every caller passes the user's id (the API first, the pages in options).
6. Make-safe message: done, and now proven in the browser: the new make-safe browser test passes in Edge.

Round 2:
1. One shared risk assessment per request: done as instructed. `src/modules/projects/components/sections/risk.ts` adds `ensureRiskAssessment`, wrapped in React's `cache`, which returns the stored risk or makes one with `assessRisk` once. `page.tsx` passes the same `project` object to SafetySection and GuideSection, so both get the same promise. SafetySection uses it in place of its own `getRisk`/`assessRisk` and still reads the checklist after it; GuideSection takes `getRisk` out of its `Promise.all`, reads the risk through the helper inside `try/catch`, and reads the safety checklist only for a high risk. Five new unit tests (GuideSection uses only the helper; a ready project can create its guide; a high risk still waits for the safety boxes; a failing helper shows the safety check as missing; SafetySection uses the helper) and two for the helper itself. The browser run confirms both halves: "Create my guide" is enabled on the first visit (all 6 workspace tests get past `createReadyGuide`) and the safety checklist still fills in (`safety.spec.ts` passes). The fix touched SafetySection.tsx (task 13's file) only to swap two lines for the helper, as the review asked.

### The whole task against the brief

I read the fix in full and the parts of the rest that carry the brief's rules: the progress and checklist routes and `progress.ts` (ownership, order rules, make-safe, newest change wins, project set to active), the project page's guide section, the step page's bottom bar, the materials table, the stop event route, the upload step link and the migration.
- Order rules and make-safe: finishing a step with open earlier steps needs a confirmation (409 `earlier_steps_open`); a make-safe step can be neither skipped (`make_safe_cannot_be_skipped`) nor passed by finishing a later step (`make_safe_step_open`), whatever the client sends.
- Ownership: every progress, checklist and stop route passes the signed-in user's id, and another user's project answers 404 (unit-tested). Step photos are linked only after the project and every upload are checked as the user's own.
- New guide version: progress is per guide, so a new version starts clean and the old one stays readable (unit-tested).
- Connection loss: the change shows at once, is queued in localStorage with up to 5 retries and marked "not saved yet" (browser-tested); the newest change wins on the server.
- Step page: "Step N of M", warnings first, 18px instructions (22px large), the four slots return `null` naming tasks 16, 17, 18 and 29, wake lock only where it exists, text size switch, read aloud, Stop always in the bottom bar. Events guide_created, step_done and stopped are written and shown in the timeline. `documentsForGuide` uses `getUsableDocuments`, limited to the user's own documents. The `guide-preview` page is gone.

## Reviewer fixes

None.

## Required changes

None.

## Suggestions

For the final review:
- `academy.spec.ts` Arabic flow (phone, tablet, desktop) expects lesson `auto-dashboard-warning-lights` to be "not written yet", but lesson 30 wrote it; it fails on main too and needs its own follow-up.
- Task 10's Arabic identification browser test on phone is still flaky (passed on retry).
- `tests/unit/academy/service.test.ts` "loads academy content idempotently" can time out at 5 s under a full unit run (it passed alone). Give it a longer timeout.
- `setStepStatus`, `getChecklist` and `setChecklistItem` still accept several argument shapes, and `requireOwnedProjectRow` skips the owner check when no `userId` is given. Every caller passes one today; make `userId` required with one signature `(userId, projectId, input, options)`.
- Cap the client-sent `clientUpdatedAt` at the server's time, so a phone whose clock runs fast cannot win over later changes.
- "High risk: every safety box before step 1" is enforced only in the browser; enforce it in `setStepStatus` too, as make-safe is.
- On a 375px phone the materials table has six columns and scrolls sideways, with "I have it" in the last column, off screen. Put the tick first, or show each material as a card on phones.
- `page.tsx` still has `guide: false` in `FILLED_SECTIONS` (as do the other finished sections), so the "Project saved, ask the AI expert" note shows below real sections. Flip the finished sections to true.
- StepWorkspace.tsx (about 1,740 lines) and the guide page (about 900 lines) are hard to maintain; splitting out the bottom bar, notes and photos card and safety gate would help tasks 16, 17 and 18.
- The progress response repeats values under two names (`steps`/`items`, `total`/`totalCount` and others).
- Nobody has looked at real 375px screenshots of the tools page and a step page in both languages; take them from a browser run.

## Worker build quality

- DeepSeek (worker, round 1): FAIR. The workspace is broadly right and well unit-tested, with sound ownership and make-safe rules on the server, but it took 3 attempts plus a Grok attempt to stop raw `{{fact:...}}` codes showing, edited 56 lesson files and another task's test to hide failures that were not its own, and broke the existing safety confirmation because it never ran the browser tests.
- Opus fixer (fixes 1 and 2): fix 1 carried out all six round-1 changes neatly but left "Create my guide" disabled on a first visit (the round-1 instruction also missed this); fix 2 is small, exactly as instructed, well tested, and the Edge browser run proves it, with nothing out of scope.

VERDICT: APPROVED
