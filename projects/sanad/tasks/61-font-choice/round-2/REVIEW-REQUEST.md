REPOSITORY:           https://github.com/Dejavo-666/agent-workflow
MODEL / EFFORT:       claude-opus-5-5 / high
BRANCH TO START FROM: cloud/sanad/61-font-choice/r2/records
BRANCH TO PUSH TO:    cloud/sanad/61-font-choice/r2/review
--- instructions for the cloud session ---
You are the supervisor of one task. Nobody is available to answer questions, so never ask any; note problems in the review instead.

1. Read .claude/agents/supervisor.md and follow it as your role.
2. Put the work in its own folder:
   git fetch origin cloud/sanad/61-font-choice/r2/work
   git worktree add --detach .wt/sanad-61-font-choice FETCH_HEAD
3. Review it:
   BRIEF: projects/sanad/tasks/61-font-choice/BRIEF.md
   ROUND: projects/sanad/tasks/61-font-choice/round-2
   WORKTREE: .wt/sanad-61-font-choice/projects/sanad/product
   WRITE REVIEW TO: projects/sanad/tasks/61-font-choice/round-2/REVIEW.md
   Earlier reviews, if any, are in the other round folders of the task.
   If a REVIEW.md for this round already exists, do not read it; write your own in its place.
4. This is a Linux cloud machine and the project is for Windows. You may install what the checks need here. If a check cannot run here, or only fails because this is Linux, say exactly that and use VERDICT: NOT TESTED as your role file describes. Do not ask the worker to change correct code because of it.
   - Use the runtime version the project asks for (for example "engines" in package.json). Install it here if this machine has another one.
   - Chromium is already installed; do not download browsers. If browser tests are fixed to Microsoft Edge, run the same tests with the installed Chromium through a temporary config file that changes only the browser. Keep that file out of the commit, and say in the review that Chromium was used. That counts as running the check.
   - No .env file or real key was uploaded. Never ask for one. A check that needs a real key is NOT TESTED.
5. If the only problems are small ones that your role file lets you fix, fix them in the worktree, run every check again, then:
   - make ONE commit there, directly on top of commit e2440e33cb6edd2190a06d9bf5524edc6767f110, holding only the fix (no test leftovers, no node_modules);
   - push it: git push origin HEAD:refs/heads/cloud/sanad/61-font-choice/r2/fix
   - put its full id in the review on a line of its own: Reviewer fix commit: <id>
   If you cannot push it, do not approve: describe the fix as a required change.
6. Commit only projects/sanad/tasks/61-font-choice/round-2/REVIEW.md, starting from cloud/sanad/61-font-choice/r2/records, and push it to the branch cloud/sanad/61-font-choice/r2/review. Do not open a pull request or change any other file or branch.
7. Finish with the verdict and the required changes in a few lines.
