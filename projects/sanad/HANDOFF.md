# Sanad handoff note

What a fresh conversation needs to go on, and nothing else (limit 8,000 bytes, checked by `wf.sh orchestrator sanad
release`). Replace what changed; move finished things to [HANDOFF-HISTORY.md](HANDOFF-HISTORY.md) (search it, do not read
it whole). What is running, what is approved and who holds the lock: [STATUS.md](STATUS.md), "Now". Rules: `CLAUDE.md` (full text, to search: `docs/WORKFLOW-RULES.md`).

Last updated: 2026-12-25 05:35 UTC by "Build Sanad hardening and user guides".

## Now
- **28-hardening**, the last app task of the plan, is approved (25 Dec, 05:32 UTC, round 7). The merge script checks it combined with
  main and merges it by itself (about an hour); STATUS.md shows it, the review queue hears of it only when it stops. The
  browser tests have 40 minutes on GitHub (`run_e2e` in `scripts/wf.sh`); they took 19 on the reviewer's machine. The first try to merge passed every test and stopped at the file-size check.
- Main's history was cleaned on 23 Dec 2026 (one commit held a personal address). A copy from before that day must not
  be used or pushed: clone afresh. Every commit since 22 Dec 13:58 UTC has a new id.

## Next
1. No app task is planned after 28. If the owner decides on new ones (the project chat asked about picture-guided home
   fixes on 24 Dec), they need a plan, briefs and the owner's yes first.
2. Lessons: the Antigravity agent writes them, at most 2 open pull requests; STATUS.md lists the free sets. Each finished
   set gets its own conversation for the review (REVIEW-HELPERS.md, section 2). Pull requests #17 (35) and #18 (37) were
   made on the old history: review them on the branch `cloud/sanad/<task>/r1/agent` (same files, clean history; listed in
   REWRITTEN-HEADS), never on the pull request's own commits. The script merges them and closes the pull request.
3. After all tasks: the final review (CLAUDE.md, step 10), with the open points in each task's last REVIEW.md. First:
   - 28 (reviews of rounds 3 to 7): the guide job reads the text before it judges it, so a change to dangerous work and back
     within seconds is missed (short fix written in round 5's review); Better Auth saves visitors' plain addresses
     (round 6); no **Check again** button after a failed AI check; no link to one's own public page; a real favicon.ico,
     whose absence makes "journey 1 repair" fail now and then.
   - 27: "Show again" on a hidden guide with a newer unpublished version brings the old text back.
4. Three faults in the workflow's own scripts, worth one small conversation when the owner agrees:
   - Records and Costs still clash over COSTS.csv, COSTS.md and GITHUB-JOBS.csv, and main then misses a round's records
     (28, round 2; brought over by hand).
   - The scripts compare short commit ids. Git began to write eight characters instead of seven, and a fix was refused with
     "The work changed after it was handed in" (28, round 3). Compare full ids (`wf.sh`, three places).
   - The full checks of a fix by an Opus helper do not include the file-size check (`scripts/habit-checks.mjs`), so it fails
     only an hour later, before the merge. Name it in REVIEW-HELPERS.md and in the review request.

## Waiting for the owner
- Which fixes from AUDIT-MERGED-TASKS.md to make (task 13's emergency links are done).
- After 28 is merged, on the owner's PC: double-click `start-sanad.cmd` in a folder with a space, with and without a key, twice in
  a row; camera and microphone; backup, change, restore; one manual search with a real key.
- Task 20's live test needs the owner's API key.
- False alarms of the safety word list (kettle, fuse box, cistern): leave or fix.
- Jordan's civil defence number 199: only a site that GitHub cannot open lists it.
- Task 27: pausing somebody who never opened the community creates a hidden profile with their account name; a comment
  after the pause would show that name. Ask for a name first? (Not blocking; round 2 review.)
- Leftover branches to delete by hand: search HANDOFF-HISTORY.md for "branches".

## How it runs, in short
- **Repository:** this public one. Commit as `sanad-bot <sanad-bot@users.noreply.github.com>`; keep the owner's email,
  Windows user name and PC name out of it. The old private agent-workflow is a backup: do not push there.
- **Start an app task:** `gh api -X POST repos/Dejavo-666/sanad_project/actions/workflows/records.yml/dispatches -f ref=main
  -f 'inputs[project]=sanad' -f 'inputs[start]=<task>' -f 'inputs[model]=opencode-go/deepseek-v4.1-flash'`
- **GitHub then works without Claude:** DeepSeek builds once, the senior tester tests and fixes, the full checks run, and
  Records posts "Review due" on the review queue, draft pull request #1 (never merge it). Subscribe to it to be
  woken, and unsubscribe at the handover: it wakes one conversation at a time.
- **Watching is a script's job:** `stall-watch.yml` runs hourly, restarts a quiet pull request opener and posts on the
  queue when a build hangs or is lost. A finished agent branch with no pull request after 15 quiet minutes: Actions >
  Agent PR opener > Run workflow.
  While a task is under way it looks every 30 minutes and sends a "Review due" or "Fix due" again when nobody reacted: run
  `wf.sh orchestrator sanad beat` first when one arrives.
- **Merging:** approved work merges by itself after the full checks passed on it combined with main (about 40 minutes).
  STATUS.md shows it with its time; the queue hears of it only when it stops. Lesson reviews end with `wf.sh
  approve-lessons`. Details: docs/WORKFLOW-RULES.md, "Merging and starting by script".
- **Review:** one fresh helper on Opus 5.6 (`claude-opus-5-6`), effort high, with the brief in REVIEW-HELPERS.md. It fixes
  what it finds; a larger fix gets a lean re-review by another fresh helper. At most 3 Opus fixes, then the owner decides.
- **Cost log:** every Claude step gets a row (REVIEW-HELPERS.md). A conversation that ran one task logs its whole total
  under that task. Rebuild the log only in a full clone, or the test counts are lost.
- **Limits:** OpenCode Go and the Claude plan both have weekly limits; when one stops work, write it here and tell the owner.
- "Agent PR checks" do not start on an agent's pull request that conflicts with main (GitHub skips them, and nobody is
  told; seen on pull request 20). The merge script still runs the full checks before anything reaches main.
