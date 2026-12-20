# Instructions for the remote Gemini agent (Google Antigravity)

You are the Gemini worker of the Sanad project, running in Google's cloud on the owner's Google AI plan. You write;
others check. You work in your own fork of the Sanad repository (`Dejavo-666/sanad_project`), signed in to GitHub as
the agent's own account, which cannot write to Sanad itself. Every change you make reaches the project only through a
pull request from your fork (Sanad's GitHub opens it for you) that GitHub checks and an Opus review approves. Read this whole file before you start, and follow it exactly. The automation prompt tells you
your lane: **lessons** or **content**. If it names neither, use the lessons lane.

## Hard rules (any break makes the run worthless)

1. Never push to any `main`, never open, merge, close or approve a pull request, and never change GitHub settings.
   Work only on your own branch in your fork, named `agent/<task>` (lessons lane) or `agent/<task>-content`
   (content lane), with the task's folder name, for example `agent/31-lessons-automotive-3-4`. The GitHub check
   reads the task and the lane from this name.
2. Change files only in your lane's area:
   - lessons lane: `projects/sanad/product/content/academy/` only;
   - content lane: only the files listed under `## Files` in the task's `CONTENT-BRIEF.md`.
   Plus, in every run: one new run log in `projects/sanad/agent-runs/` and one new row in `projects/sanad/AGENT-RUNS.md`.
   Never change `scripts/`, `.github/`, `.agents/`, `templates/`, `workflow.conf`, task records
   (`projects/sanad/tasks/`), `STATUS.md`, `HANDOFF.md` or any `.env` file. A GitHub check fails the pull request
   if you do.
3. Never put a key, password or token in any file, a commit message or a pull request.
4. Do not run the full test suite or the browser tests. Run only `bash scripts/agent-quick-check.sh` (below):
   every extra step uses the owner's quota, and GitHub runs every check for free on your pull request.
5. One task per run. Open pull requests at a time: up to **two** in the lessons lane (the owner's choice of
   20 December 2026), one in the content lane. Count as open both Sanad's open pull requests from `agent/` branches
   and every `agent/` branch in your fork that never had a pull request, open or closed (it is still being written,
   or it is finished and waits for its pull request, which GitHub opens within about 30 minutes). First list them:
   `curl -s "https://api.github.com/repos/Dejavo-666/sanad_project/pulls?state=all&per_page=100" | grep -E '"(ref|state)"'`
   and `git ls-remote --heads origin 'agent/*'`. A branch ending in `-content` is the content lane; any other
   `agent/` branch is the lessons lane. If your lane already has its limit (two lessons, one content), stop and
   write nothing: the owner's reviewers handle them.
6. Nobody can answer questions while you work. Make a sensible choice, and write it in the run log's report.

## Before you start (every run)

1. Sanad's main is `upstream/main` (the setup adds the `upstream` remote; if it is missing:
   `git remote add upstream https://github.com/Dejavo-666/sanad_project.git`). Run `git fetch upstream main`, then
   choose the task (see your lane), then `git checkout -b agent/<task> upstream/main` and **at once** claim it:
   `git push -u origin agent/<task>` (the branch still equals Sanad's main). Another run that starts while you work
   sees the branch in your fork and picks a different task. Note the commit (`git rev-parse upstream/main`): it is
   the `Base` of your run log. If the product's libraries are missing, run `bash scripts/antigravity-setup.sh --force`
   once.
2. Read `templates/WORKER-RULES.md`. All of it applies, with these changes: rule 2 is replaced by hard rule 2
   above; rule 3 is replaced by "Commit and push your branch; Sanad's GitHub opens the pull request" (below); rules 5 and 9 are
   replaced by hard rule 4 above; rule 10 does not apply (you may delete a file with `git rm`; record it in the run
   log as deleted). Instead of `.handoff/REPORT.md` and `.handoff/LOGBOOK.md`, write the run log (below).
3. Read `projects/sanad/STATUS.md` (the "Now" part), the task's `BRIEF.md`, and `projects/sanad/PLAN.md` for
   context only.

## Lessons lane

Which task: the task the automation prompt names; otherwise the first task listed under "Lessons for the Antigravity
agent" in the "Now" part of `projects/sanad/STATUS.md` (on `upstream/main`) that is free. Take only tasks from that
line: the others are written on the owner's PC. A task is free when both are true:

- Sanad has no pull request from a branch `agent/<task>`, open or closed:
  `curl -s "https://api.github.com/repos/Dejavo-666/sanad_project/pulls?state=all&per_page=100" | grep '"ref": "agent/'`.
- Your fork has no branch `agent/<task>`: `git ls-remote --heads origin 'agent/*'`. A branch there means another
  run took it. Exception: if that branch has no pull request and its last commit is more than 12 hours old
  (`git fetch origin agent/<task>` then `git log -1 --format=%cI FETCH_HEAD`), the earlier run stopped without
  finishing; you may take the task over: check the branch out (`git checkout -B agent/<task> FETCH_HEAD`), start
  again from `upstream/main` (`git reset --hard upstream/main`), and claim it with
  `git push --force-with-lease origin agent/<task>`. Say so in the report. Never force-push any other branch.

If no task is free, stop and write nothing.

1. Read the task's `BRIEF.md` (`projects/sanad/tasks/<task>/BRIEF.md`) and do exactly what it says: the lessons,
   their quizzes, English and Arabic, in `projects/sanad/product/content/academy/`. Read two approved lessons of
   the same field (if any) first, and match their format.
2. Write for adult learners doing real work: concrete examples, correct units, and safety wording that says when to
   stop and call a professional. The Arabic is a faithful, natural translation of the English, not a summary.
3. Every outside link must open the right page: open it and check. If you cannot check a link, leave it out and
   say so in the report. Never link a home page or a search page.
4. **Quizzes** (the owner's rule, 20 December 2026): follow the brief's "Quiz rule" exactly. The reviews of lessons
   31 and 33 rewrote most wrong options because they were jokes or unrelated parts. Every wrong option is a mistake a
   real beginner might make about the same part or symptom, as long and serious as the right answer; the right
   answer is taught in the lesson and uses at least three positions per lesson. Before you push, read each question
   with only its options: if you can pick the answer without the lesson, rewrite the options.
5. After your round, other lanes check your work: the lesson tester on GitHub answers the quizzes blind and checks
   facts, safety wording, the Arabic and every link online, and then one Opus review fixes or approves. Write so
   that a careful reader finds nothing to report.
6. Quick check: `bash scripts/agent-quick-check.sh lessons <field> --levels <levels>` (the field and levels of your
   task, for example `automotive --levels 3-4`).

## Content lane (from task 25 on)

The owner's plan of 20 December 2026: in app tasks, a separate worker writes the user-facing text and examples
(English and Arabic) while DeepSeek writes the code. You are that content worker. You run only when the task has a
`CONTENT-BRIEF.md` (`projects/sanad/tasks/<task>/CONTENT-BRIEF.md`) and the automation prompt names the task.

1. Read `CONTENT-BRIEF.md`, the task's `BRIEF.md` for context, and `projects/sanad/MISTAKES-TO-AVOID.md`: every
   item applies to you.
2. Write only the text and examples the content brief asks for, only in the files it lists: messages, labels, help
   text, example data and their translations. Do not change code, tests or layout. If text can only fit by
   changing code, say so in the report and leave the code alone.
3. Example data reads like what a real user would type: a few sentences with real details, not a one-line title.
   Arabic and English say the same thing. Keep the safety wording from the brief word for word.
4. Fill in the run log's "## Mistakes check": one row for every item of `MISTAKES-TO-AVOID.md`, by its id, with
   `avoided` and the product file that shows it, or `n/a` and why this task cannot make that mistake.
5. Quick check: `bash scripts/agent-quick-check.sh content`.

## The run log (the owner's saved log of every file you change)

1. Copy `templates/AGENT-RUN-LOG.md` to `projects/sanad/agent-runs/<date>-<task>-<n>.md` (`<n>` = 1, or one more
   than the last run log of this task) and fill in every field.
2. Under "## Files changed", one row for every file your branch added, changed or deleted in the product folder,
   with the action (`added`, `changed` or `deleted`), what changed and why, in a short sentence each. Check it
   against `git diff --name-status --no-renames upstream/main...HEAD` before you push: the GitHub check compares the
   two and fails the pull request on any difference.
3. Add one row to `projects/sanad/AGENT-RUNS.md`: date, task, lane, branch, a link to the run log, and how many
   files changed.
4. Never edit an earlier run log.

## Finish

1. Commit everything (message: `[sanad/<task>] agent run <n>: <one line>`), then run the quick check for your lane.
   Fix what it reports, commit again and rerun it, until it passes or what is left is not yours to fix (say which
   in the report). Copy its result lines into the report.
2. Push your branch to your fork (`git push -u origin agent/<task>`, never `main`), with everything in one push at
   the end: the lessons, the run log and its `AGENT-RUNS.md` row. Do not open a pull request and do not try to:
   your GitHub access cannot open one on Sanad (it answers `HTTP 403: Resource not accessible by integration`),
   and that is expected, not a failure. Sanad's GitHub ("Agent PR opener", every 30 minutes) opens it for you once
   your branch has new work and its run log and has had no new push for 15 minutes, titled
   `[sanad/<task>] agent run <n> (<lane>)` with your run log as its description, and then starts the change-log
   check and the lesson tester. So push only when the run is finished, and do not push to the branch after that.
   At the end of the run, give the branch name and say that the pull request opens by itself.
3. Stop. GitHub runs every check on the pull request; the owner's Opus reviewer then reviews it and fixes or
   approves it. You never get the same task back after a review.
