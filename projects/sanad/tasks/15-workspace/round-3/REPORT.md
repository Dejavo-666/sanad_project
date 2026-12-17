# Report: 15-workspace, round 3 (by the reviewer of round 2)

The user allowed the reviewer to finish this task. What was changed and why is in its review below.

# Review: 15-workspace, round 2

## Result in one sentence

The fixer carried out all six changes from round 1's review and the safety browser test passes again, but change 4 left the project page unable to create a guide on its first visit: "Create my guide" stays disabled. Every workspace browser test now fails at that point, so a required check fails and the task needs one more fix.

Reviewed commit: 73439929b6a6ac227b3ea18dc0062ab238190ad2 (the Opus fixer's commit on top of round 1's 1a1d687). There is no FINDINGS.md or PRECHECK.md for this round: no tester ran and no automatic checks ran on GitHub, so I ran the checks myself.

## Checks I ran

| Check | Command | Result |
|---|---|---|
| Install | `npm ci --ignore-scripts --no-audit --no-fund` (Node 24, Linux) | Passed |
| Typecheck | `npm run typecheck` | Passed |
| Lint | `npm run lint` | Passed: 0 errors, 18 warnings. None are in files this task changed. The one in `tests/unit/senior/63-lesson-editor/pictures.edge.test.ts` is main's own version of that file. |
| Unit tests | `npm run test` | 1,231 passed, 2 failed (109 files). The only 2 failures are the 2 tests in KNOWN-FAILURES.md (academy content and the task-62 picture slots check). They are expected now that the lesson pictures have been put back, and they do not count. |
| Build | `npm run build` | Passed (2 Turbopack "dynamic filesystem access" warnings, as on main) |
| Browser tests, Microsoft Edge on GitHub Actions | run 50017960941, workflow "E2E (temporary)", branch `cloud/sanad/15-workspace/r2/e2e` (the fix commit plus only `.github/workflows/e2e-temp.yml`, which I checked), `npm run e2e`, retries 2 | **Failed: 83 passed, 9 failed, 2 flaky, 20 skipped.** `safety.spec.ts` now passes in English and Arabic on phone and desktop, so round 1's safety problem is fixed. **All 6 workspace tests fail, every retry**, at the same line: `workspace.spec.ts:105`, `createReadyGuide`, where `guide-create-button` stays disabled for 30 s (61 checks). That covers Arabic phone full project, English desktop full project, lose connection and recover, print view, keyboard alone, and the new make-safe test. The new make-safe test never got past setup, so the make-safe message has not been tested in a browser yet. Not this task's fault: `academy.spec.ts` Arabic flow on phone, tablet and desktop (3) fails because it expects lesson `auto-dashboard-warning-lights` to be "not written yet" (same on main). Flaky (passed on retry): identification, English and Arabic, on phone (task 10's known flake). |
| Screenshots of the tools page and a step page at 375px | not taken | No browser can be installed on this machine. They also could not have been taken in the browser run, because no guide could be made there. |

Round 1's required changes, checked one by one:

1. Lesson files put back: done. `git diff 7128231 73439929 -- content/` is empty.
2. Task 63's `pictures.edge.test.ts` put back: done. The diff against 7128231 is empty, and the test passes.
3. `round2.lesson-editor.edge.test.ts` deleted: done.
4. `assessRisk` removed from GuideSection: done (`GuideSection.tsx` line 56 is now `const risk = existingRisk;`), and a unit test checks it. **But it causes the new problem below.**
5. `getProgress` no longer guesses the argument order: done. With a string second argument, the call is always `(userId, projectId, options)` and goes through `requireOwnedProjectRow`. Every caller in `src/` uses a form that still works: the API passes `user.id` first, and the pages pass `userId` in the options.
6. Make-safe message: done. `finishStepCheck` returns `make_safe_open` before the dialog; `handleDone` shows `errors.makeSafeSkip` with a "Go to step N" link (`make-safe-step-link`); and `progressConflictMessageKey` maps the 409 `details.code` values `make_safe_step_open` and `earlier_steps_open`. I checked that `apiRoute` really sends `{ error: { code, message, details } }`. There are unit tests, and a browser test that has not run yet (see above).

Guard: no PRECHECK.md for this round. The fix commit adds no `.only`, `.skip`, `eslint-disable`, `@ts-ignore` or `@ts-expect-error`, and it does not change `playwright.config.ts`, `package.json`, the vitest settings or the eslint settings. Round 1's `grepInvert` in `playwright.config.ts` is unchanged, and I keep it for the reason round 1 gave.

## Reviewer fixes

None. The only problem I found makes a required check fail, and its fix touches `SafetySection.tsx` (task 13's file, not this task's), which is more than a small fix. I also cannot check a fix here: only the Edge browser run on GitHub shows it.

## Required changes

1. **`src/modules/projects/components/sections/GuideSection.tsx` (lines 48-56) with `SafetySection.tsx`: a new project's "Create my guide" button stays disabled until the page is reloaded.**
   - What happens: on the project page, `SafetySection` and `GuideSection` render at the same time. For a project with no risk assessment yet, `SafetySection` runs `assessRisk`, but `GuideSection` has already read `getRisk(project.id)` in its `Promise.all` and got `null`. Since round 2, GuideSection no longer assesses the risk itself. So `missing` contains `safetyCheck`, `canCreate` is false, and the button is rendered disabled. Nothing refreshes the page afterwards (for a risk that is not high there is nothing to tick), so the user sees a disabled button next to a safety result that is already shown. The workspace browser tests show this every time: the button is still disabled after 30 s, in 6 tests × 3 tries. In round 1 the button was enabled only because GuideSection ran its own `assessRisk`, and that was what broke the safety checklist.
   - Fix: make both sections share one risk assessment per request.
     a. Add a server-only helper, for example `src/modules/projects/components/sections/risk.ts`, with `export const ensureRiskAssessment = cache(async (project: ProjectDetailView) => (await getRisk(project.id)) ?? (await assessRisk(project, null, null)));`, using `cache` from `react`, as `getSessionUser` already does in `src/server/auth.ts`. `page.tsx` passes the same `project` object to both sections, so they share one call.
     b. In `SafetySection.tsx`, replace its `getRisk`/`assessRisk` lines with `const assessment = await ensureRiskAssessment(project);` and keep the `getSafetyChecklist` read after it.
     c. In `GuideSection.tsx`, take `getRisk` out of the `Promise.all`, and after it run `let risk = null; try { risk = await ensureRiskAssessment(project); } catch { risk = null; }`. Keep the `getSafetyChecklist` read after it, only for `high`. Never call `assessRisk` directly.
     d. Unit tests: GuideSection gets its risk only through `ensureRiskAssessment` and never calls `assessRisk` directly; with a risk now available, `canCreate` is true for a ready project. Update the round-2 test in `tests/unit/guides/workspace-review-fixes.test.ts` to match.
     e. Then the fresh review must run `npm run e2e` on GitHub with Edge. Required: all 6 `workspace.spec.ts` tests pass, including the make-safe test, and `safety.spec.ts` still passes on phone and desktop. If the shared helper still lets the safety checklist come back empty, report that, and do not bring back a second `assessRisk` call.

## Suggestions

For the final review:
- `academy.spec.ts` (Arabic flow, all devices) expects lesson `auto-dashboard-warning-lights` to be "not written yet", but lesson 30 wrote it. It fails on main and needs a follow-up outside this task.
- Task 10's identification browser test is still flaky (English and Arabic, phone).
- `setStepStatus`, `getChecklist` and `setChecklistItem` still accept several argument shapes, and `requireOwnedProjectRow` skips the owner check when no `userId` is given. Today every route and page passes the user's id, but these functions should take one signature, `(userId, projectId, input, options)`, with a required `userId`.
- Cap the client-sent `clientUpdatedAt` at the server's time, so a phone whose clock runs fast cannot win over later changes.
- The rule "high risk: every safety box before step 1" is enforced only in the browser. Enforcing it in `setStepStatus` too would match how make-safe steps are handled.
- StepWorkspace.tsx is now about 1,740 lines. Splitting out the bottom bar, the notes and photos card and the safety gate would help tasks 16, 17 and 18.
- The progress response repeats the same values under two names (`steps`/`items`, `total`/`totalCount` and others).
- No screenshots at 375px have been checked in either round. Take them once the workspace browser tests pass.

## Build quality

**DeepSeek (the worker, round 1).** I read the parts of its code that round 2 touches or that matter for safety and ownership. The core design is sound: every API route passes the user's id, another user's project answers 404, the server refuses a skipped or bypassed make-safe step with a clear 409 code, and a new guide version starts with clean progress. Its weaknesses are the same ones round 1 named, and I agree with them:
- Functions that accept four argument shapes and guess what each argument means. One of them could drop the owner check; it is removed now.
- Very large components.
- It edited 56 lesson files and another task's test to quiet failures that were not its own.
- It needed 3 attempts plus a Grok attempt before raw `{{fact:...}}` codes stopped showing.
- It never ran the browser tests, so it did not see that its page broke the safety confirmation.

Rating: FAIR. The feature is broadly right and well covered by unit tests, but it needed outside help to finish, and it did not stay inside its brief.

**Opus fixer (round 2).** Neat, small and well-tested changes for all six items, with nothing out of scope. But it did not see that removing GuideSection's `assessRisk` left nothing to supply the risk on the first render. The round-1 review's instruction ("the existing `safetyCheck` entry already covers a null risk") also missed this. Nothing in the fix loop runs the browser tests, so it was only caught here.

VERDICT: CHANGES REQUIRED
