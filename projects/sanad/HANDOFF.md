# Sanad handoff note

What a fresh conversation needs to go on, and nothing else (limit 8,000 bytes, checked by `wf.sh orchestrator sanad
release`). Replace what changed; move finished things to [HANDOFF-HISTORY.md](HANDOFF-HISTORY.md) (search it, do not read
it whole). What is running, what is approved and who holds the lock: [STATUS.md](STATUS.md), "Now". Rules: `CLAUDE.md` (full text, to search: `docs/WORKFLOW-RULES.md`).

Last updated: 2026-12-23 09:25 UTC by "Build Sanad phase 3 tasks".

## Now
- **27-studio-plans** is approved and merged (23 Dec, 09:19 UTC). No app task is running.
- Main's history was cleaned on 23 Dec 2026 (one commit held a personal address). A copy from before that day must not
  be used or pushed: clone afresh. Every commit since 22 Dec 13:58 UTC has a new id.

## Next
1. **28-hardening**, in a fresh conversation. Two builders at once, then a
   joining builder (the owner, 22 Dec 15:32 UTC): the roles are the PART-*.md files in its folder; it starts like any task.
   If a builder stops at a limit, start the task again after the reset: finished parts are kept. Approved by the owner (21 Dec: "Okay,
   start them", one at a time). First compare section 14 of its BRIEF.md with 27's code and add its SENIOR-TESTER file (as
   in 27), then `wf.sh ready sanad 28-hardening --after 27-studio-plans --owner "Okay, start them (21 Dec)"`: it starts by
   itself when 27 is merged. Its content lane writes only the user guides and must not start before 27 is merged (the
   agent checks that itself and stops if it is too early); give the owner this prompt for Antigravity: `Read
   .agents/REMOTE-AGENT.md in the sanad_project repository and follow it exactly. Lane:
   content. Task: 28-hardening.` `start-sanad.cmd` needs a try on the owner's PC after 28.
2. Lessons: the Antigravity agent writes them, at most 2 open pull requests; STATUS.md lists the free sets. Each finished
   set gets its own conversation for the review (REVIEW-HELPERS.md, section 2). Pull requests #17 (35) and #18 (37) were
   made on the old history: review them on the branch `cloud/sanad/<task>/r1/agent` (same files, clean history; listed in
   REWRITTEN-HEADS), never on the pull request's own commits. The script merges them and closes the pull request.
3. After all tasks: the final review (CLAUDE.md, step 10), with the open points in each task's last REVIEW.md. First for 27: "Show again" on a hidden
   guide with a newer unpublished version brings the old text back (all three of its reviews list open points).

## Waiting for the owner
- Which fixes from AUDIT-MERGED-TASKS.md to make (task 13's emergency links are done).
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
