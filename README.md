# Agent workflow

Claude plans a project and splits it into tasks. Gemini workers do the tasks. A Claude supervisor reviews each one and sends it back until it is right.

```
you -> orchestrator (plan, briefs, accounts list) -> you confirm
         -> worker does a task -> supervisor reviews -> approved -> merged into the product
                  ^--------- changes required ---------'
         -> final review of the whole product -> done
```

## One-time setup on this computer

1. **Git for Windows** and **Claude Code**, signed in with your Claude Pro account. You have both.
2. **Antigravity CLI (`agy`)**, the Gemini worker. Gemini CLI stopped working with Pro accounts on June 18, 2026, and this is Google's replacement. In PowerShell:
   `irm https://antigravity.google/cli/install.ps1 | iex`
3. Open a new PowerShell window, run `agy login`, and sign in with the Google account that has Gemini Pro.
4. Test it by asking Claude to "check the worker" (it runs `bash scripts/wf.sh check`). It should say **PASS**.

## Start a project

1. In PowerShell, in this folder, run `.\start.ps1`
2. Type: `Start a new project: <what you want>`
3. Claude shows you the plan, the tasks, a rough estimate of time and usage for each task, and the accounts to create or sign in to. Workers cannot start until you agree and say the accounts are ready.
4. Watch `projects/<name>/STATUS.md`.

To continue later, run `.\start.ps1` and type `Continue project <name>`.

## Where to read each step

Everything is in `projects/<name>/`:

| File | What it tells you |
|---|---|
| `STATUS.md` | One page with every task, its status, and links |
| `ACCOUNTS.md` | Accounts to create first |
| `PLAN.md` | The whole plan and the reasons behind it |
| `tasks/<task>/BRIEF.md` | What the worker was told to do, and how |
| `tasks/<task>/round-N/REPORT.md` | The worker's explanation of each step |
| `tasks/<task>/round-N/LOGBOOK.md` | The worker's record of every change |
| `tasks/<task>/round-N/CHANGES.md` | What git says really changed, to compare with the log book |
| `tasks/<task>/round-N/REVIEW.md` | The supervisor's review and verdict |
| `tasks/<task>/round-N/RUN.log` | The worker's screen output, useful when a run fails |
| `FINAL-REVIEW.md` | The review of the whole product |
| `product/` | The product itself; only approved work gets here |

Each round after the first is one trip back for edits. Every step is also a git commit: `git log --oneline --graph`.

## Change models or workers

Edit `workflow.conf`, then close Claude and run `.\start.ps1` again.

- **Claude:** `ORCHESTRATOR_MODEL` and `SUPERVISOR_MODEL`, for example `claude-fable-5-2`.
- **Gemini:** `WORKER_MODEL`. Run `agy models` to see the names.
- **Grok, GLM or another worker:** copy `scripts/workers/TEMPLATE.sh` to, for example, `grok.sh`, put that tool's command in it, test it with `bash scripts/wf.sh check grok`, then set `WORKER="grok"`. You can ask Claude to do this.

`MAX_WORKERS` is the limit. Claude chooses the number for each project by its size.

## Where reviews run

`REVIEW_IN` in `workflow.conf` is `cloud` or `local`. Cloud reviews upload each finished task to your private GitHub, test it on a temporary Claude machine, and bring back only the review. Start projects from the **Claude desktop app** (open this folder and type `Continue project <name>`), because starting cloud reviews is only confirmed to work there.

## Plugins and MCP servers

- Gemini workers: `.agents/mcp_config.json` and `.agents/plugins/`
- Claude: `.mcp.json`, or `/plugin` inside Claude Code

Claude lists what each project needs in its plan.

## Run in the cloud

This needs the folder on GitHub and a **Gemini API key** from https://aistudio.google.com. The key is billed separately from Gemini Pro.

1. At https://claude.ai/code, connect GitHub and choose this repository.
2. In the cloud environment's settings:
   - add the variable `GEMINI_API_KEY`
   - allow network access to `antigravity.google` and `generativelanguage.googleapis.com`
   - set the setup script to `curl -fsSL https://antigravity.google/cli/install.sh | bash`
3. Choose the orchestrator model in the session's model menu (`start.ps1` is only for Windows).
4. Ask Claude to "check the worker" before starting a project.

**The cloud route has not been tested yet.** If the check fails on permissions, look at `AGY_ARGS_APIKEY` in `workflow.conf` and `scripts/workers/agy-apikey.json`.

## Run the OpenCode worker on GitHub

The OpenCode worker and the automatic checks can run on GitHub's machines instead of this computer. This computer then only sends the task and collects the result.

- **Start:** `bash scripts/wf.sh work <project> <task> --worker opencode --github`. It pushes `cloud/<project>/<task>/rN/start`, which starts `.github/workflows/opencode-round.yml`.
- **Collect:** `bash scripts/wf.sh collect <project> <task> --wait`. It waits for `cloud/<project>/<task>/rN/result`, records the round as usual and applies the checks. If they passed, skip `precheck` and send the round for review.
- **One-time setup:** add your OpenCode Go key as a repository secret named `OPENCODE_API_KEY` (GitHub: the repository, Settings, Secrets and variables, Actions, New repository secret). Never put it in a file.
- **Limits:** private repositories get a monthly allowance of free GitHub Actions use (about 2,000 Linux minutes on GitHub Free, 3,000 on Pro). Without a payment method, runs stop when it is used up. The machines are Linux, so a check that only works on Windows may fail there; the review notes that.
- Rounds with merge conflicts, and `--resume`, run on this computer only.

## Safety limits

- Workers work in their own copy (`.wt/`). Only changes inside `product/` are accepted.
- Keys belong in `product/.env`, which is never saved to git. Workers can read it.
- Claude Code's folder limits cover its file tools. On Windows they **do not fully cover shell commands**, so read a command before you approve it.
- **Gemini runs in "edits" mode for now:** it changes files in its own copy but cannot run commands, except those listed in `scripts/workers/agy-google.json`. The supervisor runs the tests instead.
- **To let Gemini run commands safely,** Windows needs its sandbox feature. After installing Windows updates and restarting, set `AGY_ARGS_GOOGLE="--mode auto"` in `workflow.conf` and ask Claude to check the worker. If it fails, set it back to `--mode accept-edits`.
- In `auto` mode Gemini may *read* files outside this folder. Its sandbox restricts writing there.
- Usage counts toward your Claude Pro and Gemini Pro limits. Large projects may have to pause until they reset.

## If something goes wrong

`bash scripts/selftest.sh` (in Git Bash) tests the workflow without using any AI.
