REPOSITORY:           https://github.com/Dejavo-666/sanad_project
MODEL / EFFORT:       claude-opus-5-5 / high
BRANCH TO START FROM: cloud/sanad/64-lesson-pictures/r3/records
BRANCH TO PUSH TO:    cloud/sanad/64-lesson-pictures/r3/review
--- instructions for the cloud session ---
You are the supervisor of one task. Nobody is available to answer questions, so never ask any; note problems in the review instead.

1. Read .claude/agents/supervisor.md and follow it as your role.
2. Put the work in its own folder:
   git fetch origin cloud/sanad/64-lesson-pictures/r3/work
   git worktree add --detach .wt/sanad-64-lesson-pictures FETCH_HEAD
3. Review it:
   BRIEF: projects/sanad/tasks/64-lesson-pictures/BRIEF.md
   ROUND: projects/sanad/tasks/64-lesson-pictures/round-3
   WORKTREE: .wt/sanad-64-lesson-pictures/projects/sanad/product
   WRITE REVIEW TO: projects/sanad/tasks/64-lesson-pictures/round-3/REVIEW.md
   Earlier reviews, if any, are in the other round folders of the task.
   If a REVIEW.md for this round already exists, do not read it; write your own in its place.
   MISTAKES TO AVOID (the owner's rule, 17 December 2026): read projects/sanad/MISTAKES-TO-AVOID.md and check the work for each mistake there. If you find a mistake that another task could repeat and the list does not have it, end REVIEW.md (before the VERDICT line) with a section "## New mistakes to avoid" holding one short "- " line per mistake: what went wrong and what to do instead. They are added to the list automatically.
   CONTENT QUALITY (the owner's rule, 18 December 2026): do step 5 of your role file on every review. Read the user-facing content (guides, examples, lessons, quizzes, English and Arabic wording, safety wording, links) for accuracy, clarity, realism and a faithful, natural Arabic translation, and improve it where needed as part of your fixes or instructions, not only the code.
   COST LOG (the owner's rule, 17 December 2026): just before the VERDICT line, write one line "Run usage: model=<your model id> tokens_in=<input tokens, cached included> tokens_out=<output tokens> paid_by=\"<Claude plan, Duet credit or API>\" minutes=<minutes this review took> started=\"<YYYY-MM-DD HH:MM> UTC\"" (started = when this review began, in UTC; it measures how long the round waited for its review), with the best numbers your session shows (write ~ before an estimate). scripts/costs.py puts it in COSTS.csv.
   LEAN RE-REVIEW (the owner's rule, 20 December 2026): this round is one fix, made by the reviewer or the Opus fixer of round 2. Read only: the review of round 2 (projects/sanad/tasks/64-lesson-pictures/round-2/REVIEW.md), the fix itself (in the worktree: git diff befa988 HEAD) and the fix's short test summary (in that review when the reviewer fixed its own findings, otherwise in the fix commit's message: git log -1 HEAD). Do not read the whole task, the brief, other rounds or the tester's files, and do not do a full code review. This overrides the reading steps of your role file and step 3 above: judge the mistakes to avoid and the content quality only in the changed lines. Check that every fix the review lists, or every instruction it gave, is done, right and complete; that the fix broke nothing next to it and weakened no test, check or safety rule; and that the summary shows the full checks (browser tests included) passed on this exact commit. Run checks yourself only when the summary is missing, does not cover this commit or shows failures, or after you change code, and say which in REVIEW.md; a full-check summary on this exact commit counts as your run of the checks.
4. This is a Linux cloud machine and the project is for Windows. You may install what the checks need here. If a check cannot run here, or only fails because this is Linux, say exactly that and use VERDICT: NOT TESTED as your role file describes. Do not ask the worker to change correct code because of it.
   - Use the runtime version the project asks for (for example "engines" in package.json). Install it here if this machine has another one.
   - Chromium is already installed; do not download browsers. If browser tests are fixed to Microsoft Edge, run the same tests with the installed Chromium through a temporary config file that changes only the browser. Keep that file out of the commit, and say in the review that Chromium was used. That counts as running the check.
   - No .env file or real key was uploaded. Never ask for one. A check that needs a real key is NOT TESTED.
5. This round was written by the reviewer of the round before, so check it as strictly as a worker's round; an earlier approval counts for nothing. You may make only small fixes, within the limits under "Small fixes" in your role file. List anything larger under "Suggestions" with the heading "For the final review", and approve. Only a serious problem larger than a small fix (security, personal data, a safety rule, lost data) is a required change: then use CHANGES REQUIRED with exact, numbered instructions; Opus 5.5 (the fixer) carries them out and a fresh, lean review checks that fix. If you fix small problems, run every check again, then:
   - make ONE commit there, directly on top of commit a7c39f26067cd25c568cc6a7642be5e9fde17116, holding only the fix (no test leftovers, no node_modules);
   - push it: git push origin HEAD:refs/heads/cloud/sanad/64-lesson-pictures/r3/fix
   - put its full id in the review on a line of its own: Reviewer fix commit: <id>
   If you cannot push it, do not approve: describe the fix as a required change.
6. Commit only projects/sanad/tasks/64-lesson-pictures/round-3/REVIEW.md, starting from cloud/sanad/64-lesson-pictures/r3/records, and push it to the branch cloud/sanad/64-lesson-pictures/r3/review. Do not open a pull request or change any other file or branch.
7. Finish with the verdict and the required changes in a few lines.
