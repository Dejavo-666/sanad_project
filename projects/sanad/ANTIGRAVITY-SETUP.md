# Running Sanad's lessons on Antigravity (Gemini in Google's cloud)

The owner's choice of 20 December 2026: the lessons step, which needs Gemini on the owner's PC today, can run as an
Antigravity remote agent on the owner's Google AI plan, with the PC off. The same agent is the content lane from
task 25 on: it writes user-facing text and examples while DeepSeek writes the code.

## How it works

1. The agent follows [.agents/REMOTE-AGENT.md](../../.agents/REMOTE-AGENT.md). Antigravity sets up its cloud copy with
   [.agents/environment.json](../../.agents/environment.json) (Node and the product's libraries only).
2. It signs in to GitHub as its own account and works in that account's fork of Sanad. That account has no write
   access to Sanad, so it cannot push to Sanad's main or any Sanad branch, and it cannot reach the repository's
   secrets (the DeepSeek and OpenCode keys): workflows of a pull request from a fork get none.
3. It works on a branch named `agent/<task>` (or `agent/<task>-content`), runs only the quick check
   (`scripts/agent-quick-check.sh`), writes a run log, and opens a pull request to Sanad's main.
4. Every run log lists each file it added, changed or deleted, with what changed and why:
   [agent-runs/](agent-runs/), one file per run, and one row per run in [AGENT-RUNS.md](AGENT-RUNS.md).
5. On the pull request, GitHub runs two checks. "Agent change log" always uses main's own copy, so a pull request
   cannot change it: the log must match the real changes, and only the lane's area may change (lessons: the academy
   content only; content lane: only the files its CONTENT-BRIEF.md on main lists). "Agent PR checks" runs every
   product check, browser tests on phone, tablet and desktop included. Both are free, because the repository is public.
6. An Opus review in Claude Duet then reviews the pull request, fixes or approves it, merges it and records it.

## Cost

Google's plans page gives no figures for remote agents: on Google AI Pro, the quota refreshes every five hours up to a
weekly limit, and use "correlates with the amount of work done by the agent". So the agent runs only the quick
check; the long browser tests run on GitHub.

## The owner's one-time steps

1. Make a second, free GitHub account for the agent (GitHub allows one extra account for a machine).
2. Signed in as that account, open github.com/Dejavo-666/sanad_project and tap Fork, then Create fork.
3. In Antigravity on the web, sign in to GitHub as the agent's account (not your own) and attach its fork of
   sanad_project.
4. Type `/automation`. Schedule: twice a day, about 12 hours apart (if the schedule offers only one time a day,
   make a second automation with the same prompt at the other time). Model: Pro for lessons. Prompt (copy as is,
   the same for both):
   `Read .agents/REMOTE-AGENT.md in the sanad_project repository and follow it exactly. Lane: lessons.`
   Each run writes one lesson task and opens one pull request; a run that finds two lesson pull requests still
   open stops at once and writes nothing, so two runs a day keep up to two going.
5. Let it make its test run with the "Request Review" setting, and approve only these commands: git, curl, node,
   npm ci, npx, bash scripts/antigravity-setup.sh, bash scripts/agent-quick-check.sh, and gh pr create if it asks.
   Then turn the automation on (it starts paused).
6. On its first pull request, GitHub asks you to approve the checks of a new contributor: tap "Approve and run
   workflows". After its first pull request is merged, GitHub stops asking.

## Not done yet

- Merge an agent pull request only when both "Agent change log" and "Agent PR checks" are green: the second runs the
  pull request's own copy of its workflow file, and only the first (which always uses main's copy) proves the
  branch did not change it. The Opus review checks both.
- "Agent change log" reads the pull request without signing in, which works while the repository is public.
- Never name a task so that it ends in `-content`: the branch name `agent/<task>-content` means the content lane.

- A lesson pull request does not yet go through the report-only lesson tester; the Opus review covers it for now.
- A merged agent pull request is recorded in the task's records by the orchestrator, not by `wf.sh` itself.
## Which lessons are the agent's

The owner's choice of 20 December 2026 ("all but two at a time"): the 14 lesson tasks that were ready then (31, 33,
34, 36, 38, 41, 43, 45, 47, 49, 51, 53, 55, 57) are the agent's, with up to two open lesson pull requests at a time.

- Each of them has a `REMOTE-AGENT` file in its task folder. STATUS.md lists them under "Lessons for the Antigravity
  agent", not under "Lessons that can start", and `wf.sh work` and `wf.sh auto` refuse them on the PC.
- The agent takes only tasks from that line, one per run: the first one with no agent pull request (open or closed)
  and no `agent/<task>` branch in its fork. It pushes that branch at the start of the run, so two runs never take
  the same task. A branch with no pull request and no commit for 12 hours is taken over by the next run.
- Lesson tasks that become ready later are not the agent's by themselves: they stay on the PC's line until
  someone adds a `REMOTE-AGENT` file to the task folder (tell Claude to).
