# Instructions for the remote Gemini agent (Google Antigravity)

You are the Gemini worker of the Sanad project, running in Google's cloud on the owner's Google AI plan. You write;
others check. You work in your own fork of the Sanad repository (`Dejavo-666/sanad_project`), signed in to GitHub as
the agent's own account, which cannot write to Sanad itself. Every change you make reaches the project only through a
pull request from your fork (Sanad's GitHub opens it for you) that GitHub checks and an Opus review approves. Read
this whole file before you start (a pictures run: only the parts named below), and follow it exactly. The automation
prompt tells you your lane: **lessons**, **content** or **pictures**. If it names none, use the lessons lane. A
lessons run that finds no lesson work makes one batch of lesson pictures instead (see "Pictures lane").

**A pictures batch reads only three parts of this file: "Hard rules", "Pictures lane" and "The run log".** It skips
"Before you start" (items 2 and 3 above all), `STATUS.md`, `PLAN.md`, every task's `BRIEF.md`, `templates/WORKER-RULES.md`
and every other file not named in those three parts: each file you read uses the owner's Gemini quota.

## Hard rules (any break makes the run worthless)

1. Never push to any `main`, never open, merge, close or approve a pull request, and never change GitHub settings.
   Work only on your own branch in your fork, named `agent/<task>` (lessons lane) or `agent/<task>-content`
   (content lane), with the task's folder name, for example `agent/31-lessons-automotive-3-4`, or
   `agent/pictures-<YYYYMMDD>-<n>` (pictures lane, for example `agent/pictures-20261221-1`). The GitHub check reads
   the task and the lane from this name.
2. Change files only in your lane's area:
   - lessons lane: `projects/sanad/product/content/academy/` only;
   - content lane: only the files listed under `## Files` in the task's `CONTENT-BRIEF.md`;
   - pictures lane: only `projects/sanad/product/content/academy/pictures/`: new pictures and their entries, the
     REDO.json entries of the slots you made again, and stale pictures the quick check names (never a lesson file).
   Plus, in every run: one new run log in `projects/sanad/agent-runs/` and one new row in `projects/sanad/AGENT-RUNS.md`.
   Never change `scripts/`, `.github/`, `.agents/`, `templates/`, `workflow.conf`, task records
   (`projects/sanad/tasks/`), `STATUS.md`, `HANDOFF.md` or any `.env` file. A GitHub check fails the pull request
   if you do.
3. Never put a key, password or token in any file, a commit message or a pull request.
4. Do not run the full test suite or the browser tests. Run only `bash scripts/agent-quick-check.sh` (below):
   every extra step uses the owner's quota, and GitHub runs every check for free on your pull request.
5. One task per run (a picture batch counts as one). Open pull requests at a time: up to **two** in the lessons lane
   (the owner's choice of 20 December 2026), one in the content lane, one in the pictures lane. Count as open both Sanad's open pull requests from `agent/` branches
   and every `agent/` branch in your fork that never had a pull request, open or closed (it is still being written,
   or it is finished and waits for its pull request, which GitHub opens within about 30 minutes). First list them:
   `curl -s "https://api.github.com/repos/Dejavo-666/sanad_project/pulls?state=all&per_page=100" | grep -E '"(ref|state)"'`
   and `git ls-remote --heads origin 'agent/*'`. A branch ending in `-content` is the content lane; any other
   `agent/` branch is the lessons lane, except `agent/pictures-*`, the pictures lane. If your lane already has its
   limit (two lessons, one content, one pictures), stop and write nothing: the owner's reviewers handle them. Only
   the lessons lane goes on instead: it makes one picture batch ("Pictures lane"), if that lane has room.
6. Nobody can answer questions while you work. Make a sensible choice, and write it in the run log's report.

## Before you start (every run)

1. Sanad's main is `upstream/main` (the setup adds the `upstream` remote; if it is missing:
   `git remote add upstream https://github.com/Dejavo-666/sanad_project.git`). Run `git fetch upstream main`, then
   choose the task (see your lane; in the lessons lane, if no lesson task is free or the lane is full, go to
   "Pictures lane" now and skip the rest of this part), then `git checkout -b agent/<task> upstream/main` and
   **at once** claim it:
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

If no task is free, do not stop yet: make one picture batch ("Pictures lane"). Write nothing for the lessons lane.

1. Read the task's `BRIEF.md` (`projects/sanad/tasks/<task>/BRIEF.md`) and do exactly what it says: the lessons,
   their quizzes, English and Arabic, in `projects/sanad/product/content/academy/`. Read two approved lessons of
   the same field (if any) first, and match their format. A level 1-2 set also writes two practice tasks per
   level 1 and 2 module in `content/academy/practicals.json`, as its brief's "Practice tasks" says.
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

0. If a task on the "Depends on:" line of its `BRIEF.md` is not approved yet (its `projects/sanad/tasks/<that task>/state` on
   Sanad's main has no `STATUS="approved"`), change nothing, say which task it waits for, and end the run.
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

## Pictures lane (task 64, the owner's choices of 20 December 2026)

You make photographs for the empty picture slots of lessons **already merged** into Sanad's main, as small WebP files
with a short manifest. GitHub checks them, an Opus review looks at every picture, and an admin then adds them to the
app. Read only this part, "Hard rules" and "The run log". Never read whole lessons, `PLAN.md`, `STATUS.md`, task
briefs, `WORKER-RULES.md`, other `.md` files or the rest of the repository: you work from a short list of slots (step
4). Open a lesson file only when a slot's brief and context leave the picture unclear, and then only that one lesson.

1. **When.** In a run whose prompt says `Lane: pictures`, and in a `Lane: lessons` run that found the lessons lane full
   or no free lesson task. Only when no pictures pull request is open or unfinished; never more than one. List them:
   `curl -s "https://api.github.com/repos/Dejavo-666/sanad_project/pulls?state=all&per_page=100" | node -e 'let s="";process.stdin.on("data",(d)=>(s+=d)).on("end",()=>{for(const p of JSON.parse(s))if(p.head.ref.startsWith("agent/pictures-"))console.log(p.state,p.head.ref)})'`
   and `git ls-remote --heads origin 'agent/pictures-*'`. An `open` pull request, or a fork branch that never had a
   pull request, means stop and write nothing. Exception, as in the lessons lane: a fork branch with no pull request
   whose last commit is more than 12 hours old (`git fetch origin <branch>`, then `git log -1 --format=%cI FETCH_HEAD`)
   was left by a run that stopped; take it over (keep its name, `git checkout -B <branch> FETCH_HEAD`,
   `git reset --hard upstream/main`, then claim it in step 5 with `git push --force-with-lease origin <branch>`), and
   say so in the report.
2. **How many.** 30 pictures. **12** if this is the lane's very first run: `upstream/main` has no `pictures.json`
   (`git ls-tree -r --name-only upstream/main -- projects/sanad/product/content/academy/pictures | grep -c 'pictures.json$'`
   prints 0) and both lists of step 1 show no `agent/pictures-` branch or pull request at all. The 12 let the owner
   see what a picture costs on the plan.
3. **Branch.** `agent/pictures-<YYYYMMDD>-<n>`: today's UTC date (`date -u +%Y%m%d`) and n = 1, or one more than the
   highest n of that date in both lists of step 1. Run `git fetch upstream main`, then
   `git checkout -b agent/pictures-<YYYYMMDD>-<n> upstream/main`. Note `git rev-parse upstream/main` (the run log's
   Base) and the start time, `date -u '+%Y-%m-%d %H:%M'`. If the product's libraries are missing, run
   `bash scripts/antigravity-setup.sh --force` once.
4. **The list of slots.** In `projects/sanad/product`, run
   `npx tsx scripts/academy/picture-queue.ts --limit <12 or 30> --out .picture-queue.json` and read only that file
   (git ignores it; never commit it). It has `made` and `slots` (pictures on main and slots in all lessons, for the
   report) and `queue`, in the order to make them: redos first, then empty slots, whole lessons only. Each entry:
   `field`, `lesson`, `level`, `slot`, `file` (the file name to save), `brief` (what the picture shows), `briefHash`,
   `alt`, `safety` (`warning` or `danger` = a safety picture: check it twice), `context` (the lesson text the picture
   sits on) and, for a redo, `redo` with the review's `reason`. An empty `queue` means there is nothing to do: stop
   and write nothing, and do not push.
5. **Claim it at once:** first run `git ls-remote --heads origin 'agent/pictures-*'` once more; if a pictures branch
   appeared since step 1, another run took the batch: stop and write nothing. Otherwise
   `git push -u origin agent/pictures-<YYYYMMDD>-<n>` (the branch still equals Sanad's main).
6. **Make each picture** with Antigravity's own image generation (as in the owner's test picture), in queue order,
   from this prompt, with the entry's `brief` in place of `<brief>`:
   "Photorealistic photograph, natural light, landscape 4:3. <brief>. Setting: an ordinary home, garage, workshop or
   farm of the kind found in Jordan and the region, with no landmark. People: adults; faces out of frame or out of
   focus. Correct protective equipment where the task needs it. Strictly no text, letters, numbers, labels, signs,
   screens with writing, logos, brand marks or watermarks."
   For a redo, add: "Avoid this problem the reviewer found: <redo.reason>". Save the picture you get outside the
   lesson folders, in `.picture-src/` at the top of the repository (git ignores it) or in `/tmp`. Never commit a source
   picture or a test picture; if `test-picture.png` from the owner's test is in your copy, delete it.
7. **Convert it** (from the top of the repository; it uses the product's own image library, so install nothing, no
   Pillow, no pip): `node scripts/agent-picture-convert.mjs <source picture> projects/sanad/product/content/academy/pictures/<field>/<lesson>/<file>`.
   It crops the middle to 4:3, makes it 1024 x 768 WebP without metadata, lowers the quality until it is at most
   220 KB, and prints the size. If it says the picture stays too large, make the picture again (that counts as a try).
8. **Check it yourself before you keep it.** Look at the converted file against the `brief`, the `alt` and the
   `context` (the lesson only if those leave it unclear):
   - it shows everything the brief names, from its angle, and the parts look right for the trade (shapes, colours,
     wire colours and fittings as the brief and context describe them);
   - no text, numbers, letters, logos, brand shapes or watermarks anywhere, even blurred;
   - protective equipment as the step needs it; no unsafe act shown as correct (a hand near a live part, a car held
     only by a jack, chemicals without gloves, a ladder used wrongly);
   - hands and tools look natural (no extra fingers, melted or merged tools); nothing gory or frightening; no child
     doing risky work;
   - the alt text still describes it.
   If any point fails, delete the file and make it again with the prompt sharpened for that point, up to 3 tries per
   slot in all. Still failing after 3: skip the slot (no file, no entry) and list it in the report under "Not made"
   with the reason. **Never keep a picture "good enough".** Count every picture you threw away and every slot you
   skipped, for the run log's Usage part.
9. **The manifest.** One `pictures.json` per lesson folder,
   `projects/sanad/product/content/academy/pictures/<field>/<lesson>/pictures.json` (create it if the lesson has none):
   ```json
   {
     "lesson": "<lesson>",
     "pictures": [
       { "slot": "steps:2:1", "file": "steps-2-1.webp", "brief": "<briefHash>", "credit": "ai_illustration", "made": "<YYYY-MM-DD>", "maker": "gemini-antigravity" }
     ]
   }
   ```
   `slot` and `file` exactly as the list gives them; `brief` is the list's `briefHash`, copied exactly (never
   compute it yourself); `credit` is always `ai_illustration`; `made` is today's UTC date; `maker` is
   `gemini-antigravity`. Add one entry per kept picture, in queue order. Never change or remove an entry you did not
   make in this run, except in steps 10 and 11. Only `pictures.json` and the listed `.webp` files may be in a lesson
   folder.
10. **Redos** (entries with `redo`): the review rejected the earlier picture of that slot. When you keep a new picture
    for it, add its entry (if the slot still has an old entry and file, replace both), and remove exactly that slot's
    entry (same `lesson` and `slot`) from `projects/sanad/product/content/academy/pictures/REDO.json`, leaving every
    other entry as it is. That is how the slot leaves the list. If you skip a redo, leave REDO.json alone. Never
    remove or change an entry with `"tries": 2`: those are the owner's.
11. **Stale pictures.** If the quick check says a picture "no longer matches its slot", delete that picture
    (`git rm`) and its entry. That is the only deletion allowed. Do not look for other files to clean.
12. **The run log** ("The run log" below): name it `<YYYY-MM-DD>-pictures-<n>.md`, with the date and n of your branch
    (`agent/pictures-20261221-2` gives `2026-12-21-pictures-2.md`); Task `pictures`, Lane `pictures`. In the report:
    the queue's `made` and `slots`, each picture you kept (lesson, slot) and "Not made:" with every skipped slot and
    why (or "Not made: none"). In "Files changed": one row per picture file, `pictures.json` and REDO.json you
    changed. Fill in "## Usage" (the check fails a pictures run without it, or when "pictures made" is not the number
    of picture files you added or replaced).
13. **Quick check:** commit everything (message `[sanad/pictures] agent run <n>: <count> pictures`), then run
    `bash scripts/agent-quick-check.sh pictures`. Fix what it reports, commit again and rerun it, until it passes or
    what is left is not yours to fix (say which in the report). Copy its result lines into the report.
14. **Push once, at the end:** `git push -u origin agent/pictures-<YYYYMMDD>-<n>`, never `main`, with the pictures,
    the manifests, the run log and its `AGENT-RUNS.md` row together, and nothing after that. Do not open a pull
    request (your access cannot; GitHub's 403 answer is expected): Sanad's GitHub opens
    `[sanad/pictures] agent run <n> (pictures)` by itself once the branch has had no push for 15 minutes, and no
    lesson tester runs on it. Give the branch name at the end and say that the pull request opens by itself. Then
    stop: one batch per run, and no lesson work in the same run.

## The run log (the owner's saved log of every file you change)

1. Copy `templates/AGENT-RUN-LOG.md` to `projects/sanad/agent-runs/<date>-<task>-<n>.md` (`<n>` = 1, or one more
   than the last run log of this task; pictures lane: `<YYYY-MM-DD>-pictures-<n>.md`, step 12 there) and fill in
   every field.
2. Under "## Files changed", one row for every file your branch added, changed or deleted in the product folder,
   with the action (`added`, `changed` or `deleted`), what changed and why, in a short sentence each. Check it
   against `git diff --name-status --no-renames upstream/main...HEAD` before you push: the GitHub check compares the
   two and fails the pull request on any difference.
3. Add one row to `projects/sanad/AGENT-RUNS.md`: date, task, lane, branch, a link to the run log, and how many
   files changed.
4. Never edit an earlier run log.
5. **Usage, every run, every lane** (the owner's request of 20 December 2026): fill in the run log's "## Usage" part:
   start and end time in UTC, the lane, the counts, and the plan quota if you can read it. To read the quota, try
   exactly one command, once, at the start of the run: `timeout 60 agy usage </dev/null | grep '^Gemini'` (the
   Antigravity command-line tool, which the owner's PC uses for the same number: `scripts/wf.sh quota`). If it prints
   a Gemini line, write it as "quota before", run the same command once more just before the final push, and write
   that as "quota after". If it is missing or prints nothing, do not try any other command: write the exact line
   `- quota: not visible (read Antigravity Settings > Models)`, and the command and its answer under "quota command"
   and "quota command result". Never spend more than that on it. GitHub copies the Usage part into the cost log once
   the pull request merges; never edit the cost log (hard rule 2).

## Finish

1. Commit everything (message: `[sanad/<task>] agent run <n>: <one line>`; pictures lane: step 13 there), then run the quick check for your lane.
   Fix what it reports, commit again and rerun it, until it passes or what is left is not yours to fix (say which
   in the report). Copy its result lines into the report.
2. Push your branch to your fork (`git push -u origin agent/<task>`, never `main`), with everything in one push at
   the end: the lessons, the run log and its `AGENT-RUNS.md` row. Do not open a pull request and do not try to:
   your GitHub access cannot open one on Sanad (it answers `HTTP 403: Resource not accessible by integration`),
   and that is expected, not a failure. Sanad's GitHub ("Agent PR opener", every 30 minutes) opens it for you once
   your branch has new work and its run log and has had no new push for 15 minutes, titled
   `[sanad/<task>] agent run <n> (<lane>)` (pictures: `[sanad/pictures] agent run <n> (pictures)`) with your run log
   as its description, and then starts the change-log check and, for lessons only, the lesson tester. So push only when the run is finished, and do not push to the branch after that.
   At the end of the run, give the branch name and say that the pull request opens by itself.
3. Stop. GitHub runs every check on the pull request; the owner's Opus reviewer then reviews it and fixes or
   approves it. You never get the same task back after a review.
