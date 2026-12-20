REPOSITORY:           https://github.com/Dejavo-666/sanad_project
MODEL / EFFORT:       claude-opus-5-5 / high
BRANCH TO START FROM: cloud/sanad/22-skills/r2/records
BRANCH TO PUSH TO:    cloud/sanad/22-skills/r2/review
--- instructions for the cloud session ---
You are the supervisor of one task. Nobody is available to answer questions, so never ask any; note problems in the review instead.

1. Read .claude/agents/supervisor.md and follow it as your role.
2. Put the work in its own folder:
   git fetch origin cloud/sanad/22-skills/r2/work
   git worktree add --detach .wt/sanad-22-skills FETCH_HEAD
3. Review it:
   BRIEF: projects/sanad/tasks/22-skills/BRIEF.md
   ROUND: projects/sanad/tasks/22-skills/round-2
   WORKTREE: .wt/sanad-22-skills/projects/sanad/product
   WRITE REVIEW TO: projects/sanad/tasks/22-skills/round-2/REVIEW.md
   Earlier reviews, if any, are in the other round folders of the task.
   If a REVIEW.md for this round already exists, do not read it; write your own in its place.
   MISTAKES TO AVOID (the owner's rule, 17 December 2026): read projects/sanad/MISTAKES-TO-AVOID.md and check the work for each mistake there. If you find a mistake that another task could repeat and the list does not have it, end REVIEW.md (before the VERDICT line) with a section "## New mistakes to avoid" holding one short "- " line per mistake: what went wrong and what to do instead. They are added to the list automatically.
   CONTENT QUALITY (the owner's rule, 18 December 2026): do step 5 of your role file on every review. Read the user-facing content (guides, examples, lessons, quizzes, English and Arabic wording, safety wording, links) for accuracy, clarity, realism and a faithful, natural Arabic translation, and improve it where needed as part of your fixes or instructions, not only the code.
   COST LOG (the owner's rule, 17 December 2026): just before the VERDICT line, write one line "Run usage: model=<your model id> tokens_in=<input tokens, cached included> tokens_out=<output tokens> paid_by=\"<Claude plan, Duet credit or API>\" minutes=<minutes this review took> started=\"<YYYY-MM-DD HH:MM> UTC\"" (started = when this review began, in UTC; it measures how long the round waited for its review), with the best numbers your session shows (write ~ before an estimate). scripts/costs.py puts it in COSTS.csv.
   SENIOR TESTER (the owner's phase 2 rule): a second model wrote extra tests for this round in projects/sanad/product/tests/unit/senior/22-skills/ and its report projects/sanad/tasks/22-skills/round-2/FINDINGS.md. GitHub ran every automatic check, its tests included: the results are in projects/sanad/tasks/22-skills/round-2/PRECHECK.md. Do not run the checks again unless you change code.
   PRECHECK.md ends with a "Guard" section: changes that can make the checks prove less (check commands, check settings, deleted tests, new .only/.skip/eslint-disable/@ts-ignore lines). Judge every flag as the Guard step in your role file says.
   MISTAKES CHECK AND HABITS (the owner's rule, 18 December 2026): projects/sanad/tasks/22-skills/round-2/MISTAKES-CHECK.md is the worker's answer to every mistake to avoid, and projects/sanad/tasks/22-skills/round-2/GATE.md (if present) says it never passed the gate. PRECHECK.md has a "habit checks" line (file size, empty error handlers, browser-test reloads and waits, outside links). Judge both as the "Mistakes check and habits" step in your role file says.
   KNOWN FAILURES (the owner's decision, 17 December 2026): tests listed in projects/sanad/KNOWN-FAILURES.md fail on main for reasons outside this task and do not count. Checks made before that list existed may still show them as FAILED: if they are the only failures, treat the checks as passed and say so.
   The tester may have run the checks itself and copied results into FINDINGS.md. PRECHECK.md is GitHub's own final run: wherever the two differ, go by PRECHECK.md and say so.
   a) Read FINDINGS.md and PRECHECK.md first. Judge each finding and each failing test: a real problem in the work, or a wrong test or wrong expectation (say which, and why).
   b) The worker has already had up to 3 automatic attempts on GitHub with these failures and findings. If real problems remain: use VERDICT: CHANGES REQUIRED and turn each into one exact, numbered instruction (file, function, input, expected result). The task does not go back to the worker: Opus 5.5 (the fixer) carries out your instructions, and a fresh review checks its fix. For a wrong test, say which test to correct or remove. Do not do a full code review in this case; read only the code you need to judge the findings. Keep it short.
   c) If nothing real remains and the checks passed (or after your own fixes): the final check. Read the code of this task against the brief, as your role file says, without re-running the checks, fix small things yourself, and approve.
4. This is a Linux cloud machine and the project is for Windows. You may install what the checks need here. If a check cannot run here, or only fails because this is Linux, say exactly that and use VERDICT: NOT TESTED as your role file describes. Do not ask the worker to change correct code because of it.
   - Use the runtime version the project asks for (for example "engines" in package.json). Install it here if this machine has another one.
   - Chromium is already installed; do not download browsers. If browser tests are fixed to Microsoft Edge, run the same tests with the installed Chromium through a temporary config file that changes only the browser. Keep that file out of the commit, and say in the review that Chromium was used. That counts as running the check.
   - No .env file or real key was uploaded. Never ask for one. A check that needs a real key is NOT TESTED.
5. This round was written by the reviewer of the round before, so check it as strictly as a worker's round; an earlier approval counts for nothing. You may make only small fixes, within the limits under "Small fixes" in your role file. List anything larger under "Suggestions" with the heading "For the final review", and approve. Only a serious problem larger than a small fix (security, personal data, a safety rule, lost data) is a required change: then use CHANGES REQUIRED with exact, numbered instructions; Opus 5.5 (the fixer) carries them out and a fresh review checks that fix. If you fix small problems, run every check again, then:
   - make ONE commit there, directly on top of commit b01b2ae361bd0b338a30b3363e196c2ec2062fa8, holding only the fix (no test leftovers, no node_modules);
   - push it: git push origin HEAD:refs/heads/cloud/sanad/22-skills/r2/fix
   - put its full id in the review on a line of its own: Reviewer fix commit: <id>
   If you cannot push it, do not approve: describe the fix as a required change.
6. Commit only projects/sanad/tasks/22-skills/round-2/REVIEW.md, starting from cloud/sanad/22-skills/r2/records, and push it to the branch cloud/sanad/22-skills/r2/review. Do not open a pull request or change any other file or branch.
7. Finish with the verdict and the required changes in a few lines.
