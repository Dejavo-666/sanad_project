# Steps done from a cloud session in place of the computer

The computer's own records stay the source of truth. Each entry below says what was done on GitHub while the
computer was away, and the exact commands that bring the computer's records in line afterwards.

## 15 December 2026, about 13:35 Cairo time: round 2 of sanad tasks 10 and 13

The owner asked for the work to go on on GitHub until the Claude limit resets, without the computer.

What the cloud session did, in the computer's place:
1. Brought in the review of round 1 of `10-identification` and `13-safety-claims` (both CHANGES REQUIRED)
   and recorded the verdicts, the same as `cloud-review.sh receive` and `wf.sh verdict`, in a copy of the
   records only. The computer's records were not changed.
2. Built the worker's copy for round 2 as `wf.sh work --github` does: the task's branch
   (`2b8d47d` for task 10, `f4f1b5c` for task 13) with the computer's last known main merged in
   (`307211d`, the start of task 60) together with `claude/worker-checks`. That merge is `741d346`.
3. Wrote PROMPT.md and job.env with the workflow's own `build_prompt` (DeepSeek on GitHub, with the senior
   tester, wf-check allowed, VARIANT=high, TIMEOUT=90m as on the computer), and pushed the start commits:
   - `cloud/sanad/10-identification/r2/start`
   - `cloud/sanad/13-safety-claims/r2/start`

   Pushing them started the usual "OpenCode round" runs on GitHub.

## Bringing the computer in line (after the cloud runs, or any time)

In PowerShell, in the agent-workflow folder, with no other workflow command running:

```
$bash = "C:\Program Files\Git\bin\bash.exe"
git pull --no-edit origin claude/worker-checks
& $bash scripts/cloud-review.sh receive sanad 10-identification
& $bash scripts/wf.sh verdict sanad 10-identification
& $bash scripts/wf.sh adopt-github sanad 10-identification
& $bash scripts/cloud-review.sh receive sanad 13-safety-claims
& $bash scripts/wf.sh verdict sanad 13-safety-claims
& $bash scripts/wf.sh adopt-github sanad 13-safety-claims
& $bash scripts/wf.sh collect sanad 10-identification --wait
& $bash scripts/wf.sh collect sanad 13-safety-claims --wait
```

`adopt-github` records round 2 as started on GitHub (state, PROMPT.md, the worker's copy, the upload notes)
after checking that the upload continues the task's own branch. `collect` then works as usual.
Do not run `wf.sh work` for these two tasks before this: it would start a second round 2.
