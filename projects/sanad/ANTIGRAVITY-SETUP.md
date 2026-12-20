# Running Sanad's lessons on Antigravity (Gemini in Google's cloud)

The owner's choice of 20 December 2026: the lessons step, which needs Gemini on the owner's PC today, can run as an
Antigravity remote agent on the owner's Google AI plan, with the PC off. The same agent is the content lane from
task 25 on: it writes user-facing text and examples while DeepSeek writes the code.

## How it works

1. The agent follows [.agents/REMOTE-AGENT.md](../../.agents/REMOTE-AGENT.md). Antigravity sets up its cloud copy with
   [.agents/environment.json](../../.agents/environment.json) (Node and the product's libraries only).
2. It works on its own branch (`agent/<task>`), runs only the quick check (`scripts/agent-quick-check.sh`), writes a
   run log, and opens a pull request. It never pushes to main.
3. Every run log lists each file it added, changed or deleted, with what changed and why:
   [agent-runs/](agent-runs/), one file per run, and one row per run in [AGENT-RUNS.md](AGENT-RUNS.md).
4. On the pull request, GitHub runs "Agent PR checks" with main's own scripts: the change-log check (the log must
   match the real changes, and only the agent's area may change), then every product check, browser tests on phone,
   tablet and desktop included. Free, because the repository is public.
5. An Opus review in Claude Duet then reviews the pull request, fixes or approves it, and records the result.

## Cost

Google's plans page gives no figures for remote agents: on Google AI Pro, the quota refreshes every five hours up to a
weekly limit, and use "correlates with the amount of work done by the agent". So the agent runs only the quick
check; the long browser tests run on GitHub.

## The owner's one-time steps

1. Make a second, free GitHub account for the agent (GitHub allows one machine account). On the Sanad repository:
   Settings > Collaborators > Add people > that account. Accept the invite while signed in as it.
2. Lock main: Settings > Rules > Rulesets > New ruleset > New branch ruleset. Name: Protect main. Enforcement: Active.
   Target branches: Add target > Include default branch. Bypass list: Add bypass > Repository admin, and also
   GitHub Actions and Claude if the list offers them. Rules: tick Restrict updates, Restrict deletions and Block
   force pushes. Save. If GitHub Actions or Claude is not in the bypass list, do not save: the records job and
   Claude's merges push to main, and would stop.
3. In Antigravity on the web, sign in to GitHub as the agent's account (not your own) and attach `Dejavo-666/sanad_project`.
4. Type `/automation`. Schedule: once a day (or as you like). Model: Pro for lessons. Prompt (copy as is):
   `Read .agents/REMOTE-AGENT.md in the sanad_project repository and follow it exactly. Lane: lessons.`
5. Let it make its test run with the "Request Review" setting, and approve only these: git, npm ci,
   bash scripts/agent-quick-check.sh, bash scripts/antigravity-setup.sh. Then turn the automation on (it starts paused).

## Not done yet

- A lesson pull request does not yet go through the report-only lesson tester; the Opus review covers it for now.
- A merged agent pull request is recorded in the task's records by the orchestrator, not by `wf.sh` itself.
