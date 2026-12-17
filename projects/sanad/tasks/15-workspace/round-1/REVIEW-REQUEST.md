REPOSITORY:           https://github.com/dejavo-666/sanad_project
MODEL / EFFORT:       claude-opus-5-5 / high
BRANCH TO START FROM: cloud/sanad/15-workspace/r1/records
BRANCH TO PUSH TO:    cloud/sanad/15-workspace/r1/review
--- instructions for the cloud session ---
You are the supervisor of one task. Nobody is available to answer questions, so never ask any; note problems in the review instead.

1. Read .claude/agents/supervisor.md and follow it as your role.
2. Put the work in its own folder:
   git fetch origin cloud/sanad/15-workspace/r1/work
   git worktree add --detach .wt/sanad-15-workspace FETCH_HEAD
3. Review it:
   BRIEF: projects/sanad/tasks/15-workspace/BRIEF.md
   ROUND: projects/sanad/tasks/15-workspace/round-1
   WORKTREE: .wt/sanad-15-workspace/projects/sanad/product
   WRITE REVIEW TO: projects/sanad/tasks/15-workspace/round-1/REVIEW.md
   Earlier reviews, if any, are in the other round folders of the task.
   If a REVIEW.md for this round already exists, do not read it; write your own in its place.
   SENIOR TESTER (the owner's phase 2 rule): a second model wrote extra tests for this round in projects/sanad/product/tests/unit/senior/15-workspace/ and its report projects/sanad/tasks/15-workspace/round-1/FINDINGS.md. GitHub ran every automatic check, its tests included: the results are in projects/sanad/tasks/15-workspace/round-1/PRECHECK.md. Do not run the checks again unless you change code.
   PRECHECK.md ends with a Guard section: changes that can make the checks prove less (check commands, check settings, deleted tests, new .only/.skip/eslint-disable/@ts-ignore lines). Judge every flag as the Guard step in your role file says.
   KNOWN FAILURES (the owner's decision, 17 December 2026): tests listed in projects/sanad/KNOWN-FAILURES.md fail on main for reasons outside this task and do not count. Checks made before that list existed may still show them as FAILED: if they are the only failures, treat the checks as passed and say so.
   The tester may have run the checks itself and copied results into FINDINGS.md. PRECHECK.md is GitHub's own final run: wherever the two differ, go by PRECHECK.md and say so.
   a) Read FINDINGS.md and PRECHECK.md first. Judge each finding and each failing test: a real problem in the work, or a wrong test or wrong expectation (say which, and why).
   b) The worker has already had up to 3 automatic attempts on GitHub with these failures and findings. If real problems remain: use VERDICT: CHANGES REQUIRED and turn each into one exact, numbered instruction (file, function, input, expected result). The task does not go back to the worker: Opus 5.5 (the fixer) carries out your instructions, and a fresh review checks its fix. For a wrong test, say which test to correct or remove. Do not do a full code review in this case; read only the code you need to judge the findings. Keep it short.
   c) If nothing real remains and the checks passed (or after your own fixes): the final check. Read the code of this task against the brief, as your role file says, without re-running the checks, fix small things yourself, and approve.
4. This is a Linux cloud machine and the project is for Windows. You may install what the checks need here. If a check cannot run here, or only fails because this is Linux, say exactly that and use VERDICT: NOT TESTED as your role file describes. Do not ask the worker to change correct code because of it.
   - Use the runtime version the project asks for (for example "engines" in package.json). Install it here if this machine has another one.
   - Chromium is already installed; do not download browsers. If browser tests are fixed to Microsoft Edge, run the same tests with the installed Chromium through a temporary config file that changes only the browser. Keep that file out of the commit, and say in the review that Chromium was used. That counts as running the check.
   - No .env file or real key was uploaded. Never ask for one. A check that needs a real key is NOT TESTED.
5. If the only problems are small ones that your role file lets you fix, fix them in the worktree, run every check again, then:
   - make ONE commit there, directly on top of commit 1a1d687f5d30646f7a8491fb2d98fe74380a5397, holding only the fix (no test leftovers, no node_modules);
   - push it: git push origin HEAD:refs/heads/cloud/sanad/15-workspace/r1/fix
   - put its full id in the review on a line of its own: Reviewer fix commit: <id>
   If you cannot push it, do not approve: describe the fix as a required change.
6. Commit only projects/sanad/tasks/15-workspace/round-1/REVIEW.md, starting from cloud/sanad/15-workspace/r1/records, and push it to the branch cloud/sanad/15-workspace/r1/review. Do not open a pull request or change any other file or branch.
7. Finish with the verdict and the required changes in a few lines.

--- the owner's requests for this review (17 December 2026, via the main chat) ---
A. The owner asked for this review now, with the Opus fixer (instead of waiting for the OpenCode limit to reset).
B. "Also make the reviewer assess deepseek build quality": add a section "Worker build quality" to REVIEW.md: code quality, how well the work follows the brief, out-of-scope changes, how many attempts it needed and why (RUN.log has the history). Attempts 1-3 were DeepSeek V4.1 Flash; the last code change (commit 5421c6b, the raw-token fix) came from Grok 4.7's unreported attempt 4. End it with a one-line verdict.
C. The worker added picture fields to 56 automotive lesson files and changed tests/unit/senior/63-lesson-editor/pictures.edge.test.ts. Both are outside its brief (lesson pictures are task 65's job). Unless you find a reason in the brief, require that they are put back as on main. The two tests in projects/sanad/KNOWN-FAILURES.md will then fail again; that is expected and does not count.
D. Browser tests (npm run e2e) cannot run on this cloud machine (no browser can be installed). The orchestrator ran them on GitHub with Microsoft Edge (run of the branch cloud/sanad/15-workspace/r1/e2e); their result is in round-1/E2E.md when it is there. Judge them from that file; do not mark the round NOT TESTED for e2e alone if E2E.md shows they ran.
